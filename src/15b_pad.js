/* ============================================================
   15b  CONTROLLER: DualSense, DualShock and Xbox pads. Button prompts, rumble, and every menu from the pad.
   ============================================================ */
const PAD = {
  gp: null,
  on: false,
  ps: true,
  auto: true,
  icons: 'auto',
  rumble: true,
  invert: false,
  id: '',
  b: new Array(20).fill(0),
  hit: new Array(20).fill(false),
  lx: 0,
  ly: 0,
  rx: 0,
  ry: 0,
  rep: 0,
  sel: null,
};
/* action: [keyboard label, PlayStation button, Xbox button when it differs]. Buttons are the browser's standard numbering. */
const BIND = {
  move: ['W A S D', 'L'],
  look: ['Mouse', 'R'],
  run: ['Shift', 0],
  jump: ['Space', 2],
  hit: ['Left click', 1],
  block: ['Right click', 6],
  swap: ['Q', 4],
  enter: ['F', 3],
  act: ['E', 15],
  drop: ['G', 11],
  gas: ['W', 7],
  brake: ['S', 6],
  steer: ['A D', 'L'],
  hand: ['Space', 5],
  horn: ['H', 10],
  radio: ['N', 14],
  lights: ['L', 12, null],
  back: ['B', 11],
  cam: ['C', 8, 12],
  time: ['T', 13],
  rain: ['R', null],
  map: ['M', 17, 8],
  pause: ['Esc', 9],
  ok: ['Enter', 0],
  no: ['Esc', 1],
  way: ['Click', 0],
  clear: ['Click', 2],
  zoom: ['Wheel', 'Z'],
};
const btnOf = a => {
  const q = BIND[a];
  return PAD.ps || q.length < 3 ? q[1] : q[2];
};
/* ---------- button drawings ---------- */
const PADTXT = {
  4: ['L1', 'LB'],
  5: ['R1', 'RB'],
  6: ['L2', 'LT'],
  7: ['R2', 'RT'],
  8: ['CREATE', 'VIEW'],
  9: ['OPTIONS', 'MENU'],
  10: ['L3', 'LS'],
  11: ['R3', 'RS'],
  17: ['TOUCHPAD', 'VIEW'],
};
const PADSHAPE = [
    '<path d="M8 8l8 8M16 8l-8 8" stroke="#9dbcff"/>',
    '<circle cx="12" cy="12" r="4.8" stroke="#ff8a80"/>',
    '<path d="M7.8 7.8h8.4v8.4H7.8z" stroke="#f6aee0"/>',
    '<path d="M12 7l5 8.8H7z" stroke="#84e6b8"/>',
  ],
  PADXB = [
    ['A', '#7fd37a'],
    ['B', '#ff8a80'],
    ['X', '#8ab6ff'],
    ['Y', '#ffd76a'],
  ];
function btnIcon(i) {
  if (i === null || i === undefined) return '';
  if (i === 'L' || i === 'R')
    return `<svg class="pg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.6"/><circle cx="12" cy="12" r="6.2" fill="#fff3d6" stroke="none"/><text x="12" y="15.4" font-size="9.5" fill="#14110d">${i}</text></svg>`;
  if (i === 'Z') return btnIcon(6) + btnIcon(7);
  if (i < 4)
    return PAD.ps
      ? `<svg class="pg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.6"/>${PADSHAPE[i].replace('/>', ' stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')}</svg>`
      : `<svg class="pg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.6"/><text x="12" y="16.6" font-size="13" fill="${PADXB[i][1]}">${PADXB[i][0]}</text></svg>`;
  if (i > 11 && i < 16) {
    const a = ['M9.4 4h5.2v5.4H9.4z', 'M9.4 14.6h5.2V20H9.4z', 'M4 9.4h5.4v5.2H4z', 'M14.6 9.4H20v5.2h-5.4z'][i - 12];
    return `<svg class="pg" viewBox="0 0 24 24"><path class="dp" d="M9.4 2.6h5.2v6.8h6.8v5.2h-6.8v6.8H9.4v-6.8H2.6V9.4h6.8z"/><path d="${a}" fill="#ffd66b" stroke="none"/></svg>`;
  }
  return `<span class="pk">${(PADTXT[i] || ['?', '?'])[PAD.ps ? 0 : 1]}</span>`;
}
const glyph = a => (PAD.on ? btnIcon(btnOf(a)) : `<kbd>${BIND[a][0]}</kbd>`);
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]),
  rich = t => esc(t).replace(/\{(\w+)\}/g, (m, a) => (BIND[a] ? glyph(a) : m));
