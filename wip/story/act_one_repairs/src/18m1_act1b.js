/* ============================================================
   18m1  ACT ONE, MISSIONS SIX TO TEN: what they share. The missions themselves: 18m1b (M06) to 18m1f (M10).
         ANSWER(who, line, [[en, hi, mr], ...], { t: 7 })   somebody asks, the player answers while he walks or drives: keys 1 2 3, on a controller the cross pad.
                                                             Gives back the number of the answer; the first one if he says nothing
         A1B.co(generator)      a conversation that goes on beside the main step of a mission      A1B.talk(['id', [en, hi, mr]], 1.5, ...)   lines and pauses in a row
         A1B.sheet(name, w, h, { deep: 1 })   lettered paper to put anywhere; deep = only the paint, on a wall
         A1B.extra(seed, x, z, yaw)  somebody who only stands there        A1B.throw(x, y, z, n)   loose sheets of paper that flutter down
         New people: Kelkar, Rita and Philomena Lobo, Gawde, Kulkarni Sir, Dagdu, Constable Shinde, Mr Sarin
   ============================================================ */
const A1B = {};

/* ---------- a generator beside the main step. It may yield seconds, or a function that says when to go on ---------- */
A1B.co = function (gen) {
  let w = 0,
    over = false,
    val;
  return {
    step(dt) {
      for (let n = 0; n < 60 && !over; n++) {
        if (typeof w === 'number') {
          w -= dt;
          if (w > 0) return false;
        } else if (!w(dt)) return false;
        dt = 0;
        const r = gen.next();
        if (r.done) {
          over = true;
          val = r.value;
        } else w = r.value ?? 0;
      }
      return over;
    },
    stop() {
      if (over) return;
      over = true;
      try {
        gen.return();
      } catch (e) {
        console.error(e);
      }
    },
    get done() {
      return over;
    },
    get value() {
      return val;
    },
  };
};
/* ['kelkar', [e, h, m], { vo: 1 }] = a line, a number = a pause, a function = done at once. Nobody interrupts anybody */
A1B.talk = function* (...L) {
  for (const q of L) {
    if (typeof q === 'number') {
      let t = q;
      yield dt => (t -= dt) <= 0;
    } else if (typeof q === 'function') q();
    else if (q) {
      if (UI.talking) yield () => !UI.talking;
      const P = SUBS.show(q[0], q[1], q[2]);
      let t = P.dur + (q[3] ?? 0.2);
      yield dt => (t -= dt) <= 0;
    }
  }
};
A1B.wait = s => {
  let t = s;
  return dt => (t -= dt) <= 0;
};

