/* the settings menu: every page, every row, by keys, by controller, by mouse; that old settings are read; that everything goes back.
   Runs in the interface bench: python3 .snap/mt.py build/t_menu.js   (or in the whole game with simx.js)   P=part[,part] picks */
module.exports = async ({ ev }) => {
  const want = (process.env.P || '').split(',').filter(Boolean),
    T = async (n, f, a) => {
      if (want.length && !want.includes(n)) return;
      let r;
      try {
        r = await ev(f, a);
      } catch (e) {
        console.log(
          'BAD  ' +
            n +
            ': ' +
            e.message +
            '  ' +
            String(e.stack)
              .split('\n')
              .filter(l => /^    at /.test(l))
              .slice(0, 4)
              .join(' <- ')
              .slice(0, 500),
        );
        await ev(() => {
          while (SCR.st.length) SCR.close();
        });
        return;
      }
      console.log(
        (r.bad && r.bad.length ? 'BAD  ' : 'ok   ') +
          n +
          ': ' +
          r.ok +
          (r.bad && r.bad.length ? '\n     ' + r.bad.slice(0, 14).join('\n     ') : ''),
      );
    };
  await ev(() => {
    window.K_ = window.kpress = (c, t = 'keydown') => {
      const e = new KeyboardEvent(t, { code: c, key: c.replace(/^Key/, '').toLowerCase(), bubbles: true, cancelable: true });
      document.body.dispatchEvent(e);
      return e;
    };
    window.tickm = (s = 0.1) => {
      let n = Math.ceil(s / 0.05);
      while (n-- > 0) {
        __tick(0.05);
        frame(0.05);
      }
    };
    window.row = n => {
      const i = mRows().findIndex(r => r.n === n);
      if (i < 0) throw new Error('no row ' + n);
      menuPick(i);
      return mRows()[i];
    };
    window.pg = id => menuPage(MPAGES.findIndex(p => p.id === id));
    window.shown = () => {
      const e = MENU.rows[MENU.i];
      return e.children[1].textContent.trim();
    };
  });
  /* every row of every page: it can be focused, explains itself, changes and goes back, and nothing is left behind in SET */
  await T('rows', () => {
    const bad = [],
      kinds = new Set();
    let n = 0,
      ch = 0;
    window.PVT = 1;
    SET.vol = 0.8;
    SET.sens = 1;
    openScreen('setm');
    const before = JSON.stringify(SET);
    for (let p = 0; p < MPAGES.length; p++) {
      menuPage(p);
      const N = mRows().length;
      for (let i = 0; i < N; i++) {
        if (!mRows()[i]) continue;
        const id = MPAGES[p].id + ' / ' + mRows()[i].n;
        try {
          menuPick(i);
          PV.err = '';
          PV.t = 0;
          PV.tick(0.5);
          PV.tick(0.05);
          let r = mRows()[i];
          n++;
          if (r.pv) kinds.add(PV.spec.y);
          if (PV.err) bad.push(id + ': picture: ' + PV.err);
          const t = typeof r.t === 'function' ? r.t() : r.t;
          if (!t && !r.raw_) bad.push(id + ': no explanation');
          if (['go', 'key', 'inf'].includes(r.y) || (r.off && r.off())) continue;
          const v0 = mNow(r);
          let ok = menuTurn(1) || menuTurn(-1);
          menuRest();
          if (!ok) {
            bad.push(id + ': does not change');
            continue;
          }
          r = mRows()[i];
          if (mSame(mNow(r), v0)) bad.push(id + ': changed but reads the same');
          ch++;
          if (r.d !== undefined) {
            menuStd();
            r = mRows()[i];
            if (!mSame(mNow(r), mStd(r))) bad.push(id + ': not back to standard, ' + mNow(r) + ' / ' + mStd(r));
            if (mCh(r)) bad.push(id + ': still marked');
          } else {
            r.put ? r.put(v0) : setPut(r.k, v0);
          }
        } catch (e) {
          bad.push(id + ': ' + e.message + ' ' + String(e.stack).split('\n')[1]);
        }
      }
    }
    if (SET.lang === 'en') delete SET.lang;
    const after = JSON.stringify(SET);
    if (after !== before) bad.push('left behind: ' + before + ' -> ' + after);
    SCR.back();
    return {
      ok:
        n +
        ' rows, ' +
        ch +
        ' changed and put back, ' +
        kinds.size +
        ' kinds of pictures (' +
        [...kinds].join(' ') +
        '), ' +
        PV.n +
        ' frames drawn for them',
      bad,
    };
  });
  await T('keys', () => {
    const bad = [],
      see = (c, t) => {
        if (!c) bad.push(t);
      };
    kpress('Escape');
    openScreen('setm');
    pg('gfx');
    see(SCR.nav, 'no way of moving');
    const a = MENU.p;
    kpress('KeyE');
    see(MENU.p === a + 1, 'E does not go to the next page');
    kpress('KeyQ');
    kpress('KeyQ');
    see(MENU.p === (a + MPAGES.length - 1) % MPAGES.length, 'Q does not go back over the first page');
    kpress('KeyE');
    kpress('ArrowDown');
    kpress('ArrowDown');
    see(MENU.i === 2, 'down: ' + MENU.i);
    kpress('ArrowRight');
    see(true);
    kpress('ArrowUp');
    see(MENU.i === 1, 'up: ' + MENU.i);
    kpress('ArrowLeft');
    see(MENU.side === 1, 'left on a button does not lead to the pages');
    kpress('ArrowDown');
    see(MENU.p === 1, 'down in the pages');
    kpress('ArrowRight');
    see(!MENU.side, 'right does not lead back');
    pg('dis');
    row('Brightness');
    kpress('ArrowRight');
    kpress('ArrowRight');
    see(Math.abs(SET.bright - 1.1) < 1e-6 && GUX.bri.value === SET.bright, 'brightness ' + SET.bright);
    see(shown() === '110%', 'shown ' + shown());
    see(MENU.rows[MENU.i].classList.contains('ch'), 'not marked as changed');
    kpress('KeyR');
    see(SET.bright === undefined && GUX.bri.value === 1, 'R does not bring the standard back');
    row('Less on the screen');
    kpress('Enter');
    see(SET.less === 1, 'Enter does not switch');
    kpress('Enter');
    see(!SET.less, 'Enter does not switch back');
    kpress('Escape');
    see(!MENU.on && !SCR.st.length, 'Esc does not close');
    return { ok: 'pages, rows, values, standard, back', bad };
  });
  await T('pad', () => {
    const bad = [],
      see = (c, t) => {
        if (!c) bad.push(t);
      };
    const G = (window.FAKEPAD = {
        id: 'DualSense Wireless Controller (054c)',
        mapping: 'standard',
        connected: true,
        buttons: new Array(18).fill(0),
        axes: [0, 0, 0, 0],
      }),
      press = (i, s = 0.05) => {
        G.buttons[i] = 1;
        tickm(s);
        G.buttons[i] = 0;
        tickm(0.05);
      };
    openScreen('setm');
    pg('gfx');
    tickm(0.1);
    press(13);
    see(PAD.on, 'pad not seen');
    see(MENU.i === 1, 'down: ' + MENU.i);
    press(5);
    see(MENU.p === 1, 'R1: ' + MENU.p);
    press(4);
    press(4);
    see(MENU.p === MPAGES.length - 1, 'L1: ' + MENU.p);
    press(5);
    pg('dis');
    row('Contrast');
    press(15);
    see(SET.con === 0.05, 'right ' + SET.con);
    G.buttons[15] = 1;
    tickm(1.2);
    G.buttons[15] = 0;
    tickm(0.05);
    see(SET.con > 0.3, 'held: ' + SET.con);
    press(2);
    see(SET.con === undefined, 'square: ' + SET.con);
    G.axes[1] = 1;
    tickm(1);
    G.axes[1] = 0;
    tickm(0.1);
    see(MENU.i > 3, 'stick down: ' + MENU.i);
    see(/svg|pk/.test(MENU.el.ft.innerHTML), 'the foot shows keys');
    press(1);
    see(!MENU.on, 'circle does not close');
    window.FAKEPAD = null;
    PAD.gp = null;
    setDevice(false);
    return { ok: 'buttons, held, stick, standard, back', bad };
  });
  await T('mouse', () => {
    const bad = [],
      see = (c, t) => {
        if (!c) bad.push(t);
      };
    openScreen('setm');
    pg('gfx');
    const root = MENU.el.root,
      fire = (e, type, o = {}) => {
        const ev = new Event(type, Object.assign({ bubbles: true }, o));
        ev.target = null;
        Object.assign(ev, o);
        e.dispatchEvent(ev);
      };
    const R = MENU.rows;
    MENU.mouse = true;
    fire(R[5].children[0], 'pointermove', { movementX: 5, movementY: 5 });
    see(MENU.i === 5, 'hover: ' + MENU.i);
    const s = mRows().findIndex(r => r.n === 'Frame limit'),
      e = MENU.rows[s].querySelectorAll('.ar')[1];
    fire(e, 'click');
    see(SET.cap === 30, 'arrow: ' + SET.cap);
    fire(MENU.rows[s].querySelectorAll('.ar')[0], 'click');
    see(!SET.cap, 'arrow back: ' + SET.cap);
    const b = mRows().findIndex(r => r.n === 'Sharpening'),
      rd = MENU.rows[b].querySelector('.rd');
    rd.getBoundingClientRect = () => ({ left: 100, width: 200 });
    fire(rd, 'pointerdown', { button: 0, clientX: 200, pointerId: 1 });
    see(Math.abs((SET.shp || 0) - 0.5) < 0.011, 'slider: ' + SET.shp);
    fire(root, 'pointerup');
    kpress('KeyR');
    const n = MENU.el.nav.children[3];
    fire(n.children[1], 'click');
    see(MENU.p === 3, 'page by click: ' + MENU.p);
    fire(MENU.el.x, 'click');
    see(!MENU.on, 'Back button');
    return { ok: 'hover, arrows, slider, pages, back', bad };
  });
  await T('old', () => {
    /* what somebody has had for weeks */ const bad = [],
      see = (c, t) => {
        if (!c) bad.push(t);
      },
      old = {
        vol: 0.55,
        sens: 1.4,
        hud: 1,
        icons: 'ps',
        rumble: 0,
        invert: 1,
        blood: 0,
        bright: 1.15,
        fov: 1.1,
        crowd: 1.4,
        traffic: 0.5,
        fps: 1,
        padlook: 1.3,
        dead: 0.2,
        sticks: 1,
        sprint: 1,
        aim: 1,
        shake: 0.4,
        flash: 0.2,
        blur: 0,
        lens: 0,
        redhurt: 0,
        speed: 0.85,
        subs: 2,
        subbg: 2,
        uis: 1.15,
        hc: 1,
        cb: 1,
        guide: 3,
        north: 1,
        less: 1,
        help: 0,
        ui: 'mr',
        lang: 'mr',
        voice: 0,
        keys: { KeyG: 'KeyE', KeyE: 'KeyG' },
        mapoff: ['tea'],
        helped: { a: 1 },
      },
      keep = JSON.stringify(SET);
    for (const k of Object.keys(SET)) delete SET[k];
    localStorage.setItem('kaali-peeli.set', JSON.stringify(old));
    loadSettings();
    for (const k in SETDO) if (SET[k] !== undefined) SETDO[k](SET[k]);
    openScreen('setm');
    const L = {};
    for (let p = 0; p < MPAGES.length; p++) {
      menuPage(p);
      for (const r of mRows()) if (r.k) L[r.k] = mNow(r);
    }
    for (const k in old) {
      if (['keys', 'mapoff', 'helped', 'ui', 'help'].includes(k)) continue;
      if (!(k in L)) bad.push('no row shows ' + k);
      else if (!mSame(L[k], old[k])) bad.push(k + ': kept ' + old[k] + ', shown ' + L[k]);
    }
    see(uiLang() === 'mr', 'language ' + uiLang());
    see(keyIn('KeyG') === 'KeyE', 'keys lost');
    see(CONFIG.crowd.value === 1.4 && CONFIG.traffic.value === 0.5, 'crowd or traffic not applied');
    see(GUX.bri.value === 1.15, 'brightness not applied');
    see(
      JSON.stringify(JSON.parse(localStorage.getItem('kaali-peeli.set'))) === JSON.stringify(old),
      'opening the menu has written something: ' + localStorage.getItem('kaali-peeli.set'),
    );
    SCR.back();
    for (const k of Object.keys(SET)) delete SET[k];
    Object.assign(SET, JSON.parse(keep));
    KEYS_.k = {};
    for (const k in SETDO)
      try {
        SETDO[k](SET[k]);
      } catch (e) {
        bad.push('undo ' + k + ' ' + e.message);
      }
    saveSet();
    return { ok: Object.keys(old).length + ' old values read, shown and left as they were', bad };
  });
  await T('gx', () => {
    const bad = [],
      see = (c, t) => {
        if (!c) bad.push(t);
      };
    gxLevel(2);
    see(Q.shadow === 4096 && Q.msaa === 4 && Q.ao === 1, 'High: ' + [Q.shadow, Q.msaa, Q.ao]);
    gxSet('shd', 3);
    see(Q.shadow === 8192 && gxAny(), 'shadow alone');
    gxSet('rfl', 0);
    see(Q.reflect === 0 && !reflectRT, 'no mirror');
    see(JSON.stringify(SET.gx) === '{"shd":3,"rfl":0}', JSON.stringify(SET.gx));
    setQuality(1, true);
    see(Q.shadow === 8192 && Q.reflect === 0 && Q.msaa === 4, 'his own values stay when the preset falls: ' + [Q.shadow, Q.reflect]);
    openScreen('setm');
    pg('gfx');
    see(mNow(row('Preset')) === -1, 'not called his own');
    gxSet('shd', 1);
    see(!gxOwn('shd'), "the preset's own value still counts as his");
    gxLevel(3);
    see(Q.shadow === 8192 && Q.reflect === 1 && !SET.gx, 'Ultra: ' + [Q.shadow, Q.reflect]);
    gxSet('rooms', 0);
    see(
      ROOM.N.every(n => n === 0),
      'rooms ' + ROOM.N,
    );
    gxSet('rooms', undefined);
    see(ROOM.N[3] === 16, 'rooms back ' + ROOM.N);
    gxSet('far', 0);
    see(STREAM.near.R[2] < 140, 'near ' + STREAM.near.R);
    gxSet('far', undefined);
    see(STREAM.near.R[2] === 215, 'near back ' + STREAM.near.R);
    gxLevel(2);
    SCR.back();
    return { ok: 'presets and own values', bad };
  });
  await T('bind', () => {
    const bad = [],
      see = (c, t) => {
        if (!c) bad.push(t);
      };
    openScreen('setm');
    pg('key');
    MENU.sit = 'drive';
    menuPage(MENU.p, true);
    row('Horn');
    kpress('Enter');
    see(KEYS_.wait, 'does not wait');
    see(/Press a key/.test(shown()), shown());
    kpress('KeyG');
    see(keyIn('KeyG') === 'KeyH' && keyIn('KeyH') === 'KeyG', 'not exchanged');
    see(/Horn is now on G/.test(MENU.say), 'says: ' + MENU.say);
    see(shown().startsWith('G'), 'shows ' + shown());
    kpress('KeyR');
    see(keyIn('KeyG') === 'KeyG', 'standard: ' + JSON.stringify(KEYS_.k));
    row('Horn');
    kpress('Enter');
    kpress('Escape');
    see(MENU.on && !KEYS_.wait && keyIn('KeyG') === 'KeyG', 'Esc while waiting');
    row('Horn');
    kpress('Enter');
    menuPick(MENU.i + 1);
    see(!KEYS_.wait && !/Press a key/.test(MENU.rows[MENU.i - 1].textContent), 'still waits on another row');
    MENU.sit = 'fight';
    menuPage(MENU.p, true);
    const f = row('Put down');
    see(/Grab/.test(f.more()), 'two things on one key are not told: ' + f.more());
    row('Layout');
    kpress('ArrowRight');
    see(SET.hand === 1 && keyIn('KeyZ') === 'KeyM' && SET.sprint === 1, 'left hand');
    kpress('ArrowRight');
    see(SET.hand === 2 && keyIn('KeyI') === 'KeyW', 'right hand');
    kpress('KeyR');
    see(!SET.hand && !Object.keys(KEYS_.k).length, 'both hands again');
    see(!SET.sprint, 'tap to sprint is left');
    MENU.sit = undefined;
    SCR.back();
    return { ok: 'keys changed, told, put back, one hand', bad };
  });
  await T('std', () => {
    const bad = [],
      see = (c, t) => {
        if (!c) bad.push(t);
      };
    openScreen('setm');
    pg('dis');
    setPut('uis', 1.3);
    setPut('safe', 6);
    setPut('hudoff', ['clock']);
    menuPage(MENU.p, true);
    see(pageOwn(MPAGES[MENU.p]) === 3, 'counted ' + pageOwn(MPAGES[MENU.p]));
    row('This page back to standard');
    kpress('Enter');
    see(SET.uis === undefined && SET.safe === undefined && SET.hudoff === undefined, JSON.stringify(SET));
    see(!document.body.dataset.off, 'a part is still hidden');
    pg('sav');
    SET.subs = 3;
    SET.ui = 'hi';
    SET.lang = 'hi';
    saveSet();
    row('All settings back to standard');
    kpress('Enter');
    see($('ask').classList.contains('on'), 'no question');
    see(MENU.on, 'closed');
    $('askyes').click();
    see(SET.subs === undefined && SET.ui === 'hi' && SET.vol === 0.8, JSON.stringify(SET));
    see(!$('ask').classList.contains('on') && MENU.on, 'not back in the menu');
    delete SET.ui;
    delete SET.lang;
    saveSet();
    SETDO.ui();
    SCR.back();
    return { ok: 'a page, and everything', bad };
  });
  await T('drive', () => {
    const bad = [],
      see = (c, t) => {
        if (!c) bad.push(t);
      };
    window.PVT = 1;
    const run = (hz, max = 60) => {
      let s = 0;
      TRIAL.start();
      while (TRIAL.on && s < max) {
        __tick(1 / hz);
        frame(1 / hz);
        s += 1 / hz;
      }
      return s;
    };
    gxLevel(2);
    SET.gx = { shd: 1 };
    gxPreset();
    openScreen('setm');
    pg('gfx');
    row('Test drive');
    let s = run(60);
    see(!TRIAL.on && TRIAL.res && TRIAL.res.best === 3, 'fast card: ' + JSON.stringify(TRIAL.res));
    see(TRIAL.res.L[0] === undefined && TRIAL.res.L.filter(Boolean).length === 2, 'tried more than it had to');
    see(
      Q.level === 2 && SET.gx && SET.gx.shd === 1 && Q.shadow === 2048,
      'his own values are not back: ' + [Q.level, Q.shadow, JSON.stringify(SET.gx)],
    );
    see(/Suggested: Ultra/.test(MENU.say), 'says ' + MENU.say);
    see(mRows()[MENU.i].n === 'Take the suggestion', 'focus on ' + mRows()[MENU.i].n);
    const t1 = s;
    K_('Enter');
    see(Q.level === 3 && !SET.gx, 'not taken over: ' + Q.level);
    s = run(20);
    see(TRIAL.res.best === 0 && TRIAL.res.slow, 'slow card: ' + JSON.stringify(TRIAL.res));
    see(s < 45, 'took ' + s);
    K_('Enter');
    see(Q.level === 0 && SET.rs === 0.75, 'slow taken over: ' + [Q.level, SET.rs]);
    delete SET.rs;
    gxLevel(2);
    saveSet();
    TRIAL.start();
    for (let i = 0; i < 40; i++) {
      __tick(1 / 60);
      frame(1 / 60);
    }
    K_('Escape');
    see(!TRIAL.on && MENU.on && /stopped/.test(MENU.say), 'Esc: ' + MENU.say);
    see(!TRIAL.res && Q.level === 2, 'after stopping');
    TRIAL.was = { y: 0 };
    for (const u of [0, 0.5, 1]) TRIAL.cam(u);
    see(Number.isFinite(camera.position.x), 'camera ' + camera.position.x);
    SCR.back();
    return { ok: 'fast ' + t1.toFixed(0) + ' s, slow ' + s.toFixed(0) + ' s, taken over, stopped', bad };
  });
  await T('lead', () => {
    /* the three things the lead asked for on 29 December, 08:33 */ const bad = [],
      see = (c, t) => {
        if (!c) bad.push(t);
      };
    openScreen('setm');
    pg('gfx');
    frame(0.05);
    see(/ × .*High/.test(MENU.el.ts.textContent), 'line: ' + MENU.el.ts.textContent);
    /* how long loading took, for the lead's photos (19x) */ {
      const W = WARM.log.splice(0),
        E = WARM.end;
      WARM.log.push(['Waking up the city', 500], ['Ready', 9000]);
      WARM.end = 9500;
      menuPage(MENU.p, true);
      const s = MENU.el.t2.textContent;
      see(/^Loaded in 10 s: Waking up the city 8\.5, Ready 0\.5/.test(s), 'loading times: ' + s.slice(0, 160));
      pg('snd');
      see(!MENU.el.t2.textContent, 'loading times on another page');
      pg('gfx');
      WARM.log.splice(0);
      WARM.log.push(...W);
      WARM.end = E;
    }
    PAD.barred = true;
    pg('pad');
    const n = MENU.el.ls.querySelector('.nt');
    see(n && /Chrome or Edge/.test(n.textContent), 'no word about the window');
    see(/Not possible/.test(shown()), 'shows ' + shown());
    row('Try the vibration');
    K_('Enter');
    see(/Chrome or Edge/.test(MENU.say), 'says ' + MENU.say);
    PAD.barred = false;
    menuPage(MENU.p, true);
    see(!MENU.el.ls.querySelector('.nt'), 'the note stays');
    pg('snd');
    row('Radio starts with the ride');
    const a = MUSIC.auto;
    K_('Enter');
    see(MUSIC.auto === (a ? 0 : 1) && JSON.parse(localStorage.getItem('mumbai-dreams.music')).auto === MUSIC.auto, 'radio switch');
    K_('Enter');
    row('Music while you walk');
    K_('Enter');
    see(MUSIC.score === 0, 'walking music');
    K_('KeyR');
    see(MUSIC.score === 1, 'walking music back');
    SET.gx = { shd: 3 };
    SET.rs = 1.4;
    let said = 0;
    const se = showError;
    showError = () => {
      said++;
    };
    graphicsLost();
    showError = se;
    see(!SET.gx && SET.rs === undefined, 'heavy values would come back after the card gave up');
    see(said, "the lead's own part did not run");
    SCR.back();
    return { ok: 'graphics line, controllers barred, music switches, card lost', bad };
  });
  await T('title', () => {
    const bad = [],
      see = (c, t) => {
        if (!c) bad.push(t);
      };
    if (GAME.on) return { ok: 'a game is running, not looked at', bad };
    ATTRACT.on = true;
    openScreen('setm');
    for (const t0 of [0.2, 6, 12.7, 13.1]) {
      ATTRACT.t = t0;
      frame(0.05);
      const p = camera.position.clone();
      tickm(1);
      see(p.distanceTo(camera.position) < 1e-6, 'the camera goes on from second ' + t0);
      see(finalPass.uniforms.uFade.value === 0, 'dark at second ' + t0);
    }
    K_('Escape');
    const q = camera.position.clone();
    tickm(0.5);
    see(q.distanceTo(camera.position) > 0.001, 'the camera does not go on afterwards');
    return { ok: 'the camera of the title stands still meanwhile', bad };
  });
  await T('cam', () => {
    const bad = [],
      see = (c, t) => {
        if (!c) bad.push(t);
      };
    openScreen('setm');
    pg('cam');
    const r = row('Camera turns with you');
    see(FCAM.auto !== 0, 'off from the start');
    mSet_(r, 0);
    see(FCAM.auto === 0 && SET.cauto === 0, 'off is not off: ' + FCAM.auto);
    see(PV.spec.y === 'corner', 'no drawing');
    mSet_(r, 1);
    see(FCAM.auto === 1 && SET.cauto === undefined, 'on again: ' + FCAM.auto + ' ' + SET.cauto);
    /* corner shade switched back on after a fire has burnt down (16i stops the copy of the depth then) */ const c0 = composer,
      a0 = aoPass,
      D = { depthTexture: {}, resolveDepthBuffer: false },
      go = on => {
        D.resolveDepthBuffer = false;
        composer = { renderTarget2: D };
        aoPass = { enabled: on };
        depthFor();
        return D.resolveDepthBuffer;
      };
    let x, y;
    try {
      x = go(true);
      y = go(false);
    } finally {
      composer = c0;
      aoPass = a0;
    }
    see(x === true, 'the shade reads an old depth');
    see(y === false, 'the depth is copied for nobody');
    pg('dis');
    const f = row('Full screen'),
      side = MENU.el.side.textContent;
    see(!/\{k\}/.test(side), 'the key is missing in: ' + side.slice(0, 120));
    see(/F11|Cmd/.test(side), 'no key named');
    K_('Escape');
    return { ok: 'the camera that comes round by itself, the depth for the corner shade, the key for the full screen', bad };
  });
  /* what the lines for hands, eyes and ears really do */
  await T('acc', () => {
    const bad = [],
      see = (c, t) => {
        if (!c) bad.push(t);
      };
    if (!GAME.on) startGame(false);
    if (GAME.paused) pauseGame(false);
    if (window.step) step(0.2);
    const P0 = PL.person.st;
    /* one press against the officer and the net */ const freeUp = () => {
        for (const f of HOOK.key) if (f('Space')) return true;
        return false;
      },
      sh = shake,
      wh = SND.whoosh,
      pu = SND.punch;
    shake = () => {};
    SND.whoosh = SND.punch = () => {};
    LAW.struggle = 0;
    WANTED.arrest = 0.9;
    freeUp();
    see(WANTED.arrest > 0.5, 'one press is enough without the setting');
    setPut('mash', 1);
    LAW.struggle = 0;
    WANTED.arrest = 0.9;
    freeUp();
    see(WANTED.arrest === 0, 'still held: ' + WANTED.arrest);
    PL.net = 3;
    freeUp();
    see(PL.net <= 0, 'still under the net: ' + PL.net);
    PL.net = 0;
    setPut('mash', undefined);
    shake = sh;
    SND.whoosh = wh;
    SND.punch = pu;
    /* the wheel */ const inp = (tab, n) => {
      KEY.Tab = tab;
      for (let i = 0; i < n; i++) {
        WHL.raw = 0.05;
        readInput(0.05);
      }
    };
    const free = PL.on || PL.sea || PL.dead;
    see(!free, 'he is not on foot');
    inp(true, 4);
    see(WHL.on, 'holding does not open the wheel');
    inp(false, 2);
    see(!WHL.on, 'letting go does not close it');
    setPut('wheelt', 1);
    inp(true, 1);
    inp(false, 6);
    see(WHL.on, 'one press does not open the wheel');
    see(KEY.Tab === false, 'the key is left pressed');
    inp(true, 1);
    inp(false, 2);
    see(!WHL.on, 'the second press does not close it');
    setPut('wheelt', undefined);
    inp(false, 1);
    /* a film */ const S = CINE.S,
      h = CINE.hold;
    CINE.S = { ph: 1, things: [] };
    CINE.hold = 0.02;
    setPut('skipt', 1);
    for (const f of HOOK.draw) if (/skipt/.test(f.toString())) f(0.016);
    see(CINE.hold === 1, 'one press does not skip the film: ' + CINE.hold);
    CINE.S = S;
    CINE.hold = h;
    setPut('skipt', undefined);
    /* both ears */ const N = SND.N,
      ok = SND.ok,
      m = { channelCount: 2, channelCountMode: 'max' };
    let made = true;
    try {
      SND.N = { master: m };
      SND.ok = true;
      made = SND.N && SND.N.master === m;
    } catch (e) {
      made = false;
    }
    if (made) {
      setPut('mono', 1);
      see(m.channelCount === 1 && m.channelCountMode === 'explicit', 'still two channels');
      setPut('mono', undefined);
      see(m.channelCount === 2 && m.channelCountMode === 'max', 'does not go back');
    }
    SND.N = N;
    SND.ok = ok;
    /* all at once, and back */ pauseGame(true);
    openScreen('setm');
    pg('acc');
    row('Calm picture');
    K_('Enter');
    tickm(0.1);
    see(
      SET.shake === 0 &&
        SET.mdot === 1 &&
        SET.cauto === 0 &&
        CONFIG.flashes.value <= 0.2 &&
        FCAM.auto === 0 &&
        document.body.classList.contains('mdot_'),
      'calm: ' + JSON.stringify([SET.shake, SET.mdot, SET.cauto, CONFIG.flashes.value, FCAM.auto]),
    );
    see($('mdot') && $('mdot').closest('#hud'), 'no point');
    see(/still be changed/.test(MENU.say), 'says ' + MENU.say);
    for (const k of ['shake', 'blur', 'lens', 'flash', 'cauto', 'mdot']) {
      delete SET[k];
      if (SETDO[k]) SETDO[k](undefined);
    }
    saveSet();
    see(FCAM.auto === 1 && !document.body.classList.contains('mdot_'), 'does not go back');
    K_('Escape');
    pauseGame(false);
    return { ok: 'breaking free' + (made ? ', both ears' : '') + ', wheel, film, calm picture', bad };
  });
  await T('door', () => {
    const bad = [],
      see = (c, t) => {
        if (!c) bad.push(t);
      };
    if (GAME.on) return { ok: 'a game is running, not looked at', bad };
    openSettings('snd');
    see(MENU.on && MPAGES[MENU.p].id === 'snd', 'from the title');
    K_('Escape');
    see(
      !MENU.on && !SCR.st.length && UI.el.title.classList.contains('on') && !UI.el.title.classList.contains('under'),
      'not back on the title',
    );
    openSettings();
    see(MPAGES[MENU.p].id === 'snd', 'the last page is forgotten');
    $('setm');
    K_('Escape');
    for (const id of ['start', 'cont', 'load', 'title', 'setm']) see($(id), 'the page has no #' + id + ' any more');
    return { ok: 'openSettings() from the title and back, the names others use are there', bad };
  });
  await T('clock', () => {
    const bad = [],
      st = setTOD,
      sh = setHour,
      H = [];
    setHour = h => {
      H.push(h);
      DAY.h = h;
    };
    setTOD = i => setHour(TOD[i].hour);
    DAY.h = 16.33;
    const l = Q.level;
    const f0 = resize;
    setQuality(1, true);
    if (!H.length) bad.push('the sky was not lit again');
    if (H.some(h => Math.abs(h - 16.33) > 0.001)) bad.push('the clock jumped to ' + H);
    if (Math.abs(DAY.h - 16.33) > 0.001) bad.push('now ' + DAY.h);
    setQuality(l, true);
    setTOD = st;
    setHour = sh;
    return { ok: 'a new preset leaves the hour of the city alone', bad };
  });
  await T('pause', () => {
    const bad = [],
      see = (c, t) => {
        if (!c) bad.push(t);
      };
    window.PVT = 1;
    if (!GAME.on) startGame(false);
    if (window.step) step(0.2);
    pauseGame(true);
    const cam0 = camera.position.clone();
    openScreen('setm');
    const a = PV.n;
    tickm(0.1);
    see(PV.n === a + 1, 'pictures on opening: ' + (PV.n - a));
    tickm(2);
    see(PV.n === a + 1, 'draws although nothing changes: ' + (PV.n - a));
    see($('pause').classList.contains('under') && !$('setm').classList.contains('under'), 'the pause menu shines through');
    pg('dis');
    row('Brightness');
    const b = PV.n;
    K_('ArrowRight');
    tickm(0.1);
    see(PV.n === b + 1, 'a changed value draws ' + (PV.n - b) + ' times');
    K_('KeyR');
    pg('gfx');
    row('Shadows');
    const c = PV.n;
    for (let i = 0; i < 6; i++) {
      K_('ArrowDown');
      tickm(0.05);
    }
    see(PV.n - c <= 1, 'running through the rows draws ' + (PV.n - c));
    row('Shadows');
    tickm(1);
    const sh = Q.shadow;
    see(PV.n > c && sh === GXT.shd.v[gxOf('shd')], 'after comparing the shadows are ' + sh);
    row('Test drive');
    K_('Enter');
    see(TRIAL.on, 'no ride in a running game');
    let s = 0;
    while (TRIAL.on && s < 60) {
      __tick(1 / 60);
      frame(1 / 60);
      s += 1 / 60;
    }
    see(TRIAL.res && !TRIAL.on, 'the ride does not end');
    see(camera.position.distanceTo(cam0) < 0.01, 'the camera has not come back');
    see(GAME.paused && GAME.on, 'the pause is over');
    TRIAL.res = null;
    K_('Escape');
    see(!MENU.on && GAME.paused && !SCR.st.length, 'Esc leads somewhere else');
    see(!$('pause').classList.contains('under'), 'the pause menu stays hidden');
    pauseGame(false);
    return { ok: 'one picture on opening, one for each change, ride of ' + s.toFixed(0) + ' s inside a game', bad };
  });
};