/* the two control lists shown on the title and pause screens */
const CTRL = {
  foot: [
    ['Jog', 'move'],
    ['Look around', 'look'],
    ['Sprint: hold, or tap W twice', 'run'],
    ['Jump, climb', 'jump'],
    ['Hit, swing or throw', 'hit'],
    ['Block', 'block'],
    ['Pick up, chai, jobs', 'act'],
    ['Put down', 'drop'],
    ['Fists or weapon', 'swap'],
    ['Get in any vehicle', 'enter'],
  ],
  drive: [
    ['Accelerate', 'gas'],
    ['Brake, reverse', 'brake'],
    ['Steer', 'steer'],
    ['Handbrake', 'hand'],
    ['Horn', 'horn'],
    ['Get out', 'enter'],
    ['Radio', 'radio'],
    ['Headlights', 'lights'],
    ['Look back', 'back'],
  ],
  more: [
    ['City map', 'map'],
    ['Camera distance', 'cam'],
    ['Time of day', 'time'],
    ['Rain on or off', 'rain'],
    ['Pause', 'pause'],
  ],
};
const ctrlRows = l =>
  l
    .map(([t, a]) => {
      const g = glyph(a);
      return g ? `<div><span>${t}</span>${g}</div>` : '';
    })
    .join('');
function paintControls() {
  const h = k => `<h3>${{ foot: 'On foot', drive: 'Driving', more: 'Anytime' }[k]}</h3>${ctrlRows(CTRL[k])}`;
  const T = $('keys0'),
    P = $('keys1');
  if (T) T.innerHTML = `<div class="col">${h('foot')}</div><div class="col">${h('drive')}</div>`;
  if (P) P.innerHTML = `<div class="col">${h('foot')}</div><div class="col">${h('drive')}</div><div class="col">${h('more')}</div>`;
  $('mapkeys').innerHTML = PAD.on
    ? `${btnIcon('L')} Move ${btnIcon('Z')} Zoom ${btnIcon(0)} Set waypoint ${btnIcon(1)} Close`
    : 'Drag to move, wheel to zoom, click to set a waypoint';
}
/* a page inside another page may be forbidden to ask for controllers: then there simply is none, and the game goes on */ let PADNO = 0;
const padsNow = () => {
  if (PADNO || !navigator.getGamepads) return [];
  try {
    return [...navigator.getGamepads()].filter(g => g && g.connected);
  } catch (e) {
    PADNO = 1;
    PAD.barred = true;
    console.info('This window does not allow controllers. Open the game file directly in the browser to use one.');
    return [];
  }
};
/* ---------- which device is in the player's hands ---------- */
function setDevice(pad) {
  if (PAD.on === pad) return;
  PAD.on = pad;
  document.body.classList.toggle('pad', pad);
  if (!pad) selectEl(null);
  UI.redraw();
  paintControls();
}
function setIcons(k) {
  PAD.icons = k;
  PAD.ps = k === 'auto' ? PAD.auto : k === 'ps';
  UI.redraw();
  paintControls();
}
function rumble(strong, weak, ms) {
  if (!PAD.on || !PAD.rumble || !PAD.gp) return;
  const a = PAD.gp.vibrationActuator || (PAD.gp.hapticActuators && PAD.gp.hapticActuators[0]);
  try {
    if (a && a.playEffect) {
      const p = a.playEffect('dual-rumble', { startDelay: 0, duration: ms, strongMagnitude: sat(strong), weakMagnitude: sat(weak) });
      p && p.catch && p.catch(() => {});
    } else if (a && a.pulse) a.pulse(sat(strong), ms);
  } catch (e) {}
}
function shake(k) {
  CAM.shake = Math.max(CAM.shake, k);
  rumble(k * k * 1.1, k * 0.8, 70 + k * 230);
}
/* ---------- read the pad once a frame ---------- */
const SONY = /054c|dualsense|dualshock|playstation|wireless controller/i,
  XBOX = /045e|xbox|xinput|x-box/i;
