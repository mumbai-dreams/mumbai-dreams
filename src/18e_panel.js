/* ============================================================
   18e  THE COUNTER: one panel for every shop, stall, garage and home. Mouse, keyboard and controller,
        the city still moving behind it, and a camera that shows what you are about to buy
   ============================================================ */
const PANEL = {
  on: false,
  o: null,
  tab: 0,
  i: 0,
  ang: 0,
  tilt: 0,
  zoom: 1,
  drag: null,
  rep: 0,
  p: new V3(),
  l: new V3(),
  f: 50,
  snap: true,
  item: null,
  ik: null,
  sc: null,
  t: 0,
  el: {},
};
Object.assign(BIND, { buy: ['E', 0], leave: ['Esc', 1], tabs: ['A D', null], turn: ['Drag', 'R'], alt: ['G', 11] });
for (const k of ['Enter', 'Backspace', 'NumpadEnter']) GAMEKEYS.add(k);
{
  const st = document.createElement('style');
  st.textContent = `
#bz{z-index:6;cursor:grab}#bz .fit{position:absolute;inset:0;zoom:var(--ui);pointer-events:none}#bz .card{position:absolute;left:24px;top:20px;width:448px;max-height:calc(100% - 40px);display:flex;flex-direction:column;background:#14110df2;border-radius:6px;overflow:hidden;pointer-events:auto;cursor:default;box-shadow:0 14px 44px #000a;transform:translateX(-26px);transition:transform .28s cubic-bezier(.2,.8,.2,1)}#bz.on .card{transform:none}
#bz .sign{display:block;width:448px;height:112px;flex:none;background:#2a2417}#bz .head{padding:15px 20px 11px;background:linear-gradient(#2c2415,#1b1710);border-bottom:3px solid var(--y);flex:none}#bz .head h2{font:400 34px/1.05 "Yatra One",serif;color:var(--y);margin:0}#bz .head span{font-size:15px;color:#e9dcb8}
#bz .say{padding:10px 18px 9px;font-size:16px;line-height:1.32;min-height:43px;border-bottom:1px solid #fff3d61f;flex:none}#bz .say b{color:var(--y);font-weight:700;margin-right:7px}
#bz .tabs{display:flex;gap:3px;padding:8px 12px 0;flex:none;flex-wrap:wrap}#bz .tabs:empty{display:none}#bz .tabs button{background:#fff3d614;color:var(--c);padding:6px 11px 4px;border-radius:4px 4px 0 0;font-size:15px;font-weight:600}#bz .tabs button.on{background:var(--c);color:var(--k)}
#bz .rows{overflow-y:auto;padding:7px 10px;scrollbar-width:thin;scrollbar-color:#6b5c38 transparent}#bz .row_{display:grid;grid-template-columns:54px 1fr auto;gap:11px;align-items:center;width:100%;text-align:left;background:none;border-radius:5px;padding:1px 13px 1px 5px;min-height:52px;position:relative}#bz .row_ canvas,#bz .row_ i.sw{width:48px;height:48px;display:block}#bz .row_ i.sw{border-radius:50%;width:36px;height:36px;margin:0 auto;box-shadow:inset 0 0 0 2px #0004,0 0 0 2px #fff3d633}
#bz .row_ b{display:block;font-size:17px;line-height:1.15;font-weight:700}#bz .row_ small{display:block;font-size:13.5px;line-height:1.2;color:#dccb9f}#bz .row_ em{font:700 23px/1 "Khand",sans-serif;color:#ffe08a;font-style:normal;white-space:nowrap;padding-top:3px}#bz .row_ em.no{color:#ff8d74}#bz .row_ em.has{font:700 13.5px/1 "Baloo 2",sans-serif;color:#8fe0a4;letter-spacing:.02em}
#bz .row_.hot{background:var(--c);color:var(--k)}#bz .row_.hot small{color:#6a5626}#bz .row_.hot em{color:#7a3a08}#bz .row_.hot em.no{color:#c22a14}#bz .row_.hot em.has{color:#1f7a3f}#bz .row_.hot canvas{filter:drop-shadow(0 2px 3px #0005)}#bz .row_.off{opacity:.5}
#bz .foot{padding:9px 18px 11px;border-top:1px solid #fff3d61f;font-size:15px;line-height:1.3;flex:none}#bz .foot p{margin:0 0 8px;min-height:39px;color:#efe2c2}#bz .foot div{display:flex;gap:17px;font-size:14.5px;align-items:center;color:#d8c79c}
#bz .bars{padding:8px 18px 7px;border-top:1px solid #fff3d61f;display:grid;gap:4px;flex:none}#bz .bars:empty{display:none}#bz .bars div{display:grid;grid-template-columns:62px 1fr;align-items:center;gap:10px;font-size:13.5px;color:#d8c79c;line-height:1}#bz .bars i{display:block;height:8px;border-radius:4px;background:#fff3d61c;position:relative;overflow:hidden}#bz .bars i b,#bz .bars i u{position:absolute;left:0;top:0;bottom:0;border-radius:4px;background:#8fe0a4}#bz .bars i b{background:#ffd23c}
#bz .page{padding:16px 22px;font-size:17px;line-height:1.5;overflow-y:auto}#bz .page h3{font:400 24px/1.2 "Yatra One",serif;color:var(--y);margin:0 0 8px}
#bzc{position:absolute;right:20px;top:14px;text-align:right;font:700 40px/1 "Khand",sans-serif;color:#ffe08a;text-shadow:0 2px 0 #0009}
body.bz #navi,body.bz #obj,body.bz #act,body.bz #act2,body.bz #speed,body.bz #hint,body.bz #money,body.bz #sub,body.bz #ban{opacity:0!important}
#act2{left:50%;bottom:8px;transform:translateX(-50%);font-size:14.5px;font-weight:600;color:#f2e4bf;white-space:nowrap;opacity:0;transition:opacity .15s;display:flex;gap:7px;align-items:center}#act2.on{opacity:.95}
`;
  document.head.appendChild(st);
  const d = document.createElement('div');
  d.id = 'bz';
  d.className = 'scr';
  d.innerHTML =
    '<div class="fit"><div class="card" role="dialog" aria-label="Shop"><canvas class="sign" width="896" height="224"></canvas><div class="head"><h2></h2><span></span></div><div class="say"><b></b><span></span></div><div class="tabs"></div><div class="rows"></div><div class="page" hidden></div><div class="bars"></div><div class="foot"><p></p><div></div></div></div><div id="bzc"></div></div>';
  document.body.appendChild(d);
  const e = PANEL.el;
  e.root = d;
  for (const [k, q] of Object.entries({
    card: '.card',
    sign: '.sign',
    head: '.head',
    h: '.head h2',
    hs: '.head span',
    say: '.say',
    who: '.say b',
    line: '.say span',
    tabs: '.tabs',
    rows: '.rows',
    page: '.page',
    bars: '.bars',
    foot: '.foot p',
    keys: '.foot div',
    cash: '#bzc',
  }))
    e[k] = d.querySelector(q);
  const a2 = document.createElement('div');
  a2.id = 'act2';
  a2.className = 'sh';
  $('hud').appendChild(a2);
  e.act2 = a2;
  /* the picture behind the panel: drag to turn, wheel to come closer */
  d.addEventListener('pointerdown', q => {
    if (e.card.contains(q.target)) return;
    PANEL.drag = [q.clientX, q.clientY];
    d.setPointerCapture(q.pointerId);
  });
  d.addEventListener('pointermove', q => {
    const g = PANEL.drag;
    if (!g) return;
    PANEL.ang += (q.clientX - g[0]) * 0.008;
    PANEL.tilt = clamp(PANEL.tilt + (q.clientY - g[1]) * 0.003, -0.25, 0.5);
    PANEL.drag = [q.clientX, q.clientY];
  });
  d.addEventListener('pointerup', () => {
    PANEL.drag = null;
  });
  d.addEventListener(
    'wheel',
    q => {
      if (!e.card.contains(q.target)) PANEL.zoom = clamp(PANEL.zoom * Math.exp(q.deltaY * 0.001), 0.55, 1.5);
    },
    { passive: true },
  );
  d.addEventListener('contextmenu', q => {
    q.preventDefault();
    closePanel();
  });
}
/* o: { title, dev, sub, board, who, line, tabs: [{ n, rows }] or rows, cam(), light, freeze, foot, close(), page }
   a row: { n, s, p, pic, sw, d, buy(), has(), off(), look(), item } ; rows may be a function, asked again after every purchase */
