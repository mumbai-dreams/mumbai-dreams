/* ============================================================
   18s1  THE MISSING DOG. An old liftman puts out a bowl every evening at seven, and nobody comes. Everybody in the lane swears he has never fed a dog, and everybody
         has given him a name. He comes only to somebody who sits down and looks somewhere else.
         Four parts: SEVEN O'CLOCK, SIX DINNERS, NOBODY LOOKS AT ANYBODY, GROUND FLOOR. The films are in 18s1a, the dog in 14ba, the door, the tailor and the yard in 16cf.
         Afterwards the dog stays: he walks along when Arjun is on foot near home, is at the old man's door at seven, sleeps in the garage at night.
   For others: AHO.d = the dog, AHO.is() = he belongs to the street now, AHO.come() = he comes to Arjun, AHO.folk(id) = the actor of the old man ('rege') or the tailor ('dilip')
   ============================================================ */
const AHO = {
  d: null,
  on: false,
  path: null,
  mode: '',
  P: {},
  t: 0,
  see: 0,
  prop: {},
  bowl: 0,
  crumbs: [],
  ct: 0,
  bark: 0,
  turnT: 0,
  sit: 0,
};

/* ---------- people ---------- */
HOOK.load.push(() => {
  Object.assign(CAST, {
    rege: {
      name: ['Rege Kaka', 'रेगे काका', 'रेगे काका'],
      full: ['Vasant Rege, liftman, retired', 'वसंत रेगे, लिफ़्टमैन, रिटायर्ड', 'वसंत रेगे, लिफ्टमन, निवृत्त'],
      col: '#d3c08e',
      f0: 114,
      rate: 4.2,
      tract: 1,
      grit: 0.5,
      /* he stands as one stands in a lift: the arms hang, only the head moves */
      talk: 'idle1',
      listen: 'idle1',
      idle: 'idle1',
      pace: 0.72,
      seed: 411,
      wear: () => ({
        ty: 'uncle',
        head: FACE('h_mx3'),
        k: 'm',
        skin: srgb('#8f5f40'),
        shirt: srgb('#d8d2c2'),
        pant: srgb('#8a7650'),
        size: 0.955,
        age: 0.97,
        fat: -0.15,
        g: [['bandi', srgb('#8b7446'), null, 'cotton']],
      }),
    },
    dilip: {
      name: ['Dilip Master', 'दिलीप मास्टर', 'दिलीप मास्तर'],
      full: ['Dilip Master, alterations', 'दिलीप मास्टर, ऑल्टरेशन', 'दिलीप मास्तर, ऑल्टरेशन'],
      col: '#a9c4e8',
      f0: 138,
      rate: 5.4,
      tract: 1,
      grit: 0.25,
      talk: 'talk1',
      listen: 'listen',
      idle: 'idle1',
      pace: 1.05,
      seed: 417,
      wear: () => ({
        ty: 'office',
        head: FACE('h_a08'),
        k: 'm',
        skin: srgb('#a9734c'),
        shirt: srgb('#c9d3da'),
        pant: srgb('#4a4640'),
        size: 0.95,
        age: 0.6,
        fat: 0.1,
        /* the tape measure round his neck, and glasses for the needle */ g: [
          ['lanyard', srgb('#e8c62f')],
          ['specs', null, null, 0, true],
        ],
      }),
    },
  });
});

/* ---------- the places as points: [x, z] and the way one looks there ---------- */
AHO.W = (s, x, z) => LANES.W(s, x, z);
AHO.yaw = (s, a = 0) => LANES[s].yaw + a;
const crateAt = () => AHO.W('nook', -1.5, 0.5),
  nookAt = () => AHO.W('nook', 0, 0),
  /* the way of the dog: from behind the tailor's table through the gap into the yard */
  GAPWAY = [
    [90.75, -1062.2],
    [91.9, -1058.6],
    [93.55, -1055.0],
    [94.52, -1052.8],
    [94.74, -1052.25],
    [95.0, -1051.2],
    [96.2, -1048.6],
    [97.6, -1046.3],
  ],
  YARDIN = [119.8, -1053.1];
AHO.GAP = GAPWAY;

/* ---------- things ---------- */
HOOK.load.push(() => {
  if (typeof CINE === 'undefined' || !CINE.prop) return;
  const P = CINE.prop,
    foot = (g, x, z, y, r) => {
      /* a paw as five drops of blue chalk */ g.mat(K.plain, 0x3a63ae, 0.95);
      g.disc(x, y, z, r * 0.5, 9);
      for (const [u, v] of [
        [-0.62, 0.42],
        [-0.22, 0.8],
        [0.22, 0.8],
        [0.62, 0.42],
      ])
        g.disc(x + u * r, y, z + v * r, r * 0.22, 7);
    },
    dish = (g, r, h, c, rough, metal) => {
      g.mat(metal ? K.metal : K.ceramic, c, rough, metal || 0);
      g.lathe(
        0,
        0,
        [
          [0.001, 0.003],
          [r * 0.55, 0.003],
          [r * 0.97, h],
          [r, h + 0.003],
          [r * 0.95, h - 0.002],
          [r * 0.56, 0.008],
          [0.001, 0.008],
        ],
        24,
      );
    };
  Object.assign(P, {
    /* his bowl: rice and milk; the same, licked clean; as it stands in the story's hands */
    ahobowl: {
      pose: 'tray',
      g(g) {
        g.mat(K.metal, 0xd2d6da, 0.22, 0.95);
        g.lathe(
          0,
          0,
          [
            [0.001, 0.002],
            [0.075, 0.002],
            [0.112, 0.05],
            [0.116, 0.052],
            [0.109, 0.047],
            [0.076, 0.008],
            [0.001, 0.008],
          ],
          26,
        );
        g.mat(K.plain, 0xf6f0e2, 0.55);
        g.dome(0, 0.03, 0, 0.098, 0.016, 18, 4);
        g.mat(K.plain, 0xfbf8f0, 0.7);
        const R = RNG(5);
        for (let i = 0; i < 46; i++) {
          const a = R() * TAU,
            r = 0.085 * Math.sqrt(R());
          g.ball(Math.sin(a) * r, 0.045 - r * 0.12, Math.cos(a) * r, 0.0042, 0.0026, 5, 3);
        }
      },
    },
    ahobowl0: {
      pose: 'tray',
      g(g) {
        g.mat(K.metal, 0xd8dce0, 0.14, 0.98);
        g.lathe(
          0,
          0,
          [
            [0.001, 0.002],
            [0.075, 0.002],
            [0.112, 0.05],
            [0.116, 0.052],
            [0.109, 0.047],
            [0.076, 0.008],
            [0.001, 0.008],
          ],
          26,
        );
      },
    },
    /* the proofs */
    d_saucer: {
      g(g) {
        dish(g, 0.082, 0.014, 0xf3efe4, 0.12);
        g.mat(K.plain, 0x4a4038, 0.9);
        g.box(-0.001, 0.0095, 0.01, 0.0015, 0.0102, 0.07);
      },
    },
    d_cloth: {
      g(g) {
        g.mat(K.towel, 0x9a5a46, 0.95);
        g.sheet(
          10,
          8,
          (u, v) => [
            lerp(-0.19, 0.19, u),
            0.02 + 0.012 * Math.sin(u * 5 + v * 3) - 0.018 * (Math.abs(u - 0.5) * 2) ** 4,
            lerp(-0.15, 0.15, v),
          ],
          (u, v) => [u * 0.4, v * 0.3],
          { back: true },
        );
        /* brown hairs, a few dozen */ g.mat(K.plain, 0x8f5a33, 0.8);
        const R = RNG(9);
        for (let i = 0; i < 60; i++) {
          const x = R.r(-0.13, 0.13),
            z = R.r(-0.1, 0.1),
            a = R() * TAU;
          g.box(x, 0.036, z, x + Math.sin(a) * 0.02 + 0.001, 0.037, z + Math.cos(a) * 0.02 + 0.001);
        }
      },
    },
    d_loaf: {
      g(g) {
        g.mat(K.plain, 0xe9e2cc, 0.9);
        g.box(-0.11, 0, -0.09, 0.11, 0.0015, 0.09);
        g.mat(K.plain, 0xc07a34, 0.6);
        g.push();
        g.sub(0, 0, 0, 0.5);
        g.dome(-0.018, 0.0015, 0, 0.052, 0.05, 14, 5);
        g.dome(0.034, 0.0015, 0.014, 0.044, 0.036, 12, 5);
        g.pop();
      },
    },
    d_pad: {
      g(g) {
        g.mat(K.carton, 0x8a5a3a, 0.8);
        g.box(-0.08, 0, -0.11, 0.08, 0.016, 0.11);
        g.mat(K.plain, 0xf0e6cc, 0.9);
        g.box(-0.074, 0.016, -0.104, 0.074, 0.0185, 0.104);
        g.mat(K.plain, 0x5a5448, 0.9);
        for (let i = 0; i < 6; i++) g.box(-0.06, 0.0186, -0.085 + i * 0.016, 0.06, 0.0189, -0.0835 + i * 0.016);
        foot(g, 0.012, 0.03, 0.0192, 0.034);
      },
    },
    d_plate: {
      g(g) {
        dish(g, 0.13, 0.016, 0xcdd2d6, 0.2, 0.95);
        g.mat(K.plain, 0xc99a5c, 0.85);
        g.sheet(
          8,
          6,
          (u, v) => {
            const a = u * PI,
              r = 0.085 * v;
            return [Math.cos(a) * r, 0.013 + 0.004 * Math.sin(u * 9), Math.sin(a) * r - 0.02];
          },
          (u, v) => [u * 0.2, v * 0.1],
          { back: true },
        );
        g.mat(K.plain, 0xb06a22, 0.6);
        for (let i = 0; i < 7; i++) g.dome(-0.05 + (i % 3) * 0.018, 0.009, 0.05 + ((i / 3) | 0) * 0.014, 0.012, 0.009, 6, 2);
      },
    },
    /* a bottle of coconut oil, the cork beside it */
    d_oil: {
      pose: 'glass',
      g(g) {
        g.mat(K.plain, 0x2f6a4a, 0.12);
        g.lathe(
          0,
          0,
          [
            [0.001, -0.06],
            [0.026, -0.06],
            [0.028, -0.05],
            [0.028, 0.02],
            [0.011, 0.045],
            [0.011, 0.07],
            [0.0125, 0.071],
            [0.001, 0.071],
          ],
          16,
        );
        g.mat(K.plain, 0xf0e8d0, 0.9);
        g.lathe(
          0,
          0,
          [
            [0.0284, -0.042],
            [0.0284, 0.008],
          ],
          16,
        );
        g.mat(K.plain, 0xa87a48, 0.9);
        g.cyl(0, 0.069, 0, 0.0095, 0.085, 0.0105, 10);
      },
    },
    /* a lump of tar, sticky and shining */
    d_tar: {
      g(g) {
        g.mat(K.plain, 0x0d0c0c, 0.25);
        g.ball(0, 0, 0, 0.0095, 0.006, 8, 5);
        g.ball(0.007, 0.001, 0.004, 0.006, 0.005, 7, 4);
      },
    },
    d_plank: {
      g(g) {
        g.mat(K.metal, 0x9a948a, 0.5, 0.7);
        g.tube(
          [
            [0, 0, 0],
            [0, 0.05, 0],
          ],
          0.0022,
          6,
        );
      },
    },
    d_hammer: {
      pose: 'low',
      g(g) {
        g.mat(K.timber, 0x9a6a3a, 0.7);
        g.tube(
          [
            [0, -0.1, 0],
            [0, 0.17, 0],
          ],
          0.013,
          8,
        );
        g.mat(K.metal, 0x4a4c50, 0.4, 0.8);
        g.box(-0.05, 0.15, -0.014, 0.045, 0.185, 0.014);
      },
    },
    /* the sack for the hollow */
    d_sack: {
      pose: 'chest',
      g(g) {
        g.mat(K.jute, 0xb49a68, 0.95);
        g.sheet(
          16,
          14,
          (u, v) => {
            const x = lerp(-0.48, 0.48, u),
              z = lerp(-0.6, 0.6, v);
            return [x, 0.022 + 0.014 * Math.sin(x * 14 + z * 5) + 0.05 * Math.exp(-(((Math.hypot(x / 0.48, z / 0.6) - 0.9) * 6) ** 2)), z];
          },
          (u, v) => [u, v * 1.2],
          { back: true },
        );
      },
    },
  });
});
AHO.show = (k, x, y, z, yaw = 0, s = 1) => {
  if (typeof CINE === 'undefined' || !CINE.show || !CINE.prop[k] || typeof THREE === 'undefined') return;
  AHO.q = AHO.q || new THREE.Quaternion();
  AHO.q.setFromAxisAngle(YAX, yaw);
  CINE.show(k, x, y, z, AHO.q, s);
};

