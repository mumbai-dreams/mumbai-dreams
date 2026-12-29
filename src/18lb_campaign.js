/* ============================================================
   18lb  THE CAMPAIGN: "The Price of Tomorrow", missions M01 to M46. campaign({ id: 'M06', ... }) puts a mission in its place, from any file;
         here they are lined up, tied to the canon (all or nothing), to checkpoints and to the save. The twelve missions of act one and two of the
         first story (18i, 18k) become "The Corners", a strand of street life that opens after M05 and never moves the campaign on
   ============================================================ */
const CAMP = { L: [], C: [], mk: null, t: 0, mark: null, run: null, x: {}, OPEN: 'M05' };
/* { id, title, dev, act, at(), brief, medal, medal2 | par, films: [...], told: [en, hi, mr], faces: [who appears, the five most important first], *run() } */
const campaign = m => {
  if (CAMP.L.some(q => q.id === m.id)) console.warn('campaign: ' + m.id + ' is there twice');
  CAMP.L.push(m);
  return m;
};
MIS.x = {};
const campAt = id => STORY.findIndex(m => m.id === id),
  campDone = id => {
    const i = campAt(id);
    return CANON.did(id) > 0 || (i >= 0 && i < GAME.mission);
  };
/* campPast('M04'): is something from before that mission on the screen, played again or shown again? Then what M04 leaves behind is not there yet */
const campPast = id => {
  const S = CINE.S || CINE.solo,
    f = /^(M\d\d)_/.exec((S && S.name) || ''),
    m = GAME.active && typeof MIS.i === 'number' ? STORY[MIS.i] : null,
    a = f ? f[1] : m && m.id;
  return !!a && a < id;
};
/* the hour and the day a mission of the campaign begins with; the clock runs on from there */
const campDay = (n, h) => {
  CANON.day(Math.max(CANON.day(), n));
  if (h !== undefined) setHour(h);
};
/* The Corners open after M05; as long as the campaign ends earlier, after its last mission */
const cornersOpen = () => {
  const L = CAMP.L.filter(m => m.id <= CAMP.OPEN);
  return !L.length || campDone(L[L.length - 1].id);
};
/* words of the interface that a mission brings along: one line each, English|Hindi|Marathi. {act}, {enter}, {map} = the key or button in the hand */
const storyWords = t =>
  HOOK.load.push(() => {
    if (typeof WORDS_ === 'undefined') return;
    for (const l of t.split('\n')) {
      const [e, h, m] = l.split('|');
      if (h && m && !WORDS_[e]) WORDS_[e] = [h, m];
    }
    if (typeof LINES_ !== 'undefined') {
      LINES_.L = null;
      LINES_.m.clear();
    }
  });
/* a mission of the campaign can be left at any moment. Its last checkpoint is kept, in the save as well: { id, k, t, at, m, x }, m = the canon as it was there,
   x = MIS.x, a small bag for what a mission wants to remember about itself (scratches, answers): empty at its start, at a new try as it was at the checkpoint */
