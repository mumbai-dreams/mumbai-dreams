/* ============================================================
   18wc  CUSTOMERS AT RATHOD MOTORS (18w). From the end of M03 the garage is open: up to four times a day somebody turns in from the lane with a vehicle that does not want to go home.
         Arjun looks for the fault with his own eyes, fetches the part from the rack, mends it with his hands, turns the key and names a price: what it cost, half of it, nothing until they can, or more than it was worth.
         What he writes down at the desk stands in the ledger behind his father's last page. Who owes comes back one day, with money or with something else; what was not written down nobody remembers.
   For others: MEND.open() can anybody come now; MEND.c who is here; MEND.L the lines of his own book; MEND.clear() sends the customer away at once
   ============================================================ */
const MEND = {
  L: [],
  ink: [],
  due: [],
  day: -1,
  slot: 0,
  cross: {},
  last: [],
  n: 0,
  c: null,
  t: 0,
  part: null,
  hours: [9.2, 11.6, 14.2, 16.6],
};

/* ---------- who comes. n: name on the screen; w, home: for the ledger; v: the vehicle; purse 0 thin, 1 fair, 2 fat; hi, and what is said to: the honest bill, "whenever you can", too much; gift: what comes instead of money ---------- */
const CLIENT = {
  nad: {
    n: ['Mr. Nadkarni', 'नाडकर्णी साहब', 'नाडकर्णी साहेब'],
    w: ['Nadkarni, retired clerk', 'नाडकर्णी, रिटायर्ड बाबू', 'नाडकर्णी, निवृत्त कारकून'],
    home: ['Opposite the dairy', 'डेयरी के सामने', 'डेअरीसमोर'],
    v: 'scooter',
    col: '#7d8a74',
    k: 'm',
    old: 1,
    sd: 411,
    purse: 1,
    hi: 'Good morning. I have brought the scooter, and its file.',
    fair: 'I shall enter it. Page 212.',
    later: 'You write it down, I write it down. One of us will remember.',
    over: 'That is four times the receipt of 1998. I have it here.',
  },
  far: {
    n: ['Farida', 'फ़रीदा', 'फरिदा'],
    w: ['Farida, night nurse', 'फ़रीदा, नाइट नर्स', 'फरिदा, नाइट नर्स'],
    home: ['Above the chemist', 'केमिस्ट के ऊपर', 'केमिस्टच्या वर'],
    v: 'scooter',
    col: '#3f6f8a',
    k: 'f',
    sd: 77,
    purse: 0,
    hi: 'At eight the ward begins. With or without me.',
    fair: 'Exact change. Nurses count everything.',
    later: 'Then I owe you one. Do not fall ill before Friday.',
    over: 'That is two nights. ... All right.',
    gift: ['barfi', 'No money yet. My mother sends sweets, and she will ask whether you ate them.'],
  },
  bho: {
    n: ['Bhola', 'भोला', 'भोला'],
    w: ['Bhola, milk', 'भोला, दूध', 'भोला, दूध'],
    home: ['The stable behind the school', 'स्कूल के पीछे का तबेला', 'शाळेमागचा गोठा'],
    v: 'auto',
    col: '',
    k: 'm',
    sd: 905,
    purse: 0,
    hi: 'Forty litres, and it shakes. By Churchgate it is butter.',
    fair: 'Cheaper than the cow doctor.',
    later: 'I pay on the first. Cows know no other day.',
    over: 'For that price it should give milk as well.',
    gift: ['pedha', 'No money yet. But the milk was good this week. Pedhas.'],
  },
  fon: {
    n: ['Miss Fonseca', 'मिस फ़ोन्सेका', 'मिस फोन्सेका'],
    w: ['Miss Fonseca, piano lessons', 'मिस फ़ोन्सेका, पियानो क्लास', 'मिस फोन्सेका, पियानो शिकवणी'],
    home: ['The house with the blue balcony', 'नीली बालकनी वाला घर', 'निळ्या बाल्कनीचं घर'],
    v: 'hatch',
    col: '#b9b08c',
    k: 'f',
    old: 1,
    sd: 3021,
    purse: 1,
    hi: 'It sings. C sharp, since Tuesday. And the radio is in D.',
    fair: 'And now it is silent. Almost a pity.',
    later: 'A rest of four bars, then. I always come in on time.',
    over: 'My dear boy. I know a wrong note when I hear one.',
    gift: ['plum', 'I have baked instead. It is a little burnt in the left hand.'],
  },
  raj: {
    n: ['Raju', 'राजू', 'राजू'],
    w: ['Raju, courier', 'राजू, कूरियर', 'राजू, कुरिअर'],
    home: ['Shop 14, under the stairs', 'दुकान 14, सीढ़ियों के नीचे', 'दुकान 14, जिन्याखाली'],
    v: 'delivery',
    col: '#b8452a',
    k: 'm',
    sd: 158,
    purse: 0,
    hi: 'It stops whenever I am late. I am always late.',
    fair: 'Nine minutes late. For me that is early.',
    later: 'Bhai! For you I will be on time. Once.',
    over: 'That is a whole day of parcels.',
    gift: ['chips', 'Nobody was at home, three times. The sender said: eat them. Half are yours.'],
  },
  sha: {
    n: ['Shabbir', 'शब्बीर', 'शब्बीर'],
    w: ['Shabbir, cab driver', 'शब्बीर, टैक्सी ड्राइवर', 'शब्बीर, टॅक्सी ड्रायव्हर'],
    home: ['The stand at Dhobi Talao', 'धोबी तालाब का स्टैंड', 'धोबी तलावचा स्टँड'],
    v: 'taxi',
    col: '',
    cast: 'shabbir',
    k: 'm',
    sd: 241,
    purse: 1,
    hi: 'She was your father’s patient for twenty years. Now she is yours.',
    fair: 'Your father’s price. And nearly his face.',
    later: 'The same words. He used the same words.',
    over: 'The son writes with another pencil.',
    gift: ['farsan', 'A slow week. But a passenger paid me in farsan, and I pay you.'],
  },
  sod: {
    n: ['Mr. Sodawala', 'सोडावाला साहब', 'सोडावाला साहेब'],
    w: ['Sodawala, wedding cars', 'सोडावाला, शादी की गाड़ियाँ', 'सोडावाला, लग्नाच्या गाड्या'],
    home: ['Garage 3, Princess Street', 'गैरेज 3, प्रिंसेस स्ट्रीट', 'गॅरेज 3, प्रिन्सेस स्ट्रीट'],
    v: 'luxe',
    col: '#e6e1d4',
    k: 'm',
    old: 1,
    sd: 660,
    purse: 2,
    hi: 'In one hour a bridegroom sits in this. He is nervous enough.',
    fair: 'That little? Then something must be wrong.',
    later: 'Young man, I have never owed anybody anything. ... It feels warm.',
    over: 'Of course. Weddings are expensive.',
  },
  gho: {
    n: ['Ghosh', 'घोष', 'घोष'],
    w: ['Ghosh, drives for the films', 'घोष, फ़िल्मों का ड्राइवर', 'घोष, सिनेमाचा ड्रायव्हर'],
    home: ['Studio, gate 4', 'स्टूडियो, गेट 4', 'स्टुडिओ, गेट 4'],
    v: 'suv',
    col: '#1d2024',
    k: 'm',
    sd: 1207,
    purse: 1,
    hi: 'Today it plays the getaway car. It cannot get away.',
    fair: 'I will put you in the credits. After the elephants.',
    later: 'Producers say that every day. From you I believe it.',
    over: 'Good line. Now say it with less shame.',
    gift: ['frame', 'The producer has not paid me either. Here: a signed photograph. Of the car.'],
  },
  wag: {
    n: ['Waghmare', 'वाघमारे', 'वाघमारे'],
    w: ['Waghmare, onions', 'वाघमारे, प्याज़', 'वाघमारे, कांदे'],
    home: ['Night market, third row', 'रात का बाज़ार, तीसरी क़तार', 'रात्रीचा बाजार, तिसरी रांग'],
    v: 'tempo',
    col: '#3f6a4a',
    k: 'm',
    sd: 834,
    purse: 1,
    hi: 'One ton of onions, and I am the only one who cries.',
    fair: 'Fair. Take an onion. Take two, they are emotional.',
    later: 'At harvest. Or when they stop crying.',
    over: 'You are the first one today who makes ME cry.',
    gift: ['sabzi', 'No money. Vegetables. They do not know that they are a payment.'],
  },
  iye: {
    n: ['Mrs. Iyer', 'श्रीमती अय्यर', 'श्रीमती अय्यर'],
    w: ['Mrs. Iyer, retired judge', 'श्रीमती अय्यर, रिटायर्ड जज', 'श्रीमती अय्यर, निवृत्त न्यायाधीश'],
    home: ['Second floor, the green house', 'हरा मकान, दूसरी मंज़िल', 'हिरवं घर, दुसरा मजला'],
    v: 'sedan',
    col: '#5a2f38',
    k: 'f',
    old: 1,
    sd: 5190,
    purse: 2,
    hi: 'The car and I disagree. You will hear both sides.',
    fair: 'A just sum. I know the word.',
    later: 'Deferred, not dismissed. Noted.',
    over: 'Overruled. I pay it, and you will think of it at night.',
    gift: ['novel', 'The court has no money today. It has a detective novel. The judge did it.'],
  },
};
/* ---------- what is wrong. The prices keep to the list on the wall (18w: puncture 40, clutch plate 450, looking free). v: with which vehicles; at: where one sees it; sum: rupees, part: how much of that is the part, item: the part in his hand; say, see; w: the work, one piece after the other:
   [where, words of the prompt, above 0 hold so many seconds, below 0 press so often]; 'part' = to the rack and back; work: for the ledger ---------- */
