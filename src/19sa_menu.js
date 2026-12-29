/* ============================================================
   19sa  THE SETTINGS, A MENU OF ITS OWN: pages down the left, rows in the middle, what a row means on the right, the dimmed city behind.
        MPAGES (19sb) holds the pages: { id, n name, ic icon, t one line about it, rows() -> list }
        A row: { n name, t what it does, y kind, k key in SET, d standard, ... }
          sel  L: [[value, name], ...]           a few words to step through
          sw                                       off or on (0 or 1)
          bar  a, b, s from, to, step, f(v) text  a taxi drives along a street
          go   b: word on the button, go()         something to press
          key  c: key code or null, p: button     a key or a button to choose anew
          inf  v(): text                           only to read
        sub: a small second line; get(), put(v) instead of k; slow: true = the picture follows when the hand rests; cost(v) -> [graphics card, processor, memory] 0..5; pv: what 19sc shows beside it
        { h: 'heading', note: 'a sentence under it' } starts a group. Everything is worked with arrows, stick, mouse, L1 R1, Q E
   ============================================================ */
const MPAGES = [],
  MENU = { on: false, p: 0, i: 0, side: 0, R: [], el: {}, wait: 0, rep: 0, say: '', at: {} };
{
  const px = t => t.replace(/(-?\d*\.?\d+)u\b/g, 'calc($1*var(--u))'),
    st = document.createElement('style');
  st.textContent = px(`
#setm{z-index:8;color:#fff3d6;font-size:19u;line-height:1.3;background:linear-gradient(90deg,#0b0a08eb 0,#0b0a08e2 58%,#0b0a08ad 100%);transition:opacity .16s,visibility 0s .16s}#setm.on{transition:opacity .16s}#setm *{box-sizing:border-box}
#pause.under,#title.under{background:none!important}
#setm .g_{position:absolute;inset:0;margin:0 auto;max-width:1800u;padding:26u 46u 16u;display:grid;grid-template:auto minmax(0,1fr) auto/242u minmax(0,1fr) 560u;gap:0 32u}
#setm header{grid-column:1/-1;display:flex;align-items:flex-end;gap:20u;padding-bottom:12u;margin-bottom:18u;position:relative}#setm header::after{content:"";position:absolute;left:0;right:0;bottom:0;height:8u;background:conic-gradient(#f5b400 25%,#14110d 0 50%,#f5b400 0 75%,#14110d 0) 0 0/8u 8u}
#setm header h2{font:400 46u/1 "Yatra One",serif;color:#f5b400;margin:0}#setm header p{margin:0 0 3u;font-size:20u;color:#e4d8b8;flex:1}#setm .x_{background:#14110d;color:#f5b400;box-shadow:inset 0 0 0 2u #f5b400;border-radius:5u;font-weight:700;font-size:19u;padding:9u 22u 6u;margin-bottom:4u}#setm .x_:hover{background:#f5b400;color:#14110d}
#setm nav{display:flex;flex-direction:column;gap:5u;min-height:0}#setm nav button{flex:0 1 58u;min-height:40u;display:grid;grid-template-columns:34u 1fr auto;gap:14u;align-items:center;text-align:left;background:none;border-radius:6u;padding:0 14u;font-size:20u;font-weight:600;line-height:1.12;color:#efe2c2;position:relative}#setm nav button svg{width:32u;height:32u;display:block}#setm nav button em{font:700 18u/1 "Khand",sans-serif;font-style:normal;color:#14110d;background:#ffd66b;border-radius:9u;min-width:21u;padding:4u 6u 1u;text-align:center}
#setm nav button:hover{background:#fff3d617}#setm nav button[aria-selected=true]{background:#f5b400;color:#14110d;font-weight:700}#setm nav button[aria-selected=true]::after{content:"";position:absolute;right:-13u;top:50%;margin-top:-13u;border:13u solid transparent;border-left-color:#f5b400;border-right:0}#setm nav button[aria-selected=true] em{background:#14110d;color:#ffd66b}#setm.sd nav button[aria-selected=true]{box-shadow:0 0 0 4u #fff}
#setm main{min-width:0;min-height:0;display:flex;flex-direction:column}#setm main>.t{display:flex;align-items:baseline;gap:16u;margin:0 0 6u 16u}#setm main>.t h3{font:400 33u/1.1 "Yatra One",serif;color:#fff3d6;margin:0;white-space:nowrap}#setm main>.t2{margin:0 14u 8u 16u;font-size:15.5u;line-height:1.3;color:#c9bc97;font-variant-numeric:tabular-nums}#setm main>.t2:empty{display:none}#setm main>.t span{color:#c9bc97;font-size:17.5u;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-variant-numeric:tabular-nums}#setm .ls .nt{margin:2u 14u 12u;padding:11u 16u 8u;background:#f5b40024;border-left:5u solid #f5b400;border-radius:3u;font-size:18.5u;line-height:1.38}
#setm .ls{flex:1;overflow-y:auto;min-height:0;padding:4u 12u 26u 13u;margin-left:-9u;-webkit-mask-image:linear-gradient(#000 calc(100% - 26u),#0000);mask-image:linear-gradient(#000 calc(100% - 26u),#0000);scrollbar-width:thin;scrollbar-color:#6b5c38 transparent;overscroll-behavior:contain}
#setm .ls h4{font-size:18u;font-weight:700;color:#ffd66b;margin:17u 0 5u 14u;letter-spacing:.02em}#setm .ls h4:first-child{margin-top:4u}
#setm .r{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:18u;align-items:center;min-height:58u;padding:5u 16u 5u 14u;border-radius:6u;position:relative;cursor:default;border-bottom:1px solid #fff3d612}#setm .r>b{font-size:21u;font-weight:600;line-height:1.18}#setm .r>b small{display:block;font-size:15.5u;font-weight:500;color:#c9bc97;line-height:1.25}#setm .r.ch>b::before{content:"";display:inline-block;width:9u;height:9u;border-radius:50%;background:#ff7a5c;margin:0 9u 3u -1u;vertical-align:middle}
#setm .r .c{display:flex;align-items:center;justify-content:flex-end;gap:10u;min-width:0}#setm .r.f{background:#fff3d6;color:#14110d;border-bottom-color:transparent;box-shadow:0 0 0 3u #fff,-9u 0 0 0 #f5b400}#setm .r.f>b{font-weight:700}#setm .r.f>b small{color:#5d5033}#setm .r.no{opacity:.45}#setm.sd .r.f{background:#fff3d61c;color:#fff3d6;box-shadow:none}#setm.sd .r.f>b small{color:#c9bc97}
#setm .ar{width:36u;height:42u;border-radius:5u;background:#fff3d617;display:grid;place-items:center;flex:none;color:inherit}#setm .ar svg{width:17u;height:17u}#setm .ar:hover{background:#f5b400;color:#14110d}#setm .r.f .ar{background:#14110d1f}#setm .r.f .ar:hover{background:#14110d;color:#f5b400}#setm.sd .r.f .ar{background:#fff3d617}#setm .ar[disabled]{opacity:.22;pointer-events:none}
#setm .mv{width:214u;text-align:center;font-size:20.5u;font-weight:700;line-height:1.1;color:#ffe08a;cursor:pointer}#setm .r.f .mv,#setm .r.f .nu{color:#14110d}#setm.sd .r.f .mv,#setm.sd .r.f .nu{color:#ffe08a}#setm .pp{display:flex;justify-content:center;gap:5u;margin-top:5u}#setm .pp i{width:17u;height:4u;border-radius:2u;background:#fff3d633}#setm .pp i.o{background:#f5b400}#setm .r.f .pp i{background:#14110d2b}#setm .r.f .pp i.o{background:#14110d}
#setm .sw_{width:74u;height:34u;border-radius:17u;background:#fff3d62b;position:relative;flex:none;transition:background .12s;cursor:pointer}#setm .sw_::after{content:"";position:absolute;left:4u;top:4u;width:26u;height:26u;border-radius:50%;background:#efe2c2;transition:left .12s}#setm .sw_.o{background:#f5b400}#setm .sw_.o::after{left:44u;background:#14110d}#setm .r.f .sw_{background:#14110d40}#setm .r.f .sw_::after{background:#fff}#setm .r.f .sw_.o{background:#14110d}#setm .r.f .sw_.o::after{background:#ffd23c}#setm.sd .r.f .sw_{background:#fff3d62b}#setm.sd .r.f .sw_.o{background:#f5b400}#setm .st_{width:52u;font-size:20.5u;font-weight:700;text-align:left}
#setm .rd{width:262u;height:42u;position:relative;cursor:pointer;touch-action:none;flex:none}#setm .rd::before{content:"";position:absolute;left:0;right:0;bottom:7u;height:11u;border-radius:5u;background:repeating-linear-gradient(90deg,#fff3d6a8 0 9u,transparent 9u 18u) 0 50%/100% 1.6u no-repeat,#37322a;box-shadow:0 0 0 1px #fff3d633}#setm .rd u{position:absolute;left:0;bottom:7u;height:11u;border-radius:5u;background:repeating-linear-gradient(90deg,#14110d99 0 9u,transparent 9u 18u) 0 50%/100% 1.6u no-repeat,#f5b400;min-width:5u}#setm .rd s{position:absolute;bottom:2u;width:3u;height:21u;margin-left:-1.5u;background:#ff7a5c;border-radius:1u}#setm .rd svg{position:absolute;bottom:11u;width:50u;height:25u;margin-left:-25u;overflow:visible}#setm .nu{width:88u;text-align:right;font:700 27u/1 "Khand",sans-serif;color:#ffe08a;padding-top:4u;white-space:nowrap}
#setm .bt_{background:#fff3d617;border-radius:5u;font-size:19u;font-weight:700;padding:9u 20u 6u;min-width:150u;color:#ffe08a;text-align:center}#setm .r.f .bt_,#setm .bt_:hover{background:#14110d;color:#ffd23c}#setm .r.red_ .bt_{color:#ffb49f}#setm .r.red_.f .bt_{background:#b92c12;color:#fff}#setm .kc{min-width:104u;min-height:44u;display:grid;place-items:center;background:#fff3d612;border-radius:5u;padding:4u 12u 2u;font-size:20u;font-weight:700}#setm .kc kbd{font-size:1.05em}#setm .r.f .kc kbd{background:#14110d;color:#fff3d6;box-shadow:none}#setm.sd .r.f .kc kbd{background:#fff3d6;color:#14110d}#setm .r.f .kc{background:#14110d1a}#setm .kc.w{background:#f5b400!important;color:#14110d}#setm .kc small{display:block;font-size:14u;font-weight:600;color:#ff9d84;line-height:1.1}#setm .r.f .kc small{color:#a32a10}#setm .iv{font-size:19u;font-weight:600;text-align:right;color:#efe2c2;max-width:420u}#setm .r.f .iv{color:#14110d}
#setm aside{min-width:0;min-height:0;display:flex;flex-direction:column;overflow:hidden}#setm .pv{position:relative;width:560u;height:315u;border-radius:9u;overflow:hidden;background:#14110d;flex:none;box-shadow:0 0 0 2u #fff3d62e}#setm .pv canvas.m{position:absolute;inset:0;width:100%;height:100%}#setm .pv .lb{position:absolute;bottom:9u;background:#14110de6;border-radius:4u;padding:5u 12u 2u;font-size:16.5u;font-weight:700;max-width:46%;line-height:1.15}#setm .pv .lb.a{left:10u}#setm .pv .lb.b{right:10u;color:#ffd23c}#setm .pv .lb:empty{display:none}#setm .pv .no{position:absolute;inset:0;display:grid;place-items:center}#setm .pv .no svg{width:120u;height:120u;color:#f5b40055}
#setm aside .bd_{text-shadow:0 1px 3px #000,0 0 9px #0b0a08}#setm aside .say{text-shadow:none}#setm aside h4{font:400 28u/1.12 "Yatra One",serif;margin:16u 0 6u;color:#ffd66b}#setm aside .tx{margin:0;font-size:19.5u;line-height:1.42;color:#fff3d6}#setm aside .nw{margin:10u 0 0;font-size:17.5u;color:#c9bc97}#setm aside .nw b{color:#ffe08a}#setm aside .co{margin-top:14u;display:grid;grid-template-columns:auto 1fr auto;gap:7u 14u;align-items:center;font-size:17u}#setm aside .co i{height:10u;border-radius:3u;background:repeating-linear-gradient(90deg,#fff3d626 0 calc(20% - 4u),transparent calc(20% - 4u) 20%);position:relative;overflow:hidden}#setm aside .co i::after{content:"";position:absolute;left:0;top:0;bottom:0;width:calc(var(--n)*20%);background:repeating-linear-gradient(90deg,var(--q) 0 calc(100%/var(--n) - 4u),transparent calc(100%/var(--n) - 4u) calc(100%/var(--n)))}#setm aside .co span:nth-child(3n){color:#efe2c2;min-width:64u}#setm aside .co small{grid-column:1/-1;font-size:15.5u;color:#c9bc97}#setm .say{margin-top:12u;background:#f5b400;color:#14110d;border-radius:5u;padding:9u 14u 6u;font-size:18u;font-weight:700;line-height:1.3}
#setm footer{grid-column:1/-1;display:flex;align-items:center;gap:30u;padding-top:12u;font-size:17.5u;color:#e4d8b8;min-height:46u}#setm footer span{display:inline-flex;align-items:center;gap:8u;cursor:pointer;white-space:nowrap}#setm footer span:hover{color:#ffd23c}#setm footer span:last-child{margin-left:auto;cursor:default;color:#c9bc97}#setm footer kbd,#setm footer .pk{font-size:18u}#setm footer .pg{font-size:19u}
#setm:not(.big_) nav button{font-size:19u}#setm.dr_{background:linear-gradient(0deg,#0b0a08d0 0,#0b0a0800 34%)}#setm.dr_ .g_>*{visibility:hidden}#setm .td{position:absolute;left:50%;bottom:44u;transform:translateX(-50%);width:760u;background:#14110df2;border-radius:9u;border-top:7u solid #f5b400;padding:16u 26u 18u;visibility:visible;display:none}#setm.dr_ .td{display:block}#setm .td h4{margin:0 0 10u;font:400 28u/1.1 "Yatra One",serif;color:#ffd66b}#setm .td .q{display:grid;grid-template-columns:repeat(4,1fr);gap:12u}#setm .td .q div{background:#fff3d614;border-radius:6u;padding:9u 14u 7u;font-size:17u;font-weight:600}#setm .td .q div.o{background:#f5b400;color:#14110d}#setm .td .q b{display:block;font:700 30u/1 "Khand",sans-serif}#setm .td p{margin:10u 0 0;font-size:17u;color:#c9bc97}
@media(max-aspect-ratio:13/10){#setm .g_{grid-template:auto minmax(0,1fr) auto/62u minmax(0,1fr) 380u;gap:0 20u;padding:20u 22u 12u}#setm nav button{grid-template-columns:34u;padding:0 14u}#setm nav button>span,#setm nav button>em{display:none}#setm .pv{width:380u;height:214u}#setm .rd{width:170u}#setm .mv{width:150u}}
.dvn #setm .r>b,.dvn #setm aside .tx{font-weight:600}.hc #setm{background:#000}.hc #setm .r>b small,.hc #setm aside .nw,.hc #setm main>.t span,.hc #setm main>.t2,.hc #setm footer span:last-child{color:#fff}.hc #setm .r.f{background:#ffe14d}`);
  document.head.appendChild(st);
}
/* drawn for this menu: one line, two dots thick */
const MICON = {
  gfx: 'M3 5h18v14H3zM3 16l5-5 4 4 3-2.500 6 5M16 9.500a1.300 1.300 0 1 0 .1 0',
  dis: 'M3 4h18v12H3zM9 20h6M12 16v4M7 12l3-4',
  snd: 'M4 9.500h3.500L12 5.500v13L7.500 14.500H4zM15 9.500c1.300 1.500 1.300 3.500 0 5M17.700 7c2.700 3 2.700 7 0 10',
  key: 'M2 7.500h13v9H2zM5 10.500h.1M8 10.500h.1M11.500 10.500h.1M5.500 13.500h6M20 7.500c1.400 0 2 1 2 2.200v4.600c0 1.200-.8 2.200-2 2.200s-2-1-2-2.200V9.700c0-1.200.7-2.200 2-2.200zM20 9.500v2',
  pad: 'M7.500 7h9c3 0 4.500 3 5 7.500.2 2.300-2.400 3-3.700 1.300L15.700 13.500H8.300L6.200 15.800C4.900 17.500 2.300 16.800 2.500 14.500 3 10 4.500 7 7.500 7zM7 9.500v2.600M5.700 10.800h2.600M16 9.600h.1M17.800 11.400h.1',
  cam: 'M3 8h4l1.800-2.500h6.400L17 8h4v11H3zM12 10a3.400 3.400 0 1 0 .1 0',
  gam: 'M12 3.500a8.500 8.500 0 1 0 .1 0M12 10a2 2 0 1 0 .1 0M3.700 11.300L10 11.800M20.300 11.300L14 11.800M12 14v6.500',
  acc: 'M12 3a1.900 1.900 0 1 0 .1 0M4.500 8.500l5 1.300v4.700L7.500 21M19.500 8.500l-5 1.300v4.700l2 6.500M9.500 9.800h5M10.200 14.500h3.600',
  lng: 'M3 5h13M9.500 5v6.500c0 2.500-4.500 2.800-5.500.5M9.500 8.500c2.500-2 5-.5 4.500 2M13 5v14M15.500 20l3.200-8h.6l3.200 8M16.600 17.300h4.800',
  sav: 'M4 5.500c3-1.300 5.500-1 8 .6 2.500-1.600 5-1.900 8-.6v13c-3-1.300-5.500-1-8 .6-2.500-1.600-5-1.900-8-.6zM12 6.100v13M15 10h2.500M15 13h2.500',
};
const micon = k =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${MICON[k]}"/></svg>`,
  MARROW = d =>
    `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d < 0 ? 'M10.500 2.500L5 8l5.500 5.500' : 'M5.500 2.500L11 8l-5.500 5.500'}"/></svg>`;
