/* ============================================================
   18s2  THE AUTO KING. Six plastic chairs on a little square, and one man. He says "we", because he means to be six. The others can drive, and none of them speaks to another.
         Four parts: SIX CHAIRS (a push, and too much change), WHERE DID YOU DRIVE THAT NIGHT (messages between two brothers), THE NEAREST GOES (a board with six hooks),
         WHEN IT RAINS (an umbrella). The films are in 18s2a, chairs, tin and numbers in 16cg.
         Afterwards a rank stands on the square: six rickshaws by the hour, a painted board, six hooks. One rides with them by the meter, and in the rain for nothing
   For others: AKING.is() = the rank is open, AKING.out(id) = this one is on a trip just now, AKING.put(id, x, z, yaw, seated) = one of the six rickshaws
   ============================================================ */
const AKING = { V: {}, A: {}, want: {}, t: 0, trip: null, say: {}, SIX: ['raja', 'shanta', 'pereira', 'sadu', 'vasu', 'girish'] };

/* ---------- people ---------- */
HOOK.load.push(() => {
  const man = (name, full, o) =>
    Object.assign({ name, full, col: '#d8c79a', f0: 118, rate: 5, tract: 1, talk: 'talk1', listen: 'listen', idle: 'idle1', pace: 1 }, o);
  Object.assign(CAST, {
    raja: man(
      ['Raja', 'राजा', 'राजा'],
      ['Bhaskar Kamble, called Raja, rickshaw', 'भास्कर कांबले, उर्फ़ राजा, रिक्शा', 'भास्कर कांबळे, उर्फ राजा, रिक्षा'],
      {
        col: '#e8c46a',
        f0: 121,
        rate: 5.1,
        grit: 0.2,
        seed: 431,
        wear: () => ({
          ty: 'uncle',
          head: FACE('h_mx1'),
          k: 'm',
          skin: srgb('#8a5a3a'),
          shirt: srgb('#b39a5e'),
          pant: srgb('#4a4238'),
          size: 0.98,
          age: 0.55,
          fat: 0.75,
          g: [],
        }),
      },
    ),
    shanta: man(
      ['Shanta', 'शांता', 'शांता'],
      ['Shanta Waghmare, rickshaw, nights', 'शांता वाघमारे, रिक्शा, रात की', 'शांता वाघमारे, रिक्षा, रात्रीची'],
      {
        col: '#f0a98a',
        f0: 201,
        rate: 5.4,
        tract: 1.13,
        talk: 'ftalk1',
        listen: 'flisten',
        idle: 'fidle1',
        seed: 433,
        wear: () => ({
          ty: 'kurti',
          head: FACE('h_f08'),
          k: 'f',
          skin: srgb('#8f5b3b'),
          shirt: srgb('#a88f56'),
          pant: srgb('#3a4a42'),
          size: 0.95,
          age: 0.5,
          fat: 0.1,
          g: [['stole', srgb('#7a2f35')]],
        }),
      },
    ),
    pereira: man(
      ['Pereira', 'परेरा', 'परेरा'],
      ['Anthony Pereira, rickshaw, three cooperatives', 'एंथनी परेरा, रिक्शा, तीन सहकारी समितियाँ', 'अँथनी परेरा, रिक्षा, तीन सहकारी संस्था'],
      {
        col: '#c3cbd6',
        f0: 106,
        rate: 4.3,
        grit: 0.6,
        talk: 'idle1',
        seed: 435,
        wear: () => ({
          ty: 'uncle',
          head: FACE('h_a15'),
          k: 'm',
          skin: srgb('#a06a45'),
          shirt: srgb('#8c97a0'),
          pant: srgb('#3f3b36'),
          size: 0.96,
          age: 1.92,
          fat: -0.35,
          g: [['specs', null, null, 0, true]],
        }),
      },
    ),
    sadu: man(['Sadu', 'सदू', 'सदू'], ['Sadanand Pawar, rickshaw', 'सदानंद पवार, रिक्शा', 'सदानंद पवार, रिक्षा'], {
      col: '#a9c4e8',
      f0: 112,
      seed: 437,
      wear: () => ({
        ty: 'uncle',
        head: FACE('h_mx2'),
        k: 'm',
        skin: srgb('#7d4d31'),
        shirt: srgb('#c9c2ae'),
        pant: srgb('#3a3f4a'),
        size: 0.99,
        age: 0.62,
        fat: 0.25,
        g: [],
      }),
    }),
    /* the younger one: the same face */
    vasu: man(['Vasu', 'वसू', 'वसू'], ['Vasudev Pawar, rickshaw', 'वासुदेव पवार, रिक्शा', 'वासुदेव पवार, रिक्षा'], {
      col: '#9fd0b4',
      f0: 119,
      seed: 439,
      wear: () => ({
        ty: 'uncle',
        head: FACE('h_mx2'),
        k: 'm',
        skin: srgb('#7d4d31'),
        shirt: srgb('#6f8f7a'),
        pant: srgb('#4a4238'),
        size: 0.97,
        age: 0.45,
        fat: 0,
        g: [],
      }),
    }),
    girish: man(['Girish', 'गिरीश', 'गिरीश'], ['Girish Salunkhe, sent by JALDI', 'गिरीश सालुंखे, जल्दी ऐप वाला', 'गिरीश साळुंखे, जल्दी अ‍ॅपवाला'], {
      col: '#e0b0d8',
      f0: 134,
      rate: 5.8,
      talk: 'talk2',
      idle: 'wait',
      seed: 441,
      wear: () => ({
        ty: 'youth',
        head: FACE('h_a11'),
        k: 'm',
        skin: srgb('#a9734c'),
        shirt: srgb('#2f8f8a'),
        pant: srgb('#2f3b45'),
        size: 1.0,
        age: 0,
        fat: -0.25,
        g: [],
      }),
    }),
    /* she has booked */
    booked: man(['Woman with a phone', 'फ़ोन वाली मैडम', 'फोनवाल्या मॅडम'], ['She has booked', 'इन्होंने बुक किया है', 'यांनी बुक केलंय'], {
      col: '#e7d0c0',
      f0: 214,
      rate: 5.6,
      tract: 1.14,
      talk: 'ftalk2',
      listen: 'flisten',
      idle: 'fidle1',
      seed: 443,
      wear: () => ({
        ty: 'kurti',
        head: FACE('h_f05'),
        k: 'f',
        skin: srgb('#b98560'),
        shirt: srgb('#c96f5a'),
        pant: srgb('#2f3b45'),
        size: 0.95,
        age: 0.3,
        fat: 0,
        bag: srgb('#5a3420'),
        g: [],
      }),
    }),
  });
});

