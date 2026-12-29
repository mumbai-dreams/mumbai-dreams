/* ============================================================
   14o  TEMPERS: what other drivers do when you touch them, block them or make off.
        A scratch: horn and a few words. A dent: he may get out, come to your window and want it settled. Pay, say sorry, wait until he has had his say, or drive off;
        then he may follow you for a while with his thumb on the horn. One quarrel at a time, nobody is hurt, and everything is put back when it is over or you start again
   ============================================================ */
const TMPR = { act: null, cool: 0, block: 0, n: { word: 0, out: 0, paid: 0, sorry: 0, ran: 0, back: 0, block: 0 } };
const TLINES = {
  d_dent: [
    ['hi', 'अरे भाई! नयी गाड़ी है!', 'Arre bhai! This car is new!'],
    ['hi', 'देख के नहीं चला सकते क्या?', 'Can you not look where you drive?'],
    ['hi', 'अभी किस्त भी पूरी नहीं हुई!', 'I have not even paid it off yet!'],
    ['mr', 'अहो, समोर बघा की!', 'Hello! Eyes in front!'],
    ['mr', 'हे कोण भरून देणार?', 'And who will pay for this?'],
    ['en', '', 'Arre boss, brakes! Heard of them?'],
    ['en', '', 'One signal, one scratch. Every day the same story.'],
  ],
  d_block: [
    ['hi', 'अरे हीरो, गाड़ी हटाओ!', 'Hey hero, move the car!'],
    ['hi', 'ये रोड है, पार्किंग नहीं!', 'This is a road, not a parking lot!'],
    ['mr', 'गाडी जरा बाजूला घ्या!', 'Move your car aside a little!'],
    ['en', '', 'Boss, side please! Side!'],
  ],
  d_run: [
    ['hi', 'ए! रुको! नंबर लिख लिया है!', 'Hey! Stop! I have your number!'],
    ['mr', 'अहो! थांबा!', 'Hey! Wait!'],
    ['en', '', 'Where are you running? Come back!'],
  ],
  d_paid: [
    ['hi', 'ठीक है, ठीक है। आगे से देख के।', 'All right, all right. Be careful next time.'],
    ['mr', 'बरं, झालं. सांभाळून चालवा.', 'Fine, that settles it. Drive carefully.'],
    ['en', '', 'Okay, chalo. Finished. Drive nicely.'],
  ],
  d_sorry: [
    ['hi', 'सॉरी से डेंट निकलेगा क्या? छोड़ो, जाओ।', 'Will a sorry take the dent out? Leave it. Go.'],
    ['mr', 'जाऊ दे. पुढच्या वेळी बघून.', 'Let it be. Next time, look.'],
    ['en', '', 'Sorry, he says. Fine. Go, go.'],
  ],
};
HOOK.load.push(() => {
  if (typeof WORDS === 'undefined' || !WORDS.groups) return;
  for (const g in TLINES)
    if (!WORDS.groups[g]) WORDS.groups[g] = TLINES[g].map(([lang, d, e]) => ({ lang, t: [], used: -1e9, b: [{ d, e, g: [] }] }));
});
/* the voice of somebody who stays in his car */
function voiceIn(v) {
  let p = v.vc;
  if (!p) {
    p = v.vc = newPerson(RNG(v.id * 311 + 5), 0, v.x, v.y0, v.z, v.yaw);
    if (v.hd && v.hd.o && v.hd.o !== HERO) p.o = v.hd.o;
  }
  const c = Math.cos(v.yaw),
    s = Math.sin(v.yaw),
    d = v.S.drv || [0, 0.8, 0];
  p.x = v.x + d[0] * c + d[2] * s;
  p.z = v.z - d[0] * s + d[2] * c;
  p.y = v.y0 + d[1] - 0.9;
  p.yaw = v.yaw;
  return p;
}
const says = (p, g) => (typeof NOTICE !== 'undefined' && NOTICE.bark ? NOTICE.bark(p, g, null, true) : 0),
  waves = (p, g, t) => {
    if (typeof MINDS !== 'undefined' && MINDS.gesture) MINDS.gesture(p, g, t);
  };
const calmNow = () => GAME.on && !PL.dead && !GAME.fade && !(GAME.lock > 0) && WANTED.stars < 2 && !(typeof CINE !== 'undefined' && CINE.S);
/* in the middle of a job, a ride or a race nobody gets out: words have to do */ const onJob = () =>
  !!(GAME.active || (typeof FARE !== 'undefined' && FARE.st) || (typeof RACE !== 'undefined' && RACE.on));
