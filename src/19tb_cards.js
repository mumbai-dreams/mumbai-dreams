/* ============================================================
   19tb  THE GREAT TITLES: the name of a mission when it begins, "Mission passed" and "Mission failed", every other banner, the name of the game over a film, two ways to answer.
         Anton for Latin letters, Teko for Devanagari, warm light on night blue, no plates and no frames. Only one of them at a time, and never over the sign for the next turn.
         The calls are the same as ever: CARD.start(m), CARD.passed(title, dev, pay, medals, seconds, best), CARD.title(on), CARD.ask(...), UI.banner(a, b)
   ============================================================ */
{
  const great = '"Anton","Barlow Condensed","Teko","Baloo 2",sans-serif',
    text = '"Barlow Condensed","Baloo 2",sans-serif',
    small = '"Barlow Condensed","Teko","Baloo 2",sans-serif',
    dark = '0 1px 2px rgba(5,6,18,.8),0 0 12px rgba(5,6,18,.65)',
    /* light from above, as on the title screen, and a glow round the letters */
    gold =
      'color:transparent;text-shadow:none;background:linear-gradient(180deg,#fffdf4 17%,#ffeec9 56%,#ffcf86 91%);-webkit-background-clip:text;background-clip:text;filter:drop-shadow(0 0 13px rgba(255,214,150,.42)) drop-shadow(0 1px 5px rgba(5,6,18,.55))',
    /* a soft dark breath behind the words: no edge anywhere */
    shade = (x, a) =>
      `content:"";position:absolute;z-index:-1;inset:${x};pointer-events:none;background:radial-gradient(closest-side,rgba(7,9,24,${a}),rgba(7,9,24,${(a * 0.72).toFixed(2)}) 45%,rgba(7,9,24,0))`,
    /* Devanagari has signs above and below the line, and the light of the letters ends where their box ends */
    room = side => `padding:.16em .08em .3em;margin:-.02em ${side} -.2em`,
    kick = `font:600 18px/1.3 ${small};letter-spacing:.42em;text-transform:uppercase;font-style:normal;color:rgba(255,255,255,.9);text-shadow:${dark}`,
    kickD = `font:600 24px/1.2 ${small};letter-spacing:.03em`;
  const css = `
/* a mission begins: lower left in a film, above the small map in the street */
#cine #mcard{left:calc(4.7vw / var(--ui));bottom:calc(16vh / var(--ui));max-width:calc(88vw / var(--ui));isolation:isolate;text-shadow:none;transform:none;transition:opacity .35s}#cine #mcard.on{transition:opacity .6s .12s}#cine #mcard::before{${shade('-54px -110px -46px -120px', 0.62)}}body:not(.cine) #cine #mcard{left:calc(var(--safe) + 18px);bottom:calc(var(--safe) + var(--map,238px) + 24px);max-width:min(780px,calc(62vw / var(--ui)))}
#cine #mcard>*{opacity:0;transform:translateY(9px);transition:opacity .7s,transform 1.1s cubic-bezier(.2,.7,.2,1)}#cine #mcard.on>*{opacity:1;transform:none}#cine #mcard.on i{transition-delay:.15s}#cine #mcard.on b{transition-delay:.3s}#cine #mcard.on span{transition-delay:.55s}
#cine #mcard i{display:block;padding:0 0 0 2px;background:none;${kick}}#cine #mcard b{display:block;width:max-content;max-width:100%;margin:6px 0 0;padding:0 .08em .04em 0;font:400 76px/1.1 ${great};letter-spacing:.01em;text-transform:uppercase;${gold}}#cine #mcard span{display:block;margin-top:5px;padding-left:2px;font:600 30px/1.15 ${small};letter-spacing:.01em;color:#ffcf73;text-shadow:${dark}}
.dvn #cine #mcard i{${kickD}}#cine #mcard b.d_{font:700 90px/1 ${great};letter-spacing:0;${room('0')};margin-left:-.08em;max-width:calc(100% + .1em)}
/* the way to the next corner waits until the title is gone */
#turn{transition:opacity .3s .45s}body:not(.cine):has(#mcard.on) #turn{opacity:0;transition:opacity .12s}
/* a banner; what was lost is said plainly, in white */
#hud #ban{top:24%;isolation:isolate}#hud #ban::before{${shade('-70px 12%', 0.6)}}#hud #bt{display:block;width:max-content;max-width:92%;margin:0 auto;padding:0 .08em .04em;font:400 74px/1.1 ${great};letter-spacing:.012em;text-transform:uppercase;${gold}}#hud #bs{width:max-content;max-width:92%;margin:6px auto 0;font:500 24px/1.3 ${text};letter-spacing:.02em;color:#ffcf73;text-shadow:${dark}}
#hud #ban.d_ #bt{font:700 92px/1 ${great};letter-spacing:0;${room('auto')}}#hud #ban.lost #bt{color:#fff;background:none;filter:none;text-shadow:0 2px 14px rgba(5,6,18,.75)}#hud #ban.long #bt{font-size:54px}#hud #ban.long.d_ #bt{font-size:66px}
/* a mission is told */
#cine #pcard{top:15%;min-width:0;width:max-content;max-width:calc(92vw / var(--ui));isolation:isolate;transition:opacity .35s,transform .8s cubic-bezier(.2,.7,.2,1)}#cine #pcard.on{transition:opacity .5s .2s,transform .8s .2s cubic-bezier(.2,.7,.2,1)}#cine #pcard::before{${shade('-80px -170px -70px', 0.7)}}#cine #pcard>i{display:block;padding-left:.42em;${kick}}#cine #pcard>b{display:block;width:max-content;max-width:100%;margin:7px auto 0;padding:0 .08em .04em;font:400 78px/1.1 ${great};letter-spacing:.01em;text-transform:uppercase;${gold}}#cine #pcard h3{margin:4px 0 0;font:600 29px/1.15 ${small};letter-spacing:.01em;color:#ffcf73;text-shadow:${dark}}#cine #pcard h3:empty{display:none}
#cine #pcard .pay{margin:15px 0 0;font:700 40px/1.1 ${text};letter-spacing:.012em;color:#ffb62e;text-shadow:${dark}}#cine #pcard .pay small{margin-left:20px;font:500 22px/1.1 ${text};letter-spacing:.02em;color:rgba(255,255,255,.9)}
#cine #pcard .mds{display:grid;gap:6px;justify-content:center;margin-top:17px}#cine #pcard .md{display:grid;grid-template-columns:13px auto;gap:13px;align-items:start;max-width:600px;padding:0;background:none;border-radius:0;text-align:left;font:500 20.5px/1.3 ${text};letter-spacing:.015em;color:rgba(255,255,255,.78);text-shadow:${dark}}#cine #pcard .md u{width:12px;height:12px;margin-top:7px;box-sizing:border-box;border:1.5px solid rgba(255,255,255,.7);border-radius:50%}#cine #pcard .md.got{color:#fff}#cine #pcard .md.got u{background:#ffb62e;border-color:#ffb62e;box-shadow:0 0 8px rgba(255,182,46,.6)}#cine #pcard .md em{font-style:normal;color:#ffcf73}
.dvn #cine #pcard>i{${kickD};padding:0}#cine #pcard>b.d_{font:700 94px/1 ${great};letter-spacing:0;${room('auto')}}
/* the name of the game over the last picture of a film */
#cine #tcard{isolation:isolate;text-shadow:none}#cine #tcard::before{${shade('-60px 10%', 0.42)}}#cine #tcard b{width:max-content;margin:0 auto;padding-left:.2em;font:400 92px/1.14 ${great};letter-spacing:.2em;text-transform:uppercase;${gold}}#cine #tcard span{display:block;margin-top:12px;font:600 38px/1.1 ${small};color:#ffcf73;text-shadow:${dark}}
/* two ways to answer: the chosen one has the amber bar */
#cine #pick p{margin:0 0 12px;font:600 23px/1.3 ${text};letter-spacing:.012em;text-shadow:${dark}}#cine #pick .o{gap:12px}#cine #pick .c{background:rgba(9,11,24,.84);border-radius:0;box-shadow:none;padding:13px 20px 14px;color:rgba(255,255,255,.88);transition:background .15s,box-shadow .15s}#cine #pick .c kbd{position:static;float:right;margin-left:12px;padding:0 .42em;font:600 17px/1.3 ${text};color:#fff;background:none;border:1.5px solid rgba(255,255,255,.7);border-radius:4px;box-shadow:none}#cine #pick .c b{font:600 23px/1.2 ${text};letter-spacing:.012em}#cine #pick .c i{margin-top:3px;font:500 18px/1.3 ${text};color:rgba(255,255,255,.74)}#cine #pick .c.sel{background:rgba(20,25,50,.95);color:#fff;box-shadow:inset 5px 0 0 #ffb62e}#cine #pick .c.sel i{color:#ffcf73}#cine #pick .tm{height:3px;border-radius:0;background:rgba(255,255,255,.24)}#cine #pick .tm i{background:#ffb62e}
#cine #skip{font:500 18px/1.2 ${text};letter-spacing:.03em;color:rgba(255,255,255,.82)}#cine #skip .z{stroke:rgba(255,255,255,.24)}#cine #skip .a{stroke:#ffb62e}
/* strong contrast */
.hc #hud #bt,.hc #cine #mcard b,.hc #cine #pcard>b,.hc #cine #tcard b{color:#fff;background:none;filter:none;text-shadow:0 0 5px #000,0 2px 4px #000}.hc #cine #mcard::before,.hc #cine #pcard::before,.hc #hud #ban::before{background:rgba(0,0,0,.84)}.hc #cine #mcard::before{inset:-14px -22px -14px -60px}.hc #cine #pcard::before{inset:-18px -30px}.hc #hud #ban::before{inset:-16px 18%}.hc #cine #pick .c{background:#000;box-shadow:inset 0 0 0 2px #fff}.hc #cine #pick .c.sel{background:#fff;color:#000}.hc #cine #pick .c.sel i{color:#000}
@media(prefers-reduced-motion:reduce){#cine #mcard>*{transform:none}#cine #pcard{transform:translate(-50%,0)}}`;
  /* other files put their styles in while the game loads: this one comes after all of them */
  HOOK.load.push(() => {
    HOOK.load.push(() => {
      const st = document.createElement('style');
      st.id = 'cards';
      st.textContent = css;
      document.head.append(st);
    });
  });
}
/* one great title at a time: whoever comes puts the others away. keep: the one that comes */
CARD.alone = keep => {
  if (keep !== 'm' && CARD.el.m) {
    CARD.el.m.classList.remove('on');
    CARD.mT = 0;
  }
  if (keep !== 'p' && CARD.el.p) {
    CARD.el.p.classList.remove('on');
    CARD.pT = 0;
  }
  if (keep !== 'b' && UI.el.ban) {
    UI.el.ban.classList.remove('on');
    UI.bT = 0;
  }
};
/* the title in the language in use; under an English one the name in Devanagari */
CARD.pair = (t, dev) => (uiLang() === 'en' ? [t, dev || ''] : [taskN(t) === t ? dev || t : taskN(t), '']);
/* "Act I" is said in words */
CARD.act = t => {
  const n = { I: 'one', II: 'two', III: 'three', IV: 'four', V: 'five' }[String(t || '').replace('Act ', '')];
  return uiLang() === 'en' && n ? 'Act ' + n : tr(t || 'Mission');
};
CARD.line = (g, t) => tEl(g, isDeva(t) ? 'd_' : 'l_', t);
CARD.start = function (m) {
  CARD.due = null;
  const e = CARD.el.m;
  if (!e || !m) return;
  const [a, b] = CARD.pair(m.title, m.dev);
  /* a new try has just said the name in the dark: once is enough */ if (UI.bT > 0 && UI.el.bt.textContent === tr(m.title)) return;
  CARD.alone('m');
  e.replaceChildren(tEl('i', '', CARD.act(m.act)), CARD.line('b', a));
  if (b) e.append(CARD.line('span', b));
  void e.offsetWidth;
  e.classList.add('on');
  CARD.mT = 5;
};
/* L = [{ rule, got, first }], sec = seconds of play this time, was = the best before */
CARD.passed = function (t, dev, pay, L, sec, was) {
  const e = CARD.el.p;
  if (!e) return;
  CARD.alone('p');
  const [a, b] = CARD.pair(t, dev),
    p = tEl('p', 'pay', pay ? '+' + rs_(pay) : tr('Replay')),
    M = tEl('div', 'mds');
  if (sec) {
    const best = !was ? '' : sec < was ? tr('new best') : tr('best') + ' ' + fmtT(was);
    p.append(tEl('small', '', [fmtT(sec), best].filter(Boolean).join('  ·  ')));
  }
  for (const m of L || []) {
    const d = tEl('div', 'md' + (m.got ? ' got' : '')),
      s = tEl('span', '', tr(m.rule));
    if (m.first) s.append(tEl('em', '', '  ·  ' + tr('Medal earned')));
    d.append(tEl('u'), s);
    M.append(d);
  }
  e.replaceChildren(tEl('i', '', tr('Mission passed')), CARD.line('b', a), CARD.line('h3', b), p, M);
  e.classList.add('on');
  CARD.pT = 7;
};
{
  /* not every banner is good news */
  const lost = new Set(['Mission failed', 'गमावलं', 'राहू दे', 'वेळ संपली', 'बेहोश!', 'पकडलं!', 'पाण्यात पडलास!']),
    f = UI.banner;
  UI.banner = function (a, b) {
    const was = this.bT;
    this.bT = 0;
    f.call(this, a, b);
    /* a mission passed has its own card, and a silent start has none */ if (!(this.bT > 0)) {
      this.bT = was;
      return;
    }
    const e = this.el.ban,
      t = this.el.bt.textContent;
    CARD.alone('b');
    e.classList.toggle('lost', lost.has(a));
    e.classList.toggle('d_', isDeva(t));
    e.classList.toggle('long', t.length > (isDeva(t) ? 26 : 24));
  };
}
