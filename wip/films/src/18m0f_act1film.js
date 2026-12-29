/* ============================================================
   18m0f  ACT I, THE PICTURES: camera, light and acting of the films of mission 1. Who is there, what is said and how it ends stands in 18m0_act1.js; here only run() is replaced.
          One thought for every shot. Whoever listens is shown while the other one still talks. A thing that counts (a key, a hand, two bank notes, a red line) gets a picture of its own,
          and the light always comes from something that is really there
   ============================================================ */
{
  const G = (u, y, v) => GRJ.p(u, y, v),
    D = 180 / Math.PI,
    /* seen from the side on which the camera stands, el degrees from above: for hands that meet between two people */ across = (
      S,
      a,
      b,
      el = 20,
    ) => [(Math.atan2(b.x - a.x, b.z - a.z) + S.side * 1.25) * D, el],
    half = (a, b, y) => () => [(a.x + b.x) / 2, Math.min(a.y, b.y) + y, (a.z + b.z) / 2],
    /* the place of a line in his father's open ledger (x = how far along the line); above() = the lens over it, as he sees it */ row = (
      id,
      x = 0.5,
    ) => {
      const on = typeof RBOOK !== 'undefined' && RBOOK.U;
      if (on && typeof rbLayout === 'function' && !RBOOK.P) rbLayout();
      const q = on && RBOOK.rows[id];
      return q
        ? G(RBOOK.U[0] + (q[1] ? -1 : 1) * RBOOK.w * x, 0.775, RBOOK.U[1] + RBOOK.h / 2 - RBOOK.h * (q[2] + 0.02))
        : G(7.17 + (x - 0.5) * 0.2, 0.775, -1.8);
    },
    above = at => {
      const a = G(7.17, 0, -2.0),
        b = G(7.17, 0, -1.8);
      return () => {
        const q = at();
        return [q[0] + (a[0] - b[0]) * 1.15, q[1] + 0.3, q[2] + (a[2] - b[2]) * 1.15];
      };
    },
    /* a hand on somebody's cheek: the palm lies on the side of the face, the fingers reach the ear. m = 1: her right hand on his left cheek, -1: her left hand on his right one */
    cheek = (who, m = 1) => {
      const f = () => [Math.sin(who.b.yaw), Math.cos(who.b.yaw)];
      return {
        side: m > 0 ? 'R' : 'L',
        P: () => {
          const e = who.eye(),
            [s, c] = f();
          return [e[0] + c * 0.074 * m - s * 0.045, e[1] - 0.062, e[2] - s * 0.074 * m - c * 0.045];
        },
        n: () => {
          const [s, c] = f();
          return [-c * m, 0, s * m];
        },
        f: () => {
          const [s, c] = f();
          return [-s * 0.45, 0.86, -c * 0.45];
        },
        cu: 0.1,
        pole: [-0.6 * m, -1, -0.1],
      };
    },
    /* a thing in somebody's hands as he sees it himself */ own = (S, a, at, o) =>
      S.view(
        () => {
          const e = a.eyeS(),
            y = a.b.yaw;
          return [e[0] + Math.sin(y) * 0.03, e[1] + 0.02, e[2] + Math.cos(y) * 0.03];
        },
        at,
        Object.assign({ a, own: 1, mm: 50, T: 3.4, hand: 0.45, dur: 6, w: 5, at: [0.5, 0.5], foc: at }, o),
      );
  /* somebody looks for a memory: past the lens, a little up, so that it is his eyes that we see */ const aside = (
    a,
    b,
    t = 0.85,
    up = 0.1,
  ) => {
    const C = camera.position,
      y = Math.atan2(b.x - a.x, b.z - a.z),
      k = Math.sign(wrapA(Math.atan2(C.x - a.x, C.z - a.z) - y)) || 1;
    return [a.x + Math.sin(y + k * t) * 3, a.y + 1.58 + up, a.z + Math.cos(y + k * t) * 3];
  };
  /* for other films of the garage */ CINE.garage = { across, half, row, above, cheek, own, aside };

  /* ---------- the kerb outside the station: a car that steams, half an umbrella, a friend ---------- */
  if (SCN.M01_imran)
    SCN.M01_imran.run = function* (S) {
      const r = S.A.raghu,
        m = S.A.imran,
        v = S.v,
        P = S.P,
        hood = () => inCar(v, 0, 1.0, 1.55);
      S.lamps({ key: { col: [0.86, 0.93, 1.02], k: 0.92, soft: 0.6 }, rim: { col: [1, 0.72, 0.42], k: 1.25 }, fill: 0.14, amb: 0.42 });
      r.p.wetK = 0.4;
      m.p.wetK = 0.3;
      S.undo.push(() => {
        r.p.wetK = m.p.wetK = undefined;
        r.noRest = m.noRest = 0;
        m.ub = undefined;
      });
      r.noRest = m.noRest = 1;
      m.hold('L', 'umbrellaB', 'umb');
      /* from behind him, as he was seen a moment ago */ ACTI.cough(v, 0.7);
      m.feel('friendly', 0.9);
      r.walk(...P(1.75, 2.6), { sp: 1.35 });
      S.cut(S.follow(r, { size: 'ms', mm: 35, from: 204, at: 0.33, h: 0.04, dur: 6, foc: m, hand: 1, name: 'the car that coughs' }));
      yield 1.5;
      yield* S.say(
        'imran',
        [
          'Look at you. Five years, and still no umbrella.',
          'देखो इसको। पाँच साल हो गए, छाता अब भी नहीं।',
          'बघा याला. पाच वर्षं झाली, छत्री अजूनही नाही.',
        ],
        {
          cut: 0.35,
          shot: S.on(m, { b: r, size: 'mcu', from: 32, push: 0.08 }),
          re: [0.74, () => S.on(r, { b: m, size: 'mcu', from: 28 })],
          gap: 0.2,
        },
      );
      yield* S.until(S.there(r), 3);
      r.turn(m);
      m.turn(r);
      /* the wet hair out of his face first, then the answer */ r.habit('hair');
      r.feel('smile', 0.7);
      yield 0.55;
      yield* S.say('raghu', ['I was told somebody would bring one.', 'सुना था कोई लेके आएगा।', 'कोणीतरी घेऊन येईल, असं ऐकलं होतं.'], {
        stay: 1,
        gap: 0.3,
      });
      /* he looks up at what is left of it, and lets it go */ {
        const up = () => {
          const e = m.eye(),
            t = m.b.yaw;
          return [e[0] + Math.sin(t) * 0.62, e[1] + 0.56, e[2] + Math.cos(t) * 0.62];
        };
        m.look = up;
        S.cut(S.on(m, { b: r, size: 'mcu', from: 34 }));
        yield 0.85;
        m.look = r;
        m.feel('smile', 0.9);
        S.toss(m);
        yield 0.3;
      }
      /* they step up to each other. A second too long: first his face over Imran's shoulder, then the other one's, and that one has his eyes open */ S.cut(
        S.duo(r, m, { size: 'ms', rake: 18, push: 0.3, dur: 5, lamps: { fill: 0.24, amb: 0.5 }, name: 'five years' }),
      );
      yield* S.embrace(r, m, { d: 4.8, hold: 0.8 });
      const over = (a, b, name) => {
        const l = hyp(a.x - b.x, a.z - b.z) || 1,
          ux = (a.x - b.x) / l,
          uz = (a.z - b.z) / l,
          e = a.eye();
        S.cut(
          S.view([b.x - ux * 0.62 - uz * 0.36, e[1] + 0.05, b.z - uz * 0.62 + ux * 0.36], () => a.eyeS(), {
            a,
            mm: 42,
            at: [0.46, 0.38],
            T: 2,
            hand: 0.5,
            dur: 4,
            raw: 1,
            foc: a,
            lamps: { fill: 0.2 },
            name,
          }),
        );
      };
      r.eyesShut(1.9);
      over(r, m, "over Imran's shoulder");
      yield 1.65;
      m.feel('sad', 0.6);
      over(m, r, 'over his shoulder');
      yield 1.75;
      ACTI.cough(v, 0.9);
      m.feel('friendly', 0.4);
      r.look = m.look = hood;
      {
        const h = hood(),
          q = P(0.98, 1.35);
        m.walk(...q, { sp: 0.9, yaw: Math.atan2(h[0] - q[0], h[2] - q[1]) });
        r.turn([h[0], h[2]]);
      }
      S.cut(
        S.view(
          inCar(v, -1.05, 1.3, 3.7),
          () => {
            const a = r.eyeS(),
              b = m.eyeS();
            return a.map((q, i) => (q + b[i]) / 2);
          },
          { a: m, mm: 50, at: [0.52, 0.36], T: 2.8, foc: m, see: [m], name: 'both look at the car' },
        ),
      );
      yield 1.45;
      m.turn(r);
      r.turn(m);
      r.look = m.look = undefined;
      yield* S.say(
        'imran',
        [
          'They wanted to begin at six. Your mother said: we wait for Arjun.',
          'छह बजे शुरू करना था। तेरी माँ ने कहा, अर्जुन का इंतज़ार करेंगे।',
          'सहाला सुरू करायचं होतं. तुझी आई म्हणाली, अर्जुनची वाट बघू.',
        ],
        {
          shot: S.ots(m, r),
          on: {
            0.62: () => {
              r.g('neck');
              /* ashamed: down and away from him, not away from us */ S.later(0.12, () => {
                r.look = aside(r, m, 0.8, -0.95);
              });
            },
          },
          re: [0.5, () => S.on(r, { b: m, size: 'cu', from: 32, push: 0.05 })],
          gap: 0.35,
        },
      );
      r.look = undefined;
      r.feel('worry', 0.55);
      yield* S.say('raghu', ['How is she?', 'कैसी है वो?', 'कशी आहे ती?'], { stay: 1, gap: 0.2 });
      yield* S.say(
        'imran',
        [
          'She has cooked for forty people. She has not eaten.',
          'चालीस लोगों का खाना बनाया है। ख़ुद नहीं खाया।',
          'चाळीस जणांचं जेवण केलंय. स्वतः नाही जेवली.',
        ],
        { cut: 0.1, shot: S.on(m, { b: r, size: 'mcu', from: 30 }), re: [0.63, () => S.on(r, { b: m, size: 'cu', from: 30 })], gap: 0.95 },
      );
      /* the key. She needs somebody who knows her */ m.feel('friendly', 0.7);
      m.hold('R', 'key', 'low');
      const d = S.pass(m, r, 'key', { sfx: 'clink', t: 0.8 });
      S.cut(S.insert(half(r, m, 1.12), across(S, r, m), { H: 0.36, dur: 3, name: 'the key' }));
      yield d * 0.72;
      r.feel('smile', 0.6);
      yield* S.say(
        'imran',
        ['You drive. I want to see whether you still know the way.', 'तू चला। देखूँ, रास्ता याद है कि नहीं।', 'तू चालव. बघू, रस्ता आठवतो का.'],
        { cut: 0.25, shot: S.ots(m, r, { push: 0.08 }), re: [0.68, () => S.on(r, { b: m, size: 'mcu', from: 28 })], gap: 0.5 },
      );
    };

  /* ---------- the yard: a blue tarpaulin in the rain, ten people in white, one empty chair ---------- */
  if (SCN.M01_farewell)
    SCN.M01_farewell.run = function* (S) {
      const r = S.A.raghu,
        aai = S.A.savita,
        k = S.A.kavya,
        u = S.A.rustom,
        m = S.A.imran,
        pic = G(-7.1, 1.0, -3.02),
        flame = G(-6.8, 0.845, -2.9),
        W = (a, b) => GRJ.w(a, b);
      S.lamps({
        key: { col: [0.86, 0.93, 1.0], k: 0.85, soft: 0.7, el: 34 },
        rim: { col: [1, 0.72, 0.44], k: 0.85 },
        fill: 0.1,
        amb: 0.46,
      });
      r.look = pic;
      r.feel('sad', 0.35);
      r.drop();
      r.noRest = 1;
      r.p.wetK = 0.12;
      S.undo.push(() => {
        r.noRest = 0;
        r.p.wetK = undefined;
      });
      /* every chair is taken but the one beside him; his friend stands with the others at the back */ {
        const g = S.A.g5,
          q = GRJ.at('guest', 3);
        if (g) {
          g.sit(q[0], q[2], q[3], q[1] + 0.45);
          g.anim = 'sit1';
        }
        if (m) m.put(...W(-5.05, 0.45), GRJ.yaw - 2.7);
      }
      /* the flame, and behind it somebody who has only just come */ S.cut(
        S.view(G(-6.62, 0.8, -3.38), () => r.eyeS(), {
          a: r,
          p2: G(-6.65, 0.81, -3.35),
          mm: 40,
          at: [0.36, 0.29],
          T: 1.8,
          hand: 0.3,
          dur: 6,
          raw: 1,
          foc: () => flame,
          name: 'the small lamp',
        }),
      );
      yield 1.9;
      S.pull(r, 1.4);
      yield 2.5;
      /* from above, under the edge of the tarpaulin: the rows, the table, and beside him one white chair. She comes to him */ aai.walk(
        [W(-7.3, -1.8), W(-7.08, -0.64)],
        { sp: 0.75 },
      );
      S.cut(
        S.view(G(-6.5, 2.62, 2.6), G(-7.32, 0.55, -0.5), {
          p2: G(-6.58, 2.46, 2.25),
          mm: 32,
          dur: 7,
          T: 5.6,
          hand: 0.25,
          raw: 1,
          name: 'one chair is empty',
        }),
      );
      yield 3.2;
      yield* S.until(S.there(aai), 3);
      S.nudge(aai, ...W(-7.08, -0.615));
      aai.turn(r);
      r.turn(aai);
      r.look = undefined;
      S.cut(S.duo(r, aai, { size: 'mcu', rake: 14, push: 0.1, dur: 5, name: 'her hand' }));
      aai.g('touch', Object.assign({ d: 6.2, in: 0.9, out: 0.8 }, cheek(r, -1)));
      yield 0.9;
      r.eyesShut(1.1, { smile: 0, browIn: 0.7 });
      yield 1.0;
      yield* S.say('savita', ['You came.', 'आ गया तू।', 'आलास.'], { mr: 1, shot: S.ots(aai, r, { push: 0.05 }), gap: 0.7 });
      yield* S.say('raghu', ['I came late, Aai.', 'देर से आया, आई।', 'उशिरा आलो, आई.'], {
        mr: 1,
        shot: S.on(r, { b: aai, size: 'cu', from: 26 }),
        gap: 0.55,
      });
      yield* S.say('savita', ['He was always late too. Sit with us.', 'वो भी हमेशा देर से आते थे। बैठ।', 'तेही नेहमी उशिराच यायचे. बस.'], {
        mr: 1,
        cut: 0.3,
        shot: S.on(aai, { b: r, size: 'cu', from: 30 }),
        re: [0.74, () => S.on(r, { b: aai, size: 'mcu', from: 30 })],
        gap: 0.5,
      });
      /* his sister stays where she is */ aai.walk(...GRJ.w(-8.3, -2.6), { sp: 0.7 });
      r.turn(k);
      r.look = k;
      k.look = undefined;
      yield* S.say('kavya', ['The train was at six forty, Anna.', 'ट्रेन छह चालीस की थी, अण्णा।', 'ट्रेन सहा चाळीसची होती, अण्णा.'], {
        mr: 1,
        cut: -0.6,
        shot: S.on(k, { b: r, size: 'mcu', from: 40 }),
        look: r,
        gap: 0.25,
      });
      yield* S.say('raghu', ['It was raining.', 'बारिश थी।', 'पाऊस होता.'], {
        mr: 1,
        cut: 0.1,
        shot: S.on(r, { b: k, size: 'mcu', from: 36 }),
        gap: 0.3,
      });
      yield* S.say('kavya', ['For five years?', 'पाँच साल से?', 'पाच वर्षं?'], {
        mr: 1,
        shot: S.on(k, { b: r, size: 'cu', from: 30 }),
        re: [0.92, () => S.on(r, { b: pic, size: 'mcu', from: 34, push: 0.15, dur: 5 })],
        on: {
          1: () => {
            r.look = pic;
            k.look = pic;
            r.habit('pendant', { d: 3.0 });
            S.score('loss', { in: 4, wait: 2 });
          },
        },
        gap: 2.9,
      });
      /* the hands */ u.walk(...GRJ.w(-6.55, 0.35), { sp: 0.8 });
      yield* S.until(S.there(u), 3);
      u.turn(r);
      r.turn(u);
      r.look = undefined;
      const hand = () => r.palm('R') || half(r, u, 1.12)(),
        to = () => {
          const l = hyp(r.x - u.x, r.z - u.z) || 1;
          return [(r.x - u.x) / l, 0, (r.z - u.z) / l];
        };
      r.g('give', { side: 'R', d: 5.4, in: 0.6, out: 0.8 });
      u.g('touch', {
        side: 'L',
        d: 5.0,
        in: 0.6,
        P: () => {
          const q = hand();
          return [q[0], q[1] - 0.03, q[2]];
        },
        n: () => [0, 1, 0],
        f: () => {
          const t = to();
          return [t[0] * 0.8 + t[2] * 0.5, 0, t[2] * 0.8 - t[0] * 0.5];
        },
        cu: 0.34,
      });
      S.later(0.7, () =>
        u.g('touch', {
          side: 'R',
          d: 3.8,
          in: 0.6,
          P: () => {
            const q = hand();
            return [q[0], q[1] + 0.03, q[2]];
          },
          n: () => [0, -1, 0],
          f: to,
          cu: 0.3,
        }),
      );
      r.look = hand;
      u.look = hand;
      S.cut(
        own(
          S,
          r,
          () => {
            const q = hand(),
              t = to();
            return [q[0] - t[0] * 0.07, q[1], q[2] - t[2] * 0.07];
          },
          { mm: 36, foc: hand, name: 'the hands' },
        ),
      );
      yield 1.3;
      yield* S.say(
        'rustom',
        ['Suresh’s hands. Even the burn is in the same place.', 'सुरेश के हाथ। जलने का निशान भी वहीं है।', 'सुरेशचे हात. भाजल्याची खूणही तिथेच.'],
        {
          cut: 1.45,
          shot: S.on(u, { b: r, size: 'mcu', from: 34 }),
          on: {
            0.5: () => {
              u.look = undefined;
              r.look = undefined;
            },
          },
          re: [0.84, () => S.on(r, { b: u, size: 'cu', from: 32 })],
          gap: 1.5,
        },
      );
      /* the chairs have emptied, the lamp is low */
      yield* S.dip(() => {
        setHour(20.75);
        for (const a of S.own) if (a !== r && a !== aai) a.leave();
        S.own = [r, aai];
        S.A = { raghu: r, savita: aai };
        S.was = null;
        r.drop();
        r.put(...GRJ.w(-6.9, 0.3), GRJ.yaw + PI);
        aai.put(...GRJ.w(-8.3, -2.6), GRJ.yaw + 0.6);
        aai.walk(...GRJ.w(-7.05, -0.62), { sp: 0.75 });
        aai.hold('R', 'key', 'low');
        r.look = pic;
        S.lamps({
          key: { col: [1, 0.84, 0.62], k: 0.72, soft: 0.5, el: 12 },
          rim: { col: [0.52, 0.66, 1], k: 0.7 },
          fill: 0.07,
          amb: 0.34,
        });
        S.cut(
          S.view(G(-3.9, 1.6, 4.9), G(-7.2, 1.2, -1.2), {
            p2: G(-4.2, 1.58, 4.4),
            mm: 35,
            dur: 8,
            T: 4,
            hand: 0.3,
            raw: 1,
            name: 'the empty chairs',
          }),
        );
      });
      yield 1.1;
      yield* S.until(S.there(aai), 4);
      aai.turn(r);
      r.turn(aai);
      r.look = undefined;
      const d = S.pass(aai, r, 'key', { sfx: 'clink', t: 0.95, hold: 0.5 });
      S.cut(S.insert(half(r, aai, 1.12), across(S, r, aai, 26), { H: 0.31, dur: 4, name: 'the key from his pocket' }));
      yield d * 0.35;
      yield* S.say(
        'savita',
        [
          'This was in his pocket. Open the shop once. It should not be dark tonight.',
          'ये उनकी जेब में थी। एक बार दुकान खोल दे। आज रात वहाँ अँधेरा नहीं होना चाहिए।',
          'ही त्यांच्या खिशात होती. एकदा दुकान उघड. आज रात्री तिथे अंधार नको.',
        ],
        {
          mr: 1,
          cut: d * 0.62,
          shot: S.ots(aai, r, { push: 0.1 }),
          re: [0.6, () => S.on(r, { b: aai, size: 'cu', from: 30, push: 0.1, dur: 5 })],
          on: {
            1.04: () => {
              /* what it is about */ S.cut(
                S.view(G(-2.6, 1.55, 6.2), G(0.6, 2.15, 0), {
                  p2: G(-2.4, 1.55, 5.9),
                  mm: 30,
                  T: 4,
                  hand: 0.25,
                  dur: 5,
                  raw: 1,
                  name: 'it should not be dark tonight',
                }),
              );
            },
          },
          gap: 2.5,
        },
      );
    };

  /* ---------- the half-open shutter: an old man who has practised his first sentence ---------- */
  if (SCN.M01_customer)
    SCN.M01_customer.run = function* (S) {
      const r = S.A.raghu,
        b = S.A.baban;
      S.lamps({
        key: { col: [0.9, 0.95, 1.03], k: 0.88, soft: 0.35, el: 6 },
        rim: { col: [1, 0.68, 0.36], k: 1.45, el: 30 },
        fill: 0.05,
        amb: 0.2,
      });
      S.grade('night');
      b.hold('R', 'umbrellaC', 'low');
      /* against the street: first only a shape with an umbrella */ b.walk(...GRJ.w(-1.3, -0.15), { sp: 0.6 });
      r.turn(b);
      S.cut(
        S.view(G(-0.05, 1.38, -3.5), () => b.eyeS(), {
          a: b,
          p2: G(-0.25, 1.4, -3.2),
          mm: 35,
          at: [0.44, 0.4],
          T: 2,
          hand: 0.4,
          dur: 6,
          raw: 1,
          foc: b,
          name: 'in the half-open shutter',
        }),
      );
      yield 2.6;
      b.turn(r);
      b.feel('worry', 0.6);
      yield* S.say(
        'baban',
        ['Your father told me to pay whenever I could.', 'आपके बाबा ने कहा था, जब हो सके तब देना।', 'तुमचे बाबा म्हणाले होते, जमेल तेव्हा द्या.'],
        { mr: 1, shot: S.ots(b, r, { push: 0.06 }), re: [0.78, () => S.on(r, { b, size: 'mcu', from: 30 })], gap: 0.4 },
      );
      yield* S.say('raghu', ['You still owe him?', 'अभी भी बाक़ी है?', 'अजून बाकी आहे?'], { mr: 1, stay: 1, gap: 0.25 });
      yield* S.say(
        'baban',
        [
          'Apparently. But the building I lived in ... they say it never existed.',
          'लगता तो है। पर जिस इमारत में मैं रहता था ... कहते हैं, वो कभी थी ही नहीं।',
          'दिसतंय तरी. पण मी ज्या इमारतीत राहायचो ... म्हणतात, ती कधी नव्हतीच.',
        ],
        {
          mr: 1,
          shot: S.on(b, { b: r, size: 'mcu', from: 34, push: 0.3, dur: 7 }),
          on: {
            0.42: () => {
              b.look = G(-2.6, 1.2, -0.6);
              b.feel('sad', 0.6);
            },
            0.62: () => {
              b.look = undefined;
            },
          },
          re: [0.9, () => S.on(r, { b, size: 'cu', from: 30 })],
          gap: 0.7,
        },
      );
      yield* S.say('raghu', ['Which building?', 'कौन सी इमारत?', 'कोणती इमारत?'], { mr: 1, stay: 1, gap: 0.2 });
      yield* S.say(
        'baban',
        [
          'Meher Mansion, Chandan Lane. Room 9. Thirty-one years.',
          'मेहर मैंशन, चंदन गली। कमरा नौ। इकतीस साल।',
          'मेहर मॅन्शन, चंदन गल्ली. खोली नऊ. एकतीस वर्षं.',
        ],
        {
          mr: 1,
          cut: 0.12,
          shot: S.on(b, { b: r, size: 'cu', from: 32 }),
          on: {
            0.1: () => {
              b.look = aside(b, r);
            },
            0.8: () => {
              b.look = undefined;
            },
          },
          gap: 0.55,
        },
      );
      r.feel('smile', 0.35);
      yield* S.say(
        'raghu',
        [
          'I broke a window there when I was nine.',
          'नौ साल का था, जब वहाँ एक काँच तोड़ा था मैंने।',
          'नऊ वर्षांचा होतो, तेव्हा तिथली एक काच फोडली होती मी.',
        ],
        { mr: 1, cut: 0.15, shot: S.ots(r, b, { push: 0.06 }), gap: 0.3 },
      );
      b.feel('surprise', 0.35);
      yield* S.say('baban', ['That was mine.', 'मेरी थी वो।', 'माझीच होती ती.'], {
        mr: 1,
        cut: -0.5,
        shot: S.on(b, { b: r, size: 'cu', from: 28 }),
        on: {
          0.5: () => {
            b.feel('smile', 0.85);
          },
        },
        gap: 0.35,
      });
      r.feel('smile', 0.85);
      S.cut(S.duo(b, r, { size: 'ms', rake: 22, name: 'the first smile of the evening' }));
      yield 1.35;
      /* two notes, smoothed flat */ b.hold('L', 'cash', 'notes');
      const d = S.pass(b, r, 'cash', { sfx: 'paper', t: 0.9, hold: 0.45 });
      S.cut(S.insert(half(r, b, 1.12), across(S, b, r, 26), { H: 0.36, dur: 4, name: 'two hundred' }));
      b.feel('worry', 0.5);
      r.feel('neutral', 0.6);
      yield* S.say('baban', ['Two hundred. The rest ...', 'दो सौ हैं। बाक़ी ...', 'दोनशे आहेत. उरलेले ...'], {
        mr: 1,
        cut: d * 0.8,
        shot: S.ots(b, r),
        gap: 0.25,
      });
      yield* S.say('raghu', ['Whenever you can.', 'जब हो सके तब।', 'जमेल तेव्हा.'], {
        mr: 1,
        cut: -0.25,
        shot: S.on(r, { b, size: 'cu', from: 28 }),
        gap: 0.35,
      });
      /* that was his father's voice. The old man hears it first */ b.feel('surprise', 0.45);
      S.score('home', { in: 3, vol: 0.75, wait: 1 });
      S.cut(S.on(b, { b: r, size: 'cu', from: 26, push: 0.05 }));
      yield 1.5;
      b.feel('smile', 0.5);
      S.cut(S.on(r, { b, size: 'ecu', from: 30 }));
      r.feel('sad', 0.55);
      yield 1.6;
      /* out into the rain, past the sheet of paper that nobody has read yet */ r.hold('R', null);
      b.walk([GRJ.w(-1.4, 1.6), GRJ.w(-3.4, 4.4), GRJ.w(-9, 6.2)], { sp: 0.95 });
      S.cut(
        S.view(G(3.95, 1.5, 0.62), () => b.eyeS(), {
          a: b,
          mm: 32,
          at: [0.36, 0.42],
          T: 2,
          hand: 0.4,
          dur: 6,
          raw: 1,
          foc: b,
          name: 'he goes',
        }),
      );
      yield 2.3;
      S.sfx('paper', ['a sheet of paper flaps on the metal', 'टीन पर काग़ज़ फड़फड़ाता है', 'पत्र्यावर कागद फडफडतो']);
      S.pull(() => G(2.75, 1.56, 0.02), 0.8);
      yield 1.7;
    };

  /* ---------- the ledger: his finger goes down the page ---------- */
  if (SCN.M01_ledger)
    SCN.M01_ledger.run = function* (S) {
      const r = S.A.raghu,
        way = ['pednekar', 'lobo', 'gaikwad'];
      let n = 0,
        k = 1;
      const at = (x = 0.5) => {
        const a = row(way[Math.max(0, n - 1)], x),
          b = row(way[n], x),
          q = smooth(0, 1, k);
        return a.map((v, i) => lerp(v, b[i], q));
      };
      S.lamps({ key: { col: [1, 0.96, 0.88], k: 0.85, soft: 0.6, el: -26 }, rim: { col: [0.5, 0.64, 1], k: 0.55 }, fill: 0.05, amb: 0.15 });
      S.grade('night');
      S.tick = dt => {
        k = Math.min(1, k + dt * 1.6);
      };
      r.look = () => at();
      r.feel('neutral', 0.5);
      r.g('touch', {
        side: 'R',
        d: 999,
        in: 0.4,
        P: () => {
          const q = at(0.34),
            t = r.b.yaw;
          return [q[0] - Math.sin(t) * 0.1, q[1] + 0.034, q[2] - Math.cos(t) * 0.1];
        },
        n: () => [0, -1, 0],
        f: () => [Math.sin(r.b.yaw), -0.22, Math.cos(r.b.yaw)],
        cu: [0.35, 0.02, 0.62, 0.74, 0.8],
      });
      S.cut(
        S.view(above(at), () => at(), {
          a: r,
          mm: 75,
          T: 2.8,
          hand: 0.4,
          dur: 8,
          w: 4,
          at: [0.5, 0.5],
          raw: 1,
          foc: () => at(),
          name: 'crossed out in red',
        }),
      );
      yield 1.8;
      k = 0;
      n = 1;
      yield 1.3;
      k = 0;
      n = 2;
      yield 1.2;
      S.cut(
        S.view(
          () => G(7.55, 1.22, -1.3),
          () => r.eyeS(),
          { a: r, mm: 65, T: 2, hand: 0.4, dur: 7, at: [0.46, 0.36], raw: 1, foc: r, name: 'always the same two words' },
        ),
      );
      r.feel('worry', 0.6);
      yield 0.5;
      yield* S.say('raghu', ['Chandan Lane. ... Chandan Lane.', 'चंदन गली। ... चंदन गली।', 'चंदन गल्ली. ... चंदन गल्ली.'], {
        stay: 1,
        on: {
          0.5: () => {
            /* he looks up from the page, at nothing */ const y = r.b.yaw,
              e = r.eye();
            r.look = [r.x + Math.sin(y) * 3, e[1] + 0.05, r.z + Math.cos(y) * 3];
          },
        },
        gap: 1.0,
      });
      yield* S.say(
        'imran',
        ['Arjun! Nobody will eat without you!', 'अर्जुन! तेरे बिना कोई खाने नहीं बैठ रहा!', 'अर्जुन! तुझ्याशिवाय कोणी जेवायला बसत नाहीये!'],
        {
          vo: 1,
          on: {
            0.25: () => {
              r.look = G(-1.2, 1.6, 2);
            },
          },
          gap: 0.45,
        },
      );
      r.feel('neutral', 0.5);
      yield* S.say('raghu', ['Coming.', 'आया।', 'आलो.'], { stay: 1, gap: 0.5 });
      /* a small flame under the photograph: tonight it is not dark in here */
      yield* S.dip(() => {
        const f = GRJ.at('photo');
        r.drop();
        r.put(f[0], f[2], f[3]);
        r.look = G(9.0, 1.87, -1.72);
        S.lamps({ key: { col: [1, 0.7, 0.38], k: 0.1, soft: 0.35, el: -6 }, rim: { col: [0.5, 0.64, 1], k: 0.6 }, fill: 0.03, amb: 0.16 });
        S.cut(
          S.view(G(8.8, 1.62, -2.86), () => r.eyeS(), {
            a: r,
            p2: G(8.78, 1.6, -2.74),
            mm: 40,
            at: [0.42, 0.36],
            T: 2,
            hand: 0.3,
            dur: 9,
            raw: 1,
            foc: r,
            name: 'not dark tonight',
          }),
        );
      });
      S.score('home', { in: 3, vol: 1.1, wait: 1.6 });
      yield 1.1;
      r.g('touch', {
        side: 'R',
        d: 1.6,
        in: 0.5,
        out: 0.7,
        P: () => G(8.88, 1.6, -1.62),
        n: () => [0, -1, 0],
        f: () => [Math.sin(r.b.yaw), 0.1, Math.cos(r.b.yaw)],
        cu: 0.5,
      });
      yield 0.7;
      GRJ.lamp(1);
      SFX('click');
      S.lamps({ key: { col: [1, 0.7, 0.38], k: 0.95, soft: 0.35, el: -6 }, rim: { col: [0.5, 0.64, 1], k: 0.6 }, fill: 0.04, amb: 0.18 });
      yield 2.6;
      /* he goes past us, out into the rain. The small light stays */ r.look = undefined;
      S.cut(
        S.view(G(2.9, 1.42, -2.55), () => G(8.92, 1.72, -1.66), {
          p2: G(3.7, 1.46, -2.45),
          mm: 40,
          at: [0.6, 0.42],
          T: 2,
          hand: 0.3,
          dur: 9,
          ease: 'io',
          raw: 1,
          foc: () => G(8.92, 1.62, -1.62),
          name: 'the lamp stays',
        }),
      );
      r.walk([GRJ.w(6.2, -2.4), GRJ.w(3.8, -3.5), GRJ.w(-1.1, -1.4), GRJ.w(-1.2, 1.4)], { sp: 1.2 });
      yield 1.5;
      storyTitle(true);
      yield 4.2;
      storyTitle(false);
      yield 0.9;
    };
}
