/* ============================================================
   18s1a  THE MISSING DOG, THE PICTURES. Six films: dog_crows (a bowl for late crows), dog_view (what one sees from the dry place), dog_paw (he comes, and later: four lumps
          of tar, worked loose while he breathes out), dog_door (the end of the third evening), dog_ground (a talk about lifts in which nobody may turn round), dog_home.
          The one picture that comes back: the old man at his door, seen through a slit forty steps away. In the first film nobody knows whose picture that is.
          Two things of his trade come back at the end: the gate he closes, and the floor he calls out
   ============================================================ */
/* one gesture of each kind at a time: the left hand has a name of its own */
CINE.pose.touch2 = CINE.pose.touch;
{
  /* a point of a set: x, height over the ground there, z */
  const at = (s, x, y, z) => {
      const q = AHO.W(s, x, z);
      return [q[0], Math.max(0, groundAt(q[0], q[1], 0.5)) + y, q[1]];
    },
    R = (x, y, z) => at('rege', x, y, z),
    N = (x, y, z) => at('nook', x, y, z),
    r2 = (x, z) => AHO.W('rege', x, z),
    n2 = (x, z) => AHO.W('nook', x, z),
    /* west = the way he once sent him off; a = radians from there towards the lane */
    west = (a = 0) => AHO.yaw('rege', -PI / 2 + a),
    seat = (a, x, z, da) => a.sit(...r2(x, z), AHO.yaw('rege', da), R(x, 0, z)[1] + 0.44),
    /* a picture from anywhere; push = metres it comes nearer in its time */
    V = (S, p, l, o = {}) => {
      if (o.push && Array.isArray(p) && !o.p2) {
        const t = l instanceof Actor ? l.eyeS() : typeof l === 'function' ? l(0) : l,
          d = Math.hypot(t[0] - p[0], t[1] - p[1], t[2] - p[2]) || 1;
        o = Object.assign({}, o, { p2: p.map((v, i) => v + ((t[i] - v) / d) * o.push) });
      }
      return S.view(p, l, o);
    },
    mix3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)],
    /* from the dog's place through the gap to the door: always the same lens, always the same height */
    slit = (S, o = {}) =>
      V(
        S,
        N(0.02, 0.52, 0.2),
        R(0.0, 1.34, 0.6),
        Object.assign({ raw: 1, mm: 112, T: 2.8, hand: 0.3, dur: 12, lock: 1, name: 'forty steps away' }, o),
      ),
    /* the dog in the picture: the lens looks at his eyes and follows them softly */
    dog = (S, p, o = {}) => {
      const q = [...AHO.d.eye],
        s = V(
          S,
          p,
          () => {
            const e = AHO.d.eye;
            for (let i = 0; i < 3; i++) q[i] = damp(q[i], e[i] + (i === 1 ? (o.up ?? -0.06) : 0), 5, 1 / 60);
            return q;
          },
          Object.assign({ raw: 1, mm: 85, T: 2.4, hand: 0.4, dur: 6, at: [0.5, 0.42], name: 'the dog' }, o),
        );
      s.lampsOn = 0;
      return s;
    },
    /* the evening: what is left of the sky from one side, his lamp from the other */
    dusk = (S, o = {}) =>
      S.lamps(
        Object.assign(
          { key: { col: [1, 0.76, 0.5], k: 1.0, soft: 0.65, el: 50 }, rim: { col: [0.56, 0.72, 1], k: 0.75 }, fill: 0.15, amb: 0.46 },
          o,
        ),
      ),
    hush = S => {
      AHO.film = 1;
      S.undo.push(() => {
        AHO.film = 0;
        if (AHO.d) AHO.d.hide = 0;
      });
    },
    gates = ['[the gate of a lift: kh-chak]', '[लिफ़्ट का जालीदार दरवाज़ा: ख-चाक]', '[लिफ्टचं जाळीचं दार: ख-चाक]'],
    /* his hand on the edge of the gate, while it runs */
    grip = (a, inner, d = 1.6) =>
      a.g('touch', {
        side: 'R',
        d,
        in: 0.35,
        out: 0.45,
        P: () => LANES.edge(inner, 1.08),
        f: () => [0, 0.25, 0].map((v, i) => v + (i === 1 ? 0 : 0.97 * [Math.sin(AHO.yaw('rege')), 0, Math.cos(AHO.yaw('rege'))][i])),
        n: () => [Math.cos(AHO.yaw('rege')), 0, -Math.sin(AHO.yaw('rege'))],
        cu: 0.75,
        pole: [-0.9, -0.5, -0.2],
      });

  /* ============================================================
     1. SEVEN O'CLOCK. A liftman steps out of a house that has no lift
     ============================================================ */
  SCN.dog_crows = {
    place(S) {
      S.sky({ h: Math.max(DAY.h, 18.95), rain: 0 });
      hush(S);
      LANES.gate(0, 0);
      LANES.lamp(0);
      LANES.floor(3);
      LANES.snap();
      S.set(...r2(0.6, 2.4), 7);
      S.hero(...r2(4.6, 2.7), west(-0.06));
      S.cast('rege', ...r2(0.02, 0.2), AHO.yaw('rege'));
      S.side = 1;
      S.bowl = S.prop('ahobowl', ...r2(0, 0.3), 0.4, R(0, 1.02, 0.3)[1]);
    },
    *run(S) {
      const r = S.A.raghu,
        g = S.A.rege,
        B = S.bowl,
        spot = [0.42, 0.98],
        lane = R(-9, 1.2, 3.2),
        up = R(3.4, 1.2, 3.4),
        crown = R(0, 2.6, 0.47);
      dusk(S);
      g.noRest = r.noRest = 1;
      /* he carries it before him with both hands, level: he has been careful with the last centimetre all his life */
      let carry = 1;
      const y0 = AHO.yaw('rege'),
        rim = s => () => {
          const y = g.b.yaw;
          return [B.x + Math.cos(y) * 0.108 * s, B.y + 0.03, B.z - Math.sin(y) * 0.108 * s];
        },
        hands = () => {
          for (const s of [1, -1])
            g.g(s > 0 ? 'touch2' : 'touch', {
              side: s > 0 ? 'L' : 'R',
              d: 60,
              in: 0.05,
              out: 0.5,
              P: rim(s),
              f: () => [Math.sin(g.b.yaw) * 0.9, 0.05, Math.cos(g.b.yaw) * 0.9],
              n: () => [-Math.cos(g.b.yaw) * s * 0.8, 0.55, Math.sin(g.b.yaw) * s * 0.8],
              cu: 0.35,
              pole: [0.8 * s, -0.8, -0.3],
            });
        };
      hands();
      S.tick = () => {
        if (!carry) return;
        const y = g.b.yaw;
        B.x = g.x + Math.sin(y) * 0.33;
        B.z = g.z + Math.cos(y) * 0.33;
        B.y = g.y + 1.0;
        B.q.setFromAxisAngle(YAX, y + 0.4);
      };
      /* the half-moon, the needle on three, a lamp, and two gates */
      S.cut(
        V(S, R(0.5, 1.5, 3.3), R(0.02, 2.02, 0.5), {
          p2: R(0.42, 1.5, 2.95),
          raw: 1,
          mm: 46,
          at: [0.5, 0.5],
          dur: 6,
          hand: 0.3,
          name: 'the third floor',
        }),
      );
      yield 0.7;
      LANES.lamp(1);
      SFX('click');
      yield 0.9;
      LANES.gate(0, 1);
      SUBS.cap(gates, 2.4);
      yield 1.1;
      LANES.gate(1, 1);
      yield 0.9;
      r.walk(...r2(1.95, 2.15), { sp: 1.05 });
      g.walk(...r2(0.12, 0.66), { sp: 0.55 });
      S.cut(S.on(g, { size: 'ms', yaw: y0, from: 14, side: 1, h: 0.04, push: 0.12, dur: 6, raw: 1, name: 'he steps out' }));
      yield* S.until(S.there(g), 3);
      g.look = R(0, 1.55, 9);
      yield* S.say('rege', ['Third floor.', 'तीसरा माला।', 'तिसरा मजला.'], { stay: 1, gap: 0.5 });
      /* the bowl. It is put down, and then turned by the breadth of a finger, until it stands right */
      carry = 0;
      g.drop();
      g.put(...r2(spot[0] - 0.02, spot[1] - 0.4), y0);
      g.anim = 'squat0';
      const b0 = R(spot[0], 0.36, spot[1]),
        b1 = R(spot[0], 0.0, spot[1]);
      B.q.setFromAxisAngle(YAX, y0 + 0.95);
      let t = 0;
      S.tick = dt => {
        t += dt;
        const k = smooth(0, 1.1, t);
        [B.x, B.y, B.z] = mix3(b0, b1, k);
        B.q.setFromAxisAngle(YAX, y0 + lerp(0.95, 0.4, smooth(1.9, 2.7, t)));
      };
      [B.x, B.y, B.z] = b0;
      hands();
      S.cut(S.insert(b1, [28, 26], { H: 0.62, mm: 70, dur: 4, name: 'rice and milk' }));
      yield 1.12;
      SFX('clink');
      yield 1.9;
      g.drop();
      g.anim = null;
      g.put(...r2(-0.3, 1.02), AHO.yaw('rege', 0.25));
      S.tick = null;
      /* he looks up the lane, and down the lane. It takes as long as it takes */
      g.look = lane;
      S.cut(S.on(g, { size: 'mcu', yaw: west(0.15), from: 20, side: 1, dur: 8, push: 0.12, raw: 1, name: 'up the lane' }));
      yield 2.1;
      g.look = up;
      yield 1.3;
      g.look = lane;
      yield 0.6;
      yield* S.say('rege', ['Seven o’clock.', 'सात बजे।', 'सात वाजले.'], { stay: 1, gap: 0.7 });
      r.turn(g);
      g.look = lane;
      yield* S.say('raghu', ['Is somebody coming?', 'कोई आने वाला है?', 'कोणी येणार आहे?'], {
        shot: S.duo(r, g, { size: 'ms', rake: 26, name: 'a neighbour stops' }),
        gap: 0.7,
      });
      yield* S.say('rege', ['Nobody. ... It is for the crows.', 'कोई नहीं। ... कौओं के लिए है।', 'कोणी नाही. ... कावळ्यांसाठी आहे.'], {
        shot: S.on(g, { b: r, size: 'mcu', from: 36 }),
        gap: 0.4,
      });
      r.look = [B.x, B.y + 0.03, B.z];
      yield* S.say('raghu', ['At seven in the evening.', 'शाम के सात बजे।', 'संध्याकाळी सात वाजता.'], {
        shot: S.on(r, { b: g, size: 'mcu', from: 30 }),
        face: 'smile',
        fk: 0.35,
        gap: 0.5,
      });
      r.look = undefined;
      yield* S.say('rege', ['They are late crows.', 'देर से आने वाले कौए हैं।', 'उशिरा येणारे कावळे आहेत.'], {
        shot: S.on(g, { b: r, size: 'cu', from: 34 }),
        gap: 1.0,
      });
      /* now he sees who it is: first the shoes, then the face, as one looks at somebody who gets in */
      g.turn(r);
      g.look = [r.x, r.y + 0.1, r.z];
      yield 0.8;
      g.look = r;
      yield 0.5;
      yield* S.say('rege', ['Suresh’s boy. ... Which floor?', 'सुरेश का लड़का। ... कौन सा माला?', 'सुरेशचा मुलगा. ... कितवा मजला?'], {
        stay: 1,
        gap: 0.55,
      });
      yield* S.say(
        'raghu',
        ['Ground floor, kaka. We are standing in the street.', 'ग्राउंड फ़्लोर, काका। हम सड़क पर खड़े हैं।', 'तळमजला, काका. आपण रस्त्यावर उभे आहोत.'],
        { shot: S.ots(r, g), gap: 0.35 },
      );
      yield* S.say('rege', ['Everybody says that at first.', 'शुरू में सब यही कहते हैं।', 'सुरुवातीला सगळे असंच म्हणतात.'], {
        shot: S.on(g, { b: r, size: 'mcu', from: 32 }),
        gap: 0.8,
      });
      r.look = crown;
      S.cut(V(S, R(0.9, 1.62, 2.5), crown, { raw: 1, mm: 70, dur: 5, hand: 0.4, name: 'three' }));
      yield 0.9;
      yield* S.say('raghu', ['Yours stands on three.', 'आपका तीन पर रुका है।', 'तुमचा तीनवर थांबलाय.'], { stay: 1, gap: 0.45 });
      r.look = undefined;
      yield* S.say('rege', ['Yes.', 'हाँ।', 'हो.'], { shot: S.on(g, { b: r, size: 'cu', from: 40 }), gap: 0.6 });
      yield* S.say('raghu', ['Is it broken?', 'ख़राब है?', 'बिघडलाय?'], { stay: 1, gap: 0.55 });
      g.look = lane;
      yield* S.say('rege', ['No.', 'नहीं।', 'नाही.'], { stay: 1, gap: 1.5 });
      yield* S.say('raghu', ['What does he look like? The crow.', 'दिखता कैसा है? वो कौआ।', 'दिसतो कसा? तो कावळा.'], {
        shot: S.on(r, { b: g, size: 'mcu', from: 28 }),
        gap: 0.5,
      });
      yield* S.say(
        'rege',
        ['Brown. One ear is shorter. ... White shoes.', 'भूरा। एक कान छोटा। ... सफ़ेद जूते।', 'तपकिरी. एक कान आखूड. ... पांढरे बूट.'],
        { shot: S.ots(g, r, { push: 0.08 }), gap: 0.5 },
      );
      yield* S.say('raghu', ['A crow with shoes.', 'जूतों वाला कौआ।', 'बूट घातलेला कावळा.'], {
        shot: S.on(r, { b: g, size: 'mcu', from: 30 }),
        face: 'smile',
        fk: 0.6,
        gap: 0.45,
      });
      g.feel('smile', 0.4);
      yield* S.say('rege', ['He was always properly dressed.', 'हमेशा ढंग के कपड़ों में रहता था।', 'नेहमी नीटनेटका असायचा.'], {
        shot: S.on(g, { b: r, size: 'cu', from: 30, dur: 9, push: 0.06 }),
        gap: 0.9,
      });
      g.feel('sad', 0.45);
      yield* S.say('rege', ['... Is.', '... रहता है।', '... असतो.'], { stay: 1, gap: 1.3 });
      /* the same two, from far away, low, between two walls. Somebody else is looking as well */
      S.cut(slit(S));
      yield 1.6;
      yield* S.say('raghu', ['And today?', 'और आज?', 'आणि आज?'], { stay: 1, gap: 0.6 });
      yield* S.say('rege', ['Today nobody has rung.', 'आज किसी ने घंटी नहीं बजाई।', 'आज कोणी घंटी वाजवली नाही.'], { stay: 1, gap: 0.6 });
      g.feel('neutral', 0.5);
      g.walk([r2(-0.1, 0.86), r2(0.02, 0.2)], { sp: 0.6 });
      yield* S.until(S.there(g), 4);
      g.turn(y0);
      yield 0.5;
      /* the gesture of thirty-eight years: the outer one, the inner one */
      LANES.v = 0.75;
      S.cut(S.on(g, { size: 'mcu', yaw: y0, from: 8, side: 1, raw: 1, dur: 9, push: 0.1, name: 'behind the gate' }));
      g.look = lane;
      yield 0.35;
      grip(g, 0, 1.75);
      yield 0.35;
      LANES.gate(0, 1);
      yield 1.35;
      grip(g, 1, 1.6);
      yield 0.3;
      LANES.gate(0, 0);
      yield 1.5;
      /* once more up the lane, through the bars */
      yield 0.9;
      yield* S.say(
        'rege',
        [
          'While the gate is open, the lift does not leave. That is the rule.',
          'दरवाज़ा खुला हो, तो लिफ़्ट नहीं चलती। यही नियम है।',
          'दार उघडं असलं, की लिफ्ट सुटत नाही. तोच नियम आहे.',
        ],
        { stay: 1, gap: 0.5 },
      );
      yield* S.say(
        'rege',
        [
          'Once I waited eleven minutes for a lady with a cake.',
          'एक बार केक वाली मैडम के लिए ग्यारह मिनट रुका था।',
          'एकदा केकवाल्या बाईंसाठी अकरा मिनिटं थांबलो होतो.',
        ],
        { stay: 1, re: [0.6, () => S.on(r, { size: 'mcu', yaw: r.b.yaw, from: 26 })], gap: 0.7 },
      );
      yield* S.say('rege', ['Good night.', 'शुभ रात्रि।', 'शुभ रात्री.'], {
        shot: V(S, R(0.55, 1.5, 3.0), g, { raw: 1, mm: 50, name: 'good night' }),
        gap: 0.6,
      });
      g.walk(...r2(0.02, -0.7), { sp: 0.5 });
      yield 1.3;
      /* a bowl, full to the brim, and nobody */
      r.walk(...r2(0.34, 1.74), { sp: 0.7 });
      S.cut(
        V(S, R(1.75, 0.42, 1.45), R(0.36, 0.5, 1.25), {
          raw: 1,
          mm: 35,
          T: 2.2,
          foc: R(0.42, 0.05, 0.98),
          dur: 7,
          push: 0.12,
          name: 'full to the brim',
        }),
      );
      yield* S.until(S.there(r), 3);
      r.anim = 'squat0';
      r.turn(Math.atan2(B.x - r.x, B.z - r.z));
      r.look = [B.x, B.y, B.z];
      yield 1.9;
      r.look = lane;
      S.cut(S.on(r, { size: 'mcu', yaw: west(0.1), from: 24, side: 1, name: 'he looks as well' }));
      yield 1.7;
      /* and from far away: how the light goes out */
      r.look = [B.x, B.y, B.z];
      S.cut(slit(S, { dur: 9 }));
      yield 1.7;
      LANES.lamp(0);
      SFX('click');
      yield 1.7;
      r.anim = null;
    },
    end(S) {
      LANES.v = undefined;
      LANES.gate(0, 0);
      LANES.floor(3);
      LANES.lamp(0);
      LANES.snap();
      if (S.A.raghu) S.A.raghu.anim = null;
      placePlayer(...r2(1.3, 2.3), west(0.7));
      S.stay(Math.max(DAY.h, 19.0) + 0.05);
      TALE.of('dog').x.inn = TALE.day;
    },
  };

  /* ============================================================
     2. THE DRY PLACE. He lies down where somebody else lies, and sees what that one sees
     ============================================================ */
  SCN.dog_view = {
    place(S) {
      S.set(...n2(-0.8, 0.4), 6);
      hush(S);
      LANES.gate(0, 0);
      LANES.lamp(0);
      LANES.floor(3);
      LANES.snap();
      S.hero(...n2(-3.6, 1.6), AHO.yaw('nook', PI / 2));
      S.side = 1;
      S.crust = S.prop('d_loaf', ...n2(0.3, 0.32), 0.6, N(0.3, 0.02, 0.32)[1]);
      AHO.exit();
    },
    *run(S) {
      const r = S.A.raghu,
        nail = N(-0.575, 0.945, 0.51),
        bed = N(-0.05, 0.05, 0.05);
      r.noRest = 1;
      S.lamps({ fill: 0.16, amb: 0.5 });
      r.walk(...n2(-1.22, 0.62), { sp: 0.85 });
      r.look = bed;
      S.cut(
        V(S, N(-2.5, 1.35, -1.5), N(-0.2, 0.72, 0.3), { p2: N(-2.35, 1.25, -1.3), raw: 1, mm: 30, foc: bed, dur: 7, name: 'a dry place' }),
      );
      yield* S.until(S.there(r), 5);
      r.turn(Math.atan2(bed[0] - r.x, bed[2] - r.z));
      yield 0.5;
      r.anim = 'squat0';
      yield 0.8;
      r.g('touch', {
        side: 'R',
        d: 3.4,
        in: 0.7,
        bend: 0.35,
        P: () => N(-0.34, 0.05 + 0.004 * Math.sin(S.t * 3), 0.22 + 0.05 * Math.sin(S.t * 1.7)),
        n: () => [0, -1, 0],
        cu: 0.06,
      });
      S.cut(S.insert(N(-0.12, 0.05, 0.2), [62, 34], { H: 0.95, mm: 55, dur: 5, name: 'the hollow' }));
      yield 1.5;
      yield* S.say('raghu', ['Somebody lives here.', 'कोई रहता है यहाँ।', 'कोणीतरी राहतंय इथे.'], { stay: 1, gap: 0.7 });
      yield* S.say('raghu', ['A crooked loaf. ... Good evening, Pav.', 'टेढ़ा पाव। ... नमस्ते, पाव।', 'वाकडा पाव. ... नमस्कार, पाव.'], {
        stay: 1,
        face: 'smile',
        fk: 0.4,
        gap: 0.8,
      });
      /* the roof. A nail, driven in once and bent over once: he knows one man who did it like that */
      r.look = nail;
      r.g('touch', {
        side: 'R',
        d: 4.6,
        in: 0.6,
        P: () => [nail[0], nail[1] + 0.012, nail[2] + 0.012 * Math.sin(S.t * 2.1)],
        n: () => [0, -1, 0],
        cu: 0.4,
      });
      yield 0.5;
      S.cut(S.insert(nail, [38, 28], { H: 0.3, mm: 90, dur: 6, push: 0.05, name: 'bent over' }));
      yield 2.3;
      r.feel('sad', 0.5);
      S.cut(S.on(r, { size: 'cu', yaw: r.b.yaw, from: 34, dur: 7, push: 0.05, name: 'he knows that hand' }));
      yield 1.4;
      r.look = [nail[0], nail[1] - 0.5, nail[2]];
      yield 1.9;
      r.eyesShut(0.6);
      yield 0.8;
      /* down to where the head of a dog would be */
      r.feel('neutral', 0.5);
      r.look = R(0, 1, 0.5);
      S.cut(slit(S, { mm: 40, mm2: 112, dur: 7, ease: 'io', name: 'what one sees from here' }));
      yield 1.0;
      yield* S.say('raghu', ['And what do you look at, all day?', 'और दिन भर देखते क्या हो?', 'आणि दिवसभर बघतोस काय?'], { stay: 1, gap: 0.9 });
      /* the light goes. The slit stays */
      yield* S.dip(() => {
        S.sky({ h: 18.99, rain: 0 });
        dusk(S, { key: { col: [0.62, 0.74, 1], k: 0.55, soft: 0.8, el: 30 }, rim: { col: [1, 0.72, 0.44], k: 0.5 } });
        const g = S.cast('rege', ...r2(0.02, 0.2), AHO.yaw('rege'));
        g.noRest = 1;
        S.bowl = S.prop('ahobowl', ...r2(0.42, 0.98), 0.4);
        S.bowl.y -= 9;
        S.cut(slit(S, { dur: 30 }));
      });
      const g = S.A.rege;
      yield 0.9;
      LANES.lamp(1);
      yield 0.8;
      LANES.gate(0, 1);
      SUBS.cap(['[far away: the gate of a lift]', '[दूर, लिफ़्ट का दरवाज़ा]', '[दूरवर, लिफ्टचं दार]'], 2.6);
      yield 0.9;
      LANES.gate(1, 1);
      yield 0.8;
      g.walk([r2(0.1, 0.72), r2(0.3, 0.78)], { sp: 0.55 });
      yield* S.until(S.there(g), 3);
      g.g('give', { d: 2.0 });
      g.g('down', { d: 1.8, bend: 0.8, y: 0.45, w: 0.1 });
      yield 0.9;
      S.bowl.y += 9;
      yield 1.2;
      g.look = R(-9, 1.2, 3.2);
      yield 1.5;
      /* he understands */
      r.put(...n2(-0.05, 1.28), AHO.yaw('nook', 0.0));
      r.anim = 'squat0';
      r.look = R(0, 1, 0.5);
      S.cut(S.on(r, { size: 'cu', yaw: AHO.yaw('nook'), from: 38, side: -1, dur: 9, push: 0.06, name: 'he understands' }));
      yield 1.0;
      yield* S.say('raghu', ['Up the lane. Down the lane.', 'गली के इधर। गली के उधर।', 'गल्लीच्या वर. गल्लीच्या खाली.'], { stay: 1, gap: 0.6 });
      yield* S.say('raghu', ['He is looking in the wrong direction.', 'ग़लत तरफ़ देख रहे हैं।', 'चुकीच्या दिशेला बघतायत.'], { stay: 1, gap: 0.5 });
      /* claws. He does not turn round */
      const e0 = n2(-4.4, -1.7),
        d = AHO.enter(e0[0], e0[1], AHO.yaw('nook', 1.1), 'stand');
      Object.assign(d, { limp: 1, tar: 1, chalk: 0.4, afraid: 0.35, alert: 0.6 });
      AHO.go([n2(-3.2, -0.6), n2(-2.05, 0.3)], { sp: 0.7, thin: 1 });
      DOG.sound('claw1', d, 0.5);
      SUBS.cap(AHO.CAPS.far, 2.4);
      r.look = R(0, 1, 0.5);
      yield 0.7;
      r.look = N(-1.9, 0.8, 1.9);
      yield 1.0;
      r.noRest = 1;
      S.cut(
        V(S, N(0.8, 0.85, 3.0), () => mix3(r.eyeS(), d.eye, 0.42), {
          raw: 1,
          a: r,
          mm: 45,
          foc: r,
          dur: 9,
          at: [0.5, 0.45],
          hand: 0.3,
          name: 'somebody stands behind him',
        }),
      );
      yield 1.0;
      S.pull({ eyeS: () => d.eye }, 1.1);
      yield 1.8;
      /* he looks at the man in his place, and then past him, there, where the lamp is */
      d.look = [r.x, r.y + 0.8, r.z];
      S.cut(dog(S, N(-0.95, 0.6, 2.45), { mm: 100, dur: 8, name: 'he is on time' }));
      yield 1.6;
      d.look = R(0, 1.2, 0.8);
      d.alert = 1;
      d.afraid = 0.1;
      yield 1.8;
      yield* S.say(
        'raghu',
        ['On time. ... Both of you. Every evening.', 'वक़्त के पक्के। ... दोनों। हर शाम।', 'वेळेवर. ... दोघंही. रोज संध्याकाळी.'],
        { shot: S.on(r, { size: 'cu', yaw: AHO.yaw('nook'), from: 30, side: -1 }), gap: 0.9 },
      );
      /* there the old man closes, and here somebody lowers his ears */
      g.walk([r2(-0.1, 0.86), r2(0.02, 0.2)], { sp: 0.6 });
      S.cut(slit(S, { dur: 14, name: 'he closes' }));
      yield* S.until(S.there(g), 3.5);
      g.turn(AHO.yaw('rege'));
      LANES.v = 0.75;
      yield 0.4;
      grip(g, 0, 1.7);
      yield 0.3;
      LANES.gate(0, 1);
      yield 1.3;
      LANES.gate(0, 0);
      yield 1.5;
      LANES.lamp(0);
      S.cut(dog(S, N(-0.95, 0.6, 2.45), { mm: 100, dur: 8, name: 'the lamp is out' }));
      yield 0.7;
      d.alert = 0;
      d.afraid = 0.5;
      d.look = N(-1.2, 0.0, 1.2);
      DOG.sound('whine1', d, 0.12);
      yield 1.9;
      d.look = null;
      AHO.go([n2(-3.2, -0.5), n2(-5.4, -1.6), n2(-8, -2.6)], { sp: 0.85, thin: 1, then: AHO.exit });
      S.cut(
        V(S, N(0.95, 0.95, 2.7), () => mix3(r.eyeS(), d.eye, 0.5), {
          raw: 1,
          a: r,
          mm: 35,
          foc: { eyeS: () => d.eye },
          dur: 6,
          name: 'he goes',
        }),
      );
      yield 1.9;
      yield* S.say('raghu', ['Forty steps.', 'चालीस क़दम।', 'चाळीस पावलं.'], {
        shot: S.on(r, { size: 'mcu', yaw: AHO.yaw('nook'), from: 30, side: -1 }),
        gap: 1.2,
      });
    },
    end(S) {
      LANES.v = undefined;
      LANES.gate(0, 0);
      LANES.lamp(0);
      LANES.snap();
      AHO.exit();
      if (S.A.raghu) S.A.raghu.anim = null;
      placePlayer(...n2(-2.0, 0.9), AHO.yaw('nook', -PI / 2));
      S.stay(Math.max(DAY.h, 19.2));
      TALE.of('dog').x.inn = TALE.day;
    },
  };

  /* ============================================================
     3. THE PAW. c.first: he comes for the first time, and one sees what is wrong. Else: oil, a thumb, patience. The player works a lump loose while the ribs
        fall; while they rise he holds still. No bar shows it: the flank and the ears do
     ============================================================ */
  const crate = () => n2(-1.5, 0.5),
    onCrate = (a, da) => a.sit(...crate(), AHO.yaw('nook', da), N(-1.5, 0, 0.5)[1] + 0.408),
    AWAY = PI * 0.86,
    KNEE = PI * 0.42;
  SCN.dog_paw = {
    place(S, c) {
      S.set(...n2(-1.2, 0.4), 5);
      if (!c.first && DAY.h < 17.4) S.sky({ h: 18.3, rain: 0 });
      hush(S);
      S.side = 1;
      const r = S.hero(...crate(), 0),
        h = c.first ? n2(-2.08, 0.3) : n2(-0.72, 0.62);
      onCrate(r, c.first ? AWAY : KNEE);
      const d = AHO.enter(h[0], h[1], Math.atan2(r.x - h[0], r.z - h[1]), c.first ? 'stand' : 'paw');
      Object.assign(d, { limp: 1, tar: 1, chalk: 0.15, afraid: c.first ? 0.35 : 0.2, quick: 1 });
      d.look = [r.x, r.y + 0.9, r.z];
    },
    *run(S, c) {
      const r = S.A.raghu,
        d = AHO.d,
        knee = da => {
          const y = r.b.yaw + da;
          return [r.x + Math.sin(y) * 0.42, r.y + 0.52, r.z + Math.cos(y) * 0.42];
        },
        paw = [0, 0, 0],
        P = () => DOG.point(d, 'paw', paw),
        gone = N(-3, 1.2, 4);
      r.noRest = 1;
      S.lamps({ key: { col: [1, 0.86, 0.66], k: 0.9, soft: 0.7, el: 30 }, rim: { col: [0.6, 0.76, 1], k: 0.55 }, fill: 0.16, amb: 0.5 });
      if (c.first) {
        /* a cold nose. He does not look down */
        r.look = gone;
        const hang = () => {
          const y = r.b.yaw + 0.95;
          return [r.x + Math.sin(y) * 0.36, r.y + 0.44, r.z + Math.cos(y) * 0.36];
        };
        r.g('touch2', {
          side: 'L',
          d: 40,
          in: 0.3,
          P: hang,
          n: () => [0, 0.2, 1],
          f: () => [Math.sin(d.yaw + PI) * 0.4, -0.8, Math.cos(d.yaw + PI) * 0.4],
          cu: 0.2,
        });
        d.look = hang();
        S.cut(S.on(r, { size: 'cu', yaw: r.b.yaw, from: 30, dur: 6, push: 0.05, name: 'do not look' }));
        DOG.sound('sniff0', d, 0.35);
        SUBS.cap(['[a cold nose]', '[ठंडी नाक]', '[गार नाक]'], 2.2);
        yield 0.9;
        r.feel('surprise', 0.3);
        yield 0.5;
        r.feel('smile', 0.35);
        yield 1.0;
        S.cut(S.insert(() => mix3(hang(), d.nose, 0.4), [18, 12], { H: 0.55, mm: 70, dur: 5, name: 'a cold nose' }));
        DOG.sound('sniff1', d, 0.35);
        yield 2.0;
        yield* S.say('raghu', ['Good evening.', 'नमस्ते।', 'नमस्कार.'], { stay: 1, gap: 0.7 });
        d.look = null;
        d.st = 'paw';
        d.afraid = 0.2;
        yield 0.8;
        S.cut(S.insert(P, [34, 18], { H: 0.36, mm: 90, dur: 6, name: 'between the toes' }));
        r.look = undefined;
        yield 1.4;
        yield* S.say('raghu', ['Tar. ... That I know.', 'डामर। ... इसे मैं जानता हूँ।', 'डांबर. ... हे मला माहीत आहे.'], { stay: 1, gap: 0.6 });
        r.look = [d.nose[0], d.nose[1], d.nose[2]];
        yield* S.say('raghu', ['Not with force. With oil.', 'ज़ोर से नहीं। तेल से।', 'जोराने नाही. तेलाने.'], {
          shot: S.on(r, { size: 'mcu', yaw: r.b.yaw, from: 34 }),
          gap: 0.6,
        });
        r.drop();
        d.st = 'stand';
        yield 0.5;
        yield* S.say('raghu', ['Wait here. ... If you like.', 'यहीं रुक। ... अगर मन हो तो।', 'इथेच थांब. ... वाटलं तर.'], {
          shot: dog(
            S,
            () => {
              const e = r.eyeS();
              return [e[0], e[1] - 0.12, e[2]];
            },
            { mm: 60, dur: 6, name: 'if you like' },
          ),
          gap: 0.9,
        });
        return;
      }
      /* he holds the paw as one holds a small gear: from below, without closing the hand */
      const hold = () =>
          r.g('touch2', {
            side: 'L',
            d: 90,
            in: 0.5,
            out: 0.3,
            P: () => {
              const p = P();
              return [p[0], p[1] - 0.035, p[2]];
            },
            n: () => [0, 1, 0],
            cu: 0.35,
          }),
        rub = () =>
          r.g('touch', {
            side: 'R',
            d: 90,
            in: 0.5,
            out: 0.3,
            P: () => {
              const p = P(),
                k = S.press ? 1 : 0.25;
              return [p[0] + 0.012 * k * Math.sin(S.t * 5), p[1] + 0.028, p[2] + 0.012 * k * Math.cos(S.t * 4.1)];
            },
            n: () => [0, -1, 0],
            cu: 0.55,
          }),
        lookAt = () => {
          r.look = () => P();
        };
      r.hold('R', 'd_oil', 'glass');
      S.cut(V(S, N(-1.1, 0.95, 2.75), () => mix3(r.eyeS(), d.eye, 0.55), { raw: 1, a: r, mm: 45, foc: r, dur: 6, name: 'on his bill' }));
      yield 0.7;
      yield* S.say('raghu', ['On your bill, she said.', 'तेरे खाते में, कहा है।', 'तुझ्या खात्यावर, म्हणाली.'], {
        stay: 1,
        face: 'smile',
        fk: 0.4,
        gap: 0.7,
      });
      SFX('pour');
      yield 0.5;
      r.hold('R', null);
      hold();
      rub();
      lookAt();
      d.look = [d.x + 2, d.y + 0.4, d.z + 2];
      yield 0.6;
      /* the picture for the work: ribs, ears and paw in one */
      const work = () =>
        S.cut(
          V(
            S,
            () => {
              const y = d.yaw + 1.12;
              return [d.x + Math.sin(y) * 1.5, d.y + 0.74, d.z + Math.cos(y) * 1.5];
            },
            () => {
              const a = P(),
                b = DOG.point(d, 'back');
              return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.05, (a[2] + b[2]) / 2];
            },
            { raw: 1, mm: 42, T: 4, dur: 30, hand: 0.35, foc: P, name: 'while he breathes out' },
          ),
        );
      work();
      UI.hint('Work it loose while he breathes out  {act}');
      d.brk = 1.15;
      d.brd = 0.035;
      yield* tarWork(S, d, r, hold, rub, work);
      d.brk = undefined;
      d.brd = 0;
      UI.hint('');
      /* he puts it down, and it is a paw again */
      r.drop();
      d.st = 'stand';
      d.limp = 0;
      d.look = null;
      S.cut(
        S.insert(
          () => {
            const p = P();
            return [p[0], d.y + 0.08, p[2]];
          },
          [172, 14],
          { H: 0.42, mm: 80, dur: 5, name: 'a paw again' },
        ),
      );
      yield 1.5;
      DOG.sound('claw2', d, 0.6);
      yield 0.9;
      yield* S.say('raghu', ['There.', 'हो गया।', 'झालं.'], {
        shot: S.on(r, { size: 'mcu', yaw: r.b.yaw, from: 30 }),
        face: 'smile',
        fk: 0.5,
        gap: 0.6,
      });
      yield* theDoor(S, r, d);
    },
    end(S, c) {
      const d = AHO.d,
        r = S.A.raghu;
      if (r) r.hold('R', null);
      UI.hint('');
      if (c.first) {
        /* he goes as far as the mouth of the yard, and stays there */
        if (d && AHO.on) {
          Object.assign(d, { limp: 1, tar: 1, afraid: 0.2, quick: 0 });
          AHO.go(
            [
              [101.1, -1047.4],
              [105, -1049.8],
              [112.5, -1051.9],
              [117.4, -1052.8],
            ],
            { sp: 0.95, thin: 1, end: 'sit', then: () => (AHO.mode = 'rest') },
          );
        }
        placePlayer(...n2(-2.3, 0.7), AHO.yaw('nook', -PI / 2));
        return;
      }
      LANES.v = undefined;
      LANES.gate(0, 0);
      LANES.lamp(0);
      LANES.snap();
      /* he lies in his place now, with his eyes on the door */
      const q = n2(-0.02, 0.05);
      Object.assign(AHO.enter(q[0], q[1], AHO.yaw('nook'), 'lie'), { limp: 0, tar: 0, happy: 0.2, afraid: 0 });
      AHO.mode = 'rest';
      placePlayer(...n2(-2.3, 0.7), AHO.yaw('nook', -PI / 2));
      S.stay(Math.max(DAY.h, 19.35));
      TALE.of('dog').x.inn = TALE.day;
    },
  };
  /* four lumps. The breath goes 1.15 rad a second: about three seconds out, three in */
  function* tarWork(S, d, r, hold, rub, work) {
    let lumps = 0,
      k = 0,
      t = 0,
      idle = 0,
      off = 0,
      b0 = 0,
      said = 0,
      cap = 0,
      auto = 0;
    const words = [
      ['raghu', ['Out. ... And in.', 'छोड़। ... और ले।', 'सोड. ... आणि घे.']],
      ['raghu', ['Stubborn thing. ... The tar, I mean.', 'ज़िद्दी चीज़ है। ... डामर की बात कर रहा हूँ।', 'हट्टी आहे. ... डांबर म्हणतोय मी.']],
      ['raghu', ['Baba always said: first ask, then turn.', 'बाबा कहते थे: पहले पूछो, फिर घुमाओ।', 'बाबा म्हणायचे: आधी विचार, मग फिरव.']],
    ];
    yield dt => {
      t += dt;
      const out = d.breath < b0,
        h = !!(KEY.KeyE || (PAD.on && PAD.b[15] > 0.5) || (typeof TOUCH !== 'undefined' && TOUCH.act));
      b0 = d.breath;
      idle = h ? 0 : idle + dt;
      /* whoever leaves everything alone watches him do it */ if (idle > 16) auto = 1;
      if (h) auto = 0;
      const go = auto ? out && Math.abs(d.breath) < 0.85 : h;
      S.press = go && !off;
      if (off > 0) {
        off -= dt;
        if (off <= 0) {
          d.st = 'paw';
          hold();
          rub();
        }
      } else if (go) {
        if (out) {
          k += dt / 1.5;
          d.afraid = Math.max(0, d.afraid - dt * 0.1);
          d.tar = Math.max(0, 1 - (lumps + k) / 4);
          if ((cap -= dt) < 0) {
            cap = 0.55;
            if (SND.shot) DOG.sound('lap' + ((fxr() * 3) | 0), d, 0.16);
            rumble(0, 0.12, 60);
          }
          if (k >= 1) {
            k = 0;
            lumps++;
            d.happy = Math.min(0.6, d.happy + 0.12);
            d.tilt = lumps === 2 ? 0.25 : 0;
            SFX('click');
            const w = words[lumps - 1];
            if (w && !SUBS.busy) SUBS.show(...w);
          }
        } else {
          /* he feels it at once: ears back, the paw goes out of the hand */
          d.ouch = (d.ouch || 0) + dt;
          d.afraid = Math.min(0.7, d.afraid + dt * 0.8);
          if (d.ouch > 0.55) {
            d.ouch = 0;
            off = 1.7;
            k = Math.max(0, k - 0.3);
            d.st = 'stand';
            r.drop();
            DOG.sound('whine0', d, 0.25);
            rumble(0.4, 0.2, 120);
            if (!said++) SUBS.show('raghu', ['All right. ... All right.', 'ठीक है। ... ठीक है।', 'बरं. ... बरं.']);
          }
        }
      } else {
        d.ouch = 0;
        d.afraid = Math.max(0.05, d.afraid - dt * 0.12);
      }
      d.alert = d.afraid < 0.2 ? 0.3 : 0;
      return lumps > 3 || t > 90;
    };
    d.tar = 0;
    S.press = 0;
  }
  /* a head on a knee. Then, far away, two gates */
  function* theDoor(S, r, d) {
    const knee = () => {
      const y = r.b.yaw - 0.16;
      return [r.x + Math.sin(y) * 0.4, r.y + 0.5, r.z + Math.cos(y) * 0.4];
    };
    /* the chin comes to lie on it: the body moves up until the nose is there */
    let on = 1;
    const p0 = [d.x, d.z];
    d.st = 'sit';
    d.look = null;
    d.sleepy = 0;
    S.tick = dt => {
      if (!on) return;
      const q = knee(),
        n = d.nose;
      d.x = damp(d.x, clamp(d.x + (q[0] - n[0]) * 0.8, p0[0] - 0.5, p0[0] + 0.5), 2.2, dt);
      d.z = damp(d.z, clamp(d.z + (q[2] - n[2]) * 0.8, p0[1] - 0.5, p0[1] + 0.5), 2.2, dt);
      d.look = [q[0], q[1] - 0.12, q[2]];
      d.yaw = dampA(d.yaw, Math.atan2(r.x - d.x, r.z - d.z), 3, dt);
    };
    const crown = [0, 0, 0],
      neck = [0, 0, 0];
    S.cut(
      V(S, N(-1.05, 0.8, 2.5), () => mix3(r.eyeS(), d.eye, 0.6), {
        raw: 1,
        a: r,
        mm: 60,
        foc: { eyeS: () => d.eye },
        dur: 12,
        push: 0.2,
        hand: 0.25,
        name: 'a head on a knee',
      }),
    );
    r.look = () => d.eye;
    yield 1.6;
    DOG.sound('dogsigh', d, 0.5);
    d.sleepy = 0.6;
    /* the hand stops in the air. Then it comes down */
    let lift = 0.16;
    r.g('touch', {
      side: 'R',
      d: 60,
      in: 0.9,
      out: 0.6,
      P: () => {
        const a = DOG.point(d, 'crown', crown),
          b = DOG.point(d, 'neck', neck),
          k = lift > 0.02 ? 0 : 0.5 - 0.5 * Math.cos(S.t * 1.4),
          p = mix3(a, b, k);
        p[1] += 0.012 + lift;
        return p;
      },
      n: () => [0, -1, 0],
      f: () => [-Math.sin(d.yaw), -0.15, -Math.cos(d.yaw)],
      cu: 0.12,
    });
    yield 1.5;
    S.later(0.01, () => (lift = 0.08));
    S.later(0.35, () => (lift = 0));
    r.feel('sad', 0.35);
    yield 1.6;
    S.cut(S.on(r, { size: 'cu', yaw: r.b.yaw, from: 30, dur: 7, push: 0.05, name: 'he had not planned that' }));
    r.feel('smile', 0.3);
    yield 2.4;
    /* seven o'clock is over there as well */
    if (DAY.h < 18.9) S.sky({ h: 18.99, rain: 0 });
    LANES.gate(1, 1);
    LANES.lamp(1);
    LANES.snap();
    const g = S.cast('rege', ...r2(-0.1, 0.86), AHO.yaw('rege', PI));
    g.noRest = 1;
    LANES.v = 0.75;
    LANES.gate(0, 1);
    SUBS.cap(['[far away: a gate, and another gate]', '[दूर: एक दरवाज़ा, फिर दूसरा]', '[दूरवर: एक दार, मग दुसरं]'], 3);
    on = 0;
    S.tick = null;
    r.drop();
    d.sleepy = 0;
    d.alert = 1;
    d.look = R(0, 1.2, 0.8);
    S.cut(dog(S, N(-0.25, 0.6, 3.2), { mm: 90, dur: 6, name: 'he heard it first' }));
    yield 1.5;
    LANES.gate(0, 0);
    AHO.go([n2(-0.6, 1.1), n2(-0.3, 1.6)], { sp: 0.9, thin: 1, end: 'stand', face: AHO.yaw('nook') });
    r.look = () => d.eye;
    yield 1.4;
    S.cut(V(S, N(0.05, 0.56, -0.2), R(0.0, 1.2, 0.6), { raw: 1, mm: 62, foc: { eyeS: () => d.eye }, dur: 9, name: 'only that door' }));
    yield 1.4;
    d.look = R(0, 1.2, 0.8);
    yield* S.say('raghu', ['What did he do to you?', 'क्या किया उन्होंने तेरे साथ?', 'काय केलं त्यांनी तुला?'], { stay: 1, gap: 1.5 });
    S.cut(slit(S, { dur: 8, name: 'the lamp goes out' }));
    yield 1.2;
    LANES.lamp(0);
    yield 1.3;
    DOG.put(d, ...n2(-0.02, 0.05), AHO.yaw('nook'), 'lie');
    d.alert = 0;
    d.look = R(0, 1.0, 0.8);
    S.cut(dog(S, N(-0.35, 0.42, 1.75), { mm: 85, dur: 7, name: 'he stays where he can see it' }));
    yield 2.9;
  }

  /* ============================================================
     4. GROUND FLOOR. Two men on a bench talk about lifts, and neither may turn his head. Each good question brings somebody a little nearer
     ============================================================ */
  /* two questions to choose from; the hand on the clock is his own breath. true = the right one and in time */
  function* ask(S, key, q, good, bad, flip) {
    const L = [
      ['good', good[0], good[1]],
      ['bad', bad[0], bad[1]],
    ];
    if (flip) L.reverse();
    const f = S.choose(key, q, L, { t: 12 });
    let r = f.next();
    const C = CINE.ask;
    while (!r.done) r = f.next(yield r.value);
    return S.pick[key] === 'good' && !(C && C.t <= 0);
  }
  /* where he stands after each answer */
  const STEP = () => [[90.75, -1062.3], r2(3.7, 7.2), r2(2.9, 4.0), r2(2.05, 1.9), r2(1.02, 1.2)],
    crowd = S => {
      S.set(...r2(2, 4.6), 9);
      hush(S);
      LANES.floor(3);
      LANES.lamp(1);
      LANES.gate(1, 1);
      LANES.snap();
      S.side = 1;
    };
  SCN.dog_ground = {
    firm: 1,
    place(S) {
      S.sky({ h: Math.max(DAY.h, 18.95), rain: 0 });
      crowd(S);
      S.hero(...r2(1.5, 1.5), AHO.yaw('rege', PI));
      const g = S.cast('rege', ...r2(1.15, 0.36), AHO.yaw('rege'));
      seat(g, 1.15, 0.33, -0.42);
      S.bowl = S.prop('ahobowl', ...r2(0.42, 0.98), 0.4);
      AHO.exit();
    },
    *run(S) {
      const r = S.A.raghu,
        g = S.A.rege,
        west_ = R(-9, 1.15, 3.4),
        far = R(-8, 1.0, 4.6),
        Q = STEP(),
        /* along the bench: both faces, and behind them the lane */
        bench = (o = {}) =>
          V(
            S,
            R(-1.25, 1.12, 1.5),
            () => mix3(g.eyeS(), r.eyeS(), 0.42),
            Object.assign(
              { raw: 1, a: g, mm: 42, T: 2.6, at: [0.56, 0.42], foc: g, see: [g, r], dur: 10, hand: 0.3, name: 'both look the other way' },
              o,
            ),
          ),
        /* what the dog sees of them: a little nearer each time */
        his = i => {
          const a = Q[i],
            s = V(
              S,
              () => [AHO.d.eye[0], AHO.d.eye[1] + 0.05, AHO.d.eye[2]],
              () => R(1.3, 0.95, 0.35),
              { raw: 1, mm: 32, T: 4, dur: 6, hand: 0.7, name: 'as he sees them ' + i },
            );
          s.pov = 1;
          return s;
        };
      dusk(S);
      g.noRest = r.noRest = 1;
      S.tick = () => {
        if (AHO.d) AHO.d.hide = CINE.shot && CINE.shot.pov ? 1 : 0;
      };
      g.look = west_;
      /* he sits down beside him, uninvited, like somebody who has ridden along before */
      S.cut(
        V(S, R(-1.9, 1.35, 3.0), R(1.2, 0.95, 0.5), {
          p2: R(-1.7, 1.3, 2.75),
          raw: 1,
          mm: 36,
          dur: 7,
          foc: g,
          name: 'the place for passengers',
        }),
      );
      yield 0.9;
      r.walk(...r2(1.86, 0.92), { sp: 0.7 });
      yield* S.until(S.there(r), 3);
      seat(r, 1.86, 0.33, -0.3);
      r.look = R(1.1, 0.2, 1.4);
      yield 0.9;
      yield* S.say('rege', ['That is the place for passengers.', 'वो सवारियों की जगह है।', 'ती प्रवाशांची जागा आहे.'], { stay: 1, gap: 0.5 });
      yield* S.say('raghu', ['Then I will ride along a little.', 'तो थोड़ा साथ चल लेता हूँ।', 'मग थोडा सोबत येतो.'], {
        shot: S.on(r, { b: g, size: 'mcu', from: 40 }),
        gap: 1.1,
      });
      /* he does not know how one says it. So he says it as one gives an address */
      r.look = R(1.3, 0.1, 1.3);
      yield 0.8;
      yield* S.say(
        'raghu',
        ['Kaka. ... He is forty steps from here.', 'काका। ... वो यहाँ से चालीस क़दम पर है।', 'काका. ... तो इथून चाळीस पावलांवर आहे.'],
        { stay: 1, gap: 0.6 },
      );
      yield* S.say('rege', ['Who?', 'कौन?', 'कोण?'], {
        shot: S.on(g, { size: 'cu', yaw: g.b.yaw, from: 26, side: 1, dur: 12, push: 0.08 }),
        gap: 0.5,
      });
      yield* S.say('raghu', ['The crow.', 'वो कौआ।', 'तो कावळा.'], { stay: 1, gap: 0.7 });
      /* what goes over his face now has been waiting for a long time. And he begins to turn */
      g.feel('surprise', 0.55);
      yield 0.8;
      g.look = [r.x, 1.2, r.z];
      yield 0.45;
      const arm = () => {
        const e = g.eye(),
          y = g.b.yaw + 0.75;
        return [e[0] + Math.sin(y) * 0.3, e[1] - 0.5, e[2] + Math.cos(y) * 0.3];
      };
      r.g('touch', { side: 'R', d: 3.4, in: 0.35, P: arm, n: () => [0, -1, 0], cu: 0.25 });
      S.cut(bench({ mm: 50 }));
      yield* S.say(
        'raghu',
        ['Do not look. ... If you look, he goes.', 'मत देखिए। ... आप देखेंगे, तो वो चला जाएगा।', 'बघू नका. ... तुम्ही बघितलंत, तर तो जाईल.'],
        { stay: 1, gap: 0.4 },
      );
      g.look = west_;
      g.feel('worry', 0.6);
      yield* S.say('rege', ['What do I do?', 'मैं क्या करूँ?', 'मी काय करू?'], {
        shot: S.on(g, { size: 'cu', yaw: g.b.yaw, from: 30, side: 1 }),
        gap: 0.4,
      });
      r.look = far;
      yield* S.say('raghu', ['Nothing. Talk to me.', 'कुछ नहीं। मुझसे बात कीजिए।', 'काही नाही. माझ्याशी बोला.'], {
        shot: S.on(r, { size: 'mcu', yaw: r.b.yaw, from: 30, side: 1 }),
        gap: 0.35,
      });
      yield* S.say('rege', ['About what?', 'किस बारे में?', 'कशाबद्दल?'], { shot: bench(), gap: 0.6 });
      /* there, in the dark between two houses */
      const d = AHO.enter(...GAP(1), Math.atan2(Q[0][0] - GAP(1)[0], Q[0][1] - GAP(1)[1]), 'stand');
      Object.assign(d, { limp: 0, tar: 0, chalk: 0.25, afraid: 0.55, happy: 0 });
      d.look = R(1.1, 0.9, 0.4);
      AHO.go([Q[0]], { sp: 0.8, thin: 1 });
      S.cut(dog(S, [88.4, 0.75, -1064.6], { mm: 100, dur: 7, at: [0.42, 0.42], name: 'in the gap' }));
      yield 2.1;

      /* the dog comes to place i, or thinks better of it */
      const come = function* (i, ok) {
          if (ok) {
            d.afraid = Math.max(0.05, 0.5 - i * 0.12);
            AHO.go([Q[i]], { sp: i > 2 ? 0.55 : 0.85, thin: 1 });
            SUBS.cap(i > 2 ? AHO.CAPS.near : AHO.CAPS.far, 2.2);
          } else {
            d.afraid = 0.75;
            const p = Q[Math.max(0, i - 1)];
            AHO.go([[lerp(d.x, p[0], 0.2) - 0.4, lerp(d.z, p[1], 0.2) + 0.5]], { sp: 1.4, thin: 1 });
          }
        },
        /* he turns round, or nearly */
        nearly = function* (n) {
          g.look = R(3.2, 1.0, 3.0);
          S.cut(bench({ mm: 50, dur: 5 }));
          yield 0.55;
          r.g('touch', { side: 'R', d: 2.2, in: 0.25, P: arm, n: () => [0, -1, 0], cu: 0.25 });
          yield* S.say(
            'raghu',
            n
              ? ['The lane, kaka. Look at the lane.', 'गली, काका। गली की तरफ़ देखिए।', 'गल्ली, काका. गल्लीकडे बघा.']
              : ['Do not look.', 'मत देखिए।', 'बघू नका.'],
            { stay: 1, gap: 0.2 },
          );
          g.look = west_;
          S.cut(
            dog(S, () => [lerp(d.eye[0], R(1.2, 0, 0.4)[0], 0.5), 0.8, lerp(d.eye[2], R(1.2, 0, 0.4)[2], 0.5)], {
              mm: 70,
              dur: 4,
              name: 'one foot in the air',
            }),
          );
          d.look = R(1.1, 0.9, 0.4);
          yield 1.5;
        };
      let bad = 0;
      const turn = function* (key, i, q, good, wrong, flip) {
        const ok = yield* ask(S, key, q, good, wrong, flip);
        if (!ok) {
          if (S.pick[key] === 'bad') yield* S.say('raghu', wrong[0], { stay: 1, gap: 0.15 });
          yield* come(i, false);
          yield* nearly(bad++);
        }
        yield* S.say('raghu', good[0], { stay: 1, gap: 0.45 });
        return ok;
      };

      /* ---------- the first question ---------- */
      S.cut(his(0));
      yield 0.5;
      yield* turn(
        'q1',
        1,
        ['Ask him something. Anything but the dog', 'कुछ पूछो। बस कुत्ते के बारे में नहीं', 'काहीतरी विचार. फक्त कुत्र्याबद्दल नको'],
        [
          ['How does one stop exactly at the floor?', 'माले पर ठीक बराबर कैसे रोकते हैं?', 'मजल्याशी अगदी बरोबर कसं थांबवतात?'],
          ['About his work', 'उनके काम के बारे में', 'त्यांच्या कामाबद्दल'],
        ],
        [
          ['Why do you not call him?', 'आप उसे बुलाते क्यों नहीं?', 'तुम्ही त्याला हाक का मारत नाही?'],
          ['About the dog', 'कुत्ते के बारे में', 'कुत्र्याबद्दल'],
        ],
        false,
      );
      yield* come(1, true);
      g.feel('neutral', 0.6);
      yield* S.say('rege', ['With the ear.', 'कान से।', 'कानाने.'], {
        shot: S.on(g, { size: 'mcu', yaw: g.b.yaw, from: 30, side: 1, dur: 12 }),
        gap: 0.7,
      });
      /* the thumb remembers */ g.g('beat', { d: 1.6, z: 0.5 });
      yield* S.say(
        'rege',
        [
          'The numbers lie. Every floor has a sound of its own. The second one coughs.',
          'नंबर झूठ बोलते हैं। हर माले की अपनी आवाज़ होती है। दूसरा खाँसता है।',
          'आकडे खोटं बोलतात. प्रत्येक मजल्याचा स्वतःचा आवाज असतो. दुसरा खोकतो.',
        ],
        { stay: 1, re: [0.7, () => S.on(r, { size: 'mcu', yaw: r.b.yaw, from: 30, side: 1 })], gap: 0.6 },
      );
      S.cut(
        dog(
          S,
          r2(1.9, 3.2).reduce((a, v, i) => ((a[i ? 2 : 0] = v), a), [0, 0.7, 0]),
          { mm: 70, dur: 6, name: 'half the lane' },
        ),
      );
      yield 1.7;

      /* ---------- the second ---------- */
      S.cut(his(1));
      yield* turn(
        'q2',
        2,
        ['He is in the middle of the lane', 'वो गली के बीच में है', 'तो गल्लीच्या मध्यात आहे'],
        [
          ['Did you ever get stuck?', 'कभी बीच में अटके हैं?', 'कधी मध्येच अडकलात?'],
          ['About the lift', 'लिफ़्ट के बारे में', 'लिफ्टबद्दल'],
        ],
        [
          ['How long has he been gone?', 'कब से गया है वो?', 'कधीपासून गेलाय तो?'],
          ['About the dog', 'कुत्ते के बारे में', 'कुत्र्याबद्दल'],
        ],
        true,
      );
      yield* come(2, true);
      yield* S.say('rege', ['Once. Between the second and the third.', 'एक बार। दूसरे और तीसरे के बीच।', 'एकदा. दुसऱ्या आणि तिसऱ्याच्या मध्ये.'], {
        shot: S.on(g, { size: 'cu', yaw: g.b.yaw, from: 28, side: 1, dur: 14, push: 0.08 }),
        gap: 0.8,
      });
      g.feel('smile', 0.35);
      yield* S.say('rege', ['... On purpose.', '... जानबूझकर।', '... मुद्दाम.'], { stay: 1, gap: 0.7 });
      SCORE.play('sad');
      yield* S.say(
        'rege',
        [
          'She got in on the third floor. Every evening at six. Four years long: Ground floor, please.',
          'वो तीसरे माले से चढ़ती थी। हर शाम छह बजे। चार साल तक: ग्राउंड फ़्लोर, प्लीज़।',
          'ती तिसऱ्या मजल्यावरून चढायची. रोज संध्याकाळी सहाला. चार वर्षं: तळमजला, प्लीज.',
        ],
        { stay: 1, re: [0.55, () => S.on(r, { size: 'mcu', yaw: r.b.yaw, from: 34, side: 1 })], gap: 0.5 },
      );
      yield* S.say(
        'rege',
        [
          'That evening I stopped. She asked: Is it broken? ... I said: No.',
          'उस शाम मैंने रोक दी। उसने पूछा: ख़राब है? ... मैंने कहा: नहीं।',
          'त्या संध्याकाळी मी थांबवली. तिने विचारलं: बिघडलीय? ... मी म्हणालो: नाही.',
        ],
        { shot: S.on(g, { size: 'cu', yaw: g.b.yaw, from: 24, side: 1, dur: 10, push: 0.05 }), gap: 0.8 },
      );
      /* he has heard that once before. He looks up: three */
      r.look = R(0, 2.6, 0.47);
      S.cut(V(S, R(1.5, 1.4, 2.5), R(0, 2.6, 0.47), { raw: 1, mm: 80, dur: 5, hand: 0.35, name: 'three, again' }));
      yield 1.8;
      r.look = far;

      /* ---------- the third ---------- */
      S.cut(his(2));
      yield* turn(
        'q3',
        3,
        ['He is at the kerb', 'वो किनारे तक आ गया है', 'तो कडेपर्यंत आलाय'],
        [
          ['And what did she say?', 'और उन्होंने क्या कहा?', 'आणि त्या काय म्हणाल्या?'],
          ['About her', 'उनके बारे में', 'त्यांच्याबद्दल'],
        ],
        [
          ['And the dog?', 'और कुत्ता?', 'आणि कुत्रा?'],
          ['About the dog', 'कुत्ते के बारे में', 'कुत्र्याबद्दल'],
        ],
        false,
      );
      yield* come(3, true);
      g.feel('smile', 0.6);
      yield* S.say(
        'rege',
        ['She said: Then let us go down slowly.', 'उसने कहा: तो फिर धीरे-धीरे नीचे चलते हैं।', 'ती म्हणाली: मग हळूहळू खाली जाऊ.'],
        { shot: S.on(g, { size: 'cu', yaw: g.b.yaw, from: 26, side: 1, dur: 14, push: 0.08 }), gap: 1.6 },
      );
      yield* S.say('rege', ['Forty-one years we went down slowly.', 'इकतालीस साल हम धीरे-धीरे नीचे चले।', 'एक्केचाळीस वर्षं आम्ही हळूहळू खाली गेलो.'], {
        stay: 1,
        gap: 1.0,
      });
      /* claws. Quite near. He has heard it too */
      DOG.sound('claw0', d, 0.7);
      S.later(0.28, () => DOG.sound('claw2', d, 0.7));
      g.feel('surprise', 0.35);
      const down = g.g('touch', {
        side: 'R',
        d: 60,
        in: 0.5,
        out: 0.8,
        P: () => {
          const y = g.b.yaw - 0.2;
          return [g.x + Math.sin(y) * 0.4, g.y + 0.55, g.z + Math.cos(y) * 0.4];
        },
        n: () => [0, -1, 0],
        cu: 0.5,
      });
      S.cut(bench({ mm: 55, name: 'he has heard it' }));
      yield 1.2;
      yield* S.say('rege', ['That is no crow.', 'ये कौआ नहीं है।', 'हा कावळा नाही.'], { stay: 1, gap: 0.5 });
      yield* S.say('raghu', ['No.', 'नहीं।', 'नाही.'], { stay: 1, gap: 0.9 });

      /* ---------- the fourth ---------- */
      S.cut(his(3));
      yield* turn(
        'q4',
        4,
        ['Three steps', 'तीन क़दम', 'तीन पावलं'],
        [
          ['What did she call him?', 'वो उसे क्या बुलाती थीं?', 'त्या त्याला काय म्हणायच्या?'],
          ['About her', 'उनके बारे में', 'त्यांच्याबद्दल'],
        ],
        [
          ['Now call him.', 'अब बुलाइए उसे।', 'आता हाक मारा त्याला.'],
          ['Now', 'अभी', 'आत्ता'],
        ],
        true,
      );
      const cu = (o = {}) => S.on(g, Object.assign({ size: 'cu', yaw: g.b.yaw, from: 26, side: 1, dur: 16, push: 0.06 }, o));
      yield* S.say('rege', ['Aho.', 'अहो।', 'अहो.'], { shot: cu(), gap: 0.7 });
      yield* S.say(
        'rege',
        [
          'A wife does not say her husband’s name. She says: Aho. You there.',
          'औरत अपने आदमी का नाम नहीं लेती। कहती है: अहो। अजी सुनते हो।',
          'बायको नवऱ्याचं नाव घेत नाही. म्हणते: अहो.',
        ],
        { stay: 1, re: [0.66, () => S.on(r, { size: 'mcu', yaw: r.b.yaw, from: 32, side: 1 })], gap: 0.4 },
      );
      r.feel('smile', 0.4);
      yield* S.say(
        'rege',
        [
          'She stood in this door and called: Aho! And we both came.',
          'वो इसी दरवाज़े में खड़ी होकर पुकारती: अहो! और हम दोनों आ जाते।',
          'ती या दारात उभी राहून हाक मारायची: अहो! आणि आम्ही दोघंही यायचो.',
        ],
        {
          shot: V(S, R(-0.9, 1.3, 2.6), R(0, 1.3, 0.3), { raw: 1, mm: 40, dur: 7, push: 0.2, name: 'the empty door' }),
          re: [0.62, () => cu()],
          gap: 0.3,
        },
      );
      yield* S.say('rege', ['She laughed. Every evening.', 'वो हँसती थी। हर शाम।', 'ती हसायची. रोज संध्याकाळी.'], { stay: 1, gap: 1.3 });
      g.feel('sad', 0.6);
      yield* S.say('rege', ['... Every evening.', '... हर शाम।', '... रोज संध्याकाळी.'], { stay: 1, gap: 1.2 });
      yield* S.say(
        'rege',
        [
          'The evening I came home without her, he was sitting here. At seven.',
          'जिस शाम मैं उसके बिना घर आया, वो यहीं बैठा था। सात बजे।',
          'ज्या संध्याकाळी मी तिच्याशिवाय घरी आलो, तो इथेच बसला होता. सात वाजता.',
        ],
        { shot: cu({ from: 34 }), gap: 0.5 },
      );
      yield* S.say(
        'rege',
        ['He looked past me. To see whether she was coming.', 'उसने मेरे पीछे देखा। कि वो आ रही है क्या।', 'त्याने माझ्यामागे बघितलं. ती येतेय का ते.'],
        { stay: 1, re: [0.72, () => dog(S, R(1.0, 0.75, 0.6), { mm: 80, dur: 6, name: 'he looks past him' })], gap: 1.4 },
      );
      yield* S.say('rege', ['I said: Go. ... I said it loudly.', 'मैंने कहा: जा। ... ज़ोर से कहा।', 'मी म्हणालो: जा. ... मोठ्याने म्हणालो.'], {
        shot: cu({ from: 20, dur: 20 }),
        gap: 1.1,
      });
      g.look = [g.x + 0.3, g.y + 0.5, g.z + 0.6];
      yield* S.say(
        'rege',
        [
          'In thirty-eight years nobody ever did at once what I said.',
          'अड़तीस साल में किसी ने मेरी बात कभी एक बार में नहीं मानी।',
          'अडतीस वर्षांत कोणी कधी माझं एका शब्दात ऐकलं नाही.',
        ],
        { stay: 1, gap: 1.4 },
      );
      SCORE.stop();
      yield* S.say('raghu', ['He did not go far.', 'वो दूर नहीं गया।', 'तो लांब नाही गेला.'], {
        shot: S.on(r, { size: 'cu', yaw: r.b.yaw, from: 28, side: 1, dur: 12 }),
        gap: 0.6,
      });
      yield* S.say('raghu', ['From there one sees one door. Yours.', 'वहाँ से बस एक दरवाज़ा दिखता है। आपका।', 'तिथून एकच दार दिसतं. तुमचं.'], {
        stay: 1,
        re: [0.5, () => cu()],
        gap: 1.6,
      });
      g.look = west_;
      yield* S.say('rege', ['And what do I say to him?', 'और मैं उससे कहूँ क्या?', 'आणि मी त्याला काय म्हणू?'], { stay: 1, gap: 0.6 });
      yield* S.say('raghu', ['You know what.', 'आपको पता है।', 'तुम्हाला माहीत आहे.'], { shot: bench({ mm: 60 }), gap: 0.8 });
      yield* S.say(
        'rege',
        ['I have never said it. It was always said to me.', 'मैंने कभी कहा नहीं। हमेशा मुझसे कहा गया।', 'मी कधी म्हटलं नाही. नेहमी मलाच म्हटलं गेलं.'],
        { shot: cu({ from: 30, dur: 20 }), gap: 1.6 },
      );
      g.eyesShut(0.9);
      yield 1.0;
      yield* S.say('rege', ['... Aho.', '... अहो।', '... अहो.'], { stay: 1, gap: 0.3 });
      /* nothing. For two long seconds nothing */
      yield 2.2;
      yield* S.say('rege', ['Is he there?', 'है वो?', 'आहे तो?'], { shot: bench({ mm: 55 }), gap: 0.35 });
      yield* S.say('raghu', ['Do not look.', 'मत देखिए।', 'बघू नका.'], { stay: 1, gap: 0.3 });
      yield* S.say('rege', ['I am not looking.', 'नहीं देख रहा।', 'नाही बघत.'], { stay: 1, gap: 0.4 });
      /* a head comes to lie on his knee, where a hand is already waiting and does not know it */
      const lap = () => {
          const y = g.b.yaw - 0.05;
          return [g.x + Math.sin(y) * 0.44, g.y + 0.53, g.z + Math.cos(y) * 0.44];
        },
        a0 = g.b.yaw - 0.05,
        crown = [0, 0, 0],
        neck = [0, 0, 0];
      AHO.go([[g.x + Math.sin(a0) * 1.0, g.z + Math.cos(a0) * 1.0]], { sp: 0.5, thin: 1, end: 'sit' });
      d.afraid = 0;
      let on = 0;
      S.tick = dt => {
        d.hide = CINE.shot && CINE.shot.pov ? 1 : 0;
        if (!on || AHO.path) return;
        const q = lap(),
          n = d.nose;
        d.x = damp(d.x, d.x + clamp(q[0] - n[0], -0.4, 0.4), 2.6, dt);
        d.z = damp(d.z, d.z + clamp(q[2] - n[2], -0.4, 0.4), 2.6, dt);
        d.yaw = dampA(d.yaw, Math.atan2(g.x - d.x, g.z - d.z), 4, dt);
        d.look = [q[0], q[1] - 0.1, q[2]];
      };
      S.cut(
        S.insert(
          () => {
            const q = lap();
            return [q[0], q[1] + 0.05, q[2]];
          },
          [-58, 15],
          { H: 0.72, mm: 75, dur: 9, push: 0.08, name: 'a head on his knee' },
        ),
      );
      yield 0.9;
      on = 1;
      yield 1.5;
      DOG.sound('dogsigh', d, 0.55);
      d.sleepy = 0.65;
      /* the hand rises, does not know where to, and comes down between two ears */
      g.drop();
      let lift = 0.17;
      g.g('touch', {
        side: 'R',
        d: 200,
        in: 0.7,
        out: 0.7,
        P: () => {
          const a = DOG.point(d, 'crown', crown),
            b = DOG.point(d, 'neck', neck),
            k = lift > 0.02 ? 0 : 0.5 - 0.5 * Math.cos(S.t * 1.25),
            p = mix3(a, b, k);
          p[1] += 0.012 + lift;
          return p;
        },
        n: () => [0, -1, 0],
        f: () => [-Math.sin(d.yaw), -0.15, -Math.cos(d.yaw)],
        cu: 0.14,
      });
      yield 1.1;
      S.later(0.01, () => (lift = 0.09));
      S.later(0.5, () => (lift = 0));
      yield 1.9;
      g.feel('sad', 0.85);
      S.cut(cu({ from: 24, dur: 20, push: 0.1 }));
      yield 2.6;
      yield* S.say('rege', ['Has he got thin?', 'दुबला हो गया है?', 'बारीक झालाय?'], { stay: 1, gap: 0.45 });
      yield* S.say('raghu', ['He has six dinners.', 'छह जगह खाना खाता है।', 'सहा घरी जेवतो.'], {
        shot: S.on(r, { size: 'cu', yaw: r.b.yaw, from: 30, side: 1 }),
        face: 'smile',
        fk: 0.5,
        gap: 0.6,
      });
      g.feel('smile', 0.7);
      yield* S.say('rege', ['... Six.', '... छह।', '... सहा.'], { shot: cu({ from: 30 }), gap: 0.7 });
      yield* S.say('raghu', ['Seven.', 'सात।', 'सात.'], { shot: S.duo(g, r, { size: 'ms', rake: 30, raw: 0 }), gap: 1.8 });
    },
    end() {
      const d = AHO.on && AHO.d ? AHO.d : AHO.enter(...r2(0.9, 1.2), AHO.yaw('rege', PI), 'sit');
      Object.assign(d, { hide: 0, limp: 0, tar: 0, chalk: 0, sleepy: 0, afraid: 0, look: null });
      placePlayer(...r2(2.2, 1.35), AHO.yaw('rege', PI));
    },
  };

  SCN.dog_home = {
    now: 1,
    place(S) {
      S.sky({ h: Math.max(DAY.h, 19.05), rain: 0 });
      crowd(S);
      const r = S.hero(...r2(1.86, 0.33), AHO.yaw('rege', -0.3)),
        g = S.cast('rege', ...r2(1.15, 0.33), AHO.yaw('rege', -0.42));
      seat(r, 1.86, 0.33, -0.3);
      seat(g, 1.15, 0.33, -0.42);
      S.bowl = S.prop('ahobowl', ...r2(0.42, 0.98), 0.4);
      const q = r2(0.62, 1.42),
        d = AHO.enter(q[0], q[1], Math.atan2(S.bowl.x - q[0], S.bowl.z - q[1]), 'drink');
      Object.assign(d, { limp: 0, tar: 0, chalk: 0.1, happy: 0.35 });
    },
    *run(S) {
      const r = S.A.raghu,
        g = S.A.rege,
        d = AHO.d,
        B = S.bowl,
        y0 = AHO.yaw('rege'),
        needle = R(0, 2.6, 0.47);
      dusk(S, { fill: 0.14 });
      r.noRest = g.noRest = 1;
      g.feel('sad', 0.4);
      /* he eats. Nobody says anything. That is what the bowl was for */
      let lapT = 0;
      S.tick = dt => {
        if (d.st !== 'drink') return;
        const n = d.nose;
        d.x = damp(d.x, d.x + clamp(B.x - n[0], -0.3, 0.3), 3, dt);
        d.z = damp(d.z, d.z + clamp(B.z - n[2], -0.3, 0.3), 3, dt);
        if ((lapT -= dt) < 0) {
          lapT = 0.24;
          DOG.sound('lap' + ((fxr() * 3) | 0), d, 0.42);
        }
      };
      g.look = r.look = R(-9, 1.15, 3.4);
      S.cut(
        V(S, R(-0.72, 0.24, 1.62), () => [B.x, B.y + 0.16, B.z], {
          raw: 1,
          mm: 50,
          T: 2,
          foc: () => d.nose,
          dur: 8,
          push: 0.12,
          name: 'he eats',
        }),
      );
      SUBS.cap(['[he eats]', '[खा रहा है]', '[जेवतोय]'], 2.5);
      yield 3.4;
      /* and now he looks */
      S.cut(S.on(g, { size: 'cu', yaw: g.b.yaw, from: 24, side: 1, dur: 9, push: 0.06, name: 'now he looks' }));
      yield 0.7;
      g.look = () => d.eye;
      yield 0.6;
      g.feel('smile', 0.75);
      yield 1.6;
      d.st = 'stand';
      d.look = g.eye();
      d.alert = 0.8;
      B.k = 'ahobowl0';
      S.cut(
        dog(
          S,
          () => {
            const e = g.eyeS();
            return [e[0] + 0.12, e[1] - 0.1, e[2] + 0.1];
          },
          { mm: 62, dur: 6, name: 'he does not go' },
        ),
      );
      yield 2.6;
      /* he gets up, and holds the gate for somebody, with a straight back */
      g.unseat && g.unseat();
      g.put(...r2(1.05, 1.0), AHO.yaw('rege', -1.2));
      g.walk([r2(-0.55, 1.05)], { sp: 0.6 });
      S.cut(
        V(S, R(1.5, 1.35, 3.5), R(0.1, 1.05, 0.6), {
          p2: R(1.35, 1.35, 3.2),
          raw: 1,
          mm: 38,
          dur: 9,
          foc: g,
          a: g,
          name: 'he holds the gate',
        }),
      );
      yield* S.until(S.there(g), 5);
      g.turn(y0 + 0.5);
      g.look = () => d.eye;
      g.g('touch', { side: 'R', d: 6, in: 0.6, P: () => LANES.edge(0, 1.2), n: () => [0.3, 0, -1], cu: 0.6 });
      yield 1.0;
      d.look = null;
      AHO.go([r2(0.25, 1.15), r2(0.08, 0.8), r2(0.05, 0.1), r2(0.05, -0.7)], { sp: 0.8, thin: 1 });
      yield 2.6;
      d.hide = 1;
      g.drop();
      g.walk([r2(-0.2, 0.88), r2(0.02, 0.2)], { sp: 0.55 });
      yield* S.until(S.there(g), 4);
      g.turn(y0);
      yield 0.6;
      /* the gate. As every evening; and then not as every evening */
      LANES.v = 0.55;
      S.cut(S.on(g, { size: 'mcu', yaw: y0, from: 10, side: 1, raw: 1, dur: 14, push: 0.12, name: 'the gate stays open' }));
      g.look = undefined;
      yield 0.4;
      grip(g, 0, 2.6);
      yield 0.35;
      LANES.gate(0.34, 1);
      yield 1.8;
      yield 0.7;
      r.look = LANES.edge(0, 1.2);
      yield* S.say('raghu', ['Your gate is open, kaka.', 'आपका दरवाज़ा खुला है, काका।', 'तुमचं दार उघडं आहे, काका.'], {
        shot: V(S, R(0.35, 1.3, 1.9), r, { raw: 1, mm: 60, name: 'the gate is open' }),
        gap: 0.7,
      });
      yield* S.say('rege', ['I know.', 'पता है।', 'माहीत आहे.'], {
        shot: S.on(g, { size: 'cu', yaw: y0, from: 14, side: 1, raw: 1, dur: 10 }),
        gap: 1.3,
      });
      /* the handle. Three floors down, and every one has its own sound */
      g.look = R(0.45, 1.2, 0.2);
      g.g('touch2', {
        side: 'L',
        d: 6.4,
        in: 0.5,
        P: () => R(0.435, 1.13, 0.24),
        n: () => [Math.cos(y0) * 0.9, 0, -Math.sin(y0) * 0.9],
        cu: 0.6,
      });
      yield 0.8;
      LANES.floor(0);
      S.cut(V(S, R(0.35, 1.7, 2.3), needle, { raw: 1, mm: 75, dur: 8, hand: 0.3, name: 'two. one' }));
      yield 4.6;
      yield* S.say('rege', ['Ground floor.', 'ग्राउंड फ़्लोर।', 'तळमजला.'], {
        shot: S.on(g, { size: 'mcu', yaw: y0, from: 16, side: 1, raw: 1, dur: 10 }),
        gap: 1.4,
      });
      g.walk(...r2(0.02, -0.7), { sp: 0.45 });
      yield 1.2;
      /* the window. Then only the street */
      S.cut(
        V(S, R(2.6, 1.3, 4.2), R(0.95, 1.25, 0.4), {
          p2: R(2.5, 1.3, 3.9),
          raw: 1,
          mm: 34,
          dur: 12,
          foc: r,
          a: r,
          name: 'the lamp goes out',
        }),
      );
      S.lamps({ key: { col: [0.6, 0.72, 1], k: 0.5, soft: 0.8, el: 40 }, rim: { col: [1, 0.76, 0.5], k: 0.4 }, fill: 0.12, amb: 0.44 });
      r.look = R(-0.1, 1.2, 0.5);
      yield 2.0;
      LANES.lamp(0);
      SFX('click');
      yield 1.7;
      /* somebody comes out again, for whom the gate was left open. He sits down. Nobody is looking at anybody */
      d.hide = 0;
      const o = r2(0.12, 0.3),
        s = r2(1.72, 1.02);
      DOG.put(d, o[0], o[1], y0, 'stand');
      Object.assign(d, { look: null, alert: 0, happy: 0.25, chalk: 0 });
      AHO.go([r2(0.2, 1.0), r2(1.0, 1.42), s], { sp: 0.75, thin: 1, end: 'sit', face: AHO.yaw('rege', 0.55) });
      yield 1.6;
      r.look = R(5, 1.3, 5);
      yield 1.9;
      d.look = R(-6, 0.9, 6);
      S.cut(
        V(S, R(0.6, 0.98, 4.1), R(1.8, 0.82, 0.6), {
          p2: R(0.65, 0.98, 3.85),
          raw: 1,
          mm: 50,
          dur: 9,
          foc: r,
          a: r,
          name: 'nobody is looking at anybody',
        }),
      );
      yield 2.6;
      DOG.sound('dogsigh', d, 0.4);
      r.feel('smile', 0.35);
      yield 2.8;
    },
    end(S) {
      LANES.v = undefined;
      LANES.floor(0);
      LANES.lamp(0);
      LANES.gate(0.34, 1);
      LANES.snap();
      const p = r2(1.72, 1.02),
        d = AHO.enter(p[0], p[1], AHO.yaw('rege', 0.55), 'sit');
      Object.assign(d, { hide: 0, limp: 0, tar: 0, chalk: 0, happy: 0.3, quick: 0 });
      AHO.mode = 'round';
      AHO.R = null;
      placePlayer(...r2(2.3, 1.3), AHO.yaw('rege', 0.3));
      S.stay(Math.max(DAY.h, 19.4));
      const X = TALE.of('dog').x;
      X.inn = TALE.day;
    },
  };
  /* where the gap begins, counted from the lane */
  function GAP(i) {
    return AHO.GAP[i];
  }
  /* seen again from the collection: the street is made ready first */
  for (const k of ['dog_crows', 'dog_view', 'dog_paw', 'dog_ground', 'dog_home']) SCN[k].again = () => ({});
}
