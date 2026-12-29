/* ============================================================
   19m  STREET TALK: people near you talk to each other aloud, taking turns, in their own language; the words stand over their heads while you are close enough to overhear.
        STREET.cap(p, { d, e }, lang, seconds)  puts words over anybody's head;   STREET.say(p, 'group')  lets him say a line of that group;   STREET.hush()
   ============================================================ */
const STREET = (() => {
  const S = { on: true, now: null, cool: 3, t: 0, caps: [], el: [], box: null, heard: 0 },
    _p = new V3();
  HOOK.load.push(() => {
    const st = document.createElement('style');
    st.textContent = `#caps{position:fixed;inset:0;pointer-events:none;z-index:2;overflow:hidden}.over #caps,.bz #caps{opacity:0}#caps div{position:absolute;left:0;top:0;max-width:calc(270px*var(--ui));background:#0b0a08b8;border-radius:calc(5px*var(--ui));padding:calc(4px*var(--ui)) calc(10px*var(--ui)) calc(3px*var(--ui));text-align:center;color:#fff3d6;opacity:0;transition:opacity .18s;will-change:transform}#caps b{display:block;font-weight:600;font-size:calc(15.5px*var(--ui));line-height:1.25}#caps small{display:block;font-size:calc(13.5px*var(--ui));line-height:1.22;color:#ffe2a0}#caps small:empty{display:none}`;
    document.head.appendChild(st);
    const b = (S.box = document.createElement('div'));
    b.id = 'caps';
    b.setAttribute('aria-live', 'off');
    for (let i = 0; i < 4; i++) {
      const d = document.createElement('div');
      d.innerHTML = '<b></b><small></small>';
      b.appendChild(d);
      S.el.push({ d, b: d.querySelector('b'), s: d.querySelector('small'), p: null, t: 0, o: 0 });
    }
    document.body.appendChild(b);
  });
  S.cap = (p, b, lang, s) => {
    const [x, y] = WORDS.show(b, lang);
    if (!x || !S.el.length) return;
    let c = S.el.find(q => q.p === p) || S.el.find(q => !q.p) || S.el.reduce((a, q) => (q.t < a.t ? q : a));
    c.p = p;
    c.t = s;
    c.b.textContent = x;
    c.s.textContent = y;
    c.w = 0;
  };
  const headY = p => p.y + (p.st === 'sit' ? 1.5 : p.st === 'down' ? 0.6 : 1.86) * (p.o.size || 1);
  HOOK.draw.push(dt => {
    const W = innerWidth,
      H = innerHeight;
    for (const c of S.el) {
      if (!c.p) continue;
      c.t -= dt;
      const p = c.p;
      _p.set(p.x, headY(p), p.z).project(camera);
      const far = hyp(p.x - camera.position.x, p.z - camera.position.z),
        ok =
          c.t > 0 &&
          !p.gone &&
          _p.z < 1 &&
          Math.abs(_p.x) < 1.05 &&
          Math.abs(_p.y) < 1.2 &&
          far < 15 &&
          !(TALK.on && p !== TALK.p && far < 1.6);
      if (c.o !== ok) {
        c.o = ok;
        c.d.style.opacity = ok ? '1' : '0';
      }
      if (c.t < -0.25) {
        c.p = null;
        continue;
      }
      if (!ok) continue;
      if (!c.w) {
        c.w = c.d.offsetWidth;
        c.h = c.d.offsetHeight;
      }
      const x = clamp((_p.x * 0.5 + 0.5) * W - c.w / 2, 8, W - c.w - 8),
        y = clamp((-_p.y * 0.5 + 0.5) * H - c.h - 6, 8, H - c.h - 8);
      c.d.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    }
  });
  S.say = (p, g, v, loud = 1) => {
    const L = WORDS.line(p, g, v);
    if (!L) return 0;
    const b = L.b[0],
      s = VOICE.say(p, b, L.lang, loud),
      t = Math.max(s, 0.8 + b.e.length * 0.034);
    p.jaw = s || t * 0.8;
    S.cap(p, b, L.lang, t + 0.4);
    for (const k of b.g)
      if (k !== 'laugh') MINDS.gesture(p, k);
      else MINDS.clip(p, 'laugh', t);
    return t;
  };

  /* ---------- two who stand or sit together ---------- */
  const calm = p =>
    !p.brain &&
    !p.hold &&
    !p.foe &&
    !p.cop &&
    !p.gone &&
    !p.cross &&
    (p.mode === 'stand' || p.mode === 'stay' || p.mode === 'sit' || p.mode === 'keep') &&
    (p.st === 'talk' || p.st === 'listen' || p.st === 'idle' || p.st === 'sit') &&
    !p.go &&
    Math.abs(p.sp) < 0.2;
  function find() {
    let b = 1e9,
      r = null;
    for (const p of PEDS) {
      const dx = p.x - PL.x,
        dz = p.z - PL.z;
      if (dx > 11 || dx < -11 || dz > 11 || dz < -11 || !calm(p)) continue;
      const d = hyp(dx, dz);
      if (d > 11 || d > b || (p.mind && p.mind.chatT > GAME.t)) continue;
      for (const q of PEDS) {
        if (
          q === p ||
          Math.abs(q.x - p.x) > 1.4 ||
          Math.abs(q.z - p.z) > 1.4 ||
          !calm(q) ||
          (p.grp || null) !== (q.grp || null) ||
          (p.st === 'sit') !== (q.st === 'sit')
        )
          continue;
        const e = hyp(q.x - p.x, q.z - p.z);
        if (e > (p.st === 'sit' ? 0.95 : 1.4) || e < 0.2) continue;
        if (
          p.st !== 'sit' &&
          (Math.abs(wrapA(Math.atan2(q.x - p.x, q.z - p.z) - p.yaw)) > 1.25 ||
            Math.abs(wrapA(Math.atan2(p.x - q.x, p.z - q.z) - q.yaw)) > 1.25)
        )
          continue;
        b = d;
        r = [p, q];
        break;
      }
    }
    return r;
  }
  function start(p, q) {
    const L = WORDS.pair(p, q);
    if (!L) return;
    S.now = { p, q, L, i: -1, t: 0, d: 0 };
    S.heard++;
    step();
  }
  function stop() {
    const N = S.now;
    if (!N) return;
    S.now = null;
    S.cool = 4 + MINDS.rnd() * 7;
    for (const p of [N.p, N.q]) {
      MINDS.of(p).chatT = GAME.t + 45 + MINDS.rnd() * 40;
    }
  }
  function step() {
    const N = S.now;
    N.i++;
    if (N.i >= N.L.b.length) {
      stop();
      return;
    }
    const b = N.L.b[N.i],
      a = b.by,
      o = a === N.p ? N.q : N.p,
      near = hyp(a.x - PL.x, a.z - PL.z),
      v = VOICE.say(a, b, N.L.lang, 0.62);
    N.t = 0;
    N.d = Math.max(v, 0.75 + b.e.length * 0.032) + 0.28;
    a.jaw = v || N.d * 0.75;
    N.sp = a;
    N.ot = o;
    if (near < 7.5 && !UI.talking) S.cap(a, b, N.L.lang, N.d + 0.35);
    for (const k of b.g) MINDS.gesture(a, k);
    if (a.st !== 'sit' && !b.g.length && MINDS.chance(0.35)) MINDS.gesture(a, MINDS.pick(['shrug', 'wob', 'up', 'calm'].slice(0, 2)));
    if (N.i === N.L.b.length - 1 && N.i > 0 && o.st !== 'sit' && MINDS.chance(0.6)) MINDS.clip(o, 'laugh', N.d + 1.2);
  }
  S.hush = () => {
    if (S.now) {
      VOICE.stop();
      stop();
    }
  };
  HOOK.sim.push(dt => {
    const N = S.now;
    if (N) {
      if (!calm(N.p) || !calm(N.q) || TALK.on || hyp(N.p.x - PL.x, N.p.z - PL.z) > 17) {
        stop();
        return;
      }
      N.t += dt;
      const a = N.sp,
        o = N.ot;
      if (a.grp) {
        a.grp.who = a.gi;
        a.grp.t = Math.max(a.grp.t, 0.3);
      } else if (a.st !== 'sit') {
        a.st = 'talk';
        o.st = 'listen';
      }
      MINDS.lookAt(o, a.x, a.z, 0.25, headY(a) - 0.25);
      MINDS.lookAt(a, o.x, o.z, 0.25, headY(o) - 0.25);
      if (N.t > N.d) step();
      return;
    }
    if ((S.cool -= dt) > 0 || !S.on) return;
    S.cool = 0.6;
    if (
      TALK.on ||
      UI.talking ||
      GAME.war ||
      (GAME.active && GAME.active.race) ||
      PL.dead ||
      GAME.lock > 0 ||
      (PL.on ? Math.abs(PL.on.v) > 4 : PL.sp > 4.6) ||
      MINDS.scene()
    )
      return;
    const r = find();
    if (r) start(r[0], r[1]);
  });
  return S;
})();
