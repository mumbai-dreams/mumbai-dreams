/* ============================================================
   18m0b  M02 THREE THOUSAND DREAMS: a list on the back of a bill, a cab whose driver has fever, three passengers.
          One has to be on time, one wants to be driven gently, one draws windows for a place where people used to live.
          Nobody can ruin the day: whoever comes late or shaken pays less, and what is missing at night somebody lends, to be paid back whenever he can
   ============================================================ */
const M02 = {
  /* where they wave, and where they want to go */
  P: {
    joshi: [
      [262, -1204],
      [1046, -470],
    ],
    baliram: [
      [985, -1310],
      [420, -1480],
    ],
    tanvi: [
      [240, 205],
      [255, -1219],
    ],
  },
  need: 3000,
};
HOOK.load.push(() => {
  const sr = !!HUM.by.saree;
  Object.assign(CAST, {
    joshi: {
      name: ['Joshi', 'जोशी', 'जोशी'],
      full: ['Prabhakar Joshi', 'प्रभाकर जोशी', 'प्रभाकर जोशी'],
      col: '#b9cfe6',
      f0: 104,
      rate: 4.7,
      tract: 0.96,
      talk: 'talk1',
      listen: 'listen',
      idle: 'wait',
      pace: 1.2,
      seed: 231,
      wear: () => ({
        ty: 'uncle',
        head: FACE('h_mx3'),
        k: 'm',
        skin: srgb('#a06a45'),
        shirt: srgb('#e9ecef'),
        pant: srgb('#1f2a44'),
        size: 0.97,
        age: 0.95,
        fat: 0.1,
        g: [['lanyard', srgb('#1f3f8a')]],
      }),
    },
    baliram: {
      name: ['Baliram', 'बलीराम', 'बळीराम'],
      full: ['Baliram, Naya Zamana Brass Band', 'बलीराम, नया ज़माना ब्रास बैंड', 'बळीराम, नया जमाना ब्रास बँड'],
      col: '#ff9a86',
      f0: 118,
      rate: 5.0,
      tract: 0.98,
      grit: 0.3,
      talk: 'talk2',
      listen: 'laugh',
      idle: 'idle2',
      pace: 1.0,
      seed: 233,
      wear: () => ({
        ty: 'shop',
        head: FACE('h_a08'),
        k: 'm',
        skin: srgb('#7d4d31'),
        shirt: srgb('#a11f24'),
        pant: srgb('#a11f24'),
        size: 0.98,
        age: 0.55,
        fat: 0.55,
        g: [],
      }),
    },
    tanvi: {
      name: ['Tanvi', 'तन्वी', 'तन्वी'],
      full: ['Tanvi Shah', 'तन्वी शाह', 'तन्वी शाह'],
      col: '#a9d8c2',
      f0: 226,
      rate: 6.0,
      tract: 1.17,
      talk: 'ftalk1',
      listen: 'flisten',
      idle: 'fwait',
      pace: 1.4,
      seed: 235,
      wear: () => ({
        ty: sr ? 'kurti' : 'jacket',
        head: FACE('h_f10'),
        k: 'f',
        skin: srgb('#b07a52'),
        shirt: srgb('#dfe6e2'),
        tunic: srgb('#dfe6e2'),
        pant: srgb('#2f3b45'),
        size: 0.95,
        fat: -0.2,
        bag: srgb('#3b4a52'),
        g: [['lanyard', srgb('#d8a83a')]],
      }),
    },
  });
  /* a tuba from 1931, as she looks out of the window of a cab */
  CINE.prop.tuba = {
    pose: 'low',
    g(g) {
      const B = [K.brass ?? K.metal, 0xc9962e, 0.28, 0.9];
      g.mat(...B);
      g.push();
      g.mtx(new M4().makeRotationZ(-0.95).setPosition(0.12, 0.02, 0));
      g.lathe(
        0,
        0,
        [
          [0.024, -0.34],
          [0.034, -0.12],
          [0.052, 0.1],
          [0.09, 0.26],
          [0.16, 0.38],
          [0.235, 0.44],
          [0.24, 0.445],
          [0.228, 0.44],
          [0.15, 0.37],
          [0.075, 0.24],
          [0.03, 0.02],
        ],
        24,
      );
      g.mtx(null);
      g.pop();
      for (let i = 0; i < 3; i++)
        g.tube(
          Array.from({ length: 17 }, (_, k) => [
            -0.16 + Math.cos((k / 16) * TAU) * (0.2 - i * 0.045),
            -0.16 + Math.sin((k / 16) * TAU) * (0.27 - i * 0.05),
            i * 0.035 - 0.035,
          ]),
          0.021,
          8,
        );
      g.mat(K.metal, 0xcfd3d6, 0.25, 0.9);
      for (let i = 0; i < 3; i++)
        g.lathe(
          -0.22 + i * 0.05,
          0.05,
          [
            [0.014, -0.1],
            [0.014, 0.02],
            [0.02, 0.026],
            [0.001, 0.03],
          ],
          10,
        );
    },
  };
});