function openPanel(o) {
  const P = PANEL,
    e = P.el,
    was = P.on;
  P.o = o;
  P.tab = o.tab || 0;
  P.i = 0;
  P.ang = 0;
  P.tilt = 0;
  P.zoom = 1;
  P.rep = 0.4;
  P.t = 0;
  P.bt = -9;
  P.hot = null;
  P.on = true;
  if (!was) {
    P.p.copy(camera.position);
    camera.getWorldDirection(P.l);
    P.l.multiplyScalar(4).add(camera.position);
    P.f = camera.fov;
    P.god = GAME.god;
  }
  GAME.god = true;
  document.body.classList.add('bz');
  e.root.classList.add('on');
  e.sign.hidden = o.board === undefined || o.board === null || !TEX.sign.c;
  e.sign.style.display = e.sign.hidden ? 'none' : '';
  e.head.style.display = e.sign.hidden ? '' : 'none';
  if (!e.sign.hidden) {
    const r = SIGN.shop(o.board),
      g = e.sign.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(TEX.sign.c, r[0] * 2048, r[1] * TEX.sign.c.height, r[2] * 2048, r[3] * TEX.sign.c.height, 0, 0, 896, 224);
  }
  e.h.textContent = o.dev || o.title || '';
  e.hs.textContent = o.dev ? [o.title, o.sub].filter(Boolean).join('  ·  ') : o.sub || '';
  panelSay(o.who, o.line);
  e.page.hidden = !o.page;
  e.rows.style.display = o.page ? 'none' : '';
  if (o.page) e.page.innerHTML = o.page;
  panelRows(true);
  if (!was) {
    document.exitPointerLock && document.exitPointerLock();
    SND.ui(1);
  }
  PL.act = null;
  PL.block = false;
  for (const k in KEY) KEY[k] = false;
  MOUSE.l = MOUSE.r = false;
}
const panelSay = (who, line) => {
  const e = PANEL.el;
  e.say.style.display = line ? '' : 'none';
  e.who.textContent = who ? who + ':' : '';
  e.line.textContent = line || '';
};
const panelTab = () => {
    const o = PANEL.o,
      t = o.tabs ? o.tabs[PANEL.tab] : o;
    return t;
  },
  listOf = t => (typeof t.rows === 'function' ? t.rows() : t.rows || []).filter(Boolean);
