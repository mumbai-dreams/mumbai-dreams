/* ============================================================
   19p  SETTINGS: picture, sound, controls with every key and button free to change, comfort, language.
        Everything works at once and is kept in this browser. Rows that other files put into the pause menu are sorted in here
   ============================================================ */
/* ---------- words of the interface: English, Hindi, Marathi. tr('English text') gives the one in use ---------- */
const WORDS_ = {};
/* lines put together from parts: '  ·  ' keeps the parts apart, and a dictionary line with {s} or {n} in it fits any name or number there. What was found once is remembered */
/* TRX: whoever knows better than a list adds (text, 0 Hindi | 1 Marathi) => translation or ''. NAMED_: names the city makes up, English -> Devanagari */
const LINES_ = { L: null, low: {}, m: new Map() },
  TRX = [],
  NAMED_ = {};
function trLines() {
  const esc_ = w => w.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
  LINES_.L = Object.keys(WORDS_)
    .filter(w => /\{[a-z]\}/.test(w))
    .map(w => ({
      w,
      n: [...w.matchAll(/\{([a-z])\}/g)].map(m => m[1]),
      re: new RegExp('^' + esc_(w).replace(/\{([a-z])\}/g, (m, c) => (c === 'n' || c === 'm' ? '([\\d.,:]+)' : '(.+?)')) + '$'),
      lit: w.replace(/\{[a-z]\}/g, '').length,
    }))
    .sort((a, b) => b.lit - a.lit);
  for (const w in WORDS_) {
    const k = w.toLowerCase();
    if (!LINES_.low[k]) LINES_.low[k] = WORDS_[w];
  }
}
/* the beginning of a line with numbers or names in it, cut off somewhere */
function trCut(h, i) {
  for (const p of LINES_.L) {
    const T = p.w.split(/(\{[a-z]\})/),
      V = {};
    if (T[0].length < 6 || !h.startsWith(T[0])) continue;
    let at = 0,
      ok = true;
    for (let k = 0; k < T.length && at < h.length; k++) {
      const q = T[k];
      if (/^\{[a-z]\}$/.test(q)) {
        const m = q[1] === 'n' || q[1] === 'm' ? /^[\d.,:]+/.exec(h.slice(at)) : [h.slice(at).split((T[k + 1] || '\n').slice(0, 3))[0]];
        if (!m || !m[0]) {
          ok = false;
          break;
        }
        const v = trL(m[0], i);
        if (/[A-Za-z]{2}/.test(m[0]) && v === m[0]) {
          ok = false;
          break;
        }
        V[q] = v;
        at += m[0].length;
      } else {
        const c = h.slice(at, at + q.length);
        if (!q.startsWith(c)) {
          ok = false;
          break;
        }
        at += q.length;
      }
    }
    if (!ok) continue;
    const r = WORDS_[p.w][i].replace(/\{[a-z]\}/g, q => V[q] ?? q);
    if (!/\{[a-z]\}/.test(r.slice(0, 44))) return r;
  }
  return '';
}
/* i: 0 Hindi, 1 Marathi. What nobody knows comes back in English */
function trL(t, i) {
  if (!t) return t;
  const q = WORDS_[t] || WORDS_[t.replace(/’/g, "'")];
  if (q) return q[i];
  if (!/[A-Za-z]{2}/.test(t) && !/^\d[\d.,]* m$/.test(t) && !/\d m  ·  |  ·  \d[\d.,]* m$/.test(t)) return t;
  const M = LINES_.m,
    k = i + t;
  let r = M.get(k);
  if (r !== undefined) return r;
  if (!LINES_.L) trLines();
  r = '';
  if (t.includes('  ·  '))
    r = t
      .split('  ·  ')
      .map(x => trL(x, i))
      .join('  ·  ');
  else {
    r = NAMED_[t] || areaD(t) || (LINES_.low[t.toLowerCase()] || [])[i] || (STORY.find(s => s.title === t) || {}).dev || '';
    if (!r) for (const f of TRX) if ((r = f(t, i))) break;
    /* a message shown by its first words only */ if (!r && t.length > 20 && t.endsWith('…')) {
      const h = t.slice(0, -1).trimEnd(),
        w = Object.keys(WORDS_).find(x => x.startsWith(h));
      r = w ? WORDS_[w][i] : trCut(h, i);
      if (r.length > 46) r = r.slice(0, 44).replace(/\s+\S*$/, '') + '…';
    }
    if (!r)
      for (const p of LINES_.L) {
        const m = p.re.exec(t);
        if (!m) continue;
        /* only when every name in it is known too: half a sentence in each language is worse than one in English */ const V = m
          .slice(1)
          .map(v => areaD(v) || (/[A-Za-z]{2}/.test(v) ? (w => (w === v ? '' : w))(trL(v, i)) : v));
        if (V.some(v => !v)) continue;
        r = WORDS_[p.w][i];
        p.n.forEach((c, j) => {
          r = r.split('{' + c + '}').join(V[j]);
        });
        break;
      }
  }
  if (M.size > 900) M.clear();
  M.set(k, r || t);
  return r || t;
}
/* [करता/करती] in a translation: the first goes with a man, the second with a woman */ const bySex = (t, f) =>
  t.includes('[') ? t.replace(/\[([^[\]/]*)\/([^[\]/]*)\]/g, (m, a, b) => (f ? b : a)) : t;
function tr(t) {
  const l = uiLang();
  return l === 'en' || !t ? t : bySex(trL(t, l === 'hi' ? 0 : 1));
}
/* the same with names filled in: trf('Place {n}', { n: 2 }) */ function trf(t, o) {
  t = tr(t);
  for (const k in o) t = t.split('{' + k + '}').join(o[k]);
  return t;
}
/* names: the English one with the Devanagari one beside it, or only the Devanagari one */ const areaD = a =>
    (PLACES.find(p => p[2] === a) || [])[3] || '',
  areaN = a => (uiLang() !== 'en' && areaD(a)) || a,
  crewN = t => (uiLang() === 'en' ? t.crew : t.dev || t.crew),
  nameN = (en, dv) => (uiLang() === 'en' ? [en, dv || ''] : [dv || tr(en), '']);