/* ---------- the cab of the day ---------- */
M02.cab = function (c, s) {
  if (PL.on) exitVehicle(true);
  if (!c.cab || !VEHS.includes(c.cab) || c.cab.wrecked) {
    c.cab = newVeh('taxi', s.x, s.z, s.yaw, { ai: 'mine', keep: true, sign: 1, lights: 0.5, mine: 1, day: 1 });
    VEHS.push(c.cab);
  }
  Object.assign(c.cab, { x: s.x, z: s.z, yaw: s.yaw, vx: 0, vz: 0, v: 0, w: 0, vy: 0, pitch: 0, roll: 0, steer: 0, hp: 100 });
  c.cab.y0 = c.cab.y = Math.max(0, groundAt(s.x, s.z, 0.5));
  return c.cab;
};
M02.seat = function (c, s) {
  const v = this.cab(c, s);
  enterVehicle(v);
  PL.x = v.x;
  PL.z = v.z;
  CAM.off = 0;
  CAM.snap = true;
  populateReset();
  return v;
};
M02.away = c => {
  const v = c && c.cab;
  if (!v) return;
  if (PL.on === v) exitVehicle(true);
  const i = VEHS.indexOf(v);
  if (i >= 0) VEHS.splice(i, 1);
  v.gone = true;
  v.keep = false;
  c.cab = null;
};
/* the pavement beside a place at the kerb */
const kerbside = s => {
  for (const o of [2.4, 3.2, 4.2, 5.2]) {
    const x = s.x + Math.cos(s.yaw) * o,
      z = s.z - Math.sin(s.yaw) * o;
    if (blockAt(x, z) >= 0 && !distSolid(x, z, 0.35)) return [x, z, Math.atan2(s.x - x, s.z - z)];
  }
  return sidewalkNear(s.x, s.z, 80);
};
const kerbAt = q => roadSpot(q[0], q[1], 160, 4);
/* a hum of brass: Hz, seconds from now, length, how loud */
const toot = (f, at = 0, d = 0.5, k = 0.3) => {
  if (!AUD.on()) return;
  const t = AUD.C.currentTime + 0.01 + at;
  AUD.note('sawtooth', f, t, 0.05, k, d, 620, AUD.bus);
  AUD.note('triangle', f / 2, t, 0.05, k * 0.8, d, 420, AUD.bus);
};

/* somebody who waits for a cab: he waves, he comes to the door when one stops, he gets in */
function* pickUp(c, id, o) {
  const s = kerbAt(M02.P[id][0]),
    w = kerbside(s),
    a = (c.who = standIn(id, w[0], w[1], w[2]));
  a.anim = a.p.o.k === 'f' ? 'fwave' : 'wave';
  if (o.with) c.tuba = { a };
  const m = marker(s.x, s.z, { icon: 'M', label: sayName(id), r: 3.6 });
  UI.setRoute(m);
  UI.obj(o.obj);
  yield () => PL.on && isCab(PL.on) && hyp(PL.x - m.x, PL.z - m.z) < 7 && Math.abs(PL.on.v) < 1.4;
  const v = PL.on;
  c.cab = v;
  unmark(m);
  UI.obj('');
  a.anim = null;
  let t = 0;
  yield dt => {
    t += dt;
    if (PL.on === v && Math.abs(v.v) < 3) {
      IN.thr = 0;
      v.vx *= Math.exp(-5 * dt);
      v.vz *= Math.exp(-5 * dt);
    }
    const q = toWorld(v, v.S.hw + 0.5, v.S.drv[2] - 0.6);
    if (!a.path) a.walk(q[0], q[1], { sp: 1.8 });
    return hyp(a.b.x - q[0], a.b.z - q[1]) < 0.7 || t > 7;
  };
  SFX('door');
  a.path = null;
  a.ride(v, o.seat || 'bl');
  a.look = undefined;
  yield wait(0.35);
}
/* he gets out, says what he thought of it, and goes his way */
function* setDown(c) {
  const a = c.who,
    v = c.cab;
  if (!a) return;
  SFX('door');
  a.unseat();
  const q = v && VEHS.includes(v) ? toWorld(v, v.S.hw + 0.8, 0.1) : [PL.x + 1, PL.z];
  a.put(q[0], q[1], (v ? v.yaw : 0) - PI / 2);
  a.look = 'me';
  c.tuba = null;
  yield wait(0.4);
}
const goesHisWay = c => {
  if (!c.who) return;
  MIS.world.push({ a: c.who, t: 5 });
  c.who = null;
};
/* the drive itself. o.lines = talk, o.tick(dt, state) = what is special about this passenger */
function* fareRide(c, id, o) {
  const s = kerbAt(M02.P[id][1]),
    m = marker(s.x, s.z, { icon: 'M', label: o.label, r: 4 }),
    talk = o.lines ? talker(o.lines(() => S)) : null,
    S = { t: 0, run: 0, left: 1e4, bumps: MIS.bumps, m, s };
  let look = 0;
  if (!o.blind) UI.setRoute(m);
  else UI.setRoute(null);
  UI.obj(o.obj);
  yield dt => {
    const v = PL.on;
    if (v !== c.cab) {
      UI.obj('Back to the cab  {enter}');
      return false;
    }
    S.t += dt;
    S.run += Math.abs(v.v) * dt;
    if ((look -= dt) < 0) {
      look = 1.1;
      const r = findRoute(PL.x, PL.z, m.x, m.z);
      S.left = r && r.len > 0 ? r.len : hyp(PL.x - m.x, PL.z - m.z);
    }
    if (talk) talk(dt);
    if (o.tick) o.tick(dt, S);
    else UI.obj(o.obj);
    if (!cabOk(v)) {
      S.dead = true;
      return true;
    }
    return hyp(v.x - m.x, v.z - m.z) < 7.5 && Math.abs(v.v) < 1.4 && !(S.busy && UI.talking);
  };
  unmark(m);
  UI.obj('');
  MIS.bar();
  S.bumps = MIS.bumps - S.bumps;
  return S;
}
/* what he has earned today goes into the shirt pocket, and at the end of the day on to the bench */
const fareIn = (n, words) => {
  MIS.x.purse = (MIS.x.purse || 0) + n;
  SFX('coin');
  UI.toast(tr(words || 'In the shirt pocket') + '  ·  ₹' + MIS.x.purse.toLocaleString('en-IN') + ' / 3,000');
};
/* the tuba leans out of the window behind him, and everything the road does goes through her */
HOOK.draw.push(() => {
  const c = M02.c,
    T = c && c.tuba,
    v = T && T.a.seat && T.a.seat.v;
  if (!T || !T.a.b) return;
  if (v) {
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(v.pitch || 0, v.yaw, v.roll || 0, 'YXZ')),
      p = inCar(v, 0.52, 1.02 + 0.012 * Math.sin(GU.uTime.value * 9) * Math.min(1, Math.abs(v.v) / 6), -0.55);
    CINE.show('tuba', p[0], p[1], p[2], q);
  } else {
    const b = T.a.b,
      q = new THREE.Quaternion().setFromAxisAngle(YAX, b.yaw);
    CINE.show('tuba', b.x + Math.sin(b.yaw) * 0.3, b.y + 1.02, b.z + Math.cos(b.yaw) * 0.3, q);
  }
});