/* ---------- places ---------- */
const sq = (x, z) => SQUARE.W(x, z),
  sqYaw = (a = 0) => SQUARE.yaw + a;
/* the six chairs in a shallow bow, everybody can see everybody. s = turned a little away from the neighbour: 0 not at all, 1 as on the first day */
AKING.chair = (i, s = 0) => {
  const u = i - 2.5;
  return [...sq(u * 0.88, -2.5 + 0.07 * u * u), sqYaw(-u * 0.15 + s * [0.5, -0.45, 0.4, -0.5, 0.45, -0.5][i])];
};
/* where the rickshaws of the rank stand: one behind the other on the kerb, nose to the crossing */
AKING.rank = i => [...sq(5.4 - i * 3.15, 3.62), Math.atan2(SQUARE.c, -SQUARE.s)];
AKING.table = () => [...sq(0.1, -1.05), sqYaw()];
/* the others, each at his own kerb */
AKING.home = {
  pereira: [160.5, -1024.9, 1.06],
  shanta: [181.4, -1072.9, Math.atan2(0.894, -0.447)],
  sadu: [169.0, -1050.6, Math.atan2(-0.327, -0.945)],
  vasu: [173.6, -1037.3, Math.atan2(0.327, 0.945)],
};

/* ---------- a rickshaw of the six ---------- */
AKING.put = (id, x, z, yaw, seated) => {
  let v = AKING.V[id];
  if (!v || v.gone || !VEHS.includes(v)) {
    v = AKING.V[id] = newVeh('auto', x, z, yaw, { ai: 'parked', keep: true });
    VEHS.push(v);
  }
  const y = Math.max(0, groundAt(x, z, 0.5));
  Object.assign(v, {
    x,
    z,
    yaw,
    y,
    y0: y,
    vx: 0,
    vz: 0,
    v: 0,
    w: 0,
    vy: 0,
    pitch: 0,
    roll: 0,
    gone: 0,
    hp: 100,
    ai: 'parked',
    keep: true,
    noEnter: true,
    goal: null,
    hold_: 0,
    driver: null,
    of: id,
  });
  if (seated) AKING.seat(id, v);
  return v;
};
AKING.seat = (id, v = AKING.V[id]) => {
  let a = AKING.A[id];
  if (!a || !CINE.all.has(a)) {
    a = AKING.A[id] = standIn(id, v.x, v.z, v.yaw);
    a.known = true;
  }
  const d = v.S.drv;
  a.ride(v, 'l');
  a.seat = { v, x: d[0], y: d[1] + 0.05, z: d[2] };
  a.look = undefined;
  return a;
};
AKING.stand = (id, x, z, yaw) => {
  let a = AKING.A[id];
  if (!a || !CINE.all.has(a)) {
    a = AKING.A[id] = standIn(id, x, z, yaw);
    a.known = true;
  } else {
    if (a.seat) a.unseat();
    a.anim = null;
    a.st = 'idle';
    a.put(x, z, yaw);
  }
  return a;
};
AKING.sitOn = (id, i, s) => {
  const [x, z, yaw] = AKING.chair(i, s),
    a = AKING.stand(id, x, z, yaw);
  a.sit(x, z, yaw, Math.max(0, groundAt(x, z, 0.5)) + 0.435);
  return a;
};
AKING.gone = (id, veh = 1) => {
  const a = AKING.A[id],
    v = AKING.V[id];
  if (a && CINE.all.has(a)) a.leave();
  AKING.A[id] = null;
  if (veh && v && v !== PL.on && !(PL.ride && PL.ride.v === v)) {
    v.gone = 1;
    v.keep = false;
    const i = VEHS.indexOf(v);
    if (i >= 0) VEHS.splice(i, 1);
    AKING.V[id] = null;
  }
};
AKING.clear = () => {
  for (const id of AKING.SIX) AKING.gone(id);
  AKING.gone('booked', 0);
};
/* who stands where just now: a table { id: { v: [x, z, yaw], in: 1 } | { a: [x, z, yaw] } | { sit: i, s } }, looked through twice a second. Near enough: they are there; far away: they are not */
AKING.keep = W => {
  if (CINE.on || GAME.fade) return;
  for (const id of [...AKING.SIX, 'booked']) {
    const q = W[id],
      p = q && (q.v || q.a || (q.sit !== undefined ? AKING.chair(q.sit) : null)),
      d = p ? hyp(PL.x - p[0], PL.z - p[1]) : 1e9,
      key = q ? JSON.stringify(q) : '';
    if (AKING.say[id] !== undefined && q && d < 95 && AKING.say[id] === key && (AKING.A[id] || !(q.in || q.a || q.sit !== undefined)))
      continue;
    if (!q || d > 112) {
      if (AKING.say[id] !== undefined && !(AKING.trip && AKING.trip.id === id)) {
        /* nobody disappears before his eyes */
        const v = AKING.V[id],
          a = AKING.A[id],
          e = v || (a && a.b);
        if (e && !q && hyp(PL.x - e.x, PL.z - e.z) < 24 && seenAt(e.x, e.z, 3)) continue;
        AKING.gone(id);
        delete AKING.say[id];
      }
      continue;
    }
    if (d > 95) continue;
    AKING.say[id] = key;
    if (q.v) {
      AKING.put(id, ...q.v, q.in);
      if (!q.in && !q.a && q.sit === undefined && AKING.A[id]) AKING.gone(id, 0);
    } else if (AKING.V[id]) {
      const a = AKING.A[id];
      if (a && a.seat) a.unseat();
      AKING.gone(id);
    }
    if (q.sit !== undefined) AKING.sitOn(id, q.sit, q.s || 0);
    else if (q.a) AKING.stand(id, ...q.a);
  }
};

