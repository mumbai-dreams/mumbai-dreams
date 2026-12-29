/* ============================================================
   19j  TALK: stop anybody, look him in the eye and say something. He answers from what he knows, how he feels and what you did to him.
        TALK.start(p)  TALK.end('cut')  TALK.on  TALK.can(p).   A brain of your own may stay in charge of a person and still let him talk: set brain.talk = true
   ============================================================ */
const TALK = (() => {
  const T = {
    on: false,
    p: null,
    m: null,
    k: 0,
    side: 1,
    q: [],
    cur: null,
    t: 0,
    opts: [],
    sel: 0,
    page: 0,
    turns: 0,
    quiet: 0,
    nag: 0,
    away: 0,
    held: true,
    prev: null,
    after: null,
    near: null,
    nearT: 0,
    my: 0,
    deal: null,
    menu: null,
    el: {},
    mate: null,
    push: 0,
    cx: new V3(),
    cl: new V3(),
    f: 40,
  };
  const titleCase = s => (s ? s[0].toUpperCase() + s.slice(1) : ''),
    him = m => (m.f ? 'her' : 'him'),
    his = m => (m.f ? 'her' : 'his'),
    R = () => MINDS.rnd();

  /* ---------- the panel: name, how it stands between you, and what you can say ---------- */
  HOOK.load.push(() => {
    const st = document.createElement('style');
    st.textContent = `
#tk{right:20px;bottom:206px;width:326px;background:#14110df0;border-left:6px solid var(--y);border-radius:3px;opacity:0;visibility:hidden;transform:translateX(16px);transition:opacity .2s,transform .2s,visibility 0s .2s;box-shadow:0 10px 34px #0009;overflow:hidden}#tk.on{opacity:1;visibility:visible;transform:none;transition:opacity .2s,transform .2s}
#tk .h{padding:9px 14px 8px;border-bottom:1px solid #fff3d61f}#tk .h b{display:block;font-size:19px;line-height:1.15;color:var(--y)}#tk .h span{display:block;font-size:14.5px;line-height:1.25;color:#e9dcb8}#tk .h i{display:block;height:4px;margin-top:7px;background:linear-gradient(90deg,#c8402c 0,#6a5a3a 42%,#6a5a3a 58%,#4fa866 100%);border-radius:2px;position:relative}#tk .h i::after{content:"";position:absolute;top:-3px;left:calc(var(--t)*1%);width:4px;height:10px;margin-left:-2px;background:#fff;border-radius:2px;transition:left .5s;box-shadow:0 0 0 1.5px #14110d}
#tk .o{padding:6px 7px 7px;transition:opacity .15s}#tk.wait .o{opacity:.34}#tk button{display:grid;grid-template-columns:27px 1fr;gap:9px;align-items:center;width:100%;text-align:left;background:none;border-radius:3px;min-height:35px;padding:3px 9px 2px 7px;font-size:16.5px;font-weight:600;line-height:1.15;color:var(--c);pointer-events:auto}#tk button u{text-decoration:none;font:700 15px/1 "Khand",sans-serif;height:23px;border-radius:4px;display:grid;place-items:center;padding-top:2px;background:#fff3d61c;color:#fff3d6;border-bottom:2.5px solid var(--kc,#8a7c58)}#tk button.hot{background:var(--c);color:var(--k)}#tk button.hot u{background:var(--k);color:var(--c)}#tk button.a{--kc:#f5b400}#tk button.f{--kc:#4fa866}#tk button.p{--kc:#d5381f}
#tk .g{padding:0 14px 8px;font-size:13px;color:#cdbf99;display:flex;gap:14px;align-items:center}#tk .g kbd{font-size:12px}body.pad #tk button u{font-size:0;color:transparent;background:none;border-bottom:0;height:auto}body.pad #tk button u::before{content:"";width:9px;height:9px;border-radius:50%;background:var(--kc,#8a7c58)}
#say2{display:block;font-size:17.5px;line-height:1.3;color:#ffe9b8;margin-top:3px}#say2:empty{display:none}#say2 span{background:#0b0a08a8;box-decoration-break:clone;-webkit-box-decoration-break:clone;padding:1px 9px 0}
body.tk #act,body.tk #act2,body.tk #next,body.tk #hint,body.tk #speed,body.tk #phn{opacity:0!important}body.tk #sub{bottom:104px;width:min(560px,52vw)}body.tk #subs{width:min(560px,52vw)}body.tk #subs #sub{width:auto}
#act{bottom:54px}#act2{bottom:31px!important}#tk2{left:50%;bottom:8px;transform:translateX(-50%);font-size:15px;font-weight:600;color:#f2e4bf;white-space:nowrap;opacity:0;transition:opacity .15s;display:flex;gap:7px;align-items:center}#tk2.on{opacity:.95}`;
    document.head.appendChild(st);
    const d = document.createElement('div');
    d.id = 'tk';
    d.setAttribute('role', 'menu');
    d.innerHTML = '<div class="h"><b></b><span></span><i></i></div><div class="o"></div><div class="g"></div>';
    $('hud').appendChild(d);
    const s = document.createElement('span');
    s.id = 'say2';
    const sb = $('sub');
    sb && sb.appendChild(s);
    const p2 = document.createElement('div');
    p2.id = 'tk2';
    p2.className = 'sh';
    $('hud').appendChild(p2);
    T.el = {
      box: d,
      name: d.querySelector('b'),
      sub: d.querySelector('span'),
      bar: d.querySelector('i'),
      list: d.querySelector('.o'),
      foot: d.querySelector('.g'),
      say2: s,
      p2,
    };
    for (const k of ['Enter', 'Backspace']) GAMEKEYS.add(k);
    BIND.talk = ['Y', 14];
    CTRL.foot.push(['Talk to somebody', 'talk']);
    $('c').addEventListener(
      'wheel',
      e => {
        if (T.on) move(Math.sign(e.deltaY));
      },
      { passive: true },
    );
  });
  /* anybody else's subtitle clears the second line */
  HOOK.draw.push(() => {
    if (T.said && UI.talking !== T.said) {
      T.said = null;
      if (T.el.say2) T.el.say2.textContent = '';
    }
  });
  /* where the subtitles have a voice of their own (19i), only their box is used: the voice here is VOICE */
  function put(who, x, s) {
    if (typeof SUBS === 'undefined') {
      UI.say(who, x, s);
      return;
    }
    SUBS.quiet();
    SUBS.cur = null;
    const E = UI.el,
      C = who === 'Arjun' && typeof CAST !== 'undefined' && CAST.find && CAST[CAST.find(who)];
    E.who.textContent = who;
    E.who.style.color = (C && C.col) || '';
    E.line.textContent = x;
    E.sub.classList.toggle('dev', /[\u0900-\u097f]/.test(x));
    E.sub.classList.add('on');
    UI.talking = { t: s };
  }
  function subtitle(who, b, lang, s) {
    const [x, y] = WORDS.show(b, lang);
    if (T.onsay) T.onsay(who, b, lang);
    if (!x) return;
    put(who, x, s);
    T.said = UI.talking;
    const e = T.el.say2;
    if (e) {
      e.textContent = '';
      if (y) {
        const q = document.createElement('span');
        q.textContent = y;
        e.appendChild(q);
      }
    }
  }
  T.subtitle = subtitle;
  const STATE = m =>
    m.trust < -0.3
      ? 'has not forgiven you'
      : m.fear > 0.45
        ? 'afraid of you'
        : m.trust < -0.1
          ? 'does not trust you'
          : m.trust > 0.42
            ? 'your friend'
            : m.trust > 0.2
              ? 'likes you'
              : m.mood < -0.3
                ? 'having a bad day'
                : {
                    brave: 'afraid of nobody',
                    timid: 'a little nervous',
                    proud: m.f ? 'has her pride' : 'has his pride',
                    kind: 'warm-hearted',
                    hurry: 'in a hurry',
                    nosy: 'loves to talk',
                  }[m.tp];
  function head() {
    const m = T.m,
      e = T.el,
      t = MINDS.title(T.p, ''),
      L = [];
    if (!e.name) return;
    if (m.knows && !m.kw && m.fam !== 'man' && m.fam !== 'woman') L.push(MINDS.titleOf(m));
    if (m.kw) L.push(WORDS.trade(m) || MINDS.titleOf(m));
    if (m.kh) L.push('from ' + m.home);
    L.push(STATE(m));
    const s = titleCase(L.filter(Boolean).join('  ·  ')),
      k = Math.round(50 + m.trust * 48);
    if (s !== T.hs || k !== T.hk || t !== T.ht) {
      T.hs = s;
      T.hk = k;
      T.ht = t;
      e.name.textContent = titleCase(t);
      e.sub.textContent = s;
      e.bar.style.setProperty('--t', String(k));
    }
  }
  function paint() {
    const e = T.el;
    if (!e.list) return;
    e.list.textContent = '';
    T.opts.forEach((o, i) => {
      const b = document.createElement('button'),
        u = document.createElement('u'),
        s = document.createElement('span');
      u.textContent = i + 1;
      s.textContent = o.t;
      b.className = o.k;
      b.tabIndex = -1;
      b.append(u, s);
      b.addEventListener('mouseenter', () => {
        if (MOUSE.free || !MOUSE.locked) {
          T.sel = i;
          hot();
        }
      });
      b.addEventListener('mousedown', ev => {
        ev.preventDefault();
        ev.stopPropagation();
        choose(i);
      });
      e.list.appendChild(b);
    });
    hot();
    e.foot.innerHTML = PAD.on
      ? `<span>${btnIcon(12)}${btnIcon(13)} choose  ${btnIcon(0)} say it</span><span>walk away to end</span>`
      : '<span><kbd>1</kbd> to <kbd>5</kbd> or mouse</span><span>walk away to end</span>';
  }
  const hot = () => {
    const L = T.el.list && T.el.list.children;
    if (L) for (let i = 0; i < L.length; i++) L[i].classList.toggle('hot', i === T.sel);
  };
  function move(d) {
    if (!T.opts.length || !open()) return;
    T.sel = (T.sel + d + T.opts.length) % T.opts.length;
    hot();
    SND.ui(0);
  }
  /* you may answer as soon as his last breath has begun */
  const open = () => T.on && !T.q.length && T.opts.length > 0 && (!T.cur || T.cur.who !== 'me');

  /* ---------- who can be spoken to ---------- */
  const can = p =>
    !!p &&
    !p.gone &&
    p !== PL.person &&
    p.st !== 'down' &&
    p.st !== 'hit' &&
    p.mode !== 'flee' &&
    !p.foe &&
    !p.hold &&
    !p.cross &&
    !p.scrap &&
    !(FARE.st === 1 && FARE.p === p) &&
    (p.friend ? !GAME.war : !p.brain || !!p.brain.talk) &&
    Math.abs(p.y - PL.y) < 1.4;
  /* he has the police on the line */ const calling = p => !!NOTICE.call && NOTICE.call.p === p;
  function look() {
    let b = 9,
      f = null;
    const fx = Math.sin(PL.yaw),
      fz = Math.cos(PL.yaw),
      cx = Math.sin(CAM.yaw),
      cz = Math.cos(CAM.yaw);
    for (const p of PEDS) {
      const dx = p.x - PL.x,
        dz = p.z - PL.z;
      if (dx > 2.5 || dx < -2.5 || dz > 2.5 || dz < -2.5) continue;
      const d = hyp(dx, dz);
      if (d > (p.st === 'sit' ? 2.5 : 2.3) || !can(p)) continue;
      const l = d || 1,
        a = Math.max((dx * fx + dz * fz) / l, (dx * cx + dz * cz) / l);
      if ((a < 0.2 && d > 0.85) || GAME.t < (p.mind ? p.mind.refT - 11 : 0)) continue;
      const s = d - a * 0.9 - (p === T.near ? 0.3 : 0) - (calling(p) ? 1 : 0);
      if (s < b) {
        b = s;
        f = p;
      }
    }
    return f;
  }
  const PROMPT = {
      txt: '',
      fn: () => {
        if (T.near) start(T.near);
      },
    },
    free = () =>
      !T.on &&
      !PL.on &&
      !PL.dead &&
      !PL.sea &&
      !PL.air &&
      !(GAME.lock > 0) &&
      !GAME.fade &&
      !GAME.war &&
      !RACE.on &&
      PL.person.st !== 'down' &&
      !(PL.fightT > 0) &&
      !PL.act &&
      !UI.mapOpen &&
      !(typeof PANEL !== 'undefined' && PANEL.on) &&
      !(typeof PHONE !== 'undefined' && PHONE.on) &&
      !(typeof PCAM !== 'undefined' && PCAM.on) &&
      !(typeof LIFE !== 'undefined' && LIFE.pose) &&
      !MINDS.scene();
  /* while two people talk, whatever is in your hand is put away and its keys are asleep */ const arms = off => {
    if (typeof armsOff !== 'function') return;
    if (off) {
      if (!WPN.off) {
        T.arms = true;
        armsOff(true);
      }
    } else if (T.arms) {
      T.arms = false;
      armsOff(false);
    }
  };
  {
    const fa = findAction;
    findAction = function () {
      fa();
      if (T.on) {
        GAME.act = null;
        return;
      }
      const p = T.near;
      if (p && !GAME.act && free())
        for (const h of HOOK.act) {
          const q = h();
          if (q) {
            GAME.act = q;
            break;
          }
        }
      const a = GAME.act;
      let two = '';
      if (p && free()) {
        const loose = a && /^(Pick up|Eat|Drink)/.test(a.txt) && hyp(p.x - PL.x, p.z - PL.z) < 1.5;
        if (!a || loose) GAME.act = PROMPT;
        else two = PROMPT.txt;
      }
      if (two !== T.two) {
        T.two = two;
        const e = T.el.p2;
        if (e) {
          e.classList.toggle('on', !!two);
          if (two) e.innerHTML = glyph('talk') + '<span>' + esc(two) + '</span>';
        }
      }
    };
  }

  /* ---------- the lines: a queue of breaths, each with its mouth, its words and its gesture ---------- */
  const read = b => 0.7 + Math.max(b.e.length * 0.036, b.d ? b.d.length * 0.044 : 0);
  function speak(who, L, o) {
    if (!L) return;
    L.b.forEach((b, i) =>
      T.q.push({ who, d: b.d, e: b.e, g: b.g, lang: L.lang, pt: o && o.pt, fn: (i === L.b.length - 1 && o && o.fn) || null }),
    );
  }
  /* what Arjun's hands do while he says it */ const HANDS = {
    r_insult: 'wag',
    r_dare: 'stop',
    r_praise: 'thumb',
    r_bye: 'hail',
    r_sorry: 'namaste',
    r_ride: 'point',
    r_move: 'calm',
    r_warn: 'stop',
    r_threat: 'wag',
    r_way: 'shrug',
    r_haggle: 'no',
    r_joke: 'calm',
    r_gang: 'shrug',
  };
  const me = (g, v, o) => {
      const L = WORDS.line(T.p, g, v, true),
        h = HANDS[g];
      if (L && h && !L.b[0].g.length && R() < 0.8) {
        L.b[0].g = [h];
        if (h === 'point') {
          const c = cabNear();
          if (c) o = Object.assign({ pt: [c.x, c.z] }, o);
          else L.b[0].g = [];
        }
      }
      speak('me', L, o);
    },
    hi = (g, v, o) => {
      const L = WORDS.line(T.p, g, v);
      speak('p', L, o);
      if (!L && o && o.fn) o.fn();
      return !!L;
    };
  const then = fn => T.q.push({ who: '', d: '', e: '', g: [], fn });
  function begin(b) {
    T.cur = b;
    T.t = 0;
    if (!b.who) {
      b.dur = 0;
      return;
    }
    const p = b.who === 'me' ? PL.person : T.p,
      nm = b.who === 'me' ? 'Arjun' : titleCase(MINDS.title(T.p, '')),
      v = VOICE.say(p, b, b.lang, b.who === 'me' ? 0.8 : 1);
    b.dur = clamp(Math.max(v + 0.18, read(b)), 0.9, 8);
    subtitle(nm, b, b.lang, b.dur + 0.5);
    p.jaw = v || b.dur * 0.8;
    if (b.who === 'p') T.push = 1;
    T.el.box.classList.toggle('wait', !open());
    for (const g of b.g)
      if (g === 'laugh') {
        MINDS.clip(p, 'laugh', b.dur + 0.4);
        if (T.mate && !T.mate.gone && T.mate.st !== 'sit' && T.mate.st !== 'down') MINDS.clip(T.mate, 'laugh', b.dur + 1);
      } else if (g === 'point' && b.pt) MINDS.gesture(p, 'point', Math.min(b.dur + 0.3, 3.6), b.pt[0], b.pt[1]);
      else if (g !== 'point') MINDS.gesture(p, g);
  }
  function next() {
    const c = T.cur;
    T.cur = null;
    if (c && c.fn) c.fn();
    if (!T.on) return;
    if (T.q.length) begin(T.q.shift());
    if (!T.on) return;
    if (!T.opts.length && !T.q.length && (!T.cur || (T.cur.who === 'p' && !T.cur.fn))) offer();
    T.el.box.classList.toggle('wait', !open());
  }
  function choose(i) {
    if (!open()) {
      if (T.on) skip();
      return;
    }
    const o = T.opts[i];
    if (!o) return;
    T.sel = i;
    SND.ui(1);
    T.quiet = 0;
    T.nag = 0;
    if (T.cur && T.cur.fn) T.cur.fn();
    T.cur = null;
    if (!T.on) return;
    if (o.id !== 'more') {
      T.opts = [];
      T.page = 0;
    }
    o.run();
    if (o.id === 'more') return;
    T.turns++;
    T.opts = T.opts || [];
    if (!T.cur) next();
    else T.el.box.classList.add('wait');
  }
  function skip() {
    if (T.cur && T.t > 0.15) {
      VOICE.stop();
      T.t = T.cur.dur;
    }
  }

  /* ---------- starting and ending ---------- */
  function talkBrain(p, dt) {
    if (!T.on || T.p !== p) {
      p.brain = null;
      return;
    }
    if (p.stun > 0) p.stun -= dt;
    if (p.st === 'down' || p.mode === 'flee' || p.st === 'hit') {
      const P = T.prev;
      end('hurt');
      if (P && P.brain) p.brain = null;
      pedAI(p, dt);
      return;
    }
    const m = T.m,
      dx = PL.x - p.x,
      dz = PL.z - p.z,
      ty = Math.atan2(dx, dz),
      mine = T.cur && T.cur.who === 'p';
    MINDS.lookAt(p, PL.x, PL.z, 0.3, PL.y + 1.62);
    p.sp = damp(p.sp, 0, 9, dt);
    if (T.swing) {
      /* round on the wall, legs and all */ const w = T.swing;
      w.t += dt;
      const k = smooth(0, 1.15, w.t);
      p.yaw = w.y + w.a * k;
      p.x = w.x + w.dx * k;
      p.z = w.z + w.dz * k;
      p.y = w.h + 0.1 * Math.sin(k * PI);
      p.st = 'sit';
      if (k >= 1) {
        p.y = w.h;
        T.swing = null;
      }
      return;
    }
    if (T.prev.sit) {
      p.st = 'sit';
      m.twT = clamp(wrapA(ty - p.yaw - (p.dyaw || 0)), -0.8, 0.8) * 0.85;
      return;
    }
    const g =
      p.mg && p.mg.k === 'point' && p.mg.t < p.mg.d - 0.4 ? clamp(wrapA(Math.atan2(p.mg.x - p.x, p.mg.z - p.z) - ty), -0.7, 0.7) : 0;
    p.yaw = dampA(p.yaw, ty + g, 6, dt);
    if (p.sp > 0.1) {
      p.x += Math.sin(p.yaw) * p.sp * dt * 0.4;
      p.z += Math.cos(p.yaw) * p.sp * dt * 0.4;
    }
    p.st = mine ? 'talk' : 'listen';
  }
  /* somebody who sits on the sea wall with his back to you turns round to face you */
  function swing(p) {
    const a = wrapA(Math.atan2(PL.x - p.x, PL.z - p.z) - p.yaw - (p.dyaw || 0));
    if (Math.abs(a) < 1.75 || p.sc || p.fix) return null;
    for (const q of SEAWALL) {
      const ex = p.x - q.x,
        ez = p.z - q.z;
      if (Math.abs(ex) + Math.abs(ez) > q.l + 2) continue;
      const c = Math.cos(q.yaw),
        n = Math.sin(q.yaw),
        u = ex * c - ez * n,
        v = ex * n + ez * c;
      if (Math.abs(u) < q.l / 2 + 0.5 && Math.abs(v) < 0.8)
        return { t: 0, y: p.yaw, a: a < 0 ? -PI : PI, x: p.x, z: p.z, h: p.y, dx: -2 * v * n, dz: -2 * v * c };
    }
    return null;
  }
  /* not everybody has time for you, and somebody you have wronged has nothing to say. Ask a second time and he listens */
  const RUSH = () => (DAY.h > 8 && DAY.h < 10.7) || (DAY.h > 17.3 && DAY.h < 20.3);
  function refuses(p, m) {
    if (GAME.t < m.refT || calling(p)) return false;
    if (!(m.trust < -0.5) && !(m.tp === 'hurry' && !m.met && p.mode === 'walk' && !p.brain && RUSH() && R() < 0.45)) return false;
    m.refT = GAME.t + 14;
    m.refused = (m.refused || 0) + 1;
    MINDS.lookAt(p, PL.x, PL.z, 1.6, PL.y + 1.6);
    STREET.say(p, 'busy', null, 1);
    T.near = null;
    T.nearT = 0.3;
    return true;
  }
  function start(p) {
    if (T.on || !can(p)) return false;
    const m = MINDS.of(p);
    if (refuses(p, m)) return true;
    T.on = true;
    T.calling = false;
    T.tried = 0;
    T.vt = T.blk = 0;
    T.cut = false;
    T.p = p;
    T.m = m;
    T.q.length = 0;
    T.cur = null;
    T.opts = [];
    T.sel = T.page = T.turns = T.quiet = T.nag = T.away = 0;
    T.after = T.deal = T.menu = null;
    T.held = true;
    T.near = null;
    T.t0 = GAME.t;
    T.zoom = CAM.zoom;
    T.pat = 4 + m.pat * 7 + (m.trust > 0.3 ? 5 : 0);
    T.prev = { brain: p.brain || null, st: p.st, yaw: p.yaw, sit: p.st === 'sit' || p.mode === 'sit', keep: !!p.keep };
    p.keep = true;
    p.brain = talkBrain;
    T.mate = null;
    T.swing = T.prev.sit ? swing(p) : null;
    let b = 1.7;
    for (const q of PEDS) {
      if (q === p || q.st === 'down' || q.foe || Math.abs(q.x - p.x) > 1.7 || Math.abs(q.z - p.z) > 1.7) continue;
      const d = hyp(q.x - p.x, q.z - p.z);
      if (d < b && Math.abs(q.sp) < 0.3) {
        b = d;
        T.mate = q;
      }
    }
    STREET.hush();
    if (typeof phoneOff === 'function' && PHONE.on) phoneOff();
    arms(true);
    PL.act = null;
    PL.block = false;
    MOUSE.l = MOUSE.r = false;
    MOUSE.dx = MOUSE.dy = 0;
    PL.yaw = Math.atan2(p.x - PL.x, p.z - PL.z);
    chooseView();
    document.body.classList.add('tk');
    head();
    paint();
    T.el.box.classList.add('on');
    T.el.p2 && T.el.p2.classList.remove('on');
    T.two = '';
    if (calling(p)) {
      T.calling = true;
      hi('on_phone');
      offer();
      next();
      return true;
    }
    hi('greet');
    const a = m.met || m.trust < -0.05 || m.fear > 0.3 || R() > 0.34 ? null : asks();
    if (a) {
      hi(a.q);
      T.opts = a.o;
      paint();
    } else offer();
    next();
    return true;
  }
  function end(why) {
    if (!T.on) return;
    const p = T.p,
      m = T.m,
      P = T.prev;
    T.on = false;
    arms(false);
    T.q.length = 0;
    T.cur = null;
    T.opts = [];
    T.mate = null;
    m.twT = 0;
    m.met++;
    m.last = GAME.t;
    m.clip = null;
    document.body.classList.remove('tk');
    T.el.box.classList.remove('on');
    PL.person.jaw = 0;
    if (why !== 'walk') VOICE.stop();
    CAM.zoom = T.zoom;
    CAM.yaw = PL.yaw;
    MOUSE.dx = MOUSE.dy = 0;
    if (T.swing) {
      const w = T.swing;
      T.swing = null;
      p.yaw = w.y + w.a;
      p.x = w.x + w.dx;
      p.z = w.z + w.dz;
      p.y = w.h;
    }
    if (p.brain === talkBrain) p.brain = P.brain;
    p.keep = P.keep;
    if (p.st !== 'down' && p.mode !== 'flee' && p.st !== 'hit') {
      p.st = P.sit ? 'sit' : p.mode === 'walk' || p.mode === 'roam' ? 'walk' : 'idle';
      if (p.mode === 'stand' || p.mode === 'stay' || p.mode === 'keep') m.home0 = P.yaw;
      if (p.tm !== undefined && p.tm < 4) p.tm = 4;
    }
    if (Math.abs(m.trust) > 0.16 || m.met > 1) MINDS.remember(p);
    if (why === 'walk' || why === 'cut') {
      MINDS.feel(p, '', why === 'walk' && T.turns < 1 ? -0.05 : 0, 0, -0.03);
      const L = WORDS.line(p, why, null);
      if (L && !p.gone && p.st !== 'down' && !PL.dead) {
        const b = L.b[0],
          v = VOICE.say(p, b, L.lang, 1);
        p.jaw = v;
        subtitle(titleCase(MINDS.title(p, '')), b, L.lang, Math.max(v, read(b)) + 0.3);
        for (const g of b.g) MINDS.gesture(p, g);
        if (why === 'walk') MINDS.lookAt(p, PL.x, PL.z, 2.5, PL.y + 1.6);
      }
    }
    const f = T.after;
    T.after = null;
    if (f && !p.gone && p.st !== 'down' && p.mode !== 'flee') f(p, m);
    if (typeof saveGame === 'function' && !GAME.active) saveGame();
  }

  /* ---------- the picture: over your shoulder, on whichever side is clear, a little closer while the other one speaks ---------- */
  function view(side, back, out, o) {
    const p = T.p,
      dx = p.x - PL.x,
      dz = p.z - PL.z,
      d = hyp(dx, dz) || 1,
      fx = dx / d,
      fz = dz / d,
      rx = -fz * side,
      rz = fx * side,
      hy = p.y + (T.prev && T.prev.sit ? 1.27 : 1.6) * (p.o.size || 1);
    o.x = PL.x - fx * back + rx * out;
    o.z = PL.z - fz * back + rz * out;
    o.y = lerp(PL.y + 1.6, hy, 0.3) + 0.07;
    o.lx = p.x - fx * 0.25 - rx * 0.2;
    o.lz = p.z - fz * 0.25 - rz * 0.2;
    o.ly = hy - 0.115;
    return o;
  }
  const _v = {},
    _u = {};
  function clearView(side, back, out) {
    view(side, back, out, _v);
    let bad = 0;
    for (let i = 0; i <= 6; i++) {
      const t = i / 6,
        x = lerp(_v.x, _v.lx, t * 0.75),
        z = lerp(_v.z, _v.lz, t * 0.75);
      for (const k of solidsNear(x, z, 0.3)) if (_v.y < SOLID.h[k] && circleSolid(x, z, i ? 0.1 : 0.28, k)) bad += i ? 1 : 3;
    }
    for (const q of PEDS) {
      if (q === T.p || Math.abs(q.x - _v.x) > 4 || Math.abs(q.z - _v.z) > 4) continue;
      const ex = _v.lx - _v.x,
        ez = _v.lz - _v.z,
        l = ex * ex + ez * ez,
        t = clamp(((q.x - _v.x) * ex + (q.z - _v.z) * ez) / l, 0, 0.8),
        e = hyp(_v.x + ex * t - q.x, _v.z + ez * t - q.z);
      if (e < 0.42) bad += 1.2;
    }
    vehiclesNear(_v.x, _v.z, 4, v => {
      const c = Math.cos(v.yaw),
        s = Math.sin(v.yaw),
        dx = _v.x - v.x,
        dz = _v.z - v.z;
      if (Math.abs(dx * c - dz * s) < v.S.hw + 0.2 && Math.abs(dx * s + dz * c) < v.S.hl + 0.2 && _v.y < v.y0 + v.S.h + 0.15) bad += 3;
    });
    return bad;
  }
  function chooseView() {
    const p = T.p,
      s0 = Math.sign((camera.position.x - PL.x) * -(p.z - PL.z) + (camera.position.z - PL.z) * (p.x - PL.x)) || 1;
    let b = 1e9;
    for (const [back, out] of [
      [1.02, 0.66],
      [0.62, 0.74],
      [0.2, 1.05],
    ])
      for (const s of [s0, -s0]) {
        const c = clearView(s, back, out) + (s === s0 ? 0 : 0.3) + (back < 1 ? 0.5 : 0);
        if (c < b) {
          b = c;
          T.side = s;
          T.back = back;
          T.out = out;
        }
      }
    return b;
  }
  /* a passer-by may cross the picture. When somebody stays in front of the other one's face, the camera finds another place: on the same side it glides there, to the other side it cuts */
  function keepClear(dt) {
    if ((T.vt -= dt) > 0) return;
    T.vt = 0.25;
    const now = clearView(T.side, T.back, T.out);
    T.blk = now > 0.9 ? T.blk + 0.25 : 0;
    if (T.blk < 0.75) return;
    T.blk = -1;
    const s = T.side,
      k = T.back,
      o = T.out;
    if (chooseView() > now - 0.6) {
      T.side = s;
      T.back = k;
      T.out = o;
      return;
    }
    if (T.side !== s) T.cut = true;
  }
  {
    const uc = updateCamera;
    updateCamera = function (dt) {
      if (T.on) {
        T.my += MOUSE.dy;
        MOUSE.dx = MOUSE.dy = 0;
        CAM.zoom = T.zoom;
        if (Math.abs(T.my) > 34) {
          move(Math.sign(T.my));
          T.my = 0;
        }
        T.my *= Math.exp(-3 * dt);
      }
      T.k = T.on ? Math.min(1, T.k + dt / 0.75) : Math.max(0, T.k - dt / 0.42);
      uc(dt);
      if (!T.k || !T.p) return;
      const k = smooth(0, 1, T.k);
      T.push = damp(T.push, T.on && T.cur && T.cur.who === 'p' ? 1 : 0, 0.8, dt);
      if (T.on) {
        if (T.k > 0.9) keepClear(dt);
        view(T.side, T.back - 0.2 * T.push, T.out - 0.03 * T.push, _u);
        const f = T.k < 0.1 || T.cut ? 1 : 1 - Math.exp(-5 * dt);
        T.cut = false;
        T.cx.x += (_u.x - T.cx.x) * f;
        T.cx.y += (_u.y - T.cx.y) * f;
        T.cx.z += (_u.z - T.cx.z) * f;
        T.cl.x += (_u.lx - T.cl.x) * f;
        T.cl.y += (_u.ly - T.cl.y) * f;
        T.cl.z += (_u.lz - T.cl.z) * f;
      }
      camera.position.lerp(T.cx, k);
      _v1.copy(CAM.look).lerp(T.cl, k);
      camera.lookAt(_v1);
      const f = lerp(CAM.fov, 38 - 2 * T.push, k);
      camera.fov = f;
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
    };
  }
  /* nobody walks through the lens */ {
    const dp = drawPerson;
    drawPerson = function (c, l) {
      if (T.k > 0.4 && c !== PL.person && c !== T.p && hyp(c.x - camera.position.x, c.z - camera.position.z) < 0.75) return;
      dp(c, l);
    };
  }

  /* ---------- standing still for it: a step to the right distance, then talk. Pushing the stick ends it ---------- */
  {
    const pf = playerFoot;
    playerFoot = function (dt) {
      const p = PL.person;
      if (!T.on) {
        pf(dt);
        return;
      }
      if (PL.dead || PL.sea > 0 || PL.air || p.st === 'down' || p.st === 'hit') {
        end('hurt');
        pf(dt);
        return;
      }
      const l = hyp(IN.mx, IN.my);
      if (l < 0.25) T.held = false;
      T.away = l > 0.35 && !T.held ? T.away + dt : 0;
      if (T.held && GAME.t - T.t0 > 0.9) T.held = false;
      if (T.away > 0.16) {
        end('walk');
        pf(dt);
        return;
      }
      const q = T.p,
        dx = q.x - PL.x,
        dz = q.z - PL.z,
        d = hyp(dx, dz) || 1,
        D = T.prev.sit ? 1.12 : 1.28,
        e = d - D;
      PL.vx = PL.vz = 0;
      PL.act = null;
      PL.block = false;
      let v = 0;
      if (Math.abs(e) > 0.2 || T.step) {
        T.step = Math.abs(e) > 0.06;
        v = clamp(e * 2.4, -0.8, 1.15);
        PL.x += (dx / d) * v * dt;
        PL.z += (dz / d) * v * dt;
        pushOut(PL, 0.3);
      }
      PL.sp = Math.abs(v);
      if ('ssp' in PL) PL.ssp = null;
      PL.yaw = dampA(PL.yaw, Math.atan2(dx, dz), 9, dt);
      PL.st = Math.min(100, PL.st + dt * 12);
      p.st = PL.sp > 0.15 ? 'walk' : T.cur && T.cur.who === 'me' ? 'talk' : 'listen';
      p.weapon = PL.weapon === 'bat' ? 'bat' : null;
      CAM.yaw = dampA(CAM.yaw, PL.yaw, 5, dt);
      CAM.pitch = damp(CAM.pitch, -0.1, 3, dt);
      syncPerson();
      if (p.sp !== undefined) p.sp = v;
    };
  }
  {
    const at = attack;
    attack = function () {
      if (T.on) {
        ok();
        return;
      }
      at();
    };
  }
  const ok = () => {
    if (open()) choose(T.sel);
    else skip();
  };
  const key = c => {
    if (!T.on) {
      if (c === 'KeyY' && T.near && free()) {
        start(T.near);
        return true;
      }
      return false;
    }
    const d = /^Digit([1-9])$/.exec(c);
    if (d) {
      if (+d[1] <= T.opts.length) choose(+d[1] - 1);
      return true;
    }
    if (c === 'KeyE' || c === 'Space' || c === 'Enter') {
      ok();
      return true;
    }
    if (c === 'ArrowUp' || c === 'ArrowDown') {
      KEY[c] = false;
      move(c === 'ArrowUp' ? -1 : 1);
      return true;
    }
    if (c === 'KeyF') {
      end('walk');
      return false;
    }
    if (c === 'Backspace') {
      end('walk');
      return true;
    }
    return !(c === 'Escape' || c === 'KeyM' || (c === 'KeyP' && typeof PHONE === 'undefined') || /^Key[WASD]$|^ShiftLeft$/.test(c));
  };
  HOOK.load.push(() => {
    HOOK.key.unshift(key);
  });
  {
    const pp = padPlay;
    padPlay = function () {
      const h = PAD.hit;
      if (!T.on) {
        if (h[14] && !PL.on && T.near && free() && T.two) {
          start(T.near);
          return;
        }
        pp();
        return;
      }
      if (h[btnOf('pause')]) {
        onKey('Escape');
        return;
      }
      if (h[12]) move(-1);
      if (h[13]) move(1);
      if (h[0] || h[15]) ok();
      if (h[1]) end('walk');
    };
  }

  /* ---------- every step ---------- */
  HOOK.sim.push(dt => {
    if ((T.nearT -= dt) < 0) {
      T.nearT = 0.1;
      T.near = free() ? look() : null;
      if (T.near) PROMPT.txt = (calling(T.near) ? 'Stop the call: talk to ' : 'Talk to ') + MINDS.title(T.near);
    }
    if (!T.on) return;
    const p = T.p,
      d = hyp(p.x - PL.x, p.z - PL.z);
    if (p.gone || d > 4.2 || PL.on || GAME.fade || GAME.lock > 0 || MINDS.scene()) {
      end(p.gone ? 'gone' : 'stop');
      return;
    }
    if (PL.fightT > 0 || p.brain !== talkBrain) {
      end('cut');
      return;
    }
    if (T.mate && !T.mate.gone && T.mate.st !== 'down')
      MINDS.lookAt(T.mate, T.cur && T.cur.who === 'me' ? PL.x : p.x, T.cur && T.cur.who === 'me' ? PL.z : p.z, 0.3);
    if (T.cur) {
      T.t += dt;
      if (T.t >= T.cur.dur) next();
    } else if (T.q.length) next();
    else {
      T.quiet += dt * (T.m.tp === 'hurry' ? 1.7 : 1);
      if (T.nag === 0 && T.quiet > 9) {
        T.nag = 1;
        hi('idle');
        next();
      } else if (T.nag === 1 && T.quiet > 21) {
        T.nag = 2;
        T.opts = [];
        hi('leave', null, { fn: () => end('leave') });
        next();
      }
    }
    head();
  });

  /* ============================================================ what there is to say ============================================================ */
  const once = (m, k) => m.done.has(k),
    mark = (m, k) => {
      m.done.add(k);
    },
    warm = d => {
      MINDS.feel(T.p, '', d, 0, d * 0.8);
    };
  /* a cab of yours, close enough to walk to */
  const cabNear = () => {
    let b = 48,
      f = null;
    for (const v of VEHS)
      if (
        (v.type === 'taxi' || v.type === 'auto') &&
        !v.driver &&
        !v.wrecked &&
        v.hp > 15 &&
        (v === GAME.taxi || v.keepT || v.ai === 'mine')
      ) {
        const d = hyp(v.x - PL.x, v.z - PL.z);
        if (d < b) {
          b = d;
          f = v;
        }
      }
    return f;
  };
  const job = m => m.sells || ['dabba', 'sweeper', 'traffic', 'guard', 'coolie', 'labour', 'builder', 'rider', 'police'].includes(m.fam);
  /* what can be bought here and what it does: name, price, health, stamina */
  const GOODS = {
      chai: ['a cutting chai', 10, 40, 100],
      cook: ['a vada pav', 20, 34, 40],
      news: ["today's paper", 6, 0, 0],
      coconut: ['a tender coconut', 50, 45, 100],
      corn: ['roasted corn', 30, 22, 60],
      bhel: ['a plate of bhel', 40, 34, 60],
      peanut: ['a cone of peanuts', 20, 14, 60],
      vendor: ['a cone of peanuts', 20, 14, 60],
    },
    goodsOf = m => GOODS[m.role] || (m.role && m.fam === 'vendor' ? (/veg/.test(m.role) ? null : GOODS.vendor) : GOODS[m.fam]);
  const TOPICS = [
    {
      id: 'sorry',
      k: 'f',
      t: () => 'Say sorry',
      w: m => (MINDS.wronged(m) || m.trust < -0.12 ? 30 : 0),
      run: m => {
        me('r_sorry');
        if (!MINDS.wronged(m) && m.trust > -0.1) {
          hi('sorry_what');
          return;
        }
        if (R() < 0.45 + m.warm * 0.5 + m.trust * 0.25 - m.pride * 0.3 + (once(m, 'sorry1') ? 0.15 : 0)) {
          hi('sorry_ok');
          MINDS.forgive(m);
          MINDS.feel(T.p, 'sorry', Math.max(0.1, 0.06 - m.trust * 0.7), -0.3, 0.15);
        } else {
          hi('sorry_no');
          mark(m, 'sorry1');
          warm(0.05);
        }
      },
    },
    {
      id: 'okay',
      k: 'f',
      t: () => '"Are you all right?"',
      w: m => ((m.fear > 0.3 || (GAME.t - m.ft < 40 && MINDS.wronged(m))) && !once(m, 'okay') ? 24 : 0),
      run: m => {
        mark(m, 'okay');
        me('r_okay');
        hi('okay');
        MINDS.feel(T.p, 'help', 0.1, -0.3, 0.1);
      },
    },
    {
      id: 'buy',
      k: 'a',
      t: m => 'Buy ' + goodsOf(m)[0],
      w: m => (goodsOf(m) && !(once(m, 'buy') && m.fam === 'news') ? 13 : 0),
      run: m => {
        me('r_buy');
        const G = goodsOf(m),
          rs = m.trust > 0.42 ? Math.round(G[1] / 2) : MINDS.price(G[1], T.p.x, T.p.z);
        T.deal = { rs: WORDS.roundNum(rs), g: G };
        hi('buy', { rs: T.deal.rs, goods: G[0] });
        T.opts = [
          { id: 'pay', k: 'f', t: 'Pay ₹' + T.deal.rs, run: pay },
          {
            id: 'haggle',
            k: 'p',
            t: 'Haggle',
            run: () => {
              me('r_haggle');
              const y = !T.deal.done && R() < 0.3 + m.warm * 0.3 + m.trust * 0.4 - m.pride * 0.25;
              if (y) {
                T.deal.rs = WORDS.roundNum(Math.max(1, Math.round(T.deal.rs * 0.75)));
                hi('haggle_yes', { rs: T.deal.rs });
              } else {
                hi('haggle_no');
                m.mood -= 0.05;
              }
              T.deal.done = 1;
              T.opts = [{ id: 'pay', k: 'f', t: 'Pay ₹' + T.deal.rs, run: pay }, NEVER()];
              paint();
            },
          },
          NEVER(),
        ];
        paint();
      },
    },
    {
      id: 'news',
      k: 'a',
      t: () => "What's happening here?",
      w: m => ((m.nNews || 0) < 4 ? 11 - (m.nNews || 0) * 3 : 0),
      run: m => {
        me('r_news');
        tell(m);
      },
    },
    {
      id: 'way',
      k: 'a',
      t: () => 'Ask the way...',
      w: m => 10 - 3 * (m.nWay || 0),
      run: m => {
        T.opts = ways();
        paint();
        T.sub = true;
      },
      sub: true,
    },
    {
      id: 'name',
      k: 'f',
      t: () => "What's your name?",
      w: m => (m.knows ? 0 : 9.5),
      run: m => {
        me('r_name');
        hi('name', null, {
          fn: () => {
            m.knows = true;
            head();
          },
        });
        warm(0.04);
      },
    },
    {
      id: 'work',
      k: 'a',
      t: m => (m.sells ? 'How is business?' : 'What do you do?'),
      w: m => (once(m, 'work2') ? 0 : once(m, 'work') ? 4 : 9),
      run: m => {
        me('r_work');
        const g = m.job ? 'j_' + m.job : 'w_' + m.fam;
        if (!WORDS.has(g) || (once(m, 'work') && WORDS.groups[g].length < 2) || !hi(g)) hi('day');
        m.kw = true;
        mark(m, once(m, 'work') ? 'work2' : 'work');
        warm(0.04);
      },
    },
    {
      id: 'gang',
      k: 'a',
      t: () => 'Who runs this area?',
      w: m => (once(m, 'gang') ? 0 : 6),
      run: m => {
        mark(m, 'gang');
        me('r_gang');
        const t = turfAt(T.p.x, T.p.z),
          S = { '#1fa6a0': 'Teal', '#8a5bd6': 'Purple', '#6bb03a': 'Green', '#e0632a': 'Orange', '#d23550': 'Red', '#3f7de0': 'Blue' };
        if (!t) hi('gang_none');
        else hi(t.own ? 'gang_good' : 'gang_bad', { crew: [t.crew, t.dev, t.dev], shirt: S[t.col] || 'Loud' }, { pt: [t.ax, t.az] });
      },
    },
    {
      id: 'day',
      k: 'f',
      t: () => 'How is the day going?',
      w: m => (once(m, 'day') ? 0 : 8),
      run: m => {
        mark(m, 'day');
        me('r_day');
        hi('day');
        warm(0.03);
      },
    },
    {
      id: 'home',
      k: 'a',
      t: () => 'Where do you live?',
      w: m => (m.kh ? 0 : 5.5),
      run: m => {
        me('r_home');
        hi('home', null, {
          fn: () => {
            m.kh = true;
            head();
          },
        });
        warm(0.03);
      },
    },
    {
      id: 'tale',
      k: 'f',
      t: () => 'Ask for a story',
      w: m => (once(m, 'tale2') ? 0 : once(m, 'tale') ? 1 : m.trust > 0.08 ? 11 : 6),
      run: m => {
        me('r_tale');
        if (once(m, 'tale')) {
          hi('tale2');
          mark(m, 'tale2');
        } else {
          mark(m, 'tale');
          hi('tale');
        }
        MINDS.feel(T.p, '', 0.08, -0.05, 0.08);
      },
    },
    {
      id: 'joke',
      k: 'f',
      t: () => 'Tell a joke',
      w: m => 7 - 3 * (m.nJoke || 0),
      run: m => {
        m.nJoke = (m.nJoke || 0) + 1;
        me('r_joke');
        if (0.25 + m.warm * 0.35 + m.mood * 0.25 + m.trust * 0.25 - (m.tp === 'hurry' ? 0.2 : 0) + R() * 0.5 > 0.5) {
          hi('joke_good');
          MINDS.feel(T.p, 'joke', 0.1, -0.1, 0.16);
        } else {
          hi('joke_bad');
          m.mood -= 0.03;
        }
      },
    },
    {
      id: 'praise',
      k: 'f',
      t: m =>
        job(m)
          ? 'Praise ' + his(m) + ' work'
          : m.old
            ? 'Pay a compliment'
            : T.p.o.ty === 'burqa'
              ? 'Pay a compliment'
              : 'Praise the ' + MINDS.cloth(T.p).filter(Boolean).join(' '),
      w: m => (once(m, 'praise') ? 0 : 7),
      run: m => {
        mark(m, 'praise');
        if (T.p.o.ty === 'burqa' && !job(m)) {
          me('r_day');
          hi('day');
          warm(0.05);
          return;
        }
        me('r_praise');
        if (0.3 + m.warm * 0.35 + m.trust * 0.35 + R() * 0.5 - (m.f && m.tp === 'timid' ? 0.3 : 0) - (m.trust < -0.2 ? 0.5 : 0) > 0.45) {
          hi('praise_good');
          MINDS.feel(T.p, 'praise', 0.12, -0.1, 0.18);
        } else {
          hi('praise_cold');
          warm(0.01);
        }
      },
    },
    {
      id: 'tenner',
      k: 'f',
      t: () => 'Give ₹10',
      w: m => (once(m, 'tenner') ? 0 : ['sweeper', 'labour', 'coolie', 'builder', 'sadhu', 'balloon', 'guard'].includes(m.fam) ? 7.5 : 4),
      run: m => {
        if (PL.money < 10) {
          UI.toast('Not enough money');
          offer();
          return;
        }
        mark(m, 'tenner');
        me('r_tenner', null, { fn: () => MINDS.gesture(PL.person, 'give') });
        const no =
          ['office', 'keeper', 'tourist', 'traffic', 'police', 'old', 'walker'].includes(m.fam) || (m.pride > 0.7 && m.fam !== 'sadhu');
        if (no) {
          hi('tenner_no');
          warm(0.03);
        } else {
          hi('tenner_yes', null, {
            fn: () => {
              PL.money -= 10;
              SND.jingle('money');
            },
          });
          MINDS.gesture(T.p, 'take');
          MINDS.feel(T.p, 'paid', 0.22, -0.2, 0.22);
        }
      },
    },
    {
      id: 'ride',
      k: 'f',
      t: () => 'Offer a ride',
      w: m => (FARE.st || GAME.active || GAME.raid || once(m, 'ride') || !cabNear() ? 0 : C_('rain') ? 12 : 8),
      run: m => {
        mark(m, 'ride');
        me('r_ride');
        const y =
          !job(m) &&
          m.fam !== 'walker' &&
          m.aim !== 'sell' &&
          m.trust > -0.25 &&
          R() <
            0.35 +
              (m.aim === 'home' || m.aim === 'see' ? 0.35 : 0.1) +
              (WX.rain > 0.15 ? 0.4 : 0) +
              m.trust * 0.4 -
              (m.tp === 'timid' ? 0.2 : 0);
        if (y) {
          hi('ride_yes', null, {
            fn: () => {
              T.after = rideOn;
              end('ride');
            },
          });
          MINDS.feel(T.p, 'ride', 0.15, -0.1, 0.2);
        } else hi('ride_no');
      },
    },
    {
      id: 'tease',
      k: 'p',
      t: m => 'Tease ' + him(m),
      w: m => 5 - 2.5 * (m.nTease || 0),
      run: m => {
        m.nTease = (m.nTease || 0) + 1;
        me('r_tease');
        if (m.trust * 0.8 + m.warm * 0.5 + m.mood * 0.35 + R() * 0.5 - m.pride * 0.45 > 0.22) {
          hi('tease_good');
          MINDS.feel(T.p, 'tease', 0.06, 0, 0.08);
        } else {
          hi('tease_bad');
          MINDS.feel(T.p, 'tease', -0.12, 0, -0.15);
        }
      },
    },
    {
      id: 'move',
      k: 'p',
      t: m => 'Ask ' + him(m) + ' to move',
      w: m => (once(m, 'move') ? 0 : T.prev.sit ? 0.5 : 3),
      run: m => {
        mark(m, 'move');
        me('r_move');
        if ((m.pride < 0.62 && !job(m) && !T.prev.sit) || (m.trust > 0.3 && !m.sells))
          hi('move_yes', null, {
            fn: () => {
              T.after = stepOff;
              end('move');
            },
          });
        else {
          hi('move_no');
          m.mood -= 0.05;
        }
      },
    },
    {
      id: 'warn',
      k: 'a',
      t: m => 'Warn ' + him(m) + ' to leave',
      w: m => (once(m, 'warn') ? 0 : danger() ? 20 : 2.4),
      run: m => {
        mark(m, 'warn');
        me('r_warn');
        const D = danger();
        if (D || (!m.sells && R() < (m.tp === 'timid' ? 0.9 : m.tp === 'kind' ? 0.6 : 0.25) + m.trust * 0.5)) {
          MINDS.feel(T.p, D ? 'saved' : 'warned', D ? 0.3 : 0.02, 0.1, 0);
          hi('warn_yes', null, {
            fn: () => {
              T.after = hurryOff;
              end('warn');
            },
          });
        } else hi('warn_no');
      },
    },
    {
      id: 'insult',
      k: 'p',
      t: m => 'Insult ' + him(m),
      w: m => 3.4,
      run: m => {
        me('r_insult');
        insulted(m);
      },
    },
    {
      id: 'dare',
      k: 'p',
      t: m => 'Challenge ' + him(m),
      w: m => (once(m, 'dare') ? 0 : T.sore ? 14 : 1.6),
      run: m => {
        mark(m, 'dare');
        me('r_dare');
        const y = !m.f && !m.old && m.cour > 0.6 && !['sadhu', 'tourist', 'traffic', 'police'].includes(m.fam);
        MINDS.feel(T.p, 'dare', -0.15, y ? 0 : 0.3, -0.1);
        if (y)
          hi('dare_yes', null, {
            fn: () => {
              T.after = scrap;
              end('dare');
            },
          });
        else
          hi(
            'dare_no',
            null,
            m.tp === 'timid'
              ? {
                  fn: () => {
                    T.after = hurryOff;
                    end('fear');
                  },
                }
              : null,
          );
      },
    },
    {
      id: 'bye',
      k: 'f',
      t: () => 'Say goodbye',
      w: () => (T.turns > 2 ? 8 + T.turns : 0.4),
      run: m => {
        me('r_bye');
        hi('bye', null, { fn: () => end('bye') });
        warm(0.02);
      },
    },
  ];
  const C_ = k => WORDS.ctx(T.p)[k],
    NEVER = () => ({
      id: 'never',
      k: 'n',
      t: 'Never mind',
      run: () => {
        me('r_never');
        hi('never');
      },
    });
  const danger = () =>
    PEDS.some(q => q.foe && q.st !== 'down' && hyp(q.x - PL.x, q.z - PL.z) < 28) ||
    VEHS.some(v => v.wrecked && !v.blown && hyp(v.x - PL.x, v.z - PL.z) < 22);
  /* four things that fit this person now, the best first, never all of one colour; the fifth turns the page */
  function offer() {
    const m = T.m,
      L = [];
    if (!T.on) return;
    T.sub = false;
    if (T.calling) {
      onPhone(m);
      return;
    }
    const cold = m.trust < -0.5;
    if (T.turns >= T.pat && !T.menu) {
      T.opts = [];
      hi('enough', null, { fn: () => end('enough') });
      if (!T.cur) next();
      return;
    }
    for (const o of TOPICS) {
      if (cold && !['sorry', 'okay', 'insult', 'dare', 'bye'].includes(o.id)) continue;
      const w = o.w(m);
      if (w > 0) L.push([w * (o.id === T.last ? 0.3 : 1) + ((m.q * 7919 * (TOPICS.indexOf(o) + 1)) % 1) * 1.5, o]);
    }
    L.sort((a, b) => b[0] - a[0]);
    /* the first page always has something kind, something useful and something rude on it */ const A = L.map(q => q[1]);
    for (const k of ['a', 'f', 'p']) {
      if (A.length < 5 || A.slice(0, 4).some(o => o.k === k)) continue;
      const j = A.findIndex(o => o.k === k);
      if (j < 0) continue;
      const c = { a: 0, f: 0, p: 0 };
      for (let i = 0; i < 4; i++) c[A[i].k]++;
      let i = 3;
      while (i > 0 && c[A[i].k] < 2) i--;
      const o = A.splice(j, 1)[0],
        out = A[i];
      A[i] = o;
      A.splice(4, 0, out);
    }
    const n = A.length,
      P = Math.ceil(n / 4) || 1,
      a = (T.page % P) * 4;
    T.opts = A.slice(a, a + 4).map(o => ({
      id: o.id,
      k: o.k,
      t: o.t(m),
      run: () => {
        T.last = o.id;
        o.run(m);
      },
    }));
    if (P > 1)
      T.opts.push({
        id: 'more',
        k: 'n',
        t: 'Something else...',
        run: () => {
          T.page++;
          offer();
          T.el.box.classList.remove('wait');
        },
      });
    T.sel = 0;
    paint();
  }
  T.offer = offer;
  T.topics = TOPICS;
  /* the police are on the line: a good word, money for the damage, or a threat. Two tries, then he turns his back */
  function onPhone(m) {
    const p = T.p,
      bit = i => T.tried & (1 << i),
      go = (i, ok, yes, no, fn) => {
        T.tried |= 1 << i;
        if (ok)
          hi(yes, null, {
            fn: () => {
              T.calling = false;
              NOTICE.stopCall(p);
              if (fn) fn();
            },
          });
        else {
          const last = (T.tried & 1) + ((T.tried >> 1) & 1) + ((T.tried >> 2) & 1) > 1 || i === 2;
          if (i === 2 && NOTICE.call) NOTICE.call.ev.heat += 0.3;
          hi(
            no,
            null,
            last
              ? {
                  fn: () => {
                    T.calling = false;
                    end('leave');
                  },
                }
              : null,
          );
        }
      };
    T.opts = [
      !bit(0) && {
        id: 'dont',
        k: 'f',
        t: '"Please don\'t call them"',
        run: () => {
          me('r_dontcall');
          go(0, R() < 0.32 + m.warm * 0.45 + m.trust * 0.4 - m.pride * 0.25 + m.fear * 0.3, 'dontcall_yes', 'dontcall_no', () =>
            MINDS.feel(p, 'sorry', 0.05, -0.1, 0),
          );
        },
      },
      !bit(1) &&
        PL.money >= 50 && {
          id: 'fifty',
          k: 'a',
          t: 'Pay ₹50 for the damage',
          run: () => {
            me('r_fifty');
            go(1, R() < 0.6 + m.warm * 0.3 - m.pride * 0.2, 'fifty_yes', 'dontcall_no', () => {
              if (PL.money < 50) return;
              PL.money -= 50;
              SND.jingle('money');
              MINDS.gesture(PL.person, 'give');
              MINDS.gesture(p, 'take');
              MINDS.feel(p, 'paid', 0.08, -0.1, 0);
            });
          },
        },
      !bit(2) && {
        id: 'threat',
        k: 'p',
        t: 'Threaten ' + him(m),
        run: () => {
          me('r_threat');
          MINDS.feel(p, 'insult', -0.25, 0.3, -0.3);
          go(2, m.cour < 0.45, 'threat_yes', 'threat_no', () => {
            T.after = hurryOff;
            end('fear');
          });
        },
      },
      { id: 'leave', k: 'n', t: 'Let ' + him(m) + ' finish', run: () => end('stop') },
    ].filter(Boolean);
    T.sel = 0;
    paint();
  }

  /* ---------- buying ---------- */
  function pay() {
    const D = T.deal,
      G = D.g,
      m = T.m;
    if (PL.money < D.rs) {
      hi('buy_no', { goods: G[0] });
      return;
    }
    then(() => {
      PL.money -= D.rs;
      SND.jingle('money');
      mark(m, 'buy');
      MINDS.feel(T.p, 'bought', 0.07, 0, 0.1);
      if (G[2]) {
        PL.hp = Math.min(100, PL.hp + G[2]);
        PL.st = Math.max(PL.st, G[3]);
        UI.toast(titleCase(G[0].replace(/^an? /, '')) + ': health up');
      }
    });
    if (m.fam === 'news') {
      tell(m);
      tell(m);
    } else hi('bye');
  }
  /* ---------- news: only what is true ---------- */
  function facts(p) {
    const L = [],
      d = (x, z) => hyp(x - p.x, z - p.z),
      t = turfAt(p.x, p.z),
      add = (w, g, v, o) => L.push({ w, g, v, o: o || {} }),
      S = STORY[GAME.mission],
      e = nearestEdge(p.x, p.z, 70, q => q.name > 0),
      st = e ? MAP.names[e.e.name] : '',
      crew = t && [t.crew, t.dev, t.dev];
    if (GAME.raid)
      add(
        30,
        'n_raid',
        { rplace: WORDS.areaN(GAME.raid.t.ax, GAME.raid.t.az) },
        { pt: [GAME.raid.t.ax, GAME.raid.t.az], fn: () => UI.setRoute(GAME.raid && GAME.raid.t.m) },
      );
    if (S && S.mk && !S.mk.hide && !GAME.active)
      add(
        12,
        'n_mission',
        { mplace: WORDS.areaN(S.mk.x, S.mk.z) },
        {
          pt: [S.mk.x, S.mk.z],
          fn: () => {
            if (S.mk) UI.setRoute(S.mk);
          },
        },
      );
    if (WANTED.stars > 0) add(14, WANTED.units.length ? 'n_police' : 'n_you');
    if (t) add(6, t.own ? 'n_free' : 'n_crew', { crew });
    if (FARE.st === 1 && FARE.m && !FARE.board && d(FARE.m.x, FARE.m.z) < 260)
      add(10, 'n_fare', null, { pt: [FARE.m.x, FARE.m.z], fn: () => FARE.m && UI.setRoute(FARE.m) });
    let j = 0;
    vehiclesNear(p.x, p.z, 60, v => {
      if (v.ai === 'lane' && v.v < 0.6) j++;
    });
    if (j > 5 && st) add(8, 'n_jam', { street: [st, ROAD_DEV[st] || st, ROAD_DEV[st] || st] });
    for (const r of ROADEND)
      if (d(r.x, r.z) < 150) {
        add(5, 'n_block', null, { pt: [r.x, r.z] });
        break;
      }
    let b = 30,
      it = null;
    for (const q of ITEMS.list)
      if (!q.fly && d(q.x, q.z) < b) {
        b = d(q.x, q.z);
        it = q;
      }
    if (it)
      add(5, it.k === 'cash' ? 'n_cash' : 'n_item', { anitem: WORDS.ITEMD[it.k] || ['something', 'कुछ', 'काहीतरी'] }, { pt: [it.x, it.z] });
    let c = 95,
      ta = null;
    for (const q of TAPRIS)
      if (d(q.x, q.z) < c && d(q.x, q.z) > 6) {
        c = d(q.x, q.z);
        ta = q;
      }
    if (ta && MINDS.of(p).fam !== 'chai') add(4, 'n_tapri', null, { pt: [ta.x, ta.z] });
    const C = WORDS.ctx(p);
    add(C.rain ? 6 : C.soon ? 11 : 2, C.rain ? 'n_rain' : C.soon ? 'n_soon' : C.clear ? 'n_clear' : 'n_none');
    if (RACE.m && d(RACE.m.x, RACE.m.z) < 600 && !GAME.active) add(3, 'n_race', null, { pt: [RACE.m.x, RACE.m.z] });
    add(3, 'n_none');
    return L;
  }
  T.facts = facts;
  function tell(m) {
    const L = facts(T.p).filter(q => !once(m, q.g));
    m.nNews = (m.nNews || 0) + 1;
    let s = 0;
    for (const q of L) s += q.w;
    let x = R() * s,
      f = L[L.length - 1];
    for (const q of L)
      if ((x -= q.w) <= 0) {
        f = q;
        break;
      }
    if (!f) {
      hi('n_none');
      return;
    }
    mark(m, f.g);
    if (!hi(f.g, f.v, f.o)) hi('n_none');
    warm(0.02);
  }

  /* ---------- the way: he knows the streets as the map does ---------- */
  function ways() {
    const p = T.p,
      S = [],
      d = s => hyp(s[3] - p.x, s[4] - p.z),
      all = WORDS.SPOTS.slice().sort((a, b) => d(a) - d(b)),
      J = STORY[GAME.mission],
      add = s => {
        if (s && !S.some(q => q[0] === s[0]) && S.length < 4) S.push(s);
      };
    if (J && J.mk && !GAME.active)
      add(all.slice().sort((a, b) => hyp(a[3] - J.mk.x, a[4] - J.mk.z) - hyp(b[3] - J.mk.x, b[4] - J.mk.z))[0]);
    let c = 1e9,
      ta = null;
    for (const q of TAPRIS) {
      const e = hyp(q.x - p.x, q.z - p.z);
      if (e < c) {
        c = e;
        ta = q;
      }
    }
    if (ta && T.m.fam !== 'chai') add(['the nearest tea stall', 'चाय की टपरी', 'चहाची टपरी', ta.x, ta.z]);
    add(all.find(s => d(s) > 90));
    add(all[3 + Math.floor(R() * 4)]);
    add(all[8 + Math.floor(R() * 9)]);
    return S.map(s => ({ id: 'to', k: 'a', t: titleCase(s[0]), run: () => sendTo(s) })).concat([
      {
        id: 'never',
        k: 'n',
        t: 'Never mind',
        run: () => {
          me('r_never');
          hi('never');
        },
      },
    ]);
  }
  function route(p, s) {
    const place = s,
      D = hyp(s[3] - p.x, s[4] - p.z);
    if (D < 120) return { g: 'way_near', v: { place }, pt: [s[3], s[4]] };
    const r = findRoute(p.x, p.z, s[3], s[4]);
    if (!r || r.pts.length < 4) return { g: 'way_lane', v: { place, min: WORDS.roundNum(D / 70) }, pt: [s[3], s[4]] };
    const P = r.pts,
      legs = [];
    let acc = 0,
      pt = null;
    for (let i = 2; i < P.length; i += 2) {
      const ex = P[i] - P[i - 2],
        ez = P[i + 1] - P[i - 1],
        l = hyp(ex, ez);
      acc += l;
      if (!pt && hyp(P[i] - p.x, P[i + 1] - p.z) > 16) pt = [P[i], P[i + 1]];
      if (l < 1) continue;
      const q = nearestEdge((P[i] + P[i - 2]) / 2, (P[i + 1] + P[i - 1]) / 2, 9, e => e.name > 0),
        n = q ? q.e.name : 0,
        L = legs[legs.length - 1],
        h = Math.atan2(ex, ez);
      if (L && L.n === n) {
        L.l += l;
        L.h1 = h;
      } else legs.push({ n, l, h0: h, h1: h });
      if (legs.length > 14) break;
    }
    const N = legs.filter(l => l.n && l.l > 40),
      min = WORDS.roundNum(r.len / 72),
      nm = l => {
        const n = MAP.names[l.n];
        return [n, ROAD_DEV[n] || n, ROAD_DEV[n] || n];
      };
    pt = pt || [s[3], s[4]];
    if (!N.length || legs.indexOf(N[0]) > 2) return { g: 'way_lane', v: { place, min }, pt };
    const a = N[0],
      b = N.find((l, i) => i && l.n !== a.n);
    if (!b) return { g: 'way_straight', v: { place, st1: nm(a), min }, pt };
    const w = wrapA(b.h0 - a.h1);
    return {
      g: Math.abs(w) < 0.45 ? 'way_straight' : 'way_turn',
      v: { place, st1: nm(a), st2: nm(b), turn: w > 0 ? ['left', 'बाएँ', 'डावीकडे'] : ['right', 'दाएँ', 'उजवीकडे'], min },
      pt,
    };
  }
  T.route = route;
  function sendTo(s) {
    const p = T.p,
      m = T.m,
      w = route(p, s),
      go = () => {
        if (UI.way && hyp(UI.way.x - s[3], UI.way.z - s[4]) < 70) UI.setRoute(UI.way);
        else UI.setWay(s[3], s[4]);
        UI.toast('Route on your map: ' + s[0]);
      };
    m.nWay = (m.nWay || 0) + 1;
    me('r_way', { place: s });
    if (m.fam === 'tourist' && m.line === 'away' && w.g !== 'way_near') hi('way_tourist', null, { pt: w.pt, fn: go });
    else hi(w.g, w.v, { pt: w.pt, fn: go });
    if (R() < 0.4) hi('way_tail', { place: s });
    warm(0.05);
  }

  /* ---------- provoked ---------- */
  function insulted(m) {
    const p = T.p,
      n = (m.nIns = (m.nIns || 0) + 1),
      k = m.cour > 0.72 && !m.old ? 'brave' : m.cour < 0.25 ? 'timid' : ['timid', 'brave'].includes(m.tp) ? 'proud' : m.tp;
    T.sore = k === 'brave' || k === 'proud';
    hi('insult_' + k);
    if (T.sore && !T.prev.sit) MINDS.clip(p, 'angry', 7);
    MINDS.feel(p, 'insult', k === 'kind' ? -0.14 : -0.28, k === 'timid' ? 0.35 : 0, -0.3);
    if (k === 'nosy') {
      MINDS.repAdd(p.x, p.z, -0.05);
      for (const q of PEDS)
        if (q !== p && Math.abs(q.x - p.x) < 9 && Math.abs(q.z - p.z) < 9 && q.st !== 'down' && !q.foe)
          MINDS.lookAt(q, PL.x, PL.z, 3 + R() * 2, PL.y + 1.6);
    }
    if (k === 'timid')
      then(() => {
        T.after = hurryOff;
        end('fear');
      });
    else if (n > 1 && k === 'brave' && !m.f)
      then(() => {
        T.after = scrap;
        end('dare');
      });
    else if (n > 1)
      then(() => {
        T.after = stepOff;
        end('leave');
      });
  }
  const stepOff = p => {
    if (p.st === 'sit') return;
    const a = Math.atan2(p.x - PL.x, p.z - PL.z);
    if (p.mode === 'stand' || p.mode === 'stay') {
      const m = MINDS.of(p);
      m.home0 = null;
      if (p.mode === 'stay' && typeof leave === 'function') leave(p);
      else if (p.hot && p.free) p.tm = 0;
      else if (!p.hot) {
        p.mode = 'walk';
        p.st = 'walk';
      } else {
        p.free = true;
        p.tm = 0;
      }
    }
    if (p.mode === 'walk' && p.dir) {
      /* the way that leads off from you */ const b = blockAt(p.x, p.z);
      if (b >= 0 && b < medOff && b === p.b) {
        const o = ringAt(p.b, ringNearest(p.b, p.x, p.z), 1, {});
        p.dir = Math.sin(a) * o.dx + Math.cos(a) * o.dz > 0 ? 1 : -1;
      }
    }
  };
  const hurryOff = p => {
    p.mode = 'flee';
    p.fx = p.x - PL.x;
    p.fz = p.z - PL.z;
    p.tm = 3 + R() * 2;
    p.sp = 1.5;
  };
  /* he walks with you to the cab; from there the fare takes over as with any passenger */
  function rideOn(p) {
    const v = cabNear();
    if (!v || FARE.st) return;
    p.keep = true;
    p.hold = false;
    FARE.p = p;
    FARE.st = 1;
    FARE.t = 90;
    FARE.board = 0;
    FARE.out = -60;
    FARE.m = marker(v.x, v.z, { r: 3.2, icon: '₹', col: [0.25, 1.3, 0.5], label: 'Your passenger is waiting' });
    UI.setRoute(FARE.m);
    UI.toast('Get in your cab, your passenger is coming  {enter}');
    p.brain = rideBrain;
  }
  function rideBrain(p, dt) {
    if (p.st === 'down' || p.mode === 'flee' || FARE.p !== p || FARE.st !== 1) {
      p.brain = null;
      if (FARE.p !== p || FARE.st !== 1) p.keep = false;
      pedAI(p, dt);
      return;
    }
    const m = FARE.m,
      tx = PL.on ? PL.x : (PL.x + m.x) / 2,
      tz = PL.on ? PL.z : (PL.z + m.z) / 2,
      dx = tx - p.x,
      dz = tz - p.z,
      d = hyp(dx, dz) || 1;
    p.sp = damp(p.sp, d > 2.2 ? Math.min(3.1, 1.2 + (d - 2.2) * 0.5) : 0, 5, dt);
    if (p.sp > 0.15) {
      p.st = 'walk';
      p.yaw = dampA(p.yaw, Math.atan2(dx, dz), 7, dt);
      p.x += Math.sin(p.yaw) * p.sp * dt;
      p.z += Math.cos(p.yaw) * p.sp * dt;
      pushOut(p, 0.3);
      if (typeof pushVeh === 'function') pushVeh(p, 0.3);
      p.y = damp(p.y, Math.max(-0.2, groundAt(p.x, p.z, p.y + 0.3)), 14, dt);
    } else {
      p.st = 'idle';
      p.sp = 0;
    }
  }

  /* ---------- a fight two people agreed to: nobody calls it a crime, and it ends when one has had enough ---------- */
  function scrap(p) {
    p.scrap = true;
    p.hp = 46;
    p.mad = false;
    p.cd = 0.8;
    p.side = R() < 0.5 ? 1 : -1;
    p.wind = p.rec = p.stun = 0;
    p.scT = 0;
    p.keep = true;
    if (p.o.hold && typeof freeHands === 'function') {
      freeHands(p);
      p.wear = null;
    }
    p.brain = scrapBrain;
    PL.fightT = 4;
  }
  function scrapOver(p, how) {
    p.scrap = false;
    p.brain = null;
    p.keep = false;
    p.wind = 0;
    if (how === 'lost') MINDS.feel(p, 'fight', -0.1, 0.3, -0.2);
    else if (how === 'won') MINDS.feel(p, '', 0.06, -0.1, 0.2);
    if (p.st !== 'down') {
      p.st = 'idle';
      p.hp = 30;
      hurryOff(p);
      p.sp = 0.8;
      p.tm = how === 'lost' ? 5 : 1.2;
    }
  }
  function scrapBrain(p, dt) {
    if (p.st === 'down') {
      pedAI(p, dt);
      if (p.up !== undefined) scrapOver(p, 'down');
      return;
    }
    if (p.stun > 0) {
      p.stun -= dt;
      p.x += (p.vx || 0) * dt;
      p.z += (p.vz || 0) * dt;
      const f = Math.exp(-6 * dt);
      p.vx *= f;
      p.vz *= f;
      pushOut(p, 0.32);
      return;
    }
    const d0 = hyp(PL.x - p.x, PL.z - p.z);
    p.scT += dt;
    if (PL.dead || PL.on || d0 > 15 || p.scT > 60 || PL.hp < 22) {
      scrapOver(p, 'won');
      return;
    }
    if (p.hp < 13) {
      scrapOver(p, 'lost');
      return;
    }
    PL.fightT = Math.max(PL.fightT, 1);
    p.cd -= dt;
    if (p.rec > 0) {
      p.rec -= dt;
      return;
    }
    if (p.wind > 0) {
      blowStep(p, dt);
      if (p.wind <= 0) {
        p.rec = 0.2;
        const e = hyp(PL.x - p.x, PL.z - p.z) || 1;
        if (e < 1.65) {
          hurtPlayer(6, ((PL.x - p.x) / e) * 2, ((PL.z - p.z) / e) * 2);
          SND.punch(0.6);
        }
      }
      return;
    }
    const d = fighterMove(p, PL.x, PL.z, 1.25, d0 > 5 ? 4.4 : 2.8, dt);
    p.st = p.sp > 0.6 ? 'walk' : 'guard';
    if (d < 1.65 && p.cd < 0) {
      p.cd = 1.2 + R() * 1.2;
      startBlow(p, R() < 0.5 ? 'punchR' : 'punchL');
      if (R() < 0.25) SND.shout(p);
    }
  }
  {
    const hp = hitPed;
    hitPed = function (p, dmg, nx, nz, kb, by) {
      if (T.on && p === T.p) end('hurt');
      if (!p.scrap) {
        hp(p, dmg, nx, nz, kb, by);
        if (by === 'player' && !p.foe && !p.cop && !p.friend) MINDS.feel(p, 'hit', -0.55, 0.5, -0.5);
        return;
      }
      if (p.guardT > 0 && R() < 0.5) dmg *= 0.3;
      p.wind = p.rec = 0;
      p.hp -= dmg;
      p.vx = nx * kb;
      p.vz = nz * kb;
      burst('hit', p.x, p.y + 1.25, p.z, 5);
      p.at = 0;
      p.sp = 0;
      if (p.hp <= 0) {
        p.st = 'down';
        p.up = undefined;
        p.ko = 3;
        p.y = groundAt(p.x, p.z, p.y);
        p.hp = 30;
        MINDS.feel(p, 'fight', -0.1, 0.35, -0.2);
        SND.thud(0.8);
      } else {
        p.st = 'hit';
        p.stun = 0.34;
        SND.shout(p);
      }
      PL.fightT = 4;
    };
  }

  /* ---------- sometimes it is he who asks ---------- */
  function asks() {
    const m = T.m,
      L = [],
      o = (t, k, s, a, fn) => ({
        id: s,
        k,
        t,
        run: () => {
          me(s);
          hi(a, null, { fn });
          T.last = s;
        },
      }),
      hero = TURF.some(t => t.own) || PL.hasBat;
    if (m.fam === 'tourist')
      L.push({
        q: 'a_tourist',
        o: [
          o('Show the way', 'a', 's_there', 't_thanks', () => MINDS.feel(T.p, 'help', 0.16, 0, 0.2)),
          ...(cabNear() && !FARE.st && !GAME.active
            ? [
                o('"I will drop you"', 'f', 's_drop', 't_thanks', () => {
                  MINDS.feel(T.p, 'ride', 0.2, 0, 0.2);
                  T.after = rideOn;
                  end('ride');
                }),
              ]
            : []),
          o('"I am lost too"', 'p', 's_nope', 't_oh', () => MINDS.feel(T.p, '', 0.03, 0, 0.05)),
        ],
      });
    if (m.tp === 'nosy' && hero && !m.told)
      L.push({
        q: 'a_nosy',
        o: [
          o('"That was me"', 'a', 's_me', 't_you', () => {
            m.told = true;
            m.knows = m.knows || false;
            MINDS.feel(T.p, 'praise', 0.2, 0, 0.2);
            MINDS.repAdd(T.p.x, T.p.z, 0.08);
          }),
          o('"No, somebody taller"', 'f', 's_notme', 't_sure', () => {
            m.told = true;
            MINDS.feel(T.p, '', 0.08, 0, 0.1);
          }),
          o('"Who told you?"', 'p', 's_who', 't_who', null),
        ],
      });
    if (m.fam === 'student')
      L.push({
        q: 'a_student',
        o: [
          o('"Follow the heart"', 'f', 's_heart', 't_heart', () => MINDS.feel(T.p, 'help', 0.18, 0, 0.2)),
          o('"Follow the job"', 'a', 's_job', 't_job', () => MINDS.feel(T.p, 'help', 0.06, 0, 0)),
          o('"First, tea"', 'f', 's_chai', 't_chai', () => MINDS.feel(T.p, 'joke', 0.2, 0, 0.25)),
        ],
      });
    if (m.tp === 'kind' && !once(m, 'vada') && GAME.t > (T.vadaT || 0))
      L.push({
        q: 'a_kind',
        o: [
          o('"I have eaten"', 'f', 's_ate', 't_ate', () => MINDS.feel(T.p, '', 0.05, 0, 0.05)),
          o('"In the morning, I think"', 'a', 's_notate', 't_food', () => {
            mark(m, 'vada');
            T.vadaT = GAME.t + 300;
            MINDS.gesture(PL.person, 'take');
            PL.hp = Math.min(100, PL.hp + 30);
            UI.toast('Vada pav: health up');
            MINDS.feel(T.p, 'help', 0.15, 0, 0.15);
          }),
        ],
      });
    if (m.fam === 'office' && DAY.h > 16 && DAY.h < 21 && m.line !== 'south')
      L.push({
        q: 'a_office',
        o: [
          o('"By eight? Yes."', 'p', 's_eight', 't_eight', () => MINDS.feel(T.p, 'joke', 0.14, 0, 0.15)),
          o('"Take the train"', 'a', 's_train', 't_train', () => MINDS.feel(T.p, 'help', 0.16, 0, 0.1)),
        ],
      });
    if (!L.length) return null;
    const a = L[Math.floor(R() * L.length)];
    a.o.push({
      id: 'ask',
      k: 'n',
      t: 'Ask something else',
      run: () => {
        T.opts = [];
      },
    });
    return a;
  }
  /* back to the way he was facing */
  {
    const pa = pedAI;
    pedAI = function (p, dt) {
      pa(p, dt);
      const m = p.mind;
      if (m && m.home0 !== null) {
        if ((p.mode === 'stand' && !p.grp) || p.mode === 'keep') {
          p.yaw = dampA(p.yaw, m.home0, 3, dt);
          if (Math.abs(wrapA(m.home0 - p.yaw)) < 0.03) m.home0 = null;
        } else m.home0 = null;
      }
    };
  }
  return Object.assign(T, { start, end, can, choose, open, skip, ok, free });
})();