/* ---------- 1. Prabhakar Joshi, who has said for thirty-four years that the train is late ---------- */
const TURNSAY = {
  L: [
    'Passengers are informed: the next turn is on the left.',
    'यात्रियों को सूचित किया जाता है: अगला मोड़ बाईं तरफ़ है।',
    'प्रवाशांना सूचना: पुढचं वळण डावीकडे आहे.',
  ],
  R: [
    'Passengers are informed: the next turn is on the right.',
    'यात्रियों को सूचित किया जाता है: अगला मोड़ दाईं तरफ़ है।',
    'प्रवाशांना सूचना: पुढचं वळण उजवीकडे आहे.',
  ],
  gap: ['Please mind the gap. It is a pothole.', 'कृपया अंतर पर ध्यान दें। वो गड्ढा है।', 'कृपया अंतराकडे लक्ष द्या. तो खड्डा आहे.'],
  slow: [
    'The taxi on this road is running late by approximately one bus.',
    'इस सड़क की टैक्सी लगभग एक बस की देरी से चल रही है।',
    'या रस्त्यावरची टॅक्सी अंदाजे एका बसच्या उशिराने धावत आहे.',
  ],
};
function* fareJoshi(c) {
  yield* pickUp(c, 'joshi', { obj: 'A man in uniform is waiting near Princess Street. Stop beside him' });
  const L = kerbAt(M02.P.joshi[1]),
    r = findRoute(PL.x, PL.z, L.x, L.z),
    limit = ((r ? r.len : 1500) / 8.2 + 34) * tune.mission_time,
    clock = t => 7.93 + 0.27 * Math.min(1.3, t / limit),
    hm = h => Math.floor(h) + '.' + String(Math.floor((h % 1) * 60)).padStart(2, '0');
  yield* say('joshi', [
    'Good morning. CSMT. My last announcement is at 8.12, and I have never been late.',
    'सुप्रभात। सीएसएमटी। मेरी आख़िरी उद्घोषणा 8:12 पे है, और मैं कभी लेट नहीं हुआ।',
    'सुप्रभात. सीएसएमटी. माझी शेवटची उद्घोषणा 8.12 ला आहे, आणि मला कधीच उशीर झालेला नाही.',
  ]);
  let said = 0,
    b0 = MIS.bumps,
    gap = 0,
    turn = null,
    shown = '';
  const S = yield* fareRide(c, 'joshi', {
    label: 'CSMT',
    obj: 'To CSMT before 8.12',
    lines: st => [
      [
        () => st().run > 260,
        [
          [
            'joshi',
            [
              'From tomorrow it is a recording. A lady from Pune. Very good voice. She never coughs.',
              'कल से रिकॉर्डिंग बजेगी। पुणे की एक महिला। बहुत अच्छी आवाज़। कभी खाँसती नहीं।',
              'उद्यापासून रेकॉर्डिंग. पुण्याच्या एक बाई. फार छान आवाज. कधीच खोकत नाहीत.',
            ],
            0.4,
          ],
          ['raghu', ['And you?', 'और आप?', 'आणि तुम्ही?'], 0.4],
          [
            'joshi',
            [
              'Thirty-four years I have said that the train is late. Once, I would like to say that something has arrived.',
              'चौंतीस साल मैंने कहा कि गाड़ी लेट है। एक बार कहना चाहता हूँ कि कुछ आ गया है।',
              'चौतीस वर्षं मी सांगितलं की गाडी उशिराने धावतेय. एकदा सांगायचंय, की काहीतरी आलंय.',
            ],
            1.6,
          ],
        ],
      ],
      [() => MIS.bumps > b0, [['joshi', TURNSAY.gap, 2]]],
      [() => st().t > limit * 0.72 && st().left > 420, [['joshi', TURNSAY.slow, 2]]],
    ],
    tick(dt, st) {
      const h = clock(st.t),
        o = 'To CSMT before 8.12  ·  ' + hm(h);
      DAY.h = h;
      if (o !== shown) UI.obj((shown = o));
      /* he announces the turns: twice, and once more when he has forgotten that he is not at work */
      gap -= dt;
      const q = UI.step,
        far = q && UI.route ? q.at - (UI.route.at || 0) : 1e9;
      if (said < 3 && gap < 0 && !UI.talking && far < 110 && far > 35 && q !== turn) {
        const k = /L$/.test(q.k) ? 'L' : /R$/.test(q.k) ? 'R' : null;
        turn = q;
        if (k) {
          said++;
          gap = 22;
          SUBS.show('joshi', TURNSAY[k]);
        }
      }
    },
  });
  if (S.dead) return S;
  const ok = S.t <= limit,
    now = hm(clock(S.t));
  yield* setDown(c);
  if (ok) {
    yield* say('joshi', [`${now}. I shall remember you.`, `${now.replace('.', ':')}। आप याद रहेंगे।`, `${now}. तुम्ही लक्षात राहाल.`]);
    fareIn(1050);
    goesHisWay(c);
    yield wait(3.2);
    SFX('ring');
    yield wait(1.3);
    yield* say(
      'joshi',
      [
        'Attention please. The taxi outside platform one ... has arrived on time.',
        'कृपया ध्यान दीजिए। प्लेटफ़ॉर्म एक के बाहर वाली टैक्सी ... समय पर पहुँच गई है।',
        'कृपया लक्ष द्या. प्लॅटफॉर्म एकच्या बाहेरची टॅक्सी ... वेळेवर आली आहे.',
      ],
      5.4,
    );
  } else {
    yield* say('joshi', [
      `${now}. The lady from Pune is already speaking. ... She does have a good voice.`,
      `${now.replace('.', ':')}। पुणे वाली महिला बोलने लगी है। ... आवाज़ तो अच्छी है।`,
      `${now}. पुण्याच्या बाई बोलायला लागल्या आहेत. ... आवाज छानच आहे.`,
    ]);
    fareIn(900);
    goesHisWay(c);
  }
  CANON.pick('m02.joshi', ok ? 'on time' : 'late');
  return { ok };
}

