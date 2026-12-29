/* ============================================================
   03b  STREET LETTERING: boards of stalls, notices, banners and posters, painted into the lower quarter of the sign atlas (03_signs.js).
        Every party, person, film and class is invented; party signs are ordinary things (a boat, a tiffin, a kettle) that no real party uses.
   ============================================================ */
Object.assign(SIGN, {
  stall: i => AT((i & 3) * 512, 3072 + (i >> 2) * 96, 512, 96),
  note: i => AT(i * 256, 3456, 256, 128),
  banner: i => AT(i * 512, 3584, 512, 256),
  bill: i => AT(i * 204, 3840, 204, 256),
});
/* [devanagari, english, small line, ground, first ink, second ink] */
const STALLBOARD = [
  ['वडापाव', 'VADA PAV', 'गरमागरम  ·  ₹15', '#b3231a', '#ffd84a', '#ffffff'],
  ['गरम वडापाव', 'HOT VADA PAV', 'समोसा · भजी', '#f0b81c', '#9a1a12', '#1b1b1b'],
  ['पाणीपुरी · शेवपुरी', 'PANI PURI · SEV PURI', '', '#12467a', '#ffffff', '#ffd84a'],
  ['भेळपुरी चाट', 'BHEL PURI CHAAT', '', '#8a1f4e', '#ffe3b0', '#ffffff'],
  ['सँडविच', 'BOMBAY SANDWICH', 'TOAST · GRILL · CHEESE', '#0f5b3a', '#fff6d8', '#ffd84a'],
  ['व्हेज टोस्ट सँडविच', 'VEG TOAST SANDWICH', '', '#f1ecdf', '#b3231a', '#0f5b3a'],
  ['रसवंती गृह', 'SUGARCANE JUICE', 'ताजा उसाचा रस', '#2f7a34', '#fff2a8', '#ffffff'],
  ['उसाचा ताजा रस', 'GANNA JUICE', 'आले · लिंबू', '#f3e27a', '#2a5a1c', '#8e1c14'],
  ['गरम भुट्टा', 'HOT CORN', 'लिंबू मसाला', '#d9641e', '#fff6d8', '#2a1408'],
  ['रंगीला पान शॉप', 'RANGILA PAAN SHOP', '', '#8e1616', '#f2c24a', '#ffffff'],
  ['पान पट्टी', 'PAAN · SUPARI · COLD DRINKS', '', '#0d4a34', '#ffd84a', '#ffffff'],
  ['चौरंगी पान', 'CHAURANGI PAAN', 'मघई · बनारसी · मीठा', '#1a3a78', '#ffe38a', '#ffffff'],
  ['अमृत चहा', 'AMRUT CHAI', '', '#5a2f1a', '#f3e2bd', '#e9b95a'],
  ['कडक चहा', 'KADAK CHAI', 'स्पेशल  ·  कटिंग', '#1c1a18', '#f0b81c', '#ffffff'],
  ['आल्याचा चहा', 'GINGER TEA', 'बन मस्का · खारी', '#b3342a', '#ffffff', '#ffe38a'],
  ['मोबाईल कव्हर', 'COVER · CHARGER · REPAIR', '', '#0c6a86', '#ffffff', '#ffe38a'],
];
function paintStreetArt(g) {
  const R = RNG(9091),
    fit = (t, x, y, w, s, wt, fam, c, st) => {
      const F = q => `${wt} ${q}px "${fam}", "Nirmala UI", "Kohinoor Devanagari", sans-serif`;
      g.font = F(s);
      const m = g.measureText(t).width;
      if (m > w) {
        s *= w / m;
        g.font = F(s);
      }
      if (st) {
        g.strokeStyle = st;
        g.lineWidth = s * 0.13;
        g.lineJoin = 'round';
        g.strokeText(t, x, y);
      }
      g.fillStyle = c;
      g.fillText(t, x, y);
    },
    box = (x, y, w, h, f) => {
      g.save();
      g.beginPath();
      g.rect(x, y, w, h);
      g.clip();
      g.translate(x, y);
      f();
      g.restore();
    },
    rect = (c, x, y, w, h) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    },
    disc = (c, x, y, r, r2 = r) => {
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(x, y, r, r2, 0, 0, TAU);
      g.fill();
    },
    poly = (c, P) => {
      g.fillStyle = c;
      g.beginPath();
      P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
      g.closePath();
      g.fill();
    },
    grad = (w, h, L, a = 0) => {
      const q = g.createLinearGradient(0, 0, a ? w : 0, a ? h * a : h);
      L.forEach((c, i) => q.addColorStop(i / (L.length - 1), c));
      g.fillStyle = q;
      g.fillRect(0, 0, w, h);
    };
  g.save();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const grime = (w, h, k) => {
    const q = g.createLinearGradient(0, h * 0.5, 0, h);
    q.addColorStop(0, 'rgba(40,28,16,0)');
    q.addColorStop(1, `rgba(40,28,16,${k})`);
    g.fillStyle = q;
    g.fillRect(0, 0, w, h);
  };
  /* a painted head and shoulders. o: skin, hair, cloth, m = moustache, f = woman, cap, spec */
  const bust = (x, y, s, o) => {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    const sk = o.skin,
      dk = 'rgba(70,30,12,.30)';
    if (o.f) {
      disc(o.hair, 0, -4, 47, 54);
      disc(o.hair, 0, 34, 34, 26);
    }
    poly(o.cloth, [
      [-92, 130],
      [-78, 78],
      [-34, 58],
      [34, 58],
      [78, 78],
      [92, 130],
    ]);
    if (o.f)
      poly(o.cloth2 || '#e6b93c', [
        [-34, 58],
        [-10, 62],
        [60, 130],
        [6, 130],
        [-60, 76],
      ]);
    else {
      poly('rgba(0,0,0,.14)', [
        [-20, 58],
        [0, 92],
        [20, 58],
        [12, 54],
        [-12, 54],
      ]);
      poly('rgba(255,255,255,.55)', [
        [-26, 58],
        [-4, 90],
        [-30, 78],
      ]);
      poly('rgba(255,255,255,.55)', [
        [26, 58],
        [4, 90],
        [30, 78],
      ]);
    }
    rect(sk, -16, 30, 32, 34);
    rect(dk, -16, 40, 32, 12);
    disc(sk, 0, 0, 37, 47);
    disc(sk, -37, 4, 7, 12);
    disc(sk, 37, 4, 7, 12);
    g.save();
    g.beginPath();
    g.ellipse(0, 0, 37, 47, 0, 0, TAU);
    g.clip();
    disc('rgba(255,225,180,.28)', -12, -8, 22, 40);
    disc(dk, 34, 8, 16, 46);
    g.restore();
    if (o.cap) {
      poly(o.cap, [
        [-40, -20],
        [-34, -58],
        [30, -62],
        [41, -20],
      ]);
      poly('rgba(0,0,0,.12)', [
        [-40, -20],
        [41, -20],
        [40, -28],
        [-39, -28],
      ]);
    } else {
      g.fillStyle = o.hair;
      g.beginPath();
      g.moveTo(-40, -2);
      g.quadraticCurveTo(-46, -54, 0, -58);
      g.quadraticCurveTo(48, -54, 40, -2);
      g.quadraticCurveTo(34, -30, o.f ? 0 : 14, o.f ? -36 : -28);
      g.quadraticCurveTo(-30, -30, -40, -2);
      g.fill();
    }
    for (const e of [-14, 14]) {
      disc('#f6efe6', e, -3, 7, 4.4);
      disc('#1a0f0a', e, -3, 3.6);
      g.strokeStyle = o.hair;
      g.lineWidth = 3.4;
      g.beginPath();
      g.arc(e, 2, 12, PI * 1.22, PI * 1.78);
      g.stroke();
    }
    g.strokeStyle = dk;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(1, -2);
    g.lineTo(4, 13);
    g.lineTo(-3, 14);
    g.stroke();
    g.fillStyle = '#8c2f28';
    g.beginPath();
    g.moveTo(-14, 23);
    g.quadraticCurveTo(0, 36, 14, 23);
    g.quadraticCurveTo(0, 27, -14, 23);
    g.fill();
    if (o.m) {
      g.fillStyle = o.hair;
      g.beginPath();
      g.moveTo(-17, 21);
      g.quadraticCurveTo(-8, 13, 0, 17);
      g.quadraticCurveTo(8, 13, 17, 21);
      g.quadraticCurveTo(8, 21, 0, 20);
      g.quadraticCurveTo(-8, 21, -17, 21);
      g.fill();
    }
    if (o.f) {
      disc('#b0142a', 0, -20, 3.6);
      for (const e of [-37, 37]) disc('#e8c24a', e, 18, 3.4);
    }
    if (o.spec) {
      g.strokeStyle = '#1c1c1c';
      g.lineWidth = 2.6;
      for (const e of [-14, 14]) g.strokeRect(e - 11, -11, 22, 15);
      g.beginPath();
      g.moveTo(-3, -5);
      g.lineTo(3, -5);
      g.stroke();
    }
    if (o.mala)
      for (let q = 0; q < 26; q++) {
        const t = (q / 25) * PI;
        disc(q % 5 === 2 ? '#fff4e0' : R.p(['#f0931e', '#e8781a', '#f6b02c']), -Math.cos(t) * 44, 62 + Math.sin(t) * 58, 8.5);
      }
    g.restore();
  };
  /* party signs */
  const boat = (x, y, s, c) => {
      g.save();
      g.translate(x, y);
      g.scale(s, s);
      poly(c, [
        [-40, 10],
        [40, 10],
        [26, 30],
        [-26, 30],
      ]);
      poly(c, [
        [-3, 6],
        [-3, -40],
        [-32, 6],
      ]);
      poly(c, [
        [3, 6],
        [3, -34],
        [28, 6],
      ]);
      g.strokeStyle = c;
      g.lineWidth = 4;
      g.beginPath();
      for (let q = -44; q <= 44; q += 4) g.lineTo(q, 38 + Math.sin(q * 0.28) * 3);
      g.stroke();
      g.restore();
    },
    tiffin = (x, y, s, c) => {
      g.save();
      g.translate(x, y);
      g.scale(s, s);
      g.strokeStyle = c;
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(-25, 30);
      g.lineTo(-25, -28);
      g.quadraticCurveTo(0, -52, 25, -28);
      g.lineTo(25, 30);
      g.stroke();
      for (let q = 0; q < 3; q++) {
        g.fillStyle = c;
        g.beginPath();
        g.roundRect(-20, -22 + q * 18, 40, 15, 4);
        g.fill();
      }
      g.restore();
    },
    kettle = (x, y, s, c) => {
      g.save();
      g.translate(x, y);
      g.scale(s, s);
      disc(c, 0, 8, 28, 22);
      poly(c, [
        [20, 4],
        [46, -14],
        [48, -6],
        [26, 18],
      ]);
      rect(c, -14, -20, 28, 8);
      disc(c, 0, -24, 5);
      g.strokeStyle = c;
      g.lineWidth = 6;
      g.beginPath();
      g.arc(-8, -6, 30, PI * 0.8, PI * 1.7);
      g.stroke();
      g.restore();
    };
  STALLBOARD.forEach((b, i) =>
    box((i & 3) * 512, 3072 + (i >> 2) * 96, 512, 96, () => {
      rect(b[3], 0, 0, 512, 96);
      if (i % 4 === 1) {
        g.strokeStyle = b[4];
        g.lineWidth = 3;
        g.strokeRect(6, 6, 500, 84);
      } else if (i % 4 === 2) {
        rect(b[5], 0, 0, 512, 7);
        rect(b[5], 0, 89, 512, 7);
      } else if (i % 4 === 3) {
        for (let q = 0; q < 26; q++) disc(q & 1 ? b[5] : b[4], 10 + q * 19.7, 6, 3.4);
        g.strokeStyle = b[4];
        g.lineWidth = 2;
        g.strokeRect(5, 13, 502, 77);
      }
      const sub = b[2];
      if (i % 3 === 0) {
        fit(b[0], 160, sub ? 40 : 50, 290, 60, 400, 'Yatra One', b[4]);
        if (sub) fit(sub, 160, 79, 280, 22, 700, 'Baloo 2', b[5]);
        fit(b[1], 405, 50, 190, 40, 700, 'Khand', b[5]);
      } else {
        fit(b[0], 256, sub ? 33 : 39, 480, sub ? 40 : 45, i % 2 ? 400 : 700, i % 2 ? 'Yatra One' : 'Baloo 2', b[4]);
        fit(b[1], 256, sub ? 64 : 75, 470, sub ? 24 : 30, 700, 'Khand', b[5]);
        if (sub) fit(sub, 256, 83, 460, 17, 700, 'Baloo 2', b[4]);
      }
      grime(512, 96, 0.3);
    }),
  );
  [
    ['सार्वजनिक शौचालय', 'PUBLIC TOILET', '#12467a', '#ffffff', '#ffd84a'],
    ['पुरुष', 'GENTS', '#f1ecdf', '#12467a', '#12467a'],
    ['महिला', 'LADIES', '#f1ecdf', '#9a1f5a', '#9a1f5a'],
    ['काम चालू आहे', 'WORK IN PROGRESS', '#f2b81c', '#151515', '#151515'],
    ['वळण  ←', 'DIVERSION', '#f2b81c', '#151515', '#a3180f'],
    ['टँकर पाणी भरणा', 'WATER FILLING POINT', '#0c6a9a', '#ffffff', '#ffe38a'],
    ['येथे कचरा टाकू नये', 'DO NOT THROW RUBBISH', '#f1ecdf', '#b3231a', '#1b1b1b'],
    ['धोका  खोल खड्डा', 'DANGER  DEEP PIT', '#b3231a', '#ffffff', '#ffd84a'],
  ].forEach((n, i) =>
    box(i * 256, 3456, 256, 128, () => {
      rect(n[2], 0, 0, 256, 128);
      g.strokeStyle = n[3];
      g.lineWidth = 4;
      g.strokeRect(7, 7, 242, 114);
      fit(n[0], 128, 46, 224, 46, 700, 'Baloo 2', n[3]);
      fit(n[1], 128, 92, 222, 32, 700, 'Khand', n[4]);
      grime(256, 128, 0.28);
    }),
  );
  /* banners */
  const PARTY = [
    ['नवे मुंबई पॅनेल', 'बोट', boat, ['#0c7a86', '#e9fbf6', '#0c7a86'], '#0a3a44'],
    ['आपला वॉर्ड आघाडी', 'डबा', tiffin, ['#6a2a8a', '#f6e27a', '#f6e27a'], '#3a0f52'],
    ['समुद्र विकास मंच', 'किटली', kettle, ['#b8860b', '#fff8e2', '#7a4a10'], '#4a2a08'],
  ];
  const P1 = { skin: '#b67a4e', hair: '#17110e', cloth: '#f4f1e8', m: 1, mala: 1 },
    P2 = { skin: '#c98f62', hair: '#120c0a', cloth: '#1f7a5c', cloth2: '#e6c24a', f: 1, mala: 1 },
    P3 = { skin: '#9a6440', hair: '#3a3634', cloth: '#f4f1e8', cap: '#f2efe6', spec: 1 };
  box(0, 3584, 512, 256, () => {
    grad(512, 256, ['#e9fbf6', '#8fd8cf', '#0c7a86'], 1);
    for (let q = 0; q < 9; q++) {
      g.globalAlpha = 0.16;
      poly('#ffffff', [
        [360, 130],
        [Math.cos(q * 0.7) * 600 + 360, Math.sin(q * 0.7) * 600 + 130],
        [Math.cos(q * 0.7 + 0.25) * 600 + 360, Math.sin(q * 0.7 + 0.25) * 600 + 130],
      ]);
    }
    g.globalAlpha = 1;
    bust(110, 120, 1.05, P1);
    bust(236, 162, 0.62, P3);
    boat(440, 70, 1.05, '#0a3a44');
    fit('नवे मुंबई पॅनेल', 372, 148, 262, 50, 400, 'Yatra One', '#0a3a44', '#ffffffcc');
    fit('बंडूभाऊ यांनाच मत द्या', 372, 190, 262, 28, 700, 'Baloo 2', '#ffffff', '#0a3a44');
    fit('निशाणी : बोट', 372, 226, 240, 26, 700, 'Baloo 2', '#ffe38a', '#0a3a44');
  });
  box(512, 3584, 512, 256, () => {
    grad(512, 256, ['#ffb21e', '#f0641e', '#c21f3a'], 1);
    for (let q = 0; q < 60; q++) disc(R.p(['#ffe38a', '#ffffff', '#7a1f8a', '#1f8a5c']), R() * 512, R() * 256, R.r(2, 6));
    bust(118, 128, 1.0, { skin: '#a86f46', hair: '#17110e', cloth: '#ffffff', m: 1, spec: 1, mala: 1 });
    for (let q = 0; q < 5; q++) bust(250 + q * 58, 216, 0.24, q & 1 ? P2 : P1);
    fit('वाढदिवसाच्या', 356, 46, 290, 44, 400, 'Yatra One', '#fff6d8', '#7a1022');
    fit('हार्दिक शुभेच्छा !', 356, 92, 290, 44, 400, 'Yatra One', '#ffe34a', '#7a1022');
    fit('राजूदादा', 356, 142, 240, 46, 700, 'Baloo 2', '#ffffff', '#5a0f1c');
    fit('शुभेच्छुक : सर्व मित्र मंडळ', 366, 182, 270, 20, 700, 'Baloo 2', '#fff6d8');
  });
  box(1024, 3584, 512, 256, () => {
    grad(512, 256, ['#f6e27a', '#d8a8e8', '#6a2a8a'], 1);
    bust(404, 120, 1.05, P2);
    bust(280, 166, 0.58, P1);
    tiffin(70, 72, 1.0, '#3a0f52');
    fit('आपला वॉर्ड आघाडी', 146, 150, 270, 46, 400, 'Yatra One', '#3a0f52', '#ffffffcc');
    fit('मीनाताई · कामाची माणसं', 150, 190, 270, 27, 700, 'Baloo 2', '#ffffff', '#3a0f52');
    fit('निशाणी : डबा', 150, 226, 240, 26, 700, 'Baloo 2', '#ffe34a', '#3a0f52');
  });
  box(1536, 3584, 512, 256, () => {
    rect('#0f3a7a', 0, 0, 512, 256);
    poly('#ffd23c', [
      [0, 0],
      [512, 0],
      [512, 74],
      [0, 96],
    ]);
    fit('हुशार क्लासेस', 200, 44, 350, 60, 400, 'Yatra One', '#0f3a7a');
    fit('HUSHAAR CLASSES', 180, 122, 320, 44, 700, 'Khand', '#ffffff');
    fit('8 वी ते 12 वी  ·  STATE BOARD', 180, 160, 320, 26, 700, 'Baloo 2', '#ffe38a');
    fit('प्रवेश सुरू  ADMISSIONS OPEN', 180, 196, 320, 26, 700, 'Baloo 2', '#ffffff');
    fit('तिसरा मजला, बसस्टॉप समोर', 180, 230, 320, 20, 700, 'Baloo 2', '#cfe0ff');
    for (let q = 0; q < 3; q++)
      bust(
        386 + q * 52,
        150 + (q & 1) * 30,
        0.44,
        q & 1
          ? { skin: '#c08858', hair: '#14100e', cloth: '#e8e4da', f: 1, cloth2: '#c23a5a' }
          : { skin: '#a8703f', hair: '#17110e', cloth: '#d8e4f0', spec: q === 0 },
      );
    poly('#c92a1e', [
      [430, 20],
      [506, 12],
      [508, 62],
      [434, 66],
    ]);
    fit('98%', 470, 40, 66, 36, 700, 'Khand', '#ffffff');
  });
  /* posters, 204 x 256 */
  const at = (i, f) => box(i * 204, 3840, 204, 256, f),
    film = (c, t, e, L, f) => {
      grad(204, 256, c, 0.8);
      for (let q = 0; q < 14; q++) {
        g.globalAlpha = 0.1;
        poly('#fff6d0', [
          [150, 60],
          [150 + Math.cos(q) * 400, 60 + Math.sin(q) * 400],
          [150 + Math.cos(q + 0.1) * 400, 60 + Math.sin(q + 0.1) * 400],
        ]);
      }
      g.globalAlpha = 1;
      f();
      const q = g.createLinearGradient(0, 150, 0, 256);
      q.addColorStop(0, 'rgba(10,5,8,0)');
      q.addColorStop(0.45, 'rgba(10,5,8,.75)');
      g.fillStyle = q;
      g.fillRect(0, 150, 204, 106);
      fit(t, 102, 196, 186, 40, 400, 'Yatra One', '#ffe08a', '#4a0a0a');
      fit(e, 102, 226, 180, 22, 700, 'Baloo 2', '#ffffff');
      fit(L, 102, 245, 180, 13, 700, 'Khand', '#ffd0a0');
    };
  at(0, () =>
    film(['#1b3a5a', '#4a7a8a', '#0c1420'], 'गुमशुदा छत्री', 'GUMSHUDA CHHATRI', 'इस शुक्रवार से', () => {
      g.strokeStyle = 'rgba(210,230,245,.5)';
      g.lineWidth = 1.5;
      for (let q = 0; q < 60; q++) {
        const x = R() * 220,
          y = R() * 170;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x - 5, y + 16);
        g.stroke();
      }
      g.fillStyle = '#c21f2a';
      g.beginPath();
      g.arc(110, 74, 64, PI, 0);
      g.fill();
      g.strokeStyle = '#1a1a1a';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(110, 20);
      g.lineTo(110, 140);
      g.stroke();
      bust(78, 122, 0.56, { skin: '#a8703f', hair: '#100c0a', cloth: '#2a2f3a' });
      bust(138, 126, 0.5, { skin: '#c99064', hair: '#100c0a', cloth: '#8a1f3a', f: 1 });
    }),
  );
  at(1, () =>
    film(['#ffb84a', '#e2571e', '#5a1030'], 'डबल डेकर प्रेम', 'DOUBLE DECKER PREM', 'संगीत · प्रेम · ट्रॅफिक', () => {
      rect('#a3161c', 30, 92, 144, 74);
      rect('#f2e6c8', 38, 98, 128, 18);
      rect('#f2e6c8', 38, 128, 128, 16);
      for (let q = 0; q < 6; q++) rect('#2a3a4a', 42 + q * 21, 100, 16, 14);
      disc('#141414', 62, 168, 12);
      disc('#141414', 144, 168, 12);
      bust(72, 58, 0.52, { skin: '#b07a4e', hair: '#100c0a', cloth: '#f0f0ea', m: 1 });
      bust(132, 60, 0.5, { skin: '#d09a6e', hair: '#100c0a', cloth: '#1f6a8a', cloth2: '#ffd84a', f: 1 });
    }),
  );
  at(2, () =>
    film(['#0a1a2a', '#1f5a4a', '#050a10'], 'खाडी का राज़', 'KHAADI KA RAAZ', 'A MIDNIGHT MYSTERY', () => {
      disc('#f2ecd0', 146, 46, 26);
      disc('rgba(242,236,208,.2)', 146, 46, 40);
      for (let q = 0; q < 9; q++) {
        g.strokeStyle = '#04100c';
        g.lineWidth = 5;
        const x = 8 + q * 24;
        g.beginPath();
        g.moveTo(x, 170);
        g.quadraticCurveTo(x + 6, 120, x - 6 + R() * 14, 74 + R() * 30);
        g.stroke();
      }
      bust(92, 108, 0.78, { skin: '#6f8a7a', hair: '#050808', cloth: '#1a2420' });
    }),
  );
  PARTY.forEach((p, i) =>
    at(3 + i, () => {
      grad(204, 256, p[3]);
      bust(102, 92, 0.82, [P1, P2, P3][i]);
      rect(p[4], 0, 160, 204, 96);
      fit(p[0], 102, 182, 188, 34, 400, 'Yatra One', '#ffffff');
      fit(['बंडूभाऊ', 'मीनाताई', 'अण्णा'][i] + ' यांना विजयी करा', 102, 212, 188, 21, 700, 'Baloo 2', '#ffe38a');
      fit('निशाणी : ' + p[1], 82, 238, 120, 20, 700, 'Baloo 2', '#ffffff');
      disc('#ffffff', 172, 232, 21);
      p[2](172, 230, 0.38, p[4]);
    }),
  );
  at(6, () => {
    rect('#ffe34a', 0, 0, 204, 256);
    rect('#b3231a', 0, 0, 204, 58);
    fit('फाडफाड इंग्रजी', 102, 31, 190, 38, 400, 'Yatra One', '#ffffff');
    fit('SPOKEN', 102, 86, 180, 46, 700, 'Khand', '#12467a');
    fit('ENGLISH', 102, 124, 180, 46, 700, 'Khand', '#12467a');
    fit('फक्त ३० दिवसांत !', 102, 162, 186, 28, 700, 'Baloo 2', '#b3231a');
    rect('#12467a', 0, 182, 204, 74);
    fit('बोलो इन्स्टिट्यूट', 102, 206, 184, 28, 700, 'Baloo 2', '#ffffff');
    fit('सकाळ · संध्याकाळ बॅच', 102, 236, 180, 19, 700, 'Baloo 2', '#ffe38a');
  });
  at(7, () => {
    rect('#f3f0e6', 0, 0, 204, 256);
    rect('#0f5b3a', 0, 0, 204, 50);
    fit('टायपिंग · शॉर्टहँड', 102, 27, 188, 26, 700, 'Baloo 2', '#ffffff');
    fit('COMPUTER', 102, 78, 186, 42, 700, 'Khand', '#0f5b3a');
    g.fillStyle = '#2a2a2a';
    g.beginPath();
    g.roundRect(46, 100, 112, 66, 6);
    g.fill();
    rect('#9ad0e8', 54, 107, 96, 50);
    fit('अ A 1', 102, 133, 80, 30, 700, 'Baloo 2', '#0f3a5a');
    poly('#4a4a4a', [
      [36, 178],
      [168, 178],
      [180, 192],
      [24, 192],
    ]);
    fit('नोकरी हमखास ?', 102, 212, 180, 24, 700, 'Baloo 2', '#b3231a');
    fit('विचारा : दुसरा मजला', 102, 238, 184, 18, 700, 'Baloo 2', '#1b1b1b');
  });
  at(8, () => {
    grad(204, 256, ['#2a0f3a', '#8a1f4a', '#e8862a']);
    fit('संगीत संध्या', 102, 36, 186, 42, 400, 'Yatra One', '#ffe38a');
    fit('तबला · हार्मोनियम · गझल', 102, 68, 186, 19, 700, 'Baloo 2', '#ffffff');
    for (const [x, r] of [
      [72, 30],
      [136, 24],
    ]) {
      disc('#5a2f1a', x, 150, r, r * 1.2);
      disc('#f0e4cc', x, 128, r * 0.92, r * 0.34);
      disc('#1a1210', x, 128, r * 0.34, r * 0.13);
      g.strokeStyle = '#d8b06a';
      g.lineWidth = 2;
      for (let q = -3; q <= 3; q++) {
        g.beginPath();
        g.moveTo(x + q * r * 0.28, 132);
        g.lineTo(x + q * r * 0.22, 150 + r);
        g.stroke();
      }
    }
    fit('शनिवार, सायं. ७', 102, 206, 180, 26, 700, 'Baloo 2', '#fff6d8');
    fit('प्रवेश विनामूल्य', 102, 236, 170, 21, 700, 'Baloo 2', '#ffe38a');
  });
  at(9, () => {
    rect('#dfe9ee', 0, 0, 204, 256);
    fit('रूम भाड्याने', 102, 38, 188, 42, 700, 'Baloo 2', '#b3231a');
    fit('ROOM ON RENT', 102, 78, 186, 36, 700, 'Khand', '#1b1b1b');
    poly('#b3231a', [
      [52, 140],
      [102, 100],
      [152, 140],
    ]);
    rect('#e8c23a', 64, 140, 76, 46);
    rect('#5a2f1a', 92, 156, 20, 30);
    fit('PG · स्टेशन जवळ', 102, 206, 184, 25, 700, 'Baloo 2', '#12467a');
    fit('एजंट नको !', 102, 236, 150, 22, 700, 'Baloo 2', '#1b1b1b');
  });
  g.restore();
}
