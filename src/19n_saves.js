/* ============================================================
   19n  SAVED GAMES: three places, each with a life of its own. A save is written beside the last good one, read back and compared,
        and only then does it count. What is damaged is said so and the one before is offered; saves of older versions are
        brought up to date step by step, and the text they came from is kept. Nothing ever leaves this computer
   ============================================================ */
/* ---------- the box: small files in the browser's own storage. One line about the file, one line of contents, each with a check sum ---------- */
const BOX = (() => {
  const B = {
    base: 'mumbai-dreams.',
    mode: 'ok',
    mem: new Map(),
  }; /* mode: ok, full (no room), off (the browser refuses). mem: what could not be written, for as long as the window stays open */
  B.sum = s => {
    let a = 0xdeadbeef,
      b = 0x41c6ce57;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      a = Math.imul(a ^ c, 2654435761);
      b = Math.imul(b ^ c, 1597334677);
    }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
  };
  const full = e => !!e && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED' || e.code === 22 || e.code === 1014);
  B.probe = () => {
    const k = B.base + 'probe';
    try {
      localStorage.setItem(k, '1');
      const ok = localStorage.getItem(k) === '1';
      localStorage.removeItem(k);
      B.mode = ok ? 'ok' : 'off';
    } catch (e) {
      B.mode = full(e) ? 'full' : 'off';
    }
    return B.mode;
  };
  B.get = k => {
    if (B.mem.has(k)) return B.mem.get(k);
    try {
      return localStorage.getItem(k);
    } catch (e) {
      return null;
    }
  };
  /* true only when the very same text can be read back */ B.put = (k, v) => {
    try {
      localStorage.setItem(k, v);
      if (localStorage.getItem(k) === v) {
        B.mem.delete(k);
        B.mode = 'ok';
        return true;
      }
      B.mode = 'off';
    } catch (e) {
      B.mode = full(e) ? 'full' : 'off';
    }
    return false;
  };
  B.del = k => {
    B.mem.delete(k);
    try {
      localStorage.removeItem(k);
    } catch (e) {}
  };
  B.pack = (h, body) => {
    h = JSON.stringify(Object.assign(h, { g: 'mumbai-dreams', f: 1, len: body.length, sum: B.sum(body) }));
    return B.sum(h) + ' ' + h + '\n' + body;
  };
  /* why: none (nothing there), head or cut or body (damaged), ok */
  B.open = t => {
    if (t === null || t === undefined) return { ok: false, why: 'none' };
    t = String(t);
    const n = t.indexOf('\n'),
      i = t.indexOf(' ');
    if (n < 0 || i < 0 || i > 24) return { ok: false, why: 'head' };
    const hs = t.slice(i + 1, n),
      body = t.slice(n + 1);
    let h = null;
    try {
      h = JSON.parse(hs);
    } catch (e) {}
    if (!h || h.g !== 'mumbai-dreams' || !Number.isFinite(h.n)) return { ok: false, why: 'head' };
    if (B.sum(hs) !== t.slice(0, i)) return { ok: false, why: 'head', head: h };
    if (body.length !== h.len) return { ok: false, why: 'cut', head: h };
    if (B.sum(body) !== h.sum) return { ok: false, why: 'body', head: h };
    return { ok: true, why: 'ok', head: h, body };
  };
  B.key = (slot, kind, i) => B.base + slot + '.' + kind + i;
  /* both copies of one kind of save in one place, the newer first */
  B.pair = (slot, kind) =>
    [0, 1]
      .map(i => {
        const key = B.key(slot, kind, i),
          r = B.open(B.get(key));
        r.key = key;
        r.kind = kind;
        r.slot = slot;
        return r;
      })
      .sort((a, b) => (b.head ? b.head.n : -1) - (a.head ? a.head.n : -1));
  B.write = (slot, kind, head, body) => {
    const L = B.pair(slot, kind),
      n = 1 + Math.max(0, ...L.map(r => (r.head ? r.head.n : 0)));
    /* into the empty place, else over the damaged one, else over the older: the newest good one is never touched */ const t =
        L.find(r => r.why === 'none') || L.find(r => !r.ok) || L[1],
      txt = B.pack(Object.assign({}, head, { n, s: slot, k: kind }), body);
    let ok = B.put(t.key, txt);
    if (!ok && B.mode === 'full') {
      B.room(slot);
      ok = B.put(t.key, txt);
    }
    const r = B.open(ok ? B.get(t.key) : null);
    if (ok && r.ok && r.head.n === n) return { ok: true, n, key: t.key };
    B.mem.set(t.key, txt);
    return { ok: false, n, key: t.key, why: B.mode === 'ok' ? 'off' : B.mode };
  };
  /* no room: pictures go first, those of other places before our own. Progress is never thrown away for it */
  B.room = slot => {
    for (const s of [1, 2, 3].filter(q => q !== slot).concat(slot)) for (const k of ['pa', 'pm']) B.del(B.base + s + '.' + k);
  };
  B.wipe = (slot, kinds) => {
    for (const k of kinds) for (const i of k[0] === 'p' ? [''] : [0, 1]) B.del(B.base + slot + '.' + k + i);
  };
  return B;
})();
/* ---------- today's shape of a save, and the steps that lead to it from older ones ---------- */
const SAVEV = 2,
  V1STORY = ['Bohni', 'Hafta', 'Dabba Express', 'Adda', "Queen's Necklace"];
const UPG = {
  /* 1, up to December 2026: one save for everybody under kaali-peeli.v1, no place, no names of missions */
  1: s => {
    s.mn = V1STORY.length;
    s.mt = V1STORY[s.m] || '';
    s.p = 0;
    s.id = '';
    s.w = s.wx = null;
    if (!s.x || typeof s.x !== 'object' || Array.isArray(s.x)) s.x = {};
    s.v = 2;
    return s;
  },
};
const num_ = (v, a, b, d) => (typeof v === 'number' && Number.isFinite(v) ? clamp(v, a, b) : d),
  isObj = v => !!v && typeof v === 'object' && !Array.isArray(v),
  col_ = c => (Array.isArray(c) && c.length === 3 && c.every(v => typeof v === 'number' && v >= 0 && v < 9) ? c : null);
/* parts of other files: things that no longer exist, or are not what they should be, are left out before the part sees them */
const TIDY = {
  life: v => {
    if (!isObj(v)) return {};
    const b = isObj(v.bag) ? v.bag : {},
      k = {};
    for (const q in b) if (BAGIT[q] && b[q] > 0) k[q] = Math.min(9, Math.round(num_(b[q], 0, 9, 0)));
    v.bag = k;
    for (const q of ['own', 'st', 'gi', 'met', 'seen']) if (!isObj(v[q])) v[q] = {};
    v.sp = num_(v.sp, 0, 1e9, 0);
    v.me = num_(v.me, 0, 1e6, 0);
    const l = isObj(v.look) ? v.look : {};
    if (!TOPX[l.top]) l.top = 'shirt';
    if (!HEADS[l.head]) l.head = 'cap';
    if (l.shoes && !SHOES[l.shoes]) l.shoes = null;
    for (const q of ['eyes', 'wrist']) if (l[q] && !WARE[l[q]]) l[q] = null;
    l.shirt = col_(l.shirt);
    l.pant = col_(l.pant);
    v.look = l;
    if (v.own.umb && !col_(v.own.umb)) delete v.own.umb;
    return v;
  },
  arms: v => {
    if (!isObj(v)) return null;
    const a = {};
    for (const k in isObj(v.a) ? v.a : {}) if (ARMS[k]) a[k] = Math.round(num_(v.a[k], 0, ARMS[k].max || 999, 0));
    return { a, c: typeof v.c === 'string' ? v.c : null };
  },
  khata: v => {
    if (!isObj(v)) return {};
    v.log = (Array.isArray(v.log) ? v.log : []).filter(l => isObj(l) && typeof l.w === 'string' && Number.isFinite(l.p));
    for (const q of ['once', 'jobs']) if (!isObj(v[q])) v[q] = {};
    v.n = num_(v.n, 0, 1e9, 0);
    v.r = num_(v.r, 0, 1e6, 0);
    return v;
  },
  phone: v => {
    if (!isObj(v)) return {};
    v.msg = (Array.isArray(v.msg) ? v.msg : [])
      .filter(m => isObj(m) && typeof m.who === 'string' && typeof m.txt === 'string')
      .map(m => Object.assign(m, { at: String(m.at || '') }));
    if (!isObj(v.seen)) v.seen = {};
    for (const q of ['km', 'wm', 'top', 'oops']) v[q] = num_(v[q], 0, 1e9, 0);
    return v;
  },
  jobs: v => (Array.isArray(v) ? v : []).filter(q => typeof q === 'string'),
  clock: v => num_(v, 0, 24, 17.6),
};
/* what the parts are called when one of them cannot be read */
const PARTN = {
  life: 'clothes and bag',
  khata: 'the account book',
  phone: 'phone messages',
  arms: 'things to throw',
  jobs: 'the list of finished missions',
  garage: 'the garage',
  story: 'choices in the story',
  medals: 'medals',
  minds: 'what people remember about you',
  clock: 'the time of day',
  map: 'the map',
  taken: 'things already picked up',
};
HOOK.nosave = HOOK.nosave || [];
/* functions that answer true while nothing may be saved */ HOOK.reset =
  HOOK.reset || []; /* functions that clear away what a file has going when another game is loaded */