/* elements marked data-t carry their English text and are written again when the language changes */
/* rows, lists and panels made by other files: every piece of text that is in the dictionary, and back again. What a piece said in English is remembered on it */
const trNode = (n, get, put) => {
  const now = get(),
    s = n._en !== undefined && n._tr === now ? n._en : now;
  if (!s || !/[A-Za-z]{2}/.test(s)) return;
  const k = s.trim(),
    w = tr(k),
    out = w === k ? s : s.replace(k, () => w);
  n._en = s;
  n._tr = out;
  if (now !== out) put(out);
};
/* on a key cap only the words of the mouse are translated: Esc and Shift stand like that on the keyboard */ const MOUSEW =
  /^\s*(?:(?:Left |Right )?[Cc]lick|Mouse|Wheel|Drag)\s*$/;
const trTree = root => {
  if (!root) return;
  if (document.createTreeWalker) {
    const W = document.createTreeWalker(root, 4 /* pieces of text */),
      L = [];
    while (W.nextNode()) L.push(W.currentNode);
    if (root.nodeType === 3) L.push(root);
    for (const n of L) {
      const p = n.parentElement;
      if (
        !p ||
        p.closest('[data-t],svg,style,textarea,claude-share,claude-comment') ||
        (p.localName === 'kbd' && !MOUSEW.test(n._en || n.data))
      )
        continue;
      trNode(
        n,
        () => n.data,
        v => {
          n.data = v;
        },
      );
    }
    return;
  }
  for (const e of [root, ...root.querySelectorAll('*')])
    if (!e.children.length && !(e.dataset && e.dataset.t !== undefined) && (e.localName !== 'kbd' || MOUSEW.test(e._en || e.textContent)))
      trNode(
        e,
        () => e.textContent,
        v => {
          e.textContent = v;
        },
      );
};
/* the shop panel, the phone, the wheel, the lines at the foot of the screen: they write in English whenever they like, and are read over right after. In English nothing is watched */
const TRW = {
  L: ['low', 'bz', 'ph', 'phn', 'whl', 'tk', 'tk2', 'nrv', 'hotp', 'pc', 'wit', 'cine', 'air', 'pmore', 'weap', 'lawl', 'pf', 'pfile'],
  o: null,
  s: new Set(),
};
function trWatch() {
  const on = uiLang() !== 'en';
  for (const id of TRW.L) trTree($(id));
  if (UI.el.atxt && UI.el.atxt.again) UI.el.atxt.again();
  if (typeof MutationObserver === 'undefined') return;
  if (!on) {
    if (TRW.o && TRW.o.disconnect) TRW.o.disconnect();
    TRW.o = null;
    TRW.s.clear();
    return;
  }
  if (!TRW.o)
    TRW.o = new MutationObserver(M => {
      const S = new Set();
      for (const m of M) {
        if (m.type === 'characterData') S.add(m.target);
        else for (const n of m.addedNodes) S.add(n);
      }
      for (const n of S)
        if (n.isConnected) {
          trTree(n);
          /* its place at the edge of the screen is worked out from its width, which has just changed */ if (
            NOTICE.el &&
            NOTICE.el.contains(n)
          )
            NOTICE.w = 0;
        }
    });
  for (const id of TRW.L) {
    const e = $(id);
    if (e && !TRW.s.has(e)) {
      TRW.s.add(e);
      TRW.o.observe(e, { childList: true, subtree: true, characterData: true });
    }
  }
}
/* some files make their part of the page late: whatever is there when the game begins is watched too */ {
  const f = startGame;
  startGame = function (c) {
    const r = f(c);
    if (uiLang() !== 'en') trWatch();
    return r; /* false: this save is not for us */
  };
}
/* the prompt at the foot is compared and written in English by three files, some of them at every picture: they keep seeing their English text, the screen gets the other one, and only when it changes */
function twoTexts(e, put) {
  const d = typeof Node !== 'undefined' && Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
  if (!e || !d) return;
  let en = d.get.call(e);
  e.again = () => (put ? put(e, en) : d.set.call(e, tr(en)));
  Object.defineProperty(e, 'textContent', {
    configurable: true,
    get: () => en,
    set: v => {
      v = String(v ?? '');
      if (v !== en) {
        en = v;
        e.again();
      }
    },
  });
}
HOOK.load.push(() => twoTexts(UI.el.atxt));
/* the loading screen: its lines and tips are written in English, the tips with letters of the keyboard. A player who comes back sees his language, his own keys and, with a controller, its buttons */
const TIPK = {
    'Hold Shift, or tap W twice, to sprint.': 'Hold {run} to sprint.',
    'Press E beside anyone waving at the kerb to give them a ride.': 'Press {act} beside anyone waving at the kerb to give them a ride.',
    'Pick up a rod, a brick or a coconut with E. Click to use it.': 'Pick up a rod, a brick or a coconut with {act}. {hit} uses it.',
    'Press Esc for the list of missions, and to replay any of them.': 'Press {pause} for the list of missions, and to replay any of them.',
  },
  tipText = t => rich(tr(TIPK[t] || t));
{
  const f = UI.init;
  UI.init = function () {
    f.call(this);
    twoTexts(UI.el.lmsg);
    twoTexts($('ltip'), (e, t) => {
      e.innerHTML = tipText(t);
    });
  };
}
/* the name beside the purse says what is in his hands. Bare fists need no name: it goes away again after a moment */
{
  const f = UI.weapon;
  UI.weapon = function () {
    f.call(this);
    const e = this.el.weap;
    if (!e) return;
    trTree(e);
    e.classList.toggle('bare', !PL.item && !(typeof WPN !== 'undefined' && WPN.cur) && PL.weapon !== 'bat');
  };
}
/* spoken lines that were written in English only are shown in the language of the subtitles, and so is the speaker's name. What somebody says in his own language stays as he says it */
{
  const lk = SUBS.look;
  SUBS.look = s => {
    const L = lk(s);
    if (Array.isArray(s) || !L[0] || L[1] !== L[0] || !/[A-Za-z]{2}/.test(L[0])) return L;
    return [L[0], bySex(trL(L[0], 0)), bySex(trL(L[0], 1))];
  };
  const sh = SUBS.show;
  SUBS.show = function (who, L, o) {
    const P = sh.call(this, who, L, o),
      e = UI.el.who;
    if (SUBS.li > 0 && e && typeof who === 'string' && e.textContent === who) e.textContent = trL(who, SUBS.li - 1);
    return P;
  };
}
/* what the people of the city say, in the subtitle and over their heads: first the words as they are spoken, then what they mean for somebody who reads another language. Mumbai English is written in the reader's own language. Which form of a verb: the one who speaks; in Arjun's lines the one he speaks to */
{
  const li = WORDS.line,
    pa = WORDS.pair;
  WORDS.line = (p, g, v, me) => {
    const L = li(p, g, v, me);
    if (L) for (const b of L.b) b.f = MINDS.of(p).f;
    return L;
  };
  WORDS.pair = (p, q) => {
    const L = pa(p, q);
    if (L) for (const b of L.b) b.f = MINDS.of(b.by).f;
    return L;
  };
  WORDS.show = (b, lang) => {
    const i = SUBS.li;
    if (window.SUBLANG === 'off') return ['', ''];
    if (!i) return b.d ? [b.d, b.e] : [b.e, ''];
    if (b.d && lang === SUBS.langs[i]) return [b.d, ''];
    const t = bySex(trL(b.e, i - 1), b.f ?? !!(TALK.m && TALK.m.f));
    return b.d ? [b.d, t] : [t, ''];
  };
}
/* names the city makes up: shops by their boards, people by what they wear, where they live and what they are called */
{
  const f = bzShop;
  bzShop = function (a, b) {
    const s = f(a, b);
    if (s && !s.nm_) {
      s.nm_ = 1;
      if (s.name && s.dev) NAMED_[s.name] = s.dev;
    }
    return s;
  };
}
{
  /* the ending follows the garment: | is ा, ी or े in Hindi (before "वाला"), ा, ी, ं in Marathi */
  const COL = {
    black: ['काल|', 'काळ|'],
    white: ['सफ़ेद', 'पांढर|'],
    grey: ['सलेटी', 'राखाडी'],
    dark: ['गहरे रंग वाल|', 'गडद'],
    cream: ['क्रीम', 'क्रीम'],
    'light blue': ['हल्क| नील|', 'फिकट निळ|'],
    pale: ['फीक|', 'फिकट'],
    maroon: ['मैरून', 'मरून'],
    red: ['लाल', 'लाल'],
    brown: ['भूर|', 'तपकिरी'],
    khaki: ['खाकी', 'खाकी'],
    orange: ['नारंगी', 'नारिंगी'],
    mustard: ['सरसों', 'मोहरी'],
    yellow: ['पील|', 'पिवळ|'],
    'dark green': ['गहर| हर|', 'गडद हिरव|'],
    green: ['हर|', 'हिरव|'],
    teal: ['फ़ीरोज़ी', 'मोरपंखी'],
    'navy blue': ['गहर| नील|', 'गडद निळ|'],
    blue: ['नील|', 'निळ|'],
    purple: ['जामुनी', 'जांभळ|'],
    pink: ['गुलाबी', 'गुलाबी'],
    plum: ['बैंगनी', 'वांगी'],
  };
  /* garment: Hindi word before "वाला" and its gender, Marathi word and gender, Marathi word before चं */
  const CLO = {
    shirt: ['कमीज़', 'f', 'शर्ट', 'm', 'शर्ट'],
    't-shirt': ['टी-शर्ट', 'f', 'टी-शर्ट', 'm', 'टी-शर्ट'],
    kurta: ['कुर्ते', 'm', 'कुर्ता', 'm', 'कुर्त्या'],
    'salwar suit': ['सलवार सूट', 'm', 'सलवार सूट', 'm', 'सलवार सूट'],
    kurti: ['कुर्ती', 'f', 'कुर्ती', 'f', 'कुर्ती'],
    top: ['टॉप', 'm', 'टॉप', 'm', 'टॉप'],
    jacket: ['जैकेट', 'f', 'जॅकेट', 'n', 'जॅकेट'],
    sari: ['साड़ी', 'f', 'साडी', 'f', 'साडी'],
    vest: ['बनियान', 'f', 'बनियन', 'm', 'बनियन'],
    'running top': ['दौड़ने वाले टॉप', 'm', 'धावण्याचा टॉप', 'm', 'टॉप'],
    coat: ['कोट', 'm', 'कोट', 'm', 'कोटा'],
  };
  const alt = o =>
      Object.keys(o)
        .sort((a, b) => b.length - a.length)
        .join('|'),
    P = new RegExp('^(?:the )?(man|woman)(?: in the (' + alt(COL) + ') (' + alt(CLO) + '))?$', 'i'),
    C = new RegExp('^Praise the (?:(' + alt(COL) + ') )?(' + alt(CLO) + ')$', 'i');
  const wear = (c, g, i, ob) => {
    const q = c ? COL[c][i] : '',
      k = CLO[g];
    if (i === 0) return (q ? q.replace(/\|/g, k[1] === 'f' ? 'ी' : 'े') + ' ' : '') + k[0];
    return (q ? q.replace(/\|/g, ob ? '्या' : k[3] === 'f' ? 'ी' : k[3] === 'n' ? 'ं' : 'ा') + ' ' : '') + (ob ? k[4] : k[2]);
  };
  TRX.push((t, i) => {
    let m = P.exec(t);
    if (m) {
      const w = m[1].toLowerCase() === 'woman';
      if (!m[2]) return w ? ['महिला', 'बाई'][i] : ['आदमी', 'माणूस'][i];
      const c = m[2].toLowerCase(),
        g = m[3].toLowerCase();
      return i === 0
        ? wear(c, g, 0) + (w ? ' वाली महिला' : ' वाला आदमी')
        : wear(c, g, 1) + (g === 'sari' ? ' नेसलेली बाई' : w ? ' घातलेली बाई' : ' घातलेला माणूस');
    }
    m = C.exec(t);
    if (m)
      return i === 0
        ? wear(m[1] && m[1].toLowerCase(), m[2].toLowerCase(), 0) + ' की तारीफ़ करें'
        : wear(m[1] && m[1].toLowerCase(), m[2].toLowerCase(), 1, true) + 'चं कौतुक करा';
    m = /^the (.+)$/i.exec(t);
    if (m) {
      const w = trL(m[1], i);
      return w === m[1] ? '' : w;
    }
    return '';
  });
  /* the person you talk to, or stand next to: his name and his home */ TRX.push(t => {
    for (const m of [TALK.m, TALK.near && TALK.near.mind]) {
      if (!m) continue;
      if (m.nm === t) return m.nmD || '';
      if (m.home === t) return m.homeD || '';
    }
    return '';
  });
  /* the places people give directions to, with or without a capital */ TRX.push((t, i) => {
    const l = t.toLowerCase(),
      s = WORDS.SPOTS.find(q => q[0].toLowerCase() === l);
    return s ? s[1 + i] : (PLACES.find(p => p[2].toLowerCase() === l) || [])[3] || '';
  });
  /* a garment somebody praises, a road, a thing that lies about */ {
    const D = new RegExp('^(?:(' + alt(COL) + ') )?(' + alt(CLO) + ')$', 'i');
    TRX.push((t, i) => {
      const m = D.exec(t);
      if (m) {
        const c = m[1] && m[1].toLowerCase(),
          g = m[2].toLowerCase();
        if (i) return wear(c, g, 1);
        return (
          (c ? COL[c][0].replace(/\|/g, CLO[g][1] === 'f' ? 'ी' : 'ा') + ' ' : '') +
          ({ kurta: 'कुर्ता', 'running top': 'दौड़ने वाला टॉप' }[g] || CLO[g][0])
        );
      }
      if (ROAD_DEV[t]) return ROAD_DEV[t];
      const k = t.toLowerCase().replace(/^an? /, ''),
        q = Object.values(WORDS.ITEMD).find(q => q[0].replace(/^an? /, '') === k);
      return q ? q[1 + i] : '';
    });
  }
  /* a thing taken off a shelf goes back there, a car goes back to its place: two different words */ TRX.push((t, i) => {
    const m = /^Put the (.+) back$/.exec(t);
    if (!m || Object.values(VEH).some(v => v.name.toLowerCase().includes(m[1]))) return '';
    const w = trL(m[1], i);
    return w === m[1] ? '' : ['वापस रखें: ', 'परत ठेवा: '][i] + w;
  });
  /* 45 steel balls */ TRX.push((t, i) => {
    const m = /^(\d+) ([a-z ]+)$/.exec(t),
      a = m && Object.values(ARMS).find(q => q.unit === m[2]),
      w = a && trL(m[2], i);
    return w && w !== m[2] ? m[1] + ' ' + w : '';
  });
  /* a word typed on the phone stays as it is typed */ TRX.push((t, i) => {
    const m = /^Say (“.+”)$/.exec(t);
    return m ? m[1] + [' बोलें', ' बोला'][i] : '';
  });
}
function trPage() {
  document.querySelectorAll('[data-t]').forEach(e => {
    if (!e.dataset.en) e.dataset.en = e.textContent;
    e.textContent = tr(e.dataset.en);
  });
  document.querySelectorAll('[data-hi]').forEach(e => {
    if (!e.dataset.mr) e.dataset.mr = e.textContent;
    e.textContent = uiLang() === 'hi' ? e.dataset.hi : e.dataset.mr;
  });
  document.documentElement.setAttribute('lang', uiLang());
  document.body.classList.toggle('dvn', uiLang() !== 'en');
}
/* ---------- the signs of 19p_places.js are drawn, listed and switched off by the map itself, so there is one list and one look. Which kinds were hidden there before comes along ---------- */
if (typeof SPOTK !== 'undefined') {
  Object.assign(UI, UI.own_);
  padMap = padMapOwn;
  HOOK.load.push(() => {
    const hi = { play: 'क्रिकेट', ramp: 'रैंप', mine: 'आपकी गाड़ियाँ', home: 'घर', find: 'खोज' };
    for (const k in SPOTK) {
      const q = SPOTK[k];
      if (!KINDS[k]) KINDS[k] = { c: q.c, p: 's', n: [q.n, hi[k] || q.d || q.n, q.d || q.n] };
      if (!PICT[k]) PICT[k] = q.i;
    }
  });
  const mo = UI.map;
  UI.map = function (o) {
    for (const k in SPOTF) {
      if (KINDS[k]) POI.off.add(k);
      delete SPOTF[k];
    }
    mo.call(this, o);
  };
}
/* ---------- keys and buttons. A changed key is turned into the one the game knows before the game sees it, so every file keeps working. Two keys always swap, so none is ever lost ---------- */
const KEYS_ = {
  k: {},
  p: {},
  lay: null,
  lab: {},
  wait: null,
  codes: { Shift: 'ShiftLeft', Space: 'Space', Tab: 'Tab', Esc: 'Escape', Enter: 'Enter', Backspace: 'Backspace', Ctrl: 'ControlLeft' },
};
const keyIn = c => KEYS_.k[c] || c,
  keyOut = c => {
    for (const q in KEYS_.k) if (KEYS_.k[q] === c) return q;
    return c;
  },
  padIn = b => KEYS_.p[b] ?? b,
  padOut = b => {
    for (const q in KEYS_.p) if (KEYS_.p[q] === b) return +q;
    return b;
  };
