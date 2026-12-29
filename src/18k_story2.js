/* ============================================================
   18i  ACT TWO: whose city is it? The union's chawl, and three tools the new missions share:
        bars under the objective, people who can see you, and a driver in the traffic who knows where he is going
   ============================================================ */
/* ---------- new faces, new things in the hand, new small poses. Before 18k builds its props, so this must run first ---------- */
HOOK.load.push(() => {
  const S = (c, b, f) => [
      ['saree_skirt', srgb(c), srgb(b), f],
      ['saree_pallu', srgb(c), srgb(b), f],
    ],
    sr = () => (HUM.by.saree ? 'saree' : 'kurti');
  Object.assign(CAST, {
    kaku: {
      name: ['Kaku', 'काकू', 'काकू'],
      col: '#f2b8d8',
      f0: 206,
      rate: 4.4,
      tract: 1.1,
      talk: 'ftalk2',
      listen: 'flisten',
      idle: 'fwait',
      pace: 0.7,
      seed: 81,
      wear: () => ({
        ty: sr(),
        k: 'f',
        head: FACE('h_fx6'),
        skin: srgb('#a06a45'),
        shirt: srgb('#8fa8bf'),
        tunic: srgb('#e6e2d6'),
        pant: srgb('#8f9aa6'),
        size: 0.89,
        age: 0.9,
        fat: 0.4,
        step: 0.72,
        g: HUM.by.saree ? S('#efeae0', '#6a7f8f', 'check') : [],
      }),
    },
    dattu: {
      name: ['Dattu Baba', 'दत्तू बाबा', 'दत्तू बाबा'],
      col: '#c9d3a0',
      f0: 132,
      rate: 4.3,
      tract: 0.99,
      grit: 0.55,
      talk: 'talk2',
      listen: 'listen',
      idle: 'wait',
      pace: 0.8,
      seed: 77,
      wear: () => ({
        ty: 'uncle',
        k: 'm',
        head: FACE('h_mx3'),
        skin: srgb('#7d4d31'),
        shirt: srgb('#6a6a5a'),
        pant: srgb('#23283a'),
        size: 0.92,
        age: 0.95,
        fat: -0.2,
        beard: 1,
        g: [['towel', srgb('#7a5a3a'), srgb('#c9b48a'), 'gamcha']],
      }),
    },
    tiger: {
      name: ['Tiger', 'टायगर', 'टायगर'],
      col: '#ffa07a',
      f0: 164,
      rate: 6.4,
      tract: 1.02,
      grit: 0.2,
      talk: 'talk3',
      listen: 'idle2',
      idle: 'idle2',
      pace: 1.2,
      seed: 83,
      wear: () => ({
        ty: 'longhair',
        k: 'm',
        head: FACE('h_mx6'),
        skin: srgb('#a06a45'),
        shirt: srgb('#23252b'),
        pant: srgb('#3d5270'),
        size: 0.97,
        fat: -0.35,
        g: [],
      }),
    },
    mate: {
      name: ['Watchman', 'वॉचमन', 'वॉचमन'],
      col: '#c3c9a0',
      f0: 112,
      rate: 4.8,
      tract: 0.97,
      talk: 'talk2',
      listen: 'listen',
      idle: 'wait',
      pace: 1.0,
      seed: 85,
      wear: () => ({
        ty: 'youth',
        k: 'm',
        head: FACE('h_mx5') || FACE('h_wood'),
        skin: srgb('#7d4d31'),
        shirt: srgb('#5a6a7a'),
        pant: srgb('#23283a'),
        size: 1.0,
        fat: 0.3,
        g: [],
      }),
    },
    maushi: {
      name: ['Maushi', 'मौशी', 'मावशी'],
      col: '#7fd0a0',
      f0: 188,
      rate: 5.6,
      tract: 1.09,
      grit: 0.25,
      talk: 'ftalk2',
      listen: 'flisten',
      idle: 'fidle1',
      pace: 1.1,
      seed: 87,
      wear: () => ({
        ty: sr(),
        k: 'f',
        head: FACE('h_fx2'),
        skin: srgb('#8f5b3b'),
        shirt: srgb('#1f7a4a'),
        tunic: srgb('#1f7a4a'),
        pant: srgb('#d8b02a'),
        size: 0.93,
        age: 0.4,
        fat: 0.6,
        g: HUM.by.saree
          ? [
              ['nauvari', srgb('#1f7a4a'), srgb('#d8b02a'), 'check'],
              ['saree_pallu', srgb('#1f7a4a'), srgb('#d8b02a'), 'check'],
              ['calf_f'],
              ['gajra'],
              ['bindi', srgb('#b0142a')],
            ]
          : [],
      }),
    },
  });
  const pl = K.plain,
    mt = K.metal;
  Object.assign(CINE.prop, {
    torch: {
      pose: 'torch',
      up: 1,
      g(g) {
        g.push();
        g.mtx(new M4().makeRotationX(PI / 2));
        g.mat(mt, 0x9aa2a6, 0.3, 0.8);
        g.lathe(
          0,
          0,
          [
            [0.001, -0.1],
            [0.016, -0.1],
            [0.016, 0.05],
            [0.026, 0.075],
            [0.027, 0.1],
            [0.024, 0.1],
          ],
          12,
        );
        g.mat(pl, 0xfff0c4, 0.2, 0, 1);
        g.disc(0, 0.098, 0, 0.024, 12);
        g.mtx(null);
        g.pop();
      },
    },
    flask: {
      pose: 'low',
      hang: 1,
      g(g) {
        g.mat(K.plastic ?? pl, 0x9c2a24, 0.35);
        g.lathe(
          0,
          0,
          [
            [0.001, -0.3],
            [0.044, -0.3],
            [0.047, -0.28],
            [0.047, -0.1],
            [0.036, -0.075],
          ],
          16,
        );
        g.mat(mt, 0xc9cdd0, 0.3, 0.8);
        g.lathe(
          0,
          0,
          [
            [0.0475, -0.285],
            [0.0485, -0.27],
            [0.0475, -0.255],
          ],
          16,
        );
        g.mat(K.plastic ?? pl, 0xe9e2cf, 0.35);
        g.lathe(
          0,
          0,
          [
            [0.037, -0.078],
            [0.036, -0.03],
            [0.03, -0.018],
            [0.001, -0.016],
          ],
          14,
        );
        g.mat(K.plastic ?? pl, 0x2a2622, 0.4);
        g.tube(
          [
            [0.045, -0.24, 0],
            [0.075, -0.22, 0],
            [0.078, -0.12, 0],
            [0.046, -0.1, 0],
          ],
          0.007,
          6,
        );
      },
    },
  });
  Object.assign(CINE.pose, {
    torch: {
      pre: (c, k, q) => CINE.fing(c, q.side, 'grip', 1),
      post: (c, k, q) => reach(c, q.side, q.side === 'L' ? 0.2 : -0.2, 1.08, 0.36, q.side === 'L' ? 0.8 : -0.8, -1, -0.1, 1),
    },
    doze: {
      d: 1e3,
      in: 1.4,
      out: 0.5,
      pre: (c, k, q) => {
        adj(3, 1, 0, 0, 0.12 * k);
        adj(4, 1, 0, 0, 0.2 * k);
        adj(5, 1, 0, 0, (0.38 + 0.03 * Math.sin(q.t * 1.1)) * k);
      },
    },
    eat: {
      d: 1e3,
      in: 0.4,
      pre: (c, k) => adj(5, 1, 0, 0, 0.1 * k),
      post: (c, k, q) => {
        const u = q.t % 3.4,
          s = smooth(0.9, 1.5, u) * (1 - smooth(2.0, 2.6, u));
        reach(c, 'R', lerp(-0.12, -0.045, s), lerp(1.12, 1.5, s) - (c.st === 'sit' ? 0.4 : 0), lerp(0.3, 0.16, s), -0.8, -0.8, 0, k);
        reach(c, 'L', 0.1, 1.08 - (c.st === 'sit' ? 0.4 : 0), 0.3, 0.8, -0.8, 0, k);
      },
    },
  });
});

/* ---------- Sagar Niwas: the blue chawl at the end of the lane, the railway behind it, the sea in front. The union meets on its first-floor gallery ---------- */
const niwas = () =>
  niwas.v ||
  (niwas.v = (() => {
    let k = -1,
      m = 1e9;
    for (let i = 0; i < MAP.nb; i++) {
      if (MAP.bs[i] !== 3 || MAP.bf[i] < 3) continue;
      const d = hyp(MAP.bx[i] + 534.9, MAP.bz[i] + 1686.5);
      if (d < m) {
        m = d;
        k = i;
      }
    }
    const b = bInfo(k),
      x = b.x + (Math.sin(b.yaw) * b.d) / 2,
      z = b.z + (Math.cos(b.yaw) * b.d) / 2,
      F = spotAt(x, z, b.yaw),
      y = n => CURB - 0.01 + b.gh + (n - 1) * b.fh;
    /* F(l, a): metres along the front (left when you look out of the house), metres out from the wall */ return {
      b,
      x,
      z,
      yaw: b.yaw,
      F,
      y,
      w: b.w,
      gal: (l, n = 1, a = 0.46) => [...F(l, a), y(n)],
    };
  })());
/* somebody of the cast on the first gallery, l metres along it */
const upstairs = (S, id, l, n = 1) => {
  const N = niwas(),
    [x, z, y] = N.gal(l, n);
  if (id === 'raghu') {
    const a = S.A.raghu || S.hero();
    a.put(x, z, N.yaw, y);
    return a;
  }
  return S.cast(id, x, z, N.yaw, y);
};

/* ---------- bars under the objective: how well you hear him, how much he suspects. MIS.bar([k, words, hot], ...), nothing puts them away ---------- */
MIS.bar = function (...L) {
  const e = MIS.be;
  if (!e) return;
  L = L.filter(Boolean);
  e.classList.toggle('on', L.length > 0);
  if (!L.length) {
    MIS.bn = -1;
    return;
  }
  if (MIS.bn !== L.length) {
    MIS.bn = L.length;
    e.innerHTML = L.map(() => '<div><span></span><i><u></u></i></div>').join('');
    MIS.bq = [...e.querySelectorAll('div')].map(d => [d.querySelector('span'), d.querySelector('u')]);
  }
  L.forEach(([k, t, hot], i) => {
    const [s, u] = MIS.bq[i];
    t = Array.isArray(t) ? t[{ hi: 1, mr: 2 }[typeof uiLang === 'function' ? uiLang() : 'en'] || 0] || t[0] : t;
    if (s._t !== t) s.textContent = s._t = t;
    const w = Math.round(sat(k) * 100);
    if (u._w !== w) {
      u._w = w;
      u.style.width = w + '%';
      u.style.background = hot ? (k > 0.66 ? '#ff5b45' : k > 0.33 ? '#ff9f3c' : '#ffd23c') : '#8fe0a4';
    }
  });
  if ((MIS.bt = (MIS.bt || 0) + 1) % 20 === 1 && UI.el.obj) e.style.top = UI.el.obj.offsetTop + (UI.el.obj.offsetHeight || 40) + 8 + 'px';
};
HOOK.load.push(() => {
  const s = document.createElement('style');
  s.textContent =
    '#mbar{left:20px;top:64px;display:grid;gap:5px;opacity:0;transition:opacity .25s}#mbar.on{opacity:1}#mbar div{display:grid;grid-template-columns:148px 170px;gap:10px;align-items:center;background:#14110dc8;padding:5px 14px 4px 13px}#mbar span{font-size:14px;font-weight:700;color:#fff3d6;white-space:nowrap}#mbar i{display:block;height:7px;background:#fff3d626;border-radius:4px;overflow:hidden}#mbar u{display:block;height:100%;width:0;border-radius:4px;transition:width .12s linear}';
  document.head.appendChild(s);
  const e = (MIS.be = document.createElement('div'));
  e.id = 'mbar';
  e.setAttribute('role', 'status');
  document.getElementById('hud').appendChild(e);
  {
    const f = rockyAI;
    rockyAI = function (v, dt) {
      v.mind ? v.mind(v, dt) : f(v, dt);
    };
  }
  /* a driver with a plan takes the next street of his plan, not a random one */ if (typeof turnInto === 'function') {
    const f = turnInto;
    turnInto = function (v, c, r) {
      f(v, c, r);
      if (v.plan && !v.goal) keepPlan(v);
    };
  }
  {
    const f = failMission;
    failMission = function (w) {
      f(w);
      MIS.sweep();
    };
  }
  {
    const f = stepStory;
    stepStory = function (dt, kick) {
      const a = GAME.active;
      f(dt, kick);
      if (a && a.run && !GAME.active) MIS.sweep();
    };
  }
});