/* ---------- you hit somebody ---------- */
function bumped(v, r) {
  if (
    (v.ai !== 'lane' && v.ai !== 'dyn') ||
    !v.driver ||
    !v.S ||
    v.S.craft ||
    v.keep ||
    v.script ||
    v.goal ||
    v.wrecked ||
    v.hp < 45 ||
    TMPR.cool > GAME.t ||
    !calmNow()
  )
    return;
  TMPR.cool = GAME.t + 3.5;
  const x = rng();
  if (r > 1.7 && !TMPR.act && x < 0.55 && !onJob() && !v.S.two && v.type !== 'bus' && v.type !== 'police') {
    quarrel(v, r);
    return;
  }
  v.honk = 0;
  SND.horn3D(v);
  v.aside = 0;
  says(voiceIn(v), 'd_dent');
  TMPR.n.word++;
  if (x < 0.8) v.hold_ = Math.max(v.hold_, 1.4);
  else v.fac = Math.min(1.5, v.fac * 1.25); /* one or two would rather be gone */
}
crash = (old =>
  function (a, b) {
    const r = old(a, b),
      P = PL.on;
    if (P && (a === P || b === P)) {
      const o = a === P ? b : a;
      if (r > 0) o.shove = TR.t + 3.5;
      /* pushed: he makes what room he can */ if (r > 0.9) bumped(o, r);
    }
    return r;
  })(crash);