/* ============================================================
   PART ONE FOR THE HANDS: a push. Forward makes it roll; when it rolls fast enough, he lets the clutch in as soon as one says so. Three coughs, three cooperatives
   ============================================================ */
const COOPS = [
  [
    'The first one, in eighty-nine. The treasurer had a cousin.',
    'पहली वाली, नवासी में। ख़ज़ांची का एक चचेरा भाई था।',
    'पहिली, एकोणनव्वदला. खजिनदाराला एक चुलत भाऊ होता.',
  ],
  ['The second. The cousin had a treasurer.', 'दूसरी। उस चचेरे भाई का एक ख़ज़ांची था।', 'दुसरी. त्या चुलत भावाला एक खजिनदार होता.'],
  ['The third. ... The treasurer was I.', 'तीसरी। ... ख़ज़ांची मैं था।', 'तिसरी. ... खजिनदार मी होतो.'],
];
function* pushStart() {
  const v = AKING.V.pereira,
    a = (AKING.arms = new Actor('raghu', PL.person)),
    s = Math.sin(v.yaw),
    c = Math.cos(v.yaw),
    back = () => toWorld(v, 0, -(v.S.hl + 0.46)),
    hand = m => ({
      side: m > 0 ? 'L' : 'R',
      d: 1e3,
      in: 0.35,
      P: () => {
        const q = toWorld(v, m * 0.36, -(v.S.hl + 0.02));
        return [q[0], v.y0 + 0.97, q[1]];
      },
      n: () => [s, 0, c],
      f: () => [0, 1, 0],
      cu: 0.1,
    });
  a.step = () => {};
  a.g('touch', hand(-1));
  a.g('touch2', hand(1));
  a.g('leanto', { a: 0.2, f: 1, d: 1e3 });
  let n = 0,
    was = true,
    cough = 0,
    slow = 0,
    idle = 0;
  const p = back();
  LIFE.pose = { st: 'idle', p: [p[0], Math.max(0, groundAt(p[0], p[1], 0.5)), p[1], v.yaw] };
  UI.hint('Push forwards. When it rolls, say so  {act}');
  yield dt => {
    const push = Math.abs(IN.my) > 0.35 || KEY.KeyW,
      h = !!(KEY.KeyE || (PAD.on && PAD.b[15] > 0.5));
    idle = push || h ? 0 : idle + dt;
    cough = Math.max(0, cough - dt);
    v.v = clamp(v.v + ((push && cough <= 0.4 ? 1.35 : 0) - 0.3 - 0.13 * v.v) * dt, 0, 2.7);
    v.x += s * v.v * dt;
    v.z += c * v.v * dt;
    v.y = v.y0 = Math.max(0, groundAt(v.x, v.z, 0.5));
    v.pitch = damp(v.pitch || 0, cough > 0.9 ? 0.035 * Math.sin(GAME.t * 38) : 0, 12, dt);
    const q = back();
    LIFE.pose.p = [q[0], Math.max(0, groundAt(q[0], q[1], 0.5)), q[1], v.yaw];
    LIFE.pose.st = v.v > 0.15 ? 'walk' : 'idle';
    PL.person.sp = v.v;
    if (h && !was && !(cough > 0)) {
      if (v.v > 1.75) {
        SUBS.show('pereira', COOPS[n]);
        n++;
        cough = 1.7;
        ACTI.cough(v, 1);
        rumble(0.6, 0.3, 260);
        if (n < 3) v.v *= 0.35;
      } else if (!(GAME.t < slow)) {
        slow = GAME.t + 6;
        SUBS.show('pereira', ['Too early. He has to roll.', 'अभी नहीं। लुढ़कने दो पहले।', 'आत्ता नाही. आधी लोळू दे.']);
      }
    }
    was = h;
    /* nobody is left standing there for ever */ if (idle > 25) n = 3;
    return n >= 3 && cough < 0.5;
  };
  a.leave();
  AKING.arms = null;
  LIFE.pose = null;
  PL.person.st = 'idle';
}
/* it runs: a few metres by itself, then the brake lights */
function* rollOff(v, m = 7) {
  SND.engine && SND.engine(v);
  let gone = 0;
  yield dt => {
    const want = gone < m - 2.4 ? 5 : 0;
    v.v = damp(v.v, want, want ? 1.6 : 3.4, dt);
    const d = v.v * dt;
    gone += d;
    v.x += Math.sin(v.yaw) * d;
    v.z += Math.cos(v.yaw) * d;
    v.brk = want ? 0 : 1;
    return gone > m - 2.4 && v.v < 0.15;
  };
  v.v = 0;
}
/* onto the lane next to the kerb, so that the driver finds his way by himself */
AKING.lane = v => {
  const q = nearestEdge(v.x, v.z, 60, e => e.cls < 5 && e.len > 14);
  if (!q) return false;
  const o = edgeAt(q.e, q.s, {}),
    d = q.e.two ? (Math.sin(v.yaw) * o.dx + Math.cos(v.yaw) * o.dz >= 0 ? 1 : -1) : 1,
    k = nLanes(q.e) - 1;
  Object.assign(v, {
    ai: 'lane',
    e: q.e,
    d,
    s: clamp(d > 0 ? q.s : q.e.len - q.s, 2, q.e.len - 3),
    k,
    nx: nextLane(q.e, d),
    fac: 1,
    v: 0,
    keep: true,
    noEnter: false,
    type: 'auto',
  });
  v.off = v.tOff = laneOff(q.e, k);
  return true;
};

