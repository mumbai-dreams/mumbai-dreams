/* ============================================================
   18lc  THE CASE BOARD. His father's tool board from Rathod Motors: teal paint, the white outlines of tools that were sold one by one, and where a tool is
         missing there now hangs a paper. Photographs, receipts, a piece of map, two handwritings, red wire from the fuse box.
         The player goes from card to card (mouse, keys, controller), reads, and may tie two of them together himself.
         His father's rule holds for papers too: nobody goes under a thing that stands on one stand. One source = one stand, two = it holds.
         A table of cards and a table of wires, no code per mission: CASEBOARD.card({...}), CASEBOARD.wire({...}) from any file, for any act.
           CASEBOARD.open()            from the garage (RATHOD.use.case), the phone (Work) or the journal; the game stands still meanwhile
           CASEBOARD.on()              true once it hangs there (M09)       CASEBOARD.ver   changes when the picture on the wall must be painted again
           CASEBOARD.paint(g, w, h)    the whole board as a picture, for the wall of the office and the journal
           CASEBOARD.live.add('M09')   cards of a mission that is still running
           CASEBOARD.ask = { txt, fn } a story wants something at the board itself; null gives it back
   ============================================================ */
const CASEBOARD = (() => {
  const L3 = (e, h, m) => [e, h, m],
    W = 1700,
    H = 1100,
    C = { W, H, cards: [], wires: [], live: new Set(), read: new Set(), up: false };
  const li = () => (typeof SUBS !== 'undefined' ? SUBS.li || 0 : 0),
    tx = L => (Array.isArray(L) ? L[li()] || L[0] : L || ''),
    dev = () => li() > 0,
    T_ = s => (typeof tr === 'function' ? tr(s) : s);
  const calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const did = id => (typeof campDone === 'function' && campDone(id)) || C.live.has(id),
    knows = id => CANON.knows(id) > 0;
  C.did = did;
  C.on = () => did('M09');
  const shown = c => {
      try {
        return !c.when || !!c.when(did, knows);
      } catch (e) {
        return false;
      }
    },
    tied = w => !!CANON.picked('wire.' + w.id),
    byId = id => C.cards.find(c => c.id === id);
  /* act 1 hangs on the first board; every act adds one more to the right of it */ const boards = () =>
    C.cards.reduce((n, c) => (shown(c) ? Math.max(n, c.act || 1) : n), 1);
  C.card = o => {
    C.cards.push(Object.assign({ act: 1, r: 0, fix: 'tape' }, o));
    return o;
  };
  C.wire = o => {
    C.wires.push(o);
    return o;
  };
  /* the ends that are still loose: both papers hang there, nobody has tied them */ C.loose = () =>
    C.wires.filter(w => {
      const a = byId(w.a),
        b = byId(w.b);
      return w.say && a && b && !tied(w) && shown(a) && shown(b);
    });
  /* the picture on the wall is old when a paper has come, a wire has been laid, or the language is another one */ let vN = 1,
    vS = '',
    vT = -9;
  const now_ = () => (typeof performance !== 'undefined' ? performance.now() : 0);
  C.fresh = () => {
    vT = -9;
  };
  Object.defineProperty(C, 'ver', {
    get() {
      const t = now_();
      if (t - vT > 700) {
        vT = t;
        const s =
          li() +
          ':' +
          C.cards
            .filter(shown)
            .map(c => c.id)
            .join() +
          ':' +
          C.wires
            .filter(w => w.say && tied(w))
            .map(w => w.id)
            .join();
        if (s !== vS) {
          vS = s;
          vN++;
        }
      }
      return vN;
    },
  });

  /* ---------- who says so. The names of the sources, as they are kept in the canon ---------- */
  C.SRC = {
    ledger: L3('the ledger', 'बही', 'वही'),
    receipt: L3('his receipt', 'उसकी रसीद', 'त्याची पावती'),
    baban: L3('Baban Pednekar', 'बबन पेडणेकर', 'बबन पेडणेकर'),
    lata: L3('Lata Gaikwad', 'लता गायकवाड', 'लता गायकवाड'),
    shutter: L3('the paper on the shutter', 'शटर पर लगा काग़ज़', 'शटरवरचा कागद'),
    savita: L3('Aai', 'आई', 'आई'),
    office: L3('the estates office', 'संपदा कार्यालय', 'मालमत्ता कार्यालय'),
    licence: L3('her licence', 'उसका लाइसेंस', 'तिचा परवाना'),
    board: L3('this board', 'यही बोर्ड', 'हाच फळा'),
    rustom: L3('Rustom', 'रुस्तम', 'रुस्तम'),
    imran: L3('Imran', 'इमरान', 'इम्रान'),
    pen: L3('the pen', 'क़लम', 'पेन'),
    chintu: L3('Chintu’s film', 'चिंटू की फ़िल्म', 'चिंटूची फिल्म'),
    rita: L3('Rita Lobo', 'रीटा लोबो', 'रिटा लोबो'),
    copy: L3('the spoiled copy', 'बिगड़ी हुई कॉपी', 'बिघडलेली कॉपी'),
    gawde: L3('Tukaram Gawde', 'तुकाराम गावड़े', 'तुकाराम गावडे'),
    order: L3('the order', 'आदेश', 'आदेश'),
    card: L3('the card under his photograph', 'तस्वीर के नीचे का कार्ड', 'फोटोखालचं कार्ड'),
    constable: L3('Constable Shinde', 'हवलदार शिंदे', 'हवालदार शिंदे'),
    slips: L3('the service slips', 'सर्विस की पर्चियाँ', 'सर्व्हिसच्या चिठ्ठ्या'),
    sir: L3('Kulkarni Sir', 'कुलकर्णी सर', 'कुलकर्णी सर'),
    sarin: L3('Mr Sarin', 'सरीन साहब', 'सरीन साहेब'),
    letter: L3('his letter', 'उसकी चिट्ठी', 'त्याचं पत्र'),
    kavya: L3('Kavya', 'काव्या', 'काव्या'),
    boxes: L3('the boxes', 'बक्से', 'खोकी'),
    philomena: L3('Philomena Lobo', 'फ़िलोमेना लोबो', 'फिलोमेना लोबो'),
    receipts: L3('the rent receipts', 'किराए की रसीदें', 'भाड्याच्या पावत्या'),
    post: L3('the postman', 'डाकिया', 'पोस्टमन'),
    wire: L3('my own wire', 'मेरा अपना तार', 'माझी स्वतःची तार'),
  };
  const STAND = [
    L3('Nothing under it yet.', 'नीचे अभी कुछ नहीं।', 'खाली अजून काहीच नाही.'),
    L3('One stand. Nobody goes under it yet.', 'एक स्टैंड। इसके नीचे अभी कोई नहीं जाएगा।', 'एकच स्टँड. याच्याखाली अजून कोणी जायचं नाही.'),
    L3('Two stands. It holds.', 'दो स्टैंड। टिकेगा।', 'दोन स्टँड. टिकेल.'),
  ];
  const RULE = {
    n: L3('Two stands, always', 'हमेशा दो स्टैंड', 'नेहमी दोन स्टँड'),
    t: L3(
      'Baba never went under a car that stood on one stand. With papers it is the same. One source is one stand. With two it holds.',
      'एक स्टैंड पर खड़ी गाड़ी के नीचे बाबा कभी नहीं गए। काग़ज़ का भी यही है। एक गवाह, एक स्टैंड। दो हों, तो टिकता है।',
      'एका स्टँडवर उभ्या असलेल्या गाडीखाली बाबा कधीच गेले नाहीत. कागदांचंही तसंच. एक साक्षीदार म्हणजे एक स्टँड. दोन असले, की टिकतं.',
    ),
  };
  /* two that do not belong together: he has something to say about it, and that is all that happens */
  const WRONG = [
      L3('No. That wire goes nowhere.', 'नहीं। ये तार कहीं नहीं जाता।', 'नाही. ही तार कुठेच जात नाही.'),
      L3('Both are made of paper. That is all they have in common.', 'दोनों काग़ज़ के हैं। बस इतना ही मेल है।', 'दोन्ही कागदाचे आहेत. एवढंच साम्य.'),
      L3(
        'If I tie everything to everything, I have a fishing net.',
        'सब कुछ सब से बाँध दिया, तो मछली का जाल बनेगा।',
        'सगळं सगळ्याला बांधलं, तर मासे धरायचं जाळं होईल.',
      ),
      L3(
        'Baba would say: take it out, before something burns.',
        'बाबा कहते: निकाल इसको, कुछ जल जाएगा।',
        'बाबा म्हणाले असते: काढ ते, काहीतरी जळेल.',
      ),
      L3(
        'One tea stain looks like another. That is not evidence.',
        'चाय के दाग़ सब एक जैसे होते हैं। ये सबूत नहीं है।',
        'चहाचे डाग सगळे सारखेच दिसतात. तो पुरावा नाही.',
      ),
      L3('It fits like a truck tyre on a scooter.', 'ऐसे बैठता है जैसे स्कूटर पे ट्रक का टायर।', 'स्कूटरला ट्रकचं टायर लावल्यासारखं.'),
      L3('I am tired. The wire is not to blame.', 'मैं थक गया हूँ। तार की कोई ग़लती नहीं।', 'मी थकलोय. तारेची चूक नाही.'),
      L3('Kavya would have laughed now.', 'काव्या होती तो अभी हँसती।', 'काव्या असती तर आत्ता हसली असती.'),
      L3('No current. Try another one.', 'करंट नहीं है। दूसरा देख।', 'करंट नाही. दुसरं बघ.'),
    ],
    SAME = L3('That is one and the same paper. Go to bed, Arjun.', 'ये एक ही काग़ज़ है। सो जा, अर्जुन।', 'हा एकच कागद आहे. झोप जा, अर्जुन.'),
    THERE = L3('That wire is there already.', 'ये तार पहले से लगा है।', 'ही तार आधीच लावलीय.');

  /* ============================================================ drawing. One unit = one millimetre of the real board ============================================================ */
  const F = {
    hand: (s, b) => `${b ? 700 : 400} ${s}px "Kalam","Comic Relief","Baloo 2",cursive`,
    type: (s, b) => `${b ? 700 : 400} ${s}px "Courier New",Courier,"Baloo 2",monospace`,
    sans: (s, b = 700) => `${b} ${s}px "Baloo 2",sans-serif`,
    head: s => `400 ${s}px "Yatra One",serif`,
    num: s => `700 ${s}px "Khand","Baloo 2",sans-serif`,
  };
  const INK = { baba: '#23407c', arjun: '#26221c', red: '#b3201a', violet: '#5b2f8a', grey: '#4a463e' };
  const shade = (g, w, h, a, b) => {
    const q = g.createLinearGradient(0, 0, w, h);
    q.addColorStop(0, a);
    q.addColorStop(1, b);
    g.fillStyle = q;
    g.fillRect(0, 0, w, h);
  };
  /* a sheet: grain, a little light from the upper left, folds, darker edges */
  function paper(g, w, h, col, R, o = {}) {
    g.fillStyle = col;
    g.fillRect(0, 0, w, h);
    const n = Math.min(900, ((w * h) / 70) | 0);
    for (let i = 0; i < n; i++) {
      g.fillStyle = R() < 0.5 ? 'rgba(96,66,28,.055)' : 'rgba(255,255,255,.09)';
      g.fillRect(R() * w, R() * h, 0.5 + R() * 2.4, 0.3 + R() * 0.7);
    }
    shade(g, w, h, 'rgba(255,255,255,.14)', 'rgba(70,46,16,.13)');
    for (const [v, p, k = 1] of o.fold || []) {
      const a = v ? w * p : h * p,
        q = v ? g.createLinearGradient(a - 5, 0, a + 5, 0) : g.createLinearGradient(0, a - 5, 0, a + 5);
      q.addColorStop(0, 'rgba(60,40,14,0)');
      q.addColorStop(0.48, `rgba(60,40,14,${0.2 * k})`);
      q.addColorStop(0.52, `rgba(255,255,255,${0.34 * k})`);
      q.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = q;
      v ? g.fillRect(a - 5, 0, 10, h) : g.fillRect(0, a - 5, w, 10);
    }
    g.strokeStyle = 'rgba(70,46,16,.22)';
    g.lineWidth = 0.8;
    g.strokeRect(0.4, 0.4, w - 0.8, h - 0.8);
  }
  /* the ring of a tea glass, never quite closed */
  function ring(g, x, y, r, R, a = 0.5) {
    g.save();
    g.translate(x, y);
    for (let k = 0; k < 7; k++) {
      g.strokeStyle = `rgba(112,66,24,${(a * (0.16 + R() * 0.34)).toFixed(3)})`;
      g.lineWidth = 0.5 + R() * 1.7;
      const s = R() * 6.28;
      g.beginPath();
      g.ellipse(R() * 0.8 - 0.4, R() * 0.8 - 0.4, r + R() * 1.4 - 0.7, r * (0.97 + R() * 0.05), 0, s, s + 3.2 + R() * 2.8);
      g.stroke();
    }
    g.fillStyle = `rgba(112,66,24,${(0.1 * a).toFixed(3)})`;
    g.beginPath();
    g.arc(0, 0, r, 0, 6.29);
    g.fill();
    g.beginPath();
    g.fillStyle = `rgba(112,66,24,${(0.42 * a).toFixed(3)})`;
    g.ellipse(r * 0.72, r * 0.75, 1.5, 3.4, 0.7, 0, 6.29);
    g.fill();
    g.restore();
  }
  /* a thumb with grease on it */
  function thumb(g, x, y, s, a, k = 0.3) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.strokeStyle = `rgba(34,28,20,${k})`;
    g.lineWidth = s * 0.055;
    for (let i = 0; i < 7; i++) {
      const q = 0.16 + i * 0.14;
      g.beginPath();
      g.ellipse(0, s * 0.1 * (1 - q), s * 0.52 * q, s * 0.78 * q, 0, i % 2 ? 0.3 : 3.6, i % 2 ? 5.7 : 9.2);
      g.stroke();
    }
    g.restore();
  }
  /* words by hand: every word a hair off the line. Gives back the height it ended at */
  function write(g, t, x, y, w, lh, font, col, o = {}) {
    g.font = font;
    g.fillStyle = col;
    g.textAlign = 'left';
    g.textBaseline = 'alphabetic';
    const R = RNG((o.seed || 1) * 977 + String(t).length),
      L = [];
    for (const par of String(t).split('\n')) {
      let cur = [];
      for (const q of par.split(' ')) {
        if (cur.length && g.measureText(cur.concat(q).join(' ')).width > w) {
          L.push(cur);
          cur = [];
        }
        cur.push(q);
      }
      L.push(cur);
    }
    const sp = g.measureText(' ').width,
      j = o.j ?? 0.55;
    for (const row of L) {
      const full = g.measureText(row.join(' ')).width;
      let X = o.al === 'center' ? x + (w - full) / 2 : o.al === 'right' ? x + w - full : x;
      const dy = j * (R() - 0.5);
      for (const q of row) {
        g.save();
        g.translate(X, y + dy + j * (R() - 0.5));
        if (j) g.rotate((R() - 0.5) * 0.012 * j);
        g.fillText(q, 0, 0);
        g.restore();
        X += g.measureText(q).width + sp;
      }
      y += lh;
    }
    return y;
  }
  /* typed or printed lines, squeezed rather than broken */ const put = (g, t, x, y, font, col, al = 'left', max) => {
    g.font = font;
    g.fillStyle = col;
    g.textAlign = al;
    g.textBaseline = 'alphabetic';
    max ? g.fillText(t, x, y, max) : g.fillText(t, x, y);
  };
  const rule = (g, x, y, w, col, lw = 0.8) => {
    g.strokeStyle = col;
    g.lineWidth = lw;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + w, y);
    g.stroke();
  };
  /* G. Kelkar. The nib of his pen is split: every stroke is two hair lines side by side */
  function sign(g, x, y, s, col = INK.violet) {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    g.strokeStyle = col;
    g.lineCap = g.lineJoin = 'round';
    for (const d of [0, 1.9]) {
      g.lineWidth = 0.62;
      g.beginPath();
      g.moveTo(12 + d, -16);
      g.bezierCurveTo(2 + d, -24, -7 + d, -8, 2 + d, -2);
      g.bezierCurveTo(9 + d, 2, 14 + d, -4, 13 + d, -10);
      g.lineTo(8 + d, -9);
      g.stroke();
      g.beginPath();
      g.moveTo(20 + d, 0);
      g.lineTo(20.6 + d, 0.4);
      g.moveTo(29 + d, -20);
      g.lineTo(27 + d, 2);
      g.moveTo(41 + d, -18);
      g.bezierCurveTo(34 + d, -10, 30 + d, -8, 28.5 + d, -8);
      g.bezierCurveTo(34 + d, -7, 37 + d, 1, 43 + d, 0);
      g.bezierCurveTo(48 + d, -1, 50 + d, -9, 46 + d, -8.5);
      g.bezierCurveTo(42 + d, -8, 44 + d, 1, 50 + d, 0);
      g.bezierCurveTo(54 + d, -4, 57 + d, -21, 55 + d, -19);
      g.bezierCurveTo(52 + d, -15, 53 + d, 1, 57 + d, 0);
      g.bezierCurveTo(60 + d, -2, 62 + d, -15, 62 + d, -17);
      g.bezierCurveTo(60 + d, -9, 60 + d, 0, 61 + d, 1);
      g.bezierCurveTo(63 + d, -5, 68 + d, -8, 66 + d, -5);
      g.bezierCurveTo(65 + d, -2, 70 + d, 2, 73 + d, -4);
      g.bezierCurveTo(76 + d, -9, 79 + d, -3, 77 + d, 0);
      g.bezierCurveTo(83 + d, -6, 96 + d, -7, 106 + d, -11);
      g.stroke();
      g.beginPath();
      g.moveTo(-3 + d, 7);
      g.bezierCurveTo(30 + d, 4, 66 + d, 8, 98 + d, 3);
      g.stroke();
    }
    g.restore();
  }
  C.sign = sign;
  /* a round stamp, pressed crooked */ function stamp(g, x, y, r, a, col, t, u) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.globalAlpha = 0.72;
    g.strokeStyle = col;
    g.lineWidth = r * 0.07;
    g.beginPath();
    g.arc(0, 0, r, 0.3, 6.1);
    g.stroke();
    g.lineWidth = r * 0.03;
    g.beginPath();
    g.arc(0, 0, r * 0.82, 0, 5.6);
    g.stroke();
    put(g, t, 0, r * 0.1, F.num(r * 0.42), col, 'center', r * 1.5);
    if (u) put(g, u, 0, r * 0.48, F.num(r * 0.26), col, 'center', r * 1.3);
    g.restore();
  }
  /* a photograph: white rim, glossy, its colours a little gone */ function photo(g, w, h, R, draw) {
    g.fillStyle = '#f1ece0';
    g.fillRect(0, 0, w, h);
    const m = w * 0.055;
    g.save();
    g.beginPath();
    g.rect(m, m, w - 2 * m, h - 2 * m);
    g.clip();
    g.translate(m, m);
    draw(g, w - 2 * m, h - 2 * m);
    g.restore();
    const q = g.createLinearGradient(0, 0, w, h);
    q.addColorStop(0.3, 'rgba(255,255,255,0)');
    q.addColorStop(0.42, 'rgba(255,255,255,.20)');
    q.addColorStop(0.5, 'rgba(255,255,255,.03)');
    q.addColorStop(1, 'rgba(60,40,10,.16)');
    g.fillStyle = q;
    g.fillRect(m, m, w - 2 * m, h - 2 * m);
    for (let i = 0; i < 90; i++) {
      g.fillStyle = R() < 0.5 ? 'rgba(255,255,255,.10)' : 'rgba(30,20,10,.10)';
      g.fillRect(m + R() * (w - 2 * m), m + R() * (h - 2 * m), 0.5 + R(), 0.5 + R());
    }
    g.strokeStyle = 'rgba(60,46,20,.30)';
    g.lineWidth = 0.7;
    g.strokeRect(0.4, 0.4, w - 0.8, h - 0.8);
  }
  /* a real picture fills its frame. up: which part of the height stays in sight, 0 = the upper edge */
  const cover = (g, im, w, h, up = 0.5) => {
    const a = im.naturalWidth || im.width || 1,
      b = im.naturalHeight || im.height || 1,
      k = Math.max(w / a, h / b);
    g.drawImage(im, (w - a * k) / 2, (h - b * k) * up, a * k, b * k);
  };
  C.pen = { paper, ring, thumb, write, put, rule, sign, stamp, photo, cover, F, INK };

  /* ---------- the tools that hung here. White outlines, painted by a man with a ruler and little patience for it ---------- */
  const tool = (g, k, s) => {
    g.beginPath();
    if (k === 'open') {
      g.moveTo(-9, 26);
      g.lineTo(-9, s - 30);
      g.bezierCurveTo(-26, s - 22, -28, s - 4, -17, s + 6);
      g.lineTo(-10, s - 10);
      g.lineTo(10, s - 10);
      g.lineTo(17, s + 6);
      g.bezierCurveTo(28, s - 4, 26, s - 22, 9, s - 30);
      g.lineTo(9, 26);
      g.bezierCurveTo(23, 19, 24, 5, 15, -4);
      g.lineTo(8, 9);
      g.lineTo(-8, 9);
      g.lineTo(-15, -4);
      g.bezierCurveTo(-24, 5, -23, 19, -9, 26);
    } else if (k === 'ring') {
      g.moveTo(-8, 28);
      g.lineTo(-8, s - 26);
      g.moveTo(8, 28);
      g.lineTo(8, s - 26);
      g.moveTo(20, 10);
      g.arc(0, 10, 20, 0, 6.29);
      g.moveTo(11, 10);
      g.arc(0, 10, 11, 0, 6.29);
      g.moveTo(24, s - 8);
      g.arc(0, s - 8, 24, 0, 6.29);
      g.moveTo(13, s - 8);
      g.arc(0, s - 8, 13, 0, 6.29);
    } else if (k === 'ham') {
      g.moveTo(-10, 44);
      g.lineTo(-13, s);
      g.lineTo(13, s);
      g.lineTo(10, 44);
      g.moveTo(-50, 8);
      g.lineTo(34, 8);
      g.lineTo(62, 18);
      g.lineTo(62, 30);
      g.lineTo(34, 42);
      g.lineTo(-50, 42);
      g.closePath();
    } else if (k === 'pli') {
      g.moveTo(-3, 0);
      g.bezierCurveTo(-16, 20, -18, 46, -8, 62);
      g.bezierCurveTo(-34, 96, -36, s - 40, -26, s);
      g.moveTo(3, 0);
      g.bezierCurveTo(16, 20, 18, 46, 8, 62);
      g.bezierCurveTo(34, 96, 36, s - 40, 26, s);
      g.moveTo(7, 60);
      g.arc(0, 60, 7, 0, 6.29);
    } else if (k === 'saw') {
      g.moveTo(-s / 2, 62);
      g.lineTo(-s / 2, 0);
      g.lineTo(s / 2, 0);
      g.lineTo(s / 2, 62);
      g.moveTo(-s / 2 - 8, 62);
      g.lineTo(s / 2 + 10, 62);
      g.moveTo(s / 2 + 4, 4);
      g.bezierCurveTo(s / 2 + 44, 6, s / 2 + 50, 60, s / 2 + 26, 84);
      g.lineTo(s / 2 + 8, 66);
    } else if (k === 'drv') {
      g.moveTo(-4, 0);
      g.lineTo(-4, s * 0.58);
      g.bezierCurveTo(-15, s * 0.6, -16, s * 0.66, -15, s * 0.74);
      g.lineTo(-13, s);
      g.lineTo(13, s);
      g.lineTo(15, s * 0.74);
      g.bezierCurveTo(16, s * 0.66, 15, s * 0.6, 4, s * 0.58);
      g.lineTo(4, 0);
      g.closePath();
    } else if (k === 'cla') {
      g.moveTo(-46, 0);
      g.lineTo(38, 0);
      g.lineTo(38, 22);
      g.lineTo(-24, 22);
      g.lineTo(-24, s - 22);
      g.lineTo(38, s - 22);
      g.lineTo(38, s);
      g.lineTo(-46, s);
      g.closePath();
      g.moveTo(26, s - 22);
      g.lineTo(26, s - 70);
    }
    g.stroke();
  };
  /* [kind, x, y, length, turned, number] */
  const TOOLS = [
    ['open', 96, 330, 250, 0.06, 7],
    ['ring', 176, 640, 230, -0.08, 9],
    ['open', 300, 700, 210, 0.05, 6],
    ['ham', 330, 380, 260, 0.1, 1],
    ['drv', 548, 90, 230, -0.05, 4],
    ['pli', 640, 660, 230, 0.08, 12],
    ['saw', 905, 70, 260, 0.02, 2],
    ['ring', 760, 330, 250, 0.07, 10],
    ['cla', 1080, 380, 200, -0.06, 14],
    ['drv', 1010, 700, 260, 0.1, 5],
    ['open', 1250, 650, 290, -0.07, 8],
    ['pli', 1390, 70, 220, 0.04, 11],
    ['ham', 1560, 420, 280, -0.12, 3],
    ['saw', 1420, 960, 220, -0.03, 13],
    ['ring', 860, 760, 260, 0.04, 15],
  ];
  function wood(g, act = 1) {
    const R = RNG(4100 + act * 7);
    g.fillStyle = '#2c5658';
    g.fillRect(0, 0, W, H);
    /* three planks, brushed lengthwise */ for (let i = 0; i < 3; i++) {
      const y = (i * H) / 3;
      g.fillStyle = ['rgba(16,40,44,.16)', 'rgba(120,170,166,.07)', 'rgba(16,40,44,.09)'][i];
      g.fillRect(0, y, W, H / 3);
      g.fillStyle = 'rgba(10,22,24,.55)';
      g.fillRect(0, y - 1.4, W, 2.4);
      g.fillStyle = 'rgba(190,220,214,.12)';
      g.fillRect(0, y + 1.2, W, 1.2);
    }
    for (let i = 0; i < 520; i++) {
      g.fillStyle = R() < 0.5 ? 'rgba(170,206,200,.045)' : 'rgba(8,26,30,.075)';
      g.fillRect(R() * W, R() * H, 40 + R() * 260, 0.7 + R() * 2.4);
    }
    /* rust under the nails, chips down to the wood */ for (let i = 0; i < 16; i++) {
      const x = R() * W,
        y = R() * H * 0.8,
        l = 20 + R() * 90,
        q = g.createLinearGradient(0, y, 0, y + l);
      q.addColorStop(0, 'rgba(120,56,22,.42)');
      q.addColorStop(1, 'rgba(120,56,22,0)');
      g.fillStyle = q;
      g.fillRect(x, y, 1.5 + R() * 4, l);
    }
    for (let i = 0; i < 46; i++) {
      const e = R(),
        x = e < 0.5 ? R() * W : R() < 0.5 ? R() * 22 : W - R() * 22,
        y = e < 0.5 ? (R() < 0.5 ? R() * 18 : H - R() * 18) : R() * H;
      g.fillStyle = R() < 0.6 ? '#8a6644' : '#a98258';
      g.beginPath();
      const s = 3 + R() * 13;
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * 6.28,
          q = s * (0.5 + R() * 0.7);
        k ? g.lineTo(x + Math.cos(a) * q * 1.5, y + Math.sin(a) * q * 0.7) : g.moveTo(x + q * 1.5, y);
      }
      g.closePath();
      g.fill();
    }
    if (act === 1) {
      g.lineJoin = 'round';
      for (const [k, x, y, s, a, n] of TOOLS) {
        g.save();
        g.translate(x, y);
        g.rotate(a);
        g.strokeStyle = 'rgba(233,230,218,.50)';
        g.lineWidth = 3.4;
        tool(g, k, s);
        put(g, String(n), 34, -8, F.num(26), 'rgba(233,230,218,.50)');
        g.restore();
      }
      put(
        g,
        ['EVERYTHING HAS ITS PLACE', 'हर चीज़ अपनी जगह', 'प्रत्येक वस्तू जागेवर'][li()],
        W - 34,
        H - 26,
        F.head(34),
        'rgba(233,230,218,.55)',
        'right',
      );
    }
    for (const [x, y] of [
      [16, 16],
      [W - 16, 16],
      [16, H - 16],
      [W - 16, H - 16],
      [W / 2, 14],
      [W / 2, H - 14],
    ]) {
      g.fillStyle = 'rgba(0,0,0,.35)';
      g.beginPath();
      g.arc(x + 1.5, y + 2, 7, 0, 6.29);
      g.fill();
      g.fillStyle = '#8f8a7c';
      g.beginPath();
      g.arc(x, y, 6.6, 0, 6.29);
      g.fill();
      g.strokeStyle = '#4b473d';
      g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(x - 4.4, y - 2.6);
      g.lineTo(x + 4.4, y + 2.6);
      g.stroke();
    }
  }
  /* what a card hangs by. x, y in the frame of the card, already turned with it */
  function fixing(g, c, w) {
    const R = RNG(c.id.length * 131 + c.id.charCodeAt(0)),
      t = (x, y, l, b, a, col) => {
        g.save();
        g.translate(x, y);
        g.rotate(a);
        g.fillStyle = 'rgba(0,0,0,.22)';
        g.fillRect(-l / 2 + 1, -b / 2 + 1.6, l, b);
        g.fillStyle = col;
        g.fillRect(-l / 2, -b / 2, l, b);
        g.fillStyle = 'rgba(255,255,255,.18)';
        g.fillRect(-l / 2, -b / 2 + 1, l, b * 0.22);
        g.fillStyle = 'rgba(0,0,0,.18)';
        for (const s of [-1, 1]) for (let i = 0; i < 4; i++) g.fillRect((s * l) / 2 - (s > 0 ? 1.6 : 0), -b / 2 + (i * b) / 4, 1.6, b / 8);
        g.restore();
      };
    if (c.fix === 'nail') {
      g.fillStyle = 'rgba(0,0,0,.34)';
      g.beginPath();
      g.ellipse(w / 2 + 4, 13, 6.5, 4.4, 0.5, 0, 6.29);
      g.fill();
      g.fillStyle = '#6f6a5e';
      g.beginPath();
      g.arc(w / 2, 9, 5.4, 0, 6.29);
      g.fill();
      g.fillStyle = '#c4beac';
      g.beginPath();
      g.arc(w / 2 - 1.5, 7.4, 2.1, 0, 6.29);
      g.fill();
    } else if (c.fix === 'clip') {
      g.fillStyle = 'rgba(0,0,0,.30)';
      g.fillRect(w / 2 - 19, -6, 42, 21);
      g.fillStyle = '#20211f';
      g.beginPath();
      g.moveTo(w / 2 - 21, 13);
      g.lineTo(w / 2 - 17, -9);
      g.lineTo(w / 2 + 17, -9);
      g.lineTo(w / 2 + 21, 13);
      g.closePath();
      g.fill();
      g.strokeStyle = '#b8b6ac';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(w / 2 - 9, -8);
      g.lineTo(w / 2 - 7, -24);
      g.lineTo(w / 2 + 7, -24);
      g.lineTo(w / 2 + 9, -8);
      g.stroke();
      g.fillStyle = 'rgba(255,255,255,.14)';
      g.fillRect(w / 2 - 16, -7, 32, 3);
    } else if (c.fix === 'peg') {
      g.fillStyle = 'rgba(0,0,0,.26)';
      g.fillRect(w / 2 - 4, -21, 14, 46);
      g.fillStyle = '#b98d56';
      g.fillRect(w / 2 - 7, -24, 14, 46);
      g.fillStyle = '#8f6a3c';
      g.fillRect(w / 2 - 7, -6, 14, 3);
      g.fillRect(w / 2 - 0.7, -24, 1.4, 46);
      g.strokeStyle = '#8d8d86';
      g.lineWidth = 1.8;
      g.strokeRect(w / 2 - 8.5, -2, 17, 5);
    } else {
      const col = c.tape || ['#191817', '#a92318', '#c99a14'][(R() * 3) | 0];
      t(w * 0.06, 5, 46, 13, -0.72 + R() * 0.16, col);
      t(w * 0.94, 5, 46, 13, 0.72 - R() * 0.16, col);
    }
  }
  /* pictures of the cards, made once in the size they are looked at */
  const BM = new Map();
  function face(c, k) {
    const key = c.id + '|' + k + '|' + li() + '|' + (c.rev ? c.rev() : ''),
      o = BM.get(key);
    if (o) return o;
    const [w, h] = c.s,
      v = document.createElement('canvas');
    v.width = Math.ceil(w * k);
    v.height = Math.ceil(h * k);
    const g = v.getContext('2d');
    g.scale(k, k);
    g.lineJoin = 'round';
    try {
      c.face(g, w, h, RNG(c.id.length * 97 + c.id.charCodeAt(1) * 13), li());
    } catch (e) {
      console.warn('case board ' + c.id, e.message);
      C.err = (C.err || 0) + 1;
    }
    BM.set(key, v);
    /* of the large ones only the last three are kept */ if (k > 2.7) {
      const L = [...BM.keys()].filter(q => +q.split('|')[1] > 2.7);
      while (L.length > 3) BM.delete(L.shift());
    }
    return v;
  }
  const cx = c => c.at[0] + ((c.act || 1) - 1) * W,
    cy = c => c.at[1],
    knot = c => {
      const a = (c.r || 0) / 57.3,
        y = -c.s[1] / 2 + (c.fix === 'clip' ? -20 : c.fix === 'peg' ? -14 : 9);
      return [cx(c) - Math.sin(a) * y, cy(c) + Math.cos(a) * y];
    };
  function drawCard(g, c, k, up = 0) {
    const [w, h] = c.s;
    g.save();
    g.translate(cx(c), cy(c));
    g.rotate(((c.r || 0) / 57.3) * (1 - up * 0.8));
    const s = 1 + up * 0.045;
    g.scale(s, s);
    const d = 4 + up * 9;
    if (!c.bare) {
      g.fillStyle = `rgba(4,12,14,${(0.34 - up * 0.12).toFixed(3)})`;
      g.fillRect(-w / 2 + d * 0.7, -h / 2 + d, w, h);
      g.fillStyle = `rgba(4,12,14,${(0.16 + up * 0.08).toFixed(3)})`;
      g.fillRect(-w / 2 + d * 1.5, -h / 2 + d * 1.9, w, h);
    }
    g.translate(-w / 2, -h / 2);
    g.drawImage(face(c, k), 0, 0, w, h);
    fixing(g, c, w);
    g.restore();
  }
  /* red wire: it hangs through a little, copper shows where it goes round the nail. t: how far it has been laid, 0 to 1 */
  function wireLine(g, a, b, sag, t = 1, o = {}) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      l = Math.hypot(dx, dy) || 1,
      q = [(a[0] + b[0]) / 2 + (o.side || 0), (a[1] + b[1]) / 2 + sag * Math.min(1, l / 420)],
      n = 26,
      P = [];
    for (let i = 0; i <= n * t + 0.001; i++) {
      const u = i / n;
      P.push([
        (1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * q[0] + u * u * b[0],
        (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * q[1] + u * u * b[1],
      ]);
    }
    const line = (ox, oy, w, c) => {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      P.forEach((p, i) => (i ? g.lineTo(p[0] + ox, p[1] + oy) : g.moveTo(p[0] + ox, p[1] + oy)));
      g.stroke();
    };
    g.lineCap = g.lineJoin = 'round';
    line(3.4, 7, 4.6, 'rgba(4,10,12,.30)');
    line(0, 0, 4.4, o.dead ? '#6e2a20' : '#a11a12');
    line(-0.7, -0.9, 1.5, o.dead ? '#94503e' : '#ea5a42');
    const curl = (p, s) => {
      g.strokeStyle = '#7a3f16';
      g.lineWidth = 2.6;
      g.beginPath();
      g.arc(p[0], p[1], 7.4, s, s + 5.2);
      g.stroke();
      g.strokeStyle = '#e39a54';
      g.lineWidth = 1.1;
      g.beginPath();
      g.arc(p[0], p[1], 7, s, s + 5.2);
      g.stroke();
    };
    curl(a, 0.4);
    if (t >= 1 && !o.free) curl(b, 2.4);
    return P;
  }
  /* what he understood, on the back of an old spare part label, tied to the wire */
  function slip(g, w, P, k = 1) {
    const t = tx(w.note || w.say),
      f = dev() ? 18.5 : 19.5,
      mw = w.lw || 196,
      lab = w.lab || [P[13][0], P[13][1] + 20];
    g.save();
    g.font = F.hand(f);
    let rows = 1,
      cur = '';
    for (const x of t.split(' ')) {
      if (cur && g.measureText(cur + ' ' + x).width > mw - 26) {
        rows++;
        cur = x;
      } else cur = cur ? cur + ' ' + x : x;
    }
    const h = 30 + rows * 22,
      X = lab[0] + (w.act ? (w.act - 1) * W : 0),
      Y = lab[1];
    let q = P[0],
      b = 1e9;
    for (const p of P) {
      const d = Math.hypot(p[0] - X, p[1] - Y);
      if (d < b) {
        b = d;
        q = p;
      }
    }
    g.globalAlpha = k;
    g.strokeStyle = 'rgba(4,12,14,.35)';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(q[0] + 2, q[1] + 5);
    g.lineTo(X + 3, Y + 15);
    g.stroke();
    g.strokeStyle = '#d8cfb4';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(q[0], q[1]);
    g.quadraticCurveTo((q[0] + X) / 2, Math.max(q[1], Y) + 8, X, Y + 11);
    g.stroke();
    g.translate(X, Y);
    g.rotate((w.r ?? -2) / 57.3);
    g.fillStyle = 'rgba(4,12,14,.30)';
    g.fillRect(-mw / 2 + 4, 6, mw, h);
    g.fillStyle = '#e8cf86';
    g.beginPath();
    g.moveTo(-mw / 2 + 14, 0);
    g.lineTo(mw / 2 - 14, 0);
    g.lineTo(mw / 2, 12);
    g.lineTo(mw / 2, h);
    g.lineTo(-mw / 2, h);
    g.lineTo(-mw / 2, 12);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(120,80,20,.16)';
    g.fillRect(-mw / 2, h - 6, mw, 6);
    g.strokeStyle = '#a5562a';
    g.lineWidth = 2.8;
    g.beginPath();
    g.arc(0, 11, 4.6, 0, 6.29);
    g.stroke();
    write(g, t, -mw / 2 + 14, 35, mw - 26, 22, F.hand(f), INK.arjun, { seed: w.id.length });
    g.restore();
  }
  /* under a piece of evidence stands what it stands on: a red axle stand for every source, the missing one only chalked */
  const lead = c => c.ev && C.cards.find(q => q.ev === c.ev && shown(q)) === c;
  function stands(g, c) {
    if (!lead(c)) return;
    const n = Math.min(2, CANON.sources(c.ev).length),
      [w, h] = c.s,
      one = (x, on) => {
        g.save();
        g.translate(x, h / 2 + 3);
        g.scale(0.62, 0.62);
        g.lineJoin = 'round';
        g.lineWidth = 2.6;
        const body = () => {
          g.beginPath();
          g.moveTo(-10, 0);
          g.lineTo(10, 0);
          g.lineTo(10, 6);
          g.lineTo(4, 6);
          g.lineTo(5, 20);
          g.lineTo(9, 28);
          g.lineTo(18, 54);
          g.lineTo(11, 54);
          g.lineTo(4, 36);
          g.lineTo(-4, 36);
          g.lineTo(-11, 54);
          g.lineTo(-18, 54);
          g.lineTo(-9, 28);
          g.lineTo(-5, 20);
          g.lineTo(-4, 6);
          g.lineTo(-10, 6);
          g.closePath();
        };
        if (on) {
          g.save();
          g.translate(3, 4);
          body();
          g.fillStyle = 'rgba(4,12,14,.4)';
          g.fill();
          g.restore();
          body();
          g.fillStyle = '#b3341e';
          g.fill();
          g.strokeStyle = '#5a170b';
          g.stroke();
          g.fillStyle = 'rgba(255,190,160,.35)';
          g.fillRect(-9, 1, 18, 2);
        } else {
          body();
          g.setLineDash([5, 5]);
          g.strokeStyle = 'rgba(240,234,214,.62)';
          g.stroke();
          g.setLineDash([]);
        }
        g.restore();
      };
    g.save();
    g.translate(cx(c), cy(c));
    g.rotate((c.r || 0) / 57.3);
    one(w / 2 - 40, n > 0);
    one(w / 2 - 14, n > 1);
    g.restore();
  }
  /* the whole of one board as a picture, for the wall and the journal */
  C.paint = (g, w, h, act) => {
    const B = act || boards(),
      s = Math.min(w / W, h / H),
      S = C.cards.filter(c => shown(c) && c.act === B);
    g.save();
    g.fillStyle = '#1b3436';
    g.fillRect(0, 0, w, h);
    g.translate((w - W * s) / 2, (h - H * s) / 2);
    g.scale(s, s);
    g.save();
    g.beginPath();
    g.rect(0, 0, W, H);
    g.clip();
    wood(g, B);
    g.restore();
    g.translate(-(B - 1) * W, 0);
    const k = Math.max(0.6, Math.min(2, s * 1.5));
    for (const c of S) stands(g, c);
    for (const c of S) drawCard(g, c, k);
    for (const w of C.wires) {
      const a = byId(w.a),
        b = byId(w.b);
      if (!a || !b || !S.includes(a) || !S.includes(b) || (w.say && !tied(w))) continue;
      const q = wireLine(g, knot(a), knot(b), w.sag ?? 46, 1, w);
      if (w.say) slip(g, w, q);
    }
    g.restore();
    if (!V.on) BM.clear();
  };

  /* ============================================================ on the screen ============================================================ */
  const V = {
    on: false,
    sel: null,
    from: null,
    end: null,
    x: W / 2,
    y: H / 2,
    z: 0.5,
    tx: W / 2,
    ty: H / 2,
    tz: 0.5,
    w: 1,
    h: 1,
    dpr: 1,
    t: 0,
    dirty: true,
    fall: null,
    lay: null,
    say: 0,
    drag: null,
    zoom: 1,
    was: false,
    mouse: false,
    lift: new Map(),
    rep: 0,
    bg: null,
    el: null,
  };
  C.V = V;
  const CSS = `#case{z-index:8;background:#0d0a07;overflow:hidden}#case.r3{background:none}#case canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab;outline:0}#case.r3 canvas{opacity:0}#case .fit{position:absolute;inset:0;zoom:calc(var(--ui)*var(--tx));pointer-events:none}
#case .hd{position:absolute;left:30px;top:20px;display:flex;align-items:baseline;gap:18px;text-shadow:0 1px 14px #000c}#case .hd h2{font:400 34px/1.1 Anton,"Barlow Condensed","Baloo 2",sans-serif;letter-spacing:.035em;text-transform:uppercase;color:#f6f0e2;margin:0}#case .hd span{font:600 19px/1.2 "Barlow Condensed","Baloo 2",sans-serif;letter-spacing:.02em;color:#ffcf7a}#case .hd span:empty{display:none}
#case .rd{position:absolute;right:0;top:0;bottom:0;width:352px;overflow-y:auto;scrollbar-width:thin;color:#f3ecdc;padding:84px 30px 70px 34px;box-sizing:border-box;background:linear-gradient(90deg,#0d0a0700,#0d0a07d9 22%,#0d0a07f2);pointer-events:auto;display:flex;flex-direction:column;justify-content:center}#case .rd h3{font:600 31px/1.08 "Barlow Condensed","Baloo 2",sans-serif;margin:0 0 12px;color:#fff}#case .rd p{margin:0 0 16px;font-size:18px;line-height:1.5;font-weight:500}#case .rd ul{list-style:none;margin:0 0 14px;padding:0}#case .rd li{font:500 18px/1.38 "Barlow Condensed","Baloo 2",sans-serif;letter-spacing:.01em;color:#ffb39e;padding-left:18px;position:relative;margin-bottom:8px}#case .rd li::before{content:'';position:absolute;left:0;top:.62em;width:10px;height:2px;background:#d8392a}#case .rd .st{border-top:1px solid #ffffff2e;padding-top:13px;display:grid;gap:4px}#case .rd .st b{font:600 19px/1.25 "Barlow Condensed","Baloo 2",sans-serif;letter-spacing:.02em}#case .rd .st i{font-style:normal;font-size:15px;line-height:1.4;color:#cfc3aa}#case .rd .st i:empty,#case .rd .st b:empty{display:none}
#case .sy{position:absolute;left:26px;right:396px;bottom:62px;text-align:center;font-size:21px;line-height:1.4;opacity:0;transition:opacity .2s}#case .sy.on{opacity:1}#case .sy b{display:block;font:600 16px/1.3 "Barlow Condensed","Baloo 2",sans-serif;letter-spacing:.06em;color:#ffcf7a;text-shadow:0 1px 3px #000}#case .sy span{background:#0b0a08d9;padding:2px 12px 0;box-decoration-break:clone;-webkit-box-decoration-break:clone}
#case .ft{position:absolute;left:0;right:374px;bottom:16px;display:flex;justify-content:center;gap:24px;font:600 16px/1.2 "Barlow Condensed","Baloo 2",sans-serif;letter-spacing:.03em;color:#f3ecdc;text-shadow:0 1px 3px #000,0 0 8px #000}#case .ft span{display:flex;gap:7px;align-items:center;white-space:nowrap}#case .ft span[data-a]{pointer-events:auto;cursor:pointer}body.cb_ #subs{visibility:hidden}@media(prefers-reduced-motion:reduce){#case .sy{transition:none}}`;
  function build() {
    if (V.el) return;
    const s = document.createElement('style');
    s.textContent = CSS;
    document.head.appendChild(s);
    const d = document.createElement('div');
    d.id = 'case';
    d.className = 'scr';
    d.setAttribute('role', 'dialog');
    d.innerHTML =
      '<canvas tabindex="-1"></canvas><div class="fit"><div class="hd"><h2></h2><span></span></div><aside class="rd" role="status"><h3></h3><p></p><ul></ul><div class="st"></div></aside><div class="sy" role="status"><b></b><span></span></div><div class="ft"></div></div>';
    document.body.appendChild(d);
    V.el = d;
    V.cv = d.querySelector('canvas');
    V.ti = d.querySelector('.hd h2');
    V.lo = d.querySelector('.hd span');
    V.rd = d.querySelector('.rd');
    V.sy = d.querySelector('.sy');
    V.ft = d.querySelector('.ft');
    mouse();
  }
  const size = () => {
    V.dpr = Math.min(2, window.devicePixelRatio || 1);
    V.w = window.innerWidth || 1280;
    V.h = window.innerHeight || 720;
    V.cv.width = Math.round(V.w * V.dpr);
    V.cv.height = Math.round(V.h * V.dpr);
    V.bg = null;
    V.dirty = true;
  };
  /* the paper on the right keeps its own place, the board has the rest */ const side = () =>
      Math.min(V.w * 0.4, 374 * (typeof uiScale === 'number' ? uiScale : 1)),
    fitZ = () => Math.min((V.w - side() - 44) / W, (V.h - 118) / H),
    ox = () => (V.w - side()) / 2,
    oy = () => V.h / 2 + 4;
  function aim(jump) {
    const c = V.sel,
      f = fitZ();
    if (!c || (V.zoom < 1.05 && V.mouse)) {
      V.tz = f;
      V.tx = Math.max(W / 2, Math.min((boards() - 0.5) * W, c ? cx(c) : V.tx));
      if (boards() === 1) V.tx = W / 2;
      V.ty = H / 2;
    } else {
      const z = Math.min(f * 1.85, (V.h - 150) / (c.s[1] * 1.45), (V.w - side()) / (c.s[0] * 1.7)) * Math.max(1, V.zoom);
      V.tz = Math.max(f, z);
      V.tx = cx(c);
      V.ty = cy(c);
    }
    if (jump || calm()) {
      V.x = V.tx;
      V.y = V.ty;
      V.z = V.tz;
    }
    V.dirty = true;
  }
  const seen = c => {
    if (C.read.has(c.id)) return;
    C.read.add(c.id);
    if (typeof saveSoon === 'function') saveSoon();
  };
  function pick(c, o = {}) {
    if (V.sel === c && !o.again) return;
    const was = V.sel;
    V.sel = c;
    if (c) {
      seen(c);
      if (!o.quiet && c !== was && typeof SND !== 'undefined') SND.ui(0);
    }
    if (!o.still) aim();
    tell();
  }
  function tell() {
    const c = V.sel || RULE,
      r = V.rd;
    if (!V.el) return;
    V.ti.textContent = T_('Case board');
    V.el.setAttribute('aria-label', T_('Case board'));
    const n = C.loose().length;
    V.lo.textContent = n ? (n === 1 ? T_('One loose end') : T_('Loose ends') + ': ' + n) : '';
    r.children[0].textContent = tx(c.n);
    r.children[1].textContent = tx(c.t);
    const e = c.ev,
      q = r.children[3],
      u = r.children[2];
    u.innerHTML = '';
    if (V.sel)
      for (const w of C.wires)
        if (w.note && tied(w) && (w.a === V.sel.id || w.b === V.sel.id)) {
          const l = document.createElement('li');
          l.textContent = tx(w.note);
          u.appendChild(l);
        }
    q.style.display = e || c === RULE ? '' : 'none';
    if (c === RULE) {
      q.innerHTML = '<b></b><i></i>';
      const E = CANON.evidence(),
        t = E.filter(k => CANON.knows(k) > 1).length;
      q.children[0].textContent = E.length ? T_('Holds') + ': ' + t + ' / ' + E.length : '';
    } else if (e) {
      const S = CANON.sources(e);
      q.innerHTML = '<b></b><i></i>';
      q.children[0].textContent = tx(STAND[Math.min(2, S.length)]);
      q.children[1].textContent = S.map(s => tx(C.SRC[s] || s)).join('  ·  ');
    }
    r.scrollTop = 0;
    foot();
    V.dirty = true;
  }
  const foot = () => {
    const p = typeof PAD !== 'undefined' && PAD.on,
      b = i => btnIcon(i),
      k = t => `<kbd>${esc(t)}</kbd>`,
      h = (a, g, t) => `<span${a ? ` data-a="${a}"` : ''}>${g} ${esc(T_(t))}</span>`;
    V.ft.innerHTML =
      h('', p ? b('L') : k('↑ ↓ ← →'), 'Walk along') +
      (V.sel
        ? h(
            'tie',
            p ? b(0) : k(typeof keyName === 'function' ? keyName(keyOut('KeyE')) : 'E'),
            V.from ? 'Tie it here' : 'Take the red wire',
          )
        : '') +
      h('near', p ? b(4) + b(5) : k('+ −'), 'Closer') +
      h('back', p ? b(1) : k('Esc'), V.from ? 'Let it go' : 'Close');
  };
  /* what he says about it stands at the foot for as long as it takes to read */ const speak = L => {
    const t = tx(L),
      e = V.sy;
    e.children[0].textContent = CAST.raghu.name[li()];
    e.children[1].textContent = t;
    e.classList.add('on');
    V.say = Math.max(2.4, t.length / 15 + 1);
    C.last = L[0];
    try {
      if (typeof AUD !== 'undefined' && AUD.C && AUD.C.state === 'running') SUBS.voice(CAST.raghu, SUBS.plan('raghu', L), {});
    } catch (q) {}
  };
  /* ---------- the wire in his hand ---------- */
  function tie() {
    const c = V.sel;
    if (!c || V.lay) return;
    if (!V.from) {
      V.from = c;
      V.end = knot(c);
      if (typeof SFX === 'function') SFX('clink');
      foot();
      V.dirty = true;
      return;
    }
    const a = V.from;
    V.from = null;
    V.dirty = true;
    if (a === c) {
      speak(SAME);
      foot();
      return;
    }
    const w = C.wires.find(q => (q.a === a.id && q.b === c.id) || (q.b === a.id && q.a === c.id));
    if (w && (!w.say || tied(w))) {
      drop(a);
      speak(THERE);
      foot();
      return;
    }
    if (!w) {
      drop(a);
      C.wrong = (C.wrong || 0) + 1;
      speak(WRONG[(C.wrong * 4 + a.id.length) % WRONG.length]);
      if (typeof SND !== 'undefined') SND.thud(0.2);
      foot();
      return;
    }
    CANON.pick('wire.' + w.id, 1);
    if (w.gives) CANON.know(w.gives, 'wire');
    V.lay = { w, t: 0, a: knot(byId(w.a)), b: knot(byId(w.b)) };
    if (typeof SFX === 'function') SFX('clink');
    speak(w.say);
    C.fresh();
    if (typeof saveSoon === 'function') saveSoon();
    tell();
    if (C.onTie) C.onTie(w);
  }
  const drop = a => {
    V.fall = { a: knot(a), b: (V.end || knot(a)).slice(), t: 0 };
  };
  function back() {
    if (V.from) {
      drop(V.from);
      V.from = null;
      foot();
      V.dirty = true;
      return true;
    }
    if (V.zoom > 1.05) {
      V.zoom = 1;
      aim();
      return true;
    }
    C.close();
    return true;
  }
  /* the nearest paper in that direction */
  function walk(dx, dy) {
    const L = C.cards.filter(shown);
    V.mouse = false;
    if (!V.sel) {
      let b = 1e9,
        f = null;
      for (const c of L) {
        const d = Math.hypot(cx(c) - V.tx, cy(c) - V.ty);
        if (d < b) {
          b = d;
          f = c;
        }
      }
      pick(f);
      return;
    }
    const c = V.sel;
    let b = 1e9,
      f = null;
    for (const q of L) {
      if (q === c) continue;
      const x = cx(q) - cx(c),
        y = cy(q) - cy(c),
        al = x * dx + y * dy,
        ac = Math.abs(x * dy) + Math.abs(y * dx);
      if (al < 30) continue;
      const k = al + ac * 1.7;
      if (k < b) {
        b = k;
        f = q;
      }
    }
    if (f) pick(f);
  }
  const near = k => {
    V.zoom = Math.max(1, Math.min(2.6, V.zoom * k));
    aim();
  };
  const nav = {
    key(c) {
      const d = {
        ArrowUp: [0, -1],
        KeyW: [0, -1],
        ArrowDown: [0, 1],
        KeyS: [0, 1],
        ArrowLeft: [-1, 0],
        KeyA: [-1, 0],
        ArrowRight: [1, 0],
        KeyD: [1, 0],
      }[c];
      if (d) walk(...d);
      else if (c === 'KeyE' || c === 'Enter' || c === 'NumpadEnter' || c === 'Space') {
        V.mouse = false;
        V.sel ? tie() : walk(1, 0);
      } else if (c === 'Equal' || c === 'NumpadAdd' || c === 'BracketRight' || c === 'KeyR') near(1.3);
      else if (c === 'Minus' || c === 'NumpadSubtract' || c === 'Slash' || c === 'KeyF') near(1 / 1.3);
      else if (c === 'Escape' || c === 'Backspace' || c === 'KeyQ') back();
      else if (c === 'Tab') {
        const L = C.cards.filter(shown),
          i = L.indexOf(V.sel);
        V.mouse = false;
        pick(L[(i + 1) % L.length]);
      }
      return true;
    },
    pad(dt) {
      const h = PAD.hit;
      let dx = 0,
        dy = 0;
      V.mouse = false;
      if (h[1] || h[9]) {
        back();
        return;
      }
      if (h[0] || h[2]) {
        V.sel ? tie() : walk(1, 0);
        return;
      }
      if (h[5]) near(1.3);
      if (h[4]) near(1 / 1.3);
      if (h[12]) dy = -1;
      else if (h[13]) dy = 1;
      else if (h[14]) dx = -1;
      else if (h[15]) dx = 1;
      else {
        const x = PAD.lx,
          y = PAD.ly,
          m = Math.max(Math.abs(x), Math.abs(y));
        if (m < 0.5) {
          V.rep = 0;
          V.held = false;
        } else if ((V.rep -= dt) <= 0) {
          V.rep = V.held ? 0.22 : 0.38;
          V.held = true;
          if (Math.abs(x) > Math.abs(y)) dx = Math.sign(x);
          else dy = Math.sign(y);
        }
      }
      if (dx || dy) walk(dx, dy);
      if (Math.abs(PAD.rx) + Math.abs(PAD.ry) > 0.3) {
        V.tx += (PAD.rx * 700 * dt) / V.z;
        V.ty += (PAD.ry * 700 * dt) / V.z;
        V.dirty = true;
      }
    },
  };
  /* ---------- the mouse: point at a paper to read it, click to come closer, press on one and draw the wire to another, wheel to and fro ---------- */
  const toB = (px, py) => (V.r3 && C.r3.at(px, py)) || [(px - ox()) / V.z + V.x, (py - oy()) / V.z + V.y],
    hit = (px, py) => {
      const [x, y] = toB(px, py),
        L = C.cards.filter(shown);
      for (let i = L.length - 1; i >= 0; i--) {
        const c = L[i],
          a = -(c.r || 0) / 57.3,
          dx = x - cx(c),
          dy = y - cy(c),
          u = dx * Math.cos(a) - dy * Math.sin(a),
          v = dx * Math.sin(a) + dy * Math.cos(a);
        if (Math.abs(u) < c.s[0] / 2 + 4 && Math.abs(v) < c.s[1] / 2 + 10) return c;
      }
      return null;
    };
  function mouse() {
    const e = V.cv,
      at = q => [q.clientX, q.clientY];
    e.addEventListener('pointermove', q => {
      const [x, y] = at(q),
        D = V.drag;
      if (V.px !== undefined && Math.hypot(x - V.px, y - V.py) < 1) return;
      V.px = x;
      V.py = y;
      V.mouse = true;
      if (V.from) {
        V.end = toB(x, y);
        V.dirty = true;
      }
      if (D) {
        if (Math.hypot(x - D.x, y - D.y) > 7) D.far = true;
        if (D.c) {
          if (D.far && !V.from && !V.lay) {
            V.from = D.c;
            V.end = toB(x, y);
            foot();
            if (typeof SFX === 'function') SFX('clink');
          }
        } else {
          V.tx = D.tx - (x - D.x) / V.z;
          V.ty = D.ty - (y - D.y) / V.z;
          V.x = V.tx;
          V.y = V.ty;
          V.dirty = true;
        }
      }
      const c = hit(x, y);
      e.style.cursor = c ? 'pointer' : D ? 'grabbing' : 'grab';
      if (c && c !== V.sel && (!D || V.from)) pick(c, { still: true });
    });
    e.addEventListener('pointerdown', q => {
      if (q.button) return;
      const [x, y] = at(q),
        c = hit(x, y);
      V.mouse = true;
      V.drag = { x, y, tx: V.tx, ty: V.ty, c };
      try {
        e.setPointerCapture(q.pointerId);
      } catch (_) {}
    });
    e.addEventListener('pointerup', q => {
      const D = V.drag;
      V.drag = null;
      if (!D) return;
      const [x, y] = at(q),
        c = hit(x, y);
      if (V.from) {
        if (c && (c !== V.from || !D.far)) {
          pick(c, { still: true, quiet: true });
          tie();
        } else {
          drop(V.from);
          V.from = null;
          foot();
          V.dirty = true;
        }
        return;
      }
      if (c && !D.far) {
        V.zoom = V.zoom > 1.05 && V.sel === c && Math.abs(V.x - cx(c)) < 60 ? 1 : 1.12;
        pick(c, { again: true, quiet: true });
      } else if (!c && !D.far) {
        V.zoom = 1;
        aim();
      }
    });
    e.addEventListener('pointercancel', () => {
      V.drag = null;
    });
    e.addEventListener(
      'wheel',
      q => {
        const [bx, by] = toB(...at(q)),
          f = fitZ(),
          z = Math.max(f, Math.min(f * 4.4, V.tz * Math.exp(-q.deltaY * 0.0011)));
        V.mouse = true;
        V.tx = bx + ((V.tx - bx) * V.tz) / z;
        V.ty = by + ((V.ty - by) * V.tz) / z;
        V.tz = z;
        V.zoom = z <= f * 1.01 ? 1 : Math.max(1.06, Math.min(2.6, z / f / 1.6));
        if (V.zoom === 1) aim();
        V.dirty = true;
      },
      { passive: true },
    );
    e.addEventListener('contextmenu', q => {
      q.preventDefault();
      back();
    });
    V.ft.addEventListener('click', q => {
      const a = q.target.closest && q.target.closest('[data-a]');
      if (a) (({ tie, back, near: () => near(V.zoom > 2 ? 0.4 : 1.35) })[a.dataset.a] || (() => {}))();
    });
  }
  /* ---------- the picture ---------- */
  function draw() {
    const g = V.cv.getContext('2d'),
      k = V.dpr,
      S = C.cards.filter(shown),
      B = boards(),
      f = fitZ() * k,
      bs = Math.min(1.3, Math.max(0.6, f * 1.2)),
      res = Math.max(0.8, Math.min(2.6, +(f * 1.35).toFixed(2))),
      q = V.z * k,
      big = q > res * 1.25 ? Math.max(2.8, Math.min(5, Math.ceil(V.tz * k * 1.05))) : res;
    if (!V.bg || V.bg.B !== B || V.bg.li !== li()) {
      const v = document.createElement('canvas');
      v.width = Math.ceil(W * B * bs);
      v.height = Math.ceil(H * bs);
      const q = v.getContext('2d');
      q.scale(bs, bs);
      for (let i = 1; i <= B; i++) {
        q.save();
        q.translate((i - 1) * W, 0);
        q.beginPath();
        q.rect(0, 0, W, H);
        q.clip();
        wood(q, i);
        q.restore();
      }
      V.bg = { v, B, li: li() };
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#0f1f21';
    g.fillRect(0, 0, V.cv.width, V.cv.height);
    g.setTransform(q, 0, 0, q, (ox() - V.x * V.z) * k, (oy() - V.y * V.z) * k);
    g.fillStyle = 'rgba(0,0,0,.5)';
    g.fillRect(-14, 10, W * B + 40, H + 26);
    g.drawImage(V.bg.v, 0, 0, W * B, H);
    g.strokeStyle = '#4a3422';
    g.lineWidth = 16;
    g.strokeRect(-6, -6, W * B + 12, H + 12);
    g.strokeStyle = 'rgba(255,220,160,.14)';
    g.lineWidth = 2;
    g.strokeRect(-12, -12, W * B + 24, H + 24);
    const loose = new Set();
    for (const w of C.loose()) {
      loose.add(w.a);
      loose.add(w.b);
    }
    for (const c of S) stands(g, c);
    for (const c of S)
      if (c !== V.sel) {
        drawCard(g, c, res, V.lift.get(c.id) || 0);
        mark(g, c, loose.has(c.id));
      }
    for (const w of C.wires) {
      const a = byId(w.a),
        b = byId(w.b);
      if (!a || !b || !S.includes(a) || !S.includes(b) || (w.say && !tied(w)) || (V.lay && V.lay.w === w)) continue;
      const m = wireLine(g, knot(a), knot(b), w.sag ?? 46, 1, w);
      if (w.say) slip(g, w, m);
    }
    if (V.sel) {
      const c = V.sel,
        u = V.lift.get(c.id) || 0;
      drawCard(g, c, big, u);
      mark(g, c, loose.has(c.id));
      g.save();
      g.translate(cx(c), cy(c));
      g.rotate(((c.r || 0) / 57.3) * (1 - u * 0.8));
      g.scale(1 + u * 0.045, 1 + u * 0.045);
      g.strokeStyle = `rgba(255,210,60,${(0.95 * u).toFixed(2)})`;
      g.lineWidth = 3 / V.z;
      g.strokeRect(-c.s[0] / 2 - 6, -c.s[1] / 2 - 6, c.s[0] + 12, c.s[1] + 12);
      g.restore();
    }
    if (V.lay) {
      const l = V.lay,
        m = wireLine(g, l.a, l.b, l.w.sag ?? 46, Math.min(1, l.t / 0.55), l.w);
      if (l.t > 0.6) slip(g, l.w, m, Math.min(1, (l.t - 0.6) / 0.35));
    }
    if (V.from) wireLine(g, knot(V.from), V.end || knot(V.from), 70, 1, { free: 1 });
    if (V.fall) {
      const f = V.fall,
        y = 900 * f.t * f.t;
      wireLine(g, [f.a[0], f.a[1] + y * 0.7], [f.b[0], f.b[1] + y], 80, 1, { free: 1, dead: 1 });
    }
  }
  /* a tick of yellow chalk on what he has not read yet; bare copper where a wire is still missing */
  function mark(g, c, loose) {
    const [x, y] = knot(c);
    if (loose) {
      const a = calm() ? 1 : 0.55 + 0.45 * Math.sin(V.t * 2.2 + c.id.length);
      g.strokeStyle = '#a11a12';
      g.lineWidth = 4.2;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x, y);
      g.bezierCurveTo(x + 14, y - 12, x + 20, y + 4, x + 31, y - 6);
      g.stroke();
      g.strokeStyle = `rgb(255,${(190 + 40 * a) | 0},${(110 + 60 * a) | 0})`;
      g.lineWidth = 2.2;
      for (const d of [-3, 0, 3]) {
        g.beginPath();
        g.moveTo(x + 31, y - 6);
        g.lineTo(x + 40, y - 9 + d);
        g.stroke();
      }
    }
    if (!C.read.has(c.id)) {
      g.strokeStyle = 'rgba(255,214,70,.92)';
      g.lineWidth = 5;
      g.lineCap = 'round';
      const u = cx(c) + c.s[0] / 2 - 6,
        v = cy(c) - c.s[1] / 2 + 2;
      g.beginPath();
      g.moveTo(u - 13, v - 6);
      g.lineTo(u - 4, v + 6);
      g.lineTo(u + 16, v - 20);
      g.stroke();
    }
  }
  C.tick = dt => {
    if (!V.on) return;
    V.t += dt;
    if ((window.innerWidth || V.w) !== V.w || (window.innerHeight || V.h) !== V.h) {
      size();
      aim(true);
    }
    const e = 1 - Math.exp(-(V.drag && !V.from ? 30 : 7.5) * dt),
      mv = Math.abs(V.x - V.tx) + Math.abs(V.y - V.ty) + Math.abs(V.z - V.tz) * 900;
    if (mv > 0.3) {
      V.x += (V.tx - V.x) * e;
      V.y += (V.ty - V.y) * e;
      V.z += (V.tz - V.z) * e;
      V.dirty = true;
    }
    if (V.from && V.sel && !V.mouse) {
      const q = knot(V.sel),
        x = V.sel === V.from ? [q[0] + 60, q[1] + 70] : [q[0], q[1] - 4];
      V.end = [V.end[0] + (x[0] - V.end[0]) * e, V.end[1] + (x[1] - V.end[1]) * e];
      V.dirty = true;
    }
    for (const c of C.cards) {
      const a = V.lift.get(c.id) || 0,
        b = c === V.sel ? 1 : 0;
      if (Math.abs(a - b) > 0.004) {
        V.lift.set(c.id, calm() ? b : a + (b - a) * (1 - Math.exp(-12 * dt)));
        V.dirty = true;
      }
    }
    if (V.lay) {
      V.lay.t = calm() ? 9 : V.lay.t + dt;
      V.dirty = true;
      if (V.lay.t > 1.1) V.lay = null;
    }
    if (V.fall) {
      V.fall.t += dt;
      V.dirty = true;
      if (V.fall.t > 1.4 || calm()) V.fall = null;
    }
    if (V.say > 0 && (V.say -= dt) <= 0) V.sy.classList.remove('on');
    if (!calm() && C.loose().length) V.dirty = true;
    if (V.r3) {
      if (V.dirty || C.r3.moving || V.t < 1.4 || (V.mouse && V.pm !== V.px + V.py * 7)) {
        V.pm = V.px + V.py * 7;
        V.dirty = false;
        C.r3.draw(dt);
      }
    } else if (V.dirty) {
      V.dirty = false;
      draw();
    }
  };
  /* ---------- opening and closing. The street stands still meanwhile ---------- */
  C.open = (o = {}) => {
    if (V.on || !(o.force || C.on())) return false;
    build();
    if (typeof phoneOff === 'function' && typeof PHONE !== 'undefined' && PHONE.on) phoneOff();
    V.was = !GAME.on || GAME.paused;
    if (!V.was) pauseGame(true);
    V.on = C.up = true;
    Object.assign(V, {
      sel: null,
      from: null,
      lay: null,
      fall: null,
      zoom: 1,
      say: 0,
      t: 0,
      drag: null,
      mouse: !(typeof PAD !== 'undefined' && PAD.on),
    });
    V.sy.classList.remove('on');
    document.body.classList.add('cb_');
    V.r3 = !!(C.r3 && C.r3.open());
    V.el.classList.toggle('r3', V.r3);
    size();
    SCR.open('case', { nav, back: shut });
    aim(true);
    if (!calm() && !V.r3) {
      V.z *= 0.92;
      V.y += 24;
    }
    tell();
    const f = o.at && byId(o.at);
    if (f) pick(f, { quiet: true });
    if (typeof SFX === 'function') SFX('paper');
    return true;
  };
  const shut = () => {
    V.on = C.up = false;
    document.body.classList.remove('cb_');
    if (typeof SUBS !== 'undefined' && SUBS.quiet) SUBS.quiet();
    BM.clear();
    V.bg = null;
    if (V.r3) {
      C.r3.close();
      V.r3 = false;
    }
    C.fresh();
    if (!V.was && GAME.on && GAME.paused) pauseGame(false);
    if (C.onShut) {
      const f = C.onShut;
      C.onShut = null;
      f();
    }
  };
  C.close = () => {
    if (V.on) SCR.close('case');
  };
  C.shown = () => C.cards.filter(shown).map(c => c.id);
  C.nav = nav;
  C.pick = id => pick(byId(id));
  C.tie = tie;
  C.toB = toB;
  C.aim = aim;
  HOOK.save.board = {
    get: () => [...C.read],
    set: a => {
      C.read = new Set(Array.isArray(a) ? a.filter(k => typeof k === 'string') : []);
      C.fresh();
    },
  };
  /* ---------- pictures taken in the game itself: CASEBOARD.snap('still') keeps what the lens sees at the end of this picture, small, in the save ---------- */
  C.pic = {};
  C.want = null;
  C.snap = id => {
    C.want = id;
  };
  const PICW = 420,
    PICH = 280,
    hang = (id, src) => {
      if (typeof Image === 'undefined') return;
      const im = new Image();
      im.onload = () => {
        C.pic[id] = im;
        for (const k of [...BM.keys()]) if (k.startsWith(id + '|')) BM.delete(k);
        C.fresh();
      };
      im.src = src;
    };
  C.take = () => {
    const id = C.want,
      e = typeof renderer !== 'undefined' && renderer && renderer.domElement;
    C.want = null;
    if (!id || !e || !e.width) return;
    try {
      const c = document.createElement('canvas');
      c.width = PICW;
      c.height = PICH;
      const k = Math.max(PICW / e.width, PICH / e.height),
        w = e.width * k,
        h = e.height * k;
      c.getContext('2d').drawImage(e, (PICW - w) / 2, (PICH - h) / 2, w, h);
      const u = c.toDataURL('image/jpeg', 0.78);
      C.jpg = Object.assign(C.jpg || {}, { [id]: u });
      hang(id, u);
    } catch (q) {
      console.warn('case board picture', q.message);
    }
  };
  HOOK.save.boardpic = {
    get: () => C.jpg || null,
    set: o => {
      C.jpg = null;
      C.pic = {};
      if (o && typeof o === 'object')
        for (const k in o)
          if (typeof o[k] === 'string' && o[k].startsWith('data:image/') && o[k].length < 2e5) {
            C.jpg = Object.assign(C.jpg || {}, { [k]: o[k] });
            hang(k, o[k]);
          }
    },
  };
  HOOK.load.push(() => {
    if (typeof asset === 'function' && asset.has && asset.has('board'))
      asset('board')
        .then(t => {
          const o = JSON.parse(t);
          for (const k in o) if (!(C.jpg && C.jpg[k])) hang(k, o[k]);
        })
        .catch(e => console.warn('case board pictures', e.message));
  });
  /* what 18ld needs to show all this as a thing */
  C.parts = {
    V,
    W,
    H,
    RES: 2.2,
    shown,
    cx,
    cy,
    knot,
    face,
    wood,
    lead,
    boards,
    tied,
    side,
    ox,
    oy,
    fitZ,
    calm,
    li,
    dev,
    tx,
    F,
    INK,
    write,
    keyOf: c => li() + '|' + (c.rev ? c.rev() : '') + '|' + (C.pic[c.id] ? 1 : 0),
  };
  return C;
})();
{
  const f = frame;
  frame = function (dt, raw = dt) {
    f(dt, raw);
    if (CASEBOARD.want) CASEBOARD.take();
    if (CASEBOARD.up) CASEBOARD.tick(Math.min(0.1, raw));
  };
}