const FAULT = {
  plug: {
    v: 'scooter bike delivery auto',
    at: 'eng',
    sum: 60,
    part: 0,
    sign: 'cough',
    say: 'It coughs, it thinks, it dies.',
    see: 'The plug. Black as a wedding kettle.',
    w: [
      ['eng', 'Turn the plug out', -4],
      ['eng', 'Brush it clean', -6],
      ['eng', 'Turn it back in', -4],
    ],
    work: ['Plug, cleaned', 'प्लग साफ़ किया', 'प्लग साफ केला'],
  },
  hose: {
    v: 'taxi hatch sedan suv luxe',
    at: 'eng',
    sum: 320,
    part: 110,
    item: 'hose',
    sign: 'steam',
    say: 'It boils. I have had tea with less steam.',
    see: 'The hose. Split, right under the clip.',
    w: [
      ['eng', 'Loosen the old clip', -4],
      ['part', 'A new hose from the rack'],
      ['eng', 'Push the new hose on', 2.2],
      ['eng', 'Fill up the water', 2.6],
    ],
    work: ['Radiator hose', 'रेडिएटर का पाइप', 'रेडिएटरचा पाइप'],
  },
  belt: {
    v: 'taxi hatch sedan suv luxe tempo',
    at: 'eng',
    sum: 260,
    part: 90,
    item: 'vbelt',
    sign: 'cough',
    say: 'It screams in the morning, like my neighbour.',
    see: 'The belt. As smooth as a landlord.',
    w: [
      ['eng', 'Take the worn belt off', -3],
      ['part', 'A new belt from the rack'],
      ['eng', 'Lay it over the pulleys', 2.4],
      ['eng', 'Tighten it: a thumb deep, no more', -4],
    ],
    work: ['Fan belt', 'फ़ैन बेल्ट', 'फॅन बेल्ट'],
  },
  chain: {
    v: 'bike delivery',
    at: 'whl',
    sum: 90,
    part: 0,
    sign: '',
    say: 'It rattles like a drawer full of spoons.',
    see: 'The chain. It hangs like washing.',
    w: [
      ['whl', 'Loosen the axle', -4],
      ['whl', 'Pull the wheel back by a finger', 2.2],
      ['whl', 'Oil it, link by link', 3],
    ],
    work: ['Chain, set and oiled', 'चेन कसी, तेल दिया', 'चेन घट्ट केली, तेल घातलं'],
  },
  brake: {
    v: 'scooter bike delivery auto',
    at: 'whl',
    sum: 140,
    part: 40,
    item: 'cable',
    sign: '',
    say: 'It stops when it likes. Not when I like.',
    see: 'The cable. Two threads left, and both are tired.',
    w: [
      ['part', 'A brake cable from the rack'],
      ['whl', 'Thread the new cable', 3],
      ['whl', 'Set it: press the lever', -5],
    ],
    work: ['Brake cable', 'ब्रेक की तार', 'ब्रेकची केबल'],
  },
  clutch: {
    v: 'scooter taxi',
    at: 'eng',
    sum: 450,
    part: 240,
    item: 'plate',
    sign: 'smoke',
    say: 'It roars, and stays where it is.',
    see: 'The clutch plate. Worn to paper.',
    w: [
      ['eng', 'Open the cover', -5],
      ['part', 'A clutch plate from the rack'],
      ['eng', 'Put the plate in', 2.8],
      ['eng', 'Close the cover', -5],
    ],
    work: ['Clutch plate', 'क्लच प्लेट', 'क्लच प्लेट'],
  },
  pipe: {
    v: 'auto taxi tempo bike hatch',
    at: 'exh',
    sum: 220,
    part: 30,
    sign: 'smoke',
    say: 'The whole lane knows when I come home.',
    see: 'The silencer. It hangs by one good wish.',
    w: [
      ['exh', 'Hold it up and weld it', 3.4],
      ['exh', 'Knock the slag off', -5],
    ],
    work: ['Silencer, welded', 'साइलेंसर जोड़ा', 'सायलेन्सर जोडला'],
  },
  spoon: {
    v: 'hatch sedan suv luxe',
    at: 'door',
    sum: 0,
    part: 0,
    none: 1,
    sign: '',
    say: 'There is a sound. When I am sad it is louder.',
    see: 'A spoon. Under the seat. Steel, for soup.',
    w: [['door', 'Reach down behind the seat', 2]],
    work: ['One spoon, found', 'एक चम्मच मिला', 'एक चमचा सापडला'],
  },
  dry: {
    v: 'scooter bike delivery',
    at: 'tank',
    sum: 110,
    part: 105,
    sign: 'cough',
    say: 'The gauge says full. It has said full since 2019.',
    see: 'Dry. One can hear the bottom.',
    w: [['tank', 'Pour in a litre', 2.4]],
    work: ['One litre of petrol', 'एक लीटर पेट्रोल', 'एक लिटर पेट्रोल'],
  },
  batt: {
    v: 'taxi hatch sedan suv tempo luxe',
    at: 'eng',
    sum: 80,
    part: 0,
    sign: 'cough',
    say: 'It wakes up like my nephew. Not at all.',
    see: 'The battery. Green moss on both poles.',
    w: [
      ['eng', 'Brush the poles clean', -6],
      ['eng', 'Give it a charge', 3.2],
    ],
    work: ['Battery, cleaned and charged', 'बैटरी साफ़ की, चार्ज की', 'बॅटरी साफ केली, चार्ज केली'],
  },
  dent: {
    v: 'taxi hatch sedan',
    at: 'eng',
    sum: 480,
    part: 60,
    hurt: 1,
    sign: '',
    say: 'I have touched a bus. The bus did not notice.',
    see: 'The bumper. And the bus was right.',
    w: [
      ['eng', 'Knock it out from behind', -8],
      ['eng', 'Four new bolts', -4],
      ['eng', 'A little paint', 2.4],
    ],
    work: ['Nose, beaten out', 'आगे का हिस्सा सीधा किया', 'पुढचा भाग सरळ केला'],
  },
  bulb: {
    v: 'taxi hatch sedan tempo suv',
    at: 'lamp',
    sum: 70,
    part: 40,
    item: 'bulb',
    sign: 'dark',
    say: 'At night I drive behind others and borrow their light.',
    see: 'The left one is asleep.',
    w: [
      ['part', 'A bulb from the rack'],
      ['lamp', 'Put the bulb in', 1.8],
      ['lamp', 'Set it: not into other people’s eyes', -3],
    ],
    work: ['Headlamp bulb', 'हेडलाइट का बल्ब', 'हेडलाइटचा बल्ब'],
  },
  flat: {
    v: 'scooter bike delivery auto taxi hatch sedan tempo',
    at: 'whl',
    sum: 40,
    part: 0,
    sign: '',
    say: 'It limps.',
    see: 'A nail. Somebody’s shelf is missing one.',
    w: [
      ['whl', 'Pull the nail out', -2],
      ['whl', 'Patch it', 2.4],
      ['whl', 'Pump it up', -8],
    ],
    work: ['One patch', 'एक पंक्चर', 'एक पंक्चर'],
  },
};
const LOOKAT = {
  eng: 'Look at the engine',
  whl: 'Look at the wheel',
  exh: 'Look at the exhaust',
  door: 'Look under the seat',
  tank: 'Look into the tank',
  lamp: 'Look at the lamps',
};
const LOOKNO = {
  eng: ['Everything turns that has to turn.', 'Clean. Somebody loves this engine.'],
  whl: ['The wheels are innocent.', 'Round, and full of air.'],
  exh: ['The pipe holds.', 'It smokes less than my uncle did.'],
  door: ['A comb, four rupees, a prayer. No fault.', 'Only biscuits.'],
  tank: ['Half full.', 'Enough for Pune and back.'],
  lamp: ['Both eyes open.', 'They shine.'],
};
const LOOKHINT = {
  eng: 'Me, I would look at the engine.',
  whl: 'Me, I would go down on my knees, by the wheel.',
  exh: 'Me, I would look where the smoke comes out.',
  door: 'Me, I would look where people sit.',
  tank: 'Me, I would ask the tank.',
  lamp: 'Me, I would let it look at me.',
};

/* ---------- four small parts, as they lie in the rack and in his hand ---------- */
WARE.hose = g => {
  g.mat(K.rubber, 0x1c1c1e, 0.62);
  g.tube(
    [
      [-0.13, 0.032, 0.03],
      [-0.09, 0.034, 0.0],
      [-0.03, 0.036, -0.02],
      [0.05, 0.036, 0.0],
      [0.09, 0.036, 0.05],
      [0.1, 0.036, 0.1],
    ],
    0.027,
    12,
  );
  for (const [x, z, a] of [
    [-0.112, 0.017, 0.65],
    [0.098, 0.078, 1.45],
  ]) {
    g.mat(K.metal, 0xb9bcbe, 0.3, 0.9);
    g.push();
    g.mtx(
      new M4()
        .makeRotationY(a)
        .multiply(new M4().makeRotationX(PI / 2))
        .setPosition(x, 0.035, z),
    );
    g.lathe(
      0,
      0,
      [
        [0.029, -0.007],
        [0.0315, -0.007],
        [0.0315, 0.007],
        [0.029, 0.007],
        [0.029, -0.007],
      ],
      16,
    );
    g.mtx(null);
    g.pop();
  }
};
WARE.vbelt = g => {
  g.mat(K.rubber, 0x18181a, 0.7);
  const L = [];
  for (let i = 0; i <= 26; i++) {
    const a = (i / 26) * TAU,
      r = 0.5 + 0.5 * Math.cos(a);
    L.push([Math.cos(a) * 0.125, 0.01 + 0.006 * Math.sin(a * 2), Math.sin(a) * (0.05 + 0.018 * r)]);
  }
  g.tube(L, 0.0075, 6);
};
WARE.plate = g => {
  g.mat(K.metal, 0x8d8f8c, 0.35, 0.85);
  g.lathe(
    0,
    0,
    [
      [0.018, 0],
      [0.092, 0],
      [0.092, 0.004],
      [0.018, 0.004],
      [0.018, 0],
    ],
    28,
  );
  g.mat(K.plain, 0x6e5a3e, 0.9);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU,
      p = (r, b, y) => [Math.sin(a + b) * r, y, Math.cos(a + b) * r];
    for (const [r0, r1, y0, y1] of [
      [0.056, 0.091, 0.0078, 0.0078],
      [0.091, 0.092, 0.0078, 0.004],
    ])
      g.quad(p(r0, -0.215, y0), p(r1, -0.215, y1), p(r1, 0.215, y1), p(r0, 0.215, y0));
  }
  g.mat(K.metal, 0xb7b9b6, 0.3, 0.9);
  g.lathe(
    0,
    0,
    [
      [0.012, -0.006],
      [0.026, -0.006],
      [0.026, 0.012],
      [0.012, 0.012],
    ],
    14,
  );
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    g.push();
    g.sub(Math.sin(a) * 0.042, 0, Math.cos(a) * 0.042);
    g.lathe(
      0,
      0,
      [
        [0.007, 0.004],
        [0.007, 0.009],
        [0.001, 0.009],
      ],
      8,
    );
    g.pop();
  }
};
WARE.cable = g => {
  g.mat(K.rubber, 0x141416, 0.55);
  const L = [];
  for (let i = 0; i <= 60; i++) {
    const a = (i / 60) * TAU * 2.6,
      r = 0.082 + 0.006 * Math.sin(a * 1.7);
    L.push([Math.cos(a) * r, 0.006 + (i / 60) * 0.016, Math.sin(a) * r]);
  }
  g.tube(L, 0.0042, 6);
  g.mat(K.metal, 0xb9bcbe, 0.3, 0.9);
  g.tube([L[60], [L[60][0] + 0.02, 0.024, L[60][2] + 0.03]], 0.0022, 5);
  g.tube([L[0], [L[0][0] - 0.01, 0.006, L[0][2] + 0.035]], 0.0022, 5);
};

/* ---------- where he stands at a vehicle and from where one looks on, in the frame of the vehicle (x to its left, z ahead). Nose, cabin and tail are in other places on a three-wheeler and on two wheels ---------- */
function mendPlace(v, k) {
  const S = v.S,
    w = S.hw,
    l = S.hl,
    [f, r] = S.wb,
    d = S.drv || [0, 0.8, 0],
    q = (x, z, a, st, e, t, o) => ({ x, z, a, st, e, t, f: o || 46 }),
    L = -PI / 2,
    R = PI / 2;
  if (S.two)
    return k === 'eng'
      ? q(-0.66, 0.02, R, 'fixlow', [-1.6, 1.1, -1.2], [0, 0.46, 0])
      : k === 'whl'
        ? q(-0.66, r + 0.02, R, 'fixlow', [-1.6, 0.92, r - 1.05], [0, 0.34, r])
        : q(-0.62, 0.26, R, 'stir', [-1.45, 1.52, -0.95], [0, 0.86, 0.15]);
  if (S.three)
    return k === 'eng' || k === 'exh'
      ? q(
          k === 'eng' ? 0.12 : -0.34,
          -l - 0.5,
          0,
          'fixlow',
          [k === 'eng' ? 1.45 : -1.55, 1.1, -l - 1.15],
          [k === 'eng' ? 0.05 : -0.25, 0.52, -l + 0.12],
        )
      : k === 'whl'
        ? q(-w - 0.52, r, R, 'fixlow', [-w - 1.55, 0.94, r - 1.15], [-w + 0.05, 0.32, r])
        : q(-w - 0.46, d[2] - 0.25, R, 'touch', [-w - 1.45, 1.5, d[2] - 1.35], [-0.15, 0.75, d[2] - 0.25]);
  return k === 'eng'
    ? q(0.34, l + 0.42, PI, 'stir', [-1.42, 1.62, l + 0.8], [0.1, 0.86, l - 0.5])
    : k === 'lamp'
      ? q(w * 0.62, l + 0.52, PI, 'fixlow', [-0.75, 1.05, l + 1.35], [w * 0.55, 0.62, l - 0.05])
      : k === 'whl'
        ? q(w + 0.54, f, L, 'fixlow', [w + 1.62, 0.98, f + 1.2], [w - 0.05, 0.4, f])
        : k === 'exh'
          ? q(w + 0.56, -0.28, L, 'fixlow', [w + 1.72, 0.82, 0.95], [w - 0.25, 0.24, -0.35])
          : k === 'key'
            ? q(-w - 0.46, d[2] + 0.02, R, 'touch', [-w - 0.55, 1.66, l + 0.45], [-w + 0.15, 1.02, d[2] + 0.1])
            : q(w + 0.46, d[2] + 0.02, L, 'touch', [w + 1.45, 1.58, d[2] + 1.15], [0.35, 0.74, d[2] - 0.02]);
}
const mendSet = v => (v.S.two ? ['eng', 'whl', 'tank'] : v.S.three ? ['eng', 'whl', 'door'] : ['eng', 'whl', 'exh', 'door', 'lamp']);
/* the bonnet: hinge and all belong to the damage of the car (12c). a: 0 shut, 1 propped open. Under it stands an engine of our own */
function hoodSet(v, a) {
  const h = v.S.hinge && v.S.hinge[3];
  if (!h || typeof dmOf !== 'function') return false;
  const m = dmOf(v),
    r = m.bent || (m.bent = [0, 0, 0, 0, 0, 0, 0]);
  if (!m.held) m.held = {};
  if (!m.held[2]) {
    m.held[2] = 1;
    r[2] = m.want[2] || 0;
  }
  m.piv[2] = h;
  m.ang[2] = m.want[2] = a < 0.01 ? r[2] : Math.min(r[2], -1.02 * a);
  m.vel[2] = 0;
  if (a < 0.01) m.held[2] = 0;
  dmWrite(v);
  return true;
}
HOOK.load.push(() => {
  if (typeof scene === 'undefined' || typeof shopThings !== 'function' || !MAT.kit) return;
  const g = new GB(14000),
    O = shopThings(g);
  g.at(0, 0, 0, 0);
  O.engine(0x2f5f4e);
  g.mat(K.metal, 0x55565a, 0.6, 0.4);
  g.box(-0.42, 0.3, 0.42, 0.42, 0.74, 0.5);
  g.mat(K.rubber, 0x1c1c1e, 0.6);
  g.tube(
    [
      [0.1, 0.86, 0.3],
      [0.14, 0.92, 0.42],
      [0.16, 0.74, 0.47],
    ],
    0.026,
    8,
  );
  const m = (MEND.eng = new THREE.Mesh(g.geo(), MAT.kit));
  m.matrixAutoUpdate = false;
  m.visible = false;
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  scene.add(m);
});
const _mendM = new THREE.Matrix4();
/* the hands low down, at a wheel or under a tail: on one knee, a spanner's worth of movement */
if (typeof POSES !== 'undefined' && typeof mkMove === 'function') {
  const M = mkMove(
    [
      [
        0,
        {
          dip: -0.475,
          bd: 0.3,
          hp: 0.2,
          hk: 0.4,
          L: [0.17, 0.52, 0.46],
          R: [-0.13, 0.5, 0.48],
          gl: 0.55,
          gr: 0.8,
          l: [0.135, 0.102, 0.275],
          r: [-0.125, 0.1, -0.375],
          rf: 1.25,
          lp: [0.12, 0.2, 1],
          rp: [-0.1, -0.5, 1],
        },
      ],
    ],
    { base: Object.assign({}, FREE, legsOff, { Lp: [0.8, -0.6, -0.3], Rp: [-0.8, -0.6, -0.3] }) },
  );
  POSES.fixlow = {
    feet: 2,
    bl: 0.3,
    rel: 0.3,
    clip: 'idle1',
    v(c, b, V) {
      moveAt(M, 0, V);
      const a = c.t * 4.6;
      V[PN.R] += 0.035 * Math.cos(a);
      V[PN.R + 1] += 0.03 * Math.sin(a);
      V[PN.L + 1] += 0.01 * Math.sin(a * 0.5);
      V[PN.tw] = 0.04 * Math.sin(a);
    },
  };
}