const SV = {
  slot: 0,
  life: '',
  played: 0,
  due: '',
  pend: '',
  at: -1e9,
  mark: '',
  carry: {},
  lost: {},
  def: null,
  good: {},
  safe: null,
  pick: null,
  want: 0,
  sid: '',
  open: 0,
  now: {},
  leg: null,
  bad: [],
  failed: [],
  ready: false,
  told: {},
  signT: 0,
  safeT: 0,
  auto_: 0,
};
/* everything there is, looked at once when the city is ready: the untouched state of every part, what lies in the box, a save from the version before */
SV.init = () => {
  if (SV.ready) return;
  SV.ready = true;
  SV.open = Date.now();
  SV.sid = Math.random().toString(36).slice(2, 9);
  SV.def = {};
  for (const k in HOOK.save)
    try {
      const t = JSON.stringify(HOOK.save[k].get());
      if (t !== undefined) SV.def[k] = t;
    } catch (e) {
      console.warn('no starting state for ' + k, e && e.message);
    }
  BOX.probe();
  try {
    SV.now = JSON.parse(BOX.get(BOX.base + 'now')) || {};
  } catch (e) {
    SV.now = {};
  }
  if (!isObj(SV.now)) SV.now = {};
  SV.legacy();
  /* a damaged file is kept as it is, in case somebody can mend it by hand */ for (const p of SV.scan())
    for (const r of p.bad) {
      const k = BOX.base + p.i + '.x',
        t = BOX.get(r.key);
      if (t && BOX.get(k) !== t) BOX.put(k, t);
    }
};
SV.keep = () => {
  BOX.put(BOX.base + 'now', JSON.stringify(SV.now));
};
/* one place: its saves, newest first, and whatever is wrong with it */
SV.place = i => {
  const a = BOX.pair(i, 'a'),
    m = BOX.pair(i, 'm'),
    z = BOX.pair(i, 'z'),
    all = [...a, ...m].filter(r => r.ok).sort((p, q) => q.head.t - p.head.t || q.head.n - p.head.n),
    bad = [...a, ...m].filter(r => !r.ok && r.why !== 'none');
  return { i, best: all[0] || null, all, z: z.filter(r => r.ok).sort((p, q) => q.head.t - p.head.t), bad };
};
SV.scan = () => {
  SV.places = [1, 2, 3].map(SV.place);
  return SV.places;
};
SV.newest = () => {
  const L = SV.scan()
    .map(p => p.best)
    .filter(Boolean)
    .sort((a, b) => b.head.t - a.head.t);
  return L[0] || null;
};
/* the save of the version before this one: into the first free place, its text put aside word for word. It is also kept up to date below, so an older copy of the game still finds it */
SV.legacy = () => {
  const raw = BOX.get(SAVE);
  if (!raw) return;
  const k = BOX.sum(raw);
  if (k === SV.now.leg || k === SV.now.mir) return;
  let s = null;
  try {
    s = JSON.parse(raw);
  } catch (e) {}
  if (
    s &&
    s.id &&
    [1, 2, 3].some(i => {
      const p = SV.place(i);
      return p.best && p.best.head.id === s.id;
    })
  )
    return;
  const o = BOX.base + 'old';
  if (!BOX.get(o)) BOX.put(o, raw);
  else if (BOX.get(o) !== raw) BOX.put(o + '2', raw);
  const u = s && SV.upgrade(JSON.parse(raw));
  if (!u || u.newer) {
    SV.bad.push({ why: 'legacy', raw });
    return;
  }
  u.id = 'old' + k;
  const free = [1, 2, 3].find(i => {
    const p = SV.place(i);
    return !p.best && !p.bad.length;
  });
  if (!free) {
    SV.leg = { u, k };
    return;
  }
  const r = BOX.write(free, 'm', { t: Date.now(), how: 'old', id: u.id, sid: SV.sid, c: SV.card(u) }, JSON.stringify(u));
  if (r.ok) {
    SV.now.leg = k;
    SV.now.slot = free;
    SV.keep();
  }
};
/* ---------- older and damaged contents ---------- */
SV.upgrade = s => {
  if (!isObj(s)) return null;
  if (s.v === undefined && 'money' in s && 'm' in s) s.v = 1;
  if (!Number.isInteger(s.v) || s.v < 1) return null;
  if (s.v > SAVEV) return { newer: true };
  while (s.v < SAVEV) {
    const f = UPG[s.v];
    if (!f) return null;
    s = f(s);
  }
  return SV.clean(s);
};
SV.clean = s => {
  s.money = Math.round(num_(s.money, 0, 1e9, 0));
  s.m = Math.round(num_(s.m, 0, 999, 0));
  s.mn = Math.round(num_(s.mn, 0, 999, STORY.length));
  s.mt = typeof s.mt === 'string' ? s.mt : '';
  /* missions are found again by name, so new ones may be put in between */ const i = s.mt ? STORY.findIndex(q => q.title === s.mt) : -1;
  if (i >= 0) s.m = i;
  else if (s.m >= s.mn && STORY.length > s.mn) s.m = s.mn;
  else if (s.mt) s.m = Math.min(s.m, STORY.length);
  s.own = TURF.map((t, j) => (Array.isArray(s.own) && s.own[j] ? 1 : 0));
  s.bat = !!s.bat;
  s.done = !!s.done;
  s.fares = Math.round(num_(s.fares, 0, 1e7, 0));
  s.best = num_(s.best, 0, 1e5, 0);
  s.tod = Math.round(num_(s.tod, 0, TOD.length - 1, 0));
  s.p = num_(s.p, 0, 1e9, 0);
  s.id = typeof s.id === 'string' ? s.id : '';
  if (!isObj(s.x)) s.x = {};
  /* hours in the account book and the messages were once written "6:15 pm" */
  const hour24 = t => {
      const q = /^(\d{1,2})(?::(\d\d))? ([ap])m$/.exec(typeof t === 'string' ? t : '');
      return q ? String((+q[1] % 12) + (q[3] === 'p' ? 12 : 0)).padStart(2, '0') + ':' + (q[2] || '00') : t;
    },
    book = isObj(s.x.khata) && s.x.khata.log,
    msg = isObj(s.x.phone) && s.x.phone.msg;
  if (Array.isArray(book)) for (const l of book) if (isObj(l)) l.t = hour24(l.t);
  if (Array.isArray(msg)) for (const l of msg) if (isObj(l)) l.at = hour24(l.at);
  if (!isObj(s.lost)) delete s.lost;
  const w = s.w;
  if (!isObj(w) || ![w.x, w.z, w.yaw].every(Number.isFinite) || w.x < LM.x0 || w.z < LM.z0 || w.x > LM.x0 + LM.w || w.z > LM.z0 + LM.h)
    s.w = null;
  else {
    w.y = num_(w.y, -5, 400, CURB);
    w.hp = num_(w.hp, 1, 100, 100);
    w.st = num_(w.st, 0, 100, 100);
    if (w.v && !(isObj(w.v) && VEH[w.v.t] && HANDLE[w.v.t])) w.v = null;
    if (w.v) {
      w.v.c = col_(w.v.c);
      w.v.hp = num_(w.v.hp, 5, 100, 100);
    }
    if (w.tx && !(isObj(w.tx) && [w.tx.x, w.tx.z, w.tx.yaw].every(Number.isFinite))) w.tx = null;
  }
  if (!isObj(s.wx)) s.wx = null;
  return s;
};
SV.read = r => {
  let s = null;
  try {
    s = SV.upgrade(JSON.parse(r.body));
  } catch (e) {
    console.warn('save not readable', e && e.message);
  }
  return s;
};
/* ---------- what is written ---------- */
SV.where = () => {
  const s = SV.safe || { x: PL.x, y: PL.y, z: PL.z, yaw: PL.yaw, cy: CAM.yaw, k: 'n' },
    v = PL.on,
    t = GAME.taxi,
    w = {
      k: s.k,
      x: +s.x.toFixed(1),
      y: +s.y.toFixed(1),
      z: +s.z.toFixed(1),
      yaw: +s.yaw.toFixed(2),
      cy: +s.cy.toFixed(2),
      hp: Math.max(1, Math.round(PL.hp)),
      st: Math.round(PL.st),
      wp: PL.weapon === 'bat' ? 1 : 0,
    };
  if (PL.item && IT[PL.item]) {
    w.it = PL.item;
    w.il = PL.itemLife;
  }
  if (PL.stow && IT[PL.stow]) {
    w.sw = PL.stow;
    w.sl = PL.stowLife;
  }
  if (v && s.k === 'v' && HANDLE[v.type] && v.hp > 8 && !v.wrecked) {
    const g = typeof GARAGE !== 'undefined' ? GARAGE.list.find(r => r.v === v) : null;
    w.v = { t: v.type, c: Array.isArray(v.paint) ? v.paint.map(q => +q.toFixed(4)) : null, hp: Math.round(v.hp), own: v === t ? 1 : 0 };
    if (v.type === 'bus' && v.S.key && v.S.key !== 'bus') w.v.t = v.S.key;
    if (v.look) w.v.lk = v.look;
    if (v.rim) w.v.rm = v.rim;
    if (g) w.v.g = g.id;
  }
  if (t && t !== v && VEHS.includes(t) && !t.gone && t.hp > 20)
    w.tx = { x: +t.x.toFixed(1), z: +t.z.toFixed(1), yaw: +t.yaw.toFixed(2), hp: Math.round(t.hp) };
  return w;
};
/* every part on its own: one that fails gives its last good state, and parts this version does not know are carried along untouched */
SV.text = () => {
  const P = [],
    miss = [],
    j = JSON.stringify;
  for (const k in HOOK.save) {
    let t;
    try {
      t = j(HOOK.save[k].get());
      if (t === undefined) throw new Error('nothing to keep');
      SV.good[k] = t;
    } catch (e) {
      miss.push(k);
      t = SV.good[k];
      if (!SV.told['get' + k]) {
        SV.told['get' + k] = 1;
        console.warn('part "' + k + '" could not be saved: ' + (e && e.message));
      }
    }
    if (t !== undefined) P.push(j(k) + ':' + t);
  }
  for (const k in SV.carry) if (!(k in HOOK.save)) P.push(j(k) + ':' + j(SV.carry[k]));
  const m = GAME.mission,
    c = {
      v: SAVEV,
      money: Math.max(0, Math.round(Number.isFinite(PL.money) ? PL.money : KHATA.last || 0)),
      m,
      mt: STORY[m] ? STORY[m].title : '',
      mn: STORY.length,
      bat: !!PL.hasBat,
      own: TURF.map(t => (t.own ? 1 : 0)),
      fares: GAME.stats.fares,
      best: RACE.best,
      done: !!GAME.done,
      tod: todIndex,
      p: Math.round(SV.played),
      id: SV.life,
      w: SV.where(),
      wx: { t: +(+WX.target).toFixed(2), a: WX.auto ? 1 : 0 },
    };
  if (miss.length) c.miss = miss;
  if (Object.keys(SV.lost).length) c.lost = SV.lost;
  SV.mk = BOX.sum(j([c.money, m, c.bat, c.own, c.fares, c.best, c.done, P.filter(t => !/^"(clock|phone|minds)"/.test(t))]));
  return j(c).slice(0, -1) + ',"x":{' + P.join(',') + '}}';
};
/* how far the story is, in the running game or in a save: the campaign, and with it The Corners (18lb) as soon as they are open.
   { i: told, n: of how many, q: the mission that comes next } */
