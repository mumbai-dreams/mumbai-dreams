/* ============================================================
   03  SIGN ATLAS (English + Devanagari), foliage cards, glow sprites
   All shop names, film titles and numbers are invented.
   ============================================================ */
const SHOPS = [
  ['ANAND BHUVAN', 'आनंद भुवन', 'Pure Veg Restaurant'],
  ['CUTTING CHAI', 'कटिंग चाय', ''],
  ['NEW LUCKY STORES', 'न्यू लकी स्टोअर्स', ''],
  ['JANTA MEDICAL', 'जनता मेडिकल', 'Chemist & Druggist'],
  ['VADA PAV CENTRE', 'वडा पाव सेंटर', ''],
  ['RAJ TAILORS', 'राज टेलर्स', 'Suits & Safari'],
  ['IRANI CAFE', 'इराणी कॅफे', 'Brun Maska · Bakery'],
  ['MODERN SWEET MART', 'मॉडर्न स्वीट मार्ट', ''],
  ['VIJAY ELECTRICALS', 'विजय इलेक्ट्रिकल्स', ''],
  ['BOMBAY BOOK DEPOT', 'बॉम्बे बुक डेपो', 'New & Old Books'],
  ['PAAN SHOP', 'पान शॉप', ''],
  ['SAREE EMPORIUM', 'साडी एम्पोरियम', 'Wholesale & Retail'],
  ['CHASHMA GHAR', 'चष्मा घर', 'Opticians'],
  ['SAGAR LODGE', 'सागर लॉज', 'Boarding & Lodging'],
  ['CHHATRI HOUSE', 'छत्री हाऊस', 'Umbrellas · Raincoats'],
  ['WATCH REPAIR', 'घड्याळ दुरुस्ती', ''],
  ['FRESH JUICE CENTRE', 'ज्यूस सेंटर', ''],
  ['CITY FOOTWEAR', 'सिटी फुटवेअर', ''],
  ['KIRANA BHANDAR', 'किराणा भांडार', ''],
  ['BANGLE PALACE', 'बांगडी पॅलेस', ''],
  ['PHOTO STUDIO', 'फोटो स्टुडिओ', 'Passport in 5 min'],
  ['MUSIC HOUSE', 'म्युझिक हाऊस', 'Harmonium · Tabla'],
  ['DAWN BAKERY', 'डॉन बेकरी', ''],
  ['MALVANI THALI', 'मालवणी थाळी', 'Fish Curry Rice'],
  ['PRINTING PRESS', 'प्रिंटिंग प्रेस', ''],
  ['CYCLE MART', 'सायकल मार्ट', ''],
  ['HAIR SALOON', 'केश कर्तनालय', 'A/C'],
  ['DENTAL CLINIC', 'दातांचा दवाखाना', ''],
  ['STATIONERY MART', 'स्टेशनरी मार्ट', ''],
  ['MASALA CORNER', 'मसाला कॉर्नर', ''],
  ['GIFT CENTRE', 'गिफ्ट सेंटर', ''],
  ['COFFEE HOUSE', 'कॉफी हाऊस', 'Estd. 1948'],
  ['RADIO & TV', 'रेडिओ आणि टी.व्ही.', 'Sales · Service'],
  ['NAVAL PROVISIONS', 'नेव्हल स्टोअर्स', 'Ship Chandlers'],
];
/* which board hangs over a bay: the plan of the city's shops says so (07e). Outside the plan any board that fits the painted shelves will do */
const SHOPKIND = [
  [11],
  [11, 13],
  [0, 8],
  [3],
  [2, 11],
  [12],
  [11, 2],
  [2],
  [6],
  [7],
  [13],
  [1],
  [15],
  [11],
  [10],
  [15],
  [13],
  [5],
  [0, 8],
  [10],
  [15],
  [],
  [2],
  [11],
  [7],
  [],
  [10],
  [3],
  [7],
  [8],
  [10],
  [11],
  [6],
  [0, 8],
];
const signFor = (kk, R, last) => {
  if (PLAN.cur) return PLAN.cur.t;
  const L = [];
  SHOPKIND.forEach((q, i) => {
    if (q.includes(kk) && i !== last && i !== 15) L.push(i);
  });
  if (L.length) return R.p(L);
  const i = R.i(0, 33);
  return i === last || i === 15 ? (i + 1) % 34 : i;
};
const BLADES = [
  ['LODGE', 'लॉज'],
  ['MEDICAL', 'औषधे'],
  ['CAFE', 'कॅफे'],
  ['TAILOR', 'टेलर'],
  ['BOOKS', 'पुस्तके'],
  ['CHAI', 'चहा'],
  ['BAKERY', 'बेकरी'],
  ['STD ISD', 'पीसीओ'],
  ['OPTICAL', 'चष्मा'],
  ['WATCHES', 'घड्याळे'],
  ['MUSIC', 'संगीत'],
  ['SWEETS', 'मिठाई'],
];
/* one 2048x4096 atlas, regions given in pixels. The lower quarter is painted by 03b_street_art.js */
const AT = (x, y, w, h) => [x / 2048, y / 4096, w / 2048, h / 4096];
const DECO_NAMES = [
  'SAGAR TARANG',
  'OCEAN VIEW',
  'SEA QUEEN',
  'ZEPHYR',
  'NAVRANG',
  'KISMET',
  'PALM COURT',
  'CHANDRALOK',
  'BELVEDERE',
  'RAJNIGANDHA',
  'SEA GREEN',
  'MOONLIGHT',
  'SHALIMAR',
  'NEPTUNE',
  'GULMARG',
  'RIVIERA',
];
const STREETS = [
  'Marine Drive',
  'D N Road',
  'Veer Nariman Road',
  'Colaba Causeway',
  'M G Road',
  'Maharshi Karve Road',
  'Madame Cama Road',
  'Kalbadevi Road',
  'Walkeshwar Road',
  'Princess Street',
  'S V P Road',
  'Apollo Bunder',
  "P D'Mello Road",
  'Mohammed Ali Road',
  'Mahapalika Marg',
  'Wodehouse Road',
];
const SIGN = {
  nShop: SHOPS.length,
  shop: i => {
    const r = AT(((i % 34) % 4) * 512, ((i % 34) >> 2) * 128, 512, 128);
    r.sb = i;
    return r;
  },
  blade: i => AT((i % 8) * 256, 1152 + (i >> 3) * 128, 256, 128),
  poster: i => AT(1024 + (i % 4) * 256, 1280, 256, 128),
  hoard: i => (i < 4 ? AT(i * 512, 1536, 512, 512) : AT((i - 4) * 512, 2560, 512, 512)),
  deco: i => AT((i % 8) * 256, 2048 + (i >> 3) * 64, 256, 64),
  dir: i => AT(i * 512, 2176, 512, 128),
  street: i => AT((i % 8) * 256, 2304 + (i >> 3) * 64, 256, 64),
  board: i => AT(i * 512, 2432, 512, 128),
  sp: {
    police: AT(0, 1408, 512, 128),
    route: AT(512, 1408, 512, 128),
    side: AT(1024, 1408, 512, 128),
    taxi: AT(1536, 1408, 256, 64),
    road: AT(1792, 1408, 256, 64),
    horn: AT(1536, 1472, 512, 64),
    plateY: i => AT(1024 + (i % 8) * 128, 1024, 128, 64),
    plateW: i => AT(1024 + (i % 8) * 128, 1088, 128, 64),
  },
};
const uvOf = r => [r[0] + 0.0006, 1 - r[1] - r[3] + 0.0004, r[0] + r[2] - 0.0006, 1 - r[1] - 0.0004]; /* u0,v0(bottom),u1,v1(top) */
function makeSigns() {
  const S = 2048,
    c = cv(S, 4096),
    g = c.getContext('2d'),
    R = RNG(77);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#222';
  g.fillRect(0, 0, S, 4096);
  const F = (w, s, f) => `${w} ${s}px "${f}", "Nirmala UI", "Kohinoor Devanagari", sans-serif`;
  const fit = (t, x, y, w, size, wt, fam, col, stroke) => {
    let s = size;
    g.font = F(wt, s, fam);
    const m = g.measureText(t).width;
    if (m > w) {
      s *= w / m;
      g.font = F(wt, s, fam);
    }
    if (stroke) {
      g.strokeStyle = stroke;
      g.lineWidth = s * 0.12;
      g.lineJoin = 'round';
      g.strokeText(t, x, y);
    }
    g.fillStyle = col;
    g.fillText(t, x, y);
  };
  const PAL = [
    ['#b3261e', '#ffd84a', '#fff'],
    ['#12467a', '#ffffff', '#ffd84a'],
    ['#0f5b3a', '#fff6d8', '#ffd84a'],
    ['#f2c21a', '#a3180f', '#1b1b1b'],
    ['#f4efe2', '#8e1c14', '#12467a'],
    ['#1c1a18', '#e8b84a', '#e8dcc0'],
    ['#5a2f1a', '#f3e2bd', '#e9b95a'],
    ['#6b1f3f', '#ffe3b0', '#ffffff'],
    ['#0c7a86', '#ffffff', '#ffe38a'],
    ['#e9632a', '#ffffff', '#2a1408'],
  ];
  SHOPS.slice(0, 34).forEach((s, i) => {
    /* the old painted boards, still used on arcades and tea stalls. Shop fronts have their own: 03b, 03c, 03d */
    const x = (i % 4) * 512,
      y = (i >> 2) * 128,
      p = PAL[(i * 7 + (i >> 2) * 3) % PAL.length],
      wood = p[0] === '#5a2f1a' || p[0] === '#1c1a18';
    const q = g.createLinearGradient(0, y, 0, y + 128);
    q.addColorStop(0, p[0]);
    q.addColorStop(1, wood ? '#2c1609' : p[0]);
    g.fillStyle = q;
    g.fillRect(x, y, 512, 128);
    if (wood)
      for (let k = 0; k < 22; k++) {
        g.fillStyle = `rgba(0,0,0,${R.r(0.05, 0.22)})`;
        g.fillRect(x, y + R() * 128, 512, R.r(1, 3));
      }
    g.strokeStyle = p[1];
    g.lineWidth = 4;
    g.strokeRect(x + 8, y + 8, 496, 112);
    if (i % 3 === 0) {
      g.lineWidth = 2;
      g.strokeRect(x + 15, y + 15, 482, 98);
    }
    const sub = s[2];
    if (i % 2) {
      fit(s[1], x + 256, y + (sub ? 42 : 45), 460, 52, 400, 'Yatra One', p[2]);
      fit(s[0], x + 256, y + (sub ? 80 : 90), 460, 38, 700, 'Baloo 2', p[1]);
    } else {
      fit(s[0], x + 256, y + (sub ? 40 : 45), 462, 50, 700, 'Baloo 2', p[1]);
      fit(s[1], x + 256, y + (sub ? 80 : 91), 460, 42, 400, 'Yatra One', p[2]);
    }
    if (sub) fit(sub, x + 256, y + 107, 420, 19, 600, 'Khand', '#ffffffdd');
    /* grime */ const gr = g.createLinearGradient(0, y + 60, 0, y + 128);
    gr.addColorStop(0, 'rgba(40,28,16,0)');
    gr.addColorStop(1, 'rgba(40,28,16,.32)');
    g.fillStyle = gr;
    g.fillRect(x, y, 512, 128);
    for (let k = 0; k < 9; k++) {
      g.fillStyle = `rgba(50,32,18,${R.r(0.04, 0.16)})`;
      g.fillRect(x + R() * 505, y, R.r(2, 7), R.r(30, 128));
    }
  });
  BLADES.forEach((b, i) => {
    const x = (i % 8) * 256,
      y = (9 + (i >> 3)) * 128,
      p = PAL[(i * 3 + 5) % PAL.length];
    g.fillStyle = p[0];
    g.fillRect(x, y, 256, 128);
    g.strokeStyle = p[1];
    g.lineWidth = 5;
    g.strokeRect(x + 7, y + 7, 242, 114);
    fit(b[0], x + 128, y + 44, 218, 50, 700, 'Baloo 2', p[1]);
    fit(b[1], x + 128, y + 90, 210, 42, 400, 'Yatra One', p[2]);
  });
  /* small posters + number plates share row 10 */
  for (let i = 0; i < 4; i++) {
    const x = 1024 + i * 256,
      y = 1280;
    g.fillStyle = ['#e7dcc2', '#f0c230', '#c9d8d4', '#e6b7a0'][i];
    g.fillRect(x, y, 256, 128);
    g.fillStyle = ['#a3281c', '#1b1b1b', '#17506b', '#5b1f3b'][i];
    g.fillRect(x + 10, y + 10, 236, 26);
    fit(['TUITION CLASSES', 'ROOM FOR RENT', 'नाटक · DRAMA', 'CIRCUS'][i], x + 128, y + 24, 220, 24, 700, 'Baloo 2', '#fff');
    g.fillStyle = 'rgba(0,0,0,.4)';
    for (let k = 0; k < 4; k++) g.fillRect(x + 20, y + 52 + k * 16, 120 + R() * 90, 6);
  }
  for (let i = 0; i < 16; i++) {
    const x = 1024 + (i % 8) * 128,
      com = i < 8,
      y = com ? 1024 : 1088;
    g.fillStyle = com ? '#f2c414' : '#f1f1ec';
    g.fillRect(x, y, 128, 64);
    g.strokeStyle = '#111';
    g.lineWidth = 3;
    g.strokeRect(x + 3, y + 3, 122, 58);
    fit('MH 01', x + 64, y + 21, 100, 27, 700, 'Khand', '#111');
    fit(
      (com ? ['TX', 'TX', 'AR', 'TX', 'BX', 'TX', 'AR', 'TX'] : ['BK', 'CD', 'EF', 'DZ', 'BR', 'CP', 'DL', 'EJ'])[i % 8] +
        ' ' +
        (1000 + Math.floor(hash(i + 9) * 8999)),
      x + 64,
      y + 46,
      112,
      27,
      700,
      'Khand',
      '#111',
    );
  }
  {
    /* police barricade panel */ const y = 1408;
    g.fillStyle = '#f4f6f8';
    g.fillRect(0, y, 512, 128);
    g.fillStyle = '#1b49a0';
    g.fillRect(0, y, 512, 22);
    g.fillRect(0, y + 106, 512, 22);
    fit('POLICE', 150, y + 64, 250, 74, 700, 'Khand', '#1b49a0');
    fit('पोलीस', 385, y + 62, 200, 66, 700, 'Baloo 2', '#1b49a0');
    /* bus boards */ g.fillStyle = '#0c0c0a';
    g.fillRect(512, y, 512, 128);
    fit('103', 580, y + 66, 120, 92, 700, 'Khand', '#ffb21a');
    fit('कुलाबा आगार', 820, y + 40, 330, 52, 700, 'Baloo 2', '#ffb21a');
    fit('COLABA DEPOT', 820, y + 90, 330, 40, 700, 'Khand', '#ffb21a');
    g.fillStyle = '#b5161b';
    g.fillRect(1024, y, 512, 128);
    g.fillStyle = '#f7e9c8';
    g.fillRect(1024, y + 14, 512, 5);
    g.fillRect(1024, y + 109, 512, 5);
    fit('मुंबई दर्शन', 1150, y + 64, 210, 54, 400, 'Yatra One', '#f7e9c8');
    fit('CITY SERVICE', 1400, y + 66, 230, 48, 700, 'Khand', '#f7e9c8');
    g.fillStyle = '#ffc23a';
    g.fillRect(1536, y, 256, 64);
    fit('TAXI', 1664, y + 35, 220, 60, 700, 'Khand', '#1a1204');
    g.fillStyle = '#0e4f8f';
    g.fillRect(1792, y, 256, 64);
    fit('मरीन ड्राइव्ह  MARINE DRIVE', 1920, y + 33, 240, 24, 700, 'Baloo 2', '#fff');
    g.fillStyle = '#d9a514';
    g.fillRect(1536, y + 64, 512, 64);
    fit('HORN  OK  PLEASE', 1792, y + 98, 470, 56, 400, 'Yatra One', '#a3180f', '#fff4cf');
  }
  /* hand painted film hoardings, invented films */
  const film = [
    ['DIL KA SIGNAL', 'दिल का सिग्नल', ['#ff8a3c', '#7a1536', '#1d1230']],
    ['RAAT 2:10 KI LOCAL', 'रात २:१० की लोकल', ['#1fb0b5', '#13455e', '#0a1626']],
    ['MONSOON EXPRESS', 'मान्सून एक्सप्रेस', ['#ffd257', '#d2402a', '#3a0f1c']],
    ['CHAI AUR CHAAND', 'चाय और चाँद', ['#f7b2c4', '#8a3f7d', '#241338']],
  ];
  film.forEach((m, i) => {
    const x = i * 512,
      y = 1536,
      q = g.createLinearGradient(x, y, x + 200, y + 512);
    m[2].forEach((k, j) => q.addColorStop(j / 2, k));
    g.save();
    g.beginPath();
    g.rect(x, y, 512, 512);
    g.clip();
    g.fillStyle = q;
    g.fillRect(x, y, 512, 512);
    g.fillStyle = 'rgba(255,244,200,.55)';
    g.beginPath();
    g.arc(x + 380, y + 130, 70, 0, TAU);
    g.fill();
    for (let k = 0; k < 26; k++) {
      g.strokeStyle = `rgba(255,240,200,${R.r(0.05, 0.16)})`;
      g.lineWidth = R.r(3, 14);
      g.beginPath();
      g.moveTo(x + 380, y + 130);
      const a = R() * TAU;
      g.lineTo(x + 380 + Math.cos(a) * 600, y + 130 + Math.sin(a) * 600);
      g.stroke();
    }
    const head = (cx, cy, s, fl, sk, hair, shirt) => {
      g.save();
      g.translate(cx, cy);
      g.scale(fl * s, s);
      g.fillStyle = shirt;
      g.beginPath();
      g.moveTo(-150, 260);
      g.quadraticCurveTo(-140, 110, -40, 95);
      g.lineTo(50, 95);
      g.quadraticCurveTo(150, 115, 170, 260);
      g.fill();
      g.fillStyle = sk;
      g.fillRect(-28, 40, 62, 75);
      g.beginPath();
      g.ellipse(4, 0, 58, 78, 0, 0, TAU);
      g.fill();
      g.beginPath();
      g.moveTo(56, -8);
      g.quadraticCurveTo(78, 14, 58, 22);
      g.fill();
      g.fillStyle = 'rgba(0,0,0,.22)';
      g.beginPath();
      g.ellipse(-26, 10, 34, 72, 0, 0, TAU);
      g.fill();
      g.fillStyle = hair;
      g.beginPath();
      g.ellipse(-10, -44, 70, 52, -0.1, 0, TAU);
      g.fill();
      g.fillStyle = '#1a0f0c';
      g.fillRect(22, -14, 24, 5);
      g.beginPath();
      g.ellipse(35, -2, 8, 4, 0, 0, TAU);
      g.fill();
      g.fillStyle = '#7d2a20';
      g.fillRect(26, 40, 24, 6);
      g.restore();
    };
    head(x + 175, y + 230, 1.05, 1, '#b87a4e', '#15100e', ['#f3e7d0', '#202c3a', '#c8371f', '#2c4a3a'][i]);
    head(x + 350, y + 265, 0.85, -1, '#d49a6c', '#1a0d0a', ['#c2253f', '#e0b23a', '#1d6a72', '#ffe0a0'][i]);
    fit(m[1], x + 256, y + 415, 480, 74, 400, 'Yatra One', '#fff3c9', 'rgba(60,8,8,.85)');
    fit(m[0], x + 256, y + 474, 470, 44, 700, 'Baloo 2', '#ffd84a', 'rgba(40,6,6,.8)');
    g.restore();
  });
  /* cream name panels for the sea-front apartment houses */
  DECO_NAMES.forEach((n, i) => {
    const x = (i % 8) * 256,
      y = 2048 + (i >> 3) * 64;
    g.fillStyle = '#efe3c6';
    g.fillRect(x, y, 256, 64);
    g.fillStyle = ['#7a2a1c', '#23505a', '#3a3a2c', '#6b3a10'][i % 4];
    g.fillRect(x + 6, y + 6, 244, 4);
    g.fillRect(x + 6, y + 54, 244, 4);
    fit(n.split('').join('\u200a'), x + 128, y + 34, 226, 38, 700, 'Khand', ['#7a2a1c', '#23505a', '#3a3a2c', '#6b3a10'][i % 4]);
  });
  /* overhead direction boards */
  [
    ['मरीन ड्राइव्ह', 'MARINE DRIVE', '↑', 'चर्चगेट', 'CHURCHGATE', '→'],
    ['सागरी सेतू', 'SEA LINK', '←', 'नरिमन पॉइंट', 'NARIMAN POINT', '↑'],
    ['गेटवे ऑफ इंडिया', 'GATEWAY OF INDIA', '→', 'कुलाबा', 'COLABA', '↑'],
    ['छ. शि. म. ट.', 'CSMT STATION', '↑', 'फोर्ट', 'FORT', '←'],
  ].forEach((d, i) => {
    const x = i * 512,
      y = 2176;
    g.fillStyle = '#0d5a38';
    g.fillRect(x, y, 512, 128);
    g.strokeStyle = '#eef6ee';
    g.lineWidth = 4;
    g.strokeRect(x + 6, y + 6, 500, 116);
    g.fillStyle = '#eef6ee';
    g.fillRect(x + 254, y + 14, 4, 100);
    for (const [o, a, b, c2] of [
      [0, d[0], d[1], d[2]],
      [256, d[3], d[4], d[5]],
    ]) {
      fit(a, x + o + 104, y + 42, 176, 36, 700, 'Baloo 2', '#fff');
      fit(b, x + o + 104, y + 88, 176, 34, 700, 'Khand', '#fff');
      fit(c2, x + o + 222, y + 68, 50, 64, 700, 'Baloo 2', '#fff');
    }
  });
  STREETS.forEach((n, i) => {
    const x = (i % 8) * 256,
      y = 2304 + (i >> 3) * 64;
    g.fillStyle = '#123f7d';
    g.fillRect(x, y, 256, 64);
    g.strokeStyle = '#fff';
    g.lineWidth = 3;
    g.strokeRect(x + 4, y + 4, 248, 56);
    fit(ROAD_DEV[n] || n, x + 128, y + 22, 230, 25, 700, 'Baloo 2', '#fff');
    fit(n.toUpperCase(), x + 128, y + 46, 230, 21, 700, 'Khand', '#ffe9a8');
  });
  [
    ['चर्चगेट', 'CHURCHGATE'],
    ['छत्रपती शिवाजी महाराज टर्मिनस', 'CHHATRAPATI SHIVAJI MAHARAJ TERMINUS'],
    ['मुंबई लोकल', 'MUMBAI LOCAL · SLOW'],
    ['गिरगाव चौपाटी', 'GIRGAON CHOWPATTY'],
  ].forEach((d, i) => {
    const x = i * 512,
      y = 2432,
      w = i === 2;
    g.fillStyle = w ? '#15151a' : '#f1c21b';
    g.fillRect(x, y, 512, 128);
    g.strokeStyle = w ? '#ffb21a' : '#16120a';
    g.lineWidth = 5;
    g.strokeRect(x + 7, y + 7, 498, 114);
    fit(d[0], x + 256, y + 44, 470, 54, 700, 'Baloo 2', w ? '#ffb21a' : '#16120a');
    fit(d[1], x + 256, y + 94, 470, 40, 700, 'Khand', w ? '#ffb21a' : '#16120a');
  });
  /* big painted advertisements for invented brands */
  [
    ['काला खट्टा', 'BARSAAT KALA KHATTA', 'Thanda. Khatta. Bombay.', ['#6a1b6b', '#1d0a33']],
    ['मसाला चहा', 'SWAD CUTTING CHAI', 'Half glass, full mood', ['#c8641c', '#4a1a08']],
    ['पावसाळी सेल', 'CHHATRI HOUSE', 'Monsoon Sale 50% Off', ['#1077a8', '#0a2850']],
    ['रात्रीचे सामने', 'NIGHT CRICKET LEAGUE', 'Tonight 8 PM', ['#0f7a4a', '#062a22']],
  ].forEach((d, i) => {
    const x = i * 512,
      y = 2560,
      q = g.createLinearGradient(x, y, x, y + 512);
    q.addColorStop(0, d[3][0]);
    q.addColorStop(1, d[3][1]);
    g.save();
    g.beginPath();
    g.rect(x, y, 512, 512);
    g.clip();
    g.fillStyle = q;
    g.fillRect(x, y, 512, 512);
    if (i === 0) {
      g.fillStyle = '#e8dcf4';
      g.fillRect(x + 196, y + 60, 120, 190);
      g.fillStyle = '#3a0b4e';
      g.fillRect(x + 206, y + 110, 100, 132);
      for (let k = 0; k < 14; k++) {
        g.fillStyle = `rgba(230,200,255,${R.r(0.3, 0.8)})`;
        g.beginPath();
        g.arc(x + 210 + R() * 92, y + 120 + R() * 116, R.r(3, 10), 0, TAU);
        g.fill();
      }
      g.strokeStyle = '#ffcf4a';
      g.lineWidth = 9;
      g.beginPath();
      g.moveTo(x + 262, y + 190);
      g.lineTo(x + 318, y + 26);
      g.stroke();
    }
    if (i === 1) {
      g.fillStyle = '#f7e6c8';
      g.beginPath();
      g.moveTo(x + 196, y + 80);
      g.lineTo(x + 316, y + 80);
      g.lineTo(x + 298, y + 236);
      g.lineTo(x + 214, y + 236);
      g.fill();
      g.fillStyle = '#9a4f1c';
      g.beginPath();
      g.moveTo(x + 203, y + 138);
      g.lineTo(x + 309, y + 138);
      g.lineTo(x + 298, y + 232);
      g.lineTo(x + 214, y + 232);
      g.fill();
      g.strokeStyle = 'rgba(255,255,255,.7)';
      g.lineWidth = 7;
      for (const o of [-30, 0, 30]) {
        g.beginPath();
        g.moveTo(x + 256 + o, y + 66);
        g.bezierCurveTo(x + 236 + o, y + 46, x + 280 + o, y + 36, x + 258 + o, y + 12);
        g.stroke();
      }
    }
    if (i === 2) {
      g.fillStyle = '#ffd23c';
      g.beginPath();
      g.arc(x + 256, y + 190, 150, PI, 0);
      g.fill();
      g.fillStyle = '#e0452c';
      for (let k = 0; k < 3; k++) {
        g.beginPath();
        g.moveTo(x + 256, y + 40);
        g.arc(x + 256, y + 190, 150, PI + (k * PI) / 3 + PI / 6, PI + (k * PI) / 3 + PI / 3);
        g.fill();
      }
      g.strokeStyle = '#f4f4f4';
      g.lineWidth = 8;
      g.beginPath();
      g.moveTo(x + 256, y + 60);
      g.lineTo(x + 256, y + 262);
      g.arc(x + 240, y + 262, 16, 0, PI);
      g.stroke();
    }
    if (i === 3) {
      g.fillStyle = '#f7f2e2';
      g.beginPath();
      g.arc(x + 350, y + 110, 44, 0, TAU);
      g.fill();
      g.strokeStyle = '#c23a2a';
      g.lineWidth = 5;
      g.beginPath();
      g.arc(x + 320, y + 110, 46, -0.8, 0.8);
      g.stroke();
      g.save();
      g.translate(x + 210, y + 160);
      g.rotate(-0.6);
      g.fillStyle = '#d9a860';
      g.fillRect(-24, -110, 48, 170);
      g.fillStyle = '#7a3a1a';
      g.fillRect(-9, 60, 18, 70);
      g.restore();
    }
    fit(d[0], x + 256, y + 318, 470, 86, 400, 'Yatra One', '#fff');
    fit(d[1], x + 256, y + 398, 470, 54, 700, 'Baloo 2', '#ffe27a');
    fit(d[2], x + 256, y + 456, 460, 36, 700, 'Khand', '#ffffffdd');
    g.restore();
  });
  paintStreetArt(g);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return { t, c };
}
/* ---------- foliage: 4 quadrants (leaf cluster, dense leaf cluster, palm frond, hanging roots) ---------- */
function makeLeaves() {
  const S = 1024,
    c = cv(S),
    g = c.getContext('2d'),
    R = RNG(5150),
    H = S / 2;
  g.clearRect(0, 0, S, S);
  const leaf = (x, y, l, a, col, w = 0.36) => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(l * 0.45, -l * w, l, 0);
    g.quadraticCurveTo(l * 0.45, l * w, 0, 0);
    g.fill();
    g.strokeStyle = 'rgba(210,225,150,.18)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(l * 0.9, 0);
    g.stroke();
    g.restore();
  };
  const cluster = (ox, oy, n, sz, base) => {
    for (let k = 0; k < n; k++) {
      const t = k / n,
        a = R() * TAU,
        r = Math.sqrt(R()) * H * 0.43,
        x = ox + H / 2 + Math.cos(a) * r,
        y = oy + H / 2 + Math.sin(a) * r * 0.92,
        L = 12 + 30 * t + R() * 14;
      leaf(
        x,
        y,
        sz * R.r(0.7, 1.2),
        a + R.r(-0.9, 0.9),
        `rgb(${((base[0] * L) / 40) | 0},${((base[1] * L) / 40) | 0},${((base[2] * L) / 40) | 0})`,
      );
    }
  };
  cluster(0, 0, 430, 40, [58, 92, 34]);
  cluster(H, 0, 620, 34, [44, 78, 30]);
  /* palm frond, stem from left to right */ {
    const oy = H + H / 2;
    g.strokeStyle = '#7b7440';
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(4, oy);
    g.quadraticCurveTo(H * 0.5, oy - 16, H - 14, oy + 10);
    g.stroke();
    for (let k = 0; k < 92; k++) {
      const t = k / 92,
        x = 18 + t * (H - 40),
        y = oy - 14 * Math.sin(t * PI) + 8 * t,
        l = H * 0.4 * Math.sin(Math.min(1, t * 1.25 + 0.18) * PI * 0.86 + 0.1) + 18;
      for (const s of [-1, 1]) {
        const L = R.r(0.7, 1.1);
        leaf(
          x,
          y,
          l * R.r(0.82, 1.02),
          s * (1.02 - t * 0.55 + R.r(-0.08, 0.08)),
          `rgb(${(62 * L) | 0},${(88 * L) | 0},${(34 * L) | 0})`,
          0.045,
        );
      }
    }
  }
  /* aerial roots strip */ {
    for (let k = 0; k < 46; k++) {
      const x = H + 14 + R() * (H - 28),
        l = H * R.r(0.45, 0.98);
      g.strokeStyle = `rgb(${R.i(70, 104)},${R.i(56, 80)},${R.i(38, 56)})`;
      g.lineWidth = R.r(2, 6);
      g.beginPath();
      g.moveTo(x, H);
      g.bezierCurveTo(x + R.r(-12, 12), H + l * 0.3, x + R.r(-16, 16), H + l * 0.6, x + R.r(-10, 10), H + l);
      g.stroke();
    }
  }
  /* bleed colour under transparent pixels so mips do not go black */
  const d = g.getImageData(0, 0, S, S),
    p = d.data;
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const i = (y * S + x) * 4;
      if (p[i + 3] < 8) {
        const q = y < H ? (x < H ? [46, 74, 27] : [36, 64, 25]) : x < H ? [56, 80, 31] : [86, 68, 46];
        p[i] = q[0];
        p[i + 1] = q[1];
        p[i + 2] = q[2];
        p[i + 3] = 0;
      }
    }
  const t = new THREE.DataTexture(new Uint8Array(p.buffer), S, S, THREE.RGBAFormat);
  t.flipY = false;
  t.colorSpace = THREE.SRGBColorSpace;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return { t, c };
}
function radialTex(stops, S = 128) {
  const c = cv(S),
    g = c.getContext('2d'),
    q = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  stops.forEach(s => q.addColorStop(s[0], s[1]));
  g.fillStyle = q;
  g.fillRect(0, 0, S, S);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function makeSmoke() {
  const S = 256,
    n = fbm(S, 4, 4, 5, 1501),
    c = cv(S),
    g = c.getContext('2d'),
    d = g.createImageData(S, S);
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const i = y * S + x,
        r = hyp(x / S - 0.5, y / S - 0.5) * 2,
        a = sat(1 - r) * sat(n[i] * 1.6 - 0.25 + (1 - r) * 0.3);
      d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = 255;
      d.data[i * 4 + 3] = a * 255;
    }
  g.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c);
  return t;
}
/* 128 number plates: 64 yellow for hire (taxis, autos, goods), 64 white private ones */
const PLATES = {
  taxi: [0, 32],
  auto: [32, 16],
  tempo: [48, 8],
  bus: [56, 8],
  hatch: [64, 64],
  sedan: [64, 64],
  suv: [64, 64],
  bike: [64, 64],
  police: [64, 64],
};
function makePlates() {
  const c = cv(1024, 1024),
    g = c.getContext('2d'),
    R = RNG(505),
    L = 'ABCDEFGHJKLMNPRSTUVWXYZ',
    D = () => 1 + Math.floor(R() * 9),
    num = () => '' + D() + Math.floor(R() * 10) + Math.floor(R() * 10) + Math.floor(R() * 10);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (let i = 0; i < 128; i++) {
    const x = (i % 8) * 128,
      y = (i >> 3) * 64,
      hire = i < 64,
      a =
        i < 32 ? 'MH 01' : i < 48 ? R.p(['MH 01', 'MH 02', 'MH 03']) : R.p(['MH 01', 'MH 01', 'MH 02', 'MH 03', 'MH 04', 'MH 12', 'MH 43']),
      b =
        (i < 32
          ? R.p(['TX', 'TA', 'TC', 'CJ'])
          : i < 48
            ? R.p(['AR', 'AX', 'BR'])
            : i < 64
              ? R.p(['BX', 'CV', 'AP'])
              : L[R.i(0, 21)] + L[R.i(0, 21)]) +
        ' ' +
        num();
    g.fillStyle = hire ? '#f0c117' : '#f2f2ee';
    g.fillRect(x, y, 128, 64);
    g.strokeStyle = '#141414';
    g.lineWidth = 3;
    g.strokeRect(x + 3, y + 3, 122, 58);
    g.fillStyle = '#1f4fa8';
    g.font = '700 9px "Khand"';
    g.fillText('IND', x + 15, y + 49);
    g.strokeStyle = '#1f4fa8';
    g.lineWidth = 1;
    g.beginPath();
    g.arc(x + 15, y + 37, 4, 0, TAU);
    g.stroke();
    g.fillStyle = '#121212';
    g.font = '700 29px "Khand"';
    g.fillText(a, x + 66, y + 20, 98);
    g.fillText(b, x + 70, y + 46, 100);
    g.fillStyle = `rgba(60,40,20,${R.r(0.02, 0.16)})`;
    g.fillRect(x, y + 40, 128, 24);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}
