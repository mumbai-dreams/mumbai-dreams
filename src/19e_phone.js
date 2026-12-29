/* ============================================================
   19e  THE PHONE: in his hand and, large, in the corner. Calls, messages, camera, radio, maps, numbers
        and settings, while the city goes on around it. P or D-pad up
   ============================================================ */
const PHONE = {
  on: false,
  app: null,
  i: 0,
  stack: [],
  rows: [],
  call: null,
  el: {},
  msg: [],
  seen: {},
  cam: null,
  lastTip: 0,
  ring: 0,
  u: 0,
};
Object.assign(BIND, {
  phone: ['P', 12],
  pback: ['Backspace', 1],
  psel: ['Enter', 0],
  snap: ['Left click', 0],
  pzoom: ['Wheel', 'Z'],
  selfie: ['F', 3],
  pflash: ['L', 2],
  plook: ['Q', 4],
});
CTRL.more.unshift(['Phone', 'phone']);
{
  const p = CTRL.more.find(r => r[1] === 'pause');
  if (p) p[0] = 'Pause';
  const l = CTRL.drive.find(r => r[1] === 'lights');
  if (l) BIND.lights = ['L', 4];
  BIND.bag = ['I', null];
  BIND.cam = ['C', 8, 13];
  BIND.time = ['T', 13, null];
}
/* ---------- app icons: small drawings in one style ---------- */
const PIC = {
  call: [
    '#2f9a4f',
    '<path d="M7 4l3 5-2 2c1 2.4 2.6 4 5 5l2-2 5 3c-.3 2.600-1.800 3.500-4 3.300C9.500 19.600 4.400 14.500 3.700 8 3.500 5.800 4.400 4.300 7 4z"/>',
  ],
  msg: ['#f5b400', '<path d="M4 5h16v11H11l-4 4v-4H4z"/><path d="M7 8.500h10M7 12h6" stroke="#8a6200" stroke-width="1.600"/>'],
  cam: [
    '#4a4f58',
    '<path d="M4 7h4l1.500-2h5L16 7h4v12H4z"/><circle cx="12" cy="13" r="3.600" fill="#4a4f58"/><circle cx="12" cy="13" r="1.700"/>',
  ],
  pics: [
    '#c8463a',
    '<path d="M4 5h16v14H4z"/><path d="M5 17l4.500-6 3.500 4 2-2.500 4 4.500z" fill="#c8463a"/><circle cx="15.500" cy="9" r="1.600" fill="#c8463a"/>',
  ],
  map: ['#2a7a8a', '<path d="M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2z"/><path d="M9 4v14M15 6v14" stroke="#2a7a8a" stroke-width="1.500"/>'],
  radio: [
    '#8a3a7a',
    '<path d="M4 9h16v10H4z"/><path d="M7 9l10-5" stroke="#fff" stroke-width="1.700"/><circle cx="9" cy="14" r="2.800" fill="#8a3a7a"/><path d="M14 12h4M14 15.500h4" stroke="#8a3a7a" stroke-width="1.500"/>',
  ],
  stats: ['#3a4a8a', '<path d="M5 19V11h3.500v8zM10.300 19V5h3.500v14zM15.500 19v-6H19v6z"/>'],
  bag: ['#a8622a', '<path d="M5 9h14l1 11H4z"/><path d="M8.500 9c0-5 7-5 7 0" stroke="#fff" stroke-width="1.800" fill="none"/>'],
  look: ['#1f8a72', '<path d="M9 4l3 2 3-2 6 4-2.500 4-2-1v9h-9v-9l-2 1L3 8z"/>'],
  jobs: [
    '#b8842a',
    '<path d="M4 8h16v11H4z"/><path d="M9 8V5h6v3" stroke="#fff" stroke-width="1.800" fill="none"/><path d="M4 13h16" stroke="#b8842a" stroke-width="1.600"/>',
  ],
  set: [
    '#6a6f78',
    '<path d="M12 8.200a3.800 3.800 0 100 7.600 3.800 3.800 0 000-7.600z"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.200 2.200M16.200 16.200l2.200 2.200M18.400 5.600l-2.200 2.200M7.800 16.200l-2.200 2.200" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/>',
  ],
  book: [
    '#7a4a1e',
    '<path d="M5 4h12a2 2 0 012 2v14H7a2 2 0 01-2-2z"/><path d="M8.500 8.500h7M8.500 12h7M8.500 15.500h4" stroke="#7a4a1e" stroke-width="1.500"/>',
  ],
  news: [
    '#a3231d',
    '<path d="M4 5h13v14H4z"/><path d="M17 9h3v8.500a1.500 1.500 0 01-3 0z"/><path d="M6.500 8h8M6.500 11h3.500v4.500H6.500zM12 11h2.500M12 13.500h2.500M12 16h2.500" stroke="#a3231d" stroke-width="1.300" fill="none"/>',
  ],
  word: [
    '#4a2a7a',
    '<path d="M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800z"/><path d="M18.500 15l.8 2.200 2.200.8-2.200.8-.8 2.200-.8-2.200-2.200-.8 2.200-.8z"/>',
  ],
  star: ['#c99a1a', '<path d="M12 3.500l2.600 5.500 6 .8-4.400 4.200 1.100 6L12 17.200 6.700 20l1.100-6L3.400 9.800l6-.8z"/>'],
  food: [
    '#b8402a',
    '<path d="M4 12c0-4 3.500-6.500 8-6.500s8 2.500 8 6.500z"/><path d="M4 13.500h16M5 16c0 2 2 3 7 3s7-1 7-3z" stroke="#fff" stroke-width="1.300"/>',
  ],
};
const picSvg = (k, s = 46) => {
  const [c, p] = PIC[k] || PIC.star;
  return `<svg viewBox="0 0 24 24" width="${s}" height="${s}" style="background:${c};border-radius:24%;padding:${s * 0.16}px;box-sizing:border-box;fill:#fff;display:block" aria-hidden="true">${p}</svg>`;
};
{
  const st = document.createElement('style');
  st.textContent = `
#ph{right:14px;bottom:0;width:276px;height:560px;transform:translateY(600px) rotate(5deg);transform-origin:80% 100%;transition:transform .32s cubic-bezier(.2,.85,.25,1);pointer-events:auto;background:linear-gradient(115deg,#3d4148,#15171a 22%,#0c0d0f 70%,#33373d);border-radius:38px;padding:9px;box-shadow:0 18px 50px #000b,inset 0 0 0 2px #000,inset 0 0 3px 3px #ffffff1f;z-index:4}#ph.on{transform:none}
#ph .scr_{position:relative;width:100%;height:100%;border-radius:30px;overflow:hidden;background:#0d1016;display:flex;flex-direction:column;color:#fff}#ph .wall{position:absolute;inset:0;background:radial-gradient(120% 60% at 50% 108%,#f0a03a 0,#c0552a 22%,#5a2a4a 48%,#1a2038 76%,#0b0f1c);z-index:0}#ph .wall svg{position:absolute;left:0;bottom:30px;width:100%}#ph .scr_>*{position:relative;z-index:1}#ph .scr_>.wall{position:absolute;z-index:0}
#ph .bar_{display:flex;justify-content:space-between;align-items:center;padding:9px 18px 3px;font:700 13px/1 "Khand",sans-serif;letter-spacing:.04em;flex:none}#ph .bar_ i{position:absolute;left:50%;top:8px;width:11px;height:11px;margin-left:-6px;border-radius:50%;background:#000;box-shadow:0 0 0 1px #2a2f36}
#ph .hd{padding:9px 16px 8px;flex:none}#ph .hd b{display:block;font:400 25px/1.05 "Yatra One",serif;color:#ffd66b}#ph .hd span{font-size:13px;color:#d9cba8}#ph .clk{text-align:center;padding:20px 0 12px;flex:none;text-shadow:0 2px 8px #0008}#ph .clk b{font:700 58px/.95 "Khand",sans-serif;display:block}#ph .clk span{font:400 16px/1.2 "Yatra One",serif;color:#ffe6b0}
#ph .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px 4px;padding:6px 12px;align-content:start;flex:1}#ph .grid div{display:flex;flex-direction:column;align-items:center;gap:3px;font-size:11.5px;line-height:1.1;font-weight:500;padding:5px 1px;border-radius:12px;position:relative;cursor:pointer;text-shadow:0 1px 3px #000}#ph .grid div.hot{background:#ffffffe0;color:#14110d;text-shadow:none}#ph .bdg{position:absolute;right:6px;top:1px;background:#e5432e;color:#fff;font:700 12px/17px "Khand",sans-serif;min-width:17px;text-align:center;border-radius:9px;padding:0 4px;text-shadow:none}
#ph .list{flex:1;overflow-y:auto;padding:2px 8px 8px;scrollbar-width:none;background:#0e1118e8}#ph .list div.r{display:flex;gap:9px;align-items:center;padding:6px 9px;border-radius:9px;cursor:pointer;min-height:44px}#ph .list div.r.hot{background:#ffd23c;color:#14110d}#ph .list .r b{font-size:15px;line-height:1.15;font-weight:700;display:block}#ph .list .r small{font-size:12px;line-height:1.2;color:#b9b1a0;display:block}#ph .list .r.hot small{color:#5a4608}#ph .list .r em{margin-left:auto;font:700 16px/1 "Khand",sans-serif;font-style:normal;color:#ffd66b;white-space:nowrap}#ph .list .r.hot em{color:#5a2f04}#ph .list .r.new b::after{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:#e5432e;margin-left:6px}
#ph .txt{padding:10px 15px;font-size:15px;line-height:1.45;flex:1;overflow-y:auto;background:#0e1118e8}#ph .bub{background:#2a313c;border-radius:14px 14px 14px 4px;padding:9px 13px;margin-bottom:8px}#ph .pre{padding:9px 13px 3px;font-size:15px;line-height:1.4;background:#0e1118e8;flex:none;max-height:62%;overflow-y:auto}#ph .bub.me{background:#1f6a4a;border-radius:14px 14px 4px 14px;margin-left:34px}#ph .bub.word{font:700 26px/1.1 "Khand",sans-serif;letter-spacing:.08em;text-align:center;color:#ffd66b;min-height:29px}#ph .ft{display:flex;justify-content:space-between;padding:7px 14px 11px;font-size:12.5px;background:#0b0d12;flex:none;align-items:center}#ph .ft kbd{font-size:12px}
#ph .cl{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;background:#10231af0}#ph .cl .av{width:96px;height:96px;border-radius:50%;background:#f5b400;color:#14110d;display:grid;place-items:center;font:400 46px/1 "Yatra One",serif}#ph .cl b{font-size:23px}#ph .cl span{color:#a8e0b8;font:700 16px/1 "Khand",sans-serif}
#ph .gal{display:grid;grid-template-columns:1fr 1fr;gap:5px;padding:4px 8px;flex:1;overflow-y:auto;background:#0e1118e8;align-content:start}#ph .gal canvas{width:100%;border-radius:6px;display:block}#ph .gal div{border-radius:9px;padding:3px;cursor:pointer}#ph .gal div.hot{background:#ffd23c}
#phn{right:20px;bottom:150px;width:270px;background:#14110df0;border-radius:12px;padding:9px 13px 8px;font-size:14px;line-height:1.3;opacity:0;transform:translateX(24px);transition:.3s;display:flex;gap:10px;align-items:center}#phn.on{opacity:1;transform:none}#phn b{color:#ffd66b;display:block}
body.ph #speed{opacity:0!important}body.ph #toast{right:306px}body.phc #hud>*{opacity:0!important}body.phc #ph{transform:translateY(620px)}
#pc{z-index:6;pointer-events:none}#pc .fit{position:absolute;inset:0;zoom:var(--ui)}#pc .fr{position:absolute;inset:26px 40px 74px;border:2px solid #ffffff70;border-radius:14px;box-shadow:0 0 0 2000px #0005}#pc .fr::before,#pc .fr::after{content:"";position:absolute;background:#ffffff30}#pc .fr::before{left:33.300%;right:33.300%;top:0;bottom:0;border:solid #ffffff30;border-width:0 1px;background:none}#pc .fr::after{top:33.300%;bottom:33.300%;left:0;right:0;border:solid #ffffff30;border-width:1px 0;background:none}
#pc .bt{position:absolute;left:0;right:0;bottom:18px;display:flex;justify-content:center;gap:24px;font-size:16px;align-items:center;text-shadow:0 2px 4px #000}#pc .zm{position:absolute;right:58px;top:40px;font:700 26px/1 "Khand",sans-serif;text-shadow:0 2px 4px #000}`;
  document.head.appendChild(st);
  const d = document.createElement('div');
  d.id = 'ph';
  d.innerHTML =
    '<div class="scr_"><div class="wall"><svg viewBox="0 0 258 130" aria-hidden="true"><path d="M0 88h258v42H0z" fill="#0b0f1c"/><path d="M0 92C60 60 150 60 258 88" stroke="#ffcf6a" stroke-width="2.200" stroke-dasharray="1 7" stroke-linecap="round" fill="none"/><path d="M70 118c0-9 6-10 14-11l12-12h42l16 12c16 1 20 3 20 11z" fill="#111"/><path d="M96 95h42l4 4H92z" fill="#f5b400"/><circle cx="92" cy="119" r="7" fill="#000" stroke="#8a8f96" stroke-width="2"/><circle cx="152" cy="119" r="7" fill="#000" stroke="#8a8f96" stroke-width="2"/></svg></div><div class="bar_"><span class="tm"></span><i></i><span>Chai-Fi&nbsp; 5G</span></div><div class="body" style="display:flex;flex-direction:column;flex:1;min-height:0"></div><div class="ft"></div></div>';
  $('hud').appendChild(d);
  const n = document.createElement('div');
  n.id = 'phn';
  $('hud').appendChild(n);
  const c = document.createElement('div');
  c.id = 'pc';
  c.className = 'scr';
  c.innerHTML = '<div class="fit"><div class="fr"></div><div class="zm"></div><div class="bt"></div></div>';
  document.body.appendChild(c);
  Object.assign(PHONE.el, {
    root: d,
    body: d.querySelector('.body'),
    ft: d.querySelector('.ft'),
    tm: d.querySelector('.tm'),
    n,
    pc: c,
    zm: c.querySelector('.zm'),
    bt: c.querySelector('.bt'),
  });
}
/* the same hour as beside the small map, to the minute: 21:10 */
const phoneTime = h => hhmm(h);
const unread = () => PHONE.msg.filter(m => !m.read).length;
/* ---------- the home screen and its apps ---------- */
const APPS = [
  { k: 'call', n: 'Contacts', go: () => pApp(appContacts) },
  { k: 'msg', n: 'Messages', b: unread, go: () => pApp(appMessages) },
  { k: 'cam', n: 'Camera', go: () => photoOn() },
  { k: 'pics', n: 'Gallery', go: () => pApp(appGallery) },
  {
    k: 'map',
    n: 'City map',
    go: () => {
      phoneOff();
      UI.map(true);
    },
  },
  { k: 'food', n: 'Find', go: () => pApp(appFind) },
  { k: 'jobs', n: 'Work', go: () => pApp(appJobs) },
  { k: 'radio', n: 'Radio', go: () => pApp(appRadio) },
  {
    k: 'bag',
    n: 'Bag',
    go: () => {
      phoneOff();
      openBag();
    },
  },
  {
    k: 'look',
    n: 'My look',
    go: () => {
      phoneOff();
      openWardrobe('own');
    },
  },
  { k: 'stats', n: 'My meter', go: () => pApp(appStats) },
  { k: 'book', n: 'Khata', go: () => pApp(appBook) },
  { k: 'star', n: 'Awards', go: () => pApp(appAwards) },
  { k: 'news', n: 'News', go: () => pApp(appNews) },
  {
    k: 'word',
    n: 'Magic word',
    go: () => {
      PHONE.word = '';
      pApp(appWords);
    },
  },
  { k: 'set', n: 'Settings', go: () => pApp(appSettings) },
];
/* an app: () => ({ n: name of the page in English, t: what it holds, d: its name in Devanagari, or a person, the title of a paper, rows: [{ t, s, e, ic, go(), lr(dir), n(ew) }], html }) */
/* the heading of a page and the line below it, in the language of the game */
const pHead = A => {
  const deva = isDeva(A.d || '');
  if (A.d && !deva) return [A.d, A.t];
  const own = uiLang() !== 'en',
    t = A.n && tr(A.n),
    head = own ? (t && t !== A.n ? t : A.d || A.t) : A.n || A.t;
  return [head, A.t !== head && A.t !== A.n ? A.t : A.s || ''];
};
function pApp(f) {
  PHONE.stack.push([PHONE.app, PHONE.i]);
  PHONE.app = f;
  PHONE.i = 0;
  SND.ui(1);
  pDraw();
}
function pBack() {
  if (PHONE.call) {
    endCall();
    return;
  }
  const s = PHONE.stack.pop();
  if (!s) {
    phoneOff();
    return;
  }
  PHONE.app = s[0];
  PHONE.i = s[1];
  SND.ui(0);
  pDraw();
}
function pDraw() {
  const P = PHONE,
    e = P.el,
    b = e.body;
  e.root.classList.toggle('call', !!P.call);
  if (P.call) {
    b.innerHTML = '<div class="cl"><div class="av"></div><b></b><span></span></div>';
    b.querySelector('.av').textContent = P.call.n[0];
    b.querySelector('b').textContent = P.call.n;
    P.rows = [];
    pFoot('', 'Hang up');
    return;
  }
  if (!P.app) {
    const h = clockH();
    b.innerHTML = `<div class="clk"><b>${phoneTime(h)}</b><span>${esc(UI.ls || 'Mumbai')}</span></div><div class="grid"></div>`;
    const g = b.querySelector('.grid');
    APPS.forEach((a, i) => {
      const q = document.createElement('div'),
        n = a.b ? a.b() : 0;
      q.innerHTML = picSvg(a.k) + `<span>${a.n}</span>` + (n ? `<span class="bdg">${n}</span>` : '');
      q.className = i === P.i ? 'hot' : '';
      q.addEventListener('click', () => {
        P.i = i;
        pGo();
      });
      g.appendChild(q);
    });
    P.rows = APPS;
    P.cols = 4;
    pFoot('Open', 'Put away');
    return;
  }
  const A = P.app(),
    L = (P.rows = A.rows || []);
  P.cols = A.cols || 1;
  P.A = A;
  b.innerHTML = '<div class="hd"><b></b><span></span></div>';
  const [h1, h2] = pHead(A);
  b.querySelector('.hd b').textContent = h1;
  b.querySelector('.hd span').textContent = h2;
  const w = document.createElement('div');
  w.className = A.gal ? 'gal' : A.html ? 'txt' : 'list';
  if (A.pre) {
    const h = document.createElement('div');
    h.className = 'pre';
    h.innerHTML = A.pre;
    b.appendChild(h);
  }
  b.appendChild(w);
  if (A.html) w.innerHTML = A.html;
  P.i = clamp(P.i, 0, Math.max(0, L.length - 1));
  if (!A.html)
    L.forEach((r, i) => {
      const q = document.createElement('div');
      if (A.gal) {
        const c = cv(240, Math.round((240 * r.c.height) / r.c.width));
        c.getContext('2d').drawImage(r.c, 0, 0, c.width, c.height);
        q.appendChild(c);
      } else {
        q.className = 'r' + (r.n ? ' new' : '');
        q.innerHTML = (r.ic ? picSvg(r.ic, 30) : '') + '<div style="min-width:0"><b></b><small></small></div><em></em>';
        q.querySelector('b').textContent = r.t;
        q.querySelector('small').textContent = r.s || '';
        q.querySelector('em').textContent = r.e ?? '';
      }
      q.addEventListener('click', () => {
        P.i = i;
        pGo();
      });
      w.appendChild(q);
    });
  pHot();
  pFoot(A.ok || (L.length ? 'Select' : ''), 'Back');
}
const pFoot = (a, b) => {
  PHONE.el.ft.innerHTML = `<span>${a ? glyph('psel') + ' ' + a : ''}</span><span>${glyph('pback')} ${b}</span>`;
};
function pHot() {
  const P = PHONE,
    w = P.el.body.querySelector('.grid,.list,.gal');
  if (!w) return;
  [...w.children].forEach((q, i) => q.classList.toggle('hot', i === P.i));
  const h = w.children[P.i];
  if (h) h.scrollIntoView({ block: 'nearest' });
}
function pMove(dx, dy) {
  const P = PHONE,
    n = P.rows.length;
  if (P.call || !n) {
    const t = P.el.body.querySelector('.txt');
    if (t && dy) t.scrollTop += dy * 60;
    return;
  }
  const r = P.rows[P.i];
  if (dx && P.cols === 1) {
    if (r && r.lr) {
      r.lr(dx);
      SND.ui(0);
      pDraw();
    }
    return;
  }
  const j = P.i + dx + dy * P.cols;
  if (dy && (j < 0 || j >= n)) {
    P.i = P.cols > 1 ? P.i : (j + n) % n;
  } else P.i = (j + n) % n;
  SND.ui(0);
  pHot();
}
function pGo() {
  const P = PHONE;
  if (P.call) return;
  const r = P.rows[P.i];
  if (!r) return;
  if (r.go) r.go();
  else if (r.lr) {
    r.lr(1);
    SND.ui(1);
    pDraw();
  } else pHot();
}
/* ---------- in and out of the pocket ---------- */
function phoneOn() {
  if (PHONE.on || PANEL.on || PL.dead || PL.sea || GAME.lock > 0 || PL.person.st === 'down') return;
  PHONE.on = true;
  PHONE.app = null;
  PHONE.stack = [];
  PHONE.i = 0;
  PHONE.el.root.classList.add('on');
  document.body.classList.add('ph');
  SND.ui(1);
  pDraw();
  pHand();
  PHONE.el.n.classList.remove('on');
}
function phoneOff() {
  if (!PHONE.on) return;
  if (PHONE.call) endCall(true);
  PHONE.on = false;
  PHONE.el.root.classList.remove('on');
  document.body.classList.remove('ph');
  SND.ui(0);
  pHand();
}
/* the small phone in his hand */
function pHand() {
  const h = PHONE.on && !PL.on && !PL.item && PL.weapon !== 'bat' && !(PL.fightT > 0) && !HERO.umb && !LIFE.eat ? 1 : 0;
  if (HERO.phone !== h) {
    HERO.phone = h;
    const p = PL.person;
    if (p) {
      p.wear = p.wo = null;
      p.var = PHONE.call ? 3 : 1;
    }
  } else if (h && PL.person) p_var(PHONE.call ? 3 : 1);
}
const p_var = v => {
  const p = PL.person;
  if (p.var !== v) {
    p.var = v;
    p.wear = p.wo = null;
  }
};
HOOK.sim.push(dt => {
  const P = PHONE;
  if (P.on) {
    pHand();
    if (PL.dead || PL.sea || (PL.fightT > 0 && !PL.on) || PANEL.on) phoneOff();
    if (P.call) stepCall(dt);
    if ((P.u -= dt) < 0) {
      P.u = 1;
      P.el.tm.textContent = phoneTime(clockH());
      if (P.app === appStats) pDraw();
    }
  } else if (HERO.phone) pHand();
  if (P.nt > 0 && (P.nt -= dt) <= 0) P.el.n.classList.remove('on');
  mailTick(dt);
});
/* ---------- calls ---------- */
/* a call: who, a few lines, then what comes of it */
function callUp(n, lines, then) {
  PHONE.call = { n, lines: lines.slice(), t: 0, st: 0, then };
  SND.ring && SND.ring();
  pDraw();
  pHand();
}
function endCall(quiet) {
  const c = PHONE.call;
  PHONE.call = null;
  if (UI.talking) UI.skip();
  if (!quiet) {
    SND.ui(0);
    pDraw();
  }
  pHand();
  return c;
}
function stepCall(dt) {
  const c = PHONE.call,
    s = PHONE.el.body.querySelector('.cl span');
  c.t += dt;
  if (c.st === 0) {
    if (s) s.textContent = 'ringing' + '.'.repeat(1 + (Math.floor(c.t * 3) % 3));
    if (c.t > 1.5) {
      c.st = 1;
      c.t = 0;
    }
    return;
  }
  if (s) s.textContent = fmtT(c.t);
  if (UI.talking) return;
  const l = c.lines.shift();
  if (l) {
    UI.say(l[0], l[1], l[2] || Math.max(2.2, l[1].length * 0.058));
    return;
  }
  const f = c.then;
  endCall();
  if (f) f();
}
const pickL = L => L[Math.floor(rng() * L.length)];
function appContacts() {
  const m = STORY[GAME.mission],
    up = v => () => {
      v();
    };
  return {
    t: 'Contacts',
    n: 'Contacts',
    d: 'संपर्क',
    ok: 'Call',
    rows: [
      {
        t: 'Sunanda Tai',
        s: m ? 'The next job for the union' : 'Union news',
        ic: 'call',
        go: up(() =>
          callUp(
            'Sunanda Tai',
            m && !GAME.active
              ? [
                  [
                    'Sunanda Tai',
                    pickL([
                      'Arjun! I was about to call. Listen.',
                      'Speak louder, the ladies are practising lezim.',
                      'Have you eaten? Good. Then work.',
                    ]),
                  ],
                  ['Sunanda Tai', m.title + '. The place is on your map now. Go before the rain does.'],
                ]
              : GAME.active
                ? [['Sunanda Tai', 'You are in the middle of something. Finish it, then gossip.']]
                : [
                    [
                      'Sunanda Tai',
                      TURF.some(t => !t.own)
                        ? 'No special orders. There are still corners paying hafta. You know what to do.'
                        : 'Six out of six. Go and sit by the sea, Arjun. That is an order.',
                    ],
                  ],
            () => {
              if (m && !GAME.active) {
                if (!m.mk) missionMarker();
                if (m.mk) UI.setRoute(m.mk);
              } else {
                const t = TURF.filter(t => !t.own && !t.m.hide).sort(
                  (a, b) => hyp(a.ax - PL.x, a.az - PL.z) - hyp(b.ax - PL.x, b.az - PL.z),
                )[0];
                if (t && !GAME.active) UI.setRoute(t.m);
              }
            },
          ),
        ),
      },
      {
        t: 'My taxi',
        s: 'Bring her here',
        ic: 'call',
        go: up(() => {
          if (PL.on && PL.on === GAME.taxi) {
            UI.toast('You are sitting in it');
            return;
          }
          callUp(
            'Bunty, Rathod Motors',
            [
              [
                'Bunty',
                pickL([
                  'Bringing her! I will not touch the radio. Much.',
                  'Two minutes, bhai. City minutes.',
                  'She started at the third try. That is love.',
                ]),
              ],
            ],
            () => bringCar('taxi'),
          );
        }),
      },
      ...ownedCars().map(c => ({
        t: c.n,
        s: whereIs(c),
        ic: 'call',
        go: up(() =>
          callUp('Bunty', [['Bunty', 'The ' + c.n.toLowerCase() + '? On my way. I promise to look at the road.']], () => bringOwned(c)),
        ),
      })),
      {
        t: 'Rathod Motors',
        s: 'A mechanic comes to you',
        ic: 'call',
        go: up(() => {
          const v = PL.on || lastRide,
            ok = v && VEHS.includes(v) && hyp(v.x - PL.x, v.z - PL.z) < 60;
          callUp(
            'Rustom',
            ok
              ? v.hp > 97 && !v.wrecked
                ? [['Rustom', 'Nothing is wrong with it. Something is wrong with your ears.']]
                : [
                    [
                      'Rustom',
                      pickL([
                        'Smoke? White, black, or blue? Never mind, I am sending the boy.',
                        'I told you, gently with the clutch. He is coming.',
                      ]),
                    ],
                    ['Rustom', 'About ' + repairPrice(v) + ' rupees. And stand still, he has only one eye for addresses.'],
                  ]
              : [['Rustom', 'Dikra, stand next to the vehicle, then call me. I do not repair by post.']],
            () => {
              if (ok && (v.hp <= 97 || v.wrecked)) callMechanic();
            },
          );
        }),
      },
      {
        t: 'Ambulance',
        s: 'When it really hurts',
        ic: 'call',
        go: up(() =>
          callUp(
            'Ambulance',
            PL.hp > 95
              ? [['Ambulance', 'You sound healthier than me, sir. Please keep the line free.']]
              : [['Ambulance', 'Do not move, do not drink anything, do not take advice from the crowd. Coming.']],
            () => {
              if (PL.hp <= 95) callAmbulance();
            },
          ),
        ),
      },
      {
        t: 'Cab stand',
        s: 'Somebody else drives',
        ic: 'call',
        go: up(() =>
          callUp(
            'Cab stand',
            [
              [
                'Stand',
                pickL(['A driver calling for a driver! I must write this down.', 'Meter, no arguments, and he likes old songs. Sending.']),
              ],
            ],
            callCab,
          ),
        ),
      },
      {
        t: 'Meera',
        s: 'Reporter',
        ic: 'call',
        go: up(() =>
          callUp(
            'Meera',
            WANTED.stars
              ? [
                  ['Meera', 'I can hear sirens. Tell me everything. Slowly, I am typing.'],
                  ['Meera', 'Lose them first: get out of sight, or let Rustom paint the car.'],
                ]
              : [
                  [
                    'Meera',
                    pickL([
                      'Give me a quote. Something heroic but under ten words.',
                      'My editor wants more taxi and less crime. I told him: same thing.',
                      'The guide maps from the book bazaar have pencil crosses. Forty of them. Coincidence?',
                    ]),
                  ],
                ],
          ),
        ),
      },
      {
        t: 'Aai, at home',
        s: 'You should call more often',
        ic: 'call',
        go: up(() =>
          callUp(
            'Aai',
            [
              [
                'Aai',
                pickL([
                  'Did you eat? What did you eat? That is not food.',
                  'The neighbour’s son bought a car. I said mine drives ten a day.',
                  'Is it raining there? Here it is raining through the roof again. Wear something on the head.',
                  'Your voice sounds thin. Eat ghee.',
                ]),
              ],
              ['Arjun', pickL(['Yes, Aai.', 'Aai, I am driving.', 'I will be home for dinner. Promise.'])],
            ],
            () => {
              if (!LIFE.aai || GAME.t - LIFE.aai > 240) {
                LIFE.aai = GAME.t;
                PL.hp = Math.min(100, PL.hp + 20);
                PL.st = 100;
                UI.toast('You feel better already');
              }
            },
          ),
        ),
      },
      {
        t: 'Rocky',
        s: 'Blocked, twice',
        ic: 'call',
        go: up(() =>
          callUp('Rocky', [['Voice', 'The person you are calling is busy counting his remaining teeth. Please try again later.']]),
        ),
      },
    ],
  };
}
/* cars you own come from the garage file when it is there */
const ownedCars = () => GARAGE.list.filter(c => !c.wreck),
  bringOwned = c => garageSend(c);