/* ---------- the way in and out: from the kerb in a bow into the mouth of the first bay, backwards the same way out ---------- */
const MBAY = [
  -1.25, 0.55,
]; /* middle of the bay; how far the middle of the vehicle stands before the shutter line. A car backs in, its nose in the light of the lane; two and three wheels roll in nose first */
const mendOut = t => {
    const S = VEH[t];
    return S.two || S.three ? 0 : PI;
  },
  mendSide = t => (mendOut(t) ? [-3.1, 1.25] : [0.95, 0.95]);
function mendCurve(A, B) {
  const d = hyp(B.x - A.x, B.z - A.z),
    k = d * 1.2,
    a = [Math.sin(A.yaw) * k, Math.cos(A.yaw) * k],
    b = [Math.sin(B.yaw) * k, Math.cos(B.yaw) * k];
  return t => {
    const u = t * t,
      w = u * t,
      p = 2 * w - 3 * u + 1,
      q = w - 2 * u + t,
      r = 3 * u - 2 * w,
      s = w - u,
      P = 6 * u - 6 * t,
      Q = 3 * u - 4 * t + 1,
      S = 3 * u - 2 * t,
      dx = P * A.x + Q * a[0] - P * B.x + S * b[0],
      dz = P * A.z + Q * a[1] - P * B.z + S * b[1];
    return {
      x: p * A.x + q * a[0] + r * B.x + s * b[0],
      z: p * A.z + q * a[1] + r * B.z + s * b[1],
      yaw: Math.atan2(dx, dz),
      l: Math.max(0.5, hyp(dx, dz)),
    };
  };
}
/* somebody in the way: whoever the vehicle would come closer to within the next metre and a half; who stands beside it is not. 2 = he himself or another vehicle, 1 = a passer-by */
const mendBlocked = (v, way) => {
  const R = MEND.c.roll,
    a = R.f(R.t),
    back = MEND.c.back,
    hw = v.S.hw + 0.2,
    hl = v.S.hl + 0.2,
    pose = q => {
      q.s = Math.sin(q.yaw + back);
      q.c = Math.cos(q.yaw + back);
      return q;
    },
    N = pose({ x: v.x, z: v.z, yaw: v.yaw - back }),
    P = [0.35, 0.8, 1.3].map(d => pose(R.f(clamp(R.t + (way * d) / a.l, 0, 1)))),
    pen = (q, x, z) => Math.min(hw - Math.abs((x - q.x) * q.c - (z - q.z) * q.s), hl - Math.abs((x - q.x) * q.s + (z - q.z) * q.c));
  const hit = p => {
    if (!p || p.gone || Math.abs(p.y - v.y) > 1.6 || hyp(p.x - v.x, p.z - v.z) > hl + 2) return false;
    const n = Math.max(0, pen(N, p.x, p.z) + 0.03);
    return P.some(q => pen(q, p.x, p.z) > n);
  };
  if (!PL.on && hit(PL)) return 2;
  let car = false;
  /* a vehicle that stands on his way, and out in the lane one that is coming */ const q1 = R.f(clamp(R.t + (way * 1.5) / a.l, 0, 1)),
    e = R.f(0);
  vehiclesNear(q1.x, q1.z, 7, q => {
    if (q === v || q.gone || car) return;
    const l = vLoc(q, q1.x, q1.z);
    if (Math.abs(l[0]) < q.S.hw + v.S.hw + 0.15 && Math.abs(l[1]) < q.S.hl + v.S.hw + 0.3) car = true;
    if (way < 0 && R.t < 0.5 && Math.abs(q.v || 0) > 0.8 && hyp(q.x - e.x, q.z - e.z) < 7) car = true;
  });
  if (car) return 2;
  for (const p of PEDS) if (p !== MEND.c.p && hit(p)) return 1;
  return 0;
};
function mendRoll(c, dt) {
  const R = c.roll,
    v = c.v,
    m = R.dir * (c.back ? -1 : 1),
    q0 = R.f(R.t),
    stop = mendBlocked(v, R.dir),
    w0 = R.w || 0;
  R.w = stop ? w0 + dt : 0;
  /* a passer-by who never moves on is asked to by a bumper at the pace of a snail */ R.sp = damp(
    R.sp || 0,
    stop ? (stop < 2 && R.w > 8 ? 0.3 : 0) : m > 0 ? 1.7 : 1.2,
    stop ? 9 : 1.6,
    dt,
  );
  if (stop && ((R.w > 0.8 && w0 <= 0.8 && !R.horn) || R.w % 9 < w0 % 9)) {
    R.horn = 1;
    if (SND.horn3D) SND.horn3D(v);
  }
  R.t = clamp(R.t + (R.dir * R.sp * dt) / q0.l, 0, 1);
  const q = R.f(R.t),
    yaw = q.yaw + c.back,
    dy = wrapA(yaw - v.yaw),
    ds = Math.max(0.002, R.sp * dt);
  v.x = q.x;
  v.z = q.z;
  v.yaw = yaw;
  v.v = R.sp * m;
  v.vx = v.vz = 0;
  v.w = 0;
  v.steer = damp(v.steer || 0, clamp((dy / ds) * m * (v.S.wb[0] - v.S.wb[1]), -0.6, 0.6), 8, dt);
  v.spin = (v.spin || 0) + (R.sp * m * dt) / v.S.wr;
  settle(v, dt);
  if (R.dir > 0 ? R.t >= 0.999 : R.t <= 0.001) {
    v.v = 0;
    return true;
  }
  return false;
}

/* ---------- people ---------- */
function mendLook(C) {
  if (C.cast && typeof CAST !== 'undefined' && CAST[C.cast] && CAST[C.cast].wear) {
    const o = outfit(RNG(C.sd), 'cabbie');
    return Object.assign(o, CAST[C.cast].wear(), { umb: null, bag: null, hold: null, prop: null, phone: 0 });
  }
  let o = null;
  for (let i = 0; i < 80; i++) {
    const q = outfit(RNG(C.sd + i * 101), 0);
    if (q.k !== C.k || q.role || q.age > 0.55 !== !!C.old) continue;
    o = q;
    break;
  }
  o = o || outfit(RNG(C.sd), 0);
  return Object.assign(o, { umb: null, bag: null, hold: null, prop: null, phone: 0 });
}
/* at the wheel or on the saddle */
function mendSeat(v, o) {
  const c = (v.hd = newPerson(RNG(v.id * 7919 + 3), 'cabbie', 0, 0, 0, 0));
  c.o = o;
  c.st = v.S.pose === 'bike' ? 'ride' : 'drive';
  c.rootQ = new THREE.Quaternion();
  v.driver = (o.shirt || WHITE).slice(0, 3);
}
function mendMan(c, x, z, yaw, y) {
  const p = newPerson(RNG(CLIENT[c.k].sd), 'cabbie', x, y ?? groundAt(x, z, 0.5), z, yaw);
  p.o = c.o;
  p.hp = 60;
  p.mode = 'keep';
  p.keep = p.hold = true;
  p.fixed = 1;
  p.mend = c;
  p.name = CLIENT[c.k].n[0];
  p.brain = mendFolk;
  PEDS.push(p);
  c.p = p;
  return p;
}
/* on foot he goes where he was sent; there he stands, looks at whoever is near, and waits */
function mendFolk(p, dt) {
  const c = p.mend,
    W = c.way;
  if (W && W.length) {
    const [x, z] = W[0],
      dx = x - p.x,
      dz = z - p.z,
      l = hyp(dx, dz);
    if (l < (W.length > 1 ? 0.35 : 0.12)) {
      W.shift();
      return;
    }
    p.st = 'walk';
    p.sp = damp(p.sp || 0, Math.min(1.25, 0.4 + l * 2.2), 6, dt);
    p.yaw = dampA(p.yaw, Math.atan2(dx, dz), 8, dt);
    const m = Math.min(l, p.sp * dt);
    p.x += (dx / l) * m;
    p.z += (dz / l) * m;
    if (l > 0.6 && typeof pushOut === 'function') pushOut(p, 0.22);
    p.y = damp(p.y, Math.max(-0.2, groundAt(p.x, p.z, p.y)), 14, dt);
    if ((c.wt = (c.wt || 0) + dt) > 14) {
      p.x = x;
      p.z = z;
    }
    return;
  }
  c.wt = 0;
  p.st = 'idle';
  p.sp = 0;
  const d = hyp(PL.x - p.x, PL.z - p.z),
    a = d < 3.4 && !PL.on ? Math.atan2(PL.x - p.x, PL.z - p.z) : c.face;
  if (a !== undefined) p.yaw = dampA(p.yaw, a, 3, dt);
}
const mendSay = (c, t, s = 3.4, mood) => {
  const C = CLIENT[c.k];
  UI.say(C.n[rLi()], t, s);
  if (c.p) {
    c.p.tm = s;
    talkFace(c.p, t, s, mood || 'friendly');
  }
};
const mendRustom = (t, s = 3.6) => {
  const p = RATHOD.man('rustom');
  if (p && hyp(p.x - PL.x, p.z - PL.z) < 13) {
    p.tm = s;
    talkFace(p, t, s, 'friendly');
    UI.say('Rustom', t, s);
    return true;
  }
  return false;
};

/* ---------- when somebody comes ---------- */
MEND.open = () =>
  RG.ready &&
  RATHOD.st.power > 0 &&
  RATHOD.st.shut > 0 &&
  RATHOD.st.rani > 1 &&
  RATHOD.st.burnt !== 1 &&
  !RATHOD.st.farewell &&
  !(GAME.active || CINE.on || GAME.fade || SIDE.on || WANTED.stars > 0 || PL.dead) &&
  (typeof CAMP === 'undefined' || !CAMP.L.some(q => q.id === 'M03') || CANON.did('M03') > 0);
