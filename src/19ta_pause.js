/* ============================================================
   19ta  PAUSE: the game stands still, and the menu lies over it like the title of a film: the place in great letters, a list, one card.
        PAU.open() fills everything from the state of the game, PAU.pick(i) chooses a line, PAU.nav takes keys and controller (SCR asks for it).
        PAU.map(canvas, view) draws true streets, dark and calm, where only the way and he himself have a colour.
        PAU.home() leads back to the main menu without loading the page again.
        Page and styles: index.tpl.html (#pause). A button that another file puts into "#pause .row" moves to the row at the foot by itself
   ============================================================ */
const PAU = { i: 0, big: 0, L: [], at: [], u: 1, mx: 64, el: {}, now: '', rep: 0, held: 0, road: null, n: 0, back: -1 };

/* ---------- 1  what is true at this moment ---------- */
/* the sky in two words */
PAU.sky = () => {
  const h = DAY.h,
    r = WX.rain;
  if (typeof RAIL !== 'undefined' && RAIL.ug) return 'Under the city';
  if (r > 0.62) return 'Heavy rain';
  if (r > 0.28) return 'Rain';
  if (r > 0.04) return 'Light rain';
  if (PAU.wet && GAME.t - PAU.wet < 300) return 'After the rain';
  if (WX.cover > 0.6) return 'Clouds';
  return h < 5 || h >= 19.4 ? 'Clear night' : h < 7.5 ? 'Early morning' : h < 16.8 ? 'Clear sky' : 'Evening sun';
};
HOOK.sim.push(() => {
  if (WX.rain > 0.05) PAU.wet = GAME.t;
});
/* a goal is written for the screen: keys and double spaces do not belong in a menu */
PAU.plain = t =>
  tr(String(t || ''))
    .replace(/\{\w+\}/g, '')
    .replace(/ {3,}/g, '  ')
    .trim();
/* what he is doing, or what comes next: { t: title, s: one sentence, to: where, own: his own mark } */
PAU.task = () => {
  const A = GAME.active && GAME.active.run ? GAME.active : null,
    goal = PAU.plain(UI.ot);
  if (A) return { t: taskN(A.title), s: goal || tr(A.brief || ''), to: UI.routeFor, run: 1 };
  if (UI.way && UI.routeFor === UI.way) {
    const l = UI.way.label;
    return { t: l && l !== 'Waypoint' ? tr(l) : tr('Your mark'), s: goal, to: UI.way, run: 1 };
  }
  if (goal && UI.routeFor) return { t: goal.split('  ·  ')[0], s: goal.split('  ·  ').slice(1).join('  ·  '), to: UI.routeFor, run: 1 };
  const j = nextJob(),
    m = storyAt().q;
  if (j) return { t: j.i < 0 ? tr(j.title) : taskN(j.title), s: tr((j.i !== -1 && m && m.brief) || ''), to: j.m };
  if (m) return { t: taskN(m.title), s: tr(m.brief || ''), to: null };
  return { t: tr('The whole story told'), s: tr('Nobody is waiting. The city is yours.'), to: null, end: 1 };
};
/* the way there: the line he follows already, from where he stands, or a new one */
PAU.way = to => {
  if (!to) return null;
  const R = UI.route;
  if (R && R.pts && R.pts.length > 3 && !R.sky && UI.routeFor === to) {
    const k = R.k || 0,
      f = R.f || 0,
      p = R.pts,
      P = [p[k * 2] + (p[k * 2 + 2] - p[k * 2]) * f, p[k * 2 + 1] + (p[k * 2 + 3] - p[k * 2 + 1]) * f];
    /* only while he is still on it: after a fade or a leap the line belongs to another place */ if (hyp(P[0] - PL.x, P[1] - PL.z) < 60) {
      for (let i = k * 2 + 2; i < p.length; i++) P.push(p[i]);
      return { P, len: Math.max(0, R.len - (R.at || 0)) };
    }
  }
  const v = PL.on,
    F = v && v.S && v.S.craft ? null : WAY.find(PL.x, PL.z, to.x, to.z, { foot: !v, yaw: v ? v.yaw : undefined, v: v ? Math.abs(v.v) : 0 });
  return F ? { P: Array.from(F.pts), len: F.len } : { P: null, len: hyp(to.x - PL.x, to.z - PL.z) };
};
/* under "Save game": where and when, or what is wrong. SV.status writes the same sentence for everybody */
PAU.save = () => {
  const e = $('svst'),
    bad = BOX.mode !== 'ok' || !SV.slot;
  $('psave').textContent = bad ? tr(SV.slot ? 'Keep your progress in a file' : 'Choose a place for this game') : e.textContent;
};
PAU.fill = () => {
  const w = UI.where(PL.x, PL.z, PL.y) || {},
    own = TURF.filter(t => t.own).length,
    T = (PAU.job = PAU.task());
  PAU.road = PAU.way(T.to);
  $('parea').textContent = areaN(w.area || '') || tr('Mumbai');
  $('pline').textContent = [w.n && w.n !== w.area ? nameN(w.n, w.dev)[0] : '', clockText(), tr(PAU.sky())].filter(Boolean).join('  ·  ');
  $('pcash').textContent = rs_(PL.money);
  $('pcount').textContent = [trf('{i} of {n} missions', storyAt()), trf('{c} of 6 corners', { c: own })].join('  ·  ');
  $('pnext').textContent = [T.run || T.end ? T.t : trf('Next: {q}', { q: T.t }), PAU.road ? wayDist(PAU.road.len) : '']
    .filter(Boolean)
    .join('  ·  ');
  PAU.save();
};