const storyAt = s => {
  const C = CAMP.C.length,
    m = Math.min(s ? s.m : GAME.mission, STORY.length),
    c = Math.min(C, s ? num_(((s.x || {}).canon || {}).cor, 0, C, 0) : CANON.corners()),
    open = c > 0 || m >= CAMP.L.filter(q => q.id <= CAMP.OPEN).length;
  return { i: m + c, n: STORY.length + (open ? C : 0), q: STORY[m] || (open && CAMP.C[c]) || null };
};
/* what the card of a save shows, readable even when the save itself is not */
SV.card = s => {
  const w = s && s.w ? s.w : s ? GAME.taxi || PL : PL,
    q = UI.where(w.x, w.z, w.y || 0),
    A = storyAt(s);
  return {
    pl: q.n || q.area,
    ar: q.area,
    dv: q.dev,
    x: Math.round(w.x),
    z: Math.round(w.z),
    h: +(s ? num_(s.x && s.x.clock, 0, 24, 17.6) : clockH()).toFixed(2),
    m: s ? s.money : Math.round(PL.money),
    q: A.q ? A.q.title : '',
    i: A.i,
    n: A.n,
    c: s ? s.own.reduce((a, b) => a + b, 0) : TURF.filter(t => t.own).length,
    p: Math.round(s ? s.p : SV.played),
    car: s ? '' : PL.on ? PL.on.S.name : '',
  };
};
/* why not now */
SV.hold = () => {
  if (PL.dead || GAME.fade || GAME.lock > 0) return 'fade';
  if (PL.sea > 0) return 'sea';
  const p = PL.person;
  if (p && p.st === 'down') return 'fall';
  if (
    (!PL.on && PL.air && PL.y - groundAt(PL.x, PL.z, PL.y) > 2.2) ||
    (PL.on && PL.on.S.craft && PL.on.y0 > groundAt(PL.x, PL.z, PL.on.y0) + 2.5)
  )
    return 'air';
  if (typeof CINE !== 'undefined' && (CINE.on || CINE.reel)) return 'scene';
  if (KHATA.busy) return 'deal';
  if (PCAM.on) return 'photo';
  if (typeof LAW !== 'undefined' && (LAW.held || LAW.hold > 0 || LAW.give > 0)) return 'busy';
  for (const f of HOOK.nosave)
    try {
      if (f()) return 'busy';
    } catch (e) {}
  return '';
};
/* kind: a = by itself, m = by the player's hand. how: a word for the card */
SV.write = (kind, how, slot = SV.slot) => {
  if (!slot) {
    if (!SV.told.noplace) {
      SV.told.noplace = 1;
      UI.hint(tr('All three places are taken, so this game is not being kept yet. Pause, then Saved games, to choose a place'));
    }
    return false;
  }
  const body = SV.text();
  if (kind === 'a' && how === 'auto' && SV.mk === SV.mark && GAME.t - SV.at < 45) return true;
  /* another window has played on in this place since we opened it: its save is put aside before ours goes in */ const top = BOX.pair(
    slot,
    'a',
  )[0];
  if (kind === 'a' && top.ok && top.head.sid !== SV.sid && top.head.t > SV.open && !SV.told.rival) {
    SV.told.rival = 1;
    BOX.write(slot, 'z', Object.assign({}, top.head, { how: 'window' }), top.body);
    UI.hint(tr('The game is open in another window too. What was played there is kept under Saved games, Other versions'));
  }
  const r = BOX.write(slot, kind, { t: Date.now(), how, id: SV.life, sid: SV.sid, c: SV.card() }, body);
  SV.due = '';
  SV.pend = '';
  SV.at = GAME.t;
  SV.mark = SV.mk;
  SV.auto_ = 0;
  if (slot === SV.slot) {
    SV.now.slot = slot;
    SV.mirror(body);
  }
  SV.sign(r.ok);
  if (r.ok) {
    SV.told.trouble = 0;
    SV.picture(slot, kind);
  } else SV.trouble(r.why);
  return r.ok;
};
/* the old name and shape, for older copies of the game: they can always go on from here */
SV.mirror = body => {
  /* a text there that is not ours and has not been put aside is never written over */ const raw = BOX.get(SAVE),
    o = BOX.base + 'old';
  if (raw && BOX.sum(raw) !== SV.now.mir && raw !== BOX.get(o) && raw !== BOX.get(o + '2')) return;
  const t = '{"v":1' + body.slice(body.indexOf(','));
  if (BOX.put(SAVE, t)) {
    SV.now.mir = BOX.sum(t);
    SV.keep();
  }
};
SV.trouble = why => {
  if (SV.told.trouble === why) return;
  SV.told.trouble = why;
  UI.hint(
    tr(
      why === 'full'
        ? 'The browser has no room left, so this save lives only until you close the window. Pause and use Save file to keep it'
        : 'This browser does not let the game keep saves. Pause and use Save file to keep your progress',
    ),
  );
};
/* the small account book beside the clock: writing, written, or trouble */
SV.sign = ok => {
  const e = UI.el.sv;
  if (!e) return;
  e.setAttribute('class', ok ? 'on' : 'bad');
  e.setAttribute('aria-label', ok ? 'Saving' : 'Not saved');
  SV.signT = ok ? 2.3 : 9;
};
/* a picture of the moment, taken from the next frame the game draws. Without one the card shows a piece of the map */
SV.picture = (slot, kind) => {
  if ((window.TESTING && !window.SVPIC) || BOX.mode !== 'ok' || grab) return;
  if (kind === 'a' && SV.picT > 0) return;
  SV.picT = 75;
  const key = BOX.base + slot + '.p' + kind,
    W = 960,
    H = 540;
  grab = c => {
    const o = cv(W, H),
      g = o.getContext('2d'),
      k = Math.max(W / c.width, H / c.height),
      w = c.width * k,
      h = c.height * k;
    g.imageSmoothingQuality = 'high';
    g.drawImage(c, (W - w) / 2, (H - h) / 2, w, h);
    /* the place may have been emptied meanwhile. In a full store the progress stays and the picture goes: an old one would show another moment */ const put =
      u => {
        if (typeof u !== 'string' || u.length < 2000 || (!BOX.get(BOX.key(slot, kind, 0)) && !BOX.get(BOX.key(slot, kind, 1)))) return;
        try {
          localStorage.setItem(key, u);
        } catch (e) {
          BOX.del(key);
        }
      };
    /* packed beside the game, not in the middle of a picture */ if (o.toBlob && typeof FileReader === 'function')
      o.toBlob(
        b => {
          if (!b) return;
          const f = new FileReader();
          f.onload = () => put(f.result);
          f.readAsDataURL(b);
        },
        'image/jpeg',
        0.72,
      );
    else put(o.toDataURL('image/jpeg', 0.72));
  };
  /* while the game stands still no frame comes by itself */ if (GAME.paused)
    try {
      drawOnly();
    } catch (e) {
      grab = null;
    }
};
/* saveGame() is what the rest of the game calls after everything worth keeping */
SV.auto = how => {
  if (!GAME.on || FIG.on || !SV.ready) return false;
  const why = SV.hold();
  if (why) {
    SV.due = how;
    if (why !== 'deal') SV.pend = SV.text();
    return false;
  }
  return SV.write('a', how);
};
SV.own = how => {
  const why = SV.hold();
  if (why) {
    SV.due = 'own:' + how;
    return false;
  }
  const ok = SV.write('m', how);
  if (ok) UI.toast(tr({ stall: 'Rested and saved', bed: 'Slept and saved', diary: 'Written down and saved' }[how] || 'Saved'));
  return ok;
};
saveGame = function () {
  if (SV.nap && GAME.t - SV.nap < 6) {
    SV.nap = 0;
    return SV.own('bed');
  }
  return SV.auto('auto');
};
/* the newest save as plain contents, for the title screen and startGame */
loadGame = function () {
  const first = !SV.ready;
  SV.init();
  const r = SV.pick || SV.newest();
  if (first) SV.title();
  return r ? SV.read(r) : null;
};
/* ---------- putting it back ---------- */
applySave = function (s) {
  s = SV.upgrade(JSON.parse(typeof s === 'string' ? s : JSON.stringify(s)));
  if (!s || s.newer) return false;
  PL.money = s.money;
  GAME.mission = s.m;
  PL.hasBat = s.bat;
  TURF.forEach((t, i) => {
    t.own = !!s.own[i];
  });
  GAME.stats.fares = s.fares;
  GAME.stats.turfs = TURF.filter(t => t.own).length;
  RACE.best = s.best;
  GAME.done = s.done;
  SV.carry = {};
  SV.lost = s.lost || {};
  SV.failed = [];
  for (const k in HOOK.save) {
    let ok = false;
    if (Object.prototype.hasOwnProperty.call(s.x, k)) {
      const raw = JSON.stringify(s.x[k]);
      try {
        HOOK.save[k].set(TIDY[k] ? TIDY[k](JSON.parse(raw)) : JSON.parse(raw));
        ok = true;
      } catch (e) {
        SV.failed.push(k);
        SV.lost[k] = JSON.parse(raw);
        console.warn('part "' + k + '" could not be read: ' + (e && e.message));
      }
    }
    if (!ok && SV.def && SV.def[k] !== undefined)
      try {
        HOOK.save[k].set(JSON.parse(SV.def[k]));
      } catch (e) {
        console.warn('part "' + k + '" has no starting state: ' + (e && e.message));
      }
  }
  for (const k in s.x) if (!(k in HOOK.save)) SV.carry[k] = s.x[k];
  SV.good = {};
  SV.now2 = s;
  if (s.wx) {
    WX.target = num_(s.wx.t, 0, 1, 0);
    WX.auto = s.wx.a !== 0;
  }
  return true;
};
/* the last place that was good to stand on: never in the air, in the water, on the ground hurt, or in the middle of a scene */
SV.track = dt => {
  if ((SV.safeT -= dt) > 0) return;
  SV.safeT = 0.4;
  if (SV.hold() && SV.hold() !== 'deal') return;
  const v = PL.on,
    S = SV.safe || (SV.safe = {});
  if (v) {
    const plain = HANDLE[v.type] && !(v.S && v.S.craft);
    S.k = plain ? 'v' : 'n';
    S.x = v.x;
    S.y = v.y0;
    S.z = v.z;
    S.yaw = v.yaw;
    S.cy = CAM.yaw;
    return;
  }
  if (PL.ride) {
    S.k = 'n';
    S.x = PL.x;
    S.y = PL.y;
    S.z = PL.z;
    S.yaw = PL.yaw;
    S.cy = CAM.yaw;
    return;
  }
  const g = groundAt(PL.x, PL.z, PL.y + 0.3);
  if (Math.abs(g - PL.y) > 0.5) return;
  S.k = distSolid(PL.x, PL.z, 0.28) ? 'n' : 'f';
  S.x = PL.x;
  S.y = PL.y;
  S.z = PL.z;
  S.yaw = PL.yaw;
  S.cy = CAM.yaw;
};
/* stand him where he was. When the place is gone, or was in the air or indoors, the nearest pavement does */
SV.putBack = s => {
  const w = s.w,
    t = GAME.taxi,
    road = (v, x, z, yaw, y) => {
      const c = Math.cos(yaw),
        q = Math.sin(yaw),
        S = v.S;
      let ok = groundAt(x, z, (y || 0) + 1) > -1;
      if (ok)
        for (const [a, b] of [
          [1, 1],
          [1, -1],
          [-1, 1],
          [-1, -1],
          [0, 0],
        ]) {
          const X = x + c * a * S.hw + q * b * S.hl,
            Z = z - q * a * S.hw + c * b * S.hl;
          if (distSolid(X, Z, 0.1) || groundAt(X, Z, (y || 0) + 1) < -1) {
            ok = false;
            break;
          }
        }
      if (!ok) {
        const r = roadSpot(x, z, 400, 5);
        x = r.x;
        z = r.z;
        yaw = r.yaw;
        y = 0;
      }
      v.x = x;
      v.z = z;
      v.yaw = yaw;
      v.vx = v.vz = v.v = v.w = 0;
      v.y0 = v.y = groundAt(x, z, (y || 0) + 1);
      v.pitch0 = 0;
    };
  if (!w) {
    populateReset();
    return;
  }
  if (w.tx) {
    road(t, w.tx.x, w.tx.z, w.tx.yaw, 0);
    t.hp = num_(w.tx.hp, 20, 100, 100);
  }
  let v = null;
  if (w.v) {
    if (w.v.own) v = t;
    else {
      v = newVeh(w.v.t, w.x, w.z, w.yaw, Object.assign({ ai: 'parked', keep: false, lights: 1 }, w.v.c ? { paint: w.v.c } : {}));
      VEHS.push(v);
    }
    v.hp = w.v.hp;
    v.look = (w.v.lk | 0) & 15;
    if (typeof w.v.rm === 'string' && VR.wheels[w.v.rm]) v.rim = w.v.rm;
    road(v, w.x, w.z, w.yaw, w.y);
    if (w.v.g && typeof GARAGE !== 'undefined')
      try {
        const r = GARAGE.list.find(q => q.id === w.v.g);
        if (r) {
          r.v = v;
          v.keep = true;
          dressVeh(v, r);
        }
      } catch (e) {}
  }
  if (v) {
    PL.x = v.x;
    PL.z = v.z;
    PL.y = v.y0;
    for (let i = VEHS.length - 1; i >= 0; i--) {
      const q = VEHS[i];
      if (q !== v && q !== t && !q.keep && hyp(q.x - v.x, q.z - v.z) < 9) {
        if (q.park) q.park.live = false;
        VEHS.splice(i, 1);
      }
    }
    gridVehicles();
    enterVehicle(v);
    v.brake = 1;
    populateReset();
  } else {
    const g = groundAt(w.x, w.z, w.y + 0.5),
      ok = w.k === 'f' && !distSolid(w.x, w.z, 0.33) && g > -1 && Math.abs(g - w.y) < 1.3;
    let q = ok ? [w.x, w.z, w.yaw] : null;
    /* the nearest free piece of pavement, looked for in wider and wider rings; the taxi stand only when there is none */ const free = p =>
      p && groundAt(p[0], p[1], 0.5) > -1 && !distSolid(p[0], p[1], 0.3);
    for (const r of ok ? [] : [0, 9, 18, 32, 55, 90]) {
      for (let a = 0; a < (r ? 8 : 1) && !q; a++) {
        const p = sidewalkNear(w.x + Math.sin(a * 0.785) * r, w.z + Math.cos(a * 0.785) * r, r ? 60 : 900);
        if (free(p)) q = p;
      }
      if (q) break;
    }
    if (!q) q = sidewalkNear(t.x, t.z, 200);
    placePlayer(...q);
    if (ok && g > 1) {
      PL.y = g;
      syncPerson();
    }
  }
  PL.hp = Math.max(25, w.hp);
  PL.st = w.st;
  PL.item = w.it && IT[w.it] && !v ? w.it : null;
  PL.itemLife = num_(w.il, 0, 999, 99);
  PL.stow = w.sw && IT[w.sw] ? w.sw : null;
  PL.stowLife = num_(w.sl, 0, 999, 99);
  PL.weapon = PL.item ? (IT[PL.item].w ? 'bat' : 'fist') : w.wp && PL.hasBat ? 'bat' : 'fist';
  if (Number.isFinite(w.cy)) {
    CAM.yaw = w.cy;
    if (v) {
      CAM.base = v.yaw;
      CAM.off = wrapA(w.cy - v.yaw);
    }
  }
  CAM.snap = true;
  UI.weapon();
};
/* another game begins while one is running: everything that is going on is dropped, quietly and completely */
SV.clear = () => {
  const T = (n, f) => {
    try {
      f();
    } catch (e) {
      console.warn('clearing ' + n + ': ' + (e && e.message));
    }
  };
  SV.busy = true;
  T('panel', () => {
    if (PANEL.on) {
      PANEL.o.close = null;
      closePanel();
    }
  });
  T('phone', () => {
    if (PCAM.on) photoOff();
    phoneOff();
  });
  T('wheel', () => closeWheel(false));
  T('map', () => {
    if (UI.mapOpen) UI.map(false);
  });
  T('scene', () => {
    if (typeof CINE !== 'undefined') {
      CINE.reel = null;
      CINE.abort();
      CINE.strike();
    }
  });
  T('talk', () => {
    if (typeof TALK !== 'undefined' && TALK.on) TALK.end('cut');
  });
  T('side job', () => {
    if (typeof SIDE !== 'undefined' && SIDE.on) sideEnd(false, '');
    if (typeof EVT !== 'undefined' && EVT.on) evtEnd();
  });
  GAME.war = GAME.raid = null;
  T('race', () => {
    if (RACE.on) {
      RACE.on = false;
      GAME.active = null;
    }
  });
  T('mission', () => {
    if (GAME.active) {
      if (GAME.active.run) failMission('x');
      else if (GAME.onFail) GAME.onFail('');
    }
  });
  GAME.active = GAME.co = GAME.wait = null;
  T('fare', () => {
    if (FARE.st) cancelFare('');
    FARE.st = 0;
    FARE.t = 4;
    FARE.board = 0;
    FARE.grab = 0;
  });
  T('police', () => {
    WANTED.heat = WANTED.arrest = WANTED.cool = 0;
    clearCops();
    SND.siren(0);
    UI.cool(false);
  });
  T('seat', () => {
    if (PL.ride && typeof endRide !== 'undefined') endRide(true);
    if (PL.on) exitVehicle(true);
    if (typeof letLoose !== 'undefined') letLoose();
  });
  Object.assign(GAME, { fade: null, lock: 0, hitstop: 0, show: 0, god: false, noHeat: false, warResult: null, foesDown: 0, act: null });
  JOBS.go = undefined;
  JOBS.armed = false;
  raidT = 260;
  payT = 60;
  KHATA.busy = false;
  LIFE.pose = LIFE.eat = null;
  LIFE.torch = false;
  Object.assign(PL, {
    dead: false,
    sea: 0,
    air: false,
    vx: 0,
    vy: 0,
    vz: 0,
    sp: 0,
    act: null,
    block: false,
    hurt: 0,
    busy: 0,
    inv: 0,
    fightT: 0,
    item: null,
    stow: null,
    weapon: 'fist',
    hp: 100,
    st: 100,
    combo: 0,
    pickT: 0,
  });
  if (PL.person) {
    PL.person.st = 'idle';
    PL.person.up = undefined;
    PL.person.at = 0;
  }
  T('hands', () => {
    ITEMS.hold = ITEMS.hm = null;
    for (let i = ITEMS.list.length - 1; i >= 0; i--) if (!ITEMS.list[i].cell) ITEMS.list.splice(i, 1);
  });
  T('vehicles', () => {
    for (let i = VEHS.length - 1; i >= 0; i--) {
      const v = VEHS[i];
      if (v.pad || v.moor || (v.S && v.S.craft)) continue;
      if (v.park) v.park.live = false;
      v.gone = true;
      v.keep = false;
      VEHS.splice(i, 1);
    }
    for (const p of PARKED) p.taken = 0;
    WANTED.units.length = 0;
    gridVehicles();
  });
  T('people', () => {
    for (const t of TURF) t.men = [];
    for (let i = PEDS.length - 1; i >= 0; i--) {
      const p = PEDS[i];
      if (p.foe || p.cop || p.friend || p === FARE.p || p.life !== undefined || !p.keep) {
        p.gone = true;
        PEDS.splice(i, 1);
      }
    }
  });
  T('marks', () => {
    for (let i = MARK.list.length - 1; i >= 0; i--) {
      const m = MARK.list[i];
      if ('MXWJV₹'.includes(m.icon) || m.label === 'Checkpoint') MARK.list.splice(i, 1);
    }
    UI.way = UI.backTo = null;
  });
  for (const f of HOOK.reset) T('part', f);
  const t = (GAME.taxi = newVeh('taxi', -92.5, -178, 0.05, { ai: 'mine', keep: true, sign: 1, lights: 0.5 }));
  placeTaxiStart();
  VEHS.push(t);
  T('screen', () => {
    UI.setRoute(null);
    UI.obj('');
    UI.stars(0);
    UI.vehicle(null);
    UI.talking = null;
    UI.el.sub.classList.remove('on');
    for (const k of ['toast', 'ban', 'hint']) UI.el[k].classList.remove('on');
    UI.tt = UI.bT = UI.hT = 0;
    UI.sm = undefined;
    UI.lm = undefined;
  });
  finalPass.uniforms.uFade.value = 0;
  SV.safe = null;
  SV.due = '';
  SV.pend = '';
  SV.busy = false;
};
/* who plays, and where it is kept */
SV.begin = rec => {
  SV.told = {};
  SV.mark = '';
  SV.at = GAME.t;
  SV.auto_ = 0;
  SV.picT = 0;
  if (rec) {
    SV.slot = rec.slot;
    SV.life = rec.head.id || SV.sid;
    SV.played = (rec.head.c && rec.head.c.p) || 0;
    /* as it was when this evening began: two such copies, at least six hours apart, in case something goes wrong later on */ const z =
      SV.place(rec.slot).z[0];
    if (rec.kind !== 'z' && (!z || z.head.id !== rec.head.id || rec.head.t - z.head.t > 216e5))
      BOX.write(rec.slot, 'z', Object.assign({}, rec.head, { how: rec.head.how }), rec.body);
    SV.now.slot = SV.slot;
    SV.keep();
  } else {
    SV.slot =
      SV.want ||
      [1, 2, 3].find(i => {
        const p = SV.place(i);
        return !p.best && !p.bad.length;
      }) ||
      0;
    SV.life = Date.now().toString(36) + SV.sid.slice(0, 3);
    SV.played = 0;
    SV.carry = {};
    SV.lost = {};
    SV.failed = [];
  }
  SV.want = 0;
};
/* what was in a place is put aside, not thrown away, before a new game or another save goes there */
SV.retire = i => {
  const p = SV.place(i);
  if (p.best && !(p.z[0] && p.z[0].body === p.best.body)) BOX.write(i, 'z', Object.assign({}, p.best.head), p.best.body);
  BOX.wipe(i, ['a', 'm', 'pa', 'pm']);
};
{
  const sg = startGame;
  startGame = function (cont) {
    SV.init();
    let rec = cont ? SV.pick || SV.newest() : null;
    const data = rec ? SV.read(rec) : null;
    if (rec && (!data || data.newer)) {
      SV.note(tr(data ? 'This save was made by a newer version of the game' : 'This save could not be read'));
      SV.pick = null;
      return false;
    }
    if (cont && !data) cont = false;
    if (GAME.on) {
      SV.clear();
      GAME.on = false;
      if (!data) applySave({ v: SAVEV, money: 340, m: 0, x: {} });
    }
    SV.begin(rec);
    const pr = populateReset;
    if (data) populateReset = () => {};
    try {
      sg(!!data);
    } finally {
      populateReset = pr;
    }
    SV.pick = null;
    if (data) {
      TURF.forEach(t => {
        t.m.col = t.own ? [1.4, 0.95, 0.1] : t.rgb.map(v => v * 1.7 + 0.06);
      });
      SV.putBack(data);
      if (GAME.mission > 0) missionMarker();
      if (SV.failed.length)
        UI.hint(
          trf('Not everything could be read back: {l}. The rest is as you left it', { l: SV.failed.map(k => PARTN[k] || k).join(', ') }),
        );
    } else {
      TURF.forEach(t => {
        t.m.col = t.own ? [1.4, 0.95, 0.1] : t.rgb.map(v => v * 1.7 + 0.06);
      });
      UI.paintTurf();
    }
    SV.open = Date.now();
    return true;
  };
}
/* ---------- when it happens ---------- */
HOOK.sim.push(dt => {
  SV.played += dt;
  SV.track(dt);
  if (SV.picT > 0) SV.picT -= dt;
  if (SV.due && !SV.hold()) {
    const d = SV.due;
    if (d.startsWith('own:')) SV.own(d.slice(4));
    else SV.write('a', d);
  }
  /* every three quiet minutes, so a long walk is not lost */ if (
    !GAME.active &&
    !GAME.war &&
    !GAME.raid &&
    !WANTED.stars &&
    !(PL.fightT > 0) &&
    !FARE.st &&
    (SV.auto_ += dt) > 180
  ) {
    SV.auto_ = 0;
    SV.mark = '';
    SV.auto('auto');
  }
});
{
  const ut = UI.tick;
  UI.tick = function (dt) {
    ut.call(this, dt);
    if (SV.signT > 0) {
      SV.signT -= dt;
      const e = UI.el.sv;
      if (SV.signT <= 0) e.setAttribute('class', '');
      else if (SV.signT < 1.3 && e.getAttribute('class') === 'on') e.setAttribute('class', 'on ok');
    }
  };
}
{
  const pg = pauseGame;
  pauseGame = function (b) {
    const was = GAME.paused;
    pg(b);
    if (GAME.paused && !was) {
      if (GAME.t - SV.at > 12) {
        SV.mark = '';
        SV.auto('auto');
      }
      SV.status();
    }
    if (!GAME.paused && was) SCR.shut();
  };
}
/* the window closes: write now, or, in the middle of a fall or a scene, what was asked for last */
SV.quit = () => {
  if (!GAME.on || !SV.ready || !SV.slot || (GAME.t - SV.at < 0.5 && !SV.due)) return;
  if (!SV.hold()) {
    SV.mark = '';
    SV.write('a', 'auto');
  } else if (SV.pend) BOX.write(SV.slot, 'a', { t: Date.now(), how: 'auto', id: SV.life, sid: SV.sid, c: SV.card() }, SV.pend);
};
addEventListener('pagehide', () => SV.quit());
document.addEventListener &&
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) SV.quit();
  });