/* the cab that marks the place on a street */ const MCAB =
  '<svg viewBox="0 0 48 24" aria-hidden="true"><path d="M3 18.500v-6.300c0-1.300.7-1.900 2-2.100l7.300-1.200h25.200l6 1.300c1.300.3 1.800 1 1.800 2.200v6.100z" fill="#14110d" stroke="#fff3d6" stroke-width="1.200"/><path d="M11.500 9.400l4.600-6c.5-.7 1.100-1 2-1h11.300c.9 0 1.500.3 2.100 1l5.300 6z" fill="#f5b400" stroke="#14110d" stroke-width="1.200"/><path d="M15 8.700l3.200-4.300h5v4.300zM25 8.700V4.400h4.500l3.700 4.300z" fill="#bfe0ea"/><circle cx="12.500" cy="18.800" r="4.100" fill="#14110d" stroke="#fff3d6" stroke-width="1.300"/><circle cx="35.500" cy="18.800" r="4.100" fill="#14110d" stroke="#fff3d6" stroke-width="1.300"/><path d="M42.500 12.300h2.500" stroke="#ffe08a" stroke-width="2"/></svg>';
/* ---------- a row: what it holds now, and how it looks ---------- */
const mGet = r => (r.get ? r.get() : (SET[r.k] ?? mStd(r))),
  mList = r =>
    r.y === 'sw'
      ? r.L || [
          [0, 'Off'],
          [1, 'On'],
        ]
      : r.L,
  mStd = r => (typeof r.d === 'function' ? r.d() : r.d),
  mSame = (a, b) => a === b || (typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) < 1e-6),
  mCh = r => r.y !== 'go' && r.y !== 'inf' && (r.ch ? r.ch() : r.d !== undefined && !mSame(mGet(r), mStd(r)));