/* ---------- the dog moves ---------- */
AHO.make = () => {
  if (!AHO.d) AHO.d = DOG.make({ sc: 0.86, happy: 0.12 });
  return AHO.d;
};
AHO.enter = (x, z, yaw, st = 'stand') => {
  const d = AHO.make();
  DOG.put(d, x, z, yaw, st);
  Object.assign(d, { hide: 0, thin: 0, face: undefined, look: null, afraid: 0, tilt: 0, alert: 0, hot: 0, quick: 0, dry: 0 });
  AHO.path = null;
  AHO.on = true;
  DOG.show(d);
  return d;
};
AHO.exit = () => {
  AHO.on = false;
  AHO.path = null;
  AHO.mode = '';
  if (AHO.d) DOG.hide(AHO.d);
};
/* along these points; o = { sp, then, st, face, thin } */
AHO.go = (pts, o = {}) => {
  AHO.path = Object.assign({ pts, i: 0, sp: 1.1 }, o);
  AHO.d.face = undefined;
  AHO.d.st = o.st || 'stand';
  AHO.d.thin = o.thin ? 1 : 0;
  return AHO.path;
};
AHO.there = () => !AHO.path;
AHO.step = dt => {
  const d = AHO.d,
    P = AHO.path;
  if (!d || !AHO.on) return;
  if (P) {
    const q = P.pts[P.i],
      last = P.i === P.pts.length - 1,
      L = DOG.go(d, q[0], q[1], P.sp, dt);
    if (L < (last ? 0.16 : 0.42)) {
      if (last) {
        AHO.path = null;
        d.thin = 0;
        if (P.face !== undefined) d.face = P.face;
        if (P.end) d.st = P.end;
        if (P.then) P.then(d);
      } else P.i++;
    } else if (d.stuck > 1.3) {
      /* a wall, a cart, a crowd: past it, a little less solid for a moment */
      d.thin = 1;
      d.stuck = 0;
      P.thinT = 1.4;
    }
    if (P.thinT > 0 && (P.thinT -= dt) <= 0 && !P.thin) d.thin = 0;
  } else if (d.face !== undefined) DOG.face(d, d.face, dt);
  else d.sp = damp(d.sp, 0, 9, dt);
  /* a paw with chalk on it signs the pavement */
  if (d.chalk > 0.05 && d.sp > 0.3) {
    const f = (d.u + 0.75) % 1;
    if (f < (AHO.of ?? 0)) {
      const s = Math.sin(d.yaw),
        c = Math.cos(d.yaw);
      AHO.print(d.x + s * 0.3 - c * 0.08, d.z + c * 0.3 + s * 0.08, d.yaw, d.chalk);
      d.chalk = Math.max(0, d.chalk - 0.02);
    }
    AHO.of = f;
  }
};
/* ---------- blue paws on the stones: forty at the most, the oldest goes ---------- */
AHO.L = [];
AHO.print = (x, z, yaw, k = 1) => {
  AHO.L.push([x, z, yaw, k]);
  if (AHO.L.length > 40) AHO.L.shift();
  AHO.fresh = 1;
};
HOOK.load.push(() => {
  if (typeof scene === 'undefined' || !scene || typeof cv !== 'function' || !LANES.paw || typeof patch !== 'function') return;
  const c = cv(128, 128),
    k = c.getContext('2d');
  k.clearRect(0, 0, 128, 128);
  LANES.paw(k, 64, 66, 52, 'rgba(70,116,196,.9)');
  k.globalCompositeOperation = 'destination-out';
  const R = RNG(31);
  for (let i = 0; i < 260; i++) {
    k.fillStyle = `rgba(0,0,0,${R.r(0.2, 0.9)})`;
    k.fillRect(R() * 128, R() * 128, R.r(1, 3), R.r(1, 3));
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  const g = new THREE.PlaneGeometry(0.105, 0.105);
  g.rotateX(-PI / 2);
  const m = (AHO.pm = new THREE.InstancedMesh(
    g,
    patch(
      std({
        map: t,
        roughness: 1,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -3,
      }),
      'ahopaw',
    ),
    40,
  ));
  m.frustumCulled = false;
  m.receiveShadow = true;
  m.count = 0;
  m.visible = false;
  m.renderOrder = 2;
  scene.add(m);
});
HOOK.draw.push(() => {
  const m = AHO.pm;
  if (!m) return;
  if (AHO.fresh) {
    AHO.fresh = 0;
    AHO.L.forEach(([x, z, y], i) => {
      _wm.makeRotationY(y + PI).setPosition(x, Math.max(0, groundAt(x, z, 0.5)) + 0.006, z);
      m.setMatrixAt(i, _wm);
    });
    m.count = AHO.L.length;
    m.instanceMatrix.needsUpdate = true;
  }
  m.visible = m.count > 0;
});

/* ---------- the old man and the tailor have places of their own ---------- */
const AHOF = {
  dilip: { on: () => DAY.h > 8.4 && DAY.h < 21.2, at: () => [...AHO.W('darzi', -0.38, -0.28), AHO.yaw('darzi')], top: 0.468 },
  rege: { on: () => false, at: () => [...AHO.W('rege', 1.15, 0.36), AHO.yaw('rege')], top: 0.44 },
};
AHO.folk = id => AHOF[id].a || null;
AHO.off = id => {
  for (const k in AHOF)
    if (AHOF[k].a && (!id || id === k)) {
      if (CINE.all.has(AHOF[k].a)) AHOF[k].a.leave();
      AHOF[k].a = null;
    }
};
AHO.keep = () => {
  if (CINE.on || GAME.fade) return;
  for (const id in AHOF) {
    const q = AHOF[id],
      [x, z, yaw] = q.at(),
      d = hyp(PL.x - x, PL.z - z),
      on = q.on();
    if (q.a && (!CINE.all.has(q.a) || q.a.p.gone)) q.a = null;
    if (!q.a && on && d < 66) {
      const a = (q.a = standIn(id, x, z, yaw));
      a.known = true;
      a.look = undefined;
      const S = q.stand && q.stand();
      if (S) a.put(S[0], S[1], S[2]);
      else a.sit(x, z, yaw, Math.max(0, groundAt(x, z, 0.5)) + q.top);
    } else if (q.a && (d > 82 || (!on && (d > 24 || q.gone)))) {
      q.a.leave();
      q.a = null;
    }
  }
};
/* the seven o'clock of the old man, seen from the street: he comes out, puts the bowl down, looks to both sides, waits, goes in. Two gates, a lamp.
   s: 0 inside, 1 he stands at the bowl, 2 he sits on the bench */
AHO.rs = -1;
AHO.hour = S => {
  const h = DAY.h;
  /* he has said good night already */ if (S.x.inn === TALE.day && h > 16) return 0;
  if (S.done) return (h > 18.4 && h < 20.7) || (h > 7.8 && h < 9.7) ? 2 : 0;
  return h > 18.45 && h < 20.3 ? 1 : 0;
};
AHOF.rege.on = () => AHO.rs > 0;
/* on the last evening he sits: there is a place beside him */
AHOF.rege.stand = () => (AHO.rs === 1 && TALE.of('dog').p < 3 ? [...AHO.W('rege', -0.3, 1.02), AHO.yaw('rege', 0.25)] : null);
AHO.door = S => {
  const w = AHO.hour(S),
    p = AHO.W('rege', 0, 0),
    far = hyp(PL.x - p[0], PL.z - p[1]) > 60;
  if (w !== AHO.rs) {
    const first = AHO.rs < 0;
    AHO.rs = w;
    AHO.off('rege');
    LANES.gate(w ? 1 : S.done ? 0.34 : 0, w ? 1 : S.done ? 1 : 0);
    if (far || first) LANES.snap();
  }
  /* the lamp burns from dusk until he goes to bed; since that evening the needle rests on the ground floor */
  const h = DAY.h;
  LANES.lamp(h > 17.8 && h < 22.4 && S.x.inn !== TALE.day ? 1 : 0);
  LANES.floor(S.done ? 0 : 3);
  /* full it stands there all evening, and in the morning it is gone. Since that day it is empty by half past seven */
  AHO.bowl = S.done ? (w ? (h > 19.35 || h < 12 ? 2 : 1) : 0) : w || (S.x.inn === TALE.day && h > 18.4) ? 1 : 0;
};

/* ============================================================
   THE PROOFS. Everybody denies. Whoever looks round sees what gives them away
   ============================================================ */
/* somebody of the lane, wherever STORY has put him; if it is not his hour he stays a little longer for this */
const nbOf = id => {
    if (AHOF[id]) return AHOF[id].a;
    const q = typeof NEIGH !== 'undefined' && NEIGH.L.find(a => a.id === id);
    return (q && q.a) || (AHO.own && AHO.own[id]) || null;
  },
  nbAt = id => {
    if (AHOF[id]) return AHOF[id].at();
    if (id === 'tai') {
      const q = GRJ.at('tai');
      return [q[0], q[2], q[3] ?? GRJ.yaw];
    }
    if (id === 'lata') return [...GRJ.w(M04.at[0] + 0.1, M04.at[1] - 1.02), GRJ.yaw];
    return M04.spot(id);
  },
  /* metres to the left of a person, metres ahead */
  by = (id, l, a) => {
    const [x, z, y] = nbAt(id);
    return [x + l * Math.cos(y) + a * Math.sin(y), z - l * Math.sin(y) + a * Math.cos(y)];
  };
const WIT = {
  tai: {
    n: 'On Credit',
    k: 'd_saucer',
    at: () => by('tai', 0.62, 0.42),
    no: [['tai', ['I? I feed nobody. I sell tea.', 'मैं? मैं किसी को नहीं खिलाती। चाय बेचती हूँ।', 'मी? मी कोणाला खाऊ घालत नाही. मी चहा विकते.']]],
    yes: [
      ['raghu', ['And that saucer?', 'और वो तश्तरी?', 'आणि ती बशी?']],
      [
        'tai',
        [
          'That is the one with the crack. ... He does not mind the crack.',
          'वो दरार वाली है। ... उसे दरार से फ़र्क़ नहीं पड़ता।',
          'ती तडा गेलेली आहे. ... त्याला तड्याचं काही वाटत नाही.',
        ],
        0.5,
      ],
      [
        'tai',
        [
          'On Credit, I call him. Every morning milk and two biscuits, and never a coin.',
          'उधारी बुलाती हूँ उसे। रोज़ सुबह दूध, दो बिस्कुट, और पैसा एक नहीं।',
          'उधारी म्हणते मी त्याला. रोज सकाळी दूध, दोन बिस्किटं, आणि पैसा एक नाही.',
        ],
      ],
      ['raghu', ['How much does he owe?', 'कितना हो गया?', 'किती झाले?']],
      ['tai', ['Four hundred and ten. He may pay when he can.', 'चार सौ दस। जब हो सके तब दे दे।', 'चारशे दहा. जमेल तेव्हा देईल.']],
    ],
  },
  dilip: {
    n: 'Inch',
    at: () => AHO.W('darzi', 0.2, -0.42),
    y: 1.52,
    no: [
      [
        'dilip',
        [
          'Forty-one chest. You have lost an inch. ... A dog? Here? I work with white cloth.',
          'छाती इकतालीस। एक इंच घटी है। ... कुत्ता? यहाँ? मैं सफ़ेद कपड़े का काम करता हूँ।',
          'छाती एक्केचाळीस. एक इंच कमी झालाय. ... कुत्रा? इथे? मी पांढऱ्या कापडाचं काम करतो.',
        ],
      ],
    ],
    yes: [
      ['raghu', ['And what is that?', 'और ये क्या है?', 'आणि हे काय आहे?']],
      ['dilip', ['That ... is a pattern.', 'ये ... डिज़ाइन है।', 'ही ... डिझाइन आहे.'], 0.7],
      [
        'dilip',
        [
          'Inch. Because he always comes one inch too near. Half my bhakri, and he signs for it with his foot.',
          'इंच। क्योंकि हमेशा एक इंच ज़्यादा पास आ जाता है। मेरी आधी भाकरी, और दस्तख़त पैर से।',
          'इंच. कारण नेहमी एक इंच जास्तच जवळ येतो. माझी अर्धी भाकरी, आणि सही पायाने.',
        ],
      ],
      [
        'dilip',
        ['The customer wants a second one. With the foot.', 'ग्राहक को दूसरा भी चाहिए। पैर के साथ।', 'गिऱ्हाईकाला दुसरा पण हवाय. पायासकट.'],
      ],
    ],
  },
  lata: {
    n: 'Kilo',
    k: 'd_cloth',
    at: () => by('lata', -1.25, 0.95),
    no: [
      [
        'lata',
        [
          'He does not eat vegetables. So how would I feed him?',
          'वो सब्ज़ी खाता ही नहीं। तो मैं क्या खिलाऊँगी?',
          'तो भाजी खातच नाही. मग मी काय खाऊ घालणार?',
        ],
      ],
    ],
    yes: [
      ['raghu', ['Since when do tomatoes have hair?', 'टमाटर के बाल कब से आने लगे?', 'टोमॅटोला केस कधीपासून यायला लागले?']],
      [
        'lata',
        [
          'He sits down on the scale. Every noon. Kilo, I call him. He gets an egg.',
          'वो काँटे पर बैठ जाता है। रोज़ दोपहर को। किलो बुलाती हूँ। एक अंडा देती हूँ।',
          'तो काट्यावर बसतो. रोज दुपारी. किलो म्हणते मी त्याला. एक अंडं देते.',
        ],
        0.4,
      ],
      [
        'lata',
        ['Nineteen. ... Last month it was twenty-one.', 'उन्नीस। ... पिछले महीने इक्कीस था।', 'एकोणीस. ... गेल्या महिन्यात एकवीस होता.'],
        0.9,
      ],
    ],
  },
  hamid: {
    n: 'Pav',
    k: 'd_loaf',
    at: () => by('hamid', 0.75, 0.35),
    no: [['hamid', ['Bread is for people, son of Suresh.', 'पाव इंसानों के लिए है, सुरेश के बेटे।', 'पाव माणसांसाठी असतो, सुरेशच्या मुला.']]],
    yes: [
      ['raghu', ['And the one down there?', 'और वो नीचे वाला?', 'आणि तो खालचा?']],
      ['hamid', ['That one is crooked.', 'वो टेढ़ा है।', 'तो वाकडा आहे.'], 0.6],
      [
        'hamid',
        [
          'Every day one turns out crooked. My wife says I do it on purpose. ... Pav. What else should I call him.',
          'रोज़ एक टेढ़ा निकलता है। बीवी कहती है, जानबूझकर करता हूँ। ... पाव। और क्या बुलाऊँ उसे।',
          'रोज एक वाकडा निघतो. बायको म्हणते, मी मुद्दाम करतो. ... पाव. दुसरं काय म्हणणार त्याला.',
        ],
      ],
      [
        'hamid',
        ['He never eats it here. He carries it away.', 'यहाँ कभी नहीं खाता। उठाकर ले जाता है।', 'इथे कधी खात नाही. उचलून घेऊन जातो.'],
        0.6,
      ],
    ],
  },
  mhatre: {
    n: 'Registered',
    k: 'd_pad',
    at: () => by('mhatre', 0.6, 0.4),
    no: [
      [
        'mhatre',
        [
          'The post and dogs: that is an old war. I keep to it.',
          'डाक और कुत्ते: पुरानी लड़ाई है। मैं निभा रहा हूँ।',
          'टपाल आणि कुत्रे: जुनं भांडण आहे. मी ते पाळतो.',
        ],
      ],
    ],
    yes: [
      ['raghu', ['Then who has signed here?', 'तो यहाँ दस्तख़त किसके हैं?', 'मग इथे सही कोणाची?']],
      [
        'mhatre',
        [
          '... Registered. He walks ahead of me, from door to door. He knows every address.',
          '... रजिस्टर्ड। मेरे आगे-आगे चलता है, दरवाज़े-दरवाज़े। हर पता मालूम है उसे।',
          '... रजिस्टर्ड. माझ्या पुढे चालतो, दारोदारी. प्रत्येक पत्ता माहीत आहे त्याला.',
        ],
        0.5,
      ],
      [
        'mhatre',
        [
          'One door he passes on the other side of the lane. The liftman’s. ... Since there is no more post for Mrs. Rege.',
          'एक दरवाज़े के सामने वो गली पार कर लेता है। लिफ़्टवाले के। ... जब से रेगे मैडम की डाक आनी बंद हुई।',
          'एका दारासमोर तो गल्ली ओलांडतो. लिफ्टवाल्यांच्या. ... रेगेबाईंची पत्रं यायची बंद झाली, तेव्हापासून.',
        ],
        1.2,
      ],
    ],
  },
  mahadev: {
    n: 'Nobody',
    k: 'd_plate',
    at: () => by('mahadev', -0.55, -0.35),
    no: [
      [
        'mahadev',
        [
          'I have never fed anybody. I have put it in writing.',
          'मैंने कभी किसी को नहीं खिलाया। लिखकर दिया है।',
          'मी कधी कोणाला खाऊ घातलं नाही. लेखी दिलंय.',
        ],
      ],
    ],
    yes: [
      ['raghu', ['And whose plate is that?', 'और वो थाली किसकी है?', 'आणि ती ताटली कोणाची?']],
      ['mahadev', ['Nobody’s.', 'कोई नहीं की।', 'कोणीनाहीची.'], 0.5],
      ['raghu', ['Whose?', 'किसकी?', 'कोणाची?']],
      [
        'mahadev',
        [
          'That is his name. Nobody. Every night at two I feed Nobody. ... It is all in the report.',
          'यही उसका नाम है। कोई नहीं। रोज़ रात दो बजे मैं कोई नहीं को खिलाता हूँ। ... रिपोर्ट में सब लिखा है।',
          'तेच त्याचं नाव आहे. कोणीनाही. रोज रात्री दोनला मी कोणीनाहीला खाऊ घालतो. ... अहवालात सगळं आहे.',
        ],
        0.6,
      ],
    ],
  },
};
AHO.WIT = WIT;
const proofY = id => WIT[id].y ?? 0.03,
  proofPt = id => {
    const [x, z] = WIT[id].at();
    return [x, Math.max(0, groundAt(x, z, 0.5)) + proofY(id), z];
  };
/* does the player look at this point? In a cone that widens as he comes near */
const eyesOn = (p, k = 1) => {
  camera.getWorldDirection(_v1);
  const dx = p[0] - camera.position.x,
    dy = p[1] - camera.position.y,
    dz = p[2] - camera.position.z,
    l = Math.hypot(dx, dy, dz) || 1;
  return Math.acos(clamp((dx * _v1.x + dy * _v1.y + dz * _v1.z) / l, -1, 1)) < Math.max(0.13, 0.42 / l) * k;
};
/* spoken in the street, one after the other */
function* lanes_(L) {
  for (const [w, t, gap] of L) {
    const a = w === 'raghu' ? null : nbOf(w);
    if (a) {
      a.look = 'me';
      if (a.st !== 'sit') a.turn({ x: PL.x, z: PL.z });
    }
    yield* say(w, t);
    if (gap) yield wait(gap);
  }
}
/* a glance closer: the picture goes over to a point and back, in a second or so */
AHO.peek = (p, s = 1.5, f = 30) => {
  AHO.v = { p, t: 0, s, f };
};
/* one of them is asked */
function* askOne(S, id) {
  const q = WIT[id];
  AHO.asking = id;
  yield* lanes_(q.no);
  const p = proofPt(id),
    a = nbOf(id);
  let t = 0,
    on = 0;
  if (!S.x.eyes) UI.hint('Look round. Something gives them away');
  yield dt => {
    t += dt;
    /* who has a bad conscience looks there first */
    if (a && t > 5 && t % 7 < 1.6) a.look = p;
    else if (a) a.look = 'me';
    on = eyesOn(p) ? on + dt : 0;
    return on > 0.45 || t > 26 || hyp(PL.x - p[0], PL.z - p[2]) > 9;
  };
  if (hyp(PL.x - p[0], PL.z - p[2]) > 9) {
    AHO.asking = null;
    return false;
  }
  S.x.eyes = 1;
  if (a) a.look = 'me';
  AHO.peek(p, 1.7, 26);
  yield wait(0.5);
  yield* lanes_(q.yes);
  AHO.asking = null;
  S.x.n = (S.x.n || []).concat(id);
  if (typeof CANON !== 'undefined' && CANON.once('dog.' + id)) CANON.add(id === 'dilip' ? 'trust.workshop' : id, 1, 'asked about the dog');
  saveSoon();
  return true;
}
function* names(S, L, goal) {
  const has = () => S.x.n || [],
    left = () => L.filter(i => !has().includes(i)),
    M = {};
  let go = null;
  const tidy = () => {
    for (const k in M) unmark(M[k]);
  };
  AHO.tidyM = tidy;
  TALE.acts = [
    () => {
      if (go || AHO.asking) return null;
      for (const id of left()) {
        const a = nbOf(id),
          [x, z] = nbAt(id);
        if (a && hyp(PL.x - x, PL.z - z) < 2.5)
          return {
            txt: 'Ask about the dog',
            fn: () => {
              go = id;
            },
          };
      }
      return null;
    },
  ];
  while (left().length) {
    AHO.need = left();
    for (const id of left())
      if (!M[id]) {
        const [x, z] = nbAt(id);
        M[id] = marker(x, z, { icon: 'Y', label: CAST[id].name[0], r: 1, col: [0.95, 0.9, 0.78] });
      }
    TALE.obj([goal, ...has().map(i => WIT[i].n)].join('  ·  '));
    yield () => go;
    const id = go;
    M[id].hide = true;
    const ok = yield* askOne(S, id);
    if (ok) {
      unmark(M[id]);
      delete M[id];
    } else M[id].hide = false;
    go = null;
  }
  tidy();
  AHO.tidyM = null;
  AHO.need = null;
  TALE.acts = null;
  TALE.obj('');
}

/* ============================================================
   LOOKING AWAY. He sits on the crate. The dog comes as long as nobody looks at him; every look sends him back a little. What one sees: nothing. What one hears: claws, a nose, breath
   ============================================================ */
AHO.CAPS = {
  far: ['[claws on stone, behind you]', '[पीछे पत्थर पर नाख़ून]', '[मागे दगडावर नखं]'],
  near: ['[he sniffs]', '[सूँघ रहा है]', '[हुंगतोय]'],
  back: ['[he goes back a little]', '[थोड़ा पीछे हट गया]', '[थोडा मागे सरला]'],
};
function crateSit(p, yaw, top) {
  const y = Math.max(0, groundAt(p[0], p[1], 0.5));
  LIFE.pose = { st: 'sit', p: [p[0], y + top - 0.46, p[1], yaw] };
  PL.person.clip = 'sit1';
  CAM.yaw = yaw;
  SND.step && SND.step(0.3);
  AHO.sit = 1;
}
function crateUp(to) {
  if (!AHO.sit) return;
  AHO.sit = 0;
  LIFE.pose = null;
  PL.person.clip = undefined;
  PL.person.st = 'idle';
  if (to) placePlayer(to[0], to[1], PL.yaw);
}
/* true = he has come; false = Arjun got up */
function* patience(S, pts, o = {}) {
  const d = AHO.enter(pts[0][0], pts[0][1], 0, 'stand'),
    care = Object.values(S.x.care || {}).length,
    len = [0];
  d.limp = o.limp ?? 1;
  d.tar = o.tar ?? 1;
  d.afraid = Math.max(0, 0.75 - 0.2 * care);
  d.look = null;
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + hyp(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = len[len.length - 1],
    at = s => {
      let i = 1;
      while (i < pts.length - 1 && len[i] < s) i++;
      const k = clamp((s - len[i - 1]) / (len[i] - len[i - 1] || 1), 0, 1);
      return [
        lerp(pts[i - 1][0], pts[i][0], k),
        lerp(pts[i - 1][1], pts[i][1], k),
        Math.atan2(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]),
      ];
    };
  let s = 0,
    stare = 0,
    calm = 0,
    up = 0,
    told = 0,
    back = 0,
    cap = 2.2,
    t = 0;
  const pace = 0.44 + 0.11 * care + (o.fast || 0);
  if (!S.x.away) UI.hint('Sit still and look somewhere else. He comes when nobody looks');
  yield dt => {
    t += dt;
    if (Math.abs(IN.mx) + Math.abs(IN.my) > 0.5 && t > 1) up += dt;
    else up = 0;
    if (up > 0.35) return true;
    const p = [d.x, d.y + 0.4, d.z],
      looks = eyesOn(p, 1.7) || Math.abs(wrapA(Math.atan2(d.x - PL.x, d.z - PL.z) - CAM.yaw)) < 0.62;
    if (looks) {
      stare += dt;
      calm = 0;
    } else {
      stare = Math.max(0, stare - dt * 1.6);
      calm += dt;
    }
    if (stare > 1.15 && !back) {
      /* caught: he turns his head away, his ears go down, and he takes three steps back */
      back = 1.3;
      stare = 0;
      d.afraid = Math.min(1, d.afraid + 0.3);
      SUBS.cap(AHO.CAPS.back);
      DOG.sound('whine0', d, 0.12);
      if (!told) {
        told = 1;
        S.x.away = 1;
        SUBS.show('raghu', ['Right. Nobody is looking at anybody.', 'ठीक है। कोई किसी को नहीं देख रहा।', 'बरं. कोणी कोणाकडे बघत नाहीये.']);
      }
    }
    let v = 0;
    if (back > 0) {
      back -= dt;
      v = -0.75;
      if (back <= 0) back = 0;
    } else if (!looks && calm > 0.5) {
      /* a few steps, a pause to think it over, a few steps */
      v = (t * 0.31) % 1 < 0.72 ? pace : 0;
      d.afraid = Math.max(0, d.afraid - dt * 0.035);
    }
    s = clamp(s + v * dt, 0, L);
    const q = at(s);
    d.x = q[0];
    d.z = q[1];
    d.y = damp(d.y, Math.max(0, groundAt(q[0], q[1], 0.5)), 12, dt);
    d.yaw = dampA(d.yaw, q[2], 6, dt);
    d.sp = damp(d.sp, Math.abs(v), 6, dt);
    d.st = v ? 'stand' : s > 0.2 && !looks ? 'sniff' : 'stand';
    d.look = looks || back ? [d.x + Math.sin(d.yaw + 1.2) * 2, d.y + 0.3, d.z + Math.cos(d.yaw + 1.2) * 2] : [PL.x, PL.y + 0.8, PL.z];
    if ((cap -= dt) < 0) {
      cap = 6.5;
      SUBS.cap(L - s > 2 ? AHO.CAPS.far : AHO.CAPS.near);
    }
    return s >= L - 0.02;
  };
  d.sp = 0;
  if (up > 0.35 && s < L - 0.02) {
    crateUp();
    AHO.go([pts[Math.max(0, pts.length - 2)], pts[0]], { sp: 3.4, thin: 1, then: AHO.exit });
    d.afraid = 0.8;
    return false;
  }
  S.x.away = 1;
  return true;
}
/* the way he takes to the crate, on the side one does not look to: from the mouth of the yard, along the wall of the houses, and up to the hand that hangs down on the left */
const YARDWAY = () => [[112.5, -1051.9], [107, -1050.4], [103.2, -1048.4], [101.1, -1047.2], AHO.W('nook', -2.08, 0.3)];

/* ============================================================
   THE FOUR PARTS
   ============================================================ */
const dogStory = SIDE.add({
  id: 'dog',
  name: 'The Missing Dog',
  dev: 'हरवलेला कुत्रा',
  last: 'At seven, on the ground floor',
  opens: () => campDone('M04') && !campPast('M05'),
  away: 'The bowl will be there tomorrow as well',
  told: [
    [
      'An old liftman puts a bowl before his door at seven. For the crows, he says. Late crows, with white shoes.',
      'एक बूढ़ा लिफ़्टमैन रोज़ सात बजे दरवाज़े पर कटोरी रखता है। कौओं के लिए, कहता है। देर से आने वाले, सफ़ेद जूतों वाले।',
      'एक म्हातारा लिफ्टमन रोज सात वाजता दाराशी वाटी ठेवतो. कावळ्यांसाठी, म्हणतो. उशिरा येणाऱ्या, पांढऱ्या बुटांच्या.',
    ],
    [
      'Six people have never fed a dog, and each has a name for him. Behind the houses there is a dry place from which one sees only one door.',
      'छह लोगों ने कभी किसी कुत्ते को नहीं खिलाया, और सबने उसे नाम दे रखा है। घरों के पीछे एक सूखी जगह है, जहाँ से बस एक दरवाज़ा दिखता है।',
      'सहा जणांनी कधीच कुत्र्याला खाऊ घातलं नाही, आणि प्रत्येकाने त्याला नाव दिलंय. घरांमागे एक कोरडी जागा आहे, जिथून फक्त एकच दार दिसतं.',
    ],
    [
      'Nobody looked at anybody. There was tar between his toes. Oil, not force.',
      'किसी ने किसी को नहीं देखा। उसकी उँगलियों में डामर था। ज़ोर नहीं, तेल।',
      'कोणी कोणाकडे बघितलं नाही. त्याच्या बोटांत डांबर होतं. जोर नाही, तेल.',
    ],
    [
      'His name is Aho. That is how she called them both.',
      'उसका नाम अहो है। वो दोनों को ऐसे ही पुकारती थी।',
      'त्याचं नाव अहो आहे. ती दोघांनाही अशीच हाक मारायची.',
    ],
  ],
  parts: [
    {
      name: 'Seven O’Clock',
      dev: 'सात वाजता',
      brief: 'In the lane an old man puts out a bowl every evening at seven. Nobody comes',
      at: () => AHO.W('rege', -0.1, 1.7),
      hours: [18.5, 20.2],
      wait: 'Sit down until seven o’clock',
      act: 'Look what he is doing',
      *run(k, S) {
        const c = (AHO.c = {});
        if (k < 1) {
          yield* film('dog_crows', c);
          TALE.cp(1);
        }
        yield* names(S, ['tai', 'dilip'], 'Who feeds a crow with white shoes?');
        yield* lanes_([
          [
            'raghu',
            [
              'Milk, biscuits, half a bhakri. ... He is not starving, this crow.',
              'दूध, बिस्कुट, आधी भाकरी। ... भूखा तो नहीं है, ये कौआ।',
              'दूध, बिस्किटं, अर्धी भाकरी. ... उपाशी तर नाही हा कावळा.',
            ],
          ],
        ]);
      },
    },
    {
      name: 'Six Dinners',
      dev: 'सहा जेवणं',
      brief: 'Tai calls him On Credit, the tailor calls him Inch. Who else has never fed anybody?',
      at: () => AHO.W('darzi', 0.1, 1.5),
      hours: [8.6, 18.2],
      wait: 'Come back in the morning',
      act: 'Ask who else has never fed him',
      far: 420,
      *run(k, S) {
        const c = (AHO.c = {});
        if (k < 1) {
          yield* names(S, ['lata', 'hamid', 'mhatre', 'mahadev'], 'Six people who feed nobody');
          TALE.cp(1);
          yield* lanes_([
            [
              'raghu',
              [
                'Six dinners, six names. And the seventh he leaves standing.',
                'छह खाने, छह नाम। और सातवाँ छोड़ देता है।',
                'सहा जेवणं, सहा नावं. आणि सातवं तसंच सोडतो.',
              ],
            ],
          ]);
        }
        const g0 = GAPWAY[0];
        if (k < 2) {
          /* he stands behind the table of the tailor, with a blue foot */
          yield* taleGo(g0[0] - 0.5, g0[1] - 3.2, 'Dilip Master', { obj: 'Back to the tailor', d: 15, foot: 1 });
          const d = AHO.enter(91.0, -1060.7, AHO.yaw('darzi', 0.3), 'stand');
          Object.assign(d, { chalk: 1, limp: 0.9, tar: 1, afraid: 0.2, alert: 1 });
          SUBS.show('dilip', ['An inch! Always that one inch!', 'एक इंच! हमेशा वही एक इंच!', 'एक इंच! नेहमी तोच एक इंच!']);
          SND.bark && DOG.sound('bark1', d, 0.4);
          let t = 0;
          yield dt => {
            t += dt;
            d.look = [PL.x, PL.y + 1.4, PL.z];
            return t > 2.4 || (t > 0.9 && hyp(PL.x - d.x, PL.z - d.z) < 5.5);
          };
          AHO.go(GAPWAY.slice(1), { sp: 1.9, thin: 1, then: AHO.exit });
          yield 1.2;
          TALE.cp(2);
        } else if (k < 4 && AHO.L.length < 3) {
          /* taken up again: the blue paws are still there */
          for (let i = 0; i < 4; i++)
            for (let j = 0; j < 5; j++)
              AHO.print(
                lerp(GAPWAY[i][0], GAPWAY[i + 1][0], j / 5) + 0.05,
                lerp(GAPWAY[i][1], GAPWAY[i + 1][1], j / 5),
                Math.atan2(GAPWAY[i + 1][0] - GAPWAY[i][0], GAPWAY[i + 1][1] - GAPWAY[i][1]),
              );
        }
        if (k < 3) {
          TALE.obj('Follow the blue paws');
          yield () => hyp(PL.x - LANES.pipe[0], PL.z - LANES.pipe[1]) < 3.0;
          yield* lanes_([['raghu', ['Too narrow. ... For a mechanic.', 'बहुत तंग है। ... मैकेनिक के लिए।', 'फार अरुंद आहे. ... मेकॅनिकसाठी.']]]);
          TALE.cp(3);
        }
        if (k < 4) {
          /* no arrow at first: he knows this lane. After a while a pale mark helps */
          TALE.obj('There must be a way round behind the houses');
          const n = nookAt();
          let t = 0,
            m = null;
          yield dt => {
            t += dt;
            if (t > 32 && !m)
              TALE.junk = m = marker(YARDIN[0], YARDIN[1], { icon: 'Y', label: 'Behind the houses', r: 1.5, col: [0.95, 0.9, 0.78] });
            return hyp(PL.x - n[0], PL.z - n[1]) < 7.5;
          };
          if (m) unmark(m);
          TALE.junk = null;
          TALE.cp(4);
        }
        TALE.obj('');
        yield* film('dog_view', c);
      },
    },
    {
      name: 'Nobody Looks at Anybody',
      dev: 'कोणी कोणाकडे बघत नाही',
      brief: 'He lies behind the houses in the evening. He will not come to anybody who looks for him',
      at: () => crateAt(),
      hours: [16.8, 21],
      wait: 'Sit down until the evening',
      act: 'Look after his place',
      *run(k, S) {
        const c = (AHO.c = {}),
          x = S.x;
        x.care = x.care || {};
        if (k < 1) {
          if (!x.said)
            yield* lanes_([
              [
                'raghu',
                ['He will not come to somebody who looks for him.', 'जो ढूँढने आए, उसके पास नहीं आएगा।', 'शोधायला आलेल्याकडे तो येणार नाही.'],
              ],
            ]);
          x.said = 1;
          let ok = false;
          while (!ok) {
            yield* careFor(S);
            ok = yield* patience(S, YARDWAY());
            if (!ok) yield 1.5;
          }
          yield* film('dog_paw', Object.assign(c, { first: 1 }));
          TALE.cp(1);
        }
        if (k < 2) {
          const [tx, tz] = nbAt('tai');
          let go = 0;
          TALE.acts = [
            () =>
              !go && nbOf('tai') && hyp(PL.x - tx, PL.z - tz) < 2.5
                ? {
                    txt: 'Ask for her hair oil',
                    fn: () => {
                      go = 1;
                    },
                  }
                : null,
          ];
          AHO.need = ['tai'];
          TALE.junk = marker(tx, tz, { icon: 'Y', label: CAST.tai.name[0], r: 1, col: [0.95, 0.9, 0.78] });
          TALE.obj('Tar needs oil, not force  ·  Sunanda Tai');
          yield () => go;
          unmark(TALE.junk);
          TALE.junk = null;
          TALE.acts = null;
          TALE.obj('');
          yield* lanes_([
            ['raghu', ['Tai. Your hair oil.', 'ताई। आपका बालों वाला तेल।', 'ताई. तुमचं केसांचं तेल.']],
            ['tai', ['That is for my head.', 'वो मेरे सिर के लिए है।', 'ते माझ्या डोक्यासाठी आहे.']],
            ['raghu', ['It is for On Credit.', 'उधारी के लिए चाहिए।', 'उधारीसाठी हवंय.'], 0.6],
            ['tai', ['... Take it. Put it on his bill.', '... ले जा। उसके खाते में लिख।', '... घेऊन जा. त्याच्या खात्यावर लिही.']],
          ]);
          AHO.need = null;
          TALE.cp(2);
        }
        if (k < 3) {
          /* he has come out to the mouth of the yard, and pretends to look at a wall */
          const d = AHO.enter(YARDIN[0] - 2.4, YARDIN[1] + 0.3, 2.2, 'sit'),
            c0 = crateAt();
          Object.assign(d, { limp: 1, tar: 1, afraid: 0.15 });
          d.look = [d.x + 3, d.y + 0.9, d.z - 4];
          TALE.junk = marker(c0[0], c0[1], { icon: 'Y', label: 'Behind the houses', r: 1.2, col: [0.95, 0.9, 0.78] });
          TALE.obj('Back to him');
          yield () => hyp(PL.x - d.x, PL.z - d.z) < 4.2;
          d.look = [PL.x, PL.y + 1.3, PL.z];
          d.happy = 0.35;
          yield* lanes_([['raghu', ['You waited.', 'रुका रहा तू।', 'थांबलास तू.']]]);
          AHO.go([[112.5, -1051.9], [105, -1049.8], AHO.W('nook', -0.9, 0.9)], { sp: 1.0, end: 'sit', face: AHO.yaw('nook', -PI / 2) });
          let go = 0;
          TALE.acts = [
            () =>
              !go && hyp(PL.x - c0[0], PL.z - c0[1]) < 2.2
                ? {
                    txt: 'Sit down beside him',
                    fn: () => {
                      go = 1;
                    },
                  }
                : null,
          ];
          yield () => go;
          unmark(TALE.junk);
          TALE.junk = null;
          TALE.acts = null;
          TALE.obj('');
          TALE.cp(3);
        }
        yield* film('dog_paw', Object.assign(c, { first: 0 }));
        if (typeof CANON !== 'undefined' && CANON.once('dog.paw')) CANON.add('trust.workshop', 3, 'got the tar out of his paw');
      },
    },
    {
      name: 'Ground Floor',
      dev: 'तळमजला',
      brief: 'The old man looks in the wrong direction. Forty steps',
      at: () => AHO.W('rege', 1.5, 1.6),
      hours: [18.55, 20.2],
      wait: 'Sit down until seven o’clock',
      act: 'Sit down beside him',
      *run(k, S) {
        const c = (AHO.c = {});
        yield* film('dog_ground', c);
        yield* film('dog_home', c);
        if (typeof CANON !== 'undefined' && CANON.once('dog.home')) CANON.add('trust.workshop', 5, 'sat with him until the lamp went out');
        S.x.done = 1;
      },
    },
  ],
  tidy() {
    crateUp(CINE.on ? null : AHO.W('nook', -2.2, 0.6));
    AHO.asking = AHO.need = null;
    if (AHO.tidyM) AHO.tidyM();
    AHO.tidyM = null;
    AHO.v = null;
    AHO.film = 0;
    if (!TALE.did('dog') && !AHO.path && AHO.mode !== 'rest') AHO.exit();
  },
  reset() {
    AHO.off();
    AHO.exit();
    AHO.L.length = 0;
    AHO.fresh = 1;
    /* nobody knows yet how his door stands: it is set at the next look */
    AHO.rs = -1;
    AHO.crumbs.length = 0;
    AHO.dropOwn();
    crateUp();
    LANES.on.board = LANES.on.name = 0;
    LANES.gate(0, 0);
    LANES.floor(3);
    LANES.lamp(0);
    LANES.snap();
  },
  world(S) {
    if (!AHO.film) AHO.door(S);
    AHO.keep();
    AHO.stayers();
    LANES.on.board = LANES.on.name = S.done && !campPast('M05') ? 1 : 0;
    LANES.on.water = S.x.care && S.x.care.w ? 1 : 0;
    LANES.on.sack = S.x.care && S.x.care.s ? 1 : 0;
    LANES.on.nail = S.x.care && S.x.care.n ? 1 : 0;
    AHO.live(S);
  },
});
AHO.is = () => TALE.did('dog') && !campPast('M05');

/* ---------- a dry place, water, a nail. Nobody has to; he notices who does ---------- */
function* careFor(S) {
  const x = S.x.care,
    c = crateAt(),
    near = (p, r = 1.5) => hyp(PL.x - p[0], PL.z - p[1]) < r;
  let go = '';
  const say_ = k => () => {
    go = k;
  };
  TALE.acts = [
    () => {
      if (go || AHO.work) return null;
      const tap = AHO.W('nook', 0.4, -2.0),
        post = AHO.W('nook', -0.95, 0.75),
        bed = AHO.W('nook', -0.2, -0.7);
      if (!x.w && near(tap)) return { txt: 'Fill the plate with water', fn: say_('w') };
      if (!x.n && near(post, 1.0)) return { txt: 'One corner of the roof is loose', fn: say_('n') };
      if (!x.s && near(bed, 1.15)) return { txt: 'Lay the dry sack into the hollow', fn: say_('s') };
      return near(c, 1.9) ? { txt: 'Sit down and look somewhere else', fn: say_('sit') } : null;
    },
  ];
  TALE.obj('Make it dry for him, or just sit down');
  for (;;) {
    yield () => go;
    const k = go;
    if (k === 'sit') break;
    if (k === 'w') yield* workAt({ at: AHO.W('nook', 0.34, -2.02), look: AHO.W('nook', 0.8, -2.46), secs: 2.4, st: 'squat', snd: 'pour' });
    if (k === 'n') {
      yield* workAt({ at: AHO.W('nook', -1.12, 0.78), look: AHO.W('nook', -0.6, 0.55), taps: 4, st: 'idle', snd: 'nail' });
      yield* lanes_([
        [
          'raghu',
          ['Once down, once over. ... As taught.', 'एक बार नीचे, एक बार मोड़ के। ... जैसा सिखाया था।', 'एकदा खाली, एकदा वाकवून. ... शिकवलं तसं.'],
        ],
      ]);
    }
    if (k === 's') yield* workAt({ at: AHO.W('nook', -0.5, -0.55), look: AHO.W('nook', 0.2, 0), secs: 1.6, st: 'squat', snd: 'cloth' });
    x[k] = 1;
    saveSoon();
    go = '';
  }
  TALE.acts = null;
  TALE.obj('');
  /* he sits with his back to the gap and to the mouth of the yard: there is nothing to see but a wall and some washing */
  crateSit(c, AHO.yaw('nook', PI * 0.86), 0.408);
}
/* a small piece of work in the open: held or tapped, the way everything is done in this game */
function* workAt(o) {
  const y = Math.atan2(o.look[0] - o.at[0], o.look[1] - o.at[1]);
  LIFE.pose = { st: o.st, p: [o.at[0], Math.max(0, groundAt(o.at[0], o.at[1], 0.5)), o.at[1], y] };
  AHO.work = 1;
  let k = 0,
    was = true,
    q = 0,
    idle = 0;
  UI.hint(o.taps ? 'Press, and press again  {act}' : 'Hold  {act}');
  yield dt => {
    const h = !!(KEY.KeyE || (PAD.on && PAD.b[15] > 0.5));
    idle = h ? 0 : idle + dt;
    if (o.taps) {
      if (h && !was) {
        k += 1 / o.taps;
        if (SND.clank) SND.clank(0.12 + 0.05 * k);
        rumble(0.2, 0.3, 50);
      }
    } else if (h) {
      k += dt / o.secs;
      if ((q -= dt) < 0) {
        q = 0.34;
        if (o.snd === 'pour') DOG.sound('lap' + ((fxr() * 3) | 0), { x: o.look[0], y: 0.4, z: o.look[1] }, 0.3);
        else if (SND.step) SND.step(0.16);
      }
    }
    was = h;
    return k >= 0.999 || idle > 9;
  };
  AHO.work = 0;
  LIFE.pose = null;
  PL.person.st = 'idle';
}

/* ---------- once in every picture: things that lie there, a look closer ---------- */
HOOK.draw.push(() => {
  if (typeof CINE === 'undefined' || !GAME.on) return;
  const r = LANES.rege;
  if (hyp(camera.position.x - r.x, camera.position.z - r.z) < 70 && AHO.bowl && !AHO.film) {
    const p = AHO.W('rege', 0.42, 0.98);
    AHO.show(AHO.bowl > 1 ? 'ahobowl0' : 'ahobowl', p[0], Math.max(0, groundAt(p[0], p[1], 0.5)), p[1], 0.4);
  }
  for (const id of AHO.need || (AHO.asking ? [AHO.asking] : [])) {
    const q = WIT[id];
    if (!q.k) continue;
    const p = proofPt(id);
    if (hyp(camera.position.x - p[0], camera.position.z - p[2]) < 40)
      AHO.show(q.k, p[0], p[1] - proofY(id) + (id === 'lata' ? 0 : 0), p[2], nbAt(id)[2]);
  }
  const n = LANES.nook;
  if (hyp(camera.position.x - n.x, camera.position.z - n.z) < 40) {
    if (LANES.on.sack || AHO.is()) {
      const p = nookAt();
      AHO.show('d_sack', p[0], CURB + 0.015, p[1], n.yaw);
    }
    if (LANES.on.water || AHO.is()) {
      const p = AHO.W('nook', -0.35, 0.95);
      AHO.show('ahobowl0', p[0], CURB, p[1], 0.7);
    }
  }
});
HOOK.load.push(() => {
  /* the camera goes over to a proof and comes back: 26 degrees, a second and a half */
  const uc = updateCamera;
  updateCamera = function (dt) {
    uc(dt);
    const V = AHO.v;
    if (!V || CINE.on) return;
    V.t += dt;
    if (V.t >= V.s || typeof THREE === 'undefined') {
      AHO.v = null;
      camera.fov = CAM.fov;
      camera.updateProjectionMatrix();
      return;
    }
    const k = smooth(0, 0.35, V.t) * (1 - smooth(V.s - 0.45, V.s, V.t));
    AHO.q0 = AHO.q0 || new THREE.Quaternion();
    AHO.q0.copy(camera.quaternion);
    camera.lookAt(V.p[0], V.p[1], V.p[2]);
    const q = camera.quaternion.clone();
    camera.quaternion.copy(AHO.q0).slerp(q, k);
    camera.fov = lerp(CAM.fov, V.f, k);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };
  /* nobody stands in the lane twice: whoever plays in a film is not at his place */
  const f = Film.prototype.cast;
  Film.prototype.cast = function (id, ...r) {
    if (AHOF[id]) AHO.off(id);
    return f.call(this, id, ...r);
  };
});
/* neighbours whose hour is over stay a little longer when they are still to be asked */
AHO.own = {};
AHO.dropOwn = () => {
  for (const k in AHO.own) {
    if (CINE.all.has(AHO.own[k])) AHO.own[k].leave();
    delete AHO.own[k];
  }
};
AHO.stayers = () => {
  const N = AHO.need || (AHO.asking ? [AHO.asking] : []);
  for (const k in AHO.own)
    if (!N.includes(k) || !CINE.all.has(AHO.own[k])) {
      if (CINE.all.has(AHO.own[k])) AHO.own[k].leave();
      delete AHO.own[k];
    }
  if (CINE.on || GAME.fade) return;
  for (const id of N) {
    if (AHOF[id] || nbOf(id)) continue;
    const [x, z, y] = nbAt(id);
    if (hyp(PL.x - x, PL.z - z) > 55) continue;
    /* somebody of the garage may stand there already */
    const p = PEDS.find(q => !q.gone && q.cine && q.cine.id === id && hyp(q.x - x, q.z - z) < 3);
    AHO.own[id] = p ? p.cine : standIn(id, x, z, y);
  }
};

/* ============================================================
   AFTERWARDS: his day. Six places in the morning and at noon, a shady one after that, the old man at seven, the garage at night. Whenever Arjun is on foot
   near home and comes past, he goes along; at the edge of his streets he sits down and looks after him
   ============================================================ */
AHO.HOME = [118, -1068, 122];
const ROUND = [
  [6, 8.2, () => [...by('tai', 0.9, 0.9), 0.6], 'stand'],
  [8.2, 10, () => [...AHO.W('darzi', -0.2, 1.35), AHO.yaw('darzi', PI)], 'sit'],
  [10, 11.6, () => [...by('mhatre', 1.0, 0.7), 1.4], 'sit'],
  [11.6, 13.2, () => [...by('lata', -1.3, 0.8), 0.4], 'sit'],
  [13.2, 16.6, () => [...GRJ.w(-6.4, 2.6), GRJ.yaw + 0.8], 'sleep'],
  [16.6, 18.3, () => [...by('hamid', 1.15, 0.15), -1.2], 'sit'],
  [18.3, 20.9, () => [...AHO.W('rege', 0.78, 1.02), AHO.yaw('rege', 0.5)], 'lie'],
  [20.9, 30, () => [...GRJ.w(-1.2, -1.6), GRJ.yaw + 0.3], 'sleep'],
];
const roundNow = () => {
  const h = DAY.h < 6 ? DAY.h + 24 : DAY.h;
  return ROUND.find(q => h >= q[0] && h < q[1]) || ROUND[ROUND.length - 1];
};
AHO.live = () => {
  if (!AHO.is()) {
    /* he stays where a part has left him until nobody sees him go */
    if (AHO.on && AHO.mode === 'rest' && !TALE.on && AHO.d && hyp(PL.x - AHO.d.x, PL.z - AHO.d.z) > 42) AHO.exit();
    return;
  }
  if (CINE.on || GAME.fade) return;
  const R = roundNow(),
    [x, z, yaw] = R[2](),
    d = AHO.d,
    pd = hyp(PL.x - (d ? d.x : x), PL.z - (d ? d.z : z));
  if (!AHO.on || !d) {
    if (hyp(PL.x - x, PL.z - z) < 95) {
      AHO.enter(x, z, yaw, R[3]);
      Object.assign(AHO.d, { limp: 0, tar: 0, chalk: 0, happy: 0.25 });
      AHO.mode = 'round';
      AHO.R = R;
    }
    return;
  }
  if (pd > 130) {
    AHO.exit();
    return;
  }
  if (AHO.mode === 'round' && AHO.R !== R) {
    AHO.R = R;
    d.st = 'stand';
    const w = AHO.way(d, x, z);
    AHO.go(w, { sp: 1.2, end: R[3], face: yaw });
  }
  /* somebody he knows, on foot, near enough to smell: up, stretch, and along */
  const H = AHO.HOME,
    zone = hyp(PL.x - H[0], PL.z - H[1]) < H[2],
    foot = !PL.on && !PL.dead && !PL.sea && !LIFE.pose && !(GAME.active && GAME.active.run) && !(typeof HOME !== 'undefined' && HOME.in);
  if (AHO.mode === 'round' && zone && foot && pd < 5.5 && PL.sp > 0.6 && !(DAY.h > 18.4 && DAY.h < 20.8) && GAME.t > (AHO.no || 0))
    AHO.come();
  if (AHO.mode === 'along' && (!foot || !zone || pd > 45 || (DAY.h > 18.75 && DAY.h < 20))) AHO.stay(!zone && foot);
};
/* on pavements and through the lanes: a few points of the street net, else straight ahead */
AHO.way = (d, x, z) => {
  const P = [];
  if (hyp(d.x - x, d.z - z) > 14 && typeof findRoute === 'function') {
    const r = findRoute(d.x, d.z, x, z);
    if (r && r.pts)
      for (let i = 0; i < r.pts.length; i += 2) {
        const q = sidewalkNear(r.pts[i], r.pts[i + 1], 14);
        if (!P.length || hyp(P[P.length - 1][0] - q[0], P[P.length - 1][1] - q[1]) > 5) P.push([q[0], q[1]]);
      }
  }
  P.push([x, z]);
  return P;
};
AHO.come = () => {
  const d = AHO.d;
  if (!d || !AHO.on) return false;
  AHO.path = null;
  d.face = undefined;
  AHO.mode = 'along';
  AHO.crumbs = [];
  AHO.up = d.st === 'sleep' || d.st === 'lie' ? 1.5 : 0;
  d.st = AHO.up ? 'stretch' : 'stand';
  d.happy = 0.8;
  AHO.joy = 6;
  return true;
};
AHO.stay = edge => {
  const d = AHO.d;
  AHO.mode = 'round';
  AHO.R = null;
  AHO.no = GAME.t + (edge ? 14 : 4);
  d.hot = 0;
  if (edge) {
    /* the end of his streets: he sits, looks after him, says something short */
    AHO.path = null;
    d.st = 'sit';
    AHO.after = 7;
    DOG.sound('whine1', d, 0.16);
  }
};
/* beside him, half a step behind; the way is the one Arjun has walked, so no wall is ever between them */
AHO.along = dt => {
  const d = AHO.d,
    dx = PL.x - d.x,
    dz = PL.z - d.z,
    D = hyp(dx, dz),
    v = PL.sp || 0;
  AHO.joy = Math.max(0, (AHO.joy || 0) - dt);
  d.happy = damp(d.happy, 0.3 + (AHO.joy > 0 ? 0.5 : 0) + (v > 4 ? 0.2 : 0), 1.4, dt);
  if (AHO.up > 0) {
    AHO.up -= dt;
    d.sp = damp(d.sp, 0, 9, dt);
    if (AHO.up <= 0) d.st = 'stand';
    return;
  }
  if ((AHO.ct -= dt) < 0) {
    AHO.ct = 0.3;
    const C = AHO.crumbs,
      l = C[C.length - 1];
    if (!l || hyp(l[0] - PL.x, l[1] - PL.z) > 0.8) C.push([PL.x, PL.z]);
    if (C.length > 60) C.shift();
  }
  const s = Math.sin(PL.yaw),
    c = Math.cos(PL.yaw),
    side = AHO.sd || 1,
    tx = PL.x + c * 0.85 * side - s * 0.45,
    tz = PL.z - s * 0.85 * side - c * 0.45;
  if (D > 3.4 && AHO.crumbs.length) {
    /* behind: on his track, and faster than he is */
    const C = AHO.crumbs;
    while (C.length > 1 && hyp(C[0][0] - d.x, C[0][1] - d.z) < 0.9) C.shift();
    /* a crumb that lies further away from Arjun than the dog himself is of no use */ while (
      C.length > 1 &&
      hyp(C[0][0] - PL.x, C[0][1] - PL.z) > D + 0.5
    )
      C.shift();
    DOG.go(d, C[0][0], C[0][1], Math.min(6.2, Math.max(1.5, v * 1.12 + (D - 3) * 0.55)), dt);
    if (d.kerb) {
      d.st = 'sit';
    } else if (d.st === 'sit') d.st = 'stand';
  } else {
    AHO.crumbs.length = 0;
    const off = hyp(tx - d.x, tz - d.z);
    if (v > 0.35 || off > 1.5) {
      d.st = 'stand';
      AHO.idle = 0;
      DOG.go(d, tx, tz, Math.max(0.5, Math.min(6, v + (off - 0.4) * 1.3)), dt);
    } else {
      /* Arjun stands: he stands, sniffs, sits down */
      d.sp = damp(d.sp, 0, 8, dt);
      AHO.idle = (AHO.idle || 0) + dt;
      if (AHO.idle > 2.6 && AHO.idle < 5.5) d.st = 'sniff';
      else if (AHO.idle > 5.5) d.st = 'sit';
    }
  }
  if (d.stuck > 1.2) {
    d.thin = 1;
    AHO.thinT = 1.2;
    d.stuck = 0;
  }
  if (AHO.thinT > 0 && (AHO.thinT -= dt) <= 0) d.thin = 0;
  d.hot = damp(d.hot, d.sp > 3 ? 1 : d.sp > 1.6 ? 0.5 : 0, 0.5, dt);
  /* what he looks at: Arjun now and then, a cat that is not there, whoever comes */
  if ((AHO.lookT = (AHO.lookT || 0) - dt) < 0) {
    AHO.lookT = 1.4 + fxr() * 3;
    const r = fxr();
    AHO.lk = r < 0.42 ? 'me' : r < 0.6 ? [d.x + (fxr() - 0.5) * 8, d.y + 0.3, d.z + (fxr() - 0.5) * 8] : null;
  }
  d.look = d.st === 'sniff' ? null : AHO.lk === 'me' ? [PL.x, PL.y + 1.45, PL.z] : AHO.lk;
  /* he lags behind, or a car comes between them: Arjun calls. And somebody's husband turns round */
  if (D > 11 && GAME.t > (AHO.called || 0)) AHO.call();
};
AHO.call = () => {
  AHO.called = GAME.t + 38;
  SUBS.show('raghu', ['Aho!', 'अहो!', 'अहो!']);
  AHO.joy = 5;
  AHO.sd = -(AHO.sd || 1);
  let n = 0;
  for (const p of PEDS) {
    if (n > 2 || p.gone || p.cine || p.foe || p.cop || !p.o || p.o.k !== 'm' || (p.st !== 'walk' && p.st !== 'idle' && p.st !== 'talk'))
      continue;
    if (hyp(p.x - PL.x, p.z - PL.z) > 19) continue;
    n++;
    AHO.turned = AHO.turned || [];
    AHO.turned.push({ p, t: 0.25 + fxr() * 0.5, d: 2.2 + fxr() });
  }
  AHO.husbands = n;
};
/* a hand between his ears. The last of all prompts: doors, shops and people go before it, and he has to be looked at */
HOOK.act.push(() => {
  const d = AHO.d;
  if (!AHO.on || !AHO.mode || !AHO.is() || PL.on || CINE.on || TALE.on || !d || d.sp > 0.3 || LIFE.pose || GAME.t < (AHO.petT || 0))
    return null;
  return hyp(PL.x - d.x, PL.z - d.z) < 1.35 && Math.abs(wrapA(Math.atan2(d.x - PL.x, d.z - PL.z) - PL.yaw)) < 1.15
    ? { txt: 'Scratch him behind the short ear', fn: AHO.pet }
    : null;
});
AHO.pet = () => {
  const d = AHO.d;
  AHO.petT = GAME.t + 9;
  AHO.petK = 3.2;
  const y = Math.atan2(d.x - PL.x, d.z - PL.z);
  LIFE.pose = { st: 'squat', p: [PL.x, PL.y, PL.z, y] };
  d.happy = 1;
  if (d.st === 'stand' || d.st === 'sniff') d.st = 'sit';
  d.face = y + PI + 0.5;
  d.sleepy = 0.55;
  d.tilt = 0.24;
  DOG.sound('dogsigh', d, 0.4);
  rumble(0, 0.25, 160);
};
HOOK.sim.push(dt => {
  if (!GAME.on) return;
  const d = AHO.d;
  if (AHO.petK > 0) {
    AHO.petK -= dt;
    if (AHO.petK <= 0) {
      LIFE.pose = null;
      PL.person.st = 'idle';
      d.sleepy = 0;
      d.tilt = 0;
      if (AHO.mode === 'round') AHO.come();
    }
  }
  if (AHO.on && d) {
    if (AHO.mode === 'along' && !CINE.on) AHO.along(dt);
    else AHO.step(dt);
    if (AHO.after > 0) {
      AHO.after -= dt;
      d.look = [PL.x, PL.y + 1.2, PL.z];
      d.face = Math.atan2(PL.x - d.x, PL.z - d.z);
      if (AHO.after <= 0) {
        d.look = null;
        d.st = 'stand';
      }
    } else if (AHO.mode === 'round' && !AHO.path && !(AHO.petK > 0)) {
      /* at the old man's feet he looks at the old man; elsewhere at whoever comes near */
      const D = hyp(PL.x - d.x, PL.z - d.z);
      d.look = d.st === 'sleep' ? null : D < 6 ? [PL.x, PL.y + 1.4, PL.z] : null;
      d.happy = damp(d.happy, D < 6 ? 0.6 : 0.12, 1.5, dt);
      if (d.st === 'sleep' && D < 2.2) d.sleepy = 0.4;
    }
    /* the rain has stopped, or a roof has been found: he shakes it off */
    if (d.wet > 0.5 && d.st === 'stand' && d.sp < 0.1 && !AHO.path && !CINE.on) {
      d.st = 'shake';
      DOG.sound('dogshake', d, 0.5);
      AHO.shk = 1.5;
    }
    if (AHO.shk > 0 && (AHO.shk -= dt) <= 0) {
      d.st = 'stand';
      d.wet = 0.12;
    }
    /* a car that comes too near: aside in one leap */
    if (!CINE.on && AHO.mode && d.sp < 3) {
      const v = DOG.danger(d.x, d.z, 0.9);
      if (v && Math.abs(v.v) > 3) {
        const s = Math.sin(v.yaw),
          c = Math.cos(v.yaw),
          sd = (d.x - v.x) * c - (d.z - v.z) * s > 0 ? 1 : -1;
        d.x += c * sd * 4.4 * dt;
        d.z -= s * sd * 4.4 * dt;
        d.sp = 4;
      }
    }
  }
  /* those who heard their wife call */
  const T = AHO.turned;
  if (T && T.length)
    for (let i = T.length - 1; i >= 0; i--) {
      const q = T[i];
      q.t -= dt;
      if (q.t < 0) {
        q.p.lookAt = q.p.gaze = [PL.x, PL.y + 1.5, PL.z];
        if (q.y0 === undefined) {
          q.y0 = q.p.yaw;
          q.st0 = q.p.st;
          q.sp0 = q.p.sp;
        }
        q.p.yaw = dampA(q.p.yaw, Math.atan2(PL.x - q.p.x, PL.z - q.p.z), 6, dt);
        q.p.st = 'idle';
        q.p.sp = 0;
        q.d -= dt;
      }
      if (q.d < 0 || q.p.gone) {
        q.p.lookAt = q.p.gaze = null;
        if (q.st0) q.p.st = q.st0;
        T.splice(i, 1);
      }
    }
});
/* the old man on his bench and the tailor at his machine have something to say, as neighbours do */
const FSAYS = {
  rege: [
    [
      'He eats, then he goes his round, then he comes back. Like a lift.',
      'खाता है, फिर चक्कर लगाता है, फिर लौट आता है। लिफ़्ट जैसा।',
      'खातो, मग फेरी मारतो, मग परत येतो. लिफ्टसारखा.',
    ],
    ['Ground floor. ... Sit down, if you have a minute.', 'ग्राउंड फ़्लोर। ... बैठ, अगर एक मिनट हो तो।', 'तळमजला. ... बस, एक मिनिट असेल तर.'],
    [
      'Since he is back I hear the third floor again.',
      'जब से वो लौटा है, तीसरा माला फिर सुनाई देता है।',
      'तो परत आल्यापासून तिसरा मजला पुन्हा ऐकू येतो.',
    ],
    ['Do not look at him. He is telling me something.', 'उसे मत देख। वो मुझे कुछ बता रहा है।', 'त्याच्याकडे बघू नकोस. तो मला काहीतरी सांगतोय.'],
  ],
  dilip: [
    ['Forty-two chest. You are eating again.', 'छाती बयालीस। फिर खाने लगे हो।', 'छाती बेचाळीस. पुन्हा खायला लागलायस.'],
    [
      'Three customers want the foot. He has raised his price.',
      'तीन ग्राहकों को पैर चाहिए। उसने दाम बढ़ा दिया है।',
      'तीन गिऱ्हाइकांना पाऊल हवंय. त्याने भाव वाढवलाय.',
    ],
    [
      'Your shirt is open. That is not fashion. That is a missing button.',
      'तुम्हारी शर्ट खुली है। ये फ़ैशन नहीं है। बटन ग़ायब है।',
      'तुझा शर्ट उघडा आहे. ही फॅशन नाही. बटण हरवलंय.',
    ],
  ],
};
{
  const f = () => {
    if (PL.on || CINE.on || TALE.on || GAME.active || UI.talking) return null;
    for (const id in AHOF) {
      const a = AHOF[id].a;
      if (!a || (id === 'rege' && !TALE.did('dog')) || hyp(PL.x - a.b.x, PL.z - a.b.z) > 1.9) continue;
      if (TALE.mk && !TALE.mk.hide && hyp(PL.x - TALE.mk.x, PL.z - TALE.mk.z) < 2.6) return null;
      return {
        txt: 'Talk',
        fn: () => {
          const L = FSAYS[id],
            q = AHOF[id];
          q.n = ((q.n ?? -1) + 1) % L.length;
          a.look = 'me';
          SUBS.show(id, L[q.n]);
        },
      };
    }
    return null;
  };
  f.first = true;
  HOOK.act.push(f);
}

storyWords(`The Missing Dog|लापता कुत्ता|हरवलेला कुत्रा
At seven, on the ground floor|सात बजे, ग्राउंड फ़्लोर पर|सात वाजता, तळमजल्यावर
The bowl will be there tomorrow as well|कटोरी कल भी रहेगी|वाटी उद्याही असेल
Seven O’Clock|सात बजे|सात वाजता
Six Dinners|छह खाने|सहा जेवणं
Nobody Looks at Anybody|कोई किसी को नहीं देखता|कोणी कोणाकडे बघत नाही
Ground Floor|ग्राउंड फ़्लोर|तळमजला
In the lane an old man puts out a bowl every evening at seven. Nobody comes|गली में एक बूढ़ा रोज़ शाम सात बजे कटोरी रखता है। कोई नहीं आता|गल्लीत एक म्हातारा रोज संध्याकाळी सात वाजता वाटी ठेवतो. कोणी येत नाही
Tai calls him On Credit, the tailor calls him Inch. Who else has never fed anybody?|ताई उसे उधारी बुलाती है, दर्ज़ी इंच। और किसने कभी किसी को नहीं खिलाया?|ताई त्याला उधारी म्हणते, शिंपी इंच. अजून कोणी कधी कोणाला खाऊ घातलं नाही?
He lies behind the houses in the evening. He will not come to anybody who looks for him|शाम को वो घरों के पीछे लेटता है। जो ढूँढने आए, उसके पास नहीं आएगा|संध्याकाळी तो घरांमागे पडतो. शोधायला आलेल्याकडे येणार नाही
The old man looks in the wrong direction. Forty steps|बूढ़ा ग़लत तरफ़ देखता है। चालीस क़दम|म्हातारा चुकीच्या दिशेला बघतो. चाळीस पावलं
Sit down until seven o’clock|सात बजे तक बैठ जाओ|सात वाजेपर्यंत बस
Look what he is doing|देखो, क्या कर रहे हैं|बघ, काय करतायत
Come back in the morning|सुबह तक इंतज़ार करो|सकाळपर्यंत थांब
Ask who else has never fed him|पूछो, और किसने नहीं खिलाया|विचार, अजून कोणी खाऊ घातलं नाही
Sit down until the evening|शाम तक बैठ जाओ|संध्याकाळपर्यंत बस
Look after his place|उसकी जगह ठीक करो|त्याची जागा नीट कर
Sit down beside him|उनके पास बैठो|त्यांच्या शेजारी बस
Ask about the dog|कुत्ते के बारे में पूछो|कुत्र्याबद्दल विचार
Look round. Something gives them away|इधर-उधर देखो। कुछ तो पोल खोल देता है|इकडेतिकडे बघ. काहीतरी बिंग फोडतं
Who feeds a crow with white shoes?|सफ़ेद जूतों वाले कौए को कौन खिलाता है?|पांढऱ्या बुटांच्या कावळ्याला कोण खाऊ घालतं?
Six people who feed nobody|छह लोग, जो किसी को नहीं खिलाते|सहा जण, जे कोणाला खाऊ घालत नाहीत
On Credit|उधारी|उधारी
Inch|इंच|इंच
Kilo|किलो|किलो
Pav|पाव|पाव
Registered|रजिस्टर्ड|रजिस्टर्ड
Nobody|कोई नहीं|कोणीनाही
Back to the tailor|दर्ज़ी के पास वापस|परत शिंप्याकडे
Follow the blue paws|नीले पंजों के पीछे जाओ|निळ्या पंज्यांच्या मागे जा
There must be a way round behind the houses|घरों के पीछे से कोई रास्ता होगा|घरांमागून वाट असेलच
Behind the houses|घरों के पीछे|घरांमागे
Sit still and look somewhere else. He comes when nobody looks|चुप बैठो और कहीं और देखो। कोई न देखे, तब आता है|शांत बस आणि दुसरीकडे बघ. कोणी बघत नसेल, तेव्हा येतो
Tar needs oil, not force|डामर को ज़ोर नहीं, तेल चाहिए|डांबराला जोर नाही, तेल लागतं
Sunanda Tai|सुनंदा ताई|सुनंदा ताई
Ask for her hair oil|उनका बालों वाला तेल माँगो|त्यांचं केसांचं तेल माग
Back to him|वापस उसके पास|परत त्याच्याकडे
Make it dry for him, or just sit down|उसकी जगह सूखी करो, या बस बैठ जाओ|त्याची जागा कोरडी कर, किंवा नुसता बस
Fill the plate with water|थाली में पानी भरो|ताटलीत पाणी भर
One corner of the roof is loose|छत का एक कोना ढीला है|छपराचा एक कोपरा सैल आहे
Lay the dry sack into the hollow|सूखी बोरी गड्ढे में बिछाओ|कोरडं पोतं खळग्यात अंथर
Sit down and look somewhere else|बैठो और कहीं और देखो|बस आणि दुसरीकडे बघ
Press, and press again  {act}|दबाओ, फिर दबाओ  {act}|दाब, पुन्हा दाब  {act}
Hold  {act}|दबाए रखो  {act}|दाबून ठेव  {act}
Scratch him behind the short ear|छोटे कान के पीछे खुजाओ|छोट्या कानामागे खाजव
Dilip Master|दिलीप मास्टर|दिलीप मास्तर
Work it loose while he breathes out  {act}|जब वो साँस छोड़े, तब ढीला करो  {act}|तो श्वास सोडतो, तेव्हा सैल कर  {act}
Keep him talking|बात चलती रहे|बोलणं चालू ठेव`);