/* ============================================================ ANSWER ============================================================ */
const ASK = { on: false, i: -1, t: 0, T: 7, L: [], el: null, pads: [14, 12, 15, 13] };
ASK.open = (L, T) => {
  Object.assign(ASK, { L, T, t: T, i: -1, on: true });
  ASK.show();
};
ASK.shut = () => {
  if (!ASK.on) return;
  ASK.on = false;
  if (ASK.el) ASK.el.classList.remove('on');
};
ASK.give = i => {
  if (!ASK.on || ASK.i >= 0 || !(i >= 0 && i < ASK.L.length)) return false;
  ASK.i = i;
  SND.ui(1);
  return true;
};
ASK.show = () => {
  const e = ASK.el;
  if (!e) return;
  ASK.pad = PAD.on;
  ASK.li = SUBS.li;
  e.innerHTML =
    '<div class="o">' +
    ASK.L.map((a, i) => `<div>${PAD.on ? btnIcon(ASK.pads[i]) : `<kbd>${i + 1}</kbd>`}<b>${esc(SUBS.tx(a))}</b></div>`).join('') +
    '</div><i><u></u></i>';
  e.classList.toggle('dev', SUBS.li > 0);
  e.classList.add('on');
  ASK.bar = e.querySelector('u');
  ASK.rows = [...e.querySelectorAll('.o>div')];
};
/* an answer that begins with a bracket is only thought, not said */
const saidAloud = a => !/^[(…]/.test(a[0]);
function* ANSWER(who, q, L, o = {}) {
  if (cineOff() && window.ANS === undefined) return 0;
  if (q) {
    if (UI.talking) yield () => !UI.talking;
    SUBS.show(who, q, { phone: o.phone });
    yield A1B.wait(0.5);
  }
  ASK.open(L, o.t || 7);
  let end = 0;
  yield dt => {
    if (!ASK.on) return true;
    if (ASK.pad !== PAD.on || ASK.li !== SUBS.li) ASK.show();
    if (window.ANS !== undefined && ASK.i < 0) ASK.give(Math.min(L.length - 1, typeof ANS === 'function' ? ANS(L) : +ANS || 0));
    if (ASK.i >= 0) {
      if (!end && ASK.rows) ASK.rows.forEach((r, i) => r.classList.toggle(i === ASK.i ? 'sel' : 'off', true));
      return (end += dt) > 0.35;
    }
    /* the time runs only when the question has been asked */ if (!UI.talking) ASK.t -= dt;
    if (ASK.bar) ASK.bar.style.width = (100 * Math.max(0, ASK.t / ASK.T)).toFixed(1) + '%';
    return ASK.t <= 0;
  };
  const i = Math.max(0, ASK.i);
  ASK.shut();
  if (saidAloud(L[i]) && !o.mute) {
    const P = SUBS.show('raghu', L[i]);
    yield A1B.wait(P.dur + 0.15);
  }
  return i;
}
TIDYUP.push(ASK.shut);
HOOK.key.unshift(c => {
  const m = /^(?:Digit|Numpad)([1-4])$/.exec(c);
  return !!m && ASK.on && ASK.give(+m[1] - 1);
});
{
  const f = padPlay;
  padPlay = function () {
    if (ASK.on)
      for (const [i, b] of ASK.pads.entries())
        if (i < ASK.L.length && PAD.hit[b]) {
          ASK.give(i);
          PAD.hit[b] = false;
        }
    f();
  };
}
HOOK.load.push(() => {
  const s = document.createElement('style');
  s.textContent =
    '#ans{left:50%;bottom:216px;transform:translate(-50%,10px);opacity:0;transition:.18s;text-align:center}#ans.on{opacity:1;transform:translate(-50%,0)}#ans .o{display:flex;gap:9px;justify-content:center;align-items:stretch}#ans .o>div{display:flex;gap:9px;align-items:center;background:#0f0d0ae0;border-radius:4px;padding:8px 14px 6px 10px;max-width:300px;text-align:left}#ans b{font-size:17px;line-height:1.22;font-weight:600;color:#fff3d6}#ans.dev b{line-height:1.36}#ans .sel{box-shadow:inset 0 0 0 2px var(--y)}#ans .off{opacity:.35}#ans>i{display:block;height:3px;margin:7px auto 0;width:180px;background:#fff3d62e;border-radius:2px;overflow:hidden}#ans u{display:block;height:100%;background:var(--y)}@media(prefers-reduced-motion:reduce){#ans{transition:none}}';
  document.head.appendChild(s);
  const e = (ASK.el = document.createElement('div'));
  e.id = 'ans';
  e.setAttribute('role', 'status');
  document.getElementById('hud').appendChild(e);
});

/* ============================================================ weather, places, cars ============================================================ */
/* a vehicle put down somewhere, standing */
A1B.put = (v, x, z, yaw) => {
  const y = Math.max(0, groundAt(x, z, 0.5));
  Object.assign(v, { x, z, yaw, y, y0: y, vx: 0, vz: 0, v: 0, w: 0, vy: 0, pitch: 0, roll: 0, gone: 0, stuck: 0 });
  if (!VEHS.includes(v)) VEHS.push(v);
  if (v === PL.on) {
    PL.x = x;
    PL.z = z;
  }
  return v;
};
/* Rani with him at the wheel, at a place of the story */
A1B.rani = (x, z, yaw) => {
  const v = ensureTaxi();
  if (PL.on && PL.on !== v) exitVehicle(true);
  v.ai = 'mine';
  v.hp = Math.max(v.hp, 60);
  A1B.put(v, x, z, yaw);
  if (PL.on !== v) enterVehicle(v);
  PL.x = x;
  PL.z = z;
  CAM.off = 0;
  CAM.snap = true;
  populateReset();
  return v;
};
/* nobody parks where the story needs the kerb; the place is free again afterwards. His own cars wait round the corner and are back when the mission is over */
A1B.clear = (x, z, r, W) => {
  for (let i = VEHS.length - 1; i >= 0; i--) {
    const v = VEHS[i],
      own = v === GAME.taxi || v.ai === 'mine' || v.rec !== undefined || v.owned || v.mine;
    if (v === PL.on || (v.keep && !own)) continue;
    if (hyp(v.x - x, v.z - z) > r + v.S.hl && !(own && W && A1B.off(W, v.x, v.z) < 6)) continue;
    if (own) {
      A1B.aside(v, x, z, r, W);
      continue;
    }
    const q = v.park;
    if (q) {
      q.live = false;
      q.taken = 1;
      (A1B.free = A1B.free || []).push(q);
    }
    VEHS.splice(i, 1);
  }
};
/* to the kerb of another street, never onto the way W that the player is about to take */
A1B.aside = (v, x, z, r, W) => {
  const lane = roadSpot(x, z, 60, 5).e,
    L = (A1B.moved = A1B.moved || []),
    was = L.find(q => q.v === v),
    o = {};
  let b = null,
    best = 1e9;
  for (let i = 0; i < 48; i++) {
    const a = ((i + (i >> 3) * 0.5) / 8) * TAU,
      d = r + 8 + (i >> 3) * 18,
      s = roadSpot(x + Math.sin(a) * d, z + Math.cos(a) * d, 40, 5);
    if (!s.e) continue;
    laneAt(s.e, 1, s.s, Math.max(0, s.e.hw - v.S.hw - 0.15), o);
    const e = hyp(o.x - x, o.z - z),
      k = e + (s.e === lane ? 200 : 0) + (W && A1B.off(W, o.x, o.z) < 7 ? 400 : 0);
    if (e < r + v.S.hl + 1 || k >= best || VEHS.some(w => w !== v && hyp(w.x - o.x, w.z - o.z) < w.S.hl + v.S.hl + 0.5)) continue;
    b = { x: o.x, z: o.z, yaw: Math.atan2(o.dx, o.dz) };
    best = k;
  }
  if (!b) return;
  const o0 = was || (A1B.home || []).find(q => q.v === v) || v;
  if (was) was.to = b;
  else L.push({ v, x: o0.x, z: o0.z, yaw: o0.yaw, to: b });
  A1B.put(v, b.x, b.z, b.yaw);
};
/* after the mission they come back to where he left them: as soon as nobody sees it and the place is free. A car he has used meanwhile stays with him */
HOOK.load.push(() =>
  TIDYUP.push(() => {
    A1B.home = (A1B.home || []).concat(A1B.moved || []);
    A1B.moved = null;
    A1B.homeT = 0;
  }),
);
HOOK.sim.push(dt => {
  const L = A1B.home;
  if (!L || !L.length || GAME.active || (A1B.homeT = (A1B.homeT || 0) - dt) > 0) return;
  A1B.homeT = 0.5;
  A1B.home = L.filter(q => {
    const v = q.v;
    if (!VEHS.includes(v) || v.gone || v === PL.on || hyp(v.x - q.to.x, v.z - q.to.z) > 2) return false;
    if (
      hyp(PL.x - q.x, PL.z - q.z) < 5 ||
      (!GAME.fade && !(unseen(q.x, 0, q.z) && unseen(v.x, 0, v.z))) ||
      VEHS.some(w => w !== v && hyp(w.x - q.x, w.z - q.z) < w.S.hl + v.S.hl)
    )
      return true;
    A1B.put(v, q.x, q.z, q.yaw);
    return false;
  });
});
/* a retry puts his cab to the place of the checkpoint, where in these missions a van or a cart has to stand. It belongs where he had parked it before the mission: A1B.begin(k) first of all in run() */
A1B.begin = k => {
  const t = GAME.taxi;
  if (!t || !VEHS.includes(t)) return;
  if (!k) {
    MIS.x.cab = [t.x, t.z, t.yaw].map(v => +v.toFixed(2));
    return;
  }
  if (PL.on === t) exitVehicle(true);
  const q = MIS.x.cab;
  if (q && hyp(q[0] - t.x, q[1] - t.z) > 3 && !VEHS.some(w => w !== t && hyp(w.x - q[0], w.z - q[1]) < w.S.hl + t.S.hl))
    A1B.put(t, q[0], q[1], q[2]);
};
/* an empty bed: every new cart, three-wheeler and small lorry gets a load by chance, whatever one asks for. What lies on it in a story is a thing of its own */
A1B.bare = v => {
  v.freight = -1;
  v.freightC = undefined;
  return v;
};
A1B.gone = v => {
  if (!v) return;
  v.keep = false;
  v.mind = null;
  v.gone = 1;
  const i = VEHS.indexOf(v);
  if (i >= 0 && v !== PL.on) VEHS.splice(i, 1);
};
TIDYUP.push(() => {
  for (const q of A1B.free || []) q.taken = 0;
  A1B.free = null;
});
/* the way of a car through the lanes as a row of points, [x, z] every four metres or so */
A1B.way = (...P) => {
  const out = [],
    o = {};
  for (let i = 0; i + 1 < P.length; i++) {
    const L = lanePlan(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1]);
    if (!L) {
      out.push(P[i + 1]);
      continue;
    }
    L.forEach((q, k) => {
      const a = k ? 0 : L.s0,
        b = k === L.length - 1 ? L.s1 : q.e.len;
      for (let s = a; s < b; s += 4) {
        laneAt(q.e, q.d, s, 0, o);
        out.push([o.x, o.z, q.e.i]);
      }
    });
  }
  return out;
};
A1B.off = (W, x, z) => {
  let b = 1e9;
  for (const p of W) b = Math.min(b, hyp(p[0] - x, p[1] - z));
  return b;
};
/* where a clock is running nobody should lose to a handcart that happens to be there: carts and cycles on the way ahead turn off before anybody sees them. c = the mission's own bag */
A1B.slow = (c, W, dt) => {
  if ((c.slowT = (c.slowT || 0) - dt) > 0) return;
  c.slowT = 0.8;
  for (let i = VEHS.length - 1; i >= 0; i--) {
    const q = VEHS[i];
    if (q.keep || q === PL.on || (q.type !== 'handcart' && q.type !== 'cycle')) continue;
    const d = hyp(q.x - PL.x, q.z - PL.z);
    if (d < 22 || d > 240 || A1B.off(W, q.x, q.z) > 5 || !unseen(q.x, q.y0 || 0, q.z)) continue;
    if (q.park) q.park.live = false;
    VEHS.splice(i, 1);
  }
};

