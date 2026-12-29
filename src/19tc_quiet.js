/* ============================================================
   19tc  THE QUIET SCREEN: whatever other files lay over the running game, in the hand of the title and the pause menu.
         White letters (Barlow Condensed, great titles in Anton, Devanagari in Teko) on a soft night-blue shade, amber for what counts now.
         Styles that belong to the page itself stand in index.tpl.html; the great titles in 19tb_cards.js, here are those for panels of other files, and the signs on the maps
   ============================================================ */
const QUIET = { plate: 'rgba(9,11,24,.84)', shadeR: 'linear-gradient(90deg,rgba(7,9,24,.72),rgba(7,9,24,.5) 55%,rgba(7,9,24,0))' };
QUIET.css = `
/* the next job, the first steps, one line of help */
#hud #next{left:20px;top:18px;background:${QUIET.shadeR};border-left:4px solid #ffb62e;padding:5px 60px 6px 13px;max-width:min(520px,62vw);text-shadow:var(--sh)}#hud #next b{font:600 21px/1.25 var(--fb);letter-spacing:.012em;color:#fff}#hud #next span{font:500 17px/1.3 var(--fb);letter-spacing:.015em;color:#ffcf73}#hud #next i{color:#ffcf73;font-weight:600}
#hud #coach{background:linear-gradient(90deg,rgba(7,9,24,0),rgba(7,9,24,.78) 9%,rgba(7,9,24,.78) 91%,rgba(7,9,24,0));border:0;border-radius:0;padding:9px 72px;gap:18px;font:500 19.5px/1.35 var(--fb);letter-spacing:.015em}#hud #coach small{font:500 15px/1.3 var(--fb);color:rgba(255,255,255,.66)}#hud #coach.done{background:linear-gradient(90deg,rgba(7,9,24,0),rgba(7,9,24,.78) 9%,rgba(7,9,24,.78) 91%,rgba(7,9,24,0));color:#ffcf73}
#hud #low>*{font:600 21px/1.3 var(--fb);letter-spacing:.015em;color:#fff}
/* height and air under water, gear, who is looking */
#hud #alt b{font:700 34px/.9 var(--fb);color:#fff}#hud #alt small{font:600 17px/1 var(--fb);color:#ffcf73}#hud #air span{font:500 17px/1 var(--fb);color:#fff}#hud #air div{height:3px;border-radius:0;background:rgba(255,255,255,.26)}#hud #air div i{background:#fff}#hud #gear{font:600 27px/1 var(--fb);color:rgba(255,255,255,.8)}#hud #gear.lim{color:#ff9a7a}
#hud #lawl{font:500 17px/1.25 var(--fb);letter-spacing:.015em}#hud #lawl b{color:#ffcf73;font-weight:600}#hud #lawl i{font-size:15.5px}
/* what somebody in the street says over his head */
#caps div{background:rgba(7,9,24,.66);border-radius:0;color:#fff;font-family:var(--fb);letter-spacing:.01em}#caps b{font-weight:500}#caps small{color:#ffcf73}
/* a talk, a call, a message, papers of a vehicle: plain sheets, the chosen line has the bar */
#hud #tk{background:${QUIET.plate};border-left:4px solid #ffb62e;border-radius:0;box-shadow:none;font-family:var(--fb)}#hud #tk .h{border-bottom:1px solid rgba(255,255,255,.16)}#hud #tk .h b{font:700 23px/1.15 var(--fb);letter-spacing:.012em;color:#fff}#hud #tk .h span{font:500 17px/1.25 var(--fb);color:#ffcf73}#hud #tk .h i{height:3px;border-radius:0;background:rgba(255,255,255,.24)}#hud #tk .h i::after{top:-3px;height:9px;border-radius:0;box-shadow:none;background:#ffb62e}
#hud #tk button{font:500 19px/1.15 var(--fb);letter-spacing:.012em;border-radius:0;color:rgba(255,255,255,.92);min-height:36px}#hud #tk button u{font:600 16px/22px var(--fb);height:24px;padding:0;color:#fff;background:none;border:1px solid rgba(255,255,255,.6);border-radius:4px}#hud #tk button.hot{background:rgba(255,255,255,.13);color:#fff;box-shadow:inset 4px 0 0 #ffb62e}#hud #tk button.hot u{background:none;color:#fff}#hud #tk .g{font:500 15px/1.3 var(--fb);color:rgba(255,255,255,.66)}
#hud #phn{background:${QUIET.plate};border-radius:0;border-left:4px solid #ffb62e;font:500 17px/1.28 var(--fb);letter-spacing:.012em}#hud #phn b{font:700 19px/1.2 var(--fb);color:#fff}
#hud #hotp{background:${QUIET.plate};border-radius:0;font-family:var(--fb)}#hud #hotp .tx{font:500 16px/1.2 var(--fb)}#hud #hotp .tx b{font:700 18px/1.2 var(--fb)}
#hud #nrv b{font:600 25px/1 var(--fb);color:#fff}#hud #nrv span{background:${QUIET.plate};border-radius:0;font:500 18px/1.3 var(--fb)}#hud #nrv i{font:600 21px/1 var(--fb);color:#fff}
#hud #gyl,#hud #gyw{font-family:var(--fb);color:#fff}#hud #gyw{font-size:30px}#hud #gyl .h{font-size:18px}#hud #gyl .h b{font-size:23px;font-weight:600}
#say2{font-family:var(--fb)!important}
/* spoken lines */
#subs #sub{line-height:1.34}#subs #who{font:700 17px/1.4 var(--ft);letter-spacing:.09em;text-transform:uppercase;color:#ffcf73!important;text-shadow:var(--sh)}#subs .dev #who,.dvn #subs #who{letter-spacing:0;font-size:21px}#subs #line{background:rgba(7,9,24,.62);border-radius:0;font-weight:500}.cine #subs #line{background:none;text-shadow:0 1px 3px #000}#subs .dev #line{font-family:"Baloo 2",var(--fb);font-weight:600}
#subs #cap{font-family:var(--fb);font-style:normal;color:rgba(255,255,255,.8);letter-spacing:.02em;text-shadow:var(--sh)}
/* the phone: a dark slab, a photograph of the city on its screen, lists like everywhere else */
#hud #ph{background:linear-gradient(115deg,#2d313d,#0c0e16 22%,#07080f 70%,#232733);border-radius:34px;padding:7px;box-shadow:0 18px 50px rgba(3,4,12,.72),inset 0 0 0 1px rgba(255,255,255,.22)}#ph .scr_{border-radius:28px;background:#0a0d1a;font-family:var(--fb);letter-spacing:.01em}#ph .wall{background:#0b1022 center/cover}#ph .wall svg{display:none}#ph .wall::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(7,9,24,.62),rgba(7,9,24,.2) 40%,rgba(7,9,24,.78))}#ph .bar_{font:600 14.5px/1 var(--fb)}
#ph .hd b{font:700 25px/1.12 var(--fb);letter-spacing:.012em;color:#fff}#ph .hd span{font-size:16px;color:#ffcf73}#ph .clk b{font:600 62px/.95 var(--fb)}#ph .clk span{font:500 19px/1.2 var(--fb);color:#ffcf73}#ph .grid div{font-size:14px;font-weight:500}#ph .grid div.hot{background:rgba(255,255,255,.92);color:#0a0c1a}#ph .bdg{font:700 13px/17px var(--fb);background:#d8452a}
#ph .list,#ph .txt,#ph .pre,#ph .gal{background:rgba(9,11,24,.9)}#ph .list div.r{border-radius:0;border-bottom:1px solid rgba(255,255,255,.09)}#ph .list div.r.hot{background:rgba(255,255,255,.14);color:#fff;box-shadow:inset 3px 0 0 #ffb62e}#ph .list .r>svg{flex:none}#ph .list .r b{font-size:18px;font-weight:600}#ph .list .r small{font-size:15px;color:rgba(255,255,255,.66)}#ph .list .r.hot small{color:#ffcf73}#ph .list .r em{font:600 17px/1 var(--fb);color:#ffcf73}#ph .list .r.hot em{color:#ffb62e}#ph .txt,#ph .pre{font-size:17.5px;line-height:1.36}
#ph .bub{background:#1d2438;border-radius:12px 12px 12px 3px}#ph .bub.me{background:#2c3a5f;border-radius:12px 12px 3px 12px}#ph .bub.word{font:700 27px/1.1 var(--fb);color:#ffcf73}#ph .ft{font:500 15px/1.2 var(--fb);background:#080a16}#ph .ft kbd{font-size:14px}#ph .cl{background:rgba(9,11,24,.9)}#ph .cl .av{background:#1d2438;color:#fff;font:600 44px/1 var(--fb);box-shadow:inset 0 0 0 2px #ffb62e}#ph .cl b{font:700 27px/1.2 var(--fb)}#ph .cl span{font:500 18px/1.2 var(--fb);color:#ffcf73}#ph .gal canvas{border-radius:0}#ph .gal div{border-radius:0}#ph .gal div.hot{background:#ffb62e}#pc .bt{font:500 19px/1.3 var(--fb)}#pc .zm{font:600 26px/1 var(--fb)}#pc .fr{border-radius:0}
/* a shop: the painted board stays the shop's own, the list below it is ours */
#bz .card{background:rgba(9,11,24,.94);border-radius:0;box-shadow:0 14px 44px rgba(3,4,12,.6);font-family:var(--fb);letter-spacing:.01em;color:#fff}#bz .head{background:none;border-bottom:1px solid rgba(255,255,255,.2)}#bz .head h2{font:400 31px/1.12 var(--fa);letter-spacing:.012em;text-transform:uppercase;color:#fff}.dvn #bz .head h2{font:700 38px/1 var(--fa)}#bz .head span{font-size:18px;color:#ffcf73}#bz .say{font-size:19px;line-height:1.3;border-bottom:1px solid rgba(255,255,255,.13)}#bz .say b{color:#ffcf73;font-weight:600}#bz .tabs button{background:none;border-radius:0;font:600 18px/1.2 var(--ft);color:rgba(255,255,255,.7);border-bottom:3px solid transparent}#bz .tabs button.on{background:none;color:#fff;border-bottom-color:#ffb62e}
#bz .row_{border-radius:0}#bz .row_ b{font-size:20px;font-weight:600;letter-spacing:.012em}#bz .row_ small{font-size:16px;color:rgba(255,255,255,.66)}#bz .row_ em{font:700 23px/1 var(--fb);color:#ffcf73}#bz .row_ em.has{font:600 16px/1 var(--fb);color:rgba(255,255,255,.7)}#bz .row_.hot{background:rgba(255,255,255,.13);color:#fff;box-shadow:inset 4px 0 0 #ffb62e}#bz .row_.hot small{color:rgba(255,255,255,.84)}#bz .row_.hot em{color:#ffb62e}#bz .row_.hot em.no{color:#ff9a84}#bz .row_.hot em.has{color:#fff}#bzc{font:700 36px/1 var(--fb);letter-spacing:.012em;color:#ffb62e;text-shadow:var(--sh)}#bz .foot{border-top:1px solid rgba(255,255,255,.13);font-size:17.5px}#bz .foot p{color:rgba(255,255,255,.84)}
/* the list of missions in the journal, the key of the large map */
#mlist{gap:0}#mlist h3{margin:20px 0 4px;font:600 17px/1.3 var(--ft);letter-spacing:.16em;text-transform:uppercase;color:#ffcf73}.dvn #mlist h3{letter-spacing:.02em;font-size:21px}#mlist .m{background:none;border-radius:0;border-bottom:1px solid rgba(255,255,255,.13);padding:11px 6px 12px 14px;gap:14px}#mlist .m b{font:600 22px/1.2 var(--fb);letter-spacing:.012em}#mlist .m em{font:500 19px/1 var(--ft);color:rgba(255,255,255,.6)}#mlist .m p{font-size:18px;line-height:1.3;color:rgba(255,255,255,.76)}#mlist .k{font:600 16px/1 var(--fb);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.5);color:#fff}#mlist .ok .k{background:rgba(255,255,255,.16);box-shadow:none}#mlist .now{box-shadow:inset 4px 0 0 #ffb62e}#mlist .now .k{background:#ffb62e;color:#0a0c1a}#mlist button{font-size:18px;padding:6px 16px 7px}#mlist .mr{color:rgba(255,255,255,.6);align-items:center}#mlist .mr svg{display:none}#mlist .mr:has(svg)::before{content:"";flex:none;box-sizing:border-box;width:10px;height:10px;margin:1px 3px 0 1px;border:1.5px solid rgba(255,255,255,.6);border-radius:50%}#mlist .mr.got:has(svg)::before{background:#ffb62e;border-color:#ffb62e}#mlist .mr.got{color:#ffcf73}#mlist .told{color:rgba(255,255,255,.7);font-style:normal}#mlist button.w{font-size:17px}
#mkey{background:rgba(9,11,24,.88);border-radius:0;font:500 17.5px/1.3 var(--fb);letter-spacing:.012em}#mkey h3{font:600 17px/1.3 var(--ft);letter-spacing:.16em;text-transform:uppercase;color:#ffcf73}.dvn #mkey h3{letter-spacing:.02em;font-size:21px}#mkey button{border-radius:0}#mkey button:hover,#mkey button.hot{background:rgba(255,255,255,.13)}#mkey em{font:500 16px/1 var(--fb);color:rgba(255,255,255,.66)}#mkey p{font-size:15.5px;color:rgba(255,255,255,.62)}
/* what he can take in the hand: plain dark squares on a shade, the chosen one in an amber line, words beside it */
#wdim{background:linear-gradient(rgba(7,9,24,0) 4%,rgba(7,9,24,.76) 30%,rgba(7,9,24,.82) 70%,rgba(7,9,24,.2))}#hud #whl .bd,#hud #whl .hd{display:none}#hud #whl .tr{height:78px;margin-top:6px;border-radius:0;background:rgba(9,11,24,.72);box-shadow:inset 0 0 0 1px rgba(255,255,255,.17);color:#fff;--g:#141a2b;filter:none}#hud #whl .tr em{font:600 17px/1 var(--fb);color:rgba(255,255,255,.88)}#hud #whl .tr i{font:500 14px/1 var(--fb);color:rgba(255,255,255,.55)}#hud #whl .tr.no{color:rgba(255,255,255,.28)}#hud #whl .tr.no em{color:rgba(255,255,255,.42)}#hud #whl .tr.cur{box-shadow:inset 0 0 0 1px rgba(255,255,255,.17),inset 0 -3px 0 #ffb62e}#hud #whl .tr.sel{transform:scale(1.1);background:rgba(20,26,50,.97);color:#fff;--g:#141a2b;box-shadow:inset 0 0 0 2px #ffb62e}#hud #whl .tr.sel::before{display:none}#hud #whl .tr.sel.no{color:rgba(255,255,255,.4)}#hud #whl .tr.sel em,#hud #whl .tr.sel i{color:#ffcf73}
#hud:has(#whl.on) :is(#turn,#low){opacity:0;transition:opacity .1s}#hud #whl .cd{font:600 20px/1 var(--fb);letter-spacing:.012em;color:#fff}#hud #whl .cd small{font:500 14.5px/1.3 var(--fb);color:rgba(255,255,255,.66)}#hud #whl .cr.on .cd{color:#ffb62e}#hud #whl .vw{border-radius:0;box-shadow:inset 0 0 0 1px rgba(255,255,255,.17)}#hud #whl .vw.flat{background:#141a2b}#hud #whl .vw svg{color:#fff;--g:#141a2b}#hud #whl .tx{background:rgba(9,11,24,.9);border-radius:0;box-shadow:none}#hud #whl .tx h4{font:700 30px/1.05 var(--fb);letter-spacing:.012em;color:#fff}#hud #whl .tx h4 span{font:600 18px/1 var(--fb);color:#ffcf73}#hud #whl .nm3{font:500 17px/1.3 var(--fb);color:#ffcf73}#hud #whl .us{font:500 17px/1.25 var(--fb);color:rgba(255,255,255,.88)}#hud #whl .am b{font:700 30px/1 var(--fb);color:#ffb62e}#hud #whl .am small{font:500 15px/1.1 var(--fb);color:rgba(255,255,255,.7)}#hud #whl .br{font:500 15px/1 var(--fb);color:rgba(255,255,255,.8)}#hud #whl .br i{height:3px;border-radius:0;background:rgba(255,255,255,.22)}#hud #whl .br u{border-radius:0;background:#fff}#hud #whl .br u.up{background:#ffb62e}#hud #whl .br u.dn{background:#ff8a70}#hud #whl .br s{background:rgba(255,255,255,.7)}
#hud #arm{color:#fff;text-shadow:var(--sh)}#hud #arm .rs{font:700 40px/.86 var(--fb);color:#fff}#hud #arm .rs small{font:500 14.5px/1.1 var(--fb);color:rgba(255,255,255,.72)}#hud #arm .kn{font:500 17px/1.2 var(--fb);letter-spacing:.015em;color:rgba(255,255,255,.9)}#hud #arm.dry .rs.no{color:#ff8a70}#hud #arm .ld{border-radius:0;background:rgba(255,255,255,.24)}#hud #arm .ld i{background:#ffb62e}#hud #weap svg{color:#fff}
/* answers in a talk on the move, a door code, the reminder after a longer break, a voice at the station, sounds in writing, a call to the police */
#hud #ans .o>div{background:rgba(9,11,24,.84);border-radius:0;padding:8px 16px 9px 12px}#hud #ans b{font:600 20px/1.22 var(--fb);letter-spacing:.012em;color:#fff}#hud #ans .sel{box-shadow:inset 4px 0 0 #ffb62e}#hud #ans>i{border-radius:0;background:rgba(255,255,255,.24)}#hud #ans u{background:#ffb62e}
#hud #eko b{background:rgba(9,11,24,.8);border:1.5px solid rgba(255,255,255,.6);font:600 29px/1 var(--fb);color:#fff}#hud #eko span{font:600 20px/1.2 var(--fb);color:#ffcf73;text-shadow:var(--sh)}
body #sofar{background:linear-gradient(90deg,rgba(7,9,24,.9),rgba(7,9,24,.78) 62%,rgba(7,9,24,0));border-left:5px solid #ffb62e;border-radius:0;padding:15px 90px 17px 22px;font-family:var(--fb)}body #sofar b{font:700 29px/1.2 var(--ft);letter-spacing:.012em;color:#fff}body #sofar p{font-size:21px;line-height:1.38;color:rgba(255,255,255,.9)}body #sofar i{font-size:18px;color:#ffcf73}body #sofar.dev p{font-weight:500}
body #railpa{background:rgba(9,11,24,.84);color:#fff;font:500 19px/1.36 var(--fb)}body #railpa b{font:600 16px/1.3 var(--ft);letter-spacing:.04em;color:#ffcf73}body #railpa i{font:500 18px/1.3 var(--fb);color:rgba(255,255,255,.78)}
#sndcap{background:rgba(7,9,24,.62);border-radius:0;font:500 19px/1.3 var(--fb);color:#fff}#wit{background:rgba(9,11,24,.86);border-left:calc(4px*var(--ui)) solid #ff6a4d;border-radius:0;font-family:var(--fb);font-weight:600;font-size:calc(19px*var(--ui))}#wit i{height:calc(3px*var(--ui));border-radius:0}#wit i::after{background:#ff6a4d}
/* strong contrast: no shades, no gradients, black and white */
.hc #hud #next,.hc #hud #coach,.hc #hud #tk,.hc #hud #phn,.hc #hud #hotp{background:#000}.hc #hud #tk button.hot{background:#fff;color:#000}.hc #hud #tk button.hot u{color:#000;border-color:#000}`;
/* styles of other files are put in while the game loads: this sheet comes after all of them */
HOOK.load.push(() => {
  HOOK.load.push(() => {
    const st = document.createElement('style');
    st.id = 'quiet';
    st.textContent = QUIET.css;
    document.head.appendChild(st);
  });
});

