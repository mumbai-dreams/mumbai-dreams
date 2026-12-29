/* ============================================================
   19p  PLACES: garages, work, races, cricket, ramps and marked finds as small drawn signs on both maps, a key on the big map that
        can switch each kind off, and one line of advice the first time you come near a new kind of place
   ============================================================ */
/* i: the drawing, in a box of 24 */
const SPOTK = {
  garage: {
    n: 'Garage',
    d: 'गॅरेज',
    c: '#ff9a4a',
    i: 'M19.500 7.200a4.600 4.600 0 0 1-6 5.700L7 19.400a2 2 0 0 1-2.800-2.800l6.500-6.500a4.600 4.600 0 0 1 5.700-6l-2.700 2.700.7 2.400 2.400.7z',
    tip: 'Garages: repairs, paint, parts. Your own vehicles stand at Rathod Motors. Drive up and press {act}',
  },
  work: {
    n: 'Work',
    d: 'काम',
    c: '#4fd6d0',
    i: 'M4 8.500h16v10H4zM9 8.500V6h6v2.500h-1.700V7.700h-2.600v.8zM4 12.500h6.500v1.500h3v-1.500H20v1H15v1.700H9v-1.700H4z',
    tip: 'Work on the side: deliveries, the ambulance, towing and more. It gets harder, and pays more, every time',
  },
  race: {
    n: 'Races',
    d: 'शर्यत',
    c: '#e56bff',
    i: 'M6 4h1.800v16H6zM8.500 5h10l-2.300 3.500 2.300 3.500h-10z',
    tip: 'Street race: come in any car or on a motorcycle',
  },
  play: {
    n: 'Cricket',
    d: 'क्रिकेट',
    c: '#8fe06a',
    i: 'M14.500 3.500l3 3-8.500 8.500-3-3zM5.500 14.500l3 3-1.800 1.800a1.200 1.200 0 0 1-1.700 0l-1.300-1.300a1.200 1.200 0 0 1 0-1.700zM17 14.500a2.600 2.600 0 1 1 0 5.200 2.600 2.600 0 0 1 0-5.200z',
    tip: 'Open ground. Somebody always has a bat',
  },
  ramp: {
    n: 'Ramps',
    d: 'उडी',
    c: '#ffd23c',
    i: 'M3 18.500L18 9v9.500zM19.500 8.500h1.800v10h-1.800z',
    tip: 'A ramp somebody left behind. Fast and straight, and hold on',
  },
  find: {
    n: 'Lost tiffins',
    d: 'डबे',
    c: '#ffb84a',
    i: 'M7 10h10v3H7zM7 14h10v3H7zM7 18h10v2.500H7zM8 9c0-6 8-6 8 0h-1.600c0-3.700-4.800-3.700-4.800 0z',
    tip: '',
  },
  mine: {
    n: 'Your vehicles',
    d: 'आपली गाडी',
    c: '#ffffff',
    i: 'M5 13l1.800-5.500h10.400L19 13v5h-2.200v-1.500H7.200V18H5zM7.300 12.500h9.400l-1.100-3.300H8.400z',
    tip: '',
  },
  home: {
    n: 'Home',
    d: 'घर',
    c: '#7fd3ff',
    i: 'M12 4l9 8h-2.500v7.500h-5v-5h-3v5h-5V12H3z',
    tip: 'Home: sleep, change clothes, keep things',
  },
};
const SPOTS = [],
  SPOTF = {},
  _p2 = {};
