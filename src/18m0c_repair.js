/* ============================================================
   18m0c  M03 RATHOD MOTORS: a fuse, a shutter, a compressor, and Rani under her sheet. Work of the hands, one thing after the other, with old Rustom beside him.
          In the light of the first lamp two red stands hang on their hook, where they should not have been that night.
          In the end she runs, and somebody asks whether the garage is open
   ============================================================ */
const M03 = {
  /* how the garage stands before each part: 0 dark, 1 the same, 2 mended but for her, 3 the sheet is off, 4 she runs */
  stage(n) {
    GRJ.set({
      power: n > 1 ? 1 : 0,
      shut: n > 1 ? 1 : 0,
      comp: n > 1 ? 1 : 0,
      rani: n > 3 ? 2 : n > 2 ? 1 : 0,
      rustom: 0,
      scoot: 0,
      note: 1,
      grow: 0,
      bed: 0,
      rec: 0,
      farewell: 0,
      sh0: 1,
      sh1: n > 1 ? 1 : 0,
    });
  },
  LOOP: [[257, -1212, 'J S S Road']],
};
/* a step of the hands: at the thing itself when the garage is there, else a plain prompt */
function* hands(o) {
  if (GRJ.on() && typeof handwork === 'function') {
    yield* handwork(o);
    return;
  }
  let ok = 0;
  GRJ.use(o.spot, o.txt, () => (ok = 1));
  MIS.acts = [ACTI.near];
  yield () => ok;
  GRJ.free(o.spot);
  if (o.done) o.done();
}
function* mend(k, o) {
  if (GRJ.on()) {
    yield* RATHOD.fix(k);
    return;
  }
  yield* hands({ spot: k === 'power' ? 'switch' : k === 'shutter' ? 'notice' : k === 'comp' ? 'board' : 'rani', txt: 'Look' });
  GRJ.set(o);
}
HOOK.load.push(() => {
  Object.assign(CAST, {
    shabbir: {
      name: ['Shabbir', 'शब्बीर', 'शब्बीर'],
      full: ['Shabbir, cab driver', 'शब्बीर, टैक्सी ड्राइवर', 'शब्बीर, टॅक्सी ड्रायव्हर'],
      col: '#d9c48a',
      f0: 126,
      rate: 5.3,
      tract: 0.99,
      grit: 0.45,
      talk: 'talk1',
      listen: 'listen',
      idle: 'wait',
      pace: 1.1,
      seed: 241,
      wear: () => ({
        ty: 'cap',
        head: FACE('h_wood'),
        k: 'm',
        skin: srgb('#8f5b3b'),
        shirt: srgb('#b9a26a'),
        pant: srgb('#3a3d44'),
        size: 0.97,
        age: 0.5,
        fat: 0.1,
        g: [['towel', srgb('#7a5a3a'), srgb('#d8c9a8'), 'gamcha']],
      }),
    },
  });
});
/* Imran's old car goes back to Imran */
M03.giveBack = () => {
  for (const v of VEHS.slice())
    if (v.loan) {
      if (PL.on === v) exitVehicle(true);
      VEHS.splice(VEHS.indexOf(v), 1);
      v.gone = true;
      v.keep = false;
    }
  ACTI.old = null;
};
/* Rani on her own wheels: from now on she is his car. kerb = she waits before the house, else where she always stood */
M03.runs = function (kerb) {
  ACTI.raniRuns = true;
  M03.giveBack();
  let v = GAME.taxi;
  if (!v || v.loan || v.gone || !VEHS.includes(v)) {
    if (GRJ.on() && RATHOD.raniOut) v = RATHOD.raniOut();
    else {
      const k = GRJ.at('kerb');
      v = newVeh('taxi', k[0], k[2], k[3], { ai: 'mine', keep: true, sign: 1, lights: 0.5 });
      VEHS.push(v);
      GAME.taxi = v;
      kerb = true;
    }
  }
  if (kerb && PL.on !== v) {
    const k = GRJ.at('kerb');
    Object.assign(v, { x: k[0], z: k[2], yaw: k[3], vx: 0, vz: 0, v: 0, w: 0 });
    v.y0 = v.y = Math.max(0, groundAt(v.x, v.z, 0.5));
  }
  return v;
};
/* old Rustom goes along. P = the points he walks through, in metres of the house; the last one is where he stays */
M03.man = function (c, P, yaw) {
  const L = P.map(q => GRJ.w(q[0], q[1])),
    [x, z] = L[L.length - 1];
  if (!c.ru || !CINE.all.has(c.ru)) return (c.ru = standIn('rustom', x, z, GRJ.yaw + yaw));
  if (c.ru.seat) c.ru.unseat();
  if (hyp(c.ru.b.x - x, c.ru.b.z - z) > 14) c.ru.put(x, z, GRJ.yaw + yaw);
  else c.ru.walk(L, { sp: 0.85, yaw: GRJ.yaw + yaw });
  return c.ru;
};