/* ---------- extras, and a lens that goes close ---------- */
/* somebody who only stands there */
A1B.extra = function (seed, x, z, yaw, o) {
  const p = newPerson(RNG(seed), 0, x, Math.max(0, groundAt(x, z, 0.5)), z, yaw);
  if (o) Object.assign(p.o, o);
  p.o.umb = p.o.prop = null;
  const y = yaw,
    k = seed % 7;
  p.keep = p.hold = p.onWalk = true;
  p.mode = 'keep';
  p.st = 'idle';
  p.hp = 60;
  p.sp = 0;
  p.brain = (q, dt) => {
    if (q.st === 'down' || q.st === 'hit') {
      pedAI(q, dt);
      return;
    }
    q.t2 = (q.t2 || k) + dt;
    q.st = 'idle';
    q.sp = 0;
    q.yaw = dampA(q.yaw, q.turnTo ?? y + 0.28 * Math.sin(q.t2 * 0.37 + k), 3, dt);
  };
  pushOut(p, 0.3);
  PEDS.push(p);
  return p;
};
A1B.drop = L => {
  for (const p of L || []) {
    p.gone = true;
    p.keep = p.hold = false;
    const i = PEDS.indexOf(p);
    if (i >= 0) PEDS.splice(i, 1);
  }
};
/* the lens goes close to something for a few seconds; he stands still meanwhile */
/* he stands (or sits, st) where he is or at a place, and stays there until A1B.up(): both hands belong to the thing before him. MIS.view = where the lens is meanwhile */
A1B.stay = (st = 'idle', x = PL.x, y = PL.y, z = PL.z, yaw = PL.yaw) => {
  if (PL.on) exitVehicle(true);
  PL.vx = PL.vz = 0;
  PL.yv = null;
  PL.x = x;
  PL.y = y;
  PL.z = z;
  PL.yaw = yaw;
  PL.person.at = 0;
  LIFE.pose = A1B.pose = {
    st: st === 'sit' || st === 'idle' || (typeof POSES !== 'undefined' && POSES[st]) ? st : 'idle',
    p: [x, y, z, yaw],
  };
};
A1B.up = () => {
  if (A1B.pose && LIFE.pose === A1B.pose) {
    LIFE.pose = null;
    PL.person.st = 'idle';
    PL.person.clip = undefined;
    PL.yv = null;
  }
  A1B.pose = null;
  A1B.beam = null;
  if (MIS.view) {
    MIS.view = null;
    CAM.snap = true;
  }
};
A1B.peek = function* (p, l, fov, s) {
  A1B.stay();
  MIS.view = () => [p, l, fov];
  yield A1B.wait(s);
  A1B.up();
};
/* the people who live in the garage make room for those of the mission: A1B.crew() and, afterwards, A1B.crew(0) */
A1B.crew = (on = 1) => {
  if (typeof RATHOD === 'undefined') return;
  if (on) RATHOD.cast = A1B.own || (A1B.own = { rustom: 1 });
  else if (RATHOD.cast === A1B.own) RATHOD.cast = null;
};
TIDYUP.push(() => A1B.crew(0));
/* nobody is in two places at once: while his mother or his sister stands in a scene, the flat over the garage does without her */
HOOK.sim.push(() => {
  if (typeof RATHOD === 'undefined' || !RATHOD.family) return;
  const F = A1B.fam || (A1B.fam = {});
  for (const id of ['savita', 'kavya']) {
    let out = 0;
    for (const a of CINE.all)
      if (a.id === id || a.id === id + '2') {
        out = 1;
        break;
      }
    if (out !== (F[id] || 0)) {
      F[id] = out;
      RATHOD.family(id, out ? null : undefined);
    }
  }
});
/* a thing straight into both hands, and out of them */
A1B.take = k => {
  if (PL.item) letGo();
  PL.item = k;
  PL.itemLife = 99;
  PL.weapon = 'fist';
  UI.weapon();
};
A1B.give = () => {
  PL.item = null;
  ITEMS.hold = null;
  PL.weapon = 'fist';
  UI.weapon();
};
/* a sheet with a picture of its own that may change: { m: mesh, g: pen, draw(f) }. glow: light can shine through it; cut: hard edges of its own; soft: stains and paint on something else */
A1B.ink = function (w, h, W, H, o = {}) {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d'),
    t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    patch(
      std(
        Object.assign(
          {
            map: t,
            roughness: 0.86,
            side: THREE.DoubleSide,
            alphaTest: o.cut ? 0.5 : 0,
            transparent: !!o.soft,
            depthWrite: !o.soft,
            polygonOffset: !!o.soft,
            polygonOffsetFactor: -3,
            polygonOffsetUnits: -8,
          },
          o.glow ? { emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.1 } : {},
        ),
      ),
      'setboard',
      {},
    ),
  );
  m.visible = false;
  m.castShadow = !o.glow && !o.soft;
  m.receiveShadow = true;
  m.layers.set(LAYER_DYN);
  scene.add(m);
  return {
    m,
    g,
    t,
    W,
    H,
    draw(f) {
      try {
        g.save();
        f(g, W, H);
        g.restore();
      } catch (e) {
        console.warn('ink', e.message);
      }
      t.needsUpdate = true;
    },
  };
};
/* the picture goes black and comes back without a word on it */
A1B.dark = fn => {
  const b = UI.banner;
  UI.banner = () => {};
  try {
    fadeTo(fn);
  } finally {
    UI.banner = b;
  }
};
/* small noises of these days: clank (iron on stone), creak (an old hinge), pod (a pea pod), hiss (paper that catches fire), squeal (rubber), roll (iron wheels) */
HOOK.load.push(() => {
  const f = SFX,
    OWN = new Set(['clank', 'creak', 'pod', 'hiss', 'squeal', 'roll']);
  SFX = function (k) {
    if (!OWN.has(k)) return f(k);
    const C = AUD.on();
    if (!C || !AUD.nz) return;
    const t = C.currentTime + 0.01,
      B = AUD.bus,
      N = AUD.note,
      air = (fr, q, g, a, d, at) => {
        const s = C.createBufferSource(),
          b = C.createBiquadFilter(),
          e = C.createGain();
        s.buffer = AUD.nz;
        s.loop = true;
        b.type = 'bandpass';
        b.frequency.value = fr;
        b.Q.value = q;
        e.gain.setValueAtTime(0, at);
        e.gain.linearRampToValueAtTime(g, at + a);
        e.gain.exponentialRampToValueAtTime(0.0005, at + a + d);
        s.connect(b);
        b.connect(e);
        e.connect(B);
        s.start(at, fxr());
        s.stop(at + a + d + 0.05);
      };
    if (k === 'clank') {
      for (const [q, g] of [
        [612, 0.1],
        [1490, 0.07],
        [2380, 0.05],
        [3710, 0.03],
      ])
        N('sine', q * (0.96 + fxr() * 0.08), t, 0.002, g, 0.22, 9000, B);
      air(1900, 0.8, 0.34, 0.002, 0.05, t);
      air(300, 1, 0.3, 0.002, 0.1, t + 0.01);
    } else if (k === 'creak')
      for (let i = 0; i < 9; i++) N('sawtooth', 210 + i * 17 + fxr() * 30, t + i * 0.055, 0.008, 0.035, 0.05, 1300, B);
    else if (k === 'pod') {
      air(3400, 1.6, 0.22, 0.001, 0.02, t);
      air(1200, 1.2, 0.12, 0.002, 0.03, t + 0.03);
      for (let i = 0; i < 4; i++) N('sine', 1900 + fxr() * 900, t + 0.12 + i * 0.045, 0.001, 0.035, 0.03, 6000, B);
    } else if (k === 'hiss') {
      air(5200, 0.6, 0.26, 0.04, 0.5, t);
      air(2600, 0.7, 0.14, 0.02, 0.35, t + 0.05);
    } else if (k === 'squeal') {
      N('sawtooth', 880, t, 0.02, 0.05, 0.34, 2600, B);
      N('sawtooth', 1130, t + 0.03, 0.02, 0.035, 0.3, 3000, B);
      air(2400, 3, 0.16, 0.02, 0.36, t);
    } else if (k === 'roll') {
      air(130, 1.2, 0.4, 0.1, 0.9, t);
      for (let i = 0; i < 6; i++) air(900 + fxr() * 700, 2, 0.08, 0.002, 0.04, t + i * 0.14 + fxr() * 0.05);
    }
  };
});
/* a place in the frame of the garage for a mesh: metres along the front, height, metres out to the lane; turned, tilted */
A1B.lay = (m, u, y, v, ry = 0, rx = 0, rz = 0) => {
  m.position.set(...GRJ.p(u, y, v));
  m.rotation.set(rx, GRJ.yaw + ry, rz, 'YXZ');
  m.visible = true;
  return m;
};
/* what mouse, right stick and the keys for walking have done since the last step, in metres: [to the right, up or away] */
A1B.mx = A1B.my = 0;
A1B.hand = (dt, g = 1) => [(A1B.mx * 0.00042 + (IN.mx || 0) * 0.3 * dt) * g, (-A1B.my * 0.00042 + (IN.my || 0) * 0.3 * dt) * g];
/* the lamp he holds: A1B.beam = { p: from, t: to, k: strength, a: angle, c: [r, g, b], f: how far it reaches in the garage }. Outside a car the headlamps are free for it */
{
  let old = null;
  const f = headStep;
  headStep = function () {
    f();
    const B = A1B.beam,
      L = headSpot;
    if (!L || !L.visible) return;
    if (!B) {
      if (old) {
        L.angle = old[0];
        L.penumbra = old[1];
        L.distance = old[2];
        L.color.copy(old[3]);
        old = null;
      }
      return;
    }
    if (!old) old = [L.angle, L.penumbra, L.distance, L.color.clone()];
    L.position.set(...B.p);
    L.target.position.set(...B.t);
    L.target.updateMatrixWorld();
    L.angle = B.a ?? 0.2;
    L.penumbra = 0.75;
    L.distance = 12;
    L.color.setRGB(...(B.c || [1, 0.88, 0.68]));
    L.intensity = B.k ?? 7;
  };
}
if (typeof lampStep === 'function') {
  const f = lampStep;
  lampStep = function (dt) {
    f(dt);
    const B = A1B.beam,
      U = RG.r && RG.r.mat && RG.r.mat.uniforms;
    if (!B || !U || !U.uFl) return;
    const [a, b] = rtL(B.t[0], B.t[2]);
    U.uFl.value[0].set(a - RTR.u, B.t[1] - CURB + 0.16, b, B.f ?? 0.15);
    U.uFc.value[0].setRGB(...(B.c || [1, 0.88, 0.68]));
  };
}
/* whoever pulls a handcart is the one who steers it */
{
  const f = drawDriver;
  drawDriver = function (v, q) {
    const me = v === PL.on && v.S.pose === 'pull';
    if (me && (!v.hd || v.hd.o !== HERO)) {
      v.hd0 = v.hd;
      const c = (v.hd = newPerson(RNG(5), 'cabbie', 0, 0, 0, 0));
      c.o = HERO;
      c.pull = v;
    } else if (!me && v.hd && v.hd.o === HERO && v.S.pose === 'pull') v.hd = v.hd0 || null;
    return f(v, q);
  };
}