const keyName = c => {
  const l = KEYS_.lay && KEYS_.lay.get(c);
  if (/^Key[A-Z]$/.test(c)) return l && /^\p{L}$/u.test(l) ? l.toUpperCase() : c[3];
  if (/^Digit\d$/.test(c)) return c[5];
  return (
    {
      ShiftLeft: 'Shift',
      ShiftRight: 'Right Shift',
      ControlLeft: 'Ctrl',
      ControlRight: 'Right Ctrl',
      AltLeft: 'Alt',
      Escape: 'Esc',
      ArrowUp: '↑',
      ArrowDown: '↓',
      ArrowLeft: '←',
      ArrowRight: '→',
      Semicolon: ';',
      Quote: "'",
      Comma: ',',
      Period: '.',
      Slash: '/',
      Backslash: '\\',
      BracketLeft: '[',
      BracketRight: ']',
      Minus: '-',
      Equal: '=',
      Backquote: '`',
      CapsLock: 'Caps',
      Numpad0: 'Num 0',
    }[c] || c.replace(/^Numpad/, 'Num ')
  );
};
/* 'W A S D' -> four codes; 'Left click' or '1 to 8' -> none, those stay as they are */
const codesOf = s => {
  const L = String(s)
    .split(' ')
    .map(q => (/^[A-Z]$/.test(q) ? 'Key' + q : KEYS_.codes[q] || null));
  return L.every(Boolean) ? L : null;
};
function keyLabels() {
  for (const a in BIND) {
    if (KEYS_.lab[a] === undefined) KEYS_.lab[a] = BIND[a][0];
    const L = codesOf(KEYS_.lab[a]);
    BIND[a][0] = L ? L.map(c => keyName(keyOut(c))).join(' ') : tr(KEYS_.lab[a]);
  }
}
function keySwap(map, from, to, id) {
  /* the thing that `to` did goes to where this one was */ const now = id(to),
    at = map === KEYS_.k ? keyOut(from) : padOut(from);
  map[to] = from;
  map[at] = now;
  for (const q in map) if (String(map[q]) === String(q)) delete map[q];
}
function bindKey(logical, physical) {
  if (physical === keyOut(logical)) return;
  keySwap(KEYS_.k, logical, physical, keyIn);
  SET.keys = Object.assign({}, KEYS_.k);
  saveSet();
  keyLabels();
  UI.redraw();
  paintControls();
}
function bindPad(logical, physical) {
  if (physical === padOut(logical)) return;
  keySwap(KEYS_.p, logical, physical, padIn);
  SET.pads = Object.assign({}, KEYS_.p);
  saveSet();
  UI.redraw();
  paintControls();
}
/* fixed keys: these must always work, whatever has been changed */ const FIXED = new Set([
  'Escape',
  'F5',
  'F11',
  'F12',
  'MetaLeft',
  'MetaRight',
  'Enter',
  'NumpadEnter',
]);
for (const t of ['keydown', 'keyup'])
  addEventListener(
    t,
    e => {
      if (e._k) return;
      if (KEYS_.wait && t === 'keydown') {
        e.preventDefault();
        e.stopImmediatePropagation && e.stopImmediatePropagation();
        if (e.repeat) return;
        const w = KEYS_.wait;
        KEYS_.wait = null;
        w(e.code === 'Escape' || FIXED.has(e.code) ? null : e.code);
        return;
      }
      /* a word spelled on the phone is spelled with the letters printed on the keys, whatever has been changed and on any keyboard */ const spell =
        PHONE.on && PHONE.app === appWords && /^[a-z]$/i.test(e.key || '') && !e.ctrlKey && !e.metaKey ? 'Key' + e.key.toUpperCase() : '';
      const to = spell || KEYS_.k[e.code],
        g = e.target;
      if (
        to === e.code ||
        to === undefined ||
        (g && (g.tagName === 'TEXTAREA' || (g.tagName === 'INPUT' && g.type !== 'range'))) ||
        (e.ctrlKey && e.code !== 'ControlLeft') ||
        e.metaKey ||
        typeof KeyboardEvent === 'undefined'
      )
        return;
      /* arrows, Enter and Esc in menus stay what they are */ if (SCR.live && /^Arrow/.test(e.code)) return;
      e.preventDefault();
      e.stopImmediatePropagation && e.stopImmediatePropagation();
      const n = new KeyboardEvent(t, { code: to, key: e.key, repeat: e.repeat, bubbles: true, cancelable: true });
      n._k = 1;
      (g && g.dispatchEvent ? g : window).dispatchEvent(n);
    },
    true,
  );
{
  const pr = padRaw;
  padRaw = function (gp) {
    let [B, A] = pr(gp);
    if (KEYS_.pw) {
      const i = B.findIndex((v, q) => v > 0.6 && q < 18 && q !== 16);
      /* 16 belongs to the console */ if (i >= 0 && KEYS_.pw.free) {
        const w = KEYS_.pw;
        KEYS_.pw = null;
        w(i);
      } else if (i < 0) KEYS_.pw.free = 1;
      return [B.map(() => 0), [0, 0, 0, 0]];
    }
    let ch = false;
    for (const q in KEYS_.p) {
      ch = true;
      break;
    }
    if (ch) {
      const N = new Array(Math.max(18, B.length)).fill(0);
      for (let i = 0; i < N.length; i++) N[padIn(i)] = B[i] || 0;
      B = N;
    }
    if (SET.sticks) A = [A[2], A[3], A[0], A[1]];
    const dz = SET.dead ?? 0.13;
    if (dz !== 0.13)
      A = [0, 2].flatMap(i => {
        const l = hyp(A[i], A[i + 1]);
        if (l < dz) return [0, 0];
        const k = (0.131 + ((l - dz) / (1 - dz)) * 0.869) / l;
        return [A[i] * k, A[i + 1] * k];
      });
    /* tap instead of hold, for sprinting (button 0) and aiming (button 6) */ for (const [i, k] of [
      [0, 'sprint'],
      [6, 'aim'],
    ])
      if (
        SET[k] &&
        GAME.on &&
        !GAME.paused &&
        !UI.mapOpen &&
        !(typeof PANEL !== 'undefined' && PANEL.on) &&
        !PHONE.on &&
        !(i === 6 && PL.on) &&
        !(i === 0 && PL.on)
      ) {
        const T = KEYS_[k] || (KEYS_[k] = {});
        const d = (B[i] || 0) > 0.5;
        if (d && !T.d) T.on = !T.on;
        T.d = d;
        B[i] = T.on ? 1 : 0;
      }
    return [B, A];
  };
  const pi = padInput;
  padInput = function (dt) {
    const x = MOUSE.dx,
      y = MOUSE.dy;
    pi(dt);
    const k = SET.padlook ?? 1;
    if (k !== 1) {
      MOUSE.dx = x + (MOUSE.dx - x) * k;
      MOUSE.dy = y + (MOUSE.dy - y) * k;
    }
  };
  const bi = btnIcon;
  btnIcon = function (i) {
    if (SET.sticks && (i === 'L' || i === 'R')) i = i === 'L' ? 'R' : 'L';
    return bi(typeof i === 'number' ? padOut(i) : i);
  };
  /* the same for the keyboard and mouse */ const ri = readInput;
  readInput = function (dt) {
    ri(dt);
    if (SET.sprint && !PAD.on) {
      const d = !!(KEY.ShiftLeft || KEY.ShiftRight),
        T = KEYS_.sprint || (KEYS_.sprint = {});
      if (d && !T.d) T.on = !T.on;
      T.d = d;
      if (hyp(IN.mx, IN.my) < 0.1) {
        T.idle = (T.idle || 0) + dt;
        if (T.idle > 0.5) T.on = false;
      } else T.idle = 0;
      if (T.on && !PL.on) IN.run = true;
      else if (d && !T.on) IN.run = false;
    }
  };
  addEventListener('mousedown', e => {
    if (e.button === 2 && SET.aim) {
      const T = KEYS_.aim || (KEYS_.aim = {});
      T.on = !T.on;
      MOUSE.r = !!T.on && GAME.on;
    }
  });
  addEventListener('mouseup', e => {
    if (e.button === 2 && SET.aim) MOUSE.r = !!(KEYS_.aim && KEYS_.aim.on);
  });
}
/* ---------- comfort: what shakes, flashes and blurs, and how big things are ---------- */
{
  const sh = shake;
  shake = function (k) {
    const a = CAM.shake;
    sh(k);
    CAM.shake = Math.max(a, k * (SET.shake ?? 1));
  };
  const rf = renderFrame;
  renderFrame = function (a, b) {
    const u = finalPass && finalPass.uniforms;
    if (u) {
      if (SET.lens === 0) u.uRainL.value = 0;
      if (SET.redhurt === 0) u.uHurt.value = 0;
    }
    if ((SET.fov ?? 1) !== 1 && (GAME.on || PV.busy) && !PANEL.on && !PCAM.on && !(typeof CINE !== 'undefined' && CINE.on)) {
      const f = camera.fov;
      camera.fov = clamp(f * SET.fov, 20, 110);
      camera.updateProjectionMatrix();
      rf(a, b);
      camera.fov = f;
      camera.updateProjectionMatrix();
      return;
    }
    rf(a, b);
  };
  const fr = frame;
  frame = function (dt, raw = dt) {
    fr(dt * (SET.speed || 1), raw);
    if (SET.fps === 1 && UI.fps !== KEYS_.f) {
      KEYS_.f = UI.fps;
      $('fps').textContent = Math.round(UI.fps || 0) + ' fps';
    }
  };
  const lu = layoutUI;
  layoutUI = function () {
    lu();
    const k = SET.uis || 1;
    if (k !== 1) {
      uiScale = clamp(uiScale * k, 0.6, 5);
      document.documentElement.style.setProperty('--ui', uiScale.toFixed(3));
    }
  };
}
/* what each setting does when it is changed, and once at the start */
const SETDO = {
  crowd: v => {
    CONFIG.crowd.value = v ?? 1;
  },
  traffic: v => {
    CONFIG.traffic.value = v ?? 1;
  },
  vol: v => {
    if (v !== undefined) {
      $('vol').value = v;
      SND.vol(v);
    }
  },
  sens: v => {
    if (v !== undefined) {
      $('sens').value = v;
      GAME.sens = v;
    }
  },
  flash: v => {
    if (CONFIG.flashes) CONFIG.flashes.value = v ?? CONFIG.flashes.value;
  },
  uis: () => layoutUI(),
  subs: v => document.documentElement.style.setProperty('--sub', [0.85, 1, 1.25, 1.55][v ?? 1]),
  subbg: v => {
    document.body.dataset.subbg = v ?? 1;
  },
  hc: v => document.body.classList.toggle('hc', !!v),
  cb: v => {
    document.body.classList.toggle('cb', !!v);
    const q = c => (v && CBC[c]) || c;
    for (const k in KINDS) {
      const K = KINDS[k];
      K.c0 = K.c0 || K.c;
      K.c = q(K.c0);
    }
    for (const t of TURF) {
      t.col0 = t.col0 || t.col;
      t.col = q(t.col0);
      t.rgb = srgb(t.col);
      if (t.m && !t.own) t.m.col = t.rgb.map(v => v * 1.7 + 0.06);
    }
    if (mapBase) UI.paintTurf();
    UI.mapDirty = true;
    if (UI.mapOpen) UI.mapList();
  },
  less: v => document.body.classList.toggle('less', !!v),
  ui: () => {
    trPage();
    keyLabels();
    LINES_.m.clear();
    trWatch();
    if (typeof JOBS !== 'undefined') JOBS.was = '';
    UI.at = null;
    UI.ls = UI.la = null;
    UI.tk = null;
    UI.wh = null;
    if (PL.person) UI.weapon();
    if (PL.on && UI.el.vname) UI.vehicle(PL.on);
    if (UI.el.hint) {
      UI.redraw();
      paintControls();
    }
    if (GAME.paused && $('paner')) nowPanel($('paner'));
    if (UI.mapOpen) UI.mapList();
    if (SV.ready) {
      if (!GAME.on) SV.title();
      else SV.status();
      if ($('saves').classList.contains('on')) SV.paint();
    }
  },
  north: () => {},
  guide: () => {
    UI.tk = null;
  },
  sticks: () => {
    UI.redraw();
    paintControls();
  },
};
{
  const st = document.createElement('style');
  st.textContent = `
#sub{font-size:calc(21px*var(--sub,1))!important}#who{font-size:calc(17px*var(--sub,1))!important}#subs .dev #line{font-size:calc(20px*var(--sub,1))!important}#cap{font-size:calc(16px*var(--sub,1))!important}#say2{font-size:calc(17.5px*var(--sub,1))!important}#caps div{max-width:calc(270px*var(--ui)*var(--sub,1))!important}#caps b{font-size:calc(15.5px*var(--ui)*var(--sub,1))!important}#caps small{font-size:calc(13.5px*var(--ui)*var(--sub,1))!important}
.gp{display:inline-block;width:1.1em}.scr.under>*{visibility:hidden!important}#weap{text-shadow:0 0 3px #000,0 1px 3px #000,0 0 9px #000!important}#weap.bare{opacity:0;transition:opacity .5s 2.4s}[data-subbg="0"] #line{background:none!important;text-shadow:0 0 4px #000,0 1px 3px #000,0 0 12px #000}[data-subbg="2"] #line{background:#000!important}
.hc #obj,.hc #next,.hc #toast,.hc #hint,.hc #turn,.hc #gate,.hc #mapl,.hc #mapkeys,.hc #mapi,.hc #coach{background:#000!important;box-shadow:0 0 0 2px #fff}.hc #turn.now,.hc #gate.now{background:#ffe14d!important;color:#000}.hc #act,.hc #street,.hc #sdev,.hc #area,.hc #cash,.hc #clock,.hc #weap{background:#000;padding:1px 8px;text-shadow:none;width:max-content}.hc #cash,.hc #clock,.hc #weap{margin-left:auto}.hc #speed,.hc #bzc{background:#000;padding:8px 12px;box-shadow:0 0 0 2px #fff}.hc #sdev,.hc #area{color:#fff}.hc #line{background:#000!important}.hc .slot,.hc .set_ label,.hc .set_ .rw{color:#fff}
.hc #tk,.hc #hotp,.hc #phn,.hc #bz .card,.hc #wit,.hc #pick .c,.hc #nrv span{background:#000!important;box-shadow:0 0 0 2px #fff}.hc #act2,.hc #act3,.hc #act4,.hc #tk2{background:#000;padding:1px 9px;color:#fff}.hc #tk .h span,.hc #tk .g,.hc #bz .row_ small,.hc #bz .foot p,.hc #bz .foot div,.hc #bz .head span,.hc #bz .bars div,.hc #ph .list .r small,.hc #ph .hd span,.hc #pick .c i{color:#fff}.hc #ph .list,.hc #ph .txt,.hc #ph .pre{background:#000}.hc #ph .wall{display:none}.hc #bz .row_.off{opacity:.72}
.hc #bz .row_.hot,.hc #tk button.hot,.hc #ph .list div.r.hot,.hc #ph .grid div.hot,.hc #pick .c.sel{background:#ffe14d!important;color:#000}.hc #bz .row_.hot small,.hc #bz .row_.hot em,.hc #ph .list .r.hot small,.hc #ph .list .r.hot em,.hc #pick .c.sel i{color:#000}
.less #side #street,.less #side #sdev,.less #side #area,.less #weap,.less #clock{opacity:0;transition:opacity .4s}.less.fresh #side #street,.less.fresh #side #sdev,.less.fresh #side #area,.less.fresh #weap,.less.fresh #clock{opacity:1}
.dvn .go,.dvn #title p,.dvn .slot p{font-weight:700}.dvn .big .tabs button,.dvn .set_ label,.dvn .set_ .rw{font-weight:700}`;
  document.head.appendChild(st);
}
/* in the quiet setting names and clock come back for a few seconds whenever they change */
{
  const ut = UI.tick;
  let was = '',
    t = 0;
  UI.tick = function (dt) {
    ut.call(this, dt);
    if (!SET.less) return;
    const k = this.ls + '|' + this.la + '|' + (this.wh || '') + (KEY.KeyM ? 1 : 0);
    if (k !== was) {
      was = k;
      t = 5;
    }
    t -= dt;
    document.body.classList.toggle('fresh', t > 0);
  };
}
/* ---------- rows for the settings, made by other files: SETP.drop.pic / snd / cmf / lng .push(segRow(...)). The menu (19sb) shows them in its own look; _row tells it what they hold ---------- */
const SETP = { drop: { pic: [], snd: [], ctl: [], cmf: [], lng: [] } };
const setPut = (k, v) => {
  SET[k] = v;
  saveSet();
  if (SETDO[k]) SETDO[k](v);
};
const pct = v => Math.round(v * 100) + '%';
function segRow(name, k, L, def, hint) {
  const l = document.createElement('div');
  l._row = { n: name, k, L, d: def, hint };
  l.className = 'rw';
  l.innerHTML = '<span></span><div class="seg" role="group"></div>';
  l.firstChild.textContent = tr(name);
  if (hint) {
    const s = document.createElement('small');
    s.textContent = tr(hint);
    l.firstChild.appendChild(s);
  }
  const g = l.children[1];
  g.setAttribute('aria-label', tr(name));
  const show = () => [...g.children].forEach((b, i) => b.setAttribute('aria-pressed', String((SET[k] ?? def) === L[i][0])));
  for (const [v, t] of L) {
    const b = document.createElement('button');
    b.textContent = tr(t);
    b.addEventListener('click', () => {
      setPut(k, v);
      show();
    });
    g.appendChild(b);
  }
  show();
  return l;
}
function barRow(name, k, a, b, st, def, f = pct, hint) {
  const l = document.createElement('label');
  l._row = { n: name, k, a, b, st, d: def, f, hint };
  l.innerHTML = '<span></span><input type="range"><div class="val"></div>';
  l.firstChild.textContent = tr(name);
  if (hint) {
    const s = document.createElement('small');
    s.textContent = tr(hint);
    l.firstChild.appendChild(s);
  }
  const i = l.children[1],
    v = l.children[2];
  i.min = a;
  i.max = b;
  i.step = st;
  i.value = SET[k] ?? def;
  v.textContent = f(+i.value);
  i.addEventListener('input', () => {
    v.textContent = f(+i.value);
    setPut(k, +i.value);
  });
  return l;
}
/* rows that exist already (made by 20_main, the story and the sound file) keep their own buttons */
function oldRow(name, html, hint) {
  const l = document.createElement('div');
  l.className = 'rw';
  l.innerHTML = '<span></span>' + html;
  /* the words come when the page is opened: which language is not known yet */ l._n = [name, hint];
  return l;
}
const segHtml = (n, L) =>
  `<div class="seg" role="group" aria-label="${n}">${L.map(([a, t]) => `<button ${a} data-t>${t}</button>`).join('')}</div>`;
