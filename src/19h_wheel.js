/* ============================================================
   19h  THE WEAPON WHEEL: hold Tab (L1 on a pad) and the city slows down while you choose; 1 to 8 pick at once.
        The map keeps M (touchpad) to itself
   ============================================================ */
const { WHL, armIcon, armName, armOk, closeWheel, pickSlot, swapArm } = (() => {
  const WHL = { on: false, k: 0, held: 0, raw: 1 / 60, x: 0, y: 0, sel: 1, el: null, eight: 'balloon' };
  const SLOTS = [null, 'fist', 'melee', 'gulel', 'rocket', 'ladi', 'sutli', 'dhuaan', 'holi'];
  /* the eight shapes, drawn on a 64 by 64 field */
  const ICONS = {
    fist: '<path d="M15 29c0-4 6-5 7-1 1-5 9-5 9 0 1-5 9-5 9 0 1-4 8-3 8 2v12c0 9-6 15-15 15h-4c-8 0-14-6-14-14z"/><path d="M22.5 28v8M31 28v8M39.5 28v8" fill="none" stroke="var(--g)" stroke-width="2.4" stroke-linecap="round"/><path d="M14 38h17c5 0 5 8 0 8h-9" fill="none" stroke="var(--g)" stroke-width="2.4" stroke-linejoin="round"/>',
    melee:
      '<g transform="rotate(38 32 32)"><path d="M25 7c0-3 14-3 14 0l1 33c0 3-3 5-5 5v14c0 3-6 3-6 0V45c-2 0-5-2-5-5z"/><path d="M29 47h6M29 51h6M29 55h6" stroke="var(--g)" stroke-width="1.8"/></g>',
    gulel:
      '<path d="M32 60V39C21 35 17 27 17 13M32 39c11-4 15-12 15-26" fill="none" stroke="currentColor" stroke-width="6.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M17 15Q24 27 29 27M47 15Q40 27 35 27" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="32" cy="27" r="4.6"/>',
    rocket:
      '<g transform="rotate(38 32 32)"><path d="M32 1c5 5 7 9 7 12H25c0-3 2-7 7-12z"/><path d="M26.5 15h11v19h-11z"/><path d="M26.5 20h11M26.5 28h11" stroke="var(--g)" stroke-width="2.2"/><path d="M36 34v25" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M29 37l-3 8M31 37v10M27.5 36l-6 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></g>',
    ladi: '<path d="M32 4v50" stroke="currentColor" stroke-width="2.2"/><g stroke="currentColor" stroke-width="6" stroke-linecap="round"><path d="M29 12l-9 5M35 12l9 5M29 21l-9 5M35 21l9 5M29 30l-9 5M35 30l9 5M29 39l-9 5M35 39l9 5"/></g><path d="M28 50h8v10h-8z"/>',
    sutli:
      '<circle cx="31" cy="38" r="19"/><path d="M14 32c10 6 24 6 34 0M13 41c10 7 26 7 36 0M24 20c-5 10-5 26 1 36M39 21c5 9 5 25-2 34" fill="none" stroke="var(--g)" stroke-width="2.2"/><path d="M38 21c2-7 6-9 11-9" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M52 4v5M58 7l-4 3M59 13h-5M57 19l-4-3" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    dhuaan:
      '<path d="M21 34h22l-3 5c9 3 11 21-1 21H25c-12 0-10-18-1-21z"/><path d="M19 47c8 3 18 3 26 0" fill="none" stroke="var(--g)" stroke-width="2.2"/><path d="M27 30c-7-5 3-9-1-15s1-9 4-11M36 30c-5-5 5-8 1-14s3-8 6-10" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>',
    balloon:
      '<path d="M32 50c-13-4-17-15-15-26C19 13 26 8 33 8s14 5 15 16c1 11-4 22-16 26z"/><path d="M28 55l4-5 4 5z"/><path d="M24 22c1-5 4-7 7-8" fill="none" stroke="var(--g)" stroke-width="2.6" stroke-linecap="round"/><path d="M10 50l4 3M52 53l5-3M46 58l2 4M17 59l-2 3" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    gulal:
      '<path d="M8 47h48c-2 9-10 12-24 12S10 56 8 47z"/><path d="M14 44c5-13 12-20 18-26 6 6 13 13 18 26z"/><circle cx="20" cy="17" r="3"/><circle cx="44" cy="15" r="3.6"/><circle cx="31" cy="8" r="2.6"/><circle cx="51" cy="27" r="2.4"/><circle cx="12" cy="28" r="2.2"/>',
  };
  const armIcon = (k, s = 1) =>
    `<svg viewBox="0 0 64 64" width="${1.5 * s}em" height="${1.5 * s}em" fill="currentColor" stroke-linejoin="round" aria-hidden="true">${ICONS[k]}</svg>`;
  const armAt = n =>
    n === 8
      ? WPN.cur === 'balloon' || WPN.cur === 'gulal'
        ? WPN.cur
        : WPN.ammo[WHL.eight] > 0
          ? WHL.eight
          : WHL.eight === 'gulal'
            ? 'balloon'
            : 'gulal'
      : SLOTS[n];
  const armOk = a => a === 'fist' || (a === 'melee' ? PL.hasBat || PL.stow || (PL.item && IT[PL.item].w) : WPN.ammo[a] > 0);
  const armName = a =>
    a === 'fist'
      ? ['Fists', 'मुक्का']
      : a === 'melee'
        ? [PL.item && IT[PL.item].w ? IT[PL.item].n : PL.stow ? IT[PL.stow].n : 'Cricket bat', 'दणका']
        : [ARMS[a].n, ARMS[a].dev];
  {
    const st = document.createElement('style');
    st.textContent = `
#whl{left:50%;top:50%;width:460px;height:460px;margin:-230px 0 0 -230px;opacity:0;visibility:hidden;transform:scale(.93);transition:opacity .12s,transform .12s,visibility 0s .12s}#whl.on{opacity:1;visibility:visible;transform:none;transition:opacity .12s,transform .12s}
#whl svg.w{position:absolute;inset:0;overflow:visible}#whl .s path.b{fill:#14110de6;stroke:#fff3d62e;stroke-width:1.5}#whl .s{color:#fff3d6;--g:#14110d}#whl .s.no{color:#fff3d64d}#whl .s.cur path.b{stroke:var(--y);stroke-width:3}#whl .s.pick{color:#14110d;--g:#f5b400}#whl .s.pick path.b{fill:var(--y);stroke:#fff3d6}#whl text{font:700 19px "Khand",sans-serif;text-anchor:middle;fill:currentColor}
#whl .c{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:170px;text-align:center;line-height:1.15;text-shadow:0 1px 4px #000}#whl .c b{display:block;font:400 29px/1.1 "Yatra One",serif;color:var(--y)}#whl .c span{display:block;font-size:18px;font-weight:700}#whl .c i{display:block;font:700 21px/1.2 "Khand",sans-serif;color:#ffe08a}#whl .c u{display:block;text-decoration:none;font-size:12.5px;opacity:.9;margin-top:3px}
#wdim{position:fixed;inset:0;pointer-events:none;background:radial-gradient(circle at 50% 50%,#0b0a08c0 0,#0b0a0890 34%,#0b0a0826 78%);opacity:0;transition:opacity .14s;z-index:1}#wdim.on{opacity:1}
#weap{display:flex;justify-content:flex-end;align-items:center;gap:7px;--g:#0000;text-shadow:0 2px 0 #0009}#weap svg{filter:drop-shadow(0 2px 1px #000a);color:#fff3d6}#weap b{font:700 22px/1 "Khand",sans-serif;color:#ffe08a;padding-top:3px}#weap.pop{animation:pp .28s}`;
    document.head.appendChild(st);
    const d = document.createElement('div');
    d.id = 'whl';
    const P = (r, a) => [(Math.sin(a) * r).toFixed(1), (-Math.cos(a) * r).toFixed(1)].join(' '),
      sect = i => {
        const a = ((i - 0.5) * PI) / 4 + 0.022,
          b = ((i + 0.5) * PI) / 4 - 0.022,
          R = 222,
          q = 104,
          g = 0.024;
        return `M${P(R, a)}A${R} ${R} 0 0 1 ${P(R, b)}L${P(q, b - g)}A${q} ${q} 0 0 0 ${P(q, a + g)}Z`;
      };
    d.innerHTML = `<svg class="w" viewBox="-230 -230 460 460">${[0, 1, 2, 3, 4, 5, 6, 7]
      .map(i => {
        const a = (i * PI) / 4,
          x = Math.sin(a) * 163,
          y = -Math.cos(a) * 163;
        return `<g class="s"><path class="b" d="${sect(i)}"/><g class="ic" transform="translate(${(x - 28).toFixed(1)} ${(y - 36).toFixed(1)}) scale(.875)" fill="currentColor"></g><text x="${x.toFixed(1)}" y="${(y + 37).toFixed(1)}"></text></g>`;
      })
      .join('')}</svg><div class="c"><b></b><span></span><i></i><u></u></div>`;
    WHL.el = d;
    const m = document.createElement('div');
    m.id = 'wdim';
    WHL.dim = m;
  }
  HOOK.load.push(async () => {
    document.body.insertBefore(WHL.dim, $('hud'));
    $('hud').appendChild(WHL.el);
  });
  function paintWheel() {
    const S = WHL.el.querySelectorAll('.s'),
      now = slotOf(armNow());
    for (let i = 0; i < 8; i++) {
      const a = armAt(i + 1),
        g = S[i],
        ok = armOk(a) && !(PL.on && !(ARMS[a] && ARMS[a].lob));
      if (g._a !== a) {
        g._a = a;
        g.querySelector('.ic').innerHTML = ICONS[a];
      }
      g.setAttribute('class', 's' + (ok ? '' : ' no') + (now === i + 1 ? ' cur' : '') + (WHL.sel === i + 1 ? ' pick' : ''));
      const t = ARMS[a] ? String(WPN.ammo[a]) : '',
        e = g.querySelector('text');
      if (e.textContent !== t) e.textContent = t;
    }
    const a = armAt(WHL.sel),
      n = armName(a),
      c = WHL.el.querySelector('.c').children;
    c[0].textContent = n[1];
    c[1].textContent = n[0];
    c[2].textContent = ARMS[a] ? WPN.ammo[a] + ' ' + ARMS[a].unit : '';
    const h =
      WHL.sel === 8
        ? (PAD.on ? `${btnIcon(12)} ` : 'Scroll: ') + (a === 'balloon' ? 'powder instead' : 'balloons instead')
        : a === 'melee' && !armOk(a)
          ? 'Nothing to swing yet'
          : '';
    if (WHL.h !== h) {
      WHL.h = h;
      c[3].innerHTML = h;
    }
  }
  const wheelFree = () =>
    GAME.on && !GAME.paused && !UI.mapOpen && !PL.dead && !PL.sea && !(GAME.lock > 0) && !WPN.off && !(PL.item && !IT[PL.item].w && PL.on);
  function openWheel() {
    WHL.on = true;
    WHL.x = WHL.y = 0;
    WHL.sel = slotOf(armNow());
    WHL.el.classList.add('on');
    WHL.dim.classList.add('on');
    paintWheel();
    ZAP.click();
    if (UI.el.hint) UI.el.hint.classList.remove('on');
  }
  function closeWheel(use) {
    if (!WHL.on) return;
    WHL.on = false;
    WHL.el.classList.remove('on');
    WHL.dim.classList.remove('on');
    if (use) pickSlot(WHL.sel);
  }
  function pickSlot(n, key) {
    let a = armAt(n);
    if (n === 8) {
      if (key && WPN.cur === a) a = a === 'balloon' ? 'gulal' : 'balloon';
      WHL.eight = a;
    }
    if (!armOk(a)) {
      if (a === 'melee') UI.toast('Nothing to swing yet. Pick up a rod, a stick or a plank');
      else emptyArm(a);
      return;
    }
    takeArm(a);
  }
  /* a tap goes back to whatever was in the hand before */
  function swapArm() {
    if (PL.item && !IT[PL.item].w) return false;
    const l = WPN.last,
      now = armNow();
    if (l && l !== now && armOk(l)) return (takeArm(l), true);
    if (WPN.cur) return (takeArm('fist'), true);
    if (now === 'fist' && !PL.hasBat && !PL.stow && WPN.ammo.gulel > 0) return (takeArm('gulel'), true);
    return false;
  }
  {
    const fr = frame;
    frame = function (dt, raw = dt) {
      WHL.raw = dt;
      WHL.k = damp(WHL.k, WHL.on ? 1 : 0, 16, dt);
      if (WHL.k < 0.01) WHL.k = 0;
      fr(dt * lerp(1, 0.1, WHL.k), raw);
    };
    const ri = readInput;
    readInput = function (dt) {
      ri(dt);
      const pad = PAD.on && PAD.b[4] > 0.5,
        h = (KEY.Tab || pad) && wheelFree(),
        r = Math.min(0.05, WHL.raw);
      if (h) {
        WHL.held += r;
        if (!WHL.on && WHL.held > (pad ? 0.17 : 0.1)) openWheel();
      } else {
        if (WHL.on) closeWheel(wheelFree());
        else if (WHL.held > 0) {
          if (PL.on) {
            if (WHL.pad) {
              if (WPN.cur && ARMS[WPN.cur].lob) tossOut();
              else if (btnOf('lights') === 4) onKey('KeyL');
            }
          } else onKey('KeyQ');
        }
        WHL.held = 0;
      }
      if (h) WHL.pad = pad;
      if (!WHL.on) return;
      const mdx = MOUSE.dx,
        mdy = MOUSE.dy;
      MOUSE.dx = MOUSE.dy = 0;
      let x, y, live;
      if (PAD.on) {
        x = PAD.rx;
        y = PAD.ry;
        live = hyp(x, y) > 0.45;
      } else {
        WHL.x += mdx;
        WHL.y += mdy;
        const l = hyp(WHL.x, WHL.y);
        if (l > 90) {
          WHL.x *= 90 / l;
          WHL.y *= 90 / l;
        }
        x = WHL.x;
        y = WHL.y;
        live = l > 24;
      }
      if (live) {
        const s = ((Math.round(Math.atan2(x, -y) / (PI / 4)) + 8) % 8) + 1;
        if (s !== WHL.sel) {
          WHL.sel = s;
          ZAP.click();
          rumble(0, 0.2, 30);
        }
      }
      if (PAD.on && (PAD.hit[12] || PAD.hit[13])) otherHoli();
      paintWheel();
    };
    const pp = padPlay;
    padPlay = function () {
      const h = PAD.hit,
        a = h[4],
        u = h[12],
        d = h[13],
        c = h[8];
      h[4] = false;
      if (WHL.on) h[12] = h[13] = h[1] = h[7] = false;
      pp();
      h[4] = a;
      h[12] = u;
      h[13] = d;
      h[8] = c;
    };
    HOOK.key.push(c => {
      if (c === 'Tab') return true;
      if (WPN.off) return /^Digit[1-8]$|^KeyQ$/.test(c);
      const m = /^Digit([1-8])$/.exec(c);
      if (m) {
        if (PL.dead || PL.sea || GAME.lock > 0) return true;
        if (WHL.on) {
          WHL.sel = +m[1];
          closeWheel(true);
          WHL.held = -9;
        } else pickSlot(+m[1], true);
        return true;
      }
      if (c === 'KeyQ' && !PL.on && !WHL.on) return swapArm();
      return false;
    });
    addEventListener(
      'wheel',
      e => {
        if (WHL.on) {
          e.stopPropagation();
          otherHoli();
        }
      },
      { capture: true, passive: true },
    );
    UI.weapon = function () {
      const e = this.el.weap;
      if (!e) return;
      const it = PL.item && IT[PL.item],
        a = WPN.cur || (PL.weapon === 'bat' ? 'melee' : 'fist'),
        n = it ? it.n : armName(a)[0],
        h = (it && !it.w ? '' : armIcon(a, 0.92)) + `<span>${esc(n)}</span>` + (ARMS[a] ? `<b>${WPN.ammo[a]}</b>` : '');
      if (h === this.wh) return;
      this.wh = h;
      e.innerHTML = h;
      e.classList.remove('pop');
      void e.offsetWidth;
      e.classList.add('pop');
    };
  }
  function otherHoli() {
    if (WHL.sel !== 8) return;
    const a = armAt(8),
      b = a === 'balloon' ? 'gulal' : 'balloon';
    WHL.eight = b;
    if (WPN.cur === a) WPN.cur = b;
    UI.weapon();
    ZAP.click();
    paintWheel();
  }
  /* prompts and the control lists */
  Object.assign(BIND, {
    aim: ['Right click', 6],
    fire: ['Left click', 7],
    wheel: ['Tab', 4],
    arms: ['1 to 8', null],
    toss: ['Left click', 4],
    swap: ['Q', 4],
  });
  {
    const f = CTRL.foot,
      i = f.findIndex(r => r[1] === 'swap');
    f.splice(
      i,
      1,
      ['Weapon wheel: hold', 'wheel'],
      ['Last weapon: tap', 'swap'],
      ['Aim gulel or crackers: hold', 'aim'],
      ['Shoot, throw', 'fire'],
    );
    CTRL.drive.push(['Throw out of the window', 'toss'], ['What to throw: hold', 'wheel']);
  }
  return { WHL, armIcon, armName, armOk, closeWheel, pickSlot, swapArm };
})();
