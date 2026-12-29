/* ============================================================
   18we  NIGHTS AT RAAT RANI (09g). Once Club Rules (M16) lies behind him the yard is open every evening from nine to half past one: a doorman at the rope, headphones at the hatch, people who dance without a sound, cold
         drinks at the bar of ice moulds, and a gallery house that can sleep. Everything makes room at once when a mission, a film, another job or the police need the stage
   For others: RNIGHT.on 2 = open now; RNIGHT.clear() sends everybody home at once; RNIGHT.force = 1 opens it without M16
   ============================================================ */
const RNIGHT = { on: 0, L: [], i: 0, paid: -1, ear: 0, was: 0, said: {}, dance: 0, force: 0, n: [10, 16, 24, 30] };
const rnEve = () => (typeof DAYS !== 'undefined' ? DAYS.day : 0) - (DAY.h < 5 ? 1 : 0),
  rnHours = () => DAY.h >= 20.9 || DAY.h < 1.5;
RNIGHT.free = () =>
  !!(RAAT.auto && RAT.m.walls) &&
  !(GAME.active || CINE.on || GAME.fade || SIDE.on || WANTED.stars > 1 || PL.dead) &&
  !!(RNIGHT.force || (typeof CANON !== 'undefined' && CANON.did('M16') > 0));
/* who comes: [place, number, what they do, kind of person, 1 = with headphones]; the dancers follow */
const RNCAST = [
    ['rope', 0, 'idle', 'shirt'],
    ['cloak', 1, 'idle', 'uncle'],
    ['bar', 0, 'idle', 'office'],
    ['dj', 0, 'dance', 'student', 1],
    ['bar', 2, 'idle', 'tee', 1],
    ['bar', 4, 'idle', 'kurti', 1],
    ['six', 0, 'sit', 'modern', 1],
    ['six', 2, 'sit', 'shirt'],
    ['six', 3, 'sit', 'kurti', 1],
    ['one', 1, 'sit', 'saree'],
    ['one', 3, 'sit', 'uncle'],
    ['one', 5, 'sit', 'youth', 1],
    ['rope', 3, 'idle', 'student'],
    ['rope', 5, 'idle', 'modern'],
  ],
  RNKIND = ['student', 'modern', 'tee', 'kurti', 'shirt', 'youth'];
function rnOne(i) {
  const D = RNCAST.length,
    c = i < D ? RNCAST[i] : ['floor', i - D, 'dance', RNKIND[(i * 5 + rnEve()) % 6], 1],
    q = RAAT.at(c[0], c[1]),
    p = newPerson(RNG(7100 + i * 37 + (Math.max(0, rnEve()) % 9) * 1009), c[3], q[0], q[1], q[2], q[3]);
  let t = rng() * 25,
    on = 1;
  const y0 = q[3],
    f = rng() * 6;
  p.keep = true;
  p.fix = 1;
  p.sp = 0;
  p.st = c[2];
  p.raat = c[0] + c[1];
  p.o.hold = p.o.umb = p.o.prop = null;
  if (c[4]) p.o.g = (p.o.g || []).concat([['earph', srgb([0x3f8fe0, 0x3fc070, 0xe05040][(i * 7 + 1) % 3])]]);
  /* nobody dances for four hours on end: now and then one stops, breathes and looks at the windows */ p.brain = (p, dt) => {
    if (p.st === 'down') {
      pedAI(p, dt);
      return;
    }
    p.sp = 0;
    if (c[2] !== 'dance') {
      p.st = c[2];
      const d = hyp(PL.x - p.x, PL.z - p.z),
        see = d < 2.6 && c[2] === 'idle';
      p.yaw = dampA(p.yaw, see ? Math.atan2(PL.x - p.x, PL.z - p.z) : y0 + 0.12 * Math.sin(GAME.t * 0.23 + f), 3, dt);
      return;
    }
    if ((t -= dt) < 0) {
      on = rng() < 0.8 ? 1 : 0;
      t = on ? 16 + rng() * 30 : 4 + rng() * 6;
    }
    p.st = on ? 'dance' : 'idle';
    p.yaw = dampA(p.yaw, y0 + (on ? 0.55 * Math.sin(GAME.t * 0.31 + f) : 0.2), 2, dt);
  };
  PEDS.push(p);
  RNIGHT.L.push(p);
  return p;
}
RNIGHT.clear = () => {
  const N = RNIGHT;
  for (const p of N.L) {
    p.keep = false;
    p.gone = true;
  }
  N.L.length = 0;
  N.i = 0;
  N.on = 0;
  RAAT.night = 0;
  if (N.dance) rnDance(0);
  if (N.ear) rnEar(0);
  if (RAAT.auto) RAAT.rope(1);
};
/* the headphones: with them he hears the music, without them only shoes on cement */
function rnEar(k) {
  const N = RNIGHT,
    o = PL.person.o;
  N.ear = k;
  if (o && o.g) o.g = o.g.filter(q => q[0] !== 'earph');
  if (k) {
    if (o) o.g = (o.g || []).concat([['earph', srgb([0x3f8fe0, 0x3fc070, 0xe05040][k - 1])]]);
    N.was = SND.radioOn ? SND.radioOn() : 0;
    if (SND.tuneTo) SND.tuneTo(k);
  } else if (SND.tuneTo) SND.tuneTo(N.was || 0);
}
function rnDance(k) {
  const N = RNIGHT;
  if (k) {
    LIFE.pose = { st: 'dance', p: [PL.x, PL.y, PL.z, PL.yaw] };
    N.dance = 0.001;
  } else {
    if (N.dance > 18 && N.good !== rnEve()) {
      N.good = rnEve();
      PL.hp = Math.min(100, PL.hp + 20);
      PL.st = 100;
    }
    N.dance = 0;
    if (LIFE.pose && LIFE.pose.st === 'dance') LIFE.pose = null;
  }
}
const rnOnce = (k, who, t, s) => {
    if (RNIGHT.said[k]) return;
    RNIGHT.said[k] = 1;
    UI.say(who, t, s || 3.4);
  },
  rnNear = (k, i, r) => {
    const q = RAAT.at(k, i);
    return Math.abs(PL.y - q[1]) < 1 && hyp(PL.x - q[0], PL.z - q[2]) < r;
  };
