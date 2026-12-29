/* ============================================================
   19q  JOURNAL, HOW TO PLAY, FIRST STEPS: what has happened, what there is to do, whom he knows, what he has seen, all counted from
        the real state of the game; pages of help with the right buttons in them; and short help that comes once, when it is needed
   ============================================================ */
/* ---------- what he has seen: sights, neighbourhoods, streets ---------- */
const SEEN_ = {
  s: new Set(),
  a: new Set(),
  e: new Uint8Array(Math.ceil(MAP.edges.length / 8)),
  n: 0,
  km: 0,
  t: 0,
  tot: MAP.edges.reduce((a, e) => a + e.len, 0),
};
const seenEdge = i => (SEEN_.e[i >> 3] >> (i & 7)) & 1;
function seeEdge(i) {
  if (seenEdge(i)) return;
  SEEN_.e[i >> 3] |= 1 << (i & 7);
  SEEN_.n++;
  SEEN_.km += MAP.edges[i].len;
}
HOOK.save.map = {
  get: () => ({ s: [...SEEN_.s], a: [...SEEN_.a], n: MAP.edges.length, e: btoa(String.fromCharCode(...SEEN_.e)) }),
  set: v => {
    v = isObj(v) ? v : {};
    SEEN_.s = new Set((Array.isArray(v.s) ? v.s : []).filter(k => SIGHTL.some(q => q[0] === k)));
    SEEN_.a = new Set((Array.isArray(v.a) ? v.a : []).filter(k => PLACES.some(q => q[2] === k)));
    SEEN_.e.fill(0);
    SEEN_.n = SEEN_.km = 0;
    /* another street map would make nonsense of the numbers */ if (typeof v.e === 'string' && v.n === MAP.edges.length) {
      const t = atob(v.e);
      for (let i = 0; i < MAP.edges.length; i++) if ((t.charCodeAt(i >> 3) >> (i & 7)) & 1) seeEdge(i);
    }
  },
};
HOOK.sim.push(dt => {
  if ((SEEN_.t -= dt) > 0) return;
  SEEN_.t = 0.5;
  if (PL.dead) return;
  const q = nearestEdge(PL.x, PL.z, 16);
  if (q && q.d < q.e.hw + 5) seeEdge(q.e.i);
  let b = 1e9,
    a = null;
  for (const p of PLACES) {
    const d = hyp(p[0] - PL.x, p[1] - PL.z);
    if (d < b) {
      b = d;
      a = p;
    }
  }
  if (a && b < 330 && !SEEN_.a.has(a[2])) SEEN_.a.add(a[2]);
  if (GAME.active || GAME.war || UI.talking) return;
  for (const [k, n, d] of SIGHTL) {
    if (SEEN_.s.has(k)) continue;
    const p = LMK[k];
    if (!p || hyp(p.x - PL.x, p.z - PL.z) > (k === 'sealink' ? 160 : (p.r || 20) + 42)) continue;
    SEEN_.s.add(k);
    UI.toast(tr('New in your journal') + ': ' + (uiLang() === 'en' ? n : d));
    SND.jingle('blip');
    break;
  }
});
/* ---------- people. when: from when on he knows them; now: a line that follows what has happened ---------- */
const title_ = m => {
  const t = taskN(m.title);
  return t !== m.title ? t : (uiLang() !== 'en' && m.dev) || m.title;
};
const JFOLK = [
  {
    n: 'Sunanda Tai',
    d: 'सुनंदा ताई',
    c: '#c4452f',
    t: 'Runs the drivers’ union from a room with one fan and four telephones. Jobs for the union come from her.',
    now: () =>
      GAME.done
        ? 'Says you may rest now. Does not mean it.'
        : STORY[GAME.mission]
          ? trf('Has something for you: {m}.', { m: title_(STORY[GAME.mission]) })
          : 'Wants all six corners back.',
  },
  {
    n: 'Kaka',
    d: 'काका',
    c: '#d98a2b',
    when: () => GAME.mission > 0,
    t: 'Tea stall by the Gateway, an opinion on everything, and eleven runs at Azad Maidan in 1983.',
    now: () => (PL.hasBat ? 'You carry his old opening bat.' : 'The Causeway Boys keep asking him for money.'),
  },
  {
    n: 'Meera',
    d: 'मीरा',
    c: '#1f7a72',
    when: () => GAME.mission > 0,
    t: 'Reporter. Her editor wants less crime and more taxis, so she gives him both.',
    now: () => (LIFE.gifts.meera ? 'Liked your present.' : 'Your first fare of the evening.'),
  },
  {
    n: 'Pandurang',
    d: 'पांडुरंग',
    c: '#e9e2d0',
    when: () => GAME.mission > 2,
    t: 'Dabbawala. Forty tiffins a day by train and bicycle, and never one to the wrong desk.',
    now: () => 'Tells everybody that you spilled nothing.',
  },
  {
    n: 'Rocky',
    d: 'रॉकी',
    c: '#7a1420',
    when: () => GAME.mission > 3,
    t: 'Black SUV, loud shirt. Carries the ledgers of six crews.',
    now: () => (GAME.mission > 4 ? 'Lost a race round the bay, and the books with it.' : 'Drives as if the road were his.'),
  },
  {
    n: 'Aai',
    d: 'आई',
    c: '#b86a9a',
    t: 'In the flat over the garage. Knows from your voice whether you have eaten.',
    now: () => 'Call her. It does you good.',
  },
];
const JN = {
  tab: 0,
  T: ['Now', 'Missions', 'People', 'Seen', 'Numbers'],
  h: 0,
  H: ['First steps', 'Driving', 'Air and sea', 'Taxi work', 'Fighting', 'Police', 'Map and way', 'Shops and money', 'Saving'],
};
const jEl = (g, t, c) => {
  const e = document.createElement(g);
  if (c) e.className = c;
  if (t !== undefined) e.textContent = t;
  return e;
};
{
  const st = document.createElement('style');
  st.textContent = `
.jr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2px 34px}.jr h3{grid-column:1/-1;margin:20px 0 4px;font:600 17px/1.3 var(--ft);letter-spacing:.16em;text-transform:uppercase;color:#ffcf73}.dvn .jr h3{font-size:21px;letter-spacing:.02em}.jr .wide{grid-column:1/-1}.jc{padding:11px 4px 12px;border-bottom:1px solid rgba(255,255,255,.13);display:grid;grid-template-columns:auto 1fr auto;gap:1px 16px;align-items:center;min-height:60px}.jc>svg,.jc>i{grid-row:1/span 2}.jc b{font:600 22px/1.2 var(--fb);letter-spacing:.012em}.jc b em{font:500 19px/1.2 var(--ft);color:rgba(255,255,255,.6);margin-left:10px}.jc p{margin:0;font-size:18px;line-height:1.32;color:rgba(255,255,255,.76);grid-column:2}.jc button{grid-row:1/span 2;grid-column:3;font-size:18px;padding:6px 16px 7px}#paner .jc:not(.wide) button{grid-row:3;grid-column:2;justify-self:start;margin-top:6px}.jc>i.av{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font:600 23px/1 var(--fb);font-style:normal;color:#fff;background:#1a2036;box-shadow:inset 0 0 0 2px var(--p)}.jc.no{opacity:.45}
.jn{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:26px}.jn div{padding:6px 0 4px}.jn b{display:block;font:700 40px/1.05 var(--fb);color:#fff}.jn span{font-size:18px;color:rgba(255,255,255,.76)}.jb{height:3px;background:rgba(255,255,255,.2);margin-top:8px;overflow:hidden}.jn .jb{padding:0}.jb u{display:block;height:100%;background:#ffb62e}
.nowp{display:grid;gap:18px}.nowp .hd{display:flex;align-items:flex-end;gap:26px;flex-wrap:wrap}.nowp .hd h3{font:400 52px/1.12 var(--fa);letter-spacing:.012em;text-transform:uppercase;margin:0}.dvn .nowp .hd h3{font:700 62px/.95 var(--fa);letter-spacing:0}.nowp .hd .dv{font:500 23px/1.25 var(--fb);color:#ffcf73}.nowp .hd .nb{font:700 38px/1.1 var(--fb);color:#ffb62e}
.hw{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 44px}.hw .it{padding:12px 0 13px;border-bottom:1px solid rgba(255,255,255,.13);font-size:20px;line-height:1.42;color:rgba(255,255,255,.86)}.hw .it h3{margin:0 0 3px;font:600 23px/1.25 var(--fb);color:#ffcf73}.hw .it p{margin:0}.hw .it .kk{float:right;margin:0 0 4px 14px;font-size:20px}.hw .keys{grid-column:1/-1;margin:4px 0 0}.keys .col div{font-size:18px}
#mlist{margin-top:0!important}
#coach{background:#14110df0;border-radius:6px;border-left:6px solid var(--y);padding:10px 20px 9px 16px;align-items:center;gap:16px;font-size:17.5px;max-width:min(820px,86%)}#high>#coach.on{display:flex}#coach small{font-size:12.5px;color:#b8ad90;white-space:nowrap}#coach .kk{white-space:nowrap}#coach.done{background:#1f4a35f0}
/* the right side: a message on the phone stands above the height of an aircraft or the card of a hot car, and over the talk while somebody is being talked to */ body:has(#alt.on) #phn{bottom:206px}body:has(#hotp.on) #phn{bottom:206px}body:has(#alt.on):has(#hotp.on) #phn{bottom:262px}body.tk #phn{bottom:auto;top:172px}`;
  document.head.appendChild(st);
}
/* ---------- the pages ---------- */
const goThere = m => {
  SCR.shut();
  if (GAME.paused) pauseGame(false);
  if (UI.way) UI.dropWay();
  UI.setRoute(m);
};
const jCard = (svg, t, d, txt, btn, f, cls = '') => {
  const c = jEl('div', undefined, 'jc ' + cls);
  c.innerHTML = (svg || '<i></i>') + '<b></b><p></p>';
  const b = c.querySelector('b');
  b.textContent = t;
  if (d) {
    const e = jEl('em', d);
    b.appendChild(e);
  }
  c.querySelector('p').textContent = txt;
  if (btn) {
    const q = jEl('button', tr(btn), 'go alt');
    q.addEventListener('click', f);
    c.appendChild(q);
  }
  return c;
};
const jTile = (v, t, k) => {
  const d = jEl('div');
  d.appendChild(jEl('b', String(v)));
  d.appendChild(jEl('span', tr(t)));
  if (k !== undefined) {
    const b = jEl('div', undefined, 'jb');
    b.innerHTML = `<u style="width:${Math.round(100 * sat(k))}%"></u>`;
    d.appendChild(b);
  }
  return d;
};
/* what can be done now: the next mission, corners, fares, the race, and whatever other files offer in the phone's list of work */
function openWork(L) {
  const m = STORY[GAME.mission],
    d = p => (p ? wayDist(hyp(p.x - PL.x, p.z - PL.z)).replace(' ', '\u00a0') : ''),
    /* the story in amber, everything else pale: the colours of the map belong to the map */ K = (k, s = 40) =>
      pictSvg(k, k === 'story' ? COLR.way : PALE, KINDS[k].p, s);
  if (GAME.active && GAME.active.run)
    L.push(
      jCard(
        K('story'),
        ...nameN(GAME.active.title, uiLang() === 'en' ? GAME.active.dev : title_(GAME.active)),
        (UI.ot || GAME.active.brief || '')
          .replace(/\{\w+\}/g, '')
          .replace(/ {2,}/g, ' ')
          .trim(),
      ),
    );
  else if (m)
    L.push(
      jCard(
        K('story'),
        ...nameN(m.title, uiLang() === 'en' ? m.dev : title_(m)),
        tr(m.brief || '') + (m.mk ? '  ·  ' + d(m.mk) : ''),
        GAME.on && m.mk ? 'Show the way' : '',
        () => goThere(m.mk),
      ),
    );
  if (CANON.corners() >= 3)
    for (const t of TURF)
      if (!t.own)
        L.push(
          jCard(
            pictSvg('crew', t.col, 'o', 40),
            ...nameN(t.area, areaD(t.area)),
            trf('Held by {c}', { c: crewN(t) }) + '  ·  ' + d(t.m),
            GAME.on ? 'Show the way' : '',
            () => goThere(t.m),
          ),
        );
  for (const j of JOBX) {
    let r = null;
    try {
      r = j();
    } catch (e) {}
    if (r)
      L.push(
        jCard(K('work'), r.t, '', r.s || '', GAME.on ? 'Show the way' : '', () => {
          SCR.shut();
          if (GAME.paused) pauseGame(false);
          r.go();
        }),
      );
  }
  L.push(
    jCard(
      K('work'),
      ...nameN('Taxi fares', uiLang() === 'en' ? 'भाडं' : tr('Taxi fares')),
      tr('Drive any taxi or rickshaw. Hands go up at the kerb; stop beside the green sign.') +
        '  ·  ' +
        tr('Fares driven') +
        ': ' +
        GAME.stats.fares,
    ),
  );
  L.push(
    jCard(
      K('race'),
      ...nameN('Necklace Night Race', 'क्वीन्स नेकलेस'),
      (RACE.best ? tr('Best lap') + ' ' + fmtT(RACE.best) : tr('One lap of the bay against the clock.')) + '  ·  ' + d(RACE.m),
      GAME.on && !GAME.active ? 'Show the way' : '',
      () => goThere(RACE.m),
    ),
  );
  return L;
}
function nowPanel(box) {
  box.innerHTML = '';
  const n = jEl('div', undefined, 'nowp'),
    w = UI.where(PL.x, PL.z, PL.y),
    h = jEl('div', undefined, 'hd');
  h.innerHTML = '<div><h3></h3><div class="dv"></div></div><div class="nb"></div><div class="nb" style="color:#fff"></div>';
  const [a, b] = nameN(w.n || w.area, w.dev);
  h.querySelector('h3').textContent = a;
  h.querySelector('.dv').textContent = [b, w.n ? areaN(w.area) : ''].filter(Boolean).join('  ·  ');
  const nb = h.querySelectorAll('.nb');
  nb[0].textContent = rs_(PL.money);
  nb[1].textContent = clockText();
  n.appendChild(h);
  const g = jEl('div', undefined, 'jn'),
    A = storyAt(),
    own = TURF.filter(t => t.own).length;
  g.append(
    jTile(A.i + ' / ' + A.n, 'missions', A.i / A.n),
    jTile(own + ' / 6', 'corners', own / 6),
    jTile(SEEN_.s.size + ' / ' + SIGHTL.length, 'sights', SEEN_.s.size / SIGHTL.length),
    jTile(pct(SEEN_.km / SEEN_.tot), 'of the streets', SEEN_.km / SEEN_.tot),
  );
  n.appendChild(g);
  const r = jEl('div', undefined, 'jr');
  r.appendChild(jEl('h3', tr('What there is to do')));
  openWork([])
    .slice(0, 7)
    .forEach((c, i) => {
      if (!i) c.classList.add('wide');
      r.appendChild(c);
    });
  if (LIFE.mods.length) {
    r.appendChild(jEl('h3', tr('Still at work in you')));
    for (const m of LIFE.mods) r.appendChild(jCard('', tr(m.n), '', fmtT(m.t)));
  }
  n.appendChild(r);
  box.appendChild(n);
  /* what other files offer comes in English */ if (uiLang() !== 'en') trTree(n);
}
function journalPage() {
  const box = $('journal').querySelector('.bodyx'),
    id = JN.T[JN.tab],
    ml = JN.ml;
  if (ml) ml.remove();
  box.innerHTML = '';
  if (id === 'Now') {
    nowPanel(box);
    return;
  }
  if (id === 'Missions') {
    missionList.list = 1;
    if (ml) {
      box.appendChild(ml);
      missionList();
      trTree(ml);
    }
    return;
  }
  const g = jEl('div', undefined, 'jr');
  box.appendChild(g);
  if (id === 'People') {
    for (const p of JFOLK) {
      const ok = !p.when || p.when();
      const c = jCard(
        `<i class="av" style="--p:${ok ? p.c : 'rgba(255,255,255,.3)'}">${ok ? p.d[0] : '?'}</i>`,
        ...(ok ? nameN(p.n, p.d) : [tr('Not met yet'), '']),
        ok ? tr(p.t) + ' ' + tr(p.now()) : '',
        '',
        null,
        ok ? '' : 'no',
      );
      g.appendChild(c);
    }
    g.appendChild(jEl('h3', tr('The six crews')));
    for (const t of TURF)
      g.appendChild(
        jCard(
          pictSvg('crew', t.own ? UNION : t.col, 'o', 40),
          ...nameN(t.crew, t.dev),
          areaN(t.area) +
            '  ·  ' +
            (t.own
              ? tr('Their corner belongs to the union now.')
              : CANON.corners() < 3
                ? tr('You have heard the name.')
                : tr('They hold their corner.')),
        ),
      );
  }
  if (id === 'Seen') {
    const n = jEl('div', undefined, 'jn wide');
    n.append(
      jTile(SEEN_.s.size + ' / ' + SIGHTL.length, 'sights', SEEN_.s.size / SIGHTL.length),
      jTile(SEEN_.a.size + ' / ' + PLACES.length, 'neighbourhoods', SEEN_.a.size / PLACES.length),
      jTile(pct(SEEN_.km / SEEN_.tot), 'of the streets', SEEN_.km / SEEN_.tot),
      jTile(BZ.met ? Object.keys(BZ.met).length : 0, 'shops visited'),
    );
    g.appendChild(n);
    g.appendChild(jEl('h3', tr('Sights')));
    for (const [k, a, d] of SIGHTL) {
      if (!LMK[k]) continue;
      const ok = SEEN_.s.has(k),
        p = LMK[k];
      g.appendChild(
        jCard(
          pictSvg('see', ok ? KINDS.see.c : '#6b6452', 's', 40),
          ...nameN(a, d),
          (ok ? areaN(UI.where(p.x, p.z).area) : tr('Not seen yet')) + '  ·  ' + wayDist(hyp(p.x - PL.x, p.z - PL.z)),
          GAME.on ? 'Show the way' : '',
          () => {
            SCR.shut();
            if (GAME.paused) pauseGame(false);
            UI.setWay(p.x, p.z, { label: uiLang() === 'en' ? a : d });
          },
          ok ? '' : 'no',
        ),
      );
    }
  }
  if (id === 'Numbers') {
    const L = appStats().rows,
      n = jEl('div', undefined, 'jn wide');
    for (const r of L) {
      const q = String(r.e ?? ''),
        m = q.match(/^(.+) of (.+)$/);
      n.appendChild(jTile(m ? trf('{a} of {b}', { a: m[1], b: m[2] }) : tr(q), r.t));
    }
    n.appendChild(jTile(trf('{h} h {m} min', { h: Math.floor(SV.played / 3600), m: Math.floor((SV.played % 3600) / 60) }), 'played'));
    g.appendChild(n);
    g.appendChild(jEl('h3', tr('The account book')));
    for (const l of KHATA.log.slice(0, 12))
      g.appendChild(jCard('', tr(l.w) + (l.c > 1 ? '  ×' + l.c : ''), '', l.t, '', null)).appendChild(
        Object.assign(jEl('b', (l.p > 0 ? '+' : '−') + rs_(Math.abs(l.p))), {
          style: 'grid-row:1/span 2;grid-column:3;color:' + (l.p > 0 ? '#8fe0a4' : '#ffb49f'),
        }),
      );
    if (!KHATA.log.length) g.appendChild(jEl('p', tr('Nothing written yet.')));
  }
  if (uiLang() !== 'en') trTree(g);
}
/* ---------- how to play. Words in braces become the key or button of the device in hand ---------- */
const HOWP = {
  'First steps': [
    [
      'Walk and look',
      '{move} {look}',
      'Move with {move} and look with {look}. Hold {run} to sprint; it costs breath, the amber line under the small map.',
    ],
    ['Climb and jump', '{jump}', '{jump} jumps low walls and barricades. The sea is not a short cut: a fishing boat brings you back, wet.'],
    [
      'Do things',
      '{act}',
      '{act} does whatever is written at the foot of the screen: talk, buy, pick up, start a mission. {drop} puts down what you carry.',
    ],
    [
      'The small map',
      '',
      'The white line under it is your health, the amber one your breath. They come only when one of them is not full. N shows where north is.',
    ],
    ['Tea', '', 'A cutting chai at any stall costs ten rupees, heals you, and saves the game.'],
    ['Phone', '{phone}', '{phone} opens the phone: calls, messages, camera, radio, and a list of shops near you.'],
  ],
  Driving: [
    [
      'Getting in',
      '{enter}',
      '{enter} gets you into any car, rickshaw, bus or motorcycle close by. If somebody is in it, people will mind.',
    ],
    ['On the road', '{gas} {brake}', '{gas} to go, {brake} to brake and to reverse, {steer} to steer. Traffic keeps left.'],
    ['Tight corners', '{hand}', 'A short pull of {hand} lets the tail come round. In the rain, brake much earlier.'],
    [
      'Horn, lights, radio',
      '{horn} {lights} {radio}',
      '{horn} sounds the horn, {lights} switches the headlamps, {radio} changes the station, {back} looks behind you.',
    ],
    ['Damage', '', 'White steam means hurry to a garage. Black smoke means get out. Fire means run.'],
    ['Cameras', '{cam}', '{cam} changes the distance. In a closed car the rain is quieter.'],
  ],
  'Air and sea': [
    [
      'Helicopters',
      '{lift} {sink}',
      '{lift} climbs, {sink} comes down, {pitch} leans forward and back, {turnL} and {turnR} turn her. Helipads are on the map.',
    ],
    ['Getting out up there', '{enter}', 'Set her down first. High up, press {enter} twice and you jump.'],
    ['Parachute', '{chute}', 'In the air, {chute} opens it, from about 12 metres up. Steer with {move}; {enter} lets go of it.'],
    ['Boats', '{gas} {brake}', '{gas} is the throttle, {brake} goes back, {steer} steers. From the water, {act} takes you aboard.'],
    ['Swimming', '{move} {run}', '{move} swims, {run} swims faster, {dive} dives and {up} comes up. The blue bar is your air.'],
    [
      'Out of the water',
      '{act}',
      'Swim to a ladder, steps or sand; the map shows the nearest place. {act} climbs out. Far out you can wave to a fishing boat.',
    ],
  ],
  'Taxi work': [
    ['Finding a fare', '', 'Sit in any taxi or rickshaw. When a hand goes up at the kerb, a green sign shows on the map: stop beside it.'],
    ['Asking', '{act}', 'Stop beside somebody walking and press {act} to offer a ride. In the rain more people say yes.'],
    ['The tip', '', 'Be quick and drive gently: every bump costs a part of the tip.'],
    ['Good days', '', 'Clean shoes, a shave, sandalwood soap and a present for Sunanda Tai all bring better fares.'],
  ],
  Fighting: [
    [
      'Hit and block',
      '{hit} {block}',
      '{hit} hits, {block} blocks. An arm goes back before every blow: that is the moment to block or to hit first.',
    ],
    ['Things in the street', '{act}', 'Rods, bricks, coconuts and crates can be picked up with {act}, swung or thrown.'],
    [
      'Choosing',
      '{wheel}',
      'Hold {wheel} for everything you carry; the city slows down while you choose. A tap of {swap} brings back the last one.',
    ],
    ['Aiming', '{aim} {fire}', 'Hold {aim}, put the cross where you want it, {fire} lets go.'],
    ['Walking away', '', 'You never have to fight. Run, drive off, or pass round a box of sweets.'],
  ],
  Police: [
    ['Stars', '', 'Knocking people down, stealing in plain sight and hitting jeeps bring stars. More stars, more jeeps.'],
    ['Getting away', '', 'Out of sight long enough, the stars begin to blink and go out. A fresh coat of paint helps.'],
    ['Giving up', '', 'Stand still and it is over: a fine at Colaba police station, and you walk out free.'],
  ],
  'Map and way': [
    [
      'City map',
      '{map}',
      '{map} opens the map. Click a place or a street, or put the cross on it, to set your own mark; the same again takes it away.',
    ],
    ['Kinds of places', '', 'The list on the left shows and hides tea stalls, shops, stations, sights and work.'],
    [
      'The way',
      '',
      'The line on the small map follows the one-way signs. Leave it and a new one is found in a second. On foot it takes every lane.',
    ],
    [
      'The next turn',
      '',
      'The plate beside the small map names the next street. Under Settings, Display it can be larger, smaller or off.',
    ],
  ],
  'Shops and money': [
    ['Shops', '{act}', 'A lit shop front is open: stand at the counter and press {act}. Closed ones tell you their hours.'],
    ['The bag', '{bag}', 'Food and medicine go into the shoulder bag. {bag} opens it, and so does the phone.'],
    ['Corners', '', 'Every corner freed from a crew pays the union once a minute. Crews come back for them; be there.'],
    ['The account book', '', 'Everything you earn and spend is written down: Journal, Numbers.'],
  ],
  Saving: [
    [
      'By itself',
      '',
      'The game saves after every fare, mission and purchase, and every few minutes. A small book beside the clock shows it. Never in a fall, a scene or an arrest.',
    ],
    ['By you', '', 'Pause and press Save, drink tea at a stall, or sleep in a lodge.'],
    [
      'Three places',
      '',
      'Three lives can stand side by side under Saved games. The save before the last is always kept, and so is the state when you sat down to play.',
    ],
    ['To a file', '', 'Save file writes everything into one text you can keep on a stick, or bring to another computer.'],
  ],
};
function howPage() {
  const box = $('howto').querySelector('.bodyx'),
    id = JN.H[JN.h];
  box.innerHTML = '';
  const g = jEl('div', undefined, 'hw');
  for (const [t, k, x] of HOWP[id]) {
    const d = jEl('div', undefined, 'it');
    d.innerHTML = (k ? `<span class="kk">${rich(k)}</span>` : '') + '<h3></h3><p></p>';
    d.querySelector('h3').textContent = tr(t);
    d.querySelector('p').innerHTML = rich(tr(x));
    g.appendChild(d);
  }
  if (id === 'First steps' || id === 'Driving') {
    const q = jEl('div', undefined, 'keys');
    const a = id === 'Driving' ? 'drive' : 'foot',
      L = CTRL[a],
      n = Math.ceil(L.length / 2),
      row = l => `<div class="col">${ctrlRows(l.map(([t, b]) => [tr(t), b]))}</div>`;
    q.innerHTML = row(L.slice(0, n)) + row(L.slice(n)) + (a === 'foot' ? row(CTRL.more) : '');
    g.appendChild(q);
  }
  /* the keys of 14d: one line may have two of them */ if (id === 'Air and sea' && CTRL.air) {
    const q = jEl('div', undefined, 'keys'),
      n = Math.ceil(CTRL.air.length / 2),
      col = l =>
        `<div class="col">${l
          .map(([t, ...a]) => {
            const k = a.map(glyph).join(' ');
            return k.trim() ? `<div><span>${tr(t)}</span><span>${k}</span></div>` : '';
          })
          .join('')}</div>`;
    q.innerHTML = col(CTRL.air.slice(0, n)) + col(CTRL.air.slice(n));
    g.appendChild(q);
  }
  box.appendChild(g);
}
/* the list of missions in the language of the interface */ {
  const ml = missionList;
  missionList = function () {
    ml();
    const l = $('mlist');
    if (!l || uiLang() === 'en') return;
    const h = l.querySelector('h3');
    if (h) h.textContent = tr(h.textContent);
    [...l.querySelectorAll('.m')].forEach((e, i) => {
      const m = STORY[i],
        b = e.querySelector('b'),
        d = e.querySelector('em'),
        p = e.querySelector('p');
      if (!m || !b) return;
      b.textContent = title_(m);
      if (d) d.textContent = '';
      if (p) p.textContent = tr(m.brief || '');
      e.querySelectorAll('button').forEach(q => {
        q.textContent = tr(q.textContent);
      });
    });
  };
}
OPENS.journal = () => {
  screenTabs('journal', JN.T, JN.tab, i => {
    JN.tab = i;
    $('journal').querySelector('.bodyx').scrollTop = 0;
    journalPage();
  });
  journalPage();
};
OPENS.howto = () => {
  screenTabs('howto', JN.H, JN.h, i => {
    JN.h = i;
    $('howto').querySelector('.bodyx').scrollTop = 0;
    howPage();
  });
  howPage();
};
{
  const pc = paintControls;
  paintControls = function () {
    pc();
    if ($('howto').classList.contains('on')) howPage();
  };
}

