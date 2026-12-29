/* ============================================================
   18la  THE CANON of "The Price of Tomorrow": what the city remembers about Arjun Rathod.
         One small store, kept in the save, read by missions, talk, shops, phone and endings: CANON.get / add / know / pick / biz / once.
         People, districts, keys, the lines of the ledger and the pieces of evidence have their names here and nowhere else
   ============================================================ */
const CANON = (() => {
  const L3 = (e, h, m) => [e, h, m],
    C = {};
  /* ---------- the ten districts of the campaign, and which neighbourhoods of the map (PLACES) belong to them ---------- */
  C.DIST = {
    workshop: { n: L3('the workshop lanes', 'वर्कशॉप की गलियाँ', 'वर्कशॉपच्या गल्ल्या'), at: ['Dhobi Talao', 'Marine Lines'], start: 35 },
    market: { n: L3('the markets', 'बाज़ार', 'बाजार'), at: ['Kalbadevi', 'Crawford Market', 'Pydhonie'], start: 20 },
    promenade: { n: L3('the promenade', 'समंदर का किनारा', 'समुद्राचा किनारा'), at: ['Churchgate', 'Girgaon Chowpatty'], start: 20 },
    railway: { n: L3('the station quarter', 'स्टेशन का इलाक़ा', 'स्टेशनचा परिसर'), at: ['CSMT', 'Charni Road'], start: 20 },
    studios: { n: L3('the film quarter', 'फ़िल्मों का मोहल्ला', 'सिनेमांचा मोहल्ला'), at: ['Opera House', 'Khetwadi'], start: 20 },
    business: {
      n: L3('the office towers', 'दफ़्तरों का इलाक़ा', 'ऑफिसांचा परिसर'),
      at: ['Nariman Point', 'Fort', 'Flora Fountain', 'Cuffe Parade'],
      start: 15,
    },
    docks: { n: L3('the docks', 'गोदी', 'गोदी'), at: ['Ballard Estate', 'Masjid Bunder'], start: 20 },
    redev: { n: L3('the building sites', 'नई इमारतों का इलाक़ा', 'नव्या इमारतींचा परिसर'), at: ['Girgaon'], start: 20 },
    bridge: {
      n: L3('the hill and the bridge', 'पहाड़ी और पुल', 'टेकडी आणि पूल'),
      at: ['Malabar Hill', 'Walkeshwar', 'Malabar Point'],
      start: 15,
    },
    mixed: {
      n: L3('Colaba and the Gateway', 'कुलाबा और गेटवे', 'कुलाबा आणि गेटवे'),
      at: ['Colaba', 'Regal Circle', 'Gateway of India', 'Oval Maidan'],
      start: 20,
    },
  };
  /* ---------- people who remember. 0 = shut door, 50 = a decent acquaintance, 100 = would get up at night for him ---------- */
  C.FOLK = {
    savita: 45,
    kavya: 35,
    imran: 55,
    meera: 30,
    rustom: 55,
    sultan: 30,
    vikram: 30,
    patil: 40,
    neha: 25,
    chintu: 50,
    tai: 50,
    /* the lanes round the garage (M04) */ lata: 45,
    mhatre: 45,
    hamid: 40,
    pinky: 40,
    mahadev: 30,
  };
  /* ---------- the ledger: his father's hand. st: paid | let (forgiven) | gone (forgiven, and the address crossed out in red). It is the same for everybody who shows or asks for it ---------- */
  const row = (id, st, sum, who, home, work, note) => ({ id, st, sum, who, home, work, note });
  C.LEDGER = [
    row(
      'pednekar',
      'gone',
      850,
      L3('Baban Pednekar, conductor', 'बबन पेडणेकर, कंडक्टर', 'बबन पेडणेकर, कंडक्टर'),
      L3('Room 9, Meher Mansion, Chandan Lane', 'कमरा 9, मेहर मैंशन, चंदन गली', 'खोली 9, मेहर मॅन्शन, चंदन गल्ली'),
      L3('Scooter: clutch plate, cable', 'स्कूटर: क्लच प्लेट, केबल', 'स्कूटर: क्लच प्लेट, केबल'),
      L3('Whenever he can.', 'जब हो सके तब।', 'जमेल तेव्हा.'),
    ),
    row(
      'sunanda',
      'paid',
      60,
      L3('Sunanda, tea', 'सुनंदा, चाय', 'सुनंदा, चहा'),
      L3('The corner in front of us', 'सामने वाला कोना', 'समोरचा कोपरा'),
      L3('Stove burner, every second month', 'स्टोव का बर्नर, हर दूसरे महीने', 'स्टोव्हचा बर्नर, दर दोन महिन्यांनी'),
      L3('Paid in tea. Two glasses a day.', 'चाय में चुकता। दिन के दो गिलास।', 'चहात फिटलं. दिवसाला दोन ग्लास.'),
    ),
    row(
      'lobo',
      'gone',
      240,
      L3('Philomena Lobo, dressmaker', 'फ़िलोमेना लोबो, दर्ज़िन', 'फिलोमेना लोबो, शिवणकाम'),
      L3('Room 3, Meher Mansion, Chandan Lane', 'कमरा 3, मेहर मैंशन, चंदन गली', 'खोली 3, मेहर मॅन्शन, चंदन गल्ली'),
      L3('Sewing machine motor', 'सिलाई मशीन की मोटर', 'शिलाई मशीनची मोटर'),
      L3('Three daughters. Nothing to pay.', 'तीन बेटियाँ। कुछ नहीं लेना।', 'तीन मुली. काही घ्यायचं नाही.'),
    ),
    row(
      'school',
      'let',
      540,
      L3('Kulkarni Sir, night school', 'कुलकर्णी सर, नाइट स्कूल', 'कुलकर्णी सर, रात्रशाळा'),
      L3('Dhobi Talao', 'धोबी तालाब', 'धोबी तलाव'),
      L3('Six bicycles, brakes and chains', 'छह साइकिलें, ब्रेक और चेन', 'सहा सायकली, ब्रेक आणि चेन'),
      L3('Students do not pay.', 'पढ़ने वाले पैसे नहीं देते।', 'शिकणारे पैसे देत नाहीत.'),
    ),
    row(
      'gaikwad',
      'gone',
      320,
      L3('Lata Gaikwad, vegetables', 'लता गायकवाड, सब्ज़ी', 'लता गायकवाड, भाजी'),
      L3('Stall 22, Chandan Lane market', 'ठेला 22, चंदन गली बाज़ार', 'टपरी 22, चंदन गल्ली बाजार'),
      L3('Handcart wheel, lamp', 'ठेले का पहिया, बत्ती', 'हातगाडीचं चाक, दिवा'),
      L3('She will pay in the season.', 'सीज़न में दे देगी।', 'सीझनमध्ये देईल.'),
    ),
    row(
      'imran',
      'let',
      4000,
      L3('Imran Shaikh, driver', 'इमरान शेख़, ड्राइवर', 'इम्रान शेख, ड्रायव्हर'),
      L3('Second lane, above the bakery', 'दूसरी गली, बेकरी के ऊपर', 'दुसरी गल्ली, बेकरीच्या वर'),
      L3('Gearbox, his first car', 'गियरबॉक्स, उसकी पहली गाड़ी', 'गिअरबॉक्स, त्याची पहिली गाडी'),
      L3(
        'Not a debt. A share. He will be a partner one day.',
        'क़र्ज़ नहीं। हिस्सा है। एक दिन पार्टनर बनेगा।',
        'कर्ज नाही. वाटा आहे. एक दिवस भागीदार होईल.',
      ),
    ),
    row(
      'rustom',
      'paid',
      0,
      L3('Rustom', 'रुस्तम', 'रुस्तम'),
      L3('—', '—', '—'),
      L3('Everything', 'सब कुछ', 'सगळंच'),
      L3('He says: do not write me in. So I write him in.', 'कहता है मुझे मत लिख। इसीलिए लिखता हूँ।', 'म्हणतो मला लिहू नकोस. म्हणूनच लिहितो.'),
    ),
    row(
      'gawde',
      'gone',
      180,
      L3('Tukaram Gawde, handcarts', 'तुकाराम गावड़े, हाथगाड़ी', 'तुकाराम गावडे, हातगाड्या'),
      L3('Shed 2, Chandan Lane', 'शेड 2, चंदन गली', 'शेड 2, चंदन गल्ली'),
      L3('Two axles', 'दो धुरे', 'दोन आस'),
      L3('His back is worse than the cart.', 'उसकी कमर ठेले से ज़्यादा ख़राब है।', 'त्याची कंबर गाडीपेक्षा वाईट आहे.'),
    ),
    row(
      'site',
      'paid',
      9500,
      L3('Surya Cityworks, site office', 'सूर्या सिटीवर्क्स, साइट ऑफ़िस', 'सूर्या सिटीवर्क्स, साइट ऑफिस'),
      L3('Gate 2', 'गेट 2', 'गेट 2'),
      L3('Generator', 'जनरेटर', 'जनरेटर'),
      L3('Money sent back.', 'पैसे लौटा दिए।', 'पैसे परत पाठवले.'),
    ),
    row(
      'last',
      'gone',
      0,
      L3('—', '—', '—'),
      L3('Chandan Lane, all of it', 'चंदन गली, पूरी', 'चंदन गल्ली, सगळी'),
      L3('—', '—', '—'),
      L3('Gate 2, nine at night. Take the copy.', 'गेट 2, रात नौ बजे। कॉपी ले जाना।', 'गेट 2, रात्री नऊ. कॉपी घेऊन जा.'),
    ),
  ];
  C.line = id => C.LEDGER.find(q => q.id === id) || null;
  /* ---------- the voice message on Arjun's phone, never played before M09: short, dry, ordinary; it holds no clue and nothing depends on it. One entry = one breath, gap = the silence after it in seconds ---------- */
  C.VOICE = {
    sec: 31,
    say: [
      { t: L3('Arjun. It is Baba.', 'अर्जुन। बाबा बोल रहा हूँ।', 'अर्जुन. बाबा बोलतोय.'), gap: 0.9 },
      {
        t: L3(
          'The clutch plate for the old scooter, do you get it where you are? Here they want four hundred. For a plate.',
          'पुराने स्कूटर की क्लच प्लेट, उधर मिलती है क्या? यहाँ चार सौ माँग रहे हैं। एक प्लेट के।',
          'जुन्या स्कूटरची क्लच प्लेट, तिकडे मिळते का रे? इथे चारशे मागतायत. एका प्लेटचे.',
        ),
        gap: 1.2,
      },
      {
        t: L3(
          'Your mother has made bhakri. Too many again.',
          'तेरी माँ ने भाकरी बनाई है। फिर ज़्यादा बना दी।',
          'तुझ्या आईने भाकऱ्या केल्यात. परत जास्त केल्या.',
        ),
        gap: 1.6,
      },
      { t: L3('Call her. Not me. Her.', 'उसको फ़ोन कर। मुझे नहीं। उसको।', 'तिला फोन कर. मला नको. तिला.'), gap: 1.4 },
      { t: L3('That is all.', 'बस, इतना ही।', 'बस, एवढंच.'), gap: 0 },
    ],
  };
  /* ---------- papers: the same words on the shutter, in his hand, in the journal. head, then lines, then who signed ---------- */
  C.PAPER = {
    notice: {
      head: L3('NOTICE', 'नोटिस', 'नोटीस'),
      by: L3('City Estates Office, Ward C', 'नगर संपदा कार्यालय, वार्ड सी', 'नगर मालमत्ता कार्यालय, विभाग सी'),
      body: [
        L3(
          'The structure known as “Rathod Motors”, Dhobi Talao, stands on land whose title is in dispute.',
          '“राठौड़ मोटर्स”, धोबी तालाब, जिस ज़मीन पर है, उसके मालिकाना हक़ पर विवाद है।',
          '“राठोड मोटर्स”, धोबी तलाव, ज्या जमिनीवर आहे, तिच्या मालकी हक्काबद्दल वाद आहे.',
        ),
        L3(
          'It will be closed on the 30th of this month unless a valid title is shown before that day.',
          'उससे पहले पक्के काग़ज़ नहीं दिखाए गए, तो इस महीने की 30 तारीख़ को इसे बंद कर दिया जाएगा।',
          'त्याआधी पक्की कागदपत्रं दाखवली नाहीत, तर या महिन्याच्या 30 तारखेला ते बंद करण्यात येईल.',
        ),
        L3('Removing this notice is an offence.', 'यह नोटिस हटाना अपराध है।', 'ही नोटीस काढणं गुन्हा आहे.'),
      ],
      sign: L3('G. Kelkar, estates clerk', 'जी. केलकर, संपदा लिपिक', 'जी. केळकर, मालमत्ता लिपिक'),
    },
    receipt: {
      head: L3('RATHOD MOTORS', 'राठौड़ मोटर्स', 'राठोड मोटर्स'),
      by: L3('Dhobi Talao · No. 1187', 'धोबी तालाब · नं. 1187', 'धोबी तलाव · क्र. 1187'),
      body: [
        L3(
          'B. Pednekar, Room 9, Meher Mansion, Chandan Lane',
          'बी. पेडणेकर, कमरा 9, मेहर मैंशन, चंदन गली',
          'बी. पेडणेकर, खोली 9, मेहर मॅन्शन, चंदन गल्ली',
        ),
        L3('Scooter: clutch plate, cable. ₹850', 'स्कूटर: क्लच प्लेट, केबल। ₹850', 'स्कूटर: क्लच प्लेट, केबल. ₹850'),
        L3('To pay: whenever he can.', 'पैसे: जब हो सके तब।', 'पैसे: जमेल तेव्हा.'),
      ],
      sign: L3('S. Rathod', 'एस. राठौड़', 'एस. राठोड'),
    },
  };
  /* ---------- evidence. A piece counts once it is known; it is corroborated when two sources that have nothing to do with each other say so. src = where it can come from: never fewer than two, so nothing can be missed for good ---------- */
  C.PROOF = {
    address: {
      m: 'M01',
      n: L3('A house that never existed', 'एक घर जो कभी था ही नहीं', 'कधीच नसलेलं घर'),
      t: L3(
        'Meher Mansion, Chandan Lane: people lived there, my father repaired their things, and the records do not know it.',
        'मेहर मैंशन, चंदन गली: लोग वहाँ रहते थे, बाबा उनकी चीज़ें ठीक करते थे, और रिकॉर्ड में घर है ही नहीं।',
        'मेहर मॅन्शन, चंदन गल्ली: तिथे माणसं राहत होती, बाबा त्यांच्या वस्तू दुरुस्त करायचे, आणि नोंदींत ते घरच नाही.',
      ),
      src: ['ledger', 'receipt', 'baban', 'lata', 'post'],
    },
    notice: {
      m: 'M01',
      n: L3('The notice on the shutter', 'शटर पर लगा नोटिस', 'शटरवरची नोटीस'),
      t: L3(
        'The garage is to be closed on the 30th because of a “dispute of title” nobody ever told us about.',
        '“मालिकाना विवाद” के नाम पर गैरेज 30 तारीख़ को बंद होगा। ऐसे किसी विवाद की ख़बर हमें कभी नहीं दी गई।',
        '“मालकी हक्काच्या वादा”मुळे गॅरेज 30 तारखेला बंद होणार. असा वाद असल्याचं आम्हाला कधीच कळवलं नाही.',
      ),
      src: ['shutter', 'savita', 'office'],
    },
    market: {
      m: 'M04',
      n: L3('Stall 22', 'ठेला नंबर 22', 'टपरी क्रमांक 22'),
      t: L3(
        'Lata Gaikwad’s stall stood in Chandan Lane too. Her licence was “never issued”. The clerk who issued it signed with the same pen as the notice.',
        'लता गायकवाड का ठेला भी चंदन गली में था। लाइसेंस “कभी जारी नहीं हुआ”। देने वाले बाबू के दस्तख़त वही हैं जो नोटिस पर हैं।',
        'लता गायकवाडची टपरीही चंदन गल्लीत होती. परवाना “कधी दिलाच नाही”. देणाऱ्या कारकुनाची सही तीच, जी नोटिशीवर आहे.',
      ),
      src: ['ledger', 'licence', 'lata'],
    },
    jack: {
      m: 'M03',
      n: L3('Two stands, always', 'हमेशा दो स्टैंड', 'नेहमी दोन स्टँड'),
      t: L3(
        'They say the jack slipped. Baba never went under a car without two stands, and both stands were on their hook.',
        'कहते हैं जैक फिसल गया। बाबा दो स्टैंड के बिना कभी गाड़ी के नीचे नहीं गए, और दोनों स्टैंड अपनी जगह टँगे थे।',
        'म्हणतात जॅक घसरला. बाबा दोन स्टँडशिवाय कधीच गाडीखाली गेले नाहीत, आणि दोन्ही स्टँड जागेवर टांगलेले होते.',
      ),
      src: ['board', 'rustom'],
    },
    gate2: {
      m: 'M05',
      n: L3('Gate 2, nine at night', 'गेट 2, रात नौ बजे', 'गेट 2, रात्री नऊ'),
      t: L3(
        'The last line in the ledger is not a customer. It is an appointment.',
        'बही की आख़िरी लाइन कोई ग्राहक नहीं है। एक मुलाक़ात है।',
        'वहीतली शेवटची ओळ गिऱ्हाईक नाही. ती एक भेट आहे.',
      ),
      src: ['ledger', 'imran'],
    },
  };
  /* ---------- the store ---------- */
  const fresh = () => {
    const n = {};
    for (const k in C.DIST) n['trust.' + k] = C.DIST[k].start;
    for (const k in C.FOLK) n[k] = C.FOLK[k];
    return { v: 1, day: 1, n, ev: {}, biz: {}, dist: {}, pick: {}, done: {}, once: {}, log: [], cor: 0 };
  };
  let D = fresh(),
    hold = null,
    mark = null;
  const copy = o => JSON.parse(JSON.stringify(o)),
    ears = [],
    shout = (k, a, b, why) => {
      for (const f of ears)
        try {
          f(k, a, b, why);
        } catch (e) {
          console.warn('CANON', e.message);
        }
    };
  const note = (k, a, b, why) => {
    D.log.unshift([D.day, C.now || '', k, a, b, why || '']);
    if (D.log.length > 80) D.log.length = 80;
    shout(k, a, b, why);
  };
  /* 'family' = mother and sister together; 'trust' = the district he is standing in */
  const real = k => (k === 'trust' ? ['trust.' + C.here()] : k === 'family' ? ['savita', 'kavya'] : [k]);
  C.get = k => {
    const L = real(k);
    let s = 0;
    for (const q of L) {
      if (!(q in D.n)) {
        console.warn('CANON: no key ' + k);
        return 0;
      }
      s += D.n[q];
    }
    return s / L.length;
  };
  C.set = (k, v, why) => {
    for (const q of real(k)) {
      if (!(q in D.n)) {
        console.warn('CANON: no key ' + k);
        continue;
      }
      const a = D.n[q],
        b = clamp(+v || 0, 0, 100);
      if (a === b) continue;
      D.n[q] = b;
      note(q, a, b, why);
    }
    return C.get(k);
  };
  /* why = a short reason in English, for the history; the player sees who remembers it, not the number */
  C.add = (k, n, why) => {
    if (!(real(k)[0] in D.n)) {
      console.warn('CANON: no key ' + k);
      return 0;
    }
    for (const q of real(k))
      if (q in D.n) {
        const a = D.n[q],
          b = clamp(a + n, 0, 100);
        D.n[q] = b;
        note(q, a, b, why);
        C.tell && C.tell(q, b - a, why);
      }
    return C.get(k);
  };
  /* evidence: know('address', 'ledger') -> how many sources say so now. knows() = 0 unknown, 1 known, 2 and more corroborated */
  C.know = (id, src) => {
    if (!C.PROOF[id]) {
      console.warn('CANON: no evidence ' + id);
      return 0;
    }
    const e = D.ev[id] || (D.ev[id] = []);
    if (src && !e.includes(src)) {
      e.push(src);
      note('ev.' + id, e.length - 1, e.length, src);
    }
    return e.length;
  };
  C.knows = id => (D.ev[id] || []).length;
  C.sources = id => (D.ev[id] || []).slice();
  C.evidence = () => Object.keys(D.ev);
  /* decisions: the first answer counts. pick('m10.job', 'sultan'), picked('m10.job') */
  C.pick = (k, v) => {
    if (D.pick[k] === undefined) {
      D.pick[k] = v;
      note('pick.' + k, '', v);
    }
    return D.pick[k];
  };
  C.picked = k => D.pick[k];
  /* businesses and districts are small objects: biz('garage', { open: 1 }) changes, biz('garage') reads */
  const obj = (T, pre) => (id, o) => {
    const q = D[T][id] || (D[T][id] = {});
    if (o)
      for (const k in o)
        if (q[k] !== o[k]) {
          const a = q[k];
          q[k] = o[k];
          note(pre + '.' + id + '.' + k, a, o[k]);
        }
    return Object.assign({}, q);
  };
  C.biz = obj('biz', 'biz');
  C.district = obj('dist', 'dist');
  /* true only the first time: for money, gifts, keys, anything that must not come twice */
  C.once = k => {
    if (D.once[k]) return false;
    D.once[k] = 1;
    return true;
  };
  C.day = n => {
    if (n !== undefined && n !== D.day) {
      D.day = n;
      shout('day', D.day, n);
    }
    return D.day;
  };
  C.did = id => D.done[id] || 0;
  C.log = k => D.log.filter(q => !k || q[2] === k || q[2].startsWith(k + '.'));
  C.on = f => {
    ears.push(f);
  };
  /* where is he: the district of a place, of the player if none is given */
  C.here = (x = PL.x, z = PL.z) => {
    let b = 1e12,
      n = '';
    for (const p of PLACES) {
      const d = (p[0] - x) ** 2 + (p[1] - z) ** 2;
      if (d < b) {
        b = d;
        n = p[2];
      }
    }
    for (const k in C.DIST) if (C.DIST[k].at.includes(n)) return k;
    return 'mixed';
  };
  C.name = (k, i = typeof SUBS !== 'undefined' ? SUBS.li || 0 : 0) => {
    const d = k.startsWith('trust.') ? C.DIST[k.slice(6)] : C.DIST[k];
    if (d) return d.n[i];
    const c = CAST[k];
    return c ? (c.full || c.name)[i] : k;
  };
  /* ---------- a mission is all or nothing: what it changes counts when it is won. begin / point / lost / back / won are called by the mission code (18lb), nobody else needs them ---------- */
  C.begin = id => {
    hold = copy(D);
    mark = null;
    C.now = id;
  };
  C.point = () => (mark = copy(D));
  C.lost = () => {
    const m = mark;
    if (hold) D = hold;
    hold = null;
    C.now = '';
    return m;
  };
  C.back = m => {
    if (m) {
      D = copy(m);
      mark = m;
    }
  };
  C.won = (id, sec, again) => {
    if (again && hold) {
      const n = (hold.done[id] || 0) + 1;
      D = hold;
      D.done[id] = n;
    } else D.done[id] = (D.done[id] || 0) + 1;
    hold = mark = null;
    C.now = '';
    shout('done.' + id, D.done[id] - 1, D.done[id]);
  };
  C.busy = () => !!hold;
  /* ---------- in the save. While a mission runs, the state from before it is what gets saved ---------- */
  C.dump = () => copy(hold || D);
  C.load = s => {
    const f = fresh();
    hold = mark = null;
    C.now = '';
    if (!s || typeof s !== 'object') {
      D = f;
      return;
    }
    D = Object.assign(f, copy(s));
    D.n = Object.assign(fresh().n, s.n || {});
    for (const k in D.n) D.n[k] = clamp(+D.n[k] || 0, 0, 100);
    for (const k of ['ev', 'biz', 'dist', 'pick', 'done', 'once']) if (!D[k] || typeof D[k] !== 'object') D[k] = {};
    if (!Array.isArray(D.log)) D.log = [];
  };
  /* how far the old strand of the six corners is */ C.corners = n => {
    if (n !== undefined) D.cor = Math.max(D.cor || 0, n);
    return D.cor || 0;
  };
  return C;
})();
HOOK.save.canon = { get: () => CANON.dump(), set: s => CANON.load(s) };
/* what the player is told: who will remember it, never a number. Small steps stay silent, and nobody says it twice in a row */
CANON.tell = (k, d, why) => {
  if (Math.abs(d) < 3 || !GAME.on || (window.TESTING && !window.PLAYSCENES)) return;
  const t = GU.uTime.value;
  if (CANON.tk === k && t - (CANON.tt || -99) < 20) return;
  CANON.tk = k;
  CANON.tt = t;
  const n = CANON.name(k),
    i = typeof SUBS !== 'undefined' ? SUBS.li || 0 : 0;
  UI.toast(
    (d > 0
      ? ['{n} will remember this', '{n}: ये बात याद रहेगी', '{n}: हे लक्षात राहील']
      : ['{n} will not forget this', '{n}: ये बात भूली नहीं जाएगी', '{n}: हे विसरलं जाणार नाही'])[i].replace(
      '{n}',
      n[0].toUpperCase() + n.slice(1),
    ),
  );
};