function padRaw(gp) {
  const B = gp.buttons.map(q => (typeof q === 'object' ? q.value || (q.pressed ? 1 : 0) : q)),
    A = gp.axes;
  if (gp.mapping === 'standard' || !SONY.test(gp.id)) return [B, [A[0] || 0, A[1] || 0, A[2] || 0, A[3] || 0]];
  /* a Sony pad the browser did not remap */ const h = A.length > 9 ? A[9] : 2,
    d = h > 1.2 ? -1 : Math.round((h + 1) * 3.5),
    D = (...k) => (k.includes(d) ? 1 : 0);
  return [
    [
      B[1],
      B[2],
      B[0],
      B[3],
      B[4],
      B[5],
      B[6],
      B[7],
      B[8],
      B[9],
      B[10],
      B[11],
      D(7, 0, 1),
      D(3, 4, 5),
      D(5, 6, 7),
      D(1, 2, 3),
      B[12],
      B[13],
    ],
    [A[0] || 0, A[1] || 0, A[2] || 0, A[5] || 0],
  ];
}
const stick = (x, y) => {
  const l = hyp(x, y),
    dz = 0.13;
  if (l < dz) return [0, 0];
  const k = Math.min(1, (l - dz) / (1 - dz - 0.04)) / l;
  return [x * k, y * k];
};
function pollPad(dt) {
  const all = padsNow(),
    gp = window.FAKEPAD || all.find(g => g.mapping === 'standard') || all[0] || null;
  PAD.hit.fill(false);
  if (!gp) {
    if (PAD.gp) {
      PAD.gp = null;
      PAD.b.fill(0);
      PAD.lx = PAD.ly = PAD.rx = PAD.ry = 0;
      if (PAD.on) {
        setDevice(false);
        if (GAME.on && !GAME.paused) {
          pauseGame(true);
          UI.toast('Controller disconnected');
        }
      }
    }
    return;
  }
  if (gp.id !== PAD.id) {
    PAD.id = gp.id;
    PAD.auto = SONY.test(gp.id) || !XBOX.test(gp.id);
    setIcons(PAD.icons);
  }
  PAD.gp = gp;
  const [B, A] = padRaw(gp);
  [PAD.lx, PAD.ly] = stick(A[0], A[1]);
  [PAD.rx, PAD.ry] = stick(A[2], A[3]);
  let any = hyp(PAD.lx, PAD.ly) > 0.3 || hyp(PAD.rx, PAD.ry) > 0.3;
  for (let i = 0; i < 20; i++) {
    const v = B[i] || 0;
    PAD.hit[i] = v > 0.5 && !(PAD.b[i] > 0.5);
    PAD.b[i] = v;
    if (v > 0.5) any = true;
  }
  if (any) setDevice(true);
  if (!PAD.on) return;
  if (!GAME.on || GAME.paused) padMenu(dt);
  else if (UI.mapOpen) padMap(dt);
  else padPlay();
}
function padPlay() {
  const h = PAD.hit,
    v = PL.on;
  if (h[btnOf('pause')]) return onKey('KeyP');
  if (h[btnOf('map')]) return onKey('KeyM');
  if (h[3]) onKey('KeyF');
  if (h[15]) onKey('KeyE');
  if (h[13]) onKey('KeyT');
  if (h[btnOf('cam')]) onKey('KeyC');
  if (v) {
    if (h[14]) onKey('KeyN');
    if (PAD.ps && h[12]) onKey('KeyL');
  } else {
    if (h[2]) onKey('Space');
    if (h[4] || h[14]) onKey('KeyQ');
    if (h[11]) onKey('KeyG');
    if (h[1] || h[7]) attack();
  }
}
/* fills the shared input structure; called from readInput */
function padInput(dt) {
  if (!PAD.on || !PAD.gp) return;
  const b = PAD.b,
    v = PL.on;
  if (PAD.rx || PAD.ry) {
    const c = q => Math.sign(q) * Math.pow(Math.abs(q), 1.5);
    MOUSE.dx += c(PAD.rx) * 1180 * dt;
    MOUSE.dy += c(PAD.ry) * 720 * dt * (PAD.invert ? -1 : 1);
    MOUSE.t = 0;
  }
  if (PAD.lx || PAD.ly) {
    IN.mx = PAD.lx;
    IN.my = -PAD.ly;
  }
  IN.back = IN.back || b[11] > 0.5;
  if (v) {
    IN.steer = PAD.lx ? -Math.sign(PAD.lx) * Math.pow(Math.abs(PAD.lx), 1.35) : IN.steer;
    IN.thr = Math.max(KEY.KeyW || KEY.ArrowUp ? 1 : 0, b[7]);
    IN.brk = Math.max(KEY.KeyS || KEY.ArrowDown ? 1 : 0, b[6]);
    IN.hb = IN.hb || b[5] > 0.5;
    IN.horn = IN.horn || b[10] > 0.5;
    if (v.slip > 2.6 && fxr() < 0.4) rumble(0, sat(v.slip / 16), 60);
  } else {
    IN.run = IN.run || b[0] > 0.5;
    IN.block = IN.block || b[6] > 0.4;
  }
}
/* ---------- menus: move a highlight with the D-pad or left stick ---------- */
function selectEl(e) {
  if (PAD.sel && PAD.sel !== e) PAD.sel.classList.remove('sel');
  PAD.sel = e;
  if (e) {
    e.classList.add('sel');
    e.focus && e.focus({ preventScroll: true });
    e.scrollIntoView && e.scrollIntoView({ block: 'nearest' });
  }
}
const menuEls = () => {
  const r = !GAME.on ? UI.el.title : UI.el.pause;
  return r.classList.contains('on') ? [...r.querySelectorAll('button,input')].filter(e => !e.hidden && e.offsetParent !== null) : [];
};
function padMenu(dt) {
  const L = menuEls();
  if (!L.length) return;
  if (!PAD.sel || !L.includes(PAD.sel)) selectEl(L.find(e => e.id === 'cont') || L[0]);
  const h = PAD.hit;
  if (GAME.on && (h[1] || h[btnOf('pause')])) {
    SND.ui(0);
    pauseGame(false);
    return;
  }
  if (h[0]) {
    SND.ui(1);
    PAD.sel.click();
    return;
  }
  let dx = 0,
    dy = 0;
  if (h[12]) dy = -1;
  else if (h[13]) dy = 1;
  else if (h[14]) dx = -1;
  else if (h[15]) dx = 1;
  else {
    PAD.rep -= dt;
    const x = PAD.lx,
      y = PAD.ly;
    if (Math.max(Math.abs(x), Math.abs(y)) < 0.5) PAD.rep = 0;
    else if (PAD.rep <= 0) {
      PAD.rep = PAD.rep === 0 || PAD.rep < -0.5 ? 0.34 : 0.16;
      if (Math.abs(x) > Math.abs(y)) dx = Math.sign(x);
      else dy = Math.sign(y);
    }
  }
  if (!dx && !dy) return;
  const c = PAD.sel;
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
    const k = along + across * (dy ? 0.35 : 2.4);
    if (k < best) {
      best = k;
      t = e;
    }
  }
  if (t) {
    selectEl(t);
    SND.ui(0);
  }
}
function padMap(dt) {
  const v = UI.mapv,
    h = PAD.hit;
  v.x += ((PAD.lx * 620) / v.k) * dt;
  v.z += ((PAD.ly * 620) / v.k) * dt;
  v.k = clamp(v.k * Math.exp((PAD.b[7] - PAD.b[6]) * 1.6 * dt), 0.12, 2.4);
  if (h[0]) {
    UI.setWay(v.x, v.z);
    SND.ui(1);
  }
  if (h[2] && UI.way) UI.setWay(UI.way.x, UI.way.z);
  if (h[1] || h[btnOf('map')] || h[btnOf('pause')]) UI.map(false);
}
addEventListener('gamepadconnected', e => {
  PAD.id = '';
});
