/* ============================================================
   18m1b  M06 "WRONG PASSENGER": a thin man with a dry umbrella wants to be driven past the doors of the old lanes, slowly. He counts them.
          Three things the player has not done before: look into the mirror at the right moment and notice things, crawl past a row of doors, and hide a black and yellow taxi among black and yellow taxis
   ============================================================ */
const M6 = { P: null, c: null, marks: null };
/* the places of the night: where he waits, the row of doors, the taxi rank, his own lane, the blue fence */
const m6Place = () =>
  M6.P ||
  (M6.P = (() => {
    const lane = e => e.cls < 5 && e.len > 14,
      kerb = (x, z, d = 1, f = lane) => {
        const q = nearestEdge(x, z, 70, f),
          s = d > 0 ? q.s : q.e.len - q.s,
          o = laneAt(q.e, d, s, q.e.hw - 1.15, {});
        return { x: o.x, z: o.z, yaw: Math.atan2(o.dx, o.dz), e: q.e, d, s };
      },
      E = (x, z) => nearestEdge(x, z, 40, lane).e;
    /* two steps further on, or a lamp post stands between the window and the lens */ const on = (q, a) => {
        const [x, z] = spotAt(q.x, q.z, q.yaw)(0, a);
        return { ...q, x, z };
      },
      P = {
        start: on(kerb(86, -872), 2.4),
        gag: kerb(172, -1276),
        rank: kerb(366, -1202, 1, e => e.cls < 2),
        fence: kerb(255, -1219),
        doors: [E(33, -1160), E(50, -1220), E(120, -1251)],
        own: E(131, -1077),
      };
    P.slow1 = new Set(P.doors.map(e => e.i));
    P.slow2 = new Set([P.own.i]);
    return P;
  })());
/* houses that look at one of these streets, in the order one passes them: [{ x, z, yaw, at }] */
function m6Doors(edges, dir, from, to, n) {
  const at = new Map();
  let L = 0;
  for (const e of edges) {
    at.set(e.i, L);
    L += e.len;
  }
  const out = [];
  for (let i = 0; i < MAP.nb; i++) {
    if (!edges.some(e => hyp(MAP.bx[i] - e.p[0], MAP.bz[i] - e.p[1]) < e.len + 30)) continue;
    const b = bInfo(i),
      s = Math.sin(b.yaw),
      c = Math.cos(b.yaw),
      x = b.x + (s * b.d) / 2,
      z = b.z + (c * b.d) / 2,
      q = nearestEdge(x, z, 15, e => at.has(e.i));
    if (!q || q.d > 12.5 || b.w < 3) continue;
    const o = edgeAt(q.e, q.s, {});
    if ((o.x - x) * s + (o.z - z) * c < q.d * 0.75) continue;
    const p = at.get(q.e.i) + (dir > 0 ? q.s : q.e.len - q.s);
    if (p < from || p > to) continue;
    const l = b.w / 2 - 0.36;
    out.push({ x: x + c * l + s * 0.07, z: z - s * l + c * 0.07, yaw: b.yaw, at: p });
  }
  out.sort((a, b) => a.at - b.at);
  const R = [];
  for (let k = 0; k < n; k++) {
    const want = from + ((to - from) * (k + 0.5)) / n;
    let best = null,
      d = 1e9;
    for (const q of out) {
      if (R.includes(q)) continue;
      const e = Math.abs(q.at - want);
      if (e < d) {
        d = e;
        best = q;
      }
    }
    if (best) R.push(best);
  }
  return R.sort((a, b) => a.at - b.at);
}
HOOK.load.push(() => {
  M6.marks = Array.from({ length: 11 }, (_, i) => A1B.sheet(i, 0.62, 0.62, { deep: 1, road: 1 }));
});
/* seven doors on the chawl street, three in his own lane, and the eleventh is his own shutter */
function m6Marks() {
  if (M6.L) return M6.L;
  const P = m6Place(),
    A = m6Doors(P.doors, 1, 14, 268, 7),
    B = m6Doors([P.own], 1, 12, 150, 9),
    g = typeof rtW === 'function' ? rtW(4.76, 0.03) : null,
    own = g ? { x: g[0], z: g[1], yaw: RTH.yaw, y: 2.02 } : null,
    q = [131.6, -1082],
    C = B.filter(b => hyp(b.x - q[0], b.z - q[1]) > 13);
  const L = [...A, ...[C[0], C[2] || C[1], C[4] || C[2]].filter(Boolean)];
  const last = own || B.find(b => !L.includes(b)) || { x: q[0], z: q[1], yaw: 0.2144 };
  last.own = 1;
  /* he comes from the station end: what lies behind the garage is counted after it, but the garage has the last number */ L.push(last);
  M6.L = L.map((o, i) => ({ ...o, y: o.y || 1.62, n: i, at: undefined }));
  return M6.L;
}
function m6Paint(on) {
  if (!M6.marks) return;
  m6Marks().forEach((o, i) => {
    const m = M6.marks[i];
    if (!m) return;
    m.visible = !!on;
    m.position.set(o.x, CURB + o.y, o.z);
    m.rotation.y = o.yaw;
  });
}

/* ---------- the mirror. As long as he looks back, the lens hangs where the mirror hangs: the back seat, and the street behind ---------- */
const _m6e = new THREE.Euler(),
  _m6q = new THREE.Quaternion(),
  _m6p = new V3(),
  _m6l = new V3();
{
  const f = updateCamera;
  updateCamera = function (dt) {
    A1B.mx = MOUSE.dx;
    A1B.my = MOUSE.dy;
    f(dt);
    const M = MIS.mirror,
      v = PL.on;
    if (MIS.view && !CINE.on) {
      const [p, l, fov] = MIS.view();
      camera.position.set(...p);
      camera.lookAt(...l);
      if (Math.abs(camera.fov - fov) > 0.05) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
      CAM.yaw = Math.atan2(l[0] - p[0], l[2] - p[2]);
      return;
    }
    if (!M || !v || v !== M.v || CINE.on || GAME.fade || !IN.back) {
      MIS.looks = 0;
      return;
    }
    MIS.looks += dt;
    _m6q.setFromEuler(_m6e.set(v.pitch || 0, v.yaw, v.roll || 0, 'YXZ'));
    _m6p.set(-0.03, 1.215, 0.3).applyQuaternion(_m6q);
    _m6l.set(0.13, 0.97, -1.0).applyQuaternion(_m6q);
    camera.position.set(v.x + _m6p.x, v.y + _m6p.y, v.z + _m6p.z);
    camera.lookAt(v.x + _m6l.x, v.y + _m6l.y, v.z + _m6l.z);
    if (Math.abs(camera.fov - 50) > 0.05) {
      camera.fov = 50;
      camera.updateProjectionMatrix();
    }
  };
}
TIDYUP.push(() => {
  A1B.up();
  MIS.mirror = MIS.view = null;
  MIS.looks = 0;
  m6Clean();
});

/* ---------- five things about him. open = when they can be seen ---------- */
const M6SEE = {
  umb: [
    'It has been drizzling for an hour, and his umbrella is dry. He was not looking for a taxi. He was waiting for this one.',
    'एक घंटे से बूँदाबाँदी है, और इसकी छतरी सूखी है। ये टैक्सी नहीं ढूँढ रहा था। इसी टैक्सी का इंतज़ार कर रहा था।',
    'तासाभरापासून रिमझिम आहे, आणि याची छत्री कोरडी आहे. हा टॅक्सी शोधत नव्हता. याच टॅक्सीची वाट बघत होता.',
  ],
  count: [
    'A counter in his fist, like a ticket inspector’s. One click for every blue cross on a wall.',
    'मुट्ठी में गिनती वाली मशीन, टिकट चेकर जैसी। दीवार पर हर नीले क्रॉस के लिए एक क्लिक।',
    'मुठीत मोजणी यंत्र, तिकीट तपासनीसाकडे असतं तसं. भिंतीवरच्या प्रत्येक निळ्या फुलीसाठी एक क्लिक.',
  ],
  lamp: ['One lamp behind us. It turns where I turn.', 'पीछे एक बत्ती। जहाँ मैं मुड़ता हूँ, वहीं मुड़ती है।', 'मागे एकच दिवा. मी वळतो तिथेच वळतो.'],
  ink: [
    'Violet ink on his shirt pocket. I know one other paper in violet. It hangs on my shutter.',
    'क़मीज़ की जेब पर बैंगनी स्याही। बैंगनी स्याही वाला एक ही काग़ज़ जानता हूँ। मेरे शटर पर टँगा है।',
    'शर्टाच्या खिशावर जांभळी शाई. जांभळ्या शाईचा एकच कागद मला माहीत आहे. माझ्या शटरवर लटकतोय.',
  ],
  hand: [
    'At every door his thumb was quick. At mine it waited.',
    'हर दरवाज़े पर इसका अँगूठा झट से चला। मेरे वाले पर रुक गया।',
    'प्रत्येक दारावर याचा अंगठा पटकन चालला. माझ्या दारावर थांबला.',
  ],
};
function m6See(c, dt) {
  const k = c.k;
  if (c.think && !UI.talking) {
    SUBS.show('raghu', c.think, { vo: 1 });
    c.think = null;
  }
  if (!k) return;
  if (!(MIS.looks > 0)) {
    c.lk = 0;
    k.look = inCar(c.v, 4.5, 1.15, 1.2);
    return;
  }
  c.lk = (c.lk || 0) + dt;
  /* he notices that he is being looked at */ k.look = c.lk > 1.7 ? 'cam' : inCar(c.v, 4.5, 1.15, 1.2);
  if (c.lk < 0.75 || c.think) return;
  for (const id in M6SEE)
    if (c.open[id] && !MIS.x.saw.includes(id) && (id !== 'lamp' || (c.tail && c.gap < 62))) {
      MIS.x.saw.push(id);
      c.lk = 0.15;
      SND.ui(1);
      UI.toast(trf_('Noticed: {n} of 5', MIS.x.saw.length));
      c.think = M6SEE[id];
      return;
    }
}

