/* ============================================================
   13ci  HANDVIEW: looking into arms and hands while the game runs. HANDVIEW.on = true (or ?hands=1 in the address) draws lines over everybody near the lens: bones (green, yellow beyond half of a joint's range,
         red beyond it), axes of the hands, where each hand was sent and how far it is from there, the wish of the elbow, ranges of the fingers, grip and contact points, solid shapes and depth,
         centre of gravity over the feet, gaze; and a small table with the numbers. HANDVIEW.show picks the layers, HANDVIEW.who = one person only, HANDVIEW.angles(left) = the joints of an arm.
         Whatever goes over its limit is kept in HANDVIEW.log with the whole pose: HANDVIEW.play(n) draws it again as a ghost, HANDVIEW.save() gives the log as text for the tests.
         Nothing of this is hooked in before it is switched on for the first time
   ============================================================ */
const HANDVIEW = (() => {
  const HV = {
    who: null /* one person, or null = everybody near */,
    far: 7 /* metres from the lens */,
    show: { bones: 1, axes: 1, goals: 1, ranges: 1, grips: 1, contacts: 1, shapes: 1, mass: 1, gaze: 1, table: 1 },
    log: [],
    most: 60 /* poses kept */,
    pictures: true /* a picture of the canvas goes into the log with every fault */,
    ghost: null,
  };
  const D = 180 / PI,
    SEGMENTS = 14000,
    HANDS = [
      { l: true, n: 'L', u: 7, f: 8, h: 9, F: 25 },
      { l: false, n: 'R', u: 11, f: 12, h: 13, F: 40 },
    ];
  /* degrees: [most, comfortable]; millimetres for miss and depth. The arm solver's own table is used when there is one */
  const LIMIT = {
      bend: [75, 37],
      stretch: [65, 32],
      thumbwards: [20, 10],
      littlewards: [30, 15],
      roll: [80, 65],
      elbow: [145, 140],
      hinge: [35, 25],
      miss: [20, 10],
      depth: [10, 5],
    },
    FINGER = [
      [-20, 90],
      [0, 110],
      [0, 75],
    ];
  let mesh = null,
    P = null,
    C = null,
    n = 0,
    hooked = false,
    on = false,
    table = null,
    rows = [],
    due = [];
  const goal = new Map(); /* person -> where his hands were sent in this picture */

  /* ---------- lines ---------- */
  function line(ax, ay, az, bx, by, bz, c, d = c) {
    if (n >= SEGMENTS || !(ax + ay + az + bx + by + bz < 1e9)) return;
    const i = n++ * 6;
    P[i] = ax;
    P[i + 1] = ay;
    P[i + 2] = az;
    P[i + 3] = bx;
    P[i + 4] = by;
    P[i + 5] = bz;
    for (let e = 0; e < 3; e++) {
      C[i + e] = c[e];
      C[i + 3 + e] = d[e];
    }
  }
  const seg = (a, b, c, d) => line(a[0], a[1], a[2], b[0], b[1], b[2], c, d),
    joint = i => [WP[i * 3], WP[i * 3 + 1], WP[i * 3 + 2]],
    plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
    minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    unit = a => {
      const l = Math.hypot(a[0], a[1], a[2]) || 1;
      return [a[0] / l, a[1] / l, a[2] / l];
    },
    star = (p, r, c) => {
      line(p[0] - r, p[1], p[2], p[0] + r, p[1], p[2], c);
      line(p[0], p[1] - r, p[2], p[0], p[1] + r, p[2], c);
      line(p[0], p[1], p[2] - r, p[0], p[1], p[2] + r, c);
    },
    ring = (p, r, a, b, c, k = 10) => {
      for (let i = 0; i < k; i++) {
        const s = (i / k) * TAU,
          t = ((i + 1) / k) * TAU;
        seg(plus(plus(p, a, r * Math.cos(s)), b, r * Math.sin(s)), plus(plus(p, a, r * Math.cos(t)), b, r * Math.sin(t)), c);
      }
    };
  const GREEN = [0.25, 1, 0.45],
    YELLOW = [1, 0.85, 0.2],
    RED = [1, 0.15, 0.12],
    CYAN = [0.2, 0.9, 1],
    BLUE = [0.35, 0.45, 1],
    PINK = [1, 0.35, 0.9],
    WHITE_ = [1, 1, 1],
    GREY = [0.45, 0.5, 0.55];
  const heat = (v, L) => (v > L[0] ? RED : v > L[1] ? YELLOW : GREEN);

  /* ---------- directions of the resting hand, once per skeleton, in the frame of each joint ---------- */
  const REST = new Map();
  function rest(sk) {
    let r = REST.get(sk);
    if (r) return r;
    const M = sk.rest,
      at = i => [M[i * 12 + 3], M[i * 12 + 7], M[i * 12 + 11]],
      into = (j, v) => [0, 1, 2].map(k => M[j * 12 + k] * v[0] + M[j * 12 + 4 + k] * v[1] + M[j * 12 + 8 + k] * v[2]);
    r = HANDS.map(({ u, f, h, F }) => {
      const X = unit(minus(at(F + 6), at(h))),
        side = minus(at(F + 3), at(F + 12));
      let N = unit(cross(X, side));
      if (dot(minus(at(F + 2), at(h)), N) < 0) N = N.map(v => -v); /* the thumb lies on the side of the palm */
      const T = unit(
          minus(
            side,
            X.map(v => v * dot(side, X)),
          ),
        ),
        A = unit(minus(at(h), at(f))),
        arm = unit(minus(at(h), at(u))),
        front = unit([-arm[0] * arm[2], -arm[1] * arm[2], 1 - arm[2] * arm[2]]);
      return {
        X: into(h, X),
        N: into(h, N),
        T: into(h, T),
        front: into(u, front),
        bend0: Math.atan2(-dot(A, N), dot(A, X)) * D,
        side0: Math.asin(clamp(-dot(A, T), -1, 1)) * D,
        fin: Array.from({ length: 15 }, (_, i) => {
          const b = F + i,
            d = i % 3 < 2 ? unit(minus(at(b + 1), at(b))) : unit(minus(at(b), at(b - 1))),
            m = unit(minus(at(F + i - (i % 3)), at(h))),
            k = dot(m, N);
          return {
            d: into(b, d),
            n: into(b, N),
            m: into(
              h,
              unit(
                minus(
                  m,
                  N.map(v => v * k),
                ),
              ),
            ),
          };
        }),
      };
    });
    REST.set(sk, r);
    return r;
  }
  const turned = (j, v) => {
    const o = [0, 0, 0];
    qv(o, 0, WQ, j * 4, v[0], v[1], v[2]);
    return o;
  };
  /* the joints of one arm in degrees: bend towards the palm, side towards the thumb, roll palm up, elbow, hinge = how far the elbow bends beside its crease */
  function readArm(S, r) {
    const { u, f, h, l } = S,
      a = unit(minus(joint(h), joint(f))),
      up = unit(minus(joint(f), joint(u))),
      X = turned(h, r.X),
      N = turned(h, r.N),
      T = turned(h, r.T),
      o = { bend: Math.atan2(-dot(a, N), dot(a, X)) * D - r.bend0, side: Math.asin(clamp(-dot(a, T), -1, 1)) * D - r.side0 };
    o.elbow = Math.acos(clamp(dot(up, a), -1, 1)) * D;
    const bone = unit(cross(up, turned(u, r.front)));
    let H = bone;
    o.hinge = 0;
    if (o.elbow > 22) {
      H = unit(cross(up, a));
      o.hinge = Math.acos(clamp(dot(H, bone), -1, 1)) * D;
    }
    /* the palm's direction without the bend of the wrist, about the forearm */
    const ax = cross(X, a),
      c = dot(X, a),
      k = dot(ax, N) / (1 + Math.max(-0.99, c)),
      m = plus(
        plus(
          N.map(v => v * c),
          cross(ax, N),
        ),
        ax,
        k,
      ),
      z = l ? H : H.map(v => -v),
      g = Math.atan2(dot(m, cross(a, z)), dot(m, z)) * D;
    o.roll = l ? -g : g;
    return Object.assign(o, { X, N, T, crease: bone, across: H });
  }

  /* ---------- one person, straight after he has been drawn: his solved skeleton is still in WP and WQ ---------- */
  const TRUNK = [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [3, 6],
      [3, 10],
      [6, 7],
      [10, 11],
      [0, 14],
      [0, 18],
      [14, 15],
      [15, 16],
      [16, 17],
      [18, 19],
      [19, 20],
      [20, 21],
    ],
    /* share of the body's weight between two joints (adults, rounded): trunk, head, arms, legs */
    MASS = [
      [0, 1, 0.14],
      [1, 3, 0.35],
      [4, 5, 0.081],
      [7, 8, 0.028],
      [11, 12, 0.028],
      [8, 9, 0.022],
      [12, 13, 0.022],
      [14, 15, 0.1],
      [18, 19, 0.1],
      [15, 16, 0.061],
      [19, 20, 0.061],
    ];
  function look(c) {
    const S = HV.show,
      r = rest(SK),
      G = goal.get(c) || {},
      faults = [],
      full = NBn === NB,
      text = [];
    const see = (name, v, L, unit_ = '°') => {
      if (v > L[0]) faults.push([name, +v.toFixed(1), L[0]]);
      return `${name} ${v.toFixed(0)}${unit_}`;
    };
    if (S.bones) for (const [a, b] of TRUNK) seg(joint(a), joint(b), GREY);
    for (const A of HANDS) {
      const e = A.l ? 0 : 1,
        o = readArm(A, r[e]),
        g = G[A.n],
        W = joint(A.h);
      const wrist = Math.max(
        o.bend / LIMIT.bend[0],
        -o.bend / LIMIT.stretch[0],
        o.side / LIMIT.thumbwards[0],
        -o.side / LIMIT.littlewards[0],
      );
      if (S.bones) {
        seg(joint(A.u), joint(A.f), heat(o.hinge, LIMIT.hinge));
        seg(joint(A.f), W, heat(Math.abs(o.roll), LIMIT.roll));
        const c1 = heat(wrist, [1, 0.5]);
        for (let f = 0; f < 5; f++) seg(W, full ? joint(A.F + f * 3) : plus(W, o.X, 0.1 * RS), c1);
      }
      if (full) {
        /* every finger bone in the colour of its joint; at the knuckles the range of the first joint */
        let d0 = null,
          n0 = null;
        for (let i = 0; i < 15; i++) {
          const q = r[e].fin[i],
            b = A.F + i,
            d = turned(b, q.d),
            nn = turned(b, q.n),
            base = i % 3 === 0,
            m = base ? turned(A.h, q.m) : d0,
            v = base ? Math.atan2(dot(d, o.N), dot(d, m)) * D : Math.atan2(dot(d, n0), dot(d, d0)) * D,
            L = FINGER[i % 3],
            p = joint(b),
            end = i % 3 < 2 ? joint(b + 1) : plus(p, d, 0.02 * RS),
            thumb = i < 3,
            out = !thumb && (v > L[1] + 5 || v < L[0] - 5);
          if (S.bones) seg(p, end, out ? RED : v > L[1] * 0.8 && !thumb ? YELLOW : GREEN);
          if (S.ranges && base && !thumb)
            for (const w of L) seg(p, plus(plus(p, m, 0.018 * RS * Math.cos(w / D)), o.N, 0.018 * RS * Math.sin(w / D)), GREY);
          if (out)
            faults.push([
              `${A.n} ${['thumb', 'index', 'middle', 'ring', 'little'][(i / 3) | 0]} joint ${(i % 3) + 1}`,
              +v.toFixed(0),
              v > 0 ? L[1] : L[0],
            ]);
          d0 = d;
          n0 = nn;
        }
      }
      if (S.axes) {
        seg(W, plus(W, o.X, 0.07), [1, 0.2, 0.2]);
        seg(W, plus(W, o.N, 0.07), [0.2, 1, 0.2]);
        seg(W, plus(W, o.T, 0.07), [0.3, 0.5, 1]);
        /* at the elbow: where its crease points, and the way it really bends */ const E = joint(A.f);
        seg(E, plus(E, o.crease, 0.06), WHITE_);
        if (o.elbow > 22) seg(E, plus(E, o.across, 0.06), heat(o.hinge, LIMIT.hinge));
      }
      let miss = 0,
        grip = '';
      if (g && S.goals) {
        miss = Math.hypot(W[0] - g.x, W[1] - g.y, W[2] - g.z) * 1000;
        star([g.x, g.y, g.z], 0.018, CYAN);
        if (g.w > 0.98) seg(W, [g.x, g.y, g.z], miss > LIMIT.miss[0] ? RED : CYAN);
        const el = joint(A.f);
        seg(el, plus(el, unit(g.pole), 0.12), BLUE);
      }
      if (S.grips && full) {
        /* the hollow of the hand, and the pads of the fingers where the grips know them */
        const q = hollow(A.l),
          H = plus(
            W,
            turned(
              A.h,
              q.map(v => v * RS),
            ),
          );
        star(H, 0.008, PINK);
        if (typeof GRIP !== 'undefined' && GRIP.pads)
          try {
            const p = GRIP.pads(A.l, c),
              put = v => plus(W, turned(A.h, [v[0] * RS, v[1] * RS, v[2] * RS]));
            for (const f of ['thumb', 'index', 'middle', 'ring', 'little', 'side']) {
              const at = put(p[f]);
              star(at, 0.004, PINK);
              seg(at, plus(at, turned(A.h, [p[f][3], p[f][4], p[f][5]]), 0.012), PINK);
            }
            for (const v of p.palm) star(put(v), 0.002, PINK);
            /* the thing in the grip: where its card says it stands, and the gap of every finger to it */ const F =
              GRIP.held && GRIP.held[A.l ? 0 : 1];
            if (F) {
              const q = GRIP.place(A.l, F);
              star([q[0], q[1], q[2]], 0.012, CYAN);
              grip = `grip ${F.thing.name || F.thing.shape || ''}${F.gap ? ', gaps ' + Array.from(F.gap, v => (+v).toFixed(1)).join(' ') + ' mm' : ''}`;
            }
          } catch (er) {
            HV.oops = er.message;
          }
      }
      let depth = 0,
        what = '';
      if (typeof TOUCH !== 'undefined')
        try {
          if (S.contacts) {
            const t = TOUCH.last && TOUCH.last(c, A.l);
            if (t && t.on) {
              star([t.x, t.y, t.z], 0.01, YELLOW);
              seg([t.x, t.y, t.z], plus([t.x, t.y, t.z], [t.nx, t.ny, t.nz], 0.05), YELLOW);
            }
          }
          const q = TOUCH.depth && TOUCH.depth(c, A.l);
          if (q && q.mm > 0) {
            depth = q.mm;
            what = q.what || '';
            seg(W, plus(W, [q.x, q.y, q.z]), RED);
          }
        } catch (er) {
          HV.oops = er.message;
        }
      text.push(
        `${A.n}: ` +
          [
            o.bend >= 0 ? see('bend', o.bend, LIMIT.bend) : see('stretch', -o.bend, LIMIT.stretch),
            o.side >= 0 ? see('to thumb', o.side, LIMIT.thumbwards) : see('to little', -o.side, LIMIT.littlewards),
            see(o.roll >= 0 ? 'palm up' : 'palm down', Math.abs(o.roll), LIMIT.roll),
            see('elbow', o.elbow, LIMIT.elbow),
            see('sideways', o.hinge, LIMIT.hinge),
            g ? (g.w > 0.98 ? see('miss', miss, LIMIT.miss, ' mm') : 'miss –') + ` (weight ${g.w.toFixed(2)})` : 'free',
            depth ? see('in ' + what, depth, LIMIT.depth, ' mm') : '',
            grip,
          ]
            .filter(Boolean)
            .join(' · '),
      );
    }
    if (S.shapes && typeof TOUCH !== 'undefined' && TOUCH.shapes)
      try {
        const q = TOUCH.shapes(c),
          a = [camera.matrixWorld.elements[0], camera.matrixWorld.elements[1], camera.matrixWorld.elements[2]],
          b = [camera.matrixWorld.elements[4], camera.matrixWorld.elements[5], camera.matrixWorld.elements[6]];
        for (let i = 0; i + 3 < q.balls.length; i += 4)
          ring([q.balls[i], q.balls[i + 1], q.balls[i + 2]], q.balls[i + 3], a, b, [0.5, 0.35, 0.15], 8);
        for (const L of q.rings)
          for (let i = 0; i < L.length; i += 3) {
            const j = (i + 3) % L.length;
            line(L[i], L[i + 1], L[i + 2], L[j], L[j + 1], L[j + 2], [0.2, 0.35, 0.3]);
          }
      } catch (er) {
        HV.oops = er.message;
      }
    if (S.mass) {
      const m = [0, 0, 0];
      let w = 0;
      for (const [a, b, k] of MASS) {
        for (let e = 0; e < 3; e++) m[e] += ((WP[a * 3 + e] + WP[b * 3 + e]) / 2) * k;
        w += k;
      }
      for (let e = 0; e < 3; e++) m[e] /= w;
      const fl = Math.min(WP[17 * 3 + 1], WP[21 * 3 + 1]) - 0.02,
        a = joint(17),
        b = joint(21),
        dx = b[0] - a[0],
        dz = b[2] - a[2],
        t = clamp(((m[0] - a[0]) * dx + (m[2] - a[2]) * dz) / (dx * dx + dz * dz || 1), 0, 1),
        off = hyp(m[0] - a[0] - dx * t, m[2] - a[2] - dz * t),
        stands = c.st !== 'sit' && c.st !== 'drive' && c.st !== 'ride' && !(c.sp > 0.3);
      const col = stands && off > 0.2 * RS ? RED : GREEN;
      ring(m, 0.03, [1, 0, 0], [0, 1, 0], col);
      seg(m, [m[0], fl, m[2]], col);
      seg([a[0], fl, a[2]], [b[0], fl, b[2]], GREY);
    }
    if (S.gaze) {
      const h = typeof headDir === 'function' ? headDir(new V3(), 0, 0, 1) : new V3(Math.sin(c.yaw), 0, Math.cos(c.yaw)),
        q = typeof headPt === 'function' ? headPt(0, 0.078, 0.095).slice() : joint(5);
      seg(q, plus(q, [h.x, h.y, h.z], 0.8), WHITE_);
      const T = c.cine && (typeof c.cine.look === 'function' ? c.cine.look() : c.cine.look),
        t = T && T.eye ? T.eye() : Array.isArray(T) ? T : null;
      if (t) seg(q, t, [0.6, 0.6, 1]);
    }
    /* what is attached and how much of each layer is in */
    const has = [];
    if (c.cine) {
      for (const s of ['L', 'R']) if (c.cine.h[s]) has.push(`${s} holds ${c.cine.h[s].k} as ${c.cine.h[s].pose}`);
      for (const q of c.cine.ges)
        has.push(`${q.k} ${(smooth(0, q.in, q.t) * (1 - (q.d > 900 ? 0 : smooth(q.d - q.out, q.d, q.t)))).toFixed(2)}`);
    }
    if (c.weapon || (c.arm && c.arm.gun)) has.push('weapon ' + (c.weapon || c.arm.gun));
    if (c === PL.person && PL.item) has.push('carries ' + PL.item);
    const ho = holdOf(c);
    if (ho) has.push('hold ' + ho);
    if (c.ges) has.push('habit ' + c.ges.n);
    if (c.mg && c.mg.k) has.push('gesture ' + c.mg.k);
    rows.push(
      `<b>${c === PL.person ? 'player' : (c.cine && c.cine.id) || c.role || 'person'} ${c.id}</b> ${c.st}${c.cl ? ' / ' + c.cl.n + ' ' + (c.bl ?? 1).toFixed(2) : ''}${has.length ? ' · ' + has.join(' · ') : ''}<br>${text.join('<br>')}`,
    );
    if (faults.length) keep(c, faults, G);
  }

  /* ---------- the log: one entry for a person and a kind of fault, not more than one a second ---------- */
  function keep(c, faults, G) {
    const now = GU.uTime.value,
      key = faults.map(f => f[0].replace(/ \d.*/, '')).join(),
      T = c.hvT || (c.hvT = {});
    if (now - (T[key] ?? -9) < 1 || HV.log.length >= HV.most) return;
    T[key] = now;
    const e = {
      t: +now.toFixed(2),
      id: c.id,
      who: (c.cine && c.cine.id) || c.role || '',
      type: c.o.ty,
      size: RS,
      fat: c.o.fat || 0,
      st: c.st,
      hold: holdOf(c),
      clip: c.cl && c.cl.n,
      ges: c.cine
        ? c.cine.ges.map(q => [q.k, +q.t.toFixed(2)])
        : c.ges
          ? [[c.ges.n, +c.ges.t.toFixed(2)]]
          : c.mg && c.mg.k
            ? [[c.mg.k, +c.mg.t.toFixed(2)]]
            : [],
      film: typeof CINE !== 'undefined' && CINE.S ? [CINE.S.name, +CINE.S.t.toFixed(2)] : null,
      faults,
      goal: { L: G.L, R: G.R },
      P: Array.from(WP.subarray(0, NBn * 3), v => +v.toFixed(4)),
      Q: Array.from(WQ.subarray(0, NBn * 4), v => +v.toFixed(5)),
    };
    HV.log.push(e);
    if (HV.pictures) due.push(e);
  }
  HV.save = () => JSON.stringify(HV.log.map(e => Object.assign({}, e, { picture: undefined })));
  HV.play = i => {
    HV.ghost = typeof i === 'object' ? i : HV.log[i] || null;
    return HV.ghost && { faults: HV.ghost.faults, film: HV.ghost.film, st: HV.ghost.st, hold: HV.ghost.hold };
  };
  function drawGhost(e) {
    const p = i => [e.P[i * 3], e.P[i * 3 + 1], e.P[i * 3 + 2]],
      par = HUM.sk.m.par;
    for (let i = 1; i < e.P.length / 3; i++) if (i < 22 || i > 24) seg(p(par[i]), p(i), PINK);
    for (const k of ['L', 'R']) if (e.goal[k]) star([e.goal[k].x, e.goal[k].y, e.goal[k].z], 0.02, CYAN);
  }

  /* ---------- put in at the first switch-on ---------- */
  function hook() {
    hooked = true;
    const g = new THREE.BufferGeometry();
    P = new Float32Array(SEGMENTS * 6);
    C = new Float32Array(SEGMENTS * 6);
    for (const [k, a] of [
      ['position', P],
      ['color', C],
    ])
      g.setAttribute(k, new THREE.BufferAttribute(a, 3).setUsage(THREE.DynamicDrawUsage));
    mesh = new THREE.LineSegments(
      g,
      new THREE.LineBasicMaterial({ vertexColors: true, depthTest: false, depthWrite: false, transparent: true, toneMapped: false }),
    );
    mesh.frustumCulled = false;
    mesh.renderOrder = 999;
    mesh.layers.set(LAYER_FX);
    scene.add(mesh);
    table = document.createElement('div');
    table.style.cssText =
      'position:fixed;left:8px;top:8px;z-index:99;max-width:60vw;font:12px/1.35 monospace;color:#dfe;background:rgba(0,0,0,.6);padding:6px 9px;pointer-events:none;white-space:normal';
    document.body.appendChild(table);
    const re = reach;
    reach = function (c, limb, x, y, z, px, py, pz, w = 1, world) {
      if (on && (limb === 'L' || limb === 'R') && w > 0.02) {
        const o = [x, y, z],
          q = [0, 0, 0];
        if (!world) toW(o, x, y, z);
        qv(q, 0, RQ, 0, px, py, pz);
        let G = goal.get(c);
        if (!G) goal.set(c, (G = {}));
        G[limb] = { x: o[0], y: o[1], z: o[2], w, pole: q };
      }
      return re(c, limb, x, y, z, px, py, pz, w, world);
    };
    const dp = drawPerson;
    drawPerson = function (c, l) {
      if (!on) return dp(c, l);
      const r0 = HUM.rows;
      goal.delete(c);
      dp(c, l);
      /* only who was posed on the processor has a skeleton of his own */ if (HUM.rows === r0 || (HV.who && c !== HV.who)) return;
      if (hyp(c.x - camera.position.x, c.z - camera.position.z) < HV.far && Math.abs(c.y + 1 - camera.position.y) < 4) look(c);
    };
    HOOK.draw.push(() => {
      if (!on) return;
      if (HV.ghost) drawGhost(HV.ghost);
      const g = mesh.geometry;
      g.setDrawRange(0, n * 2);
      g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true;
      mesh.visible = n > 0;
      n = 0;
      if (HV.show.table)
        table.innerHTML =
          rows.slice(0, 6).join('<br>') +
          (HV.log.length
            ? `<br>kept: ${HV.log.length}, last: ${HV.log[HV.log.length - 1].faults.map(f => f.slice(0, 2).join(' ')).join(', ')}`
            : '');
      table.style.display = HV.show.table ? '' : 'none';
      rows = [];
    });
    const rf = renderFrame;
    renderFrame = function (...a) {
      const r = rf.apply(this, a);
      if (on && due.length) {
        /* straight after drawing the picture is still in the canvas */ let u = null;
        try {
          u = renderer.domElement.toDataURL('image/jpeg', 0.6);
        } catch (er) {
          HV.oops = er.message;
        }
        for (const e of due) e.picture = u;
        due = [];
      }
      return r;
    };
  }
  Object.defineProperty(HV, 'on', {
    get: () => on,
    set(v) {
      if (v && !hooked) hook();
      on = !!v;
      if (mesh) mesh.visible = on;
      if (table) table.style.display = on ? '' : 'none';
      goal.clear();
      n = 0;
      rows = [];
    },
  });
  /* the address may ask for it: ?hands=1 */
  HOOK.load.push(() => {
    if (PARAMS.get('hands')) HV.on = true;
  });
  /* the joints of one arm of the person solved last, in degrees */
  HV.angles = l => readArm(HANDS[l ? 0 : 1], rest(SK)[l ? 0 : 1]);
  return HV;
})();