/* ---------- he gets out ---------- */
function quarrel(v, r) {
  const A = (TMPR.act = {
    v,
    p: null,
    m: 0,
    t: 0,
    g: 0,
    cost: Math.round(clamp(100 + r * 55, 150, 600) / 50) * 50,
    paid: false,
    d0: v.driver,
    k0: v.keep,
    s: v.S.drv && v.S.drv[0] > 0 ? 1 : -1,
  });
  v.keep = true;
  v.haz = 1;
  const at = (c, u, z) => {
      const q = Math.cos(c.yaw),
        s = Math.sin(c.yaw);
      return [c.x + u * q + z * s, c.z - u * s + z * q];
    },
    side = () => {
      for (const s of [A.s, -A.s]) {
        const [x, z] = at(v, s * (v.S.hw + 0.6), 0.1);
        if (!distSolid(x, z, 0.3) && !VEHS.some(w => w !== v && Math.abs(w.x - x) < 3 && Math.abs(w.z - z) < 3 && boxHas(w, x, z, 0.3)))
          return s;
      }
      return 0;
    };
  const boxHas = (w, x, z, m) => {
    const q = Math.cos(w.yaw),
      s = Math.sin(w.yaw),
      ex = x - w.x,
      ez = z - w.z;
    return Math.abs(ex * q - ez * s) < w.S.hw + m && Math.abs(ex * s + ez * q) < w.S.hl + m;
  };
  A.end = ok => {
    const p = A.p;
    v.haz = 0;
    v.turn = 0;
    v.keep = A.k0;
    v.hold_ = ok ? 0.6 : 0;
    if (p && !p.gone) {
      if (ok) {
        p.gone = 1;
        p.keep = false;
      } else {
        p.keep = false;
        if (p.brain === A.brain) p.brain = null;
        if (p.st !== 'down' && p.mode !== 'flee') {
          p.mode = 'walk';
          p.st = 'walk';
          p.b = -1;
          p.w = null;
          p.tk = undefined;
        }
      }
    }
    if (v !== PL.on && !v.gone && !v.wrecked) {
      if (ok || !p) {
        v.driver = A.d0;
        if (v.ai === 'parked') v.ai = 'lane';
      } else {
        v.ai = 'parked';
        v.left = 0;
      }
    }
    TMPR.act = null;
    TMPR.cool = GAME.t + 9;
  };
  /* walk there, round the cars in between (the same helper the policemen use) */ A.go = (p, x, z, sp, dt) => {
    if ((A.wt = (A.wt || 0) - dt) < 0 || !A.wp) {
      A.wt = 0.35;
      A.wp = null;
      if (typeof wayRound === 'function')
        for (const w of [PL.on, v]) {
          if (!w || w.S.craft) continue;
          const l = vLoc(w, p.x, p.z),
            g = vLoc(w, x, z),
            W = wayRound(w, l[0], l[1], g[0], g[1]);
          if (W.P.length > 1) {
            A.wp = vPt(w, W.P[0][0], W.P[0][1]);
            break;
          }
        }
      if (!A.wp) A.wp = [x, z];
    }
    let dx = A.wp[0] - p.x,
      dz = A.wp[1] - p.z,
      l = hy2(dx, dz) || 1e-3;
    if (l < 0.25) {
      A.wt = 0;
    }
    p.st = 'walk';
    p.sp = sp;
    p.yaw = dampA(p.yaw, Math.atan2(dx, dz), 9, dt);
    const k = Math.min(l, sp * dt) / l;
    p.x += dx * k;
    p.z += dz * k;
    p.y = damp(p.y, groundAt(p.x, p.z, p.y + 0.3), 12, dt);
    return hy2(x - p.x, z - p.z);
  };
  A.goal = () => {
    const c = PL.on,
      p = A.p;
    if (c) {
      /* the window that is nearer on foot */ if (typeof wayRound !== 'function') return at(c, -(c.S.hw + 0.62), 0.3);
      if (!A.ws) {
        const l = vLoc(c, p.x, p.z),
          q = s => wayRound(c, l[0], l[1], s * (c.S.hw + 0.62), 0.3).l;
        A.ws = q(1) < q(-1) - 0.6 ? 1 : -1;
      }
      return at(c, A.ws * (c.S.hw + 0.62), 0.3);
    }
    const dx = p.x - PL.x,
      dz = p.z - PL.z,
      l = hy2(dx, dz) || 1;
    return [PL.x + (dx / l) * 1.15, PL.z + (dz / l) * 1.15];
  };
  A.brain = (p, dt) => {
    const c = PL.on || PL;
    if (A.m === 2) {
      const [x, z] = A.goal(),
        l = A.go(p, x, z, 2.1, dt);
      if (l < 0.32) {
        A.m = 3;
        A.t = 0;
        A.g = 0;
        says(p, 'd_dent');
      }
      return;
    }
    if (A.m === 3) {
      p.st = 'talk';
      p.sp = 0;
      p.yaw = dampA(p.yaw, Math.atan2(c.x - p.x, c.z - p.z), 7, dt);
      if ((A.g -= dt) < 0) {
        A.g = 1.7 + rng() * 1.3;
        waves(p, ['wag', 'point', 'give', 'heart'][Math.floor(rng() * 4)], 1.5);
      }
      return;
    }
    if (A.m === 4) {
      const s = A.s,
        [x, z] = at(v, s * (v.S.hw + 0.45), (v.S.drv || [0, 0, 0])[2] - 0.1),
        l = A.go(p, x, z, 1.8, dt);
      if (l < 0.3) {
        A.m = 6;
        if (typeof npcGet === 'function' && farFrom(v) < 42) {
          npcGet(p, v, 'drv', s, 1, {
            done: () => {
              A.m = 7;
              p.gone = 1;
              p.keep = false;
            },
          });
          if (p.body && p.body.G) p.body.G.brain0 = null;
        } else A.m = 7;
      }
    }
  };
  A.settle = () => {
    if (A.paid || A.m !== 3) return;
    A.paid = true;
    if (PL.money >= A.cost) {
      PL.money -= A.cost;
      SND.jingle && SND.jingle('money');
      says(A.p, 'd_paid');
      waves(A.p, 'nod', 1);
      TMPR.n.paid++;
      UI.toast && UI.toast('Settled', '₹' + A.cost + ' for the dent');
    } else {
      says(A.p, 'd_sorry');
      waves(A.p, 'shrug', 1);
      TMPR.n.sorry++;
    }
    A.m = 4;
    A.t = 0;
  };
  A.step = dt => {
    A.t += dt;
    const p = A.p;
    if (v.ai === 'parked') v.turn = 1 + (fxr() < 0.5 ? 1 : 0);
    if (
      v.gone ||
      v.wrecked ||
      v === PL.on ||
      !VEHS.includes(v) ||
      !calmNow() ||
      (A.m !== 7 && p && (p.gone || p.st === 'down' || p.mode === 'flee' || p.foe)) ||
      A.t > 40
    ) {
      A.end(false);
      return;
    }
    const d = hy2(PL.x - v.x, PL.z - v.z),
      sp = PL.on ? Math.abs(PL.on.v) : 0;
    if (A.m < 6) v.hold_ = Math.max(v.hold_, 0.5);
    if (A.m === 0) {
      if (d > 24) {
        A.end(true);
        chase(v);
        return;
      }
      if (A.t < 0.9 || v.v > 0.25 || v.ai !== 'lane' || sp > 4) {
        if (A.t > 9) A.end(true);
        return;
      }
      const s = side();
      if (!s) {
        says(voiceIn(v), 'd_dent');
        TMPR.n.word++;
        A.end(true);
        return;
      }
      A.s = s;
      const [x, z] = at(v, s * (v.S.hw + 0.55), 0.1),
        R = RNG(v.id * 97 + 11),
        q = (A.p = newPerson(R, 0, x, v.y0, z, v.yaw - (s * PI) / 2));
      if (v.hd && v.hd.o && v.hd.o !== HERO) q.o = v.hd.o;
      q.hp = 40;
      q.keep = true;
      q.mode = 'stay';
      q.tm = 1e9;
      {
        const [bx, bz] = sidewalkNear(x, z, 60);
        q.b = Math.max(0, blockAt(bx, bz));
      }
      typeof addPed === 'function' ? addPed(q) : PEDS.push(q);
      v.ai = 'parked';
      v.v = v.vx = v.vz = 0;
      v.driver = null;
      A.m = 1;
      A.t = 0;
      TMPR.n.out++;
      q.brain = A.brain;
      if (typeof npcGet === 'function' && farFrom(v) < 42)
        npcGet(q, v, 'drv', s, -1, {
          rate: 1.15,
          done: () => {
            A.m = 2;
            A.t = 0;
            q.brain = A.brain;
          },
        });
      else A.m = 2;
      return;
    }
    if (A.m === 7) {
      v.ai = 'lane';
      TMPR.n.back++;
      const ran = A.ran;
      A.end(true);
      if (ran) chase(v);
      return;
    }
    if ((A.m === 2 || A.m === 3) && d > (A.m === 3 ? 9 : 26) && !A.paid) {
      says(p, 'd_run');
      waves(p, 'point', 1.4);
      A.ran = true;
      TMPR.n.ran++;
      A.m = 4;
      A.t = 0;
      A.wp = null;
      return;
    }
    if (A.m === 3 && A.t > 15) {
      says(p, 'd_sorry');
      waves(p, 'no', 1.2);
      A.m = 4;
      A.t = 0;
    }
  };
}
/* you made off: he comes after you for a while, and his horn with him */
function chase(v) {
  if (v.ai === 'lane' && v.nerve > 0.3) {
    v.rage = 16;
    v.fac = Math.min(1.6, v.fac * 1.35);
  }
}
const quarrelAct = () => {
  const A = TMPR.act;
  return A && A.m === 3 && !A.paid && hy2(A.p.x - PL.x, A.p.z - PL.z) < 3.4
    ? { txt: PL.money >= A.cost ? 'Pay ₹' + A.cost + ' for the dent' : 'Say sorry', fn: A.settle }
    : null;
};
quarrelAct.first = true;
HOOK.act.push(quarrelAct);
HOOK.sim.push(dt => {
  if (TMPR.act) TMPR.act.step(dt);
  if ((TMPR.block -= dt) > 0) return;
  TMPR.block = 0.5;
  const P = PL.on;
  for (const v of VEHS) {
    if (v.rage > 0) {
      v.rage -= 0.5;
      if (v.rage <= 0) v.fac = Math.min(v.fac, 1.05);
      else if (v.honk <= 0 && farFrom(v) < 90 && rng() < 0.55) {
        v.honk = 1.4 + rng();
        SND.horn3D(v);
        if (P && hy2(v.x - P.x, v.z - P.z) < 12 && rng() < 0.3) says(voiceIn(v), 'd_run');
      }
    }
    if (P && v.ai === 'lane' && v.lead === P && v.stuck > 2.4 && !(v.rage > 0) && TMPR.cool < GAME.t && calmNow() && rng() < 0.5) {
      TMPR.cool = GAME.t + 7 + rng() * 4;
      TMPR.block = 1.5;
      says(voiceIn(v), 'd_block');
      TMPR.n.block++;
      break;
    }
  }
});