SCN.M03_open = {
  place(S) {
    S.sky({ h: 9.05, rain: 0 });
    M03.stage(0);
    const [x, z] = GRJ.w(-1.9, 1.9);
    S.go(x, z);
    S.set(...GRJ.w(-1.2, 1.4), 5);
    S.hero(x, z, GRJ.yaw + PI);
    S.cast('rustom', ...GRJ.w(-6.2, 4.6), GRJ.yaw + 1.7).hold('R', 'satchel');
    S.side = 1;
  },
  *run(S) {
    const r = S.A.raghu,
      u = S.A.rustom,
      p = (a, y, b) => GRJ.p(a, y, b);
    u.walk([GRJ.w(-4, 3.6), GRJ.w(-2.4, 2.9)], { sp: 0.8 });
    r.look = u;
    S.cut(
      S.wide(p(1.6, 1.7, 6.2), p(-2.4, 1.5, 0.6), { p2: p(1.45, 1.67, 5.95), d: 7, fov: 40, see: [r, u], name: 'nine in the morning' }),
    );
    yield 1.6;
    yield* S.until(S.there(u), 7);
    u.turn(r);
    r.turn(u);
    u.hold('R', null);
    SFX('thud');
    yield 0.6;
    u.g('give', { d: 1.6 });
    r.g('take', { d: 1.5 });
    S.later(0.8, () => SFX('paper'));
    yield* S.say('rustom', ['Two thousand nine hundred. They knew me.', 'दो हज़ार नौ सौ। पहचान गए।', 'दोन हजार नऊशे. ओळखलं मला.'], {
      to: 'raghu',
      k: 'over',
      gap: 0.5,
    });
    yield* S.say('raghu', ['Where do we begin?', 'कहाँ से शुरू करें?', 'कुठून सुरुवात करायची?'], { to: 'rustom', k: 'over' });
    yield* S.say(
      'rustom',
      [
        'With looking. Your father looked for an hour before he opened a bonnet.',
        'देखने से। तेरे बाबा बोनट खोलने से पहले एक घंटा देखते थे।',
        'बघण्यापासून. तुझे बाबा बॉनेट उघडायच्या आधी तासभर बघायचे.',
      ],
      { to: 'raghu', k: 'close', gap: 0.7 },
    );
    yield* S.say('raghu', ['And then?', 'और फिर?', 'आणि मग?'], { to: 'rustom', k: 'close' });
    yield* S.say(
      'rustom',
      ['Then he hit it with a hammer. Come. Light first.', 'फिर हथौड़ा मारते थे। चल। पहले बत्ती।', 'मग हातोडी मारायचे. चल. आधी दिवा.'],
      { to: 'raghu', k: 'over', gap: 0.5 },
    );
  },
  end() {
    M03.stage(1);
    const [x, z] = GRJ.w(-1.4, 0.9);
    placePlayer(x, z, GRJ.yaw + PI);
  },
};
/* the two red stands. Nobody raises his voice here */
SCN.M03_stands = {
  place(S) {
    S.sky({ h: 11.6, rain: 0 });
    M03.stage(3);
    const q = GRJ.at('board');
    S.go(q[0], q[2]);
    S.hero(q[0], q[2], q[3], q[1]);
    S.cast('rustom', ...GRJ.w(6.75, -6.5), GRJ.yaw + 2.2);
    S.side = 1;
  },
  *run(S) {
    const r = S.A.raghu,
      u = S.A.rustom,
      p = (a, y, b) => GRJ.p(a, y, b),
      B = p(9.15, 1.45, -7.45),
      lamp = [p(8.3, 2.7, -5.8), p(8.8, 1.4, -7.2), 1.3];
    r.look = B;
    r.g('point', { d: 1.6 });
    S.cut(S.wide(p(6.9, 1.7, -7.9), B, { p2: p(7.3, 1.62, -7.8), d: 6, fov: 34, raw: 1, lamp, name: 'two red stands' }));
    yield 2.2;
    yield* S.say('raghu', ['Which car was he under?', 'वो किस गाड़ी के नीचे थे?', 'ते कोणत्या गाडीखाली होते?'], {
      to: 'rustom',
      k: 'over',
      gap: 0.9,
    });
    r.look = u;
    yield* S.say(
      'rustom',
      [
        'A van. By noon it was gone. Somebody had come for it.',
        'एक वैन। दोपहर तक जा चुकी थी। कोई ले गया था।',
        'एक व्हॅन. दुपारपर्यंत गेली होती. कोणीतरी घेऊन गेलं होतं.',
      ],
      { to: 'raghu', k: 'close', gap: 0.8 },
    );
    yield* S.say('raghu', ['And the stands?', 'और स्टैंड?', 'आणि स्टँड?'], { to: 'rustom', k: 'close', gap: 0.7 });
    yield* S.say('rustom', ['On the hook. Both. As they are now.', 'हुक पे। दोनों। जैसे अभी हैं।', 'हुकवर. दोन्ही. आत्ता आहेत तसे.'], {
      to: 'raghu',
      k: 'close',
      gap: 1.1,
    });
    r.look = B;
    yield* S.say(
      'raghu',
      [
        'He never went under a car without two stands.',
        'दो स्टैंड के बिना वो कभी गाड़ी के नीचे नहीं जाते थे।',
        'दोन स्टँडशिवाय ते कधी गाडीखाली जायचेच नाहीत.',
      ],
      { to: 'rustom', k: 'close', gap: 0.6 },
    );
    yield* S.say('rustom', ['Thirty years. Not once.', 'तीस साल। एक बार भी नहीं।', 'तीस वर्षं. एकदाही नाही.'], {
      to: 'raghu',
      k: 'close',
      gap: 1.8,
    });
    r.look = u;
    yield* S.say('raghu', ['Did you tell the police?', 'पुलिस को बताया?', 'पोलिसांना सांगितलंत?'], { to: 'rustom', k: 'over' });
    yield* S.say('rustom', ['I told them. They wrote: tired.', 'बताया। उन्होंने लिखा: थका हुआ था।', 'सांगितलं. त्यांनी लिहिलं: दमलेला होता.'], {
      to: 'raghu',
      k: 'close',
      gap: 2.0,
    });
    u.walk(...GRJ.w(7.35, -7.3), { sp: 0.7 });
    yield* S.until(S.there(u), 3);
    u.turn(B);
    u.g('take', { d: 1.4 });
    SFX('clink');
    yield 0.9;
    u.turn(r);
    u.g('give', { d: 1.6 });
    r.look = u;
    yield* S.say('rustom', ['Two. Always.', 'दो। हमेशा।', 'दोन. नेहमी.'], { to: 'raghu', k: 'over', gap: 1.0 });
  },
  end() {
    M03.stage(3);
    const [x, z] = GRJ.w(5.0, -5.6);
    placePlayer(x, z, GRJ.yaw - PI / 2);
  },
};
SCN.M03_end = {
  place(S) {
    S.sky({ h: 18.6, rain: 0 });
    M03.stage(4);
    const v = GAME.taxi,
      k = GRJ.at('bay2');
    if (v && VEHS.includes(v) && !v.loan) S.park(v, k[0], k[2], GRJ.yaw);
    const [x, z] = GRJ.w(-1.0, 1.7);
    S.go(x, z);
    S.set(...GRJ.w(-0.6, 3.0), 6);
    S.hero(x, z, GRJ.yaw).hold('R', 'cloth', 'low');
    S.cast('rustom', ...GRJ.w(0.55, 1.35), GRJ.yaw);
    const s = S.cast('shabbir', ...GRJ.w(-3.9, 6.6), GRJ.yaw + PI);
    s.walk(...GRJ.w(-1.7, 4.1), { sp: 1.0 });
    S.cast('kavya', ...GRJ.w(-5.0, 1.5), GRJ.yaw + 1.2);
    S.side = 1;
  },
  *run(S) {
    const r = S.A.raghu,
      u = S.A.rustom,
      s = S.A.shabbir,
      k = S.A.kavya,
      p = (a, y, b) => GRJ.p(a, y, b),
      lamp = [p(-1.2, 3.0, -0.6), p(-1.0, 1.3, 1.7), 1.6];
    S.cut(
      S.wide(p(-1.5, 1.7, 8.6), p(-0.4, 1.9, 0.2), { p2: p(-1.5, 1.65, 7.8), d: 7, fov: 42, see: [r, u], lamp, name: 'both shutters up' }),
    );
    yield 2.6;
    yield* S.until(S.there(s), 4);
    s.turn(r);
    r.turn(s);
    yield* S.say(
      'shabbir',
      [
        'You drove my cab yesterday. She has never been so quiet. ... Is Rathod open?',
        'कल मेरी टैक्सी तुमने चलाई। इतनी चुप कभी नहीं चली। ... राठौड़ खुला है?',
        'काल माझी टॅक्सी तू चालवलीस. इतकी शांत कधीच चालली नव्हती. ... राठोड उघडं आहे का?',
      ],
      { to: 'raghu', k: 'over', gap: 0.6 },
    );
    r.look = u;
    u.look = p(0.75, 2.6, 0);
    yield 1.6;
    r.look = undefined;
    yield* S.say('raghu', ['It is.', 'खुला है।', 'उघडं आहे.'], { to: 'shabbir', k: 'close', gap: 1.0 });
    k.walk(...GRJ.w(-2.9, 1.7), { sp: 1.0 });
    yield* S.until(S.there(k), 3);
    k.turn(r);
    r.turn(k);
    yield* S.say('kavya', ['Anna. Aai has eaten.', 'अण्णा। आई ने खाना खा लिया।', 'अण्णा. आई जेवली.'], {
      to: 'raghu',
      k: 'close',
      mr: 1,
      gap: 2.4,
    });
  },
  end(S) {
    if (S.A.raghu) S.A.raghu.hold('R', null);
    M03.stage(4);
    const [x, z] = GRJ.w(-1.0, 1.7);
    placePlayer(x, z, GRJ.yaw);
  },
};
for (const n of ['M03_open', 'M03_stands', 'M03_end']) {
  SCN[n].again = () => {
    ACTI.keep();
    return {};
  };
  SCN[n].tidy = () => {
    if (CINE.reel && CINE.reel.L.length && !CINE.reel.stop) return;
    ACTI.clear();
  };
}
campaign({
  id: 'M03',
  title: 'Rathod Motors',
  dev: 'राठोड मोटर्स',
  act: 'Act I',
  brief: 'Nine in the morning, and Rustom has brought a bag. Bring your hands.',
  at: () => GRJ.xz('bay'),
  medal: ['Bring Rani back from her first drive without a scratch', () => !MIS.x.scratch],
  par: 600,
  films: ['M03_open', 'M03_stands', 'M03_end'],
  faces: ['rustom', 'kavya'],
  told: [
    'Light, shutter, compressor, and at last Rani. The two stands hung on their hook the night the jack slipped. Suresh Rathod never went under a car without them.',
    'बत्ती, शटर, कंप्रेसर, और आख़िर में रानी। जिस रात जैक फिसला, दोनों स्टैंड हुक पर टँगे थे। सुरेश राठौड़ उनके बिना कभी गाड़ी के नीचे नहीं गए।',
    'दिवा, शटर, कंप्रेसर, आणि शेवटी राणी. ज्या रात्री जॅक घसरला, त्या रात्री दोन्ही स्टँड हुकवर होते. सुरेश राठोड त्यांच्याशिवाय कधीच गाडीखाली गेले नाहीत.',
  ],
  *run() {
    const k = MIS.take(),
      c = (M03.c = {}),
      first = MIS.i === GAME.mission && !JOBS.done.has('Rathod Motors');
    MIS.quiet();
    ACTI.run = true;
    ACTI.won = false;
    if (!first) ACTI.keep();
    ACTI.raniRuns = false;
    M03.stage(Math.min(k, 4));
    const stand = (u, v, yaw) => {
      const [x, z] = GRJ.w(u, v);
      placePlayer(x, z, GRJ.yaw + yaw);
    };
    if (k < 1) {
      CANON.day(Math.max(3, CANON.day()));
      ACTI.sky(0, 9.05);
      yield* film('M03_open', c);
      /* a hundred rupees are left of the three thousand */
      if (first) earn('Rustom’s list', 100, 'm03.change');
      MIS.cp(1);
    }
    /* ---------- light, shutter, air ---------- */
    if (k < 2) {
      ACTI.sky(0, 9.3);
      if (k === 1) stand(-1.4, 0.9, PI);
      M03.man(
        c,
        [
          [-0.8, 0.4],
          [-1.1, -2.3],
        ],
        -PI / 2 + 0.5,
      );
      yield () => !UI.talking;
      UI.obj('The fuse board on the left wall  {act}');
      yield* mend('power', { power: 1 });
      UI.obj('');
      yield* say('rustom', [
        'Eleven rupees. And it holds up forty years.',
        'ग्यारह रुपये का है। और चालीस साल इसी पर टिके हैं।',
        'अकरा रुपयांचा आहे. आणि चाळीस वर्षं याच्यावर उभी आहेत.',
      ]);
      M03.man(c, [[2.3, -2.5]], 0.6);
      UI.obj('Now the shutter that sticks  {act}');
      yield* mend('shutter', { shut: 1, sh1: 1 });
      UI.obj('');
      yield* say('raghu', ['And the notice?', 'और नोटिस?', 'आणि नोटीस?']);
      yield* say('rustom', [
        'Goes up with the shutter. Let it read the ceiling for seventeen days.',
        'शटर के साथ ऊपर गया। सत्रह दिन छत पढ़े।',
        'शटरबरोबर वर गेली. सतरा दिवस छत वाचू दे.',
      ]);
      M03.man(
        c,
        [
          [0.7, -2.7],
          [0.7, -7.0],
          [-0.4, -7.7],
        ],
        -PI / 2,
      );
      UI.obj('The compressor in the corner  {act}');
      yield* mend('comp', { comp: 1 });
      UI.obj('');
      yield* say('rustom', [
        'That noise is the sound of somebody who is not asking for a loan.',
        'ये उस आदमी की आवाज़ है जो उधार नहीं माँग रहा।',
        'हा आवाज उधार न मागणाऱ्या माणसाचा आहे.',
      ]);
      MIS.cp(2);
    }
    /* ---------- the sheet, and what hangs on the hook ---------- */
    if (k < 3) {
      ACTI.sky(0, 11.4);
      if (k === 2) stand(1.0, -1.6, PI);
      M03.man(
        c,
        [
          [0.7, -7.0],
          [0.95, -3.1],
        ],
        PI / 2,
      );
      UI.obj('Rani  {act}');
      yield* hands({
        spot: 'rani',
        txt: 'Pull the sheet off',
        pose: 'touch',
        taps: 1,
        cam: [[0.35, 1.6, -1.1], [2.7, 0.85, -4.6], 60],
        done: () => GRJ.set({ rani: 1 }, true),
      });
      UI.obj('');
      yield wait(2.2);
      yield* say('raghu', ['Hello, old girl.', 'कैसी है, रानी।', 'कशी आहेस, राणी.']);
      yield* say('rustom', [
        'She leaks. One of us has to go under. Not I.',
        'टपक रही है। किसी को नीचे जाना पड़ेगा। मुझे नहीं।',
        'गळतेय. कोणालातरी खाली जावं लागेल. मला नाही.',
      ]);
      let got = 0;
      const m = spotMark('board', 0.8);
      UI.obj('Fetch the two stands from the tool board  {act}');
      GRJ.use('board', 'Take the stands', () => (got = 1));
      if (!GRJ.on()) MIS.acts = [ACTI.near];
      yield () => got;
      unmark(m);
      GRJ.free('board');
      UI.obj('');
      if (c.ru) {
        c.ru.leave();
        c.ru = null;
      }
      yield* film('M03_stands', c);
      CANON.know('jack', 'board');
      CANON.know('jack', 'rustom');
      MIS.cp(3);
    }
    /* ---------- under her, over her, the key ---------- */
    if (k < 4) {
      ACTI.sky(0, 12.4);
      if (k === 3) stand(5.0, -5.6, -PI / 2);
      M03.man(c, [[1.1, -2.9]], 1.9);
      UI.obj('Two stands under her, then the leak  {act}');
      yield* hands({
        spot: 'rani',
        txt: 'Set the stands',
        pose: 'stir',
        taps: 2,
        cam: [[1.2, 0.9, -1.2], [2.75, 0.35, -3.4], 50],
        tap: () => SFX('clink'),
      });
      yield* hands({
        spot: 'rani',
        txt: 'Tighten the plug under the engine',
        pose: 'stir',
        secs: 2.0,
        cam: [[1.6, 0.6, -1.5], [2.75, 0.3, -3.3], 46],
      });
      yield* say('rustom', ['Good. You came out again.', 'अच्छा। बाहर तो निकला।', 'बरं. बाहेर तरी आलास.']);
      UI.obj('Battery, belt, key  {act}');
      yield* mend('rani', { rani: 2 });
      M03.runs(false);
      UI.obj('');
      yield* say('rustom', [
        'Forty seconds. Your father needed ninety.',
        'चालीस सेकंड। तेरे बाबा को नब्बे लगते थे।',
        'चाळीस सेकंद. तुझ्या बाबांना नव्वद लागायचे.',
      ]);
      MIS.cp(4);
    }
    /* ---------- once round the block, with the best ears of Dhobi Talao beside him ---------- */
    if (k < 5) {
      ACTI.sky(0, 16.6);
      if (k === 4) {
        M03.runs(true);
        stand(1.6, 4.6, 0);
      }
      const v = GAME.taxi,
        q = GRJ.xz('bay2'),
        /* round the bonnet to the other door, or out to the kerb */
        u =
          hyp(v.x - q[0], v.z - q[1]) < 3
            ? M03.man(
                c,
                [
                  [1.0, -2.3],
                  [2.75, -1.7],
                  [4.3, -2.3],
                  [4.2, -4.6],
                ],
                -PI / 2,
              )
            : M03.man(
                c,
                [
                  [1.2, 0.8],
                  [1.4, 4.2],
                ],
                0,
              );
      if (!PL.on) {
        UI.obj('Get in. Rustom wants to hear her on the road  {enter}');
        const m = marker(v.x, v.z, { icon: 'M', label: 'Rani', r: 2.4 });
        yield () => PL.on === v;
        unmark(m);
      }
      let w = 0;
      yield dt => (w += dt) > 4 || !u.path;
      SFX('door');
      u.path = null;
      u.ride(v, 'l');
      u.look = undefined;
      const b = MIS.bumps;
      let run = 0;
      const talk = talker([
          [
            () => run > 60,
            [['rustom', ['Second. Third. Now be quiet, and listen.', 'दूसरा। तीसरा। अब चुप, और सुन।', 'दुसरा. तिसरा. आता गप्प, आणि ऐक.'], 5]],
          ],
          [
            () => run > 320,
            [
              ['rustom', ['What do you hear?', 'क्या सुनाई दिया?', 'काय ऐकू आलं?'], 0.4],
              [
                'raghu',
                [
                  'The left tappet. And somebody who wants fourth.',
                  'बायाँ टैपेट। और कोई, जो चौथा माँग रहा है।',
                  'डावा टॅपेट. आणि कोणीतरी, जो चौथा मागतोय.',
                ],
                0.6,
              ],
              ['rustom', ['Your father only ever said: the tappet.', 'तेरे बाबा हमेशा सिर्फ़ टैपेट कहते थे।', 'तुझे बाबा नेहमी फक्त टॅपेट म्हणायचे.'], 1.5],
            ],
          ],
          [
            () => run > 760,
            [
              ['raghu', ['Why did you never open your own garage?', 'अपना गैरेज क्यों नहीं खोला कभी?', 'स्वतःचं गॅरेज का नाही उघडलंत कधी?'], 0.4],
              [
                'rustom',
                [
                  'I did. I called it Rathod Motors, so that nobody would ask me for a bill.',
                  'खोला था। नाम रखा राठौड़ मोटर्स, ताकि कोई मुझसे बिल न माँगे।',
                  'उघडलं होतं. नाव ठेवलं राठोड मोटर्स, म्हणजे कोणी माझ्याकडे बिल मागणार नाही.',
                ],
                1,
              ],
            ],
          ],
        ]),
        leg = function* (x, z, label, stop) {
          const m = marker(x, z, { icon: 'M', label, r: stop ? 3.4 : 6 });
          UI.setRoute(m);
          let dead = false;
          yield dt => {
            const w = PL.on;
            if (w !== v) {
              UI.obj('Back to Rani  {enter}');
              return false;
            }
            UI.obj(stop ? 'Back to the garage' : 'Once round the block with Rustom');
            run += Math.abs(v.v) * dt;
            talk(dt);
            if (!cabOk(v)) return (dead = true);
            const d = hyp(v.x - m.x, v.z - m.z);
            return stop ? d < 8 && Math.abs(v.v) < 1.6 : d < 24;
          };
          unmark(m);
          return dead;
        };
      let dead = false;
      for (const [x, z, n] of M03.LOOP) dead = dead || (yield* leg(x, z, n, false));
      const h = GRJ.at('kerb');
      dead = dead || (yield* leg(h[0], h[2], 'Rathod Motors', true));
      if (dead) return { fail: 'Rani did not survive her first drive' };
      MIS.x.scratch = MIS.bumps - b;
      UI.obj('');
      yield () => !UI.talking;
      MIS.cp(5);
    }
    if (k === 5) M03.runs(true);
    if (c.ru) {
      c.ru.leave();
      c.ru = null;
    }
    ACTI.sky(0, 18.6);
    yield* film('M03_end', c);
    CANON.add('rustom', 6, 'worked beside him again');
    CANON.add('savita', 4, 'the light burns again');
    CANON.add('kavya', 3, 'Aai has eaten');
    CANON.add('trust.workshop', 4, 'Rathod is open');
    CANON.biz('garage', { open: 1, power: 1 });
    ACTI.won = true;
    ACTI.raniRuns = first || campDone('M03');
    GRJ.set({ rustom: 1 });
    return MIS.pay(600);
  },
});
TIDYUP.push(() => {
  const c = M03.c;
  M03.c = null;
  if (!c) return;
  if (c.ru && CINE.all.has(c.ru)) c.ru.leave();
  if (!ACTI.won && !campDone('M03')) ACTI.raniRuns = false;
});
storyWords(`Nine in the morning, and Rustom has brought a bag. Bring your hands.|सुबह के नौ बजे हैं, और रुस्तम एक थैला लाए हैं। अपने हाथ ले आएँ।|सकाळचे नऊ वाजलेत, आणि रुस्तम एक पिशवी घेऊन आलेत. हात घेऊन या.
Bring Rani back from her first drive without a scratch|रानी को पहली सैर से बिना खरोंच के वापस लाएँ|राणीला पहिल्या फेरीतून ओरखडा न लागता परत आणा
The fuse board on the left wall  {act}|बाईं दीवार पर फ़्यूज़ बोर्ड  {act}|डाव्या भिंतीवरचा फ्यूज बोर्ड  {act}
Now the shutter that sticks  {act}|अब वो शटर जो अटकता है  {act}|आता अडकणारं शटर  {act}
The compressor in the corner  {act}|कोने में कंप्रेसर  {act}|कोपऱ्यातला कंप्रेसर  {act}
Rani  {act}|रानी  {act}|राणी  {act}
Fetch the two stands from the tool board  {act}|औज़ारों के बोर्ड से दोनों स्टैंड लाएँ  {act}|हत्यारांच्या बोर्डवरून दोन्ही स्टँड आणा  {act}
Take the stands|स्टैंड उतारें|स्टँड काढा
Two stands under her, then the leak  {act}|उसके नीचे दो स्टैंड, फिर रिसाव  {act}|तिच्याखाली दोन स्टँड, मग गळती  {act}
Set the stands|स्टैंड लगाएँ|स्टँड लावा
Tighten the plug under the engine|इंजन के नीचे का प्लग कसें|इंजिनखालचा प्लग घट्ट करा
Battery, belt, key  {act}|बैटरी, पट्टा, चाबी  {act}|बॅटरी, पट्टा, किल्ली  {act}
Get in. Rustom wants to hear her on the road  {enter}|बैठें। रुस्तम उसे सड़क पर सुनना चाहते हैं  {enter}|बसा. रुस्तमना ती रस्त्यावर ऐकायचीय  {enter}
Back to Rani  {enter}|वापस रानी में  {enter}|परत राणीत  {enter}
Once round the block with Rustom|रुस्तम के साथ एक चक्कर|रुस्तमबरोबर एक फेरी
Back to the garage|वापस गैरेज|परत गॅरेजकडे
Rani did not survive her first drive|रानी अपनी पहली सैर नहीं झेल पाई|राणी पहिली फेरी झेलू शकली नाही
Rustom’s list|रुस्तम की सूची|रुस्तमची यादी
J S S Road|जे एस एस रोड|जे एस एस रोड`);