/* ---------- 2  true streets on a small sheet. view: { x, z, k: units a metre, W, H, P: the way, to, yaw } ---------- */
const CALM = {
  sea: '#0c192b',
  land: '#141a2b',
  block: '#1d2438',
  park: '#1a2a33',
  rail: '#34405c',
  way: '#ffb62e',
  /* colour and width of the seven classes of street, widest first; the last two are quays and the bridge over the sea */
  road: ['#6d7a9d', '#5b688a', '#4a5675', '#3b4664', '#343e59', '#3f4a68', '#7d8ab0'],
  wide: [5.4, 4.2, 3, 2, 1.6, 1.8, 4.6],
};
PAU.map = (cv, v) => {
  const r = Math.min(devicePixelRatio || 1, 2.5),
    W = (cv.width = Math.round((cv.offsetWidth || 400) * r)),
    H = (cv.height = Math.round((cv.offsetHeight || 240) * r)),
    g = cv.getContext('2d'),
    s = W / v.W,
    k = v.k * s,
    x0 = v.x - W / 2 / k,
    z0 = v.z - H / 2 / k,
    x1 = v.x + W / 2 / k,
    z1 = v.z + H / 2 / k,
    thin = clamp(Math.sqrt(v.k / 0.235), 0.5, 1.5) * s,
    line = (P, p) => {
      P.moveTo((p[0] - x0) * k, (p[1] - z0) * k);
      for (let i = 2; i < p.length; i += 2) P.lineTo((p[i] - x0) * k, (p[i + 1] - z0) * k);
    },
    ring = (P, p) => {
      line(P, p);
      P.closePath();
    };
  g.fillStyle = CALM.sea;
  g.fillRect(0, 0, W, H);
  g.lineJoin = g.lineCap = 'round';
  const land = new PathC();
  ring(land, MAP.land);
  g.fillStyle = CALM.land;
  g.fill(land);
  const A = new PathC(),
    B = new PathC();
  for (let i = 0; i < MAP.blocks.length; i++) {
    const b = blockBox[i];
    if (b[2] < x0 || b[0] > x1 || b[3] < z0 || b[1] > z1) continue;
    ring(PARKLAY[MAP.btype[i]] ? B : A, MAP.blocks[i]);
  }
  g.fillStyle = CALM.block;
  g.fill(A);
  g.fillStyle = CALM.park;
  g.fill(B);
  const T = new PathC();
  for (const p of MAP.rails) line(T, p);
  g.strokeStyle = CALM.rail;
  g.lineWidth = Math.max(1, 1.2 * thin);
  g.stroke(T);
  const G = CALM.road.map(() => new PathC());
  for (const e of MAP.edges) {
    const p = e.p,
      n = p.length;
    let a = 1e9,
      b = -1e9,
      c = 1e9,
      d = -1e9;
    for (let i = 0; i < n; i += 2) {
      a = Math.min(a, p[i]);
      b = Math.max(b, p[i]);
      c = Math.min(c, p[i + 1]);
      d = Math.max(d, p[i + 1]);
    }
    if (b < x0 || a > x1 || d < z0 || c > z1) continue;
    line(G[e.cls] || G[4], p);
  }
  for (const c of [5, 4, 3, 2, 1, 0, 6]) {
    g.strokeStyle = CALM.road[c];
    g.lineWidth = Math.max(0.8, CALM.wide[c] * thin);
    g.stroke(G[c]);
  }
  if (v.P) {
    const P = new PathC();
    line(P, v.P);
    g.strokeStyle = 'rgba(9,11,24,.62)';
    g.lineWidth = 8.5 * s;
    g.stroke(P);
    g.strokeStyle = CALM.way;
    g.lineWidth = 4.6 * s;
    g.stroke(P);
  }
  const dot = (x, y, a, c, f) => {
    g.beginPath();
    g.arc(x, y, a * s, 0, TAU);
    g.fillStyle = c;
    if (f) g.fill();
    else {
      g.strokeStyle = c;
      g.lineWidth = 3 * s;
      g.stroke();
    }
  };
  if (v.to) {
    const x = (v.to.x - x0) * k,
      y = (v.to.z - z0) * k;
    dot(x, y, 9, 'rgba(9,11,24,.7)', 1);
    dot(x, y, 6.5, CALM.way);
  }
  /* he himself: north is up, the arrow shows where he looks */
  const x = (PL.x - x0) * k,
    y = (PL.z - z0) * k;
  dot(x, y, 15, 'rgba(255,255,255,.16)', 1);
  g.save();
  g.translate(x, y);
  g.rotate(PI - v.yaw);
  g.scale(s, s);
  g.fillStyle = '#fff';
  g.beginPath();
  g.moveTo(0, -11);
  g.lineTo(8.2, 9);
  g.lineTo(0, 4.6);
  g.lineTo(-8.2, 9);
  g.closePath();
  g.fill();
  g.restore();
};
/* a sheet W x H that shows the whole way if it is short, else its beginning, with him near the edge the way comes from */
PAU.view = (W, H, k = 0.235) => {
  const R = PAU.road,
    to = PAU.job && PAU.job.to,
    v = { x: PL.x, z: PL.z, k, W, H, P: R && R.P, to, yaw: (PL.on || PL).yaw };
  if (!R || !to) return v;
  const Q = R.P || [PL.x, PL.z, to.x, to.z];
  let a = PL.x,
    b = PL.x,
    c = PL.z,
    d = PL.z;
  for (let i = 0; i < Q.length; i += 2) {
    a = Math.min(a, Q[i]);
    b = Math.max(b, Q[i]);
    c = Math.min(c, Q[i + 1]);
    d = Math.max(d, Q[i + 1]);
  }
  const fit = Math.min((W - 90) / Math.max(60, b - a), (H - 80) / Math.max(60, d - c));
  if (fit >= 0.2) {
    v.k = Math.min(0.5, fit);
    v.x = (a + b) / 2;
    v.z = (c + d) / 2;
    return v;
  }
  /* the first stretch counts, not the far end */ let l = 0,
    x = to.x,
    z = to.z;
  for (let i = 2; i < Q.length; i += 2) {
    l += hyp(Q[i] - Q[i - 2], Q[i + 1] - Q[i - 1]);
    if (l > 1100) {
      x = Q[i];
      z = Q[i + 1];
      break;
    }
  }
  const mx = (W / 2 - 52) / k,
    mz = (H / 2 - 48) / k;
  v.x += clamp((x - PL.x) * 0.75, -mx, mx);
  v.z += clamp((z - PL.z) * 0.75, -mz, mz);
  return v;
};

