/* ============================================================
   19i  WORDS: subtitles in English, Hindi and Marathi, a soft voice for every character, sound captions,
        the music under the films, and the cards for a mission's start and end
   ============================================================ */
/* a line is [English, Hindi, Marathi]; a plain English string from another file is looked up in LINES below, else shown as it is */
const SUBS = { li: 0, cur: null, capT: 0, langs: ['en', 'hi', 'mr'], el: {}, chain: null };
SUBS.tx = L => (Array.isArray(L) ? L[SUBS.li] || L[0] : L);
/* what the game already said before there were films, in all three languages. % stands for a place */
const LINES = {
  '% , please. Jaldi, my train is leaving.': ['%, प्लीज़। जल्दी करो, मेरी ट्रेन छूट रही है।', '% ला चला. लवकर, माझी ट्रेन सुटतेय.'],
  '% chalo. And no shortcuts through the flooding.': ['% चलो। और पानी वाले शॉर्टकट मत लेना।', '% चला. आणि पाण्यातून शॉर्टकट नको.'],
  'Take me to %. Meter se, haan?': ['% ले चलो। मीटर से, हाँ?', '% ला न्या. मीटरने, बरं का?'],
  '%, boss. I am already late.': ['%, बॉस। पहले ही लेट हूँ।', '%, बॉस. आधीच उशीर झालाय.'],
  'Take the sea side to %, the view is worth it.': ['समंदर के किनारे से % चलो, नज़ारा देखने लायक है।', 'समुद्राकाठून % ला चला, नजारा बघण्यासारखा आहे.'],
  '%. If you make it in time there is a tip.': ['%। टाइम पे पहुँचा दिया तो टिप मिलेगी।', '%. वेळेत पोचवलंत तर टिप मिळेल.'],
  'Arre, dekh ke!': ['अरे, देख के!', 'अरे, बघून!'],
  'Slowly, slowly!': ['धीरे, धीरे!', 'हळू, हळू!'],
  'I have a family, bhau!': ['बाल-बच्चे वाला हूँ, भाई!', 'घरी बायको-पोरं आहेत, भाऊ!'],
  'No bhai, I am almost home.': ['नहीं भाई, घर पास में ही है।', 'नको भाऊ, घर जवळच आहे.'],
  'Walking is free, boss.': ['पैदल चलना फ्री है, बॉस।', 'चालणं फुकट आहे, बॉस.'],
  'Too much traffic. The train is faster.': ['बहुत ट्रैफिक है। ट्रेन जल्दी पहुँचाती है।', 'खूप ट्रॅफिक आहे. ट्रेन लवकर पोचवते.'],
  'Six out of six, Arjun. Go and look at Marine Drive. The whole city is out.': [
    'छह में से छह, अर्जुन। जा, मरीन ड्राइव देख। पूरा शहर बाहर आया है।',
    'सहापैकी सहा, अर्जुन. जा, मरीन ड्राइव्ह बघ. अख्खं शहर बाहेर आलंय.',
  ],
};
/* place names for the lines above */
const PLN = {
  'Gateway of India': ['गेटवे ऑफ इंडिया', 'गेटवे ऑफ इंडिया'],
  CSMT: ['सीएसएमटी', 'सीएसएमटी'],
  'Churchgate station': ['चर्चगेट स्टेशन', 'चर्चगेट स्टेशन'],
  'Marine Drive': ['मरीन ड्राइव', 'मरीन ड्राइव्ह'],
  Chowpatty: ['चौपाटी', 'चौपाटी'],
  'Regal Circle': ['रीगल सर्कल', 'रीगल सर्कल'],
  'Flora Fountain': ['फ्लोरा फाउंटन', 'फ्लोरा फाउंटन'],
  'Nariman Point': ['नरीमन पॉइंट', 'नरिमन पॉइंट'],
  'Horniman Circle': ['हॉर्निमन सर्कल', 'हॉर्निमन सर्कल'],
  'Crawford Market': ['क्रॉफर्ड मार्केट', 'क्रॉफर्ड मार्केट'],
  Walkeshwar: ['वालकेश्वर', 'वाळकेश्वर'],
  'Malabar Hill': ['मालाबार हिल', 'मलबार हिल'],
  'Opera House': ['ओपेरा हाउस', 'ऑपेरा हाऊस'],
  Kalbadevi: ['कालबादेवी', 'काळबादेवी'],
  'Ballard Pier': ['बैलार्ड पियर', 'बॅलार्ड पियर'],
  'Colaba Market': ['कुलाबा मार्केट', 'कुलाबा मार्केट'],
  'Cuffe Parade': ['कफ परेड', 'कफ परेड'],
  Wankhede: ['वानखेड़े', 'वानखेडे'],
};
{
  const T = Object.keys(LINES)
    .filter(k => k.includes('%'))
    .map(k => [new RegExp('^' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace('%', '(.+?)') + '$'), LINES[k]]);
  SUBS.look = s => {
    if (Array.isArray(s)) return s;
    const L = LINES[s];
    if (L) return [s, L[0], L[1]];
    for (const [r, q] of T) {
      const m = r.exec(s);
      if (m) {
        const p = PLN[m[1]] || [m[1], m[1]];
        return [s, q[0].replace('%', p[0]), q[1].replace('%', p[1])];
      }
    }
    return [s, s, s];
  };
}
/* ---------- syllables: when the mouth opens, how far, and on which vowel. The jaw and the voice both read this ---------- */
const VOW = { a: 1, e: 0.62, i: 0.38, o: 0.78, u: 0.42, x: 0.55 },
  isDeva = s => /[\u0900-\u097f]/.test(s);
