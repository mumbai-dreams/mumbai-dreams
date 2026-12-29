/* ============================================================
   18m0g  ACT I, DIRECTOR'S SHEETS for the films of the missions M02 to M05: which face, how near, and where the listener is shown while the other one still talks.
          The words and the course of these films stand in 18m0b to 18m0e; a sheet only adds pictures to single lines (CINE.sheet, see 18kc). kavya1 = Kavya's first line in the film.
          Rule of thumb: whoever is hit by a line is shown at its end, not the one who says it
   ============================================================ */
{
  const G = (u, y, v) => GRJ.p(u, y, v),
    Q = CINE.sheet,
    H = () => CINE.garage,
    /* on(who, to whom, size, more): one person; hit(who, to whom, when): the listener, from that share of the line on */
    on =
      (a, b, size = 'mcu', o) =>
      S =>
        S.on(a, Object.assign({ b, size }, o)),
    hit =
      (a, b, k = 0.7, size = 'cu', o) =>
      S => [k, () => S.on(a, Object.assign({ b, size, push: 0.05 }, o))],
    line =
      (a, b, size, o = {}) =>
      S => {
        const { from, push, h, side, lamps, ...x } = o,
          q = {};
        if (lamps) q.lamps = lamps;
        if (from !== undefined) q.from = from;
        if (side !== undefined) q.side = side;
        if (push !== undefined) q.push = push;
        if (h !== undefined) q.h = h;
        const r = Object.assign({ shot: on(a, b, size, q)(S) }, x);
        if (typeof r.re === 'function') r.re = r.re(S);
        return r;
      };

  /* the light of the places of this act. Its reason can always be seen in the picture: a stove, a desk lamp, the open shutter, a street lamp */
  const out = () => (GRJ.yaw * 180) / Math.PI,
    light = {
      morning: {
        exp: 0.92,
        key: { col: [0.92, 0.96, 1.02], k: 0.9, soft: 0.6, el: 30 },
        rim: { col: [1, 0.78, 0.5], k: 0.7, el: 8 },
        fill: 0.12,
        amb: 0.44,
      } /* grey sky, and the stove of the stall */,
      bulb: {
        key: { col: [1, 0.8, 0.52], k: 0.92, soft: 0.32, el: 44 },
        rim: { col: [0.56, 0.67, 0.98], k: 0.7 },
        fill: 0.05,
        amb: 0.26,
      } /* the bulb over the stall, blue evening behind */,
      desk: {
        exp: 0.8,
        key: { col: [1, 0.8, 0.52], k: 0.92, soft: 0.32, el: 6 },
        rim: { col: [0.48, 0.6, 1], k: 0.6 },
        fill: 0.05,
        amb: 0.2,
      } /* his father's lamp */,
      inside: () => ({
        exp: 0.66,
        key: { yaw: out() + 24, col: [0.97, 0.98, 1], k: 0.98, soft: 0.5, el: 14 },
        rim: { col: [1, 0.84, 0.6], k: 0.45 },
        fill: 0.08,
        amb: 0.36,
      }) /* day, through the open shutter */,
      tube: {
        exp: 0.84,
        key: { col: [0.84, 0.93, 1.06], k: 0.85, soft: 0.35, el: 42 },
        rim: { col: [0.5, 0.62, 1], k: 0.6 },
        fill: 0.04,
        amb: 0.22,
      },
      sodium: {
        key: { col: [1, 0.78, 0.46], k: 0.92, soft: 0.3, el: 52 },
        rim: { col: [0.6, 0.72, 1], k: 0.75 },
        fill: 0.05,
        amb: 0.24,
      } /* street lamps after midnight */,
      naked: {
        exp: 0.88,
        key: { col: [1, 0.8, 0.5], k: 1.0, soft: 0.14, el: 58 },
        rim: { col: [0.5, 0.62, 1], k: 0.5 },
        fill: 0.03,
        amb: 0.17,
      } /* one bulb without a shade */,
    },
    lit = k => S => S.lamps(typeof light[k] === 'function' ? light[k]() : light[k]);
  /* for the sheets of other missions */ CINE.sheetTools = { on, hit, line, light, lit, out };

  /* M02: tea at seven. An old man who has already decided */
  Q.M02_open = {
    start: lit('morning'),
    rustom1: line('rustom', 'raghu', 'mcu', { from: 34, re: hit('raghu', 'rustom', 0.62, 'mcu', { from: 38 }) }),
    raghu1: () => ({ stay: 1, gap: 0.3 }),
    rustom2: S => ({ shot: S.ots('rustom', 'raghu', { push: 0.06 }), gap: 0.4 }),
    imran1: line('imran', 'raghu', 'mcu', { re: hit('raghu', 'imran', 0.6, 'mcu') }),
    raghu2: line('raghu', 'imran', 'cu', { cut: 0.1, gap: 0.7 }),
    tai1: line('tai', 'raghu', 'mcu', { cut: -0.35, from: 36, re: hit('raghu', 'tai', 0.7), gap: 1.7 }),
  };
  /* the day is counted: a brother and a sister talk about one man */
  Q.M02_end = {
    start: lit('bulb'),
    tai1: line('tai', 'raghu', 'mcu', { re: hit('raghu', 'tai', 0.66), gap: 0.8 }),
    kavya1: line('kavya', 'raghu', 'mcu', { from: 38, gap: 0.35 }),
    raghu2: line('raghu', 'kavya', 'cu', {
      re: hit('kavya', 'raghu', 0.78),
      on: {
        0.8: () => {
          const k = CINE.solo && CINE.solo.A.kavya;
          if (k) k.feel('smile', 0.4);
        },
      },
      gap: 1.0,
    }),
    rustom1: S => ({ shot: S.ots('rustom', 'raghu'), gap: 0.5 }),
  };

  /* M03: where do we begin */
  Q.M03_open = {
    /* the note that comes back: first the two hands */ rustom1: S => {
      const u = S.A.rustom,
        r = S.A.raghu;
      u.drop('give');
      r.drop('take');
      S.pass(u, r, 'cash', { sfx: 'paper', t: 0.85, hold: 0.4, then: () => S.later(2.4, () => r.hold('R', null)) });
      return {
        shot: S.insert(H().half(u, r, 1.12), H().across(S, r, u, 24), { H: 0.38, dur: 3, name: 'a hundred rupees come back' }),
        re: [0.46, () => S.ots('rustom', 'raghu')],
        gap: 0.5,
      };
    },
    raghu1: line('raghu', 'rustom', 'mcu'),
    rustom2: line('rustom', 'raghu', 'mcu', { push: 0.22, re: hit('raghu', 'rustom', 0.72, 'mcu') }),
    raghu2: () => ({ stay: 1, gap: 0.2 }),
    rustom3: line('rustom', 'raghu', 'cu', {
      cut: 0.1,
      face: 'smile',
      fk: 0.45,
      re: S => [
        0.4,
        () => {
          S.A.raghu.feel('smile', 0.6);
          return S.on('raghu', { b: 'rustom', size: 'mcu' });
        },
      ],
    }),
  };
  /* two red stands: the first time that somebody says aloud what cannot be. As he names them, we see them hang there */
  const stands = S =>
    S.view(G(7.55, 1.56, -7.72), G(9.15, 1.45, -7.45), {
      p2: G(7.72, 1.55, -7.68),
      mm: 50,
      T: 2.8,
      hand: 0.3,
      dur: 6,
      raw: 1,
      a: null,
      name: 'both on the hook',
    });
  Q.M03_stands = {
    start: lit('inside'),
    'two red stands': S =>
      S.view(G(7.05, 1.66, -7.88), G(9.15, 1.45, -7.45), {
        p2: G(7.45, 1.6, -7.8),
        mm: 45,
        T: 2.4,
        hand: 0.3,
        dur: 8,
        raw: 1,
        name: 'two red stands',
      }),
    /* they stay in the picture while he asks */ raghu1: () => ({ stay: 1, gap: 0.7 }),
    rustom1: line('rustom', 'raghu', 'mcu', { re: hit('raghu', 'rustom', 0.58) }),
    raghu2: () => ({ stay: 1, gap: 0.5 }),
    rustom2: S => ({ shot: S.on('rustom', { b: 'raghu', size: 'cu' }), re: [0.62, () => stands(S)], gap: 0.9 }),
    raghu3: line('raghu', 'rustom', 'cu', { push: 0.08, from: 30, gap: 0.3 }),
    rustom3: line('rustom', 'raghu', 'cu', { re: hit('raghu', 'rustom', 0.95, 'ecu'), gap: 2.0 }),
    raghu4: () => ({ stay: 1, gap: 0.2 }),
    /* after that nobody moves for two seconds */ rustom4: line('rustom', 'raghu', 'cu', { re: hit('raghu', 'rustom', 0.6), gap: 2.1 }),
    rustom5: S => ({ shot: S.ots('raghu', 'rustom', { push: 0.08 }), gap: 1.2 }),
  };
  /* is Rathod open? */
  Q.M03_end = {
    /* he looks up at the board before he asks */ shabbir1: line('shabbir', 'raghu', 'mcu', {
      from: 38,
      re: hit('raghu', 'shabbir', 0.86, 'cu', { from: 28 }),
      on: {
        0.52: () => {
          const s = CINE.solo && CINE.solo.A.shabbir;
          if (s) s.look = G(2.9, 3.9, 1.0);
        },
        0.8: () => {
          const s = CINE.solo && CINE.solo.A.shabbir;
          if (s) s.look = undefined;
        },
      },
      gap: 0.5,
    }),
    raghu1: line('raghu', 'shabbir', 'cu', { from: 26, face: 'smile', fk: 0.5, gap: 0.9 }),
    kavya1: line('kavya', 'raghu', 'mcu', {
      cut: -0.3,
      re: hit('raghu', 'kavya', 0.88, 'cu', { from: 28 }),
      on: {
        0.95: () => {
          const r = CINE.solo && CINE.solo.A.raghu;
          if (r) r.feel('smile', 0.45);
        },
      },
      gap: 3.2,
    }),
  };

  /* M04: a woman who has lost eleven years between two and five in the morning */
  Q.M04_open = {
    lata1: line('lata', 'raghu', 'mcu', { push: 0.15, re: hit('raghu', 'lata', 0.74, 'mcu') }),
    raghu1: () => ({ stay: 1, gap: 0.2 }),
    lata2: line('lata', 'raghu', 'cu', { push: 0.1, re: hit('raghu', 'lata', 0.82) }),
    tai1: S => ({ shot: S.duo('lata', 'tai', { size: 'ms', rake: 24 }) }),
    tai2: line('tai', 'lata', 'mcu', { re: hit('lata', 'tai', 0.62), gap: 1.1 }),
    lata4: line('lata', 'raghu', 'cu', { re: hit('raghu', 'lata', 0.8) }),
    raghu3: S => ({
      stay: 1,
      face: 'smile',
      fk: 0.35,
      re: [
        0.8,
        () => {
          S.A.lata.feel('smile', 0.4);
          return S.on('lata', { b: 'raghu', size: 'cu' });
        },
      ],
      gap: 0.9,
    }),
  };
  /* a street has moved in: everybody talks at once, then two people talk quietly */
  Q.M04_stall = {
    hamid1: () => ({ stay: 1, gap: 0.1 }),
    lata1: line('lata', 'hamid', 'mcu', { from: 34, face: 'friendly', fk: 0.5, gap: 0.15 }),
    pinky1: line('pinky', 'lata', 'mcu', { cut: -0.2, from: 36, re: hit('hamid', 'pinky', 0.82, 'mcu', { from: 34 }), gap: 0.5 }),
    /* the postman can deliver again */ mhatre1: line('mhatre', 'lata', 'mcu', {
      from: 32,
      push: 0.12,
      re: hit('lata', 'mhatre', 0.66, 'cu'),
      gap: 1.2,
    }),
    lata2: S => ({ shot: S.ots('lata', 'raghu', { push: 0.06 }), gap: 0.4 }),
    raghu1: line('raghu', 'lata', 'mcu', { from: 34, re: hit('lata', 'raghu', 0.7, 'cu', { push: 0.09 }), gap: 1.6 }),
  };
  Q.M04_pen = {
    start: lit('tube'),
    lata1: line('lata', 'raghu', 'mcu', { re: hit('raghu', 'lata', 0.7, 'mcu') }),
    raghu1: line('raghu', 'lata', 'cu', { from: 38 }),
    lata3: line('lata', 'raghu', 'cu'),
    raghu3: line('raghu', 'lata', 'cu', { push: 0.1, gap: 1.4 }),
  };
  /* the first line of his own */
  Q.M04_end = {
    start: lit('desk'),
    /* the pen first, then the one who writes: the first line in this book that is not his father's */ 'the first line of his own': S => {
      const r = S.A.raghu,
        T = typeof RBOOK !== 'undefined' ? RBOOK.U : [7.17, -1.8],
        w = typeof RBOOK !== 'undefined' ? RBOOK.w : 0.215,
        at = (x, z) => G(T[0] + x * w, 0.78, T[1] + z);
      /* the story lets him point; he writes instead */ r.g = function (k, o) {
        delete r.g;
        return k === 'point' ? r : Actor.prototype.g.call(r, k, o);
      };
      const tip = S.write(r, at(-0.1, -0.03), at(-0.88, -0.03), { d: 5.2 });
      r.look = tip;
      S.later(2.15, () =>
        S.cut(
          S.view(G(6.62, 1.02, -1.22), () => r.eyeS(), {
            a: r,
            p2: G(6.66, 1.03, -1.27),
            mm: 58,
            at: [0.46, 0.36],
            T: 2,
            hand: 0.35,
            dur: 8,
            raw: 1,
            foc: r,
            name: 'he writes and says it',
          }),
        ),
      );
      return S.view(G(7.42, 0.99, -1.4), tip, {
        p2: G(7.34, 0.97, -1.44),
        mm: 75,
        T: 2.6,
        hand: 0.3,
        dur: 4,
        raw: 1,
        w: 4,
        foc: tip,
        name: 'the first line of his own',
      });
    },
    tai1: line('tai', 'raghu', 'mcu', { from: 36 }),
    raghu2: line('raghu', 'tai', 'cu', { re: hit('tai', 'raghu', 0.85, 'cu'), gap: 1.0 }),
    tai2: () => ({ stay: 1, face: 'smile', fk: 0.4 }),
    /* the glass that gives the evening its name */ raghu3: S => {
      const r = S.A.raghu,
        g = () => r.where('glass') || H().half(r, S.A.tai, 1.12)();
      return { shot: S.insert(g, H().across(S, r, S.A.tai, 16), { H: 0.3, dur: 3, name: 'a glass of tea' }), gap: 0.4 };
    },
    tai3: line('tai', 'raghu', 'mcu', { re: hit('raghu', 'tai', 0.85), gap: 1.3 }),
  };

  /* M05: one night a year. A row of black and yellow roofs under the lamps, and a book with his father's name in it */
  const cab = (l, a, y) => {
      const q = M05.f(l, a);
      return [q[0], CURB + y, q[1]];
    },
    who = id => CINE.solo && CINE.solo.A[id];
  Q.M05_open = {
    start: lit('sodium'),
    'ten to midnight': S =>
      S.view(cab(1.5, 8.4, 2.25), cab(0.5, -11, 1.15), {
        p2: cab(1.7, 7.0, 2.15),
        mm: 60,
        T: 2.8,
        hand: 0.3,
        dur: 8,
        raw: 1,
        foc: S.A.dattaram,
        name: 'ten to midnight',
      }),
    /* he looks along the row while his friend explains it */ imran1: line('imran', 'raghu', 'mcu', {
      from: 34,
      re: hit('raghu', 'imran', 0.6, 'mcu'),
      on: {
        0.5: () => {
          const r = who('raghu');
          if (r) r.look = cab(0, -12, 1.4);
        },
      },
      gap: 0.5,
    }),
    dattaram1: S => {
      S.A.raghu.look = undefined;
      return line('dattaram', 'raghu', 'mcu', { push: 0.12, re: hit('raghu', 'dattaram', 0.76, 'mcu') })(S);
    },
    raghu1: () => ({ stay: 1, gap: 0.25 }),
    dattaram2: line('dattaram', 'raghu', 'cu', {
      face: 'smile',
      fk: 0.35,
      re: hit('raghu', 'dattaram', 0.8, 'mcu', { from: 34 }),
      gap: 0.7,
    }),
    shabbir1: line('shabbir', 'raghu', 'mcu', { from: 36, gap: 0.4 }),
    /* he reads it out of the book, then he looks at the son */ dattaram3: S => {
      const d = S.A.dattaram;
      d.look = d.atHand('ledger');
      return line('dattaram', 'raghu', 'cu', {
        on: {
          0.34: () => {
            d.look = undefined;
          },
        },
        re: hit('raghu', 'dattaram', 0.46, 'cu', { push: 0.1, from: 28 }),
        gap: 1.9,
      })(S);
    },
    imran2: line('imran', 'raghu', 'mcu', {
      cut: 0.1,
      re: S => [
        0.72,
        () => {
          S.A.raghu.feel('smile', 0.6);
          return S.duo('raghu', 'imran', { size: 'ms', rake: 24 });
        },
      ],
      gap: 0.8,
    }),
  };
  /* the meters are read: a small triumph, or a good defeat */
  Q.M05_meter = {
    start: lit('sodium'),
    'the meters are read': S =>
      S.view(cab(3.4, 3.7, 1.62), cab(1.5, -2.2, 1.25), {
        p2: cab(3.1, 3.0, 1.6),
        mm: 45,
        T: 2.4,
        hand: 0.3,
        dur: 7,
        raw: 1,
        foc: S.A.dattaram,
        see: [S.A.dattaram],
        name: 'the meters are read',
      }),
    shabbir1: line('shabbir', 'dattaram', 'mcu', { from: 34, gap: 0.5 }),
    dattaram2: line('dattaram', 'raghu', 'mcu', { from: 34, re: hit('raghu', 'dattaram', 0.38, 'cu', { push: 0.08 }), gap: 1.0 }),
    dattaram3: line('dattaram', 'raghu', 'cu', {
      face: 'smile',
      fk: 0.5,
      re: hit('raghu', 'dattaram', 0.74, 'cu', { from: 28 }),
      gap: 0.9,
    }),
    raghu1: line('raghu', 'dattaram', 'cu', { cut: 0.1, from: 28, gap: 0.9 }),
    /* the money of all drivers goes from hand to hand */ dattaram4: S => {
      const d = S.A.dattaram,
        r = S.A.raghu;
      d.drop('give');
      r.drop('take');
      S.pass(d, r, 'cash', { sfx: 'coin', t: 0.85, hold: 0.4, from: 'R', then: () => S.later(2.2, () => r.hold('R', null)) });
      return {
        shot: S.insert(H().half(d, r, 1.12), H().across(S, r, d, 24), { H: 0.38, dur: 3, name: 'from everybody' }),
        re: [0.4, () => S.on('dattaram', { b: 'raghu', size: 'mcu', from: 32 })],
        gap: 1.1,
      };
    },
  };
  /* M05: a friend who said tomorrow. Nobody raises his voice; the lens only comes nearer */
  Q.M05_ledger = {
    start: S => {
      lit('desk')(S);
      if (typeof RBOOK !== 'undefined' && typeof rbGo === 'function') {
        H().row('last');
        const q = RBOOK.rows && RBOOK.rows.last;
        if (q && RBOOK.sp !== q[0]) rbGo(q[0]);
      }
    },
    'the last line': S =>
      S.view(
        H().above(() => H().row('last', 0.48)),
        () => H().row('last', 0.48),
        { a: S.A.raghu, mm: 70, T: 2.8, hand: 0.4, dur: 7, raw: 1, foc: () => H().row('last', 0.48), name: 'the last line' },
      ),
    raghu1: line('raghu', 'imran', 'cu', { cut: 1.2, from: 40, gap: 0.6 }),
    'he knows the line': S => S.on('imran', { b: 'raghu', size: 'mcu', from: 42, push: 0.14, dur: 5, name: 'he knows the line' }),
    imran1: () => ({ stay: 1, gap: 0.6 }),
    raghu2: line('raghu', 'imran', 'cu', { gap: 0.5 }),
    imran2: line('imran', 'raghu', 'cu', { push: 0.06, re: hit('raghu', 'imran', 0.78), gap: 0.7 }),
    imran3: line('imran', 'raghu', 'ecu', { from: 30, face: 'sad', fk: 0.6, gap: 2.0 }),
    raghu3: line('raghu', 'imran', 'cu', { gap: 0.4 }),
    imran4: line('imran', 'raghu', 'cu', { re: hit('raghu', 'imran', 0.92), gap: 1.5 }),
    raghu4: S => ({ shot: S.duo('raghu', 'imran', { size: 'ms', rake: 26 }), gap: 0.8 }),
  };
}