/* ---------- 3  the card: one for each line of the list that has something to show ---------- */
PAU.words = (p, h, e, s) => {
  const t = tEl('div', 'tx_');
  if (e) t.append(tEl('em', '', e));
  t.append(tEl('h4', '', h));
  if (s) t.append(tEl('span', '', s));
  p.append(t);
};
PAU.cards = {
  /* the way to what comes next */ way(p) {
    const T = PAU.job,
      c = tFrame(p);
    PAU.words(p, T.t, PAU.road ? wayDist(PAU.road.len) : '', T.s);
    p._wait--;
    PAU.map(c, PAU.view(420, 250));
  },
  /* the whole peninsula */ map(p) {
    const c = tFrame(p),
      v = PAU.view(420, 250, 0.052);
    PAU.words(
      p,
      tr('City map'),
      '',
      [
        trf('{a} of {b}', { a: SEEN_.s.size, b: SIGHTL.length }) + ' ' + tr('sights'),
        pct(SEEN_.km / SEEN_.tot) + ' ' + tr('of the streets'),
      ].join('  ·  '),
    );
    p._wait--;
    v.k = 0.052;
    PAU.map(c, v);
  },
  /* the mission that is due, or the last one told, with a picture of the city */ job(p) {
    const A = storyAt(),
      m = (GAME.active && GAME.active.run && GAME.active) || A.q || STORY[STORY.length - 1],
      L = ['marine', 'night', 'fort', 'bazaar', 'taj', 'rain', 'auto', 'gateway'];
    if (!m) return false;
    const c = tFrame(p);
    PAU.words(p, taskN(m.title), m.act ? tr(m.act) : '', tr(m.brief || ''));
    TM.pic(TMP[m.title] || L[A.i % L.length], c);
  },
  /* the last picture he took */ photo(p) {
    const a = ALBUM[0],
      c = tFrame(p);
    PAU.words(
      p,
      a ? a.at || tr('Gallery') : tr('Photo mode'),
      a ? a.t : '',
      a ? '' : tr('Eight looks, six frames, and a film poster of your own.'),
    );
    if (a) TM.paint(c, a.c);
    else TM.pic('marine', c);
  },
  three(p) {
    SV.scan();
    for (const k in TM.ims) if (TM.ims[k] === null) delete TM.ims[k];
    TM.cards.three(p);
  },
  keys(p) {
    TM.cards.keys(p);
  },
};
PAU.draw = n => {
  let p = PAU.el[n];
  if (p || !PAU.cards[n]) return;
  p = PAU.el[n] = tEl('div', 'cd_ c_' + n);
  p._wait = 0;
  p.show_ = () => p.classList.toggle('on', PAU.now === n && !p._no && !(p._wait > 0));
  $('pside').append(p);
  try {
    p._no = PAU.cards[n](p) === false;
  } catch (e) {
    p._no = true;
    console.warn('pause card ' + n, e && e.message);
  }
  void p.offsetWidth;
  p.show_();
};
/* the cards of the title are used here as well: whose turn it is they ask through TM.see */
{
  const f = TM.see;
  TM.see = p => (p.show_ ? p.show_() : f(p));
}
PAU.show = n => {
  PAU.now = n || '';
  for (const k in PAU.el) PAU.el[k].show_();
  if (n && !PAU.el[n]) {
    /* moving fast through the list draws nothing */ const at = ++PAU.n;
    setTimeout(() => at === PAU.n && PAU.now === n && GAME.paused && PAU.draw(n), window.TESTING ? 0 : 70);
  }
};