/* kind, place, name; hide() may take it off the map for a while */
function spotAdd(k, x, z, n, hide) {
  const s = { k, x, z, n, hide };
  SPOTS.push(s);
  return s;
}
const spotShown = s => !SPOTF[s.k] && !(s.hide && s.hide());
function drawSpot(g, x, y, k, s) {
  const q = SPOTK[k];
  g.fillStyle = '#14110d';
  g.beginPath();
  g.arc(x, y, 9.4 * s, 0, TAU);
  g.fill();
  g.fillStyle = q.c;
  g.beginPath();
  g.arc(x, y, 7.9 * s, 0, TAU);
  g.fill();
  if (typeof Path2D === 'undefined') return;
  const p = (_p2[k] = _p2[k] || new Path2D(q.i));
  g.save();
  g.translate(x - 6.6 * s, y - 6.6 * s);
  g.scale(0.55 * s, 0.55 * s);
  g.fillStyle = '#14110d';
  g.fill(p);
  g.restore();
}
{
  const ic = UI.icon,
    bl = UI.blips,
    dm = UI.drawMini,
    dM = UI.drawMap;
  let mini = false;
  UI.icon = function (g, x, y, k, c, s) {
    if (SPOTK[k]) drawSpot(g, x, y, k, s);
    else if (k === 'J') drawSpot(g, x, y, 'work', s * 1.12);
    else ic.call(this, g, x, y, k, c, s);
  };
  UI.blips = function (fn) {
    const R = mini ? 80 / (this.zm || 0.62) : 1e9;
    for (const s of SPOTS) if (spotShown(s) && (!mini || away(s.x, s.z) < R)) fn(s.x, s.z, s.k, SPOTK[s.k].c, s);
    bl.call(this, fn);
  };
  UI.drawMini = function () {
    mini = true;
    try {
      dm.call(this);
    } finally {
      mini = false;
    }
  };
  UI.drawMap = function () {
    dM.call(this);
    mapKey();
  };
  /* a tap close to a sign means the sign */ if (UI.setWay) {
    const sw = UI.setWay;
    UI.setWay = function (x, z) {
      const r = 11 / (this.mapv ? this.mapv.k : 0.3);
      let b = r,
        f = null;
      for (const s of SPOTS) {
        if (!spotShown(s)) continue;
        const d = hyp(s.x - x, s.z - z);
        if (d < b) {
          b = d;
          f = s;
        }
      }
      if (!f) return sw.call(this, x, z);
      const o = sw.call(this, f.x, f.z);
      if (UI.way) {
        UI.way.label = f.n;
        UI.toast(f.n);
      }
      return o;
    };
  }
}
/* ---------- the key beside the big map ---------- */
let keyEl = null,
  keyWas = '';