const DVW = {
  अ: 'x',
  आ: 'a',
  इ: 'i',
  ई: 'i',
  उ: 'u',
  ऊ: 'u',
  ऋ: 'i',
  ए: 'e',
  ऐ: 'e',
  ओ: 'o',
  औ: 'o',
  ऑ: 'o',
  ॲ: 'e',
  'ा': 'a',
  'ि': 'i',
  'ी': 'i',
  'ु': 'u',
  'ू': 'u',
  'ृ': 'i',
  'े': 'e',
  'ै': 'e',
  'ो': 'o',
  'ौ': 'o',
  'ॉ': 'o',
  'ॅ': 'e',
};
function vowelsOf(w) {
  const o = [];
  if (isDeva(w)) {
    const C = [...w];
    for (let i = 0; i < C.length; i++) {
      const c = C[i],
        n = c.charCodeAt(0);
      if (DVW[c] && n < 0x93a) {
        o.push(DVW[c]);
        continue;
      }
      if (c === 'ॲ') {
        o.push('e');
        continue;
      }
      if (n < 0x915 || (n > 0x939 && !(n >= 0x958 && n <= 0x961))) continue;
      let j = i + 1;
      if (C[j] === '\u093c') j++;
      const m = C[j];
      if (m === '\u094d') continue;
      if (DVW[m]) o.push(DVW[m]);
      else if (C.slice(j).some(q => q.charCodeAt(0) > 0x914 && q.charCodeAt(0) < 0x93a) || !o.length) o.push('x');
    }
    return o;
  }
  const m = w.toLowerCase().match(/[aeiouy]+/g) || [];
  m.forEach((v, i) => {
    if (i && i === m.length - 1 && v === 'e' && /[^l]e[^a-z]*$/i.test(w)) return;
    o.push(
      v[0] === 'y' ? 'i' : v.length > 1 && v[0] === 'e' && v[1] === 'a' ? 'i' : v[0] === 'a' && v.length === 1 && w.length > 3 ? 'x' : v[0],
    );
  });
  const d = w.match(/\d/g);
  if (d) for (const q of d) o.push('aeiou'[q % 5]);
  return o.length ? o : /[a-z]/i.test(w) ? ['x'] : [];
}
/* cut a line into pieces that fit two short rows, at sentence ends or commas wherever possible */
function subPieces(s) {
  const lim = isDeva(s) ? 62 : 74,
    len = t => t.replace(/[\u0900-\u0903\u093a-\u094f]/g, '').length,
    out = [];
  let cur = '';
  for (const q of s.match(/[^.!?।…]+[.!?।…]*\s*/g) || [s]) {
    if (cur && len(cur + q) > lim) {
      out.push(cur.trim());
      cur = '';
    }
    cur += q;
    while (len(cur) > lim) {
      let k = -1;
      const h = cur.length * 0.62;
      for (const c of [', ', '; ', ': ']) {
        const i = cur.lastIndexOf(c, h * 1.3);
        if (i > cur.length * 0.28) {
          k = i + 1;
          break;
        }
      }
      if (k < 0) k = cur.lastIndexOf(' ', Math.min(h, cur.length * 0.55 + 6));
      if (k < 8) break;
      out.push(cur.slice(0, k).trim());
      cur = cur.slice(k + 1);
    }
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
SUBS.plan = function (id, L, s) {
  const C = CAST[id] || CAST.any,
    txt = SUBS.tx(L),
    R = RNG(txt.length * 131 + (C.seed || 1)),
    syl = [],
    ch = [];
  let t = 0;
  for (const p of subPieces(txt)) {
    const t0 = t;
    let u = t + 0.04;
    for (const w of p.split(/\s+/)) {
      const V = vowelsOf(w);
      V.forEach((v, i) => {
        const last = i === V.length - 1,
          d = (1 / C.rate) * (0.8 + 0.34 * R()) * (i ? 1 : 1.1) * (last && /[.!?।,…]/.test(w) ? 1.45 : 1) * (v === 'x' ? 0.82 : 1);
        syl.push([u, d, VOW[v] * (0.8 + 0.35 * R()), v, i ? 0 : 1]);
        u += d;
      });
      u += /[.!?।…]/.test(w) ? 0.3 : /[,;:]/.test(w) ? 0.15 : 0.022;
    }
    const n = p.replace(/[\u0900-\u0903\u093a-\u094f]/g, '').length,
      read = n / (isDeva(p) ? 13.5 : 15.5) + 0.45,
      d = Math.max(1.25, read, u - t0 - 0.1);
    ch.push({ txt: p, t: t0, d });
    t = t0 + d;
  }
  if (s && s > t) {
    ch[ch.length - 1].d += s - t;
    t = s;
  }
  return { syl, ch, dur: t, q: /\?/.test(txt) };
};
SUBS.mouth = function (S, t) {
  let i = S.i || 0;
  if (i && S[i] && S[i][0] > t) i = 0;
  while (i < S.length && S[i][0] + S[i][1] < t) i++;
  S.i = i;
  const q = S[i];
  if (!q || q[0] > t) return 0;
  return q[2] * Math.pow(Math.sin(sat((t - q[0]) / q[1]) * PI), 0.75);
};
SUBS.show = function (who, L, o = {}) {
  const id = CAST.find(who),
    C = CAST[id] || CAST.any;
  if (typeof o === 'number') o = { s: o };
  L = SUBS.look(L);
  const P = SUBS.plan(id, L, o.s);
  P.i = -1;
  P.t = 0;
  P.id = id;
  SUBS.cur = P;
  const spoken = SUBS.speak(id, C, L, P, o);
  UI.talking = { t: P.dur + 0.06 };
  const w = UI.el.who,
    nm = C.name[0] ? C.name[SUBS.li] : typeof who === 'string' ? who : '';
  w.textContent = nm;
  w.style.color = C.col;
  SUBS.turn(0);
  /* in a conversation 19j speaks for itself */ if (!spoken && !(typeof TALK !== 'undefined' && TALK.mine)) SUBS.voice(C, P, o);
  if (!CINE.on)
    for (const a of CINE.all)
      if (a.id === id) {
        a.speak(P);
        P.a = a;
      }
  return P;
};
/* with 19l_voice.js in the game the line is really spoken: Hindi, or Marathi for whoever reads Marathi. Mouth and pages then follow the voice */
SUBS.speak = function (id, C, L, P, o) {
  const V = typeof VOICE !== 'undefined' ? VOICE : null;
  if (!V || !V.say || SET.voice === 0 || SET.voice === 2 || (typeof TALK !== 'undefined' && TALK.mine)) return false;
  const mr = SUBS.li === 2,
    d = (mr ? L[2] || L[1] : L[1] || L[2]) || '',
    a = [...CINE.all].find(q => q.id === id),
    me = id === 'raghu',
    p = me ? (PL.on && PL.on.hd) || PL.person : a && a.p,
    cp = camera.position;
  if (!/[\u0900-\u097f]/.test(d)) return false;
  /* the throat is this character's own; on the telephone he is as near as your ear */ const f = C.tract > 1.08,
    own = {
      mind: {
        value: {
          q: f ? (C.f0 - 188) / 46 : (C.f0 - 98) / 44,
          s: C.seed || 77,
          old: C.rate < 4.9,
          mood: 0,
          tp: C.rate > 6 ? 'hurry' : C.rate < 4.9 ? 'kind' : '',
        },
      },
    };
  const who =
    p && !o.phone && !o.vo
      ? Object.create(p, own)
      : Object.create(
          {
            o: { k: f ? 'f' : 'm' },
            get x() {
              return cp.x;
            },
            get z() {
              return cp.z;
            },
          },
          own,
        );
  V.stop();
  const s = V.say(who, { d: d.replace(/ॲ/g, 'अॅ'), e: L[0] }, mr ? 'mr' : 'hi', o.phone ? 0.55 : 0.9);
  if (!s) return false;
  SUBS.vox = true;
  /* the whole line at once, during the cut, so that lips and voice start together */ const j = V.job && V.job[V.job.length - 1];
  if (j && j.M)
    try {
      j.M.run(1e9);
    } catch (e) {}
  const T = SUBS.plan(id, [d, d, d]),
    last = T.syl[T.syl.length - 1],
    n = last ? last[0] + last[1] : 1,
    k = (s - 0.08) / n;
  for (const q of T.syl) {
    q[0] *= k;
    q[1] *= k;
  }
  P.syl = T.syl;
  const all = Math.max(P.dur, s + 0.12),
    g = all / P.dur;
  for (const c of P.ch) {
    c.t *= g;
    c.d *= g;
  }
  P.dur = all;
  return true;
};
SUBS.turn = function (i) {
  const P = SUBS.cur;
  if (!P || P.i === i) return;
  P.i = i;
  const e = UI.el.line,
    t = P.ch[i].txt;
  e.textContent = t;
  e.parentNode.classList.toggle('dev', isDeva(t));
  e.parentNode.classList.add('on');
};
SUBS.done = function () {
  const P = SUBS.cur;
  SUBS.cur = null;
  if (P && P.a) P.a.hush();
  SUBS.quiet();
};
SUBS.stop = function () {
  SUBS.done();
  if (UI.el.sub) UI.el.sub.classList.remove('on');
  UI.talking = null;
};
SUBS.cap = function (L, s = 2.4) {
  const e = SUBS.el.cap;
  if (!e) return;
  L = SUBS.look(L);
  const t = SUBS.tx(L);
  e.textContent = '[' + t + ']';
  e.classList.toggle('dev', isDeva(t));
  e.classList.add('on');
  SUBS.capT = s;
};
SUBS.tick = function (dt) {
  if (SUBS.capT > 0 && (SUBS.capT -= dt) <= 0) SUBS.el.cap.classList.remove('on');
  const P = SUBS.cur;
  if (!P) return;
  if (!UI.talking) {
    SUBS.done();
    return;
  }
  P.t += dt;
  let i = P.i;
  while (i < P.ch.length - 1 && P.t > P.ch[i + 1].t) i++;
  SUBS.turn(i);
};
/* every line of the game now goes this way */
UI.say = function (who, L, s) {
  SUBS.show(who, L, { s });
};
say = function* (who, L, s) {
  const P = SUBS.show(who, L, { s });
  yield wait(P.dur + 0.12);
};
{
  const f = UI.tick;
  UI.tick = function (dt) {
    SUBS.tick(dt);
    SCORE.tick();
    f.call(this, dt);
  };
  const k = UI.skip;
  UI.skip = function () {
    k.call(this);
  };
}

/* ---------- sound: one more small mixer beside the game's own, on the same audio clock ---------- */
const AUD = { v: 0.8, out: null };
{
  const i0 = SND.init,
    v0 = SND.vol;
  SND.init = () => {
    if (!window.GAME_AUDIO) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (A)
        try {
          window.GAME_AUDIO = new A();
        } catch (e) {}
    }
    i0();
  };
  SND.vol = v => {
    AUD.v = v;
    v0(v);
    if (AUD.out) AUD.out.gain.setTargetAtTime(v * tune.volume, AUD.C.currentTime, 0.05);
  };
}
AUD.on = function () {
  const C = window.GAME_AUDIO;
  if (!C || !SND.ready() || C.state === 'closed') return null;
  if (!AUD.out) {
    AUD.C = C;
    const c = C.createDynamicsCompressor();
    c.threshold.value = -18;
    c.ratio.value = 4;
    AUD.out = C.createGain();
    AUD.out.gain.value = AUD.v * tune.volume;
    c.connect(AUD.out);
    AUD.out.connect(C.destination);
    AUD.bus = c;
    AUD.mus = C.createGain();
    AUD.mus.gain.value = 0;
    AUD.mus.connect(c);
    const n = C.createBuffer(1, C.sampleRate * 2, C.sampleRate),
      d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = fxr() * 2 - 1;
    AUD.nz = n;
  }
  return C;
};
const FORM = {
  a: [730, 1150, 2480],
  e: [520, 1820, 2500],
  i: [300, 2240, 2980],
  o: [540, 880, 2420],
  u: [330, 860, 2260],
  x: [540, 1420, 2460],
};
/* a murmur with the melody and the vowels of speech but no words, so no language is favoured: a buzz through three moving resonances */
SUBS.voice = function (V, P, o = {}) {
  SUBS.quiet();
  if (SET.voice === 0) return;
  const C = AUD.on();
  if (!C || !P.syl.length) return;
  const now = C.currentTime + 0.02,
    out = C.createGain();
  out.gain.value = o.phone ? 0.1 : 0.155;
  const lp = C.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = o.phone ? 2300 : 3600;
  const hp = C.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = o.phone ? 420 : 110;
  const amp = C.createGain();
  amp.gain.value = 0;
  amp.connect(lp);
  lp.connect(hp);
  hp.connect(out);
  out.connect(AUD.bus);
  const os = C.createOscillator();
  os.type = 'sawtooth';
  const og = C.createGain();
  og.gain.value = 0.55;
  os.connect(og);
  const o2 = C.createOscillator();
  o2.type = 'triangle';
  const g2 = C.createGain();
  g2.gain.value = 0.5;
  o2.connect(g2);
  const nz = C.createBufferSource();
  nz.buffer = AUD.nz;
  nz.loop = true;
  const ng = C.createGain();
  ng.gain.value = 0.05 + 0.12 * (V.grit || 0);
  nz.connect(ng);
  const F = [0, 1, 2].map(i => {
    const b = C.createBiquadFilter();
    b.type = 'bandpass';
    b.Q.value = [5, 8, 9][i];
    const g = C.createGain();
    g.gain.value = [1.5, 0.75, 0.3][i];
    og.connect(b);
    g2.connect(b);
    ng.connect(b);
    b.connect(g);
    g.connect(amp);
    return b;
  });
  /* consonants: a breath of noise at the start of a syllable */ const cn = C.createGain();
  cn.gain.value = 0;
  const cf = C.createBiquadFilter();
  cf.type = 'bandpass';
  cf.frequency.value = 3300;
  cf.Q.value = 0.8;
  nz.connect(cf);
  cf.connect(cn);
  cn.connect(hp);
  const R = RNG(((P.dur * 1000) | 0) + (V.seed || 1)),
    D = P.dur,
    f0 = V.f0 || 135,
    k = V.tract || 1;
  P.syl.forEach(([t, d, op, v, st], i) => {
    const T = now + t,
      fall = 1.07 - 0.2 * (t / D),
      end = P.q && t > D - 0.8 ? 1 + 0.3 * (1 - (D - t) / 0.8) : 1,
      f = f0 * fall * end * (1 + (R() - 0.5) * 0.16 + st * 0.05),
      Q = FORM[v];
    for (const w of [os, o2]) {
      w.frequency.setTargetAtTime(f, T, 0.028);
      w.frequency.setTargetAtTime(f * (0.94 + R() * 0.08), T + d * 0.55, 0.05);
    }
    F.forEach((b, j) => b.frequency.setTargetAtTime(Q[j] * k, T, 0.022));
    const a = 0.4 + 0.45 * op;
    amp.gain.setTargetAtTime(a, T, 0.016);
    amp.gain.setTargetAtTime(0.03, T + d * 0.62, 0.028);
    if (R() < 0.62) {
      const c = 0.05 + 0.09 * R();
      cn.gain.setValueAtTime(0, T - 0.012);
      cn.gain.linearRampToValueAtTime(c, T);
      cn.gain.setTargetAtTime(0, T + 0.012, 0.016);
    }
  });
  const stop = now + (P.syl.length ? P.syl[P.syl.length - 1][0] + P.syl[P.syl.length - 1][1] : 0) + 0.2;
  amp.gain.setTargetAtTime(0, stop - 0.2, 0.04);
  for (const s of [os, o2, nz]) {
    s.start(now);
    s.stop(stop + 0.2);
  }
  SUBS.chain = { out, s: [os, o2, nz], C };
};
SUBS.quiet = function () {
  if (SUBS.vox) {
    SUBS.vox = false;
    VOICE.stop();
  }
  const c = SUBS.chain;
  if (!c) return;
  SUBS.chain = null;
  const t = c.C.currentTime;
  try {
    c.out.gain.setTargetAtTime(0, t, 0.025);
    for (const s of c.s) s.stop(t + 0.15);
  } catch (e) {}
};

/* ---------- music under a film: a drone, slow chords and a plucked line that is never quite the same twice ---------- */
const MOODS = {
  warm: {
    root: 146.8,
    bpm: 78,
    ch: [
      [0, 7, 16],
      [-3, 4, 12],
      [5, 9, 17],
      [-5, 2, 11],
    ],
    sc: [0, 2, 4, 7, 9, 11],
    pl: 0.42,
    pad: 0.05,
    v: 0.55,
  },
  tense: {
    root: 73.4,
    bpm: 96,
    ch: [
      [0, 7, 13],
      [0, 7, 12],
      [-2, 5, 13],
      [0, 6, 12],
    ],
    sc: [0, 1, 3, 7, 8],
    pl: 0.16,
    pad: 0.07,
    beat: 1,
    v: 0.6,
  },
  sad: {
    root: 130.8,
    bpm: 60,
    ch: [
      [0, 7, 15],
      [-4, 3, 12],
      [-2, 5, 14],
      [-5, 2, 10],
    ],
    sc: [0, 2, 3, 7, 10],
    pl: 0.3,
    pad: 0.06,
    flute: 1,
    v: 0.55,
  },
  theme: {
    root: 146.8,
    bpm: 104,
    ch: [
      [0, 7, 16],
      [0, 7, 16],
      [5, 12, 21],
      [7, 14, 19],
    ],
    sc: [0, 2, 4, 6, 7, 9, 11],
    pl: 0.85,
    pad: 0.05,
    tab: 1,
    tune: [7, null, 9, 11, null, 9, 7, 6, 4, null, 6, 7, null, 4, 2, 0],
    v: 0.75,
  },
};
const SCORE = { m: null, n: 0, t: 0 };
SCORE.play = function (k) {
  const C = AUD.on();
  SCORE.m = MOODS[k] || null;
  if (!C) return;
  SCORE.n = 0;
  SCORE.t = C.currentTime + 0.08;
  AUD.mus.gain.cancelScheduledValues(C.currentTime);
  AUD.mus.gain.setTargetAtTime(SCORE.m ? SCORE.m.v : 0, C.currentTime, SCORE.m ? 0.8 : 0.5);
};
SCORE.stop = function () {
  SCORE.m = null;
  if (AUD.mus) AUD.mus.gain.setTargetAtTime(0, AUD.C.currentTime, 0.55);
};
{
  const note = (type, f, t, a, pk, d, cut, dst) => {
    const C = AUD.C,
      o = C.createOscillator(),
      g = C.createGain(),
      b = C.createBiquadFilter();
    o.type = type;
    o.frequency.value = f;
    b.type = 'lowpass';
    b.frequency.setValueAtTime(cut, t);
    b.frequency.setTargetAtTime(cut * 0.35, t + a, d * 0.4);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(pk, t + a);
    g.gain.setTargetAtTime(0, t + a, d * 0.33);
    o.connect(b);
    b.connect(g);
    g.connect(dst || AUD.mus);
    o.start(t);
    o.stop(t + a + d * 2);
    return o;
  };
  AUD.note = note;
  const drum = (f, t, pk, d) => {
    const C = AUD.C,
      o = C.createOscillator(),
      g = C.createGain();
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * 0.45, t + 0.09);
    g.gain.setValueAtTime(pk, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g);
    g.connect(AUD.mus);
    o.start(t);
    o.stop(t + d + 0.05);
  };
  SCORE.tick = function () {
    const M = SCORE.m;
    if (!M || !AUD.out) return;
    const C = AUD.C,
      b = 60 / M.bpm / 2;
    if (SCORE.t < C.currentTime - 0.4) SCORE.t = C.currentTime + 0.05;
    while (SCORE.t < C.currentTime + 0.25) {
      const i = SCORE.n % 16,
        bar = Math.floor(SCORE.n / 16),
        H = M.ch[bar % M.ch.length],
        t = SCORE.t,
        hz = s => M.root * Math.pow(2, s / 12);
      if (i === 0)
        for (const s of H) {
          note('triangle', hz(s), t, 0.9, M.pad, b * 15, 900);
          note('sine', hz(s) * 1.003, t, 1.2, M.pad * 0.7, b * 15, 1400);
        }
      if (M.tune) {
        const s = M.tune[i];
        if (s !== null && s !== undefined) note('sawtooth', hz(s + 12 + (bar % 4 === 3 && i > 7 ? 5 : 0)), t, 0.006, 0.16, 0.55, 2600);
      } else if (fxr() < M.pl * (i % 2 ? 0.35 : 1))
        note('triangle', hz(M.sc[(fxr() * M.sc.length) | 0] + 12 * (1 + (fxr() < 0.3 ? 1 : 0))), t, 0.008, 0.13, 0.9, 2400);
      if (M.flute && i % 8 === 0) note('sine', hz(M.sc[(fxr() * 5) | 0] + 24), t + 0.05, 0.35, 0.05, b * 6, 3000);
      if (M.beat && i % 4 === 0) drum(62, t, 0.5, 0.35);
      if (M.tab) {
        const p = 'd.n.nnd.d.n.n.nn'[i];
        if (p === 'd') drum(150, t, 0.55, 0.4);
        else if (p === 'n') drum(430, t, 0.22, 0.13);
      }
      SCORE.t += b;
      SCORE.n++;
    }
  };
}
/* the noises of things on the set */
function SFX(k) {
  if (k === 'door') {
    SND.door();
    return;
  }
  if (k === 'thud') {
    SND.thud(0.7);
    return;
  }
  if (k === 'splash') {
    SND.splash(0.35);
    return;
  }
  if (k === 'coin') {
    SND.jingle('money');
    return;
  }
  if (k === 'thunder') {
    SND.thunder(0.1);
    return;
  }
  const C = AUD.on();
  if (!C) return;
  const t = C.currentTime + 0.01,
    N = AUD.note,
    B = AUD.bus,
    hiss = (f, q, g, a, d, at = t) => {
      const s = C.createBufferSource(),
        b = C.createBiquadFilter(),
        e = C.createGain();
      s.buffer = AUD.nz;
      s.loop = true;
      b.type = 'bandpass';
      b.frequency.value = f;
      b.Q.value = q;
      e.gain.setValueAtTime(0, at);
      e.gain.linearRampToValueAtTime(g, at + a);
      e.gain.exponentialRampToValueAtTime(0.0005, at + a + d);
      s.connect(b);
      b.connect(e);
      e.connect(B);
      s.start(at, fxr());
      s.stop(at + a + d + 0.05);
    };
  if (k === 'ring') {
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 8; j++) N('sine', [1318, 1568, 1976, 1568][j % 4], t + i * 0.95 + j * 0.075, 0.004, 0.1, 0.1, 6000, B);
  } else if (k === 'buzz') {
    for (let i = 0; i < 2; i++) for (let j = 0; j < 5; j++) N('sawtooth', 96, t + i * 0.5 + j * 0.05, 0.004, 0.1, 0.05, 500, B);
  } else if (k === 'click') {
    hiss(4200, 1.2, 0.35, 0.002, 0.02);
    hiss(2600, 1.2, 0.28, 0.002, 0.03, t + 0.06);
  } else if (k === 'clink') {
    for (const f of [2950, 4460, 6120]) N('sine', f * (0.97 + fxr() * 0.06), t, 0.002, 0.08, 0.22, 9000, B);
  } else if (k === 'smash') {
    hiss(3800, 0.7, 0.6, 0.002, 0.28);
    for (let i = 0; i < 9; i++) N('sine', 2300 + fxr() * 4200, t + fxr() * 0.22, 0.002, 0.07, 0.16, 9000, B);
  } else if (k === 'pour') {
    for (let i = 0; i < 9; i++) hiss(900 + i * 130, 6, 0.1, 0.03, 0.14, t + i * 0.12);
  } else if (k === 'wipe') {
    hiss(1500, 0.9, 0.1, 0.12, 0.22);
    hiss(1900, 0.9, 0.08, 0.12, 0.2, t + 0.42);
  } else if (k === 'paper') {
    hiss(3000, 0.6, 0.14, 0.03, 0.1);
    hiss(2300, 0.6, 0.12, 0.02, 0.14, t + 0.14);
  } else if (k === 'whistle') {
    const o = N('sine', 1700, t, 0.03, 0.16, 0.5, 9000, B);
    o.frequency.setValueAtTime(1500, t);
    o.frequency.linearRampToValueAtTime(2300, t + 0.18);
    o.frequency.linearRampToValueAtTime(1500, t + 0.42);
  } else if (k === 'horn' || k === 'horns') {
    for (let i = 0; i < (k === 'horns' ? 9 : 2); i++) {
      const at = t + i * (k === 'horns' ? 0.16 + fxr() * 0.2 : 0.3),
        f = [392, 440, 523, 349][k === 'horns' ? (fxr() * 4) | 0 : 0];
      for (const m of [1, 1.26]) N('sawtooth', f * m, at, 0.012, 0.09, 0.24, 2600, B);
    }
  } else if (k === 'start') {
    for (let i = 0; i < 7; i++) N('sawtooth', 58 + (i % 2) * 8, t + i * 0.11, 0.01, 0.16, 0.09, 420, B);
    for (let i = 0; i < 6; i++) N('sawtooth', 44 + i * 9, t + 0.8 + i * 0.05, 0.02, 0.16, 0.22, 700, B);
  } else if (k === 'squeal') {
    for (const f of [1180, 1240]) {
      const o = N('sawtooth', f, t, 0.05, 0.06, 0.8, 3200, B);
      o.frequency.linearRampToValueAtTime(f * 0.8, t + 0.9);
    }
    hiss(1300, 4, 0.25, 0.05, 0.9);
  }
}

