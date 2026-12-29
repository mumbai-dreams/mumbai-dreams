/* ============================================================
   19  HUD: money, clock, prompts, lines of speech, and one way to move about in every menu.
       The map, the small map and the way-finder live in 19m, saved games in 19n
   ============================================================ */
const none_ = () => {};
const UI = {
  /* these four come from 19m; files in between may wrap them */ blips: none_,
  icon: none_,
  drawMini: none_,
  drawMap: none_,
  mapOpen: false,
  talking: null,
  routeFor: null,
  route: null,
  el: {},
  tq: [],
  mapv: { x: 0, z: 0, k: 1 },
  way: null,
  init() {
    for (const id of [
      'hud',
      'mini',
      'street',
      'sdev',
      'area',
      'cash',
      'stars',
      'weap',
      'obj',
      'sub',
      'who',
      'line',
      'ban',
      'bt',
      'bs',
      'toast',
      'act',
      'akey',
      'atxt',
      'speed',
      'spn',
      'vname',
      'vhp',
      'map',
      'mapc',
      'hint',
      'title',
      'load',
      'bar',
      'lmsg',
      'pause',
      'cont',
      'err',
      'turn',
      'gate',
      'sv',
    ])
      this.el[id] = $(id);
    this.mc = this.el.mini.getContext('2d');
    this.weapon();
    this.stars(0);
    this.bindMap();
  },
  /* texts may hold {act}, {map}...: they turn into the right key or button for what is in the player's hands */
  put(id, t) {
    const e = this.el[id];
    e._t = t;
    /* three spaces keep two hints apart */ e.innerHTML = rich(tr(t)).replace(/ {3,}/g, '<i class="gp"></i>');
  },
  redraw() {
    for (const id of ['toast', 'obj', 'hint']) if (this.el[id] && this.el[id]._t) this.put(id, this.el[id]._t);
    this.at = this.at2 = null;
  },
  toast(t) {
    const e = this.el.toast;
    this.put('toast', t);
    this.toastY();
    /* new at its place, not on the way there */ void e.offsetWidth;
    e.classList.add('on');
    this.tt = Math.max(2.8, String(t).length * 0.055);
  },
  /* where the message at the right stands: below the money, and lower when a line of help, the sign for a turn, a great title or a call reaches so far to the right */
  toastY() {
    const e = this.el.toast,
      H = $('high'),
      ban = this.el.ban,
      left = e.offsetLeft + 16,
      high = e.offsetHeight || 36,
      B = [];
    /* only words count: the shades at both ends may touch */
    for (const q of H.children)
      if (q.classList.contains('on') && q.offsetWidth)
        B.push([H.offsetTop + q.offsetTop, q.offsetHeight, q.offsetLeft + q.offsetWidth - 24]);
    if (ban.classList.contains('on'))
      B.push([
        ban.offsetTop,
        ban.offsetHeight,
        Math.max(...[this.el.bt, this.el.bs].map(q => (q.textContent ? q.offsetLeft + q.offsetWidth : 0))),
      ]);
    const c = $('phn');
    if (c && c.classList.contains('on')) B.push([c.offsetTop, c.offsetHeight, c.offsetLeft + c.offsetWidth]);
    let y = Math.max(96, 26 + ($('money').offsetHeight || 0));
    B.sort((a, b) => a[0] - b[0]);
    for (const [top, h, right] of B) if (right > left && top < y + high + 6 && top + h + 8 > y) y = top + h + 8;
    if (y === this.ty) return;
    this.ty = y;
    e.style.top = y + 'px';
  },
  banner(a, b) {
    this.el.bt.textContent = tr(a);
    this.el.bs.textContent = tr(b || '');
    this.el.ban.classList.add('on');
    this.bT = 3.4;
    if (this.tt > 0) this.toastY();
  },
  obj(t) {
    if (t === this.ot) return;
    this.ot = t;
    this.put('obj', t);
    this.el.obj.classList.toggle('on', !!t);
  },
  hint(t) {
    this.put('hint', t);
    this.el.hint.classList.toggle('on', !!t);
    this.hT = 9;
    if (this.tt > 0) this.toastY();
  },
  say(who, txt, s) {
    this.el.who.textContent = who;
    this.el.line.textContent = txt;
    this.el.sub.classList.add('on');
    this.talking = { t: s || Math.max(2.6, txt.length * 0.055) };
  },
  skip() {
    if (this.talking) this.talking.t = 0.01;
  },
  stars(n, fl) {
    const e = this.el.stars;
    e.innerHTML = [1, 2, 3, 4, 5]
      .map(
        i =>
          `<i class="${i <= n ? 'on' : ''}"><svg viewBox="0 0 20 20" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M10 1l2.8 5.9 6.2.8-4.6 4.4 1.2 6.4L10 15.3l-5.6 3.2 1.2-6.4L1 7.7l6.2-.8z"/></svg></i>`,
      )
      .join('');
    e.classList.toggle('any', n > 0);
    if (fl) {
      e.classList.remove('pop');
      void e.offsetWidth;
      e.classList.add('pop');
    }
  },
  cool(b) {
    this.el.stars.classList.toggle('cool', b);
  },
  weapon() {
    this.el.weap.textContent = tr(PL.weapon === 'bat' ? 'Cricket bat' : 'Fists');
  },
  vehicle(v) {
    document.body.classList.toggle('drv', !!v);
    this.el.speed.classList.toggle('on', !!v);
    if (v) this.el.vname.textContent = tr(v.S.name);
    this.rT = 0;
  },
  /* what street, what neighbourhood: also used for the cards of saved games */
  where(x, z, y = 0) {
    let n = '';
    if (bridgeAt(x, z).on && y > 1) n = 'Sea Link';
    else {
      const q = nearestEdge(x, z, 48, e => e.name > 0);
      if (q && q.d < 17) n = MAP.names[q.e.name];
    }
    let b = 1e9,
      pl = PLACES[0];
    for (const p of PLACES) {
      const d = hyp(p[0] - x, p[1] - z);
      if (d < b) {
        b = d;
        pl = p;
      }
    }
    return { n, area: n === 'Sea Link' ? 'Back Bay' : pl[2], dev: n ? ROAD_DEV[n] || '' : pl[3] };
  },
  tick(dt) {
    if (this.tt > 0 && (this.tt -= dt) <= 0) this.el.toast.classList.remove('on');
    if (this.bT > 0 && (this.bT -= dt) <= 0) this.el.ban.classList.remove('on');
    if (this.hT > 0 && (this.hT -= dt) <= 0) this.el.hint.classList.remove('on');
    if (this.talking && (this.talking.t -= dt) <= 0) {
      this.talking = null;
      this.el.sub.classList.remove('on');
    }
    const m = Math.round(PL.money);
    if (m !== this.lm) {
      this.sm = this.sm === undefined ? m : this.sm;
      this.lm = m;
    }
    if (this.sm !== undefined) {
      const d = m - this.sm;
      this.sm += Math.abs(d) < 2 ? d : d * Math.min(1, dt * 7);
      const t = '₹' + Math.round(this.sm).toLocaleString('en-IN');
      if (t !== this.ct) {
        this.ct = t;
        this.el.cash.textContent = t;
      }
    }
    const v = PL.on;
    if (v) {
      const k = Math.round(Math.abs(v.v) * 3.6);
      if (k !== this.lk) {
        this.lk = k;
        this.el.spn.textContent = k;
      }
      const h = Math.round(Math.max(4, v.hp));
      if (h !== this.lh) {
        this.lh = h;
        this.el.vhp.style.width = h + '%';
        this.el.vhp.style.background = v.hp < 35 ? '#ff7a5e' : 'rgba(255,255,255,.92)';
      }
    }
    /* street sign */ this.sT = (this.sT || 0) - dt;
    if (this.sT < 0) {
      this.sT = 0.4;
      const w = this.where(PL.x, PL.z, PL.y),
        s = w.n || w.area;
      if (s !== this.ls || w.area !== this.la) {
        this.ls = s;
        this.la = w.area;
        const [a, b] = s === w.area ? ['', ''] : nameN(s, w.dev);
        this.el.area.textContent = areaN(w.area);
        this.el.street.textContent = a;
        this.el.sdev.textContent = b;
        /* how wide the longer of the two lines is */ const g = this.mc;
        if (g) {
          g.save();
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.font = '400 25px "Anton","Teko",sans-serif';
          this.stW = g.measureText(areaN(w.area).toUpperCase()).width;
          g.font = '500 18px "Barlow Condensed","Baloo 2",sans-serif';
          this.stW = Math.min(260, Math.max(this.stW, g.measureText(a + '  ·  00:00').width * 1.04));
          g.restore();
        }
      }
    }
    /* prompt */ const a = GAME.act,
      nv = !PL.on && !PL.dead && !PL.sea && GAME.lock <= 0 ? nearestVehicle(3.0) : null;
    let key = '',
      txt = '';
    if (a) {
      key = 'act';
      txt = a.txt;
    } else if (nv && PL.person.st !== 'down') {
      key = 'enter';
      txt = 'Drive ' + nv.S.name;
    }
    if (txt !== this.at) {
      this.at = txt;
      this.el.act.classList.toggle('on', !!txt);
      this.el.akey.innerHTML = key ? glyph(key) : '';
      this.el.atxt.textContent = tr(txt);
    }
    /* somebody or something stands beside a parked vehicle: the first line belongs to them, and the key for the vehicle still gets one of its own. Not for a car in traffic, with its driver at the wheel */ const v2 =
      a && nv && (nv.ai === 'parked' || nv.ai === 'mine') && PL.person.st !== 'down' ? 'Get in: ' + nv.S.name : '';
    if (v2 !== this.at2) {
      this.at2 = v2;
      const e = $('act4');
      if (e) {
        e.classList.toggle('on', !!v2);
        e.innerHTML = v2 ? glyph('enter') + '<span></span>' : '';
        if (v2 && e.lastChild) e.lastChild.textContent = tr(v2);
      }
    }
    /* a long line at the foot of the screen would run into the street name: the name makes room */ if (
      (this.lwT = (this.lwT || 0) - dt) < 0
    ) {
      this.lwT = 0.2;
      if (this.tt > 0) this.toastY();
      let w = 0;
      for (const e of $('low').children) if (e.classList.contains('on')) w = Math.max(w, e.offsetWidth);
      const tight = w > 0 && $('low').offsetWidth / 2 - w / 2 < 256 + (this.stW || 90);
      if (tight !== this.tight) {
        this.tight = tight;
        $('side').classList.toggle('off', tight);
      }
    }
    this.guide(dt);
    if (this.mapOpen) this.drawMap(dt);
    else {
      this.mT = (this.mT || 0) - dt;
      if (this.mT < 0) {
        this.mT = 0.032;
        this.drawMini();
      }
    }
  },
};
/* ---------- menus: arrows, stick or D-pad go to the nearest button that way, and nothing is out of reach ---------- */
const SCR = {
  st: [],
  rep: 0,
  hold: 0,
  /* the menu in front: an extra screen, or else the title or the pause menu */
  get el() {
    const t = this.st[this.st.length - 1];
    return t
      ? t.el
      : !GAME.on
        ? UI.el.title && UI.el.title.classList.contains('on')
          ? UI.el.title
          : null
        : GAME.paused
          ? UI.el.pause
          : null;
  },
  get live() {
    return !!this.el && !UI.mapOpen;
  },
  /* a screen that moves about in its own way (the settings, 19sa) brings { key(code), pad(dt) } */ get nav() {
    const t = this.st[this.st.length - 1];
    return (t && t.nav) || null;
  },
  els() {
    const r = this.el;
    return r && r.classList.contains('on')
      ? [...r.querySelectorAll('button,input,textarea,select')].filter(
          e => !e.hidden && !e.disabled && e.offsetParent !== null && !(e.closest && e.closest('[hidden]')),
        )
      : [];
  },
  /* o: { back() when it closes, sel: what to point at first } */
  open(id, o = {}) {
    const el = $(id);
    if (!el) return;
    const i = this.st.findIndex(q => q.el === el);
    if (i >= 0) this.st.splice(i, 1);
    this.st.push({ el, was: PAD.sel, back: o.back, nav: o.nav });
    el.classList.add('on');
    if (o.nav) selectEl(null);
    else this.first(o.sel);
    this.veil();
  },
  /* under a page that fills the screen nothing of the one below shines through */ veil() {
    let k = -1;
    this.st.forEach((q, i) => {
      if (q.el.classList.contains('big') || q.el.id === 'saves' || q.nav) k = i;
    });
    [UI.el.title, UI.el.pause, ...this.st.map(q => q.el)].forEach((e, i) => {
      if (e) e.classList.toggle('under', k >= 0 && i < k + 2);
    });
  },
  close(id) {
    const i = id ? this.st.findIndex(q => q.el.id === id) : this.st.length - 1;
    if (i < 0) return false;
    const q = this.st.splice(i, 1)[0];
    q.el.classList.remove('on', 'under');
    this.veil();
    const w = q.was;
    if (this.nav) selectEl(null);
    else if (this.el && w && w.isConnected && this.els().includes(w)) selectEl(w);
    else if (this.el) this.first();
    else selectEl(null);
    if (q.back) q.back();
    return true;
  },
  shut() {
    while (this.st.length) this.close();
  },
  first(sel) {
    if (this.nav) return;
    const L = this.els(),
      e = typeof sel === 'string' ? this.el.querySelector(sel) : sel;
    const t =
      e && L.includes(e)
        ? e
        : L.find(q => q.dataset && q.dataset.first !== undefined) ||
          L.find(q => q.id === 'cont') ||
          L.find(q => q.classList.contains('go')) ||
          L[0] ||
          null;
    if (PAD.on || this.keys) selectEl(t);
    else {
      if (PAD.sel) selectEl(null);
      this.cur = t;
    }
  },
  move(dx, dy) {
    const L = this.els();
    if (!L.length) return;
    const c = L.includes(PAD.sel) ? PAD.sel : null;
    if (!c) {
      selectEl(this.cur && L.includes(this.cur) ? this.cur : L[0]);
      return;
    }
    if (dx && c.type === 'range') {
      c.value = clamp(+c.value + dx * (+c.step || 0.1) * 2, +c.min, +c.max);
      c.dispatchEvent(new Event('input', { bubbles: true }));
      SND.ui(0);
      return;
    }
    const r = c.getBoundingClientRect(),
      cx = r.left + r.width / 2,
      cy = r.top + r.height / 2;
    let best = 1e9,
      t = null;
    for (const e of L) {
      if (e === c) continue;
      const q = e.getBoundingClientRect(),
        x = q.left + q.width / 2 - cx,
        y = q.top + q.height / 2 - cy,
        along = x * dx + y * dy,
        across = Math.abs(x * dy) + Math.abs(y * dx);
      if (along < 5) continue;
      if (dx && Math.abs(y) > r.height) continue;
      if (dy && Math.abs(y) < Math.min(r.height, q.height) * 0.45) continue;
      const k = along + across * (dy ? 0.35 : 2.4);
      if (k < best) {
        best = k;
        t = e;
      }
    }
    /* nothing that way: up and down go on to the next or last one in the list */ if (!t && dy) {
      const i = L.indexOf(c) + dy;
      t = L[(i + L.length) % L.length];
      if (t === c) t = null;
    }
    if (t) {
      selectEl(t);
      SND.ui(0);
    }
  },
  ok() {
    const L = this.els(),
      e = L.includes(PAD.sel) ? PAD.sel : this.cur && L.includes(this.cur) ? this.cur : null;
    if (!e) {
      this.first();
      return;
    }
    if (e.tagName === 'TEXTAREA' || e.type === 'range') return;
    SND.ui(1);
    e.click();
  },
  back() {
    if (this.st.length) {
      SND.ui(0);
      this.close();
      return true;
    }
    if (GAME.on && GAME.paused) {
      SND.ui(0);
      pauseGame(false);
      return true;
    }
    return false;
  },
  tab(d) {
    const L = this.el ? [...this.el.querySelectorAll('[data-tab]')] : [];
    if (L.length < 2) return false;
    const i = L.findIndex(e => e.getAttribute('aria-selected') === 'true');
    const t = L[(i + d + L.length) % L.length];
    t.click();
    selectEl(t);
    return true;
  },
  /* true when the key was for a menu */
  key(c) {
    if (!this.live) return false;
    if (this.nav) return this.nav.key(c);
    const d = {
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      KeyW: [0, -1],
      KeyS: [0, 1],
      KeyA: [-1, 0],
      KeyD: [1, 0],
    }[c];
    if (d) {
      this.keys = true;
      this.move(...d);
      return true;
    }
    if (c === 'Enter' || c === 'NumpadEnter' || c === 'Space' || c === 'KeyE') {
      this.keys = true;
      this.ok();
      return true;
    }
    if (c === 'Tab') {
      this.keys = true;
      if (!this.tab(1)) this.move(0, 1);
      return true;
    }
    if (c === 'Escape' || c === 'Backspace') return this.back();
    return false;
  },
  pad(dt) {
    if (this.nav) {
      this.nav.pad(dt);
      return;
    }
    const h = PAD.hit,
      L = this.els();
    if (!L.length) return;
    if (!PAD.sel || !L.includes(PAD.sel)) this.first();
    if (h[1] || (GAME.on && !this.st.length && h[btnOf('pause')])) {
      this.back();
      return;
    }
    if (h[0]) {
      this.ok();
      return;
    }
    if ((h[4] && this.tab(-1)) || (h[5] && this.tab(1))) return;
    let dx = 0,
      dy = 0;
    if (h[12]) dy = -1;
    else if (h[13]) dy = 1;
    else if (h[14]) dx = -1;
    else if (h[15]) dx = 1;
    else {
      this.rep -= dt;
      const x = PAD.lx,
        y = PAD.ly;
      if (Math.max(Math.abs(x), Math.abs(y)) < 0.5) this.rep = 0;
      else if (this.rep <= 0) {
        this.rep = this.rep === 0 || this.rep < -0.5 ? 0.34 : 0.16;
        if (Math.abs(x) > Math.abs(y)) dx = Math.sign(x);
        else dy = Math.sign(y);
      }
    }
    if (dx || dy) this.move(dx, dy);
    if (Math.abs(PAD.ry) > 0.3 && this.el) {
      const s = this.el.querySelector('.scroll') || this.el;
      s.scrollTop += PAD.ry * 900 * dt;
    }
  },
  /* a question before something that cannot be taken back */
  ask(q, yes, no) {
    $('askh').textContent = tr(q.h);
    $('askp').textContent = tr(q.p || '');
    $('askyes').textContent = tr(q.yes || 'Yes');
    $('askno').textContent = tr(q.no || 'No');
    $('askyes').className = 'go' + (q.danger ? ' red' : '');
    this.answer = [yes, no];
    this.open('ask', {
      sel: q.danger ? '#askno' : '#askyes',
      back: () => {
        const a = this.answer;
        this.answer = null;
        if (a && a[1]) a[1]();
      },
    });
  },
};
padMenu = dt => SCR.pad(dt);
{
  const yes = $('askyes'),
    no = $('askno');
  yes.addEventListener('click', () => {
    const a = SCR.answer;
    SCR.answer = null;
    SCR.close('ask');
    if (a && a[0]) a[0]();
  });
  no.addEventListener('click', () => SCR.close('ask'));
}
/* keys in menus are taken before the game sees them; writing in a text box is left alone */
addEventListener(
  'keydown',
  e => {
    if (e.metaKey || e.ctrlKey || e.altKey || !window.READY || FIG.on) return;
    const t = e.target;
    if (t && (t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && t.type !== 'range')) && e.code !== 'Escape') {
      e.stopImmediatePropagation && e.stopImmediatePropagation();
      return;
    }
    if (!SCR.live || KEYS_.wait) return;
    const k = e.repeat && !/^Arrow|^Key[WASD]$/.test(e.code) ? false : e.code;
    if (k === false) {
      e.preventDefault();
      e.stopImmediatePropagation && e.stopImmediatePropagation();
      return;
    }
    if (PAD.on) setDevice(false);
    if (SCR.key(k)) {
      e.preventDefault();
      e.stopImmediatePropagation && e.stopImmediatePropagation();
    }
  },
  true,
);
addEventListener('mousemove', e => {
  if (SCR.keys && Math.abs(e.movementX) + Math.abs(e.movementY) > 3) {
    SCR.keys = false;
    if (!PAD.on && SCR.live) {
      SCR.cur = PAD.sel;
      selectEl(null);
    }
  }
});