/* somebody of the six speaks in the street */
function* akSay(L) {
  for (const [w, t, gap] of L) {
    const a = w === 'raghu' ? null : AKING.A[w];
    if (a) a.look = 'me';
    yield* say(w, t);
    if (gap) yield wait(gap);
  }
}
/* a prompt near one of them */
const akNear =
  (id, txt, fn, r = 2.6) =>
  () => {
    const e = AKING.V[id] || (AKING.A[id] && AKING.A[id].b);
    return e && !UI.talking && !PL.on && !PL.ride && hyp(PL.x - e.x, PL.z - e.z) < r ? { txt, fn } : null;
  };
const pale = (x, z, label) => marker(x, z, { icon: 'Y', label, r: 1.2, col: [0.95, 0.9, 0.78] });

/* ---------- Pereira ---------- */
function* visitPereira(S) {
  yield* akSay([
    ['raghu', ['Mr. Pereira? It is about the brakes.', 'परेरा साहब? ब्रेक की बात है।', 'परेरासाहेब? ब्रेकचं काम आहे.']],
    [
      'pereira',
      ['The brakes are good. They are the only thing that is good.', 'ब्रेक अच्छे हैं। बस वही अच्छे हैं।', 'ब्रेक चांगले आहेत. फक्त तेच चांगले आहेत.'],
      0.5,
    ],
    [
      'pereira',
      [
        'He does not want to start. ... Push. I will tell you something meanwhile.',
        'चालू नहीं होता। ... धक्का दो। तब तक कुछ सुनाता हूँ।',
        'चालूच होत नाही. ... धक्का दे. तोवर काहीतरी सांगतो.',
      ],
    ],
  ]);
  let go = 0;
  TALE.acts = [akNear('pereira', 'Push', () => (go = 1), 3.2)];
  yield () => go;
  TALE.acts = null;
  yield* pushStart();
  const v = AKING.V.pereira;
  yield* rollOff(v, 5);
  yield* akSay([
    [
      'pereira',
      [
        'Eleven hundred and forty were missing. Everybody looked at me.',
        'ग्यारह सौ चालीस कम थे। सबने मेरी तरफ़ देखा।',
        'अकराशे चाळीस कमी होते. सगळ्यांनी माझ्याकडे बघितलं.',
      ],
      0.4,
    ],
    ['raghu', ['And?', 'फिर?', 'मग?']],
    [
      'pereira',
      [
        'I paid it. ... I had not taken it. But they looked for so long.',
        'भर दिए मैंने। ... लिए नहीं थे। पर वो देर तक देखते रहे।',
        'भरले मी. ... घेतले नव्हते. पण ते किती वेळ बघत राहिले.',
      ],
      1.3,
    ],
    ['pereira', ['Tell your king: no.', 'अपने राजा से कह दो: नहीं।', 'तुझ्या राजाला सांग: नाही.'], 0.3],
  ]);
  yield* rollOff(v, 6);
  yield 1.1;
  yield* akSay([['pereira', ['... What time?', '... कितने बजे?', '... किती वाजता?'], 0.6]]);
}
/* ---------- Shanta: a ride to the square, and what is in one's hand afterwards ---------- */
function* visitShanta(S) {
  yield* akSay([
    ['raghu', ['Shanta Tai? Raja sends me.', 'शांता ताई? राजा ने भेजा है।', 'शांता ताई? राजाने पाठवलंय.']],
    [
      'shanta',
      [
        'I do not talk while standing. Standing costs. Get in.',
        'खड़े-खड़े बात नहीं करती। खड़े रहने का भी पैसा लगता है। बैठो।',
        'उभ्या उभ्या बोलत नाही. उभं राहण्याचेही पैसे लागतात. बसा.',
      ],
    ],
  ]);
  const v = AKING.V.shanta,
    to = AKING.rank(1);
  AKING.trip = { id: 'shanta', v };
  if (AKING.lane(v)) {
    boardCab(v);
    let t = 0;
    yield dt => PL.ride || (t += dt) > 9;
    if (PL.ride) {
      PL.ride.paid = true;
      PL.ride.askT = 0;
      cabTo(to[0], to[1]);
      const L = [
        [
          'shanta',
          [
            'He says we. Have you noticed? He is one, and says we.',
            'वो हम कहता है। ध्यान दिया? एक ही है, और हम कहता है।',
            'तो आम्ही म्हणतो. लक्षात आलं? एकटाच आहे, आणि आम्ही म्हणतो.',
          ],
          1.2,
        ],
        ['raghu', ['He wants to be six.', 'छह होना चाहता है।', 'सहा व्हायचंय त्याला.'], 0.8],
        [
          'shanta',
          [
            'I was two once. That was already one too many.',
            'मैं कभी दो थी। एक ज़्यादा ही था।',
            'मी कधी काळी दोन होते. तेव्हाच एक जास्त झाला होता.',
          ],
          0.6,
        ],
      ];
      for (const [w, q, g] of L) {
        yield wait(1.6);
        if (!PL.ride) break;
        yield* say(w, q);
        yield wait(g);
      }
      yield () => !PL.ride;
    }
  }
  AKING.trip = null;
  yield 0.6;
  yield* film('auto_change', S.x);
}

