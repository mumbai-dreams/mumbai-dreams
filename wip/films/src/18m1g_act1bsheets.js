/* ============================================================
   18m1g  ACT I, DIRECTOR'S SHEETS for the films of the missions M06 to M10: lens, light and the face that is shown while the other one still talks.
          Words, places and the course of these films stand in 18m1b to 18m1f; a sheet only replaces pictures by their name or adds one to a line (CINE.sheet in 18kc, tools in 18m0g).
          M09 is built round one frame: the green chair alone, then with him in it, then alone again with two empty glasses. The lens stands in the same place every time
   ============================================================ */
{
  const Q = CINE.sheet,
    { on, hit, line, light, lit, out } = CINE.sheetTools,
    H = () => CINE.garage,
    P = (u, y, v) => GRJ.p(u, y, v),
    who = id => CINE.solo && CINE.solo.A[id];

  /* ---------- M06: a director with a broken lamp. The joke is over in the second in which somebody else switches his lamps on ---------- */
  /* in the cab at night: the dials light a face cool and from below, the street lamp behind draws its edge */
  const dials = S =>
      S.lamps({
        key: { col: [0.62, 0.78, 1], k: 0.62, soft: 0.35, el: -16 },
        rim: { col: [1, 0.7, 0.36], k: 1.1, el: 30 },
        fill: 0.05,
        amb: 0.26,
      }),
    under = k => S => {
      (typeof k === 'function' ? k : lit(k))(S);
      return null;
    };
  Q.M06_open = { start: dials };
  /* a fence under one lamp, and nothing else; at the shutter the lamp over the door */
  Q.M06_end = {
    start: dials,
    'eleven doors': under('naked'),
    'he counts along': under(dials),
    'he pays': under('naked'),
    'at the shutter': under('naked'),
  };
  Q.M06_cut = {
    /* his little lamp on the stick is all the light there is: from the front, from below */ start: S =>
      S.lamps({
        key: { cam: 14, el: -20, col: [0.86, 0.94, 1.1], k: 1.0, soft: 0.16 },
        rim: { col: [1, 0.62, 0.3], k: 0.8, el: 40 },
        fill: 0.03,
        amb: 0.18,
      }),
    chintu1: line('chintu', 'raghu', 'mcu', { from: 30, gap: 0.1 }),
    raghu1: line('raghu', 'chintu', 'mcu', { from: 34, gap: 0.15 }),
    chintu2: line('chintu', 'raghu', 'mcu', { from: 30, gap: 0.35 }),
    chintu3: S => ({ stay: 1, re: [0.72, () => S.on('raghu', { b: 'chintu', size: 'mcu', from: 34 })] }),
    raghu2: () => ({ stay: 1, gap: 0.1 }),
    chintu4: line('chintu', 'raghu', 'mcu', { from: 28, push: 0.07, re: hit('raghu', 'chintu', 0.8, 'mcu') }),
    raghu3: () => ({ stay: 1, gap: 0.1 }),
    chintu5: line('chintu', 'raghu', 'cu', { from: 28, gap: 0.5 }),
    raghu4: line('raghu', 'chintu', 'cu', { from: 30, gap: 0.1 }),
    chintu7: line('chintu', 'raghu', 'cu', { from: 28, gap: 0.1 }),
    raghu5: line('raghu', 'chintu', 'cu', { from: 26, push: 0.05, gap: 0.3 }),
  };

  /* ---------- M07: two very serious men and something very silly; then, within one line, something cold ---------- */
  Q.M07_open = { start: lit('inside') };
  Q.M07_rita = {
    /* the shade of a tree; the white paper throws the day up into her face */ start: S =>
      S.lamps({
        key: { col: [1, 0.98, 0.93], k: 0.84, soft: 0.6, el: -14 },
        rim: { col: [1, 0.95, 0.8], k: 0.9, el: 55 },
        fill: 0.14,
        amb: 0.48,
      }),
    raghu1: line('raghu', 'rita', 'mcu', { from: 34, gap: 0.1 }),
    rita2: line('rita', 'raghu', 'mcu', { from: 34, gap: 0.3 }),
    raghu2: line('raghu', 'rita', 'mcu', { from: 32, gap: 0.25 }),
    /* she hums the horn and does not look up. Then she does */ 'close rita': S =>
      S.on('rita', { b: 'raghu', size: 'cu', from: 30, push: 0.08, dur: 5, name: 'close rita' }),
    rita3: () => ({ stay: 1, gap: 0.35 }),
    raghu3: line('raghu', 'rita', 'mcu', { from: 32, gap: 0.3 }),
  };
  Q.M07_kiss = {
    rita1: line('rita', 'raghu', 'mcu', { from: 30, gap: 0.2 }),
    raghu1: line('raghu', 'rita', 'mcu', { from: 34, gap: 0.7 }),
    rita2: line('rita', 'raghu', 'mcu', { from: 32, re: hit('raghu', 'rita', 0.72, 'mcu') }),
  };
  Q.M07_sheet = {
    /* the copier lights them green from below */ start: S =>
      S.lamps({ key: { col: [0.74, 1, 0.8], k: 0.72, soft: 0.45, el: -32 }, rim: { col: [1, 0.97, 0.92], k: 0.8 }, fill: 0.12, amb: 0.44 }),
    rita1: line('rita', 'raghu', 'mcu', { from: 32, push: 0.12, gap: 0.3 }),
    raghu1: line('raghu', 'rita', 'cu', { from: 32, gap: 0.15 }),
    rita2: line('rita', 'raghu', 'cu', { from: 30, re: hit('raghu', 'rita', 0.66, 'cu') }),
    raghu2: () => ({ stay: 1, gap: 0.5 }),
    rita3: line('rita', 'raghu', 'cu', { from: 28, push: 0.07, gap: 1.0 }),
    'close raghu': S => S.on('raghu', { b: 'rita', size: 'cu', from: 30, push: 0.09, dur: 7, name: 'close raghu' }),
    raghu5: () => ({ stay: 1, gap: 0.9 }),
    rita4: line('rita', 'raghu', 'cu', { from: 32, gap: 0.3 }),
    raghu6: line('raghu', 'rita', 'cu', { from: 28, push: 0.06, gap: 1.1 }),
    rita5: line('rita', 'raghu', 'mcu', { from: 34, gap: 0.3 }),
  };
  Q.M07_end = {
    /* another place, another lamp; the picture itself stays */ 'the office in the evening': under('desk'),
    rita1: line('rita', 'raghu', 'mcu', {
      from: 34,
      re: S => [
        0.74,
        () => {
          S.A.raghu.feel('smile', 0.55);
          return S.on('raghu', { b: 'rita', size: 'mcu', from: 34 });
        },
      ],
    }),
    raghu1: () => ({ stay: 1, gap: 0.2 }),
    rita2: line('rita', 'raghu', 'cu', { from: 30, gap: 0.5 }),
    rustom1: line('rustom', 'raghu', 'mcu', { from: 34, gap: 0.4 }),
    raghu3: line('raghu', 'rustom', 'cu', { from: 30, gap: 0.7 }),
    /* the oldest way to say: I am staying */ rustom2: line('rustom', 'raghu', 'mcu', {
      from: 34,
      re: S => [
        0.88,
        () => {
          S.A.raghu.feel('smile', 0.5);
          return S.on('raghu', { b: 'rustom', size: 'cu', from: 30 });
        },
      ],
      gap: 1.0,
    }),
  };

  /* ---------- M08: a machine before the house, at ten past six in the morning ---------- */
  const digger = S => {
      const D = S.ctx && S.ctx.dg,
        r = S.A.raghu;
      S.lamps({
        key: { yaw: D && r ? (Math.atan2(D.x - r.x, D.z - r.z) * 180) / Math.PI : out(), col: [1, 0.87, 0.62], k: 0.9, soft: 0.42, el: 14 },
        rim: { col: [0.62, 0.74, 0.95], k: 0.85 },
        fill: 0.17,
        amb: 0.54,
      });
    },
    /* whoever faces the house has the machine behind him: its lamps draw his edge, and his face gets the light of the open workshop */ inward =
      {
        key: { yaw: out() + 180 + 38, col: [1, 0.86, 0.66], k: 0.92, soft: 0.45, el: 12 },
        rim: { yaw: out() - 14, col: [1, 0.9, 0.7], k: 1.5, el: 22 },
        fill: 0.18,
        amb: 0.54,
      },
    /* the picture in heavy rain: less haze, a black that is black */ storm = S => {
      S.grade('storm');
      S.airK = 0.5;
    },
    /* the lamps of the machine are out, and it has become day */ grey = S =>
      S.lamps({
        key: { col: [0.86, 0.93, 1.02], k: 0.82, soft: 0.6, el: 34 },
        rim: { col: [0.9, 0.95, 1], k: 0.6 },
        fill: 0.11,
        amb: 0.44,
      }),
    lampOf = () => (M8.lamp && M8.lamp(1)) || P(-2.4, 2.6, 5.8),
    alight = () => M8.at && M8.at.dg && M8.at.dg.on,
    /* one frame for the whole morning, out of the dark workshop through the open bay. First he stands in it alone. When it comes back, the lane stands with him */
    bay = (S, name, o) =>
      S.view(
        P(-2.5, 1.3, -3.9),
        P(-0.15, 1.75, 1.7),
        Object.assign(
          {
            p2: P(-2.42, 1.3, -3.6),
            mm: 28,
            T: 3,
            hand: 0.2,
            dur: 9,
            raw: 1,
            foc: S.A.raghu,
            lamp: alight() ? [lampOf(), P(-1.0, 1.0, 0.4), 2.4] : null,
            name,
          },
          o,
        ),
      );
  Q.M08_open = {
    /* a grey window and one lamp that burnt all night; then the two yellow lamps of the machine */ start: S => {
      storm(S);
      S.lamps({
        key: { col: [0.8, 0.9, 1.06], k: 0.72, soft: 0.6, el: 16 },
        rim: { col: [1, 0.8, 0.5], k: 0.85, el: 10 },
        fill: 0.06,
        amb: 0.28,
      });
    },
    /* the sound before the thing */ 'the spoon': S =>
      S.view(P(6.64, 0.99, -1.27), P(7.05, 0.84, -1.72), {
        p2: P(6.7, 0.96, -1.34),
        mm: 65,
        T: 2,
        hand: 0.12,
        dur: 4,
        raw: 1,
        name: 'the spoon',
      }),
    /* he stands in his own door, and the light creeps up on him from his shoes */ 'the shutter': S => {
      S.lamps({
        key: { yaw: out(), col: [0.84, 0.93, 1.05], k: 0.42, soft: 0.5, el: 6 },
        rim: { col: [0.86, 0.93, 1.04], k: 1.3, el: 8 },
        fill: 0.02,
        amb: 0.13,
      });
      return S.view(P(-1.34, 0.44, -4.3), P(-1.24, 1.22, 0), {
        p2: P(-1.34, 0.52, -3.75),
        mm: 32,
        T: 2.8,
        hand: 0.25,
        dur: 5,
        raw: 1,
        foc: S.A.raghu,
        name: 'the shutter',
      });
    },
    /* from far away and close to the wet road: two lamps that do not hurry */ 'the digger': S => {
      digger(S);
      return S.view(
        P(-2.1, 0.62, 6.35),
        () => {
          const D = S.ctx.dg;
          return [D.x, D.y + 1.95, D.z];
        },
        {
          mm: 105,
          T: 3.2,
          hand: 0.16,
          dur: 7,
          raw: 1,
          foc: () => {
            const D = S.ctx.dg;
            return [D.x, D.y + 1.8, D.z];
          },
          name: 'the digger',
        },
      );
    },
    kavya21: line('kavya2', 'raghu', 'mcu', { from: 34, gap: 0.15 }),
    raghu2: line('raghu', 'kavya2', 'cu', { from: 30, gap: 0.4 }),
    kavya22: line('kavya2', 'raghu', 'cu', { from: 30, push: 0.06, gap: 0.5 }),
  };
  /* the men who came with it have umbrellas, and he has none. Constable Shinde walks up to him under the raised bucket */
  Q.M08_men = {
    start: S => {
      const A = S.A,
        r = A.raghu,
        s = A.shinde,
        D = M8.at && M8.at.dg;
      digger(S);
      storm(S);
      r.put(...GRJ.w(-1.2, 1.55), GRJ.yaw);
      if (D && M8.over) {
        D.house = D.T.turn = D.turn = 1.49;
        Object.assign(D, M8.over(0));
      }
      s.put(...GRJ.w(2.1, 4.7), GRJ.yaw + PI);
      s.hold('L', 'paper');
      s.walk(...GRJ.w(0.35, 3.05), { sp: 0.95 });
      s.turn(r);
      for (const [id, u, v] of [
        ['bouncer1', -2.6, 4.7],
        ['bouncer2', 3.0, 4.4],
      ]) {
        const a = A[id];
        if (a) {
          a.put(...GRJ.w(u, v), GRJ.yaw + PI);
          a.look = r;
          a.hold('L', 'umbrella', 'umb');
        }
      }
    },
    'the bucket over the house': S => bay(S, 'the bucket over the house'),
    shinde1: line('shinde', 'raghu', 'mcu', { lamps: inward, cut: 1.25, from: 34, re: hit('raghu', 'shinde', 0.8, 'mcu') }),
    raghu1: () => ({ stay: 1, gap: 0.35 }),
    /* he shields the paper, not himself. Then the frame of the beginning: one man in a door */ shinde2: line('shinde', 'raghu', 'cu', {
      lamps: inward,
      from: 30,
      push: 0.06,
      on: {
        1.1: () => {
          const S = CINE.solo;
          if (S) S.cut(bay(S, 'alone in the door'));
        },
      },
      gap: 2.9,
    }),
  };
  if (SCN.M08_men) {
    /* for the mission everybody stands where it wants him, with free hands */ const e = SCN.M08_men.end;
    SCN.M08_men.end = function (S, c) {
      for (const [id, u, v] of [
        ['bouncer1', -0.4, 4.4],
        ['bouncer2', 4.6, 4.4],
      ]) {
        const a = c && c.A[id];
        if (a) {
          a.hold('L', null);
          a.put(...GRJ.w(u, v), GRJ.yaw + PI);
        }
      }
      return e.call(this, S, c);
    };
  }
  /* they speak in the order in which they stand. With each of them there is one more behind the one who speaks */
  const ROW = { gawde: [-2.85, 1.7], baban: [-2.02, 1.62], sir: [-1.2, 1.72], neighbour: [-0.02, 1.6] },
    witness = id => S => {
      const a = S.A[id],
        [u, v] = ROW[id];
      return {
        shot: S.view(
          P(u + 1.05, 1.52, v + 1.75),
          () => {
            const e = a.eyeS();
            return [e[0], e[1] - 0.05, e[2]];
          },
          { p2: P(u + 0.9, 1.52, v + 1.6), a, mm: 60, at: [0.62, 0.42], T: 3, hand: 0.3, dur: 4, raw: 1, foc: a, name: id + ' was there' },
        ),
        look: S.A.shinde,
        gap: 0.3,
      };
    },
    cab = (S, o) => {
      const g = S.A.dagdu;
      return S.view(
        P(0.2, 1.55, 2.9),
        () => {
          const e = g.eyeS();
          return [e[0], e[1] - 0.1, e[2]];
        },
        Object.assign(
          { p2: P(0.1, 1.56, 3.05), a: g, mm: 75, at: [0.5, 0.4], T: 2.8, hand: 0.3, dur: 6, raw: 1, foc: g, name: 'breakfast' },
          o,
        ),
      );
    };
  Q.M08_tiffin = {
    start: S => {
      digger(S);
      storm(S);
      const A = S.A,
        r = A.raghu,
        s = A.shinde;
      s.put(...GRJ.w(2.3, 3.2), GRJ.yaw + PI + 0.8);
      s.turn(r);
      r.turn(s);
      for (const id in ROW)
        if (A[id]) {
          A[id].put(...GRJ.w(...ROW[id]), GRJ.yaw + 0.5);
          A[id].look = s;
        }
      /* the old teacher has brought it again */ if (A.sir) A.sir.hold('R', 'umbrella', 'umb');
    },
    /* a card with two dates on it */ two: S => {
      const r = S.A.raghu,
        s = S.A.shinde;
      r.drop('give');
      S.pass(r, s, 'envelope', { sfx: 'paper', t: 0.8, hold: 0.4 });
      return S.insert(H().half(r, s, 1.12), H().across(S, r, s, 24), { H: 0.38, dur: 4, name: 'a card with a date' });
    },
    raghu1: line('raghu', 'shinde', 'cu', {
      cut: 0.4,
      from: 30,
      push: 0.12,
      re: hit('shinde', 'raghu', 0.7, 'cu', { lamps: inward }),
      gap: 0.9,
    }),
    gawde1: witness('gawde'),
    baban1: witness('baban'),
    sir1: witness('sir'),
    neighbour1: witness('neighbour'),
    /* first the paper, then the four faces */ 'close shinde': S => {
      const s = S.A.shinde,
        w = Object.keys(ROW)
          .map(id => S.A[id])
          .filter(Boolean);
      s.look = s.atHand('paper');
      S.later(1.1, () => {
        s.look = w[1] || w[0] || S.A.raghu;
      });
      return S.on('shinde', { b: 'raghu', size: 'cu', from: 32, push: 0.08, dur: 9, lamps: inward, name: 'close shinde' });
    },
    shinde1: () => ({ stay: 1, gap: 1.0 }),
    /* the frame of the morning. He walks into it on their side */ 'three steps': S => {
      const s = S.A.shinde;
      for (const id in ROW) if (S.A[id]) S.A[id].look = s;
      S.A.raghu.look = s;
      return bay(S, 'three steps');
    },
    /* the diesel dies, and with it the two lamps */ 'dagdu in his cab': S => {
      S.later(0.95, () => grey(S));
      return S.view(
        P(0.55, 1.52, 0.75),
        () => {
          const e = S.A.dagdu.eyeS();
          return [e[0], e[1] - 0.02, e[2]];
        },
        {
          p2: P(0.52, 1.53, 0.95),
          a: S.A.dagdu,
          mm: 38,
          at: [0.42, 0.42],
          T: 2.6,
          hand: 0.3,
          dur: 6,
          raw: 1,
          foc: S.A.dagdu,
          name: 'dagdu in his cab',
        },
      );
    },
    dagdu1: S => ({ shot: cab(S), gap: 0.45 }),
    bouncer11: S => {
      const b = S.A.bouncer1;
      return {
        shot: S.view(P(0.02, 1.7, 3.82), () => b.eyeS(), {
          a: b,
          mm: 44,
          at: [0.46, 0.4],
          T: 2.4,
          hand: 0.4,
          dur: 3,
          raw: 1,
          foc: b,
          name: 'the man below',
        }),
        gap: 0.55,
      };
    },
    dagdu2: S => ({ shot: cab(S), gap: 1.7 }),
    /* the last word belongs to a dead man, and it is heard by his son */
    dagdu3: S => ({
      shot: cab(S, { mm: 90, p2: P(0.02, 1.57, 3.2), name: 'three times' }),
      stay: 0,
      on: {
        1.05: () => {
          const r = S.A.raghu;
          r.look = S.A.dagdu;
          r.feel('smile', 0.4);
          S.score('home', { in: 2.5, wait: 0.8 });
          S.cut(S.on('raghu', { b: 'dagdu', size: 'cu', from: 30, push: 0.06, dur: 5 }));
          S.later(2.0, () => {
            for (const id in ROW) if (S.A[id]) S.A[id].look = S.A.dagdu;
            S.cut(bay(S, 'the lane stands with him', { p2: P(-2.5, 1.3, -4.2), T: 4 }));
          });
        },
      },
      gap: 5.0,
    }),
  };
  Q.M08_end = {
    /* the rain is over: the open bays are far behind them, and the daylight comes from there */ start: S => {
      S.lamps({
        exp: 0.62,
        key: { yaw: out() + 16, col: [0.98, 0.99, 1], k: 0.96, soft: 0.5, el: 10 },
        rim: { col: [1, 0.86, 0.62], k: 0.55, el: 40 },
        fill: 0.07,
        amb: 0.34,
      });
      S.A.raghu.turn(S.A.savita);
      S.A.savita.turn(S.A.raghu);
    },
    savita1: line('savita', 'raghu', 'mcu', { from: 36, gap: 0.5 }),
    raghu1: line('raghu', 'savita', 'mcu', { from: 34, gap: 0.4 }),
    savita2: line('savita', 'raghu', 'cu', { from: 30, re: hit('raghu', 'savita', 0.64, 'cu') }),
    raghu2: () => ({ stay: 1, gap: 1.0 }),
    /* a key goes from hand to hand, and she does not let go at once */ savita3: S => {
      const a = S.A.savita,
        r = S.A.raghu;
      a.drop('give');
      r.drop('take');
      S.pass(a, r, 'key', { sfx: 'clink', t: 0.9, hold: 1.1 });
      return {
        shot: S.insert(H().half(r, a, 1.12), H().across(S, r, a, 22), { H: 0.34, dur: 4, name: 'she does not let go at once' }),
        gap: 1.0,
      };
    },
    raghu3: line('raghu', 'savita', 'cu', { from: 30, gap: 0.4 }),
    savita4: line('savita', 'raghu', 'cu', { from: 28, push: 0.06, gap: 0.9 }),
    savita5: () => ({ stay: 1, face: 'smile', fk: 0.35, gap: 1.3 }),
  };

  /* ---------- M09: the chair nobody sits in ---------- */
  const CH = [-3.42, 1.92],
    frame = (S, name, o) =>
      S.view(
        P(-1.35, 1.06, 4.75),
        P(-3.42, 0.83, 1.95),
        Object.assign({ p2: P(-1.48, 1.05, 4.57), mm: 32, T: 2.4, hand: 0.22, dur: 8, raw: 1, foc: () => P(CH[0], 0.85, CH[1]), name }, o),
      ),
    /* it stands on the ground beside the chair */ glass = S =>
      S.insert(() => P(-3.02, 0.055, 2.22), [out() + 26, 20], { H: 0.4, mm: 70, T: 2.2, hand: 0.25, dur: 6, name: 'the second glass' }),
    bulb = { key: { col: [1, 0.82, 0.56], k: 1.04, soft: 0.32, el: 42 }, rim: { col: [1, 0.72, 0.42], k: 0.85 }, fill: 0.075, amb: 0.27 };
  Q.M09_open = {
    'the chair': S => frame(S, 'the chair'),
    tai1: line('tai', 'courier9', 'cu', { from: 26, gap: 0 }),
    gawde1: line('gawde', 'courier9', 'cu', { from: 30, gap: 0 }),
    rustom1: line('rustom', 'courier9', 'cu', { from: 28, gap: 0.1 }),
    /* he has frozen half way down */ courier91: line('courier9', 'tai', 'ms', { from: 30, gap: 0.3 }),
    tai2: line('tai', 'courier9', 'mcu', { from: 34, gap: 0.7 }),
    courier92: line('courier9', 'tai', 'mcu', { cut: 0.1, from: 34, gap: 0.2 }),
    tai3: S => ({ shot: S.ots('tai', 'courier9'), gap: 0.4 }),
    /* what he looks at is seen before the question is over */ courier93: S => ({
      stay: 0,
      cut: 0.5,
      shot: S.view(P(-4.1, 0.74, 2.8), P(-4.72, 0.33, 1.76), {
        p2: P(-4.14, 0.7, 2.7),
        mm: 65,
        T: 2.2,
        hand: 0.25,
        dur: 4,
        raw: 1,
        name: 'a full glass',
      }),
      gap: 0.5,
    }),
    'close tai': S => S.on('tai', { b: 'raghu', size: 'cu', from: 30, push: 0.07, dur: 6, name: 'close tai' }),
    'close raghu': S => S.on('raghu', { b: 'tai', size: 'cu', from: 32, push: 0.13, dur: 11, name: 'close raghu' }),
  };
  Q.M09_light = {
    /* the last blue of the day, until the lamp on the desk burns */ start: S =>
      S.lamps({ key: { col: [0.58, 0.7, 1], k: 0.5, soft: 0.6, el: 30 }, rim: { col: [0.6, 0.7, 1], k: 0.5 }, fill: 0.04, amb: 0.2 }),
    'the lamp': S =>
      S.view(P(5.15, 1.32, -0.85), P(7.3, 1.1, -2.05), {
        p2: P(5.45, 1.3, -1.02),
        mm: 45,
        T: 2.4,
        hand: 0.3,
        dur: 5,
        raw: 1,
        name: 'the lamp',
      }),
    rustom2: S => {
      lit('desk')(S);
      return line('rustom', 'raghu', 'cu', { from: 34, re: hit('raghu', 'rustom', 0.92, 'cu'), gap: 1.6 })(S);
    },
  };
  Q.M09_chair = {
    start: S => S.lamps(bulb),
    'he sits': S => frame(S, 'he sits', { a: S.A.raghu }),
    'close gawde': S => S.on('gawde', { b: 'raghu', size: 'cu', from: 34, name: 'close gawde' }),
    'close shinde': S => S.on('shinde', { b: 'raghu', size: 'cu', from: 32, name: 'close shinde' }),
    'close neighbour': S => S.on('neighbour', { b: 'raghu', size: 'cu', from: 34, name: 'close neighbour' }),
    /* from the lane, where both faces can be seen: he sits, she stands before him with two glasses */ two: S =>
      S.view(P(-1.75, 1.3, 3.95), P(-3.62, 1.16, 2.25), {
        p2: P(-1.92, 1.28, 3.72),
        a: S.A.raghu,
        mm: 40,
        T: 2.6,
        hand: 0.3,
        dur: 6,
        raw: 1,
        foc: S.A.raghu,
        name: 'two',
      }),
    tai1: line('tai', 'raghu', 'mcu', { from: 36, re: hit('raghu', 'tai', 0.55, 'mcu'), gap: 0.6 }),
    raghu1: () => ({ stay: 1, gap: 1.0 }),
    /* her face as long as she speaks, and then what it was about */ tai2: S => ({
      shot: S.on('tai', { b: 'raghu', size: 'cu', from: 28, push: 0.09, dur: 5 }),
      on: { 1.5: () => S.cut(glass(S)) },
      gap: 2.6,
    }),
    'close raghu': S => S.on('raghu', { size: 'cu', side: 1, from: 30, push: 0.11, dur: 7, name: 'close raghu' }),
    tai3: line('tai', 'raghu', 'mcu', { from: 32, re: hit('raghu', 'tai', 0.62, 'cu', { push: 0.08, from: 28 }), gap: 1.1 }),
    tai4: S => ({ shot: S.ots('tai', 'raghu'), gap: 0.8 }),
    alone: S => frame(S, 'alone', { a: S.A.raghu }),
  };
  Q.M09_voice = {
    /* the telephone lies in the open hand and lights one side of his face, the bulb over the stall the other */
    start: S => {
      S.lamps({
        key: { col: [0.72, 0.86, 1.06], k: 0.6, soft: 0.5, el: -30 },
        rim: { col: [1, 0.74, 0.44], k: 1.25, el: 40 },
        fill: 0.05,
        amb: 0.24,
      });
      const r = S.A.raghu;
      r.hold('R', 'phoneR', 'lap');
      r.look = r.atHand('phoneR');
    },
    'close raghu#1': S => {
      const r = S.A.raghu;
      return S.insert(() => r.where('phoneR') || P(-3.3, 0.75, 2.2), [out() - 28, 42], { H: 0.34, T: 2.4, dur: 4, name: 'one message' });
    },
    /* one long look at somebody who listens, almost still */ /* a post of the stall stands on his right: always from his left */ 'he listens':
      S => S.on('raghu', { size: 'mcu', side: 1, from: 24, push: 0.36, dur: 16, hand: 0.18, name: 'he listens' }),
    'the second glass': S => glass(S),
    'close raghu#2': S => S.on('raghu', { size: 'cu', side: 1, from: 44, push: 0.08, dur: 14, hand: 0.18, name: 'the last sentences' }),
    'the lane after the message': S =>
      S.score('loss', { in: 4, vol: 0.85, wait: 1.5 }) &&
      S.view(P(0.35, 1.55, 7.3), P(-3.1, 1.3, 1.6), {
        p2: P(0.75, 1.75, 8.3),
        mm: 30,
        T: 4,
        hand: 0.2,
        dur: 7,
        raw: 1,
        name: 'the lane after the message',
      }),
    /* she above, he below, each of them looking the wrong way: the lens goes so wide that both are in it */ 'one floor up': S => {
      const m = S.A.savita,
        r = S.A.raghu,
        w = GRJ.w(1.68, 0.55),
        far = (a, t, dy) => () => {
          const y = a.b.yaw + t;
          return [a.x + Math.sin(y) * 3, a.eye()[1] + dy, a.z + Math.cos(y) * 3];
        };
      /* before the lit window. Both of them look out into the lane: neither can see the other */ m.put(w[0], w[1], GRJ.yaw, m.y);
      S.later(2.3, () => {
        m.look = far(m, 0.2, -0.75);
        r.look = far(r, -0.25, -0.45);
      });
      const top = m.y - S.A.raghu.y + 1.85,
        h = (top - 0.2) / 2,
        d = 7.6,
        e = P(-0.95, 0.2 + h, 0.9);
      return S.view(P(-1.2, 1.7, 0.9 + d), e, {
        mm: clamp((7.66 * d) / h, 16, 35),
        T: 4,
        hand: 0.15,
        dur: 14,
        raw: 1,
        name: 'one floor up',
      });
    },
    raghu2: line('raghu', null, 'mcu', { side: 1, from: 30, gap: 0.8 }),
    savita3: line('savita', null, 'cu', { from: 24, gap: 0.5 }),
    raghu3: line('raghu', null, 'cu', { side: 1, from: 26, push: 0.11, re: hit('savita', null, 0.86, 'cu', { from: 30 }), gap: 2.5 }),
    savita4: () => ({ stay: 1, gap: 0.7 }),
    raghu4: line('raghu', null, 'cu', { side: 1, from: 36, gap: 1.4 }),
    savita5: line('savita', null, 'cu', { from: 30, push: 0.06, gap: 1.3 }),
    /* the well-known frame once more, and from there down to the two glasses */ 'the chair, two glasses': S =>
      S.view(P(-1.48, 1.05, 4.57), P(-3.42, 0.83, 1.95), {
        p2: P(-2.28, 0.36, 3.28),
        l2: P(-3.08, 0.24, 2.16),
        mm: 32,
        T: 2.8,
        hand: 0.2,
        dur: 4.2,
        ease: 'io',
        raw: 1,
        foc: () => P(-2.98, 0.1, 2.18),
        name: 'the chair, two glasses',
      }),
  };

  /* ---------- M10: an offer from each side of the door, and what either of them costs ---------- */
  /* the next time the story lets somebody do "was", his hand goes to a real place instead: at() a point, o: side, palm, fingers as in the pose touch */
  const reach = (a, was, at, o) => {
      a.g = function (k, q) {
        const g = Actor.prototype.g;
        if (k !== was) return g.call(this, k, q);
        delete a.g;
        return g.call(this, 'touch', Object.assign({ side: 'R', d: 1.9, in: 0.65, out: 0.6, P: at }, o));
      };
    },
    east = () => [Math.cos(GRJ.yaw), 0, -Math.sin(GRJ.yaw)],
    south = (dy = -0.1) => [Math.sin(GRJ.yaw), dy, Math.cos(GRJ.yaw)],
    /* a glass on the open ledger, and a right hand round it */ onPage = (a, was) => {
      const B = m10Spot();
      reach(a, was, () => P(B[0] - 0.045, B[1] + 0.055, B[2] - 0.012), {
        n: east,
        f: () => south(-0.12),
        cu: [0.4, 0.42, 0.44, 0.46, 0.48],
        bend: 0.16,
      });
    };
  Q.M10_night = { start: lit('naked') };
  /* white cold light out of an open door, everything else nearly black */ Q.M10_cold = {
    start: S =>
      S.lamps({
        key: { yaw: ((S.yaw + PI) * 180) / Math.PI, col: [0.82, 0.93, 1.1], k: 1.0, soft: 0.5, el: 6 },
        rim: { col: [1, 0.74, 0.42], k: 0.45, el: 40 },
        fill: 0.04,
        amb: 0.16,
      }),
  };
  Q.M10_open = {
    start: lit('inside'),
    imran1: line('imran', 'raghu', 'mcu', { from: 34, gap: 0 }),
    philomena1: line('philomena', 'raghu', 'mcu', { cut: -0.15, from: 34, gap: 0.5 }),
    raghu1: line('raghu', 'imran', 'mcu', { from: 32, gap: 0.3 }),
    imran2: line('imran', 'raghu', 'mcu', { from: 34, re: hit('raghu', 'imran', 0.68, 'mcu') }),
    raghu2: () => ({ stay: 1, gap: 0.2 }),
    imran3: line('imran', 'raghu', 'cu', { from: 30, gap: 0.4 }),
    philomena2: line('philomena', 'raghu', 'mcu', { from: 34, push: 0.07, re: hit('raghu', 'philomena', 0.74, 'mcu') }),
    imran4: line('imran', 'raghu', 'cu', { from: 32, gap: 0.1 }),
    philomena3: line('philomena', 'raghu', 'cu', { from: 30, gap: 0.6 }),
    'close raghu': S => S.on('raghu', { b: 'imran', size: 'cu', from: 28, push: 0.08, dur: 5, name: 'close raghu' }),
  };
  /* he does not look at the page, he looks at the street */
  Q.M10_split = {
    start: lit('naked'),
    raghu2: line('raghu', 'imran', 'cu', { from: 30, gap: 0.4 }),
    imran2: line('imran', 'raghu', 'cu', { from: 36, re: hit('raghu', 'imran', 0.74, 'cu', { from: 28 }), gap: 1.3 }),
  };
  Q.M10_lunch = {
    start: S => {
      S.A.philomena.turn(S.A.raghu);
      S.A.raghu.turn(S.A.philomena);
    },
    raghu1: line('raghu', 'philomena', 'mcu', { from: 34, gap: 0.2 }),
    philomena2: line('philomena', 'raghu', 'mcu', { from: 34, gap: 0.5 }),
    /* he reads it off the paper */ raghu2: line('raghu', 'philomena', 'cu', { cut: 0.15, from: 36, gap: 0.5 }),
    philomena3: line('philomena', 'raghu', 'mcu', { from: 32, push: 0.08, re: hit('raghu', 'philomena', 0.6, 'cu') }),
    /* he says it to the paper, and only then looks up at her */ raghu3: line('raghu', 'philomena', 'cu', {
      from: 30,
      push: 0.07,
      on: {
        0.55: () => {
          const r = who('raghu');
          if (r) r.look = undefined;
        },
      },
      gap: 0.7,
    }),
    /* she serves while she says it, and only then looks up */ philomena4: line('philomena', 'raghu', 'cu', {
      from: 28,
      push: 0.07,
      on: {
        0.1: () => {
          const p = who('philomena'),
            r = who('raghu');
          if (p && r) p.look = [(p.x + r.x) / 2, p.y + 0.8, (p.z + r.z) / 2];
        },
        0.62: () => {
          const p = who('philomena');
          if (p) p.look = undefined;
        },
      },
      gap: 1.7,
    }),
  };
  /* the friendliest man of the week. He never looks at the book, and nobody points it out */
  Q.M10_sarin = {
    start: S =>
      S.lamps({
        key: { yaw: out() + 24, col: [1, 0.8, 0.56], k: 1.02, soft: 0.36, el: 12 },
        rim: { col: [0.62, 0.7, 0.92], k: 0.6 },
        fill: 0.08,
        amb: 0.34,
      }),
    /* the shoes first, then the man */ 'clean shoes': S => {
      const n = S.A.sarin,
        k = t => smooth(1.5, 4.1, t),
        mix = (a, b, q) => a.map((v, i) => lerp(v, b[i], q)),
        a = P(2.0, 0.3, -1.5),
        b = P(1.75, 1.44, -2.3);
      return S.view(
        t => mix(a, b, k(t)),
        t => {
          const e = n.eyeS();
          return [e[0], lerp(n.y + 0.16, e[1], k(t)), e[2]];
        },
        { a: n, mm: 42, at: [0.5, 0.42], T: 2.4, hand: 0.4, dur: 8, raw: 1, name: 'clean shoes' },
      );
    },
    /* over his shoulder: the photograph is sharp, not he */ 'he admires': S =>
      S.view(P(6.72, 1.6, -2.66), P(8.5, 1.58, -1.75), {
        p2: P(6.95, 1.6, -2.52),
        a: S.A.sarin,
        mm: 50,
        T: 2.0,
        hand: 0.35,
        dur: 10,
        raw: 1,
        foc: () => P(8.95, 1.62, -1.72),
        name: 'he admires',
      }),
    /* he looks for a place, and of all places takes this one */ 'where to put it': S => {
      onPage(S.A.sarin, 'give');
      const B = m10Spot();
      return S.view(P(6.3, 1.24, -1.02), () => P(B[0], B[1] + 0.06, B[2]), {
        p2: P(6.42, 1.18, -1.14),
        mm: 65,
        T: 2.4,
        hand: 0.3,
        dur: 6,
        raw: 1,
        foc: () => P(B[0], B[1] + 0.04, B[2]),
        name: 'where to put it',
      });
    },
    /* first the finger and the smile above it, then what it has written */ 'a finger in the dust': S => {
      const n = S.A.sarin,
        t0 = S.t,
        tip = () => {
          const q = clamp((S.t - t0 - 0.45) / 1.7, 0, 1);
          return P(lerp(-1.24, -0.84, q), 0.932 + 0.006 * Math.abs(Math.sin(q * 19)), -1.52 + 0.035 * Math.sin(q * 23));
        };
      reach(
        n,
        'point',
        () => {
          const p = tip(),
            e = east();
          return [p[0] + e[0] * 0.115, p[1] + 0.04, p[2] + e[2] * 0.115];
        },
        {
          d: 2.7,
          in: 0.42,
          n: () => [0, -1, 0],
          f: () => {
            const e = east();
            return [-e[0], -0.24, -e[2]];
          },
          cu: [0.35, 0.02, 0.66, 0.76, 0.82],
          bend: 0.34,
        },
      );
      /* then they look at each other again */ S.later(3.2, () => {
        for (const a of [n, S.A.raghu, S.A.kavya]) if (a) a.look = undefined;
      });
      S.later(1.42, () =>
        S.cut(
          S.view(P(-0.52, 1.66, -0.42), P(-1.14, 0.93, -1.54), {
            p2: P(-0.6, 1.6, -0.52),
            mm: 45,
            T: 2.8,
            hand: 0.3,
            dur: 6,
            raw: 1,
            foc: () => P(-1.16, 0.92, -1.54),
            name: 'one crore twenty lakh',
          }),
        ),
      );
      return S.view(P(-2.2, 1.15, -0.78), P(-0.55, 1.28, -1.46), {
        mm: 32,
        T: 2.2,
        hand: 0.35,
        dur: 4,
        raw: 1,
        a: n,
        foc: () => (S.t - t0 < 0.9 ? tip() : n.eyeS()),
        name: 'a finger in the dust',
      });
    },
    sarin1: line('sarin', 'raghu', 'mcu', {
      from: 34,
      face: 'friendly',
      fk: 0.8,
      on: {
        0.3: () => {
          const n = who('sarin');
          if (n) n.look = [n.x, n.y, n.z + 0.8];
        },
        0.78: () => {
          const n = who('sarin');
          if (n) n.look = undefined;
        },
      },
      gap: 0.35,
    }),
    raghu1: line('raghu', 'sarin', 'mcu', { from: 34, gap: 0.5 }),
    sarin2: S => ({ re: [0.6, () => S.on('raghu', { b: 'sarin', size: 'cu', from: 32 })], gap: 0.5 }),
    raghu2: () => ({ stay: 1, gap: 0.25 }),
    /* the name falls, and it is Arjun who is seen */ sarin4: line('sarin', 'raghu', 'mcu', {
      from: 34,
      re: hit('raghu', 'sarin', 0.36, 'cu', { from: 30 }),
      gap: 0.4,
    }),
    raghu3: line('raghu', 'sarin', 'cu', { from: 32, gap: 0.3 }),
    sarin5: line('sarin', 'raghu', 'cu', { from: 32, face: 'friendly', fk: 0.7, gap: 0.3 }),
    kavya1: line('kavya', 'raghu', 'mcu', { from: 36, re: hit('raghu', 'kavya', 0.72, 'cu') }),
    sarin6: line('sarin', 'raghu', 'cu', { from: 30, push: 0.08, re: hit('raghu', 'sarin', 0.66, 'cu', { from: 26 }), gap: 1.3 }),
    raghu4: () => ({ stay: 1, gap: 0.8 }),
    sarin7: line('sarin', 'raghu', 'mcu', { from: 34, face: 'friendly', fk: 0.8, gap: 0.3 }),
  };
  Q.M10_ring = {
    start: S => {
      /* the car whose bonnet he wipes */ if (S.ctx && S.ctx.dusty) S.v = S.ctx.dusty;
      lit('desk')(S);
    },
    'his glass': S => {
      onPage(S.A.raghu, 'take');
      const B = m10Spot();
      return S.view(P(6.5, 1.1, -1.3), () => P(B[0], B[1] + 0.05, B[2]), {
        p2: P(6.58, 1.05, -1.38),
        mm: 65,
        T: 2.4,
        hand: 0.25,
        dur: 6,
        raw: 1,
        foc: () => P(B[0], B[1] + 0.03, B[2]),
        name: 'his glass',
      });
    },
    raghu1: line('raghu', 'kavya', 'cu', { from: 30, push: 0.12, re: hit('kavya', 'raghu', 0.8, 'cu'), gap: 0.6 }),
    kavya1: () => ({ stay: 1, gap: 0.5 }),
    kavya2: S => ({ shot: S.ots('kavya', 'raghu', { push: 0.05 }), gap: 0.7 }),
    raghu2: line('raghu', 'kavya', 'cu', { from: 28, push: 0.07, gap: 1.2 }),
    kavya3: line('kavya', 'raghu', 'mcu', { from: 36, gap: 0.15 }),
    raghu3: line('raghu', 'kavya', 'cu', { from: 30, gap: 1.3 }),
  };
}