/* ---------- whoever follows him keeps to his own track, so he never loses him and never sticks in the traffic ---------- */
function m6Track(c, v) {
  const T = c.tr || (c.tr = []),
    l = T[T.length - 1];
  if (!l || hyp(l[0] - v.x, l[1] - v.z) > 1.2) {
    T.push([v.x, v.z, v.yaw, l ? l[3] + hyp(l[0] - v.x, l[1] - v.z) : 0]);
    if (T.length > 260) T.shift();
  }
}
function m6Behind(c, gap) {
  const T = c.tr;
  if (!T || !T.length) return null;
  const want = T[T.length - 1][3] + hyp(T[T.length - 1][0] - c.v.x, T[T.length - 1][1] - c.v.z) - gap;
  if (want < T[0][3]) return null;
  let i = T.length - 1;
  while (i > 0 && T[i][3] > want) i--;
  const a = T[i],
    b = T[i + 1] || [c.v.x, c.v.z, c.v.yaw, a[3] + 1],
    t = sat((want - a[3]) / Math.max(0.01, b[3] - a[3]));
  return { x: lerp(a[0], b[0], t), z: lerp(a[1], b[1], t), yaw: a[2] + wrapA(b[2] - a[2]) * t };
}
const m6Tail = c => (v, dt) => {
  const q = m6Behind(c, c.gap);
  if (!q) return;
  const d = hyp(q.x - v.x, q.z - v.z),
    y = Math.max(0, groundAt(q.x, q.z, 0.5));
  v.v = Math.min(18, d / Math.max(dt, 0.004));
  v.vx = Math.sin(q.yaw) * v.v;
  v.vz = Math.cos(q.yaw) * v.v;
  v.w = wrapA(q.yaw - v.yaw) / Math.max(dt, 0.01);
  v.x = q.x;
  v.z = q.z;
  v.yaw = q.yaw;
  v.y = v.y0 = y;
  v.spin = (v.spin || 0) + (v.v / v.S.wr) * dt;
  v.steer = clamp(v.w * 0.4, -0.5, 0.5);
  bodyMotion(v, 0, 0, dt);
};
const m6Blk = c => {
  if (c.blk && VEHS.includes(c.blk)) return c.blk;
  const q = m6Behind(c, 46) || { x: c.v.x - Math.sin(c.v.yaw) * 46, z: c.v.z - Math.cos(c.v.yaw) * 46, yaw: c.v.yaw },
    v = (c.blk = newVeh('suv', q.x, q.z, q.yaw, {
      ai: 'parked',
      keep: true,
      noEnter: true,
      prop: 1,
      paint: srgb('#0c0d10'),
      driver: srgb('#14151a'),
      lights: 0,
      plate: 0,
    }));
  VEHS.push(v);
  return v;
};
/* he hunts by the streets, with all the weight of a real car; never so fast that a clean drive cannot leave him behind */
const m6Hunt = c => (v, dt) => {
  const d = hyp(PL.x - v.x, PL.z - v.z);
  if (d > 150 && unseen(v.x, 0, v.z)) {
    const q = m6Behind(c, 90);
    if (q && unseen(q.x, 0, q.z)) {
      Object.assign(v, { x: q.x, z: q.z, yaw: q.yaw, route: null, stuckT: 0 });
      return;
    }
  }
  followRoute(
    v,
    dt,
    PL.x,
    PL.z,
    (c.boxed && d < 11) || c.held > 0
      ? 0
      : c.near
        ? 6.2
        : d > 95
          ? 13.5
          : d > 50
            ? 10.4
            : d > 26
              ? 8.2
              : d > 9
                ? 6.6
                : Math.min(6.6, Math.abs((PL.on || v).v) * 0.92),
  );
};
/* somebody stands in front of him */ const m6Boxed = v => {
  let b = false;
  vehiclesNear(v.x + Math.sin(v.yaw) * 6, v.z + Math.cos(v.yaw) * 6, 7, q => {
    if (b || q === v || q.prop) return;
    const [l, a] = inFrame(v, q.x, q.z);
    if (Math.abs(l) < 1.9 && a > 1.5 && a < v.S.hl + q.S.hl + 3.2) b = true;
  });
  return b;
};
/* at this hour the lanes ahead are nearly empty: what nobody sees yet turns off somewhere else */
function m6Thin(c, dt) {
  if ((c.thin = (c.thin || 0) - dt) > 0) return;
  c.thin = 0.6;
  for (let i = VEHS.length - 1; i >= 0; i--) {
    const q = VEHS[i];
    if (q.keep || q.ai !== 'lane') continue;
    const d = hyp(q.x - PL.x, q.z - PL.z);
    if (d < 20 || d > 150 || !c.path || A1B.off(c.path, q.x, q.z) > 4.5 || !unseen(q.x, q.y0, q.z)) continue;
    VEHS.splice(i, 1);
  }
}
function m6Clean() {
  const c = M6.c;
  if (!c) return;
  M6.c = null;
  m6Paint(false);
  for (const v of [c.tail, c.blk, ...(c.row || [])]) A1B.gone(v);
  if (c.k) {
    c.k.leave();
    c.k = null;
  }
  if (c.bai) {
    c.bai.leave();
    c.bai = null;
  }
  if (c.v && c.lights !== undefined) c.v.lights = c.lights;
}

/* the passenger on the back seat, his umbrella between his knees, the counter in his right hand */
function m6Seat(c) {
  const v = c.v;
  if (!c.k) c.k = standIn('kelkar', v.x, v.z, v.yaw);
  c.k.ride(v, 'bl');
  c.k.hold('L', 'umb');
  c.k.hold('R', 'counter');
  c.open = c.open || {};
  c.hp = v.hp;
  c.hits = 0;
  c.tr = null;
  MIS.mirror = { v };
  MIS.looks = 0;
  m6Paint(true);
  return c.k;
}

/* ---------- a row of places: the yellow line always leads to the next one ---------- */
function m6Lead(c, W) {
  c.W = W;
  c.wi = 0;
  if (!c.mk) c.mk = marker(W[0][0], W[0][1], { icon: 'M', label: W[0][3] || 'The way', r: 2.4 });
  m6Next(c, 0);
}
function m6Next(c, i) {
  c.wi = i;
  const w = c.W[i];
  Object.assign(c.mk, { x: w[0], z: w[1], label: w[3] || 'The way' });
  UI.setRoute(c.mk);
}
function m6Led(c) {
  const w = c.W[c.wi],
    d = hyp(PL.x - w[0], PL.z - w[1]);
  if (c.wi < c.W.length - 1) {
    const n = c.W[c.wi + 1];
    if (d < (w[2] || 11) || hyp(PL.x - n[0], PL.z - n[1]) < hyp(w[0] - n[0], w[1] - n[1]) * 0.8) m6Next(c, c.wi + 1);
    return false;
  }
  return d < (w[2] || 5);
}

const M6KNOCK = [
  ['That one was standing.', 'वो तो खड़ा था।', 'तो तर उभा होता.'],
  ['I would like to arrive in one piece.', 'मैं एक ही टुकड़े में पहुँचना चाहूँगा।', 'मला एकसंध पोचायला आवडेल.'],
  ['I am not in a hurry. I have never been in a hurry.', 'मुझे कोई जल्दी नहीं। मुझे कभी जल्दी नहीं रही।', 'मला घाई नाही. मला कधीच घाई नव्हती.'],
  ['Is that how you greet people?', 'आप लोगों से ऐसे ही मिलते हैं?', 'तुम्ही लोकांना असेच भेटता का?'],
];
/* what holds for the whole ride. Gives back the reason why it is over, or '' */
function m6Watch(c, dt) {
  const v = c.v;
  if (v.gone || !VEHS.includes(v) || v.hp < 18) return 'Rani gave up, and he went on alone';
  if (PL.on !== v) {
    c.out = (c.out || 0) + dt;
    UI.obj('Back to the cab  {enter}');
    if (c.out > 40 || hyp(PL.x - v.x, PL.z - v.z) > 70) return 'He waited for a while, then he walked on alone';
  } else c.out = 0;
  m6Track(c, v);
  m6See(c, dt);
  if (v.hp < c.hp - 1.2) {
    c.hits++;
    if (!UI.talking && !(c.quiet > 0)) {
      SUBS.show('kelkar', M6KNOCK[(c.knock = (c.knock ?? -1) + 1) % M6KNOCK.length]);
      c.quiet = 7;
    }
    if (c.hits > 7) return 'He had enough, and got out at the next corner';
  }
  c.hp = v.hp;
  c.quiet = (c.quiet || 0) - dt;
  /* the old way: whoever follows the yellow line is on it, even if he has missed a turning. Only who gets no nearer for a long time is lost */
  const w = c.W && c.W[c.wi];
  if (w && (c.rt = (c.rt ?? 0) - dt) < 0) {
    c.rt = 4;
    const q = findRoute(v.x, v.z, w[0], w[1]),
      l = q ? q.len : hyp(v.x - w[0], v.z - w[1]);
    if (c.wk !== c.wi) {
      c.wk = c.wi;
      c.lost = 0;
    } else if (l < c.rl - 5 || Math.abs(v.v) < 2) c.lost = Math.max(0, c.lost - 5);
    else c.lost += 4;
    c.rl = l;
    if (c.lost > 22 && !c.lostSaid && !UI.talking) {
      c.lostSaid = 1;
      SUBS.show('kelkar', ['This is not the old way.', 'ये पुराना रास्ता नहीं है।', 'हा जुना रस्ता नाही.']);
    }
    if (c.lost > 70) return 'That was not the old way. He got out';
  }
  return '';
}
const M6FAST = [
  ['Once more, please. I have lost count.', 'फिर से, प्लीज़। गिनती छूट गई।', 'परत एकदा, प्लीज. मोजणी चुकली.'],
  [
    'Slowly. They have stood here for ninety years. They can wait for you.',
    'धीरे। ये नब्बे साल से खड़े हैं। आपका इंतज़ार कर लेंगे।',
    'हळू. हे नव्वद वर्षं उभे आहेत. तुमची वाट बघतील.',
  ],
  [
    'You drive the way people sign. Without reading.',
    'आप ऐसे चलाते हैं जैसे लोग दस्तख़त करते हैं। बिना पढ़े।',
    'लोक सह्या करतात तशी तुम्ही गाडी चालवता. न वाचता.',
  ],
  ['Stop. I will walk.', 'रोकिए। मैं पैदल जाऊँगा।', 'थांबवा. मी चालत जाईन.'],
];
/* past the doors at a walking pace: every blue cross is a click. on: the streets where it counts; returns true while he is in one of them */
function m6Crawl(c, dt, on, upto) {
  const v = c.v,
    q = nearestEdge(v.x, v.z, 10, e => on.has(e.i)),
    sp = Math.abs(v.v),
    inn = !!q && q.d < 8 && c.count < upto;
  if (inn) {
    c.fast = sat((c.fast || 0) + (sp > 6.4 ? (sp - 5.2) * 0.42 : -0.9) * dt);
    if (c.fast >= 1) {
      c.fast = 0.35;
      const i = MIS.x.fast++;
      SUBS.show('kelkar', M6FAST[Math.min(3, i)]);
      if (i >= 3) return -1;
    }
  } else c.fast = Math.max(0, (c.fast || 0) - dt);
  for (const m of m6Marks()) {
    if (m.n >= upto || c.hit.has(m.n) || (m.own && !c.ownDue)) continue;
    const d = hyp(m.x - v.x, m.z - v.z),
      a = (m.x - v.x) * Math.sin(v.yaw) + (m.z - v.z) * Math.cos(v.yaw);
    if (d < 15 && a < 1) {
      c.hit.add(m.n);
      m6Click(c);
    }
  }
  if (inn) MIS.bar([c.count / upto, ['Doors', 'दरवाज़े', 'दारं']], [c.fast, ['Too fast', 'ज़्यादा तेज़', 'फार वेगात'], 1]);
  else MIS.bar();
  return inn;
}
function m6Click(c) {
  c.count = (c.count || 0) + 1;
  SFX('click');
  SUBS.cap(c.count < 3 ? ['a click from the back seat', 'पिछली सीट से एक क्लिक', 'मागच्या सीटवरून एक क्लिक'] : ['click', 'क्लिक', 'क्लिक'], 1.4);
  if (c.k) c.k.g('chin', { d: 0.01 });
}