function panelRows(fresh) {
  const P = PANEL,
    e = P.el,
    o = P.o,
    t = panelTab(),
    L = (P.L = listOf(t));
  warePics(L.map(r => r.pic));
  e.tabs.innerHTML = '';
  if (o.tabs && o.tabs.length > 1)
    o.tabs.forEach((q, i) => {
      const b = document.createElement('button');
      b.textContent = q.n;
      b.className = i === P.tab ? 'on' : '';
      b.tabIndex = -1;
      b.addEventListener('click', () => panelGoTab(i));
      e.tabs.appendChild(b);
    });
  const top = e.rows.scrollTop;
  e.rows.innerHTML = '';
  L.forEach((r, i) => {
    const b = document.createElement('button');
    b.className = 'row_';
    b.tabIndex = -1;
    const has = r.has && r.has(),
      off = r.off && r.off(),
      c = r.sw ? document.createElement('i') : document.createElement('canvas');
    if (r.sw) {
      c.className = 'sw';
      c.style.background = r.sw;
    } else {
      c.width = c.height = 144;
      const q = WPIC[r.pic];
      if (q) c.getContext('2d').drawImage(q, 0, 0);
    }
    b.appendChild(c);
    const m = document.createElement('div');
    m.innerHTML = '<b></b><small></small>';
    m.firstChild.textContent = r.n;
    m.children[1].textContent = off || r.s || '';
    b.appendChild(m);
    const p = document.createElement('em');
    if (has) {
      p.textContent = has === true ? 'YOURS' : has;
      p.className = 'has';
    } else if (r.p < 0) p.textContent = '+₹' + (-r.p).toLocaleString('en-IN');
    else if (r.p) {
      p.textContent = '₹' + r.p.toLocaleString('en-IN');
      if (r.p > PL.money) p.className = 'no';
    } else p.textContent = r.p === 0 ? 'Free' : '';
    b.appendChild(p);
    if (off) b.classList.add('off');
    b.addEventListener('pointermove', () => {
      if (P.i !== i) panelPick(i);
    });
    b.addEventListener('click', () => {
      panelPick(i);
      panelBuy();
    });
    e.rows.appendChild(b);
  });
  if (!fresh) e.rows.scrollTop = top;
  e.cash.textContent = '₹' + Math.round(PL.money).toLocaleString('en-IN');
  e.keys.innerHTML = panelKeys();
  panelPick(clamp(P.i, 0, Math.max(0, L.length - 1)), true);
}
const panelKeys = () => {
  const o = PANEL.o;
  return `<span>${glyph('buy')} ${o.verb || 'Buy'}</span><span>${glyph('leave')} ${o.back || 'Leave'}</span>${o.tabs && o.tabs.length > 1 ? `<span>${PAD.on ? btnIcon(4) + ' ' + btnIcon(5) : glyph('tabs')} More</span>` : ''}${o.turn ? `<span>${glyph('turn')} Turn</span>` : ''}`;
};
function panelPick(i, quiet) {
  const P = PANEL,
    L = P.L;
  if (!L.length) {
    P.el.foot.textContent = P.o.foot || '';
    panelItem(null);
    P.el.bars.innerHTML = '';
    return;
  }
  P.i = (i + L.length) % L.length;
  const r = L[P.i],
    els = P.el.rows.children;
  for (let k = 0; k < els.length; k++) els[k].classList.toggle('hot', k === P.i);
  els[P.i].scrollIntoView({ block: 'nearest' });
  P.el.foot.textContent = r.d || P.o.foot || '';
  if (!quiet) SND.ui(0);
  const id = P.tab + ':' + r.n;
  if (P.hot !== id) {
    P.hot = id;
    if (P.sure !== id) P.sure = null;
    if (P.o.look) P.o.look(r);
    if (r.look) r.look();
  }
  panelBars(r);
  panelItem(r.show === false ? null : r.item || r.pic);
}
/* a few figures as bars: [name, now, with this], green is what you would gain */
function panelBars(r) {
  const P = PANEL,
    B = P.o.bars && P.o.bars(r);
  P.el.bars.innerHTML = B
    ? B.map(
        ([n, a, b]) =>
          `<div><span>${n}</span><i><u style="width:${(b * 100).toFixed(1)}%"></u><b style="width:${(Math.min(a, b) * 100).toFixed(1)}%"></b></i></div>`,
      ).join('')
    : '';
}
function panelGoTab(i) {
  const P = PANEL,
    n = P.o.tabs ? P.o.tabs.length : 0;
  if (n < 2) return;
  P.tab = (i + n) % n;
  P.i = 0;
  SND.ui(0);
  panelRows(true);
}
function panelBuy() {
  const P = PANEL,
    r = P.L[P.i];
  if (!r) return;
  const off = r.off && r.off();
  if (off) {
    SND.jingle('fail');
    panelSay(P.o.who, r.no || off);
    return;
  }
  if (r.has && r.has() && !r.again) {
    SND.ui(0);
    if (r.on) {
      r.on();
      if (P.on && P.o) panelRows();
    }
    return;
  }
  /* one press, one purchase: a trembling finger does not buy two */ if (P.t - (P.bt ?? -9) < 0.2) return;
  P.bt = P.t;
  /* large sums, and things that can't be taken back, are asked twice */ if (
    (r.sure || r.p >= 5000) &&
    P.sure !== P.hot &&
    r.p <= PL.money
  ) {
    P.sure = P.hot;
    SND.ui(0);
    panelSay(
      P.o.who,
      (r.p < 0 ? 'For ₹' + (-r.p).toLocaleString('en-IN') + ' it goes.' : 'That is ₹' + r.p.toLocaleString('en-IN') + '.') +
        ' Sure? Press once more.',
    );
    return;
  }
  P.sure = null;
  const o = P.o,
    q = deal(r.book || r.n.replace(/ +×\d+$/, ''), r.p || 0, r.buy, r.once),
    a = q.r;
  if (!q.ok) {
    if (q.why === 'money') {
      SND.jingle('fail');
      panelSay(o.who, NOMONEY[Math.floor(rng() * NOMONEY.length)]);
    } else if (q.why === 'error') {
      SND.jingle('fail');
      panelSay(o.who, 'My pen has stopped. Nothing was charged.');
    }
    return;
  }
  P.el.cash.textContent = '₹' + PL.money.toLocaleString('en-IN');
  if (r.p > 0) {
    SND.jingle('money');
    LIFE.spent += r.p;
  } else if (r.p < 0) SND.jingle('money');
  else SND.ui(1);
  if (P.on && P.o === o) {
    if (typeof a === 'string') panelSay(o.who, a);
    P.hot = null;
    panelRows();
  }
}
const NOMONEY = [
  'Your pocket is empty, bhau. Bring a fare first.',
  'Credit? The last credit I gave was in 1987.',
  'I like you. I like money also.',
  'Come back with the full amount, I will keep one aside.',
];
function closePanel() {
  const P = PANEL;
  if (!P.on) return;
  const o = P.o;
  P.on = false;
  P.o = null;
  GAME.god = P.god;
  P.el.root.classList.remove('on');
  document.body.classList.remove('bz');
  panelItem(null);
  if (o.close) o.close();
  if (P.on) return;
  /* hand the camera back without a jump */ CAM.p.copy(camera.position);
  CAM.v.set(0, 0, 0);
  CAM.look.copy(P.l);
  SND.ui(0);
  if (!GAME.paused && !UI.mapOpen && !(typeof PHONE !== 'undefined' && PHONE.cam)) lockMouse();
  saveSoon();
}
let saveT = 0;
const saveSoon = () => {
  saveT = 1.2;
};
HOOK.sim.push(dt => {
  if (saveT > 0 && (saveT -= dt) <= 0) saveGame();
});
/* ---------- keys, pad ---------- */
function panelKey(c) {
  const P = PANEL;
  if (c === 'Escape' || c === 'Backspace' || c === 'KeyQ' || c === 'KeyF') {
    if (P.o.up) P.o.up();
    else closePanel();
  } else if (c === 'KeyW' || c === 'ArrowUp') panelPick(P.i - 1);
  else if (c === 'KeyS' || c === 'ArrowDown') panelPick(P.i + 1);
  else if (c === 'KeyA' || c === 'ArrowLeft') panelGoTab(P.tab - 1);
  else if (c === 'KeyD' || c === 'ArrowRight' || c === 'Tab') panelGoTab(P.tab + 1);
  else if (c === 'KeyE' || c === 'Enter' || c === 'NumpadEnter' || c === 'Space') {
    if (P.t > 0.25) panelBuy();
  } else if (/^Digit[1-9]$/.test(c)) {
    const i = +c[5] - 1;
    if (i < P.L.length) {
      panelPick(i);
    }
  }
  return true;
}
HOOK.key.unshift(c => (PANEL.on ? panelKey(c) : false));
{
  const pp = padPlay;
  padPlay = function () {
    if (PANEL.on) {
      panelPad();
      return;
    }
    pp();
  };
  const ri = readInput;
  readInput = function (dt) {
    ri(dt);
    if (!PANEL.on) return;
    if (PAD.on) {
      PANEL.ang += PAD.rx * 2.6 * dt;
      PANEL.zoom = clamp(PANEL.zoom * Math.exp(PAD.ry * 1.1 * dt), 0.55, 1.5);
    }
    IN.mx = IN.my = IN.thr = IN.steer = 0;
    IN.brk = PL.on ? 1 : 0;
    IN.run = IN.hb = IN.horn = IN.block = IN.back = false;
    MOUSE.dx = MOUSE.dy = 0;
  };
  /* closing the pointer lock to show the panel must not pause the game */ const pg = pauseGame;
  pauseGame = function (b) {
    if (b && PANEL.on && !document.hidden) return;
    pg(b);
  };
  const at = attack;
  attack = function () {
    if (!PANEL.on) at();
  };
  const sd = setDevice;
  setDevice = function (p) {
    const c = PAD.on !== p;
    sd(p);
    if (c && PANEL.on) PANEL.el.keys.innerHTML = panelKeys();
  };
}
function panelPad() {
  const h = PAD.hit,
    P = PANEL;
  let dy = h[13] ? 1 : h[12] ? -1 : 0,
    dx = h[15] || h[5] ? 1 : h[14] || h[4] ? -1 : 0;
  const y = PAD.ly;
  if (Math.abs(y) < 0.5) P.rep = 0;
  else if ((P.rep -= 1 / 60) <= 0) {
    P.rep = P.rep < -0.5 || !P.held ? 0.3 : 0.12;
    P.held = true;
    dy = Math.sign(y);
  }
  if (Math.abs(y) < 0.5) P.held = false;
  if (dy) panelPick(P.i + dy);
  if (dx) panelGoTab(P.tab + dx);
  if (h[0]) {
    if (P.t > 0.25) panelBuy();
  } else if (h[1] || h[btnOf('pause')]) {
    if (P.o.up) P.o.up();
    else closePanel();
  }
}
/* ---------- the camera ---------- */
/* pull a camera point in until nothing stands between it and what it looks at */
function clearCam(lx, ly, lz, px, py, pz) {
  let k = 1;
  for (let i = 2; i <= 10; i++) {
    const q = i / 10,
      x = lerp(lx, px, q),
      z = lerp(lz, pz, q),
      y = lerp(ly, py, q);
    let bad = false;
    for (const j of solidsNear(x, z, 0.25))
      if (y < SOLID.h[j] && circleSolid(x, z, 0.22, j)) {
        bad = true;
        break;
      }
    if (bad) {
      k = Math.max(0.25, (i - 1.2) / 10);
      break;
    }
  }
  return [lerp(lx, px, k), Math.max(lerp(ly, py, k), groundAt(px, pz, py) + 0.25), lerp(lz, pz, k)];
}
/* look at a point from angle a, d metres off, with the point on the free side of the panel */
function camAt(x, y, z, a, d, el = 0.1, side = 0.32, f = 38) {
  const q = d * PANEL.zoom,
    e = clamp(el + PANEL.tilt, -0.05, 1.1),
    b = a + PANEL.ang,
    r = clearCam(x, y, z, x + Math.sin(b) * Math.cos(e) * q, y + Math.sin(e) * q, z + Math.cos(b) * Math.cos(e) * q),
    D = hyp(r[0] - x, r[2] - z),
    s = side * D * Math.tan((f * PI) / 360) * camera.aspect;
  return { p: r, l: [x - Math.cos(b) * s, y, z + Math.sin(b) * s], f };
}
const camHero =
  (d = 2.5, h = 1.02, f = 38) =>
  () =>
    camAt(PL.x, PL.y + h, PL.z, PL.yaw, d, 0.06, 0.34, f);
{
  const uc = updateCamera;
  updateCamera = function (dt) {
    if (!PANEL.on) {
      uc(dt);
      return;
    }
    const P = PANEL;
    MOUSE.dx = MOUSE.dy = 0;
    P.t += dt;
    const c = P.o.cam ? P.o.cam() : camHero()(),
      k = 1 - Math.exp(-(P.drag ? 14 : 5.5) * dt);
    P.p.lerp(_v1.set(...c.p), k);
    P.l.lerp(_v1.set(...c.l), k);
    P.f = lerp(P.f, c.f || 45, k);
    camera.position.copy(P.p);
    camera.lookAt(P.l);
    if (Math.abs(camera.fov - P.f) > 0.02) {
      camera.fov = CAM.fov = P.f;
      camera.updateProjectionMatrix();
    }
    CAM.yaw = Math.atan2(P.l.x - P.p.x, P.l.z - P.p.z);
    CAM.pitch = -0.08;
    CAM.base = CAM.off = 0;
    if (!PL.on) CAM.base = undefined;
  };
}
/* a warm lamp over the counter, borrowed from the headlamps */
{
  const hs = headStep;
  headStep = function () {
    hs();
    if (!headSpot || !headSpot.visible) return;
    if (PANEL.on && PANEL.o.light !== 0) {
      const P = PANEL,
        k = PANEL.o.light || 1;
      headSpot.position.set(P.p.x, P.p.y + 0.9, P.p.z);
      headSpot.target.position.copy(P.l);
      headSpot.intensity = (2.2 + 5.5 * TODCUR.beam) * k;
    } else if (LIFE.torch && !PL.on && GAME.on) {
      const f = CAM.yaw,
        y = PL.y + 1.25;
      headSpot.position.set(PL.x + Math.sin(f) * 0.45, y, PL.z + Math.cos(f) * 0.45);
      headSpot.target.position.set(PL.x + Math.sin(f) * 9, y + Math.sin(CAM.pitch) * 9 - 0.8, PL.z + Math.cos(f) * 9);
      headSpot.intensity = 20 * (0.35 + 0.65 * TODCUR.beam);
    }
  };
}
/* ---------- the thing itself, turning in front of the camera ---------- */
function panelItem(k) {
  const P = PANEL;
  if (!k || (P.o && P.o.noItem)) {
    P.ik = null;
    if (P.item) P.item.visible = false;
    return;
  }
  if (!P.item) {
    P.item = new THREE.Mesh(wareGeo(k), MAT.kit);
    P.item.layers.set(LAYER_FX);
    P.item.frustumCulled = false;
    P.item.matrixAutoUpdate = false;
    scene.add(P.item);
    P.ia = 0;
  }
  if (P.ik !== k) {
    P.ik = k;
    P.item.geometry = wareGeo(k);
    P.ig = 0;
  }
  P.item.visible = true;
}
HOOK.draw.push(dt => {
  const P = PANEL;
  if (!P.item || !P.item.visible) return;
  P.ia += dt * 0.9;
  P.ig = damp(P.ig || 0, 1, 9, dt);
  const b = P.item.geometry.boundingBox,
    w = b.max.x - b.min.x,
    h = b.max.y - b.min.y,
    d = b.max.z - b.min.z,
    R = Math.max(hyp(w, d) * 0.5, h * 0.55, 0.01),
    z = 1.15,
    hh = Math.tan((camera.fov * PI) / 360) * z,
    s = ((hh * 0.235) / R) * P.ig,
    x = hh * camera.aspect * 0.74,
    y = -hh * 0.6;
  camera.updateMatrixWorld();
  _e1.set(0.38, P.ia, 0, 'XYZ');
  _q2.setFromEuler(_e1);
  _wm.compose(_v1.set(x, y, -z), _q2, _sc.set(s, s, s));
  const T = _vm.makeTranslation(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, -(b.min.z + b.max.z) / 2);
  P.item.matrix.copy(camera.matrixWorld).multiply(_wm).multiply(T);
  P.item.matrixWorldNeedsUpdate = true;
});
/* ---------- the second, smaller prompt under the first ---------- */
HOOK.draw.push(() => {
  const e = PANEL.el.act2,
    a = GAME.on && !PANEL.on && GAME.act && GAME.act.shop && BZ.alt ? BZ.alt.txt : '';
  if (a === e._a && PAD.on === e._p) return;
  e._a = a;
  e._p = PAD.on;
  e.classList.toggle('on', !!a);
  if (a) {
    e.innerHTML = glyph('alt') + '<span></span>';
    e.children[1].textContent = a;
  }
});
