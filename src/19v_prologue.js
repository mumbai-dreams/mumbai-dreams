/* ============================================================
   19v  PROLOGUE: the city, told in moving ink before a new game begins. Drawings and engine: 19u_inkstage.js and build/pack/prologue.txt.
        PROLOGUE.play() -> a promise that is kept when it is over, watched to the end, skipped or broken (it never holds up the game)
        PROLOGUE.warm() gets the drawings ready while the menu is open. A new game shows it by itself, before its first mission makes its first step.
        Skip: hold Space, Enter, a mouse button, a finger or the lower button of a controller, as in every film
        The first film of the game can take over the last picture: SCN.M01_train.ink = (S, seconds) => { }. PROLOGUE.view() says where its lens has to stand,
        SCN.M01_train.title = { x: .05, y: .045, k: .42 } where the title stands in it (parts of the window and of the height between the bars) and how large
   ============================================================ */
const PROLOGUE = (() => {
  const P = { on: false, i: 0, t: 0, ph: '', hold: 0, tipT: 0, res: 1 },
    c01 = x => (x < 0 ? 0 : x > 1 ? 1 : x),
    go = (t, a, b) => c01((t - a) / (b - a)),
    es = x => x * x * (3 - 2 * x),
    mix = (a, b, k) => a + (b - a) * k,
    sin = Math.sin,
    has = f => {
      try {
        return f();
      } catch (e) {
        return undefined;
      }
    };
  /* ---------- what he says: English, Hindi, Marathi ---------- */
  const W = {
    city: [
      'Mumbai gives everyone a dream. Then it sends them the bill.',
      'मुंबई हर किसी को एक सपना देती है। फिर उसका बिल भेजती है।',
      'मुंबई प्रत्येकाला एक स्वप्न देते. मग त्याचं बिल पाठवते.',
    ],
    morning: [
      'Every morning the trains bring more dreams than the city has beds.',
      'हर सुबह ट्रेनें इतने सपने लाती हैं, जितने इस शहर में बिस्तर भी नहीं।',
      'रोज सकाळी ट्रेन इतकी स्वप्नं घेऊन येतात, की तेवढ्या खाटाही या शहरात नाहीत.',
    ],
    chawl: [
      'So people share. One tap, one wall, one wedding, one funeral. I grew up here.',
      'तो लोग बाँट लेते हैं। नल, दीवार, शादी, मातम। मैं यहीं पला हूँ।',
      'मग माणसं वाटून घेतात. नळ, भिंत, लग्न, दुःख. मी इथेच वाढलो.',
    ],
    hand: [
      'The bill comes every week. Nobody says theft. We say hafta.',
      'बिल हर हफ़्ते आता है। चोरी कोई नहीं कहता। हम कहते हैं, हफ़्ता।',
      'बिल दर आठवड्याला येतं. चोरी कोणी म्हणत नाही. आम्ही म्हणतो, हप्ता.',
    ],
    lamps: [
      'On every corner somebody owes the old man a favour. He never forgets one.',
      'हर नुक्कड़ पर किसी न किसी पर उस बूढ़े का एहसान है। वो एक भी नहीं भूलता।',
      'प्रत्येक नाक्यावर कोणावर तरी त्या म्हाताऱ्याचे उपकार आहेत. तो एकही विसरत नाही.',
    ],
    office: [
      'Complain, and it becomes a file. A file has no legs. It walks when you feed it.',
      'शिकायत करो तो फ़ाइल बनती है। फ़ाइल के पैर नहीं होते। खिलाओ, तो चलती है।',
      'तक्रार केली की फाईल होते. फाईलला पाय नसतात. खायला घातलं की चालते.',
    ],
    house: [
      'A man with a good smile sells tomorrow. And tells today to move out.',
      'अच्छी मुस्कान वाला एक आदमी आने वाला कल बेचता है। और आज से कहता है, घर ख़ाली करो।',
      'गोड हसणारा एक माणूस उद्याचा दिवस विकतो. आणि आजला सांगतो, घर रिकामं कर.',
    ],
    stamp: ['One stamp, and the house never existed.', 'एक मुहर, और वो घर कभी था ही नहीं।', 'एक शिक्का, आणि ते घर कधी नव्हतंच.'],
    cops: [
      'One officer looks at his shoes. One does not. They have transferred her eleven times.',
      'एक अफ़सर अपने जूते देखता है। एक नहीं देखती। उसके ग्यारह तबादले हो चुके हैं।',
      'एक अधिकारी स्वतःचे बूट बघतो. एक बघत नाही. तिच्या अकरा बदल्या झाल्यात.',
    ],
    ledger: [
      'My father kept one book. Who owed him money. And whom he had forgiven.',
      'बाबा की एक ही बही थी। किसका कितना बाक़ी है। और किसको माफ़ कर दिया।',
      'बाबांची एकच वही होती. कोणाचं किती बाकी आहे. आणि कोणाला माफ केलं.',
    ],
    shutter: [
      'The day he died there was a notice on his shutter. For once the office was on time.',
      'जिस दिन वो गए, उसी दिन शटर पर नोटिस लगा। पहली बार दफ़्तर वक़्त पर आया।',
      'ते गेले त्याच दिवशी शटरवर नोटीस लागली. पहिल्यांदाच सरकारी काम वेळेवर झालं.',
    ],
    train: [
      'I am Arjun Rathod. I stayed away five years. Now the bill has my name on it.',
      'मैं अर्जुन राठौड़। पाँच साल दूर रहा। अब बिल पर मेरा नाम लिखा है।',
      'मी अर्जुन राठोड. पाच वर्षं लांब राहिलो. आता बिलावर माझं नाव आहे.',
    ],
  };
  const HINT = ['Hold {k} to skip', 'छोड़ने के लिए {k} दबाए रखें', 'वगळण्यासाठी {k} दाबून ठेवा'],
    NAME = ['The Price of Tomorrow', 'आने वाले कल की क़ीमत', 'उद्याची किंमत'];
  const li = () => (typeof SUBS !== 'undefined' && SUBS.li) || 0;

  /* ---------- sound: a drone, a harmonium, one drum, and the noises of the city, all made here ---------- */
  const A = { C: null, bed: {}, next: 0, n: 0, dv: 0 },
    hz = s => 146.83 * Math.pow(2, s / 12);
  const level = () =>
    (typeof SND !== 'undefined' && SND.volume ? (has(() => SND.volume()) ?? 0.8) : 0.8) *
    ((typeof tune !== 'undefined' && tune.volume) || 1);
  /* a string over a flat bridge: its overtones rise and sink one after the other */
  const string = (f, sec, sd) => {
    const R = 24000,
      n = (R * sec) | 0,
      y = new Float32Array(n),
      H = Math.min(34, Math.floor(8200 / f));
    for (let h = 1; h <= H; h++) {
      const w = (TAU_ * f * h * Math.sqrt(1 + 4e-5 * h * h)) / R,
        c = 2 * Math.cos(w),
        ln = Math.log(h),
        dec = 0.32 + 0.022 * h,
        a0 = Math.pow(h, -0.35);
      let a = sin(h * 1.7 + sd),
        b = sin(h * 1.7 + sd - w),
        e = 0,
        de = 0;
      for (let i = 0; i < n; i++) {
        if (!(i & 63)) {
          const t = i / R,
            q = ln - Math.log(3 + 13 * Math.exp(-t / 1.1)),
            v = a0 * Math.exp(-t * dec) * (0.16 + Math.exp((-q * q) / 0.32)) * Math.min(1, t / 0.005) * Math.min(1, (sec - t) * 4);
          de = (v - e) / 64;
        }
        e += de;
        const s = c * a - b;
        b = a;
        a = s;
        y[i] += s * e;
      }
    }
    let m = 0;
    for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(y[i]));
    for (let i = 0; i < n; i++) y[i] /= m || 1;
    return y;
  };
  const TAU_ = Math.PI * 2;
  const buf = (y, r) => {
    const b = A.C.createBuffer(1, y.length, r);
    b.copyToChannel(y, 0);
    return b;
  };
  A.make = () => {
    A.str = [string(110.12, 4.6, 1), string(146.83, 4.6, 2), string(73.42, 5.2, 3), string(293.66, 2.2, 4)];
  };
  A.open = () => {
    const C = has(() => {
      if (typeof SND !== 'undefined' && SND.init && !window.GAME_AUDIO) SND.init();
      return window.GAME_AUDIO;
    });
    if (!C || !C.createGain || C.state === 'closed') return;
    if (C.state === 'suspended')
      has(() => {
        const p = C.resume();
        p && p.catch && p.catch(() => {});
      });
    A.C = C;
    if (!A.str) A.make();
    A.out = C.createGain();
    A.out.gain.value = 0;
    A.out.gain.setTargetAtTime(level(), C.currentTime, 0.15);
    const cp = C.createDynamicsCompressor();
    cp.threshold.value = -16;
    cp.ratio.value = 3.5;
    cp.connect(A.out);
    A.out.connect(C.destination);
    A.dry = cp;
    A.wet = C.createGain();
    A.wet.gain.value = 0.9;
    const cv = C.createConvolver(),
      n = (C.sampleRate * 2.4) | 0,
      ir = C.createBuffer(2, n, C.sampleRate);
    for (let k = 0; k < 2; k++) {
      const d = ir.getChannelData(k);
      let lp = 0;
      for (let i = 0; i < n; i++) {
        const t = i / C.sampleRate;
        lp += (Math.random() * 2 - 1 - lp) * (0.75 * Math.exp(-t * 1.5) + 0.06);
        d[i] = lp * Math.exp(-t * 2.7) * Math.min(1, t * 90);
      }
    }
    cv.buffer = ir;
    A.wet.connect(cv);
    cv.connect(cp);
    const nz = new Float32Array(C.sampleRate * 3);
    for (let i = 0; i < nz.length; i++) nz[i] = Math.random() * 2 - 1;
    A.nz = buf(nz, C.sampleRate);
    A.sb = A.str.map(y => buf(y, 24000));
    A.bed = {};
    A.n = 0;
    A.dv = 0;
    A.ck = 0;
    A.cn = 0;
    A.next = C.currentTime + 0.1;
    A.live = [];
  };
  const G_ = v => {
      const g = A.C.createGain();
      g.gain.value = v;
      return g;
    },
    F_ = (ty, f, q = 0.7, gn = 0) => {
      const b = A.C.createBiquadFilter();
      b.type = ty;
      b.frequency.value = f;
      b.Q.value = q;
      b.gain.value = gn;
      return b;
    };
  const send = (n, wet = 0.25, pan = 0) => {
    let e = n;
    if (pan && A.C.createStereoPanner) {
      e = A.C.createStereoPanner();
      e.pan.value = pan;
      n.connect(e);
    }
    e.connect(A.dry);
    if (wet) {
      const w = G_(wet);
      e.connect(w);
      w.connect(A.wet);
    }
  };
  const env = (t, a, h, r, v) => {
    const g = G_(0),
      q = g.gain;
    q.setValueAtTime(0, t);
    q.linearRampToValueAtTime(v, t + a);
    q.setValueAtTime(v, t + a + h);
    q.exponentialRampToValueAtTime(0.0004, t + a + h + r);
    return g;
  };
  const noise = (at, o) => {
    if (!A.C) return;
    const C = A.C,
      t = C.currentTime + at,
      s = C.createBufferSource(),
      f = F_(o.ty || 'bandpass', o.f, o.q || 0.8),
      g = env(t, o.a || 0.004, o.h || 0, o.d, o.v);
    s.buffer = A.nz;
    s.loop = true;
    if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + (o.a || 0.004) + (o.h || 0) + o.d);
    s.connect(f);
    f.connect(g);
    send(g, o.w ?? 0.2, o.p || 0);
    s.start(t, Math.random() * 2);
    s.stop(t + (o.a || 0.004) + (o.h || 0) + o.d + 0.05);
  };
  const tone = (at, f, o) => {
    if (!A.C) return;
    const C = A.C,
      t = C.currentTime + at,
      s = C.createOscillator(),
      g = env(t, o.a || 0.003, o.h || 0, o.d, o.v);
    s.type = o.ty || 'sine';
    s.frequency.setValueAtTime(f, t);
    if (o.f2) s.frequency.exponentialRampToValueAtTime(o.f2, t + (o.g || o.d));
    s.connect(g);
    send(g, o.w ?? 0.3, o.p || 0);
    s.start(t);
    s.stop(t + (o.a || 0.003) + (o.h || 0) + o.d + 0.05);
  };
  /* the harmonium: two reeds a hair apart, one below, one above, and the breath of the bellows */
  const reed = (at, s, d, v = 0.1) => {
    if (!A.C) return;
    const C = A.C,
      t = C.currentTime + at,
      f = hz(s),
      g = env(t, 0.12, Math.max(0.05, d - 0.12), 0.38, v),
      lp = F_('lowpass', 1300 + f * 2.1, 0.5),
      pk = F_('peaking', 880, 1.1, 7),
      tr = C.createOscillator(),
      td = G_(v * 0.085);
    for (const [ty, m, c, q] of [
      ['sawtooth', 1, -5, 0.4],
      ['sawtooth', 1, 6, 0.36],
      ['square', 0.5, 2, 0.11],
      ['sawtooth', 2, -2, 0.11],
    ]) {
      const o = C.createOscillator(),
        h = G_(q);
      o.type = ty;
      o.frequency.value = f * m;
      o.detune.value = c;
      o.connect(h);
      h.connect(lp);
      o.start(t);
      o.stop(t + d + 0.6);
    }
    tr.frequency.value = 4.4;
    tr.connect(td);
    td.connect(g.gain);
    tr.start(t);
    tr.stop(t + d + 0.4);
    lp.connect(pk);
    pk.connect(g);
    send(g, 0.38, 0.12);
  };
  const tune_ = (L, v) => {
    for (const [at, s, d] of L) reed(at, s, d, v * 1.5);
  };
  const drum = (at = 0, v = 0.8) => {
    tone(at, 112, { f2: 58, g: 0.16, d: 1.05, v: 0.5 * v, w: 0.5 });
    tone(at, 224, { f2: 116, g: 0.08, d: 0.3, v: 0.3 * v, w: 0.35 });
    noise(at, { ty: 'lowpass', f: 900, f2: 160, d: 0.1, v: 0.3 * v, w: 0.4 });
  };
  const pluck = (at, k, v, r = 1, p = 0) => {
    if (!A.C) return;
    const s = A.C.createBufferSource(),
      g = G_(v);
    s.buffer = A.sb[k];
    s.playbackRate.value = r;
    s.connect(g);
    send(g, 0.35, p);
    s.start(A.C.currentTime + at);
  };
  const coin = (at, v = 1) => {
    for (let i = 0; i < 4; i++) {
      const t = at + i * 0.085 + Math.random() * 0.04,
        k = 0.94 + Math.random() * 0.14;
      for (const [f, a, d] of [
        [3140, 0.034, 0.34],
        [4690, 0.022, 0.26],
        [6410, 0.013, 0.18],
      ])
        tone(t, f * k, { d, v: a * v, w: 0.25, p: 0.25 });
    }
  };
  const paper = (at, v = 1) => {
    noise(at, { f: 3300, q: 0.6, a: 0.02, d: 0.11, v: 0.16 * v });
    noise(at + 0.12, { f: 2300, q: 0.6, a: 0.03, d: 0.16, v: 0.12 * v });
  };
  const bang = (at, k = 1) => {
    tone(at, 104, { f2: 46, g: 0.11, d: 0.7, v: 0.66 * k, w: 0.6 });
    tone(at, 260, { f2: 120, g: 0.05, d: 0.15, v: 0.38 * k, w: 0.4 });
    noise(at, { ty: 'lowpass', f: 2600, f2: 200, d: 0.12, v: 0.62 * k, w: 0.6 });
    noise(at + 0.012, { f: 1800, d: 0.05, v: 0.3 * k, w: 0.5 });
  };
  const horn = (at, v = 1) => {
    for (const [f, p] of [
      [311, -0.3],
      [370, -0.3],
      [466, -0.25],
    ]) {
      if (!A.C) return;
      const C = A.C,
        t = C.currentTime + at,
        o = C.createOscillator(),
        g = env(t, 0.1, 1.0, 0.5, 0.03 * v),
        l = F_('lowpass', 1000, 0.6);
      o.type = 'sawtooth';
      o.frequency.value = f;
      o.connect(l);
      l.connect(g);
      send(g, 0.9, p);
      o.start(t);
      o.stop(t + 1.8);
    }
  };
  const clack = (at, v = 1) => {
    for (const d of [0, 0.11]) {
      noise(at + d, { f: 1150, q: 1.4, d: 0.045, v: 0.2 * v, w: 0.22 });
      tone(at + d, 78, { f2: 52, d: 0.12, v: 0.24 * v, w: 0.15 });
    }
  };
  /* what goes on for longer: each has a fader */
  const BEDS = {
    sea: g => {
      const l = F_('lowpass', 620),
        m = G_(1),
        s = loop_(l);
      lfo(m.gain, 0.11, 0.5);
      l.connect(m);
      m.connect(g);
      return [s];
    },
    rain: g => {
      const h = F_('highpass', 700),
        l = F_('lowpass', 6800),
        s = loop_(h),
        b = F_('bandpass', 2300, 0.5);
      h.connect(l);
      l.connect(g);
      b.connect(g);
      return [s, loop_(b, 0.83)];
    },
    wind: g => {
      const b = F_('bandpass', 480, 0.8),
        s = loop_(b);
      lfo(b.frequency, 0.17, 210);
      b.connect(g);
      return [s];
    },
    crowd: g => {
      const a = F_('bandpass', 420, 1.1),
        b = F_('bandpass', 880, 1.6),
        s = loop_(a, 0.6),
        u = loop_(b, 0.7),
        m = G_(0.6),
        n = G_(0.4);
      a.connect(m);
      b.connect(n);
      lfo(m.gain, 0.9, 0.22);
      lfo(n.gain, 1.7, 0.25);
      m.connect(g);
      n.connect(g);
      return [s, u];
    },
    rails: g => {
      const l = F_('lowpass', 190),
        m = F_('bandpass', 430, 0.9),
        e = G_(0.5),
        s = loop_(l),
        u = loop_(m, 0.9);
      l.connect(g);
      m.connect(e);
      e.connect(g);
      return [s, u];
    },
    room: g => {
      const l = F_('bandpass', 170, 2),
        m = G_(1),
        s = loop_(l);
      lfo(m.gain, 2.1, 0.2);
      l.connect(m);
      m.connect(g);
      return [s];
    },
    pen: g => {
      const b = F_('bandpass', 3600, 0.9),
        h = F_('highpass', 1700),
        s = loop_(b);
      b.connect(h);
      h.connect(g);
      return [s];
    },
  };
  const loop_ = (to, r = 1) => {
      const s = A.C.createBufferSource();
      s.buffer = A.nz;
      s.loop = true;
      s.playbackRate.value = r;
      s.connect(to);
      s.start(A.C.currentTime, Math.random() * 2);
      return s;
    },
    lfo = (p, f, k) => {
      const o = A.C.createOscillator(),
        g = G_(k);
      o.frequency.value = f;
      o.connect(g);
      g.connect(p);
      o.start();
      A.live.push(o);
      return o;
    };
  const bed = (k, v, s = 1.2) => {
    if (!A.C) return;
    let b = A.bed[k];
    if (!b) {
      if (v <= 0) return;
      const g = G_(0);
      b = A.bed[k] = { g, s: BEDS[k](g) };
      send(g, 0.12);
    }
    b.g.gain.setTargetAtTime(v, A.C.currentTime, s / 3);
  };
  A.tick = () => {
    const C = A.C;
    if (!C) return;
    if (A.ck > 0.01) {
      if (A.cn < C.currentTime) A.cn = C.currentTime + 0.05;
      while (A.cn < C.currentTime + 0.3) {
        clack(A.cn - C.currentTime, A.ck);
        A.cn += 0.58;
      }
    }
    if (A.next < C.currentTime - 0.5) A.next = C.currentTime + 0.05;
    while (A.next < C.currentTime + 0.3) {
      const k = A.n % 4;
      if (A.dv > 0.002) {
        const at = A.next - C.currentTime;
        pluck(Math.max(0, at), [0, 1, 1, 2][k], A.dv * [0.82, 0.8, 0.74, 1.05][k], 1, [-0.18, 0.1, 0.18, 0][k]);
      }
      A.n++;
      A.next += k === 3 ? 1.28 : 1.02;
    }
  };
  A.shut = (sec, keep) => {
    const C = A.C;
    if (!C) return;
    const t = C.currentTime,
      o = A.out,
      B = A.bed,
      L = A.live;
    o.gain.cancelScheduledValues(t);
    o.gain.setValueAtTime(o.gain.value, t);
    if (keep) {
      o.gain.setTargetAtTime(level() * 0.7, t, 0.3);
      o.gain.setTargetAtTime(0, t + keep, sec / 3);
    } else o.gain.setTargetAtTime(0, t, sec / 3);
    A.C = null;
    setTimeout(
      () => {
        for (const k in B) for (const s of B[k].s) has(() => s.stop());
        for (const s of L) has(() => s.stop());
        has(() => o.disconnect());
      },
      (sec + (keep || 0)) * 1000 + 600,
    );
  };

  /* ---------- his voice: the one the game has for him, only slower ---------- */
  const V = { M: null, at: 0, end: 0, src: null };
  V.ready = L => {
    /* the made voice takes a moment to compute: begun when the picture begins, heard when its time has come */
    V.M = null;
    V.L = L;
    const mode = typeof SET !== 'undefined' ? SET.voice : 1;
    if (mode === 0 || typeof VOICE === 'undefined' || !VOICE.say) return;
    V.mode = mode;
    const mr = li() === 2,
      d = (mr ? L[2] : L[1]).replace(/ॲ/g, 'अॅ'),
      C_ = (typeof CAST !== 'undefined' && CAST.raghu) || {},
      cp = has(() => camera.position) || { x: 0, z: 0 };
    V.a = { d, e: L[0], lg: mr ? 'mr' : 'hi' };
    V.who = Object.create(
      {
        o: { k: 'm' },
        get x() {
          return cp.x;
        },
        get z() {
          return cp.z;
        },
      },
      { mind: { value: { q: ((C_.f0 || 122) - 98) / 44 - 0.22, s: C_.seed || 77, old: false, mood: 0, tp: 'kind' } } },
    );
    if (mode === 2 || (VOICE.have && VOICE.mode === 'auto')) return;
    const n = VOICE.job ? VOICE.job.length : 0;
    has(() => VOICE.say(V.who, V.a, V.a.lg, 1));
    if (VOICE.job && VOICE.job.length > n) V.M = VOICE.job.pop().M;
  };
  V.work = () => {
    if (V.M && !V.M.done) V.M.run(46);
  };
  V.go = () => {
    /* -> seconds */
    const L = V.L;
    if (!L || (V.mode === undefined && !V.who)) return 0;
    if (V.mode === 2) {
      const p = has(() => {
        const q = SUBS.plan('raghu', L);
        SUBS.voice(CAST.raghu || CAST.any, q, {});
        return q.dur;
      });
      return p || 0;
    }
    if (!V.M) return V.who ? has(() => VOICE.say(V.who, V.a, V.a.lg, 1)) || 0 : 0;
    V.M.run(1e9);
    if (!A.C) return 0;
    const y = V.M.out,
      b = buf(y, 16000),
      s = A.C.createBufferSource(),
      g = G_(0.62),
      h = F_('highpass', 95),
      l = F_('lowpass', 5600),
      w = F_('peaking', 230, 0.9, 3);
    s.buffer = b;
    s.playbackRate.value = 1.08;
    s.connect(h);
    h.connect(w);
    w.connect(l);
    l.connect(g);
    send(g, 0.1);
    s.start(A.C.currentTime + 0.02);
    V.src = s;
    V.M = null;
    return y.length / 16000 / 1.08;
  };
  V.stop = () => {
    if (V.src) has(() => V.src.stop());
    V.src = null;
    V.M = null;
    has(() => VOICE.stop());
    has(() => SUBS.quiet());
  };

  /* ---------- the pictures. draw(layer, t, d) -> how a layer stands at this moment, or false. t = seconds since this picture began ---------- */
  /* how a drawing grows: first the outlines, then the hatching, then the wet brush */
  const grow = (t, s = 0, k = 1, w = 0) => {
    const q = t - s;
    return {
      ink: [
        es(go(q, 0.05, 1.9 * k)),
        go(q, 0.35 * k, 2.4 * k),
        go(q, 0.6 * k, 2.4 * k),
        go(q, 0.4 * k, 1.6 * k),
        go(q, 0.2, 0.8 * k),
        1,
        go(q, 0.2, 0.8),
      ],
      wash: es(go(q, 0.25 * k + w, 2.3 * k + w)),
      wa: go(q, 0.28, 0.85),
    };
  };
  const by = (o, q) => Object.assign(o, q),
    bob = (t, a, f, p) => a * sin(t * f + p);
  const crowd = (t, it) => {
    /* the people who come out of the station: four moments of a step, set where the eye of the drawing sees them */
    const S = INKST,
      sc = S.sc.crowd,
      vp = S.sc.station && S.sc.station.k.vp;
    if (!sc || !sc.ok || !vp) return;
    const n = sc.L.length >> 2,
      M = [],
      K = sc.k;
    for (let i = 0; i < 38; i++) {
      const h = k => {
          const v = sin((i + 1) * 91.7 + k * 37.3) * 43758.5;
          return v - Math.floor(v);
        },
        sp = 1.05 + 0.5 * h(1),
        u = (h(2) * 25 + sp * t) % 25,
        z = -12.4 + u,
        x0 = [-4.4, 0, 4.4, -8.8, 8.6, -11.6, -14.4, 11.4][i % 8] + (h(3) - 0.5) * 2,
        x = x0 * (1 + 0.012 * u) + (h(4) - 0.62) * u * 0.2;
      M.push([z, x, i, u, sp]);
    }
    M.sort((a, b) => a[0] - b[0]);
    for (const [z, x, i, u, sp] of M) {
      const d = [x - vp.e[0], 0 - vp.e[1], z - vp.e[2]],
        q = vp.R.map(r => r[0] * d[0] + r[1] * d[1] + r[2] * d[2]);
      if (q[2] < 5.2) continue;
      const px = vp.cx + (vp.f * q[0]) / q[2],
        py = vp.cy - (vp.f * q[1]) / q[2],
        m = vp.f / q[2],
        p = i % n,
        st = Math.floor((u / 1.42) * 4 + i) & 3,
        k = p * 4 + st,
        f = K.foot[k],
        a = go(u, 0, 1.2) * go(q[2], 5.2, 8.5) * go(t, 0.25 + 0.02 * i, 0.9 + 0.02 * i);
      if (a < 0.01) continue;
      S.layer(
        sc.L[k],
        { s: m / K.m, px: f[0], py: f[1], x: px - f[0], y: py - f[1], a, z: 0.08 + 0.5 * go(q[2], 32, 8) },
        it,
        S.cv.width,
        S.cv.height,
      );
    }
  };
  const recede = t => mix(1.17, 0.925, go(t, 0, 13)); /* the city falls back behind the train */
  const SC = [
    {
      id: 'city',
      d: 6.1,
      dk: 1,
      say: 'city',
      at: 1.5,
      cam: [
        [-70, 34, 1.17],
        [16, -8, 1.035],
      ],
      w: [450, 60],
      f: (l, t) => {
        const g = grow(t, l.n === 'sky' ? 0.1 : 0, 1.05, l.n === 'sky' ? 0 : 0.3);
        if (l.n === 'city') g.ink[2] = t < 1.7 ? 0.02 * go(t, 0.6, 1.6) : 0.02 + 0.66 * go(t, 1.7, 5.0) + 0.32 * go(t, 5, 5.6);
        return g;
      },
      cue: [
        [
          0.05,
          () => {
            A.dv = 0.2;
            bed('sea', 0.1, 2.5);
          },
        ],
        [
          0.9,
          () =>
            tune_(
              [
                [0, 12, 1.5],
                [1.45, 14, 0.65],
                [2.05, 15, 1.05],
                [3.05, 14, 0.5],
                [3.5, 12, 1.9],
              ],
              0.085,
            ),
        ],
        [3.05, () => drum(0, 0.45)],
        [5.6, () => horn(0, 0.8)],
      ],
    },
    {
      id: 'harbour',
      d: 4.7,
      say: 'morning',
      at: 1.0,
      cam: [
        [50, 16, 1.12],
        [-18, -6, 1.03],
      ],
      w: [1300, 900],
      f: (l, t) => {
        const n = l.n,
          g = grow(t, n === 'boat' ? 0.15 : 0, 0.85);
        if (n === 'train') by(g, { x: 1540 - 300 * Math.max(0, t - 0.7), ink: [1, 1, 1, 1, 1, 1, 1], wash: 1 });
        if (n === 'boats') by(g, { y: bob(t, 2.4, 1.3, 0), r: bob(t, 0.004, 1.05, 1), px: 700, py: 640 });
        if (n === 'boat') by(g, { y: bob(t, 5, 1.05, 2), r: bob(t, 0.008, 0.9, 0), px: 1150, py: 930 });
        return g;
      },
      after: (it, t) => INKST.birds(it, t, 0.8 * go(t, 0.9, 1.8), 760, 250, 900, 13, 15, 0.12),
      cue: [
        [
          0,
          () => {
            bed('sea', 0.16);
            bed('rails', 0.1, 2);
          },
        ],
        [
          0.5,
          () => {
            for (let i = 0; i < 7; i++) clack(i * 0.56, 0.34);
            tune_(
              [
                [0, 19, 1.15],
                [1.1, 17, 0.6],
                [1.7, 15, 0.55],
                [2.2, 17, 1.7],
              ],
              0.085,
            );
          },
        ],
      ],
    },
    {
      id: 'station',
      d: 4.6,
      also: ['crowd'],
      cam: [
        [-40, 24, 1.1],
        [36, -10, 1.05],
      ],
      w: [500, 300],
      f: (l, t, it) => {
        if (l.n === 'crowd') return { after: () => crowd(t, it) };
        if (l.n === 'he') return grow(t, 0.75, 0.85);
        return grow(t, 0, 0.8);
      },
      cue: [
        [
          0,
          () => {
            bed('sea', 0);
            bed('rails', 0.05);
            bed('crowd', 0.17, 1);
          },
        ],
        [
          0.3,
          () => {
            horn(0, 0.5);
            tune_(
              [
                [0, 19, 1],
                [1, 21, 0.5],
                [1.45, 22, 1],
                [2.4, 21, 0.5],
                [2.85, 19, 1.5],
              ],
              0.085,
            );
          },
        ],
        [2.9, () => drum(0, 0.4)],
      ],
    },
    {
      id: 'chawl',
      d: 6.6,
      say: 'chawl',
      at: 0.7,
      cam: [
        [-54, 30, 1.13],
        [14, -9, 1.025],
      ],
      w: [900, 200],
      f: (l, t) => (l.n === 'near' ? by(grow(t, 0.5, 0.9), { sway: [3.2, 1.6, 1.7] }) : grow(t, 0, 0.95)),
      cue: [
        [
          0,
          () => {
            bed('crowd', 0.07);
            bed('rails', 0);
            bed('wind', 0.05);
          },
        ],
        [
          0.4,
          () =>
            tune_(
              [
                [0, 17, 1],
                [1, 15, 0.5],
                [1.5, 14, 0.5],
                [2, 15, 0.9],
                [2.95, 12, 2.6],
              ],
              0.085,
            ),
        ],
        [2.2, () => noise(0, { ty: 'lowpass', f: 900, a: 0.12, d: 0.3, v: 0.1 })],
        [4.2, () => noise(0, { ty: 'lowpass', f: 760, a: 0.14, d: 0.34, v: 0.09 })],
      ],
    },
    {
      id: 'hand',
      d: 5.7,
      say: 'hand',
      at: 0.9,
      cam: [
        [-34, 0, 1.12],
        [26, 6, 1.05],
      ],
      w: [1500, 300],
      f: (l, t) => {
        const g = grow(t, 0, 0.8),
          e = 1 - Math.pow(1 - go(t, 1.05, 1.75), 3),
          a = Math.pow(go(t, 3.95, 4.85), 2.2);
        if (l.n === 'take') return by(grow(t, 0.3, 0.6), { x: 560 * (1 - e) + 760 * a, a: go(t, 0.8, 1.1) });
        if (l.n === 'notes') return by(g, { x: 760 * a });
        if (l.n === 'give') return by(g, { y: bob(t, 1.2, 1.3, 0) - 10 * go(t, 4, 4.5) });
        return g;
      },
      cue: [
        [
          0,
          () => {
            bed('crowd', 0.05);
            bed('wind', 0);
            A.dv = 0.15;
            tune_(
              [
                [0.2, 0, 3.6],
                [0.2, 7, 3.6],
              ],
              0.055,
            );
          },
        ],
        [1.35, () => drum(0, 0.85)],
        [
          3.9,
          () => {
            paper(0, 1.1);
            drum(0.05, 0.7);
          },
        ],
        [4.35, () => coin(0, 1)],
        [
          4.0,
          () =>
            tune_(
              [
                [0, 3, 0.8],
                [0.7, 2, 1.2],
              ],
              0.07,
            ),
        ],
      ],
    },
    {
      id: 'lamps',
      d: 5.8,
      dk: 1,
      say: 'lamps',
      at: 0.8,
      cam: [
        [0, 9, 1.025],
        [18, -8, 1.1],
      ],
      w: [800, 100],
      f: (l, t) => {
        const o = l.d.off;
        if (o === undefined) return grow(t, -0.5, 0.55);
        const on = 0.55 + 0.42 * o,
          k = t < on ? 1 : t < on + 0.06 ? 0.15 : t < on + 0.13 ? 0.7 : 0;
        return k ? { a: k * go(t, -0.1, 0.1) } : false;
      },
      cue: [
        [
          0,
          () => {
            bed('crowd', 0);
            bed('room', 0.05);
            A.dv = 0.1;
          },
        ],
        ...[0, 1, 2, 3, 4, 5].map(i => [
          0.55 + 0.42 * i,
          () => {
            drum(0, 0.5 + 0.07 * i);
            tone(0, 2100, { d: 0.03, v: 0.1 });
          },
        ]),
        [
          0.5,
          () =>
            tune_(
              [
                [0, -2, 2.6],
                [2.6, 0, 2.6],
              ],
              0.07,
            ),
        ],
      ],
    },
    {
      id: 'office',
      d: 6.6,
      say: 'office',
      at: 0.7,
      cam: [
        [-50, 14, 1.1],
        [34, -6, 1.05],
      ],
      w: [200, 100],
      f: (l, t, it) => {
        if (l.n !== 'file') return grow(t, 0, 0.8);
        const K = (INKST.sc.office || {}).k || {},
          T = K.tops,
          Z = K.z;
        if (!T) return grow(t, 0.5, 0.5);
        const H = [
          [1.35, 1.75],
          [2.25, 2.65],
          [5.05, 5.5],
        ];
        let a = 0,
          b = 0,
          u = 0;
        H.forEach(([p, q], i) => {
          if (t >= p) {
            a = i;
            b = i + 1;
            u = go(t, p, q);
          }
        });
        const e = es(u),
          x = mix(T[a][0], T[b][0], e),
          y = mix(T[a][1], T[b][1], e) - (74 * sin(Math.PI * u) * Z[0]) / mix(Z[a], Z[b], e),
          s = (1.35 * Z[0]) / mix(Z[a], Z[b], e);
        return by(grow(t, 0.5, 0.4), { px: T[0][0], py: T[0][1], x: x - T[0][0], y: y - T[0][1], s, r: 0.22 * sin(Math.PI * u) });
      },
      cue: [
        [
          0,
          () => {
            bed('room', 0.11);
            A.dv = 0.09;
          },
        ],
        ...[1.35, 2.25].map((t, i) => [
          t,
          () => {
            pluck(0, 3, 0.34, [1, 1.122][i]);
            pluck(0.17, 3, 0.3, [1.189, 1.335][i]);
            paper(0.38, 0.8);
          },
        ]),
        [4.35, () => coin(0, 1.1)],
        [
          5.05,
          () => {
            pluck(0, 3, 0.36, 1.498);
            pluck(0.16, 3, 0.33, 1.782);
            paper(0.42, 0.9);
          },
        ],
      ],
    },
    {
      id: 'house',
      d: 5.9,
      say: 'house',
      at: 0.8,
      cam: [
        [0, 42, 1.1],
        [0, -13, 1.035],
      ],
      w: [800, 500],
      f: (l, t, it) => {
        const K = (INKST.sc.house || {}).k || {},
          n = l.n,
          up = (a, b, h) => (1 - Math.pow(1 - go(t, a, b), 2.4)) * h - h,
          g = grow(t, -0.4, 0.7);
        if (n === 'far') return by(g, { y: -up(0.3, 3.6, 560) });
        if (n === 'left') return by(g, { y: -up(0.0, 2.6, 900) });
        if (n === 'right') return by(g, { y: -up(0.5, 3.2, 900) });
        if (n === 'mast') return by(g, { y: -up(0.4, 3.2, 640) });
        if (n === 'jib') return by(g, { y: -up(0.4, 3.2, 640), px: 560, py: 112, sx: Math.cos(0.55 * t - 0.9) });
        if (n === 'board') return by(grow(t, 1.2, 0.6), { y: -up(1.0, 2.4, 420), after: () => sign(it, t, -up(1.0, 2.4, 420), l.z) });
        if (n === 'house')
          return by(grow(t, -0.2, 0.7), {
            px: (K.pivot || [800])[0],
            py: (K.pivot || [0, 1037])[1],
            s: mix(1.16, 0.97, es(go(t, 0.2, 5.6))),
          });
        return g;
      },
      cue: [
        [
          0,
          () => {
            bed('room', 0);
            bed('wind', 0.09);
            A.dv = 0.12;
          },
        ],
        [
          0.3,
          () => {
            [0, 3, 5, 7, 10, 12].forEach((s, i) => reed(i * 0.62, s, 1.1, 0.065));
            tone(0, 62, { d: 3.4, a: 0.8, v: 0.12, f2: 88, g: 3 });
          },
        ],
        [1.5, () => drum(0, 0.5)],
        [2.9, () => drum(0, 0.5)],
        [4.3, () => drum(0, 0.7)],
      ],
    },
    {
      id: 'stamp',
      d: 3.9,
      say: 'stamp',
      at: 1.15,
      cam: [
        [0, 0, 1.04],
        [0, 0, 1.12],
      ],
      w: [700, 700],
      shake: 0.62,
      f: (l, t, it) => {
        if (l.n === 'fist') {
          const y = t < 0.62 ? -760 * (1 - Math.pow(go(t, 0.42, 0.62), 3)) : -820 * Math.pow(go(t, 1.05, 1.6), 1.7);
          return { y, r: -0.1 * go(t, 1.05, 1.6), px: 900, py: 500, z: 0.1 };
        }
        const g = grow(t, -0.3, 0.35);
        if (t >= 0.62) g.after = () => seal(it, t);
        return g;
      },
      over: (it, t) => {
        if (t > 2.95) INKST.flood(es(go(t, 2.95, 3.75)), 0.47, 0.62);
      },
      cue: [
        [
          0,
          () => {
            bed('wind', 0, 0.3);
            A.dv = 0;
          },
        ],
        [0.62, () => bang(0)],
        [
          2.95,
          () => {
            noise(0, { ty: 'lowpass', f: 300, f2: 1400, a: 0.5, d: 0.5, v: 0.16, w: 0.6 });
          },
        ],
      ],
    },
    {
      id: 'cops',
      d: 6.0,
      say: 'cops',
      at: 0.9,
      cam: [
        [-150, 10, 1.17],
        [150, -4, 1.17],
      ],
      w: [800, 200],
      cut: 1,
      f: (l, t) => grow(t, -0.3, 0.75),
      over: (it, t) => {
        if (t < 0.95) INKST.flood(1 - es(go(t, 0.05, 0.95)), 0.47, 0.62, 1);
        INKST.rain(t, 380 * go(t, 3.6, 5.6), 0.55 * go(t, 3.6, 4.6), 0, INKST.cv.width, INKST.cv.height);
      },
      cue: [
        [
          0,
          () => {
            bed('room', 0.05);
            A.dv = 0.12;
          },
        ],
        [
          0.5,
          () =>
            tune_(
              [
                [0, 15, 2.2],
                [2.2, 14, 1.3],
                [3.4, 10, 2.4],
              ],
              0.075,
            ),
        ],
        [2.9, () => drum(0, 0.55)],
        [3.6, () => bed('rain', 0.045, 3)],
      ],
    },
    {
      id: 'ledger',
      d: 6.0,
      say: 'ledger',
      at: 0.8,
      cam: [
        [0, -14, 1.03],
        [-20, 22, 1.17],
      ],
      w: [800, 100],
      f: (l, t) => {
        if (l.n === 'dust') return by(grow(t, -0.2, 0.5), { melt: es(go(t, 1.5, 4.6)) * 0.98 });
        if (l.n === 'cross') return { ink: [go(t, 4.6, 5.1), 1, 1, 1, 1, 1, 1] };
        return grow(t, l.n === 'book' ? 0.1 : 0, 0.7);
      },
      over: (it, t) => INKST.rain(t, 520, 0.62 * go(t, 0.1, 0.9) * go(it.out, 0.8, 0.1), 0, INKST.cv.width, INKST.cv.height),
      cue: [
        [
          0,
          () => {
            bed('rain', 0.085, 1.5);
            bed('room', 0);
            A.dv = 0.16;
          },
        ],
        [
          0.6,
          () =>
            tune_(
              [
                [0, 12, 1.5],
                [1.5, 10, 1],
                [2.5, 9, 0.8],
                [3.3, 7, 2.6],
              ],
              0.08,
            ),
        ],
        [4.6, () => noise(0, { f: 2600, q: 1.2, a: 0.06, d: 0.32, v: 0.16 })],
      ],
    },
    {
      id: 'shutter',
      d: 6.3,
      say: 'shutter',
      at: 0.8,
      cam: [
        [-42, 10, 1.055],
        [46, -8, 1.12],
      ],
      w: [900, 100],
      f: (l, t, it) => {
        const g = grow(t, l.n === 'old' ? 0.4 : 0, 0.8);
        if (l.n === 'yellow') g.wash = es(go(t, 1.9, 4.2));
        if (l.n === 'shutter') g.after = () => names(it, t, 'shop', 0.5, 1.5);
        if (l.n === 'paper') return t < 1.55 ? false : by(grow(t, 1.4, 0.25), { after: () => names(it, t, 'note', 1.62, 1.8) });
        return g;
      },
      over: (it, t) => INKST.rain(t + 40, 420, 0.42 * go(it.out, 0.8, 0.1), 0, INKST.cv.width, INKST.cv.height),
      cue: [
        [
          0,
          () => {
            bed('rain', 0.062);
            A.dv = 0.17;
          },
        ],
        [
          0.5,
          () =>
            tune_(
              [
                [0, 17, 1.2],
                [1.2, 15, 1.2],
                [2.4, 14, 1.1],
                [3.5, 12, 2.8],
              ],
              0.08,
            ),
        ],
        [
          1.75,
          () => {
            paper(0, 0.9);
            noise(0.1, { f: 900, d: 0.06, v: 0.3 });
          },
        ],
      ],
    },
    {
      id: 'train',
      d: 8.4,
      say: 'train',
      at: 1.0,
      cam: [
        [15, 8, 1.035],
        [-26, -10, 1.13],
      ],
      w: [300, 200],
      end: 1,
      f: (l, t, it) => {
        const n = l.n,
          g = grow(t, n === 'man' || n === 'shirt' ? 0.25 : 0, 0.8),
          j = 1.5 * sin(t * 11.2) * Math.pow(0.5 + 0.5 * sin(t * 5.6), 6) * go(t, 8.4, 7.4);
        const K = (INKST.sc.train || {}).k || {},
          v = K.vp || [249, 438];
        if (n === 'far') by(g, { px: v[0], py: v[1], s: recede(t) });
        if (n === 'mid') {
          const u = (t * 0.62 + 0.2) % 1,
            s = 0.035 / (0.035 + u * u * 0.9);
          return { px: v[0], py: v[1], s: s * 1.15, a: go(u, 0, 0.05) * go(u, 1, 0.8) * go(t, 0.6, 1.1), z: 0.1 };
        }
        if (n === 'coach' || n === 'man' || n === 'shirt') by(g, { y: j, z: 0.4 });
        /* hand and rail stay together */ if (n === 'shirt') g.sway = [6.5, 3.4, 6.2];
        if (n === 'far' && l.d.sign) g.after = () => far_(it, t, l);
        return g;
      },
      over: (it, t) => INKST.rain(t * 1.25, 640, 0.6 * go(t, 0.3, 1.4), 0, INKST.cv.width, INKST.cv.height),
      cue: [
        [
          0,
          () => {
            bed('rain', 0.08, 0.8);
            bed('rails', 0.3, 0.8);
            A.dv = 0.2;
            A.ck = 0.8;
            A.cn = A.C ? A.C.currentTime + 0.2 : 0;
          },
        ],
        [
          0.6,
          () =>
            tune_(
              [
                [0, 19, 1.2],
                [1.2, 21, 0.55],
                [1.75, 22, 1.15],
                [2.9, 24, 2.1],
                [5, 22, 0.55],
                [5.55, 21, 0.55],
                [6.1, 19, 2.2],
              ],
              0.1,
            ),
        ],
        [3.5, () => drum(0, 0.6)],
        [
          5.8,
          () => {
            drum(0, 0.7);
            horn(0.2, 1);
          },
        ],
        [
          7.6,
          () => {
            drum(0, 0.6);
            drum(0.42, 0.75);
            drum(0.8, 0.9);
          },
        ],
      ],
    },
  ];
  /* words that belong to a picture: painted once by the fonts of the game, pressed on the paper like a stamp */
  const words = () => {
    const F = (c, w, s, f, x, y, al = 'center', mw) => {
        c.font = w + ' ' + s + 'px ' + f;
        c.textAlign = al;
        c.textBaseline = 'middle';
        let k = 1;
        if (mw && c.measureText(P._s).width > mw) k = mw / c.measureText(P._s).width;
        c.save();
        c.translate(x, y);
        c.scale(k, 1);
        c.fillText(P._s, 0, 0);
        c.restore();
      },
      tx = (c, s, ...a) => {
        P._s = s;
        F(c, ...a);
      },
      Y = '"Yatra One",serif',
      B = '"Baloo 2",sans-serif',
      N = 'Anton,"Baloo 2",sans-serif';
    P.T = {};
    P.T.seal = INKST.words('seal', 900, 900, (c, w, h) => {
      c.strokeStyle = c.fillStyle = '#000';
      for (const [r, l] of [
        [418, 34],
        [372, 9],
      ]) {
        c.lineWidth = l;
        c.beginPath();
        c.arc(w / 2, h / 2, r, 0, 7);
        c.stroke();
      }
      tx(c, 'मंजूर', 400, 268, Y, w / 2, 372, 'center', 610);
      tx(c, 'APPROVED', 700, 126, B, w / 2, 590, 'center', 600);
      c.fillRect(190, 476, 520, 12);
    });
    P.T.sign = INKST.words('sign', 1024, 880, (c, w, h) => {
      c.fillStyle = '#000';
      tx(c, 'SURYA', 400, 264, N, 24, 150, 'left', 980);
      tx(c, 'CITYWORKS', 400, 264, N, 24, 414, 'left', 980);
      c.fillRect(28, 566, 700, 14);
      tx(c, 'Tomorrow belongs', 500, 124, B, 24, 666, 'left', 980);
      tx(c, 'to everyone.', 500, 124, B, 24, 792, 'left', 980);
    });
    P.T.far = INKST.words('far', 1024, 512, (c, w, h) => {
      c.fillStyle = '#000';
      tx(c, 'SURYA', 400, 168, N, 30, 100, 'left', 960);
      tx(c, 'CITYWORKS', 400, 168, N, 30, 262, 'left', 960);
      c.fillRect(34, 358, 560, 9);
      tx(c, 'Tomorrow belongs', 500, 76, B, 30, 414, 'left', 960);
      tx(c, 'to everyone.', 500, 76, B, 30, 480, 'left', 960);
    });
    P.T.shop = INKST.words('shop', 2048, 300, (c, w, h) => {
      c.fillStyle = '#000';
      tx(c, 'राठोड मोटर्स', 400, 190, Y, 560, 156, 'center', 960);
      tx(c, 'RATHOD MOTORS', 700, 150, B, 1530, 166, 'center', 960);
    });
    P.T.note = INKST.words('note', 512, 700, (c, w, h) => {
      c.fillStyle = '#000';
      tx(c, 'नोटीस', 400, 150, Y, w / 2, 110, 'center', 440);
      tx(c, 'NOTICE', 700, 84, B, w / 2, 226, 'center', 420);
      for (let i = 0; i < 8; i++) c.fillRect(50, 312 + i * 34, 412 - (i % 3) * 70, 8);
      c.lineWidth = 10;
      c.beginPath();
      c.arc(378, 612, 52, 0, 7);
      c.stroke();
    });
  };
  const quad = (id, k) => {
    const s = INKST.sc[id];
    return s && s.k && s.k[k];
  };
  const seal = (it, t) => {
    const c = quad('stamp', 'at'),
      q = quad('stamp', 'seal');
    if (!P.T || !c) return;
    const w = 130,
      h = 130,
      r = -0.16,
      C = Math.cos(r),
      S = sin(r),
      Q =
        q ||
        [
          [-w, -h],
          [w, -h],
          [-w, h],
          [w, h],
        ].map(([x, y]) => [c[0] + (x * C - y * S), c[1] + (x * S + y * C) * 0.62]);
    INKST.seal(P.T.seal, it, new Float32Array(Q.flat()), go(t, 0.6, 0.64) * (it.a ?? 1), 0.1);
  };
  const sign = (it, t, y, z) => {
    const q = quad('house', 'sign');
    if (P.T && q) INKST.seal(P.T.sign, it, new Float32Array(q.map(p => [p[0], p[1] + y]).flat()), go(t, 1.7, 2.5) * (it.a ?? 1), z);
  };
  const names = (it, t, k, a, b) => {
    const q = quad('shutter', k);
    if (P.T && q) INKST.seal(P.T[k], it, new Float32Array(q.flat()), go(t, a, b) * (it.a ?? 1), 0.08);
  };
  const far_ = (it, t, l) => {
    const K = (INKST.sc.train || {}).k || {},
      q = K.sign,
      v = K.vp,
      s = recede(t);
    if (P.T && q)
      INKST.seal(
        P.T.far,
        it,
        new Float32Array(q.map(p => [v[0] + (p[0] - v[0]) * s, v[1] + (p[1] - v[1]) * s]).flat()),
        go(t, 0.6, 1.6) * (it.a ?? 1),
        l.z,
      );
  };

  /* ---------- the page over the game ---------- */
  const css = `#prol{--u:min(100vw/1280,100vh/720);position:fixed;inset:0;z-index:13;background:#efe6d2;opacity:0;pointer-events:none;overflow:hidden;color:#17120f;font-family:"Baloo 2",system-ui,sans-serif;-webkit-user-select:none;user-select:none}#prol.on{opacity:1;pointer-events:auto}#prol.off{transition:opacity .55s;opacity:0}#prol canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#prol .w{position:absolute;left:50%;bottom:calc(var(--u)*30);transform:translateX(-50%);width:min(calc(var(--u)*1120),92vw);text-align:center;isolation:isolate;font-weight:700;font-size:calc(var(--u)*27*var(--sub,1));line-height:1.28;text-wrap:balance;opacity:0;transition:opacity .4s}#prol .w.on{opacity:1}#prol .w::before{content:"";position:absolute;inset:calc(var(--u)*-34) calc(var(--u)*-90);background:radial-gradient(closest-side,#efe6d2e8 0,#efe6d2c4 46%,#efe6d200 100%);z-index:-1}#prol .w.dk::before{background:radial-gradient(closest-side,#14110fa8 0,#14110f80 46%,#14110f00 100%)}#prol .w p{margin:0;--g:#efe6d2;text-shadow:0 0 calc(var(--u)*3) var(--g),0 0 calc(var(--u)*7) var(--g),0 0 calc(var(--u)*12) var(--g),0 0 calc(var(--u)*20) var(--g)}#prol .w.dk p{color:#f4ecd9;--g:#14110f}#prol .w .b{font-weight:500;font-size:.72em;line-height:1.4;opacity:.86;margin-top:.12em}#prol .w span{display:inline-block;white-space:pre;opacity:0;animation:prIn .5s ease-out forwards}@keyframes prIn{0%{opacity:0;filter:blur(.12em)}100%{opacity:1;filter:none}}
#prol .k{position:absolute;inset:0;background:#0c0a09;opacity:0}#prol .k.on{opacity:1}#prol .t{position:absolute;left:50%;top:50%;transform:translate(-50%,-56%);width:max-content;text-align:right;opacity:0;text-transform:uppercase}#prol .t.on{opacity:1}#prol .t h1{font:400 calc(var(--u)*268)/.98 Anton,Khand,sans-serif;letter-spacing:.012em;margin:0;color:#ffc21a;background:linear-gradient(#ffe39a 12%,#ffc21a 48%,#ee9f00 92%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}#prol .t.on h1{animation:prHit .5s cubic-bezier(.16,.84,.3,1)}@keyframes prHit{0%{transform:scale(1.10);opacity:0}40%{opacity:1}100%{transform:none}}#prol .t b{display:block;font:400 calc(var(--u)*62)/1.15 Anton,Khand,sans-serif;letter-spacing:.42em;margin-right:-.21em;color:#fff;opacity:0}#prol .t i{display:block;font:600 calc(var(--u)*22)/1.4 "Barlow Condensed",Khand,"Baloo 2",sans-serif;font-style:normal;letter-spacing:.44em;margin:calc(var(--u)*8) .16em 0 0;color:#e9e4d8;opacity:0}#prol .t i:not([lang=en]){letter-spacing:.06em;margin-right:0;font-size:calc(var(--u)*27)}#prol .t.on b{transition:opacity .5s .28s;opacity:1}#prol .t.on i{transition:opacity .7s .60s;opacity:1}
/* over the first film: only the picture and then the title, nothing that catches a hand */
#prol.tail{z-index:2;background:none;pointer-events:none}.over #prol.tail{visibility:hidden}#prol .t.sky{--u:calc(min(100vw/1280,100vh/720)*var(--tk,.42));left:calc(100vw*var(--tx,.05));top:calc(var(--bar,11.6vh) + (100vh - 2*var(--bar,11.6vh))*var(--ty,.045));transform:none;text-align:left;filter:drop-shadow(0 1px 2px #000b) drop-shadow(0 2px 14px #000a)}#prol .t.sky b,#prol .t.sky i{margin-right:0;margin-left:.05em}#prol .t.sky i{font-size:max(12px,calc(var(--u)*29))}#prol .t.sky i:not([lang=en]){font-size:max(14px,calc(var(--u)*40));margin-right:0}#prol .t.sky.on h1{animation:prSky 1s cubic-bezier(.2,.7,.2,1)}@keyframes prSky{0%{transform:scale(1.05);opacity:0}100%{transform:none;opacity:1}}#prol .t.sky.off{transition:opacity .8s;opacity:0}
.inkout #cine .bar{transition:none}.inkout #cine .bar.t{transform:translateY(-102%)}.inkout #cine .bar.b{transform:translateY(102%)}.inkout #skip{opacity:0!important}.inkgo #cine .bar{transition:transform 1.8s cubic-bezier(.45,0,.25,1)}
#prol .s{position:absolute;right:calc(var(--u)*30);top:calc(var(--u)*24);display:flex;align-items:center;gap:calc(var(--u)*9);font-weight:700;font-size:max(13px,calc(var(--u)*16));padding:calc(var(--u)*5) calc(var(--u)*13) calc(var(--u)*3) calc(var(--u)*7);background:#14110de6;color:#f4ecd9;border-radius:99px;opacity:0;transition:opacity .25s}#prol .s.on{opacity:1}#prol .s svg{width:calc(var(--u)*30);height:calc(var(--u)*30);min-width:24px;min-height:24px}#prol .s circle{fill:none;stroke-width:3.6}#prol .s .z{stroke:#fff3d633}#prol .s .a{stroke:#ffc21a;stroke-dasharray:100;stroke-dashoffset:100;transform:rotate(-90deg);transform-origin:50% 50%}#prol kbd{font:inherit;border:1.5px solid #f4ecd988;border-radius:4px;padding:0 .45em}`;
  let E = null;
  const dom = () => {
    if (E) return E;
    const s = document.createElement('style'),
      r = document.createElement('div');
    s.textContent = css;
    document.head.appendChild(s);
    r.id = 'prol';
    r.setAttribute('role', 'dialog');
    r.setAttribute('aria-label', 'Prologue');
    r.innerHTML =
      '<div class="k"></div><div class="w"><p class="a"></p><p class="b" lang="hi"></p></div><div class="t"><h1>Mumbai</h1><b>Dreams</b><i lang="en"></i></div><div class="s"><svg viewBox="0 0 36 36" aria-hidden="true"><circle class="z" cx="18" cy="18" r="15.915"/><circle class="a" cx="18" cy="18" r="15.915"/></svg><span></span></div>';
    document.body.appendChild(r);
    const q = c => r.querySelector(c);
    E = {
      r,
      k: q('.k'),
      w: q('.w'),
      a: q('.w .a'),
      b: q('.w .b'),
      t: q('.t'),
      i: q('.t i'),
      s: q('.s'),
      ring: q('.s .a'),
      lab: q('.s span'),
      cv: null,
    };
    return E;
  };
  const size = () => {
    const c = E.cv;
    if (!c) return;
    const d = Math.min(window.devicePixelRatio || 1, 2),
      w = innerWidth,
      h = innerHeight,
      k = Math.min(1, 4000 / (w * d), 2740 / (h * d)) * d * P.res,
      a = Math.max(2, Math.round(w * k)),
      b = Math.max(2, Math.round(h * k));
    if (c.width !== a || c.height !== b) {
      c.width = a;
      c.height = b;
    }
  };
  const say = (L, dk) => {
    const n = li(),
      a = L[n] || L[0],
      b = n === 0 ? L[1] : '',
      put = (e, s, d0) => {
        e.textContent = '';
        let k = 0;
        for (const w of s.split(' ')) {
          const q = document.createElement('span');
          q.textContent = w + ' ';
          q.style.animationDelay = (d0 + k * 0.055).toFixed(2) + 's';
          e.appendChild(q);
          k++;
        }
      };
    put(E.a, a, 0);
    put(E.b, b, 0.15);
    E.a.lang = ['en', 'hi', 'mr'][n];
    E.w.classList.toggle('dk', !!dk);
    E.w.classList.add('on');
    return Math.max(1.6, a.replace(/[\u0900-\u0903\u093a-\u094f]/g, '').length / (n ? 14 : 17) + 0.7);
  };
  const hush = () => {
    if (E) E.w.classList.remove('on');
  };
  P.tip = () => {
    P.tipT = 2.6;
  };
  const tips = dt => {
    const gp = typeof padsNow === 'function' && has(() => [...padsNow()].find(q => q && q.connected)),
      dn = !!(gp && gp.buttons[0] && gp.buttons[0].pressed);
    if (gp && gp.buttons.some((b, i) => b.pressed && i)) P.tipT = Math.max(P.tipT, 1.6);
    if (!dn) P.pf = 1;
    if (dn) P.pd = 1;
    const pad = P.pd || (typeof PAD !== 'undefined' && PAD.on),
      h = P.key > 0 || P.mouse || (dn && P.pf);
    P.hold = h ? Math.min(1, P.hold + dt / 0.85) : Math.max(0, P.hold - dt * 3);
    if (h) P.tipT = 1.6;
    P.tipT = Math.max(0, P.tipT - dt);
    const on = P.hold > 0 || P.tipT > 0;
    E.s.classList.toggle('on', on);
    const k = (pad ? 'p' : 'k') + li();
    if (P.lab !== k) {
      P.lab = k;
      E.lab.innerHTML = HINT[li()].replace('{k}', pad && typeof btnIcon === 'function' ? btnIcon(0) : '<kbd>Space</kbd>');
    }
    E.ring.style.strokeDashoffset = (100 - 100 * P.hold).toFixed(1);
    return P.hold >= 1;
  };
  /* nothing that is pressed now reaches the game */
  const SK = new Set(['Space', 'Enter', 'NumpadEnter', 'Escape', 'KeyE']);
  const EV = {
    keydown: e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      stop(e);
      if (SK.has(e.code) && !e.repeat) {
        P.key = 1;
      }
      P.tip();
    },
    keyup: e => {
      stop(e);
      if (SK.has(e.code)) P.key = 0;
    },
    pointerdown: e => {
      stop(e);
      if (P.t0 > 0.6) P.mouse = true;
      P.tip();
    },
    pointerup: e => {
      stop(e);
      P.mouse = false;
    },
    pointercancel: () => {
      P.mouse = false;
    },
    mousedown: e => stop(e),
    mouseup: e => stop(e),
    click: e => stop(e),
    touchstart: e => stop(e),
    contextmenu: e => stop(e),
    wheel: e => stop(e),
    blur: () => {
      P.key = 0;
      P.mouse = false;
    },
    resize: () => size(),
  };
  const stop = e => {
    e.stopImmediatePropagation && e.stopImmediatePropagation();
    if (e.cancelable && e.type !== 'pointerdown') e.preventDefault();
  };
  const listen = on => {
    for (const k in EV) window[on ? 'addEventListener' : 'removeEventListener'](k, EV[k], { capture: true, passive: false });
    document[on ? 'addEventListener' : 'removeEventListener']('visibilitychange', away);
  };
  const away = () => {
    if (!A.C) return;
    has(() => (document.hidden ? A.C.suspend() : A.C.resume()));
  };

  /* ---------- from picture to picture ---------- */
  const lens = (s, t) => {
    const [a, b] = s.cam,
      q = t / s.d,
      k = q < 1 ? q : 1 + 0.03 * (1 - Math.exp((1 - q) / 0.03)) /* it comes to rest before the edge of the sheet */,
      o = { x: mix(a[0], b[0], k), y: mix(a[1], b[1], k), z: mix(a[2], b[2], k) };
    if (s.shake !== undefined && t > s.shake) {
      const q = Math.exp(-(t - s.shake) * 9) * 15;
      o.x += sin(t * 71) * q;
      o.y += sin(t * 93 + 1) * q;
    }
    return o;
  };
  const item = (s, t, out) => {
    const it = { id: s.id, cam: lens(s, t), t, a: 1 - es(go(out, 0.15, 1)), seed: s.w, out };
    it.f = l => {
      const o = s.f(l, t, it);
      if (o && out > 0) o.melt = Math.max(o.melt || 0, 0.55 * out);
      return o;
    };
    it.after = s.after ? () => s.after(it, t) : null;
    return it;
  };
  const paint = (cur, t, old, ot) => {
    const L = [];
    if (old && ot < 1) L.push(item(old, old.d + ot * 0.95 + (P.late || 0), ot));
    const it = item(cur, t, 0);
    L.push(it);
    if (old && ot < 1 && old.over && !cur.cut) L.push({ raw: () => old.over(L[0], old.d + ot * 0.95) });
    if (cur.over) L.push({ raw: () => cur.over(it, t) });
    L[L.length - 1].cam = it.cam;
    INKST.frame(L);
  };
  const need = i => {
      const s = SC[i];
      if (!s) return;
      for (const id of [s.id, ...(s.also || [])])
        INKST.ready(id).catch(e => {
          P.bad = e;
        });
    },
    here = i => {
      const s = SC[i];
      return !s || [s.id, ...(s.also || [])].every(id => INKST.sc[id] && INKST.sc[id].ok);
    };
  const start = i => {
    const s = SC[i];
    P.i = i;
    P.t = 0;
    P.cq = (s.cue || []).slice().sort((a, b) => a[0] - b[0]);
    P.said = 0;
    P.until = 0;
    if (s.say) V.ready(W[s.say]);
    need(i + 1);
  };
  P.step = raw => {
    if (!P.on) return;
    const dt = Math.min(raw, 0.066);
    P.t0 += raw;
    try {
      if (INKST.lost) throw new Error('the graphics card let go of the drawings');
      if (tips(raw)) {
        finish(true);
        return;
      }
      size();
      /* a slow computer gets more time in each picture, or the first drawing never comes */ INKST.slice =
        P.ph === 'load' ? clamp(raw * 400, 24, 600) : !here(P.i + 1) && P.t > SC[P.i].d * 0.55 ? (P.t > SC[P.i].d - 0.8 ? 32 : 12) : 5;
      if (raw > 0.1) INKST.slice = Math.max(INKST.slice, Math.min(raw * 300, 600));
      INKST.tick();
      if (P.ph === 'load') {
        if (P.bad) throw P.bad;
        P.nl = (P.nl || 0) + 1;
        if ((P.t0 > 9 && P.nl > 90) || P.t0 > 40) throw new Error('the drawings took too long');
        if (here(0)) {
          P.ph = 'go';
          start(0);
        }
        return;
      }
      if (P.ph === 'title') {
        P.t += dt;
        A.tick();
        if (P.t > 2.7) finish(false);
        return;
      }
      const s = SC[P.i];
      P.t += dt;
      if (P.old) {
        P.ot += dt / 0.95;
        if (P.ot >= 1) {
          for (const id of [P.old.id, ...(P.old.also || [])]) INKST.drop(id);
          P.old = null;
        }
      }
      while (P.cq.length && P.cq[0][0] <= P.t) {
        const c = P.cq.shift();
        has(c[1]);
      }
      A.tick();
      V.work();
      if (s.say && !P.said && P.t >= s.at) {
        P.said = 1;
        const r = say(W[s.say], s.dk),
          v = V.go();
        P.until = P.t + Math.max(r, v + 0.35);
        P.vend = P.t + v;
      }
      if (P.until && P.t > P.until) {
        P.until = 0;
        hush();
      }
      bed('pen', P.t < 2 ? 0.05 * (0.5 + 0.5 * sin(P.t * 23)) * (1 - P.t / 2) : 0, 0.08);
      paint(s, P.t, P.old, P.ot);
      const quiet = SC[P.i + 1] && !SC[P.i + 1].say;
      if (P.t >= s.d && P.t > (P.vend || 0) + (quiet ? -2.5 : 0.25)) {
        if (s.end) {
          if (waits()) handOver();
          else title();
          return;
        }
        if (here(P.i + 1)) {
          P.late = P.t - s.d;
          P.old = SC[P.i + 1].cut ? null : s;
          if (!P.old) INKST.drop(s.id);
          P.ot = 0;
          const u = P.until ? P.until - P.t : 0,
            ve = P.vend - P.t;
          P.vend = 0;
          start(P.i + 1);
          if (quiet && u > 0) {
            P.until = u;
            P.vend = ve;
          }
        } else if (P.bad) throw P.bad;
        else if (P.t > s.d + 14) throw new Error('the next drawing did not come');
      }
      perf(raw);
    } catch (e) {
      console.error('prologue:', e);
      finish(true);
    }
  };
  /* a slower machine gets fewer pixels, not fewer pictures */
  const perf = raw => {
    if (raw > 0.4 || document.hidden) return;
    P.pn = (P.pn || 0) + 1;
    P.pt = (P.pt || 0) + raw;
    if (P.pn < 45) return;
    const m = P.pt / P.pn;
    P.pn = P.pt = 0;
    P.ms = m * 1000;
    if (m > 0.0245 && P.res > 0.5 && !window.TESTING) P.res = Math.max(0.5, P.res * (m > 0.04 ? 0.7 : 0.84));
  };
  const card = sky => {
      hush();
      if (!sky) E.k.classList.add('on');
      E.i.textContent = NAME[li()];
      E.i.lang = ['en', 'hi', 'mr'][li()];
      E.t.classList.add('on');
    },
    title = () => {
      P.ph = 'title';
      P.t = 0;
      V.stop();
      card();
      if (E.cv) E.cv.style.visibility = 'hidden';
      bed('rain', 0.035, 0.6);
      bed('rails', 0.18, 0.6);
      A.dv = 0.2;
      drum(0, 0.5);
      bang(0, 0.55);
      for (const s of [0, 7, 12, 19]) reed(0.02, s, 3.4, 0.062);
      reed(0.02, 24, 3.4, 0.04);
    };
  const finish = cut => {
    if (!P.on || P.ph === 'end') return;
    P.ph = 'end';
    const e = E;
    listen(false);
    hush();
    V.stop();
    A.shut(cut ? 0.5 : 3.2, cut ? 0 : 1.6);
    P.old = null;
    if (P.game && typeof CINE !== 'undefined')
      has(() => {
        CINE.fade = 1;
      });
    P.on = false;
    P.over = true;
    if (typeof PAD !== 'undefined' && PAD.b) PAD.b[0] = 1;
    e.k.classList.add('on');
    setTimeout(
      () => {
        if (!P.on) e.r.classList.add('off');
      },
      cut ? 60 : 260,
    );
    const clean = (P.clean = () => {
      if (P.clean !== clean) return;
      P.clean = null;
      e.r.classList.remove('on', 'off');
      e.k.classList.remove('on');
      e.t.classList.remove('on');
      e.s.classList.remove('on');
      has(() => INKST.shut());
      if (e.cv) {
        e.cv.remove();
        e.cv = null;
      }
    });
    setTimeout(clean, 900);
    const f = P.done;
    P.done = null;
    if (f) f(!cut);
  };
  P.skip = () => finish(true);
  /* ---------- the last picture becomes the real one. The ink stays over the game until the first picture of the film is there, then it goes, the dark parts first; the bars of the film close
     meanwhile, and the title stands in the real sky. Nobody can take over, or something fails: the ink goes by itself ---------- */
  const HEIR = 'M01_train',
    GONE = 1.8,
    TIT = [2.4, 5.4],
    mark = (c, on) => document.body.classList.toggle(c, on),
    noInk = () => {
      has(() => INKST.shut());
      if (E.cv) {
        E.cv.remove();
        E.cv = null;
      }
    };
  const waits = () => !!has(() => P.game && (CINE.S ? CINE.S.name : P.next) === HEIR && typeof SCN[HEIR].ink === 'function');
  const wipe = () => {
    const q = P.tail;
    P.tail = null;
    P.clean = null;
    if (q && q.sc !== undefined) OPTIC.scissor = q.sc;
    mark('inkout', false);
    mark('inkgo', false);
    E.r.classList.remove('on', 'off', 'tail');
    E.t.classList.remove('on', 'off', 'sky');
    for (const k of ['x', 'y', 'k']) E.t.style.setProperty('--t' + k, '');
    noInk();
    A.shut(0.5, 0);
  };
  const handOver = () => {
    P.ph = 'end';
    const q = (P.tail = { S: null, t: 0, s: 0, go: false, out: false, ti: 0, sc: undefined });
    listen(false);
    hush();
    V.stop();
    P.old = null;
    E.s.classList.remove('on');
    E.r.classList.add('tail');
    mark('inkout', true);
    if (typeof OPTIC !== 'undefined') {
      q.sc = OPTIC.scissor;
      OPTIC.scissor = false; /* the whole window is drawn until the bars have closed */
    }
    has(() => {
      CINE.fade = 1;
    });
    P.on = false;
    P.over = true;
    if (typeof PAD !== 'undefined' && PAD.b) PAD.b[0] = 1;
    P.clean = wipe;
    const f = P.done;
    P.done = null;
    if (f) f(true);
  };
  P.after = raw => {
    const q = P.tail;
    if (!q || q.out) return;
    q.t += raw;
    try {
      A.tick();
      const S = CINE.S,
        dt = Math.min(raw, 0.066);
      if (!q.S && S && S.name === HEIR) q.S = S;
      if (q.S ? S !== q.S || q.S.ended : q.t > 3) {
        /* skipped, or it never came */ q.out = true;
        mark('inkout', false);
        if (E.cv) {
          E.cv.style.transition = 'opacity .35s';
          E.cv.style.opacity = 0;
        }
        E.t.classList.add('off');
        A.shut(0.5, 0);
        setTimeout(() => {
          if (P.tail === q) wipe();
        }, 420);
        return;
      }
      if (!q.go && ((CINE.shot && CINE.shot.n > 3 && CINE.fade < 0.04) || q.t > 7)) {
        q.go = true;
        mark('inkout', false);
        mark('inkgo', true);
        bed('rain', 0, GONE);
        bed('rails', 0, GONE);
        if (q.S) has(() => SCN[HEIR].ink(q.S, GONE));
      }
      if (q.go) {
        q.s += dt;
        A.ck = 0.8 * (1 - go(q.s, 0, GONE));
      }
      if (E.cv) {
        const k = go(q.s, 0, GONE);
        P.t += dt;
        if (k >= 1 || INKST.lost) noInk();
        else {
          size();
          INKST.lift(k, () => paint(SC[P.i], P.t, null, 1));
        }
      }
      if (q.sc !== undefined && q.s > GONE + 0.05) {
        OPTIC.scissor = q.sc;
        q.sc = undefined;
        mark('inkgo', false);
      }
      if (q.ti === 0 && q.s >= TIT[0]) {
        q.ti = 1;
        const z = SCN[HEIR].title || {};
        for (const k of ['x', 'y', 'k']) if (z[k] >= 0) E.t.style.setProperty('--t' + k, z[k]);
        E.t.classList.add('sky');
        card(true);
        A.dv = 0.16;
        drum(0, 0.62);
        for (const [s, v] of [
          [-12, 0.05],
          [0, 0.06],
          [7, 0.055],
          [12, 0.055],
          [19, 0.045],
        ])
          reed(0.03, s, 3.2, v);
      }
      if (q.ti === 1 && q.s >= TIT[1]) {
        q.ti = 2;
        E.t.classList.add('off');
        A.shut(2.6, 0.3);
      }
      if (q.ti === 2 && q.s >= TIT[1] + 1) wipe();
    } catch (e) {
      console.error('prologue:', e);
      wipe();
    }
  };
  /* what the last picture sees once it rests, in metres: x along the train towards its head, y up from the rails, z out from the side of the coach, 0 0 0 below the middle of the door.
     dir = through the middle of the window, fov = its angle from top to bottom, mm = the lens of a picture 36 mm wide */
  P.view = (A_ = innerWidth / innerHeight) => {
    const f = 500 / Math.tan(((36.9 / 2) * Math.PI) / 180),
      c = INKST.matrix(lens(SC[SC.length - 1], 1e3), 0.4, A_ * 1e3, 1e3),
      x = (A_ * 500 - c.m[6]) / c.s - 800,
      y = (500 - c.m[7]) / c.s - 438,
      d = [-0.939 * f + 0.344 * x, -y, -0.344 * f - 0.939 * x],
      l = Math.hypot(...d);
    return {
      eye: [3.4, 2.42, 1.93],
      dir: d.map(v => v / l),
      fov: (2 * Math.atan(500 / c.s / f) * 180) / Math.PI,
      mm: (36 * f * c.s) / (A_ * 1e3),
    };
  };
  /* the drawings are fetched and the strings are made while the menu is open */
  P.warm = () =>
    P.w ||
    (P.w = (async () => {
      await INKST.open();
      if (!A.str) A.make();
    })().catch(e => {
      P.w = null;
      console.warn('prologue:', e.message);
    }));
  const fonts = () =>
    document.fonts && document.fonts.load
      ? Promise.race([
          Promise.all(
            ['400 40px "Yatra One"', '700 40px "Baloo 2"', '500 40px "Baloo 2"', '400 40px Anton', '600 40px "Barlow Condensed"'].map(f =>
              document.fonts.load(f, 'Aमं'),
            ),
          ),
          new Promise(r => setTimeout(r, 700)),
        ]).catch(() => {})
      : Promise.resolve();
  P.play = (o = {}) => {
    if (P.on) return P.pr;
    if (P.clean) P.clean();
    /* somebody wants it again at once */ return (P.pr = new Promise(res => {
      P.done = res;
      P.on = true;
      P.over = false;
      P.game = !!o.game;
      P.ph = 'load';
      P.bad = null;
      P.i = P.t = P.t0 = P.nl = 0;
      P.old = null;
      P.ot = 0;
      P.hold = 0;
      P.next = o.next;
      P.key = P.pd = P.pf = 0;
      P.mouse = false;
      P.res = 1;
      P.vend = 0;
      P.lab = '';
      P.tipT = o.game ? 4.5 : 2.6;
      try {
        dom();
        if (E.cv) E.cv.remove();
        const c = (E.cv = document.createElement('canvas'));
        E.r.insertBefore(c, E.r.firstChild);
        E.r.classList.remove('off');
        E.r.classList.add('on');
        listen(true);
        size();
        document.activeElement && document.activeElement.blur && has(() => document.activeElement.blur());
        (async () => {
          await INKST.open();
          if (!P.on) return;
          INKST.show(c);
          has(() => A.open());
          await fonts();
          if (!P.on) return;
          words();
          need(0);
        })().catch(e => {
          P.bad = e;
        });
      } catch (e) {
        console.error('prologue:', e);
        finish(true);
      }
    }));
  };
  /* one picture at one moment, for our own checks */
  P.pose = async (id, t, before, k = 1) => {
    dom();
    if (id === 'sky') {
      E.r.classList.add('on', 'tail');
      E.t.classList.add('sky');
      card(true);
      return;
    }
    if (!E.cv) {
      E.cv = document.createElement('canvas');
      E.r.insertBefore(E.cv, E.r.firstChild);
      E.r.classList.add('on');
      size();
      await INKST.open();
      INKST.show(E.cv);
      await fonts();
      words();
      INKST.slow = true;
    }
    E.k.classList.remove('on');
    E.t.classList.remove('on');
    if (id === 'title') {
      card();
      return;
    }
    const s = SC.find(q => q.id === id);
    const old = before && SC.find(q => q.id === before);
    for (const q of [s.id, ...(s.also || []), ...(old ? [old.id, ...(old.also || [])] : [])]) await INKST.ready(q);
    P.late = 0;
    paint(s, t, old || null, k);
    if (s.say && t >= s.at) say(W[s.say], s.dk);
    else hush();
  };
  P.SC = SC;
  P.W = W;
  P.A = A;
  return P;
})();
/* ---------- into the game: at the very start of the first mission of a NEW game. The city, the mission and its first film stand still behind it and begin when it is over ---------- */
if (typeof startGame === 'function' && typeof startMission === 'function') {
  let fresh = false;
  const sg = startGame,
    sm = startMission;
  startGame = function (c) {
    fresh = !c;
    return sg(c);
  };
  startMission = function (i) {
    if (!fresh || i !== 0 || GAME.active || (typeof cineOff === 'function' && cineOff()) || window.NOPROLOGUE) return sm(i);
    fresh = false;
    const j = SND.jingle;
    SND.jingle = () => {};
    try {
      sm(i);
    } finally {
      SND.jingle = j;
    }
    PROLOGUE.play({ game: true });
  };
  /* should a new game ever begin another way: then before its first film. (A second try or the journal uses other names, and is no new game) */
  if (typeof film === 'function') {
    const ff = film;
    film = function* (name, ctx) {
      if (fresh && (name === 'M01_train' || name === 'intro') && !(typeof cineOff === 'function' && cineOff()) && !window.NOPROLOGUE) {
        fresh = false;
        PROLOGUE.play({ game: true, next: name });
        yield () => !PROLOGUE.on;
      }
      return yield* ff(name, ctx);
    };
  }
}
if (typeof frame === 'function') {
  const f0 = frame;
  frame = function (dt, raw) {
    if (PROLOGUE.on) {
      PROLOGUE.step(raw === undefined ? dt : raw);
      return;
    }
    const r = f0(dt, raw);
    if (PROLOGUE.tail && !GAME.paused) PROLOGUE.after(raw === undefined ? dt : raw);
    return r;
  };
}
if (typeof pauseGame === 'function') {
  const f0 = pauseGame;
  pauseGame = function (b) {
    if (PROLOGUE.on && b) {
      PROLOGUE.tip();
      return;
    }
    return f0(b);
  };
}
if (!window.TESTING) {
  const t = setInterval(() => {
    if (!window.READY) return;
    window.clearInterval(t);
    setTimeout(() => {
      if (!(typeof GAME !== 'undefined' && GAME.on)) PROLOGUE.warm();
    }, 1200);
  }, 600);
}