/* whatever a mission has put into the world goes when it is over: won, lost, arrested in the middle of it, or left for another job. TIDYUP: what each of them has to say to that */
const TIDYUP = [];
MIS.sweep = function () {
  MIS.bar();
  MIS.torch = null;
  MIS.acts = null;
  if (MIS.run0 !== undefined) {
    DAY.run = MIS.run0;
    MIS.run0 = undefined;
  }
  if (MIS.qt) {
    MIS.qt = 0;
    GAME.noHeat = false;
  }
  for (const f of TIDYUP)
    try {
      f();
    } catch (e) {
      console.warn('sweep', e.message);
    }
  /* cars do not vanish before your eyes: they are ordinary traffic from now on, and go when nobody is near */ for (const v of VEHS)
    if (v.prop || v.grey) {
      v.prop = 0;
      v.keep = false;
      v.mind = v.plan = v.goal = null;
      v.mine = v.job = 0;
      v.noEnter = false;
      if (v !== PL.on && v.ai === 'rocky') v.ai = 'dyn';
    }
};
/* a chase, a race, a storm: for as long as it lasts nobody phones the police about how you drive */ MIS.quiet = () => {
  MIS.qt = 1;
  GAME.noHeat = true;
};
/* the hands of the clock are held by the mission: 'at eight he comes' has to be true on the clock beside the map as well */
MIS.day = h => {
  if (MIS.run0 === undefined) MIS.run0 = DAY.run;
  DAY.run = false;
  DAY.h = h;
};
/* taken up again from a checkpoint at another time of day: back to the hour of the story */ MIS.hour = h => {
  if (Math.abs(((DAY.h - h + 36) % 24) - 12) > 1.5) setHour(h);
};
/* ---------- being seen. from: an actor or a person; far metres, half = half the angle he takes in. 0 = no, 1 = right under his nose ---------- */
const eyeOf = a => (a instanceof Actor ? a.eye() : [a.x, a.y + 1.62, a.z]);
function sees(a, far, half) {
  const e = eyeOf(a),
    b = a instanceof Actor ? a.b : a,
    dx = PL.x - e[0],
    dz = PL.z - e[2],
    d = hyp(dx, dz);
  if (d > far) return 0;
  const turn = Math.abs(wrapA(Math.atan2(dx, dz) - b.yaw - (b.hv || 0) * 0.8));
  /* close by he notices you out of the corner of his eye */ if (d > 0.9 && turn > half + sat((3.2 - d) / 3.2) * 1.6) return 0;
  if (CINE.blocked(e[0], e[1], e[2], PL.x, PL.y + (PL.low ? 0.85 : 1.42), PL.z, PL.on)) return 0;
  return sat(1.18 - d / far) * (PL.low ? 0.6 : 1);
}
/* one more man on the promenade: standing still beside others, nobody looks at you twice */
const inCrowd = () =>
  !PL.on && (PL.sp || 0) < 0.4 && PEDS.some(p => !p.cine && !p.foe && p.st !== 'down' && hyp(p.x - PL.x, p.z - PL.z) < 1.7);

/* ---------- the way through the lanes, as the traffic drives it: [{ e, d }, ...] ---------- */
/* a street one can stop in: not the few metres inside a crossing, which the drivers of 14h_traffic pass over in one go */ const openLane =
  e => e.cls < 5 && e.len > 14 && !(typeof CL !== 'undefined' && CL.inn && CL.inn[e.i]);
function lanePlan(x0, z0, x1, z1, o = {}) {
  const A = nearestEdge(x0, z0, 80, o.from || openLane),
    B = nearestEdge(x1, z1, 80, o.to || openLane);
  if (!A || !B) return null;
  const at = {},
    key = q => q.e.i * 2 + (q.d > 0 ? 0 : 1),
    W = [1, 1.05, 1.15, 1.4, 1.9, 1.1, 1];
  /* round streets that are closed today, if there is a way round */ const shut = typeof TR !== 'undefined' && TR.closed;
  let d = 1;
  if (A.e.two && o.yaw !== undefined) {
    edgeAt(A.e, A.s, at);
    d = Math.sin(o.yaw) * at.dx + Math.cos(o.yaw) * at.dz >= 0 ? 1 : -1;
  }
  const from = new Map(),
    H = [[0, { e: A.e, d }, null]];
  let first = true;
  while (H.length) {
    let k = 0;
    for (let i = 1; i < H.length; i++) if (H[i][0] < H[k][0]) k = i;
    const [g, q, p] = H[k];
    H[k] = H[H.length - 1];
    H.pop();
    const K = key(q);
    if (from.has(K)) continue;
    from.set(K, p);
    if (q.e === B.e && !(first && (d > 0 ? B.s < A.s : B.s > A.s))) {
      const L = [q];
      let f = p;
      while (f) {
        L.unshift(f);
        f = from.get(key(f));
      }
      L.s0 = d > 0 ? A.s : A.e.len - A.s;
      L.s1 = q.d > 0 ? B.s : B.e.len - B.s;
      return L;
    }
    first = false;
    for (const n of OUT[q.d > 0 ? q.e.b : q.e.a])
      if (n.e !== q.e && !from.has(key(n))) H.push([g + n.e.len * W[n.e.cls] * (shut && shut.has(n.e.i) ? 9 : 1), n, q]);
  }
  return null;
}
function keepPlan(v) {
  const P = v.plan;
  let i = -1;
  for (let k = v.pi || 0; k < P.length; k++)
    if (P[k].e === v.e && P[k].d === v.d) {
      i = k;
      break;
    }
  if (i < 0) {
    /* pushed off his way: a new plan from here */ const q = P[P.length - 1],
      o = edgeAt(q.e, q.d > 0 ? P.s1 : q.e.len - P.s1, {}),
      n = lanePlan(v.x, v.z, o.x, o.z, { yaw: v.yaw, from: e => e === v.e, to: e => e === q.e });
    if (n) {
      v.plan = n;
      i = 0;
    } else return;
  }
  v.pi = i;
  const n = v.plan[i + 1];
  if (n) {
    v.nx = n;
    v.tx = undefined;
    v.sT = 0;
    planTurn(v);
  }
}
/* puts a car into the traffic with a plan, or takes a standing one along */
function sendCar(v, plan, o = {}) {
  const q = plan[0];
  if (!v) {
    v = putOnLane(o.type || 'sedan', q.e, q.d, nLanes(q.e) - 1, clamp(plan.s0, 3, q.e.len - 3));
    VEHS.push(v);
  } else {
    v.ai = 'lane';
    v.e = q.e;
    v.d = q.d;
    v.k = nLanes(q.e) - 1;
    const a = laneAt(q.e, q.d, clamp(plan.s0, 0, q.e.len), 0, {});
    v.s = plan.s0;
    v.off = (v.x - a.x) * a.dz - (v.z - a.z) * a.dx;
    v.aOff = v.off;
    v.tOff = laneOff(q.e, v.k);
    v.cu = -1;
    v.v = 0;
    v.vx = v.vz = 0;
    v.want = undefined;
    v.lT = 0;
  }
  Object.assign(v, { plan, pi: 0, keep: true, gone: 0, hold_: 0, stuck: 0, noEnter: true, there: false }, o.v);
  /* the same goal a taxi has when you ride in it (15h_rides): it keeps to its way across every crossing, finds a new one if it is pushed off, and draws in at the end */ const l =
    plan[plan.length - 1];
  if (typeof cabAI === 'function')
    v.goal = { e: l.e, d: l.d, s: clamp(plan.s1, 6, Math.max(6, l.e.len - 4)), x: 0, z: 0, plan: plan.slice(1), there: false };
  v.nx = plan[1] || nextLane(q.e, q.d);
  v.tx = undefined;
  v.sT = 0;
  planTurn(v);
  return v;
}
/* the last `rest` metres of a way: { P, at(back) } with at = a place on it, back metres behind its new beginning */
function cutPlan(P, rest) {
  let i = P.length - 1,
    a = P.s1;
  while (i > 0 && a < rest) a += P[--i].e.len;
  let s = i ? Math.max(0, a - rest) : Math.max(P.s0, a - rest);
  if (s < 52 && P[i].e.len > 70) s = 52;
  const n = P.slice(i);
  n.s0 = s;
  n.s1 = P.s1;
  n.back = m => {
    let k = i,
      u = s - m;
    while (u < 3 && k > 0) u += P[--k].e.len;
    const q = P[k],
      o = laneAt(q.e, q.d, clamp(u, 3, q.e.len - 3), laneOff(q.e, nLanes(q.e) - 1), {});
    return { x: o.x, z: o.z, yaw: Math.atan2(o.dx, o.dz) };
  };
  return n;
}
/* he draws in to the kerb at the end of his plan; true once he stands */
function arrive_(v) {
  const P = v.plan;
  if (v.ai !== 'lane') return v.there;
  if (v.goal) {
    const G = v.goal;
    if (v.e === G.e && v.d === G.d && G.s - v.s < 26 && G.plan && !G.plan.length) v.tOff = v.e.hw - 1.15;
    if (G.there) {
      v.hold_ = 99;
      if (v.v < 0.15) {
        v.ai = 'parked';
        v.plan = v.goal = null;
        v.there = true;
        v.vx = v.vz = v.v = 0;
      }
    }
    return v.there;
  }
  const q = P[P.length - 1];
  if (v.e !== q.e || v.d !== q.d) return false;
  const left = P.s1 - v.s;
  if (left < 26) {
    v.tOff = v.e.hw - 1.15;
    v.fac = Math.min(v.fac, 0.42);
  }
  if (left < 0.8) {
    v.hold_ = 99;
    if (v.v < 0.15) {
      v.ai = 'parked';
      v.plan = null;
      v.there = true;
      v.vx = v.vz = v.v = 0;
    }
  }
  return v.there;
}

/* the picture goes dark, the hands of the clock move on */
function* turnPage(f, a, b) {
  let done = false;
  fadeTo(
    () => {
      f();
      done = true;
    },
    a,
    b,
  );
  let t = 9;
  yield dt => (t -= dt) < 0 || (done && !GAME.fade);
}
/* past the end of a bend, but his driver still holds the wheel over: into the new street with him */
const roundIt = v => {
  const c = v.cv;
  if (v.ai !== 'lane' || !(v.cu > 0.85) || !c || !c.ok) return;
  const o = laneAt(c.n.e, c.n.d, c.s1, 0, {});
  if ((v.x - o.x) * o.dx + (v.z - o.z) * o.dz > 0.3) turnInto(v, c);
};
/* the lights are kind to a car of the story: its side gets its turn as it comes up to them (14h_traffic does the same for an ambulance), so that nobody follows it through ten red phases */
const greenFor = v => {
  const a = v.ctl;
  if (a && a.J && v.ai === 'lane' && !(v.bk >= 0) && v.e.len - v.s < 95 && (a.J.sir < TR.t || a.J.sph === a.ph)) {
    a.J.sir = TR.t + 1.2;
    a.J.sph = a.ph;
  }
};
/* a car of the story that cannot get on. What stands around it goes as soon as nobody looks, and after half a minute in any case */
function unjam(v, c, dt) {
  roundIt(v);
  if (typeof TR !== 'undefined') greenFor(v);
  c.jam = Math.abs(v.v) < 0.5 && !(v.hold_ > 0) ? (c.jam || 0) + dt : 0;
  if (c.jam < 11) return;
  const all = c.jam > 28;
  if (all) c.jam = 3;
  for (let i = VEHS.length - 1; i >= 0; i--) {
    const q = VEHS[i];
    if (q === v || q.keep || q === PL.on || q === GAME.taxi || hyp(q.x - v.x, q.z - v.z) > 15 || (!all && !unseen(q.x, q.y0, q.z)))
      continue;
    if (q.park) q.park.live = false;
    VEHS.splice(i, 1);
  }
  for (const p of PEDS)
    if (!p.keep && !p.cine && hyp(p.x - v.x - Math.sin(v.yaw) * 4, p.z - v.z - Math.cos(v.yaw) * 4) < 3.2 && (all || unseen(p.x, p.y, p.z)))
      p.gone = true;
}

/* ============================================================ 6  THE TAIL ============================================================ */
const GREY = () => ({
  type: 'sedan',
  v: { grey: 1, paint: srgb('#7d848c'), driver: CAST.vicky.wear().shirt, nerve: 0.12, fac: 1.22, load: 0.2 },
});
const ballard = () => {
    const D = DABBA()[2];
    return D;
  },
  seaKerb = (x, z) => {
    const q = nearestEdge(x, z, 80, e => e.cls === 0 && MAP.names[e.name] === 'Marine Drive' && seaSide(e.p[0], e.p[1]));
    const o = laneAt(q.e, 1, q.s, q.e.hw - 1.15, {});
    return { x: o.x, z: o.z, yaw: Math.atan2(o.dx, o.dz), e: q.e, s: q.s };
  };