/* the picture on the phone: a photograph out of the package of the title */
QUIET.wall = () => {
  const w = document.querySelector('#ph .wall');
  if (w && TM.pack && !QUIET.wall_)
    QUIET.wall_ = TM.pack.then(d => {
      if (d && d.marine) w.style.backgroundImage = `url(data:image/avif;base64,${d.marine})`;
    });
};
{
  const f = startGame;
  startGame = function (...a) {
    const r = f.apply(this, a);
    QUIET.wall();
    return r;
  };
}

/* ---------- the round signs of garages, work and races speak the same quiet language on the small map ---------- */
drawSpot = function (g, x, y, k, s) {
  const q = SPOTK[k];
  g.fillStyle = COLR.ink;
  g.beginPath();
  g.arc(x, y, 9.4 * s, 0, TAU);
  g.fill();
  g.fillStyle = paleOf(q.c);
  g.beginPath();
  g.arc(x, y, 7.9 * s, 0, TAU);
  g.fill();
  if (typeof Path2D === 'undefined') return;
  const p = (_p2[k] = _p2[k] || new Path2D(q.i));
  g.save();
  g.translate(x - 6.6 * s, y - 6.6 * s);
  g.scale(0.55 * s, 0.55 * s);
  g.fillStyle = COLR.ink;
  g.fill(p);
  g.restore();
};
