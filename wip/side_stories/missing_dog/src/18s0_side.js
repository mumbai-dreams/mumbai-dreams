/* ============================================================
   18s0  SIDE STORIES: short tales of the lanes, in two to four parts, on different days. The campaign always goes first: whatever else begins, a side story steps back
         and waits. It can be left at any time and taken up again, nobody fails it for good, nothing is paid twice, and what has changed in the street stays so.
         SIDE.add({ id, name, dev, opens(), parts, world(S), told, last })
           parts  [{ name, dev, brief, at() = [x, z], hours: [from, to], wait: words of the prompt when it is too early, act: words of the prompt, gap: days after the part
                  before (1), *run(k, S) }]: run is a script like that of a mission (yield wait(2), yield () => done, yield* film(...)); k = the checkpoint to go on from
           world  called twice a second with the state of the story, whether it runs or not: puts into the street what belongs there now
           told   one line for each part, for the journal: [en, hi, mr]; last = the line on the closing card
         S = { p: part, k: checkpoint, d: day on which the last part ended, x: a small bag of its own, done }: all that is kept in the save
         Inside a script: TALE.cp(2) keeps a checkpoint, TALE.acts = [() => ({ txt, fn })] prompts of its own, TALE.obj('...') the line of what to do
   ============================================================ */
const TALE = { L: [], S: {}, on: null, P: null, co: null, wait: null, acts: null, mk: null, t: 0, day: 0, h: undefined, far: 0, o: '' };
const taleNew = () => ({ p: 0, k: 0, d: -9, x: {}, done: 0 });
SIDE.add = q => {
  TALE.L.push(q);
  TALE.S[q.id] = taleNew();
  return q;
};
TALE.of = id => TALE.S[id] || (TALE.S[id] = taleNew());
TALE.did = (id, p = 99) => {
  const S = TALE.S[id];
  return !!S && (!!S.done || S.p > p);
};
/* the part that is due: its day has come, its hour perhaps not yet */
TALE.due = q => {
  const S = TALE.of(q.id),
    P = q.parts[S.p];
  if (S.done || !P || !q.opens()) return null;
  return S.p === 0 || TALE.day >= S.d + (P.gap ?? 1) ? P : null;
};
const taleHour = P => {
  if (!P.hours) return true;
  const [a, b] = P.hours,
    h = DAY.h;
  return a < b ? h >= a && h < b : h >= a || h < b;
};
/* everything else goes first */
const taleBusy = () =>
  !GAME.on ||
  !!GAME.active ||
  !!GAME.war ||
  !!GAME.raid ||
  RACE.on ||
  !!FARE.st ||
  !!SIDE.on ||
  PL.dead ||
  !!CINE.reel ||
  (typeof GYM !== 'undefined' && !!GYM.on);