SCN.m6_open = {
  /* the evening after: the paper is out, and nobody at the paper is smiling */
  place(S, c) {
    const { s, w } = paperKerb(),
      v = (S.v = PL.on);
    if (v) {
      exitVehicle(true);
      S.park(v, s.x, s.z, s.yaw);
    }
    S.sky({ h: Math.max(17.7, Math.min(18.4, DAY.h > 17 && DAY.h < 19 ? DAY.h : 17.9)), rain: 0, cover: 0.35 });
    const F = (S.F = spotAt(w[0], w[1], w[2]));
    S.set(...F(2, -0.2), 5);
    const r = S.hero(...F(0.95, 0.3), 0),
      m = S.cast('meera', ...F(2.15, -0.3), 0),
      e = S.cast('editor', ...F(3.35, -0.15), 0);
    e.hold('R', 'paper');
    r.turn(m);
    m.turn(F(2.1, 0.8));
    e.turn(m);
    S.side = 1;
  },
  *run(S) {
    const r = S.A.raghu,
      m = S.A.meera,
      e = S.A.editor,
      F = S.F;
    S.other = q => (q === m ? S.with || r : m);
    S.cut(
      S.wide(atH(F(5.4, 3.0), 1.62), atH(F(1.9, -0.2), 1.3), {
        p2: atH(F(4.7, 3.1), 1.55),
        d: 7,
        fov: 40,
        see: [r, m, e],
        name: 'page one',
      }),
    );
    S.card();
    yield 1.5;
    yield* S.say(
      'editor',
      [
        'Page one. Six crews, one handwriting. Today the advertisement is on page nine.',
        'पहला पन्ना। छह टोलियाँ, एक लिखावट। आज इश्तहार नौवें पन्ने पर है।',
        'पहिलं पान. सहा टोळ्या, एक अक्षर. आज जाहिरात नवव्या पानावर आहे.',
      ],
      { to: 'meera', k: 'close' },
    );
    S.with = e;
    yield* S.say(
      'meera',
      [
        'Eleven telephone calls since morning. Every one of them polite. That is how you know the money is real.',
        'सुबह से ग्यारह फ़ोन। सब के सब बड़ी तमीज़ से। इसी से पता चलता है कि पैसा असली है।',
        'सकाळपासून अकरा फोन. सगळे अगदी नम्र. यावरूनच कळतं, पैसा खरा आहे.',
      ],
      { to: 'editor', k: 'over' },
    );
    S.with = r;
    m.turn(r);
    e.turn(r);
    yield* S.say(
      'raghu',
      [
        'The man who writes that seven. I know him. Vicky. We shared Rani for six years. I had the day, he had the night.',
        'जो ये सात लिखता है, उसे मैं जानता हूँ। विकी। छह साल रानी को हमने बाँटा है। दिन मेरा, रात उसकी।',
        'जो हा सात लिहितो, त्याला मी ओळखतो. विकी. सहा वर्षं आम्ही राणी वाटून घेतली. दिवस माझा, रात्र त्याची.',
      ],
      { to: 'meera', k: 'close' },
    );
    yield* S.say('meera', ['And then?', 'और फिर?', 'आणि मग?'], { to: 'raghu', k: 'over' });
    yield* S.say('raghu', ['Then he bought a tie.', 'फिर उसने टाई ख़रीद ली।', 'मग त्याने टाय विकत घेतला.'], {
      to: 'meera',
      k: 'close',
      g: 'shrug',
      gap: 0.5,
    });
    yield* S.say(
      'meera',
      [
        'Every evening he leaves Ballard Estate in a grey car. I must know where he goes. He has seen my face in the paper. But who ever looks at a taxi?',
        'हर शाम वो बैलार्ड इस्टेट से स्लेटी गाड़ी में निकलता है। मुझे जानना है कहाँ जाता है। मेरा चेहरा वो अख़बार में देख चुका है। पर टैक्सी को कौन देखता है?',
        'रोज संध्याकाळी तो बॅलार्ड इस्टेटहून राखाडी गाडीतून निघतो. तो कुठे जातो ते मला कळायला हवं. माझा चेहरा त्याने पेपरात बघितलाय. पण टॅक्सीकडे कोण बघतं?',
      ],
      { to: 'raghu', k: 'over' },
    );
    yield* S.say(
      'raghu',
      ['Nobody, madam. It is our whole talent.', 'कोई नहीं, मैडम। यही तो हमारा हुनर है।', 'कोणीच नाही, मॅडम. हेच तर आमचं कौशल्य आहे.'],
      { to: 'meera', k: 'close', g: 'wobble', gap: 0.5 },
    );
  },
  end(S, c) {
    const { s } = paperKerb(),
      v = S.v && VEHS.includes(S.v) && !S.v.S.craft ? S.v : ensureTaxi();
    if (!PL.on) {
      S.park(v, s.x, s.z, s.yaw);
      if (v === GAME.taxi) v.ai = 'mine';
      v.hp = Math.max(v.hp, 90);
      enterVehicle(v);
      CAM.off = 0;
    }
    S.stay(clamp(DAY.h, 17.75, 18.2));
  },
};
/* the grey car at the kerb of Ballard Estate, and the way it will take: to the sea wall on Marine Drive */
const greyWaits = c => {
  const D = ballard(),
    to = seaKerb(-95, -520),
    P = (c.P = lanePlan(D.x, D.z, to.x, to.z, { yaw: D.yaw, to: e => e === to.e })),
    v = c.v || (c.v = sendCar(null, P, GREY())),
    y = Math.max(0, groundAt(D.x, D.z, 0.5));
  Object.assign(v, { x: D.x, z: D.z, yaw: D.yaw, y, y0: y, ai: 'parked', v: 0, vx: 0, vz: 0, w: 0 });
  return D;
};
/* a row of offices at closing time; the man in the grey shirt looks both ways before he opens his door */
SCN.m6_him = {
  place(S, c) {
    const D = greyWaits(c),
      v = c.v;
    v.driver = null;
    S.gray = v;
    const Q = (S.Q = spotAt(D.x, D.z, D.yaw)),
      me = (S.v = PL.on),
      b = Q(0.15, -17.5);
    if (me) {
      S.park(me, b[0], b[1], D.yaw);
      S.hero();
    }
    S.set(...Q(2.6, 0.6), 5);
    const k = S.cast('vicky', ...Q(5.6, 5.5), 0);
    k.hold('L', 'ledger');
    k.walk([Q(4.4, 3.4), Q(-1.45, 2.9), Q(-1.55, 0.5)], { sp: 1.35, yaw: D.yaw + PI / 2 });
    S.side = 1;
  },
  *run(S) {
    const r = S.A.raghu,
      k = S.A.vicky,
      v = S.gray,
      me = S.v;
    if (r) r.look = k;
    S.cut(S.wide(atH(S.Q(-3.6, -9.5), 1.5), k, { fov: 23, dof: 0.7, foc: k, low: 0.25, name: 'closing time' }));
    yield 1.5;
    if (me)
      S.cut(
        S.car(me, [me.S.hw + 0.75, me.S.drv[1] + 0.6, me.S.drv[2] + 1.15], r, {
          fov: 24,
          dof: 0.9,
          foc: r,
          low: 0.03,
          name: 'the driver behind',
        }),
      );
    yield* S.say(
      'raghu',
      [
        'Both ways. He still looks both ways, before he opens a door.',
        'दोनों तरफ़। दरवाज़ा खोलने से पहले आज भी दोनों तरफ़ देखता है।',
        'दोन्ही बाजूंना. दार उघडण्याआधी अजूनही दोन्ही बाजूंना बघतो.',
      ],
      { stay: 1, gap: 0.1 },
    );
    S.cut(S.wide(atH(S.Q(-4.4, 4.6), 1.45), k, { fov: 27, dof: 0.8, foc: k, low: 0.12, name: 'vicky at the door' }));
    yield* S.until(S.there(k), 4);
    yield 0.5;
    S.sfx('door', ['car door', 'गाड़ी का दरवाज़ा', 'गाडीचं दार']);
    k.leave();
    S.own.splice(S.own.indexOf(k), 1);
    v.driver = GREY().v.driver;
    yield 0.8;
  },
  end(S, c) {
    if (!c.v || !c.P) greyWaits(c);
    const v = c.v;
    sendCar(v, c.P, GREY());
    if (!PL.on && S.v && VEHS.includes(S.v)) enterVehicle(S.v);
    CAM.off = 0;
  },
};
/* what they say to each other while the grey car goes ahead */
const TAILTALK = [
  [
    ['meera', ['What is he doing?', 'क्या कर रहा है वो?', 'काय करतोय तो?'], 1],
    [
      'raghu',
      [
        'Indicating. Before every turn. In this city, madam, only one man does that.',
        'इंडिकेटर दे रहा है। हर मोड़ से पहले। इस शहर में, मैडम, ऐसा एक ही आदमी करता है।',
        'इंडिकेटर देतोय. प्रत्येक वळणाआधी. या शहरात, मॅडम, असं करणारा एकच माणूस आहे.',
      ],
    ],
  ],
  [
    [
      'raghu',
      [
        'He slept on the back seat with his feet out of the window. I drove slowly past the dogs.',
        'पिछली सीट पे सोता था, पाँव खिड़की के बाहर। कुत्तों के पास से मैं धीरे चलाता था।',
        'मागच्या सीटवर झोपायचा, पाय खिडकीबाहेर. कुत्र्यांजवळून मी हळू चालवायचो.',
      ],
    ],
  ],
  [
    ['meera', ['Why did he go, Arjun?', 'वो गया क्यों, अर्जुन?', 'तो गेला का, अर्जुन?'], 1],
    [
      'raghu',
      [
        'He asked me for money once. I made a joke.',
        'एक बार उसने मुझसे पैसे माँगे थे। मैंने मज़ाक कर दिया।',
        'एकदा त्याने माझ्याकडे पैसे मागितले होते. मी चेष्टा केली.',
      ],
    ],
  ],
];
/* stay behind him and stay a stranger. Ends true when he has arrived, or with the reason it went wrong */
function* shadow(c, o = {}) {
  const v = c.v,
    m = marker(v.x, v.z, { icon: 'X', col: [1.2, 1.2, 1.35], label: 'Vicky', r: 2.2 });
  let lost = 0,
    talk = o.talk ?? 14,
    n = 0,
    T = null,
    far = false,
    res = null,
    hp = v.hp;
  if (o.sus === undefined) c.sus = 0;
  const lift = () => {
    unmark(m);
    UI.setRoute(null);
  };
  yield dt => {
    unjam(v, c, dt);
    m.x = v.x;
    m.z = v.z;
    m.gy = undefined;
    m.y = v.y0;
    const d = hyp(v.x - PL.x, v.z - PL.z),
      w = PL.on,
      cab = w && isCab(w),
      near = cab ? 14 : 27,
      e = CINE.n % 6 === 0;
    if (e) UI.setRoute(m, true);
    /* what he sees in his mirror */ const back = Math.abs(wrapA(Math.atan2(PL.x - v.x, PL.z - v.z) - v.yaw - PI));
    let r = 0;
    if (w) {
      const same = Math.abs(wrapA(w.yaw - v.yaw)) < 0.9;
      /* a cab on the other side of a bend is one of thousands */ if (d < near && back < 0.95 && same) r = 0.12 + 0.42 * (1 - d / near);
      else if ((d < 9 && (same || d < 5)) || (d < 17 && back > 2.1 && same)) r = 0.2;
      if (IN.horn && d < 42) r += 0.45;
      if (Math.abs(w.v) < 1.2 && v.v < 1.2) r *= 0.28;
    } else if (d < 9) r = 0.12;
    c.sus = sat(c.sus + (r > 0 ? r : -0.1) * dt);
    MIS.peak = Math.max(MIS.peak, c.sus);
    if (v.hp < hp - 1.5) {
      res = 'You drove into the man you were following';
      return true;
    }
    hp = Math.min(hp, v.hp);
    if (c.sus >= 1) {
      res = 'Vicky saw you in his mirror';
      return true;
    }
    lost = d > 175 ? lost + dt : Math.max(0, lost - dt * 2);
    if (lost > 11 || v.gone || !VEHS.includes(v)) {
      res = 'You lost the grey car';
      return true;
    }
    far = lost > 1;
    if (far) MIS.fell = true;
    UI.obj(far ? 'You are losing him  ·  ' + Math.ceil(11 - lost) + 's' : 'Follow the grey car, not too close  ·  ' + Math.round(d) + ' m');
    MIS.bar([c.sus, ['He suspects', 'उसे शक है', 'त्याला संशय'], 1]);
    /* talk on the way */ if (T) {
      if (!UI.talking) {
        const L = T.shift();
        if (L) SUBS.show(L[0], L[1], { phone: L[2] });
        else T = null;
      }
    } else if ((talk -= dt) < 0 && !UI.talking && c.sus < 0.5 && TAILTALK[c.tn || 0]) {
      T = TAILTALK[c.tn || 0].slice();
      c.tn = (c.tn || 0) + 1;
      talk = 30;
    } else if (c.sus > 0.55 && !c.told && !UI.talking) {
      c.told = true;
      SUBS.show(
        'meera',
        [
          'Not so close! You are a taxi, not his shadow.',
          'इतना पास नहीं! तुम टैक्सी हो, उसकी परछाईं नहीं।',
          'इतक्या जवळ नको! तू टॅक्सी आहेस, त्याची सावली नाही.',
        ],
        { phone: 1 },
      );
    }
    return arrive_(v);
  };
  lift();
  MIS.bar();
  return res;
}
/* on the promenade: he walks up and down with the telephone, and every time he turns round he looks at whoever is there */
const PHONECALL = [
  [
    'Yes, Saheb. Sagar Niwas, forty-seven rooms. Thirty families have signed.',
    'जी साहब। सागर निवास, सैंतालीस कमरे। तीस घरों ने साइन कर दिया।',
    'हो साहेब. सागर निवास, सत्तेचाळीस खोल्या. तीस घरांनी सह्या केल्या.',
  ],
  [
    'The old ones are slow. I ask for a signature, they ask me if I have eaten.',
    'बूढ़े लोग देर लगाते हैं। मैं साइन माँगता हूँ, वो पूछते हैं खाना खाया?',
    'म्हातारे वेळ लावतात. मी सही मागतो, ते विचारतात जेवलास का?',
  ],
  [
    'No, Saheb. You gave me your word. Nobody gets hurt.',
    'नहीं साहब। आपने ज़बान दी थी। किसी को चोट नहीं लगेगी।',
    'नाही साहेब. तुम्ही शब्द दिला होता. कोणालाही इजा होणार नाही.',
  ],
  [
    'The thirtieth. After that, no water. Yes. I will put up the paper myself.',
    'तीस तारीख। उसके बाद पानी बंद। जी। नोटिस मैं ख़ुद लगा दूँगा।',
    'तीस तारीख. त्यानंतर पाणी बंद. हो. नोटीस मी स्वतः लावतो.',
  ],
];
function* listenIn(c) {
  const v = c.v,
    W = SEAWALL.reduce((a, s) => (hyp(s.x - v.x, s.z - v.z) < hyp(a.x - v.x, a.z - v.z) ? s : a)),
    nx = Math.sin(W.yaw),
    nz = Math.cos(W.yaw),
    t = [Math.cos(W.yaw), -Math.sin(W.yaw)],
    P0 = [W.x - nx * 1.7, W.z - nz * 1.7],
    E = [1, -1].map(s => [P0[0] + t[0] * 5.2 * s, P0[1] + t[1] * 5.2 * s]),
    g = toWorld(v, v.S.hw + 0.7, v.S.drv[2]),
    a = (c.a = standIn('vicky', g[0], g[1], v.yaw + PI / 2));
  a.look = null;
  a.hold('R', 'phone');
  a.walk(...E[0], { sp: 1.3 });
  v.driver = null;
  const m = marker(a.b.x, a.b.z, { icon: 'X', col: [1.2, 1.2, 1.35], label: 'Vicky', r: 1.2 });
  let k = 0,
    stop = 0,
    got = 0,
    n = 0,
    on = 0,
    res = null,
    out = 0,
    lead = false;
  c.sus = 0;
  UI.hint('Leave the cab and go after him on foot. Stay behind his back, or stand still among other people');
  yield dt => {
    const b = a.b;
    m.x = b.x;
    m.z = b.z;
    m.y = b.y;
    const d = hyp(PL.x - b.x, PL.z - b.z);
    if (!lead) {
      if (!a.path) {
        lead = true;
        stop = 1.6;
      }
    } else if (!a.path) {
      if (stop <= 0) ((stop = 2.6), (a.face = Math.atan2(nx, nz)));
      else if ((stop -= dt) <= 0) {
        k ^= 1;
        a.walk(...E[k], { sp: 0.82 });
      }
    }
    /* he hears nothing over the wind, but he has eyes */ const s =
      sees(a, 12.5, a.path ? 0.85 : 1.0) * (inCrowd() ? 0.25 : 1) * (PL.on ? 0.4 : 1);
    c.sus = sat(c.sus + (s > 0 ? s * 0.85 : -0.16) * dt);
    MIS.peak = Math.max(MIS.peak, c.sus);
    if (c.sus >= 1) {
      res = 'Vicky recognised you';
      return true;
    }
    const hear = !PL.on && d < 8.2;
    if (hear) {
      got += dt;
      on = 0;
    } else on += dt;
    if (n < 4 && got > 0.5 + n * 4.6 && hear && !(SUBS.cur && SUBS.cur.id === 'vicky')) {
      SUBS.show('vicky', PHONECALL[n]);
      n++;
    }
    out = d > 60 ? out + dt : 0;
    if (out > 14) {
      res = 'You did not hear what he said';
      return true;
    }
    UI.obj(hear ? 'Listen, and keep behind him' : d < 25 ? 'Go closer, behind his back' : 'Follow Vicky on foot');
    MIS.bar([got / 18.6, ['You hear him', 'सुनाई दे रहा है', 'ऐकू येतंय']], [c.sus, ['He suspects', 'उसे शक है', 'त्याला संशय'], 1]);
    return got > 18.6 && !(SUBS.cur && SUBS.cur.id === 'vicky');
  };
  unmark(m);
  MIS.bar();
  UI.obj('');
  a.hold('R', null);
  if (res) {
    SUBS.show('vicky', ['Arjun? ... Is that you?', 'अर्जुन? ... तू है क्या?', 'अर्जुन? ... तूच का?']);
    a.look = 'me';
    MIS.world.push({ a, t: 6 });
    v.keep = false;
    return res;
  }
  yield* say(
    'raghu',
    ['Sagar Niwas. That is my house. And it is his.', 'सागर निवास। वो मेरा घर है। और उसका भी।', 'सागर निवास. ते माझं घर आहे. आणि त्याचंही.'],
    3.2,
  );
  a.walk(...g, { sp: 1.6 });
  UI.obj('Back to the cab');
  c.back = true;
  yield* (function* () {
    let t = 9;
    yield dt => (t -= dt) < 0 || !a.path;
  })();
  a.leave();
  c.a = null;
  SFX('door');
  return null;
}
SCN.m6_end = {
  /* he pins up the paper himself, in front of the house he grew up in. The lane runs straight up to it, like a stage */
  place(S, c) {
    const N = niwas(),
      F = (S.F = N.F),
      v = c.v;
    S.sky({ h: Math.max(18.25, Math.min(18.9, DAY.h > 17 && DAY.h < 20 ? DAY.h : 18.5)), rain: 0, cover: 0.35 });
    if (PL.on) {
      S.v = PL.on;
      exitVehicle(true);
    }
    S.go(...F(0, 12));
    if (S.v && VEHS.includes(S.v)) S.park(S.v, ...F(5.9, 21), N.yaw);
    if (v && VEHS.includes(v)) {
      S.park(v, ...F(-5.1, 12.5), N.yaw + PI);
      v.driver = null;
      S.gray = v;
    }
    S.set(...F(-2, 5), 11);
    DEKO.pin = 0;
    const B = [BOARD.l, BOARD.a];
    S.hero(...F(5.3, 15.6), 0);
    const k = S.cast('vicky', ...F(-4.1, 9.4), N.yaw + PI);
    k.hold('R', 'paper', 'low');
    S.side = 1;
    S.A.raghu.look = k;
    k.walk(...F(B[0], B[1] + 0.6), { sp: 1.25, yaw: N.yaw + PI });
  },
  *run(S, c) {
    const r = S.A.raghu,
      k = S.A.vicky,
      F = S.F,
      N = niwas(),
      [bl, ba] = [BOARD.l, BOARD.a];
    S.cut(
      S.wide(atH(F(2.6, 21), 1.5), atH(F(-0.6, 0), 6.2), {
        p2: atH(F(1.6, 18.5), 1.5),
        l2: atH(F(-2.2, 0.3), 3.0),
        d: 6,
        fov: 44,
        see: [],
        name: 'sagar niwas',
      }),
    );
    yield* S.until(S.there(k), 8);
    k.g('stop', { d: 2.0 });
    S.cut(
      S.wide(atH(F(bl + 2.0, ba + 1.5), 1.58), atH(F(bl, ba + 0.3), 1.44), {
        fov: 31,
        dof: 0.8,
        foc: k,
        see: [k],
        name: 'the paper goes up',
      }),
    );
    yield 0.55;
    S.sfx('paper', ['a drawing pin', 'पिन लगती है', 'पिन लावली']);
    DEKO.pin = 1;
    k.hold('R', null);
    yield 1.5;
    /* somebody up there has seen him all the same */ k.walk(...F(bl + 1.0, ba + 2.6), { sp: 0.9 });
    yield* S.until(S.there(k), 3.5);
    k.turn(F(-1, 0));
    k.look = atH(F(-2.4, 0.5), N.y(2) + 1.3);
    S.cut(S.close(k, null, { d: 1.9, ang: 0.35, up: 0.06, fov: 25 }));
    yield 1.5;
    yield* S.say(
      'kaku',
      ['Vicky? Is that you down there? Have you eaten?', 'विकी? नीचे तू है क्या? खाना खाया?', 'विकी? खाली तू आहेस का रे? जेवलास का?'],
      { vo: 1, gap: 0.7 },
    );
    yield* S.say('vicky', ['Yes, Kaku.', 'हाँ, काकू।', 'हो, काकू.'], { stay: 1, gap: 0.9 });
    k.look = undefined;
    k.walk([F(-4.0, 7.5), F(-3.9, 11.6)], { sp: 1.7 });
    r.look = k;
    S.cut(S.past(r, atH(F(-4, 9), 1.3), { fov: 33, name: 'he goes' }));
    yield 2.7;
    S.sfx('door', ['car door', 'गाड़ी का दरवाज़ा', 'गाडीचं दार']);
    k.leave();
    S.own.splice(S.own.indexOf(k), 1);
    if (S.gray) {
      S.gray.driver = GREY().v.driver;
      S.drive(S.gray, [F(-2.4, 8.6), F(1.6, 8.8), F(3.4, 13), F(3.6, 24)], 6.5, { stop: false });
    }
    yield 1.6;
    yield* S.dip(() => {
      if (S.gray) {
        const i = VEHS.indexOf(S.gray);
        if (i >= 0) VEHS.splice(i, 1);
        S.gray.cine = null;
        S.gray = null;
      }
      r.put(...F(bl + 0.1, ba + 0.85), N.yaw + PI);
      r.look = atH(F(bl, ba), 1.44);
      S.cut(S.wide(atH(F(bl + 2.1, ba + 1.0), 1.62), r, { fov: 27, dof: 0.9, foc: r, low: 0.06, name: 'raghu reads' }));
    });
    yield 0.4;
    yield* S.say(
      'raghu',
      [
        '“All 47 rooms, empty by the thirtieth.” And there it is. The seven, with a line through it.',
        '“सभी 47 कमरे, तीस तारीख तक ख़ाली।” और ये रहा। लकीर वाला सात।',
        '“सर्व 47 खोल्या, तीस तारखेपर्यंत रिकाम्या.” आणि हा बघ. रेघवाला सात.',
      ],
      { stay: 1, gap: 0.3 },
    );
    S.cut(
      S.wide(atH(F(bl + 0.34, ba + 0.6), 1.5), atH(F(bl, ba), 1.43), {
        p2: atH(F(bl + 0.16, ba + 0.46), 1.47),
        d: 3,
        fov: 34,
        raw: 1,
        name: 'the seven',
      }),
    );
    yield 1.7;
    /* up on the gallery, where the union has its telephone */ yield* S.dip(() => {
      r.look = undefined;
      upstairs(S, 'raghu', 0.55);
      const t = upstairs(S, 'tai', -0.75),
        q = upstairs(S, 'kaku', -2.2);
      t.hold('L', 'ledger');
      t.turn(r);
      r.turn(t);
      q.turn(t);
      S.cut(
        S.wide(atH(F(3.4, 7.2), N.y(1) + 1.9), atH(F(-0.5, 0.4), N.y(1) + 1.05), {
          p2: atH(F(2.0, 6.0), N.y(1) + 1.7),
          d: 6,
          fov: 38,
          see: [t, r],
          name: 'the gallery',
        }),
      );
    });
    yield 1.1;
    yield* S.say(
      'tai',
      [
        'First the crews frighten the stalls. Then the street goes quiet. Then comes a paper with a date on it. I should have seen it.',
        'पहले टोलियाँ ठेलेवालों को डराती हैं। फिर गली सूनी हो जाती है। फिर आता है तारीख वाला काग़ज़। मुझे पहले ही समझना चाहिए था।',
        'आधी टोळ्या टपरीवाल्यांना घाबरवतात. मग गल्ली सुनी होते. मग येतो तारखेचा कागद. मला आधीच कळायला हवं होतं.',
      ],
      { to: 'raghu', k: 'over' },
    );
    yield* S.say(
      'raghu',
      [
        'He stood down there and looked at room twelve for a whole minute.',
        'वो नीचे खड़ा पूरा एक मिनट बारह नंबर का कमरा देखता रहा।',
        'तो खाली उभा राहून अख्खा एक मिनिट बारा नंबरची खोली बघत होता.',
      ],
      { to: 'tai', k: 'over' },
    );
    yield* S.say(
      'tai',
      [
        'His mother fed the two of you in that room. One plate. You always got the pickle.',
        'उसकी माँ ने तुम दोनों को उसी कमरे में खिलाया है। एक थाली। अचार हमेशा तुझे मिलता था।',
        'त्याच्या आईने तुम्हा दोघांना त्याच खोलीत जेवू घातलंय. एक ताट. लोणचं नेहमी तुला मिळायचं.',
      ],
      { to: 'raghu', k: 'close', gap: 0.5 },
    );
    {
      const s = upstairs(S, 'salim', 5.6);
      s.walk(...N.F(1.75, 0.46), { sp: 2.8, floor: N.y(1) });
      r.turn(s);
      S.sfx('steps', ['running on the stairs', 'सीढ़ियों पर दौड़ते क़दम', 'जिन्यावर धावणारी पावलं']);
      yield 0.9;
      s.turn(r);
      yield* S.say(
        'salim',
        [
          'Tai! Pinto went to look at their yard on the maidan. That was at noon. His phone is ringing behind the fence.',
          'ताई! पिंटो मैदान वाला उनका गोदाम देखने गया था। दोपहर को। उसका फ़ोन पत्रे के पीछे बज रहा है।',
          'ताई! पिंटो मैदानावरचं त्यांचं गोदाम बघायला गेला होता. दुपारी. त्याचा फोन पत्र्यामागे वाजतोय.',
        ],
        { to: 'raghu', shot: S.two(r, s, { d: 2.0 }) },
      );
    }
    yield* S.say('raghu', ['Pinto cannot even whisper.', 'पिंटो को तो फुसफुसाना भी नहीं आता।', 'पिंटोला तर कुजबुजतासुद्धा येत नाही.'], {
      to: 'salim',
      k: 'close',
      gap: 0.6,
    });
  },
  end(S, c) {
    const N = niwas(),
      q = N.F(1.6, 3.2);
    DEKO.pin = 0;
    if (c.v) {
      const i = VEHS.indexOf(c.v);
      if (i >= 0 && c.v !== PL.on) VEHS.splice(i, 1);
      c.v.keep = false;
      c.v = null;
    }
    const v = S.v && VEHS.includes(S.v) ? S.v : ensureTaxi();
    if (v !== PL.on) {
      S.park(v, ...N.F(5.9, 14), N.yaw);
      if (v === GAME.taxi) v.ai = 'mine';
    }
    placePlayer(q[0], q[1], N.yaw);
    S.yaw = N.yaw;
  },
};
STORY.push({
  title: 'The Tail',
  dev: 'पीछा',
  act: 'Act two',
  brief: 'Follow Vicky’s grey car from Ballard Estate without being noticed.',
  at: () => {
    const { w } = paperKerb();
    return [w[0], w[1]];
  },
  medal: ['Vicky never looks twice', () => MIS.peak < 0.5],
  medal2: ['Never fall so far back that you start to lose him', () => !MIS.fell],
  *run() {
    const k = MIS.take(),
      c = {},
      B = ballard();
    MIS.quiet();
    if (!k) {
      MIS.peak = 0;
      MIS.fell = false;
    }
    /* the grey car of the try before has no business in this one */ for (let i = VEHS.length - 1; i >= 0; i--)
      if (VEHS[i].grey && VEHS[i] !== PL.on) VEHS.splice(i, 1);
    const drop = () => {
        if (c.a) {
          c.a.leave();
          c.a = null;
        }
        if (c.v) {
          c.v.keep = false;
          c.v.plan = c.v.goal = null;
        }
      },
      bad = w => {
        drop();
        return { fail: w };
      };
    if (k < 1) {
      yield* film('m6_open', c);
      if (!PL.on) {
        UI.obj('Get in a vehicle  {enter}');
        yield () => PL.on;
      }
      yield* goto_(B.x, B.z, 'Ballard Estate', { veh: 1, r: 42, obj: 'Drive to Ballard Estate' });
      yield* film('m6_him', c);
      MIS.cp(1);
    }
    if (k) MIS.hour(18.1);
    if (k === 1) {
      greyWaits(c);
      if (!PL.on) {
        UI.obj('Get in a vehicle  {enter}');
        yield () => PL.on;
      }
      sendCar(c.v, c.P, GREY());
      c.v.hold_ = 1.5;
    }
    if (k < 2) {
      const e = yield* shadow(c);
      if (e) return bad(e);
      MIS.cp(2);
    }
    const stand = seaKerb(-95, -520);
    if (k === 2) {
      const v = (c.v = newVeh(
        'sedan',
        stand.x,
        stand.z,
        stand.yaw,
        Object.assign({ ai: 'parked', keep: true, noEnter: true, prop: 1 }, GREY().v),
      ));
      v.driver = null;
      VEHS.push(v);
    }
    if (k < 3) {
      const e = yield* listenIn(c);
      if (e) return bad(e);
      MIS.cp(3);
    }
    if (k === 3) {
      const v = (c.v = newVeh('sedan', stand.x, stand.z, stand.yaw, Object.assign({ ai: 'parked', keep: true, noEnter: true }, GREY().v)));
      VEHS.push(v);
    }
    {
      const v = c.v,
        N = niwas(),
        q = N.F(-1, 8.6),
        P = lanePlan(v.x, v.z, q[0], q[1], { yaw: v.yaw, from: e => e === stand.e, to: e => openLane(e) && e.len > 30 });
      P.s1 = Math.min(P.s1, P[P.length - 1].e.len - 5);
      if (!PL.on) {
        UI.obj('Back to the cab  {enter}');
        let t = 40;
        yield dt => PL.on || (t -= dt) < 0;
      }
      /* up the drive and round the bay the page is turned: what counts is where he goes at the end */ UI.obj('');
      const L = cutPlan(P, 900);
      yield* turnPage(
        () => {
          const w = PL.on || ensureTaxi(),
            a = L.back(0),
            b = L.back(38);
          Object.assign(v, { x: a.x, z: a.z, yaw: a.yaw, y0: 0, y: 0, vx: 0, vz: 0, v: 0, w: 0 });
          sendCar(v, L, GREY());
          v.hold_ = 2.2;
          Object.assign(w, { x: b.x, z: b.z, yaw: b.yaw, y0: 0, y: 0, vx: 0, vz: 0, v: 0, w: 0 });
          if (PL.on !== w) enterVehicle(w);
          PL.x = w.x;
          PL.z = w.z;
          for (let i = VEHS.length - 1; i >= 0; i--) {
            const q = VEHS[i];
            if (q === v || q === w || q.keep || (hyp(q.x - v.x, q.z - v.z) > 26 && hyp(q.x - w.x, q.z - w.z) > 20)) continue;
            if (q.park) q.park.live = false;
            VEHS.splice(i, 1);
          }
          populateReset();
          CAM.off = 0;
          CAM.snap = true;
        },
        'A quarter of an hour later',
        'Girgaon',
      );
      const e = yield* shadow(c, { talk: 5, sus: 0 });
      if (e) return bad(e);
    }
    UI.obj('');
    yield* film('m6_end', c);
    return MIS.pay(900);
  },
});
SCN.m6_open.again = () => {
  const { s } = paperKerb(),
    v = ensureTaxi();
  Object.assign(v, { x: s.x, z: s.z, yaw: s.yaw });
  return {};
};
SCN.m6_him.again = () => {
  const D = ballard(),
    Q = spotAt(D.x, D.z, D.yaw),
    q = Q(0, -20),
    v = ensureTaxi();
  Object.assign(v, { x: q[0], z: q[1], yaw: D.yaw, vx: 0, vz: 0, v: 0 });
  if (PL.on !== v) enterVehicle(v);
  const c = { tmp: [] };
  return new Proxy(c, {
    set: (t, p, x) => {
      t[p] = x;
      if (p === 'v' && x) t.tmp.push(x);
      return true;
    },
  });
};
SCN.m6_end.again = () => ({ v: null });

