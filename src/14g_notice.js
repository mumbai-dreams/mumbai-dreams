/* ============================================================
   14g  NOTICING: what goes on in the street is seen by the people in it, and each of them does what a person like him would do.
        NOTICE.note(kind, x, z, { by: 'you', p: person, v: vehicle, sev: 0..1, life: seconds, r: metres, heat })   something has happened
        kinds: crash hit run fight fire boom horn blare scare fell take smash heli show   (blare: a horn that will not stop)
        Everybody near thinks about it once, on his own turn: he looks, ducks, runs, comes closer, films, points, helps somebody up, scolds you, or takes
        out his phone. After a while he goes back to where he was and to what he was doing.
        A crime nobody has seen has no consequences. One that was seen weighs on you when a witness has finished his call: about seven seconds, in which you can
        still talk to him. If the police file brings witnesses of its own (LAW.callers), it does this and the calls here stay off.
   ============================================================ */
const NOTICE = (() => {
  const N = {
      ev: [],
      id: 0,
      call: null,
      sheds: [],
      log: null,
      on: true,
      barkT: 0,
      slice: 0,
      purse: null,
      stats: {},
      later: [],
      um: 0,
      stopT: 0,
      hornT: 0,
      hornN: 0,
      scan: 0,
      splashT: 0,
      bumpT: 0,
    },
    rnd = MINDS.rnd,
    chance = MINDS.chance,
    _q = {};
  const log = (p, ev, did) => {
    N.stats[did] = (N.stats[did] || 0) + 1;
    if (N.log && N.log.length < 6000) N.log.push([+GAME.t.toFixed(1), (ev && ev.k) || '-', MINDS.title(p, ''), p.mind.tp, did]);
  };
  const law = () => typeof LAW !== 'undefined' && !!LAW.callers,
    open_ = p => !!p.o.umb && !p.noUmb;

  /* ---------- something happened: seconds it stays news, how far it is noticed, seconds until the same person cares about the next one ---------- */
  const KIND = {
      crash: [16, 26, 9],
      hit: [9, 22, 7],
      run: [15, 24, 7],
      fight: [5, 24, 14],
      fire: [6, 30, 25],
      boom: [12, 45, 2],
      horn: [1.4, 10, 7],
      blare: [1.6, 12, 9],
      scare: [4, 18, 6],
      fell: [5, 13, 12],
      take: [7, 20, 8],
      smash: [6, 16, 9],
      heli: [3, 60, 70],
      show: [6, 16, 45],
    },
    KI = Object.fromEntries(Object.keys(KIND).map((k, i) => [k, i]));
  function note(k, x, z, o = {}) {
    const K = KIND[k];
    if (!K || !N.on) return null;
    let e = null;
    for (const q of N.ev)
      if (!q.dead && q.k === k && ((o.v && q.v === o.v) || hyp(q.x - x, q.z - z) < 7)) {
        e = q;
        break;
      }
    if (e) {
      e.t = 0;
      e.x = lerp(e.x, x, 0.5);
      e.z = lerp(e.z, z, 0.5);
      e.sev = Math.max(e.sev, o.sev || 0);
      e.heat += o.heat || 0;
      e.p = o.p || e.p;
      e.v = o.v || e.v;
      if (o.by) e.by = o.by;
      return e;
    }
    e = {
      id: ++N.id,
      k,
      x,
      z,
      y: o.y || 0,
      t: 0,
      age: 0,
      life: o.life || K[0],
      r: o.r || K[1],
      by: o.by || '',
      p: o.p || null,
      v: o.v || null,
      sev: o.sev ?? 0.5,
      heat: o.heat || 0,
      slots: [],
      n: 0,
      dead: false,
      told: false,
      wt: 0,
      ht: 0,
      helper: null,
      stood: null,
    };
    N.ev.push(e);
    if (N.ev.length > 14) N.ev.shift();
    /* and it interrupts whatever is being said */ if (
      TALK.on &&
      (k === 'crash' ? e.sev > 0.28 : ['hit', 'run', 'fight', 'boom', 'smash', 'take'].includes(k)) &&
      hyp(x - PL.x, z - PL.z) < 13
    )
      TALK.end('cut');
    return e;
  }
  const here = (x, z, k) => ({ x, z, k, y: 0, slots: [], sev: 0.3 }); /* a reason of his own, not news for the others */

  /* ---------- who is free to react, and how far he may go ---------- */
  const free = p =>
    !p.brain &&
    !p.hold &&
    !p.foe &&
    !p.cop &&
    !p.friend &&
    !p.gone &&
    !p.cross &&
    !p.cart &&
    !p.scrap &&
    !p.keep &&
    p.st !== 'down' &&
    p.st !== 'hit' &&
    p.st !== 'reel' &&
    p.mode !== 'flee' &&
    p.mode !== 'kerb' &&
    p !== FARE.p;
  /* at his post: he looks and calls out, he does not leave */ const rooted = p => {
    const m = MINDS.of(p);
    return !!(p.fix || p.fixed || p.sc) || p.mode === 'keep' || m.sells || m.fam === 'traffic' || m.fam === 'guard' || m.fam === 'police';
  };
  const paved = (x, z) => {
      const b = blockAt(x, z);
      return b >= 0 && b < medOff;
    },
    allowed = (p, x, z) => paved(x, z) || !!(p.hot && p.hot.ok && p.hot.ok(x, z));
  /* people within r of a point, without a list */ function each(x, z, r, fn) {
    if (typeof around === 'function') {
      around(x, z, r, fn);
      return;
    }
    for (const q of PEDS) {
      const ex = q.x - x,
        ez = q.z - z;
      if (ex < r && ex > -r && ez < r && ez > -r && ex * ex + ez * ez < r * r) fn(q, ex, ez);
    }
  }
  const taken = (x, z, r, me) => {
    let h = !PL.on && hyp(PL.x - x, PL.z - z) < r;
    each(x, z, r, q => {
      if (q !== me && q.st !== 'walk') h = true;
    });
    return h;
  };
  const near = (p, r) => {
    let b = r,
      f = null;
    each(p.x, p.z, r, (q, ex, ez) => {
      if (q === p || q.st === 'down') return;
      const d = hyp(ex, ez);
      if (d < b) {
        b = d;
        f = q;
      }
    });
    return f;
  };
  const rise = p => {
    if (p.mode === 'sit' || p.st === 'sit') {
      p.y = CURB;
      p.dyaw = 0;
      p.st = 'idle';
    }
  };

  /* ---------- walking somewhere on purpose: round people and walls, never out into the road unless he must ---------- */
  function goTo(p, m, x, z, sp, dt, road) {
    let dx = x - p.x,
      dz = z - p.z;
    const d = hyp(dx, dz) || 1e-3;
    if (d < 0.14) {
      p.sp = 0;
      return true;
    }
    dx /= d;
    dz /= d;
    let sx = 0,
      sz = 0,
      slow = 1;
    const pass = (ex, ez) => {
      const e = hyp(ex, ez);
      if (e < 0.02 || e > 1.25) return;
      const f = (ex * dx + ez * dz) / e;
      if (f > 0.3 && e < d + 0.2) {
        const s = ex * dz - ez * dx > 0 ? 1 : -1,
          k = (1.25 - e) * f;
        sx -= s * dz * k;
        sz += s * dx * k;
        if (e < 0.62) slow = 0.45;
      }
      if (e < 0.42) {
        const u = (0.42 - e) * 0.5;
        p.x -= (ex / e) * u;
        p.z -= (ez / e) * u;
      }
    };
    each(p.x, p.z, 1.25, (q, ex, ez) => {
      if (q !== p && q.st !== 'down') pass(ex, ez);
    });
    if (!PL.on) pass(PL.x - p.x, PL.z - p.z);
    p.sp = damp(p.sp, Math.min(sp, 0.35 + d * 1.7) * slow, 5, dt);
    p.yaw = dampA(p.yaw, Math.atan2(dx + sx * 1.5, dz + sz * 1.5), 7, dt);
    const s = Math.sin(p.yaw),
      c = Math.cos(p.yaw),
      nx = p.x + s * p.sp * dt,
      nz = p.z + c * p.sp * dt,
      x0 = p.x,
      z0 = p.z;
    if (road || allowed(p, nx + s * 0.22, nz + c * 0.22) || !allowed(p, p.x, p.z)) {
      p.x = nx;
      p.z = nz;
    } else {
      p.sp *= 0.8;
      m.stuck += dt;
    }
    if (pushOut(p, 0.29)) m.stuck += dt * 0.6;
    if (typeof pushVeh === 'function') pushVeh(p, 0.29);
    else roundVeh(p);
    if (hyp(p.x - x0, p.z - z0) < 0.2 * dt) m.stuck += dt * 0.5;
    p.y = damp(p.y, Math.max(0, groundAt(p.x, p.z, p.y + 0.2)), 14, dt);
    p.onWalk = p.y > 0.1;
    p.st = 'walk';
    return false;
  }
  const roundVeh = p =>
    vehiclesNear(p.x, p.z, 5, v => {
      if (Math.abs(v.y0 - p.y) > 1.5) return;
      const c = Math.cos(v.yaw),
        s = Math.sin(v.yaw),
        dx = p.x - v.x,
        dz = p.z - v.z,
        lx = dx * c - dz * s,
        lz = dx * s + dz * c,
        a = v.S.hw + 0.29 - Math.abs(lx),
        b = v.S.hl + 0.29 - Math.abs(lz);
      if (a <= 0 || b <= 0) return;
      const u = a < b ? a * (Math.sign(lx) || 1) : 0,
        w = a < b ? 0 : b * (Math.sign(lz) || 1);
      p.x += u * c + w * s;
      p.z += -u * s + w * c;
    });
  /* the nearest bit of pavement, for somebody who ended up in the road */
  function kerbOf(p) {
    for (let r = 0.8; r < 17; r += 1.1)
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU,
          s = Math.sin(a),
          c = Math.cos(a);
        if (!paved(p.x + s * r, p.z + c * r)) continue;
        const x = p.x + s * (r + 0.9),
          z = p.z + c * (r + 0.9);
        return paved(x, z) && !distSolid(x, z, 0.3) ? [x, z] : [p.x + s * r, p.z + c * r];
      }
    return null;
  }
  /* a place in the half circle: on the pavement, nobody else's. When the thing lies far out in the road they line up along the kerb */
  function slot(p, ev, r0, r1) {
    const a0 = Math.atan2(p.x - ev.x, p.z - ev.z);
    for (let far = 0; far < 2; far++) {
      let b = 1e9,
        s = null;
      const R0 = r0 + far * (r1 - r0),
        R1 = r1 + far * 7;
      for (let i = 0; i < 20; i++) {
        const a = a0 + (i ? (rnd() - 0.5) * 3 : 0),
          r = lerp(R0, R1, (i % 4) / 3) + rnd() * 0.4,
          x = ev.x + Math.sin(a) * r,
          z = ev.z + Math.cos(a) * r,
          d = hyp(x - p.x, z - p.z);
        if (d > 17 || !allowed(p, x, z) || distSolid(x, z, 0.3)) continue;
        let ok = true;
        for (const q of ev.slots)
          if (hyp(q.x - x, q.z - z) < 0.68) {
            ok = false;
            break;
          }
        if (!ok || taken(x, z, 0.56, p)) continue;
        const c = Math.abs(wrapA(a - a0)) * 1.1 + d * 0.12 + (r - r0) * 0.25;
        if (c < b) {
          b = c;
          s = { x, z, p };
        }
      }
      if (s) {
        ev.slots.push(s);
        return s;
      }
    }
    return null;
  }

  /* ---------- a person doing something about it. Every one of these ends by itself, and gives back what it had taken ---------- */
  function begin(p, k, ev, o) {
    const m = MINDS.of(p);
    if (m.act) drop(p);
    m.act = Object.assign(
      {
        k,
        ev,
        t: 0,
        ph: 0,
        dur: 8,
        sub: 0,
        slot: null,
        shed: null,
        hx: p.x,
        hz: p.z,
        hy: p.yaw,
        hd: p.dyaw || 0,
        hm: p.mode,
        hs: p.st,
        film: 0,
      },
      o,
    );
    m.stuck = 0;
    p.brain = actBrain;
    log(p, ev, k);
    return m.act;
  }
  function phone(p, a, on, ear) {
    if (on === !!a.film) return;
    if (on) {
      a.film = 1;
      a.had = p.o.phone || 0;
      a.v0 = p.var;
      a.ho = p.ho;
      p.ho = null;
      p.o.phone = 1;
      p.var = Math.floor((p.var || 0) / 3) * 3 + (ear ? 0 : 1);
    } else {
      a.film = 0;
      p.o.phone = a.had;
      p.var = a.v0;
      if (a.ho) p.ho = a.ho;
    }
    p.wear = p.wo = null;
  }
  function drop(p) {
    const m = p.mind,
      a = m && m.act;
    if (!a) return;
    m.act = null;
    phone(p, a, false);
    if (a.slot && a.ev && a.ev.slots) {
      const i = a.ev.slots.indexOf(a.slot);
      if (i >= 0) a.ev.slots.splice(i, 1);
    }
    if (a.shed) a.shed.p = null;
    if (a.k === 'call') {
      p.keep = a.kp;
      if (N.call && N.call.p === p) N.call = null;
    }
    m.clip = null;
    if (p.mg && p.mg.k === 'roof') p.mg.k = '';
    if (p.brain === actBrain) p.brain = null;
  }
  /* back into the stream of walkers from wherever he stands */
  function rejoin(p) {
    const b = blockAt(p.x, p.z),
      m = p.mind;
    if (b >= 0 && b < medOff) {
      p.b = b;
      p.rt = ringNearest(b, p.x, p.z);
      ringAt(b, p.rt, 0, _q);
      p.ins = clamp((p.x - _q.x) * _q.dz - (p.z - _q.z) * _q.dx, 0.6, 3.6);
      if (m) m.insT = 1 + rnd() * 1.1;
    }
    if (p.dir === undefined) p.dir = chance(0.5) ? 1 : -1;
    if (p.wsp === undefined) p.wsp = 1 + rnd() * 0.4;
    p.lead = null;
    p.tk = undefined;
    p.tm = 6 + rnd() * 14;
    p.st = 'walk';
  }
  function finish(p) {
    const m = p.mind,
      a = m.act;
    if (!a) return;
    if (p.st === 'down' || p.mode === 'flee') {
      drop(p);
      return;
    }
    const stay = a.hm !== 'walk' && a.hm !== 'roam';
    if (a.k !== 'back') {
      let to = null;
      if (stay) {
        if (hyp(a.hx - p.x, a.hz - p.z) > 0.3) to = [a.hx, a.hz];
      } else if (!allowed(p, p.x, p.z)) to = kerbOf(p);
      if (to) {
        const h = a;
        begin(p, 'back', null, { hx: to[0], hz: to[1], hy: h.hy, hd: h.hd, hm: h.hm, hs: h.hs, limp: h.limp, dur: 15 });
        return;
      }
    }
    drop(p);
    p.sp = 0;
    if (p.mode === 'walk') {
      if (a.limp && typeof limpBrain === 'function') {
        p.brain = limpBrain;
        p.limp = 8;
        p.lx = undefined;
        p.b = p.b ?? 0;
      } else rejoin(p);
    } else if (p.mode === 'roam') p.st = 'walk';
    else if (p.mode === 'sit') {
      p.st = 'sit';
      p.y = CURB + 0.24;
      p.yaw = a.hy;
      p.dyaw = a.hd;
    } else {
      p.st = 'idle';
      m.home0 = a.hy;
    }
  }
  /* he moves off: brisk, not in panic, and along the pavement */
  function away(p, ev, sp = 1.5, sec) {
    const d = hyp(p.x - ev.x, p.z - ev.z) || 1,
      a = begin(p, 'leave', ev, {
        dur: sec || 4 + rnd() * 3,
        ux: (p.x - ev.x) / d,
        uz: (p.z - ev.z) / d,
        spd: sp * (1.05 + 0.3 * (1 - p.mind.cour)),
        look: 0,
      });
    rise(p);
    return a;
  }
  function run(p, x, z, t = 4) {
    drop(p);
    rise(p);
    p.mode = 'flee';
    p.fx = p.x - x;
    p.fz = p.z - z;
    p.tm = t + rnd() * 2.5;
  }
  const later = (p, t, fn) => {
    if (N.later.length < 60) N.later.push({ p, t: GAME.t + t, fn });
  };

  /* ---------- calling out: one voice at a time in one place ---------- */
  function bark(p, g, v, force) {
    const m = MINDS.of(p);
    if (p.st === 'down' || hyp(p.x - PL.x, p.z - PL.z) > 22 || PL.dead || MINDS.scene()) return 0;
    if (!force && (N.barkT > 0 || GAME.t < m.barkT || TALK.on || UI.talking)) return 0;
    const t = STREET.say(p, g, v, force ? 0.9 : 0.72);
    if (t) {
      N.barkT = 0.55 + t * 0.6;
      m.barkT = GAME.t + 9;
    }
    return t;
  }
  const SAYS = {
      crash: 'b_crash',
      run: 'b_run',
      hit: 'b_hit',
      fight: 'b_fight',
      fire: 'b_fire',
      fell: 'b_fell',
      show: 'b_show',
      smash: 'b_smash',
      take: 'b_take',
      heli: 'b_heli',
    },
    streetAt = (x, z) => {
      const q = nearestEdge(x, z, 80, e => e.name > 0),
        n = q ? MAP.names[q.e.name] : PLACES[MINDS.areaIx(x, z)][2];
      return [n, ROAD_DEV[n] || n, ROAD_DEV[n] || n];
    };
  const reach_ = (p, v) => {
      const q = nearestOn(v, p.x, p.z);
      return hyp(q[0] - p.x, q[1] - p.z);
    },
    turn = (p, x, z, k, dt) => {
      p.yaw = dampA(p.yaw, Math.atan2(x - p.x, z - p.z), k, dt);
    },
    still = (p, dt) => {
      p.sp = damp(p.sp, 0, 9, dt);
      p.st = 'idle';
    };
  const pose = (m, n) => {
    if (HUM.clip[n]) {
      m.clip = n;
      m.clipT = 0.4;
      m.clipE = GAME.t + 0.5;
    }
  };

  const ACT = {
    /* half a ring round it: look, shake the head, point it out to the next man, film it, move on */
    watch(p, m, a, ev, dt) {
      if (a.ph === 0) {
        MINDS.lookAt(p, ev.x, ev.z, 0.3, ev.y);
        if (goTo(p, m, a.slot.x, a.slot.z, a.spd, dt) || m.stuck > 1.1 || a.t > 9) {
          a.ph = 1;
          a.t = 0;
          a.sub = 0.3 + rnd();
        }
        return;
      }
      still(p, dt);
      turn(p, ev.x, ev.z, 5, dt);
      MINDS.lookAt(p, ev.x + Math.sin(a.t * 0.7 + p.id) * 0.6, ev.z, 0.3, ev.y);
      if (a.film) p.st = 'photo';
      if (ev.k === 'fire' && hyp(ev.x - p.x, ev.z - p.z) < 7.5) {
        away(p, ev, 2);
        return;
      }
      if (a.t > a.sub) {
        a.sub = a.t + 1.8 + rnd() * 3.2;
        if (!a.film) {
          const r = rnd(),
            n = near(p, 1.6);
          if (r < 0.3 && n) {
            MINDS.lookAt(p, n.x, n.z, 1.6, n.y + 1.6);
            MINDS.gesture(p, 'point', 1.8, ev.x, ev.z);
            bark(p, SAYS[ev.k] || 'b_fight');
          } else if (r < 0.45) MINDS.gesture(p, 'no');
          else if (r < 0.56) MINDS.gesture(p, 'face');
          else if (r < 0.74 && (ev.k === 'fell' || ev.k === 'show' || (ev.k === 'crash' && ev.sev < 0.35))) MINDS.clip(p, 'laugh', 2.6);
          if (ev.k === 'show') MINDS.gesture(p, 'clap');
        }
      }
      if (a.t > a.dur || (ev.dead && a.t > 1.5 + (p.id % 9) * 0.5)) finish(p);
    },
    leave(p, m, a, ev, dt) {
      if (!allowed(p, p.x + a.ux * 0.7, p.z + a.uz * 0.7) && paved(p.x, p.z)) {
        /* the kerb: along it, whichever way leads off */ const b = blockAt(p.x, p.z);
        ringAt(b, ringNearest(b, p.x, p.z), 1.3, _q);
        const s = _q.dx * a.ux + _q.dz * a.uz >= 0 ? 1 : -1;
        a.ux = _q.dx * s;
        a.uz = _q.dz * s;
      }
      goTo(p, m, p.x + a.ux * 3, p.z + a.uz * 3, a.spd, dt);
      if (a.look > 0) {
        a.look -= dt;
        MINDS.lookAt(p, ev.x, ev.z, 0.2);
      }
      if (a.t > a.dur || m.stuck > 1.6) finish(p);
    },
    back(p, m, a, ev, dt) {
      if (!goTo(p, m, a.hx, a.hz, 1.25, dt, !paved(p.x, p.z)) && a.t < a.dur && m.stuck < 2.5) return;
      if (a.hm === 'walk' || a.hm === 'roam' || (hyp(a.hx - p.x, a.hz - p.z) < 0.6 && !taken(a.hx, a.hz, 0.34, p))) {
        finish(p);
        return;
      }
      /* somebody has his place: he becomes a passer-by */ drop(p);
      p.hot = null;
      p.grp = null;
      p.mode = 'walk';
      rejoin(p);
    },
    /* on the phone. The bar over his head shows how far he has got; N.call and the talk module read it */
    call(p, m, a, ev, dt) {
      still(p, dt);
      if (a.stop) {
        finish(p);
        return;
      }
      if (GAME.noHeat || (WANTED.stars > 0 && !a.done)) {
        ev.heat = 0;
        finish(p);
        return;
      }
      turn(p, PL.x, PL.z, 2.4, dt);
      MINDS.lookAt(p, PL.x, PL.z, 0.3, PL.y + 1.6);
      pose(m, m.f ? 'fcall' : 'call');
      if (!a.said && a.t > 0.4) {
        a.said = 1;
        bark(p, 'b_call', { street: streetAt(p.x, p.z) }, true);
      }
      if (a.t > 0.6) p.jaw = Math.max(p.jaw || 0, 0.2);
      if (N.call && N.call.p === p) N.call.k = a.t / a.dur;
      if (a.t < a.dur) return;
      const h = ev.heat;
      ev.heat = 0;
      a.done = true;
      finish(p);
      if (h > 0) {
        bark(p, 'b_called', null, true);
        addHeatNow(Math.max(h + 0.3, (1.02 - WANTED.heat) / Math.max(0.05, tune.police_heat)));
      }
    },
    help(p, m, a, ev, dt) {
      const q = a.q;
      if (!q || q.gone || (q.mode === 'flee' && a.ph === 0)) {
        finish(p);
        return;
      }
      if (a.ph === 0) {
        const d = hyp(q.x - p.x, q.z - p.z) || 1;
        MINDS.lookAt(p, q.x, q.z, 0.3, q.y + 0.4);
        if (d < 0.95 || m.stuck > 2 || a.t > 9) {
          if (d > 2.2) {
            finish(p);
            return;
          }
          a.ph = 1;
          a.t = 0;
          bark(p, 'b_help', null, true);
        } else goTo(p, m, q.x + ((p.x - q.x) / d) * 0.75, q.z + ((p.z - q.z) / d) * 0.75, 2.7, dt, true);
        return;
      }
      still(p, dt);
      turn(p, q.x, q.z, 5, dt);
      MINDS.lookAt(p, q.x, q.z, 0.3, q.y + (q.st === 'down' ? 0.5 : 1.6));
      if (a.ph === 1) {
        if (q.st !== 'down') {
          a.ph = 2;
          a.t = 0;
          return;
        }
        if (!(p.mg && p.mg.k) && a.t > 0.2) MINDS.gesture(p, 'help', 2.4);
        if (q.up === undefined && q.at > 2.6 && a.t > 1.2) q.up = 0;
        if (a.t > 12) finish(p);
        return;
      }
      if (a.t > 4) finish(p);
    },
    /* the one who was helped: brushes himself off, says thank you, goes his way */
    dust(p, m, a, ev, dt) {
      still(p, dt);
      const q = a.q;
      if (a.ph === 0) {
        a.ph = 1;
        MINDS.gesture(p, 'brush', 2.6);
      }
      if (q && !q.gone && a.t > 2.4) {
        turn(p, q.x, q.z, 5, dt);
        MINDS.lookAt(p, q.x, q.z, 0.3, q.y + 1.6);
        if (a.ph === 1) {
          a.ph = 2;
          bark(p, 'b_helped', null, true);
        }
      }
      if (a.t > 5) finish(p);
    },
    scold(p, m, a, ev, dt) {
      const v = PL.on,
        tx = v ? v.x : PL.x,
        tz = v ? v.z : PL.z,
        d = hyp(tx - p.x, tz - p.z),
        sp = v ? Math.abs(v.v) : PL.sp;
      MINDS.lookAt(p, PL.x, PL.z, 0.3, PL.y + (v ? 1 : 1.6));
      if (a.ph === 0) {
        if (a.go && sp < 3.5 && m.stuck < 0.8 && a.t < 4 && (v ? reach_(p, v) > 0.75 : d > 1.7)) {
          goTo(p, m, tx, tz, 2.3, dt, sp < 1.5);
          return;
        }
        a.ph = 1;
        a.t = 0;
      }
      still(p, dt);
      turn(p, tx, tz, 7, dt);
      if (a.ph === 1) {
        a.ph = 2;
        if (v && sp < 2 && m.cour > 0.5 && v.S.h < 2.2 && reach_(p, v) < 1.1) {
          MINDS.gesture(p, 'bang', 1.6);
          a.bang = 0.3;
          log(p, ev, 'bang on the bonnet');
        } else MINDS.gesture(p, chance(0.6) ? 'wag' : 'shrug', 2.2);
        bark(p, a.say, null, true);
      }
      if (a.bang > 0 && (a.bang -= dt) <= 0) {
        SND.thud(0.7);
        SND.clank(0.25);
        if (PL.on) shake(0.12);
        if (!a.b2) {
          a.b2 = 1;
          a.bang = 0.66;
        }
      }
      if (a.t > 2.6 && !a.w2) {
        a.w2 = 1;
        MINDS.gesture(p, chance(0.5) ? 'no' : 'wag', 1.4);
      }
      if (a.t > 4) finish(p);
    },
    brush(p, m, a, ev, dt) {
      still(p, dt);
      if (a.ph === 0) {
        a.ph = 1;
        MINDS.gesture(p, 'brush', 3);
        bark(p, 'b_splash', null, true);
      }
      if (a.t > 1.2) MINDS.lookAt(p, PL.x, PL.z, 0.3, 1.4);
      if (a.t > 3.1) {
        turn(p, PL.x, PL.z, 6, dt);
        if (a.ph === 1) {
          a.ph = 2;
          MINDS.gesture(p, 'wag', 1.8);
        }
      }
      if (a.t > 4.8) finish(p);
    },
    /* under the arcade until it stops */
    shed(p, m, a, ev, dt) {
      const s = a.shed;
      if (a.ph === 0) {
        if (!(p.mg && p.mg.k)) MINDS.gesture(p, 'roof', 30);
        if (goTo(p, m, s.x, s.z, a.spd, dt) || a.t > 14 || m.stuck > 2) {
          if (p.mg && p.mg.k === 'roof') p.mg.d = Math.min(p.mg.d, p.mg.t + 0.3);
          a.ph = 1;
          a.t = 0;
          a.sub = 1 + rnd() * 2;
          if (hyp(s.x - p.x, s.z - p.z) > 1.6) {
            a.miss = 1;
            finish(p);
            m.shedT = GAME.t + 12;
          }
        }
        return;
      }
      still(p, dt);
      turn(p, p.x + Math.sin(s.yaw + s.dy), p.z + Math.cos(s.yaw + s.dy), 4, dt);
      if (a.t > a.sub) {
        a.sub = a.t + 3 + rnd() * 5;
        const n = near(p, 1.5),
          r = rnd();
        if (r < 0.28) MINDS.lookAt(p, p.x + Math.sin(s.yaw) * 6, p.z + Math.cos(s.yaw) * 6, 2.4, 9);
        else if (r < 0.5) MINDS.gesture(p, 'brush', 2);
        else if (n && r < 0.8) {
          MINDS.lookAt(p, n.x, n.z, 2.4, n.y + 1.6);
          if (chance(0.5)) bark(p, 'b_shed');
        }
      }
      if (WX.rain < 0.06 && a.t > 1.5 + (p.id % 11) * 0.55) {
        MINDS.gesture(p, 'give', 1.2);
        if (chance(0.3)) bark(p, 'b_dry');
        finish(p);
      } else if (a.t > 95) {
        m.shedT = GAME.t + 60;
        finish(p);
      }
    },
    /* somebody brave puts himself in front of you */
    stand(p, m, a, ev, dt) {
      const d = hyp(PL.x - p.x, PL.z - p.z);
      MINDS.lookAt(p, PL.x, PL.z, 0.3, PL.y + 1.6);
      if (a.ph === 0) {
        if (d > 2.1 && m.stuck < 1 && a.t < 5) {
          goTo(p, m, PL.x, PL.z, 2.8, dt);
          return;
        }
        a.ph = 1;
        a.t = 0;
        bark(p, 'b_standup', null, true);
      }
      still(p, dt);
      turn(p, PL.x, PL.z, 8, dt);
      if (!a.w2) pose(m, 'angry');
      if (a.t > 2.4 && !a.w2) {
        a.w2 = 1;
        m.clip = null;
        MINDS.gesture(p, 'wag', 2);
      }
      if (a.t > 7 || d > 9 || PL.on) finish(p);
    },
  };
  function actBrain(p, dt) {
    const m = p.mind,
      a = m.act;
    if (!a) {
      p.brain = null;
      return;
    }
    if (p.st === 'down' || p.mode === 'flee') {
      drop(p);
      pedAI(p, dt);
      return;
    }
    if (p.stun > 0) {
      p.stun -= dt;
      p.x += (p.vx || 0) * dt;
      p.z += (p.vz || 0) * dt;
      const f = Math.exp(-5 * dt);
      p.vx = (p.vx || 0) * f;
      p.vz = (p.vz || 0) * f;
      pushOut(p, 0.29);
      return;
    }
    a.t += dt;
    if (typeof brolly === 'function' && !a.film) brolly(p);
    ACT[a.k](p, m, a, a.ev, dt);
  }
  actBrain.talk = true;

  /* ---------- what a person like him does about a thing like that ---------- */
  function react(p, m, ev, d) {
    const i = KI[ev.k];
    m.kt = m.kt || new Float64Array(16).fill(-1e9);
    if (GAME.t - m.kt[i] < KIND[ev.k][2]) {
      MINDS.lookAt(p, ev.x, ev.z, 0.8, ev.y);
      return;
    }
    m.kt[i] = GAME.t;
    const post = rooted(p),
      sit = p.mode === 'sit',
      you = ev.by === 'you',
      brave = m.cour > 0.7,
      timid = m.cour < 0.3,
      hands = !p.o.hold && !open_(p),
      look = t => {
        MINDS.lookAt(p, ev.x, ev.z, t || 2 + rnd() * 3, ev.y);
        log(p, ev, 'look');
      };
    const watch = (r0, r1, dur) => {
      if (post || sit || ev.n >= 15) {
        look(dur * 0.5);
        return null;
      }
      const s = slot(p, ev, r0, r1);
      if (!s) {
        look(dur * 0.5);
        return null;
      }
      ev.n++;
      const a = begin(p, 'watch', ev, { slot: s, dur, spd: 1.35 + m.nose * 0.8 });
      if (hands && ev.k !== 'fell' && chance(m.fam === 'student' || m.fam === 'tourist' || m.tp === 'nosy' ? 0.6 : 0.12))
        later(p, 1.5 + rnd() * 2, () => {
          if (m.act === a && a.ph === 1) {
            phone(p, a, true);
            log(p, ev, 'film');
          }
        });
      return a;
    };
    switch (ev.k) {
      case 'horn':
        look(1.4);
        return;
      case 'blare':
        look(2);
        if (d < 8 && hands) {
          MINDS.gesture(p, 'ears', 1.4 + rnd());
          log(p, ev, 'cover ears');
        }
        MINDS.feel(p, 'horn', -0.03, 0, -0.06);
        if (chance(m.pride > 0.5 || brave ? 0.5 : 0.15)) {
          bark(p, 'b_horn');
          if (hands && d < 7) MINDS.gesture(p, chance(0.5) ? 'wag' : 'shrug');
        }
        return;
      case 'heli':
        look(4);
        if (chance(0.12)) bark(p, 'b_heli');
        else if (chance(0.2) && hands) MINDS.gesture(p, 'up');
        return;
      case 'boom':
        if (d < 16) {
          MINDS.gesture(p, 'duck', 1);
          if (!post || d < 9) {
            run(p, ev.x, ev.z, 4);
            log(p, ev, 'run');
          } else log(p, ev, 'duck');
        } else {
          MINDS.gesture(p, 'ears', 1.4);
          look(5);
          log(p, ev, 'cover ears');
        }
        return;
      case 'fire':
        if (d < 9 && !post) {
          away(p, ev, 2.4);
          return;
        }
        if (timid || m.tp === 'hurry') {
          look();
          if (!post && !sit && d < 15) away(p, ev, 1.7).look = 2;
          return;
        }
        if (m.tp === 'kind' && d < 17 && chance(0.5)) {
          MINDS.gesture(p, 'stop', 2.4);
          bark(p, 'b_back');
          log(p, ev, 'warn others');
        }
        watch(9.5, 14, 10 + rnd() * 9);
        return;
      case 'crash':
        if (d < 5 && ev.sev > 0.3) {
          MINDS.gesture(p, 'duck', 0.9);
          log(p, ev, 'duck');
        }
        if (timid && d < 9) {
          look(3);
          if (!post && !sit) away(p, ev, 1.6).look = 2;
          return;
        }
        if (m.tp === 'hurry' || ev.sev < 0.22 || post) {
          look();
          if (chance(0.12)) bark(p, 'b_crash');
          return;
        }
        if (m.nose + ev.sev * 0.4 + rnd() * 0.4 > 0.85) watch(3.4, 5.6, 8 + rnd() * 12);
        else look(3 + rnd() * 4);
        return;
      case 'fell':
        look(2.5);
        if (d < 7 && m.warm > 0.75) {
          bark(p, 'b_youok');
          log(p, ev, 'ask if hurt');
        } else if (d < 9 && m.tp !== 'timid' && !post && chance(0.5)) {
          MINDS.clip(p, 'laugh', 2.4);
          if (chance(0.4)) bark(p, 'b_fell');
          log(p, ev, 'laugh');
        }
        return;
      case 'show':
        if (m.tp === 'hurry') look(2);
        else watch(2.6, 4.6, 12 + rnd() * 20);
        return;
      case 'scare':
        if (timid && d < 10 && !post) {
          run(p, ev.x, ev.z, 3);
          log(p, ev, 'run');
        } else look(2 + rnd() * 2);
        return;
      case 'fight': {
        if (timid && d < 14 && !post) {
          run(p, ev.x, ev.z, 3);
          log(p, ev, 'run');
          return;
        }
        if (d < 4 && !post) {
          away(p, ev, 2.2);
          return;
        }
        const fans = ev.p && ev.p.foe && MINDS.rep(p.x, p.z) > -0.15;
        if (m.tp === 'hurry') look();
        else {
          const a = watch(5.5, 9, 8 + rnd() * 9);
          if (a && fans && chance(0.35))
            later(p, 2, () => {
              if (m.act === a && a.ph === 1 && !a.film) {
                a.sub = 99;
                MINDS.clip(p, 'cheer', 6);
                bark(p, 'b_cheer');
                log(p, ev, 'cheer');
              }
            });
        }
        return;
      }
    }
    /* hit, run, take, smash: somebody is being wronged */ if (ev.p === p) return;
    if (you)
      MINDS.feel(
        p,
        ev.k === 'hit' || ev.k === 'run' ? 'fight' : '',
        ev.k === 'smash' || ev.k === 'take' ? -0.08 : -0.2,
        d < 6 ? 0.25 : 0.1,
        -0.1,
      );
    const v = ev.p,
      say = SAYS[ev.k] || 'b_fight';
    if (
      (ev.k === 'hit' || ev.k === 'run') &&
      v &&
      v.st === 'down' &&
      !v.foe &&
      !ev.helper &&
      !post &&
      !sit &&
      d < 14 &&
      (m.warm > 0.72 || (brave && m.warm > 0.45) || (ev.t > 1.5 && m.warm > 0.4))
    ) {
      ev.helper = p;
      begin(p, 'help', ev, { q: v, dur: 14 });
      return;
    }
    if (ev.k === 'hit' && you && brave && !post && !sit && !PL.on && d < 9 && !ev.stood && !m.f && !m.old && chance(0.7)) {
      ev.stood = p;
      begin(p, 'stand', ev, { dur: 9 });
      return;
    }
    if (!post && (d < 2.6 || (timid && d < 14))) {
      run(p, ev.x, ev.z, 3.5);
      log(p, ev, 'run');
      return;
    }
    if (m.tp === 'hurry' || post) {
      look();
      if (chance(0.3)) bark(p, say);
      return;
    }
    if (m.nose > 0.6 || ev.k === 'run') watch(ev.k === 'run' ? 2.8 : 6.5, ev.k === 'run' ? 4.8 : 10, 7 + rnd() * 9);
    else if (d < 9 && !sit) away(p, ev, 1.7).look = 2;
    else look();
    if (chance(0.3)) bark(p, say);
  }

  /* somebody always comes: when nobody has stepped forward by himself, the nearest onlooker does */
  function rescuer(ev) {
    let b = 21,
      f = null;
    for (const p of PEDS) {
      const m = p.mind;
      if (
        !m ||
        p === ev.p ||
        m.tp === 'hurry' ||
        p.mode === 'sit' ||
        !((m.act && (m.act.k === 'watch' || (m.act.k === 'leave' && m.cour > 0.3))) || free(p)) ||
        rooted(p)
      )
        continue;
      const d = hyp(p.x - ev.p.x, p.z - ev.p.z) * (m.tp === 'timid' ? 1.7 : 1.25 - m.warm * 0.4);
      if (d < b) {
        b = d;
        f = p;
      }
    }
    if (f) {
      ev.helper = f;
      begin(f, 'help', ev, { q: ev.p, dur: 14 });
    }
  }

  /* ---------- telling the police: one witness, one call, and time enough to do something about it ---------- */
  let addHeatNow = x => addHeat(x);
  const copSees = () => {
    for (const q of PEDS) if (q.cop && q.st !== 'down' && Math.abs(q.x - PL.x) < 45 && Math.abs(q.z - PL.z) < 45) return true;
    for (const v of VEHS)
      if (v.type === 'police' && (v.driver || v.ai === 'chase') && v !== PL.on && hyp(v.x - PL.x, v.z - PL.z) < 55) return true;
    return false;
  };
  const PURSE = { heat: 0, sum: 0 };
  /* run something of the game's own and see whether a crime came out of it */
  function during(kind, fn, x, z, o) {
    const old = N.purse,
      B = (N.purse = { heat: 0, sum: 0 });
    let r;
    try {
      r = fn();
    } finally {
      N.purse = old;
    }
    if (B.sum > 0.1 || (o && o.always)) {
      const k = typeof kind === 'function' ? kind() : kind;
      if (k) note(k, x ?? PL.x, z ?? PL.z, Object.assign({ by: 'you', heat: B.heat, sev: Math.min(1, B.sum + 0.2) }, o));
    }
    return r;
  }
  function witness(ev, dt) {
    if (N.call || ev.heat < 0.3 || ev.told || law() || GAME.noHeat || MINDS.scene()) return;
    if (ev.age > 26) {
      ev.told = true;
      ev.heat = 0;
      return;
    }
    if ((ev.wt += dt) < 1.6) return;
    ev.wt = 1;
    let b = 0.72 - Math.min(0.5, ev.heat * 0.4),
      f = null;
    for (const p of PEDS) {
      const m = p.mind;
      if (
        !m ||
        p.st === 'down' ||
        p.foe ||
        p.cop ||
        p.friend ||
        p.hold ||
        p.cart ||
        p.keep ||
        p.mode === 'flee' ||
        p.mode === 'sit' ||
        p.cross ||
        p.o.hold ||
        open_(p) ||
        m.sells ||
        (m.s0 !== ev.id && m.s1 !== ev.id && m.s2 !== ev.id)
      )
        continue;
      if ((p.brain && p.brain !== actBrain) || (m.act && m.act.k !== 'watch' && m.act.k !== 'leave')) continue;
      const d = hyp(p.x - PL.x, p.z - PL.z);
      if (d < 4 || d > 34) continue;
      const s =
        m.pride * 0.5 + m.warm * 0.3 + m.nose * 0.4 - m.trust * 1.2 - (m.tp === 'hurry' ? 0.3 : 0) + rnd() * 0.5 - (d > 24 ? 0.2 : 0);
      if (s > b) {
        b = s;
        f = p;
      }
    }
    if (!f) return;
    ev.told = true;
    drop(f);
    const a = begin(f, 'call', ev, { dur: 7, kp: !!f.keep });
    f.keep = true;
    phone(f, a, true, true);
    N.call = { p: f, ev, k: 0 };
  }
  /* he lets it be: by a word, by fifty rupees, or because he is afraid of you */
  N.stopCall = p => {
    const C = N.call;
    if (!C || C.p !== p) return;
    C.ev.heat = 0;
    C.ev.told = true;
    N.call = null;
    if (p.mind.act && p.mind.act.k === 'call') p.mind.act.stop = true;
    log(p, C.ev, 'put the phone away');
  };

  /* ---------- the rain: where there is a roof. Arcades first, then shop fronts, then stalls ---------- */
  let FG = null;
  const _L = [];
  function roofs(x, z) {
    if (!FG) {
      FG = new Grid(28);
      for (let i = 0; i < MAP.nb; i++)
        if (MAP.bg[i] & 96) {
          const f = MAP.bd[i] / 2,
            a = MAP.bYaw[i],
            X = MAP.bx[i] + Math.sin(a) * f,
            Z = MAP.bz[i] + Math.cos(a) * f;
          FG.addBox(X, Z, X, Z, i);
        }
    }
    _L.length = 0;
    for (let i = -1; i < 2; i++)
      for (let j = -1; j < 2; j++) {
        const l = FG.at(x + i * 28, z + j * 28);
        if (l) for (const k of l) if (!_L.includes(k)) _L.push(k);
      }
    return _L;
  }
  function shed(p) {
    const b0 = blockAt(p.x, p.z);
    let best = 30,
      s = null;
    const take = (x, z, yaw, w) => {
      const d = hyp(x - p.x, z - p.z) - w;
      if (d > best || blockAt(x, z) !== b0 || distSolid(x, z, 0.27)) return;
      for (const q of N.sheds) if (q.p && !q.p.gone && GAME.t - q.t < 130 && hyp(q.x - x, q.z - z) < 0.6) return;
      if (taken(x, z, 0.5, p)) return;
      best = d;
      s = { x, z, yaw, dy: (rnd() - 0.5) * 0.7, p, t: GAME.t };
    };
    for (const i of roofs(p.x, p.z)) {
      const yaw = MAP.bYaw[i],
        c = Math.cos(yaw),
        n = Math.sin(yaw),
        hw = MAP.bw[i] / 2,
        arc = MAP.bg[i] & 64,
        o = MAP.bd[i] / 2 + (arc ? 0.9 : 0.42);
      for (let u = -hw + 0.6; u < hw - 0.4; u += 0.78) take(MAP.bx[i] + n * o + c * u, MAP.bz[i] + c * o - n * u, yaw, arc ? 5 : 0);
    }
    for (const t of TAPRIS)
      if (hyp(t.x - p.x, t.z - p.z) < 24)
        for (const a of [-0.9, -0.3, 0.3, 0.9]) take(t.x + Math.sin(t.yaw + a) * 1.55, t.z + Math.cos(t.yaw + a) * 1.55, t.yaw + a, 1);
    if (s) {
      const i = N.sheds.findIndex(q => !q.p || q.p.gone || GAME.t - q.t > 130);
      if (i < 0) N.sheds.push(s);
      else N.sheds[i] = s;
    }
    return s;
  }
  function rainThink(p, m) {
    if (WX.rain < 0.12 + (p.id % 9) * 0.022 || p.ub || open_(p) || (m.shedT || 0) > GAME.t || p.o.run || rooted(p)) return false;
    m.shedT = GAME.t + 30 + rnd() * 20;
    if (m.likesRain && chance(0.35)) {
      log(p, null, 'enjoy the rain');
      MINDS.lookAt(p, p.x + Math.sin(p.yaw) * 5, p.z + Math.cos(p.yaw) * 5, 3, 8);
      return true;
    }
    if (chance(0.4)) bark(p, 'b_rain');
    const s = chance(0.8) ? shed(p) : null;
    if (s) {
      begin(p, 'shed', null, { shed: s, spd: 2.2 + rnd() * 0.8, dur: 110 });
      rise(p);
      return true;
    }
    log(p, null, 'hurry on');
    if (p.mode === 'walk') {
      m.hurry = 20;
      MINDS.gesture(p, 'roof', 8);
      return true;
    }
    if (p.mode === 'stay' && typeof leave === 'function') {
      leave(p);
      m.hurry = 20;
      return true;
    }
    rise(p);
    p.mode = 'walk';
    p.hot = null;
    p.grp = null;
    rejoin(p);
    m.hurry = 20;
    return true;
  }

  /* ---------- one person's turn to think, about three times a second ---------- */
  function think(p) {
    if (!free(p)) return;
    const q = p.mind;
    for (const ev of N.ev) {
      if (ev.dead || (q && (q.s0 === ev.id || q.s1 === ev.id || q.s2 === ev.id))) continue;
      const dx = ev.x - p.x,
        dz = ev.z - p.z,
        e2 = dx * dx + dz * dz;
      if (e2 > ev.r * ev.r) continue;
      const m = MINDS.of(p);
      m.s2 = m.s1;
      m.s1 = m.s0;
      m.s0 = ev.id;
      if (ev.p !== p) react(p, m, ev, Math.sqrt(e2));
      return;
    }
    if (WX.rain > 0.12 && rainThink(p, MINDS.of(p))) return;
    const dx = PL.x - p.x,
      dz = PL.z - p.z;
    if (dx * dx + dz * dz > 49 || TALK.on || PL.dead) return;
    const m = MINDS.of(p),
      d = hyp(dx, dz),
      slow = PL.on ? Math.abs(PL.on.v) : PL.sp;
    /* somebody who knows you */ if (d < 6.5 && slow < 4.5 && GAME.t > m.greetT && (m.met > 0 || m.facts) && GAME.t - m.last > 25) {
      m.greetT = GAME.t + 110;
      MINDS.lookAt(p, PL.x, PL.z, 3, PL.y + 1.5);
      if (m.trust > 0.3) {
        bark(p, 'b_pal');
        log(p, null, 'greet you');
      } else if (m.trust < -0.25) {
        bark(p, 'b_foe');
        log(p, null, 'avoid you');
        if (!rooted(p) && p.mode !== 'sit' && m.cour < 0.7) away(p, here(PL.x, PL.z, 'you'), 1.5);
      } else if (m.met > 0 && m.trust > -0.1 && chance(0.5)) {
        bark(p, 'b_known');
        log(p, null, 'recognise you');
      }
      return;
    }
    if (PL.on) return;
    if (
      d < 5 &&
      slow < 4 &&
      GAME.t > m.greetT &&
      !m.met &&
      m.nose > 0.7 &&
      TURF.some(t => t.own) &&
      MINDS.rep(p.x, p.z) > 0.1 &&
      chance(0.08)
    ) {
      m.greetT = GAME.t + 200;
      MINDS.lookAt(p, PL.x, PL.z, 3, PL.y + 1.5);
      bark(p, 'b_hero');
      log(p, null, 'know you by name');
      return;
    }
    /* what you have in your hand */ const arm = MINDS.arm();
    if (arm && GAME.t > m.nearT) {
      m.nearT = GAME.t + 25;
      MINDS.lookAt(p, PL.x, PL.z, 2.5, PL.y + 1.1);
      log(p, null, 'look at your ' + arm);
      if (m.cour < 0.32 && !rooted(p) && p.mode !== 'sit' && d < 5) away(p, here(PL.x, PL.z, 'armed'), 1.6).look = 2;
      else if (chance(0.16)) bark(p, 'b_armed');
    }
  }

  /* ---------- your driving, seen from the pavement ---------- */
  function drive(dt) {
    const v = PL.on;
    N.splashT -= dt;
    if (!v) {
      N.hornT = N.stopT = 0;
      return;
    }
    const s = Math.sin(v.yaw),
      c = Math.cos(v.yaw),
      sp = hyp(v.vx, v.vz);
    N.stopT = sp < 0.7 ? N.stopT + dt : 0;
    if (IN.horn) {
      N.hornT += dt;
      if (N.hornT > 0.35 && (N.hornN -= dt) < 0) {
        N.hornN = 0.5;
        note(N.hornT > 1.3 ? 'blare' : 'horn', v.x + s * v.S.hl, v.z + c * v.S.hl, { by: 'you', v, sev: N.hornT > 3 ? 1 : 0.5 });
      }
    } else N.hornT = Math.max(0, N.hornT - dt * 2);
    const wet = WX.rain > 0.15 ? 0.5 : GU.uWet.value > 0.6 ? 0.2 : 0;
    for (const p of PEDS) {
      const dx = p.x - v.x,
        dz = p.z - v.z;
      if (dx > 16 || dx < -16 || dz > 16 || dz < -16 || p.st === 'down' || p.hold || p.foe || p.cop || Math.abs(p.y - v.y0) > 1.6) continue;
      const lx = dx * c - dz * s,
        ax = Math.abs(lx),
        lz = dx * s + dz * c;
      /* a sheet of water */ if (
        wet &&
        N.splashT < 0 &&
        sp > 7 &&
        ax > v.S.hw + 0.5 &&
        ax < v.S.hw + 1.9 &&
        Math.abs(lz) < v.S.hl &&
        p.mode !== 'sit' &&
        free(p)
      ) {
        const m = MINDS.of(p);
        if (GAME.t > m.wet) {
          m.wet = GAME.t + 30;
          if (chance(wet)) {
            const o = lx > 0 ? 1 : -1;
            N.splashT = 7;
            burst('spray', p.x - o * c * 0.9, 0.3, p.z + o * s * 0.9, 9, o * c * 2.4, -o * s * 2.4);
            SND.splash(0.5);
            MINDS.feel(p, 'splash', -0.2, 0, -0.3);
            if (!rooted(p) && hyp(dx, dz) < 20) begin(p, 'brush', here(v.x, v.z, 'splash'));
            else bark(p, 'b_splash', null, true);
          }
        }
      }
      /* he had to jump */ if (
        p.mode === 'flee' &&
        !p.shy &&
        !p.scrap &&
        !p.brain &&
        sp > 4 &&
        lz > -1 &&
        lz < 5 + sp * 0.8 &&
        ax < v.S.hw + 1.4
      ) {
        const m = MINDS.of(p);
        if (GAME.t - m.nearT > 8) {
          m.nearT = GAME.t;
          p.shy = 1;
          MINDS.feel(p, 'near', -0.18, 0.15, -0.25);
          log(p, null, 'jump clear');
          if (chance(0.35)) bark(p, 'b_near');
          later(p, 1.8 + rnd(), () => {
            p.shy = 0;
            if (p.st === 'down' || p.scrap || p.brain || p.hold) return;
            const e = PL.on ? hyp(PL.on.x - p.x, PL.on.z - p.z) : 99;
            if (e > 22 || p.mode !== 'flee') return;
            p.mode = 'walk';
            p.sp = Math.min(p.sp, 1);
            rejoin(p);
            if (!rooted(p))
              begin(p, 'scold', here(PL.x, PL.z, 'near'), {
                say: 'b_near',
                go: (m.cour > 0.55 || m.pride > 0.6) && Math.abs(PL.on.v) < 3.5 && e < 13,
              });
          });
        }
      }
      /* you stopped for him */ if (N.stopT > 0.5 && p.cross && lz > v.S.hl && lz < v.S.hl + 8 && ax < 3.2) {
        const m = MINDS.of(p);
        if (GAME.t - (m.zebT ?? -1e9) > 60) {
          m.zebT = GAME.t;
          MINDS.feel(p, 'zebra', m.facts & MINDS.FACT.zebra ? 0.03 : 0.14, -0.1, 0.15);
          MINDS.lookAt(p, v.x, v.z, 1.6, 1.3);
          MINDS.gesture(p, chance(0.6) ? 'stop' : 'heart', 1.5);
          if (chance(0.5)) bark(p, 'b_zebra');
          log(p, null, 'thank you for stopping');
        }
      }
    }
  }

  /* ---------- where the news comes from: the game's own functions, wrapped when every file has had its say ---------- */
  HOOK.load.push(() => {
    /* another game is loaded: nothing of this one goes along */ (HOOK.reset = HOOK.reset || []).push(() => {
      for (const p of PEDS) if (p.mind && p.mind.act) drop(p);
      N.ev.length = N.later.length = N.sheds.length = 0;
      N.call = N.purse = null;
      N.stopT = N.hornT = N.barkT = N.bumpT = 0;
    });
    {
      const f = addHeat;
      addHeatNow = x => f(x);
      addHeat = function (x, k) {
        const B = N.purse;
        if (B && x > 0) {
          B.sum += x;
          if (N.on && !law() && GAME.on && !GAME.noHeat && WANTED.stars < 1 && !copSees()) {
            B.heat += x;
            return;
          }
        }
        return f(x, k);
      };
    }
    {
      const f = crash;
      crash = function (a, b) {
        const r = f(a, b);
        if (r > 2.6 && Math.abs(a.x - PL.x) + Math.abs(a.z - PL.z) < 90)
          note('crash', (a.x + b.x) / 2, (a.z + b.z) / 2, {
            by: a === PL.on || b === PL.on ? 'you' : '',
            v: a === PL.on ? b : a,
            sev: sat(r / 13),
          });
        return r;
      };
    }
    {
      const f = hitPed;
      hitPed = function (p, dmg, nx, nz, kb, by) {
        if ((by !== 'player' && by !== 'sling') || p.cop) {
          f(p, dmg, nx, nz, kb, by);
          return;
        }
        if (p.scrap || p.foe) {
          f(p, dmg, nx, nz, kb, by);
          note('fight', p.x, p.z, { by: 'you', p, sev: 0.6 });
          return;
        }
        during('hit', () => f(p, dmg, nx, nz, kb, by), p.x, p.z, { p, always: 1 });
      };
    }
    /* a fright: the timid and those right beside it run, the rest see for themselves */
    {
      const f = scare;
      scare = function (x, z, r) {
        if (!N.on) {
          f(x, z, r);
          return;
        }
        let known = !!N.purse;
        for (const q of N.ev) if (q.age < 0.4 && hyp(q.x - x, q.z - z) < 9) known = true;
        if (!known) note('scare', x, z, { r: r + 8, by: hyp(x - PL.x, z - PL.z) < 4 ? 'you' : '', sev: 0.4 });
        for (const q of PEDS) {
          const dx = q.x - x,
            dz = q.z - z;
          if (
            dx > r ||
            dx < -r ||
            dz > r ||
            dz < -r ||
            q.foe ||
            q.cop ||
            q.friend ||
            q.hold ||
            q.scrap ||
            q.st === 'down' ||
            q.mode === 'flee'
          )
            continue;
          const d = hyp(dx, dz);
          if (d > r || d < 0.1) continue;
          const m = MINDS.of(q);
          if (d < 2.4 || (m.cour < 0.3 && d < r * 0.75) || (m.cour < 0.5 && d < r * 0.35)) {
            if (rooted(q) && d > 4) continue;
            if (m.act) drop(q);
            if (q.brain) continue;
            run(q, x, z, 3.5);
            log(q, null, 'run');
          }
        }
      };
    }
    {
      const f = playerDrive;
      playerDrive = function (dt) {
        const old = N.purse,
          B = PURSE;
        B.heat = B.sum = 0;
        N.purse = B;
        try {
          f(dt);
        } finally {
          N.purse = old;
        }
        let dn = null;
        for (const p of PEDS)
          if (p.st === 'down' && !p.at && !p.foe && !(GAME.t - p.ranT < 2) && Math.abs(p.x - PL.x) < 14 && Math.abs(p.z - PL.z) < 14) {
            dn = p;
            break;
          }
        if (dn) {
          dn.ranT = GAME.t;
          if (!dn.cop) MINDS.feel(dn, 'hit', -0.6, 0.5, -0.6);
          const e = note('run', dn.x, dn.z, { by: 'you', p: dn, sev: 0.8, heat: B.heat });
          if (e) e.p = dn;
        } else if (B.sum > 0.1) note('crash', PL.x, PL.z, { by: 'you', heat: B.heat, sev: Math.min(1, B.sum + 0.2) });
      };
    }
    {
      const f = enterVehicle;
      enterVehicle = function (v) {
        if (!v.driver || v.ai === 'player' || v.ai === 'mine') {
          f(v);
          return;
        }
        during('take', () => f(v), v.x, v.z);
      };
    }
    {
      const f = strike;
      strike = function (a) {
        during('smash', () => f(a));
      };
    }
    {
      const f = flyItem;
      flyItem = function (t, dt) {
        if (!t.by) {
          f(t, dt);
          return;
        }
        during('smash', () => f(t, dt), t.x, t.z);
      };
    }
    {
      const f = blowUp;
      blowUp = function (v) {
        const x = v.x,
          z = v.z;
        note('boom', x, z, { v, sev: 1 });
        during('boom', () => f(v), x, z, { v });
      };
    }
    {
      const f = pedAI;
      pedAI = function (p, dt) {
        if (p.mode === 'walk' && (p.dir === undefined || (p.ins === undefined && p.tk === undefined) || p.wsp === undefined)) {
          p.ins = p.ins ?? 1.4;
          p.dir = p.dir ?? 1;
          p.wsp = p.wsp ?? 1.2;
          p.tm = p.tm ?? 9;
          const b = blockAt(p.x, p.z);
          if (b >= 0 && b < medOff) {
            p.b = b;
            p.rt = ringNearest(b, p.x, p.z);
          }
        }
        const m = p.mind,
          dn = p.st === 'down',
          w0 = p.wsp,
          h = m && m.hurry > 0;
        if (h) {
          m.hurry -= dt;
          p.wsp = w0 * 1.55;
        }
        f(p, dt);
        if (h) p.wsp = w0;
        if (m && m.insT && p.mode === 'walk' && !p.brain) {
          if (p.ins === undefined) m.insT = 0;
          else {
            p.ins = damp(p.ins, m.insT, 0.5, dt);
            if (Math.abs(p.ins - m.insT) < 0.03) m.insT = 0;
          }
        }
        /* somebody who was helped up does not run */ if (dn && p.st !== 'down' && p.mode === 'flee' && !p.foe && !p.cop && !p.brain) {
          const q = PEDS.find(q => q.mind && q.mind.act && q.mind.act.k === 'help' && q.mind.act.q === p);
          if (q) {
            p.mode = 'walk';
            p.sp = 0;
            begin(p, 'dust', here(q.x, q.z, 'helped'), { q, hm: 'walk', limp: !!p.ro });
          }
        }
      };
    }
    /* run into somebody: the words are his own, and he remembers it */
    if (typeof grumble === 'function') {
      const f = grumble;
      grumble = function (p, odds = 0.4) {
        if (!N.on || p.foe || p.cop) {
          f(p, odds);
          return;
        }
        MINDS.feel(p, '', -0.05, 0, -0.08);
        if (p.body) p.body.mad = GAME.t;
        if (rnd() > odds) return;
        if (UI.talking || GAME.co || GAME.war || TALK.on || GAME.t < N.bumpT || !bark(p, 'b_bump', null, true)) {
          SND.shout(p);
          return;
        }
        N.bumpT = GAME.t + 5;
        log(p, null, 'grumble');
      };
    }
    if (UI.blips) {
      const f = UI.blips;
      UI.blips = function (fn) {
        f.call(this, fn);
        const C = N.call;
        if (C) fn(C.p.x, C.p.z, 'dot', (GU.uTime.value * 3) % 1 < 0.5 ? '#7fd3ff' : '#fff');
      };
    }
  });

  /* ---------- every step ---------- */
  HOOK.sim.push(dt => {
    if (!N.on) return;
    N.barkT -= dt;
    for (let i = N.ev.length - 1; i >= 0; i--) {
      const e = N.ev[i];
      e.t += dt;
      e.age += dt;
      if (e.heat > 0) witness(e, dt);
      if (e.p && !e.helper && e.age > 2.6 && (e.k === 'hit' || e.k === 'run') && e.p.st === 'down' && !e.p.foe && (e.ht -= dt) < 0) {
        e.ht = 0.8;
        if (!MINDS.scene()) rescuer(e);
      }
      if (e.t > e.life) e.dead = true;
      if (e.t > 30 && !(N.call && N.call.ev === e)) N.ev.splice(i, 1);
    }
    /* a new start, a fade or an arrest wipes the slate */ if (PL.dead || GAME.fade) {
      if (N.call) N.stopCall(N.call.p);
      for (const e of N.ev) e.heat = 0;
    }
    if (N.call && (N.call.p.gone || N.call.p.st === 'down' || !(N.call.p.mind.act && N.call.p.mind.act.k === 'call'))) N.call = null;
    for (let i = N.later.length - 1; i >= 0; i--)
      if (GAME.t >= N.later[i].t) {
        const L = N.later[i];
        N.later.splice(i, 1);
        if (!L.p.gone) L.fn();
      }
    drive(dt);
    /* what burns, what flies, who is fighting, whether you fell */ if ((N.scan -= dt) < 0) {
      N.scan = 0.5;
      if (N.call && !PEDS.includes(N.call.p)) N.call = null;
      for (const v of VEHS) {
        if (Math.abs(v.x - PL.x) + Math.abs(v.z - PL.z) > 120) continue;
        if (v.wrecked && !v.blown) note('fire', v.x, v.z, { v, sev: 0.8, y: 1 });
        else if (v.y0 > 9 && v !== PL.on && !bridgeAt(v.x, v.z).on) note('heli', v.x, v.z, { v, y: v.y0, sev: 0.4 });
      }
      if (PL.fightT > 0 && !PL.on) {
        let f = null;
        for (const p of PEDS) if (((p.foe && p.mad) || p.scrap) && p.st !== 'down' && hyp(p.x - PL.x, p.z - PL.z) < 9) f = p;
        if (f) note('fight', PL.x, PL.z, { by: 'you', p: f, sev: 0.6 });
      }
    }
    const d0 = PL.person.st === 'down';
    if (d0 && !N.fell && !(PL.fightT > 0) && !PL.dead) note('fell', PL.x, PL.z, { by: 'you', sev: 0.4 });
    N.fell = d0;
    /* a slice of the people near you takes its turn */ const n = PEDS.length;
    if (!n || MINDS.scene()) return;
    let k = Math.min(n, Math.max(4, Math.ceil(n * dt * 3.2)));
    while (k-- > 0) {
      N.slice = (N.slice + 1) % n;
      const p = PEDS[N.slice],
        dx = p.x - PL.x,
        dz = p.z - PL.z;
      if (dx > 48 || dx < -48 || dz > 48 || dz < -48) {
        if (p.mind && p.mind.act && p.mind.act.k !== 'call' && dx * dx + dz * dz > 6400) finish(p);
        continue;
      }
      think(p);
    }
    if (typeof brolly === 'undefined') {
      /* an older crowd carries its umbrellas open all day: only when it rains, and not all at once */ const p =
        PEDS[(N.um = (N.um + 1) % n)];
      if (p.o.umb) {
        const w = WX.rain < 0.03 + (p.id % 7) * 0.01;
        if (!!p.noUmb !== w) p.noUmb = w;
      }
    }
  });

  /* ---------- the call can be seen ---------- */
  HOOK.load.push(() => {
    const st = document.createElement('style');
    st.textContent = `#wit{position:fixed;left:0;top:0;pointer-events:none;z-index:2;background:#c22f18f0;color:#fff;border-radius:calc(4px*var(--ui));padding:calc(4px*var(--ui)) calc(11px*var(--ui)) calc(6px*var(--ui));font-weight:700;font-size:calc(15.5px*var(--ui));line-height:1.2;opacity:0;transition:opacity .15s;white-space:nowrap}#wit.on{opacity:1}#wit i{display:block;height:calc(4px*var(--ui));margin-top:calc(3px*var(--ui));background:#fff4;border-radius:2px;overflow:hidden}#wit i::after{content:"";display:block;height:100%;width:calc(var(--k)*100%);background:#fff}.over #wit,.bz #wit{opacity:0}`;
    document.head.appendChild(st);
    const d = document.createElement('div');
    d.id = 'wit';
    d.setAttribute('role', 'status');
    d.innerHTML = '<span></span><i></i>';
    document.body.appendChild(d);
    N.el = d;
    N.txt = d.querySelector('span');
  });
  const _w = new V3();
  HOOK.draw.push(() => {
    const C = N.call,
      e = N.el;
    if (!e) return;
    const on = !!C && !TALK.on && GAME.on;
    if (on !== N.elOn) {
      N.elOn = on;
      e.classList.toggle('on', on);
    }
    if (!on) return;
    const p = C.p;
    _w.set(p.x, p.y + 2.05, p.z).project(camera);
    const d = hyp(p.x - PL.x, p.z - PL.z),
      W = innerWidth,
      H = innerHeight,
      back = _w.z > 1,
      t = 'Calling the police' + (d > 3 ? '  ·  ' + Math.round(d) + ' m' : '');
    if (t !== N.lt) {
      N.lt = t;
      N.txt.textContent = t;
      N.w = 0;
    }
    if (!N.w) N.w = e.offsetWidth;
    const x = clamp((back ? (_w.x > 0 ? 0 : 1) : _w.x * 0.5 + 0.5) * W - N.w / 2, 12, W - N.w - 12),
      y = clamp((back ? 0.5 : -_w.y * 0.5 + 0.5) * H - 40, 60, H - 160);
    e.style.transform = `translate(${x.toFixed(0)}px,${y.toFixed(0)}px)`;
    e.style.setProperty('--k', C.k.toFixed(2));
  });
  return Object.assign(N, { note, react, finish, drop, free, bark, begin, during, away, shed, actBrain, rooted, KIND });
})();
