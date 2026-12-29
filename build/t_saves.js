/* saves in every state one can think of: new, old, damaged, cut short, from the future, no room, switched off, another window, three lives, in and out of a file.
   node build/simx.js build/t_saves.js            ONLY=old,damage,... picks some */
module.exports = async ({ ev }) => {
  await ev(require('./auto.js'));
  await ev(() => {
    window.SAVE_ = () => SV.auto('auto');
  });
  let pass = 0,
    fail = 0;
  const only = (process.env.ONLY || '').split(',').filter(Boolean),
    want = n => !only.length || only.includes(n);
  const ok = (n, v, d = '') => {
    v ? pass++ : fail++;
    console.log((v ? 'PASS  ' : 'FAIL  ') + n + (d !== '' ? '   ' + d : ''));
  };
  await ev(() => {
    window.LS = localStorage.all();
    window.fresh = o => {
      for (const k in LS) delete LS[k];
      Object.assign(LS, o || {});
      localStorage.cap = Infinity;
      localStorage.off = false;
      BOX.mem.clear();
      BOX.mode = 'ok';
      if (GAME.on) {
        SV.clear();
        applySave({ v: 2, money: 340, m: 0, x: {} });
        GAME.on = false;
      }
      GAME.paused = false;
      SCR.shut();
      SV.slot = 0;
      SV.ready = false;
      SV.pick = SV.hand = SV.leg = null;
      SV.bad = [];
      SV.told = {};
      SV.want = 0;
      SV.carry = {};
      SV.lost = {};
      SV.due = '';
    };
    /* the page is opened again: storage stays, everything in memory is as after loading */ window.reopen = () => {
      const s = Object.assign({}, LS);
      const c = localStorage.cap,
        o = localStorage.off;
      fresh(s);
      localStorage.cap = c;
      localStorage.off = o;
      return loadGame();
    };
    window.V1 = {
      v: 1,
      money: 7431,
      m: 3,
      bat: true,
      own: [0, 0, 0, 0, 0, 0],
      fares: 11,
      best: 401.5,
      done: false,
      tod: 1,
      x: {
        clock: 18.61,
        khata: {
          v: 1,
          n: 9,
          log: [{ n: 9, t: '6:30 pm', w: 'Taxi fare', p: 210, c: 2, b: 7431 }],
          once: { sold3: 1 },
          r: 31,
          jobs: { tiffin: 2 },
        },
        life: {
          own: { umb: [0.01, 0.01, 0.02], w_canvas: 1, torch: 1 },
          bag: { biscuit: 3, saree: 1, notathing: 4 },
          look: { top: 'kurta', head: 'cap', shoes: 'canvas', beard: 2, eyes: 'aviator' },
          st: { city: 2 },
          sp: 1890,
          me: 6,
          gi: { meera: 60 },
          met: { 5: 2 },
          seen: {},
        },
        phone: {
          msg: [{ who: 'Aai', txt: 'Did you eat?', at: '6 pm', read: true }],
          seen: { m1: 1, m2: 1 },
          km: 14200,
          wm: 3100,
          top: 3,
          oops: 1,
        },
        arms: { a: { gulel: 22, rocket: 1, ladi: 2, sutli: 0, dhuaan: 1, balloon: 9, gulal: 4 }, c: 'gulel' },
        jobs: ['Bohni', 'Hafta', 'Dabba Express'],
      },
    };
    window.sees = () => ({
      money: PL.money,
      m: GAME.mission,
      bat: PL.hasBat,
      own: TURF.map(t => +t.own).join(''),
      fares: GAME.stats.fares,
      best: RACE.best,
      bag: JSON.stringify(LIFE.bag),
      top: LIFE.look.top,
      shoes: LIFE.look.shoes,
      msg: PHONE.msg.length,
      km: PHONE.km,
      once: KHATA.once.sold3,
      rank: CAREER.p,
      gulel: WPN.ammo.gulel,
      jobs: [...JOBS.done].length,
      slot: SV.slot,
    });
  });
  const j = o => JSON.stringify(o);
  if (want('new')) {
    let r = await ev(() => {
      fresh();
      const a = loadGame();
      const t = [$('cont').hidden, $('start').hidden, $('svopen').hidden];
      startGame(false);
      step(1);
      UI.skip();
      SAVE_();
      return [a, t, SV.slot, Object.keys(LS).sort(), JSON.parse(LS['kaali-peeli.v1']).v];
    });
    ok(
      'New game: nothing to continue, first save goes to place 1',
      r[0] === null && r[1][0] && !r[1][1] && r[2] === 1 && r[3].includes('mumbai-dreams.1.a0'),
      j(r.slice(1)),
    );
    ok('An older copy of the game still finds a save it understands', r[4] === 1);
    r = await ev(() => {
      failMission('x');
      GAME.mission = 2;
      PL.money = 1111;
      SAVE_();
      const a = BOX.pair(1, 'a').map(q => [q.why, q.head.n]);
      PL.money = 2222;
      SAVE_();
      return [
        a,
        BOX.pair(1, 'a').map(q => [q.why, q.head.n]),
        JSON.parse(BOX.pair(1, 'a')[1].body).money,
        JSON.parse(BOX.pair(1, 'a')[0].body).money,
      ];
    });
    ok(
      'Two copies take turns, the last good one stays',
      j(r[0]) === '[["ok",2],["ok",1]]' && j(r[1]) === '[["ok",3],["ok",2]]' && r[2] === 1111 && r[3] === 2222,
      j(r),
    );
  }
  if (want('old')) {
    let r = await ev(() => {
      const raw = JSON.stringify(V1);
      fresh({ 'kaali-peeli.v1': raw });
      const s = loadGame();
      const t = [$('cont').hidden, $('conti').textContent];
      startGame(true);
      step(0.5);
      const a = sees();
      return {
        s: [s.v, s.money, s.m, s.mt],
        t,
        a,
        raw: LS['mumbai-dreams.old'] === raw,
        v1same: LS['kaali-peeli.v1'] === raw,
        clock: DAY.h,
      };
    });
    ok(
      "Today's save (kaali-peeli.v1) is found, brought up to date and offered",
      r.s[0] === 2 && r.s[1] === 7431 && r.s[2] === 3 && r.s[3] === 'Adda' && !r.t[0],
      j([r.s, r.t]),
    );
    const a = r.a;
    ok(
      '... and played on with everything in it',
      a.money === 7431 &&
        a.m === 3 &&
        a.bat &&
        a.fares === 11 &&
        a.best === 401.5 &&
        a.shoes === 'canvas' &&
        a.msg === 1 &&
        a.km >= 14200 &&
        a.once === 1 &&
        a.rank === 31 &&
        a.gulel === 22 &&
        a.jobs === 3 &&
        a.slot === 1,
      j(a),
    );
    ok('... a thing that no longer exists is left out, the rest stays', a.bag === '{"biscuit":3,"saree":1}', a.bag);
    ok('... the old text is kept word for word', r.raw, 'and the old key is untouched so far: ' + r.v1same);
    r = await ev(() => {
      PL.money = 9000;
      SAVE_();
      const b = JSON.parse(LS['kaali-peeli.v1']);
      const n = Object.keys(LS).filter(k => /\.[123]\.[am]/.test(k));
      reopen();
      return [b.v, b.money, n, SV.places.map(p => (p.best ? 1 : 0)), loadGame().money, LS['mumbai-dreams.old'].length];
    });
    ok(
      'It is brought over once only, and later progress goes on in the new form',
      r[0] === 1 && r[1] === 9000 && j(r[3]) === '[1,0,0]' && r[4] === 9000,
      j(r),
    );
    r = await ev(() => {
      const o = JSON.parse(JSON.stringify(V1));
      o.money = 12345;
      LS['kaali-peeli.v1'] = JSON.stringify(o);
      const s = reopen();
      return [SV.places.map(p => (p.best ? JSON.parse(p.best.body).money : 0)), s.money, !!LS['mumbai-dreams.old2']];
    });
    ok(
      'Played on in an older copy of the game: that progress gets a place of its own',
      j(r[0]) === '[9000,12345,0]' && r[1] === 12345 && r[2],
      j(r),
    );
    r = await ev(() => {
      const out = [];
      for (const x of [
        { v: 1, money: 5, m: 1, own: [1] },
        { money: 77, m: 2 },
        { v: 1, money: 'lots', m: -3, bat: 1, own: null, x: [] },
        {
          v: 1,
          money: 50,
          m: 5,
          own: [1, 1, 1, 1, 1, 1],
          done: true,
          x: { life: null, phone: 7, khata: 'x', arms: [], jobs: { a: 1 }, clock: 'noon' },
        },
      ]) {
        fresh({ 'kaali-peeli.v1': JSON.stringify(x) });
        const s = loadGame();
        let e = '';
        try {
          startGame(true);
          step(0.3);
        } catch (q) {
          e = q.message;
        }
        out.push([s && s.money, s && s.m, e, PL.money, GAME.mission, SV.failed]);
      }
      return out;
    });
    ok(
      'Half-empty and odd old saves still open',
      r.every(q => q[2] === '' && Number.isFinite(q[3])) && r[1][0] === 77 && r[2][0] === 0,
      j(r),
    );
    r = await ev(() => {
      const raw = JSON.stringify(V1).slice(0, 200);
      fresh({ 'kaali-peeli.v1': raw });
      const s = loadGame();
      const t = $('warnt').textContent;
      startGame(false);
      step(0.5);
      PL.money = 50;
      SAVE_();
      return [s, t, LS['mumbai-dreams.old'] === raw, SV.bad.length];
    });
    ok(
      'An old save cut in half: said so, its text kept, a new game can start',
      r[0] === null && /damaged/.test(r[1]) && r[2] && r[3] === 1,
      j(r),
    );
  }
  if (want('damage')) {
    const r = await ev(() => {
      /* one good save (1000), then a newer one (2000) that is damaged in many ways: the good one must open */ const R = RNG(9),
        res = {},
        base = () => {
          fresh();
          loadGame();
          startGame(false);
          step(0.2);
          UI.skip();
          failMission('x');
          GAME.mission = 1;
          PL.money = 1000;
          SAVE_();
          GAME.t += 60;
          PL.money = 2000;
          SAVE_();
          return Object.assign({}, LS);
        };
      const keep = base(),
        K = BOX.pair(1, 'a')[0].key,
        good = keep[K];
      const W = {
        cut: t => t.slice(0, Math.floor(R() * t.length)),
        bit: t => {
          const i = Math.floor(R() * t.length);
          return t.slice(0, i) + String.fromCharCode(t.charCodeAt(i) ^ (1 + Math.floor(R() * 30))) + t.slice(i + 1);
        },
        gone: t => null,
        empty: t => '',
        junk: t => 'hello',
        nul: t => 'null',
        twice: t => t + t,
        swap: t => t.split('\n').reverse().join('\n'),
        money: t => t.replace('"money":2000', '"money":999999'),
      };
      for (const k in W) {
        let n = 0,
          right = 0,
          err = '';
        for (let i = 0; i < (k === 'cut' || k === 'bit' ? 60 : 1); i++) {
          const v = W[k](good),
            s = Object.assign({}, keep);
          if (v === null) delete s[K];
          else s[K] = v;
          if (v === good) continue;
          n++;
          fresh(s);
          let q = null;
          try {
            q = loadGame();
          } catch (e) {
            err = e.message;
          }
          if (q && q.money === 1000) right++;
        }
        res[k] = [right, n, err];
      }
      fresh(keep);
      const q = loadGame();
      res.whole = [q.money === 2000 ? 1 : 0, 1, ''];
      return res;
    });
    ok(
      'A newer save damaged in ' + Object.values(r).reduce((a, b) => a + b[1], 0) + ' ways: every time the good one before it opens',
      Object.values(r).every(q => q[0] === q[1] && !q[2]),
      j(r),
    );
    let q = await ev(() => {
      const A = BOX.pair(1, 'a');
      LS[A[0].key] = LS[A[0].key].slice(0, 300);
      const s = reopen();
      const t = $('warnt').textContent;
      SV.show();
      const card = $('slots').children[0].textContent;
      const aside = !!LS['mumbai-dreams.1.x'];
      SCR.shut();
      return [s.money, t, card.includes('damaged'), aside];
    });
    ok(
      'The title and the card say that a copy is damaged; the damaged text is put aside',
      q[0] === 1000 && /damaged/.test(q[1]) && q[2] && q[3],
      j(q),
    );
    q = await ev(() => {
      for (const k in LS) if (/\.1\.[am]\d/.test(k)) LS[k] = 'x' + LS[k];
      const s = reopen();
      SV.show();
      const c = $('slots').children[0],
        t = c.textContent;
      const b = [...c.querySelectorAll('button')].map(e => e.textContent);
      SCR.shut();
      return [s, t.slice(0, 60), b];
    });
    ok(
      'Every copy damaged: nothing opens, the place says so and can be cleared',
      q[0] === null && /Damaged/.test(q[1]) && q[2].includes('Clear this place'),
      j(q),
    );
    q = await ev(() => {
      fresh();
      loadGame();
      startGame(false);
      step(0.2);
      PL.money = 5;
      SAVE_();
      const k = BOX.pair(1, 'a')[0],
        o = JSON.parse(k.body);
      o.v = 9;
      LS[k.key] = BOX.pack(Object.assign({}, k.head), JSON.stringify(o));
      GAME.on = false;
      SV.ready = false;
      const s = loadGame();
      const r = startGame(true);
      return [s && s.newer, r, $('svnote').textContent];
    });
    ok('A save from a newer version is refused, not broken', q[0] === true && q[1] === false && /newer version/.test(q[2]), j(q));
    await ev(() => SCR.shut());
    q = await ev(() => {
      fresh();
      LS['mumbai-dreams.now'] = '{"slot":';
      loadGame();
      startGame(false);
      step(0.2);
      PL.money = 640;
      SAVE_();
      LS['mumbai-dreams.now'] = 'garbage';
      const s = reopen();
      return s && s.money;
    });
    ok('The little index can be lost or damaged: saves are found without it', q === 640, j(q));
  }
  if (want('parts')) {
    let r = await ev(() => {
      fresh();
      loadGame();
      startGame(false);
      step(0.2);
      UI.skip();
      failMission('x');
      GAME.mission = 1;
      PL.money = 700;
      KHATA.once.a = 1;
      bagAdd('biscuit', 2);
      const g = HOOK.save.life.get;
      SAVE_();
      HOOK.save.life.get = () => {
        throw new Error('test: part broken');
      };
      PL.money = 800;
      SAVE_();
      HOOK.save.life.get = g;
      const s = JSON.parse(BOX.pair(1, 'a')[0].body);
      return [s.money, s.x.life.bag, s.miss, s.x.khata.once];
    });
    ok(
      'One part fails while saving: the rest is kept, and its last good state too',
      r[0] === 800 && r[1].biscuit === 2 && r[2][0] === 'life' && r[3].a === 1,
      j(r),
    );
    r = await ev(() => {
      const g = HOOK.save.phone.set;
      HOOK.save.phone.set = v => {
        if (v.msg) throw new Error('test: part broken');
        g(v);
      };
      PHONE.msg = [{ who: 'A', txt: 'b', at: '', read: true }];
      PL.money = 900;
      SAVE_();
      reopen();
      startGame(true);
      const a = [PL.money, LIFE.bag.biscuit, SV.failed.slice(), UI.el.hint.textContent];
      step(0.4);
      PL.money = 950;
      SAVE_();
      HOOK.save.phone.set = g;
      const s = JSON.parse(BOX.pair(1, 'a')[0].body);
      return [...a, s.lost && s.lost.phone.msg.length];
    });
    ok(
      'One part fails while loading: the rest is back, the player is told, and its data is not lost',
      r[0] === 900 && r[1] === 2 && r[2][0] === 'phone' && /phone messages/.test(r[3]) && r[4] === 1,
      j(r),
    );
    r = await ev(() => {
      HOOK.save.later = { get: () => ({ a: 5 }), set() {} };
      PL.money = 990;
      SAVE_();
      delete HOOK.save.later;
      reopen();
      startGame(true);
      step(0.3);
      PL.money = 991;
      SAVE_();
      return JSON.parse(BOX.pair(1, 'a')[0].body).x.later;
    });
    ok('A part this version does not know is carried along', r && r.a === 5, j(r));
    r = await ev(() => {
      /* loading a save without a part must not leave the present one standing */ LIFE.bag = { saree: 4 };
      KHATA.once = { zz: 1 };
      applySave({ v: 1, money: 10, m: 1, own: [0, 0, 0, 0, 0, 0], x: {} });
      return [LIFE.bag, KHATA.once, PL.money];
    });
    ok("A save without some part gives that part its first state, not the last player's", !r[0].saree && !r[1].zz && r[2] === 10, j(r));
  }
  if (want('room')) {
    let r = await ev(() => {
      fresh();
      loadGame();
      startGame(false);
      step(0.2);
      UI.skip();
      failMission('x');
      GAME.mission = 1;
      PL.money = 100;
      SAVE_();
      LS['mumbai-dreams.2.pa'] = 'data:image/jpeg,' + 'x'.repeat(20000);
      let n = 0;
      for (const k in LS) n += k.length + LS[k].length;
      localStorage.cap = n + 200;
      PL.money = 200;
      SAVE_();
      const a = [LS['mumbai-dreams.2.pa'] === undefined, JSON.parse(BOX.pair(1, 'a')[0].body).money];
      n = 0;
      for (const k in LS) n += k.length + LS[k].length;
      localStorage.cap = n - 50;
      PL.money = 300;
      const w = SAVE_();
      const h = UI.el.hint.textContent,
        sg = UI.el.sv.getAttribute('class');
      pauseGame(true);
      const st = $('svst').textContent;
      pauseGame(false);
      const good = Object.keys(LS)
        .filter(k => /1\.a/.test(k))
        .map(k => BOX.open(LS[k]).ok);
      localStorage.cap = Infinity;
      PL.money = 400;
      const w2 = SAVE_();
      return [a, w, h, sg, st, good, w2, JSON.parse(BOX.pair(1, 'a')[0].body).money, BOX.mode];
    });
    ok('No room: pictures make way first', r[0][0] && r[0][1] === 200, j(r[0]));
    ok(
      '... then it says so, keeps the last good save, and offers a file',
      r[1] === false && /no room/.test(r[2]) && r[3] === 'bad' && /no room/.test(r[4]) && r[5].includes(true),
      j(r.slice(1, 6)),
    );
    ok('... and goes on by itself when there is room again', r[6] === true && r[7] === 400 && r[8] === 'ok');
    r = await ev(() => {
      fresh();
      localStorage.off = true;
      const s = loadGame();
      const t = $('warnt').textContent;
      startGame(false);
      step(0.2);
      UI.skip();
      failMission('x');
      GAME.mission = 1;
      PL.money = 555;
      const w = SAVE_();
      const h = UI.el.hint.textContent;
      pauseGame(true);
      const st = $('svst').textContent;
      const txt = SV.nowText();
      SV.show();
      const n = $('svnote').textContent;
      const back = SV.newest();
      const m = back && JSON.parse(back.body).money;
      SCR.shut();
      pauseGame(false);
      localStorage.off = false;
      const q = SV.parse(txt);
      return [s, t, w, h, st, n, m, q.u && q.u.money];
    });
    ok(
      'Storage switched off: said on the title, in the game, in the pause menu and on the screen of saves',
      r[0] === null &&
        /does not let/.test(r[1]) &&
        r[2] === false &&
        /does not let/.test(r[3]) &&
        /does not let/.test(r[4]) &&
        /does not let/.test(r[5]),
      j(r),
    );
    ok('... within one sitting saves still work, and the text for a file is whole', r[6] === 555 && r[7] === 555);
  }
  if (want('hold')) {
    const r = await ev(() => {
      fresh();
      loadGame();
      startGame(false);
      step(0.2);
      UI.skip();
      failMission('x');
      GAME.mission = 1;
      PL.money = 100;
      step(1);
      SAVE_();
      const o = {},
        n = () => BOX.pair(1, 'a')[0].head.n;
      const n0 = n();
      PL.dead = true;
      PL.money = 60;
      o.arrest = SAVE_() === false && n() === n0;
      PL.dead = false;
      step(0.2);
      o.after = n() === n0 + 1 && JSON.parse(BOX.pair(1, 'a')[0].body).money === 60;
      const n1 = n();
      PL.air = true;
      PL.y += 9;
      PL.vy = 0;
      PL.money = 61;
      o.fall = SAVE_() === false && n() === n1;
      for (let i = 0; i < 60 && (PL.air || PL.person.st === 'down'); i++) step(0.2);
      step(0.5);
      o.landed = JSON.parse(BOX.pair(1, 'a')[0].body).money === 61;
      const w = JSON.parse(BOX.pair(1, 'a')[0].body).w;
      o.spot = Math.abs(w.y - CURB) < 0.4;
      const n2 = n();
      fadeTo(() => {}, 'a', 'b');
      PL.money = 62;
      o.scene = SAVE_() === false && n() === n2;
      /* he may still have to get up after the fall */ for (let i = 0; i < 60 && (i < 11 || SV.hold()); i++) step(0.3);
      o.done = JSON.parse(BOX.pair(1, 'a')[0].body).money === 62;
      /* the window is closed in the middle of it */ const n3 = n();
      PL.dead = true;
      PL.money = 63;
      SAVE_();
      SV.quit();
      o.closed = n() === n3 + 1 && JSON.parse(BOX.pair(1, 'a')[0].body).money === 63;
      PL.dead = false;
      return o;
    });
    ok(
      'Never in an arrest, a fall or a scene; written right after; not lost when the window closes meanwhile',
      Object.values(r).every(Boolean),
      j(r),
    );
  }
  if (want('places')) {
    let r = await ev(() => {
      fresh();
      loadGame();
      const o = [];
      for (let i = 1; i < 4; i++) {
        startGame(false);
        step(0.2);
        UI.skip();
        failMission('x');
        GAME.mission = 1;
        PL.money = i * 1000;
        LIFE.bag = { biscuit: i };
        SAVE_();
        o.push(SV.slot);
      }
      startGame(false);
      step(0.2);
      UI.skip();
      PL.money = 4000;
      const w = SAVE_();
      const m = SV.scan()
        .map(p => JSON.parse(p.best.body))
        .map(s => [s.money, s.x.life.bag.biscuit]);
      return [o, SV.slot, w, UI.el.hint.textContent, m];
    });
    ok(
      'Three lives side by side; a fourth never writes over one of them unasked',
      j(r[0]) === '[1,2,3]' && r[1] === 0 && r[2] === false && /All three places/.test(r[3]) && j(r[4]) === '[[1000,1],[2000,2],[3000,3]]',
      j(r),
    );
    r = await ev(() => {
      const L = SV.scan();
      SV.pick = L[0].best;
      startGame(true);
      step(0.3);
      const a = [PL.money, LIFE.bag.biscuit, SV.slot];
      PL.money = 1500;
      SAVE_();
      SV.pick = SV.scan()[1].best;
      startGame(true);
      step(0.3);
      const b = [PL.money, LIFE.bag.biscuit, SV.slot];
      return [a, b, SV.scan().map(p => JSON.parse(p.best.body).money)];
    });
    ok('Going from one life to another in the same sitting mixes nothing', j(r) === '[[1000,1,1],[2000,2,2],[1500,2000,3000]]', j(r));
    r = await ev(() => {
      SV.saveTo(3);
      const q = $('askh').textContent;
      const before = JSON.parse(SV.place(3).best.body).money;
      $('askyes').click();
      const after = JSON.parse(SV.place(3).best.body).money;
      const z = JSON.parse(SV.place(3).z[0].body).money;
      SV.back(SV.place(3));
      const back = JSON.parse(SV.place(3).best.body).money;
      SCR.shut();
      return [q, before, after, z, back];
    });
    ok(
      'Saving over another life asks first, puts it aside and can bring it back',
      /Another game/.test(r[0]) && r[1] === 3000 && r[2] === 2000 && r[3] === 3000 && r[4] === 3000,
      j(r),
    );
    r = await ev(() => {
      SV.fresh(2);
      const q = $('askh').textContent;
      return [q, SV.scan()[1].best && JSON.parse(SV.scan()[1].best.body).money];
    });
    ok('A new game in a taken place asks first', /Begin again/.test(r[0]) && r[1] === 2000, j(r));
    await ev(() => SCR.shut());
  }
  if (want('garage')) {
    /* a vehicle of his own: the same one comes back under him, once, with its paint and its damage; so does his taxi, waiting where he left it */
    const r = await ev(() => {
      if (typeof GARAGE === 'undefined') return null;
      fresh();
      loadGame();
      startGame(false);
      step(0.3);
      UI.skip();
      UI.skip();
      failMission('x');
      GAME.mission = 2;
      const r = { id: 7, t: 'bike', c: [0.8, 0.2, 0.1], hp: 66, up: {}, fit: {}, boot: {}, vid: 512345 };
      GARAGE.list.push(r);
      GARAGE.id = 8;
      const s = roadSpot(420, -420, 200, 3),
        v = newVeh('bike', s.x, s.z, s.yaw);
      v.y0 = v.y = 0;
      dressVeh(v, r);
      VEHS.push(v);
      enterVehicle(v);
      step(1);
      v.v = v.vx = v.vz = 0;
      step(0.6);
      const at = [v.x, v.z],
        tx = [GAME.taxi.x, GAME.taxi.z];
      SAVE_();
      reopen();
      startGame(true);
      step(0.4);
      const q = PL.on,
        R = GARAGE.list[0];
      return {
        on: q && q.type,
        rec: !!(q && R && q === R.v && q.rec === 7),
        hp: q && Math.round(q.hp),
        paint: q && q.paint && q.paint.map(x => +x.toFixed(2)),
        off: q && +hyp(q.x - at[0], q.z - at[1]).toFixed(1),
        bikes: VEHS.filter(x => x.rec === 7).length,
        records: GARAGE.list.length,
        taxi: +hyp(GAME.taxi.x - tx[0], GAME.taxi.z - tx[1]).toFixed(1),
      };
    });
    if (r)
      ok(
        'His own motorcycle comes back under him, once, with paint and damage',
        r.on === 'bike' &&
          r.rec &&
          r.hp >= 60 &&
          r.hp <= 67 &&
          r.paint &&
          r.paint[0] === 0.8 &&
          r.off < 3 &&
          r.bikes === 1 &&
          r.records === 1 &&
          r.taxi < 5,
        j(r),
      );
  }
  if (want('dl')) {
    /* files given to the player: inside claude.ai through the viewer, who may say no, else by an ordinary link */
    const r = await ev(async () => {
      const o = {},
        B = () => new Blob(['x'], { type: 'text/plain' }),
        fresh = c => {
          FILES.p = null;
          FILES.ns = undefined;
          if (c === undefined) delete window.claude;
          else window.claude = { use: c };
        };
      if (!GAME.on) {
        startGame(false);
        step(0.3);
        UI.skip();
        UI.skip();
      }
      fresh(async () => null);
      step(0.5);
      o.start = FILES.p === null;
      let n = 0,
        now = 0;
      const D = f => ({
          save: q => {
            n++;
            now = q;
            return f(q);
          },
        }),
        no = c => () => Promise.reject({ code: c, message: c });
      fresh(undefined);
      o.link = await saveFile('a.txt', B());
      fresh(async () => null);
      o.none = await saveFile('a.txt', B());
      fresh(async () => D(async () => ({ status: 'saved' })));
      SV.show(true);
      o.asked = FILES.p !== null;
      await FILES.p;
      n = 0;
      const p = saveFile('b.txt', B());
      o.atOnce = n === 1 && now.filename === 'b.txt' && now.data instanceof Blob;
      o.saved = await p;
      for (const c of ['declined', 'rate_limited', 'host_unavailable', 'unavailable']) {
        fresh(async () => D(no(c)));
        await fileReady();
        o[c] = await saveFile('c.txt', B());
      }
      const t0 = Date.now();
      fresh(() => new Promise(() => {}));
      o.never = await saveFile('d.txt', B());
      o.wait = Date.now() - t0;
      /* the screen: no, then again and yes */ let yes = false;
      fresh(async () => D(q => (yes ? Promise.resolve({ status: 'saved' }) : Promise.reject({ code: 'declined' }))));
      await fileReady();
      SV.toFile(SV.nowText());
      await new Promise(r => setTimeout(r, 30));
      const x = $('svtx');
      o.no = [SV.sent, !x.hidden, /not saved/.test($('svtp').textContent), $('svta').value.length > 300];
      yes = true;
      x.click();
      await new Promise(r => setTimeout(r, 30));
      o.yes = [SV.sent, x.hidden, now.filename];
      /* a photo */ n = 0;
      savePic({ toBlob: f => f(B()) });
      await new Promise(r => setTimeout(r, 20));
      o.photo = [n, now.filename, UI.el.toast.textContent];
      SCR.shut();
      fresh(undefined);
      return o;
    });
    ok(
      'A file through the viewer: asked for when the screen opens, given at the click itself',
      r.start && r.asked && r.atOnce && r.saved === 'saved' && r.link === 'link' && r.none === 'link',
      j(r),
    );
    ok(
      '... a no is taken calmly and can be changed, no answer does not hang',
      r.declined === 'no' &&
        r.rate_limited === 'wait' &&
        r.host_unavailable === 'cannot' &&
        r.unavailable === 'cannot' &&
        r.never === 'link' &&
        r.wait < 4000 &&
        j(r.no) === '["no",true,true,true]' &&
        r.yes[0] === 'saved' &&
        r.yes[1] === true &&
        /^mumbai-dreams-.*\.txt$/.test(r.yes[2]) &&
        r.photo[0] === 1 &&
        /\.jpg$/.test(r.photo[1]),
    );
  }
  if (want('file')) {
    const r = await ev(() => {
      fresh();
      loadGame();
      startGame(false);
      step(0.2);
      UI.skip();
      failMission('x');
      GAME.mission = 2;
      PL.money = 4321;
      bagAdd('chips', 3);
      SAVE_();
      const t = SV.nowText(),
        o = {};
      const T = (n, s) => {
        const q = SV.parse(s);
        o[n] = q.u ? q.u.money : q.why;
      };
      T('same', t);
      T('crlf', t.replace('\n', '\r\n') + '\n\n');
      T('cut', t.slice(0, -40));
      T('changed', t.replace('4321', '9999'));
      T('old', JSON.stringify(V1));
      T('empty', '');
      T('html', '<html>');
      T('evil', JSON.stringify(Object.assign({}, V1, { x: { phone: { msg: [{ who: '<img src=x onerror=1>', txt: 'a' }] } } })));
      o.clean = SV.parse(
        JSON.stringify(Object.assign({}, V1, { x: { phone: { msg: [{ who: '<img src=x onerror=1>', txt: 'a' }] } } })),
      ).u.x.phone.msg[0].who;
      SV.fromText(t);
      const n = $('svnote').textContent;
      SV.putHand(2);
      const m = JSON.parse(SV.place(2).best.body);
      SCR.shut();
      return [o, n, m.money, m.x.life.bag.chips];
    });
    ok(
      'Out to a file and back in; cut, changed or foreign texts are refused',
      r[0].same === 4321 &&
        r[0].crlf === 4321 &&
        r[0].cut === 'cut' &&
        /head|body/.test(r[0].changed) &&
        r[0].old === 7431 &&
        r[0].empty === 'head' &&
        r[0].html === 'head' &&
        !/</.test(r[0].clean) &&
        r[2] === 4321 &&
        r[3] === 3,
      j(r),
    );
  }
  if (want('back')) {
    const r = await ev(() => {
      const o = {},
        close = (a, b, d) => hyp(a[0] - b[0], a[1] - b[1]) < d;
      const go = (name, set, chk) => {
        fresh();
        loadGame();
        startGame(false);
        step(0.2);
        UI.skip();
        UI.skip();
        failMission('x');
        GAME.mission = 1;
        missionMarker();
        WANTED.heat = 0;
        set();
        step(0.9);
        const want = [PL.x, PL.z];
        SAVE_();
        reopen();
        startGame(true);
        step(0.4);
        o[name] = [chk(want), Math.round(hyp(PL.x - want[0], PL.z - want[1]) * 10) / 10, PL.on ? PL.on.type : 'foot', +PL.y.toFixed(1)];
      };
      go(
        'street',
        () => tp(...sidewalkNear(600, -1000, 200)),
        w => !PL.on && close([PL.x, PL.z], w, 1),
      );
      go(
        'own taxi',
        () => {
          const s = roadSpot(420, -420, 200, 3);
          const t = GAME.taxi;
          if (PL.on) exitVehicle(true);
          t.x = s.x;
          t.z = s.z;
          t.yaw = s.yaw;
          t.y0 = t.y = 0;
          enterVehicle(t);
        },
        w => PL.on && PL.on === GAME.taxi && close([PL.x, PL.z], w, 3),
      );
      go(
        'red bus',
        () => {
          const s = roadSpot(-90, -430, 80, 1);
          getcar('bus', s.x, s.z, s.yaw);
          PL.on.hp = 61;
        },
        w => PL.on && PL.on.type === 'bus' && PL.on.hp <= 61 && PL.on.hp > 50 && close([PL.x, PL.z], w, 4),
      );
      go(
        'sea link',
        () => {
          const p = BR.P[Math.round(BR.P.length / 2)];
          getcar('hatch', p.x + p.dz * 4, p.z - p.dx * 4, Math.atan2(p.dx, p.dz));
        },
        w => PL.on && PL.y > 5 && close([PL.x, PL.z], w, 6),
      );
      go(
        'in the sea',
        () => {
          step(0.5);
          PL.x = -900;
          PL.z = 300;
          PL.y = -2;
          PL.sea = 0.2;
        },
        w => !PL.sea && PL.y > -0.1 && !distSolid(PL.x, PL.z, 0.2),
      );
      go(
        'inside a wall',
        () => {
          const i = 500;
          SV.safe = { k: 'f', x: MAP.bx[i], y: 0.17, z: MAP.bz[i], yaw: 0, cy: 0 };
          SV.track0 = SV.track0 || SV.track;
          SV.track = () => {};
        },
        w => !distSolid(PL.x, PL.z, 0.25) && PL.y > -0.1,
      );
      return o;
    });
    for (const k in r) ok('Comes back to where he was: ' + k, r[k][0], j(r[k]));
    await ev(() => {
      SV.track = SV.track0 || SV.track;
    });
  }
  if (want('mission')) {
    const r = await ev(() => {
      fresh();
      loadGame();
      startGame(false);
      step(0.2);
      UI.skip();
      UI.skip();
      failMission('x');
      GAME.mission = 1;
      missionMarker();
      PL.money = 500;
      step(0.5);
      SAVE_();
      const m = STORY[1].mk;
      tp(m.x, m.z, 0);
      step(1);
      if (!GAME.active) startMission(1);
      step(6);
      const inM = !!GAME.active;
      PL.money += 77;
      SAVE_();
      reopen();
      startGame(true);
      step(0.5);
      return [
        inM,
        !!GAME.active,
        GAME.mission,
        PL.money,
        !!STORY[1].mk,
        PEDS.filter(p => p.foe && p.mad).length,
        UI.ot || '',
        GAME.lock,
        PL.dead,
        MARK.list.filter(m => m.icon === 'M').length,
      ];
    });
    ok(
      'Closed in the middle of a mission: it is offered again from its start, nothing hangs over',
      r[0] && !r[1] && r[2] === 1 && r[3] === 577 && r[4] && r[5] === 0 && r[6] === '' && !r[8] && r[9] === 1,
      j(r),
    );
    const q = await ev(() => {
      const a = PL.money,
        f = GAME.stats.fares;
      for (let i = 0; i < 5; i++) {
        reopen();
        startGame(true);
        step(0.4);
      }
      return [PL.money - a, GAME.stats.fares - f, SV.places.length];
    });
    ok('Opening the same save five times pays nothing twice', q[0] === 0 && q[1] === 0, j(q));
  }
  if (want('cash') && process.env.LITE)
    console.log('----  Money picked up stays picked up: only in the whole game, nothing lies in the streets of the light one');
  else if (want('cash')) {
    const r = await ev(() => {
      fresh();
      loadGame();
      startGame(false);
      step(0.2);
      UI.skip();
      failMission('x');
      GAME.mission = 1;
      let c = null,
        tries = 0;
      const spots = [
        [600, -1000],
        [420, 1650],
        [300, -1500],
        [820, -2080],
        [-120, 800],
        [690, 285],
        [1000, -1650],
        [-600, -1800],
        [150, 60],
        [1480, -170],
        [-1100, -2350],
        [560, 1700],
        [860, 120],
      ];
      while (!c && tries < spots.length) {
        const s = spots[tries++];
        tp(...sidewalkNear(s[0], s[1], 200));
        step(1.6);
        c = ITEMS.list.find(t => t.k === 'cash' && t.cell);
      }
      if (!c) return ['no cash found'];
      const at = [c.x, c.z],
        m = PL.money;
      PL.x = c.x + 0.4;
      PL.z = c.z;
      PL.y = c.y;
      take(c);
      const got = PL.money - m;
      const seen = () => ITEMS.list.some(t => t.k === 'cash' && hyp(t.x - at[0], t.z - at[1]) < 0.3);
      const a = seen();
      const s2 = spots[(tries + 3) % spots.length];
      tp(...sidewalkNear(s2[0], s2[1], 200));
      step(2);
      tp(...sidewalkNear(at[0], at[1], 60));
      step(2);
      const b = seen();
      SAVE_();
      reopen();
      startGame(true);
      step(2);
      return [got, a, b, seen(), TAKEN.size];
    });
    ok('Money picked up is not lying there again when you come back, nor after loading', r[0] > 0 && !r[1] && !r[2] && !r[3], j(r));
  }
  if (want('window')) {
    const r = await ev(() => {
      fresh();
      loadGame();
      startGame(false);
      step(0.2);
      UI.skip();
      failMission('x');
      GAME.mission = 1;
      PL.money = 100;
      SAVE_();
      /* another window, same place */ const mine = SV.sid;
      SV.sid = 'other';
      SV.open -= 5000;
      PL.money = 5555;
      SV.mark = '';
      SV.write('a', 'auto');
      SV.sid = mine;
      SV.told = {};
      PL.money = 120;
      SV.write('a', 'fare');
      const p = SV.place(1);
      return [p.z.map(z => JSON.parse(z.body).money), UI.el.hint.textContent.slice(0, 40), JSON.parse(p.best.body).money];
    });
    ok(
      "Two windows on the same game: the other one's progress is put aside, and it is said",
      r[0].includes(5555) && /another window/.test(r[1]) && r[2] === 120,
      j(r),
    );
  }
  if (want('taxi')) {
    const r = await ev(() => {
      fresh();
      loadGame();
      startGame(false);
      step(0.2);
      UI.skip();
      failMission('x');
      GAME.mission = 1;
      missionMarker();
      PL.money = 100;
      const t = TAPRIS[0];
      tp(t.x + 1.6, t.z, 0);
      step(0.5);
      const txt = GAME.act && GAME.act.txt;
      interact();
      step(0.5);
      const p = SV.place(1),
        m = BOX.pair(1, 'm')[0];
      return [txt, m.ok, m.head && m.head.how, PL.money, m.ok && JSON.parse(m.body).money];
    });
    ok('A glass of tea at a stall is a save of your own', /save/.test(r[0]) && r[1] && r[2] === 'stall' && r[4] === 90, j(r));
  }
  if (want('size')) {
    const r = await ev(() => {
      fresh({ 'kaali-peeli.v1': JSON.stringify(V1) });
      loadGame();
      startGame(true);
      step(1);
      const N = 200,
        a = Number(process.hrtime.bigint());
      for (let i = 0; i < N; i++) {
        PL.money = i;
        SV.mark = '';
        SV.write('a', 'x');
      }
      const b = Number(process.hrtime.bigint());
      let n = 0;
      for (const k in LS) n += k.length + LS[k].length;
      return [BOX.pair(1, 'a')[0].body.length, ((b - a) / 1e6 / N).toFixed(2), n];
    });
    ok('Size and time of a save', true, r[0] + ' characters, ' + r[1] + ' ms each here, ' + r[2] + ' characters in all');
  }
  console.log(`SAVES ${pass} passed, ${fail} failed`);
};
