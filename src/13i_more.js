/* ============================================================
   13i  MORE KINDS OF PEOPLE from the parts there are: chef, gardener, postman, the men who bring gas and drinking water, doctor, nurse, teacher,
        business woman; and heavier people of every age
   ============================================================ */
{
  const base = defineThings;
  defineThings = function () {
    base();
    /* a neck inside the collar: most heads end 3 cm under the ear at the back, because the shirt they came with covered the rest. Height under the head's origin, back, front, half width: 2 mm inside every nape and 1 cm inside every throat (measured on all heads). A woman's widens at the bottom into the back, for the wide necklines of blouses */
    thing('neckp', { b: HB.neck, m: [0, 1.587, 0], f: [0, 1.522, 0] }, 16, (g, s) => {
      g.st('plain', 0xffffff, 0.5, 0, 1);
      g.ell(
        (s === 'f'
          ? [
              [-0.15, -0.12, -0.092, 0.078],
              [-0.121, -0.1385, -0.088, 0.086],
              [-0.103, -0.1335, -0.077, 0.073],
              [-0.084, -0.1265, -0.06, 0.059],
              [-0.06, -0.1155, -0.038, 0.05],
              [-0.04, -0.108, -0.028, 0.045],
              [-0.015, -0.101, -0.022, 0.04],
            ]
          : [
              [-0.15, -0.094, 0.01, 0.052],
              [-0.12, -0.0895, 0.026, 0.06],
              [-0.085, -0.078, 0.04, 0.063],
              [-0.06, -0.069, 0.05, 0.064],
              [-0.04, -0.0635, 0.056, 0.062],
              [-0.015, -0.0585, 0.05, 0.055],
            ]
        ).map(([y, b, f, w]) => [y, w, (f - b) / 2, (f + b) / 2]),
        16,
      );
    });
    /* the straps of a backpack lie on the chest, not in it */
    {
      const f = TH.pack.f,
        S = [
          [0.085, 0.15, 0.005],
          [0.095, 0.197, 0.06],
          [0.104, 0.17, 0.188],
          [0.112, 0.06, 0.247],
          [0.124, -0.06, 0.25],
          [0.15, -0.15, 0.155],
          [0.162, -0.2, 0.05],
          [0.115, -0.215, -0.03],
        ];
      TH.pack.f = (g, k) => {
        const b = g.bow;
        g.bow = (P, w) =>
          b.call(
            g,
            S.map(q => [Math.sign(P[0][0]) * q[0], q[1], q[2]]),
            w,
          );
        f(g, k);
        delete g.bow;
      };
    }
    /* the cook's tall cap: a stiff band, a soft crown */
    thing('toque', HEADO, 0, g => {
      g.st('cotton', 0xf6f6f2, 0.8);
      g.ell(
        [
          [0.124, 0.0945, 0.1145, 0],
          [0.198, 0.0965, 0.1165, 0],
        ],
        24,
      );
      g.ell(
        [
          [0.196, 0.098, 0.118, 0],
          [0.222, 0.126, 0.143, 0],
          [0.258, 0.134, 0.15, -0.006],
          [0.288, 0.116, 0.128, -0.012],
          [0.301, 0.06, 0.068, -0.014],
          [0.303, 0.001, 0.001, -0.014],
        ],
        24,
      );
    });
    /* a watering can hanging from the hand */
    thing('wcan', RGRIP, 45, g => {
      g.st('steel', 0x4a7a5c, 0.45, 0.4);
      lathe2(
        g,
        0,
        0,
        [
          [0.001, -0.345],
          [0.092, -0.345],
          [0.096, -0.33],
          [0.096, -0.125],
          [0.088, -0.115],
        ],
        16,
      );
      g.tube(
        [
          [0, -0.118, 0.082],
          [0, -0.03, 0.062],
          [0, 0.0, 0],
          [0, -0.02, -0.065],
          [0, -0.11, -0.102],
          [0, -0.25, -0.1],
        ],
        0.009,
        6,
      );
      g.tube(
        [
          [0, -0.3, 0.085],
          [0, -0.19, 0.205],
          [0, -0.075, 0.325],
        ],
        0.015,
        7,
        0.011,
      );
      g.tilt(0.8, 0, 0, 0, -0.068, 0.332);
      g.lathe(
        0,
        0,
        [
          [0.012, -0.01],
          [0.04, 0.03],
          [0.04, 0.036],
          [0.001, 0.036],
        ],
        12,
      );
      g.flat();
    });
    /* on the right shoulder: a gas cylinder, a jar with twenty litres of drinking water. They lie along the walk, the ring or the neck in front */
    const SHO = {
      b: HB.sp2,
      m: [-0.245, 1.585, 0.0],
      f: [-0.225, 1.52, -0.03],
      drop: [-0.25, 1.45, 0.1] /* where it leaves him, see spill in 15p */,
    };
    const onSho = (n, f) => {
      thing(n, SHO, 0, f);
      thing(n + 'G', GROUND, 0, f);
      TH[n].falls = n + 'G'; /* the same thing lying on the ground */
    };
    onSho('gascyl', g => {
      g.tilt(PI / 2 - 0.1, 0, 0.04);
      g.st('paint', 0xb3241c, 0.38, 0.1);
      g.lathe(
        0,
        0,
        [
          [0.001, -0.3],
          [0.075, -0.292],
          [0.128, -0.262],
          [0.156, -0.205],
          [0.158, 0.15],
          [0.14, 0.205],
          [0.09, 0.238],
          [0.04, 0.246],
        ],
        22,
      );
      g.st('steel', 0x8a2018, 0.45, 0.5);
      g.lathe(
        0,
        0,
        [
          [0.16, -0.02],
          [0.1615, -0.01],
          [0.1615, 0.01],
          [0.16, 0.02],
        ],
        22,
      );
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU + 0.4;
        g.tube(
          [
            [Math.sin(a) * 0.088, 0.235, Math.cos(a) * 0.088],
            [Math.sin(a) * 0.098, 0.325, Math.cos(a) * 0.098],
          ],
          0.007,
          5,
        );
      }
      g.tube(ring3(0.1, 18, 0.325), 0.008, 6);
      g.tube(ring3(0.098, 18, -0.312), 0.01, 6);
      g.st('steel', 0xb8a060, 0.3, 1);
      g.cyl(0, 0.24, 0, 0.018, 0.285, 0.014, 8);
      g.flat();
    });
    onSho('jar20', g => {
      g.tilt(PI / 2 - 0.08, 0, 0.04, 0.012, -0.018, 0);
      g.st('glassy', 0x7fb4dc, 0.1);
      g.lathe(
        0,
        0,
        [
          [0.001, -0.245],
          [0.118, -0.245],
          [0.136, -0.225],
          [0.138, -0.105],
          [0.131, -0.09],
          [0.138, -0.075],
          [0.138, 0.03],
          [0.131, 0.045],
          [0.138, 0.06],
          [0.136, 0.12],
          [0.11, 0.175],
          [0.045, 0.215],
          [0.028, 0.225],
          [0.028, 0.262],
        ],
        20,
      );
      g.st('paint', 0x2b62b0, 0.4);
      g.lathe(
        0,
        0,
        [
          [0.031, 0.24],
          [0.031, 0.272],
          [0.001, 0.274],
        ],
        12,
      );
      g.flat();
    });
    /* letters for one street, sorted in the hand */
    thing('mail', LGRIP, 30, g => {
      g.tilt(0, 0, 0.12);
      const C = [0xf2efe6, 0xc8a878, 0xe8e4d8, 0xb8c8d8, 0xf4f1ea, 0xc09a68];
      for (let i = 0; i < 6; i++) {
        g.st(i % 3 === 1 ? 'card' : 'news', C[i], 0.8);
        const y = -0.035 + 0.006 * ((i * 5) % 4);
        g.box(-0.022 + i * 0.0075, y, -0.105, -0.0155 + i * 0.0075, y + 0.115 + 0.01 * (i % 3), 0.125);
      }
      g.flat();
    });
    /* what one eats standing at a stall: a vada pav in its scrap of newspaper, a gola on its stick, cane juice in a tall glass */
    thing('vadap', RGRIP, 24, g => {
      g.st('bread', 0xf0c890, 0.7);
      g.dome(0, 0.022, 0.03, 0.046, 0.03, 14, 5);
      g.ell(
        [
          [-0.012, 0.036, 0.036, 0.03],
          [0.002, 0.045, 0.045, 0.03],
          [0.01, 0.046, 0.046, 0.03],
        ],
        14,
      );
      g.st('nuts', 0xd08a2a, 0.7);
      g.ell(
        [
          [0.004, 0.04, 0.04, 0.034],
          [0.014, 0.049, 0.049, 0.034],
          [0.024, 0.042, 0.042, 0.034],
        ],
        12,
      );
      g.st('news', 0xe8e4d8, 0.9);
      lathe2(
        g,
        0,
        0.028,
        [
          [0.012, -0.03],
          [0.044, -0.018],
          [0.053, 0.01],
        ],
        10,
      );
    });
    thing('golaI', RGRIP, 24, g => {
      g.st('wood', 0xd8b080, 0.7);
      g.tube(
        [
          [0, -0.055, 0],
          [0, 0.035, 0.004],
        ],
        0.0035,
        4,
      );
      g.st('glassy', 0xd8321e, 0.25);
      g.lathe(
        0,
        0.004,
        [
          [0.01, 0.024],
          [0.03, 0.04],
          [0.034, 0.075],
          [0.026, 0.112],
          [0.008, 0.128],
          [0.001, 0.129],
        ],
        12,
      );
      g.st('glassy', 0xf2a020, 0.25);
      g.dome(0, 0.098, 0.004, 0.024, 0.031, 10, 4);
    });
    thing('juice', RGRIP, 24, g => {
      g.st('glassy', 0xb8b84e, 0.1);
      g.lathe(
        0,
        0.01,
        [
          [0.001, -0.04],
          [0.027, -0.041],
          [0.033, 0.058],
          [0.001, 0.058],
        ],
        12,
      );
      g.st('glassy', 0xe4eeea, 0.06);
      g.lathe(
        0,
        0.01,
        [
          [0.0335, 0.056],
          [0.035, 0.078],
        ],
        12,
      );
      g.st('jasmine', 0xf4f2e0, 0.8);
      g.dome(0, 0.056, 0.01, 0.03, 0.007, 10, 2);
    });
    thing('steth', CHEST, 26, g => {
      g.st('glassy', 0x1c2634, 0.35);
      g.tube(
        [
          [-0.018, -0.115, 0.062],
          [-0.04, -0.02, 0.054],
          [-0.072, 0.1, 0.034],
          [-0.082, 0.185, -0.02],
          [-0.052, 0.215, -0.075],
          [0, 0.222, -0.092],
          [0.052, 0.215, -0.075],
          [0.082, 0.185, -0.02],
          [0.07, 0.1, 0.034],
          [0.04, 0.0, 0.052],
        ],
        0.0048,
        5,
      );
      g.st('steel', 0xc8ccd0, 0.2, 1);
      g.cyl(0.036, -0.03, 0.056, 0.017, -0.018, 0.017, 10);
      g.tube(
        [
          [-0.018, -0.115, 0.062],
          [-0.026, -0.135, 0.062],
        ],
        0.004,
        5,
      );
      g.tube(
        [
          [-0.018, -0.115, 0.062],
          [-0.01, -0.135, 0.062],
        ],
        0.004,
        5,
      );
    });
  };
}
/* the load on the right shoulder: head and back give way to the other side, one hand steadies it in front, the other arm swings */
HOLD.shoulder = {
  fr: 1,
  pre: c => {
    adj(2, 0, 0, 1, -0.06);
    adj(3, 0, 0, 1, -0.05);
    adj(4, 0, 0, 1, -0.1);
    adj(5, 0, 0, 1, -0.1);
  },
  p: c => {
    fistTo(c, false, -0.262, 1.505, 0.335, -1, -0.6, 0.1);
  },
};
/* one hand at the chest, every few seconds a bite */
HOLD.eatV = {
  fr: 1,
  pre: c => {
    const s = bump(wv(c, 5) * 5 - 2.4, 1.5);
    adj(5, 1, 0, 0, 0.12 - 0.1 * s);
  },
  p: c => {
    const s = bump(wv(c, 5) * 5 - 2.4, 1.5);
    Rh(c, lerp(-0.16, -0.075, s), lerp(1.13, 1.475, s), lerp(0.25, 0.15, s), -0.9, -0.9, 0);
  },
};
{
  const SUITS = hexes('2a2f3a 3a3a40 4a3a42 24303a 5a5048 1e2430 6a6258'),
    UNI = hexes('9a4a24 3a5a8a 4a6a5a 8a3a2a');
  Object.assign(ROLE, {
    chef: R => {
      const o = someone(R, 'm', 'uncle', {
        shirt: srgb('#e4e3dc'),
        pant: R.p(hexes('2a2a2e 55565c 3a3a40')),
        head: R.p(['h_a14', 'h_poln', 'h_mx1', 'h_mx3', 'h_mx4', 'h_a11']),
        fat: R.r(0.2, 1.5),
        age: R.b(0.35) ? R.r(0.2, 0.7) : 0,
        pace: [0.95, 1.2],
      });
      o.g.push(['toque'], ['apron', srgb('#f1f0ea'), null, 'cotton']);
      o.hs = R.p(['fold', 'back', 'hips']);
      return o;
    },
    mali: R => {
      const o = someone(R, 'm', R.p(['youth', 'ganji', 'uncle']), {
        shirt: R.p(hexes('8a8460 7a7a58 a39a78')),
        pant: R.p(hexes('6a6044 5a5440 4a4a38')),
        head: R.p(HMW),
        age: R.b(0.6) ? R.r(0.35, 0.95) : 0,
        fat: R.r(-0.4, 0.3),
        pace: [0.65, 0.85],
      });
      const c = R.p(hexes('b02a20 2f5a8a 3f7a4a c9a23a'));
      o.g.push(['ring', c, srgb('#efe6d8')], ['wcan', null, null, 0, true]);
      if (R.b(0.4)) o.g.push(['gamcha', c, srgb('#efe6d8'), 'gamcha']);
      o.hold = 'bagR';
      return o;
    },
    postman: R => {
      const o = someone(R, 'm', R.p(['youth', 'office']), {
        shirt: srgb('#a08c5e'),
        pant: srgb('#8a7850'),
        head: R.p(HMW),
        beard: R.b(0.7) ? 1 : 0,
        age: R.b(0.4) ? R.r(0.2, 0.7) : 0,
        fat: R.r(-0.2, 0.7),
        pace: [1.05, 1.3],
      });
      o.g.push(['topi', srgb('#8f7c50')], ['laptop'], ['mail', null, null, 0, true]);
      o.hold = 'bookL';
      return o;
    },
    gasman: R => {
      const c = R.p(UNI),
        o = someone(R, 'm', R.p(['youth', 'uncle']), {
          shirt: c,
          pant: deep(c).map(v => v * 1.4),
          head: R.p(HMW),
          fat: R.r(-0.3, 0.4),
          pace: [0.9, 1.1],
        });
      o.g.push(['gascyl', null, null, 0, true]);
      if (R.b(0.5)) o.g.push(['ring', R.p(hexes('b02a20 2f5a8a')), srgb('#efe6d8')]);
      o.hold = 'shoulder';
      return o;
    },
    waterman: R => {
      const o = someone(R, 'm', R.p(['youth', 'longhair', 'cap']), {
        shirt: R.p(hexes('2f5f9c 3a6a8a 4a5a7a d9d9d4')),
        pant: R.p(DENIM),
        fat: R.r(-0.4, 0.3),
        pace: [0.95, 1.2],
      });
      o.g.push(['jar20', null, null, 0, true]);
      o.hold = 'shoulder';
      return o;
    },
    doctor: R => {
      const f = R.b(0.5),
        o = f
          ? someone(R, 'f', 'tee', { shirt: R.p(COTTON)[0], pant: R.p(PANT), head: R.p(HFEM), fat: R.r(-0.3, 0.4) })
          : someone(R, 'm', 'longhair', {
              shirt: R.p(FORMAL),
              pant: R.p(PANT),
              head: R.p(HM),
              fat: R.r(-0.3, 0.4),
              age: R.b(0.4) ? R.r(0.2, 0.8) : 0,
            });
      o.body = f ? 'b_f08' : 'b_a09';
      o.g.push([f ? 'raincoat_f' : 'raincoat_m', srgb('#dfe2e2'), srgb('#dfe2e2'), 'cotton'], ['steth']);
      o.rig = o.g;
      o.pace = [1.15, 1.45];
      if (R.b(0.25)) o.phone = 1;
      return o;
    },
    nurse: R => {
      const c = R.p(hexes('f0f0ec e8eef4 dfe8ea')),
        o = someone(R, 'f', 'kurti', {
          shirt: c,
          pant: R.b(0.6) ? WHITE : R.p(hexes('8fb0c8 7a98b0')),
          head: R.p(HFB),
          fat: R.r(-0.2, 0.6),
          pace: [1.1, 1.35],
        });
      o.g.push(['lanyard', R.p(hexes('1f4f8f 8a1f24'))], ['bindi', srgb('#8a1020')]);
      if (R.b(0.6)) o.bag = R.p(hexes('3a241a 1d1a1c a8845a'));
      return o;
    },
    teacher: R => {
      const o = someone(R, 'f', 'saree', { head: R.p(R.b(0.5) ? HFEM : HFB), age: R.b(0.55) ? R.r(0.2, 0.8) : 0, fat: R.r(-0.1, 0.9) });
      sariOn(o, R.p(COTTON), R.p(['chiff', 'check', 'flower']));
      o.g.push(['books', null, null, 0, true]);
      o.hold = 'bookL';
      if (R.b(0.7)) o.bag = R.p(hexes('3a241a 6a3a24 a8845a'));
      o.pace = [0.85, 1.05];
      return jewels(R, o);
    },
    bizwoman: R => {
      const c = R.p(SUITS),
        o = someone(R, 'f', 'jacket', {
          shirt: c,
          pant: R.b(0.75) ? c.map(v => v * 0.8) : R.p(DHOTI),
          head: R.p(HFEM.concat(HFY)),
          fat: R.r(-0.3, 0.5),
          pace: [1.3, 1.6],
        });
      if (R.b(0.6)) o.g.push(['laptop']);
      else o.bag = R.p(hexes('3a241a 1d1a1c 7a2a30 a8845a'));
      if (R.b(0.45)) o.g.push(['lanyard', R.p(hexes('1f4f8f 2a2a30'))]);
      if (R.b(0.35)) o.phone = 1;
      return o;
    },
  });
  /* what MINDS calls them when they talk */ Object.assign(ROLENAME, {
    chef: 'cook',
    mali: 'labour',
    postman: 'man',
    gasman: 'porter',
    waterman: 'porter',
    doctor: 'office',
    nurse: 'office',
    teacher: 'saree',
    bizwoman: 'office',
  });
  const ADD = {
    bazaar: 'gasman .9 waterman 1 postman .7 teacher .7 mali .2',
    station: 'bizwoman 3 nurse .9 teacher 1 waterman .6 doctor .4',
    office: 'bizwoman 6 waterman 1.4 postman .8 chef .4 doctor .3',
    promenade: 'mali 1 bizwoman 1 teacher .8 nurse .4 waterman .4',
    tourist: 'chef .8 mali .5 bizwoman .8 waterman .6',
    causeway: 'chef 1.1 waterman .9 gasman .5 bizwoman 1.2 nurse .4',
    dock: 'waterman .8 postman .4',
    home: 'gasman 1 waterman .9 postman 1 teacher 1.2 nurse .7 doctor .4 mali .6 bizwoman 1',
  };
  for (const k in ADD) {
    const L = MIXES[k],
      q = ADD[k].split(' ');
    if (!L) continue;
    for (let i = 0; i < q.length; i += 2) L.push([q[i], (L.t += +q[i + 1])]);
  }
}
/* one in eight of the settled and one in twenty of the others is really heavy, and a little slower for it */
{
  const SOLID_ = new Set([
      'uncle',
      'saree',
      'aaji',
      'kurta',
      'cook',
      'keeper',
      'suit',
      'sardar',
      'paan',
      'vadapav',
      'teacher',
      'burqa',
      'flowers',
    ]),
    LIGHT_ = new Set([
      'student',
      'studentF',
      'labour',
      'porter',
      'jogger',
      'joggerF',
      'sadhu',
      'police',
      'coolie',
      'hathgadi',
      'hawker',
      'cabbie',
      'builder',
      'builderF',
      'mali',
      'gasman',
      'waterman',
      'dholi',
      'sweeper',
    ]);
  for (const k of Object.keys(ROLE)) {
    if (LIGHT_.has(k)) continue;
    const f = ROLE[k],
      n = SOLID_.has(k) ? 0.13 : 0.05;
    ROLE[k] = R => {
      const o = f(R);
      if (o && !o.run && o.hold !== 'xleg' && o.hold !== 'garland' && !o.heavy && o.fat !== undefined && R.b(n)) {
        o.heavy = 1;
        o.fat = R.r(1.05, o.k === 'f' ? 1.6 : 1.8);
        if (o.pace) o.pace = o.pace.map(v => v * 0.9);
        if (o.g) o.g = o.g.map(q => (q[0] === 'pack' ? ['laptop'] : q)); /* straps would sink into him */
      }
      return o;
    };
  }
}
/* arms cannot be folded over a really big belly: hands on the hips instead */
{
  const f = holdOf;
  holdOf = function (c) {
    const h = f(c);
    return h === 'fold' && c.o.fat > 0.95
      ? 'hips'
      : (h === 'back' || h === 'backO') && c.o.k === 'f' && c.o.g && c.o.g.some(q => q[0] === 'dupatta' || q[0] === 'stole')
        ? '' /* the scarf hangs there */
        : h;
  };
}
