/* ============================================================
   19h  CHOOSING. Hold Tab (L1): four tiffin carriers stand on the board, every box holds one thing, and the one you point at slides out and opens.
        The city goes on slowly meanwhile. Let go of the key and it is in your hand. 1 to 9 pick at once, the mouse wheel goes on to the next one, Q back to the last.
        Below: the small display at the edge of the screen, with every ball that is loaded drawn on its own, and the reserve as a number.
        (The old name of the file and of WHL stays: other files ask WHL.on and call closeWheel)
   ============================================================ */
const { WHL, armIcon, armName, armOk, closeWheel, pickSlot, swapArm, nextArm } = (() => {
  const WHL = {
    on: false,
    k: 0,
    held: 0,
    raw: 1 / 60,
    x: 0,
    y: 0,
    c: 0,
    r: 0,
    sel: 1,
    a: 'fist',
    el: null,
    ang: 0,
    slot: {},
    pad: false,
    rep: 0,
  };
  /* the four carriers, from the top box down */
  const RACK = [
    { d: 'हात', n: 'By hand', code: ['ह', '#d9322a'], L: ['fist', 'melee', 'gulel'] },
    { d: 'गोटी', n: 'Marbles and balls', code: ['ग', '#1f7a4a'], L: ['popat', 'dabba', 'dhappa'] },
    { d: 'फटाके', n: 'Crackers', code: ['फ', '#e08a1c'], L: ['rocket', 'ladi', 'sutli'] },
    { d: 'रंग', n: 'Colour and fog', code: ['र', '#2b63d6'], L: ['balloon', 'gulal', 'dhuaan'] },
  ];
  const KEYS1 = { 1: ['fist'], 2: ['melee'] };
  for (const k in ARMS) (KEYS1[ARMS[k].slot] = KEYS1[ARMS[k].slot] || []).push(k);
  const ALL = RACK.flatMap(q => q.L);
  /* silhouettes on a field of 64 by 64; the three new ones face left like the others */
  const ICONS = {
    fist: '<path d="M15 29c0-4 6-5 7-1 1-5 9-5 9 0 1-5 9-5 9 0 1-4 8-3 8 2v12c0 9-6 15-15 15h-4c-8 0-14-6-14-14z"/><path d="M22.5 28v8M31 28v8M39.5 28v8" fill="none" stroke="var(--g)" stroke-width="2.4" stroke-linecap="round"/><path d="M14 38h17c5 0 5 8 0 8h-9" fill="none" stroke="var(--g)" stroke-width="2.4" stroke-linejoin="round"/>',
    melee:
      '<g transform="rotate(38 32 32)"><path d="M25 7c0-3 14-3 14 0l1 33c0 3-3 5-5 5v14c0 3-6 3-6 0V45c-2 0-5-2-5-5z"/><path d="M29 47h6M29 51h6M29 55h6" stroke="var(--g)" stroke-width="1.8"/></g>',
    gulel:
      '<path d="M32 60V39C21 35 17 27 17 13M32 39c11-4 15-12 15-26" fill="none" stroke="currentColor" stroke-width="6.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M17 15Q24 27 29 27M47 15Q40 27 35 27" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="32" cy="27" r="4.6"/>',
    popat:
      '<path d="M4 27c1-6 7-8 11-6 5-3 11-1 15 1 7 2 14 2 20 5l11 1-1 3-9 1 6 2-1 2.500-10-1c-3 3-7 4-11 4l5 17c.5 2.500-1 4-3.500 4h-5c-2 0-3.300-1-3.700-3l-3.500-18c-4-.3-7-1-10-3-4 1-8 0-9.500-4H7c-2 0-3.500-2-3-5z"/><circle cx="14.500" cy="26" r="2.600" fill="var(--g)"/><path d="M10 40h19" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M3.500 24c-3 3-3 8 0 10 0-3 1-4 3-5z"/><path d="M22.500 21.500l-2 13" stroke="var(--g)" stroke-width="1.800"/>',
    dabba:
      '<path d="M2 28l7 3.500v3L2 38z"/><path d="M8 31.500h12v3.500H8z"/><path d="M19 30h37v9H19z"/><path d="M24 39h6l-1.500 14h-5zM44 39h6l-1.500 14h-5z"/><path d="M29 9h17v8.500H29zM29 19h17v9.500H29z"/><path d="M27.500 28V9c0-6 20-6 20 0v19" fill="none" stroke="currentColor" stroke-width="2.200"/><circle cx="53" cy="24" r="4.500"/><path d="M56 32l6-1.500v8L56 37z"/><path d="M29 18.200h17" stroke="var(--g)" stroke-width="1.600"/>',
    dhappa:
      '<path d="M4 25h24v15H4z"/><path d="M2 23.500h4v18H2z"/><path d="M28 23c8-5 22-5 30 0v19c-8 5-22 5-30 0z"/><path d="M33 22l5 20M38 20.500l5 23M43 20l5 23M48 20.500l5 21M38 21l-5 20M43 20l-5 23M48 20.500l-5 23M53 21.500l-5 21" stroke="var(--g)" stroke-width="1.100"/><path d="M12 40h5l-1 13h-4.500zM40 45h5.500l-1 11H40z"/><circle cx="21" cy="19" r="4.600"/>',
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
  const armOk = a => a === 'fist' || (a === 'melee' ? PL.hasBat || PL.stow || (PL.item && IT[PL.item].w) : WPN.ammo[a] > 0),
    carOk = a => !PL.on || a === 'fist' || (ARMS[a] && ARMS[a].lob);
  const armName = a =>
    a === 'fist'
      ? ['Fists', 'मुक्का', 'मुक्का']
      : a === 'melee'
        ? [PL.item && IT[PL.item].w ? IT[PL.item].n : PL.stow ? IT[PL.stow].n : 'Cricket bat', 'दणका', 'डंडा']
        : [ARMS[a].n, ARMS[a].dev, ARMS[a].hi];
  const USE = { fist: 'Always with you, never empty', melee: 'For arguments at arm’s length' };
  /* force, pace, reach, how steady and how quiet, 0..1: for comparing, nothing else reads them */
  const BARS = {
      fist: [0.3, 0.75, 0.06, 1, 1],
      melee: [0.62, 0.55, 0.1, 0.9, 0.9],
      gulel: [0.34, 0.42, 0.72, 0.95, 1],
      popat: [0.3, 0.62, 0.62, 0.8, 0.66],
      dabba: [0.42, 1, 0.55, 0.42, 0.5],
      dhappa: [0.8, 0.24, 0.42, 0.66, 0.42],
      rocket: [0.86, 0.16, 0.6, 0.5, 0.1],
      ladi: [0.4, 0.3, 0.3, 0.5, 0],
      sutli: [1, 0.26, 0.3, 0.5, 0],
      balloon: [0.12, 0.46, 0.3, 0.5, 0.85],
      gulal: [0.18, 0.46, 0.26, 0.5, 0.9],
      dhuaan: [0.1, 0.26, 0.3, 0.5, 0.8],
    },
    BARN = ['Force', 'Pace', 'Reach', 'Steady', 'Quiet'];
  /* ---------- balls drawn one by one ---------- */
  const GLASS = [
    ['#8ff0e4', '#0f8d80'],
    ['#ffd79a', '#b85a08'],
    ['#ff9aa6', '#8d1226'],
    ['#a9c6ff', '#1c3f9e'],
  ];
  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${GLASS.map(([a, b], i) => `<radialGradient id="mb${i}" cx=".36" cy=".30" r=".78"><stop offset="0" stop-color="#fff"/><stop offset=".18" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`).join('')}<radialGradient id="mbs" cx=".36" cy=".30" r=".78"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#d4dadd"/><stop offset="1" stop-color="#5d676d"/></radialGradient><radialGradient id="mbr" cx=".36" cy=".30" r=".80"><stop offset="0" stop-color="#ffd2c4"/><stop offset=".25" stop-color="#ee4a37"/><stop offset="1" stop-color="#7d130b"/></radialGradient></defs></svg>`;
  /* the picture of a magazine: n of cap are left */
  function magPic(k, n, w = 1) {
    const A = ARMS[k],
      ball = (x, y, r, i, on) =>
        on
          ? `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${k === 'gulel' ? 'mbs' : k === 'dhappa' ? 'mbr' : 'mb' + (i % 4)})"/>${k === 'dhappa' ? `<path d="M${x - r * 0.97} ${y + r * 0.2}Q${x} ${y + r * 0.72} ${x + r * 0.97} ${y + r * 0.2}" fill="none" stroke="#f4c430" stroke-width="${r * 0.26}"/>` : ''}`
          : `<circle cx="${x}" cy="${y}" r="${r * 0.82}" fill="none" stroke="#fff3d6" stroke-opacity=".30" stroke-width="1"/>`;
    let g = '',
      W = 100,
      H = 20;
    if (k === 'popat') {
      W = 124;
      H = 20;
      g = `<rect x="1" y="1.500" width="${W - 2}" height="17" rx="8.500" fill="#0f1f1c99" stroke="#d9a441" stroke-width="1.600"/>`;
      for (let i = 0; i < 8; i++) g += ball(12.5 + i * 14.2, 10, 6.3, i, i < n);
    } else if (k === 'dabba') {
      W = 124;
      H = 44;
      g = `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="5" fill="#1b1f2199" stroke="#c9d0d3" stroke-width="1.600"/><path d="M2 22H122" stroke="#c9d0d3" stroke-opacity=".65" stroke-width="1.200"/>`;
      for (let i = 0; i < 24; i++) {
        const r = (i / 12) | 0,
          c = i % 12;
        g += ball(9.5 + c * 9.55, r ? 32 : 11.5, 4.3, i + r, i < n);
      }
    } else if (k === 'dhappa') {
      W = 124;
      H = 30;
      g = `<path d="M8 2.500H116a6 6 0 0 1 6 6v13a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6v-13a6 6 0 0 1 6-6z" fill="#3a0d0999" stroke="#f4c430" stroke-width="1.600"/>`;
      for (let i = 0; i < 4; i++) g += ball(18 + i * 29.3, 15, 10.8, i, i < n);
    } else if (k === 'gulel') {
      W = 124;
      H = 26;
      for (let i = 0; i < 10; i++) g += ball(8 + (i % 5) * 24 + (i > 4 ? 12 : 0), i > 4 ? 19 : 7, 5.4, i, i < n);
    } else {
      /* out of the bag: a small picture for each, up to seven */ const m = Math.min(7, A.cap ? A.cap : n);
      W = 124;
      H = 22;
      for (let i = 0; i < m; i++)
        g += `<g transform="translate(${2 + i * 17.2} 2) scale(.29)" fill="${A.cap && i >= n ? '#fff3d633' : '#fff3d6'}" color="${A.cap && i >= n ? '#fff3d633' : '#fff3d6'}" style="--g:#14110d">${ICONS[k]}</g>`;
    }
    return `<svg class="mg" viewBox="0 0 ${W} ${H}" width="${(W * w).toFixed(0)}" height="${(H * w).toFixed(0)}" aria-hidden="true">${g}</svg>`;
  }
  /* ---------- the page ---------- */
  {
    const st = document.createElement('style');
    st.textContent = `
#whl{left:50%;top:50%;width:1010px;height:430px;margin:-222px 0 0 -505px;opacity:0;visibility:hidden;transition:opacity .13s,visibility 0s .13s}#whl.on{opacity:1;visibility:visible;transition:opacity .10s}#wdim{position:fixed;inset:0;pointer-events:none;background:linear-gradient(#0b0a0800 4%,#0b0a08b8 30%,#0b0a08c4 70%,#0b0a0833);opacity:0;transition:opacity .16s;z-index:1}#wdim.on{opacity:1}
#whl .bd{position:absolute;left:0;right:372px;bottom:44px;height:15px;border-radius:3px;background:linear-gradient(#a8703a,#6d4320 45%,#4a2b12);box-shadow:0 10px 26px #000a}#whl .cs{position:absolute;left:12px;right:384px;top:0;bottom:59px;display:grid;grid-template-columns:repeat(4,1fr);align-items:end}
#whl .cr{position:relative;display:flex;flex-direction:column;align-items:center;transform:translateY(16px);opacity:.0;transition:transform .22s cubic-bezier(.2,1.3,.4,1),opacity .16s}#whl.on .cr{transform:none;opacity:1}#whl .cr:nth-child(2){transition-delay:.03s}#whl .cr:nth-child(3){transition-delay:.06s}#whl .cr:nth-child(4){transition-delay:.09s}#whl .hd{width:122px;height:42px;margin-bottom:-5px}
#whl .tr{position:relative;width:116px;height:84px;margin-top:2px;border-radius:5px 5px 9px 9px;background:linear-gradient(90deg,#596267,#e6ecee 17%,#a4adb1 36%,#f3f7f8 55%,#aeb6ba 72%,#7b8489 90%,#50585c);box-shadow:inset 0 5px 0 #ffffff8c,inset 0 7px 0 #0003,inset 0 -4px 0 #0002,0 2px 0 #2b3033;color:#2b2622;--g:#cfd6d8;display:grid;place-items:center;transition:transform .15s cubic-bezier(.2,.9,.3,1.25),box-shadow .15s,color .1s}
#whl .tr svg.ic{width:47px;height:47px;margin-top:3px}#whl .tr em{position:absolute;right:7px;bottom:6px;font:700 16px/1 "Khand",sans-serif;font-style:normal;color:#2b2622}#whl .tr i{position:absolute;left:7px;top:11px;font:700 13px/1 "Khand",sans-serif;font-style:normal;color:#3d4448}#whl .tr.no{color:#2b262240;filter:brightness(.72)}#whl .tr.no em{color:#7d1a10}#whl .tr.cur{box-shadow:inset 0 5px 0 #ffffff8c,inset 0 7px 0 #0003,inset 0 -5px 0 var(--y),0 2px 0 #2b3033}
#whl .tr.sel{z-index:3;transform:translate(0,-3px) scale(1.17);background:radial-gradient(90% 120% at 50% 20%,#4a3414,#1d1509 75%);color:var(--y);--g:#1d1509;filter:none;box-shadow:inset 0 0 0 3px #eef2f3,inset 0 0 0 5px #7d868a,0 0 0 2px var(--y),0 10px 26px #000b}#whl .tr.sel::before{content:"";position:absolute;left:4px;right:4px;top:-11px;height:9px;border-radius:7px 7px 2px 2px;background:linear-gradient(90deg,#7b8489,#f3f7f8 40%,#8b9499);transform:rotate(-7deg);transform-origin:0 100%}#whl .tr.sel em{color:#ffe08a}#whl .tr.sel i{color:#ffe08a}#whl .tr.sel.no{color:#a48a55;filter:none}
#whl .cd{position:absolute;left:0;right:0;bottom:-41px;text-align:center;font:400 19px/1 "Yatra One",serif;color:#fff3d6;text-shadow:0 1px 4px #000}#whl .cd small{display:block;font:600 12.500px/1.25 "Baloo 2",sans-serif;color:#e4d3a8;white-space:nowrap}#whl .cr.on .cd{color:var(--y)}
#whl .cx{position:absolute;right:0;top:4px;width:348px;bottom:0;color:#fff3d6;text-shadow:0 1px 3px #000}#whl .vw{position:relative;height:176px;border-radius:6px 6px 0 0;box-shadow:inset 0 0 0 2px #fff3d626}#whl .vw.flat{background:radial-gradient(#4a3a1a,#14110d)}#whl .vw svg{position:absolute;left:50%;top:50%;width:128px;height:128px;margin:-64px;color:#ffe08a;--g:#2a2010;display:none}#whl .vw.flat svg{display:block}
#whl .tx{background:#14110ded;border-radius:0 0 6px 6px;padding:11px 16px 13px;box-shadow:inset 0 0 0 1px #fff3d61a}#whl .tx h4{margin:0;font:400 31px/1 "Yatra One",serif;color:var(--y);display:flex;justify-content:space-between;align-items:baseline}#whl .tx h4 span{font:700 17px/1 "Khand",sans-serif;color:#ffe08a}#whl .nm3{font:600 15px/1.35 "Baloo 2",sans-serif;color:#efe2c2}#whl .us{font:600 14.500px/1.3 "Baloo 2",sans-serif;margin:3px 0 7px;color:#fff3d6;min-height:19px}#whl .am{display:flex;align-items:center;gap:12px;min-height:46px}#whl .am b{font:700 30px/1 "Khand",sans-serif;color:#ffe08a}#whl .am small{font:600 12.500px/1.1 "Baloo 2",sans-serif;color:#dccb9f}
#whl .br{display:grid;grid-template-columns:50px 1fr 50px 1fr;gap:4px 9px;align-items:center;font:600 12px/1 "Baloo 2",sans-serif;color:#dccb9f;margin-top:7px}#whl .br i{display:block;height:7px;border-radius:4px;background:#fff3d61f;position:relative}#whl .br u{position:absolute;left:0;top:0;bottom:0;border-radius:4px;background:#ffd23c}#whl .br u.up{background:#8fe0a4}#whl .br u.dn{background:#ff8d74}#whl .br s{position:absolute;top:-2px;bottom:-2px;width:2px;background:#fff3d6}
#arm{right:22px;bottom:20px;text-align:right;color:#fff3d6;opacity:0;transform:translateX(14px);transition:opacity .16s,transform .16s,bottom .2s;--g:#14110dcc;text-shadow:0 1px 3px #000}#arm.on{opacity:1;transform:none}body.drv #arm{bottom:142px}body.bz #arm,body.cine #arm,body.tk #arm{opacity:0!important}#arm .tp{display:flex;justify-content:flex-end;align-items:flex-end;gap:12px}#arm .tp svg.ic{width:62px;height:62px;filter:drop-shadow(0 2px 2px #000b);margin-bottom:-9px}#arm .rs{font:700 40px/.8 "Khand",sans-serif;color:#ffe08a;min-width:36px}#arm .rs small{display:block;font:600 11.500px/1.1 "Baloo 2",sans-serif;color:#e4d3a8;margin-top:5px}
#arm .mg{filter:drop-shadow(0 1px 2px #000a);display:block;margin-left:auto}#arm .mw{margin-top:7px}#arm .kn{font:600 14px/1.2 "Baloo 2",sans-serif;height:20px;margin-top:3px;display:flex;justify-content:flex-end;align-items:center;gap:6px;color:#fff3d6}#arm.dry .mg{animation:dry .5s infinite alternate}@keyframes dry{to{opacity:.35}}#arm.dry .rs.no{color:#ff8d74}#arm .ld{height:3px;width:124px;margin:4px 0 0 auto;border-radius:2px;background:#0008;overflow:hidden;opacity:0}#arm.ld_ .ld{opacity:1}#arm .ld i{display:block;height:100%;width:0;background:#ffd23c}
.hc #arm .kn,.hc #arm .rs{background:#000;padding:1px 6px}.less #arm .kn{display:none}
#weap{display:flex;justify-content:flex-end;align-items:center;gap:7px;--g:#0000;text-shadow:0 2px 0 #0009}#weap svg{filter:drop-shadow(0 2px 1px #000a);color:#fff3d6}#weap.pop{animation:pp .28s}`;
    document.head.appendChild(st);
    const h = document.createElement('div');
    h.innerHTML = DEFS;
    document.body.appendChild(h);
    const d = document.createElement('div');
    d.id = 'whl';
    const HD =
      '<svg class="hd" viewBox="0 0 122 42" aria-hidden="true"><path d="M8 42V22C8 6 30 5 61 5s53 1 53 17v20" fill="none" stroke="#4d5559" stroke-width="8"/><path d="M8 42V22C8 6 30 5 61 5s53 1 53 17v20" fill="none" stroke="#dfe6e8" stroke-width="4.500"/><path d="M40 5H82" stroke="#8e1c14" stroke-width="11" stroke-linecap="round"/><path d="M42 3H80" stroke="#d9493c" stroke-width="3" stroke-linecap="round"/><path d="M34 40Q61 22 88 40z" fill="#c9d1d4" stroke="#5b6468" stroke-width="1.500"/><circle cx="61" cy="29" r="4" fill="#eef2f3" stroke="#5b6468" stroke-width="1.500"/></svg>';
    d.innerHTML = `<div class="cs">${RACK.map((q, c) => `<div class="cr">${HD}${q.L.map((a, r) => `<div class="tr" data-c="${c}" data-r="${r}"><i></i><svg class="ic" viewBox="0 0 64 64" fill="currentColor" stroke-linejoin="round" aria-hidden="true">${ICONS[a]}</svg><em></em></div>`).join('')}<div class="cd">${q.d}<small>${q.n}</small></div></div>`).join('')}</div><div class="bd"></div><div class="cx"><div class="vw"><svg viewBox="0 0 64 64" fill="currentColor" stroke-linejoin="round" aria-hidden="true"></svg></div><div class="tx"><h4><b></b><span></span></h4><div class="nm3"></div><div class="us"></div><div class="am"></div><div class="br"></div></div></div>`;
    WHL.el = d;
    WHL.tr = [...d.querySelectorAll('.tr')];
    WHL.cr = [...d.querySelectorAll('.cr')];
    WHL.vw = d.querySelector('.vw');
    const m = document.createElement('div');
    m.id = 'wdim';
    WHL.dim = m;
    const a = document.createElement('div');
    a.id = 'arm';
    a.setAttribute('role', 'status');
    a.innerHTML =
      '<div class="tp"><svg class="ic" viewBox="0 0 64 64" fill="currentColor" stroke-linejoin="round" aria-hidden="true"></svg><div class="rs"><span></span><small>left</small></div></div><div class="mw"></div><div class="ld"><i></i></div><div class="kn"></div>';
    const q = s => a.querySelector(s);
    WHL.arm = {
      el: a,
      ic: q('.ic'),
      rs: q('.rs'),
      n: q('.rs span'),
      w: q('.rs small'),
      mw: q('.mw'),
      ld: q('.ld i'),
      kn: q('.kn'),
      k: '',
      s: '',
      t: 0,
    };
  }
  HOOK.load.push(async () => {
    document.body.insertBefore(WHL.dim, $('hud'));
    $('hud').appendChild(WHL.el);
    $('hud').appendChild(WHL.arm.el);
  });
  const at_ = a => {
      for (let c = 0; c < 4; c++) {
        const r = RACK[c].L.indexOf(a);
        if (r >= 0) return [c, r];
      }
      return [0, 0];
    },
    keyOf = a => (a === 'fist' ? 1 : a === 'melee' ? 2 : ARMS[a].slot);
  function paint() {
    const now = armNow(),
      a = (WHL.a = RACK[WHL.c].L[WHL.r]);
    WHL.sel = keyOf(a);
    WHL.cr.forEach((e, i) => e.classList.toggle('on', i === WHL.c));
    for (const e of WHL.tr) {
      const c = +e.dataset.c,
        r = +e.dataset.r,
        w = RACK[c].L[r],
        ok = armOk(w) && carOk(w),
        n = 'tr' + (ok ? '' : ' no') + (w === now ? ' cur' : '') + (c === WHL.c && r === WHL.r ? ' sel' : '');
      if (e.className !== n) e.className = n;
      const t = ARMS[w] ? String(WPN.ammo[w] || 0) : '',
        k = String(keyOf(w));
      if (e.children[2].textContent !== t) e.children[2].textContent = t;
      if (e.children[0].textContent !== k) e.children[0].textContent = k;
    }
    const A = ARMS[a],
      id = a + (A ? WPN.ammo[a] + '/' + WPN.mag[a] : '') + now + !!PL.on;
    if (id === WHL.id) return;
    WHL.id = id;
    const N = armName(a),
      x = WHL.el.querySelector('.tx'),
      [h4, n3, us, am, br] = x.children;
    h4.firstChild.textContent = N[1];
    h4.children[1].textContent = PAD.on ? '' : keyOf(a);
    n3.textContent = (N[2] !== N[1] ? N[2] + '  ·  ' : '') + N[0];
    us.textContent = !carOk(a)
      ? 'Not from inside a vehicle'
      : a === 'melee' && !armOk(a)
        ? 'Nothing to swing yet. Pick up a rod or a stick'
        : A && !armOk(a)
          ? 'None left. Shops have some, and the boxes on the pavement'
          : A
            ? A.use
            : USE[a];
    am.innerHTML = A
      ? magPic(a, A.cap ? magOf(a) : WPN.ammo[a], 1.12) +
        `<div><b>${A.cap ? spareOf(a) : WPN.ammo[a]}</b><small>${A.cap ? 'in the bag' : A.unit}</small></div>`
      : '';
    const B = BARS[a],
      C = BARS[now] || B;
    br.innerHTML = BARN.slice(0, 4)
      .map(
        (n, i) =>
          `<span>${n}</span><i><u class="${B[i] > C[i] + 0.02 ? 'up' : B[i] < C[i] - 0.02 ? 'dn' : ''}" style="width:${(B[i] * 100).toFixed(0)}%"></u><s style="left:${(C[i] * 100).toFixed(0)}%"></s></i>`,
      )
      .join('');
    WHL.vw.firstChild.innerHTML = ICONS[a];
    WHL.vw.classList.toggle('flat', !modelOf(a));
  }
  /* ---------- the model that turns in the window: one mesh, photographed into a small picture and laid over the finished frame ---------- */
  const MODEL = { m: null, rt: null, cam: null, q: null, g: {}, bad: false },
    modelOf = a => {
      if (MODEL.bad || a === 'fist' || typeof wareGeo !== 'function' || typeof renderer === 'undefined' || !renderer) return null;
      const k =
        a === 'melee'
          ? PL.item && IT[PL.item].w
            ? 'it_' + PL.item
            : PL.stow
              ? 'it_' + PL.stow
              : null
          : WARE['s_' + a]
            ? 's_' + a
            : WARE['it_h_' + a]
              ? 'it_h_' + a
              : null;
      return k;
    };
  for (const k of ['gulel', 'rocket', 'ladi', 'sutli', 'dhuaan']) WARE['it_h_' + k] = g => ITEMGEO['h_' + k](g);
  WARE.it_h_balloon = g => ITEMGEO.h_bl0(g);
  WARE.it_h_gulal = g => ITEMGEO.h_gl1(g);
  function modelParts(k, W, H) {
    const M = MODEL;
    M.rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
    M.cam = new THREE.PerspectiveCamera(22, W / H, 0.02, 30);
    M.cam.layers.set(7);
    M.m = new THREE.Mesh(wareGeo(k), MAT.kit);
    M.m.layers.set(7);
    M.m.frustumCulled = false;
    M.m.visible = false;
    scene.add(M.m);
    for (const l of [sunLight, ambLight]) l.layers.enable(7);
    M.s2 = new THREE.Scene();
    M.c2 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    M.q = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        transparent: true,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
        uniforms: { t: { value: null }, k: { value: 1 } },
        vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',
        fragmentShader:
          'uniform sampler2D t; uniform float k; varying vec2 v; void main(){ vec4 c=texture2D(t,v); vec2 q=v-vec2(.5,.42); vec3 b=mix(vec3(.30,.215,.10),vec3(.055,.043,.028),smoothstep(.0,.62,length(q*vec2(1.,.8)))); /* nothing below zero into pow, nothing without a limit: Apple chips take such a number literally */ float a=clamp(c.a,0.,1.); vec3 h=min(max(c.rgb,vec3(0.)),vec3(3e4)),m=a>.001?pow(max(1.-exp(-h/max(a,.001)*1.6),vec3(0.)),vec3(.4545)):vec3(0.); gl_FragColor=vec4(mix(b,m,a),clamp(k,0.,1.)*.97); }',
      }),
    );
    M.q.frustumCulled = false;
    M.s2.add(M.q);
  }
  function drawModel() {
    const M = MODEL,
      k = WHL.on || WHL.k > 0.3 ? modelOf(WHL.a) : null;
    if (!k) return;
    try {
      const r = WHL.vw.getBoundingClientRect(),
        pr = renderer.getPixelRatio(),
        W = 480,
        H = Math.max(64, Math.round((W * r.height) / Math.max(1, r.width)));
      if (!M.m) modelParts(k, W, H);
      const g = wareGeo(k),
        b = g.boundingBox,
        cx = (b.min.x + b.max.x) / 2,
        cy = (b.min.y + b.max.y) / 2,
        cz = (b.min.z + b.max.z) / 2,
        R = 0.5 * Math.hypot(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z),
        D = (R / Math.tan(0.192)) * 0.84;
      M.m.geometry = g;
      WHL.ang += WHL.raw * 0.95;
      M.m.rotation.set(0, WHL.ang, 0);
      M.m.position.set(0, 500, 0);
      M.m.updateMatrix();
      M.m.matrixAutoUpdate = false;
      M.m.matrix.multiply(new M4().makeTranslation(-cx, -cy, -cz));
      M.m.matrixWorld.copy(M.m.matrix);
      M.cam.position.set(0, 500 + D * 0.2, D);
      M.cam.lookAt(0, 500, 0);
      M.cam.near = D * 0.2;
      M.cam.far = D * 3;
      M.cam.updateProjectionMatrix();
      M.cam.updateMatrixWorld(true);
      const o = [sunLight.intensity, ambLight.intensity, scene.environmentIntensity, GU.uWet.value, GU.uRain.value, GU.uFogD.value],
        sc = sunLight.color.clone(),
        sp = sunLight.position.clone(),
        tp = sunLight.target.position.clone(),
        cc = new C3(),
        ca = renderer.getClearAlpha(),
        old = renderer.getRenderTarget(),
        su = renderer.shadowMap.needsUpdate,
        au = renderer.shadowMap.autoUpdate,
        ac = renderer.autoClear,
        bg = scene.background;
      renderer.getClearColor(cc);
      renderer.shadowMap.needsUpdate = false;
      renderer.shadowMap.autoUpdate = false;
      scene.background = null;
      sunLight.intensity = 2.8;
      sunLight.color.setRGB(1, 0.93, 0.8);
      ambLight.intensity = 1.35;
      scene.environmentIntensity = 0.95;
      GU.uWet.value = GU.uRain.value = GU.uFogD.value = 0;
      sunLight.position.set(-1.4, 502.0, 1.7);
      sunLight.target.position.set(0, 500, 0);
      sunLight.updateMatrixWorld();
      sunLight.target.updateMatrixWorld();
      const hs = typeof headSpot !== 'undefined' && headSpot ? headSpot.intensity : 0;
      if (hs) headSpot.intensity = 0;
      M.m.visible = true;
      renderer.setClearColor(0, 0);
      renderer.setRenderTarget(M.rt);
      renderer.clear();
      renderer.render(scene, M.cam);
      M.m.visible = false;
      [sunLight.intensity, ambLight.intensity, scene.environmentIntensity, GU.uWet.value, GU.uRain.value, GU.uFogD.value] = o;
      if (hs) headSpot.intensity = hs;
      sunLight.color.copy(sc);
      sunLight.position.copy(sp);
      sunLight.target.position.copy(tp);
      sunLight.updateMatrixWorld();
      sunLight.target.updateMatrixWorld();
      scene.background = bg;
      renderer.setRenderTarget(null);
      renderer.autoClear = false;
      M.q.material.uniforms.t.value = M.rt.texture;
      M.q.material.uniforms.k.value = WHL.k;
      const y = innerHeight - r.bottom;
      renderer.setViewport(r.left, y, r.width, r.height);
      renderer.setScissor(r.left, y, r.width, r.height);
      renderer.setScissorTest(true);
      renderer.render(M.s2, M.c2);
      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, innerWidth, innerHeight);
      renderer.autoClear = ac;
      renderer.setClearColor(cc, ca);
      renderer.shadowMap.needsUpdate = su;
      renderer.shadowMap.autoUpdate = au;
      renderer.setRenderTarget(old);
    } catch (e) {
      if (!M.bad) console.warn('weapon model: ' + (e && e.message));
      M.bad = true;
      WHL.id = '';
    }
  }
  /* the little window is made while the city loads, or the first look into the boxes would give a jerk */ HOOK.load.push(async () => {
    const rf = renderFrame;
    renderFrame = function (a, b) {
      rf(a, b);
      if (WHL.k > 0.02) drawModel();
    };
    if (typeof NOGL !== 'undefined' && NOGL) return;
    try {
      const k = modelOf('gulel');
      if (k && !MODEL.m) {
        modelParts(k, 480, 243);
        renderer.compile(MODEL.s2, MODEL.c2);
      }
    } catch (e) {
      MODEL.m = null;
    }
  });
  /* ---------- opening, moving about, letting go ---------- */
  const wheelFree = () =>
    GAME.on && !GAME.paused && !UI.mapOpen && !PL.dead && !PL.sea && !(GAME.lock > 0) && !WPN.off && !(PL.item && !IT[PL.item].w && PL.on);
  function openWheel() {
    WHL.on = true;
    WHL.x = WHL.y = 0;
    WHL.id = '';
    WHL.ang = -0.5;
    [WHL.c, WHL.r] = at_(armNow());
    WHL.el.classList.add('on');
    WHL.dim.classList.add('on');
    paint();
    armSnd('g_tinout', 0, 0, 0.7, { near: 1 }) || ZAP.click();
    if (UI.el.hint) UI.el.hint.classList.remove('on');
  }
  function closeWheel(use) {
    if (!WHL.on) return;
    WHL.on = false;
    WHL.el.classList.remove('on');
    WHL.dim.classList.remove('on');
    if (use) choose(WHL.a);
  }
  function goTo_(c, r) {
    c = (c + 4) % 4;
    const n = RACK[c].L.length;
    r = clamp(r, 0, n - 1);
    if (c === WHL.c && r === WHL.r) return;
    WHL.c = c;
    WHL.r = r;
    WHL.slot[keyOf(RACK[c].L[r])] = RACK[c].L[r];
    ZAP.click();
    rumble(0, 0.2, 30);
    paint();
  }
  const move = (dx, dy) => goTo_(WHL.c + dx, WHL.r + dy),
    list = () => ALL.filter(a => armOk(a) && carOk(a));
  /* takes it, or says why not */ function choose(a) {
    if (!armOk(a)) {
      if (a === 'melee') UI.toast('Nothing to swing yet. Pick up a rod, a stick or a plank');
      else emptyArm(a);
      return false;
    }
    WHL.slot[keyOf(a)] = a;
    const r = takeArm(a);
    showArm();
    return r;
  }
  /* a number key: the thing on that key, or the next one that shares it */
  function pickSlot(n, key) {
    const L = KEYS1[n];
    if (!L) return;
    const now = armNow();
    let a = WHL.slot[n] && L.includes(WHL.slot[n]) ? WHL.slot[n] : L[0];
    if (L.includes(now) && key && L.length > 1) {
      const i = L.indexOf(now);
      a = null;
      for (let j = 1; j <= L.length; j++) {
        const q = L[(i + j) % L.length];
        if (armOk(q) && carOk(q)) {
          a = q;
          break;
        }
      }
      if (!a) return;
    } else if (!armOk(a)) a = L.find(q => armOk(q) && carOk(q)) || a;
    choose(a);
  }
  /* the mouse wheel: on to the next thing that has something in it */
  function nextArm(d) {
    const L = list(),
      i = L.indexOf(armNow()),
      a = L[(Math.max(0, i) + d + L.length) % L.length];
    if (a && a !== armNow()) choose(a);
  }
  /* a tap goes back to whatever was in the hand before */
  function swapArm() {
    if (PL.item && !IT[PL.item].w) return false;
    const l = WPN.last,
      now = armNow();
    if (l && l !== now && armOk(l)) {
      choose(l);
      return true;
    }
    if (WPN.cur) {
      choose('fist');
      return true;
    }
    if (now === 'fist' && !PL.hasBat && !PL.stow) {
      const a = ['popat', 'gulel'].find(armOk);
      if (a) {
        choose(a);
        return true;
      }
    }
    return false;
  }
  {
    const fr = frame;
    frame = function (dt, raw = dt) {
      WHL.raw = dt;
      WHL.k = damp(WHL.k, WHL.on ? 1 : 0, 16, dt);
      if (WHL.k < 0.01) WHL.k = 0;
      fr(dt * lerp(1, 0.16, WHL.k), raw);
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
      IN.mx = IN.my = 0;
      if (PL.on) IN.mx = 0;
      AIM.fire = 0;
      if (PAD.on) {
        const x = Math.abs(PAD.rx) + Math.abs(PAD.ry) > Math.abs(PAD.lx) + Math.abs(PAD.ly) ? [PAD.rx, PAD.ry] : [PAD.lx, PAD.ly],
          l = Math.max(Math.abs(x[0]), Math.abs(x[1]));
        if (l < 0.4) WHL.rep = 0;
        else if (l > 0.55 && (WHL.rep -= r) <= 0) {
          WHL.rep = WHL.rep < -0.5 || WHL.rep === 0 - r ? 0.3 : 0.2;
          Math.abs(x[0]) > Math.abs(x[1]) ? move(Math.sign(x[0]), 0) : move(0, Math.sign(x[1]));
        }
        const H = PAD.hit;
        if (H[14]) move(-1, 0);
        if (H[15]) move(1, 0);
        if (H[12]) move(0, -1);
        if (H[13]) move(0, 1);
      } else {
        /* the mouse pushes from box to box */ WHL.x += mdx;
        WHL.y += mdy;
        const sx = 62,
          sy = 50;
        if (Math.abs(WHL.x) > sx || Math.abs(WHL.y) > sy) {
          if (Math.abs(WHL.x) / sx > Math.abs(WHL.y) / sy) move(Math.sign(WHL.x), 0);
          else move(0, Math.sign(WHL.y));
          WHL.x = WHL.y = 0;
        } else {
          const f = Math.exp(-2.2 * r);
          WHL.x *= f;
          WHL.y *= f;
        }
      }
      paint();
    };
    const pp = padPlay;
    padPlay = function () {
      const h = PAD.hit,
        k = [4, 8, 12, 13, 14, 15, 1, 7, 2],
        s = k.map(i => h[i]);
      h[4] = false;
      if (WHL.on) for (const i of [12, 13, 14, 15, 1, 7, 2]) h[i] = false;
      pp();
      k.forEach((i, j) => {
        if (i !== 7) h[i] = s[j];
      });
    };
    const STEP = {
      ArrowLeft: [-1, 0],
      KeyA: [-1, 0],
      ArrowRight: [1, 0],
      KeyD: [1, 0],
      ArrowUp: [0, -1],
      KeyW: [0, -1],
      ArrowDown: [0, 1],
      KeyS: [0, 1],
    };
    HOOK.key.unshift(c => {
      if (!WHL.on) return false;
      if (STEP[c]) {
        move(...STEP[c]);
        return true;
      }
      if (c === 'KeyE' || c === 'Enter' || c === 'Space') {
        closeWheel(true);
        WHL.held = -9;
        return true;
      }
      return c === 'KeyR' || c === 'KeyG' || c === 'KeyF';
    });
    HOOK.key.push(c => {
      if (c === 'Tab') return true;
      if (WPN.off) return /^Digit[1-9]$|^KeyQ$/.test(c);
      const m = /^Digit([1-9])$/.exec(c);
      if (m) {
        if (PL.dead || PL.sea || GAME.lock > 0) return true;
        const n = +m[1];
        if (WHL.on) {
          const L = KEYS1[n],
            i = L.indexOf(WHL.a);
          goTo_(...at_(i >= 0 ? L[(i + 1) % L.length] : WHL.slot[n] || L[0]));
        } else pickSlot(n, true);
        return true;
      }
      if (c === 'KeyQ' && !PL.on && !WHL.on) return swapArm();
      return false;
    });
    let wt = -1;
    addEventListener(
      'wheel',
      e => {
        const d = Math.sign(e.deltaY);
        if (!d || !GAME.on || GAME.paused || UI.mapOpen || PANEL.on || PHONE.on || (typeof PCAM !== 'undefined' && PCAM.on)) return;
        if (!WHL.on && (PL.on || SET.armwheel === 1 || !wheelFree())) return;
        e.stopPropagation && e.stopPropagation();
        const t = performance.now();
        if (t - wt < 110) return;
        wt = t;
        if (WHL.on) {
          const i = ALL.indexOf(WHL.a);
          goTo_(...at_(ALL[(i + d + ALL.length) % ALL.length]));
        } else nextArm(d);
      },
      { capture: true, passive: true },
    );
    addEventListener(
      'mousedown',
      e => {
        if (WHL.on && e.button === 0) {
          e.stopImmediatePropagation && e.stopImmediatePropagation();
          closeWheel(true);
          WHL.held = -9;
        }
      },
      true,
    );
    UI.weapon = function () {
      const e = this.el.weap;
      if (!e) return;
      const it = PL.item && IT[PL.item],
        a = WPN.cur || (PL.weapon === 'bat' ? 'melee' : 'fist'),
        n = it ? it.n : armName(a)[0],
        h = ARMS[a] && !it ? '' : (it && !it.w ? '' : armIcon(a, 0.92)) + `<span>${esc(n)}</span>`;
      if (h === this.wh) return;
      this.wh = h;
      e.innerHTML = h;
      e.classList.remove('pop');
      void e.offsetWidth;
      e.classList.add('pop');
    };
  }
  /* ---------- the display ---------- */
  function showArm() {
    WHL.arm.t = 3.5;
  }
  HOOK.draw.push(function ARMSHOW(dt) {
    const D = WHL.arm,
      k = WPN.cur,
      A = k && ARMS[k],
      g = MYG,
      on = !!A && !WPN.off && !(typeof CINE !== 'undefined' && CINE.on) && !(PL.on && !A.lob);
    D.t = Math.max(0, D.t - (dt || 0));
    if (on !== D.on) {
      D.on = on;
      D.el.classList.toggle('on', on);
      if (on) showArm();
    }
    if (!on) return;
    const m = A.cap ? magOf(k) : WPN.ammo[k],
      n = A.cap ? spareOf(k) : WPN.ammo[k],
      s = k + '|' + m + '|' + n;
    if (s !== D.s) {
      if (k !== D.k) {
        D.k = k;
        D.ic.innerHTML = ICONS[k];
        showArm();
      }
      D.s = s;
      D.mw.innerHTML = magPic(k, m, 1);
      D.n.textContent = n;
      D.rs.classList.toggle('no', !n);
    }
    const ld = g.st === 'Reloading' && g.gun === k,
      dry = !!A.cap && !m && !ld && g.st !== 'Equipping',
      w = dry && n ? 'r' : D.t > 0 || WHL.on ? 'n' : '';
    if (ld !== D.ld_) {
      D.ld_ = ld;
      D.el.classList.toggle('ld_', ld);
    }
    if (ld) D.ld.style.width = (100 * (A.load === 'one' ? ((WPN.mag[k] || 0) + g.u) / A.cap : g.u)).toFixed(0) + '%';
    if (dry !== D.dry) {
      D.dry = dry;
      D.el.classList.toggle('dry', dry);
    }
    const id = w + k + PAD.on;
    if (id !== D.kw) {
      D.kw = id;
      D.kn.innerHTML =
        w === 'r'
          ? `${glyph('reload')}<span>${esc(tr('Reload'))}</span>`
          : w === 'n'
            ? `<span>${esc(uiLang() === 'hi' ? A.hi : uiLang() === 'mr' ? A.dev : A.n)}</span>`
            : '';
    }
  });
  /* prompts and the control lists */
  Object.assign(BIND, {
    aim: ['Right click', 6],
    fire: ['Left click', 7],
    wheel: ['Tab', 4],
    arms: ['1 to 9', null],
    toss: ['Left click', 4],
    swap: ['Q', 4],
    nextarm: ['Wheel', null],
  });
  {
    const f = CTRL.foot,
      i = f.findIndex(r => r[1] === 'swap');
    f.splice(
      i,
      1,
      ['Choose from the tiffin boxes: hold', 'wheel'],
      ['Last weapon: tap', 'swap'],
      ['Next weapon', 'nextarm'],
      ['Aim: hold', 'aim'],
      ['Shoot, throw', 'fire'],
      ['Reload', 'reload'],
    );
    CTRL.drive.push(['Throw out of the window', 'toss'], ['What to throw: hold', 'wheel']);
  }
  return { WHL, armIcon, armName, armOk, closeWheel, pickSlot, swapArm, nextArm };
})();