/* ---------- messages: story, thanks and jokes, one at a time ---------- */
const MAIL = [
  [
    'm1',
    () => CANON.corners() > 0,
    'Sunanda Tai',
    'First fare of the monsoon and she tipped! Save my number under T for Tai. Work is under W.',
  ],
  ['m2', () => CANON.corners() > 1, 'Kaka', 'Beta, that bat was my opening bat, 1983, Azad Maidan, eleven runs. Hold it with respect.'],
  [
    'm3',
    () => CANON.corners() > 2,
    'Dabbawala Pandurang',
    'Four tiffins, zero spilled! If you ever want honest work on a cycle, come and see me at Churchgate.',
  ],
  [
    'm4',
    () => CANON.corners() > 3,
    'Meera',
    'My editor asked who took Colaba back from the Boys. I wrote: “sources near a taxi”. You are welcome.',
  ],
  ['m5', () => CANON.corners() > 4, 'Unknown number', 'you think this is finish taxi wala. this is not finish. - R. (pls send my shoes)'],
  [
    't1',
    () => TURF.filter(t => t.own).length > 1,
    'Sunanda Tai',
    'Two corners! The chai man at the second one cried. Then he raised his price.',
  ],
  [
    't2',
    () => TURF.filter(t => t.own).length > 3,
    'Meera',
    'Four neighbourhoods. The crews held a meeting. My source says they fought over the chairs.',
  ],
  [
    'f1',
    () => GAME.stats.fares > 2,
    'Meter Down group',
    'Driver Salim: passenger paid me in one-rupee coins. 214 of them. I counted twice.',
  ],
  [
    'f2',
    () => GAME.stats.fares > 9,
    'Sunanda Tai',
    'Ten fares! There is a certificate. It has your name, and also somebody else’s, we reused it.',
  ],
  ['s1', () => LIFE.spent > 900, 'Aai', 'Your cousin saw you in the bazaar with bags. Buy less, eat at home.'],
  ['s2', () => LIFE.meals > 5, 'Doctor Pillai', 'You have eaten six times from a paper plate. I am not angry. I am just writing it down.'],
  ['s3', () => LIFE.look.eyes, 'Meera', 'Were those goggles? At night? I almost respected you.'],
  ['p1', () => WANTED.stars > 2, 'Rustom', 'I hear three sirens. If you are the reason, my back gate is open and I have a lot of paint.'],
  ['r1', () => WX.rain > 0.5 && GAME.t > 200, 'City Water Dept.', 'Rain expected. We also expected it last year. Avoid Hindmata.'],
  [
    'j1',
    () => GAME.t > 420,
    'Meter Down group',
    'Forwarded many times: scientists confirm the horn makes traffic 0% faster and drivers 100% happier.',
  ],
  ['j2', () => GAME.t > 900, 'Aai', 'How do I turn off the torch on this phone. Reply on the phone of the neighbour.'],
  [
    'j3',
    () => GAME.t > 1500,
    'Meter Down group',
    'Bunty: is the Sea Link closed? Salim: no. Bunty: then why am I in the sea? (He is fine. The scooter is not.)',
  ],
  ['j4', () => GAME.t > 2300, 'Landlord', 'Rent. Also the tap. Also who is feeding the crow?'],
];
let mailT = 22;
function mailTick(dt) {
  if ((mailT -= dt) > 0) return;
  mailT = 6;
  if (GAME.active || GAME.war || PL.fightT > 0 || PANEL.on || PHONE.nt > 0) return;
  for (const [id, when, who, txt] of MAIL)
    if (!PHONE.seen[id] && when()) {
      sendMail(who, txt, id);
      mailT = 75;
      return;
    }
}
function sendMail(who, txt, id) {
  if (id) PHONE.seen[id] = 1;
  PHONE.msg.unshift({ who, txt, at: hhmm(clockH()), read: false });
  if (PHONE.msg.length > 30) PHONE.msg.pop();
  const n = PHONE.el.n;
  n.innerHTML = picSvg('msg', 34) + '<div><b></b><span></span></div>';
  n.querySelector('b').textContent = who;
  n.querySelector('span').innerHTML = (txt.length > 44 ? esc(txt.slice(0, 42)) + '…' : esc(txt)) + '  ' + glyph('phone');
  n.classList.add('on');
  PHONE.nt = 5.5;
  SND.jingle('blip');
  if (PHONE.on && !PHONE.app) pDraw();
}
function appMessages() {
  return {
    t: unread() ? unread() + ' new' : 'All read',
    n: 'Messages',
    d: 'संदेश',
    ok: 'Read',
    rows: PHONE.msg.length
      ? PHONE.msg.map(m => ({
          t: m.who,
          s: m.txt.length > 38 ? m.txt.slice(0, 36) + '…' : m.txt,
          n: !m.read,
          go: () => {
            m.read = true;
            pApp(() => ({
              t: m.at,
              d: m.who,
              ok: 'Reply',
              pre: '<div class="bub">' + esc(m.txt) + '</div>' + (m.re ? '<div class="bub me">' + esc(m.re) + '</div>' : ''),
              rows: m.re ? [] : (REPLY[m.who] || ['Okay.', 'Who is this?']).map(r => ({ t: r, ic: 'msg', go: () => answer(m, r) })),
            }));
          },
        }))
      : [{ t: 'Nothing yet', s: 'Somebody will write. Somebody always does.' }],
  };
}
/* he can answer, once; some people cannot leave it at that */
const REPLY = {
  Aai: ['Yes, Aai. Twice.', 'I am driving, Aai!', 'I will be up for dinner.'],
  Aaji: ['Yes, Aaji.', 'I am eating, Aaji.'],
  'Sunanda Tai': ['On my way, Tai.', 'After one chai, Tai.'],
  Kaka: ['Yes, Kaka.', 'It was like that when I got it.'],
  Rustom: ['Yes, Rustom uncle.', 'It was like that when I got it.'],
  Meera: ['No comment.', 'You can quote me on that.'],
  'Meter Down group': ['Haha.', 'Who is Bunty?', 'Stop sending this at 2 am.'],
  Landlord: ['Tomorrow. Certainly.', 'The crow pays rent also?'],
  'Doctor Pillai': ['It was brown bread, doctor.', 'Yes, doctor.'],
};
const AFTER = {
  Aai: ['Good. Wear a sweater. (It is 31 degrees.)', 'You did not say what you ate.'],
  Aaji: ['Good. The goat says hello.'],
  'Sunanda Tai': ['I can see you on the map, Arjun. You are at a tapri.'],
  Kaka: ['Everything was like that when you got it.'],
  Rustom: ['Everything was like that when you got it.'],
  Meera: ['That is going on page one. Spelled wrong.'],
  'Meter Down group': ['Bunty: it is me. Bunty.', 'Salim has left the group. Salim has joined the group.'],
  Landlord: ['The crow is quiet. Think about that.'],
  'Doctor Pillai': ['There is no brown bread in a vada pav.'],
};
function answer(m, r) {
  if (m.re) return;
  m.re = r;
  SND.jingle('blip');
  saveSoon();
  const L = AFTER[m.who];
  if (L && !m.late && rng() < 0.6) PHONE.later = { t: 14 + rng() * 25, who: m.who, txt: pickL(L) };
  pBack();
}
HOOK.sim.push(dt => {
  const q = PHONE.later;
  if (q && (q.t -= dt) < 0 && !GAME.active && !UI.talking) {
    PHONE.later = null;
    sendMail(q.who, q.txt);
    PHONE.msg[0].late = 1;
  }
});
/* ---------- small apps ---------- */
function appBook() {
  const L = KHATA.log;
  return {
    t: 'Balance ₹' + Math.round(PL.money).toLocaleString('en-IN'),
    n: 'Khata',
    d: 'खाता',
    rows: L.length
      ? L.map(l => ({
          t: l.w + (l.c > 1 ? '  ×' + l.c : ''),
          s: 'No. ' + l.n + ', ' + l.t + ', after it ₹' + Math.round(l.b).toLocaleString('en-IN'),
          e: (l.p < 0 ? '−₹' : '+₹') + Math.abs(l.p).toLocaleString('en-IN'),
        }))
      : [{ t: 'Nothing written yet', s: 'Every rupee in and out will be here.' }],
  };
}
function appAwards() {
  const n = Object.keys(AWARD.got).length;
  return {
    t: n + ' of ' + AWARDS.length + (AWARD.off ? '  ·  closed after a magic word' : ''),
    n: 'Awards',
    d: 'बक्षिसे',
    rows: AWARDS.map(([k, a, d, s]) => ({ t: a, s, ic: AWARD.got[k] ? 'star' : 'stats', e: AWARD.got[k] ? 'YES' : '' })).sort(
      (a, b) => (b.e ? 1 : 0) - (a.e ? 1 : 0),
    ),
  };
}
function appWords() {
  const K = Object.keys(MAGIC).filter(w => GAME.done || LIFE.seen['w_' + w]),
    w = PHONE.word || '';
  return {
    t: 'Type it on the keyboard, then Enter',
    n: 'Magic word',
    d: 'जादूचा शब्द',
    ok: w ? 'Say it' : K.length ? 'Say it' : '',
    pre: '<div class="bub word">' + (esc(w) || '…') + '</div>',
    rows: [
      {
        t: w ? 'Say “' + w + '”' : 'What does the city answer to?',
        s: K.length ? 'Or choose one you know' : 'Snacks, weather, wrestlers. People talk.',
        ic: 'word',
        go: () => wordGo(PHONE.word),
      },
      ...K.map(k => ({ t: k, s: MAGIC[k][0], ic: 'word', go: () => wordGo(k) })),
    ],
  };
}
function wordGo(w) {
  if (!w) return;
  const r = sayWord(w);
  PHONE.word = '';
  if (r === null) {
    SND.jingle('fail');
    UI.toast('The phone waits. Nothing happens.');
    pDraw();
    return;
  }
  LIFE.seen['w_' + w.toUpperCase()] = 1;
  phoneOff();
  UI.toast(r);
}
/* the city's own paper: what you did, what the sky does, and what people talk about anyway */
const NEWS = [
  [
    'Pothole celebrates tenth birthday',
    'Residents of Lalbaug brought a cake. The pothole, now deeper than the municipal answer, was garlanded.',
  ],
  ['Local train arrives on time, passengers confused', '“We were not ready,” said a regular. An enquiry will find out how it happened.'],
  ['Crow returns stolen ring', 'Then steals it again. The family has decided to share custody.'],
  ['Man finds parking in Fort', 'He has been advised never to move the car. His wife brings lunch.'],
  ['Vada pav seller refuses to say what is in the chutney', '“If I tell you, I will have to sell you the stall,” he told this newspaper.'],
  ['Lift in Churchgate building works', 'Third-floor uncle, 74, now has no reason to be late and no story to tell.'],
  ['Survey: every Mumbaikar is five minutes away', 'Regardless of where they are.'],
  ['Goat attends wedding, stays for dessert', 'Both families thought it came with the other side.'],
  ['Umbrella lost in July found in January', 'It was opened with full honours.'],
  ['Sea link admired by 4,000 people who were looking for the exit', 'Three of them have started a tea stall.'],
];
function newsNow() {
  const L = [],
    own = TURF.filter(t => t.own).length,
    n = tiffN(),
    d = Math.floor(GAME.t / 420);
  if (WANTED.stars > 1)
    L.push(['Police look for a man in a hurry', 'Witnesses describe him as “a taxi driver, or somebody who drives like one”.']);
  if (WX.rain > 0.3)
    L.push(['It is raining', 'Our correspondent looked out of the window. Low roads near Hindmata are now a lake with a bus stop.']);
  if (own)
    L.push([
      own === 6 ? 'Six out of six: hafta crews out of work' : own + (own > 1 ? ' corners' : ' corner') + ' free of hafta',
      own === 6 ? 'Former crew members are applying at the post office.' : 'Tea prices fell by one rupee, then rose by two.',
    ]);
  if (CANON.corners() > 0)
    L.push(['Taxi union wants honest meters', 'Sunanda Tai: “Our boy Arjun is proof that it is possible. Difficult, but possible.”']);
  if (n) L.push([n + ' lost tiffins come home', 'The Dabbawala Association thanks “a gentleman with a taxi and no lunch of his own”.']);
  if (CRIC.best > 17)
    L.push(['Driver hits ' + CRIC.best + ' in six balls', 'The ball was last seen in an aunty’s balcony. She is not giving it back.']);
  if (RAMP.best > 15)
    L.push(['Flying vehicle reported', 'It was in the air for ' + RAMP.best + ' metres. Air traffic control is not amused.']);
  if (GARAGE.list.length > 2) L.push(['One man, ' + (GARAGE.list.length + 1) + ' vehicles', 'The parking department has sent flowers.']);
  for (let i = 0; i < 5; i++) L.push(NEWS[(d * 3 + i) % NEWS.length]);
  return L;
}
function appNews() {
  return {
    t: 'The Evening Meter',
    n: 'News',
    d: 'बातम्या',
    ok: 'Read',
    rows: newsNow().map(([a, b]) => ({
      t: a,
      s: b.length > 44 ? b.slice(0, 42) + '…' : b,
      go: () => pApp(() => ({ t: 'The Evening Meter', d: a, html: '<div class="bub">' + esc(b) + '</div>' })),
    })),
  };
}
function appRadio() {
  const N = SND.stations || ['Off'],
    S = SND.stationNotes || [''],
    cur = SND.radioOn();
  return {
    t: 'Radio',
    n: 'Radio',
    d: 'रेडिओ',
    ok: 'Play',
    rows: N.map((n, i) => ({
      t: n,
      s: S[i],
      ic: 'radio',
      e: i === cur ? 'ON' : '',
      go: () => {
        let g = 0;
        while (SND.radioOn() !== i && g++ < 6) SND.radio();
        if (i && !PL.on && !LIFE.own.radio) UI.toast('On foot you hear it properly with a transistor radio');
        pDraw();
      },
    })),
  };
}
const STATX = []; /* other files add rows: () => [name, value] */
function appStats() {
  const n = TURF.filter(t => t.own).length,
    km = (PHONE.km || 0) / 1000,
    R = [
      ['Money', '₹' + Math.round(PL.money).toLocaleString('en-IN')],
      ['Story', Math.min(GAME.mission, STORY.length) + ' of ' + STORY.length],
      ['Fares driven', GAME.stats.fares],
      ['Neighbourhoods', n + ' of 6'],
      ['Best lap of the bay', RACE.best ? fmtT(RACE.best) : 'not yet'],
      ['Driven', km.toFixed(1) + ' km'],
      ['Walked', ((PHONE.wm || 0) / 1000).toFixed(1) + ' km'],
      ['Most stars', PHONE.top || 0],
      ['Times fined or patched up', PHONE.oops || 0],
      ['Meals', LIFE.meals],
      ['Spent in shops', '₹' + LIFE.spent.toLocaleString('en-IN')],
      [
        'Presents given',
        '₹' +
          Object.values(LIFE.gifts)
            .reduce((a, b) => a + b, 0)
            .toLocaleString('en-IN'),
      ],
      ...STATX.map(f => f()).filter(Boolean),
    ];
  if (LIFE.mods.length) R.unshift(...LIFE.mods.map(m => [m.n, fmtT(m.t)]));
  return { n: 'My meter', t: 'My meter', d: 'माझं मीटर', rows: R.map(([t, e]) => ({ t, e: String(e) })) };
}
{
  let lx = null,
    lz = 0;
  HOOK.sim.push(() => {
    const P = PHONE;
    if (lx !== null) {
      const d = hyp(PL.x - lx, PL.z - lz);
      if (d < 12) {
        if (PL.on) P.km = (P.km || 0) + d;
        else P.wm = (P.wm || 0) + d;
      }
    }
    lx = PL.x;
    lz = PL.z;
    if (WANTED.stars > (P.top || 0)) P.top = WANTED.stars;
  });
  const of_ = GAME.onFail;
  GAME.onFail = w => {
    PHONE.oops = (PHONE.oops || 0) + 1;
    of_ && of_(w);
  };
}
const FIND = [
  ['Something to eat', 'food', [0, 1, 4, 6, 13, 16, 22, 23, 31, 7]],
  ['Chemist', 'food', [3, 27]],
  ['Shirts and trousers', 'look', [5]],
  ['Saris and kurtas', 'look', [11]],
  ['Shoes', 'look', [17]],
  ['Goggles', 'look', [12]],
  ['Watches', 'look', [15]],
  ['Barber', 'look', [26]],
  ['Books and maps', 'bag', [9, 28]],
  ['Electric goods', 'radio', [8, 32]],
  ['Presents', 'bag', [30, 19, 7]],
  ['Umbrellas', 'bag', [14]],
  ['Printer', 'jobs', [24]],
  ['Hardware', 'jobs', [33, 25]],
  ['Groceries', 'food', [2, 18, 29]],
  ['Photo studio', 'cam', [20]],
];
/* nearest open shop of one trade, from the shop fronts already built round you */
function findShop(bs) {
  let b = 1e9,
    r = null;
  for (const f of BZ.face.values()) {
    const d0 = hyp(f.x - PL.x, f.z - PL.z);
    if (d0 - f.w > b) continue;
    for (let k = 0; k < f.n; k++) {
      if (!bs.includes(f.r[k])) continue;
      const s = bzShop(f, k);
      if (!bzOpen(s)) continue;
      const q = bzP(s, 0, 1.45),
        d = hyp(q[0] - PL.x, q[1] - PL.z);
      if (d < b && !distSolid(q[0], q[1], 0.3)) {
        b = d;
        r = [s, q, d];
      }
    }
  }
  return r;
}
function appFind() {
  return {
    t: 'Nearest open shop',
    n: 'Find',
    d: 'शोधा',
    ok: 'Show the way',
    rows: FIND.map(([t, ic, bs]) => ({
      t,
      ic,
      go: () => {
        const r = findShop(bs);
        if (!r) {
          UI.toast('Nothing open round here. Try the next bazaar.');
          return;
        }
        const [s, q, d] = r;
        if (UI.way) {
          unmark(UI.way);
          UI.way = null;
        }
        UI.way = marker(q[0], q[1], { icon: 'W', r: 1.3, col: [0.4, 1, 1.6], label: s.name });
        UI.setRoute(UI.way);
        UI.toast(s.name + '  ·  ' + Math.round(d) + ' m');
        phoneOff();
      },
    })),
  };
}
/* side work: other files fill this list */
const JOBX = [];
function appJobs() {
  const m = STORY[GAME.mission],
    R = [];
  if (m && m.mk && !GAME.active)
    R.push({
      t: m.title,
      s: 'The story goes on here',
      ic: 'star',
      go: () => {
        UI.setRoute(m.mk);
        phoneOff();
      },
    });
  for (const j of JOBX) {
    const r = j();
    if (r) R.push(r);
  }
  /* whatever he is doing now can be stopped from the first line */ const st = R.filter(r => r.t.startsWith('Stop: '));
  if (st.length) R.unshift(...st.map(r => R.splice(R.indexOf(r), 1)[0]));
  R.push({
    t: 'Taxi fares',
    s: 'Sit in any cab; green hands wave',
    ic: 'jobs',
    go: () => UI.toast('Drive a taxi or rickshaw and look for the green marker'),
  });
  if (CANON.corners() >= 3)
    for (const t of TURF)
      if (!t.own)
        R.push({
          t: t.area,
          s: 'Held by the ' + t.crew,
          ic: 'jobs',
          go: () => {
            UI.setRoute(t.m);
            phoneOff();
          },
        });
  R.push({
    t: 'Necklace Night Race',
    s: 'One lap of the bay',
    ic: 'star',
    go: () => {
      UI.setRoute(RACE.m);
      phoneOff();
    },
  });
  return { n: 'Work', t: 'Paid work and trouble', d: 'काम', ok: 'Show the way', rows: R };
}
function appSettings() {
  const q = (t, L, i, f) => ({ t, e: '‹ ' + L[i] + ' ›', lr: d => f((i + d + L.length) % L.length) }),
    save = () => {
      try {
        localStorage.setItem('kaali-peeli.set', JSON.stringify(SET));
      } catch (e) {}
      syncSettings();
    };
  return {
    t: 'Left and right to change',
    n: 'Settings',
    d: 'सेटिंग्ज',
    ok: 'Change',
    rows: [
      q('Graphics', Q.names, Q.level, i => setQuality(i, true)),
      q(
        'Time of day',
        TOD.map(t => t.name),
        todIndex,
        i => setTOD(i),
      ),
      q('Rain', ['Off', 'On'], WX.target > 0.3 ? 1 : 0, i => {
        WX.auto = false;
        WX.target = i;
      }),
      q('Text size', ['Desk', 'TV'], SET.hud, i => {
        SET.hud = i;
        layoutUI();
        save();
      }),
      q('Vibration', ['Off', 'On'], SET.rumble ? 1 : 0, i => {
        SET.rumble = i;
        PAD.rumble = !!i;
        save();
      }),
      q('Look up, down', ['Normal', 'Inverted'], SET.invert ? 1 : 0, i => {
        SET.invert = i;
        PAD.invert = !!i;
        save();
      }),
      q('Sound', ['0', '1', '2', '3', '4', '5'], Math.round(+$('vol').value * 5), i => {
        $('vol').value = i / 5;
        SND.vol(i / 5);
      }),
      {
        t: 'All settings',
        s: 'Picture, sound, keys, play',
        go: () => {
          phoneOff();
          pauseGame(true);
          openScreen('setm');
        },
      },
    ],
  };
}
function appGallery() {
  return ALBUM.length
    ? {
        t: ALBUM.length + (ALBUM.length > 1 ? ' pictures' : ' picture'),
        n: 'Gallery',
        d: 'छायाचित्रे',
        gal: 1,
        cols: 2,
        ok: 'Save to disk',
        rows: ALBUM.map(a => ({ c: a.c, go: () => savePic(a.c) })),
      }
    : {
        n: 'Gallery',
        t: 'Gallery',
        d: 'छायाचित्रे',
        rows: [{ t: 'No pictures yet', s: 'Open the camera and take one', ic: 'cam', go: () => photoOn() }],
      };
}
function savePic(c) {
  c.toBlob(
    b => {
      const u = URL.createObjectURL(b),
        a = document.createElement('a');
      a.href = u;
      a.download = 'mumbai-' + Date.now() + '.jpg';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(u), 9000);
      UI.toast('Picture saved to your downloads');
    },
    'image/jpeg',
    0.92,
  );
}
/* ---------- the camera: time stands still, you do not ---------- */
const LOOKS_ = [
  ['Natural', ''],
  ['Old film', 'sepia(.55) contrast(1.08) brightness(1.04) saturate(.85)'],
  ['Black and white', 'grayscale(1) contrast(1.16)'],
  ['Monsoon', 'saturate(.68) contrast(1.06) brightness(.94) hue-rotate(-8deg)'],
  ['Film poster', 'saturate(1.55) contrast(1.14)'],
];
const lookPic = c => {
  const f = LOOKS_[PCAM.look || 0][1];
  if (!f) return c;
  const q = cv(c.width, c.height),
    g = q.getContext('2d');
  g.filter = f;
  g.drawImage(c, 0, 0);
  return q;
};
function photoLook() {
  PCAM.look = ((PCAM.look || 0) + 1) % LOOKS_.length;
  $('c').style.filter = LOOKS_[PCAM.look][1];
  SND.ui(0);
  photoBar();
}
const PCAM = { on: false, yaw: 0, pitch: 0, f: 55, p: new V3(), self: false, fl: true, rep: 0 };
function photoOn() {
  const C = PCAM;
  phoneOff();
  C.on = true;
  PHONE.cam = true;
  C.self = false;
  C.f = 55;
  C.yaw = CAM.yaw;
  C.pitch = clamp(CAM.pitch, -0.6, 0.5);
  const y = PL.y + (PL.on ? PL.on.S.h + 0.5 : 1.62);
  C.p.set(PL.x + Math.sin(C.yaw) * 0.35, y, PL.z + Math.cos(C.yaw) * 0.35);
  C.home = C.p.clone();
  document.body.classList.add('phc');
  PHONE.el.pc.classList.add('on');
  $('c').style.filter = LOOKS_[C.look || 0][1];
  photoBar();
  if (!PL.on) LIFE.pose = { st: 'idle', p: [PL.x, PL.y, PL.z, PL.yaw] };
  SND.ui(1);
}
function photoOff() {
  PCAM.on = false;
  $('c').style.filter = '';
  PHONE.cam = null;
  document.body.classList.remove('phc');
  PHONE.el.pc.classList.remove('on');
  LIFE.pose = null;
  CAM.yaw = PCAM.self ? PCAM.yaw + PI : PCAM.yaw;
  CAM.snap = true;
  SND.ui(0);
}
const photoBar = () => {
  PHONE.el.bt.innerHTML = `<span>${glyph('snap')} Take</span><span>${glyph('pzoom')} Zoom</span><span>${glyph('move')} Move</span><span>${glyph('selfie')} ${PCAM.self ? 'Normal' : 'Selfie'}</span><span>${glyph('pflash')} Flash ${PCAM.fl ? 'on' : 'off'}</span><span>${glyph('plook')} ${LOOKS_[PCAM.look || 0][0]}</span><span>${glyph('leave')} Done</span>`;
};
function photoSelf() {
  const C = PCAM;
  C.self = !C.self;
  if (PL.on) {
    C.self = false;
    UI.toast('Get out for a selfie');
  }
  if (C.self) {
    C.yaw = PL.yaw;
    C.pitch = 0;
    C.f = 48;
    LIFE.pose = { st: 'idle', p: [PL.x, PL.y, PL.z, PL.yaw] };
  } else {
    C.p.copy(C.home);
    C.f = 55;
    LIFE.pose = PL.on ? null : { st: 'idle', p: [PL.x, PL.y, PL.z, PL.yaw] };
  }
  photoBar();
}
function photoSnap() {
  const C = PCAM;
  if (C.wait) return;
  C.wait = 1;
  if (C.fl && headSpot) C.pop = 0.12;
  grab = c => {
    keepPhoto(lookPic(c));
    C.wait = 0;
    flash();
    LIFE.pics = (LIFE.pics || 0) + 1;
  };
  setTimeout(() => {
    UI.toast('Saved in the gallery');
    C.wait = 0;
  }, 300);
}
function photoKey(c) {
  if (c === 'Escape' || c === 'KeyP' || c === 'Backspace') photoOff();
  else if (c === 'Enter' || c === 'KeyE' || c === 'Space') photoSnap();
  else if (c === 'KeyF') photoSelf();
  else if (c === 'KeyQ') photoLook();
  else if (c === 'KeyL') {
    PCAM.fl = !PCAM.fl;
    photoBar();
    SND.ui(0);
  }
  return true;
}
/* ---------- keys, mouse and pad while the phone is out ---------- */
function phoneKey(c) {
  /* spelling a magic word */ if (PHONE.app === appWords) {
    if (/^Key[A-Z]$/.test(c)) {
      PHONE.word = ((PHONE.word || '') + c[3]).slice(0, 14);
      SND.ui(0);
      pDraw();
      return true;
    }
    if (c === 'Backspace' && PHONE.word) {
      PHONE.word = PHONE.word.slice(0, -1);
      pDraw();
      return true;
    }
    if (c === 'Enter' && PHONE.i === 0 && PHONE.word) {
      wordGo(PHONE.word);
      return true;
    }
  }
  if (c === 'ArrowUp') pMove(0, -1);
  else if (c === 'ArrowDown') pMove(0, 1);
  else if (c === 'ArrowLeft') pMove(-1, 0);
  else if (c === 'ArrowRight') pMove(1, 0);
  else if (c === 'Enter' || c === 'NumpadEnter' || c === 'KeyE') pGo();
  else if (c === 'Backspace' || c === 'Escape') pBack();
  else if (c === 'KeyP') phoneOff();
  else return false;
  return true;
}
HOOK.key.unshift(c => {
  if (PANEL.on) return false;
  if (PCAM.on) return photoKey(c);
  if (PHONE.on) return phoneKey(c);
  if (c === 'KeyP') {
    if (GAME.active && GAME.active.noPhone) return true;
    phoneOn();
    return true;
  }
  return false;
});
{
  const ok = onKey;
  onKey = function (c) {
    if (c === 'KeyP' && GAME.paused) return;
    ok(c);
  };
  const pp = padPlay;
  padPlay = function () {
    const h = PAD.hit,
      pz = btnOf('pause');
    if (PANEL.on) {
      pp();
      return;
    }
    if (PCAM.on) {
      if (h[0] || h[7]) photoSnap();
      else if (h[1] || h[pz]) photoOff();
      else if (h[3]) photoSelf();
      else if (h[2]) photoKey('KeyL');
      else if (h[4]) photoLook();
      return;
    }
    if (PHONE.on) {
      if (h[12]) pMove(0, -1);
      if (h[13]) pMove(0, 1);
      if (h[14]) pMove(-1, 0);
      if (h[15]) pMove(1, 0);
      if (h[0]) pGo();
      if (h[1]) pBack();
      if (h[pz]) phoneOff();
      for (const k of [0, 1, 12, 13, 14, 15, pz]) h[k] = false;
      pp();
      return;
    }
    /* options pauses, D-pad up is the phone, L1 the headlights */ if (h[pz]) {
      h[pz] = false;
      onKey('Escape');
      return;
    }
    if (h[12]) {
      h[12] = false;
      onKey('KeyP');
      return;
    }
    if (PL.on && h[4]) onKey('KeyL');
    if (!PAD.ps && h[13]) {
      h[13] = false;
      onKey('KeyC');
    }
    pp();
  };
  const at = attack;
  attack = function () {
    if (PCAM.on) {
      photoSnap();
      return;
    }
    if (PHONE.on) {
      pGo();
      return;
    }
    at();
  };
  const ri = readInput;
  readInput = function (dt) {
    const K = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
    if (PHONE.on) for (const k of K) KEY[k] = false;
    ri(dt);
    if (PCAM.on) {
      PCAM.mx = IN.mx;
      PCAM.my = IN.my;
      IN.mx = IN.my = IN.thr = IN.steer = 0;
      IN.brk = PL.on ? 1 : 0;
      IN.run = IN.hb = IN.horn = IN.block = false;
    }
    if (PHONE.on) {
      IN.block = false;
      if (!PL.on && IN.run && PL.sp > 3.6) IN.run = false;
    }
  };
  /* right click goes back, the wheel moves the highlight */ $('c').addEventListener('mousedown', e => {
    if (e.button === 2 && PHONE.on) pBack();
    if (e.button === 2 && PCAM.on) photoOff();
  });
  let wh = 0;
  $('c').addEventListener(
    'wheel',
    e => {
      if (PCAM.on) {
        PCAM.f = clamp(PCAM.f * Math.exp(e.deltaY * 0.0011), LIFE.own.lens ? 7 : 16, 78);
        return;
      }
      if (!PHONE.on || performance.now() - wh < 70) return;
      wh = performance.now();
      pMove(0, Math.sign(e.deltaY));
    },
    { passive: true },
  );
  /* photo mode: the world holds its breath */ const sm = simulate;
  simulate = function (dt) {
    if (PCAM.on) {
      gridVehicles();
      return;
    }
    sm(dt);
  };
  const an = animate;
  animate = function (c, dt) {
    an(c, PCAM.on && c !== PL.person ? 0 : dt);
  };
  const uc = updateCamera;
  updateCamera = function (dt) {
    if (!PCAM.on) {
      uc(dt);
      return;
    }
    const C = PCAM,
      k = C.f / 60,
      se = 0.0022 * (GAME.sens || 1) * k;
    C.yaw = wrapA(C.yaw - MOUSE.dx * se);
    C.pitch = clamp(C.pitch - MOUSE.dy * se, -1.3, 1.2);
    MOUSE.dx = MOUSE.dy = 0;
    if (PAD.on) C.f = clamp(C.f * Math.exp((PAD.b[6] - PAD.b[7]) * 1.2 * dt), LIFE.own.lens ? 7 : 16, 78);
    if (C.self) {
      const y = C.yaw,
        d = 0.92 + (C.f < 40 ? 0.1 : 0);
      LIFE.pose.p[3] = dampA(LIFE.pose.p[3], y, 6, dt);
      PL.yaw = LIFE.pose.p[3];
      syncPerson();
      const a = PL.yaw - 0.16;
      _v1.set(PL.x + Math.sin(a) * d, PL.y + 1.74 + C.pitch * -0.3, PL.z + Math.cos(a) * d);
      camera.position.copy(_v1);
      camera.lookAt(PL.x - Math.cos(a) * -0.1, PL.y + 1.6, PL.z + Math.sin(a) * -0.1);
    } else {
      const s = Math.sin(C.yaw),
        c = Math.cos(C.yaw),
        sp = 3.2 * dt;
      const nx = C.p.x + (s * C.my - c * C.mx) * sp,
        nz = C.p.z + (c * C.my + s * C.mx) * sp;
      if (hyp(nx - C.home.x, nz - C.home.z) < 9 && !distSolid(nx, nz, 0.2)) {
        C.p.x = nx;
        C.p.z = nz;
      }
      if (KEY.Space) C.p.y = Math.min(C.home.y + 3.5, C.p.y + sp * 0.6);
      if (KEY.ShiftLeft) C.p.y = Math.max(groundAt(C.p.x, C.p.z, C.p.y) + 0.25, C.p.y - sp * 0.6);
      camera.position.copy(C.p);
      const cp = Math.cos(C.pitch);
      camera.lookAt(C.p.x + s * cp, C.p.y + Math.sin(C.pitch), C.p.z + c * cp);
    }
    CAM.yaw = C.self ? PL.yaw + PI : C.yaw;
    if (Math.abs(camera.fov - C.f) > 0.01) {
      camera.fov = CAM.fov = C.f;
      camera.updateProjectionMatrix();
    }
    PHONE.el.zm.textContent = (55 / C.f).toFixed(1) + '×';
  };
  const hs = headStep;
  headStep = function () {
    hs();
    const C = PCAM;
    if (!C.on || !headSpot || !headSpot.visible || !(C.pop > 0 || (C.self && C.fl))) return;
    if (C.pop > 0) C.pop -= 0.016;
    const p = camera.position;
    headSpot.position.set(p.x, p.y + 0.08, p.z);
    camera.getWorldDirection(_v1);
    headSpot.target.position.copy(p).addScaledVector(_v1, 6);
    headSpot.intensity = C.self ? 3.2 : 16;
  };
}
/* a selfie: chin up, right arm stretched out to the camera, which is the phone itself */
{
  const pp = procPost;
  procPost = function (c) {
    pp(c);
    if (!PCAM.on || !PCAM.self || c !== PL.person) return;
    const p = camera.position,
      a = c.yaw;
    reach(
      c,
      'R',
      p.x - Math.cos(a) * 0.1 - Math.sin(a) * 0.1,
      p.y - 0.2,
      p.z + Math.sin(a) * 0.1 - Math.cos(a) * 0.1,
      -0.7,
      -0.9,
      0,
      1,
      true,
    );
  };
  const pr = procPre;
  procPre = function (c) {
    pr(c);
    if (PCAM.on && PCAM.self && c === PL.person) {
      adj(5, 1, 0, 0, -0.1);
      adj(4, 0, 0, 1, 0.06);
    }
  };
}
/* ---------- kept between visits ---------- */
HOOK.save.phone = {
  get: () => ({
    msg: PHONE.msg.slice(0, 20),
    pics: LIFE.pics || 0,
    seen: PHONE.seen,
    km: Math.round(PHONE.km || 0),
    wm: Math.round(PHONE.wm || 0),
    top: PHONE.top || 0,
    oops: PHONE.oops || 0,
  }),
  set: v => {
    v = v || {};
    LIFE.pics = v.pics || 0;
    PHONE.later = null;
    PHONE.msg = v.msg || [];
    PHONE.seen = v.seen || {};
    PHONE.km = v.km || 0;
    PHONE.wm = v.wm || 0;
    PHONE.top = v.top || 0;
    PHONE.oops = v.oops || 0;
  },
};
/* until the wardrobe file is there, "My look" lists what he owns */
function ownRows() {
  const R = Object.keys(LIFE.own)
    .filter(k => k.startsWith('w_') && GOODX[k.slice(2)] && usable(k.slice(2)))
    .map(k => {
      const r = goodRow(k.slice(2), 0);
      r.has = () => (hasLook(GOODX[k.slice(2)][3].o) ? 'WEARING' : false);
      r.buy = () => {
        lookSet(GOODX[k.slice(2)][3].o);
        return undefined;
      };
      r.p = null;
      return r;
    });
  R.unshift(
    {
      n: 'Driver’s khaki',
      s: 'What you came in',
      pic: 'shirt',
      p: null,
      show: false,
      look: () => lookApply({ top: 'shirt', head: 'cap', shirt: null, pant: null }),
      buy: () => {
        lookSet({ top: 'shirt', head: 'cap', shirt: null, pant: null });
      },
    },
    {
      n: 'Bare face and wrists',
      s: 'Goggles, watch and kada in the drawer',
      pic: 'eyedrop',
      p: null,
      show: false,
      look: () => lookApply({ eyes: null, wrist: null, kada: 0 }),
      buy: () => {
        lookSet({ eyes: null, wrist: null, kada: 0 });
      },
    },
    {
      n: 'Old black shoes',
      s: '',
      pic: 'leathers',
      p: null,
      show: false,
      look: () => lookApply({ shoes: null }),
      buy: () => {
        lookSet({ shoes: null });
      },
    },
  );
  return R;
}
if (typeof openWardrobe === 'undefined')
  globalThis.openWardrobe = () =>
    openPanel({
      title: 'Arjun’s own clothes',
      dev: 'माझा अवतार',
      rows: ownRows,
      verb: 'Wear',
      back: 'Done',
      turn: 1,
      foot: 'More clothes: tailors, sari shops, shoe shops, opticians and barbers.',
      cam: () => {
        const r = PANEL.L && PANEL.L[PANEL.i],
          f = r && r.id && GOODX[r.id][3];
        return wearCam(f && f.o);
      },
      look: r => {
        if (!r.look) lookApply();
      },
      close: () => lookApply(),
    });