/* ============================================================ paper, paint and small things ============================================================ */
/* one card of 1024 x 1024 for everything that is lettered in these missions. [x, y, w, h] */
A1B.cell = {
  mark: [0, 0, 512, 384],
  lobo: [512, 0, 512, 190],
  queue: [512, 190, 512, 194],
  order: [0, 384, 300, 424],
  annex: [300, 384, 300, 424],
  slipW: [600, 384, 212, 214],
  slipY: [812, 384, 212, 214],
  meter: [600, 598, 212, 210],
  box: [812, 598, 212, 210],
  dust: [0, 808, 640, 216],
  cap: [640, 808, 384, 100],
  hire: [640, 908, 384, 116],
};
A1B.draw = function (g) {
  const T = (t, x, y, f, c, al = 'center', w) => {
      g.font = f;
      g.fillStyle = c;
      g.textAlign = al;
      g.textBaseline = 'alphabetic';
      w ? g.fillText(t, x, y, w) : g.fillText(t, x, y);
    },
    H = s => `700 ${s}px "Khand"`,
    B = (s, w = 700) => `${w} ${s}px "Baloo 2"`,
    Y = s => `400 ${s}px "Yatra One"`,
    M = s => `700 ${s}px "Courier New",Courier,monospace`,
    HA = (s, b) => `${b ? 700 : 400} ${s}px "Kalam","Baloo 2",cursive`,
    R = RNG(606),
    P = CASEBOARD.pen,
    C = A1B.cell;
  const at = (k, f) => {
    const [x, y, w, h] = C[k];
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    g.translate(x, y);
    f(w, h);
    g.restore();
  };
  g.clearRect(0, 0, 1024, 1024);
  /* a blue cross in a ring and a number, brushed on a wall by a man in a hurry. Eleven of them */
  for (let i = 0; i < 11; i++) {
    g.save();
    g.translate((i % 4) * 128 + 64, ((i / 4) | 0) * 128 + 64);
    g.rotate(R.r(-0.16, 0.16));
    g.lineCap = 'round';
    for (let k = 0; k < 9; k++) {
      g.strokeStyle = `rgba(66,128,226,${R.r(0.35, 0.75).toFixed(2)})`;
      g.lineWidth = R.r(3, 8);
      const a = R.r(-3, 3),
        r = 45 + R.r(-3, 3);
      g.beginPath();
      g.ellipse(a, R.r(-3, 3), r, r * 0.94, 0, R() * 6, R() * 6 + 4.6);
      g.stroke();
    }
    for (const s of [-1, 1])
      for (let k = 0; k < 4; k++) {
        g.strokeStyle = `rgba(66,128,226,${R.r(0.4, 0.8).toFixed(2)})`;
        g.lineWidth = R.r(4, 8);
        g.beginPath();
        g.moveTo(-26 + R.r(-2, 2), -26 * s + R.r(-2, 2));
        g.lineTo(26 + R.r(-2, 2), 26 * s + R.r(-2, 2));
        g.stroke();
      }
    T(String(i + 1), 40, 56, H(36), 'rgba(60,120,216,.95)');
    g.restore();
  }
  /* the twelfth square: what the towing firm sticks on a thing */ {
    g.save();
    g.translate(384, 256);
    g.fillStyle = '#f2c51e';
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = '#1a1815';
    for (let i = -1; i < 9; i++) {
      g.beginPath();
      g.moveTo(i * 18, 0);
      g.lineTo(i * 18 + 9, 0);
      g.lineTo(i * 18 - 3, 12);
      g.lineTo(i * 18 - 12, 12);
      g.fill();
      g.beginPath();
      g.moveTo(i * 18, 116);
      g.lineTo(i * 18 + 9, 116);
      g.lineTo(i * 18 - 3, 128);
      g.lineTo(i * 18 - 12, 128);
      g.fill();
    }
    T('उचलली', 64, 46, B(28), '#1a1815');
    T('TOWED', 64, 80, H(42), '#b3241c');
    T('NO OWNER', 64, 106, H(24), '#1a1815');
    g.restore();
  }
  at('lobo', (w, h) => {
    g.fillStyle = '#f0b92c';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#b3241c';
    g.fillRect(0, 0, w, 14);
    g.fillRect(0, h - 14, w, 14);
    for (const [x, y, s, c] of [
      [46, 60, 17, '#b3241c'],
      [w - 48, 130, 19, '#1f5f9a'],
      [58, 140, 12, '#1f5f9a'],
      [w - 60, 52, 12, '#b3241c'],
    ]) {
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU;
        g.fillStyle = c;
        g.beginPath();
        g.ellipse(x + Math.cos(a) * s, y + Math.sin(a) * s, s * 0.8, s * 0.5, a, 0, TAU);
        g.fill();
      }
      g.fillStyle = '#fff1b8';
      g.beginPath();
      g.arc(x, y, s * 0.45, 0, TAU);
      g.fill();
    }
    T('LOBO COPY', w / 2, 112, H(104), '#7a1512');
    T('कॉपी · टायपिंग · स्टँप', w / 2, 160, B(34), '#3a2408');
  });
  at('queue', (w, h) => {
    g.fillStyle = '#1f5f9a';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#f0b92c';
    g.lineWidth = 7;
    g.strokeRect(12, 12, w - 24, h - 24);
    T('आम्ही तुमच्या रांगेत येतो', w / 2, 78, Y(37), '#fff1c8', 'center', w - 60);
    T('WE COME TO YOUR QUEUE', w / 2, 128, H(43), '#fff1c8');
    T('₹2', w / 2, 172, H(40), '#f0b92c');
  });
  const sheet = (w, h, col) => {
      g.fillStyle = col;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 300; i++) {
        g.fillStyle = R.b(0.5) ? 'rgba(90,60,20,.05)' : 'rgba(255,255,255,.08)';
        g.fillRect(R() * w, R() * h, R.r(2, 9), 1);
      }
    },
    lines = (t, x, y, w, lh, f, c) => {
      g.font = f;
      let l = '';
      for (const q of t.split(' ')) {
        if (l && g.measureText(l + ' ' + q).width > w) {
          T(l, x, y, f, c, 'left');
          y += lh;
          l = q;
        } else l = l ? l + ' ' + q : q;
      }
      T(l, x, y, f, c, 'left');
      return y + lh;
    };
  at('order', (w, h) => {
    sheet(w, h, '#efeadb');
    T('आदेश · ORDER', w / 2, 52, H(40), '#1c1a16');
    T('City Estates Office, Ward C', w / 2, 76, B(17), '#4a463e');
    g.fillStyle = '#1c1a16';
    g.fillRect(20, 86, w - 40, 2);
    let y = 118;
    y = lines('Demolition of the structure known as “Rathod Motors”.', 22, y, w - 44, 23, M(17), '#1c1a16') + 10;
    y = lines('The owner, S. Rathod, was heard in person on the 11th of this month.', 22, y, w - 44, 23, M(17), '#1c1a16') + 10;
    lines('He consents.', 22, y, w - 44, 23, M(17), '#1c1a16');
    P.sign(g, 120, h - 42, 1.35);
  });
  at('annex', (w, h) => {
    sheet(w, h, '#e4e3dd');
    g.fillStyle = '#17171a';
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(70, 0);
    g.lineTo(0, 46);
    g.fill();
    g.fillStyle = 'rgba(30,30,34,.22)';
    g.fillRect(w - 24, 0, 9, h);
    T('ANNEXURE B', w / 2 + 14, 52, M(26), '#1d1d20');
    T('Structures recorded in error', w / 2 + 8, 78, B(18, 500), '#1d1d20');
    g.fillStyle = '#1d1d20';
    g.fillRect(22, 90, w - 60, 2);
    let y = 124;
    [
      'Room 9, Meher Mansion, Chandan Lane',
      'Room 3, Meher Mansion, Chandan Lane',
      'Stall 22, Chandan Lane market',
      'Shed 2, Chandan Lane',
    ].forEach((t, i) => {
      T(i + 1 + '.', 20, y, M(17), '#1d1d20', 'left');
      y = lines(t, 48, y, w - 92, 21, M(16), '#1d1d20') + 11;
    });
    T('5.', 20, y, M(17), '#1d1d20', 'left');
    lines('Workshop, Dhobi Talao', 48, y, w - 92, 21, M(16), '#1d1d20');
    T('pending', 150, y + 36, HA(34, 1), '#5b2f8a');
  });
  const slip = (w, h, col) => {
    sheet(w, h, col);
    T('RATHOD MOTORS', w / 2, 28, Y(22), '#7a1f1a');
    T('No. 1190', w - 14, 48, H(17), '#4a463e', 'right');
    g.fillStyle = '#7a1f1a';
    g.fillRect(12, 54, w - 24, 1.5);
    for (let i = 0; i < 4; i++) {
      g.fillStyle = '#23407c';
      g.fillRect(16, 84 + i * 30, w * [0.55, 0.7, 0.4, 0.62][i], 3);
    }
  };
  at('slipW', (w, h) => slip(w, h, '#f3eee0'));
  at('slipY', (w, h) => slip(w, h, '#eed987'));
  /* the back of a meter slip: two hair lines where one was drawn */
  at('meter', (w, h) => {
    sheet(w, h, '#e9e2cf');
    T('₹ 148', 18, 34, H(30), 'rgba(40,34,26,.6)', 'left');
    g.strokeStyle = '#5b2f8a';
    g.lineCap = 'round';
    for (const d of [0, 6]) {
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(22, 118 + d);
      g.bezierCurveTo(70, 80 + d, 104, 158 + d, 148, 112 + d);
      g.bezierCurveTo(168, 92 + d, 182, 106 + d, 194, 100 + d);
      g.stroke();
    }
  });
  at('box', (w, h) => {
    g.fillStyle = '#efe9d8';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#1c1a16';
    g.lineWidth = 5;
    g.strokeRect(9, 9, w - 18, h - 18);
    T('वॉर्ड सी', w / 2, 58, B(38), '#1c1a16');
    T('WARD C', w / 2, 108, H(54), '#1c1a16');
    T('1962 – 1998', w / 2, 146, H(34), '#1c1a16');
    T('/ 40', w / 2 + 28, 190, HA(34, 1), '#5b2f8a');
  });
  /* a finger in the dust of a bonnet: the paint shines through where it went */
  at('dust', (w, h) => {
    T('1,20,00,000', w / 2, 146, HA(118, 1), 'rgba(12,14,18,.80)', 'center', w - 30);
  });
  at('cap', (w, h) => {
    g.fillStyle = '#e8a317';
    g.fillRect(0, 0, w, h);
    T('BHAIRAV 80', w / 2, 72, H(70), '#1a1815');
  });
  at('hire', (w, h) => {
    g.fillStyle = '#1c1a16';
    g.fillRect(0, 0, w, h);
    T('भाड्याने मिळेल · ON HIRE', w / 2, 52, B(28), '#e8a317', 'center', w - 24);
    T('DAGDU', w / 2, 98, H(44), '#f2ead2');
  });
};
/* k = the cell, or a mark by its number. deep: painted on what is behind it, so nothing but the paint is seen */
A1B.sheet = function (k, w, h, o = {}) {
  let [x, y, a, b] = A1B.cell[typeof k === 'number' ? 'mark' : k];
  if (typeof k === 'number') {
    x = (k % 4) * 128;
    y = ((k / 4) | 0) * 128;
    a = b = 128;
  }
  const g = new THREE.PlaneGeometry(w, h),
    u = g.attributes.uv;
  for (let i = 0; i < u.count; i++) u.setXY(i, (x + 1.5 + u.getX(i) * (a - 3)) / 1024, 1 - (y + 1.5 + (1 - u.getY(i)) * (b - 3)) / 1024);
  const m = new THREE.Mesh(g, o.road ? A1B.roadMat : o.deep ? A1B.inkMat : A1B.paperMat);
  m.visible = false;
  m.castShadow = !o.deep;
  m.receiveShadow = true;
  scene.add(m);
  return m;
};
HOOK.load.push(() => {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const g = c.getContext('2d');
  try {
    A1B.draw(g);
  } catch (e) {
    console.warn('act 1 sheets', e.message);
  }
  const t = (A1B.tex = new THREE.CanvasTexture(c));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  A1B.paperMat = patch(std({ map: t, roughness: 0.86, side: THREE.DoubleSide }), 'setboard', {});
  const paint = {
    map: t,
    roughness: 0.8,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -8,
  };
  A1B.inkMat = patch(std(paint), 'setboard', {});
  /* the men who mark houses use the paint of the road: it throws light back, so a cross is seen from a cab at night */ A1B.roadMat = patch(
    std(Object.assign({ emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.42 }, paint)),
    'setboard',
    {},
  );
  /* his hand has a typeface of its own that comes a little later than the rest */ if (typeof handFont === 'function')
    handFont(() => {
      try {
        A1B.draw(g);
        t.needsUpdate = true;
      } catch (e) {
        console.warn('act 1 sheets', e.message);
      }
      CASEBOARD.fresh();
    });
});