/* tea and saving belong together: a glass at any stall writes the player's own save */
{
  const fa = findAction;
  findAction = function () {
    fa();
    const a = GAME.act;
    if (!a || a.sv || !/^Cutting chai/.test(a.txt)) return;
    const f = a.fn;
    a.sv = 1;
    a.txt = 'Cutting chai and save  ·  ₹10';
    a.fn = () => {
      const m = PL.money;
      f();
      if (PL.money < m) SV.own('stall');
    };
  };
  const nh = napHere;
  napHere = function (h) {
    SV.nap = GAME.t || 0.01;
    nh(h);
  };
}
/* cash and other finds lie in the same spot every time a street is built: what has been taken stays taken for a day of the game */
const TAKEN = new Map();
{
  const idOf = t => t.k + ':' + Math.round(t.x * 4) + ':' + Math.round(t.z * 4),
    tk = take;
  take = function (t) {
    const id = t.cell ? idOf(t) : '';
    tk(t);
    if (id && !ITEMS.list.includes(t)) TAKEN.set(id, Math.round(SV.played));
    if (TAKEN.size > 400) TAKEN.delete(TAKEN.keys().next().value);
  };
  const si = stockItems;
  stockItems = function (x, z) {
    const n = ITEMS.cells.size;
    si(x, z);
    if (ITEMS.cells.size === n && !TAKEN.size) return;
    for (let i = ITEMS.list.length - 1; i >= 0; i--) {
      const t = ITEMS.list[i];
      if (!t.cell || t.sv) continue;
      t.sv = 1;
      const a = TAKEN.get(idOf(t));
      if (a !== undefined) {
        if (SV.played - a < 2880) ITEMS.list.splice(i, 1);
        else TAKEN.delete(idOf(t));
      }
    }
  };
}
HOOK.save.taken = {
  get: () => [...TAKEN],
  set: a => {
    TAKEN.clear();
    for (const q of Array.isArray(a) ? a : []) if (Array.isArray(q) && typeof q[0] === 'string') TAKEN.set(q[0], num_(q[1], 0, 1e9, 0));
  },
};