/* ============================================================ ACT ONE: what hangs there. at = middle in millimetres, s = size, r = how crooked ============================================================ */
{
  const B = CASEBOARD,
    { paper, ring, thumb, write, put, rule, sign, stamp, photo, F, INK } = B.pen,
    L3 = (e, h, m) => [e, h, m],
    V = (L, i) => L[i] || L[0],
    line = id => CANON.line(id),
    P = k => CANON.PAPER[k],
    T = (f, s, i) => (i ? F.sans(s * 0.94, f === 'b' ? 700 : 500) : F.type(s, f === 'b'));
  /* a page of the ledger: feint blue lines, a red margin, his hand */
  const page = (g, w, h, R, n = 26) => {
    paper(g, w, h, '#efe6c8', R);
    for (let y = n; y < h - 6; y += n) rule(g, 5, y, w - 10, 'rgba(70,110,160,.34)', 0.7);
    g.strokeStyle = 'rgba(190,50,40,.45)';
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(w * 0.13, 0);
    g.lineTo(w * 0.13, h);
    g.stroke();
  };
  /* a street map cut out of the real one: the lanes round a place, as the game knows them */
  const cutMap = (g, w, h, x0, z0, r) => {
    const k = w / 2 / r;
    g.save();
    g.beginPath();
    g.rect(0, 0, w, h);
    g.clip();
    g.lineCap = 'round';
    for (const p of [0, 1])
      for (const e of MAP.edges) {
        if (e.cls > 5) continue;
        const q = e.p;
        let on = false;
        for (let i = 0; i < q.length; i += 2)
          if (Math.abs(q[i] - x0) < r * 1.5 && Math.abs(q[i + 1] - z0) < r * 1.5) {
            on = true;
            break;
          }
        if (!on) continue;
        g.strokeStyle = p ? (e.cls < 2 ? '#f3d98a' : '#fbf6e6') : '#9a8f78';
        g.lineWidth = e.hw * 2 * k + (p ? 0 : 2);
        g.beginPath();
        for (let i = 0; i < q.length; i += 2) {
          const X = (q[i] - x0) * k + w / 2,
            Y = (q[i + 1] - z0) * k + h / 2;
          i ? g.lineTo(X, Y) : g.moveTo(X, Y);
        }
        g.stroke();
      }
    g.restore();
    return (x, z) => [(x - x0) * k + w / 2, (z - z0) * k + h / 2];
  };
  B.LANE = { x: 206, z: -1213 }; /* where Chandan Lane is: the dead end behind the blue fence, its mouth on J S S Road */

  /* ---- the man himself ---- */
  B.card({
    id: 'baba',
    at: [842, 250],
    s: [190, 236],
    r: -1.6,
    fix: 'nail',
    n: L3('Baba', 'बाबा', 'बाबा'),
    t: L3(
      'Suresh Rathod. He opened this garage in 1986 with one jack and no signboard. They say the jack slipped.',
      'सुरेश राठौड़। 1986 में एक जैक से ये गैरेज खोला, बोर्ड तक नहीं था। कहते हैं, जैक फिसल गया।',
      'सुरेश राठोड. 1986 मध्ये एका जॅकवर हे गॅरेज उघडलं, पाटीसुद्धा नव्हती. म्हणतात, जॅक घसरला.',
    ),
    face(g, w, h, R, i) {
      photo(g, w, h - 34, R, (g, w, h) => {
        const pic = B.pic.baba || (typeof FATHER !== 'undefined' && FATHER.img);
        if (pic) {
          B.pen.cover(g, pic, w, h, 0.3);
          return;
        }
        /* the shutter half up, light from the lane, a man with a rag over his shoulder */ const q = g.createLinearGradient(0, 0, 0, h);
        q.addColorStop(0, '#7d6a4c');
        q.addColorStop(1, '#a88a5a');
        g.fillStyle = q;
        g.fillRect(0, 0, w, h);
        g.fillStyle = '#5d4a34';
        g.fillRect(0, 0, w, h * 0.16);
        g.fillStyle = '#7a2a20';
        g.fillRect(w * 0.08, h * 0.03, w * 0.84, h * 0.1);
        put(g, 'राठोड मोटर्स', w / 2, h * 0.107, F.head(h * 0.078), '#f0d9a0', 'center');
        g.fillStyle = '#26201a';
        g.fillRect(w * 0.1, h * 0.17, w * 0.8, h * 0.7);
        for (let k = 0; k < 9; k++) {
          g.fillStyle = k % 2 ? '#7f8d86' : '#6d7a74';
          g.fillRect(w * 0.1, h * (0.17 + k * 0.021), w * 0.8, h * 0.021);
        }
        g.fillStyle = '#8d7a58';
        g.fillRect(0, h * 0.87, w, h * 0.13);
        const x = w * 0.54,
          y = h * 0.94,
          s = h * 0.62;
        g.fillStyle = '#3a3024';
        g.beginPath();
        g.ellipse(x + 3, y, s * 0.2, s * 0.035, 0, 0, 6.29);
        g.fill();
        g.fillStyle = '#4b4436';
        g.fillRect(x - s * 0.11, y - s * 0.42, s * 0.1, s * 0.42);
        g.fillRect(x + s * 0.01, y - s * 0.42, s * 0.1, s * 0.42);
        g.fillStyle = '#c9b48c';
        g.beginPath();
        g.moveTo(x - s * 0.14, y - s * 0.8);
        g.bezierCurveTo(x - s * 0.2, y - s * 0.74, x - s * 0.17, y - s * 0.5, x - s * 0.13, y - s * 0.38);
        g.lineTo(x + s * 0.13, y - s * 0.38);
        g.bezierCurveTo(x + s * 0.17, y - s * 0.5, x + s * 0.2, y - s * 0.74, x + s * 0.14, y - s * 0.8);
        g.closePath();
        g.fill();
        g.fillStyle = '#8a5f3e';
        g.beginPath();
        g.ellipse(x, y - s * 0.905, s * 0.07, s * 0.092, 0, 0, 6.29);
        g.fill();
        g.fillStyle = '#4a4038';
        g.beginPath();
        g.ellipse(x, y - s * 0.955, s * 0.074, s * 0.055, 0, 3.0, 6.42);
        g.fill();
        g.fillStyle = '#3a2c22';
        g.fillRect(x - s * 0.035, y - s * 0.876, s * 0.07, s * 0.014);
        g.fillStyle = '#b8493a';
        g.beginPath();
        g.moveTo(x + s * 0.05, y - s * 0.82);
        g.lineTo(x + s * 0.15, y - s * 0.79);
        g.lineTo(x + s * 0.13, y - s * 0.55);
        g.lineTo(x + s * 0.06, y - s * 0.57);
        g.closePath();
        g.fill();
        g.strokeStyle = '#8a5f3e';
        g.lineWidth = s * 0.05;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(x - s * 0.16, y - s * 0.73);
        g.lineTo(x - s * 0.23, y - s * 0.55);
        g.lineTo(x - s * 0.13, y - s * 0.44);
        g.stroke();
        g.fillStyle = 'rgba(240,200,120,.10)';
        g.fillRect(0, 0, w, h);
      });
      g.fillStyle = '#f1ece0';
      g.fillRect(0, h - 36, w, 36);
      g.strokeStyle = 'rgba(60,46,20,.30)';
      g.lineWidth = 0.7;
      g.strokeRect(0.4, 0.4, w - 0.8, h - 0.8);
      write(
        g,
        ['Baba, first sign, 1991', 'बाबा, पहला बोर्ड, 1991', 'बाबा, पहिली पाटी, 1991'][i],
        8,
        h - 13,
        w - 16,
        20,
        F.hand(17),
        INK.arjun,
        { al: 'center' },
      );
    },
  });
  B.card({
    id: 'ledger',
    at: [842, 566],
    s: [278, 212],
    r: 0.8,
    fix: 'clip',
    n: L3('The book', 'बही', 'वही'),
    t: L3(
      'Who owed him money, and whom he let go. Five lines are crossed out in red. Not the sum. The address.',
      'किस पर कितना बाक़ी, और किसको छोड़ दिया। पाँच लाइनें लाल से कटी हैं। रक़म नहीं। पता।',
      'कोणाचं किती बाकी, आणि कोणाला सोडून दिलं. पाच ओळी लाल रंगाने खोडल्यात. रक्कम नाही. पत्ता.',
    ),
    face(g, w, h, R, i) {
      page(g, w, h, R, 25);
      const L = ['pednekar', 'lobo', 'gaikwad', 'gawde', 'sunanda', 'school'].map(line).filter(Boolean);
      L.forEach((q, k) => {
        const y = 44 + k * 25;
        put(g, V(q.who, i).split(',')[0], 41, y - 6, F.hand(14.5), INK.baba, 'left', 100);
        const t = V(q.home, i)
            .split(', ')
            .filter((_, k, a) => !k || k === a.length - 1)
            .join(', '),
          f = F.hand(12.5);
        g.font = f;
        const m = Math.min(98, g.measureText(t).width);
        put(g, t, 144, y - 6, f, INK.baba, 'left', 98);
        put(g, q.st === 'paid' ? '✓' : String(q.sum), w - 9, y - 6, F.hand(14), INK.baba, 'right');
        if (q.st === 'gone') {
          g.strokeStyle = INK.red;
          g.lineWidth = 2;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(143, y - 9);
          g.bezierCurveTo(170, y - 13, 200, y - 7, 148 + m, y - 12);
          g.stroke();
          g.lineWidth = 1.4;
          g.beginPath();
          g.moveTo(145, y - 7);
          g.lineTo(147 + m, y - 9.5);
          g.stroke();
        }
      });
      put(g, '…', 41, h - 9, F.hand(18), INK.baba);
      thumb(g, w - 34, h - 26, 26, 0.5, 0.26);
      ring(g, 40, h - 34, 26, R, 0.5);
    },
  });

  /* ---- a house that never existed ---- */
  B.card({
    id: 'receipt',
    at: [430, 226],
    s: [206, 262],
    r: -3.4,
    fix: 'tape',
    tape: '#a92318',
    ev: 'address',
    when: (d, k) => k('address') || d('M01'),
    n: L3('Receipt 1187', 'रसीद 1187', 'पावती 1187'),
    t: L3(
      'Baban Pednekar, room 9, Meher Mansion. He can prove his clutch plate. He cannot prove his house.',
      'बबन पेडणेकर, कमरा 9, मेहर मैंशन। अपनी क्लच प्लेट साबित कर सकता है। अपना घर नहीं।',
      'बबन पेडणेकर, खोली 9, मेहर मॅन्शन. क्लच प्लेट सिद्ध करू शकतो. स्वतःचं घर नाही.',
    ),
    face(g, w, h, R, i) {
      const p = P('receipt');
      paper(g, w, h, '#efe3bd', R, {
        fold: [
          [0, 0.5],
          [1, 0.5, 0.6],
        ],
      });
      put(g, V(p.head, i), w / 2, 32, F.head(25), '#7a1f1a', 'center', w - 24);
      put(g, V(p.by, i), w / 2, 48, F.sans(11, 700), INK.grey, 'center', w - 24);
      rule(g, 12, 56, w - 24, '#7a1f1a', 1.3);
      let y = 84;
      p.body.forEach((b, k) => {
        const e = write(g, V(b, i), 16, y, w - 30, 21, F.hand(16.5), INK.baba, { seed: k + 5 });
        rule(g, 14, e - 16, w - 28, 'rgba(90,70,30,.28)', 0.6);
        y = e + 7;
      });
      write(g, V(p.sign, i), w - 96, h - 20, 90, 20, F.hand(20), INK.baba, { seed: 8 });
      thumb(g, 30, h - 34, 30, -0.4, 0.34);
    },
  });
  B.card({
    id: 'map',
    at: [168, 236],
    s: [236, 236],
    r: 2.4,
    fix: 'tape',
    tape: '#191817',
    when: d => d('M01'),
    n: L3('Chandan Lane', 'चंदन गली', 'चंदन गल्ली'),
    t: L3(
      'On the new city plan there is a white patch here. On the old one: eleven houses, a market and a tree.',
      'शहर के नए नक्शे पर यहाँ सफ़ेद धब्बा है। पुराने पर ग्यारह मकान थे, एक बाज़ार और एक पेड़।',
      'शहराच्या नव्या नकाशावर इथे पांढरा डाग आहे. जुन्यावर अकरा घरं होती, एक बाजार आणि एक झाड.',
    ),
    face(g, w, h, R, i) {
      paper(g, w, h, '#ddd3ba', R, {
        fold: [
          [1, 0.33],
          [1, 0.66],
          [0, 0.5],
        ],
      });
      const to = cutMap(g, w, h, 178, -1158, 124),
        a = to(B.LANE.x, B.LANE.z),
        b = to(131.6, -1078);
      /* the white patch, and the blue pencil that asks about it */ g.fillStyle = '#f7f5ee';
      g.save();
      g.translate(a[0], a[1]);
      g.rotate(-0.49);
      g.fillRect(-42, -15, 84, 30);
      g.strokeStyle = '#2b62ad';
      g.lineWidth = 2.4;
      g.setLineDash([7, 5]);
      g.strokeRect(-46, -19, 92, 38);
      g.setLineDash([]);
      put(g, V(['Chandan Lane?', 'चंदन गली?', 'चंदन गल्ली?'], i), 0, 6, F.hand(17, 1), '#1f4f9a', 'center', 88);
      g.restore();
      g.strokeStyle = INK.red;
      g.lineWidth = 2.6;
      for (const s of [-1, 1]) {
        g.beginPath();
        g.moveTo(b[0] - 7, b[1] - 7 * s);
        g.lineTo(b[0] + 7, b[1] + 7 * s);
        g.stroke();
      }
      write(g, V(['us', 'हम', 'आपण'], i), b[0] + 10, b[1] + 16, 60, 20, F.hand(19, 1), INK.red, { seed: 2 });
      thumb(g, w - 26, 34, 26, 0.3, 0.3);
    },
  });
  B.card({
    id: 'surya',
    at: [160, 516],
    s: [226, 158],
    r: -2,
    fix: 'tape',
    tape: '#c99a14',
    when: d => d('M01'),
    n: L3('Surya Cityworks', 'सूर्या सिटीवर्क्स', 'सूर्या सिटीवर्क्स'),
    t: L3(
      '“Tomorrow belongs to everyone.” About today the advertisement says nothing.',
      '“आने वाला कल सबका है।” आज के बारे में इश्तहार कुछ नहीं कहता।',
      '“उद्याचा दिवस सगळ्यांचा आहे.” आजबद्दल जाहिरात काहीच म्हणत नाही.',
    ),
    face(g, w, h, R, i) {
      const q = g.createLinearGradient(0, 0, 0, h);
      q.addColorStop(0, '#16324f');
      q.addColorStop(0.6, '#c9713a');
      q.addColorStop(1, '#f1c069');
      g.fillStyle = q;
      g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(255,232,170,.92)';
      g.beginPath();
      g.arc(w * 0.7, h * 0.6, 27, 0, 6.29);
      g.fill();
      for (const [x, y, u] of [
        [0.5, 0.3, 0.1],
        [0.62, 0.2, 0.08],
        [0.73, 0.36, 0.11],
        [0.86, 0.26, 0.09],
      ]) {
        g.fillStyle = '#13263a';
        g.fillRect(w * x, h * y, w * u, h);
        g.fillStyle = 'rgba(255,214,130,.8)';
        for (let k = 0; k < 14; k++)
          if (R() < 0.55) g.fillRect(w * x + 3 + (k % 2) * w * u * 0.42, h * y + 6 + (k >> 1) * 11, w * u * 0.24, 5);
      }
      put(g, V(['SURYA CITYWORKS', 'सूर्या सिटीवर्क्स', 'सूर्या सिटीवर्क्स'], i), 12, 36, i ? F.head(25) : F.num(29), '#fff3d6', 'left', w * 0.62);
      write(
        g,
        V(['Tomorrow belongs to everyone.', 'आने वाला कल सबका है।', 'उद्याचा दिवस सगळ्यांचा आहे.'], i),
        12,
        58,
        w * 0.44,
        18,
        F.sans(14, 700),
        '#ffe3a8',
        { j: 0 },
      );
      g.fillStyle = 'rgba(240,232,210,.9)';
      for (let k = 0; k < 17; k++) {
        const y = (k / 17) * h;
        g.beginPath();
        g.moveTo(w, y);
        g.lineTo(w - 3 - R() * 6, y + h / 34);
        g.lineTo(w, y + h / 17);
        g.fill();
      }
      g.strokeStyle = 'rgba(255,255,255,.22)';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(w * 0.47, 0);
      g.lineTo(w * 0.45, h);
      g.stroke();
    },
  });

  /* ---- the paper on the shutter, and whose hand it is ---- */
  B.card({
    id: 'notice',
    at: [1300, 226],
    s: [206, 280],
    r: 2.2,
    fix: 'nail',
    ev: 'notice',
    when: (d, k) => k('notice') || d('M01'),
    n: L3('The notice', 'नोटिस', 'नोटीस'),
    t: L3(
      'To be closed on the 30th, because of a quarrel over the title. Nobody had told us there was a quarrel.',
      '30 तारीख़ को बंद, क्योंकि मालिकाना हक़ का झगड़ा है। झगड़ा है, ये हमें किसी ने बताया ही नहीं।',
      '30 तारखेला बंद, कारण मालकी हक्काचा वाद आहे. वाद आहे, हेच आम्हाला कोणी सांगितलं नव्हतं.',
    ),
    face(g, w, h, R, i) {
      const p = P('notice');
      paper(g, w, h, '#f1eddf', R, {
        fold: [
          [0, 0.34],
          [0, 0.67],
        ],
      });
      put(g, V(p.head, i), w / 2, 36, i ? F.head(29) : F.type(28, 1), '#1c1a16', 'center', w - 30);
      put(g, V(p.by, i), w / 2, 53, T('', 10.5, i), INK.grey, 'center', w - 20);
      rule(g, 14, 61, w - 28, '#1c1a16', 1.4);
      let y = 82;
      p.body.forEach((b, k) => {
        y = write(g, V(b, i), 15, y, w - 28, 14.6, T('', i ? 12.6 : 11.4, i), '#1c1a16', { j: 0, seed: k }) + 6;
      });
      sign(g, w - 128, h - 27, 0.98);
      put(g, V(p.sign, i), w - 16, h - 9, T('', 9.6, i), INK.grey, 'right', w - 40);
      stamp(g, 40, h - 40, 25, -0.3, '#8c2a4a', i ? 'वार्ड C' : 'WARD C', '30');
    },
  });
  B.card({
    id: 'licence',
    at: [1548, 200],
    s: [212, 160],
    r: -2.6,
    fix: 'peg',
    ev: 'market',
    when: (d, k) => k('market') || d('M04'),
    n: L3('Stall 22', 'ठेला नंबर 22', 'टपरी क्रमांक 22'),
    t: L3(
      'Lata’s licence. Stamped, paid, eleven years old. The office says it was never issued.',
      'लता का लाइसेंस। मुहर लगी, पैसे भरे, ग्यारह साल पुराना। दफ़्तर कहता है, कभी जारी ही नहीं हुआ।',
      'लताचा परवाना. शिक्का मारलेला, पैसे भरलेले, अकरा वर्षं जुना. ऑफिस म्हणतं, कधी दिलाच नाही.',
    ),
    face(g, w, h, R, i) {
      paper(g, w, h, '#cfe0d2', R, { fold: [[1, 0.5]] });
      g.strokeStyle = '#2f6b52';
      g.lineWidth = 2;
      g.strokeRect(7, 7, w - 14, h - 14);
      put(
        g,
        V(['HAWKER’S LICENCE', 'फेरीवाला लाइसेंस', 'फेरीवाला परवाना'], i),
        w / 2,
        42,
        i ? F.head(19) : F.num(21),
        '#1f4f3c',
        'center',
        w - 34,
      );
      put(
        g,
        V(['Stall 22, Chandan Lane market', 'ठेला 22, चंदन गली बाज़ार', 'टपरी 22, चंदन गल्ली बाजार'], i),
        16,
        61,
        T('', 11.2, i),
        '#1c1a16',
        'left',
        w - 32,
      );
      put(
        g,
        V(['L. Gaikwad. Vegetables.', 'एल. गायकवाड। सब्ज़ी।', 'एल. गायकवाड. भाजी.'], i),
        16,
        77,
        T('', 11.2, i),
        '#1c1a16',
        'left',
        w - 32,
      );
      /* her photograph; until there is a real one it has faded in eleven years of sun and rain */ g.save();
      g.translate(18, 89);
      g.fillStyle = '#efe9d6';
      g.fillRect(-2, -2, 44, 54);
      g.beginPath();
      g.rect(0, 0, 40, 50);
      g.clip();
      if (B.pic.licence) {
        B.pen.cover(g, B.pic.licence, 40, 50, 0.3);
        g.fillStyle = 'rgba(214,226,210,.16)';
        g.fillRect(0, 0, 40, 50);
      } else {
        const soft = (x, y, r, k, c) => {
          const q = g.createRadialGradient(x, y, r * 0.2, x, y, r);
          q.addColorStop(0, `rgba(${c},${k})`);
          q.addColorStop(1, `rgba(${c},0)`);
          g.fillStyle = q;
          g.fillRect(0, 0, 40, 50);
        };
        const q = g.createLinearGradient(0, 0, 0, 50);
        q.addColorStop(0, '#b9c3b6');
        q.addColorStop(1, '#9aa79a');
        g.fillStyle = q;
        g.fillRect(0, 0, 40, 50);
        soft(20, 54, 24, 0.55, '70,96,78');
        soft(20, 16, 15, 0.5, '52,42,36');
        soft(20, 22, 12, 0.5, '128,96,72');
      }
      g.restore();
      sign(g, 84, 130, 0.86);
      stamp(g, 176, 104, 23, 0.24, '#8c2a4a', '22', '2015');
    },
  });
  B.card({
    id: 'pen',
    at: [1556, 478],
    s: [196, 150],
    r: 3,
    fix: 'tape',
    tape: '#c99a14',
    ev: 'pen',
    when: (d, k) => k('pen') || d('M06'),
    n: L3('The pen with two tongues', 'दो ज़बान वाली क़लम', 'दोन जिभांचं पेन'),
    t: L3(
      'It lay on Rani’s back seat. The nib is split, every stroke comes out double. He never told me his name. The pen did.',
      'रानी की पिछली सीट पर मिली। निब फटी है, हर लकीर दोहरी आती है। उसने अपना नाम नहीं बताया। क़लम ने बता दिया।',
      'राणीच्या मागच्या सीटवर सापडलं. निब फुटलीय, प्रत्येक रेघ दुहेरी येते. त्याने नाव सांगितलं नाही. पेनाने सांगितलं.',
    ),
    face(g, w, h, R) {
      paper(g, w, h, '#e6dfcd', R);
      put(g, '₹ 148', 12, 22, F.num(16), 'rgba(40,34,26,.55)');
      g.strokeStyle = INK.violet;
      g.lineCap = 'round';
      for (const d of [0, 2.6]) {
        g.lineWidth = 0.8;
        g.beginPath();
        g.moveTo(16, 52 + d);
        g.bezierCurveTo(60, 30 + d, 84, 72 + d, 122, 48 + d);
        g.bezierCurveTo(140, 38 + d, 160, 44 + d, 178, 40 + d);
        g.stroke();
      }
      /* the pen itself: green, a golden ring, taped across */ g.save();
      g.translate(98, 100);
      g.rotate(-0.12);
      g.fillStyle = 'rgba(0,0,0,.28)';
      g.fillRect(-74, -4, 150, 15);
      const q = g.createLinearGradient(0, -8, 0, 8);
      q.addColorStop(0, '#6fae8c');
      q.addColorStop(0.35, '#1f5a43');
      q.addColorStop(1, '#0f2f24');
      g.fillStyle = q;
      g.beginPath();
      g.moveTo(-76, -5);
      g.lineTo(44, -7);
      g.lineTo(52, -4);
      g.lineTo(52, 4);
      g.lineTo(44, 7);
      g.lineTo(-76, 5);
      g.closePath();
      g.fill();
      g.fillStyle = '#d9b35a';
      g.fillRect(-6, -7.6, 5, 15.2);
      g.fillRect(-70, -10, 40, 3);
      g.fillStyle = '#d9b35a';
      g.beginPath();
      g.moveTo(52, -4);
      g.lineTo(76, -0.9);
      g.lineTo(62, 0);
      g.lineTo(76, 0.9);
      g.lineTo(52, 4);
      g.closePath();
      g.fill();
      g.strokeStyle = '#3a2a10';
      g.lineWidth = 0.7;
      g.beginPath();
      g.moveTo(55, 0);
      g.lineTo(63, 0);
      g.stroke();
      g.fillStyle = 'rgba(236,228,196,.62)';
      g.fillRect(-46, -15, 20, 30);
      g.fillRect(18, -15, 20, 30);
      g.restore();
    },
  });
  B.card({
    id: 'still',
    at: [1548, 672],
    s: [222, 158],
    r: -2.2,
    fix: 'nail',
    ev: 'pen',
    when: d => d('M06') && CANON.sources('pen').includes('chintu'),
    n: L3('“Midnight Meter Man”, episode one', '“मिडनाइट मीटर मैन”, पहला एपिसोड', '“मिडनाइट मीटर मॅन”, पहिला भाग'),
    t: L3(
      'Chintu calls it art. I call it a witness: the quiet man, and behind him a car without a number plate.',
      'चिंटू इसे कला कहता है। मैं गवाह कहता हूँ: वो चुप आदमी, और उसके पीछे बिना नंबर प्लेट की गाड़ी।',
      'चिंटू याला कला म्हणतो. मी साक्षीदार म्हणतो: तो शांत माणूस, आणि त्याच्या मागे नंबर प्लेट नसलेली गाडी.',
    ),
    face(g, w, h, R) {
      photo(g, w, h, R, (g, w, h) => {
        if (B.pic.still) B.pen.cover(g, B.pic.still, w, h);
        else {
          const q = g.createLinearGradient(0, 0, 0, h);
          q.addColorStop(0, '#0d1420');
          q.addColorStop(1, '#2c2a26');
          g.fillStyle = q;
          g.fillRect(0, 0, w, h);
          for (const [x, y, r] of [
            [0.7, 0.46, 13],
            [0.86, 0.47, 13],
          ]) {
            const a = g.createRadialGradient(w * x, h * y, 1, w * x, h * y, r * 3);
            a.addColorStop(0, 'rgba(255,240,200,.95)');
            a.addColorStop(0.25, 'rgba(255,214,140,.45)');
            a.addColorStop(1, 'rgba(255,200,120,0)');
            g.fillStyle = a;
            g.fillRect(0, 0, w, h);
          }
          g.fillStyle = 'rgba(10,12,16,.7)';
          g.fillRect(w * 0.62, h * 0.5, w * 0.32, h * 0.16);
          g.fillStyle = '#05070a';
          const x = w * 0.34,
            y = h * 0.96;
          g.beginPath();
          g.ellipse(x, y - h * 0.66, 7, 9, 0, 0, 6.29);
          g.fill();
          g.beginPath();
          g.moveTo(x - 13, y - h * 0.56);
          g.lineTo(x + 13, y - h * 0.56);
          g.lineTo(x + 10, y);
          g.lineTo(x - 10, y);
          g.closePath();
          g.fill();
          g.fillStyle = 'rgba(200,210,220,.5)';
          g.fillRect(x - 6, y - h * 0.675, 5, 3);
          g.fillRect(x + 1, y - h * 0.675, 5, 3);
          g.strokeStyle = 'rgba(190,200,210,.16)';
          g.lineWidth = 0.7;
          for (let k = 0; k < 40; k++) {
            const a = R() * w,
              b = R() * h;
            g.beginPath();
            g.moveTo(a, b);
            g.lineTo(a - 2, b + 11);
            g.stroke();
          }
        }
        g.fillStyle = '#e5432e';
        g.beginPath();
        g.arc(12, 13, 4, 0, 6.29);
        g.fill();
        put(g, 'REC  23:41', 20, 17, F.num(13), '#f2ead8');
        put(g, '#MIDNIGHTMETERMAN', w - 8, h - 8, F.num(13), 'rgba(255,220,80,.92)', 'right');
      });
    },
  });

  /* ---- what was not meant to be seen ---- */
  B.card({
    id: 'annex',
    at: [418, 566],
    s: [216, 288],
    r: 1.8,
    fix: 'clip',
    ev: 'annex',
    when: (d, k) => k('annex') || d('M07'),
    n: L3('Annexure B', 'परिशिष्ट बी', 'परिशिष्ट ब'),
    t: L3(
      '“Structures recorded in error.” Room 9. Room 3. Stall 22. Shed 2. And at the very bottom: our workshop. Pending.',
      '“ग़लती से दर्ज इमारतें।” कमरा 9। कमरा 3। ठेला 22। शेड 2। और सबसे नीचे: अपना गैरेज। बाक़ी है।',
      '“चुकून नोंदवलेली बांधकामं.” खोली 9. खोली 3. टपरी 22. शेड 2. आणि अगदी खाली: आपलं गॅरेज. प्रलंबित.',
    ),
    face(g, w, h, R, i) {
      paper(g, w, h, '#e9e8e2', R);
      /* a copy that went wrong: a black corner, a stripe down the side, everything a little askew */ g.fillStyle = 'rgba(20,20,22,.9)';
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(46, 0);
      g.lineTo(0, 32);
      g.closePath();
      g.fill();
      g.fillStyle = 'rgba(30,30,34,.22)';
      g.fillRect(w - 15, 0, 6, h);
      g.fillRect(w - 5, 0, 5, h);
      g.save();
      g.rotate(0.022);
      put(g, V(['ANNEXURE B', 'परिशिष्ट बी', 'परिशिष्ट ब'], i), w / 2 + 6, 34, i ? F.sans(17, 700) : F.type(17, 1), '#1d1d20', 'center');
      put(
        g,
        V(['Structures recorded in error', 'ग़लती से दर्ज इमारतें', 'चुकून नोंदवलेली बांधकामं'], i),
        w / 2 + 6,
        51,
        T('', 11, i),
        '#1d1d20',
        'center',
        w - 34,
      );
      rule(g, 16, 59, w - 34, '#1d1d20', 1);
      const L = ['pednekar', 'lobo', 'gaikwad', 'gawde'].map(k => V(line(k).home, i));
      let y = 80;
      L.forEach((t, k) => {
        put(g, String(k + 1) + '.', 14, y, T('b', 11, i), '#1d1d20');
        const e = write(g, t, 32, y, w - 62, 14, T('', 11, i), '#1d1d20', { j: 0 });
        y = e + 9;
      });
      put(g, '5.', 14, y + 3, T('b', 11, i), '#1d1d20');
      write(g, V(['Workshop, Dhobi Talao', 'गैरेज, धोबी तालाब', 'गॅरेज, धोबी तलाव'], i), 32, y + 3, w - 56, 14, T('b', 11, i), '#1d1d20', {
        j: 0,
      });
      write(g, V(['pending', 'बाक़ी', 'प्रलंबित'], i), 78, y + 30, 100, 20, F.hand(21, 1), INK.violet, { seed: 6 });
      g.strokeStyle = INK.red;
      g.lineWidth = 2.3;
      g.beginPath();
      g.ellipse(104, y + 10, 92, 29, -0.03, 0.4, 6.5);
      g.stroke();
      g.restore();
      thumb(g, 28, h - 26, 30, 0.2, 0.42);
      thumb(g, 52, h - 18, 28, 0.5, 0.3);
    },
  });
  B.card({
    id: 'lobo',
    at: [168, 742],
    s: [204, 126],
    r: -3.4,
    fix: 'tape',
    tape: '#a92318',
    ev: 'annex',
    when: d => d('M07'),
    n: L3('Lobo Copy', 'लोबो कॉपी', 'लोबो कॉपी'),
    t: L3(
      'Rita copies everything for two rupees and forgets it for three. This one she could not forget.',
      'रीटा दो रुपये में हर चीज़ कॉपी करती है, और तीन में भूल जाती है। ये वाली नहीं भूल पाई।',
      'रिटा दोन रुपयांत सगळं कॉपी करते, आणि तीन रुपयांत विसरते. ही मात्र विसरू शकली नाही.',
    ),
    face(g, w, h, R, i) {
      paper(g, w, h, '#f6d77a', R);
      const fl = (x, y, s, c) => {
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * 6.28;
          g.fillStyle = c;
          g.beginPath();
          g.ellipse(x + Math.cos(a) * s, y + Math.sin(a) * s, s * 0.78, s * 0.5, a, 0, 6.29);
          g.fill();
        }
        g.fillStyle = '#fff3c0';
        g.beginPath();
        g.arc(x, y, s * 0.5, 0, 6.29);
        g.fill();
      };
      fl(22, 24, 8, '#d3402c');
      fl(w - 24, h - 24, 9, '#2f6fa8');
      fl(w - 22, 22, 6, '#d3402c');
      put(g, 'LOBO COPY', w / 2, 44, F.num(38), '#7a1f1a', 'center', w - 70);
      put(
        g,
        V(['Copy · Typing · Stamps', 'कॉपी · टाइपिंग · स्टैंप', 'कॉपी · टायपिंग · स्टँप'], i),
        w / 2,
        64,
        F.sans(14, 700),
        '#3a2a10',
        'center',
        w - 40,
      );
      put(
        g,
        V(['We come to your queue', 'हम आपकी लाइन में आते हैं', 'आम्ही तुमच्या रांगेत येतो'], i),
        w / 2,
        86,
        F.hand(17),
        '#1f4f7a',
        'center',
        w - 40,
      );
      put(g, '₹2', 40, h - 14, F.num(28), '#7a1f1a', 'center');
    },
  });
  B.card({
    id: 'order',
    at: [1296, 566],
    s: [214, 292],
    r: -1.6,
    fix: 'nail',
    ev: 'heard',
    when: (d, k) => k('heard') || d('M08'),
    n: L3('Heard in person', 'ख़ुद हाज़िर हुए', 'स्वतः हजर होते'),
    t: L3(
      '“The owner was heard on the 11th. He consents.” On the 11th four of us carried him.',
      '“मालिक को 11 तारीख़ को सुना गया। वो राज़ी है।” 11 को हम चार जनों ने उन्हें कंधा दिया था।',
      '“मालकांचं म्हणणं 11 तारखेला ऐकलं. ते राजी आहेत.” 11 ला आम्ही चौघांनी त्यांना खांदा दिला.',
    ),
    face(g, w, h, R, i) {
      paper(g, w, h, '#efeadb', R, {
        fold: [
          [0, 0.5],
          [1, 0.5],
        ],
      });
      put(g, V(['ORDER', 'आदेश', 'आदेश'], i), w / 2, 34, i ? F.head(28) : F.type(27, 1), '#1c1a16', 'center');
      put(g, V(P('notice').by, i), w / 2, 50, T('', 10.4, i), INK.grey, 'center', w - 20);
      rule(g, 14, 58, w - 28, '#1c1a16', 1.4);
      const Q = [
        L3(
          'Demolition of the structure known as “Rathod Motors”.',
          '“राठौड़ मोटर्स” नाम की इमारत गिराई जाए।',
          '“राठोड मोटर्स” नावाचं बांधकाम पाडण्यात यावं.',
        ),
        L3(
          'The owner, S. Rathod, was heard in person on the 11th of this month.',
          'मालिक एस. राठौड़ को इस महीने की 11 तारीख़ को ख़ुद सुना गया।',
          'मालक एस. राठोड यांना या महिन्याच्या 11 तारखेला प्रत्यक्ष ऐकण्यात आलं.',
        ),
        L3('He consents.', 'वे सहमत हैं।', 'ते सहमत आहेत.'),
      ];
      let y = 80;
      const Y = [];
      Q.forEach(b => {
        Y.push(y);
        y = write(g, V(b, i), 15, y, w - 28, 15, T('', i ? 12.8 : 11.6, i), '#1c1a16', { j: 0 }) + 8;
      });
      g.strokeStyle = INK.red;
      g.lineWidth = 2.4;
      g.beginPath();
      g.ellipse(w / 2, (Y[1] + Y[2]) / 2 - 11, w / 2 - 8, (Y[2] - Y[1]) / 2 + 5, 0, 0.5, 6.6);
      g.stroke();
      write(
        g,
        V(['On the 11th we carried him.', '11 को हमने उन्हें कंधा दिया।', '11 ला आम्ही त्यांना खांदा दिला.'], i),
        16,
        y + 14,
        w - 30,
        23,
        F.hand(20, 1),
        INK.red,
        { seed: 9 },
      );
      sign(g, w - 124, h - 16, 0.92);
      for (let k = 0; k < 13; k++) {
        const x = R() * w,
          a = R() * h,
          q = 4 + R() * 10;
        const v = g.createRadialGradient(x, a, 0, x, a, q);
        v.addColorStop(0, 'rgba(90,96,100,.02)');
        v.addColorStop(0.8, 'rgba(90,80,60,.15)');
        v.addColorStop(1, 'rgba(90,80,60,0)');
        g.fillStyle = v;
        g.fillRect(x - q, a - q, q * 2, q * 2);
      }
    },
  });
  B.card({
    id: 'ninth',
    at: [1086, 236],
    s: [152, 98],
    r: 2.6,
    fix: 'tape',
    tape: '#191817',
    ev: 'heard',
    when: d => d('M08'),
    n: L3('The card under his photograph', 'तस्वीर के नीचे का कार्ड', 'फोटोखालचं कार्ड'),
    t: L3(
      'The 9th. Aai wrote it herself. She pressed so hard that one can read it from the back.',
      '9 तारीख़। आई ने ख़ुद लिखा। इतना दबा के कि पीछे से भी पढ़ सकते हैं।',
      '9 तारीख. आईने स्वतः लिहिलं. इतकं दाबून की मागूनही वाचता येतं.',
    ),
    face(g, w, h, R, i) {
      paper(g, w, h, '#f4efe1', R);
      g.strokeStyle = '#1c1a16';
      g.lineWidth = 5;
      g.strokeRect(2.5, 2.5, w - 5, h - 5);
      put(g, V(['Suresh Rathod', 'सुरेश राठौड़', 'सुरेश राठोड'], i), w / 2, 44, F.hand(21, 1), INK.grey, 'center', w - 24);
      put(g, V(['1968 to the 9th', '1968 से 9 तारीख़', '1968 ते 9 तारीख'], i), w / 2, 72, F.hand(18), INK.grey, 'center', w - 26);
    },
  });

  /* ---- his last weeks ---- */
  B.card({
    id: 'jack',
    at: [1080, 462],
    s: [176, 196],
    r: -2.2,
    fix: 'tape',
    tape: '#a92318',
    ev: 'jack',
    when: (d, k) => k('jack') || d('M03'),
    n: L3('Both on their hook', 'दोनों अपनी खूँटी पर', 'दोन्ही आपल्या खुंटीवर'),
    t: L3(
      'Two stands, always: his own rule. That night both of them hung on the wall.',
      'हमेशा दो स्टैंड: उनका अपना उसूल। उस रात दोनों दीवार पर टँगे थे।',
      'नेहमी दोन स्टँड: त्यांचा स्वतःचा नियम. त्या रात्री दोन्ही भिंतीवरच होते.',
    ),
    face(g, w, h, R, i) {
      page(g, w, h, R, 24);
      g.strokeStyle = INK.arjun;
      g.lineWidth = 2;
      g.lineCap = g.lineJoin = 'round';
      const st = x => {
        g.beginPath();
        g.moveTo(x - 11, 40);
        g.lineTo(x + 11, 40);
        g.moveTo(x - 4, 40);
        g.lineTo(x - 5, 62);
        g.moveTo(x + 4, 40);
        g.lineTo(x + 5, 62);
        g.moveTo(x - 6, 62);
        g.lineTo(x - 21, 106);
        g.moveTo(x + 6, 62);
        g.lineTo(x + 20, 105);
        g.moveTo(x - 26, 107);
        g.lineTo(x - 15, 106);
        g.moveTo(x + 14, 106);
        g.lineTo(x + 26, 105);
        g.moveTo(x - 13, 84);
        g.lineTo(x + 13, 85);
        g.stroke();
      };
      st(62);
      st(122);
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(28, 26);
      g.lineTo(156, 24);
      g.moveTo(62, 26);
      g.lineTo(62, 38);
      g.moveTo(122, 25);
      g.lineTo(122, 38);
      g.stroke();
      put(g, V(['on the hook. Both.', 'खूँटी पर। दोनों।', 'खुंटीवर. दोन्ही.'], i), 28, 138, F.hand(19), INK.arjun, 'left', w - 36);
      write(g, V(['Why?', 'क्यों?', 'का?'], i), 28, 173, w - 38, 26, F.hand(28, 1), INK.red, { seed: 7 });
      thumb(g, w - 24, h - 28, 24, -0.3, 0.3);
    },
  });
  B.card({
    id: 'gate2',
    at: [636, 238],
    s: [186, 118],
    r: 2.6,
    fix: 'peg',
    ev: 'gate2',
    when: (d, k) => k('gate2') || d('M05'),
    n: L3('The last line', 'आख़िरी लाइन', 'शेवटची ओळ'),
    t: L3(
      'Gate 2, nine at night. Take the copy. The only line in the whole book in which nothing was repaired.',
      'गेट 2, रात नौ बजे। कॉपी ले जाना। पूरी बही में यही एक लाइन है जिसमें कुछ ठीक नहीं किया गया।',
      'गेट 2, रात्री नऊ. कॉपी घेऊन जा. अख्ख्या वहीत हीच एक ओळ, जिच्यात काहीच दुरुस्त केलेलं नाही.',
    ),
    face(g, w, h, R, i) {
      page(g, w, h, R, 26);
      write(g, V(line('last').note, i), 31, 46, w - 40, 27, F.hand(21), INK.baba, { seed: 12 });
      g.strokeStyle = INK.red;
      g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(6, h - 16);
      g.bezierCurveTo(50, h - 22, 120, h - 10, w - 12, h - 18);
      g.stroke();
      g.fillStyle = '#2c5658';
      g.beginPath();
      g.moveTo(0, h);
      for (let k = 0; k <= 16; k++) g.lineTo((k / 16) * w, h - 1.5 - R() * 5);
      g.lineTo(w, h);
      g.closePath();
      g.fill();
    },
  });
  B.card({
    id: 'slips',
    at: [880, 850],
    s: [252, 186],
    r: -1.4,
    fix: 'clip',
    bare: 1,
    ev: 'copies',
    when: (d, k) => k('copies') || d('M09'),
    n: L3('Number 1190, twice', 'नंबर 1190, दो बार', 'क्रमांक 1190, दोनदा'),
    t: L3(
      'A white slip and a yellow one, the same number. Held against the lamp, a second line shines through: who sleeps there. What does a mechanic want with that?',
      'एक सफ़ेद पर्ची, एक पीली, नंबर एक। लैंप के आगे रखो तो दूसरी लाइन चमकती है: वहाँ कौन-कौन सोता है। मैकेनिक को इससे क्या लेना?',
      'एक पांढरी चिठ्ठी, एक पिवळी, क्रमांक तोच. दिव्यासमोर धरली की दुसरी ओळ उजळते: तिथे कोण कोण झोपतं. मेकॅनिकला त्याचं काय?',
    ),
    face(g, w, h, R, i) {
      const one = (x, y, a, col) => {
        g.save();
        g.translate(x, y);
        g.rotate(a);
        g.fillStyle = 'rgba(0,0,0,.24)';
        g.fillRect(4, 6, 158, 162);
        g.beginPath();
        g.rect(0, 0, 158, 162);
        g.clip();
        paper(g, 158, 162, col, R);
        put(g, V(['RATHOD MOTORS', 'राठौड़ मोटर्स', 'राठोड मोटर्स'], i), 79, 22, F.head(15), '#7a1f1a', 'center', 140);
        put(g, 'No. 1190', 148, 36, F.num(12), INK.grey, 'right');
        rule(g, 10, 42, 138, '#7a1f1a', 1);
      };
      one(82, 14, 0.1, '#f0dc8a');
      write(g, V(['asleep there: 5', 'सोते हैं: 5', 'झोपतात: 5'], i), 46, 140, 110, 18, F.hand(17, 1), INK.baba, { seed: 4 });
      g.restore();
      one(6, 10, -0.05, '#f3eee0');
      write(g, V(line('lobo').who, i).split(',')[0], 12, 64, 136, 19, F.hand(16), INK.baba, { seed: 5 });
      write(g, V(line('lobo').work, i), 12, 86, 136, 19, F.hand(15), INK.baba, { seed: 6 });
      write(g, V(line('lobo').note, i), 12, 128, 136, 18, F.hand(14.5), INK.baba, { seed: 7 });
      g.restore();
    },
  });
  B.card({
    id: 'eleven',
    at: [372, 868],
    s: [196, 214],
    r: 2.4,
    fix: 'tape',
    tape: '#c99a14',
    when: d => d('M09'),
    n: L3('Eleven letters', 'ग्यारह चिट्ठियाँ', 'अकरा पत्रं'),
    t: L3(
      'Night school, last row. “Respected Sir, I wish to state.” Ten beginnings, all struck out. The eleventh is not struck out. It only stops.',
      'नाइट स्कूल, आख़िरी बेंच। “आदरणीय महोदय, मैं कहना चाहता हूँ।” दस शुरुआतें, सब काटी हुईं। ग्यारहवीं कटी नहीं है। बस रुक गई है।',
      'रात्रशाळा, शेवटचा बाक. “आदरणीय महोदय, मला सांगायचं आहे.” दहा सुरुवाती, सगळ्या खोडलेल्या. अकरावी खोडलेली नाही. ती फक्त थांबते.',
    ),
    face(g, w, h, R, i) {
      paper(g, w, h, '#f2efe2', R, { fold: [[0, 0.5, 0.7]] });
      for (let y = 20; y < h - 4; y += 17) rule(g, 4, y, w - 8, 'rgba(70,110,160,.30)', 0.6);
      const t = V(['Respected Sir, I wish to state', 'आदरणीय महोदय, मैं कहना चाहता हूँ', 'आदरणीय महोदय, मला सांगायचं आहे'], i);
      for (let k = 0; k < 11; k++) {
        const y = 18 + k * 17;
        put(g, t, 12 + ((k * 7) % 5), y, F.hand(i ? 12.6 : 13.6), k === 10 ? INK.baba : 'rgba(35,64,124,.72)', 'left', w - 24);
        if (k < 10) {
          g.strokeStyle = 'rgba(35,64,124,.55)';
          g.lineWidth = 1;
          g.beginPath();
          g.moveTo(10, y - 4);
          g.lineTo(w - 16 - k * 3, y - 5 + (k % 3));
          g.stroke();
        }
      }
    },
  });
  B.card({
    id: 'home',
    at: [1140, 868],
    s: [188, 142],
    r: 1.6,
    fix: 'nail',
    when: d => d('M09'),
    n: L3('The last pair', 'आख़िरी जोड़ी', 'शेवटची जोडी'),
    t: L3(
      'Our own house. Suresh, Savita, Kavya. Me he struck out three times and wrote in four times. I had not slept there for five years.',
      'हमारा अपना घर। सुरेश, सविता, काव्या। मुझे तीन बार काटा, और चार बार लिखा। पाँच साल से मैं वहाँ सोया नहीं था।',
      'आपलं स्वतःचं घर. सुरेश, सविता, काव्या. मला तीनदा खोडलं, आणि चारदा लिहिलं. पाच वर्षं मी तिथे झोपलो नव्हतो.',
    ),
    face(g, w, h, R, i) {
      paper(g, w, h, '#f0dc8a', R);
      put(g, 'No. 1201', w - 12, 20, F.num(12), INK.grey, 'right');
      const N = [V(['Suresh', 'सुरेश', 'सुरेश'], i), V(['Savita', 'सविता', 'सविता'], i), V(['Kavya', 'काव्या', 'काव्या'], i)];
      N.forEach((t, k) => write(g, t, 16, 40 + k * 23, 90, 22, F.hand(20), INK.baba, { seed: k + 2 }));
      /* struck out, written again */ const a = V(['Arjun', 'अर्जुन', 'अर्जुन'], i);
      for (let k = 0; k < 3; k++) {
        const x = 96,
          y = 40 + k * 23;
        write(g, a, x, y, 80, 22, F.hand(19), 'rgba(35,64,124,.55)', { seed: k + 8 });
        g.strokeStyle = 'rgba(35,64,124,.7)';
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(x - 3, y - 5);
        g.lineTo(x + 52, y - 8);
        g.stroke();
      }
      write(g, a, 16, 114, 110, 24, F.hand(24, 1), INK.baba, { seed: 20 });
      ring(g, w - 34, h - 32, 22, R, 0.6);
    },
  });

  /* ---- the offer, and one of two nights ---- */
  B.card({
    id: 'offer',
    at: [1540, 880],
    s: [214, 134],
    r: 1.8,
    fix: 'nail',
    ev: 'offer',
    when: (d, k) => k('offer') || d('M10'),
    n: L3('1,20,00,000', '1,20,00,000', '1,20,00,000'),
    t: L3(
      'Written with one finger into the dust of a bonnet. “With the old ledger, of course.” His tea stood on it the whole time.',
      'एक उँगली से बोनट की धूल पर लिखा। “पुरानी बही के साथ, ज़ाहिर है।” पूरे वक़्त उसकी चाय उसी बही पर रखी थी।',
      'एका बोटाने बॉनेटवरच्या धुळीत लिहिलं. “जुन्या वहीसकट, अर्थातच.” अख्खा वेळ त्याचा चहा त्याच वहीवर होता.',
    ),
    face(g, w, h, R, i) {
      paper(g, w, h, '#fbf8f0', R);
      g.fillStyle = '#c9713a';
      g.fillRect(0, 0, 7, h);
      g.fillStyle = '#16324f';
      g.fillRect(7, 0, 3, h);
      put(g, V(['N. Sarin', 'एन. सरीन', 'एन. सरीन'], i), 24, 36, F.sans(21, 700), '#16324f');
      put(
        g,
        V(['Surya Cityworks  ·  Acquisitions', 'सूर्या सिटीवर्क्स  ·  अधिग्रहण', 'सूर्या सिटीवर्क्स  ·  संपादन'], i),
        24,
        54,
        F.sans(12.6, 500),
        '#5a5a58',
        'left',
        w - 80,
      );
      write(g, '₹ 1,20,00,000', 24, 94, w - 30, 30, F.hand(30, 1), INK.arjun, { seed: 5 });
      write(g, V(['for a roof that leaks', 'टपकती छत के', 'गळक्या छपराचे'], i), 26, 117, w - 60, 20, F.hand(17), INK.red, { seed: 6 });
      ring(g, w - 40, 42, 27, R, 1);
    },
  });
  B.card({
    id: 'boxes',
    at: [630, 868],
    s: [178, 196],
    r: -2.6,
    fix: 'tape',
    tape: '#191817',
    ev: 'archive',
    when: (d, k) => k('archive'),
    n: L3('Forty boxes', 'चालीस बक्से', 'चाळीस खोकी'),
    t: L3(
      'Ward C, 1962 to 1998. Waste paper, they said. I have never seen waste paper with a number on it.',
      'वार्ड सी, 1962 से 1998। बोले, रद्दी है। नंबर लगी रद्दी मैंने आज तक नहीं देखी।',
      'वॉर्ड सी, 1962 ते 1998. म्हणाले, रद्दी आहे. क्रमांक घातलेली रद्दी मी आजवर पाहिली नाही.',
    ),
    face(g, w, h, R, i) {
      paper(g, w, h, '#c79a62', R);
      for (let y = 6; y < h; y += 9) {
        g.fillStyle = 'rgba(90,56,20,.10)';
        g.fillRect(0, y, w, 3);
      }
      g.fillStyle = '#f1ecdc';
      g.fillRect(20, 30, w - 40, 104);
      g.strokeStyle = '#1c1a16';
      g.lineWidth = 1.6;
      g.strokeRect(24, 34, w - 48, 96);
      put(g, V(['WARD C', 'वार्ड सी', 'वॉर्ड सी'], i), w / 2, 66, F.num(32), '#1c1a16', 'center');
      put(g, '1962 – 1998', w / 2, 90, F.num(21), '#1c1a16', 'center');
      put(g, '14 / 40', w / 2, 118, F.hand(24, 1), INK.violet, 'center');
      g.fillStyle = '#c79a62';
      write(g, V(['raddi?', 'रद्दी?', 'रद्दी?'], i), 30, 168, 120, 26, F.hand(27, 1), INK.red, { seed: 3 });
    },
  });
  B.card({
    id: 'rent',
    at: [630, 868],
    s: [198, 178],
    r: 2.4,
    fix: 'clip',
    bare: 1,
    ev: 'rent',
    when: (d, k) => k('rent'),
    n: L3('Sixty years of rent', 'साठ साल का किराया', 'साठ वर्षांचं भाडं'),
    t: L3(
      'Philomena’s drawer was lined with them. Room 3, stamped every month since 1964. For a house that never existed somebody collected very punctually.',
      'फ़िलोमेना की दराज़ में बिछी थीं। कमरा 3, 1964 से हर महीने मुहर। जो घर कभी था ही नहीं, उसका किराया कोई बड़े टाइम से लेता रहा।',
      'फिलोमेनाच्या खणात अंथरलेल्या होत्या. खोली 3, 1964 पासून दर महिन्याला शिक्का. जे घर कधी नव्हतंच, त्याचं भाडं कोणीतरी अगदी वेळेवर घेत होतं.',
    ),
    face(g, w, h, R, i) {
      for (let k = 4; k >= 0; k--) {
        g.save();
        g.translate(8 + k * 7, 8 + k * 7);
        g.rotate((k - 2) * 0.035);
        g.fillStyle = 'rgba(0,0,0,.20)';
        g.fillRect(3, 5, 150, 112);
        g.beginPath();
        g.rect(0, 0, 150, 112);
        g.clip();
        paper(g, 150, 112, ['#efe2be', '#e2cfa2', '#e8d6ae', '#d9c48f', '#cfb67e'][k], R);
        if (!k) {
          put(g, V(['RENT RECEIPT', 'किराया रसीद', 'भाडे पावती'], i), 75, 24, F.sans(15, 700), '#5a2a1a', 'center');
          put(g, V(['Meher Mansion, room 3', 'मेहर मैंशन, कमरा 3', 'मेहर मॅन्शन, खोली 3'], i), 10, 46, T('', 11, i), '#1c1a16', 'left', 130);
          put(g, V(['March 1964   ₹ 11', 'मार्च 1964   ₹ 11', 'मार्च 1964   ₹ 11'], i), 10, 62, T('', 11, i), '#1c1a16', 'left', 130);
          g.fillStyle = '#b06a86';
          g.fillRect(104, 66, 34, 38);
          g.fillStyle = '#f0dfe4';
          g.fillRect(107, 69, 28, 32);
          g.fillStyle = '#b06a86';
          g.beginPath();
          g.arc(121, 84, 9, 0, 6.29);
          g.fill();
          g.strokeStyle = 'rgba(40,40,60,.7)';
          g.lineWidth = 1.3;
          for (let q = 0; q < 4; q++) {
            g.beginPath();
            g.moveTo(88, 74 + q * 7);
            g.bezierCurveTo(104, 68 + q * 7, 124, 82 + q * 7, 146, 74 + q * 7);
            g.stroke();
          }
        }
        g.restore();
      }
    },
  });

  /* ---------- wires the story has laid, and those only the player can lay ---------- */
  B.wire({ id: 'a1', a: 'receipt', b: 'map', sag: 40 });
  B.wire({ id: 'a2', a: 'notice', b: 'licence', sag: 34 });
  B.wire({ id: 'a3', a: 'baba', b: 'ledger', sag: 0, side: 250 });
  B.wire({ id: 'a4', a: 'order', b: 'ninth', sag: 60 });
  B.wire({ id: 'a5', a: 'annex', b: 'lobo', sag: 44 });
  B.wire({
    id: 'nib',
    a: 'pen',
    b: 'notice',
    gives: 'pen',
    sag: 30,
    lab: [1572, 312],
    r: 2,
    say: L3(
      'The man who wrote “closed” rides through my city at night and counts doors. People who sleep well do not do that.',
      'जिस आदमी ने “बंद” लिखा, वो रात को मेरे शहर में घूमता है और दरवाज़े गिनता है। चैन से सोने वाले ऐसा नहीं करते।',
      'ज्या माणसाने “बंद” लिहिलं, तो रात्री माझ्या शहरातून फिरतो आणि दारं मोजतो. सुखाने झोपणारी माणसं असं करत नाहीत.',
    ),
    note: L3('One pen. He counts doors at night.', 'एक ही क़लम। रात को दरवाज़े गिनता है।', 'एकच पेन. रात्री दारं मोजतो.'),
  });
  B.wire({
    id: 'red',
    a: 'annex',
    b: 'ledger',
    gives: 'annex',
    sag: 40,
    lab: [614, 476],
    lw: 178,
    r: -2,
    say: L3(
      'His red lines and their list. The same four addresses. Baba did not cross them out. He marked what they had crossed out.',
      'उनकी लाल लकीरें और इनकी लिस्ट। वही चार पते। बाबा ने नहीं काटे। जो इन्होंने काटे, उन पर निशान लगाया।',
      'त्यांच्या लाल रेघा आणि यांची यादी. तेच चार पत्ते. बाबांनी खोडले नाहीत. यांनी जे खोडले, त्यावर खूण केली.',
    ),
    note: L3('The same four. He marked what they crossed out.', 'वही चार। जो इन्होंने काटे, उन पर निशान।', 'तेच चार. यांनी खोडले, त्यांनी खूण केली.'),
  });
  B.wire({
    id: 'lane',
    a: 'gate2',
    b: 'map',
    gives: 'gate2',
    sag: 40,
    lab: [634, 330],
    r: 1.5,
    say: L3(
      'Gate 2 stands where Chandan Lane used to begin. His last appointment was with a street.',
      'गेट 2 वहीं खड़ा है जहाँ से चंदन गली शुरू होती थी। उनकी आख़िरी मुलाक़ात एक गली से थी।',
      'गेट 2 तिथेच आहे, जिथून चंदन गल्ली सुरू व्हायची. त्यांची शेवटची भेट एका गल्लीशी होती.',
    ),
    note: L3('Gate 2 = the mouth of the lane.', 'गेट 2 = गली का मुहाना।', 'गेट 2 = गल्लीचं तोंड.'),
  });
  B.wire({
    id: 'crore',
    a: 'offer',
    b: 'ledger',
    gives: 'offer',
    sag: 60,
    lab: [1086, 640],
    r: -1.5,
    say: L3(
      'Nobody pays a crore and twenty lakh for a roof that leaks. They are paying for forty pages in blue ink.',
      'टपकती छत के एक करोड़ बीस लाख कोई नहीं देता। ये नीली स्याही वाले चालीस पन्नों के दाम हैं।',
      'गळक्या छपराचे एक कोटी वीस लाख कोणी देत नाही. ही निळ्या शाईतल्या चाळीस पानांची किंमत आहे.',
    ),
    note: L3('Not the roof. The forty pages.', 'छत नहीं। चालीस पन्ने।', 'छप्पर नाही. चाळीस पानं.'),
  });
  B.wire({
    id: 'room3',
    a: 'rent',
    b: 'receipt',
    gives: 'address',
    sag: 0,
    side: 70,
    lab: [614, 636],
    lw: 178,
    r: 2,
    say: L3(
      'Rent for room 3. A clutch plate for room 9. For a house nobody ever built it kept people very busy.',
      'कमरा 3 का किराया। कमरा 9 की क्लच प्लेट। जो घर किसी ने बनाया ही नहीं, उसने लोगों को बड़ा काम दिया।',
      'खोली 3 चं भाडं. खोली 9 ची क्लच प्लेट. जे घर कोणी बांधलंच नाही, त्याने लोकांना भरपूर काम दिलं.',
    ),
    note: L3('Rent, repairs, a house that never was.', 'किराया, मरम्मत, और घर था ही नहीं।', 'भाडं, दुरुस्ती, आणि घर नव्हतंच.'),
  });
  B.wire({
    id: 'wardc',
    a: 'boxes',
    b: 'annex',
    gives: 'archive',
    sag: 0,
    side: 60,
    lab: [614, 650],
    lw: 178,
    r: 2,
    say: L3(
      'First the houses are taken out of the list. Then the list is taken out of the city.',
      'पहले घर लिस्ट से निकाले। फिर लिस्ट शहर से निकाल दी।',
      'आधी घरं यादीतून काढली. मग यादीच शहरातून काढली.',
    ),
    note: L3('First the houses, then the list.', 'पहले घर, फिर लिस्ट।', 'आधी घरं, मग यादी.'),
  });
}