/* ---------- first steps: one line at a time, when it is needed, gone when it has been done, never twice ---------- */
const COACH = {
  cur: null,
  t: 0,
  ok: 0,
  gap: 2,
  on: () => SET.help !== 0 && (!window.TESTING || window.COACHT),
  st: {},
  el: null,
  has: k => !!(SET.helped && SET.helped[k]),
};
COACH.L = [
  {
    k: 'look',
    w: () => GAME.on && !PL.on,
    x: '{look}  Look round',
    d: s => {
      s.y ??= CAM.yaw;
      s.a = (s.a || 0) + Math.abs(wrapA(CAM.yaw - (s.p ?? CAM.yaw)));
      s.p = CAM.yaw;
      return s.a > 0.9;
    },
  },
  {
    k: 'move',
    w: () => !PL.on,
    x: '{move}  Walk     {run}  hold to sprint',
    d: s => {
      s.m = (s.m || 0) + PL.sp * 0.1;
      return s.m > 7;
    },
  },
  {
    k: 'enter',
    w: () => !PL.on && GAME.taxi && hyp(GAME.taxi.x - PL.x, GAME.taxi.z - PL.z) < 9,
    x: '{enter}  Get in. It works with every vehicle',
    d: () => !!PL.on,
  },
  {
    k: 'drive',
    w: () => !!PL.on,
    x: '{gas}  Go     {brake}  Brake, then reverse     {steer}  Steer',
    d: s => {
      s.t = (s.t || 0) + (PL.on && Math.abs(PL.on.v) > 6 ? 0.1 : 0);
      return s.t > 2.5;
    },
  },
  {
    k: 'way',
    w: () => PL.on && UI.route && UI.step && Math.abs(PL.on.v) > 4 && COACH.has('drive'),
    x: 'Follow the line on the small map. The plate beside it names your next turn',
    d: s => (s.t = (s.t || 0) + 0.1) > 8,
  },
  {
    k: 'hand',
    w: () => PL.on && Math.abs(PL.on.v) > 12 && COACH.has('way'),
    x: '{hand}  Handbrake, for tight corners     {horn}  Horn',
    d: () => IN.hb || IN.horn,
  },
  {
    k: 'fight',
    now: 1,
    w: () => !PL.on && PEDS.some(p => p.foe && p.mad && p.st !== 'down' && hyp(p.x - PL.x, p.z - PL.z) < 9),
    x: '{hit}  Hit     {block}  Block when his arm goes back',
    d: s => {
      s.n = (s.n || 0) + (PL.act && PL.act !== s.a ? 1 : 0);
      s.a = PL.act;
      return (s.n > 2 && PL.block) || s.n > 4;
    },
  },
  {
    k: 'police',
    now: 1,
    w: () => WANTED.stars > 0,
    x: 'Get out of sight until the stars blink out. Or stand still, pay the fine and be done',
    d: s => (s.t = (s.t || 0) + 0.1) > 9 || !WANTED.stars,
  },
  {
    k: 'tea',
    w: () => PL.hp < 55 && !PL.dead && !(PL.fightT > 0),
    x: 'Tea at any stall heals you and saves the game. The cups on the map show where     {map}',
    d: () => PL.hp > 80 || UI.mapOpen,
  },
  {
    k: 'fare',
    w: () => isCab(PL.on) && !GAME.active && GAME.mission > 0 && FARE.st === 1,
    x: 'Somebody wants a ride. Stop beside the green sign',
    d: () => FARE.st === 2,
  },
  {
    k: 'map',
    w: () => !GAME.active && GAME.mission > 0 && GAME.t > 60,
    x: '{map}  City map. Click any place to set your own mark',
    d: () => UI.mapOpen,
  },
  {
    k: 'phone',
    w: () => !GAME.active && GAME.mission > 0 && COACH.has('map') && !PHONE.on,
    x: '{phone}  Phone: calls, messages, camera, and which shops are near',
    d: () => PHONE.on,
  },
  {
    k: 'rain',
    w: () => PL.on && WX.rain > 0.5 && Math.abs(PL.on.v) > 8,
    x: 'The road is wet: brake much earlier',
    d: s => (s.t = (s.t || 0) + 0.1) > 5,
  },
  {
    k: 'shop',
    w: () => !PL.on && GAME.act && GAME.act.shop && !/closed/.test(GAME.act.txt),
    x: '{act}  Go up to the counter. Shops with their lights on are open',
    d: () => PANEL.on,
  },
  {
    k: 'wheel',
    w: () => !PL.on && COACH.has('phone') && !GAME.active && PEDS.length > 0,
    x: '{wheel}  Hold it to choose what to carry in your hand',
    d: () => WHL.on,
  },
];
COACH.show = q => {
  const e = COACH.el;
  e.innerHTML = `<span class="kk"></span><small></small>`;
  const p = tr(q.x);
  e.firstChild.innerHTML = rich(p);
  e.children[1].innerHTML = PAD.on ? '' : `<kbd>Backspace</kbd> ${esc(tr('hide'))}`;
  e.classList.remove('done');
  e.classList.add('on');
};
COACH.end = (how = '') => {
  const q = COACH.cur;
  if (!q) return;
  COACH.cur = null;
  SET.helped = Object.assign({}, SET.helped, { [q.k]: 1 });
  saveSet();
  COACH.gap = how === 'done' ? 2.2 : 5;
  if (how === 'done') COACH.el.classList.add('done');
  COACH.ok = how === 'done' ? 0.9 : 0;
  if (!COACH.ok) COACH.el.classList.remove('on');
};
COACH.step = dt => {
  /* never two lines in the same place: a message of the game goes first */ if (COACH.cur) {
    const h = UI.hT > 0;
    if (h !== COACH.hid) {
      COACH.hid = h;
      COACH.el.classList.toggle('on', !h);
    }
  }
  if (COACH.ok > 0 && (COACH.ok -= dt) <= 0) COACH.el.classList.remove('on');
  if (!COACH.on()) {
    if (COACH.cur) {
      COACH.cur = null;
      COACH.el.classList.remove('on');
    }
    return;
  }
  if ((COACH.t -= dt) > 0) return;
  COACH.t = 0.1;
  const quiet = PL.dead || GAME.lock > 0 || GAME.fade || PANEL.on || PCAM.on || (typeof CINE !== 'undefined' && CINE.on),
    q = COACH.cur;
  if (q) {
    q.age = (q.age || 0) + 0.1;
    let d = false;
    try {
      d = q.d(COACH.st);
    } catch (e) {}
    if (d && q.age > 0.8) COACH.end('done');
    else if (q.age > (q.max || 16) || quiet) {
      q.age = 0;
      COACH.end();
    }
    return;
  }
  if (quiet || (COACH.gap -= 0.1) > 0 || UI.hT > 0) return;
  for (const n of COACH.L) {
    if (COACH.has(n.k)) continue;
    let w = false;
    try {
      w = n.w();
    } catch (e) {}
    if (!w || (UI.talking && !n.now)) continue;
    COACH.cur = n;
    COACH.st = {};
    n.age = 0;
    COACH.show(n);
    return;
  }
};
COACH.row = () => {
  const l = segRow(
      'Help for the first steps',
      'help',
      [
        [0, 'Off'],
        [undefined, 'On'],
      ],
      undefined,
    ),
    b = document.createElement('button');
  b.className = 'bnd';
  b.textContent = tr('Show it all again');
  b.addEventListener('click', () => {
    SET.helped = {};
    saveSet();
    b.textContent = tr('Done');
  });
  l.appendChild(b);
  return l;
};
HOOK.sim.push(dt => COACH.step(dt));
HOOK.key.push(c => {
  if (c !== 'Backspace' || !COACH.cur || PHONE.on || PANEL.on) return false;
  COACH.end();
  return true;
});
HOOK.load.push(async () => {
  const e = (COACH.el = document.createElement('div'));
  e.id = 'coach';
  e.setAttribute('role', 'status');
  $('high').appendChild(e);
  /* the list of missions lives in the journal now */ JN.ml = $('mlist');
  if (JN.ml) JN.ml.remove();
  /* the short lines of other files at the foot of the screen (a second thing to do here, a talk, a hand on a door) stand under the main one: three at the most, never on each other. A line of your own: $('low').appendChild(it), class on = seen */ for (const id of [
    'act2',
    'act3',
    'tk2',
  ]) {
    const q = $(id);
    if (q) $('low').appendChild(q);
  }
});
/* the long row of keys at the very start is not needed while the first steps are shown one by one */ {
  const sg = startGame;
  startGame = function (c) {
    const r = sg(c);
    if (r !== false && COACH.on() && UI.el.hint._t && /\{move\}/.test(UI.el.hint._t)) UI.hT = 0.01;
    return r;
  };
}