/* ---------- cards ---------- */
const CARD = { due: null, el: {} },
  DGT = n => String(n).replace(/\d/g, d => '०१२३४५६७८९'[d]);
CARD.start = function (m) {
  CARD.due = null;
  const e = CARD.el.m;
  if (!e || !m) return;
  const i = STORY.indexOf(m),
    w = s => (typeof tr === 'function' ? tr(s) : s);
  e.innerHTML = `<i>${m.act ? esc(w(m.act)) : ''}${i < 0 ? '' : (m.act ? '  ·  ' : '') + (i + 1)}</i><b>${esc(m.dev || '')}</b><span>${esc(m.title)}</span>`;
  e.classList.add('on');
  CARD.mT = 4.2;
};
CARD.hide = function () {
  if (CARD.el.m) CARD.el.m.classList.remove('on');
  CARD.mT = 0;
  if (CARD.el.t) CARD.el.t.classList.remove('on');
};
/* the medal is a taxi on a gold coin; missed, its rule is still shown so you know what to try next time */
const COIN = g =>
  `<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="${g ? '#c98a12' : '#3a3428'}"/><circle cx="32" cy="32" r="26.5" fill="${g ? '#f5b400' : '#2a261e'}" stroke="${g ? '#ffe08a' : '#4d4636'}" stroke-width="1.6"/><path d="M15 38v-5.4l4-1.6 4.4-7.2c.6-1 1.4-1.4 2.6-1.4h12.4c1.2 0 2 .4 2.6 1.4l4 6.8 4.6 1.8V38c0 1-.6 1.6-1.6 1.6h-2.2a4.8 4.8 0 0 0-9.4 0H27.800a4.800 4.800 0 0 0-9.400 0H16.600c-1 0-1.600-.6-1.600-1.600z" fill="${g ? '#14110d' : '#4d4636'}"/><circle cx="23.100" cy="40.600" r="3.300" fill="${g ? '#14110d' : '#4d4636'}"/><circle cx="41.100" cy="40.600" r="3.300" fill="${g ? '#14110d' : '#4d4636'}"/><path d="M29 22.400v-2.600h6v2.600" fill="none" stroke="${g ? '#14110d' : '#4d4636'}" stroke-width="2"/></svg>`;