/* ---------- loose sheets: they flutter, settle, lie about for a while. A1B.throw(x, y, z, how many, wind [x, z]) ---------- */
const SHEETS = { N: 40, L: [], m: null };
HOOK.load.push(() => {
  const g = new THREE.PlaneGeometry(0.21, 0.297, 1, 3),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, 0.018 * Math.cos(p.getY(i) * 9));
  g.computeVertexNormals();
  const m = (SHEETS.m = new THREE.InstancedMesh(
    g,
    patch(std({ color: 0xece8dc, roughness: 0.9, side: THREE.DoubleSide }), 'setboard', {}),
    SHEETS.N,
  ));
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  m.frustumCulled = false;
  m.castShadow = true;
  m.count = 0;
  m.visible = false;
  m.layers.set(LAYER_DYN);
  scene.add(m);
});
A1B.throw = (x, y, z, n = 1, w = [0, 0]) => {
  for (let i = 0; i < n; i++) {
    if (SHEETS.L.length >= SHEETS.N) SHEETS.L.shift();
    SHEETS.L.push({
      x,
      y,
      z,
      vx: w[0] * (0.5 + fxr() * 0.5) + (fxr() - 0.5) * 1.4,
      vy: 1.2 + fxr() * 1.4,
      vz: w[1] * (0.5 + fxr() * 0.5) + (fxr() - 0.5) * 1.4,
      a: fxr() * 6,
      b: fxr() * 6,
      c: fxr() * 6,
      w: 3 + fxr() * 4,
      t: 0,
    });
  }
};
{
  const M = new M4(),
    E = new THREE.Euler(),
    Q_ = new THREE.Quaternion(),
    P = new V3(),
    S1 = new V3(1, 1, 1);
  HOOK.draw.push(dt => {
    const m = SHEETS.m,
      L = SHEETS.L;
    if (!m) return;
    if (!L.length) {
      if (m.visible) {
        m.visible = false;
        m.count = 0;
      }
      return;
    }
    let n = 0;
    for (let i = L.length - 1; i >= 0; i--) {
      const q = L[i];
      q.t += dt;
      if (q.t > 26) {
        L.splice(i, 1);
        continue;
      }
      const g = Math.max(0, groundAt(q.x, q.z, q.y + 0.3)) + 0.012;
      if (q.y > g + 0.002) {
        const k = Math.exp(-1.6 * dt);
        q.vx *= k;
        q.vz *= k;
        q.vy = Math.max(-0.85, q.vy - 5.5 * dt);
        q.x += (q.vx + Math.sin(q.t * q.w) * 0.45) * dt;
        q.z += (q.vz + Math.cos(q.t * q.w * 0.8) * 0.45) * dt;
        q.y = Math.max(g, q.y + q.vy * dt);
        q.a += dt * q.w * 0.6;
        q.b = Math.sin(q.t * q.w) * 0.7;
      } else {
        q.b = damp(q.b, 0, 9, dt);
        q.fl = 1;
      }
      E.set(-PI / 2 + q.b * 0.8, q.a, q.b * 0.5, 'YXZ');
      M.compose(P.set(q.x, q.y, q.z), Q_.setFromEuler(E), S1);
      m.setMatrixAt(n++, M);
    }
    m.count = n;
    m.visible = n > 0;
    m.instanceMatrix.needsUpdate = true;
  });
}

