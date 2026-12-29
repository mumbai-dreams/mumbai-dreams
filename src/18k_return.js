/* ============================================================
   18k  COMING SOFAR: where the story stands, for whoever goes on with a saved game after a while.
        A plate of text over the running game: nothing waits for it, and it goes as soon as something happens
   ============================================================ */
const SOFAR = { el: null, t: 0, wait: 0 };
/* what was told last, and what comes next. null: nothing has happened yet */
SOFAR.text = () => {
  const n = Math.min(GAME.mission, TOLD.length);
  if (n < 1) return null;
  const m = STORY[GAME.mission],
    w = s => (typeof tr === 'function' ? tr(s) : s);
  return {
    head: w('The story so far'),
    told: SUBS.tx(TOLD[n - 1][1]),
    next: m
      ? w('Next') + ': ' + (SUBS.li && m.dev ? m.dev : m.title) + '.  ' + w(m.brief || '')
      : w('Arjun’s story is told. The city goes on.'),
  };
};
SOFAR.show = () => {
  const T = SOFAR.text(),
    e = SOFAR.el;
  if (!T || !e) return false;
  e.innerHTML = `<b>${esc(T.head)}</b><p>${esc(T.told)}</p><i>${esc(T.next)}</i>`;
  e.classList.toggle('dev', isDeva(T.told));
  SOFAR.wait = 1.6;
  /* time to read both, and a breath */ SOFAR.t = clamp((T.told.length + T.next.length) / 15 + 3, 9, 19);
  return true;
};
SOFAR.hide = () => {
  SOFAR.t = SOFAR.wait = 0;
  if (SOFAR.el) SOFAR.el.classList.remove('on');
};
HOOK.sim.push(dt => {
  if (!(SOFAR.t > 0)) return;
  if (GAME.active || CINE.S || CINE.on || GAME.fade || PL.dead || WANTED.stars > 0) {
    SOFAR.hide();
    return;
  }
  if (SOFAR.wait > 0) {
    if ((SOFAR.wait -= dt) <= 0) SOFAR.el.classList.add('on');
    return;
  }
  if ((SOFAR.t -= dt) <= 0) SOFAR.hide();
});
HOOK.load.push(() => {
  const s = document.createElement('style');
  s.textContent =
    '#sofar{position:absolute;left:50%;top:15%;transform:translate(-50%,-10px);width:min(640px,72vw);zoom:var(--ui);background:#14110dd9;border-left:6px solid var(--y);border-radius:3px;padding:13px 22px 12px 18px;opacity:0;transition:.6s}#sofar.on{opacity:1;transform:translate(-50%,0)}#sofar b{display:block;font:400 25px/1.2 "Yatra One",serif;color:var(--y)}#sofar p{margin:4px 0 7px;font-size:18px;line-height:1.4;color:#fff3d6}#sofar i{display:block;font-style:normal;font-size:15px;line-height:1.35;color:#d9c791}#sofar.dev p{font-weight:700}';
  document.head.appendChild(s);
  const e = (SOFAR.el = document.createElement('div'));
  e.id = 'sofar';
  e.setAttribute('role', 'status');
  (document.getElementById('cine') || document.body).appendChild(e);
  /* only after a real break: a page that is loaded again a minute later needs no reminder */
  {
    const f = startGame;
    startGame = function (cont) {
      let age = 1e12;
      if (cont && typeof SV !== 'undefined')
        try {
          const r = SV.pick || SV.newest();
          if (r && r.head && r.head.t) age = Date.now() - r.head.t;
        } catch (e) {}
      SOFAR.hide();
      const r = f.apply(this, arguments);
      if (cont && r !== false && age > 3e5) SOFAR.show();
      return r;
    };
  }
});
