/* ============================================================
   19sb  THE TEN PAGES OF THE SETTINGS: every row with what it does in one or two plain sentences, what it costs and what is shown beside it.
         How a row is written: see the head of 19sa. New rows of other files: SETP.drop.pic / snd / ctl / cmf / lng .push(segRow(...) or barRow(...)); they get the look of this menu by themselves.
         Costs are estimates, 0 nothing .. 5 very much, for a large screen
   ============================================================ */
{
  const YN = [
      [0, 'Off'],
      [1, 'On'],
    ],
    times = v => v.toFixed(2).replace(/0$/, '') + ' ×',
    sel = (n, k, L, d, t, o) => Object.assign({ y: 'sel', n, k, L, d, t }, o),
    sw = (n, k, d, t, o) => Object.assign({ y: 'sw', n, k, d, t }, o),
    bar = (n, k, a, b, s, d, t, o) => Object.assign({ y: 'bar', n, k, a, b, s, d, t }, o),
    go = (n, b, t, f, o) => Object.assign({ y: 'go', n, b, t, go: f }, o),
    inf = (n, v, t, o) => Object.assign({ y: 'inf', n, v, t }, o),
    H = h => ({ h });
  const mb = v => tr('about') + ' ' + (v < 10 ? v.toFixed(0) : Math.round(v / 5) * 5) + ' MB';
  /* one of the values behind the preset. The picture beside it: the lowest on the left, the chosen one on the right */
  const gx = (n, k, W, t, o = {}) =>
    Object.assign(
      {
        y: 'sel',
        n,
        k: 'gx.' + k,
        L: W.map((w, i) => [i, w]),
        get: () => gxOf(k),
        put: i => gxSet(k, i),
        d: () => GXT[k].by[Q.level],
        t,
        slow: true,
        ch: () => gxOwn(k),
        pv: v => ({
          y: 'ab',
          gx: k,
          a: v === 0 ? W.length - 1 : 0,
          b: v,
          la: W[v === 0 ? W.length - 1 : 0],
          lb: W[v],
          z: o.z || 1,
          cy: o.cy ?? 0.5,
          cx: o.cx,
          pre: o.pre,
        }),
      },
      o,
    );
  /* a value that lives in SET: on the left without it (or as it was made), on the right as it is now */
  const ab =
    (k, off, w, o = {}) =>
    v => ({
      y: 'ab',
      set: k,
      a: v === off && o.alt !== undefined ? o.alt : off,
      b: v,
      la: v === off && o.alt !== undefined ? o.aw : w,
      lb: o.f ? o.f(v) : pct(v),
      z: o.z || 1,
      cy: o.cy ?? 0.5,
      pre: o.pre,
    });
  const live = { y: 'live' },
    hud = (hi, o) => Object.assign({ y: 'hud', hi }, o),
    step5 = (v, a, b) => 1 + 4 * sat((v - a) / (b - a));
  const page = (id, n, ic, t, rows, o) => {
    const P = Object.assign({ id, n, ic, t, own: () => pageOwn(P) }, o);
    P.rows = () => {
      const L = rows().filter(Boolean);
      more(L, o && o.drop);
      if (L.some(r => !r.h && r.d !== undefined && r.y !== 'go' && !r.nc)) L.push(mStdRow());
      return L;
    };
    MPAGES.push(P);
    return P;
  };
  /* rows other files have put into the old pages */
  const KNOWN = /data-bus|data-snd="(open|calm|cues|words|autoM|scoreM):|data-w="(voice|lang):/,
    adopt = e => {
      if (e._row) {
        const q = e._row;
        return q.k === 'help'
          ? null
          : q.st
            ? bar(q.n, q.k, q.a, q.b, q.st, q.d, q.hint || '', { f: q.f, pv: live })
            : sel(q.n, q.k, q.L, q.d, q.hint || '', { pv: live, loop: q.L.length > 4 });
      }
      if (KNOWN.test(e.innerHTML || '')) return null;
      const n = ((e.children[0] || {}).textContent || '').trim(),
        B = [...e.querySelectorAll('.seg button')],
        i = e.querySelector('input');
      if (B.length)
        return {
          y: 'sel',
          n,
          raw_: 1,
          L: B.map((b, k) => [k, b.textContent]),
          raw: 1,
          get: () =>
            Math.max(
              0,
              B.findIndex(b => b.getAttribute('aria-pressed') === 'true'),
            ),
          put: k => B[k].click(),
          nc: 1,
          t: '',
          pv: live,
        };
      if (i && i.type === 'range')
        return {
          y: 'bar',
          n,
          raw_: 1,
          a: +i.min || 0,
          b: +i.max || 1,
          s: +i.step || 0.05,
          get: () => +i.value,
          put: v => {
            i.value = v;
            i.dispatchEvent(new Event('input', { bubbles: true }));
          },
          nc: 1,
          t: '',
          pv: live,
        };
      return null;
    },
    more = (L, d) => {
      if (!d) return;
      const A = (SETP.drop[d] || []).map(adopt).filter(Boolean);
      if (A.length) L.push(H('More'), ...A);
    };

  /* ---------- 1 graphics ---------- */
  const LV = ['Low', 'Medium', 'High', 'Ultra'];
  page(
    'gfx',
    'Graphics',
    'gfx',
    'How rich the city looks, and what it asks of the computer',
    () => [
      H('All at once'),
      {
        y: 'sel',
        n: 'Preset',
        k: 'q',
        L: LV.map((w, i) => [i, w]).concat(gxAny() ? [[-1, 'Your own']] : []),
        get: () => (gxAny() ? -1 : Q.level),
        put: v => {
          if (v >= 0) gxLevel(v);
        },
        d: 2,
        nc: 1,
        slow: true,
        heavy: true,
        again: true,
        t: 'Four ready mixtures, from light to rich. Change single values below and it becomes your own.',
        more: () => `<p class="nw">${esc(gpuLine())}${typeof PROBE !== 'undefined' && PROBE.note ? '<br>' + esc(PROBE.note) : ''}</p>`,
        cost: v =>
          [
            [1, 1, 1],
            [2, 2, 2],
            [3, 3, 3],
            [5, 4, 5],
          ][v < 0 ? Q.level : v],
        pv: live,
      },
      go(
        'Test drive',
        'Start',
        'A ride along the sea front. The game counts the pictures, tries the next preset up or down, and suggests what suits this computer.',
        () => TRIAL.start(),
        { sub: 'about 30 seconds', pv: () => (TRIAL.res ? { y: 'trial', n: TRIAL.res.at } : live) },
      ),
      TRIAL.res &&
        go(
          'Take the suggestion',
          () => Q.names[TRIAL.res.best],
          'Sets the preset that ran smoothly in the test drive. Values you had changed one by one go back to that preset.',
          () => TRIAL.use(),
          { pv: () => (TRIAL.res ? { y: 'trial', n: TRIAL.res.at } : live) },
        ),
      sw(
        'Automatic quality',
        'autoq',
        1,
        'When the picture stutters, the game first draws fewer dots, then takes a lower preset. Switched off, your values are never touched.',
        { pv: live },
      ),
      sel(
        'Frame limit',
        'cap',
        [
          [0, tr('None')],
          [30, '30'],
          [45, '45'],
          [60, '60'],
          [90, '90'],
          [120, '120'],
          [144, '144'],
        ],
        0,
        'No more pictures a second than this. A steady 60 feels calmer than a jumping 90, and the computer stays cooler.',
        { raw: 1, pv: live },
      ),
      sel(
        'Show the frame rate',
        'fps',
        [
          [0, 'Off'],
          [1, 'Number'],
          [2, 'Number and curve'],
        ],
        0,
        'In the corner of the screen. In the curve every stroke is one picture: a high one is a stutter.',
        { pv: live },
      ),
      H('Sharpness'),
      bar(
        'Render scale',
        'rs',
        0.5,
        1.5,
        0.05,
        1,
        'How many dots the city is drawn with. Below 100% it runs faster and looks softer, above it fine lines get cleaner and the card works harder.',
        {
          slow: true,
          cost: v => [Math.min(5, 0.6 + 2.4 * v * v), 0, 1 + 1.6 * v * v],
          mem: v => {
            const c = $('c'),
              k = v / (SET.rs || 1);
            return Math.round((c.width || 0) * k) + ' × ' + Math.round((c.height || 0) * k) + ' ' + tr('dots');
          },
          pv: v => ({ y: 'ab', set: 'rs', a: v === 0.5 ? 1 : 0.5, b: v, la: v === 0.5 ? '100%' : '50%', lb: pct(v), z: 0.34, cy: 0.56 }),
        },
      ),
      bar('Sharpening', 'shp', 0, 1, 0.05, 0, 'Brings out edges and surfaces. Helpful with a render scale below 100%.', {
        cost: v => [v > 0 ? 0.6 : 0, 0, 0],
        pv: ab('shp', 0, 'Off', { z: 0.34, cy: 0.56, alt: 1, aw: '100%' }),
      }),
      gx('Smooth edges', 'msaa', ['Off', '2 ×', '4 ×', '8 ×'], 'Takes the steps out of wires, railings and roof lines.', {
        cost: v => [[0, 1, 2, 4][v], 0, [0, 1, 2, 4][v]],
        mem: v =>
          v === 3 && vpW * vpH > 3.6e6
            ? tr('On a picture this large, 4 × is used.')
            : mb(((vpW || 1920) * (vpH || 1080) * 12 * [1, 2, 4, 8][v]) / 1048576),
        z: 0.25,
        cy: 0.36,
      }),
      gx(
        'Texture sharpness',
        'tex',
        ['Low', 'Medium', 'High', 'Very high'],
        'How clear road paint and shop boards stay when you see them from a flat angle.',
        { cost: v => [[0.3, 0.6, 1, 1.6][v], 0, 0], z: 0.5, cy: 0.72 },
      ),
      H('Light and shade'),
      gx('Shadows', 'shd', ['Low', 'Medium', 'High', 'Very high'], 'How fine the shadows of people, trees and balconies are.', {
        cost: v => [[1, 1.6, 2.6, 4][v], 2, [1, 1, 2, 5][v]],
        mem: v => mb((GXT.shd.v[v] ** 2 * 4) / 1048576),
        z: 0.5,
        cy: 0.66,
      }),
      gx(
        'Reflections',
        'rfl',
        ['Off', 'Low', 'Medium', 'High', 'Full'],
        'Wet streets, puddles and the bay mirror the city. For this it is drawn a second time, upside down.',
        { cost: v => [[0, 1.4, 2, 2.6, 4][v], v ? 2.4 : 0, [0, 1, 1, 2, 3][v]], z: 0.62, cy: 0.7 },
      ),
      bar(
        'Shine of wet streets',
        'wet',
        0,
        1,
        0.05,
        1,
        'How strongly the asphalt shines when it is wet. Only the look changes, not the grip.',
        { pv: ab('wet', 0, 'Dry', { z: 0.7, cy: 0.68, alt: 1, aw: '100%' }) },
      ),
      Object.assign(
        gx('Shade in corners', 'ao', ['Off', 'On'], 'Soft shade where walls, kerbs and things meet. It gives the street depth.', {
          cost: v => [v ? 2 : 0, 0, v ? 1 : 0],
          z: 0.55,
          cy: 0.6,
        }),
        { y: 'sw' },
      ),
      bar('Glow of lamps', 'glow', 0, 1.5, 0.05, 1, 'How far lamps, signs and the low sun shine out into the damp air.', {
        cost: () => [0.8, 0, 0.6],
        pv: ab('glow', 0, '0%', { alt: 1, aw: '100%' }),
      }),
      H('The city'),
      bar(
        'People in the streets',
        'crowd',
        0.3,
        1.6,
        0.1,
        1,
        'How full the pavements are. Everybody walks, looks and talks, so this keeps the processor busy.',
        { cost: v => [step5(v, 0.3, 2.6), step5(v, 0.3, 1.8), 1], pv: v => ({ y: 'plan', what: 'crowd', v }) },
      ),
      bar('Traffic', 'traffic', 0.3, 1.6, 0.1, 1, 'How many vehicles are on the road at the same time.', {
        cost: v => [step5(v, 0.3, 2.6), step5(v, 0.3, 2), 1],
        pv: v => ({ y: 'plan', what: 'traffic', v }),
      }),
      gx(
        'View distance',
        'far',
        ['Near', 'Medium', 'Far', 'Very far'],
        'How far out houses and the small things of the street are built.',
        { cost: v => [[1, 1.6, 2.4, 3.2][v], [1, 1.6, 2.4, 3.4][v], [1, 1.6, 2.4, 3.4][v]], pv: live },
      ),
      gx(
        'Shops you can look into',
        'rooms',
        ['None', '5', '9', '12', '16'],
        'So many shops around you have a real room behind the counter. The others show a lit front.',
        {
          raw: 1,
          L: [
            [0, tr('None')],
            [1, '5'],
            [2, '9'],
            [3, '12'],
            [4, '16'],
          ],
          cost: v => [[0, 1, 1.6, 2.4, 3][v], [0, 1, 1.4, 2, 2.6][v], [0, 1, 2, 2.6, 3.4][v]],
          pv: live,
        },
      ),
      gx('Clouds', 'cld', ['Simple', 'Good', 'Rich', 'Very rich'], 'How finely the monsoon clouds are painted.', {
        cost: v => [[0.6, 1.2, 2, 3.4][v], 0, [0.4, 1, 1.6, 2.6][v]],
        z: 0.7,
        cy: 0.24,
      }),
      H('Film'),
      bar('Blur at speed', 'blur', 0, 1, 0.1, 1, 'The edges of the picture streak when you go fast.', {
        cost: v => [v ? 0.6 : 0, 0, 0],
        pv: ab('blur', 0, 'Off', {
          alt: 1,
          aw: '100%',
          pre: u => {
            u.uSpeed.value = 0.85;
          },
        }),
      }),
      bar('Film grain', 'grain', 0, 1, 0.05, 0, 'A fine grain over the picture, like old film stock.', {
        pv: ab('grain', 0, 'Off', { z: 0.5, alt: 1, aw: '100%' }),
      }),
      sw('Rain on the lens', 'lens', 1, 'Drops run down the picture when it rains.', {
        pv: v => ({
          y: 'ab',
          set: 'lens',
          a: 0,
          b: 1,
          la: 'Off',
          lb: 'On',
          z: 1,
          cy: 0.5,
          pre: u => {
            u.uRainL.value = SET.lens === 0 ? 0 : 0.9;
          },
        }),
      }),
    ],
    { drop: 'pic_', line: gpuLine, line2: warmLine },
  );

  /* ---------- 2 display ---------- */
  /* a Mac has its own keys for the full screen; F11 does something else there */ const MAC = /Mac/.test(String(navigator.userAgent || '')),
    FULLK = MAC ? 'Ctrl + Cmd + F' : 'F11';
  const fullOn = () => (document.fullscreenElement ? 1 : 0);
  page('dis', 'Display', 'dis', 'Brightness, and what stands on the screen', () => [
    H('Picture'),
    bar('Brightness', 'bright', 0.8, 1.35, 0.05, 1, 'Turn it so that the first cab can only just be made out and the second one clearly.', {
      pv: { y: 'test' },
    }),
    bar('Contrast', 'con', -0.6, 0.8, 0.05, 0, 'Below zero the shade opens up, above zero the picture gets more bite.', {
      f: v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.round(Math.abs(v) * 100),
      pv: { y: 'test' },
    }),
    {
      y: 'sw',
      n: 'Full screen',
      get: fullOn,
      put: v => {
        const p = v
          ? document.documentElement.requestFullscreen && document.documentElement.requestFullscreen()
          : document.exitFullscreen && document.exitFullscreen();
        const f = () =>
          setTimeout(() => {
            if (MENU.on) menuFresh();
          }, 60);
        p && p.then
          ? p.then(f, () => {
              menuSay(trf('The browser did not allow it here. {k} does the same.', { k: FULLK }));
            })
          : f();
      },
      off: () => !document.fullscreenEnabled,
      why: MAC
        ? 'This window may not use the full screen. Open the game file itself in Chrome or Edge, there it works.'
        : 'This page may not use the full screen. Open the game in a window of its own, or press F11.',
      t: 'The city without the frame of the browser around it. {k} does the same.',
      fill: () => ({ k: FULLK }),
      pv: live,
    },
    H('Size and place'),
    bar('Size of the display', 'uis', 0.7, 1.5, 0.05, 1, 'Map, money, speed and all notes grow and shrink together.', { pv: hud() }),
    bar(
      'Distance from the edge',
      'safe',
      0,
      8,
      0.5,
      () => [1, 3.4][SET.hud | 0],
      'Moves everything away from the edge of the screen. Good for a television that cuts the edge off.',
      { f: v => v.toFixed(1).replace('.0', '') + '%', pv: hud('', { edge: 1 }) },
    ),
    sel(
      'Where you play',
      'hud',
      [
        [0, 'At a desk'],
        [1, 'At a television'],
      ],
      0,
      'At a television everything is larger and stands further in.',
      {
        keep: 1,
        after: () => {
          layoutUI();
          syncSettings();
        },
        all: 1,
        pv: hud(),
      },
    ),
    H('Small map'),
    sel(
      'Shape',
      'mini',
      [
        ['arch', 'Arch'],
        ['round', 'Round'],
        ['square', 'Square'],
      ],
      'arch',
      "The arch is the shape of the city's old gates. Round and square show a little more on the sides.",
      { pv: hud('mini', { near: 1 }) },
    ),
    bar('How close', 'mzoom', 0.6, 1.6, 0.1, 1, 'Close shows lanes and doors, wide shows more of the way ahead.', {
      f: times,
      pv: hud('mini', { near: 1 }),
    }),
    sel(
      'Which way is up',
      'north',
      [
        [0, 'Turns with you'],
        [1, 'North on top'],
      ],
      0,
      'The map turns with the way you look, or stands still like a paper map.',
      { pv: hud('mini', { near: 1 }) },
    ),
    sel(
      'Way guidance',
      'guide',
      [
        [0, 'Off'],
        [1, 'Small'],
        [2, 'Medium'],
        [3, 'Large'],
      ],
      2,
      'How large the next turn is shown on the way to your goal.',
      { pv: hud('way', { near: 1 }) },
    ),
    H('Parts, one by one'),
    ...HUDP.map(([k, n]) => ({
      y: 'sw',
      n,
      L: YN,
      d: 1,
      get: () => (Array.isArray(SET.hudoff) && SET.hudoff.includes(k) ? 0 : 1),
      put: v => {
        const L = (Array.isArray(SET.hudoff) ? SET.hudoff : []).filter(q => q !== k);
        if (!v) L.push(k);
        setPut('hudoff', L.length ? L : undefined);
      },
      t: 'Hide what you do not need. Subtitles and questions always stay.',
      pv: hud(k),
    })),
    sw('Less on the screen', 'less', 0, 'Names, clock and weapon come only when they change, and go again.', { pv: hud('street') }),
  ]);

  /* ---------- 3 sound ---------- */
  const BUST = {
    music: 'Radio, songs out of shops, the music of missions and of your walks.',
    amb: 'Crowd, sea, birds, temple bells, trains far away.',
    speech: 'Everything that is spoken: people, the radio hosts, Sunanda Tai on the phone.',
    veh: 'Engines, tyres, horns and sirens.',
    fx: 'Steps, doors, blows and things that fall.',
    ui: 'Messages, the phone, and the clicks of this menu.',
  };
  const try_ = id => () => {
      if (TRYS.now === id) TRYS.stop();
      else if (!TRYS.play(id)) {
        menuSay(tr('Sound is not possible in this browser.'));
        return;
      }
      menuFresh(true);
    },
    mus = (k, v) => {
      if (typeof MUSIC === 'undefined') return;
      MUSIC[k] = v;
      if (k === 'auto' && v) MUSIC.off = 0;
      try {
        localStorage.setItem(
          'mumbai-dreams.music',
          JSON.stringify({ auto: MUSIC.auto, score: MUSIC.score, st: MUSIC.st, off: MUSIC.off, told: MUSIC.told }),
        );
      } catch (e) {}
    },
    sndp = id => ({ y: 'snd', id });
  page(
    'snd',
    'Sound',
    'snd',
    'Press the small arrow to hear an example',
    () => [
      H('Loudness'),
      bar('Everything', 'vol', 0, 1, 0.05, 0.8, 'All sounds of the game together.', {
        keep: 1,
        play: try_('all'),
        pid: 'all',
        pv: sndp('all'),
      }),
      ...(SND.list || []).map(([id, n]) => ({
        y: 'bar',
        n,
        a: 0,
        b: 1,
        s: 0.05,
        d: 1,
        get: () => SND.lv[id],
        put: v => {
          SND.setBus(id, v);
          SND.mixSave && SND.mixSave();
        },
        t: BUST[id] || '',
        play: try_(id),
        pid: id,
        pv: sndp(id),
      })),
      sw('Quiet night', 'night', 0, 'Loud things come down and soft ones come up, so you understand every word while others sleep.', {
        pv: sndp('all'),
      }),
      SND.setCalm && {
        y: 'sel',
        n: 'Noise of the city',
        L: [
          [0, 'As it is'],
          [1, 'Calm'],
        ],
        d: 0,
        get: () => (SND.calm ? 1 : 0),
        put: v => SND.setCalm(v),
        t: 'Calm takes the hard horns and sirens down.',
        pv: sndp('veh'),
      },
      H('Music'),
      typeof MUSIC !== 'undefined' && {
        y: 'sw',
        n: 'Radio starts with the ride',
        d: 1,
        get: () => MUSIC.auto,
        put: v => mus('auto', v),
        t: 'The radio comes on when you sit down in a cab, car, bus or lorry. {radio} changes the station.',
        pv: sndp('music'),
      },
      typeof MUSIC !== 'undefined' &&
        SND.stations && {
          y: 'sel',
          n: 'First station',
          L: SND.stations.map((s, i) => [i, s]).slice(1),
          d: 1,
          get: () => MUSIC.st || 1,
          put: v => mus('st', v),
          t: 'The station you hear first when you get in.',
          pv: sndp('music'),
        },
      typeof MUSIC !== 'undefined' && {
        y: 'sw',
        n: 'Music while you walk',
        d: 1,
        get: () => MUSIC.score,
        put: v => mus('score', v),
        t: 'Soft music of the city, one song after another, with pauses in which you hear the street.',
        pv: sndp('music'),
      },
      H('Words'),
      sel(
        'Voices',
        'voice',
        [
          [0, 'Off'],
          [2, 'Murmur'],
          [1, 'Spoken'],
        ],
        1,
        'Spoken uses the voices of your computer. Murmur is only the melody of speech.',
        {
          put: v => {
            const b = document.querySelector('[data-w="voice:' + v + '"]');
            if (b) b.click();
            else setPut('voice', v);
            if (v === 1) {
              delete SET.voice;
              saveSet();
            }
          },
          pv: sndp('speech'),
        },
      ),
      SND.setCues && {
        y: 'sw',
        n: 'Sounds in writing',
        d: 0,
        get: () => (SND.cues ? 1 : 0),
        put: v => SND.setCues(v),
        t: 'Sirens, horns, thunder and a train coming are written on the screen, with the side they come from.',
        pv: { y: 'hud', cap: 1, lang: 1 },
      },
      SND.setWords && {
        y: 'sw',
        n: 'Words of the radio',
        d: 1,
        get: () => (SND.words ? 1 : 0),
        put: v => SND.setWords(v),
        t: 'What the hosts say and sing stands on the screen.',
        pv: sndp('speech'),
      },
    ],
    { drop: 'snd' },
  );

  /* ---------- 4 and 5: keys and buttons, by what he is doing ---------- */
  const FIGHTS = ['hit', 'heavy', 'block', 'evade', 'grab', 'wheel', 'swap', 'aim', 'fire', 'reload', 'nextarm', 'arms'],
    SITS = [
      ['foot', 'On foot'],
      ['fight', 'Fighting'],
      ['drive', 'Driving'],
      ['air', 'Flying'],
      ['sea', 'Boats and swimming'],
      ['shop', 'In a shop'],
      ['more', 'At any time'],
    ];
  const AIRL = [
      ['Climb', 'lift'],
      ['Come down', 'sink'],
      ['Lean forward, back', 'pitch'],
      ['Turn left', 'turnL'],
      ['Turn right', 'turnR'],
      ['Bank to the left', 'bankL'],
      ['Bank to the right', 'bankR'],
      ['Landing light', 'lights'],
      ['Jump out, get out', 'enter'],
      ['Open parachute', 'chute'],
    ],
    SEAL = [
      ['Throttle', 'gas'],
      ['Go back', 'brake'],
      ['Steer', 'steer'],
      ['Horn', 'horn'],
      ['Swim up', 'up'],
      ['Dive', 'dive'],
      ['Swim faster', 'run'],
      ['Climb aboard, climb out', 'act'],
      ['Leave the boat', 'enter'],
    ],
    SHOPL = [
      ['Buy', 'buy'],
      ['Next shelf', 'tabs'],
      ['Look from all sides', 'turn'],
      ['The other offer', 'alt'],
      ['Shoulder bag', 'bag'],
      ['Leave', 'leave'],
    ],
    FIGHTL = [
      ['Hit', 'hit'],
      ['Heavy blow', 'heavy'],
      ['Block', 'block'],
      ['Roll aside', 'evade'],
      ['Grab a man, then throw', 'grab'],
      ['Choose from the tiffin boxes: hold', 'wheel'],
      ['Next weapon', 'nextarm'],
      ['Reload', 'reload'],
      ['Last weapon: tap', 'swap'],
      ['Aim: hold', 'aim'],
      ['Shoot, throw', 'fire'],
      ['Choose directly', 'arms'],
      ['Pick up', 'act'],
      ['Put down', 'drop'],
    ];
  const sitList = s =>
    (s === 'foot'
      ? CTRL.foot.filter(r => !FIGHTS.includes(r[1]))
      : { fight: FIGHTL, drive: CTRL.drive, air: AIRL, sea: SEAL, shop: SHOPL, more: CTRL.more }[s] || []
    ).filter(r => BIND[r[1]]);
  const MULTI = {
      move: ['Forward', 'Left', 'Backward', 'Right'],
      steer: ['Steer left', 'Steer right'],
      pitch: ['Lean forward', 'Lean back'],
      tabs: ['Shelf before', 'Next shelf'],
    },
    NOKEY = new Set(['Escape', 'Enter']);
  /* every key of a situation: [name, code or null, label when it has no code, action] */
  const keysOf = s => {
    const L = [];
    for (const [t, a] of sitList(s)) {
      const base = KEYS_.lab[a] ?? BIND[a][0],
        C = codesOf(base);
      if (!C) {
        const m = a === 'crouch' ? ['ControlLeft'] : null;
        L.push(m ? [t, m[0], '', a] : [t, null, base, a]);
        continue;
      }
      if (C.length === 1) L.push([t, C[0], '', a]);
      else C.forEach((c, i) => L.push([MULTI[a] ? MULTI[a][i] : t + ' ' + (i + 1), c, '', a]));
    }
    return L;
  };
  /* what a key did before it was given away, by name */ const doneBy = c => {
    for (const [s] of SITS) for (const [t, q] of keysOf(s)) if (q === c) return t;
    return '';
  };
  const sitRow = () => ({
    y: 'sel',
    n: 'Show the list for',
    k: 'sit',
    L: SITS,
    get: () => MENU.sit || 'foot',
    put: v => {
      MENU.sit = v;
    },
    loop: 1,
    again: 1,
    nc: 1,
    t: 'The same key can do different things on foot, at the wheel and in the air. Choose what you want to see.',
    pv: () => (MPAGES[MENU.p].id === 'pad' ? { y: 'pad', sit: MENU.sit || 'foot' } : { y: 'kbd', sit: MENU.sit || 'foot' }),
  });
  const keyRows = () => {
    const s = MENU.sit || 'foot',
      K = keysOf(s);
    return K.map(([t, c, base, a]) => {
      const now = c && keyOut(c),
        twin = c && K.find(q => q[1] && q !== undefined && q[0] !== t && keyOut(q[1]) === now),
        fix = !c || NOKEY.has(c);
      return {
        y: 'key',
        n: t,
        act: a,
        nc: 1,
        d: 0,
        ch: () => !!c && now !== c,
        off: () => fix,
        why: c ? 'This one is fixed: it must always work.' : 'The mouse does this, and so it stays.',
        pv: { y: 'kbd', sit: s, c: now },
        t: !fix
          ? 'Press Enter or click, then press the new key. If that key was taken, the two change places.'
          : c
            ? 'This one is fixed: it must always work.'
            : /click|mouse|wheel|drag/i.test(base)
              ? 'The mouse does this, and so it stays.'
              : 'These keys stay as they are.',
        more: () => (twin ? `<p class="nw">${esc(trf('The same key: {a}', { a: tr(twin[0]) }))}</p>` : ''),
        cap: () => {
          const w = MENU.wk === c + t;
          return `<button class="kc${w ? ' w' : ''}" tabindex="-1">${w ? esc(tr('Press a key')) : `<span>${c ? `<kbd>${esc(keyName(now))}</kbd>` : `<kbd>${esc(tr(base))}</kbd>`}${twin ? `<small>${esc(tr('also'))}: ${esc(tr(twin[0]))}</small>` : ''}</span>`}</button>`;
        },
        std: () => {
          if (c && now !== c) {
            bindKey(c, c);
            menuPage(MENU.p, true);
          }
        },
        go: () => {
          MENU.wk = c + t;
          menuFresh();
          KEYS_.wait = q => {
            MENU.wk = '';
            if (q && q !== now) {
              const o = doneBy(keyIn(q));
              bindKey(c, q);
              SND.ui(1);
              menuPage(MENU.p, true);
              menuSay(
                o
                  ? trf('{a} is now on {b}. {c} is now on {t}.', { a: tr(t), b: keyName(q), c: tr(o), t: keyName(now) })
                  : trf('{a} is now on {b}.', { a: tr(t), b: keyName(q) }),
              );
            } else menuPage(MENU.p, true);
          };
        },
      };
    });
  };
  page(
    'key',
    'Keyboard and mouse',
    'key',
    '',
    () => [
      H('Mouse'),
      bar('Speed when looking', 'sens', 0.3, 2.4, 0.1, 1, 'How far the view turns when you move the mouse.', {
        keep: 1,
        f: times,
        pv: live,
      }),
      bar('Speed when aiming', 'aims', 0.3, 1.5, 0.05, 1, 'The same while you hold the sight on something. Slower means a steadier hand.', {
        f: times,
        pv: live,
      }),
      sel(
        'Look up and down',
        'minv',
        [
          [0, 'Normal'],
          [1, 'Inverted'],
        ],
        0,
        'Inverted: pull the mouse towards you to look up, as in an aeroplane.',
        { pv: live },
      ),
      H('Keys'),
      {
        y: 'sel',
        n: 'Layout',
        L: [
          [0, 'Both hands'],
          [1, 'Left hand'],
          [2, 'Right hand'],
        ],
        d: 0,
        get: () => SET.hand | 0,
        put: v => handKeys(v),
        again: 1,
        t: () =>
          SET.hand
            ? 'Hit with {a}, aim with {b}. When you walk sideways the view turns along. Keys you had chosen yourself have gone back.'
            : 'Puts everything within reach of one hand; hitting and aiming get keys as well. Keys you have chosen yourself go back to the start.',
        fill: () => ({ a: keyName(HANDK[SET.hand || 1].hit), b: keyName(HANDK[SET.hand || 1].aim) }),
        pv: () => ({ y: 'kbd', sit: MENU.sit || 'foot' }),
      },
      sitRow(),
      ...keyRows(),
      go(
        'All keys as they were',
        'Reset',
        'Every key goes back to where it was in the beginning.',
        () => {
          handKeys(0);
          menuPage(MENU.p, true);
          menuSay(tr('All keys are back in their places.'));
        },
        { off: () => !Object.keys(KEYS_.k).length, why: 'No key has been changed.', pv: () => ({ y: 'kbd', sit: MENU.sit || 'foot' }) },
      ),
    ],
    {
      own: () => {
        let n = Object.keys(KEYS_.k).length ? 1 : 0;
        for (const k of ['sens', 'aims', 'minv']) if (SET[k] !== undefined && SET[k] !== (k === 'minv' ? 0 : 1)) n++;
        return n;
      },
    },
  );

  const padRows = () => {
    const s = MENU.sit || 'foot',
      L = sitList(s).filter(r => btnOf(r[1]) !== null && btnOf(r[1]) !== undefined);
    return L.map(([t, a]) => {
      const b = btnOf(a),
        num = typeof b === 'number',
        now = num ? padOut(b) : b,
        fix = !num || b === 9 || b === 17,
        twin = num && L.find(q => q[0] !== t && btnOf(q[1]) === b);
      return {
        y: 'key',
        n: t,
        act: a,
        nc: 1,
        d: 0,
        ch: () => num && now !== b,
        off: () => fix,
        why: 'This one is fixed: it must always work.',
        pv: { y: 'pad', sit: s, b: now },
        t: !fix
          ? 'Press {ok}, then press the new button. The two change places.'
          : num
            ? 'This one is fixed: it must always work.'
            : 'A stick does this. Above you can let the two sticks change places.',
        more: () => (twin ? `<p class="nw">${esc(trf('The same button: {a}', { a: tr(twin[0]) }))}</p>` : ''),
        cap: () => {
          const w = MENU.wk === 'p' + t;
          return `<button class="kc${w ? ' w' : ''}" tabindex="-1">${w ? esc(tr('Press a button')) : `<span>${btnIcon(b)}${twin ? `<small>${esc(tr('also'))}: ${esc(tr(twin[0]))}</small>` : ''}</span>`}</button>`;
        },
        std: () => {
          if (num && now !== b) {
            bindPad(b, b);
            menuPage(MENU.p, true);
          }
        },
        go: () => {
          if (!PAD.gp) {
            menuSay(noPad());
            return;
          }
          MENU.wk = 'p' + t;
          menuFresh();
          const w = q => {
            MENU.wk = '';
            if (q !== 9 && q !== 17 && q !== now) {
              bindPad(b, q);
              SND.ui(1);
              menuPage(MENU.p, true);
              menuSay(trf('{a} has a new button. The two have changed places.', { a: tr(t) }));
            } else menuPage(MENU.p, true);
          };
          w.free = 0;
          KEYS_.pw = w;
        },
      };
    });
  };
  const BARRED = 'This window does not let the game see controllers. Open the game file itself in Chrome or Edge, and yours works at once.',
    noPad = () => tr(PAD.barred ? BARRED : 'Connect a controller first');
  const padName = () => {
    if (PAD.barred && !PAD.gp) return tr('Not possible in this window');
    if (!PAD.gp) return tr('Not connected. Press any button on it.');
    const s = String(PAD.gp.id || '')
      .replace(/\s*\([^)]*\)\s*/g, ' ')
      .trim();
    return s.slice(0, 40) || tr('Connected');
  };
  page(
    'pad',
    'Controller',
    'pad',
    '',
    () => [
      PAD.barred && !PAD.gp && { h: 'Controller', note: BARRED },
      inf(
        'Controller',
        padName,
        PAD.barred && !PAD.gp
          ? BARRED
          : 'Buttons and sticks light up in the drawing when you move them. That way you see whether everything arrives.',
        { live: 1, pv: () => ({ y: 'pad', sit: MENU.sit || 'foot' }) },
      ),
      H('Sticks'),
      bar('Speed when looking', 'padlook', 0.4, 2, 0.1, 1, 'How fast the view turns when the stick is pushed all the way.', {
        f: times,
        pv: { y: 'pad', part: 'R' },
      }),
      sel(
        'Look up and down',
        'invert',
        [
          [0, 'Normal'],
          [1, 'Inverted'],
        ],
        0,
        'Inverted: pull the stick towards you to look up, as in an aeroplane.',
        {
          keep: 1,
          after: v => {
            PAD.invert = !!v;
            syncSettings();
          },
          pv: { y: 'pad', part: 'R' },
        },
      ),
      bar(
        'Dead zone',
        'dead',
        0.05,
        0.35,
        0.01,
        0.13,
        'How far a stick must move before it counts: the ring in the drawing. Raise it when the view creeps by itself.',
        { pv: { y: 'pad', part: 'D' } },
      ),
      sel(
        'Sticks',
        'sticks',
        [
          [0, 'Left walks, right looks'],
          [1, 'Right walks, left looks'],
        ],
        0,
        'Which thumb walks and which one looks.',
        { again: 1, pv: { y: 'pad', part: 'S' } },
      ),
      H('Buttons'),
      sw('Vibration', 'rumble', 1, 'The controller shakes with blows, crashes and bad roads.', {
        keep: 1,
        after: v => {
          PAD.rumble = !!v;
          syncSettings();
          rumble(0.6, 0.6, 160);
        },
        all: 1,
        pv: { y: 'pad', part: 'V' },
      }),
      bar('Strength of the vibration', 'rmb', 0.2, 1, 0.1, 1, 'How hard it shakes.', {
        off: () => !SET.rumble,
        why: 'Vibration is switched off.',
        after: () => rumble(0.7, 0.5, 180),
        pv: { y: 'pad', part: 'V' },
      }),
      go(
        'Try the vibration',
        'Try',
        'First the heavy motor on the left, then the light one on the right.',
        () => {
          if (!PAD.gp) {
            menuSay(noPad());
            return;
          }
          if (!SET.rumble) {
            menuSay(tr('Vibration is switched off.'));
            return;
          }
          PV.shake = 1.5;
          rumble(1, 0, 450);
          setTimeout(() => rumble(0, 1, 450), 650);
        },
        { pv: { y: 'pad', part: 'V' } },
      ),
      sel(
        'Button pictures',
        'icons',
        [
          ['auto', 'By itself'],
          ['ps', 'PlayStation'],
          ['xb', 'Xbox'],
        ],
        'auto',
        'Which signs stand for the buttons everywhere in the game.',
        {
          keep: 1,
          after: v => {
            setIcons(v);
            syncSettings();
            menuFoot();
          },
          again: 1,
          pv: { y: 'pad' },
        },
      ),
      sitRow(),
      ...padRows(),
      go(
        'All buttons as they were',
        'Reset',
        'Every button goes back to where it was in the beginning.',
        () => {
          KEYS_.p = {};
          SET.pads = undefined;
          saveSet();
          UI.redraw();
          paintControls();
          menuPage(MENU.p, true);
          menuSay(tr('All buttons are back in their places.'));
        },
        { off: () => !Object.keys(KEYS_.p).length, why: 'No button has been changed.', pv: { y: 'pad' } },
      ),
    ],
    {
      own: () => {
        let n = Object.keys(KEYS_.p).length ? 1 : 0;
        const D = { padlook: 1, invert: 0, dead: 0.13, sticks: 0, rumble: 1, rmb: 1, icons: 'auto' };
        for (const k in D) if (SET[k] !== undefined && SET[k] !== D[k]) n++;
        return n;
      },
    },
  );

  /* ---------- 6 camera ---------- */
  page('cam', 'Camera', 'cam', 'How you see the street', () => [
    bar(
      'Width of view',
      'fov',
      0.85,
      1.25,
      0.05,
      1,
      'Wide shows more on both sides and feels faster, narrow brings things closer. On a large screen near your eyes, wide is calmer.',
      { pv: ab('fov', 1, 'Standard', { alt: 1.25, aw: '125%' }) },
    ),
    bar(
      'Distance',
      'camd',
      0.7,
      1.5,
      0.05,
      1,
      'How far the camera stays behind you and your vehicle. While playing, {cam} changes between near, middle and far.',
      { f: times, pv: v => ({ y: 'behind', v }) },
    ),
    sel(
      'How it follows a vehicle',
      'lag',
      [
        [0, 'Loosely'],
        [1, 'Normal'],
        [2, 'Tightly'],
      ],
      1,
      'Loosely lets you feel the weight in a bend. Tightly stays glued to the car.',
      { pv: v => ({ y: 'behind', v: SET.camd ?? 1, lag: v }) },
    ),
    typeof FCAM !== 'undefined' &&
      sel(
        'Shoulder',
        'shl',
        [
          [-1, 'Left'],
          [1, 'Right'],
        ],
        1,
        'Over which shoulder you look when you walk. While playing, {side} changes it.',
        { get: () => (FCAM.want < 0 ? -1 : 1), pv: v => ({ y: 'behind', v: SET.camd ?? 1, shl: v }) },
      ),
    typeof FCAM !== 'undefined' &&
      sw(
        'Camera turns with you',
        'cauto',
        1,
        'On foot, when you let go of the mouse or the stick, the camera comes round behind you by itself. Off: it stays where you left it.',
        { pv: v => ({ y: 'corner', v }) },
      ),
    bar('Camera shake', 'shake', 0, 1, 0.1, 1, 'Blows, crashes and thunder move the picture. At 0% it stays calm.', { pv: live }),
    sw('Red edge when hurt', 'redhurt', 1, 'The edge of the picture turns red when you are hit and when your health is low.', {
      pv: v => ({
        y: 'ab',
        set: 'redhurt',
        a: 0,
        b: 1,
        la: 'Off',
        lb: 'On',
        z: 1,
        cy: 0.5,
        pre: u => {
          u.uHurt.value = SET.redhurt === 0 ? 0 : 0.7;
        },
      }),
    }),
  ]);

  /* ---------- 7 gameplay ---------- */
  const DAYS = [
    [0, 'The clock stands still'],
    [0.0333, '24 hours'],
    [0.267, '3 hours'],
    [0.5, '96 minutes'],
    [1, '48 minutes'],
    [2, '24 minutes'],
    [4, '12 minutes'],
  ];
  page('gam', 'Gameplay', 'gam', 'How the city treats you', () => [
    H('Driving and fighting'),
    sel(
      'Driving',
      'style',
      [
        [0, 'Easy'],
        [1, 'Balanced'],
        [2, 'True to life'],
      ],
      1,
      'Easy: the tyres hold and the car helps you out of every slide. True to life: less help, more weight, and a crash costs more.',
      { pv: v => ({ y: 'bend', v }) },
    ),
    sel(
      'Aim help',
      'aimh',
      [
        [0, 'Off'],
        [1, 'Normal'],
        [2, 'Strong'],
      ],
      1,
      'With a controller the sight settles on whoever is nearest to it.',
      { pv: live },
    ),
    sel(
      'What you can take',
      'hurt',
      [
        [0, 'A lot'],
        [1, 'Normal'],
        [2, 'Little'],
      ],
      1,
      'How much a blow, a bat or a bumper hurts you.',
      { pv: live },
    ),
    sw('Blood', 'blood', 1, 'Blood in fights and accidents, on the ground and on clothes.', {
      keep: 1,
      after: () => syncSettings(),
      pv: live,
    }),
    H('The city'),
    sel(
      'Police',
      'police',
      [
        [0, 'Easy-going'],
        [1, 'Normal'],
        [2, 'Strict'],
      ],
      1,
      'How quickly stars come, and how soon they are forgotten.',
      { pv: v => ({ y: 'stars', v }) },
    ),
    {
      y: 'sel',
      n: 'Time of day now',
      k: 'tod',
      L: [
        [3, 'Morning'],
        [4, 'Midday'],
        [0, 'Sunset'],
        [1, 'Dusk'],
        [2, 'Night'],
      ],
      get: () => todIndex,
      put: v => {
        setTOD(v);
        syncSettings();
        PV.again = 1;
      },
      nc: 1,
      loop: 1,
      slow: true,
      t: 'Sets the clock of the city. From there it goes on by itself.',
      pv: live,
    },
    sel(
      'Length of a day',
      'day',
      DAYS,
      1,
      'How long a day and a night in the city take. Sunset always gets a little more than its share.',
      { pv: live },
    ),
    sel(
      'Weather',
      'wx',
      [
        ['auto', 'As it comes'],
        ['clear', 'Clear'],
        ['cloudy', 'Cloudy'],
        ['drizzle', 'Drizzle'],
        ['rain', 'Rain'],
        ['storm', 'Storm'],
      ],
      'auto',
      'As it comes: sun, clouds and showers follow each other. Or keep one weather for as long as you like.',
      {
        loop: 1,
        slow: true,
        after: v => {
          const w = WXS[v];
          if (w && WX.set) {
            WX.set(w[2], w[1]);
            wxHold(v);
            try {
              updateWeather(0.016);
            } catch (e) {}
          }
          PV.again = 1;
        },
        all: 1,
        pv: live,
      },
    ),
    bar('How often it rains', 'showers', 0, 2, 0.1, 1, 'Below 100% the showers come less often, at 0% never.', {
      off: () => !!WXS[SET.wx],
      why: 'You have chosen one weather. Set it to "As it comes" first.',
      pv: live,
    }),
    ...(SETP.drop.pic || []).map(adopt).filter(Boolean),
    H('Help'),
    {
      y: 'sw',
      n: 'Help for the first steps',
      d: 1,
      get: () => (SET.help === 0 ? 0 : 1),
      put: v => setPut('help', v ? undefined : 0),
      t: 'One line at a time, when it is needed, and never twice.',
      pv: hud('hint', { help: 1 }),
    },
    go(
      'Show the first steps again',
      'Again',
      'All those lines come once more, as if you were new in the city.',
      () => {
        SET.helped = {};
        saveSet();
        menuFresh(true);
        menuSay(tr('They will come again when they are needed.'));
      },
      { off: () => !SET.helped || !Object.keys(SET.helped).length, why: 'None of them has been shown yet.', pv: hud('hint', { help: 1 }) },
    ),
  ]);

  /* ---------- 8 accessibility ---------- */
  page(
    'acc',
    'Accessibility',
    'acc',
    'Easier to see, to hear and to hold',
    () => [
      H('Reading'),
      sel(
        'Size of subtitles',
        'subs',
        [
          [0, 'Small'],
          [1, 'Medium'],
          [2, 'Large'],
          [3, 'Very large'],
        ],
        1,
        'What people say, at the foot of the screen.',
        { pv: { y: 'hud', sub: 1 } },
      ),
      sel(
        'Behind the subtitles',
        'subbg',
        [
          [0, 'Nothing'],
          [1, 'Shade'],
          [2, 'Black'],
        ],
        1,
        'A dark ground makes the words easier to read in front of a bright street.',
        { pv: { y: 'hud', sub: 1 } },
      ),
      bar('Size of the menus', 'txt', 0.9, 1.25, 0.05, 1, 'Words and rows in the settings, in the pause and in saved games.', {
        slow: true,
        again: 1,
        pv: live,
      }),
      sw('Strong contrast', 'hc', 0, 'White and yellow on black, without shades, everywhere on the screen.', { pv: hud() }),
      H('Seeing'),
      sw('Colours easy to tell apart', 'cb', 0, 'Blue and orange in place of green and red, on the map and for the six crews.', {
        pv: { y: 'cbc' },
      }),
      bar(
        'Flashes',
        'flash',
        0,
        1,
        0.05,
        () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.25 : 1),
        'Lightning, crackers and camera flashes. At 0% there are none.',
        { pv: live },
      ),
      bar('Camera shake', 'shake', 0, 1, 0.1, 1, 'Blows, crashes and thunder move the picture. At 0% it stays calm.', { pv: live }),
      sw(
        'Point in the middle',
        'mdot',
        0,
        'A small white point stays still in the middle of the screen while the city moves. Many people feel less ill with it.',
        { pv: live },
      ),
      go(
        'Calm picture',
        'Set',
        'Several rows in one go: no shaking, no speed blur, no drops on the lens, few flashes, a camera that never turns by itself, and the point in the middle.',
        () => {
          for (const [k, v] of [
            ['shake', 0],
            ['blur', 0],
            ['lens', 0],
            ['flash', 0.2],
            ['cauto', 0],
            ['mdot', 1],
          ])
            setPut(k, v);
          menuPage(MENU.p, true);
          menuNav();
          menuSay(tr('Set. Every one of them can still be changed.'));
        },
        {
          off: () => SET.shake === 0 && SET.blur === 0 && SET.lens === 0 && SET.cauto === 0 && SET.mdot === 1 && SET.flash <= 0.2,
          why: 'The picture is already calm.',
          pv: live,
        },
      ),
      H('Hearing'),
      SND.setCues && {
        y: 'sw',
        n: 'Sounds in writing',
        d: 0,
        get: () => (SND.cues ? 1 : 0),
        put: v => SND.setCues(v),
        t: 'Sirens, horns, thunder and a train coming are written on the screen, with the side they come from.',
        pv: { y: 'hud', cap: 1 },
      },
      sw('Same sound in both ears', 'mono', 0, 'For one good ear or a single earphone: nothing is heard on one side only.', {
        pv: { y: 'snd', id: 'all' },
      }),
      H('Hands'),
      sel(
        'Sprint',
        'sprint',
        [
          [0, 'Hold'],
          [1, 'Tap'],
        ],
        0,
        'Tap once to run and once more to stop, instead of holding the key.',
        { pv: () => (PAD.on ? { y: 'pad', b: padOut(0) } : { y: 'kbd', c: keyOut('ShiftLeft') }) },
      ),
      sel(
        'Aim',
        'aim',
        [
          [0, 'Hold'],
          [1, 'Tap'],
        ],
        0,
        'Tap once to raise the sight or your arms, and once more to lower them.',
        { pv: () => (PAD.on ? { y: 'pad', b: padOut(6) } : { y: 'kbd', c: 'M2' }) },
      ),
      sel(
        'Weapon wheel',
        'wheelt',
        [
          [0, 'Hold'],
          [1, 'Tap'],
        ],
        0,
        'Tap once to open the wheel and once more to take what you have chosen. The quick change to the last weapon stays on {swap}.',
        { pv: () => (PAD.on ? { y: 'pad', b: padOut(4) } : { y: 'kbd', c: keyOut('Tab') }) },
      ),
      sel(
        'Breaking free',
        'mash',
        [
          [0, 'Press quickly'],
          [1, 'One press'],
        ],
        0,
        'When an officer holds you or a net is over you: press again and again, or just once.',
        { pv: () => (PAD.on ? { y: 'pad', b: padOut(2) } : { y: 'kbd', c: keyOut('Space') }) },
      ),
      sel(
        'Skip a scene',
        'skipt',
        [
          [0, 'Hold'],
          [1, 'Tap'],
        ],
        0,
        'Hold the key until the ring is full, or tap it once.',
        { pv: () => (PAD.on ? { y: 'pad', b: padOut(0) } : { y: 'kbd', c: 'Enter' }) },
      ),
      {
        y: 'sel',
        n: 'Keys for one hand',
        L: [
          [0, 'Both hands'],
          [1, 'Left hand'],
          [2, 'Right hand'],
        ],
        d: 0,
        get: () => SET.hand | 0,
        put: v => handKeys(v),
        t: 'Puts everything within reach of one hand; hitting and aiming get keys as well. Keys you have chosen yourself go back to the start.',
        pv: { y: 'kbd', sit: 'foot' },
      },
      H('Time'),
      sel(
        'Speed of the game',
        'speed',
        [
          [0.7, '70%'],
          [0.85, '85%'],
          [1, 'Full'],
        ],
        1,
        'Everything moves more slowly, and you have more time for it.',
        { pv: live },
      ),
      sel(
        'Time in missions',
        'mtime',
        [
          [1, 'Normal'],
          [1.5, 'Half as much again'],
          [2, 'Twice as much'],
        ],
        1,
        'How long the clock of a mission gives you.',
        { pv: live },
      ),
    ],
    { drop: 'cmf' },
  );

  /* ---------- 9 language ---------- */
  const LG = [
    ['en', 'English'],
    ['hi', 'हिन्दी'],
    ['mr', 'मराठी'],
  ];
  page(
    'lng',
    'Language',
    'lng',
    '',
    () => [
      {
        y: 'sel',
        n: 'Language of the game',
        k: 'ui',
        raw: 1,
        L: LG,
        d: 'en',
        get: () => uiLang(),
        put: v => {
          setPut('ui', v === 'en' ? undefined : v);
          const b = document.querySelector('[data-w="lang:' + v + '"]');
          if (b) b.click();
          setTimeout(() => {
            if (MENU.on) {
              menuBuild();
              menuPage(MENU.p, true);
            }
          }, 0);
        },
        nc: 1,
        t: 'Menus, map, missions and hints. Subtitles change with it; below you can choose them apart.',
        pv: { y: 'sign' },
      },
      {
        y: 'sel',
        n: 'Subtitles',
        k: 'lang',
        raw: 1,
        L: LG,
        d: () => uiLang(),
        get: () => SET.lang || 'en',
        put: v => {
          const b = document.querySelector('[data-w="lang:' + v + '"]');
          if (b) b.click();
          else setPut('lang', v);
        },
        nc: 1,
        t: 'The language in which you read what people say.',
        pv: { y: 'hud', sub: 1 },
      },
    ],
    { drop: 'lng' },
  );

  /* ---------- 10 saved games and privacy ---------- */
  const room = () => {
      let n = 0;
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (/^(kaali-peeli|mumbai-dreams)/.test(k)) n += k.length + (localStorage.getItem(k) || '').length;
        }
      } catch (e) {
        return tr('The browser keeps nothing here');
      }
      return Math.max(1, Math.round(n / 512)) + ' KB';
    },
    last = () => {
      try {
        const p = GAME.on && SV.slot ? SV.place(SV.slot).best : SV.newest();
        return p ? SV.when(p.head.t) : tr('Not yet');
      } catch (e) {
        return tr('Not yet');
      }
    };
  const allStd = () =>
    SCR.ask(
      {
        h: 'Put all settings back to standard?',
        p: 'Picture, sound, keys, camera and play go back to the way the game was made. The language and your saved games stay as they are.',
        yes: 'Yes, all of them',
        no: 'No, keep them',
        danger: 1,
      },
      () => {
        const keep = {};
        for (const k of ['ui', 'lang', 'helped', 'mapoff']) if (SET[k] !== undefined) keep[k] = SET[k];
        const old = Object.keys(SET);
        for (const k of old) delete SET[k];
        Object.assign(SET, { hud: 0, icons: 'auto', rumble: 1, invert: 0, blood: 1, vol: 0.8, sens: 1 }, keep);
        KEYS_.k = {};
        KEYS_.p = {};
        saveSet();
        for (const k in SETDO)
          if (k !== 'ui')
            try {
              SETDO[k](SET[k]);
            } catch (e) {
              console.warn('back to standard: ' + k, e && e.message);
            }
        PAD.rumble = true;
        PAD.invert = false;
        setIcons('auto');
        if (SND.list) {
          for (const [id] of SND.list) SND.setBus(id, 1);
          SND.setCalm && SND.setCalm(0);
          SND.setCues && SND.setCues(0);
          SND.setWords && SND.setWords(1);
          SND.mixSave && SND.mixSave();
        }
        mus('auto', 1);
        mus('score', 1);
        gxLevel(2);
        keyLabels();
        layoutUI();
        syncSettings();
        UI.redraw();
        paintControls();
        menuPage(MENU.p, true);
        menuNav();
        menuSay(tr('All settings are as the game was made.'));
      },
    );
  page('sav', 'Saves and privacy', 'sav', 'Everything stays on this computer', () => [
    H('Saved games'),
    go(
      'Saved games',
      'Open',
      'Three places for three lives, each with the save before the last. There you can also write a save into a file, or bring one back.',
      () => SV.show(),
      { pv: { y: 'save' } },
    ),
    go(
      'Save now',
      'Save',
      'The game also saves by itself: after fares, missions and purchases, and every few minutes.',
      () => {
        const b = $('save');
        if (b) b.click();
        setTimeout(() => {
          if (MENU.on) {
            menuFresh(true);
            menuSay(($('svst') || {}).textContent || tr('Saved'));
          }
        }, 120);
      },
      { off: () => !GAME.on, why: 'Start driving first, then there is something to save.', pv: { y: 'save' } },
    ),
    inf('Last saved', last, 'The newest save of the life you are playing.', { live: 1, pv: { y: 'save' } }),
    inf(
      'Room in the browser',
      room,
      "So much this browser keeps for the game: saves, their small pictures and your settings. Clearing the browser's data removes it. A save file is safe from that.",
      { pv: { y: 'save' } },
    ),
    H('Privacy'),
    inf(
      'Internet',
      () => tr(window.PACKS ? 'Only this page' : 'Not used'),
      window.PACKS
        ? 'The city and its people come from this page itself, some of them while you play. Nothing is sent anywhere.'
        : 'The whole city is inside this one page. While you play it fetches nothing and sends nothing.',
      { pv: { y: 'home' } },
    ),
    inf('Account', () => tr('None'), 'The game asks for no name and no address, and it does not count what you do.', { pv: { y: 'home' } }),
    H('Settings'),
    go(
      'All settings back to standard',
      'Reset',
      'Picture, sound, keys, camera and play go back to the way the game was made. The language and your saved games stay as they are.',
      allStd,
      { red: 1, pv: live },
    ),
  ]);
  MENU.sits = SITS;
  MENU.keysOf = keysOf;
  MENU.sitList = sitList;
}