/* ============================================================
   PART TWO FOR THE HANDS: messages. Fourteen metres of pavement, two men back to back, and he between them. One may say it as it was said, or as it was meant
   ============================================================ */
const POST = [
  /* to whom, what was given to him to carry, as said, as meant, what comes back in either case */
  {
    to: 'vasu',
    give: [
      'Tell the gentleman over there that his left tail-light is out.',
      'उधर वाले साहब से कह दो, उनकी बाईं टेल लाइट बुझी है।',
      'त्या साहेबांना सांग, त्यांचा डावा टेल लाइट बंद आहे.',
    ],
    say: [
      ['He says your left tail-light is out.', 'कहते हैं, आपकी बाईं टेल लाइट बुझी है।', 'ते म्हणतात, तुमचा डावा टेल लाइट बंद आहे.'],
      ['He worries about you at night.', 'रात को आपकी फ़िक्र रहती है उन्हें।', 'रात्री तुमची काळजी वाटते त्यांना.'],
    ],
    back: [
      [
        'It has been out for seven years. Tell the gentleman he may look at something else.',
        'सात साल से बुझी है। साहब से कहो, कहीं और देखा करें।',
        'सात वर्षांपासून बंद आहे. साहेबांना सांग, दुसरीकडे बघा म्हणावं.',
      ],
      [
        'He? ... Since when. ... Tell him his front tyre is as smooth as a coin.',
        'वो? ... कब से। ... कह दो, उनका अगला टायर सिक्के जैसा चिकना है।',
        'तो? ... कधीपासून. ... सांग त्याला, पुढचा टायर नाण्यासारखा गुळगुळीत झालाय.',
      ],
    ],
  },
  {
    to: 'sadu',
    say: [
      ['He says you may look at something else.', 'कहते हैं, कहीं और देखा करो।', 'ते म्हणतात, दुसरीकडे बघा.'],
      ['He has been looking at your tyres.', 'आपके टायर देख रहे थे वो।', 'तुमचे टायर बघत होते ते.'],
    ],
    back: [
      [
        'So. ... Seven years ago he gave me the rickshaw back in the morning. The tank empty. Not one word. Four litres, tell him.',
        'अच्छा। ... सात साल पहले सुबह रिक्शा लौटाई उसने। टंकी ख़ाली। एक लफ़्ज़ नहीं। चार लीटर, कह दो उसे।',
        'असं. ... सात वर्षांपूर्वी सकाळी रिक्षा परत दिली त्याने. टाकी रिकामी. एक शब्द नाही. चार लिटर, सांग त्याला.',
      ],
      [
        'The tyres. ... He could have looked at the tank. Seven years ago, in the morning: empty. Not one word. Four litres, tell him.',
        'टायर। ... टंकी देख लेता तो। सात साल पहले, सुबह: ख़ाली। एक लफ़्ज़ नहीं। चार लीटर, कह दो उसे।',
        'टायर. ... टाकी बघितली असती तर. सात वर्षांपूर्वी, सकाळी: रिकामी. एक शब्द नाही. चार लिटर, सांग त्याला.',
      ],
    ],
  },
  {
    to: 'vasu',
    say: [
      ['Four litres, he says.', 'चार लीटर, कहते हैं।', 'चार लिटर, म्हणतात.'],
      ['He still thinks about that morning.', 'वो सुबह अब भी याद है उन्हें।', 'ती सकाळ अजून आठवते त्यांना.'],
    ],
    back: [
      ['... Did he ask where I drove?', '... उसने पूछा, मैं कहाँ गया था?', '... त्याने विचारलं, मी कुठे गेलो होतो?'],
      [
        '... And does he think about the night before it, too?',
        '... और उससे पहले की रात? वो भी याद है?',
        '... आणि त्याआधीची रात्र? ती पण आठवते?',
      ],
    ],
  },
];
function* messages(S) {
  let who = 'sadu';
  for (let i = S.x.m || 0; i < POST.length; i++) {
    const q = POST[i];
    if (q.give) yield* akSay([[who, q.give, 0.3]]);
    const v = AKING.V[q.to];
    let go = 0;
    TALE.obj(q.to === 'vasu' ? 'Tell the other one' : 'Back to the first one');
    TALE.junk = pale(v.x, v.z, CAST[q.to].name[0]);
    TALE.acts = [akNear(q.to, 'Deliver it', () => (go = 1))];
    yield () => go;
    unmark(TALE.junk);
    TALE.junk = null;
    TALE.acts = null;
    AKING.A[q.to].look = 'me';
    /* as it was said, or as it was meant */
    const k = yield* ANSWER('', null, q.say, { t: 12 });
    S.x.how = (S.x.how || 0) + k;
    yield wait(0.7);
    yield* akSay([[q.to, q.back[k], 0.5]]);
    who = q.to;
    S.x.m = i + 1;
    saveSoon();
  }
  yield* akSay([
    ['raghu', ['No.', 'नहीं।', 'नाही.'], 0.5],
    ['vasu', ['No.', 'नहीं।', 'नाही.'], 1.4],
    ['raghu', ['Where did you drive?', 'कहाँ गए थे आप?', 'कुठे गेला होतात तुम्ही?'], 0.7],
    ['vasu', ['Round and round. ... Tell him nothing.', 'गोल-गोल। ... उसे कुछ मत कहना।', 'गोल गोल. ... त्याला काही सांगू नकोस.'], 1.2],
    ['raghu', ['That one I cannot carry.', 'ये वाला मैं नहीं पहुँचा सकता।', 'हा निरोप मला नाही नेता येणार.'], 0.4],
  ]);
}
/* he takes him by the arm. Whoever hurries loses him; whoever goes slowly has him beside him */
function* byTheArm(S) {
  const sv = AKING.V.sadu,
    vv = AKING.V.vasu;
  let go = 0;
  TALE.obj('Fetch the other one yourself');
  TALE.junk = pale(sv.x, sv.z, CAST.sadu.name[0]);
  TALE.acts = [akNear('sadu', 'Take him by the arm', () => (go = 1))];
  yield () => go;
  unmark(TALE.junk);
  TALE.junk = null;
  TALE.acts = null;
  yield* akSay([['raghu', ['Come. It is fourteen metres.', 'चलिए। चौदह मीटर है।', 'चला. चौदा मीटर आहे.'], 0.2]]);
  const q = toWorld(sv, -(sv.S.hw + 0.7), 0.2),
    a = AKING.stand('sadu', q[0], q[1], sv.yaw + PI / 2);
  a.look = undefined;
  UI.hint('Slowly. He comes along as long as you do not run');
  let said = 0,
    t = 0;
  const end = () => toWorld(vv, vv.S.hw + 1.5, -0.4);
  yield dt => {
    t += dt;
    const d = hyp(a.b.x - PL.x, a.b.z - PL.z),
      e = end(),
      D = hyp(PL.x - e[0], PL.z - e[1]);
    /* beside him, half a step behind */
    const s = Math.sin(PL.yaw),
      c = Math.cos(PL.yaw),
      px = PL.x - c * 0.62 - s * 0.25,
      pz = PL.z + s * 0.62 - c * 0.25;
    if (d < 3.4 && PL.sp < 2.4) {
      if (hyp(px - a.b.x, pz - a.b.z) > 0.5) a.walk(px, pz, { sp: 0.95 });
      if (D < 7 && !said) {
        said = 1;
        SUBS.show('sadu', ['I have nothing to say to him.', 'मुझे उससे कुछ नहीं कहना।', 'मला त्याला काही सांगायचं नाही.']);
      }
    } else a.path = null;
    return (D < 2.4 && d < 2.2) || t > 120;
  };
  a.path = null;
}