function mapKey() {
  if (!keyEl) {
    const st = document.createElement('style');
    st.textContent = `#mkey{position:absolute;right:18px;top:18px;width:212px;background:#14110de8;border-radius:5px;padding:12px 10px 10px 14px;color:var(--c);font-size:15px;z-index:3}#mkey h3{font:400 21px/1.1 "Yatra One",serif;color:var(--y);margin:0 0 7px}#mkey button{display:flex;align-items:center;gap:9px;width:100%;background:none;color:inherit;font:inherit;padding:3px 4px;border-radius:4px;text-align:left;cursor:pointer}#mkey button:hover,#mkey button.hot{background:#fff3d61f}#mkey button.off{opacity:.38}#mkey canvas{width:23px;height:23px;flex:none}#mkey em{font:700 15px/1 "Khand",sans-serif;font-style:normal;margin-left:auto;color:#ffe08a}#mkey p{margin:8px 4px 0;font-size:13px;line-height:1.3;color:#cdbd92}`;
    document.head.appendChild(st);
    keyEl = document.createElement('div');
    keyEl.id = 'mkey';
    UI.el.map.appendChild(keyEl);
  }
  const N = {};
  for (const s of SPOTS) if (!(s.hide && s.hide())) N[s.k] = (N[s.k] || 0) + 1;
  const now = JSON.stringify([N, SPOTF, PAD.on]);
  if (now === keyWas) return;
  keyWas = now;
  keyEl.innerHTML = '<h3>नकाशा</h3>';
  for (const [k, q] of Object.entries(SPOTK)) {
    if (!N[k]) continue;
    const b = document.createElement('button');
    b.tabIndex = -1;
    b.className = SPOTF[k] ? 'off' : '';
    b.setAttribute('aria-pressed', String(!SPOTF[k]));
    const c = cv(46, 46);
    drawSpot(c.getContext('2d'), 23, 23, k, 2.2);
    b.appendChild(c);
    const t = document.createElement('span');
    t.textContent = q.n;
    b.appendChild(t);
    const e = document.createElement('em');
    e.textContent = N[k];
    b.appendChild(e);
    b.addEventListener('click', () => {
      if (SPOTF[k]) delete SPOTF[k];
      else SPOTF[k] = 1;
      SND.ui(0);
      saveSoon();
    });
    keyEl.appendChild(b);
  }
  const p = document.createElement('p');
  p.innerHTML = PAD.on ? btnIcon(4) + ' ' + btnIcon(5) + ' Show one kind only' : 'Click a line to hide it';
  keyEl.appendChild(p);
}
/* with a controller the shoulder buttons go through the kinds: all, then one at a time */
let keyI = -1;
{
  const pm = padMap;
  padMap = function (dt) {
    const h = PAD.hit,
      d = h[5] ? 1 : h[4] ? -1 : 0;
    if (d) {
      const K = Object.keys(SPOTK).filter(k => SPOTS.some(s => s.k === k));
      keyI = ((keyI + 1 + d + K.length + 1) % (K.length + 1)) - 1;
      for (const k of K) {
        if (keyI < 0 || K[keyI] === k) delete SPOTF[k];
        else SPOTF[k] = 1;
      }
      SND.ui(0);
      UI.toast(keyI < 0 ? 'Everything' : SPOTK[K[keyI]].n);
    }
    pm(dt);
  };
}
/* ---------- what there is ---------- */
HOOK.load.push(() => {
  for (const P of GPLACE) spotAdd('garage', P.x + Math.sin(P.yaw) * 3, P.z + Math.cos(P.yaw) * 3, P.n + ', ' + P.sub);
  for (const J of GIGS) spotAdd(J.race ? 'race' : 'work', J.x, J.z, J.n, () => !!SIDE.on);
  if (typeof PITCH !== 'undefined') for (const p of PITCH) spotAdd('play', p[0], p[1], 'Open ground for cricket');
  if (typeof RAMPS !== 'undefined')
    RAMPS.forEach((r, i) => {
      let seen = 0;
      const s = spotAdd('ramp', r[0], r[1], 'Ramp', () => !(RAMP.done[i] || LIFE.seen['ramp' + i]));
      s.i = i;
    });
  if (typeof TIFF !== 'undefined')
    TIFF.at.forEach((p, i) => spotAdd('find', p[0], p[1], 'A lost tiffin', () => !!TIFF.got[i] || !TIFF.hint[i]));
  for (const k of [0, 1, 2, 3, 4, 5, 6, 7, 8]) {
    const s = spotAdd('mine', 0, 0, 'Your vehicle', () => {
      const r = k ? GARAGE.list[k - 1] : null,
        v = r && r.v;
      if (!v || v.gone || v === PL.on) return true;
      s.x = v.x;
      s.z = v.z;
      s.n = r.n;
      return false;
    });
  }
});
let spT = 0;
HOOK.sim.push(dt => {
  if ((spT -= dt) > 0) return;
  spT = 0.7;
  if (typeof RAMPS !== 'undefined')
    RAMPS.forEach((r, i) => {
      if (!LIFE.seen['ramp' + i] && away(r[0], r[1]) < 60) LIFE.seen['ramp' + i] = 1;
    });
  if (GAME.active || GAME.war || UI.talking || PANEL.on || PHONE.on) return;
  for (const s of SPOTS) {
    const q = SPOTK[s.k];
    if (!q.tip || LIFE.seen['sp_' + s.k] || !spotShown(s) || away(s.x, s.z) > 34) continue;
    LIFE.seen['sp_' + s.k] = 1;
    UI.toast(q.tip);
    return;
  }
});
HOOK.save.places = {
  get: () => SPOTF,
  set: v => {
    for (const k in SPOTF) delete SPOTF[k];
    Object.assign(SPOTF, v || {});
  },
};