/* ---------- 2. Baliram and the tuba, born in 1931 ---------- */
function* fareBaliram(c) {
  yield* pickUp(c, 'baliram', { obj: 'A brass band is short of a cab. Stop beside the tuba', seat: 'br', with: 1 });
  yield* say('baliram', ['Room for two? She likes the window.', 'दो की जगह है? इसको खिड़की चाहिए।', 'दोघांना जागा आहे? हिला खिडकी लागते.']);
  yield* say('baliram', [
    'And slowly in the corners. She was born in 1931.',
    'और मोड़ पे धीरे। 1931 की पैदाइश है इसकी।',
    'आणि वळणावर हळू. 1931 चा जन्म आहे हिचा.',
  ]);
  let shake = MIS.x.shake || 0,
    lv = 0,
    lb = MIS.bumps,
    q = 0,
    last = 0;
  const S = yield* fareRide(c, 'baliram', {
    label: 'Wedding hall',
    obj: 'To the wedding hall, gently',
    lines: st => [
      [() => last > 0.05, [['baliram', ['She says: pothole.', 'कह रही है: गड्ढा।', 'म्हणतेय: खड्डा.'], 2]]],
      [
        () => st().run > 130,
        [
          [
            'baliram',
            [
              'Four thousand weddings. I know the beginning of every song, and the end of none. By then everybody is eating.',
              'चार हज़ार शादियाँ। हर गाने की शुरुआत आती है, अंत किसी का नहीं। तब तक सब खाने बैठ जाते हैं।',
              'चार हजार लग्नं. प्रत्येक गाण्याची सुरुवात येते, शेवट एकाचाही नाही. तोवर सगळे जेवायला बसतात.',
            ],
            0.5,
          ],
          ['raghu', ['And then you stop?', 'और आप रुक जाते हैं?', 'आणि मग तुम्ही थांबता?'], 0.4],
          [
            'baliram',
            [
              'Then the uncle with the envelope says: enough. Once, I want to play in a hall. With chairs. And people who stay until it is over.',
              'फिर लिफ़ाफ़े वाले चाचा कहते हैं: बस। एक बार किसी हॉल में बजाना है। कुर्सियों वाले। और लोग जो ख़त्म होने तक बैठें।',
              'मग पाकीटवाले काका म्हणतात: पुरे. एकदा एखाद्या सभागृहात वाजवायचंय. खुर्च्या असलेल्या. आणि शेवटपर्यंत बसणारी माणसं.',
            ],
            1.6,
          ],
        ],
      ],
      [
        () => shake > 0.6,
        [
          [
            'baliram',
            ['Brother. She has a bad back, and so have I.', 'भाई। इसकी कमर ख़राब है, और मेरी भी।', 'भाऊ. हिची कंबर दुखते, आणि माझीही.'],
            2,
          ],
        ],
      ],
    ],
    tick(dt, st) {
      const v = PL.on,
        side = Math.abs((v.w || 0) * v.v),
        jerk = Math.abs(v.v - lv) / Math.max(dt, 1e-3);
      lv = v.v;
      let k = Math.max(0, side - 3.4) * 0.045 + Math.max(0, jerk - 7) * 0.02;
      if (MIS.bumps > lb) {
        lb = MIS.bumps;
        k += 0.16 / dt;
      }
      shake = sat(shake + k * dt - 0.006 * dt);
      last = Math.max(last * Math.exp(-dt), k * dt);
      MIS.x.shake = +shake.toFixed(2);
      if ((q -= dt) < 0 && k > 0.12) {
        q = 0.9;
        toot(k * dt > 0.1 ? 58.27 : 77.78, 0, 0.4, 0.34);
      }
      MIS.bar([shake, ['The tuba', 'टुबा', 'ट्युबा'], 1]);
      void st;
    },
  });
  if (S.dead) return S;
  const ok = shake < 0.55;
  yield* setDown(c);
  if (ok) {
    yield* say('baliram', [
      'Not one wrong note. Wait. This is how it ends.',
      'एक भी सुर ग़लत नहीं। रुको। ये ऐसे ख़त्म होता है।',
      'एकही सूर चुकला नाही. थांब. हे असं संपतं.',
    ]);
    /* the end of the song that nobody ever hears */
    for (const [f, t, d] of [
      [116.54, 0, 0.5],
      [130.81, 0.5, 0.5],
      [146.83, 1.0, 0.5],
      [174.61, 1.5, 0.9],
      [155.56, 2.5, 0.45],
      [146.83, 2.95, 0.45],
      [130.81, 3.4, 0.45],
      [116.54, 3.9, 1.8],
    ])
      toot(f, t, d, 0.4);
    yield wait(6.0);
    fareIn(1050);
  } else {
    yield* say('baliram', [
      'She has a new note now. We shall keep it for the uncle with the envelope.',
      'इसमें एक नया सुर आ गया है। लिफ़ाफ़े वाले चाचा के लिए रख लेंगे।',
      'हिच्यात एक नवा सूर आलाय. पाकीटवाल्या काकांसाठी ठेवू.',
    ]);
    toot(65.41, 0, 1.2, 0.4);
    yield wait(1.2);
    fareIn(850);
  }
  goesHisWay(c);
  CANON.pick('m02.baliram', ok ? 'gently' : 'shaken');
  return { ok };
}