/* L = [{ rule, got, first }], sec = seconds of play this time, was = the best before */
CARD.passed = function (t, dev, pay, L, sec, was) {
  const e = CARD.el.p,
    w = s => (typeof tr === 'function' ? tr(s) : s);
  if (!e) return;
  e.innerHTML = `<b>${'मिशन फत्ते!'}</b><h3>${esc(dev ? dev + '  ·  ' : '')}${esc(t)}</h3><p class="pay">${pay ? '+₹' + pay.toLocaleString('en-IN') : esc(w('Replay'))}</p>${sec ? `<p class="sec">${esc(fmtT(sec))}${was ? (sec < was ? '  ·  ' + esc(w('new best')) : '  ·  ' + esc(w('best')) + ' ' + esc(fmtT(was))) : ''}</p>` : ''}<div class="mds">${(L || []).map(m => `<div class="md${m.got ? ' got' : ''}">${COIN(m.got)}<div><b>${esc(w(m.first ? 'Medal earned' : 'Medal'))}</b><p>${esc(w(m.rule))}</p></div></div>`).join('')}</div>`;
  e.classList.add('on');
  CARD.pT = 7;
};
CARD.title = function (on) {
  const e = CARD.el.t;
  if (e) e.classList.toggle('on', !!on);
};
CARD.ask = function (C, q) {
  const e = CARD.el.a;
  if (!e) return;
  e.classList.toggle('on', !!C);
  if (!C) return;
  const t = L => esc(SUBS.tx(L));
  e.classList.toggle('dev', SUBS.li > 0);
  e.innerHTML = `<p>${t(q)}</p><div class="o">${C.opts.map((o, i) => `<div class="c">${PAD.on ? '' : `<kbd>${i + 1}</kbd>`}<b>${t(o[1])}</b><i>${t(o[2] || [''])}</i></div>`).join('')}</div><div class="tm"><i></i></div>`;
  C.el = [...e.querySelectorAll('.c')];
  C.bar = e.querySelector('.tm i');
  CARD.asking(C);
};
CARD.asking = function (C) {
  if (C.el) C.el.forEach((e, i) => e.classList.toggle('sel', i === C.i));
  if (C.bar) C.bar.style.width = (100 * Math.max(0, C.t / C.T)).toFixed(1) + '%';
};
/* the cards go by their own clock: a film that was cut short leaves none behind */
HOOK.draw.push(dt => {
  if (CARD.mT > 0 && (CARD.mT -= dt) <= 0 && CARD.el.m) CARD.el.m.classList.remove('on');
  if (CARD.pT > 0 && (CARD.pT -= dt) <= 0 && CARD.el.p) CARD.el.p.classList.remove('on');
});
CARD.ring = function (k, dt) {
  const e = CARD.el.s;
  if (!e) return;
  CINE.tipT = Math.max(0, CINE.tipT - dt);
  const on =
    CINE.on &&
    !CINE.ask &&
    !(CINE.S && CINE.S.d.firm && !CINE.S.pick) &&
    (k > 0 || CINE.tipT > 0 || (CINE.S && CINE.S.ph === 1 && CINE.S.t < 4));
  e.classList.toggle('on', on);
  if (!on) return;
  if (e._p !== PAD.on) {
    e._p = PAD.on;
    e.querySelector('span').innerHTML = 'Hold ' + (PAD.on ? btnIcon(0) : '<kbd>Space</kbd>') + ' to skip';
  }
  const s = (100 - 100 * k).toFixed(1);
  if (s !== e._s) {
    e._s = s;
    e.querySelector('.a').style.strokeDashoffset = s;
  }
};
HOOK.load.push(() => {
  const css = document.createElement('style');
  css.textContent = `
#cine{position:fixed;inset:0;z-index:3;pointer-events:none;overflow:hidden}#cine .bar{position:absolute;left:0;right:0;height:11.6vh;background:#000;transition:transform .5s cubic-bezier(.3,0,.1,1)}#cine .bar.t{top:0;transform:translateY(-102%)}#cine .bar.b{bottom:0;transform:translateY(102%)}.cine #cine .bar{transform:none}
#hud{transition:opacity .3s}.cine #hud{opacity:0!important}.over #cine,.over #subs{visibility:hidden}
#subs{position:fixed;left:50%;bottom:calc(var(--safe) + 124px);transform:translateX(-50%);width:min(720px,90vw);z-index:4;pointer-events:none;zoom:var(--ui);text-align:center}.cine #subs{bottom:calc(1.1vh / var(--ui))}
#subs #sub{position:static;transform:none;width:auto;font-size:21px;line-height:1.32}#subs #who{position:relative;z-index:1;font-size:16px;line-height:1.3;text-shadow:0 1px 3px #000,0 0 8px #000}#subs #line{background:#0b0a08c4;border-radius:2px;text-wrap:balance}.cine #subs #line{background:#000}#subs .dev #line,#cap.dev{font-weight:700;font-size:20px;line-height:1.45}
#cap{font-size:16px;font-style:italic;color:#e8dcbd;opacity:0;transition:opacity .2s;text-shadow:0 1px 3px #000,0 0 8px #000;min-height:22px}#cap.on{opacity:1}#cap.dev{font-style:normal;font-size:16px}.cine #cap{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(11.9vh / var(--ui))}
#skip{position:absolute;right:2.4vw;bottom:0;height:11.6vh;display:flex;align-items:center;gap:9px;font-size:15px;color:#cfc4a4;opacity:0;transition:opacity .25s;zoom:var(--ui);height:calc(11.6vh / var(--ui))}#skip.on{opacity:1}#skip circle{fill:none;stroke-width:3.4}#skip .z{stroke:#fff3d633}#skip .a{stroke:var(--y);stroke-dasharray:100;stroke-dashoffset:100;transform:rotate(-90deg);transform-origin:50% 50%}
#mcard{position:absolute;left:4.4vw;bottom:15.5vh;zoom:var(--ui);opacity:0;transform:translateX(-26px);transition:.5s;text-shadow:0 3px 0 #14110d,0 0 24px #000b}#mcard.on{opacity:1;transform:none}body:not(.cine) #mcard{left:var(--safe);bottom:calc(var(--safe) + 300px)}#mcard i{display:inline-block;font:700 16px/1 "Baloo 2",sans-serif;background:var(--y);color:#14110d;padding:5px 11px 3px;text-shadow:none}#mcard b{display:block;font:400 64px/1.18 "Yatra One",serif;color:var(--y);margin-top:4px}#mcard span{display:block;font-size:25px;font-weight:700;color:#fff3d6}
#tcard{position:absolute;left:0;right:0;top:14%;text-align:center;zoom:var(--ui);opacity:0;transform:scale(.96);transition:opacity 1.1s,transform 3s;text-shadow:0 5px 0 #14110d,0 10px 44px #000c}#tcard.on{opacity:1;transform:none}#tcard b{display:block;font:400 118px/1.12 "Yatra One",serif;color:var(--y)}#tcard span{font:400 44px/1.1 "Yatra One",serif;color:#fff3d6}
#pcard{position:absolute;left:50%;top:21%;transform:translate(-50%,-12px);zoom:var(--ui);text-align:center;opacity:0;transition:.4s;min-width:420px}#pcard.on{opacity:1;transform:translate(-50%,0)}#pcard>b{display:block;font:400 72px/1.15 "Yatra One",serif;color:var(--y);text-shadow:0 4px 0 #14110d,0 0 30px #000b}#pcard h3{font-size:22px;margin:0;text-shadow:0 2px 0 #000b,0 0 12px #000}#pcard .pay{font:700 44px/1.1 "Khand",sans-serif;color:#ffe08a;margin:4px 0 10px;text-shadow:0 2px 0 #000b,0 0 12px #000}#pcard .sec{margin:-6px 0 12px;font-size:17px;color:#efe2c2;text-shadow:0 2px 0 #000b,0 0 12px #000}#pcard .mds{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}#pcard .md{display:inline-flex;gap:14px;align-items:center;text-align:left;background:#14110de6;padding:10px 20px 9px 12px;border-radius:4px;color:#b8ad90;max-width:390px}#pcard .md b{font-size:17px}#pcard .md p{margin:0;font-size:15px}#pcard .md.got{color:#fff3d6}#pcard .md.got b{color:var(--y)}
#pick{position:absolute;left:50%;bottom:13.4vh;transform:translate(-50%,14px);zoom:var(--ui);width:min(900px,92vw);opacity:0;visibility:hidden;transition:.25s;text-align:center}#pick.on{opacity:1;visibility:visible;transform:translate(-50%,0)}#pick p{margin:0 0 9px;font-size:19px;font-weight:700;text-shadow:0 2px 0 #000b,0 0 12px #000}#pick .o{display:grid;grid-template-columns:1fr 1fr;gap:14px}#pick .c{position:relative;background:#14110dee;padding:14px 18px 12px;border-radius:4px;text-align:left;color:#cfc4a4;box-shadow:inset 0 0 0 2px #fff3d61f}#pick .c kbd{position:absolute;left:14px;top:-11px}#pick .c b{display:block;font-size:19px;line-height:1.25}#pick .c i{display:block;font-size:15px;margin-top:4px;color:#a89c7c}#pick .c.sel{background:var(--y);color:#14110d;box-shadow:none}#pick .c.sel i{color:#4a3b0c}#pick .tm{height:4px;background:#fff3d626;margin:11px auto 0;width:220px;border-radius:2px;overflow:hidden}#pick .tm i{display:block;height:100%;width:100%;background:var(--y)}#pick.dev i{font-style:normal;font-weight:700}
#roll{position:absolute;inset:0;overflow:hidden;display:none}#roll.on{display:block}`;
  document.head.appendChild(css);
  const c = document.createElement('div');
  c.id = 'cine';
  c.innerHTML =
    '<div class="bar t"></div><div class="bar b"></div><div id="mcard"></div><div id="tcard"><b>Mumbai Dreams</b><span>मुंबई ड्रीम्स</span></div><div id="pcard" role="status"></div><div id="pick" role="alertdialog"></div><div id="skip"><svg viewBox="0 0 38 38" width="32" height="32"><circle class="z" cx="19" cy="19" r="15.9"/><circle class="a" cx="19" cy="19" r="15.9" pathLength="100"/></svg><span></span></div>';
  document.body.appendChild(c);
  const s = document.createElement('div');
  s.id = 'subs';
  s.setAttribute('role', 'status');
  s.innerHTML = '<div id="cap"></div>';
  s.appendChild(UI.el.sub);
  document.body.appendChild(s);
  SUBS.el.cap = s.firstChild;
  CARD.el = { m: $('mcard'), p: $('pcard'), s: $('skip'), t: $('tcard'), a: $('pick') };
  /* the pause menu gets two more rows, kept with the other settings */ const row = (n, k, L) => {
      const l = document.createElement('label');
      l.innerHTML = `<span>${n}</span><div class="seg" role="group" aria-label="${n}">${L.map(([v, t]) => `<button data-w="${k}:${v}">${t}</button>`).join('')}</div>`;
      return l;
    },
    O = document.querySelector('#pause .opts');
  if (O) {
    const at = O.children[4] || null;
    O.insertBefore(
      row(
        'Voices',
        'voice',
        typeof VOICE !== 'undefined'
          ? [
              [0, 'Off'],
              [2, 'Murmur'],
              [1, 'Spoken'],
            ]
          : [
              [0, 'Off'],
              [1, 'On'],
            ],
      ),
      at,
    );
    O.insertBefore(
      row('Subtitles', 'lang', [
        ['en', 'English'],
        ['hi', 'हिन्दी'],
        ['mr', 'मराठी'],
      ]),
      at,
    );
  }
  const paint = () => {
    SUBS.li = Math.max(0, SUBS.langs.indexOf(SET.lang || 'en'));
    document.querySelectorAll('[data-w]').forEach(b => {
      const [k, v] = b.dataset.w.split(':');
      b.setAttribute('aria-pressed', String(String(k === 'voice' ? (SET.voice ?? 1) : SET.lang || 'en') === v));
    });
  };
  document.querySelectorAll('[data-w]').forEach(b =>
    b.addEventListener('click', () => {
      const [k, v] = b.dataset.w.split(':');
      SET[k] = k === 'voice' ? +v : v;
      try {
        localStorage.setItem('kaali-peeli.set', JSON.stringify(SET));
      } catch (e) {}
      paint();
      if (k === 'lang' && SUBS.cur) UI.skip();
    }),
  );
  {
    const f = paint,
      g = () => {
        if (typeof VOICE !== 'undefined') VOICE.mode = SET.voice === 0 ? 'off' : 'auto';
      };
    SUBS.paint = () => {
      f();
      g();
    };
    document.querySelectorAll('[data-w]').forEach(b => b.addEventListener('click', g));
  }
  SUBS.paint();
  {
    const f = SND.thunder;
    let last = -99;
    SND.thunder = d => {
      f(d);
      if (GAME.on && GAME.t - last > 25) {
        last = GAME.t;
        setTimeout(() => SUBS.cap(['thunder', 'बिजली कड़कती है', 'वीज कडाडते']), d * 1000);
      }
    };
  }
});