/* ---------- a script runs ---------- */
TALE.start = q => {
  const P = TALE.due(q),
    S = TALE.of(q.id);
  if (!P || TALE.on || !sideFree() || taleBusy()) return false;
  Object.assign(TALE, { on: q, P, co: P.run(S.k, S), wait: null, acts: null, far: 0, o: '' });
  UI.obj('');
  if (!S.k || S.p === 0)
    CARD.start(S.p === 0 ? { title: q.name, dev: q.dev, act: 'Side story' } : { title: P.name, dev: P.dev, act: q.name });
  if (TALE.mk) TALE.mk.hide = true;
  taleNext();
  return true;
};
function taleNext() {
  let r;
  try {
    r = TALE.co.next();
  } catch (e) {
    console.error('side story ' + (TALE.on && TALE.on.id) + ': ' + ((e && e.stack) || e));
    TALE.leave();
    return;
  }
  if (!TALE.on) return;
  if (r.done) taleDone();
  else TALE.wait = typeof r.value === 'number' ? wait(r.value) : r.value;
}
function taleTidy() {
  const q = TALE.on;
  TALE.on = TALE.P = TALE.co = TALE.wait = TALE.acts = null;
  TALE.obj('');
  if (q && q.tidy)
    try {
      q.tidy(TALE.of(q.id));
    } catch (e) {
      console.warn('side story, tidying: ' + e.message);
    }
}
function taleDone() {
  const q = TALE.on,
    S = TALE.of(q.id);
  taleTidy();
  S.p++;
  S.k = 0;
  S.d = TALE.day;
  if (S.p >= q.parts.length) {
    S.done = 1;
    TALE.card(q);
  }
  TALE.t = 0;
  saveSoon();
}
/* he walks away, or something else begins. What he has done so far stays done */
TALE.leave = txt => {
  if (!TALE.on) return;
  if (CINE.S && !CINE.S.ended && CINE.S.tale) CINE.abort ? CINE.abort() : CINE.S.finish(true);
  taleTidy();
  if (txt) UI.toast(txt);
  TALE.t = 0;
};
TALE.cp = k => {
  const S = TALE.on && TALE.of(TALE.on.id);
  if (!S || S.k >= k) return;
  S.k = k;
  saveSoon();
};
TALE.obj = s => {
  if (s === TALE.o) return;
  TALE.o = s;
  UI.obj(s);
};
/* a place to go to, pale on the maps, amber only as a way */
function* taleGo(x, z, label, o = {}) {
  const m = marker(x, z, Object.assign({ label, icon: 'Y', r: 1.5, col: [0.95, 0.9, 0.78] }, o));
  UI.setRoute(m);
  TALE.junk = m;
  TALE.obj(o.obj || label);
  yield () => hyp(PL.x - m.x, PL.z - m.z) < (o.d || 3) + (PL.on ? 3 : 0.4) && (!o.foot || !PL.on);
  unmark(m);
  TALE.junk = null;
  TALE.obj('');
}
/* the closing card: quiet, no sum, no fanfare */
TALE.card = q => {
  const e = CARD.el.p;
  if (!e) return;
  CARD.alone('p');
  const [a, b] = CARD.pair(q.name, q.dev);
  e.replaceChildren(
    tEl('i', '', tr('Side story')),
    CARD.line('b', a),
    CARD.line('h3', b),
    tEl('p', 'pay told', tr(q.last || '')),
    tEl('div', 'mds'),
  );
  e.classList.add('on');
  CARD.pT = 7;
};
{
  const st = document.createElement('style');
  st.textContent =
    '#cine #pcard .pay.told{font:500 24px/1.35 "Barlow Condensed","Baloo 2",sans-serif;letter-spacing:.02em;color:rgba(255,255,255,.88)}';
  document.head && document.head.appendChild && document.head.appendChild(st);
}