const OLDR = {
  q: oldRow(
    'Quality',
    segHtml(
      'Quality',
      [0, 1, 2, 3].map(i => [`data-q="${i}"`, ['Low', 'Medium', 'High', 'Ultra'][i]]),
    ),
    'Lower it when the picture stutters',
  ),
  tod: oldRow(
    'Time of day',
    segHtml(
      'Time of day',
      [
        [3, 'Morning'],
        [4, 'Midday'],
        [0, 'Sunset'],
        [1, 'Dusk'],
        [2, 'Night'],
      ].map(([i, t]) => [`data-s="tod:${i}"`, t]),
    ),
  ),
  rain: oldRow(
    'Rain',
    segHtml('Rain', [
      ['data-s="rain:0"', 'Off'],
      ['data-s="rain:1"', 'On'],
    ]),
  ),
  blood: oldRow(
    'Blood',
    segHtml('Blood', [
      ['data-s="blood:0"', 'Off'],
      ['data-s="blood:1"', 'On'],
    ]),
  ),
  hud: oldRow(
    'Distance to the screen',
    segHtml('Distance to the screen', [
      ['data-s="hud:0"', 'Desk'],
      ['data-s="hud:1"', 'TV'],
    ]),
    'On a TV everything is larger, with wider margins',
  ),
  icons: oldRow(
    'Button pictures',
    segHtml('Button pictures', [
      ['data-s="icons:auto"', 'Auto'],
      ['data-s="icons:ps"', 'PlayStation'],
      ['data-s="icons:xb"', 'Xbox'],
    ]),
  ),
  rumble: oldRow(
    'Vibration',
    segHtml('Vibration', [
      ['data-s="rumble:0"', 'Off'],
      ['data-s="rumble:1"', 'On'],
    ]),
  ),
  invert: oldRow(
    'Look up and down',
    segHtml('Look up and down', [
      ['data-s="invert:0"', 'Normal'],
      ['data-s="invert:1"', 'Inverted'],
    ]),
  ),
  vol: (() => {
    const l = document.createElement('label');
    l.innerHTML = '<span data-t>All sound</span><input id="vol" type="range" min="0" max="1" step=".05" value=".8">';
    return l;
  })(),
  sens: (() => {
    const l = document.createElement('label');
    l.innerHTML = '<span data-t>Look speed with the mouse</span><input id="sens" type="range" min=".3" max="2.4" step=".1" value="1">';
    return l;
  })(),
};
/* they must be on the page before 20_main looks for them */ {
  const h = document.createElement('div');
  h.id = 'setold';
  h.hidden = true;
  for (const k in OLDR) h.appendChild(OLDR[k]);
  document.body.appendChild(h);
  OLDR.vol.children[1].addEventListener('input', e => {
    SET.vol = +e.target.value;
    saveSet();
  });
  OLDR.sens.children[1].addEventListener('input', e => {
    SET.sens = +e.target.value;
    saveSet();
  });
}
/* the tabs of a big screen. Shoulder buttons and Tab go from one to the next */
function screenTabs(id, L, on, f) {
  const T = $(id).querySelector('.tabs');
  T.innerHTML = '';
  L.forEach((t, i) => {
    const b = document.createElement('button');
    b.setAttribute('role', 'tab');
    b.dataset.tab = i;
    b.setAttribute('aria-selected', String(i === on));
    b.textContent = tr(t);
    b.addEventListener('click', () => {
      [...T.children].forEach((e, k) => e.setAttribute('aria-selected', String(k === i)));
      f(i);
    });
    T.appendChild(b);
  });
}
const OPENS = {};
/* the settings themselves are a menu of their own: 19sa */ function openScreen(id) {
  KEYS_.wait = KEYS_.pw = null;
  if (OPENS[id]) OPENS[id]();
  SCR.open(id, {
    sel: '[aria-selected=true]',
    back: () => {
      KEYS_.wait = KEYS_.pw = null;
    },
  });
}
document.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => openScreen(b.dataset.open)));
document.querySelectorAll('[data-back]').forEach(b => b.addEventListener('click', () => SCR.close()));
/* the card of the next mission (19h) in the language of the interface */
{
  let was = '';
  HOOK.sim.push(() => {
    const l = uiLang(),
      e = JOBS.el;
    if (l === 'en' || !e || !JOBS.was) {
      was = '';
      return;
    }
    if (JOBS.was === was) return;
    was = JOBS.was;
    const [a, b] = was.split('|');
    e.innerHTML = `<b>${esc(tr(a))}</b><span><i>${esc(tr(b))}</i>  ·  ${esc(tr('follow the yellow line on the map to the light'))}</span>`;
  });
}
function readKeys() {
  if (isObj(SET.keys)) for (const k in SET.keys) if (typeof SET.keys[k] === 'string') KEYS_.k[k] = SET.keys[k];
  if (isObj(SET.pads)) for (const k in SET.pads) if (Number.isInteger(SET.pads[k])) KEYS_.p[k] = SET.pads[k];
  for (const M of [KEYS_.k, KEYS_.p]) {
    const v = Object.values(M).map(String).sort().join(),
      q = Object.keys(M).sort().join();
    if (v !== q) {
      for (const k in M) delete M[k];
    }
  }
  keyLabels();
}
/* language and keys count from the first moment: the loading screen shows both */ {
  const f = loadSettings;
  loadSettings = function () {
    f();
    try {
      readKeys();
      if (uiLang() !== 'en') trPage();
      for (const e of [UI.el.lmsg, $('ltip')]) if (e && e.again) e.again();
    } catch (e) {
      console.warn('settings, early', e && e.message);
    }
  };
}
/* ---------- when everything is loaded: kept settings are applied, rows of other files find their page ---------- */
HOOK.load.push(async () => {
  readKeys();
  try {
    if (navigator.keyboard && navigator.keyboard.getLayoutMap)
      navigator.keyboard.getLayoutMap().then(
        m => {
          KEYS_.lay = m;
          keyLabels();
        },
        () => {},
      );
  } catch (e) {}
  const box = $('optbox');
  if (box)
    for (const e of [...box.children]) {
      const h = e.innerHTML || '',
        id = /data-bus|data-snd|voice/i.test(h)
          ? 'snd'
          : /data-w="lang/.test(h)
            ? 'lng'
            : /data-w/.test(h)
              ? 'cmf'
              : /sound|volume|music/i.test(e.textContent)
                ? 'snd'
                : 'cmf';
      e.remove();
      /* the mixer has a page of its own here: always open, no switch for it */ if (e.querySelector('[data-snd="open:1"]')) continue;
      if (e.classList.contains('mixr')) e.hidden = false;
      SETP.drop[id].push(e);
      $('setold').appendChild(e);
    }
  for (const k in SETDO)
    if (SET[k] !== undefined || k === 'subs' || k === 'subbg' || k === 'ui')
      try {
        SETDO[k](SET[k]);
      } catch (e) {
        console.warn('setting ' + k, e && e.message);
      }
});