/* ---------- 3. Tanvi Shah, who draws windows ---------- */
function* fareTanvi(c) {
  yield* pickUp(c, 'tanvi', { obj: 'A young woman with a roll of plans. Stop beside her' });
  yield* say('tanvi', [
    'Gate 2, Surya Cityworks. No need for a map. Drive towards the two cranes.',
    'गेट 2, सूर्या सिटीवर्क्स। नक्शे की ज़रूरत नहीं। दोनों क्रेन की तरफ़ चलाइए।',
    'गेट 2, सूर्या सिटीवर्क्स. नकाशाची गरज नाही. दोन क्रेनच्या दिशेने चला.',
  ]);
  let line = false,
    asked = 0,
    pick = null,
    talkOf = null;
  const quiet = () => asked !== 1,
    Q = [
      'Did somebody live there once? You look as if you knew.',
      'वहाँ कभी कोई रहता था क्या? आप ऐसे देख रहे हैं जैसे जानते हों।',
      'तिथे कधी कोणी राहायचं का? तुम्ही असे बघताय, जसं माहितीये.',
    ],
    A = [
      ['I broke a window there when I was nine.', 'नौ साल का था, जब वहाँ एक काँच तोड़ा था।', 'नऊ वर्षांचा होतो, तेव्हा तिथली एक काच फोडली होती.'],
      [
        'Hold your sheet against the light. Somebody rubbed something out.',
        'अपनी शीट रोशनी में देखिए। किसी ने कुछ मिटाया है।',
        'तुमची शीट उजेडात धरा. कोणीतरी काहीतरी खोडलंय.',
      ],
      ['(Say nothing.)', '(चुप रहो।)', '(काही बोलू नकोस.)'],
    ],
    ask = function* () {
      /* without the little menu he simply says the first one */
      const menu = typeof ANSWER === 'function',
        i = menu ? yield* ANSWER('tanvi', Q, A, { t: 9 }) : 0;
      pick = i;
      const L =
        i === 0
          ? [
              ['tanvi', ['... In which building?', '... कौन सी बिल्डिंग में?', '... कोणत्या इमारतीत?']],
              ['raghu', ['Meher Mansion.', 'मेहर मैंशन।', 'मेहर मॅन्शन.']],
              [
                'tanvi',
                [
                  'That name is not on my sheet. ... I am writing it down.',
                  'ये नाम मेरी शीट पर नहीं है। ... लिख लेती हूँ।',
                  'हे नाव माझ्या शीटवर नाही. ... लिहून घेते.',
                ],
              ],
            ]
          : i === 1
            ? [
                [
                  'tanvi',
                  [
                    'Nobody rubs anything out. We have software for that.',
                    'मिटाता कोई नहीं। उसके लिए सॉफ़्टवेयर है।',
                    'कोणी खोडत नाही. त्यासाठी सॉफ्टवेअर आहे.',
                  ],
                ],
                ['tanvi', ['... I will look.', '... देखूँगी।', '... बघते.']],
              ]
            : [];
      for (const [who, t] of menu ? L : [['tanvi', Q], ['raghu', A[0]], ...L]) {
        yield () => !UI.talking;
        yield wait(0.35);
        SUBS.show(who, t);
      }
      yield () => !UI.talking;
    };
  const S = yield* fareRide(c, 'tanvi', {
    label: 'Gate 2',
    obj: 'Drive towards the two cranes',
    blind: true,
    lines: st => [
      [
        () => quiet() && st().run > 60,
        [
          [
            'tanvi',
            [
              'I draw windows. Eleven hundred so far. Mine at home looks at a wall.',
              'मैं खिड़कियाँ बनाती हूँ। अब तक ग्यारह सौ। मेरे घर की खिड़की के सामने दीवार है।',
              'मी खिडक्या काढते. आतापर्यंत अकराशे. माझ्या घरच्या खिडकीसमोर भिंत आहे.',
            ],
            0.6,
          ],
          ['raghu', ['And what was there before the windows?', 'और खिड़कियों से पहले वहाँ क्या था?', 'आणि खिडक्यांच्या आधी तिथे काय होतं?'], 0.4],
          [
            'tanvi',
            [
              'Nothing. Vacant land. I checked, it is my own sheet.',
              'कुछ नहीं। ख़ाली ज़मीन। मैंने देखा है, मेरी ही शीट है।',
              'काहीच नाही. मोकळी जागा. मी पाहिलंय, माझीच शीट आहे.',
            ],
            0.9,
          ],
        ],
      ],
      [
        () => asked === 2 && st().run > 700,
        [
          [
            'tanvi',
            [
              'One day I want to build a school. With a yard in the middle, so that everybody sees everybody.',
              'एक दिन स्कूल बनाना है। बीच में आँगन, ताकि सब सबको देख सकें।',
              'एक दिवस शाळा बांधायचीय. मध्ये अंगण, म्हणजे सगळे सगळ्यांना दिसतील.',
            ],
            0.6,
          ],
          ['raghu', ['We had that. It was called a chawl.', 'वो तो था हमारे यहाँ। चॉल कहते थे उसे।', 'ते होतं आमच्याकडे. चाळ म्हणायचे त्याला.'], 1.4],
        ],
      ],
      [
        () => line === 1,
        [
          [
            'tanvi',
            ['All right. With a map. The cranes have moved.', 'ठीक है। नक्शे से ही सही। क्रेन घूम गई हैं।', 'बरं. नकाशाने जाऊ. क्रेन फिरल्यात.'],
            1,
          ],
        ],
      ],
    ],
    tick(dt, st) {
      if (!line && (st.t > 70 || st.left < 260)) {
        line = st.left < 260 ? 2 : 1;
        UI.setRoute(st.m);
      }
      UI.obj(line ? 'To gate 2, Surya Cityworks' : 'Drive towards the two cranes');
      /* her question comes when she has said what is on her sheet */
      if (!asked && st.run > 330 && !UI.talking) {
        asked = 1;
        talkOf = beside(ask());
      }
      if (asked === 1 && talkOf.step(dt)) asked = 2;
      st.busy = asked === 1;
    },
  });
  if (S.dead) return S;
  yield () => !UI.talking;
  yield* setDown(c);
  yield* say('tanvi', [
    'Tomorrow belongs to everyone. I did not write that. ... Keep the change.',
    '“आने वाला कल सबका है।” मैंने नहीं लिखा। ... छुट्टे रख लीजिए।',
    '“उद्या सगळ्यांचा आहे.” मी नाही लिहिलं ते. ... सुट्टे ठेवा.',
  ]);
  fareIn(1100);
  goesHisWay(c);
  CANON.pick('m02.tanvi', ['window', 'look again', 'silent'][pick ?? 2]);
  CANON.know('address', 'survey');
  return { ok: true };
}
/* ---------- the scenes ---------- */
SCN.M02_open = {
  place(S, c) {
    S.sky({ h: 7.35, rain: 0.2 });
    const k = GRJ.at('kerb'),
      q = GRJ.at('tapri'),
      t = GRJ.at('tai'),
      v = (S.v = M02.cab(c, { x: k[0], z: k[2], yaw: k[3] }));
    S.go(q[0], q[2]);
    v.lights = 0.5;
    S.set(q[0], q[2], 6);
    const r = S.hero(q[0], q[2], q[3], q[1]);
    r.hold('R', 'glass');
    S.cast('tai', t[0], t[2], t[3]).hold('R', 'kettle', 'low');
    const s = GRJ.at('seat');
    S.cast('rustom', ...GRJ.w(-6.15, 2.6), GRJ.yaw + 1.2).hold('L', 'paper', 'chest');
    S.cast('imran', ...GRJ.w(-1.0, 5.0), GRJ.yaw + PI + 0.9);
    void s;
    S.side = 1;
  },
  *run(S) {
    const r = S.A.raghu,
      u = S.A.rustom,
      m = S.A.imran,
      t = S.A.tai,
      p = (a, y, b) => GRJ.p(a, y, b);
    u.look = p(-6.0, 1.1, 3.0);
    S.cut(S.wide(p(-1.4, 1.75, 7.4), p(-5.0, 1.25, 2.4), { p2: p(-2.0, 1.65, 6.6), d: 7, fov: 36, see: [r], name: 'tea at seven' }));
    yield 2.0;
    yield* S.say(
      'rustom',
      [
        'Fuse. Belt. Battery. Plugs, four. Oil, the good one.',
        'फ़्यूज़। पट्टा। बैटरी। प्लग, चार। तेल, अच्छा वाला।',
        'फ्यूज. पट्टा. बॅटरी. प्लग, चार. तेल, चांगलं.',
      ],
      { to: 'raghu', k: 'over', gap: 0.5 },
    );
    r.turn(u);
    u.look = undefined;
    yield* S.say('raghu', ['Did I say I was opening it?', 'मैंने कब कहा कि खोल रहा हूँ?', 'मी कधी म्हटलं, उघडतोय म्हणून?'], {
      to: 'rustom',
      k: 'close',
      gap: 0.7,
    });
    yield* S.say(
      'rustom',
      [
        'Three thousand. Two thousand nine hundred, if they know me.',
        'तीन हज़ार। दो हज़ार नौ सौ, अगर पहचान गए तो।',
        'तीन हजार. दोन हजार नऊशे, ओळखलं तर.',
      ],
      { to: 'raghu', k: 'close', gap: 0.6 },
    );
    m.walk(...GRJ.w(-3.6, 3.9), { sp: 1.4 });
    m.look = r;
    S.cut(S.past(r, m, { fov: 32, name: 'Imran comes' }));
    yield* S.until(S.there(m), 4);
    r.turn(m);
    m.turn(r);
    yield* S.say(
      'imran',
      [
        'Three of our drivers have fever. One of their cabs does not.',
        'तीन ड्राइवरों को बुख़ार है। उनकी एक गाड़ी को नहीं।',
        'तीन ड्रायव्हरना ताप आहे. त्यांच्या एका गाडीला नाही.',
      ],
      { to: 'raghu', k: 'over', gap: 0.5 },
    );
    yield* S.say('raghu', ['One day.', 'एक दिन।', 'एकच दिवस.'], { to: 'imran', k: 'close', gap: 0.6 });
    t.look = r;
    yield* S.say(
      'tai',
      ['That is what your father said. In 1986.', 'तेरे बाबा ने भी यही कहा था। 1986 में।', 'तुझे बाबाही हेच म्हणाले होते. 1986 मध्ये.'],
      { to: 'raghu', k: 'close', gap: 1.0 },
    );
  },
  end(S, c) {
    if (S.A.raghu) S.A.raghu.hold('R', null);
    const k = GRJ.at('kerb');
    M02.seat(c, { x: k[0], z: k[2], yaw: k[3] });
  },
};
SCN.M02_end = {
  place(S, c) {
    S.sky({ h: 19.3, rain: 0 });
    const k = GRJ.at('kerb');
    M02.cab(c, { x: k[0], z: k[2], yaw: k[3] });
    const q = GRJ.at('tapri'),
      t = GRJ.at('tai');
    S.go(q[0], q[2]);
    S.set(q[0], q[2], 6);
    S.hero(q[0], q[2], q[3], q[1]).hold('R', 'cash', 'low');
    S.cast('tai', t[0], t[2], t[3]);
    S.cast('rustom', ...GRJ.w(-6.0, 2.7), GRJ.yaw + 1.3);
    S.cast('kavya', ...GRJ.w(-3.4, 3.4), GRJ.yaw - 1.9);
    S.side = 1;
  },
  *run(S, c) {
    const r = S.A.raghu,
      u = S.A.rustom,
      k = S.A.kavya,
      t = S.A.tai,
      p = (a, y, b) => GRJ.p(a, y, b),
      full = (MIS.x.purse || c.purse || 0) >= M02.need,
      lamp = [p(-4.6, 2.3, 2.6), p(-4.8, 1.2, 2.6), 1.8];
    S.cut(
      S.wide(p(-1.8, 1.7, 6.8), p(-4.9, 1.2, 2.5), { p2: p(-2.3, 1.6, 6.0), d: 6, fov: 34, see: [r], lamp, name: 'the day is counted' }),
    );
    r.g('give', { d: 2.2 });
    S.later(1.0, () => {
      r.hold('R', null);
      SFX('paper');
    });
    yield 1.4;
    if (full)
      yield* S.say('raghu', ['Three thousand. And a tuba in my ear.', 'तीन हज़ार। और कान में एक टुबा।', 'तीन हजार. आणि कानात एक ट्युबा.'], {
        to: 'rustom',
        k: 'over',
        gap: 0.6,
      });
    else {
      yield* S.say('raghu', ['It is not quite three thousand.', 'पूरे तीन हज़ार नहीं हैं।', 'पूर्ण तीन हजार नाहीत.'], {
        to: 'rustom',
        k: 'over',
        gap: 0.6,
      });
      t.g('give', { d: 1.8 });
      S.later(0.8, () => SFX('coin'));
      yield* S.say('tai', ['Now it is. Whenever you can.', 'अब हो गए। जब हो सके तब।', 'आता झाले. जमेल तेव्हा.'], {
        to: 'raghu',
        k: 'close',
        gap: 1.0,
      });
    }
    r.turn(k);
    yield* S.say('kavya', ['Baba needed a week for that.', 'बाबा को इसमें हफ़्ता लगता था।', 'बाबांना याला आठवडा लागायचा.'], {
      to: 'raghu',
      k: 'close',
      mr: 1,
      gap: 0.5,
    });
    yield* S.say('raghu', ['Baba gave half of it back.', 'बाबा आधा वापस दे देते थे।', 'बाबा अर्धे परत द्यायचे.'], {
      to: 'kavya',
      k: 'close',
      mr: 1,
      gap: 1.2,
    });
    u.turn(r);
    r.turn(u);
    u.g('take', { d: 1.5 });
    yield* S.say('rustom', ['Tomorrow at nine. Bring your hands.', 'कल नौ बजे। अपने हाथ ले आना।', 'उद्या नऊ वाजता. हात घेऊन ये.'], {
      to: 'raghu',
      k: 'over',
      gap: 0.9,
    });
    u.walk(...GRJ.w(-11, 5.4), { sp: 0.8 });
    S.cut(
      S.wide(p(-2.6, 1.6, 5.2), p(-5.2, 1.5, 0.4), { p2: p(-3.2, 1.6, 4.6), d: 6, fov: 34, see: [], lamp, name: 'one light in the lane' }),
    );
    yield 2.6;
  },
  end(S, c) {
    if (S.A.raghu) S.A.raghu.hold('R', null);
    M02.away(c);
    const q = GRJ.at('tapri');
    placePlayer(q[0], q[2], q[3]);
  },
};
for (const n of ['M02_open', 'M02_end']) {
  SCN[n].again = () => {
    ACTI.keep();
    M02.stage();
    return { purse: M02.need };
  };
  SCN[n].tidy = (S, c) => {
    M02.away(c);
    if (CINE.reel && CINE.reel.L.length && !CINE.reel.stop) return;
    ACTI.clear();
  };
}
/* the garage as M01 has left it: one shutter up, no current, Rani under her sheet */
M02.stage = () =>
  GRJ.set({ power: 0, shut: 0, comp: 0, rani: 0, rustom: 0, scoot: 0, note: 1, grow: 0, bed: 0, rec: 1, farewell: 0, sh0: 1, sh1: 0 });

