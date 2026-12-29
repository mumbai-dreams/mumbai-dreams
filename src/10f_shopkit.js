/* ============================================================
   10f  SHOP KIT, part one: PRINT. Every packet, label, book cover, cloth, poster and price in the shops, painted into one texture array.
        A picture is painted the first time a room wants it (one or two a frame), so nothing is paid for that nobody sees.
        All brands are invented. Cloth is painted as a pattern only: its ground takes the colour of the piece it is put on
   ============================================================ */
const GT = { S: 512, N: 0, C: {}, L: [], tex: null, MAX: 5, done: 0, k: 1 };
/* id, size in px of a 512 layer (multiples of 32), painter(P) */
/* what is written on a package, for the moment somebody picks it up */
const PNAME = {},
  capt = s => s.toLowerCase().replace(/(^|[ -])([a-z])/g, (m, a, b) => a + b.toUpperCase());
const prn = (id, w, h, fn) => {
  GT.L.push((GT.C[id] = { id, w, h, fn, l: -1, x: 0, y: 0, ok: 0 }));
};
{
  const V = (g, c0, c1, x0, y0, x1, y1) => {
    const q = g.createLinearGradient(x0, y0, x1, y1);
    q.addColorStop(0, c0);
    q.addColorStop(1, c1);
    return q;
  };
  const ell = (g, x, y, a, b, c) => {
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(x, y, a, b, 0, 0, TAU);
      g.fill();
    },
    bar = (g, x, y, w, h, c) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    },
    poly = (g, p, c) => {
      g.fillStyle = c;
      g.beginPath();
      p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
      g.fill();
    };
  /* the small green dot in a square, the bar code and lines of small print that make a packet a packet */
  const veg = (g, x, y, s, c = '#1f8a3a') => {
      bar(g, x, y, s, s, '#fff');
      g.strokeStyle = c;
      g.lineWidth = s * 0.14;
      g.strokeRect(x + s * 0.1, y + s * 0.1, s * 0.8, s * 0.8);
      ell(g, x + s / 2, y + s / 2, s * 0.22, s * 0.22, c);
    },
    code = (g, R, x, y, w, h) => {
      bar(g, x, y, w, h, '#fff');
      for (let i = x + 1; i < x + w - 1; i += R.i(1, 3)) if (R.b(0.55)) bar(g, i, y + 1, 1, h - 3, '#111');
    },
    small = (g, R, x, y, w, n, c, a = 0.55, lh = 4) => {
      g.globalAlpha = a;
      for (let i = 0; i < n; i++) bar(g, x, y + i * lh, w * R.r(0.6, 1), Math.max(1, lh * 0.4), c);
      g.globalAlpha = 1;
    };
  const LGT = h => lumC(h) > 0.6;
  /* one face of a packet. o: { en, dv, sub, c: [ground, second, letters], st, ic, wt } */
  const face = (P, o) => {
    const { g, W, H, R } = P,
      [a, b, t] = o.c,
      wide = W > H * 1.25,
      dk = LGT(a) ? '#241a12' : '#fff',
      st = o.st ?? R.i(0, 8),
      m = Math.min(W, H);
    bar(g, 0, 0, W, H, a);
    if (st === 0) {
      poly(
        g,
        [
          [W * 0.55, 0],
          [W, 0],
          [W, H],
          [W * 0.3, H],
        ],
        b,
      );
      poly(
        g,
        [
          [W * 0.5, 0],
          [W * 0.55, 0],
          [W * 0.3, H],
          [W * 0.25, H],
        ],
        '#fff',
      );
    } else if (st === 1) {
      bar(g, 0, H * 0.22, W, H * 0.56, b);
      bar(g, 0, H * 0.19, W, H * 0.025, '#fff');
      bar(g, 0, H * 0.785, W, H * 0.025, '#fff');
    } else if (st === 2) {
      g.fillStyle = V(g, b, shadeC(b, -0.35), 0, H * 0.5, 0, H);
      g.beginPath();
      g.moveTo(0, H * 0.62);
      g.quadraticCurveTo(W * 0.5, H * 0.4, W, H * 0.62);
      g.lineTo(W, H);
      g.lineTo(0, H);
      g.fill();
      g.strokeStyle = '#f7d774';
      g.lineWidth = m * 0.03;
      g.beginPath();
      g.moveTo(0, H * 0.62);
      g.quadraticCurveTo(W * 0.5, H * 0.4, W, H * 0.62);
      g.stroke();
    } else if (st === 3) {
      const n = wide ? 14 : 8;
      for (let i = 0; i < n; i += 2) bar(g, (W * i) / n, 0, W / n, H, b);
    } else if (st === 4) {
      g.strokeStyle = b;
      g.lineWidth = m * 0.05;
      g.strokeRect(m * 0.07, m * 0.07, W - m * 0.14, H - m * 0.14);
      g.lineWidth = m * 0.012;
      g.strokeRect(m * 0.12, m * 0.12, W - m * 0.24, H - m * 0.24);
    } else if (st === 5) {
      const x = wide ? W * 0.78 : W / 2,
        y = wide ? H / 2 : H * 0.66,
        r = Math.max(W, H) * 1.2;
      for (let i = 0; i < 16; i++) {
        const q = (i / 16) * TAU;
        poly(
          g,
          [
            [x, y],
            [x + Math.cos(q) * r, y + Math.sin(q) * r],
            [x + Math.cos(q + 0.2) * r, y + Math.sin(q + 0.2) * r],
          ],
          b,
        );
      }
    } else if (st === 6) {
      g.fillStyle = V(g, a, shadeC(a, -0.4), 0, 0, 0, H);
      g.fillRect(0, 0, W, H);
      ell(g, wide ? W * 0.16 : W * 0.2, H * 0.1, m * 0.5, m * 0.5, b);
    } else if (st === 7) {
      bar(g, 0, 0, wide ? W * 0.3 : W, wide ? H : H * 0.3, b);
      for (let i = 0; i < 6; i++)
        ell(g, wide ? W * 0.3 : (W * (i + 0.5)) / 6, wide ? (H * (i + 0.5)) / 6 : H * 0.3, m * 0.075, m * 0.075, b);
    } else {
      g.fillStyle = V(g, a, b, 0, 0, W, H);
      g.fillRect(0, 0, W, H);
      g.globalAlpha = 0.28;
      for (let i = 0; i < 5; i++) ell(g, R() * W, R() * H, m * R.r(0.1, 0.3), m * R.r(0.1, 0.3), '#fff');
      g.globalAlpha = 1;
    }
    /* letters must stand out from what is behind them: the band, the ground or the coloured top */ const back =
        st === 1 ? b : st === 7 && !wide ? b : a,
      see = (c, g2) => (Math.abs(lumC(c) - lumC(g2)) > 0.3 ? c : lumC(g2) > 0.52 ? '#241a12' : '#ffffff'),
      tc = see(t || dk, back),
      d2 = see(dk, back),
      dk3 = see(dk, st === 2 || st === 8 ? b : a);
    const f = o.f || R.p(['ant', 'arc', 'pop', 'bal', 'kha', 'yat', 'com']),
      lt = lumC(tc) > 0.55,
      opt = R.p([
        { out: lt ? 'rgba(20,10,5,.80)' : '#fff', ow: 0.18 },
        { ex: m * 0.045, exc: lt ? 'rgba(0,0,0,.55)' : 'rgba(255,255,255,.75)' },
        { out: lt ? shadeC(a, -0.55) : '#fff', ow: 0.24 },
        {},
      ]),
      tx = (s, x, y, w, h, ff, c, q) => bText(P, s, x, y, w, h, ff, c, q);
    if (wide) {
      const nar = W < H * 2.5,
        r = m * (nar ? 0.33 : 0.38),
        ix = W - r - m * 0.09,
        L0 = m * 0.1,
        w = (o.ic ? ix - r - m * 0.06 : W - m * 0.1) - L0,
        x = L0 + w / 2;
      if (o.ic) {
        ell(g, ix, H * 0.53, r, r, 'rgba(255,255,255,.93)');
        icon(g, o.ic, ix, H * 0.53, r * 0.76);
      }
      if (o.dv) {
        tx(o.en, x, H * 0.3, w, H * 0.27, f, tc, opt);
        tx(o.dv, x, H * 0.635, w * 0.8, H * 0.145, 'kha', d2);
      } else tx(o.en, x, H * 0.44, w, H * 0.36, f, tc, opt);
      tx(o.sub, x, H * 0.885, w * 0.92, H * 0.075, 'pop', dk3);
      veg(g, W - m * 0.13, H * 0.03, m * 0.1);
    } else {
      const ic = o.ic;
      if (ic) {
        ell(g, W / 2, H * 0.66, m * 0.34, m * 0.34, 'rgba(255,255,255,.92)');
        icon(g, ic, W / 2, H * 0.66, m * 0.27);
      }
      tx(o.en, W / 2, ic ? H * 0.17 : H * 0.3, W * 0.88, H * 0.13, f, tc, opt);
      if (o.dv) tx(o.dv, W / 2, ic ? H * 0.315 : H * 0.5, W * 0.8, H * 0.072, 'kha', d2);
      if (o.sub) {
        bar(g, W * 0.1, H * 0.885, W * 0.8, H * 0.075, dk);
        tx(o.sub, W / 2, H * 0.922, W * 0.74, H * 0.036, 'pop', dk === '#fff' ? '#241a12' : '#fff');
      }
      veg(g, W * 0.84, H * 0.025, m * 0.1);
      small(g, R, W * 0.06, H * 0.8, W * 0.2, 3, dk, 0.5, 3);
    }
  };
  /* a family of packets from a table of names: 'English|हिंदी|small print|picture|ground second letters|layout' */
  const fam = (id, w, h, T, ex) =>
    T.forEach((s, i) => {
      const [en, dv, sub, ic, c, st] = s.split('|');
      PNAME[id + i] = capt(en) + ' ' + sub.toLowerCase().replace(/(\d) ([a-z]+)$/, '$1 $2');
      prn(id + i, w, h, P => {
        face(P, { en, dv, sub, ic: ic || null, c: c.split(' ').map(q => '#' + q), st: st === undefined || st === '' ? undefined : +st });
        ex && ex(P, i);
      });
    });
  const FM = (id, n) => {
    GT[id] = n;
  };
  /* ---- things to eat, wash and light ---- */
  const BI = [
    'SONU|सोनू|GLUCOSE BISCUITS 100 g|biscuit|e9b91c c8321e c8321e|1',
    'CHANDA|चंदा|MILK BISCUITS|milk|2b62b0 f4c430 ffffff|0',
    'JEERA TOP|जिरा टॉप|SALTED BISCUITS|leaf|1f7a44 f2e6c0 fff7d8|2',
    'KING CREAM|किंग क्रीम|ORANGE CREAM|mango|e8701c 7a1f1f ffffff|5',
    'NARIYAL|नारळ|COCONUT CRUNCH|coco|f3ead2 1f8f8a 0f5a4a|7',
    'BUTTER RAJA|बटर राजा|COOKIES 75 g|biscuit|7a2a18 f0c04a ffe39a|4',
    'CHOCO BHAI|चोको भाई|CHOCOLATE CREAM|biscuit|3a1c10 c8963c fff0c8|6',
    'AATA|आटा|WHEAT BISCUITS|loaf|c98a3c f6e6c0 5a2a10|3',
  ];
  fam('bis', 192, 64, BI);
  fam(
    'chp',
    96,
    128,
    [
      'MASTI|मस्ती|MASALA CHIPS 30 g|chilli|d6261c f4c430 fff200|5',
      'BATATA BOOM|बटाटा बूम|SALTED|sack|f2c21c c8321e c8321e|6',
      'TOMATO TADKA|टोमॅटो|TANGY CHIPS|chilli|c8201c 1f7a34 ffffff|2',
      'KELA|केळा|BANANA CHIPS|leaf|1f8a4a f4d23c fff6c0|5',
      'CHATPATA|चटपटा|NAMKEEN|bowl|6a1f7a f29a1c ffe23c|0',
      'LIMBU|लिंबू|LEMON CHILLI|glass|8fc21c f6f0c8 14501c|2',
      'SETH|शेठ|SEV BHUJIA|bowl|e8841c 7a1c10 ffffff|7',
      'RINGS|रिंग्स|CORN RINGS|ring|1c4f9c e8301c ffd800|8',
    ].map(s => s.replace('chilli', 'mango').replace('|bowl|', '|thali|')),
  );
  fam('sop', 128, 64, [
    'CHANDAN|चंदन|SANDAL SOAP|flower|e6b64a 8a1f2a 7a1420|4',
    'NEEM|नीम|HERBAL SOAP|leaf|2f8a44 e8f2c8 ffffff|0',
    'GULAB|गुलाब|ROSE SOAP|flower|e87a9c ffffff a01848|2',
    'HALDI|हळद|GLOW SOAP|flower|f2b81c 7a3c10 7a2010|1',
    'TULSI|तुळशी|BATH SOAP|leaf|dfeede 2a7a5a 14503a|7',
    'SAMUDRA|समुद्र|SEA FRESH|anchor|1c78b8 bfe6f4 ffffff|6',
  ]);
  fam(
    'box',
    96,
    128,
    [
      'KADAK|कडक|TEA 250 g|cup|b81f1c f0c04a fff0c0|2',
      'CUTTING|कटिंग|MASALA TEA|cup|1f5a34 e8a83c ffe9b0|4',
      'SAFEDI|सफेदी|DETERGENT|shirt|1c5cb0 ffffff ffe000|5',
      'CHAK CHAK|चकाचक|WASHING POWDER|flower|f07a1c 1c4a9c ffffff|0',
      'MOGRA|मोगरा|AGARBATTI|flower|f6f0e0 2f7a44 1f5a34|4',
      'JHATPAT|झटपट|NOODLES|bowl|f0c01c c8281c c8281c|6',
      'CORN FLOUR|कॉर्न फ्लॉर|100 g|leaf|f2d23c 2f8a3c 1f5a28|7',
      'FILTER|फिल्टर|COFFEE 200 g|cup|5a2c14 d8a04a ffe6b0|4',
      'KESAR|केशर|SAFFRON DHOOP|flower|7a1c4a f0b83c ffe9a0|5',
      'CUSTARD|कस्टर्ड|VANILLA|glass|f7e6a0 e0508a a01c50|2',
      'ZAGMAG|झगमग|DISH BAR|star|2f9a5a f4f0c0 fff000|8',
      'OATS|ओट्स|GOOD MORNING|loaf|f4ecd8 c8641c 8a3c10|1',
      'DANT|दंत|TOOTH POWDER|tooth|e83c3c ffffff ffffff|7',
      'SHAKTI|शक्ती|MALT DRINK|cup|4a2a7a f0a030 ffffff|2',
    ].map(s => s.replace('|star|', '|flower|').replace('|bowl|', '|thali|')),
  );
  fam('pch', 96, 128, [
    'HALDI|हळद|TURMERIC 200 g|leaf|f2b01c 8a2a14 7a1c10|7',
    'LAL MIRCHI|लाल मिरची|CHILLI POWDER|mango|b81c14 f4d03c fff0b0|1',
    'DHANIA|धणे|CORIANDER|leaf|4a8a34 f0e6b0 ffffff|2',
    'GARAM|गरम मसाला|GARAM MASALA|flower|5a2414 e0a03c ffd98a|4',
    'NAMAK|मीठ|IODISED SALT 1 kg|anchor|2a78c0 ffffff ffffff|6',
    'SAKHAR|साखर|SUGAR 1 kg|cup|f4f2ea e0407a c01c58|1',
    'CHAKKI ATTA|चक्की आटा|WHEAT FLOUR|loaf|c8281c f0d8a0 fff2c0|2',
    'BESAN|बेसन|GRAM FLOUR|ladoo|e8a01c 2f6a34 5a2010|0',
    'POHA|पोहे|THIN POHA 500 g|sack|1f8a7a f4ecd0 ffffff|7',
    'TEL|तेल|SUNFLOWER OIL|flower|f4c81c 2f8a3c b8281c|5',
    'GODA|गोडा मसाला|MALVANI|fish|3a1c14 c8501c f8c86a|4',
    'DOODH|दूध|MILK POWDER|milk|e8f2fa 1c5ca8 1c3c80|2',
  ]);
  fam(
    'tnl',
    192,
    96,
    [
      'GHEE|तूप|PURE COW GHEE|milk|f2c83c 1f6a3c 8a2010|4',
      'ANANAS|अननस|PINEAPPLE SLICES|mango|2f8a4a f4d83c fff6b0|5',
      'JAM|जॅम|MIXED FRUIT|mango|b81c3c f4e0c0 ffffff|1',
      'COCOA|कोको|DRINKING CHOCOLATE|cup|4a2414 e8c07a ffe9c0|2',
      'MITHAI MATE|दूध|SWEET MILK|milk|1c5cb0 ffffff ffffff|1',
      'LOOL|लोणचे|MANGO PICKLE|mango|d8641c 2f5a24 fff0a0|7',
      'TOMATO|टोमॅटो|PUREE|mango|c81c14 2f7a34 ffffff|0',
      'RAWA|रवा|FINE SEMOLINA|sack|e8d8b0 8a3c1c 7a2a10|4',
    ].map(s => s.replace('LOOL', 'LONCHE')),
  );
  fam('btl', 192, 64, [
    'MANGO MAN|आंबा|FRUIT DRINK|mango|f29a14 2f7a34 fff200|6',
    'NARANGI|नारंगी|ORANGE|mango|f0701c ffffff ffffff|5',
    'KAALA|काला सोडा|COLA|glass|2a1410 c8281c ffffff|1',
    'LIMBU PANI|लिंबू पाणी|LEMON|glass|5aa82c f4f0a0 ffffff|0',
    'JEERA|जिरा सोडा|MASALA SODA|glass|7a3c14 f0c860 fff0c8|2',
    'SHEETAL|शीतल|DRINKING WATER|anchor|cfe6f4 1c6cb8 1c4c98|1',
    'KOKUM|कोकम|SHERBET|flower|a0142c f4c0d0 ffffff|2',
    'GULABI|गुलाबी|ROSE MILK|flower|f08ab0 ffffff a01850|8',
  ]);
  fam('lof', 128, 96, [
    'MASKA|मस्का|SANDWICH BREAD|loaf|f4e6c0 c8281c c8281c|1',
    'GAAVKARI|गावकरी|WHEAT BREAD|loaf|8a5a24 f4e0b0 fff0c8|4',
    'NARAM|नरम|MILK BREAD|milk|e8f2fa 1c5cb0 1c3c80|0',
  ]);
  fam('sch', 64, 64, [
    'BAAL|बाल|SHAMPOO ₹2||1c4a9c 8ad0f0 ffffff|2',
    'MEHENDI|मेंदी|HENNA||2f7a34 f0d23c ffffff|7',
    'SUPARI MIX|सुपारी|SWEET SAUNF||c8281c f4d03c fff200|5',
    'CHA|चहा|TEA ₹5||8a2414 f0c04a fff0b0|1',
    'COFFEE ₹2|कॉफी|INSTANT||4a2414 d8a04a ffffff|6',
    'ZAG|झग|WASH ₹5||e8641c 1c5cb0 ffffff|0',
  ]);
  fam('chc', 128, 64, [
    'MEETHA|मिठा|MILK CHOCOLATE||4a1c6a f0c04a ffffff|6',
    'KAJU BAR|काजू|NUTS||8a2a14 f0d8a0 ffe6a0|1',
    'TOFFO|टॉफो|CARAMEL||e8a01c 7a1c1c 7a1410|0',
    'MINTY|मिंटी|PEPPERMINT||1f8a6a ffffff ffffff|7',
  ]);
  prn('sak0', 128, 192, P => {
    const { g, W, H, R } = P;
    bar(g, 0, 0, W, H, '#efe9d8');
    g.globalAlpha = 0.12;
    for (let i = 0; i < W; i += 3) bar(g, i, 0, 1, H, '#5a4a30');
    for (let i = 0; i < H; i += 3) bar(g, 0, i, W, 1, '#5a4a30');
    g.globalAlpha = 1;
    ell(g, W / 2, H * 0.46, W * 0.38, W * 0.38, '#c8281c');
    ell(g, W / 2, H * 0.46, W * 0.33, W * 0.33, '#fff4d8');
    icon(g, 'elephant', W / 2, H * 0.46, W * 0.26);
    bText(P, 'BASMATI', W / 2, H * 0.15, W * 0.86, H * 0.075, 'arc', '#1f5a34');
    bText(P, 'बासमती तांदूळ', W / 2, H * 0.75, W * 0.84, H * 0.06, 'bal', '#c8281c');
    bText(P, '25 kg', W / 2, H * 0.87, W * 0.4, H * 0.06, 'ant', '#241a12');
  });
  prn('sak1', 128, 192, P => {
    const { g, W, H } = P;
    bar(g, 0, 0, W, H, '#f4efe0');
    bar(g, 0, H * 0.12, W, H * 0.18, '#1c5cb0');
    bar(g, 0, H * 0.7, W, H * 0.16, '#1c5cb0');
    icon(g, 'loaf', W / 2, H * 0.5, W * 0.26);
    bText(P, 'CHAKKI', W / 2, H * 0.21, W * 0.8, H * 0.1, 'ant', '#ffe000');
    bText(P, 'गव्हाचे पीठ', W / 2, H * 0.78, W * 0.8, H * 0.06, 'bal', '#fff');
    bText(P, '10 kg', W / 2, H * 0.92, W * 0.4, H * 0.05, 'ant', '#241a12');
  });
  prn('sak2', 128, 192, P => {
    const { g, W, H } = P;
    bar(g, 0, 0, W, H, '#e8c23c');
    poly(
      g,
      [
        [0, H * 0.3],
        [W, H * 0.16],
        [W, H * 0.8],
        [0, H * 0.94],
      ],
      '#a8201c',
    );
    icon(g, 'sack', W / 2, H * 0.52, W * 0.24);
    bText(P, 'TOOR DAL', W / 2, H * 0.3, W * 0.82, H * 0.08, 'arc', '#ffe9a0', { rot: -0.09 });
    bText(P, 'तूर डाळ', W / 2, H * 0.76, W * 0.7, H * 0.07, 'bal', '#fff', { rot: -0.09 });
    bText(P, '30 kg', W / 2, H * 0.09, W * 0.4, H * 0.05, 'ant', '#5a1410');
  });
  /* ---- the chemist: white boxes with one bold colour ---- */
  [
    'SIRDARD STOP|e83c3c',
    'PET THIK|1f8a4a',
    'KHANSI BYE|7a3c9c',
    'TAKAT PLUS|e8841c',
    'BUKHAR DOWN|1c6cb8',
    'VITAMIN ABC|e0a01c',
    'HALDI HEAL|d8981c',
    'EYE COOL|1f9ab0',
    'JOINT JOY|3c7a2c',
    'NEEND|2c3c7a',
    'BALM BHAI|2f7a3c',
    'CALCI DUM|c83c78',
    'SARDI GO|2a88c8',
    'GLUCO PANI|f0a020',
  ].forEach(
    (s, i) =>
      (PNAME['med' + i] = capt(s.split('|')[0])) &&
      prn('med' + i, 128, 64, P => {
        const { g, W, H, R } = P,
          [n, c0] = s.split('|'),
          c = '#' + c0,
          k = i % 4;
        bar(g, 0, 0, W, H, '#fbfbf8');
        if (k === 0) bar(g, 0, 0, W * 0.22, H, c);
        else if (k === 1) {
          bar(g, 0, H * 0.72, W, H * 0.28, c);
        } else if (k === 2) {
          poly(
            g,
            [
              [W * 0.74, 0],
              [W, 0],
              [W, H],
              [W * 0.58, H],
            ],
            c,
          );
          poly(
            g,
            [
              [W * 0.68, 0],
              [W * 0.71, 0],
              [W * 0.55, H],
              [W * 0.52, H],
            ],
            shadeC(c, 0.4),
          );
        } else {
          for (let j = 0; j < 4; j++) bar(g, 0, H * (0.06 + j * 0.07), W, H * 0.035, j ? shadeC(c, j * 0.2) : c);
        }
        const x = k === 0 ? W * 0.6 : k === 2 ? W * 0.34 : W * 0.5;
        bText(P, n, x, H * 0.42, W * (k === 2 ? 0.56 : 0.7), H * 0.21, R.p(['pop', 'arc', 'ant']), k === 1 || k === 3 ? c : '#1c2a4a');
        bText(P, R.p(['10 TABLETS', '100 ml', '30 g', '15 CAPSULES']), x, H * 0.62, W * 0.4, H * 0.08, 'pop', '#5a6470');
        bText(
          P,
          R.p(['TAKE WITH WATER', 'AFTER FOOD', 'SHAKE WELL']),
          x,
          k === 1 ? H * 0.86 : H * 0.82,
          W * 0.5,
          H * 0.07,
          'pop',
          k === 1 ? '#fff' : '#8a9098',
        );
        if (k !== 1) code(g, R, W * 0.8, H * 0.7, W * 0.16, H * 0.22);
      }),
  );
  /* ---- bangles by the rod: every ring a line of light ---- */
  [
    ['c8142c', 'f0c040'],
    ['1c8a4a', 'e8e0d0'],
    ['e0a01c', 'c8281c'],
    ['7a1c7a', 'f0c040'],
    ['1c5cb0', 'd0d8e0'],
    ['e0609a', 'f0c040'],
  ].forEach((c, i) =>
    prn('bng' + i, 32, 160, P => {
      const { g, W, H, R } = P;
      for (let k = 0; k < 20; k++) {
        const y = k * 8,
          gold = k % 4 === 3,
          b = '#' + (gold ? 'e8b84a' : R.b(0.75) ? c[0] : c[1]);
        g.fillStyle = b;
        g.fillRect(0, y, W, 8);
        g.fillStyle = 'rgba(0,0,0,.55)';
        g.fillRect(0, y + 7, W, 1);
        g.fillRect(0, y, W, 0.6);
        g.fillStyle = 'rgba(255,255,255,.55)';
        g.fillRect(0, y + 2, W, 1.4);
        if (!gold && k % 4 === 1)
          for (let x = 2; x < W; x += 5) {
            g.fillStyle = '#fff4d0';
            g.fillRect(x, y + 3, 2, 2);
          }
      }
    }),
  );
  /* ---- creams and powders ---- */
  [
    'GORI NAHI|SUN CREAM|f4a83c 7a2410',
    'TALC|जाई TALC|f4c8d8 a01c58',
    'KAJAL|काजळ|1c1a22 f0c04a',
    'JASUD|HAIR OIL|2f7a3c f4e23c',
    'ALOE|SHAMPOO|4aa86a ffffff',
    'BADAM|LOTION|f0e0c0 7a4418',
    'SHAVE BHAI|FOAM|1c4a8a ffffff',
    'MITTI|EARTH ATTAR|8a5a34 fff0d0',
  ].forEach(
    (s, i) =>
      (PNAME['cos' + i] =
        capt(s.split('|')[0] === 'GORI NAHI' ? 'Dhoop' : s.split('|')[0]) +
        ' ' +
        s
          .split('|')[1]
          .replace(/[^A-Z ]/g, '')
          .trim()
          .toLowerCase()) &&
      prn('cos' + i, 64, 128, P => {
        const { g, W, H } = P,
          [n, u, c] = s.split('|'),
          [a, b] = c.split(' ').map(q => '#' + q);
        g.fillStyle = V(g, a, shadeC(a, -0.22), 0, 0, 0, H);
        g.fillRect(0, 0, W, H);
        ell(g, W / 2, H * 0.7, W * 0.3, W * 0.3, shadeC(a, 0.5));
        icon(g, i & 1 ? 'flower' : 'leaf', W / 2, H * 0.7, W * 0.22);
        bText(P, n === 'GORI NAHI' ? 'DHOOP' : n, W / 2, H * 0.24, W * 0.86, H * 0.09, i % 3 ? 'bit' : 'lor', b);
        bText(P, u, W / 2, H * 0.38, W * 0.8, H * 0.045, 'pop', b);
        bar(g, 0, H * 0.93, W, H * 0.07, b);
      }),
  );
  /* ---- books: backs, covers, magazines, copybooks ---- */
  const BKC = [
      '#7a1c1c',
      '#1c3c6a',
      '#1f5a3c',
      '#c8841c',
      '#4a2a5a',
      '#2a2420',
      '#b84a1c',
      '#1f7a7a',
      '#e8dcc0',
      '#8a2a4a',
      '#3a5a1c',
      '#d8b84a',
    ],
    BKN = [
      'MUMBAI|मुंबई',
      'POEMS OF RAIN|पावसाच्या कविता',
      'EASY MATHS|सोपे गणित',
      'GHOSTS OF GIRGAON|गिरगावची भुते',
      'RAILWAY STORIES|रेल्वेच्या गोष्टी',
      'ENGLISH IN 30 DAYS|तीस दिवसांत इंग्रजी',
      'SEVEN ISLANDS|सात बेटे',
      'SEA AND SALT|समुद्र',
      'AAI’S KITCHEN|आईचे स्वयंपाकघर',
      'FILM SONGS|चित्रपट गीते',
      'THE BUTLER OF PAREL|परळचा बटलर',
      'STARS|तारे',
      'LAW FOR ALL|कायदा',
      'BIRDS|पक्षी',
      'THE LAST LOCAL|शेवटची लोकल',
      'CRICKET|क्रिकेट',
      'A SHORT HISTORY|इतिहास',
      'OLD LETTERS|जुनी पत्रे',
      'TYPING|टायपिंग',
      'LOVE AT DADAR|दादर',
      'MANGO SEASON|आंब्याचे दिवस',
      'CHESS|बुद्धिबळ',
      'THE TAXI|टॅक्सी',
      'YOGA|योग',
    ];
  BKN.forEach((s, i) => {
    PNAME['bks' + i] = PNAME['bkc' + i] = '“' + capt(s.split('|')[0]).replace(/ (Of|In|And|At|For)\b/g, m => m.toLowerCase()) + '”';
  });
  for (let i = 0; i < 24; i++)
    prn('bks' + i, 32, 192, P => {
      const { g, W, H, R } = P,
        c = BKC[i % 12],
        t = LGT(c) ? '#2a1c10' : R.p(['#f4e6c0', '#ffffff', '#e8b84a']),
        [e, d] = BKN[i].split('|'),
        k = i % 5;
      g.fillStyle = V(g, shadeC(c, -0.25), shadeC(c, 0.12), 0, 0, W, 0);
      g.fillRect(0, 0, W, H);
      if (k === 0) {
        for (const y of [0.06, 0.09, 0.84, 0.87]) bar(g, 0, H * y, W, 2, t);
      } else if (k === 1) bar(g, 0, H * 0.72, W, H * 0.28, shadeC(c, 0.5));
      else if (k === 2) {
        bar(g, 0, 0, W, H * 0.16, t);
      } else if (k === 3) bar(g, W * 0.1, H * 0.12, W * 0.8, H * 0.56, '#f2ead4');
      bText(P, i % 3 === 1 ? d : e, W / 2, H * 0.42, H * 0.5, W * 0.42, R.p(['bit', 'pop', 'ant', 'lor', 'kha']), k === 3 ? '#2a1c10' : t, {
        rot: PI / 2,
      });
      ell(g, W / 2, H * 0.93, W * 0.22, W * 0.22, k === 1 ? c : t);
    });
  for (let i = 0; i < 20; i++)
    prn('bkc' + i, 96, 128, P => {
      const { g, W, H, R } = P,
        c = BKC[(i * 5 + 2) % 12],
        c2 = BKC[(i * 7 + 5) % 12],
        dk = LGT(c) ? '#2a1c10' : '#fff8e0',
        [e, d] = BKN[i].split('|'),
        k = i % 6;
      bar(g, 0, 0, W, H, c);
      if (k === 0) {
        ell(g, W * 0.5, H * 0.62, W * 0.32, W * 0.32, shadeC(c, 0.35));
        icon(g, R.p(['bus', 'book', 'anchor', 'leaf']), W / 2, H * 0.62, W * 0.24);
      } else if (k === 1) {
        g.fillStyle = V(g, '#f29a3c', '#4a1c5a', 0, H * 0.35, 0, H);
        g.fillRect(0, H * 0.35, W, H * 0.65);
        ell(g, W * 0.6, H * 0.66, W * 0.16, W * 0.16, '#ffe08a');
        poly(
          g,
          [
            [0, H],
            [0, H * 0.78],
            [W * 0.2, H * 0.72],
            [W * 0.2, H * 0.6],
            [W * 0.32, H * 0.6],
            [W * 0.32, H * 0.8],
            [W * 0.6, H * 0.76],
            [W * 0.6, H * 0.66],
            [W * 0.74, H * 0.66],
            [W * 0.74, H * 0.82],
            [W, H * 0.78],
            [W, H],
          ],
          '#1c1420',
        );
      } else if (k === 2) {
        for (let j = 0; j < 9; j++) bar(g, 0, H * (0.4 + j * 0.06), W, H * 0.025, shadeC(c2, j * 0.08));
      } else if (k === 3) {
        bar(g, W * 0.08, H * 0.08, W * 0.84, H * 0.84, '#f2e8d0');
        bar(g, W * 0.11, H * 0.1, W * 0.78, H * 0.8, c);
      } else if (k === 4) {
        bar(g, 0, H * 0.5, W, H * 0.5, c2);
        icon(g, R.p(['flower', 'mango', 'bat', 'camera', 'thali']), W / 2, H * 0.7, W * 0.26);
      } else {
        for (let j = 0; j < 26; j++) {
          g.strokeStyle = 'rgba(255,255,255,.35)';
          g.lineWidth = 1;
          const x = R() * W,
            y = H * 0.35 + R() * H * 0.6;
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x - 4, y + 12);
          g.stroke();
        }
        icon(g, 'umb', W / 2, H * 0.68, W * 0.24);
      }
      bText(P, i % 4 === 3 ? d : e, W / 2, H * 0.17, W * 0.82, H * 0.085, R.p(['bit', 'ant', 'lor', 'arc', 'com']), dk);
      bText(P, i % 4 === 3 ? e : d, W / 2, H * 0.3, W * 0.78, H * 0.05, 'bal', dk);
      bar(g, 0, 0, W * 0.045, H, 'rgba(0,0,0,.28)');
    });
  for (let i = 0; i < 8; i++)
    prn('mag' + i, 96, 128, P => {
      const { g, W, H, R } = P,
        c = ['#e83c4a', '#1c8ac0', '#f0c01c', '#7a2a8a', '#1f8a5a', '#e8701c', '#2a2a34', '#e87aa8'][i];
      g.fillStyle = V(g, shadeC(c, 0.5), c, 0, 0, 0, H);
      g.fillRect(0, 0, W, H);
      /* somebody on the cover, as a poster artist cuts them out */ const sk = R.p(['#a8693c', '#8a5230', '#c08a5a']),
        hx = W * R.r(0.42, 0.6);
      poly(
        g,
        [
          [hx - W * 0.34, H],
          [hx - W * 0.28, H * 0.74],
          [hx - W * 0.1, H * 0.66],
          [hx + W * 0.1, H * 0.66],
          [hx + W * 0.28, H * 0.74],
          [hx + W * 0.34, H],
        ],
        BKC[(i * 3 + 1) % 12],
      );
      ell(g, hx, H * 0.5, W * 0.2, H * 0.19, '#1c1210');
      ell(g, hx, H * 0.52, W * 0.155, H * 0.155, sk);
      bar(g, hx - W * 0.06, H * 0.62, W * 0.12, H * 0.08, sk);
      ell(g, hx, H * 0.39, W * 0.17, H * 0.065, '#1c1210');
      bar(g, hx - W * 0.11, H * 0.495, W * 0.085, H * 0.03, '#141014');
      bar(g, hx + W * 0.025, H * 0.495, W * 0.085, H * 0.03, '#141014');
      ell(g, hx, H * 0.6, W * 0.045, H * 0.012, '#b84a4a');
      bText(
        P,
        ['FILMI', 'SPORTY', 'GRIHINI', 'STAR', 'TECH', 'YUVA', 'AUTO', 'SAKHI'][i],
        W / 2,
        H * 0.1,
        W * 0.9,
        H * 0.13,
        R.p(['ant', 'arc']),
        LGT(c) ? '#241a12' : '#fff',
      );
      small(g, R, W * 0.06, H * 0.74, W * 0.3, 5, '#fff', 0.9, 6);
      bar(g, W * 0.66, H * 0.84, W * 0.28, H * 0.1, '#ffe000');
      bText(P, '₹30', W * 0.8, H * 0.89, W * 0.24, H * 0.055, 'ant', '#c8201c');
    });
  for (let i = 0; i < 5; i++)
    prn('nbk' + i, 96, 128, P => {
      const { g, W, H, R } = P,
        c = ['#c85a2a', '#2a6ab0', '#e8c23c', '#2f8a5a', '#8a3c7a'][i];
      bar(g, 0, 0, W, H, c);
      if (i & 1) for (let j = 0; j < 60; j++) ell(g, R() * W, R() * H, 2, 2, shadeC(c, 0.3));
      else
        for (let j = -4; j < 8; j++)
          poly(
            g,
            [
              [j * 18, 0],
              [j * 18 + 9, 0],
              [j * 18 + 40, H],
              [j * 18 + 31, H],
            ],
            shadeC(c, 0.18),
          );
      rrect(g, W * 0.16, H * 0.28, W * 0.68, H * 0.3, 4);
      g.fillStyle = '#fbf6e8';
      g.fill();
      bText(P, ['NOTE BOOK', 'LONG BOOK', 'DRAWING', 'GRAPH', 'JOURNAL'][i], W / 2, H * 0.36, W * 0.56, H * 0.05, 'pop', '#241a12');
      for (const y of [0.45, 0.5, 0.55]) bar(g, W * 0.22, H * y, W * 0.56, 1, '#8a8a8a');
      bText(P, 'VIDYA', W / 2, H * 0.82, W * 0.5, H * 0.08, 'bit', '#fff');
    });
  /* ---- cartons of machines, toys, shoes, paint ---- */
  fam(
    'ele',
    128,
    128,
    [
      'TOOFAN|तुफान|TABLE FAN 400 mm|fan|f4f2ea 1c5cb0 1c3c80|2',
      'GARJANA|गर्जना|MIXER GRINDER|gear|e83c2c f4e0c0 ffffff|0',
      'UJALA GHAR|उजाळा|LED BULB 9 W|bulb|1f8a4a ffe000 ffffff|5',
      'DRISHTI|दृष्टी|LED TV 32|tv|1c1c24 4a8ae0 ffffff|6',
      'GARAM|गरम|ELECTRIC IRON|gear|f0c01c 2a2a2a 7a1c10|7',
      'AWAAZ|आवाज|SPEAKER|music|2a1c4a e84a9c ffffff|8',
      'THANDA|थंडा|COOLER|fan|1c8ac0 ffffff ffffff|2',
      'BIJLI|बिजली|WIRE 90 m|gear|c8281c ffe000 fff|3',
    ].map(s => s.replace('|fan|', '|gear|').replace('|music|', '|tabla|').replace(' fff|', ' ffffff|')),
  );
  fam('toy', 128, 128, [
    'RACE|रेस|FRICTION CAR|auto|e83c2c ffe000 ffffff|5',
    'BUILD IT|बिल्ड|BLOCKS 60 pc|gift|1c78c8 f4c430 ffffff|3',
    'DOLLY|डॉली|DOLL HOUSE|teddy|f07ab0 ffffff ffffff|2',
    'CRICKET|क्रिकेट|PLASTIC SET|bat|1f8a4a ffe9a0 fff200|0',
    'ROBO|रोबो|BATTERY ROBOT|gear|4a2a8a 4ad0e8 ffffff|6',
    'LUDO|लुडो|FAMILY GAME|gift|f4f0e0 e83c3c c8201c|3',
    'BUS|बस|BIG RED BUS|bus|c8281c f4e6c0 ffe000|1',
    'PUZZLE|पझल|100 PIECES|flower|f0a01c 1c5cb0 7a1c10|8',
  ]);
  fam('sho', 128, 64, [
    'CHAAL|चाल|SIZE 8|shoe|2a2a2e c8281c ffffff|0',
    'DAUD|दौड|SPORTS|shoe|e8501c f4f0e0 ffffff|1',
    'PAIDAL|पैदल|LEATHER|shoe|d8b88a 5a2a14 4a1c0c|4',
    'KADAM|कदम|SCHOOL|shoe|1c4a8a ffffff ffffff|2',
    'HAWA|हवा|SLIPPERS|shoe|f0c83c 1c5cb0 1c3c80|7',
  ]);
  fam(
    'pnt',
    192,
    96,
    [
      'RANGIN|रंगीन|EXTERIOR PAINT|flower|f4f4f0 e83c2c c8201c|3',
      'DEEWAR|दीवार|DISTEMPER|sack|1c5cb0 ffffff ffe000|1',
      'CHAMAK|चमक|OIL ENAMEL|flower|c8281c f4c430 fff0c0|5',
      'PEHLA HAATH|पहिला हात|PRIMER|gear|e8e4d8 5a6470 2a3440|7',
      'BARSAAT|बरसात|WATERPROOF|umb|1f8a8a ffffff ffffff|2',
    ].map(s => s.replace('BARSAAT|बरसात', 'CHHATRI|छत्री')),
  );
  fam(
    'bli',
    64,
    96,
    [
      'SWITCH|स्विच|6 A|gear|1c5cb0 ffffff ffe000|1',
      'BATTERY|बॅटरी|AA x 2|torch|c8281c ffe000 ffffff|0',
      'CABLE|केबल|FAST|phone|f4f4f4 1c1c24 1c1c24|7',
      'EARPHONE|इअरफोन|DEEP|tabla|2a2a34 e84a4a ffffff|2',
      'COVER|कव्हर|CLEAR|phone|e8f2f8 1f8ac0 1c3c80|1',
      'GLUE|गोंद|STRONG|pencil|ffe000 c8281c c8281c|5',
    ].map(s => s.replace('|torch|', '|bulb|')),
  );
  for (let i = 0; i < 8; i++)
    prn('cas' + i, 64, 128, P => {
      const { g, W, H, R } = P,
        c = ['#1c1c22', '#e84a6a', '#1c8ab0', '#f0c43c', '#4a8a4a', '#7a4ab0', '#e8e4dc', '#c85a2a'][i];
      bar(g, 0, 0, W, H, c);
      if (i % 4 === 0)
        for (let j = 0; j < 9; j++)
          poly(
            g,
            [
              [0, j * 16],
              [W, j * 16 - 30],
              [W, j * 16 - 24],
              [0, j * 16 + 6],
            ],
            shadeC(c, 0.25),
          );
      else if (i % 4 === 1) for (let j = 0; j < 8; j++) icon(g, 'flower', R() * W, R() * H, 11);
      else if (i % 4 === 2) {
        g.fillStyle = V(g, shadeC(c, 0.5), shadeC(c, -0.4), 0, 0, W, H);
        g.fillRect(0, 0, W, H);
      } else icon(g, R.p(['mango', 'bat', 'teddy', 'auto']), W / 2, H * 0.6, 22);
      rrect(g, W * 0.1, H * 0.05, W * 0.42, H * 0.2, 7);
      g.fillStyle = '#101014';
      g.fill();
      for (const [x, y] of [
        [0.22, 0.1],
        [0.22, 0.19],
        [0.4, 0.145],
      ])
        ell(g, W * x, H * y, 5.5, 5.5, '#2c3444');
    });
  for (let i = 0; i < 4; i++)
    prn('scr' + i, 64, 128, P => {
      const { g, W, H, R } = P;
      const c = [
        ['#1c3c8a', '#e84a8a'],
        ['#0f5a5a', '#8ae0a0'],
        ['#4a1c6a', '#f0a03c'],
        ['#10141c', '#2a6ae0'],
      ][i];
      g.fillStyle = V(g, c[0], c[1], 0, 0, W * 0.6, H);
      g.fillRect(0, 0, W, H);
      bText(P, '10:20', W / 2, H * 0.2, W * 0.6, H * 0.09, 'pop', '#fff');
      for (let y = 0; y < 3; y++)
        for (let x = 0; x < 4; x++) {
          rrect(g, W * (0.09 + x * 0.215), H * (0.52 + y * 0.14), W * 0.16, W * 0.16, 3);
          g.fillStyle = ['#e84a3c', '#3cb86a', '#f0b83c', '#4a8af0', '#e87ab8', '#ffffff', '#8a5ae0'][R.i(0, 7) % 7];
          g.fill();
        }
    });
  /* ---- cloth: a whole layer each, repeats without a seam. Only the pattern is painted ---- */
  const cloth = (id, fn) =>
      prn(id, 512, 512, P => {
        P.g.clearRect(0, 0, 512, 512);
        fn(P);
      }),
    tile = (g, n, m, fn, off) => {
      const s = 512 / n;
      for (let y = -1; y <= m; y++)
        for (let x = -1; x <= n; x++) {
          g.save();
          g.translate((x + (off && y & 1 ? 1 : 0.5)) * s, ((y + 0.5) * 512) / m);
          fn(g, s, x, y);
          g.restore();
        }
    },
    GOLD = '#e2bb62',
    bud = (g, s, c, d) => {
      /* a small paisley */ g.fillStyle = c;
      g.beginPath();
      g.moveTo(0, -s);
      g.bezierCurveTo(s * 0.9, -s * 0.6, s * 0.8, s * 0.9, 0, s * 0.9);
      g.bezierCurveTo(-s * 0.9, s * 0.8, -s * 0.7, -s * 0.1, -s * 0.1, -s * 0.2);
      g.bezierCurveTo(s * 0.2, -s * 0.4, s * 0.1, -s * 0.8, 0, -s);
      g.fill();
      if (d) ell(g, 0, s * 0.35, s * 0.22, s * 0.26, d);
    },
    ros = (g, s, c, d, n = 6) => {
      for (let i = 0; i < n; i++) {
        g.save();
        g.rotate((i / n) * TAU);
        ell(g, 0, -s * 0.55, s * 0.26, s * 0.45, c);
        g.restore();
      }
      ell(g, 0, 0, s * 0.28, s * 0.28, d);
    };
  cloth('fab0', ({ g }) => tile(g, 8, 8, (G, s) => bud(G, s * 0.22, GOLD), 1));
  cloth('fab1', ({ g }) =>
    tile(
      g,
      6,
      6,
      (G, s) => {
        ros(G, s * 0.3, '#f6ead0', '#d8482c');
        G.fillStyle = '#3c7a3c';
        for (const a of [0.8, 2.4, 4]) {
          G.save();
          G.rotate(a);
          ell(G, 0, -s * 0.4, s * 0.06, s * 0.13, '#3c7a3c');
          G.restore();
        }
      },
      1,
    ),
  );
  cloth('fab2', ({ g }) => {
    for (let i = 0; i < 8; i++) {
      g.globalAlpha = 0.55;
      bar(g, i * 64, 0, 14, 512, '#fff4dc');
      bar(g, 0, i * 64, 512, 14, '#fff4dc');
      bar(g, i * 64 + 30, 0, 5, 512, '#1c2a5a');
      bar(g, 0, i * 64 + 30, 512, 5, '#1c2a5a');
    }
    g.globalAlpha = 1;
  });
  cloth('fab3', ({ g }) => {
    for (let i = 0; i < 32; i++) {
      g.globalAlpha = 0.6;
      bar(g, i * 16, 0, i % 4 ? 2 : 5, 512, i % 4 ? '#ffffff' : '#2a3a5a');
    }
    g.globalAlpha = 1;
  });
  cloth('fab4', ({ g }) =>
    tile(
      g,
      16,
      16,
      (G, s) => {
        G.strokeStyle = '#fff2d0';
        G.lineWidth = 3;
        G.beginPath();
        G.arc(0, 0, s * 0.2, 0, TAU);
        G.stroke();
        ell(G, 0, 0, 2, 2, '#c8321e');
      },
      1,
    ),
  );
  cloth('fab5', ({ g }) => {
    g.lineWidth = 9;
    for (let i = -10; i < 24; i++) {
      g.strokeStyle = i & 1 ? 'rgba(255,240,200,.85)' : 'rgba(232,74,120,.75)';
      g.beginPath();
      for (let x = -20; x <= 532; x += 8) {
        const y = i * 32 + x + Math.sin((x / 512) * TAU * 4) * 10;
        x < -12 ? g.moveTo(x, y) : g.lineTo(x, y);
      }
      g.stroke();
    }
  });
  cloth('fab6', ({ g }) =>
    tile(
      g,
      3,
      3,
      (G, s) => {
        ros(G, s * 0.36, '#f7e6c8', '#e0a83c', 8);
        for (let i = 0; i < 4; i++) {
          G.save();
          G.rotate((i * PI) / 2 + 0.78);
          G.translate(0, -s * 0.46);
          bud(G, s * 0.13, '#3f8a5a', '#f0d890');
          G.restore();
        }
      },
      1,
    ),
  );
  cloth('fab7', ({ g }) => {
    g.lineWidth = 4;
    g.strokeStyle = GOLD;
    for (let i = 0; i < 9; i++) {
      for (const d of [1, -1]) {
        g.beginPath();
        g.moveTo(i * 64 - 32, 0);
        g.lineTo(i * 64 - 32 + d * 512, 512);
        g.moveTo(i * 64 - 32 - d * 512, 0);
        g.lineTo(i * 64 - 32, 512);
        g.stroke();
      }
    }
    tile(g, 8, 4, (G, s) => ros(G, s * 0.17, '#fff4d8', GOLD, 4));
  });
  cloth('fab8', ({ g }) =>
    tile(g, 8, 16, (G, s) => {
      G.fillStyle = '#f4ead4';
      G.beginPath();
      G.moveTo(-s * 0.5, 8);
      G.lineTo(0, -12);
      G.lineTo(s * 0.5, 8);
      G.lineTo(s * 0.5, 14);
      G.lineTo(0, -6);
      G.lineTo(-s * 0.5, 14);
      G.fill();
    }),
  );
  cloth('fab9', ({ g, R }) => {
    for (let i = 0; i < 900; i++) {
      const c = R.p(['rgba(255,255,255,.16)', 'rgba(0,0,0,.13)']);
      bar(g, R.i(0, 511), 0, 1, 512, c);
      bar(g, 0, R.i(0, 511), 512, 1, c);
    }
  });
  /* ---- floors and tiled walls: 1.2 m to a layer. The ground takes the colour of the shop, joints and patterns are painted ---- */
  const joint = (g, R, nx, ny, w, c, v) => {
      const a = 512 / nx,
        b = 512 / ny;
      for (let y = 0; y < ny; y++)
        for (let x = 0; x < nx; x++) {
          const k = R();
          g.fillStyle = k < 0.5 ? `rgba(255,255,255,${(0.5 - k) * v})` : `rgba(30,20,10,${(k - 0.5) * v})`;
          g.fillRect(x * a, y * b, a, b);
        }
      g.fillStyle = c;
      for (let x = 0; x < nx; x++) g.fillRect(x * a, 0, w, 512);
      for (let y = 0; y < ny; y++) g.fillRect(0, y * b, 512, w);
    },
    grime = (g, R, n, k) => {
      for (let i = 0; i < n; i++) {
        const x = R() * 512,
          y = R() * 512,
          r = R.r(20, 90);
        for (const [X, Y] of [
          [x, y],
          [x - 512, y],
          [x, y - 512],
          [x - 512, y - 512],
        ]) {
          const q = g.createRadialGradient(X, Y, 0, X, Y, r);
          q.addColorStop(0, `rgba(60,44,28,${k})`);
          q.addColorStop(1, 'rgba(60,44,28,0)');
          g.fillStyle = q;
          g.fillRect(X - r, Y - r, r * 2, r * 2);
        }
      }
    };
  cloth('til0', ({ g, R }) => {
    grime(g, R, 14, 0.1);
    joint(g, R, 4, 4, 3, 'rgba(84,76,66,.85)', 0.22);
  });
  cloth('til1', ({ g, R }) => {
    /* cement tiles with a flower, as in every old house here */ tile(g, 6, 6, (G, s) => {
      G.fillStyle = 'rgba(246,238,220,.95)';
      G.beginPath();
      G.moveTo(0, -s * 0.46);
      G.quadraticCurveTo(s * 0.1, -s * 0.1, s * 0.46, 0);
      G.quadraticCurveTo(s * 0.1, s * 0.1, 0, s * 0.46);
      G.quadraticCurveTo(-s * 0.1, s * 0.1, -s * 0.46, 0);
      G.quadraticCurveTo(-s * 0.1, -s * 0.1, 0, -s * 0.46);
      G.fill();
      G.fillStyle = 'rgba(120,44,32,.95)';
      G.beginPath();
      G.arc(0, 0, s * 0.13, 0, TAU);
      G.fill();
      G.fillStyle = 'rgba(52,64,72,.95)';
      for (const [a, b] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ]) {
        G.beginPath();
        G.arc(a * s * 0.5, b * s * 0.5, s * 0.2, 0, TAU);
        G.fill();
      }
    });
    joint(g, R, 6, 6, 2, 'rgba(60,54,48,.8)', 0.16);
    grime(g, R, 10, 0.12);
  });
  cloth('til2', ({ g, R }) => {
    /* mosaic: chips of marble in cement, polished */ for (let i = 0; i < 1500; i++) {
      const x = R() * 512,
        y = R() * 512,
        r = R.r(2, 8),
        a = R() * TAU,
        c = R.p(['rgba(250,246,236,.8)', 'rgba(40,36,34,.75)', 'rgba(150,96,64,.7)', 'rgba(224,206,170,.8)', 'rgba(96,110,96,.7)']);
      for (const [X, Y] of x < 9 || y < 9
        ? [
            [x, y],
            [x + 512, y],
            [x, y + 512],
          ]
        : [[x, y]])
        poly(
          g,
          [0, 1, 2, 3, 4].map(k => [
            X + Math.cos(a + k * 1.26) * r * (0.6 + ((k * 7) % 5) * 0.1),
            Y + Math.sin(a + k * 1.26) * r * (0.6 + ((k * 3) % 5) * 0.1),
          ]),
          c,
        );
    }
    joint(g, R, 4, 4, 2, 'rgba(70,62,54,.7)', 0.1);
    grime(g, R, 8, 0.1);
  });
  cloth('til3', ({ g, R }) => {
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if ((x + y) & 1) bar(g, x * 128, y * 128, 128, 128, 'rgba(38,36,38,.96)');
    joint(g, R, 4, 4, 2, 'rgba(90,84,76,.7)', 0.18);
    grime(g, R, 10, 0.1);
  });
  cloth('wtl', ({ g, R }) => {
    joint(g, R, 6, 4, 3, 'rgba(150,144,132,.9)', 0.1);
  });
  /* borders in gold thread: eight strips, 64 px each */
  cloth('brd', ({ g, R }) => {
    for (let k = 0; k < 8; k++) {
      g.save();
      g.translate(0, k * 64);
      g.beginPath();
      g.rect(0, 0, 512, 64);
      g.clip();
      const c = k % 3 === 2 ? '#e8dcc0' : GOLD;
      bar(g, 0, 2, 512, 5, c);
      bar(g, 0, 57, 512, 5, c);
      if (k !== 5) bar(g, 0, 11, 512, 2, c);
      if (k === 0 || k === 5)
        for (let i = 0; i < 16; i++)
          poly(
            g,
            [
              [i * 32, 54],
              [i * 32 + 16, 16],
              [i * 32 + 32, 54],
            ],
            c,
          );
      else if (k === 1)
        for (let i = 0; i < 8; i++) {
          g.save();
          g.translate(i * 64 + 32, 33);
          bud(g, 19, c, '#a8283c');
          g.restore();
        }
      else if (k === 2)
        for (let i = 0; i < 16; i++) {
          g.save();
          g.translate(i * 32 + 16, 34);
          ros(g, 13, c, '#c8321e', 5);
          g.restore();
        }
      else if (k === 3) {
        bar(g, 0, 16, 512, 38, c);
        for (let i = 0; i < 16; i++) ell(g, i * 32 + 16, 35, 9, 13, '#8a1c2c');
      } else if (k === 4)
        for (let i = 0; i < 32; i++)
          poly(
            g,
            [
              [i * 16, 35],
              [i * 16 + 8, 20],
              [i * 16 + 16, 35],
              [i * 16 + 8, 50],
            ],
            i & 1 ? c : '#2f7a4a',
          );
      else if (k === 6) {
        for (let i = 0; i < 8; i++) {
          g.save();
          g.translate(i * 64 + 32, 34);
          g.scale(i & 1 ? 1 : -1, 1);
          ell(g, 0, 4, 12, 9, '#1f7a7a');
          ell(g, 10, -8, 5, 5, '#1f7a7a');
          for (let j = 0; j < 5; j++) ell(g, -12 - j * 2, -6 + j * 5, 6, 3, j & 1 ? c : '#2f9a6a');
          g.restore();
        }
      } else for (let i = 0; i < 64; i++) bar(g, i * 8, 16, 4, 38, i % 4 ? c : '#c8321e');
      g.restore();
    }
  });
  /* ---- on the walls ---- */
  const scene_ = (P, k, x, y, w, h) => {
    const { g, R } = P;
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    g.translate(x, y);
    if (k === 0) {
      /* sun going into the sea, one boat */ g.fillStyle = V(g, '#2c4a8a', '#f7a03c', 0, 0, 0, h * 0.6);
      g.fillRect(0, 0, w, h);
      ell(g, w * 0.62, h * 0.52, w * 0.11, w * 0.11, '#fff0b0');
      g.fillStyle = V(g, '#d8783c', '#1c2c4a', 0, h * 0.58, 0, h);
      g.fillRect(0, h * 0.58, w, h);
      for (let i = 0; i < 9; i++)
        bar(g, w * (0.62 - 0.1 + R() * 0.16), h * (0.6 + i * 0.035), w * R.r(0.04, 0.12), 2, 'rgba(255,236,170,.7)');
      poly(
        g,
        [
          [w * 0.18, h * 0.66],
          [w * 0.4, h * 0.66],
          [w * 0.36, h * 0.71],
          [w * 0.22, h * 0.71],
        ],
        '#1c1210',
      );
      poly(
        g,
        [
          [w * 0.29, h * 0.64],
          [w * 0.29, h * 0.36],
          [w * 0.42, h * 0.62],
        ],
        '#5a2414',
      );
    } else if (k === 1) {
      /* green hills, a waterfall */ g.fillStyle = V(g, '#8ac4e8', '#e8f4f0', 0, 0, 0, h * 0.5);
      g.fillRect(0, 0, w, h);
      poly(
        g,
        [
          [0, h * 0.5],
          [w * 0.3, h * 0.18],
          [w * 0.55, h * 0.42],
          [w * 0.8, h * 0.22],
          [w, h * 0.46],
          [w, h],
          [0, h],
        ],
        '#3c7a4a',
      );
      poly(
        g,
        [
          [w * 0.3, h * 0.18],
          [w * 0.36, h * 0.3],
          [w * 0.33, h * 0.72],
          [w * 0.27, h * 0.72],
        ],
        '#eef6fa',
      );
      poly(
        g,
        [
          [0, h * 0.72],
          [w * 0.5, h * 0.62],
          [w, h * 0.74],
          [w, h],
          [0, h],
        ],
        '#5aa03c',
      );
      for (let i = 0; i < 24; i++) ell(g, R() * w, h * R.r(0.78, 0.98), 2, 2, R.p(['#f4d03c', '#e84a5a', '#fff']));
    } else if (k === 2) {
      /* a lamp and marigolds */ g.fillStyle = V(g, '#5a1424', '#c8501c', 0, 0, 0, h);
      g.fillRect(0, 0, w, h);
      for (let i = 7; i > 0; i--) ell(g, w / 2, h * 0.42, w * 0.055 * i, w * 0.055 * i, `rgba(255,${120 + i * 16},60,.13)`);
      ell(g, w / 2, h * 0.36, w * 0.035, h * 0.09, '#fff2a8');
      g.fillStyle = '#c8963c';
      g.beginPath();
      g.moveTo(w * 0.28, h * 0.5);
      g.quadraticCurveTo(w * 0.5, h * 0.8, w * 0.72, h * 0.5);
      g.fill();
      ell(g, w / 2, h * 0.5, w * 0.22, h * 0.035, '#7a3c14');
      for (let i = 0; i < 16; i++) {
        ell(g, (w * (i + 0.5)) / 16, h * 0.9, w * 0.045, w * 0.045, i & 1 ? '#f0a01c' : '#e8641c');
        ell(g, (w * (i + 0.5)) / 16, h * 0.9, w * 0.02, w * 0.02, '#ffd23c');
      }
    } else if (k === 3) {
      /* the queen of the garden */ bar(g, 0, 0, w, h, '#f4e8d0');
      g.strokeStyle = '#3c7a3c';
      g.lineWidth = w * 0.02;
      for (const [a, b, c] of [
        [0.3, 0.4, '#c8283c'],
        [0.52, 0.28, '#e87a9c'],
        [0.72, 0.44, '#f0b03c'],
      ]) {
        g.beginPath();
        g.moveTo(w * 0.5, h);
        g.quadraticCurveTo(w * 0.5, h * 0.7, w * a, h * b);
        g.stroke();
        for (let i = 0; i < 9; i++) {
          const q = i * 2.4;
          ell(g, w * a + Math.cos(q) * w * 0.05, h * b + Math.sin(q) * w * 0.05, w * 0.06, w * 0.05, shadeC(c, (i % 3) * 0.14 - 0.1));
        }
      }
    } else if (k === 4) {
      /* the city by night */ g.fillStyle = V(g, '#0c1430', '#5a2c5a', 0, 0, 0, h * 0.75);
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 12; i++) {
        const X = (i * w) / 12,
          H = h * R.r(0.25, 0.58);
        bar(g, X, h * 0.75 - H, w / 12 - 1, H, '#14141c');
        for (let j = 0; j < 10; j++) if (R.b(0.6)) bar(g, X + 2 + R.i(0, 3) * 3, h * 0.75 - H + 4 + R() * (H - 8), 2, 2, '#ffd88a');
      }
      bar(g, 0, h * 0.75, w, h, '#101c34');
      for (let i = 0; i < 30; i++) bar(g, R() * w, h * R.r(0.77, 0.99), w * 0.03, 1, 'rgba(255,210,130,.6)');
    } else {
      /* grandfather, who founded the shop */ g.fillStyle = V(g, '#8a7a5a', '#3a3024', 0, 0, 0, h);
      g.fillRect(0, 0, w, h);
      poly(
        g,
        [
          [w * 0.1, h],
          [w * 0.18, h * 0.74],
          [w * 0.4, h * 0.64],
          [w * 0.6, h * 0.64],
          [w * 0.82, h * 0.74],
          [w * 0.9, h],
        ],
        '#2c2a2c',
      );
      poly(
        g,
        [
          [w * 0.42, h * 0.64],
          [w * 0.5, h * 0.82],
          [w * 0.58, h * 0.64],
        ],
        '#e8e0cc',
      );
      ell(g, w / 2, h * 0.44, w * 0.165, h * 0.2, '#8a6a48');
      poly(
        g,
        [
          [w * 0.32, h * 0.34],
          [w * 0.35, h * 0.2],
          [w * 0.65, h * 0.18],
          [w * 0.69, h * 0.33],
        ],
        '#1c1a1c',
      );
      ell(g, w * 0.5, h * 0.545, w * 0.09, h * 0.022, '#d8d0c0');
      for (const s of [-1, 1]) {
        g.strokeStyle = '#1c1814';
        g.lineWidth = 1.5;
        g.beginPath();
        g.arc(w * (0.5 + s * 0.07), h * 0.42, w * 0.048, 0, TAU);
        g.stroke();
      }
    }
    g.restore();
  };
  for (let i = 0; i < 6; i++)
    prn('pic' + i, 128, 96, P => {
      scene_(P, i, 0, 0, P.W, P.H);
    });
  for (let i = 0; i < 4; i++)
    prn('cal' + i, 96, 160, P => {
      const { g, W, H } = P;
      bar(g, 0, 0, W, H, '#f8f4e8');
      scene_(P, [2, 1, 0, 3][i], W * 0.04, H * 0.03, W * 0.92, H * 0.48);
      bar(g, 0, H * 0.52, W, H * 0.11, ['#a8201c', '#1c5cb0', '#1f7a44', '#7a2a6a'][i]);
      bText(P, ['जून JUNE', 'जुलै JULY', 'ऑगस्ट AUG', 'जून JUNE'][i], W / 2, H * 0.575, W * 0.8, H * 0.045, 'bal', '#fff');
      for (let r = 0; r < 5; r++)
        for (let c = 0; c < 7; c++) {
          const n = r * 7 + c + 1;
          if (n > 30) break;
          bText(P, '' + n, W * (0.1 + c * 0.134), H * (0.69 + r * 0.064), W * 0.1, H * 0.026, 'pop', c === 6 ? '#c8201c' : '#241a12');
        }
    });
  [
    'NO CREDIT|उधार बंद|c8201c ffffff',
    'FIXED PRICE|एकच भाव|1c4a9c ffffff',
    'NO SMOKING|धूम्रपान निषेध|ffffff c8201c',
    'CASH|रोख|1f7a3c ffffff',
    'SALE 50%|सेल|ffe000 c8201c',
    'WELCOME|सुस्वागतम्|7a1c4a ffd98a',
    'HOME DELIVERY|घरपोच|e8701c ffffff',
    'PLEASE WAIT|कृपया थांबा|e8f0f4 1c4a7a',
    'CCTV IS ON|कॅमेरा चालू आहे|f4d01c 1c1c1c',
    'NEW STOCK|नवा माल|c81c5a ffffff',
    'KEEP CLEAN|स्वच्छता राखा|2f9a5a ffffff',
    'PAY HERE|येथे पैसे द्या|2a2a34 ffd23c',
  ].forEach((s, i) =>
    prn('sgn' + i, 128, 64, P => {
      const { g, W, H } = P,
        [e, d, c] = s.split('|'),
        [a, b] = c.split(' ').map(q => '#' + q);
      bar(g, 0, 0, W, H, a);
      g.strokeStyle = b;
      g.lineWidth = 2;
      g.strokeRect(4, 4, W - 8, H - 8);
      bText(P, e, W / 2, H * 0.34, W * 0.82, H * 0.26, ['ant', 'arc', 'pop', 'bal'][i % 4], b);
      bText(P, d, W / 2, H * 0.7, W * 0.78, H * 0.2, 'bal', b);
    }),
  );
  prn('scan', 96, 128, P => {
    const { g, W, H, R } = P;
    bar(g, 0, 0, W, H, '#fff');
    bar(g, 0, 0, W, H * 0.2, '#4a2a8a');
    bText(P, 'SCAN & PAY', W / 2, H * 0.1, W * 0.84, H * 0.075, 'pop', '#fff');
    const n = 21,
      s = (W * 0.72) / n,
      x0 = W * 0.14,
      y0 = H * 0.25;
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const c = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
        if (
          c
            ? (() => {
                const a = x > 13 ? x - 14 : x,
                  b = y > 13 ? y - 14 : y;
                return a === 0 || a === 6 || b === 0 || b === 6 || (a > 1 && a < 5 && b > 1 && b < 5);
              })()
            : R.b(0.48)
        )
          bar(g, x0 + x * s, y0 + y * s, s + 0.4, s + 0.4, '#111');
      }
    bText(P, 'पैसे द्या', W / 2, H * 0.91, W * 0.6, H * 0.07, 'bal', '#4a2a8a');
  });
  /* the posters a trade hangs up: [headline, second, picture, colours] */
  const PST = [
    'RECHARGE HERE|रिचार्ज|phone|e83c2c ffe000',
    'FULL TALKTIME|फुल्ल टॉक|phone|1c6cc8 ffffff',
    'COLD! COLD!|थंडगार|glass|1c8ab0 ffe000',
    'HEALTHY HEART|निरोगी हृदय|steth|f4f8f8 c8283c',
    'WASH YOUR HANDS|हात धुवा|tooth|2f9a7a ffffff',
    'SMILE|हसा|tooth|8ad0f0 1c3c7a',
    'HAIR STYLES|हेअर स्टाईल|comb|2a2430 f0c04a',
    'LONAVALA ₹499|लोणावळा|bus|3c8a3c ffffff',
    'GOA BY BUS|गोवा|bus|f0a01c 7a1c3c',
    'STRONG BODY|बलवान|dumb|1c1c20 e8301c',
    'EASY LOAN|सुलभ कर्ज|coin|f4e8c0 1f5a34',
    'SAVE DAILY|रोज बचत|coin|7a1c2c ffd98a',
    'PURE GOLD|शुद्ध सोने|ring|5a0f1c f0c860',
    'SCHOOL IS OPEN|शाळा सुरू|book|ffe04a c8281c',
    'BEST STITCHING|उत्तम शिलाई|shears|2a4a6a f4ecd8',
    'FRESH TODAY|आज ताजे|loaf|f4e4c0 8a3c10',
  ];
  PST.forEach((s, i) =>
    prn('pst' + i, 96, 128, P => {
      const { g, W, H, R } = P,
        [e, d, ic, c] = s.split('|'),
        [a, b] = c.split(' ').map(q => '#' + q);
      g.fillStyle = V(g, shadeC(a, 0.12), shadeC(a, -0.18), 0, 0, 0, H);
      g.fillRect(0, 0, W, H);
      if (i & 1) {
        g.globalAlpha = 0.16;
        for (let j = 0; j < 14; j++) {
          const q = (j / 14) * TAU;
          poly(
            g,
            [
              [W / 2, H * 0.56],
              [W / 2 + Math.cos(q) * 140, H * 0.56 + Math.sin(q) * 140],
              [W / 2 + Math.cos(q + 0.22) * 140, H * 0.56 + Math.sin(q + 0.22) * 140],
            ],
            '#fff',
          );
        }
        g.globalAlpha = 1;
      } else ell(g, W / 2, H * 0.56, W * 0.36, W * 0.36, 'rgba(255,255,255,.88)');
      icon(g, ic, W / 2, H * 0.56, W * 0.28);
      bText(P, e, W / 2, H * 0.13, W * 0.88, H * 0.1, ['ant', 'arc', 'bit', 'pop'][i % 4], b);
      bText(P, d, W / 2, H * 0.27, W * 0.8, H * 0.065, 'bal', b);
      bar(g, 0, H * 0.87, W, H * 0.13, b);
      bText(P, '98' + R.i(100, 999) + ' ' + R.i(10000, 99999), W / 2, H * 0.935, W * 0.8, H * 0.05, 'pop', a);
    }),
  );
  /* what the television shows: four pictures the shader cuts between, pans and lets flicker */
  prn('tv0', 192, 128, P => {
    const { g, W, H, R } = P;
    /* cricket */ g.fillStyle = V(g, '#6ab0e0', '#c8e4f0', 0, 0, 0, H * 0.35);
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 900; i++) bar(g, R() * W, H * R.r(0.24, 0.4), 2, 2, R.p(['#e84a3c', '#f4d03c', '#fff', '#2a5ac0', '#3c3c44']));
    bar(g, 0, H * 0.4, W, H * 0.6, '#4a9a3c');
    poly(
      g,
      [
        [W * 0.42, H * 0.42],
        [W * 0.58, H * 0.42],
        [W * 0.72, H],
        [W * 0.28, H],
      ],
      '#d8c08a',
    );
    for (const [x, y, s, c] of [
      [0.47, 0.52, 0.11, '#f4f4f0'],
      [0.56, 0.84, 0.22, '#f4f4f0'],
      [0.2, 0.6, 0.1, '#2a5ac0'],
      [0.82, 0.56, 0.1, '#2a5ac0'],
      [0.4, 0.46, 0.08, '#2a5ac0'],
    ]) {
      bar(g, W * x - H * s * 0.16, H * (y - s * 0.5), H * s * 0.32, H * s, c);
      ell(g, W * x, H * (y - s * 0.64), H * s * 0.15, H * s * 0.17, '#8a5a34');
    }
    bar(g, 0, H * 0.9, W, H * 0.1, '#101c4a');
    bText(P, 'MUM 184-6  (18.4)', W * 0.34, H * 0.95, W * 0.6, H * 0.05, 'pop', '#fff');
  });
  prn('tv1', 192, 128, P => {
    const { g, W, H } = P;
    /* news */ g.fillStyle = V(g, '#0c2c5a', '#7a1c2c', 0, 0, W, H);
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 6; i++) bar(g, W * (0.52 + i * 0.08), H * 0.08, W * 0.06, H * (0.3 + (i % 3) * 0.1), 'rgba(255,255,255,.12)');
    poly(
      g,
      [
        [W * 0.1, H * 0.88],
        [W * 0.14, H * 0.6],
        [W * 0.25, H * 0.52],
        [W * 0.37, H * 0.6],
        [W * 0.41, H * 0.88],
      ],
      '#7a1c3c',
    );
    poly(
      g,
      [
        [W * 0.22, H * 0.54],
        [W * 0.255, H * 0.7],
        [W * 0.29, H * 0.54],
      ],
      '#f0e8dc',
    );
    ell(g, W * 0.255, H * 0.36, W * 0.062, H * 0.125, '#1a1210');
    ell(g, W * 0.255, H * 0.39, W * 0.048, H * 0.105, '#a87048');
    ell(g, W * 0.255, H * 0.285, W * 0.055, H * 0.045, '#1a1210');
    bar(g, 0, H * 0.78, W, H * 0.12, '#c8201c');
    bText(P, 'ताज्या बातम्या', W * 0.28, H * 0.84, W * 0.5, H * 0.07, 'bal', '#fff');
    bar(g, 0, H * 0.9, W, H * 0.1, '#f4f4f4');
    bText(P, 'RAIN ON THE WAY · TAKE UMBRELLA', W * 0.5, H * 0.95, W * 0.94, H * 0.045, 'pop', '#1c1c24');
  });
  prn('tv2', 192, 128, P => {
    const { g, W, H, R } = P;
    /* a song in the hills */ g.fillStyle = V(g, '#f0a8c8', '#8ac8f0', 0, 0, W, H);
    g.fillRect(0, 0, W, H);
    poly(
      g,
      [
        [0, H * 0.6],
        [W * 0.3, H * 0.36],
        [W * 0.6, H * 0.56],
        [W * 0.85, H * 0.32],
        [W, H * 0.5],
        [W, H],
        [0, H],
      ],
      '#4a9a5a',
    );
    for (let i = 0; i < 120; i++) ell(g, R() * W, H * R.r(0.64, 0.98), 2.4, 2.4, R.p(['#f4d03c', '#fff', '#e84a7a']));
    for (const [x, c, s] of [
      [0.42, '#e8283c', 1],
      [0.6, '#f4c43c', -1],
    ]) {
      poly(
        g,
        [
          [W * x - 10, H * 0.92],
          [W * x - 6, H * 0.56],
          [W * x + 6, H * 0.56],
          [W * x + 14, H * 0.92],
        ],
        c,
      );
      g.strokeStyle = '#a87048';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(W * x, H * 0.58);
      g.lineTo(W * x + s * 20, H * 0.4);
      g.stroke();
      ell(g, W * x, H * 0.47, 7, 9, '#a87048');
      ell(g, W * x, H * 0.42, 8, 6, '#1a1210');
    }
  });
  prn('tv3', 192, 128, P => {
    const { g, W, H, R } = P;
    /* a cartoon */ g.fillStyle = V(g, '#4ac0f0', '#d0f0ff', 0, 0, 0, H);
    g.fillRect(0, 0, W, H);
    bar(g, 0, H * 0.74, W, H, '#6ac84a');
    for (const x of [0.16, 0.78]) {
      bar(g, W * x - 4, H * 0.5, 8, H * 0.28, '#8a5a2c');
      ell(g, W * x, H * 0.44, 24, 20, '#3caa3c');
    }
    ell(g, W * 0.46, H * 0.6, 26, 24, '#f09a2c');
    ell(g, W * 0.6, H * 0.44, 18, 17, '#f09a2c');
    ell(g, W * 0.57, H * 0.3, 6, 8, '#f09a2c');
    ell(g, W * 0.64, H * 0.3, 6, 8, '#f09a2c');
    ell(g, W * 0.57, H * 0.42, 5, 6, '#fff');
    ell(g, W * 0.64, H * 0.42, 5, 6, '#fff');
    ell(g, W * 0.58, H * 0.43, 2, 3, '#111');
    ell(g, W * 0.65, H * 0.43, 2, 3, '#111');
    ell(g, W * 0.61, H * 0.5, 8, 3, '#7a2a14');
    for (let i = 0; i < 3; i++) ell(g, W * (0.2 + i * 0.3), H * 0.14, 16, 7, '#fff');
  });
  /* loose petals: only light and shadow on a clear ground, the colour comes from the flower */
  prn('ptl0', 256, 256, P => {
    const { g, W, H, R } = P;
    g.clearRect(0, 0, W, H);
    for (let i = 0; i < 620; i++) {
      const x = R() * W,
        y = R() * H,
        a = R() * TAU,
        l = 7 + R() * 7,
        k = i / 620;
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.fillStyle = `rgba(0,0,0,${(0.3 - k * 0.12).toFixed(3)})`;
      g.beginPath();
      g.ellipse(1.5, 2.2, l, l * 0.56, 0, 0, TAU);
      g.fill();
      g.fillStyle = `rgba(255,255,255,${(0.05 + R() * 0.22).toFixed(3)})`;
      g.beginPath();
      g.ellipse(0, 0, l * 0.94, l * 0.48, 0, 0, TAU);
      g.fill();
      g.restore();
    }
  });
  /* price digits, one row: 0-9 ₹ . / - k g , and the lined paper of an order pad */
  prn('dig', 512, 32, P => {
    const { g } = P;
    g.clearRect(0, 0, 512, 32);
    [...'0123456789₹./-kg'].forEach((c, i) =>
      bText(P, c, i * 32 + 16, c === '.' || c === '-' ? 18 : 16, 28, c === '.' ? 6 : c === '-' ? 5 : 21, 'pop', '#16120e'),
    );
  });
}
/* find each picture its place: tall ones first, in rows. Small ones start on multiples of 32 so that five mips stay clean */
function gtLayout() {
  const L = GT.L.slice().sort((a, b) => b.h - a.h || b.w - a.w),
    rows = [];
  let n = 0;
  const top = [];
  for (const c of L) {
    if (c.w === 512 && c.h === 512) {
      c.l = n++;
      c.x = c.y = 0;
      top.push(512);
      continue;
    }
    let r = rows.find(q => q.h === c.h && q.x + c.w <= 512);
    if (!r) {
      let l = -1;
      for (let i = 0; i < top.length; i++)
        if (top[i] + c.h <= 512) {
          l = i;
          break;
        }
      if (l < 0) {
        l = n++;
        top.push(0);
      }
      r = { l, y: top[l], h: c.h, x: 0 };
      top[l] += c.h;
      rows.push(r);
    }
    c.l = r.l;
    c.x = r.x;
    c.y = r.y;
    r.x += c.w;
  }
  GT.N = n;
  for (const c of L) {
    const e = c.w === 512 && c.h === 512 ? 0 : 0.6;
    c.u0 = (c.x + e) / 512;
    c.u1 = (c.x + c.w - e) / 512;
    c.v0 = (c.y + c.h - e) / 512;
    c.v1 = (c.y + e) / 512;
  }
}
gtLayout();
function gtTexture() {
  if (!BD.on || !renderer.state || typeof renderer.state.activeTexture !== 'function') return;
  const S = (GT.S = Q.level > 1 ? 512 : 256);
  GT.k = S / 512;
  GT.MAX = S === 512 ? 5 : 4;
  const t = (GT.tex = new THREE.DataArrayTexture(null, S, S, GT.N));
  t.format = THREE.RGBAFormat;
  t.type = THREE.UnsignedByteType;
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.anisotropy = 8;
  t.source.dataReady = false;
  t.needsUpdate = true;
  renderer.initTexture(t);
  const gl = renderer.getContext(),
    h = renderer.properties.get(t).__webglTexture;
  if (h) {
    renderer.state.activeTexture(gl.TEXTURE0);
    renderer.state.bindTexture(gl.TEXTURE_2D_ARRAY, h);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAX_LEVEL, GT.MAX);
  }
  GT.W = {};
}
/* paint one picture and send it with its smaller copies */
function gtPaint(c) {
  if (c.ok || !GT.tex || !signFonts.ok) return 0;
  const k = GT.k,
    w = c.w * k,
    h = c.h * k,
    id = w + 'x' + h;
  let L = GT.W[id];
  if (!L)
    L = GT.W[id] = Array.from({ length: GT.MAX + 1 }, (_, i) => {
      const q = cv(Math.max(1, w >> i), Math.max(1, h >> i)),
        g = q.getContext('2d', { willReadFrequently: true });
      g.imageSmoothingQuality = 'high';
      return { c: q, g };
    });
  const g = L[0].g;
  g.setTransform(k, 0, 0, k, 0, 0);
  g.clearRect(0, 0, c.w, c.h);
  g.save();
  g.beginPath();
  g.rect(0, 0, c.w, c.h);
  g.clip();
  let s = 7;
  for (const ch of c.id) s = (s * 31 + ch.charCodeAt(0)) | 0;
  try {
    c.fn({ g, m: null, W: c.w, H: c.h, R: RNG(Math.abs(s)) });
  } catch (e) {
    console.warn('print', c.id, e.message);
  }
  g.restore();
  g.setTransform(1, 0, 0, 1, 0, 0);
  const gl = renderer.getContext(),
    t = renderer.properties.get(GT.tex).__webglTexture;
  if (!t) return 0;
  for (let i = 1; i < L.length; i++) {
    L[i].g.clearRect(0, 0, L[i].c.width, L[i].c.height);
    L[i].g.drawImage(L[i - 1].c, 0, 0, L[i].c.width, L[i].c.height);
  }
  renderer.state.activeTexture(gl.TEXTURE0);
  renderer.state.bindTexture(gl.TEXTURE_2D_ARRAY, t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  for (let i = 0; i < L.length; i++)
    gl.texSubImage3D(
      gl.TEXTURE_2D_ARRAY,
      i,
      (c.x * k) >> i,
      (c.y * k) >> i,
      c.l,
      L[i].c.width,
      L[i].c.height,
      1,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      L[i].c,
    );
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  c.ok = 1;
  GT.done++;
  return 1;
}