/* ============================================================ 7  THE GOODS YARD ============================================================
   In: past the old watchman with a flask of tea, or behind his back, or through the bent sheet on the side. The key hangs beside his chair.
   Out: with Pinto, who cannot be quiet. Seen before the box is open: it was for nothing. Seen afterwards: run */
const yardAt = (x, z) => {
    const dx = x - YARD.x,
      dz = z - YARD.z,
      c = Math.cos(YARD.yaw),
      s = Math.sin(YARD.yaw);
    return [dx * c - dz * s, dx * s + dz * c];
  },
  yardKerb = () => {
    const q = YARD.F(3.9, 20);
    return roadSpot(q[0], q[1], 60, 3);
  };
/* prompts that belong to the mission in hand */
const missionAct = () => {
  if (!MIS.acts || CINE.S || GAME.fade || PL.dead || GAME.lock > 0 || PL.person.st === 'down' || !(GAME.active && GAME.active.run))
    return null;
  for (const f of MIS.acts) {
    const a = f();
    if (a) return a;
  }
  return null;
};
HOOK.load.push(() => {
  const f = findAction;
  findAction = function () {
    const a = missionAct();
    if (!a) return f();
    GAME.act = a;
    if (typeof BZ !== 'undefined') BZ.alt = null;
  };
});
/* a torch in somebody's hand: the lamp of the car, which nobody needs while you are on foot, and a pale cone in the air for every setting of the picture */
HOOK.load.push(() => {
  const g = new THREE.CylinderGeometry(0.05, 1, 1, 28, 1, true);
  g.translate(0, -0.5, 0);
  g.rotateX(-PI / 2);
  const m = (DEKO.beam = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      uniforms: { uK: { value: 1 } },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
      vertexShader:
        'varying float vZ; varying vec3 vN,vV; void main(){ vZ=position.z; vec4 p=modelViewMatrix*vec4(position,1.); vN=normalMatrix*normal; vV=-p.xyz; gl_Position=projectionMatrix*p; }',
      fragmentShader:
        'varying float vZ; varying vec3 vN,vV; uniform float uK; void main(){ float f=min(abs(dot(vN,vV))/max(length(vN)*length(vV),1e-5),1.); float a=pow(clamp(1.-vZ,1e-4,1.),1.6)*f*f*.20*uK; gl_FragColor=vec4(vec3(1.,.86,.62)*a,1.); }',
    }),
  ));
  m.visible = false;
  m.frustumCulled = false;
  m.layers.set(LAYER_FX);
  m.renderOrder = 96;
  scene.add(m);
  {
    const f = headStep;
    headStep = function () {
      const T = MIS.torch,
        m = DEKO.beam;
      if (!T || CINE.on || !T.a.b) {
        if (m.visible) {
          m.visible = false;
          if (headSpot) {
            headSpot.angle = 0.52;
            headSpot.color.set(0xffe6c2);
          }
        }
        f();
        return;
      }
      const b = T.a.b,
        y = b.yaw + (T.sway || 0),
        s = Math.sin(y),
        c = Math.cos(y),
        x = b.x + s * 0.42 - c * 0.2,
        z = b.z + c * 0.42 + s * 0.2,
        h = b.y + 1.08;
      m.visible = true;
      m.position.set(x, h, z);
      m.rotation.set(0.1, y, 0, 'YXZ');
      m.scale.set(2.7, 2.7, 9);
      if (headSpot && headSpot.visible && !PL.on) {
        headSpot.position.set(x, h, z);
        headSpot.target.position.set(x + s * 9, h - 0.95, z + c * 9);
        headSpot.angle = 0.3;
        headSpot.color.setRGB(1, 0.86, 0.62);
        headSpot.intensity = 30;
      } else f();
    };
  }
});
const PATROL = [
  [-8.5, -6],
  [-8.5, -18],
  [-1, -22],
  [9, -26.8],
  [17.6, -27.2],
  [10, -26.9],
  [10, -9],
  [1, -6.5],
];
function yardMen(c, quiet) {
  const F = YARD.F,
    M = (c.men = []),
    put = (id, l, a, yaw, o) => {
      const q = standIn(id, ...F(l, a), YARD.yaw + yaw);
      q.look = null;
      M.push(Object.assign({ id, a: q, far: 11, half: 0.9, k: 1 }, o));
      return q;
    };
  const d = put('dattu', ...YARD.chair, 0, { far: 9, half: 0.8, old: 1 });
  d.sit(...F(...YARD.chair), YARD.yaw, CURB + 0.45);
  c.nap = 7;
  c.asleep = false;
  if (!quiet) {
    const t = put('tiger', ...PATROL[0], PI, { torch: 1, i: 1, far: 9.5 });
    t.hold('R', 'torch');
    MIS.torch = { a: t };
  }
  put('mate', -10.75, -19.6, -PI / 2 + PI, { far: 7, half: 0.55 });
  put('boy2', -9.35, -19.6, -PI / 2, { far: 7, half: 0.55 });
  for (const w of M.slice(-2)) {
    w.a.sit(w.a.b.x, w.a.b.z, w.a.b.yaw, CURB + 0.44);
    w.a.g('read');
  }
}
const yardClear = c => {
  for (const w of c.men || []) w.a.leave();
  c.men = null;
  MIS.torch = null;
  MIS.acts = null;
  MIS.bar();
};
/* one step of the watch. Returns who has seen you, once they are sure */
function yardWatch(c, dt) {
  const F = YARD.F;
  let s = 0,
    who = null;
  c.wt = (c.wt || 0) - dt;
  const test = c.wt <= 0;
  if (test) c.wt = 0.11;
  /* the old man nods off, wakes, nods off */ const D = c.men.find(w => w.old);
  if (D && !D.off && (c.nap -= dt) < 0) {
    c.asleep = !c.asleep;
    c.nap = c.asleep ? 7.5 : 6 + rng() * 3;
    if (c.asleep) D.a.g('doze');
    else D.a.drop('doze');
  }
  const T = c.men.find(w => w.torch);
  if (T && !T.off) {
    const a = T.a;
    if (T.stop > 0) {
      T.stop -= dt;
      MIS.torch.sway = 0.55 * Math.sin(T.stop * 1.9);
    } else {
      MIS.torch.sway = 0.12 * Math.sin((c.t = (c.t || 0) + dt));
      if (!a.path) {
        if (T.go) {
          T.go = false;
          T.stop = 1.7;
        } else {
          const q = F(...PATROL[T.i]);
          a.face = null;
          a.walk(q[0], q[1], { sp: T.alert > 0 ? 1.5 : 1.05 });
          T.i = (T.i + 1) % PATROL.length;
          T.go = true;
        }
      }
    }
    T.alert = Math.max(0, (T.alert || 0) - dt);
  }
  if (test) {
    const [l, a] = yardAt(PL.x, PL.z),
      inside = a < -0.6 && Math.abs(l) < YARD.W + 0.3 && a > -YARD.D - 0.5,
      lit = YARD.lamps.some(([u, v]) => hyp(u - l, v - a) < 6.2) ? 1 : 0.4;
    c.inside = inside;
    if (inside)
      for (const w of c.men) {
        if (w.off || (w.old && (c.asleep || (a > -3.6 && l < 7) || c.pal))) continue;
        let q = sees(w.a, w.far, w.half) * lit;
        if (w.torch) {
          const b = w.a.b,
            y0 = b.yaw;
          b.yaw += MIS.torch.sway;
          q = Math.max(q, sees(w.a, 14, 0.3) * 1.35);
          b.yaw = y0;
        }
        /* running feet */ const d = hyp(w.a.b.x - PL.x, w.a.b.z - PL.z);
        if (!PL.on && (PL.sp || 0) > 3.4 && d < 8.5) q = Math.max(q, 0.85 * (1 - d / 10));
        if (q > s) {
          s = q;
          who = w;
        }
      }
    c.see = s;
    c.who = who;
  }
  s = c.see || 0;
  who = c.who;
  c.sus = sat(c.sus + (s > 0 ? s * 0.95 + 0.06 : -0.15) * dt);
  MIS.peak = Math.max(MIS.peak, c.sus);
  if (c.sus > 0.42 && !c.warn && who) {
    c.warn = 8;
    if (who.torch) {
      who.stop = 2.6;
      who.a.path = null;
      who.a.turn([PL.x, 1, PL.z]);
      who.alert = 8;
    }
    SUBS.show(
      who.id === 'tiger' ? 'tiger' : who.id === 'dattu' ? 'dattu' : 'mate',
      who.old
        ? ['Who is there? ... A cat.', 'कौन है? ... बिल्ली होगी।', 'कोण आहे? ... मांजर असेल.']
        : [
            ['Who is there?', 'कौन है वहाँ?', 'कोण आहे तिकडे?'],
            ['I heard something.', 'कुछ आवाज़ आई।', 'काहीतरी वाजलं.'],
          ][(rng() * 2) | 0],
    );
  }
  if (c.warn) c.warn = Math.max(0, c.warn - dt);
  return c.sus >= 1 ? who || c.men[0] : null;
}
SCN.m7_open = {
  /* night in the lane: four people, one flask */
  place(S, c) {
    const N = niwas(),
      F = (S.F = N.F),
      v = (S.v = PL.on);
    if (v) exitVehicle(true);
    S.sky({ h: 20.7, rain: 0, cover: 0.45 });
    if (hyp(PL.x - N.x, PL.z - N.z) > 60) S.go(...F(1, 6));
    const cab = (S.cab = v && VEHS.includes(v) && !v.S.two ? v : ensureTaxi());
    S.park(cab, ...F(5.6, 8.6), N.yaw);
    if (cab === GAME.taxi) cab.ai = 'mine';
    cab.lights = 0.4;
    S.set(...F(1.4, 5), 7);
    const r = S.hero(...F(2.4, 5.6), 0),
      t = S.cast('tai', ...F(0.7, 4.6), 0),
      s = S.cast('salim', ...F(2.9, 4.1), 0),
      k = S.cast('kaka', ...F(0.95, 6.5), 0);
    k.hold('R', 'flask');
    const m = F(1.7, 5.2);
    for (const a of [r, t, s, k]) a.turn(m);
    S.side = 1;
  },
  *run(S) {
    const r = S.A.raghu,
      t = S.A.tai,
      s = S.A.salim,
      k = S.A.kaka,
      F = S.F;
    S.other = q => (q === r ? S.with || t : r);
    S.cut(
      S.wide(atH(F(-3.6, 11.5), 1.7), atH(F(1.6, 4.4), 1.9), {
        p2: atH(F(-2.6, 10.2), 1.6),
        d: 6,
        fov: 40,
        see: [r, t],
        name: 'four people, one flask',
      }),
    );
    S.card();
    yield 1.7;
    yield* S.say(
      'tai',
      [
        'No noise and no fists. If the police come tonight, they come for us, not for them.',
        'न शोर, न मारपीट। आज रात पुलिस आई, तो हमारे लिए आएगी, उनके लिए नहीं।',
        'आवाज नको, मारामारी नको. आज रात्री पोलीस आले, तर आपल्यासाठी येतील, त्यांच्यासाठी नाही.',
      ],
      { to: 'raghu', k: 'over' },
    );
    S.with = k;
    r.turn(k);
    k.turn(r);
    yield* S.say(
      'kaka',
      [
        'Take this. The man at such a gate is always old, always cold, and never paid. I know. I was one.',
        'ये ले। ऐसे गेट पर आदमी हमेशा बूढ़ा होता है, ठंड खाता है, और पगार उसे मिलती नहीं। मुझे पता है। मैं भी था।',
        'हे घे. अशा गेटवरचा माणूस नेहमी म्हातारा, गारठलेला, आणि पगार न मिळालेला असतो. मला माहीत आहे. मीही होतो.',
      ],
      { to: 'raghu', k: 'close' },
    );
    k.g('give', { d: 1.5 });
    r.g('take', { d: 1.3 });
    S.cut(S.two(k, r, { d: 1.9 }));
    yield 0.7;
    k.hold('R', null);
    r.hold('R', 'flask');
    yield 0.7;
    S.with = s;
    r.turn(s);
    s.turn(r);
    yield* S.say('salim', ['And if the chai does not work?', 'और अगर चाय से काम न बना?', 'आणि चहाने काम झालं नाही तर?'], {
      to: 'raghu',
      k: 'close',
    });
    yield* S.say(
      'raghu',
      [
        'Then round the side. Somebody has bent the tin there. And quietly, Salim.',
        'तो फिर बाजू से। वहाँ किसी ने पत्रा मोड़ रखा है। और चुपचाप, सलीम।',
        'मग बाजूने. तिथे कोणीतरी पत्रा वाकवलाय. आणि गुपचूप, सलीम.',
      ],
      { to: 'salim', k: 'over', gap: 0.5 },
    );
  },
  end(S, c) {
    const N = niwas(),
      v = S.cab && VEHS.includes(S.cab) ? S.cab : PL.on || ensureTaxi();
    if (v !== PL.on) {
      if (!S.cab) Object.assign(v, { x: N.F(5.6, 8.6)[0], z: N.F(5.6, 8.6)[1], yaw: N.yaw, vx: 0, vz: 0, v: 0 });
      if (v === GAME.taxi) v.ai = 'mine';
      enterVehicle(v);
    }
    v.lights = 1;
    CAM.off = 0;
    const s = (c.sal = standIn('salim', PL.x, PL.z, 0));
    s.ride(v, 'bl');
    s.look = undefined;
    S.stay(20.8);
  },
};
/* tea with the old man. Two answers, and he will remember which */
SCN.m7_dattu = {
  firm: 1,
  place(S, c) {
    const F = (S.F = YARD.F),
      w = (c.men || []).find(q => q.old),
      d = (S.A.dattu = w
        ? w.a
        : (() => {
            const a = S.cast('dattu', ...F(...YARD.chair), YARD.yaw);
            a.sit(...F(...YARD.chair), YARD.yaw, CURB + 0.45);
            return a;
          })());
    d.drop('doze');
    d.look = undefined;
    S.set(...F(4.6, 0), 3.5);
    const r = S.hero(...F(YARD.chair[0] - 0.35, YARD.chair[1] + 1.55), YARD.yaw + PI);
    r.hold('R', 'flask');
    r.turn(d);
    S.side = -1;
    S.sky({ h: DAY.h, rain: 0, cover: 0.45 });
  },
  *run(S, c) {
    const r = S.A.raghu,
      d = S.A.dattu,
      F = S.F;
    S.cut(
      S.wide(atH(F(1.75, -1.25), 1.5), atH(F(YARD.chair[0] - 0.15, YARD.chair[1] + 0.75), 1.02), {
        p2: atH(F(2.15, -1.35), 1.45),
        d: 5,
        fov: 37,
        see: [d, r],
        name: 'the hut',
      }),
    );
    yield 0.5;
    r.g('give', { d: 1.6 });
    yield 0.7;
    r.hold('R', null);
    d.hold('R', 'glass');
    d.sip = 3;
    S.sfx('pour');
    yield 0.4;
    yield* S.say(
      'raghu',
      [
        'It is a long night, Baba. Half sugar, extra ginger.',
        'लंबी रात है, बाबा। आधी शक्कर, ज़्यादा अदरक।',
        'रात्र मोठी आहे, बाबा. अर्धी साखर, जास्त आलं.',
      ],
      { k: 'over' },
    );
    d.sip = 0;
    yield 1.4;
    yield* S.say(
      'dattu',
      [
        'Four months at this gate. Nobody from the company ever asked me if I drink tea.',
        'चार महीने से इस गेट पर हूँ। कंपनी के किसी आदमी ने नहीं पूछा, चाय पीते हो क्या।',
        'चार महिने या गेटवर आहे. कंपनीतल्या कोणीही विचारलं नाही, चहा पितोस का.',
      ],
      { k: 'over' },
    );
    yield* S.say(
      'dattu',
      [
        'For three of them they have not paid me either. So. What do you want, son? Whoever brings ginger wants something.',
        'तीन महीने की पगार भी नहीं दी। तो बोल बेटा, क्या चाहिए? अदरक डाल के लाने वाले को कुछ तो चाहिए।',
        'तीन महिन्यांचा पगारही दिला नाही. बोल बाळा, काय हवंय? आलं घालून आणणाऱ्याला काहीतरी हवं असतं.',
      ],
      { k: 'close' },
    );
    S.cut(S.close(r, d, { d: 1.6 }));
    const p = yield* S.choose(
      'dattu',
      ['What do you tell the old watchman?', 'बूढ़े चौकीदार से क्या कहोगे?', 'म्हाताऱ्या वॉचमनला काय सांगशील?'],
      [
        ['true', ['The truth', 'सच', 'खरं'], ['My friend is in the blue box.', 'मेरा दोस्त नीले डिब्बे में है।', 'माझा मित्र निळ्या डब्यात आहे.']],
        [
          'lie',
          ['A story', 'एक कहानी', 'एक थाप'],
          ['The office sent me to count the stock.', 'ऑफिस ने माल गिनने भेजा है।', 'ऑफिसने माल मोजायला पाठवलंय.'],
        ],
      ],
    );
    if (p === 'true') {
      yield* S.say(
        'raghu',
        [
          'My friend is in your blue box. He came to look, and somebody turned the key.',
          'मेरा दोस्त तुम्हारे नीले डिब्बे में है। देखने आया था, किसी ने चाबी घुमा दी।',
          'माझा मित्र तुमच्या निळ्या डब्यात आहे. बघायला आला होता, कोणीतरी चावी फिरवली.',
        ],
        { k: 'close' },
      );
      yield* S.say(
        'dattu',
        [
          'The singer? Take him, son, take him! Here. And I will send the boy with the torch for bidis.',
          'वो गवैया? ले जा बेटा, ले जा! ये ले। और टॉर्च वाले लड़के को बीड़ी लाने भेज देता हूँ।',
          'तो गवई? घेऊन जा बाळा, घेऊन जा! ही घे. आणि टॉर्चवाल्या पोराला विड्या आणायला पाठवतो.',
        ],
        { k: 'close', gap: 0.3 },
      );
    } else {
      yield* S.say(
        'raghu',
        [
          'The office sent me. Stock check. I need the key to the blue box.',
          'ऑफिस ने भेजा है। माल गिनना है। नीले डिब्बे की चाबी चाहिए।',
          'ऑफिसने पाठवलंय. माल मोजायचाय. निळ्या डब्याची चावी हवी.',
        ],
        { k: 'close' },
      );
      yield* S.say(
        'dattu',
        [
          'From the office? ... Then tell them about my pay, son.',
          'ऑफिस से? ... तो मेरी पगार की भी बात कर देना, बेटा।',
          'ऑफिसमधून? ... मग माझ्या पगाराचंही सांग हं, बाळा.',
        ],
        { k: 'close', gap: 0.6 },
      );
    }
    d.g('give', { d: 1.5, side: 'L' });
    r.g('take', { d: 1.3 });
    S.cut(S.two(r, d, { d: 2.5, ly: 1.24 }));
    yield 0.8;
    r.hold('R', 'key');
    S.sfx('clink', ['keys', 'चाबियाँ', 'चाव्या']);
    yield 1.0;
  },
  end(S, c) {
    const p = (S.pick && S.pick.dattu) || (window.PICK && window.PICK.dattu) || 'true';
    MIS.decide('dattu', p);
    c.pal = p;
    c.key = p;
    const F = YARD.F,
      q = F(4.1, 0.9);
    placePlayer(q[0], q[1], YARD.yaw + PI);
    S.yaw = YARD.yaw + PI;
  },
};
SCN.m7_found = {
  /* the doors swing open. He has been sitting on the evidence */
  place(S, c) {
    const [l, a] = YARD.box[0],
      F = (S.F = (u, v) => YARD.F(l + u, a + v));
    DEKO.setDoor(0);
    S.set(...F(4.4, 0), 3);
    const p = S.cast('pinto', ...F(-1.0, 0.1), YARD.yaw + PI / 2);
    p.sit(...F(-1.05, 0.1), YARD.yaw + PI / 2, CURB + 0.58);
    p.look = null;
    S.prop('crate', ...F(-1.05, 0.1), YARD.yaw, CURB + 0.16);
    const r = S.hero(...F(4.5, 0.35), YARD.yaw - PI / 2);
    r.look = p;
    S.side = 1;
    S.gy = CURB;
  },
  *run(S, c) {
    const r = S.A.raghu,
      p = S.A.pinto,
      F = S.F;
    S.cut(S.wide(atH(F(6.3, -1.5), 1.7), atH(F(2.6, 0.1), 1.25), { p2: atH(F(5.9, -1.2), 1.6), d: 4, fov: 42, raw: 1, name: 'the doors' }));
    S.sfx('door', ['a bolt slides back', 'कुंडी खुलती है', 'कडी सरकते']);
    let k = 0;
    yield* S.until(dt => {
      k = Math.min(1, k + dt * 1.1);
      DEKO.setDoor(smooth(0, 1, k));
      return k >= 1;
    }, 2);
    yield 0.2;
    S.cut(S.wide(atH(F(2.5, -0.35), 1.35), p, { fov: 34, dof: 0.7, foc: p, low: 0.1, raw: 1, name: 'the singer' }));
    p.look = r;
    yield 0.5;
    yield* S.say('pinto', ['Arjun! I was just about to escape.', 'अर्जुन! मैं बस भागने ही वाला था।', 'अर्जुन! मी आत्ता पळणारच होतो.'], { stay: 1 });
    r.put(...F(2.2, 0.25), YARD.yaw - PI / 2);
    yield* S.say('raghu', ['There are crumbs on your chin.', 'तेरी ठुड्डी पे बिस्कुट लगा है।', 'तुझ्या हनुवटीला बिस्कीट लागलंय.'], {
      shot: S.wide(atH(F(-0.1, -0.62), 1.62), r, { fov: 30, dof: 0.9, foc: r, low: 0.05, raw: 1, name: 'raghu in the door' }),
    });
    yield* S.say(
      'pinto',
      [
        'Forget that. Look what I am sitting on. Water meters. Tap wheels. Four hundred, and every one still has its room number.',
        'वो छोड़। देख मैं किस पे बैठा हूँ। पानी के मीटर। नल के चक्के। चार सौ, और हर एक पे कमरे का नंबर लगा है।',
        'ते सोड. बघ मी कशावर बसलोय. पाण्याची मीटरं. नळाची चाकं. चारशे, आणि प्रत्येकावर खोलीचा नंबर अजून आहे.',
      ],
      { shot: S.wide(atH(F(1.5, -0.5), 1.45), p, { fov: 29, dof: 0.9, foc: p, low: 0.08, raw: 1, name: 'pinto' }) },
    );
    S.cut(
      S.wide(atH(F(-1.0, -0.3), 1.05), atH(F(-1.75, -0.8), 0.55), {
        p2: atH(F(-1.2, -0.35), 1.0),
        d: 3,
        fov: 36,
        raw: 1,
        dof: 0.8,
        foc: atH(F(-1.7, -0.8), 0.55),
        lamp: [atH(F(-1.0, -0.2), 1.75), atH(F(-1.75, -0.8), 0.55), 1.8],
        name: 'the meters',
      }),
    );
    yield 1.2;
    yield* S.say('raghu', ['They take the water first.', 'सबसे पहले पानी काटते हैं।', 'सगळ्यात आधी पाणी तोडतात.'], {
      shot: S.wide(atH(F(-0.1, -0.62), 1.62), r, { fov: 26, dof: 1, foc: r, low: 0.05, raw: 1, name: 'raghu in the door' }),
      gap: 0.3,
    });
    p.hold('R', 'paper');
    yield* S.say(
      'pinto',
      [
        'And a list. Twenty houses. Ours is number nine.',
        'और एक लिस्ट। बीस इमारतें। हमारी नौवें नंबर पे है।',
        'आणि एक यादी. वीस इमारती. आपली नवव्या नंबरवर.',
      ],
      { shot: S.wide(atH(F(1.5, -0.5), 1.45), p, { fov: 25, dof: 1, foc: p, low: 0.1, raw: 1, name: 'pinto' }), gap: 0.3 },
    );
  },
  end(S, c) {
    const [l, a] = YARD.box[0],
      q = YARD.F(l + 4.2, a + 0.3),
      z = YARD.F(l + 3.4, a - 0.5);
    DEKO.setDoor(1);
    placePlayer(q[0], q[1], YARD.yaw + PI / 2);
    S.yaw = YARD.yaw + PI / 2;
    c.pin = standIn('pinto', z[0], z[1], YARD.yaw + PI / 2);
  },
};
/* somebody who comes along behind you, on exactly the way you went */
function comeAlong(c, a, dt, gap = 1.7) {
  const T = c.trail || (c.trail = []),
    b = a.b,
    n = T.length;
  if (a.seat) return;
  if (!PL.on && (!n || hyp(T[n - 1][0] - PL.x, T[n - 1][1] - PL.z) > 0.6)) T.push([PL.x, PL.z]);
  while (T.length > 1 && hyp(T[0][0] - b.x, T[0][1] - b.z) < 0.55) T.shift();
  const d = hyp(PL.x - b.x, PL.z - b.z);
  if (d > gap && T.length) {
    if (!a.path || a.path.pts[0] !== T[0]) a.path = { pts: [T[0], T[0]], i: 0, sp: 1.4 };
    a.path.sp = clamp(d * 0.95, 1.25, 4.6);
  } else a.path = null;
  if (PL.on && d < 14) {
    const v = PL.on;
    if (d < 2.3 + v.S.hw) {
      a.ride(v, 'bl');
      a.look = undefined;
      SFX('door');
      T.length = 0;
    } else {
      const q = toWorld(v, v.S.hw + 0.5, v.S.drv[2] - 0.6);
      a.path = { pts: [q, q], i: 0, sp: 3.2 };
    }
  }
}
SCN.m7_end = {
  /* the fishermen's jetty at the foot of the Sea Link. Whoever is hungry eats first */
  place(S, c) {
    const J = LINKJ,
      F = (S.F = spotAt(J.x, J.z, J.yaw)),
      v = (S.v = PL.on);
    if (v) exitVehicle(true);
    S.sky({ h: 21.4, rain: 0, cover: 0.35 });
    if (c.pin) {
      c.pin.leave();
      c.pin = null;
    }
    if (c.sal) {
      c.sal.leave();
      c.sal = null;
    }
    const r0 = F(1.2, -7.5);
    if (hyp(PL.x - r0[0], PL.z - r0[1]) > 90) S.go(...r0);
    S.set(...r0, 6);
    const p = S.cast('pinto', ...F(-0.6, -7.4), 0),
      m = S.cast('maushi', ...F(1.1, -5.9), 0),
      e = S.cast('meera', ...F(2.5, -6.9), 0),
      r = S.hero(...F(1.3, -8.4), 0);
    const o = F(1.2, -7.1);
    for (const a of [p, m, e, r]) a.turn(o);
    e.hold('L', 'paper', 'read');
    m.hold('L', 'tiffin');
    p.g('eat');
    S.side = 1;
    S.prop('crate', ...F(2.2, -4.9), J.yaw + 0.3);
    S.prop('crate', ...F(2.2, -4.9), J.yaw + 0.3, CURB + 0.15);
    S.prop('crate', ...F(-1.4, -5.2), J.yaw - 0.2);
  },
  *run(S, c) {
    const r = S.A.raghu,
      p = S.A.pinto,
      m = S.A.maushi,
      e = S.A.meera,
      F = S.F;
    S.other = q => (q === r ? S.with || e : r);
    S.cut(
      S.wide(atH(F(5.2, -12.6), 1.9), atH(F(0.55, -6.9), 1.2), {
        p2: atH(F(4.5, -11.8), 1.7),
        d: 7,
        fov: 40,
        see: [r, e, p],
        name: 'the jetty',
      }),
    );
    yield 1.5;
    yield* S.say(
      'maushi',
      [
        'Eat first. Then steal papers, then save the city. In that order.',
        'पहले खाना। फिर काग़ज़ चुराना, फिर शहर बचाना। इसी हिसाब से।',
        'आधी जेवण. मग कागद चोरा, मग शहर वाचवा. याच क्रमाने.',
      ],
      { to: 'pinto', k: 'close' },
    );
    yield* S.say(
      'meera',
      [
        'Twenty houses. And beside every room a note in his hand. “Room six, hard of hearing, knock twice.” “Room twelve, not before nine. She sleeps badly.”',
        'बीस इमारतें। और हर कमरे के आगे उसके हाथ का नोट। “छह नंबर, ऊँचा सुनते हैं, दो बार खटखटाओ।” “बारह नंबर, नौ से पहले नहीं। उन्हें नींद कम आती है।”',
        'वीस इमारती. आणि प्रत्येक खोलीपुढे त्याच्या हातची टीप. “सहा नंबर, कमी ऐकू येतं, दोनदा वाजवा.” “बारा नंबर, नऊच्या आधी नको. त्यांना झोप कमी लागते.”',
      ],
      { to: 'raghu', k: 'close' },
    );
    yield* S.say(
      'raghu',
      ['Who writes such a thing on a list like that?', 'ऐसी लिस्ट पर ऐसी बात कौन लिखता है?', 'अशा यादीवर असं कोण लिहितं?'],
      { to: 'meera', k: 'over' },
    );
    S.with = m;
    r.turn(m);
    yield* S.say(
      'maushi',
      [
        'A boy who was brought up well, and has forgotten it.',
        'जिसे अच्छे से पाला गया हो, और जो भूल गया हो।',
        'चांगलं वळण लागलेला, आणि ते विसरलेला मुलगा.',
      ],
      { to: 'raghu', k: 'close', gap: 0.6 },
    );
    S.with = e;
    r.turn(e);
    e.hold('R', 'camera');
    yield* S.say(
      'meera',
      [
        'Hold it to the light. Every page, tonight, before anybody misses it.',
        'रोशनी में पकड़ो। हर पन्ना, आज रात ही, इससे पहले कि किसी को पता चले।',
        'उजेडात धर. प्रत्येक पान, आज रात्रीच, कोणाला कळायच्या आत.',
      ],
      { to: 'raghu', k: 'over' },
    );
    S.sfx('click', ['camera clicks', 'कैमरे की क्लिक', 'कॅमेऱ्याचा क्लिक']);
    yield 0.7;
    /* somebody on a scooter's pillion has waited for just that */ const [x, z] = F(4.0, -9.4),
      t = S.cast('tiger', x, z, 0);
    t.walk([F(3.0, -7.4), F(4.6, -11.5), F(9, -19)], { sp: 4.6 });
    e.look = r.look = t;
    S.sfx('steps', ['running feet', 'भागते क़दम', 'धावणारी पावलं']);
    S.cut(S.wide(atH(F(-0.6, -10.2), 1.55), atH(F(3.2, -7.6), 1.3), { fov: 44, see: [], name: 'the thief' }));
    yield 0.55;
    e.hold('R', null);
    yield 0.5;
    yield* S.say('meera', ['My bag! The camera!', 'मेरा बैग! कैमरा!', 'माझी बॅग! कॅमेरा!'], { k: 'close', g: 'point', go: { at: t }, gap: 0.2 });
  },
  end(S, c) {
    const q = S.F ? S.F(1.3, -9.2) : spotAt(LINKJ.x, LINKJ.z, LINKJ.yaw)(1.3, -9.2);
    if (c.pin) {
      c.pin.leave();
      c.pin = null;
    }
    if (c.sal) {
      c.sal.leave();
      c.sal = null;
    }
    if (S.moved || !PL.on) placePlayer(q[0], q[1], LINKJ.yaw + PI);
    S.yaw = LINKJ.yaw + PI;
  },
};
const YARDTALK = [
  [
    'salim',
    [
      'One gate, one hut, one old man. And a boy with a torch who thinks he is in a film.',
      'एक गेट, एक झोपड़ी, एक बूढ़ा। और एक टॉर्च वाला लड़का, जो समझता है फ़िल्म चल रही है।',
      'एक गेट, एक टपरी, एक म्हातारा. आणि एक टॉर्चवाला पोरगा, ज्याला वाटतं सिनेमा चाललाय.',
    ],
  ],
  [
    'salim',
    ['I put my ear to the fence. He is singing in there.', 'मैंने पत्रे से कान लगाया। वो अंदर गा रहा है।', 'मी पत्र्याला कान लावला. तो आत गातोय.'],
  ],
  ['raghu', ['Then it is an emergency.', 'फिर तो इमरजेंसी है।', 'मग तर इमर्जन्सी आहे.']],
  [
    'raghu',
    [
      'Kaka says nobody hits a man who brings chai.',
      'काका कहते हैं, चाय लाने वाले को कोई नहीं मारता।',
      'काका म्हणतात, चहा आणणाऱ्याला कोणी मारत नाही.',
    ],
  ],
];
STORY.push({
  title: 'The Goods Yard',
  dev: 'गोदाम',
  act: 'Act two',
  brief: 'Pinto is locked in the builder’s yard on the maidan. Get him out quietly.',
  at: () => niwas().F(1.6, 3.4),
  medal: ['In and out without anybody noticing', () => MIS.peak < 0.55 && !MIS.alarm],
  par: 540,
  *run() {
    const k = MIS.take(),
      c = { sus: 0 },
      F = YARD.F;
    if (!k) {
      MIS.peak = 0;
      MIS.alarm = false;
    } else MIS.hour(21);
    const bad = w => {
        yardClear(c);
        if (c.pin) c.pin.leave();
        if (c.sal) c.sal.leave();
        DEKO.setDoor(0);
        DEKO.setGate(0);
        return { fail: w };
      },
      talk = L => {
        let i = 0,
          t = 6;
        return dt => {
          if (i < L.length && !UI.talking && (t -= dt) < 0) {
            SUBS.show(L[i][0], L[i][1]);
            i++;
            t = 0.4 + (i === 1 || i === 3 ? 9 : 0);
          }
        };
      };
    DEKO.setDoor(k > 1 ? 1 : 0);
    DEKO.setGate(0);
    if (k < 1) {
      yield* film('m7_open', c);
      const s = yardKerb(),
        say_ = talk(YARDTALK),
        g = goto_(s.x, s.z, 'The yard on the maidan', { veh: 1, r: 9, stop: 1, obj: 'Drive to the fenced yard on the maidan' });
      let r = g.next();
      while (!r.done) {
        const w = r.value;
        yield dt => {
          say_(dt);
          return w ? w(dt) : true;
        };
        r = g.next();
      }
      if (r.value && r.value.fail) return bad(r.value.fail);
      MIS.cp(1);
    }
    if (k < 2) {
      if (!c.sal && PL.on) {
        c.sal = standIn('salim', PL.x, PL.z, 0);
        c.sal.ride(PL.on, 'bl');
        c.sal.look = undefined;
      }
      yardMen(c, MIS.i === GAME.mission && false);
      c.sus = 0;
      let open = false,
        sing = 5,
        caught = null,
        tea = false;
      const [bl, ba] = YARD.box[0],
        door = F(bl + 3.7, ba),
        kb = F(YARD.hut[0] - 1.7, YARD.hut[1] + 0.35),
        D = c.men[0].a,
        m = marker(door[0], door[1], { icon: 'M', label: 'Blue container', r: 1.5 });
      MIS.acts = [
        () =>
          !c.key &&
          !c.pal &&
          !(c.asleep && hyp(PL.x - kb[0], PL.z - kb[1]) < 1.3) &&
          hyp(PL.x - D.b.x, PL.z - D.b.z) < 2.7 &&
          yardAt(PL.x, PL.z)[1] > YARD.chair[1] - 0.4
            ? {
                txt: 'Offer the old watchman Kaka’s chai',
                fn: () => {
                  tea = true;
                },
              }
            : null,
        () =>
          !c.key && hyp(PL.x - kb[0], PL.z - kb[1]) < 1.3
            ? {
                txt: 'Take the key of the blue container',
                fn: () => {
                  if (c.asleep) {
                    c.key = 'taken';
                    SFX('clink');
                    SUBS.cap(['a key comes off its nail', 'कील से चाबी उतरती है', 'खिळ्यावरून चावी निघते']);
                  } else {
                    c.sus = Math.min(0.97, c.sus + 0.5);
                    SUBS.show('dattu', ['Oye! Who is at my keys?', 'ओए! मेरी चाबियों को कौन छू रहा है?', 'ओय! माझ्या चाव्यांना कोण हात लावतंय?']);
                    c.asleep = false;
                    c.nap = 9;
                    D.drop('doze');
                  }
                },
              }
            : null,
        () =>
          hyp(PL.x - door[0], PL.z - door[1]) < 1.9
            ? {
                txt: c.key ? 'Open the blue container' : 'Locked. The keys hang at the watchman’s hut',
                fn: () => {
                  if (c.key) open = true;
                  else SND.ui(0);
                },
              }
            : null,
      ];
      UI.hint('The watchmen see little in the dark. Keep out of the torch and the lamps, and do not run');
      yield dt => {
        UI.obj(
          !c.inside && !c.key
            ? 'Get into the yard: the gate, or the bent sheet on the side'
            : c.key
              ? 'Open the blue container'
              : 'Find the key. It hangs at the watchman’s hut',
        );
        caught = yardWatch(c, dt);
        MIS.bar([c.sus, ['They notice you', 'नज़र पड़ रही है', 'नजर पडतेय'], 1]);
        if ((sing -= dt) < 0 && !UI.talking) {
          sing = 13;
          const d = hyp(PL.x - door[0], PL.z - door[1]);
          if (d < 30)
            SUBS.show(
              'pinto',
              [
                [
                  '♪ My heart is a taxi, the meter is running ... ♪',
                  '♪ दिल मेरा टैक्सी, मीटर है चालू ... ♪',
                  '♪ दिल माझं टॅक्सी, मीटर आहे चालू ... ♪',
                ],
                ['♪ ... and nobody wants to go to Kurla. ♪', '♪ ... और कुर्ला कोई जाता नहीं। ♪', '♪ ... आणि कुर्ल्याला कोणी जात नाही. ♪'],
              ][(rng() * 2) | 0],
            );
        }
        return caught || open || tea;
      };
      while (tea && !caught) {
        tea = false;
        yield* film('m7_dattu', c);
        if (c.pal === 'true') {
          const T = c.men.find(w => w.torch);
          if (T) {
            T.off = true;
            MIS.torch = null;
            T.a.hold('R', null);
            T.a.walk([F(1, -6), F(3.9, -1.2), F(3.9, 4), F(-12, 11)], { sp: 1.6 });
            MIS.world.push({ a: T.a, t: 26 });
          }
        }
        yield dt => {
          UI.obj('Open the blue container');
          caught = yardWatch(c, dt);
          MIS.bar([c.sus, ['They notice you', 'नज़र पड़ रही है', 'नजर पडतेय'], 1]);
          return caught || open;
        };
      }
      unmark(m);
      if (caught) {
        SFX('whistle');
        SUBS.cap(['a whistle', 'सीटी', 'शिट्टी']);
        return bad('The watchmen saw you');
      }
      MIS.acts = null;
      yield* film('m7_found', c);
      MIS.cp(2);
    } else {
      const q = F(4.6, 6);
      c.pin = standIn('pinto', q[0], q[1], YARD.yaw);
      c.men = [];
      c.key = 'taken';
    }
    /* out again, with the loudest man of the union. If they see you now, it is a race to the cab */
    let run = false;
    UI.hint('Pinto follows your steps. Go when the torch looks the other way');
    const cab = () => PL.on || (GAME.taxi && hyp(GAME.taxi.x - PL.x, GAME.taxi.z - PL.z) < 90 ? GAME.taxi : ensureTaxi()),
      v0 = cab(),
      m2 = marker(v0.x, v0.z, { icon: 'M', label: 'The cab', r: 2.4 });
    c.sus = Math.min(c.sus, 0.3);
    let t = 0;
    yield dt => {
      t += dt;
      comeAlong(c, c.pin, dt);
      if (!run && c.men.length) {
        if (yardWatch(c, dt)) {
          run = MIS.alarm = true;
          MIS.torch = null;
          SFX('whistle');
          SUBS.show('tiger', ['Thief! Thief! Shut the gate!', 'चोर! चोर! गेट बंद करो!', 'चोर! चोर! गेट बंद करा!']);
          for (const w of c.men)
            if (!w.old && !w.off) {
              const b = w.a.b,
                f = makeFoe(TURF[0], b.x, b.z, { hp: 34, arm: 0, mad: true });
              f.o = CAST[w.id].wear();
              f.yaw = b.yaw;
              f.cd = 1.2;
              w.a.leave();
              w.off = true;
              (c.foes = c.foes || []).push(f);
            }
          MIS.bar();
        } else MIS.bar([c.sus, ['They notice you', 'नज़र पड़ रही है', 'नजर पडतेय'], 1]);
      }
      const p = c.pin,
        in_ = p.seat && PL.on;
      UI.obj(run ? 'Run! Get Pinto to the cab' : PL.on && !p.seat ? 'Wait for Pinto' : 'Get Pinto to the cab');
      m2.x = v0.x;
      m2.z = v0.z;
      m2.hide = !!PL.on;
      return in_;
    };
    unmark(m2);
    yardClear(c);
    for (const f of c.foes || []) {
      f.life = 14;
    }
    {
      const J = LINKJ,
        q = spotAt(J.x, J.z, J.yaw)(1.2, -12),
        L = [
          [
            'pinto',
            [
              'You know what I was thinking in there? Nobody ever asks a taxi driver what he is thinking.',
              'पता है अंदर मैं क्या सोच रहा था? टैक्सीवाले से कोई नहीं पूछता कि वो क्या सोच रहा है।',
              'आत मी काय विचार करत होतो माहितीय? टॅक्सीवाल्याला कोणी विचारतच नाही, तो काय विचार करतोय.',
            ],
          ],
          ['raghu', ['What were you thinking?', 'क्या सोच रहा था?', 'काय विचार करत होतास?']],
          ['pinto', ['Biscuits, mostly.', 'ज़्यादातर बिस्कुट।', 'बहुतेक बिस्किटं.']],
          [
            'pinto',
            [
              'Take me to my Maushi at the jetty. She will feed us, and she never asks.',
              'मुझे जेट्टी पे मौशी के पास ले चल। खिलाएगी भी, और कुछ पूछेगी भी नहीं।',
              'मला जेट्टीवर मावशीकडे घेऊन चल. जेवूही घालेल, आणि काही विचारणारही नाही.',
            ],
          ],
        ],
        say_ = talk(L),
        s = roadSpot(q[0], q[1], 400, 5),
        g = goto_(s.x, s.z, 'The jetty', { veh: 1, r: 14, stop: 1, obj: 'Take Pinto to his Maushi at the fishermen’s jetty' });
      let r = g.next();
      while (!r.done) {
        const w = r.value;
        yield dt => {
          say_(dt);
          return w ? w(dt) : true;
        };
        r = g.next();
      }
      if (r.value && r.value.fail) return bad(r.value.fail);
    }
    yield* film('m7_end', c);
    DEKO.setDoor(0);
    return MIS.pay(1100);
  },
});
SCN.m7_open.again = () => ({});
SCN.m7_dattu.again = () => ({});
SCN.m7_found.again = () => ({});
SCN.m7_end.again = () => ({});