/* ============================================================
   PART THREE FOR THE HANDS: the board. Somebody rings, somebody waits, six brass numbers hang on their hooks. Left and right choose a number, the key sends it. Real
   rickshaws drive off into real traffic. Nobody fails; but whoever knows his six hears less grumbling:
     1 Raja        talks with everybody, and is late everywhere        2 Shanta     is quick and counts exactly
     3 Pereira     drives as if eggs were lying in the back            4 5 Sadu and Vasu   where one goes, both go: two rickshaws
     6 Girish      falls asleep if he has to wait
   ============================================================ */
const CALLS = [
  {
    at: 'lata',
    best: ['sadu', 'vasu'],
    who: 'lata',
    L: ['Two crates and me. The crates do not haggle.', 'दो क्रेट और मैं। क्रेट मोल-भाव नहीं करते।', 'दोन क्रेट आणि मी. क्रेट घासाघीस करत नाहीत.'],
    need: 'Room for two crates',
  },
  {
    at: 'mhatre',
    best: ['shanta'],
    who: 'mhatre',
    L: [
      'One registered letter. It has been late since 1994. Now it is in a hurry.',
      'एक रजिस्टर्ड चिट्ठी। 1994 से लेट है। अब जल्दी में है।',
      'एक रजिस्टर्ड पत्र. 1994 पासून उशीर झालाय. आता घाई आहे.',
    ],
    need: 'Quick',
  },
  {
    at: 'hamid',
    best: ['pereira'],
    who: 'hamid',
    L: [
      'A tray of cream rolls. Whoever brakes, eats them.',
      'क्रीम रोल की ट्रे। जो ब्रेक मारेगा, वही खाएगा।',
      'क्रीम रोलचा ट्रे. जो ब्रेक मारेल, तोच खाईल.',
    ],
    need: 'Softly',
  },
  {
    at: 'rege',
    best: ['raja'],
    who: 'caller',
    L: [
      'An old man. He does not want to go anywhere. He wants to be driven a little.',
      'एक बुज़ुर्ग हैं। कहीं जाना नहीं है। बस थोड़ा घूमना है।',
      'एक आजोबा आहेत. कुठे जायचं नाही. थोडं फिरवून आणायचंय.',
    ],
    need: 'Somebody who talks',
  },
  {
    at: 'pinky',
    best: ['sadu', 'vasu'],
    who: 'pinky',
    L: ['The team. Eleven. Two of them are thin.', 'पूरी टीम। ग्यारह। दो दुबले हैं।', 'अख्खी टीम. अकरा जण. दोघं बारीक आहेत.'],
    need: 'Room for eleven',
  },
  {
    at: 'booked',
    best: ['girish'],
    who: 'booked',
    L: [
      'I have booked. ... How long would you need? ... Real minutes?',
      'मैंने बुक किया है। ... आप कितनी देर में आएँगे? ... असली मिनट?',
      'मी बुक केलंय. ... तुम्हाला किती वेळ लागेल? ... खरी मिनिटं?',
    ],
    need: 'Whoever is awake',
  },
];
/* where they wait, and where the kerb is */
AKING.stop = {
  lata: [136.5, -1081.8],
  mhatre: [80.2, -1049.2],
  hamid: [196.3, -1047.9],
  rege: [86.6, -1069.2],
  pinky: [155.6, -1021.4],
  booked: [118.6, -1041.2],
};
const DESK = { on: false, i: 0, busy: {}, L: [], n: 0, good: 0, sum: 0, hook: {} };
AKING.DESK = DESK;
const deskFree = () => AKING.SIX.filter(id => !DESK.busy[id]);
/* one of them is sent: hook empty, he drives there, loads, comes back to his place on the kerb */
function* trip(id, call, good) {
  const v = AKING.V[id],
    i = AKING.SIX.indexOf(id),
    to = AKING.stop[call.at],
    home = AKING.rank(i);
  if (!v) return;
  DESK.busy[id] = call.at;
  SQUARE.hook[i] = 0;
  /* what makes each of them slower than he need be, when he is the wrong one for it */
  const late = { pereira: 6, girish: 5, raja: 3, shanta: 0, sadu: 1, vasu: 1.6 }[id] * (good ? 0.3 : 1);
  yield wait(0.4 + late);
  if (!AKING.lane(v)) return;
  v.noEnter = true;
  const go = function* (p) {
    const q = nearestEdge(p[0], p[1], 60, e => e.cls < 5 && e.len > 14);
    if (!q) return;
    const o = edgeAt(q.e, q.s, {}),
      l = (p[0] - o.x) * o.dz - (p[1] - o.z) * o.dx,
      d = q.e.two ? (l >= 0 ? 1 : -1) : 1;
    v.goal = { e: q.e, d, s: clamp(d > 0 ? q.s : q.e.len - q.s, 9, Math.max(9, q.e.len - 7)), x: o.x, z: o.z, plan: null };
    v.hold_ = 0;
    let t = 0;
    yield dt => (t += dt) > 95 || !v.goal || v.goal.there;
    v.goal = null;
    v.hold_ = 60;
  };
  yield* go(to);
  yield wait(2.6);
  yield* go(home);
  /* the last metres to the kerb are his own */
  const x0 = v.x,
    z0 = v.z,
    y0 = v.yaw;
  let t = 0;
  v.ai = 'parked';
  v.goal = null;
  yield dt => {
    t += dt / clamp(hyp(home[0] - x0, home[1] - z0) / 4.5, 0.5, 6);
    const k = smooth(0, 1, Math.min(1, t));
    v.x = lerp(x0, home[0], k);
    v.z = lerp(z0, home[1], k);
    v.yaw = y0 + wrapA(home[2] - y0) * k;
    v.y = v.y0 = Math.max(0, groundAt(v.x, v.z, 0.5));
    return t >= 1;
  };
  v.v = 0;
  delete DESK.busy[id];
  SQUARE.hook[i] = 1;
}
/* what they say when they are the wrong ones, and when they are the right ones */
const GRUMBLE = {
  raja: [
    [
      'We were a little late. We were in the middle of a conversation.',
      'थोड़ी देर हो गई हमें। बात बीच में थी।',
      'थोडा उशीर झाला आम्हाला. गप्पा रंगल्या होत्या.',
    ],
    [
      'He told us about a lift. ... We did not charge him.',
      'वो हमें एक लिफ़्ट के बारे में बता रहे थे। ... हमने पैसे नहीं लिए।',
      'ते आम्हाला एका लिफ्टबद्दल सांगत होते. ... आम्ही पैसे घेतले नाहीत.',
    ],
  ],
  shanta: [
    ['They wanted to chat. I drive.', 'उन्हें बातें करनी थीं। मैं गाड़ी चलाती हूँ।', 'त्यांना गप्पा मारायच्या होत्या. मी रिक्षा चालवते.'],
    ['Four minutes. Eighteen rupees. Count it.', 'चार मिनट। अठारह रुपये। गिन लो।', 'चार मिनिटं. अठरा रुपये. मोजून घे.'],
  ],
  pereira: [
    [
      'In a hurry! ... In the second cooperative there was also one who was in a hurry.',
      'जल्दी थी! ... दूसरी समिति में भी एक था, जिसे जल्दी थी।',
      'घाई होती! ... दुसऱ्या संस्थेतही एक होता, ज्याला घाई होती.',
    ],
    [
      'Not one roll has moved. I looked round four times.',
      'एक भी रोल नहीं हिला। चार बार पीछे देखा मैंने।',
      'एकही रोल हलला नाही. चारदा मागे बघितलं मी.',
    ],
  ],
  sadu: [
    [
      'One letter for two rickshaws. He carried the stamp.',
      'एक चिट्ठी, दो रिक्शे। टिकट वसू ने पकड़ा था।',
      'एक पत्र, दोन रिक्षा. तिकीट वसूने धरलं होतं.',
    ],
    [
      'He drove in front. ... His tail-light is very bright.',
      'वो आगे था। ... उसकी टेल लाइट बहुत तेज़ है।',
      'तो पुढे होता. ... त्याचा टेल लाइट फार लख्ख आहे.',
    ],
  ],
  girish: [
    [
      'I arrived. The place was quite near. I had not known that this exists.',
      'पहुँच गया। पास में ही था। पता नहीं था कि ऐसा भी होता है।',
      'पोहोचलो. जवळच होतं. असंही असतं हे माहीत नव्हतं.',
    ],
    [
      'Two minutes. She said thank you. ... Nobody has ever said that before eleven.',
      'दो मिनट। उन्होंने शुक्रिया कहा। ... ग्यारह बजे से पहले किसी ने नहीं कहा कभी।',
      'दोन मिनिटं. त्या थँक यू म्हणाल्या. ... अकराच्या आधी असं कोणीच म्हटलं नव्हतं.',
    ],
  ],
};
/* he stands at the board; the lens looks over his shoulder, and past the board into the street */
AKING.eye = () => {
  const e = sq(-1.62, 0.35),
    t = sq(-2.3, 1.55),
    y = Math.max(0, groundAt(e[0], e[1], 0.5));
  return { p: [e[0], y + 1.62, e[1]], l: [t[0], y + 1.22, t[1]], f: 44 };
};
function* boardDay(S) {
  Object.assign(DESK, { on: true, i: 0, busy: {}, n: S.x.n || 0, good: S.x.good || 0 });
  const co = [],
    at = [...sq(-1.95, 0.55), Math.atan2(sq(-2.3, 1.55)[0] - sq(-1.95, 0.55)[0], sq(-2.3, 1.55)[1] - sq(-1.95, 0.55)[1])],
    /* small scripts beside the main one: everybody who is on the road */ run = g => co.push({ g, w: null }),
    tick = dt => {
      for (let i = co.length - 1; i >= 0; i--) {
        const c = co[i];
        if (c.w && !c.w(dt)) continue;
        const r = c.g.next();
        if (r.done) co.splice(i, 1);
        else c.w = typeof r.value === 'number' ? wait(r.value) : r.value;
      }
    };
  AKING.tick = tick;
  const stand = on => {
    LIFE.pose = on ? { st: 'idle', p: [at[0], Math.max(0, groundAt(at[0], at[1], 0.5)), at[1], at[2]] } : null;
    AKING.cam = on ? AKING.eye() : null;
  };
  stand(true);
  UI.hint('Left and right: whom to send   {act}');
  for (; DESK.n < CALLS.length;) {
    const c = CALLS[DESK.n];
    SFX('ring');
    yield 1.0;
    DESK.call = c;
    TALE.obj('Whom do you send?  ·  ' + c.need);
    SUBS.show(c.who === 'caller' ? 'unknown' : c.who, c.L, { phone: 1 });
    let sent = null,
      was = true,
      ax = 0,
      t = 0;
    yield dt => {
      t += dt;
      const L = deskFree();
      if (!L.length) return false;
      const r = !!(KEY.ArrowRight || KEY.KeyD || (PAD.on && PAD.lx > 0.5)),
        l = !!(KEY.ArrowLeft || KEY.KeyA || (PAD.on && PAD.lx < -0.5)),
        d = r ? 1 : l ? -1 : 0;
      if (d && d !== ax) {
        DESK.i = (DESK.i + d + L.length) % L.length;
        SFX('click');
      }
      ax = d;
      DESK.i = Math.min(DESK.i, L.length - 1);
      DESK.sel = L[DESK.i];
      const h = !!(KEY.KeyE || (PAD.on && PAD.b[15] > 0.5));
      if (h && !was && t > 0.5) sent = DESK.sel;
      was = h;
      /* nobody waits for ever: after a minute the board itself says who is next */ if (t > 60)
        sent = c.best.find(q => L.includes(q)) || L[0];
      return !!sent;
    };
    const good = c.best.includes(sent),
      two = sent === 'sadu' || sent === 'vasu' ? ['sadu', 'vasu'].filter(q => !DESK.busy[q]) : [sent];
    SFX('clink');
    for (const id of two) run(trip(id, c, good));
    if (good) DESK.good++;
    run(
      (function* () {
        yield wait(1.4);
        yield () => !two.some(q => DESK.busy[q]) || !DESK.on;
        if (DESK.on && !UI.talking)
          SUBS.show(two[0] === 'vasu' ? 'sadu' : two[0], GRUMBLE[two[0] === 'vasu' ? 'sadu' : two[0]][good ? 1 : 0]);
      })(),
    );
    DESK.call = null;
    DESK.n++;
    S.x.n = DESK.n;
    S.x.good = DESK.good;
    saveSoon();
    yield DESK.n < 3 ? 5.5 : 3.5;
  }
  TALE.obj('Until all six hooks are full again');
  yield dt => !Object.keys(DESK.busy).length;
  yield 1.5;
  DESK.on = false;
  DESK.sel = null;
  AKING.tick = null;
  stand(false);
  TALE.obj('');
}
HOOK.sim.push(dt => {
  if (AKING.tick && !CINE.on) AKING.tick(dt);
});
HOOK.load.push(() => {
  const uc = updateCamera;
  updateCamera = function (dt) {
    uc(dt);
    const V = AKING.cam;
    if (!V || CINE.on) return;
    camera.position.set(V.p[0], V.p[1], V.p[2]);
    camera.up.set(0, 1, 0);
    camera.lookAt(V.l[0], V.l[1], V.l[2]);
    camera.fov = V.f;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };
});