campaign({
  id: 'M02',
  title: 'Three Thousand Dreams',
  dev: 'तीन हजार स्वप्नं',
  act: 'Act I',
  brief: 'A cab for one day, three passengers, and a list on the back of a bill.',
  at: () => GRJ.xz('tapri'),
  medal: ['Give all three passengers what they came for', () => MIS.x.good === 3],
  par: 660,
  films: ['M02_open', 'M02_end'],
  faces: ['imran', 'rustom', 'tai', 'kavya'],
  told: [
    'A fuse, a belt, a battery: three thousand rupees. Arjun drove for one day and earned it from a man who announces trains, a tuba, and a woman who draws windows where Chandan Lane used to be.',
    'एक फ़्यूज़, एक पट्टा, एक बैटरी: तीन हज़ार रुपये। अर्जुन ने एक दिन गाड़ी चलाई और कमाए: ट्रेनों की उद्घोषणा करने वाले से, एक टुबा से, और उस लड़की से जो वहाँ खिड़कियाँ बनाती है जहाँ चंदन गली थी।',
    'एक फ्यूज, एक पट्टा, एक बॅटरी: तीन हजार रुपये. अर्जुनने एक दिवस गाडी चालवली आणि ते कमावले: ट्रेनच्या उद्घोषणा करणाऱ्याकडून, एका ट्युबाकडून, आणि जिथे चंदन गल्ली होती तिथे खिडक्या काढणाऱ्या मुलीकडून.',
  ],
  *run() {
    const k = MIS.take(),
      c = (M02.c = {}),
      first = MIS.i === GAME.mission && !JOBS.done.has('Three Thousand Dreams');
    ACTI.run = true;
    ACTI.won = false;
    if (!first) ACTI.keep();
    M02.stage();
    MIS.quiet();
    const good = o => {
      if (o.ok) MIS.x.good = (MIS.x.good || 0) + 1;
    };
    /* a new part of the day begins somewhere else, with the wheel in his hands */
    const later = function* (h, rain, from, a, b) {
      yield* turnPage(
        () => {
          ACTI.sky(rain, h);
          const t = kerbAt(from);
          M02.seat(c, t);
        },
        a,
        b,
      );
    };
    if (k < 1) {
      CANON.day(Math.max(2, CANON.day()));
      ACTI.sky(0.2, 7.35);
      yield* film('M02_open', c);
      MIS.cp(1);
    }
    if (k < 2) {
      ACTI.sky(0.15, 7.75);
      if (k === 1) {
        const q = GRJ.at('kerb');
        M02.seat(c, { x: q[0], z: q[2], yaw: q[3] });
      }
      const r = yield* fareJoshi(c);
      if (r.dead) return { fail: 'The cab is finished' };
      good(r);
      MIS.cp(2);
    }
    if (k < 3) {
      yield* later(11.3, 0, M02.from[0], 'Later that morning', 'Crawford Market');
      const r = yield* fareBaliram(c);
      if (r.dead) return { fail: 'The cab is finished' };
      good(r);
      MIS.cp(3);
    }
    if (k < 4) {
      yield* later(17.35, 0, M02.from[1], 'In the afternoon', 'Churchgate');
      const r = yield* fareTanvi(c);
      if (r.dead) return { fail: 'The cab is finished' };
      good(r);
      MIS.cp(4);
    }
    ACTI.sky(0, 19.3);
    yield* film('M02_end', c);
    /* the list costs three thousand. What is more stays in his pocket; what is missing he owes at the tea stall */
    const rest = (MIS.x.purse || 0) - M02.need;
    if (rest < 0 && first) CANON.pick('m02.tai', -rest);
    CANON.add('rustom', 3, 'earned the list in one day');
    CANON.add('trust.workshop', 2, 'back behind a wheel');
    CANON.add('kavya', 1, 'said something about Baba');
    ACTI.won = true;
    GRJ.set({ rustom: 1 });
    return MIS.pay(Math.max(0, rest));
  },
});
/* where the second and the third part of the day begin, a street before the next passenger */
M02.from = [
  [1036, -1180],
  [70, 180],
];
TIDYUP.push(() => {
  const c = M02.c;
  M02.c = null;
  if (!c) return;
  c.tuba = null;
  M02.away(c);
});
/* what Sunanda Tai has lent him he may give back at her stall, whenever he can */
{
  const f = () => {
    const n = CANON.picked('m02.tai');
    if (!(n > 0) || CANON.picked('m02.back') || GAME.active || PL.on || UI.talking || PL.money < n) return null;
    const [x, z] = GRJ.xz('tapri'),
      t = GRJ.at('tai');
    if (hyp(PL.x - x, PL.z - z) > 1.7 || (GRJ.on() && !PEDS.some(p => !p.gone && p.st !== 'down' && hyp(p.x - t[0], p.z - t[2]) < 1.6)))
      return null;
    return {
      txt: 'Give Sunanda Tai her money back  ·  ₹' + n,
      fn: () => {
        if (!deal('Sunanda Tai', n, () => {}, 'm02.tai').ok) return;
        CANON.pick('m02.back', 'paid');
        CANON.add('tai', 5, 'gave her the money back');
        SUBS.show('tai', ['I had written that on water.', 'वो तो मैंने पानी पे लिखा था।', 'ते मी पाण्यावर लिहिलं होतं.']);
      },
    };
  };
  f.first = true;
  HOOK.act.push(f);
}
storyWords(`Three Thousand Dreams|तीन हज़ार सपने|तीन हजार स्वप्नं
A cab for one day, three passengers, and a list on the back of a bill.|एक दिन की टैक्सी, तीन सवारियाँ, और बिल के पीछे लिखी एक सूची।|एका दिवसाची टॅक्सी, तीन प्रवासी, आणि बिलामागे लिहिलेली एक यादी.
Give all three passengers what they came for|तीनों सवारियों को वो दें जिसके लिए वो आई थीं|तिन्ही प्रवाशांना ते द्या, ज्यासाठी ते आले होते
A man in uniform is waiting near Princess Street. Stop beside him|प्रिंसेस स्ट्रीट के पास वर्दी में एक आदमी इंतज़ार कर रहा है। उसके पास रुकें|प्रिन्सेस स्ट्रीटजवळ गणवेशातला एक माणूस वाट बघतोय. त्याच्याजवळ थांबा
To CSMT before 8.12|8:12 से पहले सीएसएमटी|8.12 च्या आत सीएसएमटी
A brass band is short of a cab. Stop beside the tuba|एक ब्रास बैंड को टैक्सी चाहिए। टुबा के पास रुकें|एका ब्रास बँडला टॅक्सी हवीय. ट्युबाजवळ थांबा
To the wedding hall, gently|शादी के हॉल तक, आराम से|लग्नाच्या हॉलपर्यंत, हळुवार
A young woman with a roll of plans. Stop beside her|नक्शों का रोल लिए एक लड़की। उसके पास रुकें|नकाशांची गुंडाळी घेतलेली एक मुलगी. तिच्याजवळ थांबा
Drive towards the two cranes|दोनों क्रेन की तरफ़ चलाएँ|दोन क्रेनच्या दिशेने चला
To gate 2, Surya Cityworks|गेट 2, सूर्या सिटीवर्क्स तक|गेट 2, सूर्या सिटीवर्क्सपर्यंत
In the shirt pocket|जेब में|खिशात
Later that morning|उसी सुबह, थोड़ी देर बाद|त्याच सकाळी, थोड्या वेळाने
In the afternoon|दोपहर बाद|दुपारनंतर
Wedding hall|शादी का हॉल|लग्नाचा हॉल
Gate 2|गेट 2|गेट 2
Give Sunanda Tai her money back|सुनंदा ताई के पैसे लौटाएँ|सुनंदा ताईंचे पैसे परत द्या
The cab is finished|टैक्सी का काम तमाम|टॅक्सीचं काम संपलं`);