/* ---------- things in the hand ---------- */
HOOK.load.push(() => {
  /* the right hand is where the work is: g('work', { at: () => [x, y, z] }) */
  CINE.pose.work = {
    d: 1e3,
    in: 0.5,
    pre: (c, k, q) => {
      CINE.fing(c, 'R', 'grip', 0.8 * k);
      bendF((q.bend ?? 0.22) * k);
    },
    post: (c, k, q) => {
      const p = q.at();
      reach(c, 'R', p[0], p[1], p[2], -0.7, -1, -0.1, k, true);
    },
  };
  const pl = K.plain,
    mt = K.metal,
    turned = (g, a, f) => {
      g.push();
      g.mtx(new M4().makeRotationX(a));
      f();
      g.mtx(null);
      g.pop();
    };
  Object.assign(CINE.prop, {
    /* a black umbrella, folded, its strap buttoned: hangs from the hand like a stick */
    umb: {
      pose: 'low',
      hang: 1,
      g(g) {
        g.mat(K.cotton ?? pl, 0x15161a, 0.85);
        g.lathe(
          0,
          0,
          [
            [0.004, -0.66],
            [0.013, -0.6],
            [0.026, -0.4],
            [0.03, -0.16],
            [0.017, -0.12],
          ],
          11,
        );
        g.mat(mt, 0xb9bdc0, 0.3, 0.85);
        g.tube(
          [
            [0, -0.74, 0],
            [0, -0.66, 0],
          ],
          0.004,
          6,
        );
        g.mat(pl, 0x3a2a1c, 0.4);
        g.tube(
          [
            [0, -0.12, 0],
            [0, 0.0, 0],
            [0.012, 0.035, 0],
            [0.045, 0.045, 0],
            [0.062, 0.02, 0],
            [0.06, -0.012, 0],
          ],
          0.0085,
          7,
        );
        g.mat(pl, 0x23252b, 0.7);
        g.lathe(
          0,
          0,
          [
            [0.0305, -0.3],
            [0.0315, -0.285],
            [0.03, -0.27],
          ],
          11,
        );
      },
    },
    /* the same one open, over the head of whoever holds it */
    umbO: {
      pose: 'glass',
      up: 1,
      g(g) {
        g.mat(mt, 0xb9bdc0, 0.3, 0.85);
        g.tube(
          [
            [0, -0.12, 0],
            [0, 0.86, 0],
          ],
          0.005,
          6,
        );
        g.mat(pl, 0x3a2a1c, 0.4);
        g.tube(
          [
            [0, -0.02, 0],
            [0, -0.14, 0],
            [0.014, -0.18, 0],
            [0.045, -0.185, 0],
            [0.058, -0.155, 0],
          ],
          0.0085,
          7,
        );
        const n = 8,
          P = [
            [0.02, 0.9],
            [0.24, 0.85],
            [0.42, 0.74],
            [0.52, 0.6],
          ];
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU,
            b = ((i + 1) / n) * TAU,
            m = (a + b) / 2;
          for (let k = 0; k < 3; k++)
            for (const s of [0, 1]) {
              const q = ([r, y], t, d) => [Math.sin(t) * r, y - d - s * 0.002, Math.cos(t) * r],
                u = [q(P[k], a, 0), q(P[k], b, 0), q(P[k + 1], b, 0), q(P[k + 1], a, 0)],
                c = q([(P[k][0] + P[k + 1][0]) / 2, (P[k][1] + P[k + 1][1]) / 2], m, 0.012 * (k + 1));
              g.mat(K.cotton ?? pl, 0x1b1c21, 0.8);
              for (let e = 0; e < 4; e++) {
                const f = u[e],
                  h = u[(e + 1) % 4];
                s ? g.quad(h, f, c, c) : g.quad(f, h, c, c);
              }
            }
          g.mat(mt, 0x9a9da0, 0.4, 0.8);
          g.tube(
            [
              [0, 0.6, 0],
              [Math.sin(a) * 0.3, 0.795, Math.cos(a) * 0.3],
              [Math.sin(a) * 0.52, 0.598, Math.cos(a) * 0.52],
            ],
            0.0022,
            3,
          );
        }
      },
    },
    /* a hand counter as conductors use it: a chromed can, a thumb lever, four figures behind glass */
    counter: {
      pose: 'chest',
      palm: 1,
      g(g) {
        turned(g, PI / 2, () => {
          g.mat(mt, 0xc6cacd, 0.2, 0.95);
          g.lathe(
            0,
            0,
            [
              [0.001, -0.01],
              [0.021, -0.01],
              [0.0225, -0.007],
              [0.0225, 0.008],
              [0.021, 0.011],
              [0.001, 0.011],
            ],
            18,
          );
          g.mat(pl, 0x0e0f11, 0.3);
          g.disc(0, 0.0113, 0, 0.0165, 16);
        });
        g.mat(pl, 0xf1efe6, 0.4, 0, 0.08);
        for (let i = 0; i < 4; i++) g.box(-0.0135 + i * 0.0068, -0.004, 0.0114, -0.0077 + i * 0.0068, 0.004, 0.0119);
        g.mat(mt, 0x9fa4a8, 0.3, 0.9);
        g.box(-0.006, 0.021, -0.004, 0.006, 0.032, 0.004);
        g.box(-0.009, 0.031, -0.005, 0.009, 0.034, 0.005);
        g.tube(
          Array.from({ length: 9 }, (_, i) => [-0.022 - 0.012 + Math.cos((i / 8) * TAU) * 0.012, Math.sin((i / 8) * TAU) * 0.012, 0]),
          0.0016,
          4,
        );
      },
    },
    /* green, a golden ring, an old-fashioned nib */
    pen: {
      pose: 'chest',
      palm: 1,
      g(g) {
        g.push();
        g.mtx(new M4().makeRotationZ(0.7));
        g.mat(pl, 0x1f5a43, 0.18);
        g.lathe(
          0,
          0,
          [
            [0.001, -0.072],
            [0.0052, -0.07],
            [0.006, -0.02],
            [0.0062, 0.03],
            [0.0045, 0.048],
          ],
          10,
        );
        g.mat(mt, 0xd9b35a, 0.22, 0.95);
        g.lathe(
          0,
          0,
          [
            [0.0064, -0.002],
            [0.0067, 0.0],
            [0.0064, 0.003],
          ],
          10,
        );
        g.box(-0.001, -0.066, 0.006, 0.001, -0.03, 0.0078);
        g.lathe(
          0,
          0,
          [
            [0.0042, 0.048],
            [0.0026, 0.058],
            [0.0003, 0.07],
          ],
          6,
        );
        g.mtx(null);
        g.pop();
      },
    },
    /* a telephone on a short stick, turned towards the world */
    rig: {
      pose: 'glass',
      up: 1,
      g(g) {
        g.mat(pl, 0x17181b, 0.5);
        g.tube(
          [
            [0, -0.14, 0],
            [0, 0.16, 0],
          ],
          0.011,
          7,
        );
        g.box(-0.02, 0.15, -0.012, 0.02, 0.18, 0.012);
        g.mat(pl, 0x15171a, 0.25);
        g.box(-0.08, 0.18, -0.005, 0.08, 0.256, 0.005);
        g.mat(pl, 0x9fc4e8, 0.2, 0, 0.35);
        g.box(-0.074, 0.184, -0.0062, 0.074, 0.252, -0.005);
        g.mat(pl, 0xfff4d8, 0.2, 0, 1);
        g.box(-0.066, 0.232, 0.005, -0.052, 0.246, 0.0064);
      },
    },
  });
});
/* round steel spectacles for a head that has none: rims, bridge, and the wires to the ears */
{
  const f = defineThings;
  defineThings = function () {
    f();
    thing('specs', HEADO, 26, g => {
      if (g.dl > 1) return;
      g.st('steel', 0xaeb2b5, 0.3, 1);
      const n = g.dl ? 9 : 16,
        Y = 0.101,
        Z = 0.112;
      for (const s of [-1, 1]) {
        const P = [];
        for (let i = 0; i <= n; i++) {
          const a = (i / n) * TAU;
          P.push([
            s * 0.0325 + Math.cos(a) * 0.0212,
            Y + Math.sin(a) * 0.0192,
            Z - 0.1 * Math.pow(Math.abs(s * 0.0325 + Math.cos(a) * 0.0212), 1.6),
          ]);
        }
        g.tube(P, 0.0011, 4);
        g.tube(
          [
            [s * 0.0535, Y + 0.005, Z - 0.01],
            [s * 0.07, Y + 0.006, Z - 0.03],
            [s * 0.0765, Y + 0.004, 0.02],
            [s * 0.076, Y - 0.012, 0.004],
          ],
          0.0011,
          4,
        );
      }
      g.tube(
        [
          [-0.0118, Y + 0.004, Z - 0.001],
          [0, Y + 0.01, Z + 0.002],
          [0.0118, Y + 0.004, Z - 0.001],
        ],
        0.0011,
        4,
      );
    });
  };
}