/* ---------- what he can do there ---------- */
const rnAct = () => {
  const N = RNIGHT;
  if (N.on !== 2 || PL.on || PANEL.on || RAAT.near > 26 || LIFE.eat) return null;
  if (N.dance) return { txt: 'Stop dancing', fn: () => rnDance(0) };
  if (LIFE.pose) return null;
  const { u, v } = RAAT;
  if (N.paid !== rnEve() && Math.abs(u) < 2 && v > -1.05 && v < 1.6)
    return {
      txt: 'One evening  ·  ₹30',
      fn: () => {
        const q = deal('Raat Rani, one evening', 30, () => {});
        if (!q.ok) {
          UI.toast('Not enough money');
          return;
        }
        N.paid = rnEve();
        RAAT.rope(0);
        UI.say(tr('Doorman'), 'Go in. Dance softly, the second floor has an exam.', 3.6);
      },
    };
  if (N.paid === rnEve() && RAAT.R && Math.abs(u) < 2 && v > -1.05 && v < 1.6) return { txt: 'Go in', fn: () => RAAT.rope(0) };
  if (rnNear('cloak', 0, 1.1))
    return N.ear
      ? { txt: 'Give the headphones back', fn: () => rnEar(0) }
      : {
          txt: 'Take headphones',
          fn: () => {
            rnEar(1 + ((Math.max(0, rnEve()) + 1) % 3));
            UI.say(tr('At the hatch'), 'Blue is old songs, green is new ones, and red nobody admits to.', 4);
          },
        };
  if (u > 4.9 && u < 6.45 && v < -7.4 && v > -13.4)
    return {
      txt: 'Kokum sherbet  ·  ₹40',
      fn: () => {
        const q = deal('Kokum sherbet', 40, () => {});
        if (!q.ok) {
          UI.toast('Not enough money');
          return;
        }
        eatNow('kokum');
        feed(4, 60);
        saveSoon();
      },
    };
  if (N.ear && Math.abs(u) < 4.8 && v < -3.8 && v > -15.2)
    return {
      txt: 'Dance',
      fn: () => {
        rnDance(1);
        rnOnce('d', 'Arjun', 'So loud in here. And outside, only shoes.');
      },
    };
  return null;
};
rnAct.first = true;
HOOK.act.unshift(rnAct);
/* ---------- the evening ---------- */
/* whoever stands in the yard finds the gate open and the rope unhooked on his way out, at any hour; behind him it is hooked again */
HOOK.sim.push(() => {
  if (!RAAT.auto || RAAT.near > 30 || !RAT.m.walls) {
    RAAT.inside = 0;
    return;
  }
  const { u, v } = RAAT;
  RAAT.inside = Math.abs(u) < 8.7 && v < -1.15 && v > -19 && PL.y < CURB + 4 ? 1 : 0;
  if (RAAT.inside && v > -4.2 && RAAT.R && !RAAT.go) {
    RAAT.go = 1;
    RAAT.rope(0);
  } else if (!RAAT.R && (RAAT.go ? v > 0.6 || v < -5 : v < -3.6 || v > 2.6)) {
    RAAT.go = 0;
    RAAT.rope(1);
  }
});
HOOK.sim.push(dt => {
  const N = RNIGHT;
  if (!N.on && RAAT.near > 170) return;
  const go = rnHours() && RNIGHT.free();
  if (!go) {
    if (!N.on) return;
    /* the stage is needed: at once. It is late: one after the other, whoever nobody looks at */ if (!RNIGHT.free() || RAAT.near > 60) {
      N.clear();
      return;
    }
    N.on = 3;
    RAAT.night = 0;
    if (N.dance) rnDance(0);
    if (N.ear) rnEar(0);
    N.out = (N.out || 0) - dt;
    if (N.out < 0) {
      N.out = 0.5;
      const i = N.L.findIndex(p => {
        const a = p.x - camera.position.x,
          b = p.z - camera.position.z,
          l = hyp(a, b) || 1;
        return l > 14 || (a * camF.x + b * camF.z) / l < 0.3;
      });
      if (i >= 0) {
        const p = N.L[i];
        p.keep = false;
        p.gone = true;
        N.L.splice(i, 1);
      }
      if (!N.L.length) N.clear();
    }
    return;
  }
  if (N.on === 3) N.clear();
  if (!N.on) {
    if (RAAT.near > 150) return;
    N.on = 1;
    N.i = 0;
  }
  const want = RNCAST.length + N.n[clamp(Q.level, 0, 3)];
  if (N.i < want) {
    /* the gate is shut while they take their places: nobody sees anybody appear */ if (RAAT.G.k > 0.02) {
      RAAT.night = 0;
      return;
    }
    for (let k = 0; k < 2 && N.i < want; k++) rnOne(N.i++);
    if (N.i >= want) {
      N.on = 2;
      RAAT.night = 1;
      RAAT.rope(1);
    }
    return;
  }
  if (RAAT.near > 200) {
    N.clear();
    return;
  }
  if (N.dance) {
    N.dance += dt;
    if (LIFE.pose && LIFE.pose.p) LIFE.pose.p[3] += dt * 0.5 * Math.sin(GAME.t * 0.7);
    else N.dance = 0;
  }
  /* the headphones stay in the house */ if (N.ear && (RAAT.v > -1 || RAAT.near > 26)) {
    rnEar(0);
    UI.say(tr('At the hatch'), 'Boss! The ears stay here.', 2.8);
  }
});
HOOK.save.raat = {
  get: () => ({ paid: RNIGHT.paid, good: RNIGHT.good ?? -1 }),
  set: s => {
    const o = s && typeof s === 'object' ? s : {};
    if (RNIGHT.on) RNIGHT.clear();
    RNIGHT.paid = Number.isFinite(+o.paid) && o.paid !== null ? +o.paid : -1;
    RNIGHT.good = Number.isFinite(+o.good) && o.good !== null ? +o.good : -1;
  },
};
HOOK.load.push(() => {
  if (typeof WORDS_ !== 'undefined')
    for (const l of NIGHTWORDS.split('\n')) {
      const [a, h, m] = l.split('|');
      if (h && m && !WORDS_[a]) WORDS_[a] = [h, m];
    }
});
const NIGHTWORDS = `One evening|एक शाम|एक संध्याकाळ
Raat Rani, one evening|रात रानी, एक शाम|रात राणी, एक संध्याकाळ
Doorman|दरबान|दरवान
At the hatch|खिड़की पर|खिडकीवर
Go in|अंदर जाओ|आत जा
Take headphones|हेडफ़ोन लो|हेडफोन घे
Give the headphones back|हेडफ़ोन लौटाओ|हेडफोन परत दे
Stop dancing|नाचना बंद करो|नाचणं थांबव
Dance|नाचो|नाच
Kokum sherbet|कोकम शरबत|कोकम सरबत
Go in. Dance softly, the second floor has an exam.|जाइए। धीरे नाचिए, दूसरी मंज़िल पर इम्तिहान है।|जा आत. हळू नाचा, दुसऱ्या मजल्यावर परीक्षा आहे.
Blue is old songs, green is new ones, and red nobody admits to.|नीला पुराने गाने, हरा नए, और लाल कोई मानता नहीं।|निळा जुनी गाणी, हिरवा नवी, आणि लाल कोणी कबूल करत नाही.
So loud in here. And outside, only shoes.|कानों में इतना शोर। और बाहर सिर्फ़ जूते।|कानात एवढा आवाज. आणि बाहेर फक्त चपला.
Boss! The ears stay here.|भाई साहब! कान यहीं रहेंगे।|दादा! कान इथेच राहतात.`;
