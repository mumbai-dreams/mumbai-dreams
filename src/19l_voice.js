/* ============================================================
   19l  VOICES. If the computer has a Hindi or Marathi voice of its own, people use it (never one that needs the network).
        If not, a small voice made here speaks the real syllables of the line, softly: throat, mouth and tongue as four moving resonances.
        VOICE.say(p, { d: Devanagari, e: English }, lang, loudness) -> seconds it will take;   VOICE.stop();   VOICE.mode = 'auto' | 'made' | 'off'
   ============================================================ */
const VOICE = (() => {
  const V = { mode: 'auto', live: [], vol: 0.8, ctx: null, out: null, job: [], own: 0 },
    FS = 16000;

  /* ---------- letters to sounds. Devanagari is written as it is spoken; English gets a rough reading in an Indian accent ---------- */
  /* vowels: F1 F2 F3, length in ms */
  const VW = {
    '@': [560, 1300, 2500, 62],
    a: [720, 1230, 2550, 122],
    i: [390, 1980, 2620, 66],
    I: [300, 2260, 2960, 112],
    u: [420, 1040, 2380, 66],
    U: [330, 860, 2320, 112],
    e: [430, 2060, 2660, 108],
    E: [610, 1790, 2540, 112],
    o: [460, 900, 2450, 112],
    O: [620, 980, 2500, 112],
  };
  /* consonants: kind, F1 F2 F3 at the lips, tongue or throat, ms closed, ms of breath after, and the hiss: centre, width, strength */
  const CN = {
    k: ['p', 300, 1950, 2350, 52, 24, 1900, 700, 0.5],
    g: ['b', 260, 1900, 2350, 44, 0, 1700, 700, 0.2],
    c: ['p', 280, 2150, 2850, 40, 42, 3300, 1300, 0.8],
    j: ['b', 260, 2100, 2800, 34, 26, 3000, 1300, 0.4],
    T: ['p', 320, 1650, 2050, 46, 14, 2700, 900, 0.6],
    D: ['b', 280, 1600, 2050, 38, 0, 2500, 900, 0.2],
    t: ['p', 300, 1600, 2600, 48, 14, 3900, 1700, 0.35],
    d: ['b', 260, 1580, 2600, 40, 0, 3400, 1500, 0.12],
    p: ['p', 300, 950, 2250, 52, 12, 900, 700, 0.3],
    b: ['b', 260, 920, 2250, 44, 0, 800, 600, 0.12],
    m: ['n', 270, 1020, 2250, 62],
    n: ['n', 270, 1560, 2500, 54],
    N: ['n', 280, 1500, 2100, 54],
    y: ['g', 300, 2220, 2900, 48],
    r: ['r', 460, 1380, 1850, 30],
    R: ['r', 450, 1450, 1780, 28],
    l: ['g', 360, 1320, 2700, 56],
    L: ['g', 360, 1230, 1950, 56],
    v: ['g', 330, 1060, 2250, 48],
    S: ['s', 320, 1800, 2600, 84, 0, 3300, 1300, 0.5],
    s: ['s', 300, 1600, 2600, 86, 0, 5600, 1900, 0.3],
    z: ['z', 290, 1600, 2600, 66, 0, 5200, 1900, 0.22],
    f: ['s', 320, 1050, 2300, 72, 0, 2600, 3500, 0.22],
    h: ['h', 520, 1500, 2500, 48],
  };
  const DC = {
      क: 'k',
      ख: 'kh',
      ग: 'g',
      घ: 'gh',
      ङ: 'N',
      च: 'c',
      छ: 'ch',
      ज: 'j',
      झ: 'jh',
      ञ: 'n',
      ट: 'T',
      ठ: 'Th',
      ड: 'D',
      ढ: 'Dh',
      ण: 'N',
      त: 't',
      थ: 'th',
      द: 'd',
      ध: 'dh',
      न: 'n',
      प: 'p',
      फ: 'ph',
      ब: 'b',
      भ: 'bh',
      म: 'm',
      य: 'y',
      र: 'r',
      ल: 'l',
      ळ: 'L',
      व: 'v',
      श: 'S',
      ष: 'S',
      स: 's',
      ह: 'h',
    },
    DI = { अ: '@', आ: 'a', इ: 'i', ई: 'I', उ: 'u', ऊ: 'U', ए: 'e', ऐ: 'E', ओ: 'o', औ: 'O', ऑ: 'O', अॅ: 'E', ऍ: 'E', ऋ: 'r i' },
    DS = { 'ा': 'a', 'ि': 'i', 'ी': 'I', 'ु': 'u', 'ू': 'U', 'े': 'e', 'ै': 'E', 'ो': 'o', 'ौ': 'O', 'ॅ': 'E', 'ॉ': 'O', 'ृ': 'r i' },
    NUK = { ज: 'z', फ: 'f', ड: 'R', ढ: 'R', क: 'k', ख: 'kh', ग: 'g' };
  const isV = s => s in VW;
  function deva(w) {
    /* one word -> list of sounds */
    const L = [],
      ch = [...w];
    let sch = -1;
    const drop = () => {
      if (sch >= 0) sch = -1;
    };
    for (let i = 0; i < ch.length; i++) {
      const c = ch[i],
        n = ch[i + 1];
      if (DC[c]) {
        let s = DC[c],
          k = i;
        if (n === '़') {
          s = NUK[c] || s;
          k++;
        }
        const nx = ch[k + 1];
        if (s.length > 1 && s[1] === 'h') L.push(s[0], 'h*');
        else L.push(s);
        if (nx === '्') {
          i = k + 1;
        } else if (DS[nx]) {
          DS[nx].split(' ').forEach(q => L.push(q));
          i = k + 1;
        } else {
          L.push('@?');
          i = k;
        }
      } else if (n && DI[c + n]) {
        L.push(DI[c + n]);
        i++;
      } else if (DI[c]) DI[c].split(' ').forEach(q => L.push(q));
      else if (c === 'ं' || c === 'ँ') L.push('~');
      else if (c === 'ः') L.push('h');
    }
    /* the short a that is written but not spoken: at the end of a word, and between two spoken syllables */
    const vow = s => s && (isV(s) || s === '@?'),
      nV = L.filter(vow).length;
    if (nV > 1 && L[L.length - 1] === '@?') L.pop();
    for (let i = L.length - 3; i > 1; i--)
      if (L[i] === '@?' && L[i + 1] !== '~' && !vow(L[i + 1]) && vow(L[i + 2]) && !vow(L[i - 1]) && L[i - 1] !== 'h*' && vow(L[i - 2]))
        L.splice(i, 1);
    return L.map(s => (s === '@?' ? '@' : s));
  }
  const EN = [
    [/^tion/, 'S @ n'],
    [/^ough/, 'o'],
    [/^igh/, 'a i'],
    [/^sch/, 's k'],
    [/^chh/, 'c h*'],
    [/^ch/, 'c'],
    [/^sh/, 'S'],
    [/^th/, 't'],
    [/^ph/, 'f'],
    [/^gh/, 'g'],
    [/^kh/, 'k h*'],
    [/^bh/, 'b h*'],
    [/^dh/, 'd h*'],
    [/^wh/, 'v'],
    [/^ck/, 'k'],
    [/^ng$/, 'n g'],
    [/^qu/, 'k v'],
    [/^aa/, 'a'],
    [/^ee|^ea|^ie/, 'I'],
    [/^oo/, 'U'],
    [/^ou|^ow/, 'a u'],
    [/^ai|^ay|^ei|^ey/, 'e'],
    [/^au|^aw/, 'O'],
    [/^oa/, 'o'],
    [/^oi|^oy/, 'O i'],
    [/^er$/, '@ r'],
    [/^e$/, ''],
    [/^c(?=[eiy])/, 's'],
    [/^x/, 'k s'],
    [/^y$/, 'I'],
    [/^a/, '@'],
    [/^e/, 'e'],
    [/^i/, 'i'],
    [/^o/, 'o'],
    [/^u/, '@'],
    [/^y/, 'y'],
    [/^b/, 'b'],
    [/^c|^k|^q/, 'k'],
    [/^d/, 'D'],
    [/^f/, 'f'],
    [/^g/, 'g'],
    [/^h/, 'h'],
    [/^j/, 'j'],
    [/^l+/, 'l'],
    [/^m+/, 'm'],
    [/^n+/, 'n'],
    [/^p+/, 'p'],
    [/^r+/, 'r'],
    [/^s+/, 's'],
    [/^t+/, 'T'],
    [/^v|^w/, 'v'],
    [/^z/, 'z'],
    [/^./, ''],
  ];
  function latin(w) {
    let s = w.toLowerCase().replace(/[^a-z]/g, ''),
      L = [];
    if (s === 'a') return ['@'];
    if (s === 'i') return ['a', 'i'];
    if (s === 'the') return ['d', '@'];
    while (s)
      for (const [r, o] of EN) {
        const m = r.exec(s);
        if (m) {
          if (o) L = L.concat(o.split(' '));
          s = s.slice(m[0].length);
          break;
        }
      }
    if (!L.some(isV)) L.push('@');
    return L;
  }
  /* a line -> sounds, with '|' between words, ',' for a breath, '?' and '!' for the tune at the end */
  function sounds(t) {
    const o = [];
    for (const w of t.split(/\s+/)) {
      if (!w) continue;
      const c = w.replace(/[^\u0900-\u0963\u0970-\u097fA-Za-z]/g, '');
      if (c) {
        const L = /[\u0900-\u097f]/.test(c) ? deva(c) : latin(c);
        if (L.length) o.push(...L, '|');
      }
      if (/[?]/.test(w)) o.push('?');
      else if (/[!]/.test(w)) o.push('!');
      else if (/[।.,:;…]/.test(w)) o.push(/[।.…]/.test(w) ? '.' : ',');
    }
    return o;
  }

  /* ---------- the mouth: one row every 5 ms = voice, breath, hiss, F1 F2 F3, hiss centre and width, nose, pitch ---------- */
  const NP = 10,
    HOP = 5;
  function score(S, o) {
    /* o: { f0, k: length of the throat (1 = a man), rate, live } */
    const A = [];
    let word = 0,
      n = 0;
    const nW = S.filter(q => q === '|').length || 1,
      put = (ms, v, b, h, f1, f2, f3, hc, hw, nz, p) => {
        const c = Math.max(1, Math.round(ms / o.rate / HOP));
        for (let i = 0; i < c; i++) A.push(v, b, h, f1, f2, f3, hc, hw, nz, p);
      };
    let up = 0;
    const next = i => {
        for (let j = i + 1; j < S.length; j++) {
          if (isV(S[j])) return VW[S[j]];
          if ('?!.,'.includes(S[j])) break;
        }
        return VW['@'];
      },
      prev = i => {
        for (let j = i - 1; j >= 0; j--) {
          if (isV(S[j])) return VW[S[j]];
          if ('?!.,'.includes(S[j])) break;
        }
        return VW['@'];
      };
    let first = true;
    for (let i = 0; i < S.length; i++) {
      const s = S[i],
        fall = 1.1 - 0.22 * (word / nW);
      if (s === '|') {
        word++;
        first = true;
        continue;
      }
      if ('?!.,'.includes(s)) {
        if (s === '?') {
          /* the last vowel climbs */ for (let a = Math.max(0, A.length - NP * 34); a < A.length; a += NP)
            A[a + 9] *= 1 + (0.3 * (a - (A.length - NP * 34))) / (NP * 34);
        }
        if (s === '!') for (let a = Math.max(0, A.length - NP * 60); a < A.length; a += NP) A[a + 9] *= 1.1;
        put(s === ',' ? 110 : 210, 0, 0, 0, 500, 1500, 2500, 2000, 1000, 0, fall);
        continue;
      }
      if (s === '~') {
        const c = A.length;
        for (let a = Math.max(0, c - NP * 9); a < c; a += NP) A[a + 8] = 0.7;
        put(26, 0.5, 0, 0, 290, prev(i)[1] * 0.7 + 450, 2450, 2000, 1000, 1, fall);
        continue;
      }
      if (s === 'h*') {
        const v = next(i);
        put(48, 0.12, 0.62, 0, v[0], v[1], v[2], 2000, 1000, 0, fall);
        continue;
      }
      if (isV(s)) {
        const v = VW[s],
          last = S[i + 1] === '|' && '?!.,'.includes(S[i + 2] || '.'),
          k = (first ? 1.06 : 1) * (last ? 1.45 : 1);
        put(v[3] * k, 1, 0.02, 0, v[0], v[1], v[2], 2000, 1000, 0, fall * (first ? 1.07 : 1));
        first = false;
        continue;
      }
      const c = CN[s];
      if (!c) continue;
      const v = next(i),
        mix = (a, b, w) => a * w + b * (1 - w),
        f2 = mix(c[2], v[1], 0.72),
        f3 = mix(c[3], v[2], 0.8),
        dup = S[i + 1] === s;
      switch (c[0]) {
        case 'p':
          put(c[4] * (dup ? 1.7 : 1), 0, 0, 0, c[1], f2, f3, c[6], c[7], 0, fall);
          if (dup) i++;
          put(9, 0, 0.1, c[8] * 1.1, c[1] + 60, f2, f3, c[6], c[7], 0, fall);
          if (c[5] > 20) put(c[5] - 6, 0, 0.22, c[8] * 0.55, c[1] + 120, f2, f3, c[6], c[7], 0, fall);
          else put(c[5], 0.3, 0.2, 0.05, c[1] + 160, f2, f3, c[6], c[7], 0, fall);
          break;
        case 'b':
          put(c[4] * (dup ? 1.7 : 1), 0.26, 0, 0, 200, f2, f3, c[6], c[7], 0.25, fall * 0.97);
          if (dup) i++;
          put(8 + c[5], 0.5, 0.05, c[8], c[1] + 80, f2, f3, c[6], c[7], 0, fall * 0.98);
          break;
        case 'n':
          put(c[4], 0.52, 0, 0, c[1], f2, f3, 2000, 1000, 1, fall * 0.98);
          break;
        case 'g':
          put(c[4], 0.66, 0.02, 0, c[1], f2, f3, 2000, 1000, 0, fall);
          break;
        case 'r':
          put(c[4], 0.34, 0.03, 0, c[1], f2, f3, 2000, 1000, 0, fall);
          break;
        case 's':
          put(c[4], 0, 0.04, c[8], c[1], f2, f3, c[6], c[7], 0, fall);
          break;
        case 'z':
          put(c[4], 0.42, 0.04, c[8], c[1], f2, f3, c[6], c[7], 0, fall);
          break;
        case 'h':
          put(c[4], 0.2, 0.6, 0, v[0], v[1], v[2], 2000, 1000, 0, fall);
          break;
      }
    }
    put(40, 0, 0, 0, 500, 1500, 2500, 2000, 1000, 0, 0.85);
    return Float32Array.from(A);
  }
  /* smooth the rows the way a tongue moves, not in steps */
  function glide(A) {
    const n = A.length / NP,
      B = new Float32Array(A.length),
      W = [2, 2, 1, 5, 6, 6, 1, 1, 3, 10];
    for (let k = 0; k < NP; k++) {
      const w = W[k];
      for (let i = 0; i < n; i++) {
        let s = 0,
          c = 0;
        for (let j = -w; j <= w; j++) {
          const q = i + j < 0 ? 0 : i + j >= n ? n - 1 : i + j;
          s += A[q * NP + k];
          c++;
        }
        B[i * NP + k] = s / c;
      }
    }
    return B;
  }
  /* a resonance: y = a x + b y1 - c y2 */
  function maker(rows, o) {
    const n = rows.length / NP,
      hop = Math.round((FS * HOP) / 1000),
      out = new Float32Array(n * hop),
      k = o.k;
    let fr = 0,
      ph = 0,
      lp = 0,
      pre = 0,
      jit = 1,
      shim = 1,
      seed = o.seed | 0 || 1,
      vib = 0,
      lev = 0;
    const rnd = () => {
        seed = (Math.imul(seed ^ (seed >>> 15), 1597334677) + 0x6d2b79f5) | 0;
        return ((seed ^ (seed >>> 14)) >>> 0) / 2147483648 - 1;
      },
      T = 1 / FS,
      co = (f, b) => {
        const r = Math.exp(-Math.PI * b * T),
          b1 = 2 * r * Math.cos(2 * Math.PI * Math.min(f, FS * 0.47) * T),
          c1 = r * r;
        return [1 - b1 + c1, b1, c1];
      };
    const breath = o.breath || 0.06,
      F4 = 3400 * k,
      F5 = 4300 * k;
    let a1 = 0,
      a2 = 0,
      b1 = 0,
      b2 = 0,
      d1 = 0,
      d2 = 0,
      e1 = 0,
      e2 = 0,
      g1 = 0,
      g2 = 0,
      h1 = 0,
      h2 = 0,
      n1 = 0,
      n2 = 0,
      w0 = 0;
    const soft = o.soft || 0.42;
    return {
      out,
      get done() {
        return fr >= n;
      },
      run(frames) {
        for (const end = Math.min(n, fr + frames); fr < end; fr++) {
          const r = fr * NP,
            v = rows[r],
            bh = rows[r + 1],
            hs = rows[r + 2],
            nz = rows[r + 8];
          vib += 0.034;
          const f0 = o.f0 * rows[r + 9] * (1 + 0.018 * Math.sin(vib * 1.7) + (o.old ? 0.03 * Math.sin(vib * 5.2) : 0)),
            [A0, A1, A2] = co(rows[r + 3] * k, 70 + 60 * bh + 50 * nz),
            [B0, B1, B2] = co(rows[r + 4] * k, 90 + 70 * bh + 60 * nz),
            [D0, D1, D2] = co(rows[r + 5] * k, 130 + 80 * nz),
            [E0, E1, E2] = co(F4, 240),
            [G0, G1, G2] = co(F5, 320),
            [H0, H1, H2] = co(rows[r + 6], rows[r + 7]),
            [N0, N1, N2] = co(270, 90),
            p = fr * hop,
            st = f0 * T;
          for (let i = 0; i < hop; i++) {
            ph += st * jit;
            if (ph >= 1) {
              ph -= 1;
              jit = 1 + rnd() * 0.01;
              shim = 1 + rnd() * 0.06;
            }
            /* air through the throat: opens slowly, shuts fast */ const q = ph / 0.62,
              g = q < 1 ? q * q * (1 - q) * 6.75 * shim : 0,
              w = rnd();
            lp += (g - lp) * soft;
            const x = (lp - pre) * 6.5 * v + w * (q < 1 ? 1 : 0.55) * (bh * 0.1 + breath * v * 0.1);
            pre = lp;
            let z = G0 * x + G1 * g1 - G2 * g2;
            g2 = g1;
            g1 = z;
            z = E0 * z + E1 * e1 - E2 * e2;
            e2 = e1;
            e1 = z;
            z = D0 * z + D1 * d1 - D2 * d2;
            d2 = d1;
            d1 = z;
            z = B0 * z + B1 * b1 - B2 * b2;
            b2 = b1;
            b1 = z;
            z = A0 * z + A1 * a1 - A2 * a2;
            a2 = a1;
            a1 = z;
            const y = N0 * x + N1 * n1 - N2 * n2;
            n2 = n1;
            n1 = y;
            /* the hiss has no low end */ const h = H0 * (w - w0) * hs + H1 * h1 - H2 * h2;
            h2 = h1;
            h1 = h;
            w0 = w;
            out[p + i] = z * (1 - 0.55 * nz) + y * 0.7 * nz + h * 0.11;
          }
        }
        if (fr >= n && !lev) {
          let s2 = 0,
            c = 0;
          for (let i = 0; i < out.length; i += 2) {
            const a = out[i] * out[i];
            if (a > 1e-4) {
              s2 += a;
              c++;
            }
          }
          lev = 0.15 / Math.sqrt(s2 / (c || 1) || 1);
          for (let i = 0; i < out.length; i++) {
            const a = out[i] * lev;
            out[i] = a / (1 + Math.abs(a) * 0.6);
          }
        }
      },
    };
  }
  /* what a throat this person has */
  function throat(p) {
    const m = p && p.mind,
      f = p && p.o && p.o.k === 'f',
      q = m ? m.q : p === PL.person ? 0.35 : 0.5,
      old = !!(m && m.old),
      mood = m ? m.mood : 0;
    return {
      f0: (f ? 188 + 46 * q : 98 + 44 * q) * (1 + 0.06 * mood) * (old ? (f ? 0.92 : 1.08) : 1),
      k: f ? 1.13 + 0.07 * q : 0.96 + 0.08 * q,
      rate: 1.06 + 0.16 * (m ? (m.tp === 'hurry' ? 1 : m.tp === 'kind' || old ? -0.6 : 0.2) : 0.3),
      old,
      seed: m ? m.s : 77,
      breath: f ? 0.11 : 0.06,
      soft: f ? 0.34 : 0.42,
    };
  }
  V.render = (text, o) => {
    const M = maker(glide(score(sounds(text), o)), o);
    M.run(1e9);
    return M.out;
  }; /* for checks */

  /* ---------- sending it out: our own small mixer on the game's audio clock ---------- */
  {
    const f = SND.init;
    SND.init = () => {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!window.GAME_AUDIO && AC && !V.ctx)
        try {
          window.GAME_AUDIO = new AC();
          V.made = 1;
        } catch (e) {}
      f();
      const C = window.GAME_AUDIO;
      if (C && !V.ctx && C.createGain)
        try {
          const cp = C.createDynamicsCompressor();
          cp.threshold.value = -20;
          cp.ratio.value = 3;
          V.gain = C.createGain();
          V.gain.gain.value = V.vol * tune.volume;
          const lo = C.createBiquadFilter();
          lo.type = 'highpass';
          lo.frequency.value = 110;
          cp.connect(lo);
          lo.connect(V.gain);
          V.gain.connect(C.destination);
          V.out = cp;
          V.ctx = C;
        } catch (e) {
          V.ctx = null;
        }
    };
    const g = SND.vol;
    SND.vol = v => {
      g(v);
      V.vol = v;
      if (V.gain) V.gain.gain.setTargetAtTime(v * tune.volume, V.ctx.currentTime, 0.05);
    };
    const h = SND.suspend;
    SND.suspend = b => {
      h(b);
      if (b) V.stop();
    };
  }
  /* ---------- voices the computer has. Only local ones: anything else would go out over the network ---------- */
  const SS = window.speechSynthesis;
  let HAVE = [];
  const scan = () => {
    try {
      HAVE = SS.getVoices().filter(v => v.localService && /^(hi|mr)([-_]|$)/i.test(v.lang));
    } catch (e) {
      HAVE = [];
    }
    V.have = HAVE.length;
  };
  if (SS) {
    scan();
    try {
      SS.addEventListener('voiceschanged', scan);
    } catch (e) {}
  }
  const FEM = /kalpana|heera|lekha|swara|neerja|aarohi|sapna|female|woman/i,
    MAL = /hemant|ravi|madhur|manohar|rishi|male|man\b/i;
  function voiceFor(lang, f) {
    let b = null,
      s0 = -9;
    for (const v of HAVE) {
      const s =
        (new RegExp('^' + (lang === 'mr' ? 'mr' : 'hi'), 'i').test(v.lang) ? 2 : 0) +
        (FEM.test(v.name) === f && (f || MAL.test(v.name)) ? 1 : 0);
      if (s > s0) {
        s0 = s;
        b = v;
      }
    }
    return b;
  }
  /* how near, and from which side */
  function place(x, z) {
    const dx = x - camera.position.x,
      dz = z - camera.position.z,
      d = hyp(dx, dz),
      y = Math.atan2(camera.matrixWorld.elements[8], camera.matrixWorld.elements[10]) + PI,
      c = Math.cos(y),
      s = Math.sin(y);
    return [clamp(1 - (d - 1.5) / 15, 0, 1) ** 1.8, clamp(-(dx * c - dz * s) / Math.max(3, d), -1, 1) * 0.75, d];
  }

  V.say = function (p, b, lang, loud = 1) {
    if (V.mode === 'off' || V.quiet || (typeof SET !== 'undefined' && SET.voice === 0)) return 0;
    const me = p === PL.person,
      [g, pan, d] = me ? [1, 0, 1] : place(p.x, p.z),
      text = b.d || b.e;
    if (g < 0.02 || !text) return 0;
    if (HAVE.length && V.mode === 'auto' && SS) {
      const f = p.o.k === 'f',
        v = voiceFor(lang, f),
        t = throat(p);
      if (v) {
        if (SS.speaking && loud < 0.5) return 0;
        try {
          SS.cancel();
          const u = new SpeechSynthesisUtterance(b.d || b.e.replace(/[<>{}]/g, ''));
          u.voice = v;
          u.lang = v.lang;
          const same = FEM.test(v.name) === f;
          u.pitch = clamp((f ? 1.12 : 0.86) + (t.f0 / (f ? 210 : 120) - 1) * 0.8 + (same ? 0 : f ? 0.35 : -0.28), 0.4, 1.9);
          u.rate = clamp(t.rate * 0.98, 0.85, 1.25);
          u.volume = clamp(g * loud * V.vol * tune.volume * 0.75, 0, 1);
          V.own++;
          SS.speak(u);
          return Math.max(0.6, (b.d ? b.d.length * 0.078 : b.e.length * 0.066) / u.rate);
        } catch (e) {}
      }
    }
    if (!V.ctx) return 0;
    const o = throat(p),
      S = sounds(text);
    if (!S.length) return 0;
    const rows = glide(score(S, o)),
      M = maker(rows, o),
      sec = M.out.length / FS;
    V.job.push({ M, p: me ? null : p, x: p.x, z: p.z, g: g * loud, pan, d, late: 0 });
    return sec + 0.05;
  };
  V.stop = p => {
    for (let i = V.live.length - 1; i >= 0; i--) {
      const L = V.live[i];
      if (p && L.p !== p) continue;
      try {
        L.a.gain.setTargetAtTime(0, V.ctx.currentTime, 0.025);
        L.src.stop(V.ctx.currentTime + 0.12);
      } catch (e) {}
      V.live.splice(i, 1);
    }
    if (p) V.job = V.job.filter(j => j.p !== p);
    else V.job.length = 0;
    if (SS && V.own && !p)
      try {
        SS.cancel();
      } catch (e) {}
  };
  /* the work is spread over frames: 34 rows (a sixth of a second of speech) at a time */
  HOOK.draw.push(dt => {
    if (!V.ctx) return;
    const J = V.job[0];
    if (J) {
      J.M.run(34);
      if (J.M.done) {
        V.job.shift();
        const C = V.ctx,
          B = C.createBuffer(1, J.M.out.length, FS),
          src = C.createBufferSource(),
          a = C.createGain(),
          f = C.createBiquadFilter(),
          t = C.currentTime;
        B.copyToChannel(J.M.out, 0);
        src.buffer = B;
        f.type = 'lowpass';
        f.frequency.value = J.d < 2.5 ? 6500 : clamp(6500 - (J.d - 2.5) * 380, 1500, 6500);
        a.gain.value = J.g * 0.55;
        src.connect(f);
        f.connect(a);
        let e = a;
        if (C.createStereoPanner) {
          e = C.createStereoPanner();
          e.pan.value = J.pan;
          a.connect(e);
        }
        e.connect(V.out);
        src.start(t);
        V.live.push({ src, a, f, e, p: J.p, g: J.g, end: t + J.M.out.length / FS });
      }
    }
    for (let i = V.live.length - 1; i >= 0; i--) {
      const L = V.live[i];
      if (V.ctx.currentTime > L.end) {
        V.live.splice(i, 1);
        continue;
      }
      if (L.p && (V.n = (V.n || 0) + 1) % 6 === 0) {
        const [g, pan] = place(L.p.x, L.p.z);
        L.a.gain.setTargetAtTime(Math.min(1, g * (L.g > 0 ? 1 : 0)) * 0.55, V.ctx.currentTime, 0.12);
        if (L.e.pan) L.e.pan.setTargetAtTime(pan, V.ctx.currentTime, 0.12);
      }
    }
  });
  return Object.assign(V, { sounds, scan, place, score, glide, maker });
})();
