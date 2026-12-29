/* ============================================================
   17d  RADIO: five stations that do not exist, with music, hosts, advertisements, and news about what really happened to you. They go on
        while nobody listens: come back and the song has moved on. Sets play in cars, in the pocket, in shops and tea stalls. Also here:
        announcements at stations and in buses, the wedding band, the man with the harmonium, a dance floor behind a wall, street sellers.
        SND.radio() next station, gives its name · SND.radioOn() its number, 0 = off · SND.tuneTo(n) · SND.stations = names ·
        SND.announce(marathi, hindi, english, chime, { x, z, bus }) -> seconds · SND.setWords(0|1) what the radio says on screen
   ============================================================ */
{
  const S = SND,
    T = S.tools,
    now = () => S.C.currentTime,
    R0 = n => {
      const f = RNG(n * 7717 + 5);
      return f;
    },
    some = (a, R = fxr) => a[(R() * a.length) | 0];
  const ST = [
    null,
    {
      id: 'taxi',
      name: 'Taxi FM',
      dev: 'पुरानी धुनें',
      lang: 'hi',
      host: 'tara',
      style: 'film',
      run: ['sign', 'song', 'dj', 'song', 'ads', 'song', 'dj', 'song'],
    },
    {
      id: 'lofi',
      name: 'Monsoon Lo-fi',
      dev: 'रात का सफर',
      lang: 'hi',
      host: 'megha',
      style: 'lofi',
      run: ['sign', 'song', 'song', 'dj', 'song', 'ads', 'song'],
    },
    {
      id: 'dhol',
      name: 'Dhol Naka',
      dev: 'ढोल नाका',
      lang: 'mr',
      host: 'gajya',
      style: 'folk',
      run: ['sign', 'song', 'dj', 'song', 'song', 'ads', 'song', 'dj'],
    },
    {
      id: 'katta',
      name: 'Khabar Katta',
      dev: 'खबर कट्टा',
      lang: 'mr',
      host: 'desai',
      style: 'film',
      short: 12,
      run: ['sign', 'news', 'ads', 'talk', 'song', 'talk', 'ads'],
    },
    {
      id: 'hello',
      name: 'Hello Kaun',
      dev: 'हेलो कौन',
      lang: 'hi',
      host: 'tinku',
      style: 'folk',
      short: 12,
      run: ['sign', 'call', 'ads', 'call', 'song'],
    },
  ];
  S.stations = ST.map(s => (s ? s.name : 'Off'));
  S.stationNotes = ST.map(s => (s ? s.dev : 'The street has its own music'));
  const EVEN = {
    film: 4.3,
    folk: 3.8,
    lofi: 5.4,
    band: 4.4,
    club: 2.5,
    desk: 0.85,
    solo: 5,
  }; /* brings every kind of music to about 2 dB under the hosts */
  const word = () => (typeof RWORDS !== 'undefined' ? RWORDS : null),
    wet = () => (S.rainK || 0) > 0.12,
    est = (d, r) => 0.3 + (d.length * 0.079) / r;

  /* ---------- voices: the shared mouth of 19l; the computer's own Hindi or Marathi voice instead, if it has one that works offline ---------- */
  const VO = { job: [], keep: new Map(), n: 0 },
    SS = window.speechSynthesis;
  const local = lang => {
    if (!SS || typeof VOICE === 'undefined' || VOICE.mode !== 'auto') return null;
    try {
      const L = SS.getVoices().filter(v => v.localService),
        f = k => L.find(v => new RegExp('^' + k + '([-_]|$)', 'i').test(v.lang));
      return lang === 'en' ? f('en-IN') || f('en') : f(lang) || f('hi') || null;
    } catch (e) {
      return null;
    }
  };
  const line = (w, d, e, lang, o) =>
    Object.assign(
      { w: typeof w === 'string' ? word().who[w] : w, d, e, lang, s: est(d, (typeof w === 'string' ? word().who[w] : w).rate) },
      o,
    );
  /* start making a line ahead of time; the work is spread over many pictures */
  const prep = L => {
    if (L.x || L.asked) return;
    L.asked = 1;
    if (typeof VOICE === 'undefined' || VOICE.mode === 'off') {
      L.none = 1;
      return;
    }
    const k = L.d + L.w.seed,
      h = VO.keep.get(k);
    if (h) {
      L.x = h;
      return;
    }
    if (local(L.lang)) {
      L.own = 1;
      return;
    }
    VO.job.push(L);
  };
  const opts = w => ({ f0: w.f0, k: w.k, rate: w.rate, seed: w.seed, old: 0, breath: w.f ? 0.11 : 0.06, soft: w.f ? 0.34 : 0.42 });
  const work = () => {
    const L = VO.job[0];
    if (!L) return;
    if (!L.p) {
      L.p = VOICE.maker
        ? VOICE.maker(VOICE.glide(VOICE.score(VOICE.sounds(L.d), opts(L.w))), opts(L.w))
        : { cut: L.d.match(/[^।.!?,]+[।.!?,]*\s*/g) || [L.d], out: [] };
    }
    const p = L.p;
    if (p.run) {
      p.run(40);
      if (!p.done) return;
      L.x = p.out;
    } else {
      const c = p.cut.shift();
      if (c && c.trim()) p.out.push(VOICE.render(c, opts(L.w)));
      if (p.cut.length) return;
      let n = 0;
      for (const a of p.out) n += a.length;
      const x = new Float32Array(n);
      n = 0;
      for (const a of p.out) {
        x.set(a, n);
        n += a.length;
      }
      L.x = x;
    }
    L.p = null;
    VO.job.shift();
    VO.keep.set(L.d + L.w.seed, L.x);
    if (VO.keep.size > 50) VO.keep.delete(VO.keep.keys().next().value);
  };
  /* let a line sound at time t; gives its length */
  const utter = (L, t, dst, g, far) => {
    if (L.own) {
      const v = local(L.lang);
      if (v && !SS.speaking && g > 0)
        try {
          const u = new SpeechSynthesisUtterance(L.d);
          u.voice = v;
          u.lang = v.lang;
          u.pitch = clamp((L.w.f ? 1.15 : 0.88) * Math.sqrt(L.w.f0 / (L.w.f ? 200 : 122)), 0.5, 1.8);
          u.rate = clamp(L.w.rate * 0.95, 0.7, 1.6);
          u.volume = clamp(g * S.volume() * tune.volume * S.lv.music * 0.8, 0, 1);
          SS.speak(u);
          VOICE.own = (VOICE.own || 0) + 1;
        } catch (e) {}
      return (L.d.length * 0.078) / L.w.rate + 0.2;
    }
    if (!L.x) return L.s;
    const C = S.C,
      b = L.b || (L.b = C.createBuffer(1, L.x.length, 16000));
    if (!L.in) {
      b.copyToChannel(L.x, 0);
      L.in = 1;
    }
    const s = C.createBufferSource(),
      a = T.gain(g, dst);
    s.buffer = b;
    if (L.tel) {
      /* down a telephone line */ const h = T.filt('highpass', 420, 0.7, a),
        l = T.filt('lowpass', 2900, 0.9, h);
      s.connect(l);
    } else s.connect(a);
    s.start(t);
    s.onended = () => a.disconnect();
    return L.x.length / 16000;
  };

  /* ---------- the news desk: what really happened, noted once a second and told once ---------- */
  const NW = { L: [], was: null, t: 0, jam: 0 },
    near = (x, z) => {
      let b = 1e9,
        r = null;
      if (typeof PLACES !== 'undefined')
        for (const p of PLACES) {
          const d = hyp(p[0] - x, p[1] - z);
          if (d < b) {
            b = d;
            r = p[2];
          }
        }
      return r;
    },
    called = (en, lang) => {
      const p = typeof PLN !== 'undefined' && PLN[en];
      return p ? p[lang === 'hi' ? 0 : 1] : en;
    };
  const note = (k, x = PL.x, z = PL.z) => {
    const p = near(x, z),
      q = NW.L.find(n => n.k === k && !n.told);
    if (q) {
      q.p = p;
      q.t = GAME.t;
      return;
    }
    NW.L.unshift({ k, p, t: GAME.t, told: 0 });
    if (NW.L.length > 12) NW.L.pop();
  };
  S.note = note;
  const watch = () => {
    const n = {
        f: GAME.stats.fares,
        own: typeof TURF !== 'undefined' ? TURF.filter(t => t.own).length : 0,
        st: typeof WANTED !== 'undefined' ? WANTED.stars : 0,
        m: GAME.mission,
        b: typeof RACE !== 'undefined' ? RACE.best : 0,
        dead: !!PL.dead,
        sea: !!PL.sea,
        ev: typeof EVT !== 'undefined' && EVT.on ? EVT.on.k : '',
      },
      w = NW.was;
    NW.was = n;
    if (!w) return;
    /* one at a time: a loaded game is no news */ if (n.f - w.f === 1) note('fare');
    if (n.own - w.own === 1) note('turf');
    else if (n.own - w.own === -1) note('lost');
    if (n.m - w.m === 1) note('mission');
    if (n.b && w.b && n.b !== w.b) note('race');
    if (n.dead && !w.dead) note(w.st > 0 && PL.hp > 0 ? 'fined' : 'hurt');
    else if (w.st > 0 && n.st === 0 && !n.dead && !w.dead) note('chase');
    if (n.sea && !w.sea) note('sea');
    if (n.ev === 'baraat' && w.ev !== 'baraat') note('wedding', EVT.x, EVT.z);
    const H = typeof NEARBY_SND !== 'undefined' ? NEARBY_SND : null;
    NW.jam = H && H.busy > 0.72 ? NW.jam + 1 : Math.max(0, NW.jam - 1);
    if (NW.jam > 14) {
      NW.jam = -200;
      note('jam');
    }
  };
  const clockWords = () => {
    const h = typeof clockH === 'function' ? clockH() : 18.5,
      q = Math.round(h * 4) % 96,
      H = Math.floor(q / 4),
      m = q % 4,
      w = word().hours,
      at = w[H % 12],
      nx = w[(H + 1) % 12],
      en = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'];
    return m === 0
      ? [at, en[H % 12] + ' o’clock']
      : m === 1
        ? ['सव्वा ' + at, 'a quarter past ' + en[H % 12]]
        : m === 3
          ? ['पावणे ' + nx, 'a quarter to ' + en[(H + 1) % 12]]
          : H % 12 === 1
            ? ['दीड', 'half past one']
            : H % 12 === 2
              ? ['अडीच', 'half past two']
              : ['साडे ' + at, 'half past ' + en[H % 12]];
  };
  const fill = (a, n, lang) => {
    const [t, te] = clockWords(),
      w = word().numbers,
      c = GAME.stats.fares,
      P = (n && n.p) || near(PL.x, PL.z) || 'Mumbai';
    return [
      a[0]
        .replace('{t}', t)
        .replace('{p}', called(P, lang))
        .replace('{n}', w[c] || 'बरेच'),
      a[1]
        .replace('{t}', te)
        .replace('{p}', P)
        .replace('{n}', c === 1 ? 'one passenger' : (c > 20 ? 'a great many' : c) + ' passengers'),
    ];
  };
  const cowNear = () => {
      try {
        return ANM.list.some(a => a.k === 'cow' && hyp(a.x - PL.x, a.z - PL.z) < 260);
      } catch (e) {
        return false;
      }
    },
    bulletin = R => {
      const N = word().news,
        out = [],
        h = typeof clockH === 'function' ? clockH() : 18,
        two = ['desai', 'shaila'],
        put = (k, n) => {
          if (!N[k]) return;
          const a = fill(some(N[k], R), n, 'mr');
          out.push(line(two[out.length % 2], a[0], a[1], 'mr', { n }));
        };
      put('open');
      const L = NW.L.filter(n => !n.told && GAME.t - n.t < 2400).slice(0, 3);
      for (const n of L) put(n.k, n);
      if (!L.some(n => n.k === 'jam')) {
        const H = typeof NEARBY_SND !== 'undefined' ? NEARBY_SND : null;
        put(H && H.busy > 0.6 ? 'jam' : cowNear() ? 'cow' : 'flow');
      }
      put(wet() ? 'rain' : h > 22.5 || h < 5 ? 'night' : h > 11 && h < 16 ? 'heat' : 'dry');
      put('close');
      return out;
    };

  /* ---------- what is on the air: every station is a row of songs and talk that goes on by itself ---------- */
  const AIR = [],
    pickLine = (L, R) => {
      const ok = L.filter(l => l[2] !== 'r' || wet());
      return some(ok, R);
    };
  function item(P) {
    const D = ST[P.k],
      R = R0(P.k * 1009 + P.n),
      kind = D.run[P.n % D.run.length],
      W = word(),
      I = { kind, k: 'talk', L: [], len: 0 };
    if (kind === 'song' || !W) {
      const q = RMUSIC.song(P.k * 211 + P.n * 13, D.style);
      I.k = 'song';
      I.q = q;
      I.n = D.short ? Math.min(q.bars, q.m === 3 ? D.short * 2 : D.short) : q.bars;
      I.len = I.n * q.blen;
      return I;
    }
    const host = (a, o) => line(D.host, a[0], a[1], D.lang, o);
    if (kind === 'sign') {
      I.sign = D.id;
      I.L.push(host(pickLine(W.id[D.id], R)));
    } else if (kind === 'dj') I.L.push(host(pickLine(W.dj[D.id] || W.dj.taxi, R)));
    else if (kind === 'news') {
      I.L = bulletin(R);
      I.sign = 'katta';
      I.bed = RMUSIC.song(P.k * 31 + P.n, 'desk');
    } else if (kind === 'ads') {
      const a = W.ads[(P.n * 3 + P.k * 5 + ((R() * 3) | 0)) % W.ads.length];
      const hi = a.some(l => l[1].includes('।'));
      /* Hindi closes a sentence with a bar, Marathi with a stop */ I.L = a.map(l => line(l[0], l[1], l[2], hi ? 'hi' : 'mr'));
      I.bed = RMUSIC.song(P.n * 17 + 3, R() < 0.5 ? 'film' : 'lofi');
      I.soft = 0.16;
    } else if (kind === 'talk') I.L = some(W.talk, R).map(l => line(['desai', 'shaila'][l[0]], l[1], l[2], 'mr'));
    else {
      const c = W.calls[((P.n / 2 + P.k) | 0) % W.calls.length];
      I.L = c.L.map(l => (l[0] ? line(c.p, l[1], l[2], 'hi', { tel: 1 }) : host([l[1], l[2]])));
      I.ring = 1;
    }
    I.len = (I.sign ? 2.3 : I.ring ? 1.6 : 0.2) + I.L.reduce((n, l) => n + l.s + 0.28, 0) + 0.5;
    return I;
  }
  function onAir(k) {
    const t = now();
    let P = AIR[k];
    if (!P) {
      P = AIR[k] = { k, n: 1 + ((fxr() * 2) | 0) * 2, t0: t };
      P.it = item(P);
      if (P.it.k === 'song') P.t0 = t - P.it.len * fxr() * 0.3;
    }
    let g = 0;
    while (t >= P.t0 + P.it.len && g++ < 400) {
      P.t0 += P.it.len;
      if (t - P.t0 > 3000) P.t0 = t - 40;
      P.n++;
      P.it = item(P);
    }
    return P;
  }

  /* ---------- a set: something that plays a station ---------- */
  const HOWL = {
    /* cuts below, above, a hump at, dB */ car: [95, 7600, 2100, 3],
    pocket: [360, 4300, 1700, 6],
    shop: [300, 3900, 1500, 5],
  };
  function newSet(kind, bus, far) {
    const h = HOWL[kind],
      q = { kind, k: 0, it: null, g: 0, li: 0, t: 0, b: 0, pan: 0 };
    q.make = () => {
      if (q.in || !S.ok) return;
      const C = S.C,
        b = S.bus[bus];
      q.out = T.gain(0, far ? b.out : b.in);
      if (far) q.by = T.gain(0, b.in);
      q.lp = T.filt('lowpass', 19000, -3);
      q.pn = C.createStereoPanner ? C.createStereoPanner() : C.createGain();
      q.pn.connect(q.out);
      if (q.by) q.pn.connect(q.by);
      q.lp.connect(q.pn);
      const c = C.createDynamicsCompressor();
      c.threshold.value = -20;
      c.ratio.value = 3;
      c.attack.value = 0.005;
      c.release.value = 0.16;
      c.connect(q.lp);
      const p = T.filt('peaking', h[2], 0.8, c);
      p.gain.value = h[3];
      q.pk = p;
      q.low = T.filt('lowpass', h[1], 0.4, p);
      q.in = T.filt('highpass', h[0], 0.6, q.low);
    };
    return q;
  }
  const drop = q => {
      if (q.vin) {
        try {
          q.vin.stop(now() + 0.1);
        } catch (e) {}
        q.vin = null;
      }
      if (!q.v) return;
      const v = q.v;
      T.to(v.gain, 0, 0.03);
      setTimeout(() => {
        try {
          v.disconnect();
        } catch (e) {}
      }, 4000);
      q.v = null;
    },
    part = (q, g = 1) => {
      drop(q);
      q.v = T.gain(g, q.in);
      return q.v;
    };
  const hiss = q => {
    const t = now(),
      a = T.gain(0, q.in),
      n = T.nz(T.filt('bandpass', 1700 + fxr() * 900, 0.7, a), t, t + 0.5),
      o = T.osc('sine', 700 + fxr() * 900, T.gain(0.1, a), t, t + 0.4);
    a.gain.setValueAtTime(0.0, t);
    a.gain.linearRampToValueAtTime(0.11, t + 0.04);
    a.gain.setValueAtTime(0.11, t + 0.22);
    a.gain.linearRampToValueAtTime(0, t + 0.42);
    if (o && o.frequency) o.frequency.linearRampToValueAtTime(300, t + 0.3);
    return n;
  };
  const caption = (q, L, s) => {
    if (
      !S.words ||
      q !== MINE ||
      q.g < 0.05 ||
      typeof SUBS === 'undefined' ||
      !SUBS.cap ||
      (SUBS.capT > 0.3 && SUBS.el.cap && SUBS.el.cap.textContent !== q.said) ||
      SUBS.cur ||
      (typeof CINE !== 'undefined' && CINE.on) ||
      UI.talking
    )
      return;
    SUBS.cap([L.e, L.d, L.d], Math.max(s, 1.6));
    q.said = SUBS.el.cap ? SUBS.el.cap.textContent : '';
  };
  function play(q, k) {
    const t = now();
    q.make();
    if (!q.in) return;
    if (q.k !== k) {
      drop(q);
      q.k = k;
      q.it = null;
      if (k && q === MINE) hiss(q);
    }
    if (!k) return;
    if (!BANK.late) {
      /* still looking for the station: the instruments are being made */ BANK.second();
      if (q === MINE && t > (q.sr || 0)) {
        q.sr = t + 0.36;
        hiss(q);
      }
      return;
    }
    const P = onAir(k),
      I = P.it;
    if (q.it !== I) {
      /* something new, or we have just tuned in */ q.it = I;
      const in_ = t - P.t0;
      if (I.k === 'song') {
        q.b = Math.min(I.n - 1, in_ < 0.4 ? 0 : Math.ceil(in_ / I.q.blen));
        q.t = t + 0.15;
        P.t0 = q.t - q.b * I.q.blen;
        part(q, EVEN[I.q.style]);
        const vb = I.q.style === 'lofi' && BANK.buf('vinyl');
        if (vb) {
          /* the needle */ const s = (q.vin = S.C.createBufferSource());
          s.buffer = vb;
          s.loop = true;
          s.connect(T.gain(0.075, q.v));
          s.start(t);
          s.stop(P.t0 + I.len);
        }
      } else {
        part(q);
        q.li = 0;
        q.t = t + 0.15;
        q.bt = 0;
        if (in_ < 1) {
          if (I.sign) q.t += RMUSIC.sign(I.sign, q.t, T.gain(1.7, q.v));
          if (I.ring)
            for (let i = 0; i < 2; i++)
              for (let j = 0; j < 9; j++) RMUSIC.hit(q.v, 'mando', q.t + i * 0.7 + j * 0.05, 0.5, j % 2 ? 2.4 : 2.0);
          if (I.ring) q.t += 1.45;
        } else {
          /* in the middle of it: from the next thing said */ let s = I.sign ? 2.3 : I.ring ? 1.6 : 0.2;
          while (q.li < I.L.length && s < in_ - 0.5) s += I.L[q.li++].s + 0.28;
        }
        if (I.bed) q.bed = T.gain(I.soft ? I.soft * EVEN[I.bed.style] : EVEN.desk, q.v);
      }
    }
    if (I.k === 'song') {
      while (q.t < t + 0.4 && q.b < I.n) {
        RMUSIC.bar(I.q, q.b, q.t, q.v);
        if (I.n < I.q.bars && q.b === I.n - 1) {
          q.v.gain.setValueAtTime(EVEN[I.q.style], q.t);
          q.v.gain.linearRampToValueAtTime(0, q.t + I.q.blen);
        }
        q.t += I.q.blen;
        q.b++;
      }
      return;
    }
    if (I.bed && q.bed) {
      if (!q.bt) {
        q.bt = t + 0.1;
        q.bb = 4;
      }
      while (q.bt < t + 0.4 && q.li < I.L.length) {
        RMUSIC.bar(I.bed, q.bb++ % I.bed.bars, q.bt, q.bed);
        q.bt += I.bed.blen;
      }
    }
    const L = I.L[q.li];
    if (L) {
      if (q.t - t < 2.4) prep(L);
      const nx = I.L[q.li + 1];
      if (nx && q.t - t < 0.1) prep(nx);
      if (t > q.t - 0.1 && (L.x || L.own || L.none || t > q.t + 2.5)) {
        const at = Math.max(q.t, t + 0.02),
          s = utter(L, at, q.v, 1.15 * (L.own ? q.g : 1));
        if (L.n) L.n.told = 1;
        if (q === MINE) q.talk = at + s;
        caption(q, L, s);
        q.t = at + s + 0.16 + 0.22 * fxr();
        q.li++;
        if (I.bed && q.li === I.L.length) T.to(q.bed.gain, 0, 0.5);
      }
    }
    const end = q.li < I.L.length ? q.t + I.L.slice(q.li).reduce((n, l) => n + l.s + 0.28, 0) + 0.4 : q.t + 0.35;
    P.it.len = Math.max(end - P.t0, 0.5);
  }
  const level = (q, g, pan = 0, lp = 19000, tau = 0.3, in_ = 0) => {
    const was = q.g;
    q.g = g;
    q.make();
    if (!q.out) return;
    const t = now();
    if (t < (q.lt || 0) && Math.abs(g - was) < 0.05) return;
    q.lt = t + 0.1;
    T.to(q.out.gain, g * (1 - in_), tau);
    if (q.by) T.to(q.by.gain, g * in_, tau);
    T.to(q.lp.frequency, lp, tau);
    if (q.pn.pan) T.to(q.pn.pan, pan, tau);
  };

  /* ---------- the player's own radio ---------- */
  let st = 0,
    car = null;
  const MINE = newSet('car', 'music');
  S.words = 1;
  S.tuneTo = n => {
    st = n >= 0 && n < ST.length ? n | 0 : 0;
    if (st && S.ok) BANK.second();
    return st ? ST[st].name + ' · ' + ST[st].dev : 'Radio off';
  };
  S.radio = () => S.tuneTo((st + 1) % ST.length);
  S.radioOn = () => st;
  S.radioTick = inCar => {
    if (!S.ok) return;
    const cab = PL.ride && PL.ride.kind === 'cab' ? PL.ride.v : null;
    if (cab) {
      /* a passenger hears what the driver likes, unless his own set is on */ level(MINE, 0.42);
      play(MINE, st || 1 + ((cab.id || 0) % (ST.length - 1)));
      work_();
      return;
    }
    if (PL.on) car = PL.on;
    const own = inCar && !PL.on;
    /* 1 the cab, 2 a transistor in the pocket, 3 the cab is over there with its door open */ let g = 0,
      pan = 0,
      lp = 19000;
    if (MINE.in) {
      const a = own ? HOWL.pocket : HOWL.car;
      if (MINE.a !== a) {
        MINE.a = a;
        T.to(MINE.in.frequency, a[0], 0.1);
        T.to(MINE.low.frequency, a[1], 0.1);
        T.to(MINE.pk.frequency, a[2], 0.1);
        T.to(MINE.pk.gain, a[3], 0.1);
      }
    }
    if (PL.on) g = 0.54;
    else if (own) g = 0.4;
    else if (st) {
      const h = car && !car.gone ? S.hear(car.x, car.z, 2.2, 26, 1) : null;
      if (h && h.g > 0.06) {
        g = 0.6 * h.g;
        pan = h.pan;
        lp = 1600 + 5000 * h.g;
      } else g = typeof MUSIC !== 'undefined' && MUSIC.score ? 0.17 : 0.07;
    }
    if (typeof CINE !== 'undefined' && CINE.on) g *= 0.2;
    level(MINE, st ? g : 0, pan, lp);
    play(MINE, st);
    if (st) work_();
  };
  let wk = 0;
  const work_ = () => {
    if (wk === S.C.currentTime) return;
    wk = S.C.currentTime;
    work();
  };

  /* ---------- shops and stalls that have a radio on: one at a time, the nearest ---------- */
  const SHOPR = newSet('shop', 'amb', 1),
    RSET = { has: b => b !== 27 && b !== 3 && b !== 9 };
  let shop = null,
    sT = 0;
  const seek = () => {
    if (typeof BZ === 'undefined' || !BZ.grid || (PL.on && Math.abs(PL.on.v) > 9)) {
      shop = null;
      return;
    }
    let b = 21,
      r = null;
    const e = S.ear,
      ci = Math.floor(e.x / BZ.CS),
      cj = Math.floor(e.z / BZ.CS),
      seen = new Set();
    for (let i = ci - 1; i <= ci + 1; i++)
      for (let j = cj - 1; j <= cj + 1; j++)
        for (const f of BZ.grid.get((i + 512) * 1024 + j + 512) || []) {
          if (seen.has(f)) continue;
          seen.add(f);
          for (let k = 0; k < f.n; k++) {
            const s = bzShop(f, k);
            if (!RSET.has(s.board) || s.h(41) > 0.66 || !bzOpen(s)) continue;
            const d = hyp(s.x - e.x, s.z - e.z) - (s === shop ? 3 : 0);
            if (d < b) {
              b = d;
              r = s;
            }
          }
        }
    shop = r;
  };
  /* ---------- a dance floor upstairs: only its low end comes through the wall ---------- */
  let club = null;
  const CLUB = { g: 0 },
    clubSeek = () => {
      club = null;
      const h = typeof clockH === 'function' ? clockH() : 12;
      if ((h > 3 && h < 21.5) || typeof BZ === 'undefined' || !BZ.grid) return;
      const e = S.ear;
      let b = 46;
      const ci = Math.floor(e.x / BZ.CS),
        cj = Math.floor(e.z / BZ.CS);
      for (let i = ci - 2; i <= ci + 2; i++)
        for (let j = cj - 2; j <= cj + 2; j++)
          for (const f of BZ.grid.get((i + 512) * 1024 + j + 512) || [])
            if (hash(f.sd * 17 + 3) < 0.035) {
              const d = hyp(f.x - e.x, f.z - e.z);
              if (d < b) {
                b = d;
                club = f;
              }
            }
    };
  /* a band that plays one song after another at some place in the street */
  const street = (style, bus, solo) => {
    const q = { n: 1 + ((fxr() * 40) | 0), v: null, t: 0 };
    q.stop = () => {
      if (!q.v) return;
      const v = q.v;
      q.lt = 0;
      T.to(v.gain, 0, 0.12);
      setTimeout(() => {
        try {
          v.disconnect();
        } catch (e) {}
      }, 3000);
      q.v = null;
    };
    q.go = (x, z, ref, max, g, cut) => {
      if (!S.ok || !BANK.late) return;
      const t = now(),
        h = S.hear(x, z, ref, max, 1.6),
        k = g * h.g;
      if (k < 0.004) {
        q.stop();
        return;
      }
      if (!q.v) {
        q.v = T.gain(0);
        q.f = T.filt('lowpass', 9000, -3);
        q.p = S.C.createStereoPanner ? S.C.createStereoPanner() : S.C.createGain();
        q.v.connect(q.f);
        q.f.connect(q.p);
        q.p.connect(S.bus[bus].out);
        q.q = RMUSIC.song(++q.n * 31, style);
        if (solo) q.q.solo = 1;
        q.b = 4;
        /* they were playing before you came */ q.t = t + 0.1;
      }
      if (t > (q.lt || 0)) {
        q.lt = t + 0.1;
        T.to(q.v.gain, k * EVEN[solo ? 'solo' : style], 0.25);
        T.to(q.f.frequency, cut || Math.min(9000, h.lp), 0.25);
        if (q.p.pan) T.to(q.p.pan, h.pan, 0.25);
      }
      while (q.t < t + 0.4) {
        if (q.b >= q.q.bars) {
          q.q = RMUSIC.song(++q.n * 31, style);
          if (solo) q.q.solo = 1;
          q.b = 0;
          q.t += 0.8;
        }
        RMUSIC.bar(q.q, q.b++, q.t, q.v);
        q.t += q.q.blen;
      }
    };
    return q;
  };
  const WED = street('band', 'amb'),
    REED = street('film', 'amb', 1),
    FLOOR = street('club', 'amb');
  /* 18p's little orchestra gives the place and the time to play, ours plays. Its own notes are emptied */
  HOOK.load.push(async () => {
    if (typeof playTune !== 'function' || typeof TUNES === 'undefined') return;
    const f = playTune;
    playTune = function (k, x, z, r = 60) {
      f(k, x, z, r);
      if (TUNES.on && BANK.late) {
        TUNES.on.k = k;
        TUNES.on.s = { bpm: 120, root: 262, kind: '', m: [null], d: '.' };
      }
    };
  });

  /* ---------- announcements ---------- */
  const PA = { q: [], cur: null, t: 0 },
    VA = { f: 1, f0: 192, k: 1.14, rate: 0.95, seed: 5 };
  const horn = o => {
    const C = S.C,
      far = !o.bus,
      out = T.gain(1, far ? S.bus.speech.out : S.bus.speech.in),
      p = C.createStereoPanner ? C.createStereoPanner() : C.createGain();
    p.connect(out);
    const dry = T.gain(far ? 0.7 : 1, p),
      lp = T.filt('lowpass', far ? 3700 : 5200, 0.5, dry),
      pk = T.filt('peaking', 1800, 0.8, lp);
    pk.gain.value = 6;
    const hp = T.filt('highpass', far ? 430 : 260, 0.7, pk),
      ir = far && BANK.ir('deck');
    if (ir) {
      const c = C.createConvolver();
      c.normalize = false;
      c.buffer = ir;
      const w = T.gain(0.55, out);
      c.connect(w);
      lp.connect(c);
    }
    return { in: hp, out, p };
  };
  /* two bars of a struck metal plate, going down and up: this game's own */ const chimes = (t, dst) => {
    [
      [554, 0],
      [740, 0.42],
      [494, 0.84],
      [622, 1.26],
    ].forEach(([f, d]) => {
      for (const [m, a, l] of [
        [1, 0.15, 1.1],
        [2.76, 0.04, 0.5],
        [5.4, 0.014, 0.2],
      ]) {
        const g = T.gain(0, dst);
        g.gain.setValueAtTime(0, t + d);
        g.gain.linearRampToValueAtTime(a, t + d + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0004, t + d + l);
        T.osc('sine', f * m, g, t + d, t + d + l + 0.05);
      }
    });
    return 2.3;
  };
  S.announce = (mr, hi, en, chime = 1, o = {}) => {
    const L = [
        ['mr', mr],
        ['hi', hi],
        ['en', en],
      ]
        .filter(a => a[1])
        .map(([lang, d]) =>
          line(
            Object.assign({}, VA, lang === 'hi' ? { f0: 204, seed: 6 } : lang === 'en' ? { f0: 186, seed: 7, rate: 0.92 } : null),
            d,
            en || d,
            lang,
          ),
        ),
      s = (chime ? 2.3 : 0.2) + L.reduce((n, l) => n + l.s + 0.45, 0);
    const W3 = [en || hi || mr, hi || en || mr, mr || hi || en];
    if (!S.ok) {
      typeof SUBS !== 'undefined' && SUBS.cap && SUBS.cap(W3, Math.min(9, s));
      return s;
    }
    if (PA.q.length > 2) PA.q.shift();
    PA.q.push({ L, T: W3, chime, o, s, i: -1, at: GAME.t });
    return s;
  };
  const paTick = () => {
    const t = now();
    let A = PA.cur;
    if (!A) {
      A = PA.q.shift();
      if (!A) return;
      if (GAME.t - A.at > 25) return;
      PA.cur = A;
      A.h = horn(A.o);
      A.i = 0;
      A.t = t + 0.08;
      if (A.chime) A.t += chimes(A.t, A.h.in);
      if (typeof SUBS !== 'undefined' && SUBS.cap) SUBS.cap(A.T, Math.min(11, Math.max(4, A.T[0].length * 0.075)));
    }
    const o = A.o;
    if (o.x !== undefined) {
      const h = S.hear(o.x, o.z, 14, o.max || 170, 4);
      T.to(A.h.out.gain, h.g, 0.2);
      if (A.h.p.pan) T.to(A.h.p.pan, h.pan * 0.7, 0.2);
      A.g = h.g;
    } else A.g = 1;
    const L = A.L[A.i];
    if (!L) {
      if (t > A.t + 1.8) {
        const h = A.h;
        PA.cur = null;
        h.out.disconnect();
      }
      return;
    }
    prep(L);
    if (A.L[A.i + 1]) prep(A.L[A.i + 1]);
    if (t > A.t - 0.05 && (L.x || L.own || L.none || t > A.t + 4)) {
      const at = Math.max(A.t, t + 0.02);
      A.t = at + utter(L, at, A.h.in, 0.55 * (L.own ? A.g : 1)) + 0.42;
      A.i++;
    }
  };

  /* ---------- street sellers call what they sell; each has a voice of his own and takes his time ---------- */
  const CR = { t: 6, n: 0 };
  const cry = () => {
      const W = word();
      if (!W || UI.talking || (typeof CINE !== 'undefined' && CINE.on) || (PL.on && Math.abs(PL.on.v) > 6) || HUSH()) return;
      let b = 27,
        r = null;
      for (const p of PEDS) {
        const m = p.mind;
        if (!m || !m.sells || !W.cries[m.fam] || p.st === 'down' || (p.cryT || 0) > GAME.t) continue;
        const d = hyp(p.x - S.ear.x, p.z - S.ear.z);
        if (d < b && d > 2) {
          b = d;
          r = p;
        }
      }
      if (!r) return;
      const m = r.mind;
      r.cryT = GAME.t + 14 + fxr() * 22;
      const a = some(W.cries[m.fam]),
        L = line(
          {
            f: r.o.k === 'f' ? 1 : 0,
            f0: r.o.k === 'f' ? 236 : 168 + 30 * m.q,
            k: r.o.k === 'f' ? 1.14 : 1,
            rate: 0.86,
            seed: ((m.s | 0) % 97) + 200,
          },
          a[0],
          a[1],
          'mr',
        );
      prep(L);
      if (L.own) {
        L.own = 0;
        VO.job.push(L);
      }
      CR.L = L;
      CR.p = r;
    },
    HUSH = () => S.hush > 0;
  const cryOut = () => {
    const L = CR.L,
      p = CR.p;
    if (!L) return;
    if (!L.x) return;
    CR.L = null;
    if (p.gone || p.st === 'down') return;
    const n = 'cry_' + (CR.n++ % 8),
      b = S.C.createBuffer(1, L.x.length, 16000);
    b.copyToChannel(L.x, 0);
    BANK.ab[n] = b;
    const v = S.shot(n, { x: p.x, z: p.z, y: 1.6, g: 0.85, ref: 3.2, max: 36, bus: 'amb', cat: 'voice', pri: 1, see: 1 });
    if (v) p.jaw = b.duration;
  };

  let tk = 0;
  HOOK.draw.push(dt => {
    if (!S.ok || !GAME.on || GAME.paused) return;
    S.over = MINE.k && (MINE.talk || 0) + 0.3 > now() && MINE.g > 0.3 ? 0.42 : 0;
    if ((tk -= dt) < 0) {
      tk = 0.5;
      seek();
      clubSeek();
    }
    if (PA.cur || PA.q.length) paTick();
    if ((CR.t -= dt) < 0) {
      CR.t = 2.2 + fxr() * 4;
      cry();
    }
    cryOut();
    if (VO.job.length) work_();
    if (!BANK.late) {
      /* the instruments are made when somebody first needs them */ if (shop || club || (typeof TUNES !== 'undefined' && TUNES.on))
        BANK.second();
      return;
    }
    if (shop && !(st && MINE.g > 0.2)) {
      const h = S.hear(shop.x, shop.z, 3, 25, 2.2);
      const by = typeof NEARBY_SND !== 'undefined' && h.d < 9 ? NEARBY_SND.room : 0;
      level(SHOPR, 0.66 * h.g, h.pan, h.lp * 0.5, 0.3, by);
      play(SHOPR, 1 + (((shop.h(43) * 5) | 0) % 5));
    } else if (SHOPR.g) {
      level(SHOPR, 0);
      play(SHOPR, 0);
    }
    if (typeof TUNES !== 'undefined' && TUNES.on && TUNES.on.k) {
      const o = TUNES.on,
        w = o.k === 'street';
      (w ? REED : WED).go(o.x, o.z, w ? 4 : 9, w ? 48 : 120, w ? 0.85 : 0.62);
    } else {
      WED.stop();
      REED.stop();
    }
    if (club) FLOOR.go(club.x, club.z, 7, 60, 0.5, 170);
    else FLOOR.stop();
  });
  HOOK.sim.push(dt => {
    if ((NW.t -= dt) < 0) {
      NW.t = 1;
      watch();
    }
  });
  S.setWords = v => {
    S.words = v ? 1 : 0;
    S.mixSave && S.mixSave();
  };
  S.RADIO = {
    ST,
    AIR,
    MINE,
    SHOPR,
    WED,
    REED,
    FLOOR,
    PA,
    NW,
    VO,
    CR,
    item,
    onAir,
    bulletin,
    get shop() {
      return shop;
    },
    set shop(s) {
      shop = s;
    },
    get club() {
      return club;
    },
  };
}