function mendUnseen() {
  if (RATHOD.near > 70 || HOME.at === 'room') return true;
  const [x, z] = rtW(MBAY[0], 2.5),
    dx = x - camera.position.x,
    dz = z - camera.position.z,
    l = hyp(dx, dz) || 1;
  return (dx * camF.x + dz * camF.z) / l < -0.15 && l > 4;
}
/* whom, and what is wrong: by the day and the hour, never the same twice in a row. Who was cheated stays away for five days */
function mendPick() {
  const R = RNG(DAYS.day * 97 + MEND.slot * 13 + MEND.n * 7 + 5);
  if (!MEND.n) return { k: 'nad', f: 'plug' };
  const L = Object.keys(CLIENT).filter(k => HANDLE[CLIENT[k].v] && !(MEND.cross[k] > DAYS.day) && !MEND.last.some(q => q[0] === k)),
    k = L.length ? R.p(L) : 'nad',
    F = Object.keys(FAULT).filter(f => FAULT[f].v.split(' ').includes(CLIENT[k].v) && !MEND.last.slice(0, 4).some(q => q[1] === f));
  return { k, f: F.length ? R.p(F) : 'flat' };
}
const mendGoal = t => {
  const [x, z] = rtW(MBAY[0], MBAY[1]);
  return { x, z, yaw: RTH.yaw + PI + mendOut(t) };
};
/* the way in as a curve of the movement; back: PI when the vehicle moves tail first on it */
const mendWay = (A, B, back) => mendCurve({ x: A.x, z: A.z, yaw: A.yaw + back }, { x: B.x, z: B.z, yaw: B.yaw + back });
/* the lane runs along the house: from which side do they come, and where do they stop before they turn in */
function mendKerb(t) {
  const [x, z] = rtW(MBAY[0], 6.2),
    q = nearestEdge(x, z, 30, e => e.cls < 6);
  let s = 1;
  if (q) {
    const o = edgeAt(q.e, q.s, {});
    s = o.dx * RTH.c - o.dz * RTH.s < 0 && !q.e.two ? -1 : 1;
  }
  const [X, Z] = rtW(MBAY[0] + (mendOut(t) ? s : -s) * 5.5, 6.15);
  return { x: X, z: Z, yaw: RTH.yaw + (s * PI) / 2, s };
}
function mendCome(o) {
  const C = CLIENT[o.k],
    F = FAULT[o.f],
    c = (MEND.c = { k: o.k, f: o.f, pay: o.pay, o: mendLook(C), st: 'come', t: 0, act: null, way: null });
  c.g = mendRun(c);
  c.w = null;
  if (o.pay) {
    /* on foot, to settle something */ const [x, z] = rtW(5.4, 4.0),
      [X, Z] = rtW(0.8, 1.35);
    if (mendUnseen()) mendMan(c, X, Z, RTH.yaw + 0.4);
    else {
      mendMan(c, x, z, RTH.yaw - PI / 2);
      c.way = [rtW(2.2, 2.2), [X, Z]];
    }
    c.face = RTH.yaw + 0.5;
    c.st = 'here';
    return c;
  }
  const opt = { ai: 'parked', keep: true, noEnter: true, lights: DAY.h > 18 || WX.rain > 0.3 ? 1 : 0.4 };
  if (C.col) opt.paint = srgb(C.col);
  const B = mendGoal(C.v),
    K = mendKerb(C.v),
    [su, sv] = mendSide(C.v);
  c.back = mendOut(C.v);
  c.curve = mendWay(K, B, c.back);
  {
    const [x, z] = rtW(su, sv);
    c.side = [x, z];
    c.face = Math.atan2(B.x - x, B.z - z);
  }
  if (mendUnseen()) {
    const v = (c.v = newVeh(C.v, B.x, B.z, B.yaw, opt));
    delete v.at;
    v.driver = null;
    v.y0 = v.y = groundAt(B.x, B.z, 0.5);
    VEHS.push(v);
    mendHurt(c, F);
    mendMan(c, ...c.side, c.face);
    c.st = 'here';
    if (v.S.two) v.roll = v.stand = -0.16;
    return c;
  }
  const v = (c.v = callVeh(C.v, Object.assign({}, opt, { ai: 'rocky' }), {
    x: K.x,
    z: K.z,
    near: 2.6,
    top: 9,
    max: 48,
    then: w => {
      w.script = null;
      w.ai = 'parked';
      w.v = w.vx = w.vz = 0;
      c.curve = mendWay(w, B, c.back);
      c.roll = { f: c.curve, t: 0, dir: 1, sp: 0 };
      c.st = 'roll';
    },
  }));
  mendSeat(v, c.o);
  mendHurt(c, F);
  return c;
}
/* a fault one can see before he says a word */
function mendHurt(c, F) {
  const v = c.v;
  if (F.hurt && typeof hurtVehicle === 'function') {
    const s = Math.sin(v.yaw),
      k = Math.cos(v.yaw),
      q = [v.x + s * v.S.hl + k * 0.25, v.z + k * v.S.hl - s * 0.25];
    if (typeof DMB !== 'undefined') DMB.mute = 1;
    try {
      for (const p of [0.62, 0.5]) hurtVehicle(v, q[0], v.y0 + 0.55, q[1], -s, -k, p, 'crash');
    } catch (e) {
      void e;
    }
    if (typeof DMB !== 'undefined') DMB.mute = 0;
  }
  v.hp = Math.max(62, v.hp || 100);
  c.dark = F.sign === 'dark';
}
function mendSign(c, dt) {
  const v = c.v,
    F = FAULT[c.f];
  if (!v || c.fixed || hyp(v.x - PL.x, v.z - PL.z) > 60 || (c.sg = (c.sg || 0) - dt) > 0) return;
  const run = Math.abs(v.v || 0) > 0.5,
    h = Math.cos(v.yaw),
    s = Math.sin(v.yaw),
    at = (z, y) => [v.x + s * z, v.y0 + y, v.z + h * z];
  if (F.sign === 'steam') {
    c.sg = 0.16;
    const q = at(v.S.hl * 0.72, 0.95);
    burst('steam', q[0], q[1], q[2], 1);
  } else if (F.sign === 'smoke' && run) {
    c.sg = 0.22;
    const q = at(-v.S.hl - 0.1, 0.32);
    burst('smoke', q[0], q[1], q[2], 1);
  } else if (F.sign === 'cough' && run) {
    c.sg = 1.1 + rng() * 1.3;
    if (typeof ACTI !== 'undefined' && ACTI.cough) ACTI.cough(v, 0.28 * sat(1.3 - RATHOD.near / 40));
    const q = at(-v.S.hl - 0.1, 0.32);
    burst('smoke', q[0], q[1], q[2], 4);
  } else c.sg = 0.5;
}
/* away with him: at once when a story needs the place, otherwise when nobody looks */
MEND.clear = function () {
  const c = MEND.c;
  if (!c) return;
  MEND.c = null;
  MEND.part = null;
  mendFree();
  for (const q of [c.p, c.v])
    if (q && q !== PL.on) {
      q.gone = true;
      q.keep = q.hold = false;
    }
  if (c.v && c.v.script) c.v.script = null;
  if (RG.work && c.work) workEnd(false);
  if (PANEL.on && c.bill) closePanel();
  if (MEND.eng) MEND.eng.visible = false;
  if (c.mk) {
    unmark(c.mk);
    c.mk = null;
  }
};
function mendFree() {
  for (const k in RATHOD.use) if (k.startsWith('mend')) delete RATHOD.use[k];
  for (const k in RSPOT) if (k.startsWith('mend')) delete RSPOT[k];
  delete RATHOD.use.rack;
}