const cloneOf = o => JSON.parse(JSON.stringify(o || {}));
HOOK.save.camp = {
  get: () => CAMP.run,
  set: s => {
    CAMP.run = s && typeof s === 'object' && typeof s.id === 'string' && s.k > 0 ? s : null;
  },
};
HOOK.load.push(() => {
  /* the new row of missions first, whatever order the files are in; the old ones get names instead of numbers */
  const old = STORY.splice(0, STORY.length),
    told = TOLD.splice(0, TOLD.length);
  CAMP.L.sort((a, b) => (a.id < b.id ? -1 : 1));
  for (const m of CAMP.L) {
    m.act = m.act || 'Act I';
    m.brief = m.brief || '';
    STORY.push(m);
    TOLD.push([m.films || [], m.told || ['', '', '']]);
  }
  old.forEach((m, i) => {
    m.key = 'c' + (i + 1);
    m.act = 'The Corners';
    m.nr = i;
    m.toldOf = told[i];
    STORY[m.key] = m;
    CAMP.C.push(m);
  });
  /* ---------- all or nothing: the canon goes with the mission ---------- */
  const idOf = m => m && (m.id || m.key);
  {
    const f = startMission;
    startMission = function (i) {
      const m = STORY[i];
      if (!m || GAME.active) return;
      /* a saved game: first everything is put back where it was, a moment later the mission goes on (see below) */
      if (CAMP.due && i === GAME.mission) return;
      const id = idOf(m),
        R = CAMP.run;
      /* the mission that is due goes on where it was left */
      if (!MIS.from && m.id && R && R.id === m.id && i === GAME.mission) {
        MIS.from = R.k;
        MIS.sec = R.t || 0;
        MIS.at = R.at || null;
        CAMP.mark = { i, m: R.m, x: R.x };
      }
      const k = MIS.from,
        q = CAMP.mark;
      if (id) {
        CANON.begin(id);
        if (k > 0 && q && q.i === i) CANON.back(q.m);
      }
      /* whoever has a head of their own (NEARP) shall have arrived before the first scene */
      if (m.faces && typeof NEARP !== 'undefined' && NEARP.want) for (const n of m.faces) NEARP.want(n);
      MIS.x = k > 0 && q && q.i === i ? cloneOf(q.x) : {};
      CAMP.x = cloneOf(MIS.x);
      CAMP.mark = null;
      f(i);
      if (id && GAME.active !== m) CANON.lost();
    };
  }
  {
    const f = MIS.cp;
    MIS.cp = function (...a) {
      const r = f.apply(this, a),
        m = GAME.active;
      if (!CANON.busy()) return r;
      const c = CANON.point();
      CAMP.x = cloneOf(MIS.x);
      if (m && m.id && !CINE.reel && campAt(m.id) === GAME.mission) {
        CAMP.run = {
          id: m.id,
          k: MIS.k,
          t: Math.round(MIS.t),
          at: (MIS.at || []).map(v => (typeof v === 'number' ? +v.toFixed(1) : v)),
          m: c,
          x: CAMP.x,
        };
        saveGame();
      }
      return r;
    };
  }
  {
    const f = failMission;
    failMission = function (w) {
      const i = MIS.i,
        on = GAME.active && GAME.active.run;
      if (on && CANON.busy()) CAMP.mark = { i, m: CANON.lost(), x: CAMP.x };
      f(w);
    };
  }
  {
    const f = UI.banner;
    UI.banner = function (a, b) {
      const m = GAME.active;
      if (a === 'Mission passed' && m && CANON.busy()) {
        const again = JOBS.done.has(m.title) || (m.id && campAt(m.id) < GAME.mission);
        CANON.won(idOf(m), Math.round(MIS.t), again);
        if (CAMP.run && CAMP.run.id === m.id) CAMP.run = null;
        if (m.key && !again) CANON.corners(m.nr + 1);
      }
      f.call(this, a, b);
    };
  }
  /* a saved game that was left in the middle of a mission goes on in the middle of it: as soon as the game is loaded and he stands where he stood.
     (The title screen may take a second to close, so this waits for the running game, not for the end of startGame) */
  {
    const f = startGame;
    startGame = function (cont) {
      CAMP.due = !!cont;
      return f.apply(this, arguments);
    };
  }
  HOOK.sim.push(() => {
    if (!CAMP.due || !GAME.on || GAME.fade) return;
    CAMP.due = false;
    const R = CAMP.run,
      m = STORY[GAME.mission];
    if (!GAME.active && m && m.id && (GAME.mission === 0 || (R && R.id === m.id))) JOBS.go = GAME.mission;
  });
  /* money and decisions of The Corners: the first time only, however often one is played */
  const first = () => {
    const m = STORY[MIS.i];
    return !!m && !!m.key && m.nr >= CANON.corners() && !JOBS.done.has(m.title);
  };
  {
    const f = MIS.pay;
    MIS.pay = n => (typeof MIS.i === 'string' ? (first() ? n : 0) : f(n));
  }
  {
    const f = MIS.decide;
    MIS.decide = (k, v) => {
      if (typeof MIS.i === 'string' && !CINE.reel && GAME.active && first()) MIS.flag[k] = v;
      else f(k, v);
    };
  }
  /* ---------- a save from the old story: everything he owns stays his, the old missions count for The Corners, the new story begins ---------- */
  if (typeof SV !== 'undefined' && SV.clean) {
    const f = SV.clean;
    SV.clean = function (s) {
      if (s && typeof s === 'object' && !(s.x && s.x.canon)) {
        const n = +s.m || 0,
          L = CAMP.C.findIndex(m => m.title === s.mt),
          k = clamp(L >= 0 ? L : n, 0, CAMP.C.length);
        s.x = Object.assign({}, s.x, { canon: { v: 1, cor: k } });
        s.m = 0;
        s.mt = STORY[0] ? STORY[0].title : '';
        s.mn = STORY.length;
      }
      return f.call(this, s);
    };
  }
});
/* ---------- The Corners: the next one waits at its place with a sign of its own ---------- */
const cornerNow = () => {
    const m = CAMP.C[CANON.corners()];
    return m && cornersOpen() ? m : null;
  },
  sideFree = () =>
    GAME.on && !GAME.active && !GAME.war && !GAME.raid && !RACE.on && !FARE.st && !PL.dead && !GAME.fade && !CINE.on && !CINE.reel;