/* ---------- 4  the list. All measures in units of a picture 900 high (--u) ---------- */
PAU.size = () => {
  const w = innerWidth,
    h = innerHeight,
    slim = w / h < 1.05,
    /* larger letters, chosen in the settings, take room from the headline, never from the list */
    u = (slim ? Math.min(w / 720, h / 1000) : Math.min(w / 1600, h / 900)) * clamp(SET.txt || 1, 0.85, 1.25),
    T = $('pause');
  PAU.u = u;
  PAU.H = h / u;
  PAU.W = w / u;
  PAU.mx = slim ? 40 : 64;
  PAU.fs = clamp(150 - (900 - PAU.H) * 0.33, 84, 150) * (slim ? 0.72 : 1);
  T.style.setProperty('--u', u.toFixed(4) + 'px');
  T.style.setProperty('--mx', (PAU.mx * u).toFixed(1) + 'px');
  T.classList.toggle('slim', slim);
  T.classList.toggle('dv', uiLang() !== 'en');
};
PAU.lay = () => {
  const L = (PAU.L = [...document.querySelectorAll('#plist .e,#pfoot .e')].filter(e => !e.hidden)),
    B = L.filter(e => !e.classList.contains('sm')),
    u = PAU.u,
    T = $('pause');
  if (!L.length) return;
  PAU.i = clamp(PAU.i, 0, L.length - 1);
  const cur = L[PAU.i];
  if (!cur.classList.contains('sm')) PAU.big = B.indexOf(cur);
  PAU.big = clamp(PAU.big, 0, B.length - 1);
  /* the chosen line takes the room of two; in a low window the others move closer */
  const wide = 122,
    row = clamp((PAU.H - 92 - wide - (178 + 0.86 * PAU.fs + 14)) / (B.length - 1), 40, 56);
  let y = PAU.H - 92 - wide - row * (B.length - 1),
    x = 0;
  PAU.at.length = 0;
  for (const e of L) {
    const hot = e === cur;
    if (e.classList.contains('sm')) {
      const w = e._w || 120;
      e.style.setProperty('--x', x.toFixed(1));
      PAU.at.push([(PAU.H - 76) * u, (PAU.H - 26) * u, (PAU.mx + x - 14) * u, (PAU.mx + x + w + 14) * u]);
      x += w + 34;
    } else {
      const open = B[PAU.big] === e,
        h = open ? wide : row;
      e.style.setProperty('--y', y.toFixed(1));
      PAU.at.push([y * u, (y + h) * u, 0, (PAU.mx + 600) * u]);
      e.classList.toggle('open', open);
      if (open) T.style.setProperty('--bar', y.toFixed(1));
      y += h;
    }
    e.classList.toggle('hot', hot);
    e.setAttribute('aria-current', hot ? 'true' : 'false');
  }
  $('pmore').style.setProperty('--x', x.toFixed(1));
  T.classList.toggle('foot', cur.classList.contains('sm'));
};
/* long names and long words of other languages are drawn a little smaller, nothing is cut off */
PAU.fit = () => {
  const u = PAU.u,
    a = $('parea'),
    T = $('pause'),
    W = PAU.W - PAU.mx * 2 - (T.classList.contains('slim') ? 0 : 400);
  T.style.setProperty('--fs', PAU.fs.toFixed(1));
  const w = a.offsetWidth / u;
  if (w > W && W > 0) T.style.setProperty('--fs', ((PAU.fs * W) / w).toFixed(1));
  for (const e of document.querySelectorAll('#plist .e,#pfoot .e')) {
    if (e.hidden) continue;
    const b = e.querySelector('b') || e,
      s = e.querySelector('small');
    e._w = b.offsetWidth / u;
    if (s) {
      e.style.setProperty('--k', Math.min(1, 640 / (e._w || 1)).toFixed(3));
      e.style.setProperty('--sk', Math.min(1, Math.max(640, PAU.W - PAU.mx * 2 - 520) / (s.offsetWidth / u || 1)).toFixed(3));
    }
  }
  PAU.lay();
};
PAU.pick = (i, how) => {
  const n = PAU.L.length;
  if (!n) return;
  i = (i + n) % n;
  const e = PAU.L[i],
    same = i === PAU.i && e.classList.contains('hot');
  PAU.i = i;
  PAU.lay();
  PAU.show(e.dataset.m);
  if (!same && how && how !== 'mouse' && e.focus) e.focus({ preventScroll: true });
};
PAU.ok = () => {
  const e = PAU.L[PAU.i];
  if (e) e.click();
};
PAU.nav = {
  key(c) {
    const d = { ArrowUp: -1, KeyW: -1, ArrowDown: 1, KeyS: 1, Tab: 1, ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }[c];
    if (d) {
      SCR.keys = true;
      PAU.pick(PAU.i + d, 'key');
      return true;
    }
    if (c === 'Home' || c === 'End') {
      PAU.pick(c === 'Home' ? 0 : PAU.L.length - 1, 'key');
      return true;
    }
    if (c === 'Enter' || c === 'NumpadEnter' || c === 'Space' || c === 'KeyE') {
      SCR.keys = true;
      PAU.ok();
      return true;
    }
    if (c === 'Escape' || c === 'Backspace' || c === 'KeyP') return SCR.back();
    /* the keys of the street work here as well */
    const e = { KeyM: 'pmap', KeyK: 'photob' }[c];
    if (!e) return false;
    PAU.pick(PAU.L.indexOf($(e)), 'key');
    $(e).click();
    return true;
  },
  pad(dt) {
    const h = PAD.hit;
    if (h[1] || h[btnOf('pause')]) {
      SCR.back();
      return;
    }
    if (h[0]) {
      PAU.ok();
      return;
    }
    let d = 0;
    if (h[12] || h[14]) d = -1;
    else if (h[13] || h[15]) d = 1;
    else {
      const sm = PAU.L[PAU.i] && PAU.L[PAU.i].classList.contains('sm'),
        y = Math.abs(PAD.ly) >= Math.abs(PAD.lx) ? PAD.ly : sm ? PAD.lx : 0;
      if (Math.abs(y) < 0.5) PAU.held = 0;
      else if (!PAU.held) {
        PAU.held = 1;
        PAU.rep = 0.38;
        d = Math.sign(y);
      } else if ((PAU.rep -= dt) <= 0) {
        PAU.rep = 0.15;
        d = Math.sign(y);
      }
    }
    if (d) {
      PAU.pick(PAU.i + d, 'pad');
      rumble(0.12, 0.3, 34);
    }
  },
};
/* a new size of the window (or full screen) empties the picture behind the menu: the standing city is drawn once more */
PAU.still = () => {
  if (!RUN.draw) return;
  try {
    renderFrame(PL.x + camF.x * 38, PL.z + camF.z * 38);
  } catch (e) {
    console.warn('pause picture', e && e.message);
  }
};
PAU.legend = () => {
  const cap = t => esc(t[0].toUpperCase() + t.slice(1)),
    k = (a, b, t) => `<span>${PAD.on ? btnIcon(a) : `<kbd>${b}</kbd>`}${cap(tr(t))}</span>`;
  $('pkeys').innerHTML = k('L', '↑ ↓', 'choose') + k(btnOf('ok'), 'Enter', 'open') + k(btnOf('no'), 'Esc', 'Back to the street');
};