/* ---------- the work itself, step by step ---------- */
RSPOT.rack = [1.2, -8.6, PI, 1.0];
function mendSpot(c, k) {
  const v = c.v,
    P = mendPlace(v, k),
    s = Math.sin(v.yaw),
    h = Math.cos(v.yaw),
    W = (x, y, z) => {
      const [a, b] = rtL(v.x + x * h + z * s, v.z - x * s + z * h);
      return [a, y, b];
    },
    a = W(P.x, 0, P.z),
    id = 'mend' + k;
  RSPOT[id] = [a[0], a[2], wrapA(v.yaw + P.a - RTH.yaw), 0.78];
  return { id, pose: P.st, cam: [W(...P.e), W(...P.t), P.f] };
}
/* somebody waits for a word: the prompt belongs to him until it is said */
function* mendAsk(c, txt) {
  let ok = 0;
  c.act = {
    txt,
    fn: () => {
      ok = 1;
    },
  };
  yield () => ok;
  c.act = null;
}
const mendWait = s => {
  let t = 0;
  return dt => (t += dt) > (window.TESTING ? 0.06 : s);
};
function* mendLookAt(c, L) {
  let pick = null;
  for (const k of L) {
    const q = mendSpot(c, k);
    RATHOD.use[q.id] = {
      txt: LOOKAT[k],
      own: 1,
      fn: () => {
        pick = k;
      },
    };
  }
  yield () => pick;
  for (const k of L) delete RATHOD.use['mend' + k];
  const q = mendSpot(c, pick);
  let ok = 0;
  if (pick === 'eng' && c.v.S.hinge && c.v.S.hinge[3]) c.hood = 1;
  const W = RATHOD.work({
    spot: q.id,
    txt: LOOKAT[pick],
    show: 1,
    pose: pick === 'eng' && !c.v.S.two && !c.v.S.three ? 'stir' : q.pose,
    secs: 1e6,
    cam: q.cam,
    step(k, dt) {
      if ((W.lk = (W.lk || 0) + dt) > (window.TESTING ? 0.1 : 1.7)) {
        W.k = 1;
        ok = 1;
      }
    },
  });
  c.work = 1;
  yield () => !RG.work;
  c.work = 0;
  return ok ? pick : null;
}
function* mendWork(c, [k, txt, how]) {
  if (k === 'part') {
    const F = FAULT[c.f];
    let ok = 0;
    RATHOD.use.rack = {
      txt,
      own: 1,
      fn: () => {
        homeDo(
          'touch',
          0.9,
          null,
          () => {
            MEND.part = F.item;
            ok = 1;
            SND.clank && SND.clank(0.12);
          },
          0.4,
        ) || ((MEND.part = F.item), (ok = 1));
      },
    };
    if (RG.r) yield () => ok;
    delete RATHOD.use.rack;
    yield mendWait(0.3);
    return;
  }
  const q = mendSpot(c, k);
  let t = 0;
  const weld = FAULT[c.f].w.length && /weld/.test(txt),
    P = mendPlace(c.v, k),
    v = c.v,
    tip = () => {
      const s = Math.sin(v.yaw),
        h = Math.cos(v.yaw);
      return [v.x + P.t[0] * h + P.t[2] * s, v.y0 + P.t[1], v.z - P.t[0] * s + P.t[2] * h];
    };
  c.work = 1;
  yield* handwork({
    spot: q.id,
    txt,
    pose: q.pose,
    cam: q.cam,
    ...(how < 0
      ? {
          taps: -how,
          tap: () => {
            SND.clank && SND.clank(0.16 + rng() * 0.14);
          },
        }
      : {
          secs: how,
          step(a, dt, h) {
            if (!h || (t -= dt) > 0) return;
            t = weld ? 0.06 : 0.5;
            if (weld) {
              const p = tip();
              burst('spark', p[0], p[1], p[2], 3);
              if (rng() < 0.2) burst('smoke', p[0], p[1] + 0.1, p[2], 1);
            } else SND.clank && SND.clank(0.07);
          },
        }),
  });
  c.work = 0;
  if (MEND.part && how > 0) MEND.part = null;
}
function* mendRun(c) {
  const C = CLIENT[c.k],
    F = FAULT[c.f],
    v = c.v;
  if (c.pay) {
    yield* mendPay(c);
    return;
  }
  yield () => c.st === 'here' && !(c.way && c.way.length);
  yield* mendAsk(c, 'What is wrong with it?');
  if (c.mk) {
    unmark(c.mk);
    c.mk = null;
  }
  mendSay(c, C.hi, 3.6);
  yield mendWait(3.8);
  mendSay(c, F.say, 3.2);
  yield mendWait(2.6);
  /* where is it? his own eyes, not a list */ const set = mendSet(c.v),
    R = RNG(MEND.n * 31 + 7),
    L = [
      F.at,
      ...set
        .filter(k => k !== F.at && !(F.hurt && k === 'lamp'))
        .sort(() => R() - 0.5)
        .slice(0, 2),
    ].sort();
  let no = 0;
  for (let left = L; ;) {
    const k = yield* mendLookAt(c, left);
    if (!k) continue;
    if (k === F.at) break;
    no++;
    arjun(pickL(LOOKNO[k]), 2.6);
    yield mendWait(2.4);
    left = left.filter(q => q !== k);
    if (no === 1) mendRustom('Look longer, dikra. It is telling you.', 3);
    else if (no > 1) mendRustom(LOOKHINT[F.at], 3.2);
  }
  arjun(F.see, 3);
  c.eyes = no;
  yield mendWait(2.2);
  for (const w of F.w) {
    yield* mendWork(c, w);
    if (w[0] !== 'part') yield mendWait(0.3);
  }
  /* it runs */ c.fixed = 1;
  if (F.hurt && typeof mendVehicle === 'function') mendVehicle(c.v);
  c.dark = false;
  c.hood = 0;
  if (!F.none) {
    const s = mendSpot(c, c.v.S.two ? 'tank' : c.v.S.three ? 'door' : 'key');
    let n = 0;
    c.work = 1;
    yield* handwork({
      spot: s.id,
      txt: c.v.S.two ? 'Kick it awake' : 'Turn the key',
      pose: 'touch',
      taps: 2,
      cam: s.cam,
      tap: () => {
        if (SND.crank && ++n < 2) SND.crank(c.v);
        else compNoise(0.6);
      },
      done: () => {
        c.v.lights = Math.max(0.6, c.v.lights || 0);
        const q = c.v,
          a = -q.S.hl - 0.1;
        burst('smoke', q.x + Math.sin(q.yaw) * a, q.y0 + 0.3, q.z + Math.cos(q.yaw) * a, 5);
      },
    });
    c.work = 0;
    yield mendWait(1);
  }
  mendSay(c, pickL(['Listen to that.', 'It has stopped complaining.', 'Is that really mine?']), 2.6);
  yield mendWait(2.2);
  /* the bill */ let how = null;
  for (; !how;) {
    yield* mendAsk(c, 'Name the price');
    mendBill(c, k => {
      how = k;
    });
    yield () => how || !PANEL.on;
  }
  mendDeal(c, how);
  yield mendWait(0.4);
  mendSay(
    c,
    how === 'over' ? C.over : how === 'fair' || F.none ? C.fair : C.later,
    4,
    how === 'over' ? (C.purse > 1 ? 'friendly' : 'sad') : 'smile',
  );
  yield mendWait(3.6);
  if (how === 'over') mendRustom('Two words stand on the board, dikra. You have just lied about one of them.', 4.6);
  else if (how === 'later')
    mendRustom(
      MEND.n % 2
        ? 'Careful. That is how your father became poor. And how the whole lane came to his farewell.'
        : 'Whenever they can. I have heard that somewhere before.',
      4.8,
    );
  else if (!RG.seen.ink) {
    RG.seen.ink = 1;
    UI.toast('Write it down: the ledger lies on the desk');
  }
  /* he drives home */ yield* mendGo(c);
}
function* mendGo(c) {
  const v = c.v,
    p = c.p;
  mendFree();
  c.st = 'go';
  yield mendWait(0.6);
  if (!v || v.gone) {
    if (p) {
      c.way = null;
      p.mend = null;
      p.fixed = 0;
      strollOff(p);
    }
    MEND.c = null;
    return;
  }
  const h = Math.cos(v.yaw),
    n = Math.sin(v.yaw),
    x = -v.S.hw - 0.55,
    z = (v.S.drv || [0, 0, 0])[2];
  if (p && !p.gone) {
    c.way = [[v.x + x * h + z * n, v.z - x * n + z * h]];
    yield () => !(c.way && c.way.length) || (mendUnseen() && RATHOD.near > 40);
    let ok = 0;
    if (seenAt(p.x, p.z, 60)) {
      p.brain = null;
      npcGet(p, v, 'drv', -1, 1, {
        rate: 1.05,
        done: () => {
          ok = 1;
        },
      });
      let t = 0;
      yield dt => ok || (t += dt) > 6;
    }
    p.gone = true;
    p.keep = p.hold = false;
    c.p = null;
  }
  mendSeat(v, c.o);
  v.stand = 0;
  v.lights = 1;
  c.roll = { f: c.curve, t: 1, dir: -1, sp: 0 };
  let t = 0;
  yield dt => (t += dt) > 45 || (mendUnseen() && RATHOD.near > 80) || mendRoll(c, dt);
  c.roll = null;
  v.v = 0;
  v.steer = 0;
  MEND.c = null;
  v.keep = false;
  v.noEnter = false;
  if (mendUnseen() && RATHOD.near > 80) {
    v.gone = true;
    return;
  }
  try {
    driveOff(v);
  } catch (e) {
    v.gone = true;
  }
}
/* what stands on it, and what he says instead */
function mendBill(c, on) {
  const F = FAULT[c.f],
    R = n => '₹' + n,
    over = F.none ? 600 : Math.round((F.sum * 1.7) / 10) * 10,
    L = F.none
      ? [
          ['fair', 'Nothing. It was a spoon', 'And the spoon goes back'],
          ['half', 'Fifty, for looking', 'On the wall it says: looking free'],
          ['over', 'Six hundred, for a bearing', 'There is no bearing'],
        ]
      : [
          [
            'fair',
            tr('What it cost') + '  ·  ' + R(F.sum),
            F.part ? tr('The part') + ' ' + R(F.part) + ', ' + tr('the hands') + ' ' + R(F.sum - F.part) : 'Only the hands',
          ],
          ['half', tr('Half now, half whenever you can') + '  ·  ' + R(Math.round(F.sum / 2)), 'The rest goes into the book'],
          ['later', 'Nothing now. Whenever you can', 'He would have said the same'],
          ['over', tr('A round sum') + '  ·  ' + R(over), 'Nobody would notice. The board would'],
        ];
  c.bill = 1;
  c.over = over;
  const cam = () => {
    const p = c.p,
      a = Math.atan2(PL.x - p.x, PL.z - p.z);
    return {
      p: [p.x + Math.sin(a + 0.42) * 1.75, p.y + 1.56, p.z + Math.cos(a + 0.42) * 1.75],
      l: [p.x - Math.cos(a) * 0.3, p.y + 1.42, p.z + Math.sin(a) * 0.3],
      f: 40,
    };
  };
  openPanel({
    title: 'The bill',
    dev: 'बिल',
    sub: F.work[rLi()],
    back: 'Later',
    verb: 'Say it',
    noItem: 1,
    cam,
    light: 0.3,
    foot: 'The board over the door says: honest bill.',
    rows: () =>
      L.map(([k, n, s]) =>
        homeRow(n, s, k === 'later' ? 'paper' : k === 'over' ? 'it_crate' : 'paper', () => {
          closePanel();
          on(k);
        }),
      ),
    close: () => {
      c.bill = 0;
    },
  });
}
/* money changes hands once, whatever is pressed */
function mendDeal(c, how) {
  const F = FAULT[c.f],
    n = ++MEND.n,
    id = 'mend' + n + '.' + DAYS.day,
    sum = F.none ? { fair: 0, half: 50, over: 600 }[how] : { fair: F.sum, half: Math.round(F.sum / 2), later: 0, over: c.over }[how],
    rest = F.none ? 0 : how === 'half' ? F.sum - sum : how === 'later' ? F.sum : 0,
    net = sum - F.part;
  if (net > 0) earn('Repair', net, id);
  else if (net < 0) deal('Repair', -net, null, id);
  MEND.last.unshift([c.k, c.f]);
  MEND.last.length = Math.min(MEND.last.length, 6);
  if (how === 'over') MEND.cross[c.k] = DAYS.day + 6;
  MEND.ink.push({
    id,
    k: c.k,
    f: c.f,
    sum: F.none ? sum : how === 'over' ? sum : F.sum,
    st: how === 'over' ? 'over' : rest ? (how === 'half' ? 'half' : 'let') : 'paid',
    rest,
    d: typeof CANON !== 'undefined' ? CANON.day() : 1,
    day: DAYS.day,
  });
  if (typeof CANON !== 'undefined') {
    CANON.add(
      'trust.workshop',
      how === 'over' ? -3 : rest ? 2 : 1,
      how === 'over' ? 'a round sum' : rest ? 'whenever you can' : 'an honest bill',
    );
    if (how === 'over') CANON.add('rustom', -2, 'a round sum');
    else if (rest) CANON.add('rustom', 1, 'whenever you can');
    CANON.biz('garage', { jobs: n });
  }
  saveSoon();
  return sum;
}
/* one evening the money comes, or something that is meant like money */
function* mendPay(c) {
  const C = CLIENT[c.k],
    q = c.pay;
  yield () => !(c.way && c.way.length);
  yield* mendAsk(c, 'Talk to ' + C.n[rLi()]);
  if (c.mk) {
    unmark(c.mk);
    c.mk = null;
  }
  const i = MEND.due.indexOf(q);
  if (i >= 0) MEND.due.splice(i, 1);
  const row = MEND.L.find(a => a.id === q.id);
  let kind = 0;
  if (C.gift && q.gift && BAGIT[C.gift[0]] && bagAdd(C.gift[0])) {
    kind = 1;
    mendSay(c, C.gift[1], 4.6, 'smile');
    UI.toast(tr(BAGIT[C.gift[0]].n));
  } else {
    mendSay(
      c,
      pickL([
        'What I owe you. I counted it twice.',
        'I said whenever I can. Today I can.',
        'Your father never asked. You did not ask either. So: here.',
      ]),
      4.2,
      'smile',
    );
    earn('Repair, paid later', q.s, 'due.' + q.id);
  }
  if (row) {
    row.st = 'paid';
    row.kind = kind;
    rOwnNew();
  }
  if (typeof CANON !== 'undefined') CANON.add('trust.workshop', 1, 'came back to pay');
  saveSoon();
  yield mendWait(3.4);
  if (row && !MEND.n2) {
    MEND.n2 = 1;
    mendRustom('They come back. Not all. Your father counted only the ones who did.', 4.4);
    yield mendWait(2);
  }
  const p = c.p;
  c.p = null;
  MEND.c = null;
  p.mend = null;
  p.fixed = 0;
  strollOff(p);
}

/* ---------- the book: what he has written himself. Rule one: write everything down ---------- */
const RNOTE = {
  paid: ['Paid.', 'चुकता।', 'फिटलं.'],
  half: ['Half. The rest whenever they can.', 'आधा। बाक़ी जब हो सके तब।', 'अर्धे. बाकी जमेल तेव्हा.'],
  let: ['Whenever they can.', 'जब हो सके तब।', 'जमेल तेव्हा.'],
  over: ['Paid. Too much. I know it.', 'चुकता। ज़्यादा लिया। मुझे पता है।', 'फिटलं. जास्त घेतलं. मला माहीत आहे.'],
  kind: ['Paid. In kind.', 'चुकता। पैसों में नहीं।', 'फिटलं. पैशात नाही.'],
};
const rOwn = () => {
  const L = MEND.L.slice(-39)
    .map(q => {
      const C = CLIENT[q.k],
        F = FAULT[q.f];
      return C && F
        ? {
            id: q.id,
            me: 1,
            st: q.st === 'over' || q.st === 'half' ? 'let' : q.st,
            sum: q.sum,
            who: C.w,
            home: C.home,
            work: F.work,
            note: q.kind ? RNOTE.kind : RNOTE[q.st] || RNOTE.let,
            dt: q.d,
          }
        : null;
    })
    .filter(Boolean);
  if (typeof CANON !== 'undefined' && CANON.did && CANON.did('M04') > 0)
    L.unshift({
      id: 'me0',
      me: 1,
      st: 'let',
      sum: 0,
      who: ['Gaikwad, Lata', 'गायकवाड, लता', 'गायकवाड, लता'],
      home: ['Stall 22', 'ठेला 22', 'टपरी 22'],
      work: ['Transport, four crates', 'ढुलाई, चार क्रेट', 'वाहतूक, चार क्रेट'],
      note: ['Whenever she can.', 'जब हो सके तब।', 'जमेल तेव्हा.'],
      dt: 4,
    });
  return L;
};
function rOwnNew(id) {
  RBOOK.P = null;
  rbLayout();
  const q = id && RBOOK.rows[id];
  if (q && RBOOK.sp !== q[0]) {
    rbGo(q[0]);
    return;
  }
  if (RPT.on && RBOOK.t >= 1) rpSend(RBOOK.a, g => rbPaint(g, RBOOK.sp));
}
function mendWrite() {
  const L = MEND.ink.splice(0);
  if (!L.length) return;
  let done = 0;
  const last = L[L.length - 1].id,
    [bu, bv] = RBOOK.U,
    W = RATHOD.work({
      spot: 'ledger',
      txt: 'Write it down',
      show: 1,
      pose: 'draw',
      secs: 1e6,
      cam: [[bu + 0.14, 1.36, bv - 0.3], [bu + 0.1, 0.765, bv + 0.012], 38],
      step(k, dt) {
        W.wt = (W.wt || 0) + dt;
        if (!done && W.wt > (window.TESTING ? 0.05 : 0.5)) {
          done = 1;
          for (const a of L) {
            MEND.L.push(a);
            if (a.rest > 0) {
              const R = RNG(MEND.L.length * 17 + 3);
              if (R() < 0.88) MEND.due.push({ id: a.id, k: a.k, s: a.rest, d: DAYS.day + R.i(1, 3), gift: R() < 0.45 ? 1 : 0 });
            }
          }
          MEND.L.splice(0, Math.max(0, MEND.L.length - 60));
          rOwnNew(last);
          saveSoon();
        }
        if (W.wt > (window.TESTING ? 0.1 : 3.4)) W.k = 1;
      },
      left: () => {
        if (!done) MEND.ink.unshift(...L);
      },
    });
  if (!W) MEND.ink.unshift(...L);
}
{
  const f = RACT.ledger;
  RACT.ledger = () => (MEND.ink.length && !GAME.active && !RG.work ? { txt: 'Write it down', fn: mendWrite } : f ? f() : null);
}