/* ---------- the screen with the three places, the title and the pause menu ---------- */
const HOWT = {
    auto: 'kept by itself',
    pause: 'saved by you',
    stall: 'saved at a tea stall',
    bed: 'saved after a sleep',
    file: 'from a file',
    old: 'from the earlier version of the game',
    window: 'from the other window',
  },
  /* the number of a place in the figures of the language in use */ DNUM = new Proxy([], {
    get: (q, i) => (uiLang() === 'en' ? String(i) : '०१२३'[i]),
  }),
  rs_ = v => '₹' + Math.round(v || 0).toLocaleString('en-IN'),
  two2 = v => String(v).padStart(2, '0');
SV.when = t => {
  const d = new Date(t),
    n = new Date(),
    hm = two2(d.getHours()) + ':' + two2(d.getMinutes()),
    s = (n - d) / 1000,
    day = q => new Date(q.getFullYear(), q.getMonth(), q.getDate()).getTime(),
    k = Math.round((day(n) - day(d)) / 864e5);
  return s < 50
    ? tr('just now')
    : s < 3300 && s > 0
      ? Math.round(s / 60) === 1
        ? tr('1 minute ago')
        : trf('{n} minutes ago', { n: Math.round(s / 60) })
      : k === 0
        ? trf('today {t}', { t: hm })
        : k === 1
          ? trf('yesterday {t}', { t: hm })
          : d.getDate() + ' ' + MON[uiLang()][d.getMonth()] + (d.getFullYear() !== n.getFullYear() ? ' ' + d.getFullYear() : '') + ' ' + hm;
};
const MON = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  hi: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'],
  mr: ['जानेवारी', 'फेब्रुवारी', 'मार्च', 'एप्रिल', 'मे', 'जून', 'जुलै', 'ऑगस्ट', 'सप्टेंबर', 'ऑक्टोबर', 'नोव्हेंबर', 'डिसेंबर'],
};
const hClock = h => {
    const m = Math.floor((h || 0) * 12) * 5;
    return two2(Math.floor(m / 60) % 24) + ':' + two2(m % 60);
  },
  played_ = s =>
    s < 90
      ? tr('just begun')
      : s < 3600
        ? trf('{n} minutes played', { n: Math.round(s / 60) })
        : trf('{h} h {m} min played', { h: Math.floor(s / 3600), m: Math.floor((s % 3600) / 60) });