/* ============================================================ what is said on the way ============================================================ */
const M6SAY = {
  hush: ['(Say nothing.)', '(चुप रहो।)', '(गप्प राहा.)'],
  day: ['Long day, sir?', 'लंबा दिन था, साहब?', 'मोठा दिवस होता का, साहेब?'],
  dry: ['Your umbrella is dry, sir.', 'आपकी छतरी सूखी है, साहब।', 'तुमची छत्री कोरडी आहे, साहेब.'],
  look: ['What are we looking for?', 'हम ढूँढ क्या रहे हैं?', 'आपण शोधतोय काय?'],
  count: ['What are we counting, sir?', 'हम गिन क्या रहे हैं, साहब?', 'आपण मोजतोय काय, साहेब?'],
  whose: ['Whose drawer is that?', 'ये दराज़ किसकी है?', 'हा खण कोणाचा?'],
  why: ['Why do you tell me this?', 'मुझे ये क्यों बता रहे हैं?', 'मला हे का सांगताय?'],
};
/* up the main road: he is not a talker */
function* m6TalkA(c) {
  yield 5;
  yield* A1B.talk(['raghu', ['Rain at last.', 'आख़िर बारिश आई।', 'अखेर पाऊस आला.']], 0.4, [
    'kelkar',
    ['It had been announced.', 'सूचना दी गई थी।', 'तशी सूचना होती.'],
  ]);
  let t = 9;
  yield dt => (t -= dt) < 0 || (MIS.x.saw.includes('umb') && !UI.talking && !c.think);
  yield 0.6;
  const L = [M6SAY.hush, M6SAY.day];
  if (MIS.x.saw.includes('umb')) L.push(M6SAY.dry);
  const i = yield* ANSWER('', null, L, { t: 7 });
  if (i === 2) {
    CANON.pick('m06.dry', 1);
    yield* A1B.talk(
      [
        'kelkar',
        [
          'Nine taxis stopped. I was not waiting for a taxi.',
          'नौ टैक्सियाँ रुकीं। मैं टैक्सी का इंतज़ार नहीं कर रहा था।',
          'नऊ टॅक्सी थांबल्या. मी टॅक्सीची वाट बघत नव्हतो.',
        ],
      ],
      ['raghu', ['For whom, then?', 'फिर किसका?', 'मग कोणाची?']],
      0.6,
      ['kelkar', ['Mind the hole.', 'गड्ढा देखिए।', 'खड्डा बघा.']],
    );
  } else if (i === 1) yield* A1B.talk(['kelkar', ['Thirty-one years.', 'इकतीस साल।', 'एकतीस वर्षं.']]);
  else
    yield* A1B.talk(
      1.2,
      ['kelkar', ['You do not talk. That is rare.', 'आप बोलते नहीं। ये कम मिलता है।', 'तुम्ही बोलत नाही. हे दुर्मिळ आहे.']],
      ['raghu', ['The meter does the talking.', 'बोलने का काम मीटर का है।', 'बोलायचं काम मीटरचं आहे.']],
    );
}
/* between the doors */
function* m6TalkB(c) {
  yield* A1B.talk(['kelkar', ['Here. Slowly, please.', 'यहाँ। धीरे, प्लीज़।', 'इथे. हळू, प्लीज.']]);
  yield () => c.count >= 3 && !UI.talking && !c.think;
  yield 0.5;
  const i = yield* ANSWER('', null, [M6SAY.hush, MIS.x.saw.includes('count') ? M6SAY.count : M6SAY.look], { t: 7 });
  if (!i) return;
  if (MIS.x.saw.includes('count'))
    yield* A1B.talk(['kelkar', ['Doors.', 'दरवाज़े।', 'दारं.']], ['raghu', ['And how many are there?', 'और कितने हैं?', 'आणि किती आहेत?']], 0.5, [
      'kelkar',
      ['On paper? None.', 'काग़ज़ पर? एक भी नहीं।', 'कागदावर? एकही नाही.'],
    ]);
  else yield* A1B.talk(['kelkar', ['Nothing. That is the difficulty.', 'कुछ नहीं। यही तो दिक़्क़त है।', 'काहीच नाही. तीच तर अडचण आहे.']]);
}
/* with the dark car behind them */
function* m6TalkC() {
  yield 3;
  yield* A1B.talk(
    ['raghu', ['Who are they?', 'कौन हैं ये?', 'कोण आहेत हे?']],
    [
      'kelkar',
      [
        'People who want to know whether I count correctly.',
        'वो लोग जो जानना चाहते हैं कि मैं सही गिनता हूँ या नहीं।',
        'मी बरोबर मोजतो की नाही, हे ज्यांना बघायचंय ते.',
      ],
    ],
    7,
    ['raghu', ['Where does one hide a black and yellow taxi?', 'काली-पीली टैक्सी को आदमी छुपाए कहाँ?', 'काळी-पिवळी टॅक्सी माणसाने लपवायची कुठे?']],
    [
      'kelkar',
      ['I am a clerk. I would file it with the others.', 'मैं बाबू हूँ। मैं तो उसे बाक़ियों के साथ लगा दूँगा।', 'मी कारकून आहे. मी ती बाकीच्यांसोबत लावीन.'],
    ],
    0.5,
    ['raghu', ['The rank on Princess Street.', 'प्रिंसेस स्ट्रीट का स्टैंड।', 'प्रिन्सेस स्ट्रीटचा स्टँड.']],
  );
}
/* on the way home, and past his own shutter */
function* m6TalkD(c) {
  yield* A1B.talk(
    [
      'kelkar',
      [
        'A taxi that refuses. Nothing in this city looks more innocent.',
        'टैक्सी जो मना कर दे। इस शहर में इससे शरीफ़ कुछ नहीं दिखता।',
        'नकार देणारी टॅक्सी. या शहरात याहून निरागस काही दिसत नाही.',
      ],
    ],
    1.2,
  );
  c.open.ink = 1;
  SFX('paper');
  SUBS.cap(['a pen scratches on paper', 'काग़ज़ पर क़लम की खरखराहट', 'कागदावर पेनाची खरखर']);
  if (c.k) c.k.hold('R', 'pen');
  yield 6;
  yield* A1B.talk(['raghu', ['Thirty-one years of what, sir?', 'इकतीस साल किस चीज़ के, साहब?', 'एकतीस वर्षं कसली, साहेब?']], 0.5, [
    'kelkar',
    ['Of writing down what others have decided.', 'दूसरों के फ़ैसले लिखने के।', 'दुसऱ्यांनी ठरवलेलं लिहून काढायची.'],
  ]);
  yield () => c.lane;
  c.open.ink = 0;
  if (c.k) c.k.hold('R', 'counter');
  yield* A1B.talk(['kelkar', ['Slowly again. This lane too.', 'फिर धीरे। ये गली भी।', 'परत हळू. ही गल्लीही.']]);
  yield () => c.past;
  yield 1.4;
  yield* A1B.talk(
    ['raghu', ['That one is mine.', 'वो मेरा है।', 'ते माझं आहे.']],
    ['kelkar', ['I know. Number eleven.', 'पता है। ग्यारह नंबर।', 'माहीत आहे. अकरा नंबर.']],
    1.4,
    ['kelkar', ['What is your garage worth?', 'आपके गैरेज की क़ीमत क्या है?', 'तुमच्या गॅरेजची किंमत काय?']],
    ['raghu', ['Nine lakh. With the rats.', 'नौ लाख। चूहों के साथ।', 'नऊ लाख. उंदरांसकट.']],
    0.7,
    [
      'kelkar',
      [
        'In my drawer there is a number with two more zeros. Ask yourself what else is in there.',
        'मेरी दराज़ में एक रक़म है, जिसमें दो शून्य ज़्यादा हैं। सोचिए, वहाँ और क्या पड़ा है।',
        'माझ्या खणात एक आकडा आहे, त्यात दोन शून्यं जास्त आहेत. तिथे आणखी काय आहे, याचा विचार करा.',
      ],
    ],
  );
  yield 0.3;
  const i = yield* ANSWER('', null, [M6SAY.hush, M6SAY.whose, M6SAY.why], { t: 8 });
  if (i === 1)
    yield* A1B.talk(['kelkar', ['The one I am not allowed to take home.', 'वो, जो मैं घर नहीं ले जा सकता।', 'जो मला घरी नेता येत नाही, तो.']]);
  else if (i === 2)
    yield* A1B.talk([
      'kelkar',
      MIS.x.saw.length > 2
        ? [
            'Because you have a mirror, and you use it.',
            'क्योंकि आपके पास आईना है, और आप उसमें देखते भी हैं।',
            'कारण तुमच्याकडे आरसा आहे, आणि तुम्ही त्यात बघताही.',
          ]
        : ['Because until now you have asked me nothing.', 'क्योंकि अब तक आपने मुझसे कुछ पूछा नहीं।', 'कारण आत्तापर्यंत तुम्ही मला काही विचारलं नाही.'],
    ]);
  else
    yield* A1B.talk(1, [
      'kelkar',
      ['Good. That is not a thing to answer quickly.', 'ठीक है। इसका जवाब जल्दी में देते भी नहीं।', 'बरोबर. याचं उत्तर घाईत द्यायचंही नसतं.'],
    ]);
  yield () => c.last;
  yield* A1B.talk(['kelkar', ['At the blue fence, please.', 'नीले पत्रे के पास, प्लीज़।', 'निळ्या पत्र्यापाशी, प्लीज.']]);
}