/* ---------- once a step ---------- */
{
  const g = () => {
    const c = MEND.c,
      p = c && c.p;
    if (!p || !c.act || PL.on || PANEL.on || UI.talking || RG.work || LIFE.pose || PL.item) return null;
    return hyp(p.x - PL.x, p.z - PL.z) < 1.9 && Math.abs(p.y - PL.y) < 1.2 ? c.act : null;
  };
  g.first = true;
  HOOK.act.unshift(g);
}
HOOK.sim.push(dt => {
  const c = MEND.c;
  if (!c) {
    if ((MEND.t -= dt) > 0) return;
    MEND.t = 1;
    if (MEND.day !== DAYS.day) {
      if (MEND.day >= 0 && MEND.ink.length) {
        const L = MEND.ink.splice(0);
        if (L.some(q => q.rest > 0)) UI.toast('Not written down, not owed. The first rule of the book');
      }
      MEND.day = DAYS.day;
      MEND.slot = 0;
    }
    const H = MEND.hours;
    while (MEND.slot < H.length && DAY.h > H[MEND.slot] + 2.1) MEND.slot++;
    if (MEND.slot >= H.length || DAY.h < H[MEND.slot] || RATHOD.near > 150 || !MEND.open()) return;
    /* the bay is taken */ let full = false;
    const [bx, bz] = rtW(MBAY[0], 1.4);
    vehiclesNear(bx, bz, 5, q => {
      if (!q.gone && hyp(q.x - bx, q.z - bz) < 3.4) full = true;
    });
    if (full) {
      MEND.t = 6;
      return;
    }
    const q = MEND.due.find(q => q.d <= DAYS.day);
    MEND.slot++;
    mendCome(q ? { k: q.k, f: 'flat', pay: q } : mendPick());
    return;
  }
  c.t += dt;
  const v = c.v,
    p = c.p;
  if (GAME.active || CINE.on) {
    MEND.clear();
    return;
  }
  if ((v && (v.gone || !VEHS.includes(v))) || (p && (p.gone || !PEDS.includes(p)) && c.st !== 'go')) {
    MEND.clear();
    return;
  }
  /* hurt, robbed or left alone: he does not wait for ever */ if (p && p.st === 'down') {
    if (typeof CANON !== 'undefined') CANON.add('trust.workshop', -5, 'a customer was hurt');
    c.p = null;
    p.mend = null;
    p.brain = null;
    p.keep = p.hold = false;
    if (v) {
      v.keep = false;
      v.noEnter = false;
    }
    c.v = null;
    MEND.clear();
    return;
  }
  if (!c.act && !RG.work && c.st !== 'here' && c.t > 150) {
    MEND.clear();
    return;
  }
  if (RATHOD.near > 170 || ((DAY.h > 20.5 || DAY.h < 7) && c.act && mendUnseen())) {
    MEND.clear();
    return;
  }
  if (c.st !== 'come' && c.st !== 'go') RATHOD.sh[0].w = 1;
  if (v) mendSign(c, dt);
  if (c.st === 'come' && v && !v.script && v.ai !== 'parked') {
    v.ai = 'parked';
  }
  if (c.st === 'roll' && c.roll && mendRoll(c, dt)) {
    /* he gets out by the door, like anybody */ c.roll = null;
    c.st = 'out';
    v.steer = 0;
    const m = mendMan(c, v.x, v.z, v.yaw, v.y0);
    m.brain = null;
    v.driver = null;
    v.hd = null;
    seatRoot(m, v, 'drv');
    let ok = 0;
    npcGet(m, v, 'drv', -1, -1, {
      rate: 1.05,
      done: () => {
        ok = 1;
      },
    });
    c.out = () => ok;
    c.ot = 0;
  }
  if (c.st === 'out' && (c.out() || (c.ot += dt) > 6)) {
    c.st = 'here';
    if (v.S.two) v.roll = v.stand = -0.16;
    p.brain = mendFolk;
    p.rootQ = null;
    p.st = 'idle';
    c.way = [c.side.slice()];
  }
  if (c.st === 'here' && c.act && !c.mk && typeof marker === 'function' && !c.said) {
    c.said = 1;
    const [x, z] = rtW(MBAY[0], 2.2);
    c.mk = marker(x, z, { icon: 'G', label: c.pay ? CLIENT[c.k].n[rLi()] : 'A customer', r: 1, hide: true });
    if (RATHOD.near > 26)
      UI.toast(
        c.pay
          ? 'Somebody asks for you at the garage'
          : 'Somebody is waiting at the garage, with a broken ' + (v && v.S.two ? 'two-wheeler' : v && v.S.three ? 'rickshaw' : 'car'),
      );
  }
  /* bonnet and what lies under it */ if (v && c.hood !== undefined) {
    const w = c.hood ? 1 : 0;
    if (Math.abs((c.hk || 0) - w) > 0.004) {
      c.hk = Math.abs((c.hk || 0) - w) < 0.02 ? w : damp(c.hk || 0, w, 5, dt);
      hoodSet(v, c.hk);
    }
  }
  if (!c.w || c.w(dt)) {
    const n = c.g.next();
    if (n.done) {
      if (MEND.c === c) MEND.c = null;
    } else c.w = n.value;
  }
});
HOOK.draw.push(() => {
  const c = MEND.c,
    v = c && c.v,
    m = MEND.eng;
  if (m) {
    const on = !!(v && c.hk > 0.02 && v.S.hinge && v.S.hinge[3] && hyp(v.x - camera.position.x, v.z - camera.position.z) < 30);
    m.visible = on;
    if (on) {
      m.matrix
        .makeRotationY(v.yaw)
        .setPosition(v.x, v.y0, v.z)
        .multiply(_mendM.makeScale(0.8, 0.74, 0.8).setPosition(0, 0.13, v.S.hl - 0.74));
      m.matrixWorld.copy(m.matrix);
    }
  }
  /* the part in his right hand */ const P = PL.person,
    H = MEND.hand || (MEND.hand = { R: [0, 0, 0], r: 0, l: 0 }),
    on = MEND.part && !PL.on && !LIFE.eat && !PL.weapon;
  H.r = damp(H.r, on ? 1 : 0, 9, FDT);
  if (on || P.hand === H) {
    const s = Math.sin(PL.yaw),
      k = Math.cos(PL.yaw);
    H.R[0] = PL.x - 0.2 * k + 0.27 * s;
    H.R[1] = PL.y + 1.06;
    H.R[2] = PL.z + 0.2 * s + 0.27 * k;
    P.hand = H.r > 0.02 ? H : null;
  }
});
{
  const f = drawPerson;
  drawPerson = function (c, lod) {
    f(c, lod);
    if (!MEND.part || c !== PL.person || LIFE.eat || PL.on || !HUM.ready || !MEND.hand || MEND.hand.r < 0.3) return;
    palmAt(true, 0);
    const g = wareGeo(MEND.part),
      B = g.boundingBox,
      m = foodMesh('a', g);
    _foq.setFromAxisAngle(_v1.set(0, 1, 0), c.yaw + 0.6);
    _bv.set(-(B.max.x + B.min.x) / 2, 0.012 - B.min.y, -(B.max.z + B.min.z) / 2).applyQuaternion(_foq);
    m.matrix.compose(_bv.add(_hn), _foq, _sc.set(1, 1, 1));
  };
}
/* ---------- kept: his lines, who owes, who was cheated. Whoever stood in the bay when the game was saved comes again ---------- */
HOOK.save.mend = {
  get: () => ({
    L: MEND.L,
    ink: MEND.ink,
    due: MEND.due,
    day: MEND.day,
    slot: Math.max(0, MEND.slot - (MEND.c && !MEND.c.fixed ? 1 : 0)),
    cross: MEND.cross,
    last: MEND.last,
    n: MEND.n,
    n2: MEND.n2,
  }),
  set: s => {
    const o = s && typeof s === 'object' ? s : {},
      A = q => (Array.isArray(q) ? q : []),
      ok = q => q && typeof q.id === 'string' && CLIENT[q.k];
    MEND.clear();
    MEND.L = A(o.L).filter(ok).slice(-60);
    MEND.ink = A(o.ink).filter(ok);
    MEND.due = A(o.due).filter(q => ok(q) && q.s > 0);
    MEND.day = Number.isFinite(o.day) ? o.day : -1;
    MEND.slot = clamp(Math.floor(o.slot) || 0, 0, 9);
    MEND.cross = o.cross && typeof o.cross === 'object' ? o.cross : {};
    MEND.last = A(o.last).slice(0, 6);
    MEND.n = Math.max(0, Math.floor(o.n) || 0);
    MEND.n2 = o.n2 ? 1 : 0;
    RBOOK.P = null;
    if (RPT.on) rOwnNew();
  },
};
if (HOOK.reset) HOOK.reset.push(() => HOOK.save.mend.set(null));
HOOK.load.push(() => {
  if (typeof JOBX !== 'undefined')
    JOBX.push(() => {
      const c = MEND.c;
      if (!c || !c.act || c.st !== 'here') return null;
      return {
        t: 'Rathod Motors',
        s: c.pay ? tr('Somebody asks for you at the garage') : CLIENT[c.k].n[rLi()] + ': ' + tr(FAULT[c.f].say),
        ic: 'msg',
        go: () => {
          const [x, z] = rtW(MBAY[0], 5.6);
          UI.setRoute({ x, z });
          phoneOff();
        },
      };
    });
  if (typeof STATX !== 'undefined') STATX.push(() => (MEND.n ? ['Vehicles mended', String(MEND.n)] : null));
});
HOOK.load.push(() => {
  if (typeof WORDS_ !== 'undefined')
    for (const l of MENDWORDS.split('\n')) {
      const [a, h, m] = l.split('|');
      if (h && m && !WORDS_[a]) WORDS_[a] = [h, m];
    }
});
/* one line each: English|Hindi|Marathi */
const MENDWORDS = `Good morning. I have brought the scooter, and its file.|सुप्रभात। स्कूटर लाया हूँ, और उसकी फ़ाइल भी।|सुप्रभात. स्कूटर आणलीये, आणि तिची फाईल पण.
I shall enter it. Page 212.|दर्ज कर लूँगा। पन्ना 212।|नोंद करून ठेवतो. पान 212.
You write it down, I write it down. One of us will remember.|तुम लिखो, मैं भी लिखता हूँ। किसी एक को तो याद रहेगा।|तू लिही, मीपण लिहितो. एकाला तरी आठवेल.
That is four times the receipt of 1998. I have it here.|यह 1998 की रसीद से चार गुना है। यहीं रखी है मेरे पास।|हे 1998च्या पावतीच्या चौपट आहे. पावती इथेच आहे.
At eight the ward begins. With or without me.|आठ बजे वार्ड शुरू हो जाता है। मेरे साथ या मेरे बिना।|आठला वॉर्ड सुरू होतो. माझ्यासोबत किंवा माझ्याशिवाय.
Exact change. Nurses count everything.|पूरे छुट्टे। नर्सें सब गिनती हैं।|सुटे पैसे, मोजून. नर्स सगळं मोजतात.
Then I owe you one. Do not fall ill before Friday.|तो एक एहसान रहा। शुक्रवार से पहले बीमार मत पड़ना।|मग माझ्यावर एक उपकार राहिला. शुक्रवारच्या आधी आजारी पडू नकोस.
That is two nights. ... All right.|यह तो दो रातों की कमाई है। ... ठीक है।|ही दोन रात्रींची कमाई आहे. ... बरं.
No money yet. My mother sends sweets, and she will ask whether you ate them.|पैसे अभी नहीं। अम्मी ने मिठाई भेजी है, और पूछेंगी कि खाई या नहीं।|पैसे अजून नाहीत. अम्मीनं मिठाई पाठवलीये, आणि खाल्ली का ते विचारेल.
Forty litres, and it shakes. By Churchgate it is butter.|चालीस लीटर दूध, और यह हिलती है। चर्चगेट तक मक्खन बन जाता है।|चाळीस लिटर दूध, आणि ही हलते. चर्चगेटपर्यंत लोणी होतं.
Cheaper than the cow doctor.|गाय के डॉक्टर से सस्ता।|गाईच्या डॉक्टरपेक्षा स्वस्त.
I pay on the first. Cows know no other day.|पहली को दे दूँगा। गायों को और कोई तारीख़ नहीं आती।|एक तारखेला देतो. गाईंना दुसरी तारीख माहीतच नाही.
For that price it should give milk as well.|इतने में तो इसे दूध भी देना चाहिए।|एवढ्यात हिनं दूधपण द्यायला हवं.
No money yet. But the milk was good this week. Pedhas.|पैसे अभी नहीं। पर इस हफ़्ते दूध अच्छा था। पेड़े लो।|पैसे अजून नाहीत. पण या आठवड्यात दूध चांगलं होतं. पेढे घे.
It sings. C sharp, since Tuesday. And the radio is in D.|यह गाती है। मंगलवार से, सी शार्प में। और रेडियो डी में है।|ही गाते. मंगळवारपासून, सी शार्पमध्ये. आणि रेडिओ डीमध्ये आहे.
And now it is silent. Almost a pity.|और अब चुप है। थोड़ा अफ़सोस भी है।|आणि आता गप्प आहे. जरा वाईटच वाटतं.
A rest of four bars, then. I always come in on time.|तो चार मात्रा का विराम। मैं हमेशा सही वक़्त पर शुरू करती हूँ।|मग चार मात्रांचा विराम. मी नेहमी वेळेवर सुरू करते.
My dear boy. I know a wrong note when I hear one.|बेटा। ग़लत सुर मैं सुनते ही पहचान लेती हूँ।|बाळा. चुकीचा सूर मला ऐकताक्षणी कळतो.
I have baked instead. It is a little burnt in the left hand.|पैसों की जगह केक बनाया है। बाएँ हाथ की तरफ़ से थोड़ा जल गया है।|पैशांऐवजी केक केलाय. डाव्या हाताच्या बाजूला जरा करपलाय.
It stops whenever I am late. I am always late.|जब मैं लेट होता हूँ, यह रुक जाती है। मैं हमेशा लेट होता हूँ।|मला उशीर झाला की ही थांबते. मला नेहमीच उशीर होतो.
Nine minutes late. For me that is early.|नौ मिनट लेट। मेरे लिए तो यह जल्दी है।|नऊ मिनिटं उशीर. माझ्यासाठी हे लवकर आहे.
Bhai! For you I will be on time. Once.|भाई! तेरे लिए वक़्त पर आऊँगा। एक बार।|भाई! तुझ्यासाठी वेळेवर येईन. एकदा.
That is a whole day of parcels.|यह तो पूरे दिन के पार्सल हैं।|हे तर अख्ख्या दिवसाची पार्सलं झाली.
Nobody was at home, three times. The sender said: eat them. Half are yours.|तीन बार गया, घर पर कोई नहीं। भेजने वाले ने कहा: खा लो। आधे तेरे।|तीनदा गेलो, घरी कोणी नाही. पाठवणारा म्हणाला: खाऊन टाका. अर्धे तुझे.
She was your father’s patient for twenty years. Now she is yours.|बीस साल यह तेरे बाबा की मरीज़ थी। अब तेरी है।|वीस वर्षं ही तुझ्या बाबांची पेशंट होती. आता तुझी.
Your father’s price. And nearly his face.|तेरे बाबा का ही दाम। और लगभग उनका चेहरा।|तुझ्या बाबांचाच भाव. आणि जवळपास त्यांचाच चेहरा.
The same words. He used the same words.|वही लफ़्ज़। वो भी यही कहते थे।|तेच शब्द. तेपण हेच म्हणायचे.
The son writes with another pencil.|बेटे की पेंसिल कुछ और है।|मुलाची पेन्सिल वेगळी आहे.
A slow week. But a passenger paid me in farsan, and I pay you.|हफ़्ता ठंडा रहा। पर एक सवारी ने फरसाण में किराया दिया, और मैं तुझे देता हूँ।|आठवडा थंड गेला. पण एका पॅसेंजरनं भाडं फरसाणात दिलं, आणि मी तुला देतो.
In one hour a bridegroom sits in this. He is nervous enough.|एक घंटे में इसमें दूल्हा बैठेगा। वो वैसे ही घबराया हुआ है।|तासाभरात यात नवरदेव बसणार. तो आधीच घाबरलाय.
That little? Then something must be wrong.|इतना कम? तो ज़रूर कुछ गड़बड़ है।|एवढंसंच? मग नक्की काहीतरी चुकलंय.
Young man, I have never owed anybody anything. ... It feels warm.|बेटा, मैंने आज तक किसी का उधार नहीं रखा। ... अच्छा लगता है।|बाळा, मी आजवर कोणाचं उधार ठेवलं नाही. ... बरं वाटतं.
Of course. Weddings are expensive.|ज़ाहिर है। शादियाँ महँगी होती हैं।|अर्थात. लग्नं महागच असतात.
Today it plays the getaway car. It cannot get away.|आज यह भागने वाली गाड़ी का रोल कर रही है। भाग ही नहीं पाती।|आज ही पळून जाणाऱ्या गाडीचा रोल करतेय. पळताच येत नाही.
I will put you in the credits. After the elephants.|तेरा नाम क्रेडिट में डलवाऊँगा। हाथियों के बाद।|तुझं नाव क्रेडिटमध्ये टाकतो. हत्तींच्या नंतर.
Producers say that every day. From you I believe it.|प्रोड्यूसर रोज़ यही कहते हैं। तेरी बात पर यक़ीन है।|प्रोड्यूसर रोज हेच म्हणतात. तुझ्यावर विश्वास बसतो.
Good line. Now say it with less shame.|डायलॉग अच्छा है। अब थोड़ी कम शर्म के साथ बोल।|डायलॉग छान आहे. आता जरा कमी लाजत बोल.
The producer has not paid me either. Here: a signed photograph. Of the car.|प्रोड्यूसर ने मुझे भी नहीं दिया। यह ले: दस्तख़त वाली फ़ोटो। गाड़ी की।|प्रोड्यूसरनं मलाही दिले नाहीत. हे घे: सही केलेला फोटो. गाडीचा.
One ton of onions, and I am the only one who cries.|एक टन प्याज़, और रोता सिर्फ़ मैं हूँ।|एक टन कांदे, आणि रडतो फक्त मी.
Fair. Take an onion. Take two, they are emotional.|सही दाम। एक प्याज़ ले। दो ले, ये जज़्बाती होते हैं।|बरोबर भाव. एक कांदा घे. दोन घे, ते भावनिक असतात.
At harvest. Or when they stop crying.|फ़सल पर दूँगा। या जब इनका रोना बंद हो।|पीक आलं की देतो. किंवा यांचं रडणं थांबलं की.
You are the first one today who makes ME cry.|आज तू पहला है जिसने मुझे रुलाया।|आज मला रडवणारा तू पहिलाच.
No money. Vegetables. They do not know that they are a payment.|पैसे नहीं। सब्ज़ी है। इसे नहीं पता कि यह पेमेंट है।|पैसे नाहीत. भाजी आहे. तिला माहीत नाही की ती पेमेंट आहे.
The car and I disagree. You will hear both sides.|मेरी और गाड़ी की नहीं बनती। तुम दोनों पक्ष सुनोगे।|माझं आणि गाडीचं पटत नाही. तू दोन्ही बाजू ऐक.
A just sum. I know the word.|न्यायसंगत रक़म। यह शब्द मैं जानती हूँ।|न्याय्य रक्कम. हा शब्द मला माहीत आहे.
Deferred, not dismissed. Noted.|स्थगित, ख़ारिज नहीं। दर्ज कर लिया।|तहकूब, रद्द नाही. नोंद घेतली.
Overruled. I pay it, and you will think of it at night.|नामंज़ूर। पैसे देती हूँ, और रात को तुम सोचोगे।|अमान्य. पैसे देते, आणि रात्री तू विचार करशील.
The court has no money today. It has a detective novel. The judge did it.|अदालत के पास आज पैसे नहीं हैं। जासूसी उपन्यास है। क़ातिल जज है।|कोर्टाकडे आज पैसे नाहीत. गुप्तहेर कादंबरी आहे. खून न्यायाधीशानं केलाय.
It coughs, it thinks, it dies.|खाँसती है, सोचती है, मर जाती है।|खोकते, विचार करते, मरते.
The plug. Black as a wedding kettle.|प्लग। शादी की केतली जैसा काला।|प्लग. लग्नातल्या किटलीसारखा काळा.
Turn the plug out|प्लग निकालो|प्लग काढ
Brush it clean|ब्रश से साफ़ करो|ब्रशनं साफ कर
Turn it back in|वापस कसो|परत बसव
It boils. I have had tea with less steam.|उबलती है। इससे कम भाप तो मेरी चाय में होती है।|उकळते. यापेक्षा कमी वाफ माझ्या चहात असते.
The hose. Split, right under the clip.|पाइप। क्लिप के ठीक नीचे से फटा है।|पाइप. क्लिपच्या बरोबर खाली फाटलाय.
Loosen the old clip|पुरानी क्लिप ढीली करो|जुनी क्लिप सैल कर
A new hose from the rack|रैक से नया पाइप लाओ|रॅकवरून नवा पाइप आण
Push the new hose on|नया पाइप चढ़ाओ|नवा पाइप चढव
Fill up the water|पानी भरो|पाणी भर
It screams in the morning, like my neighbour.|सुबह-सुबह चीख़ती है, मेरे पड़ोसी जैसी।|सकाळी किंचाळते, माझ्या शेजाऱ्यासारखी.
The belt. As smooth as a landlord.|बेल्ट। मकान मालिक जैसा चिकना।|बेल्ट. घरमालकासारखा गुळगुळीत.
Take the worn belt off|घिसा हुआ बेल्ट उतारो|झिजलेला बेल्ट काढ
A new belt from the rack|रैक से नया बेल्ट लाओ|रॅकवरून नवा बेल्ट आण
Lay it over the pulleys|पुली पर चढ़ाओ|पुलीवर चढव
Tighten it: a thumb deep, no more|कसो: अँगूठे भर, ज़्यादा नहीं|घट्ट कर: अंगठाभर, जास्त नको
It rattles like a drawer full of spoons.|चम्मचों से भरी दराज़ जैसी खड़कती है।|चमच्यांनी भरलेल्या खणासारखी खडखडते.
The chain. It hangs like washing.|चेन। सूखते कपड़ों जैसी लटकी है।|चेन. वाळत घातलेल्या कपड्यांसारखी लोंबतेय.
Loosen the axle|धुरा ढीला करो|आस सैल कर
Pull the wheel back by a finger|पहिया उँगली भर पीछे खींचो|चाक बोटभर मागे ओढ
Oil it, link by link|तेल दो, कड़ी-कड़ी|तेल घाल, कडी-कडीला
It stops when it likes. Not when I like.|जब इसका मन हो तब रुकती है। जब मेरा हो तब नहीं।|हिला वाटेल तेव्हा थांबते. मला वाटेल तेव्हा नाही.
The cable. Two threads left, and both are tired.|तार। दो धागे बचे हैं, और दोनों थके हुए।|केबल. दोनच धागे उरलेत, आणि दोन्ही थकलेत.
A brake cable from the rack|रैक से ब्रेक की तार लाओ|रॅकवरून ब्रेकची केबल आण
Thread the new cable|नई तार डालो|नवी केबल ओव
Set it: press the lever|सेट करो: लीवर दबाओ|सेट कर: लिव्हर दाब
It roars, and stays where it is.|गरजती है, और वहीं खड़ी रहती है।|गर्जते, आणि जागेवरच राहते.
The clutch plate. Worn to paper.|क्लच प्लेट। घिसकर काग़ज़ हो गई।|क्लच प्लेट. झिजून कागद झालीये.
Open the cover|कवर खोलो|कव्हर उघड
A clutch plate from the rack|रैक से क्लच प्लेट लाओ|रॅकवरून क्लच प्लेट आण
Put the plate in|प्लेट लगाओ|प्लेट बसव
Close the cover|कवर बंद करो|कव्हर बंद कर
The whole lane knows when I come home.|पूरी गली को पता चल जाता है कि कौन घर आया।|कोण घरी आलं, ते अख्ख्या गल्लीला कळतं.
The silencer. It hangs by one good wish.|साइलेंसर। एक दुआ के सहारे लटका है।|सायलेन्सर. एका सदिच्छेवर लोंबतोय.
Hold it up and weld it|पकड़ो और वेल्ड करो|धर आणि वेल्ड कर
Knock the slag off|मैल झाड़ो|मळी झाड
There is a sound. When I am sad it is louder.|एक आवाज़ आती है। मन उदास हो तो और तेज़।|एक आवाज येतो. मन उदास असलं की जास्तच.
A spoon. Under the seat. Steel, for soup.|एक चम्मच। सीट के नीचे। स्टील का, सूप वाला।|एक चमचा. सीटखाली. स्टीलचा, सूपचा.
Reach down behind the seat|सीट के पीछे हाथ डालो|सीटमागे हात घाल
The gauge says full. It has said full since 2019.|काँटा कहता है टंकी भरी है। 2019 से यही कह रहा है।|काटा म्हणतो टाकी भरलीये. 2019 पासून हेच म्हणतोय.
Dry. One can hear the bottom.|सूखी। तले की आवाज़ आती है।|कोरडी. तळाचा आवाज येतो.
Pour in a litre|एक लीटर डालो|एक लिटर ओत
It wakes up like my nephew. Not at all.|मेरे भतीजे जैसी उठती है। यानी उठती ही नहीं।|माझ्या पुतण्यासारखी उठते. म्हणजे उठतच नाही.
The battery. Green moss on both poles.|बैटरी। दोनों सिरों पर हरी काई।|बॅटरी. दोन्ही टोकांवर हिरवं शेवाळं.
Brush the poles clean|सिरे साफ़ करो|टोकं साफ कर
Give it a charge|चार्ज करो|चार्ज कर
I have touched a bus. The bus did not notice.|एक बस से छू गई। बस को पता भी नहीं चला।|एका बसला घासली. बसला कळलंही नाही.
The bumper. And the bus was right.|बंपर। और बस सही थी।|बंपर. आणि बस बरोबर होती.
Knock it out from behind|पीछे से ठोककर निकालो|मागून ठोकून काढ
Four new bolts|चार नए बोल्ट|चार नवे बोल्ट
A little paint|थोड़ा रंग|थोडा रंग
At night I drive behind others and borrow their light.|रात को दूसरों के पीछे चलना पड़ता है, उनकी रोशनी उधार लेकर।|रात्री दुसऱ्यांच्या मागे चालवावी लागते, त्यांचा उजेड उसना घेऊन.
The left one is asleep.|बाईं वाली सो रही है।|डावा दिवा झोपलाय.
A bulb from the rack|रैक से बल्ब लाओ|रॅकवरून बल्ब आण
Put the bulb in|बल्ब लगाओ|बल्ब बसव
Set it: not into other people’s eyes|सेट करो: दूसरों की आँखों में नहीं|सेट कर: दुसऱ्यांच्या डोळ्यांत नको
It limps.|लँगड़ाती है।|लंगडते.
A nail. Somebody’s shelf is missing one.|एक कील। किसी की अलमारी में एक कम है।|एक खिळा. कोणाच्या तरी फळीला एक कमी आहे.
Pull the nail out|कील निकालो|खिळा काढ
Patch it|पंक्चर जोड़ो|पंक्चर काढ
Pump it up|हवा भरो|हवा भर
Look at the engine|इंजन देखो|इंजिन बघ
Look at the wheel|पहिया देखो|चाक बघ
Look at the exhaust|साइलेंसर देखो|सायलेन्सर बघ
Look under the seat|सीट के नीचे देखो|सीटखाली बघ
Look into the tank|टंकी में देखो|टाकीत बघ
Look at the lamps|बत्तियाँ देखो|दिवे बघ
Everything turns that has to turn.|जो घूमना चाहिए, सब घूम रहा है।|जे फिरायला हवं ते सगळं फिरतंय.
Clean. Somebody loves this engine.|साफ़। इस इंजन से किसी को प्यार है।|स्वच्छ. या इंजिनावर कोणाचं तरी प्रेम आहे.
The wheels are innocent.|पहिए बेक़सूर हैं।|चाकं निर्दोष आहेत.
Round, and full of air.|गोल हैं, और हवा भरी है।|गोल आहेत, आणि हवा भरलीये.
The pipe holds.|पाइप मज़बूत है।|पाइप घट्ट आहे.
It smokes less than my uncle did.|मेरे चाचा से कम धुआँ छोड़ती है।|माझ्या काकांपेक्षा कमी धूर सोडते.
A comb, four rupees, a prayer. No fault.|एक कंघी, चार रुपये, एक दुआ। ख़राबी कोई नहीं।|एक कंगवा, चार रुपये, एक प्रार्थना. बिघाड काही नाही.
Only biscuits.|सिर्फ़ बिस्कुट।|फक्त बिस्किटं.
Half full.|आधी भरी है।|अर्धी भरलीये.
Enough for Pune and back.|पुणे जाकर लौटने लायक़ है।|पुण्याला जाऊन यायला पुरेल.
Both eyes open.|दोनों आँखें खुली हैं।|दोन्ही डोळे उघडे आहेत.
They shine.|जल रही हैं।|पेटतायत.
Me, I would look at the engine.|मैं होता तो इंजन देखता।|मी असतो तर इंजिन बघितलं असतं.
Me, I would go down on my knees, by the wheel.|मैं होता तो पहिए के पास घुटनों पर बैठता।|मी असतो तर चाकापाशी गुडघ्यावर बसलो असतो.
Me, I would look where the smoke comes out.|मैं होता तो वहाँ देखता जहाँ से धुआँ निकलता है।|मी असतो तर धूर निघतो तिथे बघितलं असतं.
Me, I would look where people sit.|मैं होता तो वहाँ देखता जहाँ लोग बैठते हैं।|मी असतो तर लोक बसतात तिथे बघितलं असतं.
Me, I would ask the tank.|मैं होता तो टंकी से पूछता।|मी असतो तर टाकीला विचारलं असतं.
Me, I would let it look at me.|मैं होता तो इसकी आँखों में देखता।|मी असतो तर हिच्या डोळ्यांत बघितलं असतं.
What is wrong with it?|क्या हुआ इसे?|काय झालं हिला?
Look longer, dikra. It is telling you.|और देख, दिकरा। वो ख़ुद बता रही है।|अजून बघ, दिकरा. ती स्वतः सांगतेय.
Listen to that.|ज़रा सुनो तो।|ऐक तर जरा.
It has stopped complaining.|अब शिकायत बंद कर दी इसने।|तक्रार बंद केली हिनं.
Is that really mine?|क्या सच में मेरी ही है?|खरंच माझीच आहे का?
Kick it awake|किक मारकर जगाओ|किक मारून जागी कर
Name the price|दाम बताओ|किंमत सांग
The bill|बिल|बिल
Say it|बोलो|सांग
The board over the door says: honest bill.|दरवाज़े के ऊपर लिखा है: बिल खरा।|दारावरच्या पाटीवर लिहिलंय: बिल खरं.
What it cost|जितना लगा|जेवढं लागलं
The part|पुर्ज़ा|पार्ट
the hands|मेहनत|मेहनत
Only the hands|सिर्फ़ मेहनत|फक्त मेहनत
Half now, half whenever you can|आधा अभी, आधा जब हो सके|अर्धे आत्ता, अर्धे जमेल तेव्हा
The rest goes into the book|बाक़ी बही में जाएगा|बाकी वहीत जाईल
Nothing now. Whenever you can|अभी कुछ नहीं। जब हो सके तब|आत्ता काही नको. जमेल तेव्हा
He would have said the same|वो भी यही कहते|तेही हेच म्हणाले असते
A round sum|एक गोल रक़म|एक गोल रक्कम
Nobody would notice. The board would|किसी को पता नहीं चलेगा। बोर्ड को चलेगा|कोणाला कळणार नाही. पाटीला कळेल
Nothing. It was a spoon|कुछ नहीं। चम्मच ही तो था|काही नाही. चमचाच होता
And the spoon goes back|और चम्मच वापस|आणि चमचा परत
Fifty, for looking|पचास, देखने के|पन्नास, बघण्याचे
On the wall it says: looking free|दीवार पर लिखा है: देखना मुफ़्त|भिंतीवर लिहिलंय: बघणं फुकट
Six hundred, for a bearing|छह सौ, बेयरिंग के|सहाशे, बेअरिंगचे
There is no bearing|बेयरिंग है ही नहीं|बेअरिंग नाहीच आहे
Two words stand on the board, dikra. You have just lied about one of them.|बोर्ड पर दो बातें लिखी हैं, दिकरा। एक के बारे में तूने अभी झूठ बोला।|पाटीवर दोन गोष्टी लिहिल्यात, दिकरा. एकीबद्दल तू आत्ता खोटं बोललास.
Careful. That is how your father became poor. And how the whole lane came to his farewell.|सँभलकर। इसी तरह तेरे बाबा ग़रीब हुए। और इसीलिए पूरी गली उन्हें विदा करने आई।|सांभाळून. असेच तुझे बाबा गरीब झाले. आणि म्हणूनच अख्खी गल्ली त्यांना निरोप द्यायला आली.
Whenever they can. I have heard that somewhere before.|जब हो सके तब। यह मैंने पहले कहीं सुना है।|जमेल तेव्हा. हे मी आधी कुठेतरी ऐकलंय.
Write it down: the ledger lies on the desk|लिख लो: बही मेज़ पर है|लिहून ठेव: वही टेबलावर आहे
Write it down|लिख लो|लिहून ठेव
Not written down, not owed. The first rule of the book|लिखा नहीं, तो उधार नहीं। बही का पहला नियम|लिहिलं नाही, म्हणजे उधार नाही. वहीचा पहिला नियम
What I owe you. I counted it twice.|जो तेरा बाक़ी था। दो बार गिना है।|तुझं जे बाकी होतं. दोनदा मोजलंय.
I said whenever I can. Today I can.|कहा था, जब हो सके तब। आज हो सका।|म्हटलं होतं, जमेल तेव्हा. आज जमलं.
Your father never asked. You did not ask either. So: here.|तेरे बाबा ने कभी माँगा नहीं। तूने भी नहीं माँगा। तो यह ले।|तुझ्या बाबांनी कधी मागितले नाहीत. तूही मागितले नाहीस. म्हणून: हे घे.
They come back. Not all. Your father counted only the ones who did.|लौटते हैं। सब नहीं। तेरे बाबा सिर्फ़ उन्हें गिनते थे जो लौटे।|परत येतात. सगळे नाही. तुझे बाबा फक्त परत आलेल्यांनाच मोजायचे.
Somebody asks for you at the garage|गैरेज में कोई तुझे पूछ रहा है|गॅरेजमध्ये कोणीतरी तुला विचारतंय
Somebody is waiting at the garage, with a broken car|गैरेज में कोई ख़राब गाड़ी लेकर इंतज़ार कर रहा है|गॅरेजमध्ये कोणीतरी बिघडलेली गाडी घेऊन थांबलंय
Somebody is waiting at the garage, with a broken two-wheeler|गैरेज में कोई ख़राब टू-व्हीलर लेकर इंतज़ार कर रहा है|गॅरेजमध्ये कोणीतरी बिघडलेली टू-व्हीलर घेऊन थांबलंय
Somebody is waiting at the garage, with a broken rickshaw|गैरेज में कोई ख़राब रिक्शा लेकर इंतज़ार कर रहा है|गॅरेजमध्ये कोणीतरी बिघडलेली रिक्षा घेऊन थांबलंय
A customer|ग्राहक|गिऱ्हाईक
Repair|मरम्मत|दुरुस्ती
Repair, paid later|मरम्मत, बाद में चुकता|दुरुस्ती, नंतर फिटलं
Vehicles mended|ठीक की गई गाड़ियाँ|दुरुस्त केलेल्या गाड्या`;
