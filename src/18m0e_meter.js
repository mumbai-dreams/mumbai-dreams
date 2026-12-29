/* ============================================================
   18m0e  M05 MIDNIGHT METER: once a year the drivers who still have a mechanical meter drive to the sea, to the big station and back to the same stone, before
          the last local leaves. The lowest meter wins: all year the city pays them for the long way, one night they drive the short one.
          At the sea and at the station somebody he has driven before stamps his card. After it the last line of the ledger, and what Imran has to say to that.
   ============================================================ */
const M05 = {
  c: null,
  P: { rank: [366, -1202], sea: [-130, 150], csmt: [1046, -470] },
  /* an old meter shows no money: 1.00 for the first kilometre and a half, a tenth more for every 160 metres and for every 45 seconds of standing. By the rules of this night a scratch costs half a point */
  read: q => 1 + 0.1 * (Math.max(0, Math.ceil((q.m - 1500) / 160)) + Math.floor(q.wait / 45)) + 0.5 * q.hits,
  /* half a minute more than the last local gives them */
  pace: 9.2,
};
/* the stone, the sea, the station; the quickest way of each leg as the guide draws it; his father's reading of 1994, just above the shortest way there is */
M05.round = () => {
  if (M05.R) return M05.R;
  const K = ['rank', 'sea', 'csmt'].map(k => kerbAt(M05.P[k])),
    legs = [0, 1, 2].map(i => {
      const a = K[i],
        b = K[(i + 1) % 3],
        s = findRoute(a.x, a.z, b.x, b.z),
        g = typeof WAY !== 'undefined' ? WAY.find(a.x, a.z, b.x, b.z, { yaw: a.yaw, v: 5 }) : null;
      return {
        a,
        b,
        short: s ? s.len : hyp(a.x - b.x, a.z - b.z) * 1.3,
        quick: g ? g.len : s ? s.len : 1500,
        pts: s ? s.pts : [],
        way: g ? g.pts : null,
      };
    }),
    short = legs.reduce((n, l) => n + Math.min(l.short, l.quick), 0),
    quick = legs.reduce((n, l) => n + l.quick, 0);
  return (M05.R = { K, legs, short, quick, father: M05.read({ m: short * 1.05 + 40, wait: 46, hits: 0 }) });
};
M05.limit = () => (M05.round().quick / M05.pace + 100) * (tune.mission_time || 1);
/* the hour that belongs to the seconds he has driven: five to midnight at the start, 12.40 when the last local leaves */
M05.hour = t => (23.92 + 0.747 * Math.min(1.02, t / M05.limit())) % 24;
/* where the shortest way leaves the quickest one: a point in between that the guide can be led over. null = there is only one way */
M05.via = l => {
  if (!l.way || l.quick - l.short < 60) return null;
  let far = 45,
    r = null;
  for (let i = 0; i < l.pts.length; i += 2) {
    let d = 1e9;
    for (let j = 0; j < l.way.length; j += 2) d = Math.min(d, hyp(l.pts[i] - l.way[j], l.pts[i + 1] - l.way[j + 1]));
    if (d > far) {
      far = d;
      r = [l.pts[i], l.pts[i + 1]];
    }
  }
  return r;
};
HOOK.load.push(() => {
  const drv = (seed, head, shirt, age, o) => () =>
    Object.assign(
      {
        ty: 'cap',
        head: FACE(head),
        k: 'm',
        skin: srgb(['#8f5b3b', '#7d4d31', '#a06a45'][seed % 3]),
        shirt: srgb(shirt),
        pant: srgb('#3a3d44'),
        size: 0.95 + (seed % 4) * 0.015,
        age,
        fat: 0.2,
        g: [],
      },
      o,
    );
  Object.assign(CAST, {
    dattaram: {
      name: ['Dattaram', 'दत्ताराम', 'दत्ताराम'],
      full: ['Dattaram, forty-one years at the wheel', 'दत्ताराम, इकतालीस साल से ड्राइवर', 'दत्ताराम, एक्केचाळीस वर्षं गाडीवर'],
      col: '#e2cfa4',
      f0: 116,
      rate: 4.4,
      tract: 0.98,
      grit: 0.55,
      talk: 'talk1',
      listen: 'listen',
      idle: 'wait',
      pace: 0.85,
      seed: 261,
      wear: drv(261, 'h_a09', '#d8cfb6', 0.95, { ty: 'uncle', pant: srgb('#6a5a42') }),
    },
    driver2: {
      name: ['Driver', 'ड्राइवर', 'ड्रायव्हर'],
      col: '#d9c9a3',
      f0: 134,
      rate: 5.4,
      tract: 1,
      talk: 'talk2',
      listen: 'laugh',
      idle: 'idle2',
      pace: 1.2,
      seed: 263,
      wear: drv(263, 'h_mx4', '#8a9a7a', 0.4),
    },
    driver3: {
      name: ['Driver', 'ड्राइवर', 'ड्रायव्हर'],
      col: '#c9d3e0',
      f0: 121,
      rate: 5.1,
      tract: 0.99,
      talk: 'talk1',
      listen: 'listen',
      idle: 'wait',
      pace: 1.1,
      seed: 264,
      wear: drv(264, 'h_mx6', '#a56a4a', 0.55),
    },
  });
});