/* ============================================================ the people of these five days ============================================================ */
HOOK.load.push(() => {
  const S = srgb,
    SR = (a, b, f) =>
      HUM.by.saree
        ? [
            ['saree_skirt', S(a), S(b), f],
            ['saree_pallu', S(a), S(b), f],
          ]
        : [];
  const add = (id, C) => {
    if (!CAST[id]) CAST[id] = C;
  };
  /* a clerk who has signed too much. His name is found by the player, not told */
  add('kelkar', {
    name: ['The quiet man', 'चुप आदमी', 'शांत माणूस'],
    full: ['G. Kelkar', 'जी. केलकर', 'जी. केळकर'],
    col: '#c9bfe6',
    f0: 126,
    rate: 4.2,
    tract: 0.99,
    grit: 0.15,
    talk: 'talk1',
    listen: 'listen',
    idle: 'wait',
    pace: 0.85,
    seed: 301,
    wear: () => ({
      ty: 'office',
      head: FACE('h_a09'),
      k: 'm',
      skin: S('#9a6644'),
      shirt: S('#d9d6c8'),
      pant: S('#4a4a44'),
      size: 0.95,
      age: 0.72,
      fat: -0.6,
      g: [['specs', null, null, 0, true]],
    }),
  });
  /* copies everything for two rupees and forgets it for three */
  add('rita', {
    name: ['Rita Lobo', 'रीटा लोबो', 'रिटा लोबो'],
    col: '#ffb35c',
    f0: 226,
    rate: 6.8,
    tract: 1.17,
    grit: 0.1,
    talk: 'ftalk1',
    listen: 'flisten',
    idle: 'fidle1',
    pace: 1.45,
    seed: 303,
    wear: () => ({
      ty: 'tee',
      head: FACE('h_fx4'),
      k: 'f',
      skin: S('#a8714c'),
      shirt: S('#d3402c'),
      pant: S('#2f4a68'),
      size: 0.92,
      fat: -0.2,
      g: [],
    }),
  });
  add('philomena', {
    name: ['Philomena Lobo', 'फ़िलोमेना लोबो', 'फिलोमेना लोबो'],
    col: '#f4b9c4',
    f0: 188,
    rate: 4.6,
    tract: 1.09,
    grit: 0.35,
    talk: 'ftalk2',
    listen: 'flisten',
    idle: 'fwait',
    pace: 0.6,
    seed: 305,
    wear: () => ({
      ty: 'kurti',
      head: FACE('h_fx6'),
      k: 'f',
      skin: S('#9a6644'),
      shirt: S('#7a5a86'),
      pant: S('#d8cdb8'),
      size: 0.88,
      age: 0.78,
      fat: 0.3,
      step: 0.74,
      g: [['specs', null, null, 0, true]],
    }),
  });
  /* pulls handcarts, and has done so since before the flyover */
  add('gawde', {
    name: ['Tukaram Gawde', 'तुकाराम गावड़े', 'तुकाराम गावडे'],
    col: '#d8c08a',
    f0: 118,
    rate: 4.3,
    tract: 0.98,
    grit: 0.6,
    talk: 'talk2',
    listen: 'listen',
    idle: 'wait',
    pace: 1.0,
    seed: 307,
    wear: () => ({
      ty: HUM.by.ganji !== undefined ? 'ganji' : 'uncle',
      head: FACE('h_wood'),
      k: 'm',
      skin: S('#6d432a'),
      shirt: S('#e6e0cf'),
      pant: S('#6a6a5a'),
      size: 0.94,
      age: 0.7,
      fat: -0.1,
      g: [
        ['towel', S('#b02a20'), S('#efe6d8'), 'gamcha'],
        ['topi', S('#f2efe6')],
      ],
    }),
  });
  add('sir', {
    name: ['Kulkarni Sir', 'कुलकर्णी सर', 'कुलकर्णी सर'],
    col: '#bcd0e6',
    f0: 122,
    rate: 4.4,
    tract: 0.98,
    grit: 0.4,
    talk: 'talk1',
    listen: 'listen',
    idle: 'wait',
    pace: 0.75,
    seed: 309,
    wear: () => ({
      ty: 'uncle',
      head: FACE('h_a15') || FACE('h_mx3'),
      k: 'm',
      skin: S('#a06a45'),
      shirt: S('#cfd6da'),
      pant: S('#5a5248'),
      size: 0.93,
      age: 0.95,
      fat: -0.3,
      g: [['specs', null, null, 0, true]],
    }),
  });
  /* drives the digger, and has a stomach that keeps better time than the office */
  add('dagdu', {
    name: ['Dagdu', 'दगडू', 'दगडू'],
    col: '#f0c860',
    f0: 106,
    rate: 4.6,
    tract: 0.94,
    grit: 0.5,
    talk: 'talk2',
    listen: 'idle2',
    idle: 'wait',
    pace: 0.9,
    seed: 311,
    wear: () => ({
      ty: 'shop',
      head: FACE('h_mx5'),
      k: 'm',
      skin: S('#7d4d31'),
      shirt: S('#5f7a4a'),
      pant: S('#3a3f4a'),
      size: 1.02,
      age: 0.3,
      fat: 0.8,
      g: [['towel', S('#e8a317'), S('#2a2622'), 'gamcha']],
    }),
  });
  add('shinde', {
    name: ['Constable Shinde', 'हवलदार शिंदे', 'हवालदार शिंदे'],
    col: '#d2c49a',
    f0: 114,
    rate: 4.7,
    tract: 0.97,
    grit: 0.3,
    talk: 'talk1',
    listen: 'listen',
    idle: 'wait',
    pace: 1.0,
    seed: 313,
    wear: () => ({
      ty: 'police',
      head: FACE('h_pol'),
      k: 'm',
      skin: S('#845236'),
      shirt: S('#a88a55'),
      pant: S('#a88a55'),
      size: 0.98,
      age: 0.4,
      fat: 0.5,
      g: [],
    }),
  });
  /* the friendliest man in the whole story, and he has not come for the roof */
  add('sarin', {
    name: ['Mr Sarin', 'सरीन साहब', 'सरीन साहेब'],
    full: ['N. Sarin', 'एन. सरीन', 'एन. सरीन'],
    col: '#f0d9b0',
    f0: 118,
    rate: 5.4,
    tract: 1,
    talk: 'talk1',
    listen: 'listen',
    idle: 'idle1',
    pace: 1.05,
    seed: 315,
    wear: () => ({
      ty: 'office',
      head: FACE('h_biz') || FACE('h_a15'),
      k: 'm',
      skin: S('#b27b54'),
      shirt: S('#e9eef2'),
      pant: S('#2b3242'),
      size: 1.0,
      age: 0.25,
      fat: 0.1,
      g: [],
    }),
  });
  add('bai', {
    name: ['Lady with bags', 'थैलों वाली महिला', 'पिशव्यांवाली बाई'],
    col: '#f2b8d8',
    f0: 204,
    rate: 5.8,
    tract: 1.13,
    grit: 0.1,
    talk: 'ftalk2',
    listen: 'flisten',
    idle: 'fidle1',
    pace: 1.35,
    seed: 317,
    wear: () => ({
      ty: HUM.by.saree ? 'saree' : 'salwar',
      head: FACE('h_fx3'),
      k: 'f',
      skin: S('#a06a45'),
      shirt: S('#2f7a6a'),
      tunic: S('#2f7a6a'),
      pant: S('#e0b040'),
      size: 0.92,
      age: 0.3,
      fat: 0.3,
      g: [...SR('#2f7a6a', '#e0b040', 'check'), ['shopbag', null, null, 0, true]],
    }),
  });
  add('bouncer1', {
    name: ['Man from the site', 'साइट का आदमी', 'साइटवरचा माणूस'],
    col: '#ff8a78',
    f0: 98,
    rate: 4.9,
    tract: 0.93,
    grit: 0.5,
    talk: 'talk3',
    listen: 'idle2',
    idle: 'idle2',
    pace: 1.2,
    seed: 319,
    wear: () => ({
      ty: 'mouche',
      head: FACE('h_mx6'),
      k: 'm',
      skin: S('#8f5b3b'),
      shirt: S('#22252b'),
      pant: S('#33363c'),
      size: 1.04,
      fat: 0.4,
      g: [],
    }),
  });
  add('bouncer2', {
    name: ['Man from the site', 'साइट का आदमी', 'साइटवरचा माणूस'],
    col: '#ff8a78',
    f0: 104,
    rate: 5.1,
    tract: 0.95,
    grit: 0.4,
    talk: 'talk2',
    listen: 'idle1',
    idle: 'wait',
    pace: 1.2,
    seed: 321,
    wear: () => ({
      ty: 'shop',
      head: FACE('h_mx4'),
      k: 'm',
      skin: S('#7d4d31'),
      shirt: S('#22252b'),
      pant: S('#33363c'),
      size: 1.02,
      fat: 0.2,
      g: [],
    }),
  });
  add('worker', {
    name: ['Day labourer', 'दिहाड़ी मज़दूर', 'रोजंदारी मजूर'],
    col: '#d9c79a',
    f0: 132,
    rate: 5.2,
    tract: 1,
    grit: 0.3,
    talk: 'talk2',
    listen: 'listen',
    idle: 'wait',
    pace: 1.1,
    seed: 323,
    wear: () => ({
      ty: HUM.by.ganji !== undefined ? 'ganji' : 'youth',
      head: FACE('h_wood'),
      k: 'm',
      skin: S('#6d432a'),
      shirt: S('#cfc7b2'),
      pant: S('#4a4f58'),
      size: 0.97,
      fat: -0.3,
      g: [['towel', S('#2f5a8a'), S('#efe6d8'), 'gamcha']],
    }),
  });
  add('worker2', {
    name: ['Day labourer', 'दिहाड़ी मज़दूर', 'रोजंदारी मजूर'],
    col: '#d9c79a',
    f0: 146,
    rate: 5.6,
    tract: 1.02,
    grit: 0.2,
    talk: 'talk3',
    listen: 'listen',
    idle: 'look',
    pace: 1.2,
    seed: 325,
    wear: () => ({
      ty: 'youth',
      head: FACE('h_a17'),
      k: 'm',
      skin: S('#7d4d31'),
      shirt: S('#8a5a3a'),
      pant: S('#3d4250'),
      size: 0.96,
      fat: -0.4,
      g: [],
    }),
  });
  add('neighbour', {
    name: ['Neighbour', 'पड़ोसी', 'शेजारी'],
    col: '#cfe0c0',
    f0: 140,
    rate: 5.3,
    tract: 1,
    talk: 'talk2',
    listen: 'listen',
    idle: 'wait',
    pace: 1.2,
    seed: 327,
    wear: () => ({
      ty: 'uncle',
      head: FACE('h_mx1'),
      k: 'm',
      skin: S('#97633f'),
      shirt: S('#7f9a8a'),
      pant: S('#4a4638'),
      size: 0.98,
      age: 0.3,
      fat: 0.5,
      g: [],
    }),
  });
  /* the calm voice at the cold store. Who he is, is told later */
  add('storeman', {
    name: ['An old voice', 'एक बूढ़ी आवाज़', 'एक म्हातारा आवाज'],
    col: '#c9b27a',
    f0: 92,
    rate: 4.0,
    tract: 0.94,
    grit: 0.6,
    talk: 'talk1',
    listen: 'listen',
    idle: 'wait',
    pace: 0.8,
    seed: 209,
    wear: () =>
      CAST.sultan
        ? CAST.sultan.wear()
        : { ty: 'kurta', k: 'm', skin: S('#97633f'), shirt: S('#e6dfcd'), pant: S('#e6dfcd'), size: 1, age: 0.8, g: [] },
  });
});