/* the name of the place in the letters of the language in use */ const placeN = c =>
    uiLang() === 'en' ? c.pl || 'Mumbai' : c.dv || c.pl || 'मुंबई',
  /* a mission of the campaign has its name in both languages, the older ones share one */ taskN = q => {
    if (uiLang() === 'en') return q;
    const m = STORY.concat(CAMP.C).find(m => m.title === q),
      t = m && m.id ? tr(q) : q;
    return t !== q ? t : (m && m.dev) || q;
  },
  howN = r => tr(HOWT[r.head.how] || 'saved');
SV.line = r => {
  const c = r.head.c || {};
  return `${placeN(c)}, ${hClock(c.h)}  ·  ${rs_(c.m)}  ·  ${c.q ? trf('next: {q}', { q: taskN(c.q) }) : tr('the whole story told')}`;
};
SV.note = (t, ok) => {
  SV.msg = t || '';
  SV.msgOk = !!ok;
  const e = $('svnote');
  e.hidden = !t;
  e.textContent = t || '';
  e.classList.toggle('ok', !!ok);
  if (t && !$('saves').classList.contains('on')) SV.show(true);
};
SV.title = () => {
  const r = SV.newest(),
    any = r || SV.places.some(p => p.bad.length || p.z.length) || SV.leg || SV.bad.length;
  $('cont').hidden = !r;
  $('start').hidden = !!r;
  $('newg').hidden = !r;
  $('svopen').hidden = !any;
  $('conti').textContent = r ? SV.line(r) + '  ·  ' + SV.when(r.head.t) : '';
  $('warnt').textContent =
    SV.places.some(p => p.bad.length) || SV.bad.length
      ? tr('One of the saved copies is damaged. Look under Saved games.')
      : BOX.mode === 'off'
        ? tr('This browser does not let the game keep saves. You can still write your progress to a file from the pause menu.')
        : BOX.mode === 'full'
          ? tr('The browser has no room left for new saves. Look under Saved games.')
          : '';
};
/* under the buttons of the pause menu: where and when, or what is wrong */
SV.status = () => {
  const e = $('svst');
  if (!e) return;
  const bad = BOX.mode !== 'ok' || !SV.slot;
  e.className = bad ? 'bad' : '';
  if (bad) fileReady();
  if (!bad) {
    const p = SV.place(SV.slot),
      r = p.best;
    e.textContent = r
      ? `${trf('Place {n}', { n: DNUM[SV.slot] })}  ·  ${howN(r)} ${SV.when(r.head.t)}`
      : trf('Place {n}  ·  not saved yet', { n: DNUM[SV.slot] });
    return;
  }
  e.innerHTML = '<span></span> <button class="go alt" style="font-size:15px;padding:7px 14px 5px;margin-left:10px"></button>';
  e.firstChild.textContent = tr(
    !SV.slot
      ? 'This game has no place yet. Choose one under Saved games.'
      : BOX.mode === 'full'
        ? 'The browser has no room left. The last good save is still there, but new progress lives only until you close the window.'
        : 'This browser does not let the game keep saves. Your progress lives only until you close the window.',
  );
  const b = e.querySelector('button');
  b.textContent = tr('Save file');
  b.hidden = !SV.slot && BOX.mode === 'ok';
  b.addEventListener('click', () => SV.toFile(SV.nowText()));
};
SV.nowText = () => {
  const body = SV.text();
  return BOX.pack({ n: 1, s: SV.slot, k: 'm', t: Date.now(), how: 'file', id: SV.life, sid: SV.sid, c: SV.card() }, body);
};
SV.show = quiet => {
  fileReady();
  SV.scan();
  if (!quiet) {
    SV.msg = '';
    SV.msgOk = false;
  }
  if (!SV.hand && SV.leg) SV.hand = { legacy: 1, u: SV.leg.u };
  SV.paint();
  if (!$('saves').classList.contains('on'))
    SCR.open('saves', {
      back: () => {
        SV.hand = null;
        SV.msg = '';
        if (!GAME.on) SV.title();
        else SV.status();
      },
    });
  else SCR.first();
};
SV.paint = () => {
  const box = $('slots'),
    H = SV.hand;
  box.innerHTML = '';
  SV.places.forEach(p => box.appendChild(SV.cardOf(p)));
  let t = SV.msg,
    ok = SV.msgOk;
  if (!t && H) {
    t =
      H === 'new'
        ? tr('Choose a place for the new game. What is there now is put aside and can be brought back.')
        : trf(
            H.legacy
              ? 'Choose a place for the progress from the earlier version of the game: {l}'
              : 'Choose a place for the save from the file: {l}',
            { l: SV.line({ head: { c: SV.card(H.u) } }) },
          );
    ok = true;
  }
  if (!t && SV.bad.length)
    t = tr('The save of the earlier version of the game is damaged and could not be brought over. Its text is kept in this browser.');
  if (!t && BOX.mode !== 'ok')
    t = tr(
      BOX.mode === 'full'
        ? 'The browser has no room left for new saves. Free some room, or write your progress to a file.'
        : 'This browser does not let the game keep saves. Write your progress to a file before you close the window.',
    );
  const e = $('svnote');
  e.hidden = !t;
  e.textContent = t || '';
  e.classList.toggle('ok', !!ok);
};
SV.cardOf = p => {
  const d = document.createElement('div'),
    r = p.best,
    run = GAME.on,
    here = run && SV.slot === p.i,
    H = SV.hand,
    btn = (t, f, c = 'sm') => {
      const b = document.createElement('button');
      b.textContent = tr(t);
      b.className = c;
      b.addEventListener('click', f);
      return b;
    },
    el = (g, t, c) => {
      const e = document.createElement(g);
      if (c) e.className = c;
      if (t !== undefined) e.textContent = t;
      return e;
    },
    bd = el('div', undefined, 'bd'),
    bt = el('div', undefined, 'bt');
  d.className = 'slot' + (here ? ' now' : '') + (r ? '' : ' no_');
  if (SV.flip === p.i && (p.all.length || p.z.length)) {
    d.classList.remove('no_');
    bd.appendChild(el('h3', trf('Other versions of place {n}', { n: DNUM[p.i] })));
    bd.appendChild(
      el('p', tr('The game keeps the save before the last, your own saves, and how things stood when you last sat down to play.'), 'w'),
    );
    const L = el('div', undefined, 'old');
    for (const q of [...p.all, ...p.z]) {
      const b = el('button'),
        c = q.head.c || {};
      b.innerHTML = '<span></span><b></b><small></small>';
      b.children[0].textContent = `${placeN(c)}, ${hClock(c.h)}`;
      b.children[1].textContent = rs_(c.m);
      b.children[2].textContent = `${q.kind === 'z' ? tr('when you sat down to play') : howN(q)}, ${SV.when(q.head.t)}  ·  ${c.q ? trf('next: {q}', { q: taskN(c.q) }) : tr('story told')}`;
      b.addEventListener('click', () => SV.play(q, true));
      L.appendChild(b);
    }
    bd.appendChild(L);
    bt.appendChild(
      btn(
        'Back',
        () => {
          SV.flip = 0;
          SV.paint();
          SCR.first();
        },
        'go alt',
      ),
    );
    bd.appendChild(bt);
    d.appendChild(bd);
    return d;
  }
  const no = el('div', DNUM[p.i], 'no');
  if (!r) {
    d.appendChild(no);
    if (p.bad.length) {
      bd.appendChild(el('h3', tr('Damaged')));
      bd.appendChild(
        el(
          'p',
          tr('This place holds a save that cannot be read any more. It is left as it is.') +
            (p.z.length ? ' ' + tr('An older copy is whole.') : ''),
        ),
      );
      if (p.z.length) bt.appendChild(btn('Use the older copy', () => SV.back(p), 'go'));
      bt.appendChild(
        btn('Clear this place', () =>
          SCR.ask(
            {
              h: trf('Clear place {n}?', { n: DNUM[p.i] }),
              p: tr('The damaged save is put aside in the browser. The place is free again.'),
              yes: 'Clear it',
              no: 'Leave it',
              danger: 1,
            },
            () => {
              BOX.wipe(p.i, ['a', 'm', 'pa', 'pm']);
              SV.show();
            },
          ),
        ),
      );
    } else {
      bd.appendChild(el('h3', tr('Empty')));
      bd.appendChild(
        el(
          'p',
          p.z.length ? trf('A game that was here can be brought back: {l}', { l: SV.line(p.z[0]) }) : tr('A free place for another life.'),
          'w',
        ),
      );
      if (H && H !== 'new') bt.appendChild(btn('Put it here', () => SV.putHand(p.i), 'go'));
      else {
        if (run) bt.appendChild(btn('Save here', () => SV.saveTo(p.i), 'go'));
        bt.appendChild(btn('New game here', () => SV.fresh(p.i), run ? 'sm' : 'go'));
        if (p.z.length) {
          bt.appendChild(btn('Bring it back', () => SV.back(p)));
          bt.appendChild(
            btn('Forget it', () =>
              SCR.ask(
                {
                  h: tr('Forget it for good?'),
                  p: tr('Then nobody can bring that game back.'),
                  yes: 'Forget it',
                  no: 'Keep it',
                  danger: 1,
                },
                () => {
                  BOX.wipe(p.i, ['z']);
                  BOX.del(BOX.base + p.i + '.x');
                  SV.show();
                },
              ),
            ),
          );
        }
      }
    }
    bd.appendChild(bt);
    d.appendChild(bd);
    return d;
  }
  const c = r.head.c || {},
    pic = el('div', undefined, 'pic'),
    u = BOX.get(BOX.base + p.i + '.p' + r.kind);
  if (typeof u === 'string' && u.startsWith('data:image/jpeg')) {
    const im = el('img');
    im.alt = '';
    im.src = u;
    pic.appendChild(im);
  } else {
    const q = el('canvas');
    SV.mapPic(q, c.x || 0, c.z || 0);
    pic.appendChild(q);
  }
  pic.appendChild(no);
  if (here) pic.appendChild(el('div', tr('This game'), 'tag'));
  else if (p.fresh || r.head.how === 'old') pic.appendChild(el('div', tr('Brought over'), 'tag'));
  d.appendChild(pic);
  bd.appendChild(el('h3', placeN(c)));
  bd.appendChild(
    el(
      'div',
      uiLang() === 'en' ? (c.dv || '') + (c.ar && c.ar !== c.pl ? '  ·  ' + c.ar : '') : c.ar && c.ar !== c.pl ? areaN(c.ar) : ' ',
      'dv',
    ),
  );
  const nb = el('div', undefined, 'nb');
  nb.appendChild(el('b', rs_(c.m)));
  nb.appendChild(el('span', hClock(c.h)));
  bd.appendChild(nb);
  bd.appendChild(
    el(
      'p',
      c.q
        ? trf('Next: {q}  ·  {i} of {n} missions, {c} of 6 corners', { q: taskN(c.q), i: c.i, n: c.n, c: c.c || 0 })
        : trf('Story told  ·  {c} of 6 corners', { c: c.c || 0 }),
    ),
  );
  bd.appendChild(el('p', `${played_(c.p || 0)}  ·  ${howN(r)} ${SV.when(r.head.t)}`, 'w'));
  if (p.bad.length)
    bd.appendChild(el('p', trf('One copy of this game is damaged. This one, from {t}, is whole.', { t: SV.when(r.head.t) }), 'er'));
  if (H && H !== 'new') bt.appendChild(btn('Put it here instead', () => SV.putHand(p.i), 'go alt'));
  else if (H === 'new') bt.appendChild(btn('Start here instead', () => SV.fresh(p.i), 'go alt'));
  else {
    if (run) bt.appendChild(btn('Save here', () => SV.saveTo(p.i), here ? 'go' : 'go alt'));
    bt.appendChild(btn(run ? 'Load' : 'Play', () => SV.play(r), run ? 'go alt' : 'go'));
    if (p.all.length > 1 || p.z.length)
      bt.appendChild(
        btn('Other versions', () => {
          SV.flip = p.i;
          SV.paint();
          SCR.first(d.querySelector && $('slots').children[p.i - 1].querySelector('button'));
        }),
      );
    bt.appendChild(btn('Save file', () => SV.toFile(BOX.get(r.key))));
    if (!here)
      bt.appendChild(
        btn('Take away', () =>
          SCR.ask(
            {
              h: tr('Take this game away?'),
              p: trf('{l}. A copy stays behind, so it can be brought back.', { l: SV.line(r) }),
              yes: 'Take it away',
              no: 'Leave it',
              danger: 1,
            },
            () => {
              SV.retire(p.i);
              SV.show();
            },
          ),
        ),
      );
  }
  bd.appendChild(bt);
  d.appendChild(bd);
  return d;
};
/* a piece of the city map with a pin where he stands */
SV.mapPic = (c, x, z) => {
  c.width = 400;
  c.height = 178;
  const g = c.getContext('2d'),
    k = 0.82;
  try {
    g.setTransform(k, 0, 0, k, 200 - x * k, 96 - z * k);
    paintMap(g, x - 250, z - 122, x + 250, z + 112, k);
    g.setTransform(1, 0, 0, 1, 0, 0);
    UI.icon(g, 200, 96, 'W', COLR.way, 1.5);
  } catch (e) {}
};
/* go on from a save */
SV.play = (r, older) => {
  const go = () =>
    SV.behind((r.head.c && r.head.c.pl) || 'मुंबई', trf('Place {n}', { n: DNUM[r.slot] }) + '  ·  ' + SV.when(r.head.t), () => {
      SV.pick = r;
      if (GAME.paused) pauseGame(false);
      SCR.shut();
      SV.flip = 0;
      SV.hand = null;
      startGame(true);
    });
  if (!GAME.on) {
    go();
    return;
  }
  const same = r.slot === SV.slot;
  SCR.ask(
    {
      h: same
        ? tr(older ? 'Go back to this version?' : 'Go back to the last save?')
        : trf('Leave this game and play place {n}?', { n: DNUM[r.slot] }),
      p:
        SV.line(r) +
        ', ' +
        SV.when(r.head.t) +
        '. ' +
        (same
          ? tr('What happened after it is undone.')
          : SV.slot
            ? trf('This game waits for you in place {n}.', { n: DNUM[SV.slot] })
            : tr('This game has no place and will be lost.')),
      yes: 'Load it',
      no: 'Stay here',
      danger: !same && !SV.slot,
    },
    go,
  );
};
/* a curtain for the second or two that a whole city needs */
SV.behind = (a, b, f) => {
  const e = $('cover'),
    k = e.querySelectorAll('b,span');
  k[0].textContent = a;
  k[1].textContent = b;
  e.classList.add('on');
  setTimeout(() => {
    try {
      f();
    } catch (x) {
      console.error(x);
      showError('Loading went wrong: ' + (x && x.message));
    }
    setTimeout(() => e.classList.remove('on'), 120);
  }, 60);
};
SV.saveTo = i => {
  const p = SV.place(i),
    go = () => {
      if (p.best && p.best.head.id !== SV.life) SV.retire(i);
      if (!SV.slot) {
        SV.slot = i;
        SV.now.slot = i;
        SV.keep();
      }
      const why = SV.hold();
      if (why) {
        SV.note(
          tr(
            'Not at this moment: first ' +
              ({
                fade: 'let the scene end',
                sea: 'get out of the water',
                fall: 'get up',
                air: 'land',
                scene: 'let the scene end',
                deal: 'finish the deal',
                photo: 'put the camera away',
              }[why] || 'finish what is going on'),
          ),
        );
        return;
      }
      const ok = SV.write('m', 'pause', i);
      SV.scan();
      SV.note(ok ? trf('Saved in place {n}', { n: DNUM[i] }) : tr('The browser did not take it. Use Save file instead'), ok);
      SV.paint();
      SCR.first();
    };
  if (p.best && p.best.head.id !== SV.life)
    SCR.ask(
      {
        h: trf('Another game is in place {n}', { n: DNUM[i] }),
        p: trf('{l}. It is put aside when you save here.', { l: SV.line(p.best) }),
        yes: 'Save here',
        no: 'Leave it',
        danger: 1,
      },
      go,
    );
  else go();
};
SV.fresh = i => {
  const p = SV.place(i),
    go = () => {
      if (p.best || p.bad.length) SV.retire(i);
      SV.behind('बोहनी', trf('A new game in place {n}', { n: DNUM[i] }), () => {
        SV.hand = null;
        SV.want = i;
        if (GAME.paused) pauseGame(false);
        SCR.shut();
        startGame(false);
      });
    };
  if (p.best)
    SCR.ask(
      {
        h: trf('Begin again in place {n}?', { n: DNUM[i] }),
        p: trf('{l}. That game is put aside; it can be brought back until the new one has been taken away too.', { l: SV.line(p.best) }),
        yes: 'Begin again',
        no: 'Leave it',
        danger: 1,
      },
      go,
    );
  else if (GAME.on)
    SCR.ask(
      {
        h: tr('Begin a new game?'),
        p: SV.slot ? trf('This one waits for you in place {n}.', { n: DNUM[SV.slot] }) : tr('This one has no place and will be lost.'),
        yes: 'Begin',
        no: 'Stay here',
      },
      go,
    );
  else go();
};
SV.newGame = () => {
  const f = SV.scan().find(p => !p.best && !p.bad.length);
  if (f) SV.fresh(f.i);
  else {
    SV.hand = 'new';
    SV.show();
  }
};
SV.back = p => {
  const z = p.z[0];
  BOX.wipe(p.i, ['a', 'm']);
  const r = BOX.write(p.i, 'm', Object.assign({}, z.head, { t: Date.now() }), z.body);
  SV.show(true);
  SV.note(tr(r.ok ? 'Brought back' : 'The browser did not take it'), r.ok);
};
/* ---------- out to a file and back in: a text that can also be copied ---------- */
/* A file for the player: saved games and photos. Inside claude.ai a page cannot download anything by itself, it offers the file to the viewer, who may say no;
   the single HTML file opened from a disk uses an ordinary link. fileReady() is called when a screen with such a button opens, never at the start: the answer can take a minute */