/* ---------- the evening's company at the stone: cabs in a row, their drivers beside them. n = how many cabs besides Rani ---------- */
M05.rank = (S, n = 4) => {
  const s = M05.round().K[0],
    o = {};
  for (let i = 1; i <= n; i++) {
    laneAt(s.e, 1, Math.max(3, s.s - i * 6.3), laneOff(s.e, nLanes(s.e) - 1), o);
    const v = newVeh('taxi', o.x, o.z, Math.atan2(o.dx, o.dz), { ai: 'parked', keep: true, sign: 1, lights: 0, noEnter: true });
    v.y0 = v.y = Math.max(0, groundAt(o.x, o.z, 0.5));
    VEHS.push(v);
    S.undo.push(() => {
      const k = VEHS.indexOf(v);
      if (k >= 0) VEHS.splice(k, 1);
      v.gone = true;
      v.keep = false;
    });
  }
  return s;
};
/* metres beside the stone: l to the pavement, a along the street */
M05.f = (l, a) => {
  const s = M05.round().K[0];
  return spotAt(s.x, s.z, s.yaw)(l, a);
};
const pts2 = n => n.toFixed(2);

SCN.M05_open = {
  place(S) {
    S.sky({ h: 23.86, rain: 0 });
    const s = M05.round().K[0],
      f = M05.f,
      y = s.yaw;
    S.go(...f(2.6, 0));
    S.set(...f(2.6, 0.4), 7);
    M05.rank(S);
    const v = ensureTaxi();
    S.park(v, s.x, s.z, y);
    v.lights = 0.4;
    S.hero(...f(2.2, -0.9), y + 0.9);
    S.cast('imran', ...f(3.5, -2.0), y + 0.3).hold('R', 'glass');
    S.cast('dattaram', ...f(3.6, 1.3), y - 2.4).hold('L', 'ledger', 'chest');
    S.cast('shabbir', ...f(2.1, 2.4), y + PI - 0.5).hold('R', 'glass');
    S.cast('driver2', ...f(2.3, -4.6), y + 0.6);
    S.cast('driver3', ...f(3.4, -5.4), y - 0.4).hold('R', 'glass');
    S.side = 1;
  },
  *run(S) {
    const r = S.A.raghu,
      m = S.A.imran,
      d = S.A.dattaram,
      b = S.A.shabbir,
      f = M05.f,
      F = pts2(M05.round().father);
    r.turn(d);
    d.turn(r);
    b.turn(r);
    S.cut(
      S.wide(atH(f(6.2, 6.8), CURB + 1.75), atH(f(2.2, -2.4), CURB + 1.1), {
        p2: atH(f(5.7, 5.8), CURB + 1.7),
        d: 8,
        fov: 42,
        see: [d],
        name: 'ten to midnight',
      }),
    );
    yield 1.8;
    yield* S.say(
      'imran',
      [
        'Once a year. Everybody who still has a meter with wheels in it.',
        'साल में एक बार। जिसके मीटर में अब भी चक्के घूमते हैं, वो सब।',
        'वर्षातून एकदा. ज्याच्या मीटरमध्ये अजून चाकं फिरतात, ते सगळे.',
      ],
      { to: 'raghu', k: 'over', gap: 0.5 },
    );
    yield* S.say(
      'dattaram',
      [
        'To the sea, to CSMT, and back to this stone, before the last local at 12.40. Then we read the meters.',
        'समंदर तक, सीएसएमटी तक, और 12:40 की आख़िरी लोकल से पहले वापस इसी पत्थर तक। फिर मीटर पढ़ते हैं।',
        'समुद्रापर्यंत, सीएसएमटीपर्यंत, आणि 12.40 च्या शेवटच्या लोकलच्या आधी परत या दगडापाशी. मग मीटर वाचतो.',
      ],
      { to: 'raghu', k: 'close', gap: 0.4 },
    );
    yield* S.say('raghu', ['And the highest wins.', 'और जिसका सबसे ज़्यादा, वो जीता।', 'आणि ज्याचा सगळ्यात जास्त, तो जिंकला.'], {
      to: 'dattaram',
      k: 'over',
      gap: 0.4,
    });
    yield* S.say(
      'dattaram',
      [
        'The lowest. All year the city pays us for the long way. One night we drive the short one.',
        'जिसका सबसे कम। साल भर शहर हमें लंबे रास्ते के पैसे देता है। एक रात हम छोटा रास्ता चलाते हैं।',
        'ज्याचा सगळ्यात कमी. वर्षभर शहर आपल्याला लांबच्या रस्त्याचे पैसे देतं. एक रात्र आपण जवळचा रस्ता चालवतो.',
      ],
      { to: 'raghu', k: 'close', gap: 0.8 },
    );
    yield* S.say(
      'shabbir',
      [
        'A scratch costs half a point. Last year I came home with a nine.',
        'एक खरोंच, आधा नंबर। पिछले साल मैं नौ लेके लौटा था।',
        'एक ओरखडा, अर्धा आकडा. गेल्या वर्षी मी नऊ घेऊन आलो होतो.',
      ],
      { to: 'raghu', k: 'close', gap: 0.5 },
    );
    d.g('point', { d: 1.6 });
    r.look = d;
    yield* S.say(
      'dattaram',
      [
        `1994. S. Rathod. ${F}. ... Nobody has come near it.`,
        `1994। एस. राठौड़। ${F}। ... आज तक कोई पास नहीं पहुँचा।`,
        `1994. एस. राठोड. ${F}. ... आजपर्यंत कोणी जवळपास पोचलं नाही.`,
      ],
      { to: 'raghu', k: 'close', gap: 1.3 },
    );
    r.look = undefined;
    m.walk(...f(2.5, -1.22), { sp: 1.1 });
    yield* S.until(S.there(m), 2.5);
    m.turn(r);
    r.turn(m);
    m.g('pat', { d: 1.6, at: shoulderOf(r), bend: 0.05 });
    yield* S.say(
      'imran',
      [
        'I sit beside you. I weigh nothing, I have not been paid.',
        'मैं साथ बैठता हूँ। वज़न कुछ नहीं है मेरा, पैसे नहीं मिले हैं।',
        'मी शेजारी बसतो. माझं वजन काहीच नाही, पगार झाला नाहीये.',
      ],
      { to: 'raghu', k: 'over', gap: 0.6 },
    );
  },
  end() {
    M05.seat(0);
  },
};
/* he sits at the wheel at one of the three places */
M05.seat = i => {
  const s = M05.round().K[i],
    v = ensureTaxi();
  if (PL.on && PL.on !== v) exitVehicle(true);
  Object.assign(v, { x: s.x, z: s.z, yaw: s.yaw, vx: 0, vz: 0, v: 0, w: 0, vy: 0, pitch: 0, roll: 0, steer: 0, ai: 'mine' });
  v.y0 = v.y = Math.max(0, groundAt(s.x, s.z, 0.5));
  v.hp = Math.max(v.hp, 70);
  v.lights = 1;
  if (!VEHS.includes(v)) VEHS.push(v);
  if (PL.on !== v) enterVehicle(v);
  PL.x = v.x;
  PL.z = v.z;
  CAM.off = 0;
  CAM.snap = true;
  populateReset();
  return v;
};
SCN.M05_meter = {
  place(S) {
    S.sky({ h: 0.62, rain: 0 });
    const s = M05.round().K[0],
      f = M05.f,
      y = s.yaw;
    S.go(...f(2.6, 0));
    S.set(...f(2.6, 0.4), 7);
    M05.rank(S);
    const v = ensureTaxi();
    S.park(v, s.x, s.z, y);
    S.hero(...f(2.2, 0.2), y - 2.6);
    S.cast('imran', ...f(2.9, 1.7), y - 2.9);
    S.cast('dattaram', ...f(1.75, -1.2), y + 0.2).hold('L', 'ledger', 'chest');
    S.cast('shabbir', ...f(3.6, -0.8), y - 1.0);
    S.cast('driver2', ...f(3.7, 0.6), y - 1.5);
    S.side = 1;
  },
  *run(S, c) {
    const r = S.A.raghu,
      d = S.A.dattaram,
      m = S.A.imran,
      f = M05.f,
      F = M05.round().father,
      X = c.mine ?? F + 0.6,
      v = GAME.taxi;
    d.look = inCar(v, -0.3, 0.9, 0.5);
    d.g('window', { d: 3 });
    S.cut(
      S.wide(atH(f(5.4, 3.6), CURB + 1.65), atH(f(2.1, -0.6), CURB + 1.2), {
        p2: atH(f(4.8, 3.0), CURB + 1.6),
        d: 6,
        fov: 38,
        see: [d],
        name: 'the meters are read',
      }),
    );
    yield 1.6;
    yield* S.say('dattaram', [`Shabbir. ${pts2(F + 0.9)}.`, `शब्बीर। ${pts2(F + 0.9)}।`, `शब्बीर. ${pts2(F + 0.9)}.`], {
      to: 'raghu',
      stay: 1,
      gap: 0.3,
    });
    yield* S.say('shabbir', ['There was a cow.', 'एक गाय थी।', 'एक गाय होती.'], { to: 'dattaram', k: 'close', gap: 0.5 });
    d.look = undefined;
    d.turn(r);
    r.turn(d);
    yield* S.say('dattaram', [`Rathod. ... ${pts2(X)}.`, `राठौड़। ... ${pts2(X)}।`, `राठोड. ... ${pts2(X)}.`], {
      to: 'raghu',
      k: 'close',
      gap: 1.4,
    });
    if (X <= F + 0.001) {
      yield* S.say('dattaram', ['1994 has company.', '1994 को साथी मिल गया।', '1994 ला सोबती मिळाला.'], {
        to: 'raghu',
        k: 'close',
        gap: 1.0,
      });
      yield* S.say('raghu', ['He would say the lights were on my side.', 'वो कहते, सिग्नल मेरे साथ थे।', 'ते म्हणाले असते, सिग्नल माझ्या बाजूने होते.'], {
        to: 'dattaram',
        k: 'close',
        gap: 0.7,
      });
    } else {
      yield* S.say(
        'dattaram',
        [
          'Better than your father in 1993. In 1993 he took the bridge.',
          '1993 वाले तेरे बाबा से अच्छा। 1993 में उन्होंने पुल पकड़ लिया था।',
          '1993 च्या तुझ्या बाबांपेक्षा बरं. 1993 मध्ये त्यांनी पूल पकडला होता.',
        ],
        { to: 'raghu', k: 'close', gap: 0.7 },
      );
      yield* S.say('raghu', ['He never told me about 1993.', '1993 की बात उन्होंने कभी नहीं बताई।', '1993 चं त्यांनी कधी सांगितलं नाही.'], {
        to: 'dattaram',
        k: 'over',
        gap: 0.7,
      });
    }
    d.g('give', { d: 1.6 });
    r.g('take', { d: 1.5 });
    S.later(0.8, () => SFX('coin'));
    yield* S.say(
      'dattaram',
      ['From everybody. It is not much. It is honest.', 'सबकी तरफ़ से। ज़्यादा नहीं है। ईमानदार है।', 'सगळ्यांकडून. जास्त नाही. प्रामाणिक आहे.'],
      { to: 'raghu', k: 'over', gap: 1.0 },
    );
    void m;
  },
  end() {
    const q = M05.f(2.2, 0.2);
    placePlayer(q[0], q[1], M05.round().K[0].yaw);
  },
};
SCN.M05_ledger = {
  place(S) {
    S.sky({ h: 1.2, rain: 0.15 });
    GRJ.set({ power: 1, shut: 1, comp: 1, rani: 2, rustom: 0, note: 1, sh0: 1, sh1: 0 });
    const q = GRJ.at('ledger');
    S.go(q[0], q[2]);
    S.hero(q[0], q[2], q[3], q[1]);
    S.cast('imran', ...GRJ.w(3.6, -4.0), GRJ.yaw + 1.2);
    S.side = 1;
  },
  *run(S) {
    const r = S.A.raghu,
      m = S.A.imran,
      p = (a, y, b) => GRJ.p(a, y, b),
      B = p(7.17, 0.78, -1.8),
      lamp = [p(6.9, 1.8, -2.4), B, 1.5];
    r.look = B;
    S.cut(S.wide(p(7.34, 1.26, -2.1), B, { p2: p(7.24, 1.14, -2.02), d: 7, fov: 32, raw: 1, lamp, name: 'the last line' }));
    yield 2.4;
    m.walk([GRJ.w(4.5, -3.7), GRJ.w(5.1, -2.9)], { sp: 0.9 });
    yield* S.say(
      'raghu',
      [
        'Gate 2, nine at night. Take the copy. ... This is not a customer.',
        'गेट 2, रात नौ बजे। कॉपी ले जाना। ... ये कोई ग्राहक नहीं है।',
        'गेट 2, रात्री नऊ. कॉपी घेऊन जा. ... हे कोणी गिऱ्हाईक नाही.',
      ],
      { stay: 1, gap: 0.9 },
    );
    yield* S.until(S.there(m), 3);
    r.turn(m);
    r.look = m;
    m.look = B;
    S.cut(S.two(r, m, { d: 2.4, name: 'he knows the line' }));
    yield 1.8;
    m.look = undefined;
    yield* S.say(
      'imran',
      [
        'He rang me that evening. Would I come along.',
        'उस शाम उनका फ़ोन आया था। पूछा, साथ चलेगा क्या।',
        'त्या संध्याकाळी त्यांचा फोन आला होता. म्हणाले, सोबत येतोस का.',
      ],
      { to: 'raghu', k: 'close', gap: 1.0 },
    );
    yield* S.say('raghu', ['And?', 'और?', 'आणि?'], { to: 'imran', k: 'close', gap: 0.9 });
    yield* S.say(
      'imran',
      [
        'I had a fare. To the airport. Eleven hundred rupees.',
        'मेरे पास सवारी थी। एयरपोर्ट की। ग्यारह सौ रुपये।',
        'माझ्याकडे भाडं होतं. एअरपोर्टचं. अकराशे रुपये.',
      ],
      { to: 'raghu', k: 'close', gap: 1.8 },
    );
    yield* S.say(
      'imran',
      ['I said: tomorrow, Suresh kaka. ... Tomorrow.', 'मैंने कहा: कल चलते हैं, सुरेश काका। ... कल।', 'मी म्हटलं: उद्या जाऊ, सुरेश काका. ... उद्या.'],
      { to: 'raghu', k: 'close', gap: 2.4 },
    );
    yield* S.say('raghu', ['What copy, Imran?', 'कौन सी कॉपी, इमरान?', 'कोणती कॉपी, इम्रान?'], { to: 'imran', k: 'over', gap: 0.8 });
    m.look = p(5.6, 0.2, -3.2);
    yield* S.say('imran', ['I did not ask.', 'मैंने पूछा नहीं।', 'मी विचारलं नाही.'], { to: 'raghu', k: 'close', gap: 2.2 });
    r.look = B;
    SFX('thud');
    yield 0.8;
    r.look = undefined;
    m.look = undefined;
    r.walk(...GRJ.w(5.75, -2.55), { sp: 0.7 });
    yield* S.until(S.there(r), 2);
    r.turn(m);
    yield* S.say(
      'raghu',
      ['Come. We push Rani in. It is going to rain.', 'चल। रानी को अंदर करते हैं। बारिश आने वाली है।', 'चल. राणीला आत घेऊ. पाऊस येणार आहे.'],
      { to: 'imran', k: 'over', gap: 1.6 },
    );
  },
  end() {
    const v = GAME.taxi,
      k = GRJ.at('kerb');
    if (v && VEHS.includes(v) && PL.on !== v) {
      Object.assign(v, { x: k[0], z: k[2], yaw: k[3], vx: 0, vz: 0, v: 0, w: 0 });
      v.y0 = v.y = Math.max(0, groundAt(v.x, v.z, 0.5));
    }
    const [x, z] = GRJ.w(-1.1, 1.5);
    placePlayer(x, z, GRJ.yaw);
  },
};
for (const n of ['M05_open', 'M05_meter', 'M05_ledger']) {
  SCN[n].again = () => {
    ACTI.keep();
    return {};
  };
  SCN[n].tidy = () => {
    if (CINE.reel && CINE.reel.L.length && !CINE.reel.stop) return;
    ACTI.clear();
  };
}