/* ---------- 5  in and out ---------- */
/* everything is read once, in the moment the game stops; the card comes when the menu is there already */
PAU.open = keep => {
  if (!keep) {
    PAU.i = PAU.big = 0;
    PAU.adopt();
  }
  $('pside').textContent = '';
  PAU.el = {};
  PAU.now = '';
  PAU.n++;
  PAU.size();
  PAU.fill();
  PAU.legend();
  PAU.lay();
  PAU.fit();
  PAU.show(PAU.L[PAU.i].dataset.m);
};
/* buttons that other files hang into the old row become words in the row at the foot, before "Full screen" */
PAU.adopt = () => {
  const F = $('pfoot'),
    full = F.querySelector('[data-full]');
  for (const b of [...document.querySelectorAll('#pause .in .row button')]) {
    const n = b.firstChild,
      t = b.dataset.en || (n && n._en) || b.textContent,
      w = tEl('b');
    b.className = 'e sm';
    b.textContent = '';
    b.removeAttribute('data-t');
    w.dataset.t = '';
    w.dataset.en = t;
    w.textContent = tr(t);
    b.append(w);
    F.insertBefore(b, full);
  }
};
{
  const pg = pauseGame;
  pauseGame = function (b) {
    const was = GAME.paused;
    /* one breath, then the words come in from the left */ if (b && !was) $('pause').classList.add('wait');
    pg(b);
    if (!GAME.paused || was || !GAME.on) return;
    selectEl(null);
    try {
      PAU.open();
    } catch (e) {
      console.warn('pause', e && e.message);
    }
    void $('pause').offsetWidth;
    $('pause').classList.remove('wait');
  };
  /* saved, or the language has changed */ const st = SV.status;
  SV.status = () => {
    st();
    if (!GAME.on || !GAME.paused) return;
    const l = uiLang() + (SET.txt || 1);
    if (PAU.lang && PAU.lang !== l) PAU.open(true);
    else PAU.save();
    PAU.lang = l;
    /* the card with the three places shows the new state */ if (PAU.el.three) {
      PAU.el.three.remove();
      delete PAU.el.three;
      if (PAU.now === 'three') PAU.show('three');
    }
  };
  const sd = setDevice;
  setDevice = function (p) {
    const was = PAD.on;
    sd(p);
    if (was === PAD.on || !GAME.on || !GAME.paused) return;
    selectEl(null);
    PAU.legend();
    if (PAU.el.keys) {
      PAU.el.keys.remove();
      delete PAU.el.keys;
      PAU.show(PAU.now);
    }
  };
  /* back from a page that was opened here: what was changed there is shown */ const cl = SCR.close;
  SCR.close = function (id) {
    const r = cl.call(this, id);
    if (r && !this.st.length && GAME.on && GAME.paused) {
      if (Math.abs((SET.txt || 1) - (PAU.txt || 1)) > 0.001) PAU.open(true);
      selectEl(null);
      const e = PAU.L[PAU.i];
      if (e && e.focus) e.focus({ preventScroll: true });
    }
    PAU.txt = SET.txt || 1;
    return r;
  };
  /* SCR leaves this screen to PAU.nav while nothing lies over it */ const d = Object.getOwnPropertyDescriptor(SCR, 'nav');
  Object.defineProperty(SCR, 'nav', {
    configurable: true,
    get() {
      return d.get.call(this) || (!this.st.length && GAME.on && GAME.paused && UI.el.pause.classList.contains('on') ? PAU.nav : null);
    },
  });
}
{
  const T = $('pause');
  /* the pointer: which line it is over follows from where the lines are going, not from where they are at this moment */
  addEventListener('pointermove', v => {
    if (!GAME.paused || SCR.st.length || UI.mapOpen || v.pointerType === 'touch' || !T.classList.contains('on')) return;
    if (Math.abs(v.movementX) + Math.abs(v.movementY) < 1) return;
    const i = PAU.at.findIndex(a => v.clientY >= a[0] && v.clientY < a[1] && v.clientX >= a[2] && v.clientX < a[3]);
    if (i >= 0 && i !== PAU.i) PAU.pick(i, 'mouse');
  });
  T.addEventListener(
    'click',
    v => {
      const i = PAU.L.indexOf(v.target.closest && v.target.closest('.e'));
      if (i >= 0 && i !== PAU.i) PAU.pick(i, '');
    },
    true,
  );
  T.addEventListener('focusin', v => {
    const i = PAU.L.indexOf(v.target);
    if (i >= 0 && i !== PAU.i && GAME.paused && !SCR.st.length) PAU.pick(i, '');
  });
  addEventListener('resize', () => {
    if (!GAME.on || !GAME.paused) return;
    clearTimeout(PAU.rs);
    PAU.rs = setTimeout(() => {
      if (!GAME.paused) return;
      PAU.open(true);
      PAU.still();
    }, 120);
  });
  /* the map has its own keys and buttons, and the game stands still behind it as well: out of the pause, onto the map, and back to the same line */
  const quiet = f => {
    const l = lockMouse;
    lockMouse = () => {};
    try {
      f();
    } finally {
      lockMouse = l;
    }
  };
  $('pmap').addEventListener('click', () => {
    quiet(() => pauseGame(false));
    PAU.back = PAU.L.indexOf($('pmap'));
    UI.map(true);
  });
  const mp = UI.map;
  UI.map = function (open) {
    const i = PAU.back;
    if (open || !(i >= 0) || SV.busy || !GAME.on) return mp.call(this, open);
    PAU.back = -1;
    GAME.paused = true;
    mp.call(this, false);
    GAME.paused = false;
    pauseGame(true);
    PAU.pick(i, 'key');
  };
  $('pmis').addEventListener('click', () => {
    JN.tab = 0;
    openScreen('journal');
  });
  $('ptitle').addEventListener('click', () => PAU.leave());
  /* where the browser keeps nothing, saving means a file */ $('save').addEventListener(
    'click',
    v => {
      if (BOX.mode === 'ok' || !SV.slot) return;
      v.stopImmediatePropagation();
      SV.toFile(SV.nowText());
    },
    true,
  );
}