/* ============================================================ evidence: what can be known, and who can say so. Never fewer than two who have nothing to do with each other ============================================================ */
HOOK.load.push(() => {
  const L3 = (e, h, m) => [e, h, m],
    P = (id, m, n, t, src) => {
      if (!CANON.PROOF[id]) CANON.PROOF[id] = { m, n, t, src };
    };
  P(
    'pen',
    'M06',
    L3('The pen with two tongues', 'दो ज़बान वाली क़लम', 'दोन जिभांचं पेन'),
    L3(
      'The clerk who signed the notice drives past our doors at night and counts them. His pen writes every stroke twice.',
      'जिस बाबू ने नोटिस पर दस्तख़त किए, वो रात को हमारे दरवाज़े गिनता फिरता है। उसकी क़लम हर लकीर दो बार खींचती है।',
      'ज्या कारकुनाने नोटिशीवर सही केली, तो रात्री आमची दारं मोजत फिरतो. त्याचं पेन प्रत्येक रेघ दोनदा ओढतं.',
    ),
    ['pen', 'chintu'],
  );
  P(
    'annex',
    'M07',
    L3('Annexure B', 'परिशिष्ट बी', 'परिशिष्ट ब'),
    L3(
      'A list of houses “recorded in error”: the crossed out addresses from the ledger, and as the last one our workshop. Pending.',
      '“ग़लती से दर्ज” मकानों की लिस्ट: बही के कटे हुए पते, और आख़िर में अपना गैरेज। बाक़ी है।',
      '“चुकून नोंदवलेल्या” घरांची यादी: वहीतले खोडलेले पत्ते, आणि शेवटी आपलं गॅरेज. प्रलंबित.',
    ),
    ['copy', 'rita', 'gawde'],
  );
  P(
    'heard',
    'M08',
    L3('Heard in person', 'ख़ुद हाज़िर हुए', 'स्वतः हजर होते'),
    L3(
      'The order says my father was heard on the 11th and agreed. On the 11th we carried him to the fire.',
      'आदेश कहता है, मेरे बाबा को 11 तारीख़ को सुना गया और वो राज़ी थे। 11 को हमने उन्हें अग्नि दी थी।',
      'आदेशात म्हटलंय, माझ्या बाबांचं म्हणणं 11 तारखेला ऐकलं आणि ते राजी होते. 11 ला आम्ही त्यांना अग्नी दिला.',
    ),
    ['order', 'card', 'constable'],
  );
  P(
    'copies',
    'M09',
    L3('Everything twice', 'सब कुछ दो बार', 'सगळं दोनदा'),
    L3(
      'He wrote every slip twice. On the yellow copy stands who sleeps in the house. Hardly anybody ever asked him why.',
      'हर पर्ची वो दो बार लिखते थे। पीली कॉपी पर लिखा है, उस घर में कौन-कौन सोता है। किसी ने कभी पूछा नहीं कि क्यों।',
      'प्रत्येक चिठ्ठी ते दोनदा लिहायचे. पिवळ्या प्रतीवर लिहिलंय, त्या घरात कोण कोण झोपतं. का, हे कोणी कधी विचारलंच नाही.',
    ),
    ['slips', 'sir'],
  );
  P(
    'offer',
    'M10',
    L3('One crore and twenty lakh', 'एक करोड़ बीस लाख', 'एक कोटी वीस लाख'),
    L3(
      'Surya Cityworks offers a fortune for a roof that leaks, and insists on the old ledger.',
      'सूर्या सिटीवर्क्स टपकती छत के लिए ख़ज़ाना दे रही है, और पुरानी बही पर अड़ी है।',
      'सूर्या सिटीवर्क्स गळक्या छपरासाठी खजिना देतेय, आणि जुन्या वहीवर अडून बसलीय.',
    ),
    ['sarin', 'letter', 'kavya'],
  );
  P(
    'archive',
    'M10',
    L3('Forty boxes', 'चालीस बक्से', 'चाळीस खोकी'),
    L3(
      'The old records of Ward C were to be pulped in a single night. They were not.',
      'वार्ड सी के पुराने रिकॉर्ड एक ही रात में गलाए जाने वाले थे। गले नहीं।',
      'वॉर्ड सी चं जुनं रेकॉर्ड एका रात्रीत लगद्यात जाणार होतं. गेलं नाही.',
    ),
    ['boxes', 'imran'],
  );
  P(
    'rent',
    'M10',
    L3('Sixty years of rent', 'साठ साल का किराया', 'साठ वर्षांचं भाडं'),
    L3(
      'Philomena Lobo has a stamped receipt for every month in a house that, on paper, was never built.',
      'फ़िलोमेना लोबो के पास उस मकान की हर महीने की मुहर लगी रसीद है, जो काग़ज़ पर कभी बना ही नहीं।',
      'जे घर कागदावर कधी बांधलंच गेलं नाही, त्याची दर महिन्याची शिक्का मारलेली पावती फिलोमेना लोबोंकडे आहे.',
    ),
    ['receipts', 'philomena'],
  );
});