/* ============================================================ the three rides ============================================================ */
/* out of the station, up to the chawls, slowly past seven doors; and somebody with one lamp */
function* m6Count(c, P) {
  const v = c.v;
  c.count = 0;
  c.hit = new Set();
  c.open.umb = 1;
  m6Lead(c, [
    [34, -980, 12],
    [-14, -1054, 12],
    [20, -1098, 13],
    [34, -1146, 12, 'The doors'],
    [60, -1223, 12, 'The doors'],
    [140, -1261, 12, 'The doors'],
    [205, -1291, 9, 'The doors'],
  ]);
  let talk = A1B.co(m6TalkA(c)),
    res = '',
    ph = 0,
    t = 0,
    said = false;
  UI.hint('Hold {back} to look into the mirror');
  yield dt => {
    res = m6Watch(c, dt);
    if (res) return true;
    talk.step(dt);
    if (PL.on !== v) return false;
    const end = m6Led(c),
      r = m6Crawl(c, dt, P.slow1, 7);
    if (r < 0) {
      res = 'You were too fast for him. He got out';
      return true;
    }
    t += dt;
    if (ph === 0) {
      UI.obj('Take the old way, into the lanes');
      if (r) {
        ph = 1;
        talk.stop();
        talk = A1B.co(m6TalkB(c));
        c.open.count = 1;
        c.open.umb = 0;
      }
    }
    /* the lamp: from the first door on, when nobody looks */
    if (ph >= 1 && !c.tail && !IN.back) {
      c.gap = 40;
      const q = m6Behind(c, 40);
      if (q) {
        const s = (c.tail = newVeh('scooter', q.x, q.z, q.yaw, {
          ai: 'rocky',
          keep: true,
          noEnter: true,
          prop: 1,
          driver: srgb('#ffd23c'),
          paint: srgb('#8a2f86'),
        }));
        s.mind = m6Tail(c);
        VEHS.push(s);
        c.open.lamp = 1;
      }
    }
    if (ph === 1) {
      UI.obj('Drive slowly past the doors');
      if (Math.abs(v.v) < 1.2) c.gap = damp(c.gap, 15, 0.5, dt);
      else c.gap = damp(c.gap, 40, 0.4, dt);
      if ((!r && c.count >= 6) || end) {
        ph = 2;
        t = 0;
      }
      return false;
    }
    /* now for the one behind: let him come close, then stand on the brake */
    if (ph === 2) {
      c.gap = damp(c.gap, 30, 0.6, dt);
      if (!UI.talking && !c.think && !said) {
        talk.stop();
        said = true;
        c.open.count = c.open.lamp = 0;
        talk = A1B.co(
          A1B.talk(
            MIS.x.saw.includes('lamp')
              ? [
                  'raghu',
                  [
                    'Somebody has been behind us since the station, sir. One lamp.',
                    'स्टेशन से कोई हमारे पीछे है, साहब। एक बत्ती।',
                    'स्टेशनपासून कोणीतरी आपल्या मागे आहे, साहेब. एकच दिवा.',
                  ],
                ]
              : [
                  'kelkar',
                  [
                    'Somebody has been behind us since the station. One lamp.',
                    'स्टेशन से कोई हमारे पीछे है। एक बत्ती।',
                    'स्टेशनपासून कोणीतरी आपल्या मागे आहे. एकच दिवा.',
                  ],
                ],
            ['raghu', ['Hold on to your umbrella.', 'छतरी पकड़ के रखिए।', 'छत्री घट्ट धरा.']],
          ),
        );
      }
      if (said && talk.done) {
        ph = 3;
        t = 0;
      }
      if (end) ph = 4;
    }
    if (ph === 3) {
      const on = Math.abs(v.v) > 2.4;
      c.gap = damp(c.gap, on ? 7 : c.gap, 0.55, dt);
      UI.obj(c.gap > 12.5 ? 'Let the lamp come close' : 'Now brake hard  {brake}');
      if (c.gap < 12.5 && Math.abs(v.v) < 1.1 && t > 1.5) ph = 4;
      if (end || t > 30) ph = 4;
    }
    if (ph === 4) {
      SFX('squeal');
      SUBS.cap(['brakes, and somebody’s own voice as a siren', 'ब्रेक, और किसी के मुँह की अपनी सीटी', 'ब्रेक, आणि कोणाच्या तरी तोंडचाच भोंगा']);
      return true;
    }
    return false;
  };
  talk.stop();
  MIS.bar();
  UI.obj('');
  return res;
}
/* away from the car without a number plate, and in among the others */
function m6Rank(c, P) {
  const k = P.rank,
    F = (c.F = spotAt(k.x, k.z, k.yaw));
  c.row =
    c.row ||
    [-19.6, -13.6, -7.6, 8.2, 14.2].map((a, i) => {
      const [x, z] = F(0.04 * ((i % 3) - 1), a),
        v = newVeh('taxi', x, z, k.yaw, { ai: 'parked', keep: true, noEnter: true, prop: 1, lights: 0, sign: i & 1, driver: null });
      v.y = v.y0 = Math.max(0, groundAt(x, z, 0.5));
      VEHS.push(v);
      return v;
    });
  return F;
}
function* m6Away(c, P) {
  const v = c.v,
    F = m6Rank(c, P),
    k = P.rank,
    b = m6Blk(c),
    talk = A1B.co(m6TalkC());
  A1B.clear(k.x, k.z, 24);
  c.near = 0;
  c.held = 3.5;
  b.ai = 'rocky';
  b.mind = m6Hunt(c);
  b.lights = 1;
  let res = '',
    held = 0,
    ask = false,
    hint = 0;
  m6Lead(c, [
    [183, -1342, 12],
    [130, -1423, 12],
    [90, -1478, 12],
    [168, -1513, 12],
    [300, -1552, 12],
    [408, -1521, 12],
    [396, -1390, 13],
    [424, -1262, 12],
    [402, -1222, 12],
    [k.x, k.z, 2.7, 'Taxi rank'],
  ]);
  /* at the last corner an old man pushes a handcart across the road, and he is in no hurry at all */
  const cross = dt => {
    if (!c.cart && c.held > 0) c.held -= dt;
    if (c.cart) {
      const q = c.cart;
      if (c.held > 0) {
        c.held -= dt;
        if (c.held <= 0 && hyp(b.x - v.x, b.z - v.z) < 72 && q.u < 12.5) c.held = 0.5;
      }
      q.u += dt * (q.u < 6.5 || c.held <= 0 ? 0.62 : 0.3);
      const [x, z] = q.F(lerp(-5.4, 5.2, sat(q.u / 13)), q.a);
      q.x = x;
      q.z = z;
      q.v = q.u < 13 ? 0.8 : 0;
      q.vx = q.vz = 0;
      q.spin += (q.v / q.S.wr) * dt;
      return;
    }
    if (c.wi < 8 || hyp(b.x - v.x, b.z - v.z) < 13) return;
    const y = b.yaw,
      F2 = spotAt(b.x, b.z, y),
      q = (c.cart = newVeh('handcart', ...F2(-5.4, 9), y + PI / 2, {
        ai: 'rocky',
        keep: true,
        noEnter: true,
        prop: 1,
        driver: srgb('#cfc7b2'),
      }));
    q.y = q.y0 = 0;
    q.F = F2;
    q.a = 9;
    q.u = 0;
    q.mind = () => {};
    VEHS.push(q);
    c.row.push(q);
    c.held = 9;
    SFX('horn');
    SUBS.cap([
      'behind: a horn, and an old man with a handcart',
      'पीछे: हॉर्न, और हाथगाड़ी वाला एक बूढ़ा',
      'मागे: हॉर्न, आणि हातगाडीवाला एक म्हातारा',
    ]);
  };
  c.path = A1B.way([v.x, v.z], ...c.W.map(w => [w[0], w[1]]));
  MIS.acts = [
    () =>
      ask
        ? {
            txt: 'Lights off, heads down',
            fn: () => {
              ask = false;
              c.hid = 1;
            },
          }
        : null,
  ];
  yield dt => {
    res = m6Watch(c, dt);
    if (res) return true;
    talk.step(dt);
    const d = hyp(b.x - v.x, b.z - v.z),
      end = m6Led(c);
    c.near = c.wi >= 7 ? 1 : 0;
    cross(dt);
    if (PL.on !== v) return false;
    c.boxed = m6Boxed(v);
    m6Thin(c, dt);
    held = !c.boxed && d < 8.5 && Math.abs(v.v) < 2.4 ? held + dt : Math.max(0, held - dt);
    if (held > 2.6) {
      res = 'The car without a number plate has stopped you';
      return true;
    }
    const slot = end && Math.abs(wrapA(v.yaw - k.yaw)) < 0.7 && Math.abs(v.v) < 1.2;
    ask = slot && !c.hid;
    if (c.hid) {
      if (d < 30) {
        res = 'He saw which of the taxis was yours';
        return true;
      }
      return true;
    }
    MIS.bar([1 - sat((d - 8) / 62), ['He is close', 'वो पास है', 'तो जवळ आहे'], 1]);
    UI.obj(
      c.wi < 6
        ? 'Get away from the car without a number plate'
        : slot
          ? 'One of six. Lights off  {act}'
          : 'Pull in between the taxis of the rank',
    );
    if (c.wi >= 9 && d < 42 && (hint -= dt) < 0) {
      hint = 9;
      UI.toast('Too close behind you: he would see which one you are');
    }
    return false;
  };
  talk.stop();
  MIS.acts = null;
  MIS.bar();
  UI.obj('');
  return res || (yield* m6Hidden(c, P, F, b));
}
/* one black and yellow taxi among six. Whoever touches the pedal now is a taxi with a passenger */
function* m6Hidden(c, P, F, b) {
  const v = c.v,
    k = P.rank,
    q = F(0, 0),
    dy = wrapA(k.yaw - v.yaw);
  c.lights = v.lights;
  v.lights = 0;
  v.vx = v.vz = v.v = 0;
  if (hyp(q[0] - v.x, q[1] - v.z) < 4) A1B.put(v, lerp(v.x, q[0], 0.7), lerp(v.z, q[1], 0.7), v.yaw + dy * 0.7);
  A1B.clear(...F(-2, -22), 34);
  A1B.clear(...F(-2, 14), 20);
  const g = b.S.h;
  let a = -78,
    sp = 9,
    hold = 0,
    res = '',
    t = 0,
    noise = 0,
    done = false;
  b.mind = (w, dt) => {
    const want = a < -26 ? 9 : a < -2.5 ? 3.2 : hold < 1 && !c.free ? 0 : a < 24 ? 4.2 : 13;
    sp = damp(sp, want, 2.2, dt);
    a += sp * dt;
    if (a > -2.6 && a < 3) hold = c.free ? 1 : 0;
    const [x, z] = F(-3.05 - 0.5 * smooth(20, 40, a), a);
    w.v = sp;
    w.vx = Math.sin(k.yaw) * sp;
    w.vz = Math.cos(k.yaw) * sp;
    w.x = x;
    w.z = z;
    w.yaw = k.yaw;
    w.y = w.y0 = Math.max(0, groundAt(x, z, 0.5));
    w.spin += (sp / w.S.wr) * dt;
    w.brake = want < sp - 0.3 ? 1 : 0;
    bodyMotion(w, 0, 0, dt);
  };
  void g;
  MIS.view = () => [atH(F(4.1, 8.6), CURB + 1.18), atH(F(-0.55, -1.4), 0.98), 38];
  if (c.k) c.k.g('down');
  const bai = (c.bai = standIn('bai', ...F(6.4, -4.5), k.yaw));
  bai.look = [...atH(F(0, 0.3), 1.2)];
  const talk = A1B.co(
    (function* () {
      yield* A1B.talk(
        ['raghu', ['Head down, sir.', 'सिर नीचे, साहब।', 'डोकं खाली, साहेब.'], { vo: 1 }],
        [
          'kelkar',
          ['In thirty-one years nobody has said that to me.', 'इकतीस साल में मुझसे ये किसी ने नहीं कहा।', 'एकतीस वर्षांत मला हे कोणी म्हटलं नव्हतं.'],
          { vo: 1 },
        ],
      );
      yield () => a > -24;
      bai.walk([F(3.2, 0.4), F(1.72, 0.35)], { sp: 1.5, yaw: k.yaw - PI / 2 });
      yield () => a > -4 && !bai.path;
      bai.g('window');
      yield* A1B.talk(['bai', ['Dadar?', 'दादर?', 'दादर?']]);
      const i = yield* ANSWER(
        '',
        null,
        [
          ['Not going, madam.', 'नहीं जाएगा, मैडम।', 'नाही जाणार, मॅडम.'],
          ['Dadar? Eight hundred.', 'दादर? आठ सौ।', 'दादर? आठशे.'],
        ],
        { t: 6 },
      );
      bai.drop();
      bai.g('shrug');
      yield* A1B.talk([
        'bai',
        i
          ? ['Eight hundred! I want to go there, not buy it!', 'आठ सौ! जाना है, ख़रीदना नहीं है!', 'आठशे! जायचंय, विकत नाही घ्यायचं!']
          : [
              'Nobody ever goes! Then what are you standing here for? Decoration?',
              'कोई कभी नहीं जाता! फिर यहाँ खड़े क्यों हो? सजावट के लिए?',
              'कोणीच कधी जात नाही! मग इथे उभे कशाला? शोभेला?',
            ],
      ]);
      c.free = 1;
      bai.walk([F(4.4, 2), F(5.2, 16)], { sp: 1.6 });
      yield () => a > 30;
      yield 0.6;
      done = true;
    })(),
  );
  yield dt => {
    t += dt;
    if (PL.on !== v) {
      res = 'You got out, and he saw you';
      return true;
    }
    noise = IN.thr > 0.3 || IN.horn || v.lights > 0.1 ? noise + dt : Math.max(0, noise - dt);
    if (v.lights > 0.1 && a > 14) noise = 0;
    if (noise > 0.35 && a > -60 && a < 20) {
      res = 'A taxi that moves is a taxi with a passenger. He found you';
      return true;
    }
    talk.step(dt);
    UI.obj('Keep quite still');
    MIS.bar([a < -2.5 ? sat((a + 78) / 76) : sat(1 - (a + 2.5) / 26), ['He is close', 'वो पास है', 'तो जवळ आहे'], 1]);
    return done || t > 75;
  };
  talk.stop();
  ASK.shut();
  MIS.view = null;
  CAM.snap = true;
  MIS.bar();
  UI.obj('');
  if (res) return res;
  v.lights = c.lights;
  c.lights = undefined;
  if (c.k) c.k.drop();
  bai.leave();
  c.bai = null;
  A1B.gone(b);
  c.blk = null;
  return '';
}
/* home by the small streets: his own lane, his own shutter, and on to the fence */
function* m6Home(c, P) {
  const v = c.v,
    f = P.fence;
  c.hid = 0;
  c.count = 7;
  c.hit = new Set([0, 1, 2, 3, 4, 5, 6]);
  m6Marks().forEach(m => {
    if (m.n < 7) c.hit.add(m.n);
  });
  m6Lead(c, [
    [300, -1168, 13],
    [130, -1118, 13],
    [100, -1070, 11, 'The lane'],
    [222, -1102, 12, 'The lane'],
    [252, -1072, 12],
    [306, -1054, 12],
    [318, -1111, 13],
    [272, -1192, 13, 'The blue fence'],
    [f.x, f.z, 5, 'The blue fence'],
  ]);
  const talk = A1B.co(m6TalkD(c)),
    own = m6Marks()[10];
  let res = '',
    wait = -1;
  yield dt => {
    res = m6Watch(c, dt);
    if (res) return true;
    talk.step(dt);
    if (PL.on !== v) return false;
    const end = m6Led(c),
      r = m6Crawl(c, dt, P.slow2, 11);
    if (r < 0) {
      res = 'You were too fast for him. He got out';
      return true;
    }
    if (r) c.lane = 1;
    /* at the eleventh door his thumb waits */ const d = hyp(own.x - v.x, own.z - v.z);
    if (r && d < 20) c.open.hand = 1;
    if (wait < 0 && c.lane && d < 13 && (own.x - v.x) * Math.sin(v.yaw) + (own.z - v.z) * Math.cos(v.yaw) < 2) wait = 2.6;
    if (wait > 0 && (wait -= dt) <= 0) {
      c.hit.add(10);
      m6Click(c);
      c.past = 1;
    }
    if (c.past && (c.pt = (c.pt || 0) + dt) > 3) c.open.hand = 0;
    if (!c.past && c.wi > 4) {
      c.past = 1;
      c.hit.add(10);
      m6Click(c);
    }
    if (c.wi >= 6) c.last = 1;
    UI.obj(r ? 'Drive slowly past the doors' : c.wi < 3 ? 'Take the small streets home' : 'To the blue fence on J S S Road');
    return end && Math.abs(v.v) < 1.3;
  };
  talk.stop();
  MIS.bar();
  UI.obj('');
  return res;
}

