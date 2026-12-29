/* ============================================================
   19gd  WHAT A HIT DOES TO A PERSON. Where it lands and how hard decides: a flinch, two steps back, half a turn, onto his backside, flat on the road, enough of it.
         Everybody has a state of health that can be seen in how he walks. One hit, one reaction: the ball remembers whom it has touched (19g).
         The person who was hit without having earned it, his neighbours and the officers go through 19i (crimeSeen)

   FOR OTHER FILES
        takeHit(p, { y, nx, nz, gun, by, id, k })   a ball of the weapon `gun` arrives at height y, flying along (nx, nz); k scales it. Answers what happened
        hitPart(p, x, y, z, nx, nz)                  'head' | 'body' | 'arm' | 'leg'. Real shapes for the limbs can be hung in here: HITS.part = a function with the same arguments
        healthOf(p)                                 'fit' | 'sore' | 'weak' | 'beaten'
   ============================================================ */
const { HITS, takeHit, hitPart, healthOf } = (() => {
  const HITS = { part: null, log: null, n: 0 },
    PARTI = { head: 0, body: 1, arm: 2, leg: 3 };
  /* by height and by how far beside the middle of him; crouching and sitting people are shorter */
  function hitPart(p, x, y, z, nx, nz) {
    if (HITS.part) {
      const q = HITS.part(p, x, y, z, nx, nz);
      if (q) return q;
    }
    const s = (p.o && p.o.size) || 1,
      tall = p === PL.person ? (PL.low ? 1.24 : 1.76) : p.st === 'cower' || p.st === 'gunkneel' ? 1.22 : p.st === 'sit' ? 1.26 : 1.76,
      h = (y - p.y) / (s * tall);
    if (h > 0.845) return 'head';
    if (h < 0.47) return 'leg';
    const side = Math.abs((x - p.x) * nz - (z - p.z) * nx);
    return side > 0.155 && h < 0.8 ? 'arm' : 'body';
  }
  /* ---------- health ---------- */
  const full = p => p.hpM || (p.hpM = Math.max(p.hp || 0, p.foe ? 34 : p.cop ? 70 : 30)),
    healthOf = p => {
      if (p === PL.person) {
        const k = PL.hp / 100;
        return PL.dead ? 'beaten' : k < 0.28 ? 'weak' : k < 0.6 ? 'sore' : 'fit';
      }
      if (p.st === 'down' && !(p.hp > 0)) return 'beaten';
      const k = (p.hp ?? 30) / full(p);
      return k <= 0 ? 'beaten' : k < 0.34 ? 'weak' : k < 0.67 ? 'sore' : 'fit';
    };
  /* ---------- the two poses nobody had yet: spun half round by a hit on the arm, and sitting down hard ---------- */
  {
    const B = Object.assign({}, GUARD, FREE, { hk: 0.4, Lp: [0.6, -1, -0.3], Rp: [-0.6, -1, -0.3] }),
      SP = mkMove(
        [
          [0, { dip: -0.05, L: [0.26, 1.02, 0.16], R: [-0.26, 1.02, 0.16], l: [0.12, 0.102, 0.1], r: [-0.12, 0.102, -0.08] }],
          [
            0.12,
            {
              dip: -0.08,
              tw: 0.75,
              ry: 0.3,
              bd: 0.14,
              L: [0.02, 1.22, 0.3],
              R: [-0.42, 1.16, -0.16],
              l: [0.14, 0.102, 0.14],
              r: [-0.16, 0.12, -0.16],
              rf: 0.3,
            },
          ],
          [0.34, { tw: 0.55, ry: 0.22, bd: 0.26, L: [-0.16, 1.28, 0.22], R: [-0.24, 1.1, 0.16] }],
          [0.75, { tw: 0.05, ry: 0, bd: 0.1, dip: -0.03, L: [-0.1, 1.16, 0.24], R: [-0.26, 0.98, 0.14], r: [-0.12, 0.102, -0.06], rf: 0 }],
        ],
        { base: B },
      );
    POSES.spun = {
      feet: 2,
      bl: 0.05,
      rel: 0.25,
      clip: 'idle1',
      v(c, b, V) {
        moveAt(SP, c.at, V);
        if ((b.rd || 0) < 0) mirrorPose(V);
      },
    };
    const SD = mkMove(
      [
        [0, { dip: -0.1, bd: 0.2, L: [0.36, 1.06, 0.26], R: [-0.36, 1.06, 0.26], l: [0.13, 0.102, 0.12], r: [-0.13, 0.102, 0.06] }],
        [
          0.16,
          {
            dip: -0.4,
            bd: 0.52,
            rx: -0.12,
            L: [0.52, 0.96, 0.3],
            R: [-0.52, 0.92, 0.28],
            l: [0.15, 0.1, 0.34],
            r: [-0.15, 0.1, 0.3],
            hp: -0.2,
          },
        ],
        [
          0.32,
          {
            dip: -0.8,
            bd: 0.16,
            rx: -0.1,
            pz: -0.12,
            L: [0.36, 0.16, -0.28],
            R: [-0.36, 0.16, -0.28],
            l: [0.17, 0.1, 0.58],
            r: [-0.17, 0.1, 0.52],
            hp: 0.1,
          },
          'x',
        ],
        [0.48, { dip: -0.775, bd: 0.22, hp: 0.35 }],
        [1.3, { bd: 0.3, hp: 0.2, L: [0.3, 0.17, -0.2] }],
        [
          1.62,
          {
            dip: -0.55,
            bd: 0.7,
            rx: 0,
            pz: 0,
            L: [0.24, 0.52, 0.3],
            R: [-0.34, 0.22, -0.02],
            l: [0.14, 0.1, 0.22],
            r: [-0.15, 0.11, -0.1],
            rf: 0.5,
          },
        ],
        [
          2.0,
          {
            dip: -0.05,
            bd: 0.1,
            hp: 0,
            L: [0.24, 0.96, 0.14],
            R: [-0.24, 0.96, 0.14],
            l: [0.12, 0.102, 0.06],
            r: [-0.12, 0.102, -0.05],
            rf: 0,
          },
        ],
      ],
      { base: Object.assign({}, B, { lp: [0.15, 0.8, 1], rp: [-0.15, 0.8, 1] }) },
    );
    POSES.sitdown = {
      feet: 0,
      bl: 0.07,
      rel: 0.25,
      clip: 'idle1',
      v(c, b, V) {
        moveAt(SD, c.at, V);
      },
    };
  }
  const steady = p => (p.who || (p.hpM || 0) > 100 ? 1.7 : p.cop ? 1.15 : p.foe ? 1 : isF(p) ? 0.85 : 0.95);
  /* ---------- the hit itself ---------- */
  function takeHit(p, h) {
    const A = ARMS[h.gun] || ARMS.gulel,
      me = h.by === 'player',
      x = h.x ?? p.x,
      z = h.z ?? p.z,
      part = h.part || hitPart(p, x, h.y, z, h.nx, h.nz),
      k = h.k ?? 1,
      out = { part, what: '' };
    HITS.n++;
    full(p);
    if (HITS.log) HITS.log(p, h, part);
    armSnd(part === 'head' ? 'm_skull' : 'm_man', p.x, p.z, 0.55 + 0.45 * Math.min(1.4, A.stop) * k) ||
      ZAP.pock(p.x, p.z, part === 'head' ? 1.2 : 0.9);
    if (p.st === 'down') return ((out.what = 'lies'), out);
    /* he has had enough, and he pays only once */ if (p.friend || (p.hold && !p.foe)) {
      if (p.friend && me) armSay('Cabbie', 'Arre Arjun, that was my ear!');
      out.what = 'friend';
      return out;
    }
    const dmg = (A.dmg ? A.dmg[PARTI[part]] : 10) * k * (me ? tune.damage_dealt : 1),
      nx = h.nx,
      nz = h.nz,
      was = p.st,
      F = p.foe || p.cop;
    if (me) {
      AIM.markT = AIM.mark = part === 'head' ? 0.3 : 0.2;
      AIM.markH = part === 'head';
      AIM.markD = 0;
      rumble(0.15, 0.3, 40);
    }
    /* force: the ball, the place, how he stands, and a little luck. A man who is already reeling takes less to go down */ const f =
      ((A.stop * k * { head: 1.25, body: 1, arm: 0.85, leg: 1.05 }[part]) / steady(p)) *
      (0.86 + rng() * 0.28) *
      (p.stun > 0 ? 1.18 : 1) *
      (healthOf(p) === 'weak' ? 1.25 : 1);
    if (was === 'sit') p.y = Math.max(0, groundAt(p.x, p.z, p.y));
    hitPed(p, dmg, nx, nz, clamp(0.5 + f * 1.1, 0.5, 2.6), me ? 'sling' : 'crew');
    if (p.arm && p.arm.gun) {
      /* a good knock on the arm and he lets go of it */ if (part === 'arm' && f > 0.8) dropArm(p);
      else gunBreak(p.arm, 'blow');
    }
    if (me && F) loopEv('result');
    if (p.st === 'down') {
      if (me) {
        AIM.markD = 1;
        AIM.markT = AIM.mark = 0.36;
      }
      out.what = 'beaten';
      if (p.foe && !p.who && f < 1.3 && rng() < 0.6 && typeof giveIn === 'function') {
        giveIn(p);
        out.what = 'gives up';
      }
      blame(p, me);
      return out;
    }
    if (was === 'floor') {
      p.st = 'floor';
      out.what = 'floor';
      return out;
    }
    const b = bodyOf(p);
    b.ha = wrapA(Math.atan2(-nx, -nz) - p.yaw);
    b.rd = b.ha;
    p.wind = p.rec = 0;
    if (p.duel || p.step || (!F && p.brain)) {
      /* he has a brain of his own that knows only the old states */ p.stun = Math.max(p.stun || 0, 0.3 + 0.3 * f);
      out.what = 'flinch';
    } else if (f < 0.5) {
      b.hk = 0.35 + f * 0.5;
      b.hb = part !== 'head';
      p.stun = Math.min(p.stun || 0, 0.16 + f * 0.22);
      out.what = 'flinch';
    } else if (f < 1.45) {
      /* where it lands decides how he staggers */ out.what = part === 'arm' ? 'spin' : part === 'leg' ? 'stumble' : 'stagger';
      p.at = 0;
      if (part === 'arm' || (part === 'head' && f > 1.1)) {
        p.st = 'spun';
        const sd = Math.sign((x - p.x) * nz - (z - p.z) * nx) || (rng() < 0.5 ? 1 : -1);
        b.rd = sd;
        p.yaw = wrapA(p.yaw - sd * 0.5 * f);
        p.stun = 0.55 + 0.25 * f;
      } else if (part === 'leg') {
        p.st = 'reel';
        b.rd = PI;
        p.stun = 0.55 + 0.2 * f;
      } else {
        p.st = f > 0.8 ? 'reel' : 'hit';
        b.hk = 0.6 + f * 0.5;
        b.hb = part === 'body';
        p.stun = 0.38 + 0.34 * f;
      }
      p.vx = nx * (1 + 1.5 * f);
      p.vz = nz * (1 + 1.5 * f);
    } else if (f < 2.05 && !(p.y > 1.2)) {
      out.what = 'sits down';
      p.st = 'sitdown';
      p.at = 0;
      p.stun = 2.0;
      p.vx = nx * 1.6;
      p.vz = nz * 1.6;
      p.yaw = Math.atan2(-nx, -nz);
      SND.fall && SND.fall(p, 0.7);
      faceOn(p, 'surprised', 1.4);
    } else {
      out.what = 'falls';
      floorHim(p, nx * 2.6, nz * 2.6, 1.3 + rng());
    }
    faceOn(p, f > 0.5 ? 'pain' : 'squint', 0.6 + f * 0.5, Math.min(1, 0.5 + f * 0.4));
    if (!F) bystander(p, f, nx, nz, out);
    blame(p, me);
    return out;
  }
  /* somebody who had nothing to do with it: drops what he holds, or runs, or sits there first */
  function bystander(p, f, nx, nz, out) {
    if (p.brain) return;
    p.mode = 'flee';
    p.fx = nx + (rng() - 0.5);
    p.fz = nz + (rng() - 0.5);
    p.tm = 7;
    if (out.what === 'sits down' || out.what === 'falls' || out.what === 'spin' || out.what === 'stagger' || out.what === 'stumble') {
      p.brain = dazed;
      p.dz_ = p.stun;
      p.stun = 0;
      p.dzS = p.st;
    }
    if (rng() < 0.3) {
      const it = rng();
      newItem(it < 0.6 ? 'cash' : it < 0.8 ? 'vada' : 'water', p.x, p.y + 0.9, p.z, rng() * TAU, {
        amt: 20 + Math.floor(rng() * 9) * 10,
        fly: true,
        vx: nx * 1.2,
        vy: 1.2,
        vz: nz * 1.2,
      });
    }
    SND.shout(p);
    scare(p.x, p.z, 7);
  }
  /* until he has his legs back; then he does what he had in mind, which is mostly to be elsewhere */
  function dazed(p, dt) {
    if (p.st === 'down' || p.st === 'floor') {
      p.brain = null;
      pedAI(p, dt);
      return;
    }
    p.dz_ -= dt;
    p.sp = 0;
    if (p.st !== p.dzS && p.st !== 'hit') p.st = p.dzS;
    p.x += (p.vx || 0) * dt;
    p.z += (p.vz || 0) * dt;
    const f = Math.exp(-5 * dt);
    p.vx *= f;
    p.vz *= f;
    pushOut(p, 0.27);
    if (p.dz_ < 0) {
      p.brain = null;
      p.st = 'walk';
      p.at = 0;
    }
  }
  /* whose fault it was, and who saw it. The old way (addHeat) stays for the case that 19i is missing */
  function blame(p, me) {
    if (!me || p.foe) {
      if (me && p.foe) for (const q of PEDS) if (q.foe && q.turf === p.turf && !q.mad && hyp(q.x - p.x, q.z - p.z) < 18) q.mad = true;
      return;
    }
    const t = GAME.t;
    if (p.blT > t) return;
    p.blT = t + 1.5;
    if (typeof crimeSeen === 'function') {
      const o = { heat: p.cop ? 0.6 : 0.24, by: p.cop ? undefined : p };
      if (!(LAW.mute || GAME.noHeat || LAW.frozen)) crimeSeen(p.cop ? 'officer' : 'assault', p.x, p.z, o);
    } else addHeat(p.cop ? 0.7 : 0.28);
  }
  /* ---------- it shows in how he goes: slower, a hand on his ribs, one leg that does not want to ---------- */
  {
    const pace = p => {
        const h = p.hpM ? healthOf(p) : 'fit';
        return h === 'weak' ? 0.62 : h === 'sore' ? 0.86 : 1;
      },
      fm = fighterMove;
    fighterMove = function (p, tx, tz, ring, sp, dt) {
      return fm(p, tx, tz, ring, sp * pace(p), dt);
    };
    const pa = pedAI;
    pedAI = function (p, dt) {
      if (!p.hpM || p.st === 'down' || p.mode !== 'flee') return pa(p, dt);
      const k = pace(p),
        x = p.x,
        z = p.z;
      pa(p, dt);
      if (k < 1 && p.st === 'walk') {
        p.x = lerp(x, p.x, k);
        p.z = lerp(z, p.z, k);
        p.sp *= lerp(1, k, Math.min(1, dt * 9));
      }
    };
    const hurtK = c => {
        if (c === PL.person) return PL.hp < 34 && !PL.dead ? sat((40 - PL.hp) / 30) : 0;
        if (!c.hpM || c.vst) return 0;
        const h = healthOf(c);
        return h === 'weak' ? 1 : h === 'sore' ? 0.45 : 0;
      },
      SHOW = new Set(['walk', 'idle', 'guard', 'batidle', 'talk', 'gunstand']);
    const pr = procPre;
    procPre = function (c) {
      pr(c);
      const k = (c.hk_ = SHOW.has(c.st) ? hurtK(c) : 0);
      if (!k) return;
      const m = Math.abs(c.sp) > 0.5,
        a = Math.sin(c.ph * TAU);
      bendF(0.13 * k);
      adj(1, 0, 0, 1, 0.05 * k);
      if (m) {
        /* he comes down heavily on the good leg */ c.dip -= 0.035 * k * Math.max(0, a);
        adj(0, 0, 0, 1, 0.055 * k * a);
      } else {
        c.dip -= 0.02 * k;
        bendF(0.05 * k * Math.sin(c.t * 3.6));
      }
    };
    const po = procPost;
    procPost = function (c) {
      po(c);
      const k = c.hk_;
      if (
        !k ||
        k < 0.4 ||
        c.weapon ||
        (c === PL.person && (AIM.k > 0.1 || MYG.gun)) ||
        (c.arm && c.arm.gun) ||
        NBn < 22 ||
        c.st === 'guard'
      )
        return;
      reach(c, 'L', 0.06, 1.1, 0.15, 0.9, -0.4, 0.1, k * 0.92);
    };
  }
  return { HITS, takeHit, hitPart, healthOf };
})();