/* ---------- where one finds it: on the wall of the office, in the phone under Work, in the journal ---------- */
const BOARD_NOT = [
  'In the office of Rathod Motors a board hangs on the wall. So far there are only the outlines of tools on it.',
  'राठौड़ मोटर्स के दफ़्तर में दीवार पर एक बोर्ड टँगा है। अभी उस पर सिर्फ़ औज़ारों के निशान हैं।',
  'राठोड मोटर्सच्या ऑफिसात भिंतीवर एक फळा आहे. सध्या त्यावर फक्त हत्यारांच्या खुणा आहेत.',
];
HOOK.load.push(() => {
  if (typeof WORDS_ !== 'undefined') {
    for (const l of `Case board|केस बोर्ड|केसचा फळा
Loose ends|खुले सिरे|मोकळी टोकं
One loose end|एक खुला सिरा|एक मोकळं टोक
Holds|टिकता है|टिकतं
Walk along|आगे देखें|पुढे बघा
Take the red wire|लाल तार लें|लाल तार घ्या
Tie it here|यहाँ बाँधें|इथे बांधा
Let it go|छोड़ दें|सोडून द्या
Closer|पास से|जवळून
Close|बंद करें|बंद करा
Open the board|बोर्ड खोलें|फळा उघडा
Papers, wires, and what stands on two stands|काग़ज़, तार, और जो दो स्टैंड पर टिका है|कागद, तारा, आणि जे दोन स्टँडवर उभं आहे
{n} new papers|{n} नए काग़ज़|{n} नवे कागद`.split('\n')) {
      const [e, h, m] = l.split('|');
      if (!WORDS_[e]) WORDS_[e] = [h, m];
    }
    if (typeof LINES_ !== 'undefined') LINES_.L = null;
  }
  /* the wall */ if (typeof RATHOD !== 'undefined' && RATHOD.use)
    RATHOD.use.case = {
      get txt() {
        return CASEBOARD.ask ? CASEBOARD.ask.txt : 'Case board';
      },
      fn: () => (CASEBOARD.ask ? CASEBOARD.ask.fn() : CASEBOARD.open()),
      on: () => !!CASEBOARD.ask || CASEBOARD.on(),
    };
  /* the phone. In the journal it has a page of its own, so there it stays out of the list of work */ const news = () =>
    CASEBOARD.shown().filter(id => !CASEBOARD.read.has(id)).length;
  if (typeof JOBX !== 'undefined')
    JOBX.push(() =>
      CASEBOARD.on() && typeof PHONE !== 'undefined' && PHONE.on
        ? {
            t: 'Case board',
            s: news() ? trf('{n} new papers', { n: news() }) : 'Papers, wires, and what stands on two stands',
            ic: 'look',
            go: () => {
              phoneOff();
              CASEBOARD.open();
            },
          }
        : null,
    );
  if (typeof JN !== 'undefined' && typeof journalPage === 'function') {
    const at = JN.T.indexOf('People');
    JN.T.splice(at < 0 ? JN.T.length : at, 0, 'Case board');
    const f = journalPage;
    journalPage = function () {
      if (JN.T[JN.tab] !== 'Case board') {
        f();
        return;
      }
      const box = $('journal').querySelector('.bodyx'),
        ml = JN.ml;
      if (ml) ml.remove();
      box.innerHTML = '';
      const d = document.createElement('div');
      d.className = 'jr';
      box.appendChild(d);
      if (!CASEBOARD.on()) {
        const p = document.createElement('p');
        p.className = 'wide';
        p.textContent = BOARD_NOT[{ hi: 1, mr: 2 }[uiLang()] || 0];
        d.appendChild(p);
        return;
      }
      const c = document.createElement('canvas'),
        b = document.createElement('button');
      c.width = 1360;
      c.height = 880;
      c.className = 'wide';
      c.style.cssText = 'width:min(100%,820px);height:auto;border-radius:4px;display:block;cursor:pointer;margin-top:12px';
      CASEBOARD.paint(c.getContext('2d'), c.width, c.height);
      b.className = 'go wide';
      b.style.justifySelf = 'start';
      b.textContent = tr('Open the board');
      const go = () => {
        SCR.close('journal');
        CASEBOARD.open();
      };
      b.addEventListener('click', go);
      c.addEventListener('click', go);
      d.append(c, b);
    };
  }
});