/* ============================================================ the three films ============================================================ */
const m6Eye = v => [v.S.hw + 0.75, v.S.drv[1] + 0.6, v.S.drv[2] + 1.15],
  /* the mirror: between the two front seats, or a headrest covers his whole face */ M6MIR = [-0.17, 1.27, 0.3];
SCN.M06_open = {
  /* nine in the evening, drizzle, the kerb outside Marine Lines. A man lets taxis go by */
  place(S, c) {
    const k = m6Place().start,
      F = (S.F = spotAt(k.x, k.z, k.yaw)),
      v = (S.v = ensureTaxi());
    S.go(k.x, k.z);
    S.sky({ h: 21.05, rain: 0.3, cover: 0.9 });
    S.park(v, k.x, k.z, k.yaw);
    v.ai = 'mine';
    S.set(k.x, k.z, 11);
    if (PL.on !== v) enterVehicle(v);
    S.hero();
    const p = S.cast('kelkar', ...F(3.0, 9.6), k.yaw - PI * 0.55);
    p.hold('L', 'umb');
    const [x, z] = F(-2.9, -40),
      t = (S.cab = newVeh('taxi', x, z, k.yaw, { ai: 'parked', keep: true, noEnter: true, prop: 1, driver: SHIRT[1] }));
    VEHS.push(t);
    S.undo.push(() => A1B.gone(t));
    S.yaw = k.yaw;
    S.side = 1;
  },
  *run(S, c) {
    const F = S.F,
      v = S.v,
      r = S.A.raghu,
      p = S.A.kelkar,
      t = S.cab,
      y = S.yaw;
    S.cut(
      S.wide(atH(F(-3.3, 7.6), 0.82), atH(F(0.1, 0.4), 1.0), {
        p2: atH(F(-2.7, 6.6), 0.92),
        d: 7,
        fov: 33,
        see: [],
        lamp: [atH(F(-2, 5), 3), atH(F(0, 0), 1), 0.5],
        name: 'rani in the rain',
      }),
    );
    S.card();
    yield 2.6;
    S.drive(t, [F(-2.9, -8), F(-2.7, 7.4)], 8);
    p.look = t;
    S.cut(S.car(v, [0.02, 1.14, -0.42], [1.55, 0.93, 5.4], { p2: [0.06, 1.15, -0.3], d: 6, fov: 40, name: 'through the windscreen' }));
    yield 3.0;
    S.sfx('horn', ['a taxi stops for him', 'एक टैक्सी उसके लिए रुकती है', 'एक टॅक्सी त्याच्यासाठी थांबते']);
    yield 0.8;
    p.g('no');
    yield 1.0;
    S.drive(t, [F(-2.7, 30), F(-2.6, 80)], 11, { stop: false });
    yield* S.say(
      'raghu',
      ['Look at that, Rani. He is choosing. Like mangoes.', 'देख, रानी। छाँट रहा है। जैसे आम।', 'बघ, राणी. निवडतोय. जणू आंबे.'],
      { shot: S.car(v, m6Eye(v), r, { fov: 24, dof: 0.9, foc: r, low: 0.03, name: 'arjun at the wheel' }), gap: 0.3 },
    );
    p.look = r;
    p.walk([F(2.7, 4), F(1.85, 0.35)], { sp: 1.15, yaw: y - PI / 2 });
    /* from the road, past her bonnet: he comes along the kerb, Arjun behind the wheel sees him come */ S.cut(
      S.wide(atH(F(-2.5, 4.6), 1.32), p, { fov: 34, see: [p], name: 'he comes' }),
    );
    yield* S.until(S.there(p), 7);
    yield* S.say('kelkar', ['Free?', 'ख़ाली है?', 'रिकामी आहे?'], {
      to: 'raghu',
      shot: S.car(v, [-1.5, 1.28, 0.5], p, { fov: 28, name: 'at the window' }),
      gap: 0.35,
    });
    yield* S.say('raghu', ['Since five o’clock.', 'पाँच बजे से।', 'पाच वाजल्यापासून.'], { stay: 1, gap: 0.4 });
    yield* S.dip(() => {
      S.sfx('door', ['car door', 'गाड़ी का दरवाज़ा', 'गाडीचं दार']);
      p.ride(v, 'bl');
      p.look = undefined;
      S.cut(S.car(v, M6MIR, p, { fov: 36, dof: 0.8, foc: p, low: 0.06, name: 'in the mirror' }));
    });
    yield 0.7;
    yield* S.say('raghu', ['Where to, sir?', 'कहाँ जाना है, साहब?', 'कुठे जायचं, साहेब?'], { stay: 1, gap: 0.5 });
    p.look = 'cam';
    yield* S.say('kelkar', ['By the old way. And slowly, please.', 'पुराने रास्ते से। और धीरे, प्लीज़।', 'जुन्या रस्त्याने. आणि हळू, प्लीज.'], {
      stay: 1,
      gap: 0.4,
    });
    yield* S.say('raghu', ['The old way has more holes.', 'पुराने रास्ते पे गड्ढे ज़्यादा हैं।', 'जुन्या रस्त्यावर खड्डे जास्त आहेत.'], {
      shot: S.car(v, m6Eye(v), r, { fov: 22, dof: 0.9, foc: r, low: 0.03, name: 'arjun' }),
      gap: 0.35,
    });
    p.look = inCar(v, 5, 1.2, 1);
    yield* S.say('kelkar', ['It also has more doors.', 'दरवाज़े भी ज़्यादा हैं।', 'दारंही जास्त आहेत.'], {
      shot: S.car(v, [-0.02, 1.2, 0.18], p, { fov: 27, dof: 1, foc: p, low: 0.05, name: 'more doors' }),
      gap: 0.7,
    });
    r.g('meter');
    S.sfx('click', ['the meter goes down', 'मीटर गिरता है', 'मीटर पडतं']);
    S.cut(S.car(v, [0.15, 1.06, -0.1], [0.32, 0.98, 0.9], { fov: 38, name: 'the meter' }));
    yield 1.5;
  },
  end(S, c) {
    const k = m6Place().start;
    c.v = A1B.rani(k.x, k.z, k.yaw);
    m6Seat(c);
  },
  again: () => ({}),
};
SCN.M06_cut = {
  /* the lamp has a name, a stick with a telephone on it, and fourteen followers */
  place(S, c) {
    const g = m6Place().gag,
      v = (S.v = PL.on && !PL.on.S.two ? PL.on : ensureTaxi());
    if (!c.v) {
      S.go(g.x, g.z);
      S.park(v, g.x, g.z, g.yaw);
    } else {
      S.park(v, v.x, v.z, v.yaw);
    }
    const F = (S.F = spotAt(v.x, v.z, v.yaw)),
      y = (S.yaw = v.yaw);
    if (PL.on) exitVehicle(true);
    S.sky({ h: 21.2, rain: 0.3, cover: 0.9 });
    S.set(...F(0, -4), 9);
    if (c.k) S.use('kelkar', c.k);
    else {
      const p = S.cast('kelkar', v.x, v.z, y);
      p.ride(v, 'bl');
      p.hold('L', 'umb');
    }
    const s = (S.sc =
      c.tail && VEHS.includes(c.tail)
        ? c.tail
        : newVeh('scooter', v.x, v.z, y, { ai: 'parked', keep: true, noEnter: true, prop: 1, paint: srgb('#8a2f86') }));
    if (s !== c.tail) S.undo.push(() => A1B.gone(s));
    s.mind = null;
    s.driver = null;
    s.ai = 'parked';
    S.park(s, ...F(-1.15, -5.3), y + 0.32);
    s.lights = 1;
    const b = (S.blk = m6Blk(c.v ? c : { v, tr: null }));
    if (!c.v) S.undo.push(() => A1B.gone(b));
    const q = F(-0.7, -44);
    S.park(b, q[0], q[1], y);
    b.lights = 0;
    S.hero(...F(-1.75, -1.3), y + PI);
    const h = S.cast('chintu', ...F(-0.05, -4.3), y);
    h.hold('R', 'rig');
    h.look = 'cam';
    S.side = -1;
  },
  *run(S, c) {
    const F = S.F,
      v = S.v,
      r = S.A.raghu,
      p = S.A.kelkar,
      h = S.A.chintu,
      b = S.blk;
    h.look = r;
    r.walk(...F(-1.1, -2.9), { sp: 1.5 });
    r.look = h;
    S.cut(
      S.wide(atH(F(1.9, -6.4), 1.35), atH(F(-0.6, -3.4), 1.32), {
        p2: atH(F(1.6, -5.8), 1.4),
        d: 5,
        fov: 40,
        see: [h, r],
        name: 'the lamp',
      }),
    );
    h.g('stop');
    yield 0.3;
    yield* S.say(
      'chintu',
      ['Cut! Cut! Why did you brake? It was perfect!', 'कट! कट! ब्रेक क्यों मारा? एकदम परफ़ेक्ट था!', 'कट! कट! ब्रेक का मारला? एकदम परफेक्ट होतं!'],
      { to: 'raghu', stay: 1 },
    );
    yield* S.say('raghu', ['Who are you?', 'तू कौन है?', 'तू कोण?'], { to: 'chintu', k: 'over' });
    h.g('take');
    yield* S.say('chintu', ['Director. Camera. Lighting.', 'डायरेक्टर। कैमरा। लाइटिंग।', 'डायरेक्टर. कॅमेरा. लायटिंग.'], {
      to: 'raghu',
      k: 'close',
      gap: 0.25,
    });
    h.g('point', { at: S.sc });
    yield* S.say(
      'chintu',
      ['The other lamp is broken. That is style now.', 'दूसरी बत्ती टूटी है। अब वही स्टाइल है।', 'दुसरा दिवा फुटलाय. आता तीच स्टाईल आहे.'],
      { to: 'raghu', k: 'close', gap: 0.3 },
    );
    yield* S.say(
      'raghu',
      ['You have been behind me since Marine Lines.', 'मरीन लाइन्स से मेरे पीछे लगा है तू।', 'मरीन लाइन्सपासून माझ्या मागे लागलायस तू.'],
      { to: 'chintu', k: 'over' },
    );
    yield* S.say(
      'chintu',
      [
        '“Midnight Meter Man”, episode one! A driver, a stranger, rain! The public is mad about it.',
        '“मिडनाइट मीटर मैन”, पहला एपिसोड! एक ड्राइवर, एक अजनबी, बारिश! पब्लिक दीवानी है।',
        '“मिडनाइट मीटर मॅन”, पहिला भाग! एक ड्रायव्हर, एक अनोळखी, पाऊस! पब्लिक वेडी झालीय.',
      ],
      { to: 'raghu', k: 'close' },
    );
    yield* S.say('raghu', ['How much public?', 'कितनी पब्लिक?', 'किती पब्लिक?'], { to: 'chintu', k: 'over', gap: 0.4 });
    yield* S.say('chintu', ['Fourteen. But loyal.', 'चौदह। लेकिन पक्की।', 'चौदा. पण पक्की.'], { to: 'raghu', k: 'close', gap: 0.5 });
    r.walk(...F(-0.55, -3.35), { sp: 1 });
    h.g('give');
    S.cut(S.two(h, r, { d: 1.7 }));
    yield* S.say(
      'chintu',
      [
        'Look. Here you turn in. Mood! Here he looks out. And here, that is me in your mirror.',
        'देख। यहाँ तू मुड़ता है। मूड! यहाँ वो बाहर देखता है। और ये मैं, तेरे आईने में।',
        'बघ. इथे तू वळतोस. मूड! इथे तो बाहेर बघतो. आणि हा मी, तुझ्या आरशात.',
      ],
      { to: 'raghu', stay: 1 },
    );
    yield* S.say('raghu', ['And who is that?', 'और ये कौन है?', 'आणि हा कोण?'], { to: 'chintu', k: 'close', gap: 0.3 });
    yield* S.say('chintu', ['That is me!', 'मैं हूँ ना!', 'मीच ना!'], { to: 'raghu', k: 'over', gap: 0.2 });
    r.look = atH(F(-0.7, -44), 1.2);
    yield* S.say('raghu', ['No. Behind you.', 'नहीं। तेरे पीछे।', 'नाही. तुझ्या मागे.'], { to: 'chintu', k: 'close', gap: 0.5 });
    S.cut(
      S.wide(atH(F(-0.35, -5.9), 1.42), [b.x, b.y0 + 0.9, b.z], { fov: 15, dof: 0.5, sway: 0.5, name: 'the car without a number plate' }),
    );
    yield 1.3;
    b.lights = 1;
    S.sfx('start', ['an engine starts', 'एक इंजन चालू होता है', 'एक इंजिन सुरू होतं']);
    yield 1.6;
    /* this is the picture that hangs on the case board later: the quiet man, and behind him the car */ S.later(1.1, () =>
      CASEBOARD.snap('still'),
    );
    p.look = 'cam';
    yield* S.say('kelkar', ['Drive, please. And now not slowly.', 'चलिए, प्लीज़। और अब धीरे नहीं।', 'चला, प्लीज. आणि आता हळू नको.'], {
      shot: S.car(v, M6MIR, p, { fov: 30, dof: 0.9, foc: p, low: 0.05, name: 'not slowly' }),
      gap: 0.4,
    });
    h.look = undefined;
    r.walk(...F(-1.6, -1.0), { sp: 2.6 });
    yield* S.say('chintu', ['Uncle, once more! With more fear!', 'अंकल, एक बार और! थोड़ा और डर के!', 'काका, परत एकदा! अजून घाबरून!'], {
      shot: S.close(h, null, { d: 1.7, ang: 0.3 }),
      gap: 0.4,
    });
  },
  end(S, c) {
    const g = m6Place().gag;
    if (c.v && S && S.v === c.v) {
      A1B.rani(c.v.x, c.v.z, c.v.yaw);
    } else c.v = A1B.rani(g.x, g.z, g.yaw);
    const v = c.v,
      F = spotAt(v.x, v.z, v.yaw);
    if (c.tail) {
      A1B.gone(c.tail);
      c.tail = null;
    }
    m6Seat(c);
    const b = m6Blk(c);
    A1B.put(b, ...F(-0.7, -44), v.yaw);
    b.lights = 1;
    c.open.count = c.open.lamp = c.open.umb = 0;
    c.count = 7;
  },
  again: () => ({}),
};
SCN.M06_end = {
  /* no house, no door, a fence. He has it in writing */
  place(S, c) {
    const k = m6Place().fence,
      v = (S.v = PL.on && PL.on.type === 'taxi' ? PL.on : ensureTaxi()),
      F = (S.F = spotAt(k.x, k.z, k.yaw));
    if (!c.v) S.go(k.x, k.z);
    S.sky({ h: 21.7, rain: 0.3, cover: 0.9 });
    S.park(v, k.x, k.z, k.yaw);
    v.ai = 'mine';
    S.set(...F(3, 6), 12);
    if (PL.on !== v) enterVehicle(v);
    S.hero();
    if (c.k) S.use('kelkar', c.k);
    else S.cast('kelkar', k.x, k.z, k.yaw).ride(v, 'bl');
    const p = S.A.kelkar;
    p.hold('L', 'umb');
    p.hold('R', 'counter');
    S.mouth = [243, -1233];
    S.side = 1;
    S.yaw = k.yaw;
  },
  *run(S, c) {
    const F = S.F,
      v = S.v,
      r = S.A.raghu,
      p = S.A.kelkar,
      M = S.mouth,
      o = [Math.sin(S.yaw - PI / 2) * -1, Math.cos(S.yaw - PI / 2) * -1],
      at = (m, l = 0) => [M[0] - o[0] * m + Math.sin(S.yaw) * l, M[1] - o[1] * m + Math.cos(S.yaw) * l];
    yield* S.say('raghu', ['There is nothing here, sir.', 'यहाँ तो कुछ नहीं है, साहब।', 'इथे तर काहीच नाही, साहेब.'], {
      shot: S.car(v, m6Eye(v), r, { fov: 26, dof: 0.9, foc: r, low: 0.03, name: 'nothing here' }),
      gap: 0.5,
    });
    yield* S.say('kelkar', ['Yes. I have it in writing.', 'हाँ। मेरे पास लिखा हुआ है।', 'हो. माझ्याकडे लेखी आहे.'], {
      shot: S.car(v, M6MIR, p, { fov: 30, dof: 0.9, foc: p, low: 0.05, name: 'in writing' }),
      gap: 0.8,
    });
    yield* S.dip(() => {
      S.sfx('door', ['car door', 'गाड़ी का दरवाज़ा', 'गाडीचं दार']);
      const q = at(2.1);
      p.put(q[0], q[1], Math.atan2(o[0], o[1]));
      p.look = undefined;
      const a = at(6.4, -3.4),
        b = at(-0.4, 0.6);
      S.cut(
        S.wide(atH(a, 1.25), atH(b, 1.35), {
          p2: atH(at(5.4, -2.7), 1.3),
          l2: atH(b, 1.4),
          d: 11,
          fov: 38,
          see: [],
          lamp: [atH(at(6, 3), 4), atH(at(0), 1), 0.6],
          name: 'eleven doors',
        }),
      );
    });
    yield 1.0;
    /* eleven clicks. Where he looks each time, a door used to be */ for (let i = 0; i < 11; i++) {
      p.look = atH(at(-9, -7 + i * 1.4), 1.5);
      S.sfx('click', i ? null : ['eleven clicks', 'ग्यारह क्लिक', 'अकरा क्लिक']);
      yield i > 8 ? 0.85 : 0.5;
    }
    yield 0.5;
    r.look = p;
    yield* S.say('raghu', ['Eleven. And not one door.', 'ग्यारह। और एक भी दरवाज़ा नहीं।', 'अकरा. आणि एकही दार नाही.'], {
      vo: 1,
      shot: S.car(v, m6Eye(v), r, { fov: 23, dof: 0.9, foc: r, low: 0.03, name: 'he counts along' }),
      gap: 0.5,
    });
    /* the fence is eighteen metres off; while the lens is on Arjun he has come back most of the way */ p.put(...F(2.5, 3.6), S.yaw + PI);
    p.hold('R', 'cash');
    p.look = r;
    p.walk(...F(1.75, 0.25), { sp: 1.1, yaw: S.yaw - PI / 2 });
    S.cut(S.car(v, [-1.5, 1.28, 0.5], p, { fov: 28, name: 'he pays' }));
    yield* S.until(S.there(p), 6);
    p.g('give');
    yield* S.say('kelkar', ['One hundred and forty-eight. Count it, please.', 'एक सौ अड़तालीस। गिन लीजिए।', 'एकशे अठ्ठेचाळीस. मोजून घ्या.'], {
      stay: 1,
      gap: 0.3,
    });
    yield* S.say('raghu', ['A receipt?', 'रसीद?', 'पावती?'], { stay: 1, gap: 0.4 });
    yield* S.say('kelkar', ['No. I have signed enough paper.', 'नहीं। मैं बहुत काग़ज़ों पर दस्तख़त कर चुका।', 'नको. मी खूप कागदांवर सह्या केल्यात.'], {
      shot: S.close(p, null, { d: 1.5, ang: 0.35, fov: 24 }),
      gap: 0.8,
    });
    p.hold('R', null);
    p.hold('L', null);
    p.hold('R', 'umbO');
    S.sfx('paper', ['now he opens the umbrella', 'अब वो छतरी खोलता है', 'आता तो छत्री उघडतो']);
    p.look = undefined;
    p.walk([F(3.4, 3), F(3.6, 24)], { sp: 1.0 });
    S.cut(
      S.wide(atH(F(1.1, -4.2), 1.5), atH(F(3.2, 9), 1.3), {
        p2: atH(F(1.4, -3.4), 1.6),
        d: 6,
        fov: 34,
        foc: p,
        dof: 0.4,
        see: [],
        name: 'he goes',
      }),
    );
    yield 4.2;
    /* at his own shutter, half an hour later */
    yield* S.dip(() => {
      const g =
          typeof rtW === 'function'
            ? rtW
            : (u, w) => [131.575 - 3.2 * 0.2128 + u * 0.9771 + w * 0.2128, -1082.02 - 3.2 * 0.9771 - u * 0.2128 + w * 0.9771],
        y = 0.2144;
      S.g = g;
      p.leave();
      S.own.splice(S.own.indexOf(p), 1);
      if (c.k === p) c.k = null;
      exitVehicle(true);
      S.go(...g(2.75, 1.4));
      S.park(v, ...g(-1.2, 6.9), y + PI / 2);
      v.ai = 'mine';
      S.set(...g(2.75, 1.2), 6);
      if (typeof RATHOD !== 'undefined' && RATHOD.set) {
        S.sh = RATHOD.sh.map(q => q.w);
        RATHOD.sh.forEach(q => {
          q.k = q.w = 0;
        });
        S.undo.push(() =>
          RATHOD.sh.forEach((q, i) => {
            q.w = S.sh[i];
          }),
        );
      }
      const [x, z] = g(2.85, 0.95);
      r.put(x, z, y + PI);
      r.hold('L', 'phoneR');
      r.look = undefined;
      S.cut(
        S.wide(atH(g(4.7, 2.5), 1.5), r, {
          fov: 30,
          dof: 0.5,
          foc: r,
          lamp: [atH(g(4, 3), 3.2), atH(g(2.7, 0), 1.4), 0.8],
          see: [r],
          name: 'at the shutter',
        }),
      );
    });
    yield 0.6;
    S.sfx('buzz', ['a message', 'एक मैसेज', 'एक मेसेज']);
    yield* S.say(
      'chintu',
      [
        'Brother! Fourteen views! And everybody asks who sits in the car without a number plate!',
        'भाई! चौदह व्यूज़! और सब पूछ रहे हैं, बिना नंबर प्लेट वाली गाड़ी में कौन बैठा है!',
        'भाऊ! चौदा व्ह्यूज! आणि सगळे विचारतायत, नंबर प्लेट नसलेल्या गाडीत कोण बसलंय!',
      ],
      { phone: 1, vo: 1, gap: 0.3 },
    );
    yield* S.say('raghu', ['Who are the fourteen?', 'चौदह कौन हैं?', 'चौदा कोण आहेत?'], { stay: 1, gap: 0.2 });
    yield* S.say('chintu', ['My family. But they are very strict.', 'मेरे घर वाले। पर बड़े सख़्त हैं।', 'माझ्या घरचे. पण फार कडक आहेत.'], {
      phone: 1,
      vo: 1,
      gap: 0.7,
    });
    /* what was left on the back seat */ r.hold('L', null);
    r.hold('R', 'pen');
    r.look = atH(S.g(2.75, 0.4), 1.35);
    S.cut(S.wide(atH(S.g(3.25, 0.28), 1.52), atH(S.g(2.8, 0.62), 1.28), { fov: 30, dof: 1, raw: 1, name: 'the pen' }));
    yield 1.6;
    S.sfx('paper', ['a nib on paper', 'काग़ज़ पर निब', 'कागदावर निब']);
    const m = M6.slip;
    if (m) {
      const [x, z] = S.g(2.62, 0.02);
      m.position.set(x, CURB + 1.5, z);
      m.rotation.set(0, 0.2144 + 0.06, 0.05);
      m.visible = true;
      S.undo.push(() => {
        m.visible = false;
      });
    }
    S.cut(
      S.wide(atH(S.g(2.72, 0.72), 1.5), atH(S.g(2.7, -0.12), 1.48), {
        p2: atH(S.g(2.7, 0.52), 1.49),
        d: 7,
        fov: 32,
        raw: 1,
        lamp: [atH(S.g(3.6, 1.4), 2.4), atH(S.g(2.7, 0), 1.5), 0.8],
        name: 'two strokes, two strokes',
      }),
    );
    yield 1.6;
    yield* S.say('raghu', ['He never told me his name.', 'उसने अपना नाम नहीं बताया।', 'त्याने नाव सांगितलं नाही.'], { stay: 1, vo: 1, gap: 0.7 });
    yield* S.say('raghu', ['The pen did.', 'क़लम ने बता दिया।', 'पेनाने सांगितलं.'], { stay: 1, vo: 1, gap: 1.2 });
  },
  end(S, c) {
    const g =
        (S && S.g) || (typeof rtW === 'function' ? rtW : (u, w) => [130.89 + u * 0.9771 + w * 0.2128, -1085.15 - u * 0.2128 + w * 0.9771]),
      v = GAME.taxi && VEHS.includes(GAME.taxi) ? GAME.taxi : ensureTaxi();
    if (PL.on) exitVehicle(true);
    A1B.put(v, ...g(-1.2, 6.9), 0.2144 + PI / 2);
    v.ai = 'mine';
    placePlayer(...g(2.75, 2.2), 0.2144);
    if (S) S.yaw = 0.2144;
    if (M6.slip) M6.slip.visible = false;
  },
  again: () => ({}),
};
HOOK.load.push(() => {
  M6.slip = A1B.sheet('meter', 0.105, 0.104);
});