/* ---------- step by step ---------- */
HOOK.sim.push(dt => {
  /* the days: counted at midnight, and when a night was slept through. The hours of a film do not count, only the one it ends with */
  if (GAME.on && !CINE.on) {
    if (TALE.h !== undefined && DAY.h < TALE.h - 3) TALE.day++;
    TALE.h = DAY.h;
  }
  if (TALE.on) {
    const q = TALE.on,
      f = CINE.on || GAME.fade;
    if (!f && taleBusy()) TALE.leave();
    else if (!f) {
      const a = TALE.P.at(),
        d = hyp(PL.x - a[0], PL.z - a[1]);
      TALE.far = d > (TALE.P.far || 230) ? TALE.far + dt : 0;
      if (TALE.far > 12) TALE.leave(q.away || 'It can wait. It will still be there');
    }
    if (TALE.on && (!TALE.wait || TALE.wait(dt))) {
      TALE.wait = null;
      taleNext();
    }
  }
  if ((TALE.t -= dt) > 0) return;
  TALE.t = 0.5;
  if (!GAME.on) return;
  if (TALE.junk && !TALE.on) {
    unmark(TALE.junk);
    TALE.junk = null;
  }
  for (const q of TALE.L)
    if (q.world && !(CINE.on && !TALE.on))
      try {
        q.world(TALE.of(q.id));
      } catch (e) {
        if (!q.bad) console.warn('side story ' + q.id + ', street: ' + e.message + ' ' + String(e.stack).split('\n')[1]);
        q.bad = 1;
      }
  /* one mark at a time: the story that has been begun, else the first that is open */
  const L = TALE.on || taleBusy() ? [] : TALE.L.filter(TALE.due),
    q = L.find(a => TALE.of(a.id).p > 0 || TALE.of(a.id).k > 0) || L[0];
  let m = TALE.mk;
  if (m && (!q || m.q !== q || m.P !== TALE.due(q) || !MARK.list.includes(m))) {
    unmark(m);
    m = TALE.mk = null;
  }
  if (q && !m) {
    const P = TALE.due(q),
      a = P.at();
    m = TALE.mk = marker(a[0], a[1], { icon: 'Y', label: q.name, r: 1.2, col: [0.95, 0.9, 0.78] });
    m.q = q;
    m.P = P;
  }
  if (m) m.hide = !!CINE.on;
});
/* prompts: its own while it runs; else at the mark */
const taleAct = () => {
  if (PL.on || PL.dead || CINE.on || GAME.fade || (typeof PANEL !== 'undefined' && PANEL.on)) return null;
  if (TALE.on) {
    for (const f of TALE.acts || []) {
      const a = f();
      if (a) return a;
    }
    return null;
  }
  const m = TALE.mk;
  if (!m || m.hide || taleBusy() || hyp(m.x - PL.x, m.z - PL.z) > 2.6) return null;
  const P = m.P;
  if (taleHour(P)) return { txt: P.act || 'Talk to him', fn: () => TALE.start(m.q) };
  return P.wait ? { txt: P.wait, fn: () => taleWait(P) } : null;
};
taleAct.first = true;
/* too early: he sits down, and the light changes */
function taleWait(P) {
  const h = (P.hours[0] + 0.03 - DAY.h + 24) % 24;
  if (GAME.fade || !(h > 0)) return;
  const go = () => {
    passTime(h);
    PL.hp = Math.min(100, PL.hp + 10);
    TALE.t = 0;
  };
  if (typeof mirFade === 'function' && !window.TESTING) mirFade(go);
  else go();
}
HOOK.load.push(() => {
  HOOK.act.unshift(taleAct);
  const f = findAction;
  findAction = function () {
    const a = taleAct();
    if (!a) return f();
    GAME.act = a;
    if (typeof BZ !== 'undefined') BZ.alt = null;
  };
  /* a mission from the journal or at its star: the side story steps back first */
  {
    const g = startMission;
    startMission = function (...a) {
      TALE.leave();
      return g.apply(this, a);
    };
  }
  {
    const g = GAME.onFail;
    GAME.onFail = w => {
      TALE.leave();
      g && g(w);
    };
  }
  (HOOK.reset = HOOK.reset || []).push(() => {
    TALE.leave();
    if (TALE.mk) unmark(TALE.mk);
    TALE.mk = null;
    TALE.h = undefined;
    for (const q of TALE.L) q.reset && q.reset();
  });
  /* whoever waits or sleeps past midnight */
  {
    const g = passTime;
    passTime = function (h) {
      const a = DAY.h,
        r = g.apply(this, arguments);
      TALE.day += Math.max(0, Math.floor((a + (h || 0)) / 24 + 1e-6));
      TALE.h = DAY.h;
      return r;
    };
  }
  /* the signs of the maps: pale like all small ones */
  if (typeof KINDS !== 'undefined') {
    PICT.tale = 'M4 4.500h16v10.500h-8.500L7 19v-4H4zM7.500 8h9v1.400h-9zM7.500 11h6v1.400h-6z';
    KINDS.tale = { c: '#efe6cf', p: 'd', n: ['Side stories', 'गली के क़िस्से', 'गल्लीतल्या गोष्टी'] };
    ICONK.Y = 'tale';
    ICONP.Y = 'tale';
  }
  if (typeof JOBX !== 'undefined')
    JOBX.push(() => {
      const m = TALE.mk;
      return m && !TALE.on && !taleBusy()
        ? {
            t: m.q.name,
            s: m.P.brief || '',
            ic: 'msg',
            go: () => {
              UI.setRoute(m);
              phoneOff();
            },
          }
        : null;
    });
  /* a page of its own in the journal, after the missions */
  if (typeof JN !== 'undefined' && !JN.T.includes('Side stories')) {
    JN.T.splice(JN.T.indexOf('Missions') + 1, 0, 'Side stories');
    const g = journalPage;
    journalPage = function () {
      if (JN.T[JN.tab] !== 'Side stories') return g();
      const box = $('journal').querySelector('.bodyx');
      if (JN.ml) JN.ml.remove();
      box.innerHTML = '';
      const l = jEl('div', undefined, 'jr');
      box.appendChild(l);
      let n = 0;
      for (const q of TALE.L) {
        const S = TALE.of(q.id);
        if (!S.done && S.p === 0 && !q.opens()) continue;
        n++;
        const P = TALE.due(q),
          i = { en: 0, hi: 1, mr: 2 }[uiLang()] || 0,
          past = (q.told || []).slice(0, S.p).map(a => a[i] || a[0]),
          next = S.done ? '' : P ? tr(P.brief || '') : tr('Tomorrow it goes on'),
          c = jCard(
            `<i class="av" style="--p:${S.done ? '#efe6cf' : 'rgba(255,255,255,.55)'}">${esc((q.dev || q.name)[0])}</i>`,
            CARD.pair(q.name, q.dev)[0],
            S.done ? tr('Told to the end') : tr(q.parts[S.p].name),
            [...past, next].filter(Boolean).join(' '),
            P && !TALE.on ? tr('Show the way') : '',
            P
              ? () => {
                  if (TALE.mk && TALE.mk.q === q) goThere(TALE.mk);
                }
              : null,
          );
        l.appendChild(c);
      }
      if (!n) l.appendChild(jEl('p', tr('Nothing yet. They begin with something small in the street')));
    };
  }
});
HOOK.save.side = {
  get: () => ({ v: 1, day: TALE.day, S: TALE.S }),
  set: s => {
    s = s && typeof s === 'object' ? s : {};
    TALE.day = Number.isFinite(s.day) ? s.day : 0;
    for (const q of TALE.L) {
      const a = s.S && s.S[q.id],
        S = taleNew();
      if (a && typeof a === 'object') {
        S.p = clamp(a.p | 0, 0, q.parts.length);
        S.k = Math.max(0, a.k | 0);
        S.d = Number.isFinite(a.d) ? a.d : -9;
        S.x = a.x && typeof a.x === 'object' ? JSON.parse(JSON.stringify(a.x)) : {};
        S.done = a.done || S.p >= q.parts.length ? 1 : 0;
      }
      TALE.S[q.id] = S;
    }
  },
};
storyWords(`Side story|गली का क़िस्सा|गल्लीतली गोष्ट
Side stories|गली के क़िस्से|गल्लीतल्या गोष्टी
Told to the end|आख़िर तक सुना|शेवटपर्यंत ऐकलं
Tomorrow it goes on|कल आगे की बात|उद्या पुढचं
Show the way|रास्ता दिखाओ|वाट दाखव
It can wait. It will still be there|रुक सकता है। यहीं मिलेगा|थांबू शकतं. इथेच असेल
Nothing yet. They begin with something small in the street|अभी कुछ नहीं। क़िस्से गली की किसी छोटी बात से शुरू होते हैं|अजून काही नाही. गोष्टी गल्लीतल्या एखाद्या छोट्या गोष्टीने सुरू होतात`);