/* one leg of the round. q = what the meter has counted: { m, wait, hits, t }. Gives back what went wrong, or nothing */
function* meterLeg(c, i, q) {
  const l = M05.round().legs[i],
    limit = M05.limit(),
    name = ['To the sea', 'To CSMT', 'Back to the stone'][i],
    m = marker(l.b.x, l.b.z, { icon: 'M', label: ['Marine Drive', 'CSMT', 'Dhobi Talao'][i], r: 4 }),
    who = ['baliram', 'joshi', null][i],
    lane = M05.via(l),
    V = lane ? marker(lane[0], lane[1], { icon: 'M', label: 'Shorter', r: 1, hide: true }) : null;
  let run = 0,
    hit = MIS.bumps,
    bad = '',
    short = false,
    shown = '';
  if (who) {
    const w = kerbside(l.b),
      f = spotAt(l.b.x, l.b.z, l.b.yaw),
      z = blockAt(...f(2.9, 5)) >= 0 ? f(2.9, 5) : [w[0], w[1]];
    c.post = standIn(who, z[0], z[1], w[2]);
    if (who === 'baliram') c.tuba = { a: c.post };
  }
  UI.setRoute(m);
  /* he only asks where there is something to choose */
  const ask =
      V &&
      typeof ANSWER === 'function' &&
      beside(
        (function* () {
          yield () => run > 40 && !UI.talking;
          const a = yield* ANSWER('imran', M05.ask[i][0], M05.ask[i][1], { t: 8 });
          if (a === 1 && hyp(PL.x - V.x, PL.z - V.z) > 40) {
            short = true;
            UI.setRoute(V);
          }
        })(),
      ),
    talk = talker(M05.talk[i](() => ({ run, d: hyp(PL.x - m.x, PL.z - m.z) })));
  yield dt => {
    const v = PL.on;
    q.t += dt;
    DAY.h = M05.hour(q.t);
    if (v === c.v) {
      const d = Math.abs(v.v) * dt;
      q.m += d;
      run += d;
      if (Math.abs(v.v) < 1.4) q.wait += dt;
      if (MIS.bumps > hit) {
        q.hits += MIS.bumps - hit;
        hit = MIS.bumps;
        SFX('click');
      }
      if (!ask || ask.step(dt)) talk(dt);
    } else q.wait += dt;
    if (short && hyp(PL.x - V.x, PL.z - V.z) < 34) {
      short = false;
      UI.setRoute(m);
    }
    const s = v === c.v ? name + '  ·  ' + pts2(M05.read(q)) : 'Back to Rani  {enter}';
    if (s !== shown) UI.obj((shown = s));
    MIS.bar([Math.min(1, q.t / limit), ['The last local, 12.40', 'आख़िरी लोकल, 12:40', 'शेवटची लोकल, 12.40'], 1]);
    if (!cabOk(c.v)) bad = 'Rani did not make it to the stone';
    else if (q.t > limit) bad = 'The last local has left';
    return bad || (v === c.v && hyp(v.x - m.x, v.z - m.z) < 8 && Math.abs(v.v) < 1.6);
  };
  unmark(m);
  if (V) unmark(V);
  UI.obj('');
  if (bad) return bad;
  /* the stamp */
  if (who) {
    const a = c.post,
      v = c.v,
      w = toWorld(v, -(v.S.hw + 0.55), v.S.drv ? v.S.drv[2] + 0.1 : 0),
      z = toWorld(v, v.S.hw + 0.55, v.S.drv ? v.S.drv[2] : 0),
      near = hyp(a.b.x - w[0], a.b.z - w[1]) < hyp(a.b.x - z[0], a.b.z - z[1]) ? w : z;
    let t = 0;
    a.anim = null;
    a.walk(near[0], near[1], { sp: 1.7 });
    yield dt => {
      t += dt;
      q.wait += dt;
      q.t += dt * 0.5;
      IN.thr = 0;
      return t > 3.2 || !a.path;
    };
    a.turn({ x: v.x, z: v.z });
    a.look = 'me';
    a.g('give', { d: 1.2 });
    SFX('thud');
    SUBS.show(who, M05.stamp[who][CANON.picked('m02.' + who)] || M05.stamp[who].any);
    if (who === 'baliram' && CANON.picked('m02.baliram') !== 'shaken')
      for (const [f, at, d] of [
        [116.54, 1.6, 0.5],
        [130.81, 2.1, 0.5],
        [146.83, 2.6, 0.5],
        [174.61, 3.1, 0.9],
        [116.54, 4.2, 1.8],
      ])
        toot(f, at, d, 0.34);
    MIS.world.push({ a, t: 26 });
    c.post = null;
    yield wait(0.9);
    c.tuba = null;
  }
  return '';
}
M05.stamp = {
  baliram: {
    gently: [
      'The gentle one! Here is your stamp. And this is how the song ends.',
      'अरे, धीरे चलाने वाला! ये रही मुहर। और गाना ऐसे ख़त्म होता है।',
      'अरे, हळू चालवणारा! हा घ्या शिक्का. आणि गाणं असं संपतं.',
    ],
    shaken: [
      'You! She still has your note in her. Stamp. Go, go!',
      'तू! इसमें अब भी तेरा वाला सुर है। मुहर। जा, जा!',
      'तू! हिच्यात अजून तुझा सूर आहे. शिक्का. जा, जा!',
    ],
    any: ['A cab without a wedding! Here is your stamp.', 'बिना बारात की टैक्सी! ये रही मुहर।', 'वरातीशिवाय टॅक्सी! हा घ्या शिक्का.'],
  },
  joshi: {
    'on time': [
      'Attention please. The taxi from Dhobi Talao has arrived on time. As expected.',
      'कृपया ध्यान दीजिए। धोबी तालाब से आने वाली टैक्सी समय पर है। जैसी उम्मीद थी।',
      'कृपया लक्ष द्या. धोबी तलावहून येणारी टॅक्सी वेळेवर आहे. अपेक्षेप्रमाणे.',
    ],
    late: [
      'Attention please. The taxi from Dhobi Talao is early. I am saying this for the first time.',
      'कृपया ध्यान दीजिए। धोबी तालाब से आने वाली टैक्सी समय से पहले है। ये मैं पहली बार कह रहा हूँ।',
      'कृपया लक्ष द्या. धोबी तलावहून येणारी टॅक्सी वेळेआधी आहे. हे मी पहिल्यांदाच म्हणतोय.',
    ],
    any: ['Attention please. A taxi has arrived.', 'कृपया ध्यान दीजिए। एक टैक्सी आ पहुँची है।', 'कृपया लक्ष द्या. एक टॅक्सी आली आहे.'],
  },
};
/* what Imran asks where the ways part, and the two answers: the big road, the lanes */
M05.ask = [
  [
    [
      'Big road or lanes? The big one is quicker. The lanes are shorter.',
      'बड़ी सड़क या गलियाँ? बड़ी से जल्दी। गलियों से छोटा।',
      'मोठा रस्ता की गल्ल्या? मोठा लवकर. गल्ल्या जवळच्या.',
    ],
    [
      ['The big road.', 'बड़ी सड़क।', 'मोठा रस्ता.'],
      ['The lanes.', 'गलियाँ।', 'गल्ल्या.'],
    ],
  ],
  [
    ['Same question. Quick, or short?', 'वही सवाल। जल्दी, या छोटा?', 'तोच प्रश्न. लवकर, की जवळचा?'],
    [
      ['Quick.', 'जल्दी।', 'लवकर.'],
      ['Short.', 'छोटा।', 'जवळचा.'],
    ],
  ],
  [
    [
      'Last piece. Big road or lanes? ... Your father would not even have asked.',
      'आख़िरी टुकड़ा। बड़ी सड़क या गलियाँ? ... तेरे बाबा तो पूछते भी नहीं।',
      'शेवटचा तुकडा. मोठा रस्ता की गल्ल्या? ... तुझे बाबा विचारतही नसत.',
    ],
    [
      ['The big road.', 'बड़ी सड़क।', 'मोठा रस्ता.'],
      ['The lanes. Like him.', 'गलियाँ। उन्हीं की तरह।', 'गल्ल्या. त्यांच्यासारखंच.'],
    ],
  ],
];
M05.talk = [
  s => [
    [
      () => s().run > 150,
      [
        [
          'imran',
          ['He never told you about this night?', 'इस रात के बारे में कभी नहीं बताया उन्होंने?', 'या रात्रीबद्दल त्यांनी कधीच सांगितलं नाही?'],
          0.3,
        ],
        [
          'raghu',
          [
            'I asked him once where he goes at midnight. He said: to lose money.',
            'एक बार पूछा था, आधी रात को कहाँ जाते हो। बोले: पैसे हारने।',
            'एकदा विचारलं होतं, मध्यरात्री कुठे जाता. म्हणाले: पैसे हरायला.',
          ],
          1.5,
        ],
      ],
    ],
    [
      () => s().run > 1100,
      [
        [
          'imran',
          [
            'Look at that. The whole necklace, and nobody wears it.',
            'देख। पूरा हार, और पहनने वाला कोई नहीं।',
            'बघ. अख्खा हार, आणि घालणारं कोणी नाही.',
          ],
          1.5,
        ],
      ],
    ],
  ],
  s => [
    [
      () => s().run > 260,
      [
        ['raghu', ['If you had money. What would you do with it?', 'पैसे होते, तो क्या करता तू?', 'पैसे असते, तर काय केलं असतंस?'], 0.4],
        [
          'imran',
          [
            'A signboard. Rathod and Shaikh. ... Shaikh and Rathod, if my cousin paints it.',
            'एक बोर्ड। राठौड़ और शेख़। ... मेरा भाई पेंट करे, तो शेख़ और राठौड़।',
            'एक पाटी. राठोड आणि शेख. ... माझ्या भावाने रंगवली, तर शेख आणि राठोड.',
          ],
          0.6,
        ],
        ['raghu', ['There is room on the board.', 'बोर्ड पे जगह है।', 'पाटीवर जागा आहे.'], 0.9],
        [
          'imran',
          [
            '... Do not say that at midnight. I might believe it.',
            '... आधी रात को ऐसी बात मत कर। मान लूँगा।',
            '... मध्यरात्री असलं बोलू नकोस. खरं मानेन.',
          ],
          1.5,
        ],
      ],
    ],
  ],
  s => [
    [
      () => s().run > 240,
      [
        ['imran', ['At night I do not take J S S Road.', 'रात को मैं जे एस एस रोड नहीं पकड़ता।', 'रात्री मी जे एस एस रोड घेत नाही.'], 0.4],
        ['raghu', ['Because of the dogs?', 'कुत्तों की वजह से?', 'कुत्र्यांमुळे?'], 1.1],
        ['imran', ['... Because of the dogs.', '... कुत्तों की वजह से।', '... कुत्र्यांमुळे.'], 2],
      ],
    ],
  ],
];
campaign({
  id: 'M05',
  title: 'Midnight Meter',
  dev: 'मध्यरात्रीचा मीटर',
  act: 'Act I',
  brief: 'Once a year the lowest meter wins. The drivers wait at the stone in Dhobi Talao.',
  at: () => {
    const s = M05.round().K[0];
    return [s.x, s.z];
  },
  medal: ['Come back with no more on the meter than your father in 1994', () => (MIS.x.mine || 99) <= M05.round().father + 0.001],
  medal2: ['Drive the whole round without a scratch', () => !!MIS.x.q && MIS.x.q.hits === 0],
  films: ['M05_open', 'M05_meter', 'M05_ledger'],
  faces: ['imran'],
  told: [
    'One night a year the drivers of Dhobi Talao drive the short way. His father’s name stands in Dattaram’s book. And the last line in the ledger was an appointment: gate 2, nine at night. Imran was asked to come along. He had a fare.',
    'साल में एक रात धोबी तालाब के ड्राइवर छोटा रास्ता चलाते हैं। दत्ताराम की किताब में बाबा का नाम है। और बही की आख़िरी लाइन एक मुलाक़ात थी: गेट 2, रात नौ बजे। इमरान को साथ बुलाया था। उसके पास सवारी थी।',
    'वर्षातून एक रात्र धोबी तलावचे ड्रायव्हर जवळचा रस्ता चालवतात. दत्तारामच्या वहीत बाबांचं नाव आहे. आणि खातेवहीतली शेवटची ओळ ही एक भेट होती: गेट 2, रात्री नऊ. इम्रानला सोबत बोलावलं होतं. त्याच्याकडे भाडं होतं.',
  ],
  *run() {
    const k = MIS.take(),
      c = (M05.c = {}),
      first = MIS.i === GAME.mission && !JOBS.done.has('Midnight Meter');
    MIS.quiet();
    ACTI.run = true;
    ACTI.won = false;
    if (!first) ACTI.keep();
    if (k < 1) {
      CANON.day(Math.max(4, CANON.day()));
      ACTI.sky(0, 23.86);
      yield* film('M05_open', c);
      MIS.x.q = { m: 0, wait: 0, hits: 0, t: 0 };
      MIS.cp(1);
    }
    if (k < 4) {
      const q = (MIS.x.q = MIS.x.q || { m: 0, wait: 0, hits: 0, t: 0 }),
        R = M05.round();
      /* a new try always has the time that the rest of the way needs */
      if (k > 1) q.t = Math.min(q.t, M05.limit() - R.legs.slice(k - 1).reduce((n, l) => n + l.quick, 0) / M05.pace - 60);
      ACTI.sky(0, M05.hour(q.t));
      c.v = k ? M05.seat(k - 1) : GAME.taxi;
      if (PL.on !== c.v) M05.seat(Math.max(0, k - 1));
      c.im = standIn('imran', c.v.x, c.v.z, 0);
      c.im.ride(c.v, 'l');
      for (let i = Math.max(0, k - 1); i < 3; i++) {
        const bad = yield* meterLeg(c, i, q);
        if (bad) return { fail: bad };
        if (i < 2) MIS.cp(i + 2);
      }
      MIS.bar();
      yield () => !UI.talking;
      MIS.x.mine = c.mine = M05.read(q);
      if (c.im) c.im.leave();
      c.im = null;
      if (PL.on) exitVehicle(true);
      yield* film('M05_meter', c);
      MIS.cp(4);
    }
    MIS.bar();
    /* ---------- the last line ---------- */
    if (k < 5) {
      yield* turnPage(
        () => {
          ACTI.sky(0.15, 1.2);
          const q = GRJ.at('ledger');
          placePlayer(q[0], q[2], q[3]);
        },
        'One in the morning',
        'Rathod Motors',
      );
      yield* film('M05_ledger', c);
    }
    CANON.know('gate2', 'ledger');
    CANON.know('gate2', 'imran');
    CANON.add('imran', 4, 'told him about that evening');
    CANON.add('trust.workshop', 4, 'drove the short way with them');
    CANON.pick('m05.meter', (MIS.x.mine || 9) <= M05.round().father + 0.001 ? 'record' : 'home');
    ACTI.won = true;
    GRJ.set({ rustom: 1 });
    return MIS.pay((MIS.x.mine || 9) <= M05.round().father + 0.001 ? 900 : 500);
  },
});
/* the tuba leans on whoever holds the post at the sea */
HOOK.draw.push(() => {
  const c = M05.c,
    T = c && c.tuba;
  if (!T || !CINE.all.has(T.a)) return;
  const b = T.a.b;
  CINE.show(
    'tuba',
    b.x + Math.sin(b.yaw) * 0.32,
    b.y + 1.02,
    b.z + Math.cos(b.yaw) * 0.32,
    new THREE.Quaternion().setFromAxisAngle(YAX, b.yaw),
  );
});
TIDYUP.push(() => {
  const c = M05.c;
  M05.c = null;
  MIS.bar();
  if (!c) return;
  for (const a of [c.im, c.post]) if (a && CINE.all.has(a)) a.leave();
});
storyWords(`Once a year the lowest meter wins. The drivers wait at the stone in Dhobi Talao.|साल में एक बार सबसे कम मीटर जीतता है। ड्राइवर धोबी तालाब के पत्थर पर इंतज़ार कर रहे हैं।|वर्षातून एकदा सगळ्यात कमी मीटर जिंकतो. ड्रायव्हर धोबी तलावच्या दगडापाशी वाट बघतायत.
Come back with no more on the meter than your father in 1994|मीटर पर 1994 वाले बाबा से ज़्यादा न चढ़े|मीटरवर 1994 च्या बाबांपेक्षा जास्त आकडा नको
Drive the whole round without a scratch|पूरा चक्कर बिना खरोंच के लगाएँ|पूर्ण फेरी ओरखड्याशिवाय मारा
To the sea|समंदर तक|समुद्रापर्यंत
To CSMT|सीएसएमटी तक|सीएसएमटीपर्यंत
Back to the stone|वापस पत्थर तक|परत दगडापाशी
Shorter|छोटा रास्ता|जवळचा रस्ता
Rani did not make it to the stone|रानी पत्थर तक नहीं पहुँची|राणी दगडापर्यंत पोचली नाही
The last local has left|आख़िरी लोकल निकल गई|शेवटची लोकल निघून गेली
One in the morning|रात का एक बजा है|रात्रीचा एक वाजलाय
Midnight Meter|आधी रात का मीटर|मध्यरात्रीचा मीटर`);