HOOK.sim.push(dt => {
  if ((CAMP.t -= dt) > 0) return;
  CAMP.t = 0.5;
  const m = GAME.on ? cornerNow() : null;
  let q = CAMP.mk;
  if (q && (!m || q.key !== m.key || !MARK.list.includes(q))) {
    unmark(q);
    q = CAMP.mk = null;
  }
  if (m && !q)
    try {
      const a = m.at(),
        s = sidewalkNear(a[0], a[1], 120);
      q = CAMP.mk = marker(s[0], s[1], { icon: 'S', label: m.title, r: 1.9, col: [0.55, 1.1, 1.45] });
      q.key = m.key;
    } catch (e) {
      console.warn('corner', e.message);
    }
  if (q) q.hide = !sideFree();
});
/* at the star its own prompt goes before the shop behind it and the tea beside it, like that of every other mission */
const cornerAct = () => {
  const q = CAMP.mk;
  return q && !q.hide && !MIS.acts && hyp(q.x - PL.x, q.z - PL.z) < (PL.on ? 7 : 2.8) && Math.abs(PL.y - Math.max(0, q.gy || 0)) < 4
    ? { txt: 'Start: ' + q.label, fn: () => startMission(q.key) }
    : null;
};
HOOK.act.push(cornerAct);
HOOK.load.push(() => {
  const f = findAction;
  findAction = function () {
    const a = PL.on || PL.dead || (typeof PANEL !== 'undefined' && PANEL.on) ? null : cornerAct();
    if (!a) return f();
    GAME.act = a;
    if (typeof BZ !== 'undefined') BZ.alt = null;
  };
});
HOOK.load.push(() => {
  if (typeof KINDS !== 'undefined') {
    PICT.corner = 'M12 2.500l2.600 6.300 6.900.500-5.200 4.500 1.600 6.700L12 16.900l-5.900 3.600 1.600-6.700-5.200-4.500 6.900-.500z';
    KINDS.corner = { c: '#8fd0ff', p: 'd', n: ['The Corners', 'नुक्कड़ के क़िस्से', 'नाक्यावरच्या गोष्टी'] };
    ICONK.S = 'corner';
    ICONP.S = 'corner';
  }
  if (typeof JOBX !== 'undefined')
    JOBX.push(() => {
      const m = cornerNow(),
        q = CAMP.mk;
      return m && q && !(GAME.active && GAME.active.run)
        ? {
            t: m.title,
            s: 'The Corners: ' + (m.brief || ''),
            ic: 'msg',
            go: () => {
              UI.setRoute(q);
              phoneOff();
            },
          }
        : null;
    });
  /* all missions told: no order to take back corners he has never heard of */
  {
    const f = missionMarker;
    missionMarker = function () {
      f();
      if (GAME.on && !STORY[GAME.mission] && CANON.corners() < 3 && cornerNow())
        UI.hint('The Corners: the blue star on the map is the next story from the street  {map}');
    };
  }
  /* in the journal below the campaign: what has been done, and the next one */
  {
    const f = missionList;
    missionList = function () {
      f();
      const l = document.getElementById('mlist');
      if (!l) return;
      /* the mission that is due, with a checkpoint: go on, or from the start */
      const R = CAMP.run,
        i = GAME.mission,
        e = R && STORY[i] && STORY[i].id === R.id ? l.querySelectorAll('.m')[i] : null;
      if (e) {
        const b = e.querySelector('button.go');
        if (b) b.textContent = 'Go on';
        const n = document.createElement('button');
        n.className = 'go alt w';
        n.textContent = 'From the start';
        n.addEventListener('click', () => {
          CAMP.run = null;
          startMissionAt(i);
        });
        e.appendChild(n);
      }
      /* all missions there are have been told, but not the story */
      if (typeof BETWEEN !== 'undefined' && BETWEEN.on()) l.appendChild(BETWEEN.card());
      if (!cornersOpen() && !CANON.corners()) return;
      const n = CANON.corners(),
        now = cornerNow(),
        L = CAMP.C.filter(m => m.nr < n || m === now);
      if (!L.length) return;
      const h = document.createElement('h3');
      h.textContent = 'The Corners';
      l.appendChild(h);
      for (const m of L) {
        const ok = m.nr < n,
          d = document.createElement('div');
        d.className = 'm tl' + (ok ? ' ok' : '');
        d.innerHTML = `<span class="k">${ok ? '<svg viewBox="0 0 12 12" width="13" height="13"><path d="M2 6.4l2.7 2.8L10 3.2" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' : m.nr + 1}</span><div><b>${esc(m.title)}</b><em>${esc(m.dev || '')}</em><p>${esc(m.brief || '')}</p></div>`;
        const b = document.createElement('button');
        b.className = 'go alt';
        b.textContent = ok ? 'Replay' : 'Start';
        b.addEventListener('click', () => startMissionAt(m.key));
        d.appendChild(b);
        medalRows(m, d);
        if (ok && m.toldOf) toldRow(m.toldOf, d);
        l.appendChild(d);
      }
    };
  }
});