const FILES = { p: null, ns: undefined };
function fileReady() {
  if (FILES.p || !window.claude || typeof window.claude.use !== 'function') return FILES.p;
  FILES.p = Promise.resolve()
    .then(() => window.claude.use('downloads'))
    .then(
      d => (FILES.ns = d || null),
      () => (FILES.ns = null),
    );
  return FILES.p;
}
/* call it straight from the click. Answers: saved; link (given to the browser, which does not tell what became of it); no (the player said no); wait (one at a time); cannot */
async function saveFile(name, blob) {
  if (fileReady() && FILES.ns === undefined) await Promise.race([FILES.p, new Promise(r => setTimeout(r, 2500))]);
  const d = FILES.ns;
  if (d)
    try {
      await d.save({ filename: name, data: blob });
      return 'saved';
    } catch (e) {
      const c = e && e.code;
      if (c === 'declined') return 'no';
      if (c === 'rate_limited') return 'wait';
      console.info('file ' + name + ' not saved: ' + (c || (e && e.message)));
      return 'cannot';
    }
  try {
    const u = URL.createObjectURL(blob),
      a = document.createElement('a');
    a.href = u;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 9000);
    return 'link';
  } catch (e) {
    return 'cannot';
  }
}
savePic = function (c) {
  c.toBlob(
    b => {
      if (!b) return;
      saveFile('mumbai-' + Date.now() + '.jpg', b).then(r =>
        UI.toast(
          {
            saved: 'Picture saved to your downloads',
            link: 'Picture saved to your downloads',
            no: 'Picture not saved',
            wait: 'One file at a time. Try again in a moment',
          }[r] || 'This window cannot save pictures',
        ),
      );
    },
    'image/jpeg',
    0.92,
  );
};
HOOK.sim.push(() => {
  if (PCAM.on && !FILES.p) fileReady();
});
SV.toFile = txt => {
  if (!txt) return;
  const d = new Date(),
    n = `mumbai-dreams-${d.getFullYear()}-${two2(d.getMonth() + 1)}-${two2(d.getDate())}-${two2(d.getHours())}${two2(d.getMinutes())}.txt`,
    x = $('svtx'),
    send = () => {
      x.hidden = true;
      $('svtp').textContent = tr('One moment');
      saveFile(n, new Blob([txt], { type: 'text/plain' })).then(r => {
        $('svtp').textContent = trf(
          {
            saved: 'The file {n} has been saved. You can also copy this text and keep it somewhere safe: it is the whole save.',
            link: 'The file {n} should be in your downloads. If your browser did not allow it, copy this text and keep it somewhere safe: it is the whole save.',
            no: 'The file was not saved. You can still copy this text and keep it somewhere safe: it is the whole save.',
            wait: 'Another file is still waiting for an answer. Try again in a moment, or copy this text: it is the whole save.',
          }[r] || 'This window cannot save files. Copy this text and keep it somewhere safe: it is the whole save.',
          { n },
        );
        x.hidden = r !== 'no' && r !== 'wait';
        SV.sent = r;
      });
    };
  $('svth').textContent = tr('Your save as a file');
  const t = $('svta');
  t.value = txt;
  t.readOnly = true;
  const y = $('svty');
  y.textContent = tr('Copy the text');
  y.onclick = () => {
    t.focus();
    t.select && t.select();
    const ok = () => {
      y.textContent = tr('Copied');
    };
    try {
      if (navigator.clipboard)
        navigator.clipboard.writeText(txt).then(ok, () => {
          if (document.execCommand('copy')) ok();
        });
      else if (document.execCommand('copy')) ok();
    } catch (e) {}
  };
  x.textContent = tr('Save file');
  x.onclick = send;
  send();
  SCR.open('svtext', { sel: '#svty' });
};
SV.askFile = () => {
  $('svth').textContent = tr('Load a save file');
  $('svtp').textContent = tr('Choose the file, or paste the text of a save here.');
  const t = $('svta');
  t.value = '';
  t.readOnly = false;
  const x = $('svtx');
  x.textContent = tr('Choose a file');
  x.hidden = false;
  x.onclick = () => {
    const i = document.createElement('input');
    i.type = 'file';
    i.accept = '.txt,.json,text/plain';
    i.addEventListener('change', () => {
      const f = i.files && i.files[0];
      if (!f) return;
      if (f.size > 4e6) {
        $('svtp').textContent = tr('That file is far too big to be a save.');
        return;
      }
      f.text().then(s => SV.fromText(s));
    });
    i.click();
  };
  const y = $('svty');
  y.textContent = tr('Use this text');
  y.onclick = () => SV.fromText(t.value);
  SCR.open('svtext', { sel: '#svtx' });
};
/* a text from outside is looked at closely before anything is done with it */
SV.parse = txt => {
  txt = String(txt || '')
    .replace(/^\ufeff/, '')
    .trim()
    .replace(/\r\n/g, '\n');
  const r = BOX.open(txt);
  let s = null;
  if (r.ok) s = r.body;
  else if (txt[0] === '{') s = txt;
  if (!s) return { why: r.why };
  const safe = v =>
    typeof v === 'string'
      ? v.replace(/[<>]/g, '').slice(0, 2000)
      : Array.isArray(v)
        ? v.slice(0, 5000).map(safe)
        : isObj(v)
          ? Object.fromEntries(
              Object.entries(v)
                .filter(([k]) => k !== '__proto__')
                .map(([k, q]) => [k, safe(q)]),
            )
          : v;
  let o = null;
  try {
    o = safe(JSON.parse(s));
  } catch (e) {
    return { why: 'body' };
  }
  const u = SV.upgrade(o);
  if (!u) return { why: 'body' };
  if (u.newer) return { why: 'newer' };
  if (!u.id) u.id = 'file' + BOX.sum(txt);
  return { u, head: r.head };
};
SV.fromText = txt => {
  const q = SV.parse(txt);
  if (!q.u) {
    $('svtp').textContent = tr(
      q.why === 'newer'
        ? 'This save was made by a newer version of the game.'
        : q.why === 'cut'
          ? 'A part of the text is missing at the end. Copy all of it.'
          : 'This is not a whole save of Mumbai Dreams. Nothing was changed.',
    );
    return false;
  }
  SCR.close('svtext');
  SV.hand = { u: q.u };
  SV.show();
  return true;
};
SV.putHand = i => {
  const H = SV.hand;
  if (!H || !H.u) return;
  const p = SV.place(i),
    go = () => {
      if (p.best) SV.retire(i);
      const r = BOX.write(
        i,
        'm',
        { t: Date.now(), how: H.legacy ? 'old' : 'file', id: H.u.id, sid: SV.sid, c: SV.card(H.u) },
        JSON.stringify(H.u),
      );
      if (H.legacy && r.ok) {
        SV.now.leg = SV.leg.k;
        SV.leg = null;
        SV.keep();
      }
      if (GAME.on && SV.slot === i) SV.slot = 0;
      SV.hand = null;
      SV.scan();
      SV.note(r.ok ? trf('It is in place {n}', { n: DNUM[i] }) : tr('The browser did not take it'), r.ok);
      SV.paint();
      SCR.first();
    };
  if (p.best)
    SCR.ask(
      {
        h: trf('Another game is in place {n}', { n: DNUM[i] }),
        p: trf('{l}. It is put aside.', { l: SV.line(p.best) }),
        yes: 'Put it here',
        no: 'Leave it',
        danger: 1,
      },
      go,
    );
  else go();
};
{
  const on = (id, f) => {
    const e = $(id);
    if (e) e.addEventListener('click', f);
  };
  on('newg', () => SV.newGame());
  on('svopen', () => SV.show());
  on('svopen2', () => SV.show());
  on('svback', () => SCR.close('saves'));
  on('svload', () => SV.askFile());
  on('svtn', () => SCR.close('svtext'));
  on('save', () => {
    if (!SV.slot) {
      SV.show();
      return;
    }
    const why = SV.hold();
    if (why) {
      SV.due = 'own:pause';
      const e = $('svst');
      e.className = '';
      e.textContent = tr('It is written as soon as this moment is over');
      return;
    }
    SV.write('m', 'pause');
    SV.status();
  });
}