/* ============================================================ the mission ============================================================ */
campaign({
  id: 'M06',
  title: 'Wrong Passenger',
  dev: 'चुकीचा प्रवासी',
  act: 'Act I',
  brief: 'A quiet man wants to be driven past the doors of the old lanes. Slowly.',
  at: () => {
    const k = m6Place().start;
    return spotAt(k.x, k.z, k.yaw)(2.3, 2);
  },
  medal: ['Notice all five things in the mirror', () => (MIS.x.saw || []).length >= 5],
  medal2: ['He never has to ask you to slow down', () => MIS.x.fast === 0],
  films: ['M06_open', 'M06_cut', 'M06_end'],
  faces: ['kelkar', 'chintu'],
  told: [
    'He counted eleven doors with my garage as the last, and then eleven more where there was only a fence. On the back seat lay his pen. It writes every line twice, like the signature on my shutter.',
    'उसने ग्यारह दरवाज़े गिने, आख़िरी मेरा गैरेज, और फिर ग्यारह और, जहाँ सिर्फ़ एक पत्रा था। पिछली सीट पर उसकी क़लम पड़ी थी। हर लकीर दो बार खींचती है, जैसे मेरे शटर वाले दस्तख़त।',
    'त्याने अकरा दारं मोजली, शेवटचं माझं गॅरेज, आणि मग आणखी अकरा, जिथे फक्त एक पत्रा होता. मागच्या सीटवर त्याचं पेन पडलं होतं. प्रत्येक रेघ दोनदा ओढतं, माझ्या शटरवरच्या सहीसारखं.',
  ],
  *run() {
    const k = MIS.take(),
      P = m6Place();
    m6Clean();
    A1B.begin(k);
    const c = (M6.c = { open: {}, count: 0, hit: new Set() });
    MIS.quiet();
    MIS.x.saw = MIS.x.saw || [];
    MIS.x.fast = MIS.x.fast || 0;
    const bad = w => ({ fail: w });
    campDay(5);
    ACTI.sky(0.3, k > 2 ? 21.6 : k ? 21.2 : 21);
    if (k < 1) {
      yield* film('M06_open', c);
      MIS.cp(1);
    } else if (k === 1) SCN.M06_open.end(null, c);
    if (k < 2) {
      const e = yield* m6Count(c, P);
      if (e) return bad(e);
      yield* film('M06_cut', c);
      MIS.cp(2);
    } else if (k === 2) SCN.M06_cut.end(null, c);
    if (k < 3) {
      const e = yield* m6Away(c, P);
      if (e) return bad(e);
      MIS.cp(3);
    } else {
      const q = P.rank;
      c.v = A1B.rani(q.x, q.z, q.yaw);
      m6Seat(c);
    }
    {
      const e = yield* m6Home(c, P);
      if (e) return bad(e);
    }
    if (c.mk) {
      unmark(c.mk);
      c.mk = null;
    }
    yield* film('M06_end', c);
    CANON.know('pen', 'pen');
    CANON.know('pen', 'chintu');
    CANON.add('chintu', 5, 'episode one');
    CANON.pick('m06.saw', MIS.x.saw.length);
    return MIS.pay(148);
  },
});
storyWords(`Take the old way, into the lanes|पुराने रास्ते से गलियों में चलें|जुन्या रस्त्याने गल्ल्यांमध्ये चला
Hold {back} to look into the mirror|आईने में देखने के लिए {back} दबाए रखें|आरशात बघायला {back} दाबून ठेवा
Drive slowly past the doors|दरवाज़ों के सामने से धीरे चलाएँ|दारांसमोरून हळू चालवा
Noticed: {n} of 5|ध्यान गया: 5 में से {n}|लक्षात आलं: 5 पैकी {n}
Let the lamp come close|बत्ती को पास आने दें|दिवा जवळ येऊ द्या
Now brake hard  {brake}|अब ज़ोर से ब्रेक  {brake}|आता जोरात ब्रेक  {brake}
Get away from the car without a number plate|बिना नंबर प्लेट की गाड़ी से पीछा छुड़ाएँ|नंबर प्लेट नसलेल्या गाडीपासून सुटका करा
Pull in between the taxis of the rank|स्टैंड पर टैक्सियों के बीच लगा दें|स्टँडवरच्या टॅक्सींच्या मध्ये लावा
One of six. Lights off  {act}|छह में से एक। बत्ती बंद  {act}|सहातली एक. दिवे बंद  {act}
Lights off, heads down|बत्ती बंद, सिर नीचे|दिवे बंद, डोकी खाली
Too close behind you: he would see which one you are|बहुत पास है: देख लेगा कि आप कौन सी हैं|फार जवळ आहे: तुमची कोणती ते बघेल
Keep quite still|बिल्कुल हिलें नहीं|अजिबात हलू नका
Take the small streets home|छोटी गलियों से घर चलें|छोट्या गल्ल्यांतून घरी चला
To the blue fence on J S S Road|जे एस एस रोड वाले नीले पत्रे तक|जे एस एस रोडवरच्या निळ्या पत्र्यापर्यंत
Back to the cab  {enter}|टैक्सी में वापस  {enter}|टॅक्सीत परत  {enter}
The way|रास्ता|रस्ता
The doors|दरवाज़े|दारं
The lane|गली|गल्ली
Taxi rank|टैक्सी स्टैंड|टॅक्सी स्टँड
The blue fence|नीला पत्रा|निळा पत्रा
Rani gave up, and he went on alone|रानी ने जवाब दे दिया, और वो अकेला चला गया|राणीने दम सोडला, आणि तो एकटाच गेला
He waited for a while, then he walked on alone|वो थोड़ी देर रुका, फिर अकेला चल दिया|तो थोडा थांबला, मग एकटाच चालत निघाला
He had enough, and got out at the next corner|उसने बस कहा, और अगले मोड़ पर उतर गया|त्याला पुरे झालं, आणि तो पुढच्या कोपऱ्यावर उतरला
That was not the old way. He got out|वो पुराना रास्ता नहीं था। वो उतर गया|तो जुना रस्ता नव्हता. तो उतरला
You were too fast for him. He got out|आप उसके लिए बहुत तेज़ थे। वो उतर गया|तुम्ही त्याच्यासाठी फार वेगात होता. तो उतरला
The car without a number plate has stopped you|बिना नंबर प्लेट की गाड़ी ने आपको रोक लिया|नंबर प्लेट नसलेल्या गाडीने तुम्हाला अडवलं
He saw which of the taxis was yours|उसने देख लिया कि कौन सी टैक्सी आपकी है|कोणती टॅक्सी तुमची, हे त्याने बघितलं
You got out, and he saw you|आप उतरे, और उसने देख लिया|तुम्ही उतरलात, आणि त्याने बघितलं
A taxi that moves is a taxi with a passenger. He found you|जो टैक्सी हिली, उसमें सवारी है। उसने आपको पा लिया|जी टॅक्सी हलली, तिच्यात प्रवासी आहे. त्याने तुम्हाला शोधलं
A quiet man wants to be driven past the doors of the old lanes. Slowly.|एक चुप आदमी पुरानी गलियों के दरवाज़ों के सामने से गुज़रना चाहता है। धीरे।|एका शांत माणसाला जुन्या गल्ल्यांतल्या दारांसमोरून जायचंय. हळू.
Notice all five things in the mirror|आईने में पाँचों बातों पर ध्यान जाए|आरशात पाचही गोष्टी लक्षात याव्यात
He never has to ask you to slow down|उसे कभी धीरे चलाने को न कहना पड़े|त्याला कधीच हळू चालवायला सांगावं लागू नये
Start: Wrong Passenger|शुरू करें: ग़लत सवारी|सुरू करा: चुकीचा प्रवासी`);