const mWord = (r, v) => {
  if (r.y === 'bar') return (r.f || pct)(v);
  const q = (mList(r) || []).find(l => mSame(l[0], v));
  return q ? (r.raw ? q[1] : tr(q[1])) : r.odd ? tr(r.odd) : '';
};
/* the standard is not written down: what was never touched follows the game when it is improved */
function mSet_(r, v) {
  const done = () => {
    if (r.put) r.put(v);
    else if (mSame(v, mStd(r)) && !r.keep) {
      delete SET[r.k];
      saveSet();
      if (SETDO[r.k]) SETDO[r.k](undefined);
    } else setPut(r.k, v);
    if (r.after) r.after(v);
    PV.dirty();
  };
  if (r.slow) {
    const M = MENU;
    M.hold = M.hold && M.hold.r !== r ? (M.hold.f(), null) : null;
    M.hold = { r, v, t: 0.22, f: done };
  } else done();
}
const mNow = r => (MENU.hold && MENU.hold.r === r ? MENU.hold.v : mGet(r));
function mCtl(r) {
  const v = mNow(r);
  if (r.y === 'sel') {
    const L = mList(r),
      i = L.findIndex(q => mSame(q[0], v)),
      loop = r.loop;
    return `<button class="ar" data-d="-1" tabindex="-1"${!loop && i === 0 ? ' disabled' : ''}>${MARROW(-1)}</button><div class="mv">${esc(mWord(r, v))}${L.length > 1 && L.length < 9 ? `<div class="pp">${L.map((q, k) => `<i class="${k === i ? 'o' : ''}"></i>`).join('')}</div>` : ''}</div><button class="ar" data-d="1" tabindex="-1"${!loop && i === L.length - 1 ? ' disabled' : ''}>${MARROW(1)}</button>`;
  }
  if (r.y === 'sw') return `<div class="sw_${v === mList(r)[1][0] ? ' o' : ''}"></div><div class="st_">${esc(mWord(r, v))}</div>`;
  if (r.y === 'bar') {
    const pl = r.play
      ? `<button class="ar pl" tabindex="-1" aria-label="${esc(tr('Hear an example'))}"><svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="${TRYS.now === r.pid ? 'M3.500 3h9v10h-9z' : 'M4 2l10 6-10 6z'}"/></svg></button>`
      : '';
    const q = x => (sat((x - r.a) / (r.b - r.a)) * 100).toFixed(1) + '%',
      d = mStd(r);
    return `${pl}<div class="rd"><u style="width:${q(v)}"></u>${d !== undefined ? `<s style="left:${q(d)}"></s>` : ''}${MCAB.replace('<svg', `<svg style="left:${q(v)}"`)}</div><div class="nu">${esc((r.f || pct)(v))}</div>`;
  }
  if (r.y === 'go') return `<button class="bt_" tabindex="-1">${esc(tr(typeof r.b === 'function' ? r.b() : r.b))}</button>`;
  if (r.y === 'inf') return `<div class="iv">${esc(r.v())}</div>`;
  if (r.y === 'key') return r.cap();
  return '';
}
/* ---------- drawing ---------- */
const mRows = () => MENU.R.filter(r => !r.h);
function menuBuild() {
  const M = MENU,
    e = $('setm');
  if (!M.el.nav) {
    e.classList.remove('big');
    e.innerHTML = `<div class="g_"><header><h2></h2><p></p><button class="x_" data-act="back" tabindex="-1"></button></header><nav role="tablist"></nav><main><div class="t"><h3></h3><span></span></div><p class="t2"></p><div class="ls scroll" role="list"></div></main><aside></aside><footer></footer></div><div class="td" role="status"></div>`;
    const q = s => e.querySelector(s);
    Object.assign(M.el, {
      root: e,
      h: q('h2'),
      p: q('header p'),
      x: q('.x_'),
      nav: q('nav'),
      t: q('main h3'),
      ts: q('main .t span'),
      t2: q('main .t2'),
      ls: q('.ls'),
      side: q('aside'),
      ft: q('footer'),
      td: q('.td'),
    });
    menuMouse(e);
  }
  M.el.h.textContent = uiLang() === 'hi' ? 'सेटिंग' : 'सेटिंग्ज';
  M.el.p.textContent = uiLang() === 'en' ? 'Settings' : '';
  M.el.x.textContent = tr('Back');
  menuNav();
  menuFoot();
}
function menuNav() {
  const M = MENU;
  M.el.nav.innerHTML = MPAGES.map((p, i) => {
    const n = p.own ? p.own() : 0;
    return `<button role="tab" data-tab="${i}" tabindex="-1" aria-selected="${i === M.p}">${micon(p.ic)}<span>${esc(tr(p.n))}</span>${n ? `<em>${n}</em>` : ''}</button>`;
  }).join('');
}
/* how many values of a page are his own */ const pageOwn = p => {
  let n = 0;
  for (const r of p.rows()) if (!r.h && !r.nc && mCh(r)) n++;
  return n;
};
function menuPage(i, keep) {
  const M = MENU;
  menuRest();
  i = (i + MPAGES.length) % MPAGES.length;
  if (i !== M.p) {
    M.at[M.p] = M.i;
    M.say = '';
    TRYS.stop();
  }
  M.p = i;
  const P = MPAGES[i];
  M.R = P.rows();
  M.el.t.textContent = tr(P.n);
  M.el.ts.textContent = P.line ? P.line() : P.t ? tr(P.t) : '';
  M.el.t2.textContent = P.line2 ? P.line2() : '';
  let k = -1,
    h = '';
  for (const r of M.R) {
    if (r.h) {
      h += `<h4>${esc(tr(r.h))}</h4>${r.note ? `<p class="nt">${esc(tr(r.note))}</p>` : ''}`;
      continue;
    }
    k++;
    h += `<div class="r y_${r.y}${r.red ? ' red_' : ''}${mCh(r) ? ' ch' : ''}${r.off && r.off() ? ' no' : ''}" data-i="${k}" role="listitem"><b>${esc(r.raw_ ? r.n : tr(r.n))}${r.sub ? `<small>${esc(tr(r.sub))}</small>` : ''}</b><div class="c">${mCtl(r)}</div></div>`;
  }
  const top = M.el.ls.scrollTop;
  M.el.ls.innerHTML = h;
  M.rows = [...M.el.ls.querySelectorAll('.r')];
  [...M.el.nav.children].forEach((b, j) => b.setAttribute('aria-selected', String(j === i)));
  if (!keep) M.el.ls.scrollTop = 0;
  menuPick(clamp(keep ? M.i : M.at[i] || 0, 0, M.rows.length - 1), !keep);
  if (keep) M.el.ls.scrollTop = top;
}
/* the same row again, with what it says now; others too when one hangs on the other */
function menuFresh(all) {
  const M = MENU,
    R = mRows();
  R.forEach((r, i) => {
    if (!all && i !== M.i && !r.live) return;
    const e = M.rows[i];
    if (!e) return;
    e.children[1].innerHTML = mCtl(r);
    e.classList.toggle('ch', mCh(r));
    e.classList.toggle('no', !!(r.off && r.off()));
  });
  menuSide();
  clearTimeout(M.navT);
  M.navT = setTimeout(() => {
    if (M.on) menuCount();
  }, 260);
}
function menuCount() {
  [...MENU.el.nav.children].forEach((b, i) => {
    const n = MPAGES[i] && MPAGES[i].own ? MPAGES[i].own() : 0;
    let e = b.querySelector('em');
    if (!n) {
      if (e) e.remove();
      return;
    }
    if (!e) {
      e = document.createElement('em');
      b.appendChild(e);
    }
    if (e.textContent !== String(n)) e.textContent = n;
  });
}
function menuPick(i, jump) {
  const M = MENU,
    n = M.rows.length;
  if (!n) {
    M.i = 0;
    menuSide();
    return;
  }
  if (i !== M.i) {
    menuRest();
    if (KEYS_.wait || KEYS_.pw) {
      KEYS_.wait = KEYS_.pw = null;
      M.wk = '';
      const e = M.rows[M.i],
        r = mRows()[M.i];
      if (e && r) e.children[1].innerHTML = mCtl(r);
    }
  }
  if (M.rows[M.i]) M.rows[M.i].classList.remove('f');
  if (i !== M.i) M.say = '';
  M.i = clamp(i, 0, n - 1);
  const e = M.rows[M.i],
    L = M.el.ls;
  e.classList.add('f');
  if (jump !== false) {
    const t = e.offsetTop - L.offsetTop,
      b = t + e.offsetHeight,
      u = e.offsetHeight * 0.9,
      pre = M.i === 0 ? 0 : t - u - (e.previousElementSibling && e.previousElementSibling.tagName === 'H4' ? u * 0.7 : 0);
    if (t - u < L.scrollTop) L.scrollTop = pre;
    else if (b + u > L.scrollTop + L.clientHeight) L.scrollTop = b + u - L.clientHeight;
  }
  menuSide();
}
const mLvl = n => tr(n < 0.5 ? 'none' : n < 1.5 ? 'very little' : n < 2.5 ? 'little' : n < 3.5 ? 'some' : n < 4.5 ? 'much' : 'very much');
function menuSide() {
  const M = MENU,
    r = mRows()[M.i],
    S = M.el.side;
  if (!r) {
    S.innerHTML = '';
    PV.show(null);
    return;
  }
  const v = mNow(r),
    d = mStd(r),
    c = r.cost && r.cost(v),
    t = typeof r.t === 'function' ? r.t() : r.t;
  if (!S.querySelector('.pv')) S.innerHTML = '<div class="pv"></div><div class="bd_"></div>';
  S.children[1].innerHTML = `<h4>${esc(r.raw_ ? r.n : tr(r.n))}</h4><p class="tx">${t ? (r.fill ? esc(trf(t, r.fill())) : rich(tr(t))) : ''}</p>${r.d !== undefined && r.y !== 'go' && r.y !== 'key' ? `<p class="nw">${esc(tr('Standard'))}: <b>${esc(mWord(r, d))}</b></p>` : ''}${
    c
      ? `<div class="co">${[
          ['Graphics card', c[0]],
          ['Processor', c[1]],
          ['Memory', c[2]],
        ]
          .map(
            ([a, n]) =>
              `<span>${esc(tr(a))}</span><i style="--n:${n};--q:${n > 3.5 ? '#ff7a5c' : n > 2.5 ? '#ffd23c' : '#8fe0a4'}"></i><span>${esc(mLvl(n))}</span>`,
          )
          .join('')}${r.mem ? `<small>${esc(r.mem(v))}</small>` : ''}</div>`
      : ''
  }${r.more ? r.more() : ''}${M.say ? `<div class="say">${esc(M.say)}</div>` : ''}`;
  PV.show(r.pv ? (typeof r.pv === 'function' ? r.pv(v) : r.pv) : { y: 'live' }, r);
}
function menuFoot() {
  const p = PAD.on,
    k = (...a) => a.map(c => `<kbd>${esc(keyName(c))}</kbd>`).join(''),
    h = (a, g, t) => `<span data-act="${a}">${g} ${esc(tr(t))}</span>`;
  if (!MENU.el.ft) return;
  MENU.el.ft.innerHTML =
    (p
      ? h('page', btnIcon(4) + btnIcon(5), 'Page') +
        h('', btnIcon(12) + btnIcon(13), 'Choose') +
        h('', btnIcon(14) + btnIcon(15), 'Change') +
        h('ok', btnIcon(0), 'Press') +
        h('std', btnIcon(2), 'Back to standard') +
        h('back', btnIcon(1), 'Back')
      : h('page', k(keyOut('KeyQ'), keyOut('KeyE')), 'Page') +
        h('', k('ArrowUp', 'ArrowDown'), 'Choose') +
        h('', k('ArrowLeft', 'ArrowRight'), 'Change') +
        h('ok', k('Enter'), 'Press') +
        h('std', k(keyOut('KeyR')), 'Back to standard') +
        h('back', k('Escape'), 'Back')) + `<span>${esc(tr('Every change is kept at once'))}</span>`;
}
/* ---------- working it ---------- */
/* a value still in the hand is put down now */ function menuRest() {
  const h = MENU.hold;
  if (h) {
    MENU.hold = null;
    h.f();
  }
}
function menuTurn(d, big) {
  const M = MENU,
    r = mRows()[M.i];
  if (!r || (r.off && r.off())) return false;
  const v = mNow(r);
  let n = v;
  if (r.y === 'bar') {
    const st = r.s * (big ? 4 : 1);
    n = clamp(Math.round((v + d * st) / r.s) * r.s, r.a, r.b);
    n = +n.toFixed(4);
  } else if (r.y === 'sel' || r.y === 'sw') {
    const L = mList(r),
      i = L.findIndex(q => mSame(q[0], v));
    let k = i + d;
    if (i < 0) k = d > 0 ? 0 : L.length - 1;
    if (r.loop) k = (k + L.length) % L.length;
    if (k < 0 || k >= L.length) return false;
    n = L[k][0];
  } else return false;
  if (mSame(n, v)) return false;
  mSet_(r, n);
  SND.ui(0);
  if (r.again && !r.slow) menuPage(M.p, true);
  else menuFresh(r.all);
  return true;
}
function menuOk() {
  const M = MENU,
    r = mRows()[M.i];
  if (!r) return;
  if (r.off && r.off()) {
    if (r.why) menuSay(tr(r.why));
    return;
  }
  if (r.y === 'go') {
    SND.ui(1);
    r.go();
    return;
  }
  if (r.y === 'key') {
    SND.ui(1);
    r.go();
    return;
  }
  if (r.y === 'sw') {
    const L = mList(r);
    SND.ui(1);
    const v = mNow(r) === L[0][0] ? L[1][0] : L[0][0];
    mSet_(r, v);
    if (r.again) menuPage(M.p, true);
    else menuFresh(r.all);
    return;
  }
  if (r.play) {
    r.play();
    return;
  }
  if (r.y === 'sel') {
    const L = mList(r),
      i = L.findIndex(q => mSame(q[0], mNow(r)));
    SND.ui(1);
    mSet_(r, L[(i + 1) % L.length][0]);
    if (r.again && !r.slow) menuPage(M.p, true);
    else menuFresh(r.all);
  }
}
function menuStd() {
  const M = MENU,
    r = mRows()[M.i];
  if (!r) return;
  if (r.y === 'key' && r.std) {
    r.std();
    return;
  }
  if (r.d === undefined || !mCh(r)) return;
  MENU.hold = null;
  const d = mStd(r);
  if (r.std) r.std();
  else mSet_(r, d);
  menuRest();
  SND.ui(1);
  if (r.again) menuPage(M.p, true);
  else menuFresh(true);
}
const menuSay = t => {
  MENU.say = t;
  menuSide();
};
/* all rows of this page as the game was made */
function menuPageStd() {
  const M = MENU;
  for (const r of mRows())
    if (r.d !== undefined && !r.nc && r.y !== 'go' && r.y !== 'key' && mCh(r)) {
      if (r.std) r.std();
      else mSet_(r, mStd(r));
      menuRest();
    }
  SND.ui(1);
  menuPage(M.p, true);
  menuNav();
  menuSay(tr('This page is as the game was made.'));
}
const mStdRow = () => ({
  y: 'go',
  n: 'This page back to standard',
  t: 'Every row above goes back to the way the game was made. Your saved games are not touched.',
  b: 'Reset',
  go: () => menuPageStd(),
  off: () => !MENU.R.some(r => !r.h && r.d !== undefined && r.y !== 'go' && r.y !== 'key' && mCh(r)),
  why: 'Nothing on this page has been changed.',
});
MENU.nav = {
  key(c) {
    const M = MENU;
    if (TRIAL.on) {
      if (c === 'Escape' || c === 'Backspace') TRIAL.stop(true);
      return true;
    }
    M.mouse = false;
    if (KEYS_.pw) {
      KEYS_.pw = null;
      M.wk = '';
      menuPage(M.p, true);
      return true;
    }
    if (c === 'Escape' || c === 'Backspace') return SCR.back();
    if (c === 'KeyQ' || c === 'PageUp') {
      menuPage(M.p - 1);
      SND.ui(0);
      return true;
    }
    if (c === 'KeyE' || c === 'PageDown' || c === 'Tab') {
      menuPage(M.p + 1);
      SND.ui(0);
      return true;
    }
    if (c === 'KeyR' || c === 'Delete') {
      menuStd();
      return true;
    }
    if (c === 'Home' || c === 'End') {
      menuPick(c === 'Home' ? 0 : 999);
      return true;
    }
    const d = {
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      KeyW: [0, -1],
      KeyS: [0, 1],
      KeyA: [-1, 0],
      KeyD: [1, 0],
    }[c];
    if (d) {
      M.go(...d, (M.kr = performance.now() - (M.kt || 0) < 130 && M.kc === c ? (M.kr || 0) + 1 : 0));
      M.kt = performance.now();
      M.kc = c;
      return true;
    }
    if (c === 'Enter' || c === 'NumpadEnter' || c === 'Space') {
      if (M.side) M.pages(0);
      else menuOk();
      return true;
    }
    return false;
  },
  pad(dt) {
    const M = MENU,
      h = PAD.hit;
    if (TRIAL.on) {
      if (h[1]) TRIAL.stop(true);
      return;
    }
    M.mouse = false;
    if (h[1] || h[9]) {
      SCR.back();
      return;
    }
    if (h[4] || h[6]) {
      menuPage(M.p - 1);
      SND.ui(0);
      return;
    }
    if (h[5] || h[7]) {
      menuPage(M.p + 1);
      SND.ui(0);
      return;
    }
    if (h[0]) {
      if (M.side) M.pages(0);
      else menuOk();
      return;
    }
    if (h[2]) {
      menuStd();
      return;
    }
    let dx = 0,
      dy = 0;
    const b = PAD.b,
      x = Math.abs(PAD.lx) > Math.abs(PAD.ly) && Math.abs(PAD.lx) > 0.5 ? Math.sign(PAD.lx) : 0,
      y = !x && Math.abs(PAD.ly) > 0.5 ? Math.sign(PAD.ly) : 0;
    dx = b[15] > 0.5 ? 1 : b[14] > 0.5 ? -1 : x;
    dy = dx ? 0 : b[13] > 0.5 ? 1 : b[12] > 0.5 ? -1 : y;
    if (!dx && !dy) {
      M.rep = 0;
      M.rn = 0;
    } else if ((M.rep -= dt) <= 0) {
      M.rep = M.rn ? 0.09 : 0.36;
      M.go(dx, dy, M.rn++);
    }
    if (Math.abs(PAD.ry) > 0.3) M.el.ls.scrollTop += PAD.ry * 900 * dt;
  },
};
/* left on a row that has nothing to change leads to the pages; there up and down change the page, right goes back to the rows */
MENU.go = (dx, dy, n = 0) => {
  const M = MENU;
  if (M.side) {
    if (dy && (n < 1 || n % 3 === 0)) {
      menuPage(M.p + dy);
      SND.ui(0);
    } else if (dx > 0) M.pages(0);
    return;
  }
  if (dy) {
    const k = M.i + dy,
      N = M.rows.length;
    if (k < 0 || k >= N) {
      if (n) return;
      menuPick((k + N) % N);
    } else menuPick(k);
    SND.ui(0);
    return;
  }
  if (!menuTurn(dx, n > 14) && dx < 0 && !n) {
    const r = mRows()[M.i];
    if (!r || !['bar', 'sel', 'sw'].includes(r.y)) M.pages(1);
  }
};
MENU.pages = on => {
  MENU.side = on;
  MENU.el.root.classList.toggle('sd', !!on);
  SND.ui(0);
};
function menuMouse(e) {
  const M = MENU,
    rowOf = t => (t && t.closest ? t.closest('.r') : null);
  let drag = null;
  const slide = (ev, t) => {
    const r = drag.r,
      b = drag.e.getBoundingClientRect(),
      v = clamp(Math.round((r.a + sat((ev.clientX - b.left) / b.width) * (r.b - r.a)) / r.s) * r.s, r.a, r.b);
    if (!mSame(+v.toFixed(4), mNow(r))) {
      mSet_(r, +v.toFixed(4));
      const q = M.rows[M.i];
      menuFresh();
      drag.e = q.querySelector('.rd') || drag.e;
    }
  };
  e.addEventListener('pointermove', ev => {
    if (drag) {
      slide(ev);
      return;
    }
    if (KEYS_.wait || KEYS_.pw) return;
    if (!M.mouse) {
      if (Math.abs(ev.movementX) + Math.abs(ev.movementY) < 3) return;
      M.mouse = true;
    }
    const r = rowOf(ev.target);
    if (r && +r.dataset.i !== M.i) {
      if (M.side) M.pages(0);
      menuPick(+r.dataset.i, false);
    }
  });
  e.addEventListener('pointerdown', ev => {
    if (ev.button || TRIAL.on) return;
    const r = rowOf(ev.target);
    if (!r) return;
    if (M.side) M.pages(0);
    if (+r.dataset.i !== M.i) menuPick(+r.dataset.i, false);
    const t = ev.target.closest('.rd');
    if (t) {
      drag = { r: mRows()[M.i], e: t };
      try {
        e.setPointerCapture(ev.pointerId);
      } catch (_) {}
      slide(ev);
      ev.preventDefault();
    }
  });
  const up = () => {
    if (drag) {
      drag = null;
      menuRest();
      menuFresh();
    }
  };
  e.addEventListener('pointerup', up);
  e.addEventListener('pointercancel', up);
  e.addEventListener('click', ev => {
    const t = ev.target,
      a = t.closest('[data-act]'),
      n = t.closest('[data-tab]');
    if (a && a.dataset.act) {
      (({ back: () => SCR.back(), page: () => menuPage(M.p + 1), ok: menuOk, std: menuStd })[a.dataset.act] || (() => {}))();
      return;
    }
    if (n) {
      SND.ui(0);
      if (M.side) M.pages(0);
      menuPage(+n.dataset.tab);
      return;
    }
    const r = rowOf(t);
    if (!r || t.closest('.rd')) return;
    if (+r.dataset.i !== M.i) menuPick(+r.dataset.i, false);
    if (t.closest('.pl')) {
      mRows()[M.i].play();
      return;
    }
    const d = t.closest('.ar');
    if (d) {
      menuTurn(+d.dataset.d);
      return;
    }
    const w = mRows()[M.i];
    if (w.y === 'go' || w.y === 'key' ? t.closest('button') : t.closest('.c')) {
      if (w.y === 'key' && w.pick) w.pick(t);
      menuOk();
    }
  });
}
/* ---------- opening, closing, and what goes on meanwhile ---------- */
MENU.open = () => {
  const M = MENU;
  M.on = true;
  M.say = '';
  M.side = 0;
  M.at = {};
  M.i = 0;
  M.wk = '';
  document.body.classList.add('stm');
  menuBuild();
  M.el.root.classList.remove('sd', 'dr_');
  TRYS.open();
  PV.open();
  menuPage(M.p);
};
MENU.close = () => {
  const M = MENU;
  menuRest();
  M.on = false;
  KEYS_.wait = KEYS_.pw = null;
  document.body.classList.remove('stm');
  if (TRIAL.on) TRIAL.stop(true);
  TRYS.close();
  PV.close();
  if (!GAME.on) SV.title();
};
MENU.tick = (dt, raw) => {
  const M = MENU,
    P = MPAGES[M.p];
  if (P.line && (M.lt = (M.lt || 0) - dt) < 0) {
    M.lt = 0.5;
    const t = P.line(),
      u = P.line2 ? P.line2() : '';
    if (M.el.ts.textContent !== t) M.el.ts.textContent = t;
    if (M.el.t2.textContent !== u) M.el.t2.textContent = u;
  }
  if (M.hold && (M.hold.t -= dt) <= 0 && M.hold.r.heavy && !M.hold.said) {
    /* some changes hold the picture for a moment: that is said before, not after */ M.hold.said = 1;
    M.hold.t = 0.04;
    menuSay(tr('One moment …'));
  } else if (M.hold && M.hold.t <= 0) {
    const h = M.hold;
    if (h.said) M.say = '';
    M.hold = null;
    h.f();
    if (h.r.again) menuPage(M.p, true);
    else menuFresh(h.r.all);
  }
  if (TRYS.late && BANK.ready) {
    const id = TRYS.late;
    TRYS.late = null;
    TRYS.play(id);
    menuFresh(true);
  }
  if (TRYS.now && !TRYS.late && (TRYS.t -= dt) <= 0) {
    TRYS.stop();
    menuFresh(true);
  }
  PV.tick(dt, raw);
};
OPENS.setm = () => {};
{
  const f = openScreen;
  openScreen = function (id) {
    if (id !== 'setm') {
      f(id);
      return;
    }
    KEYS_.wait = KEYS_.pw = null;
    const t = performance.now();
    SCR.open('setm', { nav: MENU.nav, back: MENU.close });
    MENU.open();
    MENU.ms = performance.now() - t;
  };
}
/* the one door to the settings, from the title, the pause or anywhere: openSettings() on the page used last, openSettings('snd') on a certain one
   (gfx dis snd key pad cam gam acc lng sav). Closed again it leads back to where it was opened */
function openSettings(page) {
  if (GAME.on && !GAME.paused) pauseGame(true);
  if (!MENU.on) openScreen('setm');
  const i = MPAGES.findIndex(p => p.id === page);
  if (i >= 0) menuPage(i);
}
{
  const f = setDevice;
  setDevice = function (p) {
    const c = PAD.on !== p;
    f(p);
    if (c && MENU.on) {
      menuFoot();
      menuFresh(true);
    }
  };
  const pc = paintControls;
  paintControls = function () {
    pc();
    if (MENU.on && MENU.el.ft) menuFoot();
  };
}
/* the city stands still in a pause: the menu asks for a picture when it needs one. On the title it goes on living */
{
  const f = frame;
  frame = function (dt, raw = dt) {
    f(dt, raw);
    if (MENU.on) MENU.tick(Math.min(0.1, raw), raw);
  };
}