/* ---------- 6  back to the main menu: the game is written down, the street is emptied, the evening of the title comes up out of the dark ---------- */
PAU.leave = () => {
  const lost = !SV.slot || BOX.mode !== 'ok';
  SCR.ask(
    lost
      ? {
          h: 'This game is not kept anywhere',
          p: 'What you have done since the last save would be gone. Give it a place under Saved games first, or write it to a file.',
          yes: 'Leave all the same',
          no: 'Stay',
          danger: 1,
        }
      : { h: 'To the main menu?', p: 'The game is saved first. You go on from where you are now.', yes: 'Main menu', no: 'Stay' },
    () => PAU.home(),
  );
};
PAU.home = () => {
  if (PAU.going || !GAME.on) return;
  PAU.going = 1;
  let w = $('tdark');
  if (!w) {
    w = tEl('div');
    w.id = 'tdark';
    document.body.append(w);
  }
  w.style.display = 'block';
  const fast = window.TESTING || !w.animate;
  const dark = () => {
    const lock = lockMouse;
    try {
      SV.quit();
    } catch (e) {
      console.warn('saving before the main menu', e && e.message);
    }
    /* first the world, while everything still counts as a running game; then the state of a page that has just been opened. The pointer stays free */
    lockMouse = () => {};
    try {
      SCR.shut();
      pauseGame(false);
      SV.clear();
    } finally {
      lockMouse = lock;
    }
    document.exitPointerLock && document.exitPointerLock();
    applySave({ v: SAVEV, money: 340, m: 0, x: {} });
    UI.paintTurf();
    GAME.on = false;
    DAY.run = false;
    ATTRACT.on = true;
    ATTRACT.need = 1;
    SV.slot = 0;
    SV.pick = null;
    if (typeof JOBS !== 'undefined' && JOBS.beam) JOBS.beam.visible = false;
    for (const m of MARK.pool) m.visible = false;
    UI.el.hud.classList.remove('on');
    PAU.hush(true);
    SV.scan();
    SV.title();
    UI.el.title.classList.add('on');
  };
  const light = () => {
    PAU.going = 0;
    if (fast) {
      w.style.display = 'none';
      return;
    }
    /* the title has an opening of its own: a few pictures first, then the dark lifts and the list is there at once */ let n = 0;
    const go = () => {
      if (++n < 5) {
        requestAnimationFrame(go);
        return;
      }
      if (TM.on) TM.hurry();
      const a = w.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, easing: 'ease-out', fill: 'both' });
      a.onfinish = () => (w.style.display = 'none');
      setTimeout(() => (w.style.display = 'none'), 2200);
    };
    requestAnimationFrame(go);
  };
  if (fast) {
    dark();
    light();
    return;
  }
  let done = 0;
  const on = () => {
    if (done++) return;
    try {
      dark();
    } finally {
      light();
    }
  };
  w.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-in', fill: 'both' }).onfinish = on;
  setTimeout(on, 900);
};
/* what still hums from the street (engines, crowd, radio) stays behind closed doors on the title; its own sea and music get doors of their own */
PAU.hush = shut => {
  const S = SND;
  if (!S.ok || !!PAU.shut === shut) return;
  PAU.shut = shut;
  TRYS.gates();
  if (shut) TRYS.hush(0);
  for (const k of ['amb', 'music']) {
    const b = S.bus[k];
    if (!b) continue;
    if (shut) {
      b.in0 = b.in;
      b.in = S.tools.gain(1, b.user);
    } else if (b.in0) {
      b.in = b.in0;
      b.in0 = null;
    }
  }
  if (!shut) {
    const t = S.C.currentTime;
    for (const k in TRYS.g) {
      const p = TRYS.g[k].gain;
      p.cancelScheduledValues(t);
      p.setTargetAtTime(1, t + 0.25, 0.4);
    }
  }
  S.suspend(false);
};
{
  const f = startGame;
  startGame = function (c) {
    const r = f(c);
    if (GAME.on) PAU.hush(false);
    else if (typeof TM !== 'undefined' && TM.going)
      /* the title fades out first */ setTimeout(function wait() {
        if (GAME.on) PAU.hush(false);
        else if (TM.going) setTimeout(wait, 120);
      }, 120);
    return r;
  };
}
