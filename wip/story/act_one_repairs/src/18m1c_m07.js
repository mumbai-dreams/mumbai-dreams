/* ============================================================
   18m1c  M07 "RETURN TO SENDER": in the morning a painted copy shop on three wheels stands across the shutter, delivered by the firm that tows. The only address in it is a service sticker: Rathod Motors.
          On foot: look at the thing from all sides, ask the lane, get rid of a man who says it is his, find out who has to stand in line on a Saturday; then drive it back, horn, flowers and all
          M7.van(x, z, yaw) puts the copy shop somewhere else, for later stories
   ============================================================ */
const M7 = {
  c: null,
  m: null,
  vans: new Set(),
  HORN: [
    [784, 0.16],
    [988, 0.16],
    [1175, 0.16],
    [988, 0.16],
    [1319, 0.3],
    [1175, 0.34],
  ],
};

/* ---------- the copy shop: a box of painted tin on the bed of a goods three-wheeler, a hatch to the left, a copier that has seen better offices, and flowers ---------- */
function m7Build(g) {
  const pl = K.plain,
    mt = K.metal,
    pa = K.paint ?? pl,
    B = (...a) => g.box(...a),
    red = 0xb3241c,
    yel = 0xe6ab27,
    R = RNG(77),
    y0 = 0.93,
    y1 = 1.98,
    x = 0.735,
    a = -1.53,
    b = 0.03;
  /* walls: right side and front shut, the left one open above the counter, the back with a half door */
  g.mat(pa, yel, 0.55, 0.1);
  B(-x, y0 - 0.02, a, -x + 0.03, y1, b);
  B(-x, y0 - 0.02, b - 0.03, x, y1, b);
  B(x - 0.03, y0 - 0.02, a, x, y0 + 0.16, b);
  B(x - 0.03, y1 - 0.14, a, x, y1, b);
  B(-x, y0 - 0.02, a, x, y0 + 0.34, a + 0.03);
  B(-x, y1 - 0.14, a, x, y1, a + 0.03);
  g.mat(pa, red, 0.5, 0.1);
  for (const z of [a, b - 0.06]) B(x - 0.035, y0, z, x + 0.012, y1, z + 0.06);
  B(-x - 0.01, y0 - 0.05, a - 0.012, x + 0.012, y0 + 0.012, b + 0.012);
  B(-x - 0.03, y1, a - 0.05, x + 0.03, y1 + 0.045, b + 0.06, '');
  for (let i = 0; i < 9; i++) {
    g.mat(pa, i & 1 ? 0xf4e7c0 : red, 0.6);
    const z = a - 0.05 + i * 0.187;
    B(x + 0.03, y1 - 0.1 - 0.02 * (i & 1), z, x + 0.036, y1 + 0.02, z + 0.187);
  }
  /* the flap of the hatch stands up like an awning, two rods hold it */ g.mat(pa, 0x1f5f9a, 0.5, 0.1);
  g.quad([x, y1 - 0.13, b - 0.06], [x, y1 - 0.13, a + 0.06], [x + 0.46, y1 + 0.1, a + 0.06], [x + 0.46, y1 + 0.1, b - 0.06]);
  g.quad([x + 0.46, y1 + 0.11, b - 0.06], [x + 0.46, y1 + 0.11, a + 0.06], [x, y1 - 0.12, a + 0.06], [x, y1 - 0.12, b - 0.06]);
  g.mat(mt, 0x9a9da0, 0.4, 0.8);
  for (const z of [a + 0.1, b - 0.1])
    g.tube(
      [
        [x, y0 + 0.5, z],
        [x + 0.42, y1 + 0.075, z],
      ],
      0.007,
      5,
    );
  /* counter and floor */ g.mat(K.wood, 0x8a5a34, 0.5);
  B(x - 0.3, y0 + 0.13, a + 0.04, x + 0.13, y0 + 0.16, b - 0.06, '');
  g.mat(pl, 0x2a241d, 0.9);
  B(-x + 0.03, 0.62, a + 0.03, x - 0.03, 0.64, b - 0.03);
  /* the copier: grey that was once cream, a lid, a row of keys, a green lamp, the tray at its side */
  const cx = -0.18,
    cz = -0.92;
  g.mat(K.plastic ?? pl, 0xb9b3a2, 0.55);
  B(cx - 0.36, 0.64, cz - 0.36, cx + 0.3, 1.24, cz + 0.36);
  g.mat(K.plastic ?? pl, 0x8c8778, 0.6);
  B(cx - 0.37, 1.24, cz - 0.37, cx + 0.31, 1.27, cz + 0.37);
  g.mat(K.plastic ?? pl, 0xd6d0be, 0.5);
  B(cx - 0.34, 1.27, cz - 0.33, cx + 0.1, 1.335, cz + 0.33, '');
  g.mat(pl, 0x23262a, 0.4);
  B(cx + 0.12, 1.27, cz - 0.32, cx + 0.29, 1.292, cz + 0.32);
  for (let i = 0; i < 9; i++) {
    g.mat(pl, i === 0 ? 0x3fae5a : i === 1 ? 0xc8402c : 0xd9d5c8, 0.4, 0, i === 0 ? 0.7 : 0);
    g.box(
      cx + 0.16 + (i % 3) * 0.035,
      1.292,
      cz - 0.1 + ((i / 3) | 0) * 0.05,
      cx + 0.185 + (i % 3) * 0.035,
      1.3,
      cz - 0.07 + ((i / 3) | 0) * 0.05,
    );
  }
  g.mat(K.plastic ?? pl, 0x6e6a5e, 0.6);
  g.quad([cx + 0.3, 0.98, cz + 0.2], [cx + 0.3, 0.98, cz - 0.2], [cx + 0.58, 1.06, cz - 0.19], [cx + 0.58, 1.06, cz + 0.19]);
  g.quad([cx + 0.58, 1.055, cz + 0.19], [cx + 0.58, 1.055, cz - 0.19], [cx + 0.3, 0.975, cz - 0.2], [cx + 0.3, 0.975, cz + 0.2]);
  /* the motor of a sewing machine, black with a golden line, a belt to the rollers */ g.push();
  g.mtx(new M4().makeRotationX(PI / 2).setPosition(cx - 0.26, 1.44, cz + 0.3));
  g.mat(pl, 0x141416, 0.25, 0.2);
  g.lathe(
    0,
    0,
    [
      [0.001, -0.09],
      [0.04, -0.085],
      [0.052, -0.06],
      [0.052, 0.05],
      [0.038, 0.08],
      [0.001, 0.085],
    ],
    14,
  );
  g.mat(mt, 0xd2a94a, 0.3, 0.9);
  g.lathe(
    0,
    0,
    [
      [0.053, -0.03],
      [0.0536, -0.026],
      [0.053, -0.022],
    ],
    14,
  );
  g.lathe(
    0,
    0,
    [
      [0.053, 0.018],
      [0.0536, 0.022],
      [0.053, 0.026],
    ],
    14,
  );
  g.mat(mt, 0xb9bdc0, 0.3, 0.85);
  g.lathe(
    0,
    0,
    [
      [0.012, 0.085],
      [0.022, 0.09],
      [0.022, 0.105],
      [0.001, 0.106],
    ],
    10,
  );
  g.mtx(null);
  g.pop();
  g.mat(mt, 0x55585c, 0.5, 0.6);
  B(cx - 0.3, 1.335, cz + 0.24, cx - 0.22, 1.39, cz + 0.36);
  g.mat(K.rubber ?? pl, 0x1a1a1b, 0.8);
  g.tube(
    [
      [cx - 0.26, 1.462, cz + 0.4],
      [cx - 0.1, 1.1, cz + 0.385],
      [cx - 0.14, 1.06, cz + 0.385],
      [cx - 0.285, 1.43, cz + 0.4],
      [cx - 0.26, 1.462, cz + 0.4],
    ],
    0.0045,
    4,
  );
  /* paper in packets, a jar of pins, a glass with pens, a calendar nobody reads */ for (let i = 0; i < 5; i++) {
    g.mat(pl, [0xf2efe4, 0xe9e4d2, 0xf2efe4, 0xf4d98a, 0xd7e6ee][i], 0.85);
    B(0.16 + (i % 2) * 0.02, 0.66 + i * 0.052, -0.38, 0.4 + (i % 2) * 0.02, 0.708 + i * 0.052, -0.05);
  }
  g.mat(pl, 0xdfe8ea, 0.1);
  g.lathe(
    0.62,
    -0.22,
    [
      [0.03, y0 + 0.16],
      [0.034, y0 + 0.25],
    ],
    10,
  );
  for (let i = 0; i < 5; i++) {
    g.mat(pl, [0x1f4f9a, 0xb3241c, 0x1a1a1c, 0x2f7a4a, 0x1f4f9a][i], 0.4);
    g.tube(
      [
        [0.62 + (i - 2) * 0.006, y0 + 0.17, -0.22],
        [0.62 + (i - 2) * 0.014, y0 + 0.34, -0.22 + (i % 2) * 0.02],
      ],
      0.0035,
      5,
    );
  }
  /* a garland of plastic flowers all round the edge of the roof */ const P = [];
  for (let i = 0; i <= 10; i++) P.push([lerp(-x - 0.03, x + 0.03, i / 10), a - 0.055]);
  for (let i = 1; i <= 10; i++) P.push([x + 0.035, lerp(a, b + 0.06, i / 10)]);
  for (let i = 1; i <= 10; i++) P.push([lerp(x + 0.03, -x - 0.03, i / 10), b + 0.065]);
  for (let i = 1; i < 10; i++) P.push([-x - 0.035, lerp(b + 0.06, a, i / 10)]);
  P.forEach(([px, pz], i) => {
    const y = y1 + 0.05 - 0.03 * Math.abs(Math.sin(i * 1.26));
    g.mat(K.cotton ?? pl, [0xe8871e, 0xf2c230, 0xd3402c, 0xf4efe0][i % 4], 0.8);
    for (let k = 0; k < 5; k++) {
      const w = (k / 5) * TAU;
      g.ball(px + Math.cos(w) * 0.021, y + Math.sin(w) * 0.021, pz, 0.017, 0.015, 6, 3);
    }
    g.mat(K.cotton ?? pl, 0xf7e7a0, 0.8);
    g.ball(px, y, pz, 0.014, 0.014, 6, 3);
    if (i % 3 === 0) {
      g.mat(K.cotton ?? pl, 0x3f7a3a, 0.8);
      g.ball(px, y - 0.035, pz, 0.026, 0.01, 6, 3);
    }
  });
  void R;
}
HOOK.load.push(() => {
  const g = new GB(9000);
  g.at(0, 0, 0, 0);
  m7Build(g);
  const mk = () => {
      const m = new THREE.Mesh(g0, MAT.kit);
      m.castShadow = m.receiveShadow = true;
      m.visible = false;
      m.layers.set(LAYER_DYN);
      m.matrixAutoUpdate = false;
      scene.add(m);
      return m;
    },
    g0 = g.geo();
  M7.m = mk();
  const S = (M7.S = {
    lobo: A1B.sheet('lobo', 1.42, 0.54),
    queue: A1B.sheet('queue', 1.3, 0.34),
    tow1: A1B.sheet(11, 0.4, 0.4),
    tow2: A1B.sheet(11, 0.36, 0.36),
    tag: A1B.sheet('slipY', 0.15, 0.152),
  });
  for (const k in S) {
    S[k].matrixAutoUpdate = false;
    S[k].layers.set(LAYER_DYN);
  }
});
/* lettering in the frame of the van: [x, y, z, turned, tilted] */
const M7AT = {
    lobo: [-0.747, 1.5, -0.75, -PI / 2, 0],
    queue: [0, 1.445, -1.546, PI, 0],
    tow1: [-0.752, 1.545, -0.36, -PI / 2, 0.16],
    tow2: [-0.753, 1.47, -0.74, -PI / 2, -0.22],
    tag: [-0.628, 0.93, 0.56, -PI / 2, 0.03],
  },
  _m7a = new M4(),
  _m7b = new M4(),
  _m7e = new THREE.Euler(),
  _m7q = new THREE.Quaternion(),
  _m7v = new V3(),
  _m7s = new V3(1, 1, 1);
HOOK.draw.push(() => {
  if (!M7.m) return;
  const v = [...M7.vans].find(q => !q.gone && VEHS.includes(q)),
    on = !!v && hyp(v.x - camera.position.x, v.z - camera.position.z) < 160;
  M7.m.visible = on;
  for (const k in M7.S) M7.S[k].visible = on && ((k !== 'tow1' && k !== 'tow2') || v.towed > 0) && (k !== 'tow1' || v.towed > 1);
  if (!on) return;
  _m7q.setFromEuler(_m7e.set(v.pitch || 0, v.yaw, v.roll || 0, 'YXZ'));
  _m7a.compose(_m7v.set(v.x, v.y ?? v.y0, v.z), _m7q, _m7s);
  M7.m.matrix.copy(_m7a);
  M7.m.matrixWorldNeedsUpdate = true;
  for (const k in M7AT) {
    const [x, y, z, a, b] = M7AT[k];
    _m7b.makeRotationFromEuler(_m7e.set(0, a, b, 'YXZ'));
    _m7b.setPosition(x, y, z);
    M7.S[k].matrix.multiplyMatrices(_m7a, _m7b);
    M7.S[k].matrixWorldNeedsUpdate = true;
  }
});
M7.van = function (x, z, yaw, o) {
  const v = A1B.bare(
    newVeh('trike', x, z, yaw, Object.assign({ ai: 'parked', keep: true, noEnter: true, paint: srgb('#c9432c'), lights: 0, towed: 0 }, o)),
  );
  v.y = v.y0 = Math.max(0, groundAt(x, z, 0.5));
  VEHS.push(v);
  M7.vans.add(v);
  return v;
};
/* its horn plays a tune, and nobody has ever found out how to stop it half way */
M7.play = function (k = 1) {
  SUBS.cap(['a horn that plays a tune', 'हॉर्न, जो धुन बजाता है', 'सुरेल वाजणारा हॉर्न'], 2.2);
  if (!AUD.on() || !AUD.note) return;
  let t = AUD.C.currentTime + 0.02;
  for (const [f, d] of M7.HORN) {
    AUD.note('square', f, t, 0.012, 0.1 * k, d, 2600, AUD.bus);
    AUD.note('triangle', f * 2.01, t, 0.012, 0.05 * k, d, 5200, AUD.bus);
    t += d * 0.96;
  }
};

/* ---------- places ---------- */
const m7At = (u, v) => GRJ.w(u, v),
  m7Yaw = GRJ.yaw + PI / 2;
const M7Q = () =>
  M7.Q ||
  (M7.Q = [
    [262, -987, 'college'],
    [299, -1053, 'ration'],
    [206, -1138, 'court'],
  ].map(([x, z, id]) => {
    const s = sidewalkNear(x, z, 60);
    return { id, x: s[0], z: s[1], yaw: s[2] };
  }));
function m7Clean() {
  const c = M7.c;
  if (!c) return;
  M7.c = null;
  A1B.crew(0);
  for (const a of Object.values(c.A || {})) a.leave();
  A1B.drop(c.line);
  GRJ.free();
  if (c.cart) A1B.gone(c.cart);
  if (c.v) {
    c.v.noEnter = true;
    if (PL.on === c.v) exitVehicle(true);
    if (c.keepVan) c.v.keep = false;
    else A1B.gone(c.v);
  }
}
TIDYUP.push(m7Clean);
/* the van across the shutter, the lane around it */
function m7Scene(c) {
  const [x, z] = m7At(2.75, 1.92);
  if (!c.v || !VEHS.includes(c.v)) c.v = M7.van(x, z, m7Yaw, { towed: 2 });
  else A1B.put(c.v, x, z, m7Yaw);
  A1B.clear(...m7At(1, 5), 9);
  const A = c.A || (c.A = {}),
    put = (id, u, v, a, y) => {
      if (A[id]) return A[id];
      const [q, w] = m7At(u, v),
        p = (A[id] = standIn(id, q, w, GRJ.yaw + a));
      p.look = null;
      void y;
      return p;
    };
  for (let i = PEDS.length - 1; i >= 0; i--) {
    const p = PEDS[i],
      [q, w] = GRJ.xz('tai');
    if (!p.cine && !p.keep && hyp(p.x - q, p.z - w) < 1.6) p.gone = true;
  }
  A1B.crew();
  put('tai', -4.62, 0.92, 0);
  put('rustom', -1.7, 1.0, 0.3);
  put('neighbour', -6.3, 5.3, -2.4);
  if (!c.cart) {
    const [q, w] = m7At(9.6, 8.15);
    c.cart = newVeh('handcart', q, w, m7Yaw, { ai: 'parked', keep: true, noEnter: true, prop: 1 });
    c.cart.y = c.cart.y0 = 0;
    VEHS.push(c.cart);
  }
  put('gawde', 7.6, 9.35, PI - 0.5);
  return c;
}

/* ============================================================ what the lane knows ============================================================ */
const M7TALK = {
  tai: [
    [
      'tai',
      [
        'That one sings. On Monday it sang at the ration office, on Wednesday in front of the court. It goes where people wait.',
        'ये गाती है। सोमवार को राशन दफ़्तर पे गा रही थी, बुधवार को कोर्ट के सामने। जहाँ लोग इंतज़ार करते हैं, वहाँ जाती है।',
        'ही गाते. सोमवारी रेशन ऑफिसपाशी गात होती, बुधवारी कोर्टासमोर. जिथे लोक वाट बघतात, तिथे जाते.',
      ],
    ],
    ['raghu', ['And on a Saturday?', 'और शनिवार को?', 'आणि शनिवारी?']],
    [
      'tai',
      [
        'On a Saturday every office is shut. So ask yourself who still has to stand in line.',
        'शनिवार को सब दफ़्तर बंद। तो ख़ुद सोच, लाइन में फिर भी किसको खड़ा रहना पड़ता है।',
        'शनिवारी सगळी ऑफिसं बंद. मग स्वतःलाच विचार, रांगेत तरीही कोणाला उभं राहावं लागतं.',
      ],
    ],
  ],
  rustom: [
    [
      'rustom',
      [
        'Look at that motor. From a sewing machine! Your father put it in himself. I held the lamp.',
        'वो मोटर देख। सिलाई मशीन की है! तेरे बाप ने ख़ुद लगाई थी। बत्ती मैंने पकड़ी थी।',
        'ती मोटर बघ. शिलाई मशीनची आहे! तुझ्या बापाने स्वतः बसवली. दिवा मी धरला होता.',
      ],
    ],
    ['raghu', ['For whom?', 'किसके लिए?', 'कोणासाठी?']],
    [
      'rustom',
      [
        'A dressmaker’s girl. She did the talking and he did the working. A good division.',
        'एक दर्ज़िन की लड़की। वो बोलती रही, ये काम करता रहा। अच्छा बँटवारा था।',
        'एका शिवणकामवालीची मुलगी. ती बोलत होती, हा काम करत होता. चांगली वाटणी.',
      ],
    ],
  ],
  gawde: [
    [
      'gawde',
      [
        'She copied my licence once. Two rupees. The office said the original was not valid. The copy they liked.',
        'एक बार मेरा लाइसेंस कॉपी किया था। दो रुपये। दफ़्तर बोला, असली नहीं चलेगा। कॉपी पसंद आई उनको।',
        'एकदा माझा परवाना कॉपी केला तिने. दोन रुपये. ऑफिस म्हणालं, मूळ चालणार नाही. कॉपी आवडली त्यांना.',
      ],
    ],
    ['raghu', ['Gawde? Shed 2, Chandan Lane?', 'गावड़े? शेड 2, चंदन गली?', 'गावडे? शेड 2, चंदन गल्ली?']],
    [
      'gawde',
      [
        'Thirty years I pulled a cart out of there. On paper, never once.',
        'तीस साल वहाँ से गाड़ी खींची है। काग़ज़ पर, एक बार भी नहीं।',
        'तीस वर्षं तिथून गाडी ओढली. कागदावर, एकदाही नाही.',
      ],
    ],
  ],
  neighbour: [
    [
      'neighbour',
      [
        'At six in the morning, a yellow truck. The driver asks: who is Rathod? I say: he has died. He says: then nobody will complain.',
        'सुबह छह बजे, एक पीला ट्रक। ड्राइवर पूछता है: राठौड़ कौन? मैंने कहा: गुज़र गए। बोला: तो शिकायत भी कोई नहीं करेगा।',
        'सकाळी सहाला, एक पिवळा ट्रक. ड्रायव्हर विचारतो: राठोड कोण? मी म्हणालो: गेले. तो म्हणाला: मग तक्रारही कोणी करणार नाही.',
      ],
    ],
    ['raghu', ['Whose truck?', 'किसका ट्रक?', 'कोणाचा ट्रक?']],
    [
      'neighbour',
      [
        'On the door was a small rising sun. Very nicely painted.',
        'दरवाज़े पर एक छोटा उगता सूरज था। बड़ा अच्छा पेंट किया हुआ।',
        'दारावर एक छोटा उगवता सूर्य होता. फार छान रंगवलेला.',
      ],
    ],
  ],
};
/* where one can ask. The two wrong places have their own Saturday */
const M7ASK = {
  ration: [
    [
      'clerk',
      [
        'Shut. It opens on Monday. I am the first in line.',
        'बंद है। सोमवार को खुलेगा। लाइन में पहला मैं हूँ।',
        'बंद आहे. सोमवारी उघडेल. रांगेत पहिला मी आहे.',
      ],
    ],
    ['raghu', ['Today is Saturday.', 'आज शनिवार है।', 'आज शनिवार आहे.']],
    [
      'clerk',
      [
        'Exactly. Last week I came on a Sunday, and there were six before me.',
        'वही तो। पिछले हफ़्ते इतवार को आया था, मेरे आगे छह थे।',
        'तेच तर. मागच्या आठवड्यात रविवारी आलो, तर माझ्यापुढे सहा जण होते.',
      ],
    ],
  ],
  court: [
    [
      'editor',
      [
        'Copies? My dear fellow, on Saturdays even justice is shut.',
        'कॉपी? भाई साहब, शनिवार को तो इंसाफ़ भी बंद रहता है।',
        'कॉपी? अहो, शनिवारी न्यायसुद्धा बंद असतो.',
      ],
    ],
    ['raghu', ['A painted van. With a girl who talks.', 'एक रंगीन गाड़ी। बोलने वाली लड़की के साथ।', 'एक रंगीत गाडी. बोलक्या मुलीसकट.']],
    [
      'editor',
      [
        'Ah, her! She copied my speech and corrected it. Try where people still have hope. A college.',
        'अरे वो! मेरा भाषण कॉपी किया, और सुधार भी दिया। वहाँ देखिए जहाँ लोगों को अब भी उम्मीद है। किसी कॉलेज में।',
        'अरे ती! माझं भाषण कॉपी केलं, आणि सुधारूनही दिलं. जिथे लोकांना अजून आशा आहे तिथे बघा. एखाद्या कॉलेजपाशी.',
      ],
    ],
  ],
};
/* talk to somebody: a prompt beside him, the lines, once each */
const m7Near = (a, r = 1.9) => !PL.on && a && !a.path && hyp(a.b.x - PL.x, a.b.z - PL.z) < r;
function* m7Say(L, a) {
  if (a) {
    a.turn([PL.x, PL.z]);
    a.look = 'me';
  }
  yield* A1B.talk(...L);
  if (a) a.look = null;
}

/* ---------- the first look: four things on the van, and the lane ---------- */
function* m7Look(c) {
  const v = c.v,
    seen = (c.seen = new Set()),
    told = (c.told = new Set());
  let job = null;
  const spot = (x, z) => toWorld(v, x, z),
    P = (x, y, z) => {
      const q = toWorld(v, x, z);
      return [q[0], v.y0 + y, q[1]];
    };
  const LOOK = {
    tag: {
      at: [-1.25, 0.55],
      txt: 'Look at the sticker',
      p: [-1.35, 1.12, 0.6],
      l: [-0.63, 0.92, 0.56],
      f: 26,
      say: [
        '“Rathod Motors. Serviced.” His sticker. It is the only address on the whole thing.',
        '“राठौड़ मोटर्स। सर्विस हुई।” उनका स्टिकर। पूरी गाड़ी पे यही एक पता है।',
        '“राठोड मोटर्स. सर्व्हिस झाली.” त्यांचं स्टिकर. अख्ख्या गाडीवर हा एकच पत्ता आहे.',
      ],
    },
    name: {
      at: [-1.45, -0.75],
      txt: 'Read the side',
      p: [-2.5, 1.55, -0.55],
      l: [-0.75, 1.48, -0.72],
      f: 40,
      say: [
        'Something something COPY. And two yellow papers over it: “Towed. No owner.”',
        'कुछ-कुछ COPY। और ऊपर दो पीले काग़ज़: “उठाई गई। मालिक नहीं।”',
        'काहीतरी COPY. आणि वर दोन पिवळे कागद: “उचलली. मालक नाही.”',
      ],
    },
    horn: {
      at: [-1.15, 1.05],
      txt: 'Press the horn',
      p: [-1.9, 1.5, 1.7],
      l: [-0.2, 1.1, 0.75],
      f: 40,
      play: 1,
      say: ['A horn like a wedding with bad news.', 'हॉर्न है या शादी, जिसमें बुरी ख़बर आई हो।', 'हॉर्न आहे की लग्न, ज्यात वाईट बातमी आलीय.'],
    },
    motor: {
      at: [0.15, -2.05],
      txt: 'Look in at the back',
      p: [0.25, 1.78, -1.95],
      l: [-0.3, 1.36, -0.72],
      f: 42,
      say: [
        'A sewing machine motor turns the paper. Only one man in this city would think of that.',
        'काग़ज़ घुमाने को सिलाई मशीन की मोटर। इस शहर में ये एक ही आदमी सोच सकता था।',
        'कागद फिरवायला शिलाई मशीनची मोटर. या शहरात हे एकाच माणसाला सुचलं असतं.',
      ],
    },
  };
  MIS.acts = [
    () => {
      if (job || UI.talking) return null;
      for (const k in LOOK) {
        const q = spot(...LOOK[k].at);
        if (!seen.has(k) && !PL.on && hyp(q[0] - PL.x, q[1] - PL.z) < 1.0)
          return {
            txt: LOOK[k].txt,
            fn: () => {
              job = A1B.co(look(k));
            },
          };
      }
      for (const k in M7TALK)
        if (!told.has(k) && m7Near(c.A[k]))
          return {
            txt: 'Ask ' + CAST[k].name[0],
            fn: () => {
              job = A1B.co(ask(k));
            },
          };
      return null;
    },
  ];
  function* look(k) {
    const L = LOOK[k];
    if (L.play) M7.play();
    const w = A1B.co(A1B.peek(P(...L.p), P(...L.l), L.f, 3.4));
    SUBS.show('raghu', L.say, { vo: 1 });
    yield dt => w.step(dt);
    seen.add(k);
    SND.ui(0);
  }
  function* ask(k) {
    yield* m7Say(M7TALK[k], c.A[k]);
    told.add(k);
    if (k === 'gawde') MIS.x.gawde = 1;
  }
  yield dt => {
    if (job && job.step(dt)) job = null;
    if (v.hp < 40) return true;
    UI.obj(
      seen.size < 3
        ? 'Look at the thing from all sides  ·  ' + seen.size + ' / 4'
        : 'Ask in the lane whose it is  ·  ' + told.size + ' / 4',
    );
    return !job && seen.size > 2 && told.size > 2 && !UI.talking;
  };
  MIS.acts = null;
  UI.obj('');
  return '';
}
/* a gentleman with a key ring */
function* m7Claim(c) {
  const [x, z] = m7At(13.5, 6.4),
    a = (c.A.claim = standIn('claim', x, z, m7Yaw + PI)),
    q = toWorld(c.v, -1.9, 0.4);
  a.walk(q[0], q[1], { sp: 1.7, yaw: m7Yaw + PI / 2 });
  a.look = c.v;
  a.hold('R', 'key');
  let t = 0;
  yield dt => (t += dt) > 14 || !a.path;
  UI.obj('A man comes for the van');
  {
    const m = marker(q[0], q[1], { icon: 'M', label: 'A man with a key ring', r: 1.6 });
    UI.setRoute(m);
    t = 0;
    yield dt => (t += dt) > 45 || (!PL.on && hyp(PL.x - a.b.x, PL.z - a.b.z) < 3.2);
    unmark(m);
  }
  UI.obj('');
  a.turn([PL.x, PL.z]);
  a.look = 'me';
  yield* A1B.talk([
    'claim',
    [
      'There she is, my darling! Thank you, brother. I will take her off your hands.',
      'ये रही, मेरी जान! शुक्रिया भाई। मैं इसे ले जाता हूँ।',
      'ही बघा, माझी राणी! आभारी आहे, भाऊ. मी घेऊन जातो हिला.',
    ],
  ]);
  const i = yield* ANSWER(
    '',
    null,
    [
      ['What does the horn play?', 'हॉर्न क्या बजाता है?', 'हॉर्न काय वाजवतो?'],
      ['What is written under the yellow paper?', 'पीले काग़ज़ के नीचे क्या लिखा है?', 'पिवळ्या कागदाखाली काय लिहिलंय?'],
      ['Then take her.', 'तो ले जाइए।', 'मग घेऊन जा.'],
    ],
    { t: 8 },
  );
  MIS.x.claim = i;
  if (i === 2) {
    yield* A1B.talk([
      'rustom',
      ['Dikra! Ask him first what the horn plays!', 'दीकरा! पहले पूछ, हॉर्न क्या बजाता है!', 'दीकरा! आधी विचार, हॉर्न काय वाजवतो!'],
    ]);
    const j = yield* ANSWER(
      '',
      null,
      [
        ['What does the horn play?', 'हॉर्न क्या बजाता है?', 'हॉर्न काय वाजवतो?'],
        ['Let him have it, Rustom uncle.', 'जाने दो, रुस्तम चाचा।', 'जाऊ दे, रुस्तम काका.'],
      ],
      { t: 7 },
    );
    if (j === 1) {
      yield* A1B.talk(['claim', ['God bless you. Truly.', 'भगवान आपका भला करे। सच में।', 'देव तुमचं भलं करो. खरंच.']]);
      return 'You gave it to the wrong man';
    }
  }
  if (i === 1)
    yield* A1B.talk(
      ['claim', ['Under it? “Color”, of course. Color Copy.', 'नीचे? “कलर”, और क्या। कलर कॉपी।', 'खाली? “कलर”, अजून काय. कलर कॉपी.']],
      ['raghu', ['The machine is older than colour.', 'ये मशीन रंगों से भी पुरानी है।', 'हे मशीन रंगांपेक्षाही जुनं आहे.']],
    );
  else {
    yield* A1B.talk([
      'claim',
      [
        'The horn? What does a horn play? It plays ... horn.',
        'हॉर्न? हॉर्न क्या बजाएगा? बजाता है ... हॉर्न।',
        'हॉर्न? हॉर्न काय वाजवणार? वाजवतो ... हॉर्न.',
      ],
    ]);
    M7.play();
    yield A1B.wait(1.7);
    yield* A1B.talk([
      'rustom',
      ['In that case, sir, you have sold us a wedding.', 'तब तो साहब, आपने हमें एक बारात बेच दी।', 'मग साहेब, तुम्ही आम्हाला वरात विकलीत.'],
    ]);
  }
  a.g('shrug');
  yield* A1B.talk(['claim', ['Keep it. I only wanted the wheels.', 'रख लो। मुझे तो बस पहिए चाहिए थे।', 'ठेवा. मला फक्त चाकं हवी होती.']]);
  a.look = null;
  const [e, f] = m7At(24, 6.0);
  a.walk(e, f, { sp: 2.0 });
  return '';
}
/* who has to stand in line on a Saturday? */
function* m7Search(c) {
  const Q = M7Q(),
    N = { college: 'The college', ration: 'The ration office', court: 'The court' },
    mk = Q.map(q => marker(q.x, q.z, { icon: 'M', label: N[q.id], r: 2.2 }));
  let job = null,
    res = '',
    done = new Set();
  c.line = [];
  /* the queue at the college: seven who want to become something */ const L = Q[0],
    F = spotAt(L.x, L.z, L.yaw + PI / 2);
  for (let i = 0; i < 7; i++) {
    const [x, z] = F(-0.55 + 0.1 * (i % 2), 2.6 + i * 0.86);
    c.line.push(A1B.extra(5200 + i * 31, x, z, L.yaw + PI / 2 + PI, { age: 0, phone: i % 3 === 0 ? 1 : 0 }));
  }
  const put = (id, who) => {
    const q = Q.find(w => w.id === id);
    if (c.A[who]) return;
    const a = (c.A[who] = standIn(who, q.x, q.z, q.yaw));
    a.look = null;
    if (id === 'ration') a.sit(q.x, q.z, q.yaw, Math.max(0, groundAt(q.x, q.z, 0.5)) + 0.42);
  };
  put('ration', 'clerk');
  put('court', 'editor');
  const r = (c.A.rita = standIn('rita', ...F(0.25, 1.5), L.yaw + PI / 2));
  r.sit(...F(0.25, 1.5), L.yaw + PI / 2, Math.max(0, groundAt(L.x, L.z, 0.5)) + 0.44);
  r.hold('L', 'paper');
  r.look = null;
  MIS.acts = [
    () => {
      if (job || UI.talking || PL.on) return null;
      for (const q of Q)
        if (!done.has(q.id) && hyp(q.x - PL.x, q.z - PL.z) < 3.4)
          return {
            txt: q.id === 'college' ? 'Ask the girl with the carbon paper' : 'Ask here',
            fn: () => {
              MIS.x.asked = (MIS.x.asked || 0) + 1;
              if (q.id === 'college') {
                res = 'found';
                return;
              }
              job = A1B.co(
                (function* () {
                  const who = q.id === 'ration' ? 'clerk' : 'editor';
                  yield* m7Say(M7ASK[q.id], c.A[who]);
                  done.add(q.id);
                  unmark(mk[Q.indexOf(q)]);
                })(),
              );
            },
          };
      return null;
    },
  ];
  UI.hint('Three places in the neighbourhood have a line on some day of the week  {map}');
  yield dt => {
    if (job && job.step(dt)) job = null;
    UI.obj('Who has to stand in line on a Saturday?');
    return !!res;
  };
  MIS.acts = null;
  UI.obj('');
  mk.forEach(unmark);
}
/* the sheet that went wrong is still between the rollers */
function* m7Pull(c) {
  const v = c.v,
    P = (x, y, z) => {
      const q = toWorld(v, x, z);
      return [q[0], v.y0 + y, q[1]];
    },
    at = toWorld(v, 1.02, -0.95);
  let n = 0,
    go = false;
  const m = marker(at[0], at[1], { icon: 'M', label: 'The copier', r: 0.9 });
  UI.obj('Something is stuck in the machine  {act}');
  MIS.acts = [
    () =>
      !PL.on && hyp(at[0] - PL.x, at[1] - PL.z) < 1.25
        ? {
            txt: 'Pull the sheet out',
            fn: () => {
              go = true;
            },
          }
        : null,
  ];
  yield () => go;
  unmark(m);
  placePlayer(at[0], at[1], v.yaw - PI / 2);
  A1B.stay('stir');
  MIS.view = () => [P(1.25, 1.72, -0.35), P(0.15, 1.12, -0.95), 44];
  let back = 0;
  const say = [
    ['It holds on.', 'पकड़ के बैठा है।', 'घट्ट धरून बसलाय.'],
    ['The motor pulls as well. Good motor.', 'मोटर भी खींच रही है। अच्छी मोटर है।', 'मोटरही ओढतेय. चांगली मोटर आहे.'],
  ];
  MIS.acts = [
    () => ({
      txt: 'Pull  ·  ' + Math.round(sat(n / 6) * 100) + ' %',
      fn: () => {
        n = Math.min(6, n + 1);
        back = 0.9;
        SFX('paper');
        PL.person.at = 0;
        if (n === 2) SUBS.show('raghu', say[0], { vo: 1 });
        if (n === 4) SUBS.show('raghu', say[1], { vo: 1 });
      },
    }),
  ];
  UI.obj('Pull faster than the rollers  {act}');
  yield dt => {
    back -= dt;
    if (back < 0) n = Math.max(0, n - dt * 1.1);
    MIS.bar([n / 6, ['The sheet', 'काग़ज़', 'कागद']]);
    return n >= 6 && !UI.talking;
  };
  MIS.acts = null;
  A1B.up();
  MIS.bar();
  UI.obj('');
}
/* back to the college with her: slow, loud, and it loses paper */
function* m7Drive(c) {
  const v = c.v,
    L = M7Q()[0],
    k = roadSpot(L.x, L.z, 60, 5),
    r = c.A.rita;
  v.noEnter = false;
  v.towed = 0;
  v.hp = Math.max(v.hp, 90);
  let hp = v.hp,
    t = 0,
    res = '',
    turn = 0,
    play = 0,
    out = 0,
    last = v.yaw,
    tip = 0;
  const mk = marker(v.x, v.z, { icon: 'M', label: 'The van', r: 2 }),
    T = 95;
  UI.setRoute(mk);
  UI.obj('Get in the van  {enter}');
  yield () => PL.on === v;
  r.stow(v, 0.3, 0.64, -0.22, PI / 2, 'crouch');
  r.look = null;
  SFX('door');
  Object.assign(mk, { x: k.x, z: k.z, label: 'The college' });
  UI.setRoute(mk);
  const W = A1B.way([v.x, v.z], [k.x, k.z]);
  const talk = A1B.co(
    A1B.talk(
      [
        'rita',
        ['Careful! She only goes left with her full heart.', 'सँभल के! ये पूरे दिल से बस बाएँ मुड़ती है।', 'सांभाळून! ही मनापासून फक्त डावीकडेच वळते.'],
      ],
      4,
      [
        'rita',
        [
          'The tune? A fault in the wiring. Every left turn. Your father said: leave it, it is happy.',
          'वो धुन? वायरिंग की गड़बड़ी। हर बाएँ मोड़ पे। तुम्हारे बाबा बोले: रहने दो, ख़ुश है।',
          'ती धून? वायरिंगची चूक. प्रत्येक डाव्या वळणाला. तुमचे बाबा म्हणाले: राहू दे, खूश आहे ती.',
        ],
      ],
      6,
      ['raghu', ['What did he take for the motor?', 'मोटर का उन्होंने क्या लिया?', 'मोटरचं त्यांनी काय घेतलं?']],
      [
        'rita',
        [
          'Two hundred and forty. Then he crossed it out. Mummy was angry for a month.',
          'दो सौ चालीस। फिर काट दिया। मम्मी महीना भर नाराज़ रही।',
          'दोनशे चाळीस. मग खोडून टाकलं. मम्मी महिनाभर रागावली होती.',
        ],
      ],
    ),
  );
  yield dt => {
    t += dt;
    talk.step(dt);
    A1B.slow(c, W, dt);
    if (v.gone || v.hp < 34) {
      res = 'The copy shop has fallen to pieces';
      return true;
    }
    if (PL.on !== v) {
      out += dt;
      UI.obj('Back into the van  {enter}');
      if (out > 25) {
        res = 'She drove on without you';
        return true;
      }
      return false;
    }
    out = 0;
    /* every knock costs a sheet or two */ if (v.hp < hp - 0.8) {
      const n = 1 + Math.min(3, ((hp - v.hp) / 6) | 0);
      MIS.x.lost = (MIS.x.lost || 0) + n;
      {
        const q = toWorld(v, 0.9, -0.7);
        A1B.throw(q[0], v.y0 + 1.5, q[1], n * 2, [v.vx * 0.5, v.vz * 0.5]);
      }
      if (!UI.talking) SUBS.show('rita', M7PAPER[(c.pn = (c.pn ?? -1) + 1) % M7PAPER.length]);
    }
    hp = v.hp;
    /* the tune comes by itself on a left turn */ const d = wrapA(v.yaw - last);
    last = v.yaw;
    turn = turn * Math.exp(-dt * 0.9) + d;
    play -= dt;
    if (turn > 0.75 && play < 0) {
      play = 6;
      M7.play(0.7);
    }
    if (t > T - 32 && !tip) {
      tip = 1;
      if (!UI.talking) SUBS.show('rita', ['At twelve they shut the window!', 'बारह बजे खिड़की बंद हो जाती है!', 'बाराला खिडकी बंद होते!']);
    }
    if (t > T) {
      res = 'Twelve o’clock. The window is shut, the line has gone home';
      return true;
    }
    UI.obj('Bring her back to the line at the college');
    MIS.bar([1 - t / T, ['Until twelve', 'बारह बजे तक', 'बारापर्यंत']], [sat(1 - (MIS.x.lost || 0) / 20), ['Paper', 'काग़ज़', 'कागद']]);
    return hyp(v.x - k.x, v.z - k.z) < 6.5 && Math.abs(v.v) < 1.6;
  };
  talk.stop();
  MIS.bar();
  UI.obj('');
  unmark(mk);
  return res;
}
const M7PAPER = [
  ['That was somebody’s birth certificate!', 'वो किसी का जन्म प्रमाणपत्र था!', 'तो कोणाचातरी जन्मदाखला होता!'],
  ['Two rupees! Two more rupees!', 'दो रुपये! और दो रुपये!', 'दोन रुपये! आणखी दोन रुपये!'],
  ['Paper does not grow on trees! ... Well.', 'काग़ज़ पेड़ पे नहीं उगता! ... अच्छा, उगता है।', 'कागद झाडावर उगवत नाही! ... बरं, उगवतो.'],
];

/* ============================================================ the films ============================================================ */
SCN.M07_open = {
  /* the shutter goes up, and a copier looks at him */
  place(S, c) {
    m7Scene(c);
    S.A.rustom = c.A.rustom;
    S.go(...m7At(2.0, -2.6));
    S.sky({ h: 8.4, rain: 0, cover: 0.3 });
    GRJ.set({ sh0: 0, sh1: 0 });
    if (GRJ.on()) for (const s of RATHOD.sh) s.k = s.w = 0;
    const [x, z] = m7At(2.55, -1.15);
    S.hero(x, z, GRJ.yaw);
    S.side = 1;
    S.yaw = GRJ.yaw;
  },
  *run(S, c) {
    const r = S.A.raghu,
      u = c.A.rustom,
      v = c.v,
      G = (a, y, b) => GRJ.p(a, y, b);
    S.cut(
      S.wide(G(3.6, 1.55, -4.3), G(2.6, 1.25, -0.4), {
        p2: G(3.3, 1.5, -3.7),
        d: 6,
        fov: 38,
        foc: r,
        dof: 0.4,
        see: [],
        name: 'the shutter goes up',
      }),
    );
    S.card();
    yield 1.0;
    r.g('take');
    S.sfx('ring', ['the chain of the shutter', 'शटर की ज़ंजीर', 'शटरची साखळी']);
    GRJ.set({ sh1: 1 }, true);
    yield 2.6;
    r.look = v;
    S.cut(S.wide(G(1.6, 1.62, -1.9), G(2.9, 1.25, 1.6), { fov: 40, see: [], name: 'flowers' }));
    yield 1.6;
    S.cut(S.close(r, null, { d: 1.6, ang: -0.4 }));
    yield 0.9;
    yield* S.say(
      'raghu',
      [
        'Somebody has parked a wedding in front of my door.',
        'मेरे दरवाज़े के आगे किसी ने बारात खड़ी कर दी है।',
        'माझ्या दारासमोर कोणीतरी वरात उभी केलीय.',
      ],
      { stay: 1, gap: 0.4 },
    );
    u.look = r;
    const [x, z] = m7At(0.55, 0.75);
    u.walk(x, z, { sp: 1.1 });
    yield* S.dip(() => {
      const [a, b] = m7At(-0.6, 1.5);
      r.put(a, b, GRJ.yaw + PI * 0.6);
      r.look = v;
      S.cut(S.wide(G(-2.3, 1.5, 4.9), G(1.3, 1.2, 1.4), { p2: G(-1.6, 1.5, 4.7), d: 6, fov: 42, see: [r], name: 'on three wheels' }));
    });
    yield 0.8;
    yield* S.say('rustom', ['Did you order flowers?', 'फूल मँगाए थे क्या?', 'फुलं मागवली होतीस का?'], { stay: 1, gap: 0.3 });
    yield* S.say('raghu', ['No, uncle.', 'नहीं, चाचा।', 'नाही, काका.'], { to: 'rustom', k: 'close', gap: 0.2 });
    yield* S.say(
      'rustom',
      [
        'Then somebody has died. Or somebody is getting married. In my experience it takes a year to tell which.',
        'तो कोई मरा है। या किसी की शादी है। मेरे तजुर्बे में, फ़र्क़ पता चलने में साल लगता है।',
        'मग कोणीतरी गेलंय. नाहीतर कोणाचं लग्न आहे. माझ्या अनुभवात, फरक कळायला वर्ष लागतं.',
      ],
      { to: 'raghu', k: 'over', gap: 0.6 },
    );
  },
  end(S, c) {
    m7Scene(c);
    GRJ.set({ sh0: 1, sh1: 1 });
    const [x, z] = m7At(-0.7, 1.7);
    placePlayer(x, z, GRJ.yaw + PI * 0.55);
    if (S) S.yaw = GRJ.yaw + PI * 0.55;
  },
  again: () => M7.show(),
};
SCN.M07_rita = {
  /* seven people in a line, one crate, one sheet of carbon paper */
  place(S, c) {
    const L = M7Q()[0],
      F = (S.F = spotAt(L.x, L.z, L.yaw + PI / 2));
    S.L = L;
    S.sky({ h: 10.6, rain: 0, cover: 0.25 });
    if (!c.A || !c.A.rita) {
      S.go(L.x, L.z);
      c.A = c.A || {};
      const r = (c.A.rita = standIn('rita', ...F(0.25, 1.5), L.yaw + PI / 2));
      r.sit(...F(0.25, 1.5), L.yaw + PI / 2, Math.max(0, groundAt(L.x, L.z, 0.5)) + 0.44);
      r.hold('L', 'paper');
      c.line = Array.from({ length: 7 }, (_, i) => {
        const [x, z] = F(-0.55 + 0.1 * (i % 2), 2.6 + i * 0.86);
        return A1B.extra(5200 + i * 31, x, z, L.yaw + PI / 2 + PI);
      });
    }
    if (PL.on) exitVehicle(true);
    S.use('rita', c.A.rita);
    S.prop('crate', ...F(0.25, 1.5), L.yaw);
    S.hero(...F(1.9, 0.3), 0);
    S.side = -1;
    S.A.raghu.turn(S.A.rita);
  },
  *run(S, c) {
    const r = S.A.raghu,
      t = S.A.rita,
      F = S.F;
    t.hold('R', 'pen');
    t.look = atH(F(-0.4, 2.2), 0.9);
    S.cut(
      S.wide(atH(F(2.6, -1.6), 1.2), atH(F(-0.1, 2.6), 0.95), { p2: atH(F(2.2, -1.0), 1.15), d: 6, fov: 38, see: [t], name: 'the line' }),
    );
    yield 0.9;
    yield* S.say(
      'rita',
      [
        'Next! Two rupees printed, three rupees by hand!',
        'अगला! छपी हुई दो रुपये, हाथ की तीन रुपये!',
        'पुढचा! छापलेली दोन रुपये, हाताने लिहिलेली तीन रुपये!',
      ],
      { stay: 1, gap: 0.3 },
    );
    yield* S.say('raghu', ['By hand is dearer?', 'हाथ की महँगी?', 'हाताची महाग?'], { to: 'rita', k: 'over', gap: 0.2 });
    yield* S.say('rita', ['It is slower. You pay for the suffering.', 'देर लगती है। तकलीफ़ के पैसे हैं।', 'वेळ लागतो. त्रासाचे पैसे आहेत.'], {
      to: 'raghu',
      k: 'close',
      gap: 0.4,
    });
    yield* S.say('raghu', ['What does your horn play?', 'आपका हॉर्न क्या बजाता है?', 'तुमचा हॉर्न काय वाजवतो?'], {
      to: 'rita',
      k: 'close',
      gap: 0.5,
    });
    S.cut(S.close(t, r, { d: 1.45, ang: 0.3 }));
    S.sfx('ring', [
      'without looking up she hums the tune, all six notes',
      'बिना ऊपर देखे वो धुन गुनगुनाती है, पूरे छह सुर',
      'वर न बघता ती धून गुणगुणते, सहाही सूर',
    ]);
    yield 2.2;
    t.look = r;
    yield 0.7;
    yield* S.say('rita', ['Where is she?', 'कहाँ है वो?', 'कुठे आहे ती?'], { stay: 1, gap: 0.3 });
    yield* S.say('raghu', ['Across my door. Rathod Motors.', 'मेरे दरवाज़े के आगे। राठौड़ मोटर्स।', 'माझ्या दारासमोर. राठोड मोटर्स.'], {
      to: 'rita',
      k: 'over',
      gap: 0.3,
    });
    t.put(t.b.x, t.b.z, t.b.yaw);
    t.hold('L', null);
    t.hold('R', null);
    t.g('cheer');
    S.cut(S.wide(atH(F(3.0, -0.8), 1.5), atH(F(0.1, 2.4), 1.25), { fov: 42, see: [t, r], name: 'the shop is shut' }));
    yield* S.say(
      'rita',
      ['Go home, all of you! Become something by yourselves!', 'घर जाओ सब! अपने आप कुछ बन जाओ!', 'घरी जा सगळे! स्वतःहून काहीतरी व्हा!'],
      { stay: 1, gap: 0.1 },
    );
    t.walk(...F(3.2, -6), { sp: 3.4 });
    yield 1.3;
    for (const p of c.line || []) p.turnTo = Math.atan2(t.b.x - p.x, t.b.z - p.z);
    yield 0.7;
  },
  end(S, c) {
    A1B.drop(c.line);
    c.line = null;
    if (c.A && c.A.rita) {
      c.A.rita.leave();
      delete c.A.rita;
    }
  },
  again: () => M7.show(),
};
SCN.M07_kiss = {
  /* she kisses the bonnet. Then she switches the copier on */
  place(S, c) {
    if (c.show || !c.A || !c.A.tai) m7Scene(c);
    S.go(...m7At(-1, 3.4));
    S.sky({ h: 11.0, rain: 0, cover: 0.25 });
    GRJ.set({ sh0: 1, sh1: 1 });
    if (GRJ.on()) for (const s of RATHOD.sh) s.k = s.w;
    const q = toWorld(c.v, -0.1, 2.35),
      t = S.cast('rita', ...m7At(7.6, 3.8), GRJ.yaw - PI / 2);
    t.walk(q[0], q[1], { sp: 3.2, yaw: c.v.yaw + PI });
    const [x, z] = m7At(-1.2, 3.1);
    S.hero(x, z, m7Yaw);
    S.A.raghu.look = t;
    S.A.rustom = c.A.rustom;
    S.side = 1;
    S.yaw = m7Yaw;
  },
  *run(S, c) {
    const v = c.v,
      r = S.A.raghu,
      t = S.A.rita,
      P = (x, y, z) => {
        const q = toWorld(v, x, z);
        return [q[0], v.y0 + y, q[1]];
      };
    S.cut(S.wide(P(-2.9, 1.35, 3.3), P(-0.1, 1.1, 1.4), { fov: 38, see: [t], name: 'she has her back' }));
    yield* S.until(S.there(t), 5);
    t.g('down', { d: 1.5 });
    S.sfx('smash', ['a kiss on tin', 'टीन पर एक चुम्मा', 'पत्र्यावर एक पापा']);
    yield 1.4;
    yield* S.say(
      'rita',
      ['Did they hurt you? Did they pull you by the front?', 'मारा तो नहीं तुझे? आगे से खींचा क्या?', 'लागलं नाही ना तुला? पुढून ओढलं का?'],
      { stay: 1, gap: 0.4 },
    );
    yield* S.say('raghu', ['She has only been sulking.', 'बस मुँह फुला के बैठी है।', 'फक्त रुसून बसलीय.'], { to: 'rita', k: 'close', gap: 0.3 });
    yield* S.dip(() => {
      const q = toWorld(v, 1.15, -0.55),
        w = toWorld(v, 1.25, -1.5);
      t.put(q[0], q[1], v.yaw - PI / 2);
      r.put(w[0], w[1], v.yaw - PI / 2.6);
      t.look = r;
      r.look = t;
      S.cut(S.wide(P(2.3, 1.62, -0.4), P(0.4, 1.32, -0.95), { fov: 40, see: [t, r], name: 'at the hatch' }));
    });
    yield 0.5;
    t.look = P(-0.1, 1.2, -0.9);
    t.g('take');
    S.sfx('buzz', [
      'the copier wakes up, coughs, and stops',
      'कॉपी मशीन जागती है, खाँसती है, और रुक जाती है',
      'कॉपी मशीन जागं होतं, खोकतं, आणि थांबतं',
    ]);
    yield 1.2;
    yield* S.say(
      'rita',
      [
        'Something is stuck in her. You are a mechanic. Go on, pull.',
        'कुछ अटका है इसमें। तुम मैकेनिक हो ना। चलो, खींचो।',
        'हिच्यात काहीतरी अडकलंय. तुम्ही मेकॅनिक ना. चला, ओढा.',
      ],
      { to: 'raghu', k: 'close', gap: 0.4 },
    );
  },
  end(S, c) {
    m7Scene(c);
    GRJ.set({ sh0: 1, sh1: 1 });
    const v = c.v,
      q = toWorld(v, 1.2, -0.35);
    if (!c.A.rita) c.A.rita = standIn('rita', q[0], q[1], v.yaw - PI / 2);
    else c.A.rita.put(q[0], q[1], v.yaw - PI / 2);
    c.A.rita.look = null;
    const w = toWorld(v, 1.05, -1.7);
    placePlayer(w[0], w[1], v.yaw - PI / 2);
    if (S) S.yaw = v.yaw - PI / 2;
  },
  again: () => M7.show(),
};
SCN.M07_sheet = {
  /* a copy that should not exist */
  place(S, c) {
    if (c.show || !c.A || !c.A.rita) SCN.M07_kiss.end(null, c);
    const v = c.v,
      q = toWorld(v, 1.18, -0.35),
      w = toWorld(v, 1.18, -1.25);
    S.sky({ h: 11.1, rain: 0, cover: 0.25 });
    S.use('rita', c.A.rita);
    c.A.rita.put(q[0], q[1], v.yaw + PI);
    const r = S.hero(w[0], w[1], v.yaw);
    r.hold('L', 'paper');
    r.look = null;
    c.A.rita.look = r;
    S.side = -1;
    S.yaw = v.yaw;
  },
  *run(S, c) {
    const v = c.v,
      r = S.A.raghu,
      t = S.A.rita,
      P = (x, y, z) => {
        const q = toWorld(v, x, z);
        return [q[0], v.y0 + y, q[1]];
      };
    S.cut(S.two(t, r, { d: 1.8 }));
    yield 1.0;
    yield* S.say(
      'rita',
      [
        'Give me that. That is ... No. That one I burnt.',
        'इधर दो। ये तो ... नहीं। ये तो मैंने जलाया था।',
        'इकडे द्या. हे तर ... नाही. हे तर मी जाळलं होतं.',
      ],
      { to: 'raghu', k: 'close', gap: 0.5 },
    );
    r.look = t;
    yield* S.say('raghu', ['When?', 'कब?', 'कधी?'], { to: 'rita', k: 'over' });
    yield* S.say(
      'rita',
      [
        'Thursday night, at eleven. A man with a driver. Forty copies. One came out crooked. He says: burn it. I say: burning is extra.',
        'गुरुवार की रात, ग्यारह बजे। एक आदमी, ड्राइवर के साथ। चालीस कॉपी। एक टेढ़ी निकली। बोला: जला दो। मैंने कहा: जलाने के अलग लगेंगे।',
        'गुरुवारी रात्री, अकरा वाजता. एक माणूस, ड्रायव्हरसकट. चाळीस प्रती. एक वाकडी आली. म्हणाला: जाळून टाक. मी म्हणाले: जाळायचे वेगळे.',
      ],
      { to: 'raghu', k: 'close', gap: 0.5 },
    );
    yield* S.say('raghu', ['And in the morning the van was gone.', 'और सुबह गाड़ी ग़ायब थी।', 'आणि सकाळी गाडी गायब होती.'], {
      to: 'rita',
      k: 'close',
      gap: 0.5,
    });
    {
      const m = M7.paper;
      if (m) {
        m.visible = true;
        m.position.set(...P(1.1, 1.4, -0.98));
        m.rotation.set(-0.55, v.yaw + PI / 2 - 0.1, 0, 'YXZ');
        S.undo.push(() => {
          m.visible = false;
        });
      }
      S.cut(S.wide(P(1.6, 1.67, -0.99), P(1.1, 1.41, -0.98), { p2: P(1.53, 1.62, -0.98), d: 9, fov: 36, raw: 1, name: 'annexure b' }));
    }
    yield* S.say(
      'raghu',
      [
        '“Annexure B. Structures recorded in error. Room 9, Meher Mansion.”',
        '“परिशिष्ट बी। ग़लती से दर्ज इमारतें। कमरा 9, मेहर मैंशन।”',
        '“परिशिष्ट ब. चुकून नोंदवलेली बांधकामं. खोली 9, मेहर मॅन्शन.”',
      ],
      { stay: 1, gap: 0.3 },
    );
    yield* S.say(
      'rita',
      [
        'Room 3. That is Mummy’s room. I learnt to walk in an error.',
        'कमरा 3। ये तो मम्मी का कमरा है। मतलब मैंने एक ग़लती में चलना सीखा।',
        'खोली 3. ही तर मम्मीची खोली. म्हणजे मी एका चुकीत चालायला शिकले.',
      ],
      { stay: 1, gap: 0.4 },
    );
    if (M7.paper) M7.paper.visible = false;
    yield* S.say('raghu', ['Stall 22. Shed 2.', 'ठेला 22। शेड 2।', 'टपरी 22. शेड 2.'], { to: 'rita', k: 'close', gap: 0.7 });
    S.cut(S.close(r, t, { d: 1.3, ang: 0.25, fov: 22 }));
    yield 0.4;
    yield* S.say('raghu', ['“Workshop, Dhobi Talao. Pending.”', '“गैरेज, धोबी तालाब। बाक़ी।”', '“गॅरेज, धोबी तलाव. प्रलंबित.”'], {
      stay: 1,
      gap: 0.7,
    });
    yield* S.say('rita', ['What does “pending” mean?', '“बाक़ी” मतलब?', '“प्रलंबित” म्हणजे?'], { to: 'raghu', k: 'over', gap: 0.4 });
    yield* S.say('raghu', ['That we are still standing here.', 'मतलब हम अभी यहीं खड़े हैं।', 'म्हणजे आपण अजून इथेच उभे आहोत.'], {
      to: 'rita',
      k: 'close',
      gap: 0.9,
    });
    yield* S.say(
      'rita',
      [
        'And seven people are standing at the college. Come, before twelve! You drive. My hands are shaking.',
        'और सात लोग कॉलेज पे खड़े हैं। चलो, बारह से पहले! तुम चलाओ। मेरे हाथ काँप रहे हैं।',
        'आणि सात जण कॉलेजपाशी उभे आहेत. चला, बाराच्या आत! तुम्ही चालवा. माझे हात थरथरतायत.',
      ],
      { to: 'raghu', k: 'close', gap: 0.3 },
    );
  },
  end(S, c) {
    if (!c.v || !c.A || !c.A.rita) SCN.M07_kiss.end(null, c);
    const v = c.v,
      [x, z] = m7At(3.4, 6.3);
    A1B.put(v, x, z, m7Yaw);
    v.towed = 0;
    c.A.rita.put(...m7At(1.6, 5.6), m7Yaw);
    const [a, b] = m7At(3.6, 4.4);
    placePlayer(a, b, GRJ.yaw);
    if (S) S.yaw = GRJ.yaw;
  },
  again: () => M7.show(),
};
SCN.M07_end = {
  /* the line cheers. In the evening the sheet lies beside the ledger */
  place(S, c) {
    const L = M7Q()[0],
      k = roadSpot(L.x, L.z, 60, 5),
      v = c.v && VEHS.includes(c.v) ? c.v : (c.v = M7.van(k.x, k.z, k.yaw));
    if (PL.on) exitVehicle(true);
    S.go(L.x, L.z);
    A1B.put(v, k.x, k.z, k.yaw);
    S.sky({ h: 11.9, rain: 0, cover: 0.2 });
    const F = (S.F = spotAt(k.x, k.z, k.yaw));
    if (c.A && c.A.rita) {
      c.A.rita.leave();
      delete c.A.rita;
    }
    const t = S.cast('rita', ...F(1.55, -0.75), k.yaw + PI / 2);
    t.g('cheer', { d: 3 });
    S.hero(...F(1.7, 1.7), k.yaw + PI / 2 + 0.3);
    c.line =
      c.line ||
      Array.from({ length: 7 }, (_, i) => {
        const [x, z] = F(2.6 + 0.12 * (i % 2), -1.3 - i * 0.82);
        return A1B.extra(5200 + i * 31, x, z, k.yaw - PI / 2);
      });
    S.undo.push(() => {
      A1B.drop(c.line);
      c.line = null;
    });
    S.side = 1;
    S.yaw = k.yaw;
  },
  *run(S, c) {
    const r = S.A.raghu,
      t = S.A.rita,
      F = S.F;
    M7.play(0.8);
    S.cut(
      S.wide(atH(F(4.4, 3.2), 1.5), atH(F(1.5, -1.2), 1.25), { p2: atH(F(4.0, 2.3), 1.5), d: 6, fov: 42, see: [t], name: 'open again' }),
    );
    S.sfx('ring', ['seven people cheer for a copier', 'सात लोग एक कॉपी मशीन के लिए ताली बजाते हैं', 'सात जण एका कॉपी मशीनसाठी टाळ्या वाजवतात']);
    yield 1.6;
    yield* S.say(
      'rita',
      [
        'For Rathods copying is free. For life. Mine or yours, whichever breaks first.',
        'राठौड़ों के लिए कॉपी मुफ़्त। ज़िंदगी भर। मेरी या तुम्हारी, जो पहले टूटे।',
        'राठोडांसाठी कॉपी फुकट. आयुष्यभर. माझ्या किंवा तुमच्या, जे आधी मोडेल.',
      ],
      { to: 'raghu', k: 'close', gap: 0.4 },
    );
    yield* S.say('raghu', ['Then make me two of this one.', 'तो इसकी दो बना दीजिए।', 'मग याच्या दोन करून द्या.'], {
      to: 'rita',
      k: 'over',
      gap: 0.3,
    });
    yield* S.say('rita', ['Of this one I make you ten.', 'इसकी तो दस बना के दूँगी।', 'याच्या तर दहा करून देईन.'], {
      to: 'raghu',
      k: 'close',
      gap: 0.6,
    });
    yield* S.dip(() => {
      S.go(...m7At(6.3, -1.5));
      S.sky({ h: 19.7, rain: 0, cover: 0.4 });
      GRJ.set({ power: 1, sh0: 1, sh1: 1 });
      if (GRJ.on()) for (const s of RATHOD.sh) s.k = s.w;
      t.leave();
      S.own.splice(S.own.indexOf(t), 1);
      const q = GRJ.at('ledger');
      r.put(q[0], q[2], q[3]);
      r.hold('L', 'paper');
      r.look = GRJ.p(7.2, 0.8, -1.8);
      const u = S.cast('rustom', ...m7At(5.6, -2.9), GRJ.yaw + 0.7);
      u.look = r;
      S.cut(
        S.wide(GRJ.p(8.35, 1.62, -3.7), GRJ.p(6.25, 1.18, -2.1), {
          p2: GRJ.p(8.2, 1.58, -3.5),
          d: 8,
          fov: 42,
          see: [r, u],
          name: 'the office in the evening',
        }),
      );
    });
    yield 1.0;
    yield* S.say(
      'raghu',
      [
        'Room 9. Room 3. Stall 22. Shed 2. He crossed out four, and they have the same four.',
        'कमरा 9। कमरा 3। ठेला 22। शेड 2। उन्होंने चार काटे, और इनके पास वही चार हैं।',
        'खोली 9. खोली 3. टपरी 22. शेड 2. त्यांनी चार खोडले, आणि यांच्याकडे तेच चार आहेत.',
      ],
      { stay: 1, gap: 0.5 },
    );
    yield* S.say('rustom', ['And we? What does it say about us?', 'और हम? हमारे बारे में क्या लिखा है?', 'आणि आपण? आपल्याबद्दल काय लिहिलंय?'], {
      to: 'raghu',
      k: 'close',
      gap: 0.3,
    });
    yield* S.say('raghu', ['That we are a mistake.', 'कि हम एक ग़लती हैं।', 'की आपण एक चूक आहोत.'], { to: 'rustom', k: 'close', gap: 0.5 });
    yield* S.say(
      'rustom',
      [
        'That my wife told me every morning. In writing it hurts less.',
        'ये तो मेरी बीवी रोज़ सुबह बोलती थी। लिखा हुआ कम चुभता है।',
        'हे तर माझी बायको रोज सकाळी म्हणायची. लिहिलेलं कमी टोचतं.',
      ],
      { to: 'raghu', k: 'close', gap: 0.6 },
    );
    {
      const m = M7.paper;
      if (m) {
        m.visible = true;
        m.position.set(...GRJ.p(6.86, 0.775, -1.86));
        m.rotation.set(-PI / 2, GRJ.yaw + 0.25, 0, 'YXZ');
        S.undo.push(() => {
          m.visible = false;
        });
      }
      S.cut(
        S.wide(GRJ.p(6.9, 1.22, -1.5), GRJ.p(6.97, 0.77, -1.8), {
          p2: GRJ.p(6.88, 1.08, -1.62),
          d: 7,
          fov: 36,
          raw: 1,
          name: 'the same four',
        }),
      );
      yield 2.4;
    }
    yield* S.say('raghu', ['“Pending.” Every stroke twice.', '“बाक़ी।” हर लकीर दो बार।', '“प्रलंबित.” प्रत्येक रेघ दोनदा.'], {
      vo: 1,
      stay: 1,
      gap: 1.2,
    });
  },
  end(S, c) {
    if (c.v) c.keepVan = 1;
    const [x, z] = m7At(5.5, 0.9);
    placePlayer(x, z, GRJ.yaw);
    if (S) S.yaw = GRJ.yaw;
    GRJ.set({ sh0: 1, sh1: 1 });
    if (M7.paper) M7.paper.visible = false;
  },
  again: () => M7.show(),
};
/* for watching a scene again: the lane with everybody in it, and gone afterwards */
M7.show = () => {
  const c = { show: 1, tmp: [] };
  if (M7.c) m7Clean();
  M7.c = c;
  return c;
};
{
  const f = CINE.reelStep;
  CINE.reelStep = function () {
    const R = this.reel;
    f.call(this);
    if (R && !this.reel && M7.c && M7.c.show) m7Clean();
  };
}
HOOK.load.push(() => {
  M7.paper = A1B.sheet('annex', 0.21, 0.297);
  if (!CAST.claim)
    CAST.claim = {
      name: ['Man with a key ring', 'चाबियों वाला आदमी', 'किल्ल्यांवाला माणूस'],
      col: '#e6c0ff',
      f0: 142,
      rate: 6.4,
      tract: 1.01,
      talk: 'talk3',
      listen: 'laugh',
      idle: 'idle2',
      pace: 1.5,
      seed: 331,
      wear: () => ({
        ty: 'shop',
        head: FACE('h_mx2'),
        k: 'm',
        skin: srgb('#a06a45'),
        shirt: srgb('#7a3f8a'),
        pant: srgb('#e6dfcd'),
        size: 0.99,
        fat: 0.1,
        g: [],
      }),
    };
});

/* ============================================================ the mission ============================================================ */
campaign({
  id: 'M07',
  title: 'Return to Sender',
  dev: 'पाठवणाऱ्याला परत',
  act: 'Act I',
  brief: 'A copy shop on three wheels stands across the shutter. Nobody ordered it.',
  at: () => m7At(-1.2, 2.6),
  medal: ['Find the owner at the first place you ask', () => MIS.x.asked === 1],
  medal2: ['Lose no more than three sheets on the way', () => (MIS.x.lost || 0) <= 3],
  films: ['M07_open', 'M07_rita', 'M07_kiss', 'M07_sheet', 'M07_end'],
  faces: ['rita', 'rustom', 'claim', 'tai', 'gawde', 'clerk', 'editor', 'neighbour'],
  told: [
    'Rita Lobo got her copy shop back. In its rollers sat a sheet that she should have burnt: houses “recorded in error”, the same four my father had crossed out in red. The last line is us.',
    'रीटा लोबो को उसकी कॉपी वाली गाड़ी मिल गई। मशीन में एक काग़ज़ फँसा था, जो उसे जलाना था: “ग़लती से दर्ज” मकान, वही चार जो बाबा ने लाल से काटे थे। आख़िरी लाइन हम हैं।',
    'रिटा लोबोला तिची कॉपीची गाडी मिळाली. मशीनमध्ये एक कागद अडकला होता, जो तिने जाळायचा होता: “चुकून नोंदवलेली” घरं, तीच चार जी बाबांनी लाल रंगाने खोडली होती. शेवटची ओळ आपली आहे.',
  ],
  *run() {
    const k = MIS.take();
    m7Clean();
    A1B.begin(k);
    const c = (M7.c = { A: {} }),
      bad = w => ({ fail: w });
    MIS.quiet();
    campDay(6);
    ACTI.sky(0, [8.4, 8.6, 9.6, 11, 11.2][k] ?? 11.2);
    GRJ.set({ power: 1, rustom: 1, sh0: 1, sh1: 1 });
    if (k < 1) {
      yield* film('M07_open', c);
      MIS.cp(1);
    } else if (k < 4) SCN.M07_open.end(null, c);
    if (k < 2) {
      yield* m7Look(c);
      MIS.cp(2);
    }
    if (k < 3) {
      const e = yield* m7Claim(c);
      if (e) return bad(e);
      yield* m7Search(c);
      yield* film('M07_rita', c);
      MIS.cp(3);
    }
    if (k < 4) {
      yield* film('M07_kiss', c);
      yield* m7Pull(c);
      yield* film('M07_sheet', c);
      CANON.know('annex', 'copy');
      CANON.know('annex', 'rita');
      if (MIS.x.gawde) CANON.know('annex', 'gawde');
      MIS.cp(4);
    } else SCN.M07_sheet.end(null, c);
    {
      const e = yield* m7Drive(c);
      if (e) return bad(e);
    }
    yield* film('M07_end', c);
    CANON.add('trust.workshop', 5, 'Rita Lobo has her van back');
    CANON.biz('copy', { open: 1 });
    CANON.pick('m07.claim', MIS.x.claim ?? 0);
    return MIS.pay(240);
  },
});
storyWords(`Look at the thing from all sides|इस चीज़ को चारों तरफ़ से देखें|ही वस्तू चारही बाजूंनी बघा
Ask in the lane whose it is|गली में पूछें, किसकी है|गल्लीत विचारा, कोणाची आहे
Look at the sticker|स्टिकर देखें|स्टिकर बघा
Read the side|बग़ल में लिखा पढ़ें|बाजूला लिहिलेलं वाचा
Press the horn|हॉर्न दबाएँ|हॉर्न दाबा
Look in at the back|पीछे से अंदर झाँकें|मागून आत डोकावा
Ask Sunanda Tai|सुनंदा ताई से पूछें|सुनंदा ताईंना विचारा
Ask Rustom Irani|रुस्तम ईरानी से पूछें|रुस्तम इराणींना विचारा
Ask Tukaram Gawde|तुकाराम गावड़े से पूछें|तुकाराम गावड्यांना विचारा
Ask Neighbour|पड़ोसी से पूछें|शेजाऱ्याला विचारा
Ask here|यहाँ पूछें|इथे विचारा
A man comes for the van|एक आदमी गाड़ी लेने आया है|एक माणूस गाडी न्यायला आलाय
A man with a key ring|चाबियों वाला आदमी|किल्ल्यांवाला माणूस
Who has to stand in line on a Saturday?|शनिवार को लाइन में किसको खड़ा रहना पड़ता है?|शनिवारी रांगेत कोणाला उभं राहावं लागतं?
Three places in the neighbourhood have a line on some day of the week  {map}|मोहल्ले में तीन जगह हफ़्ते के किसी न किसी दिन लाइन लगती है  {map}|परिसरात तीन ठिकाणी आठवड्याच्या कुठल्या ना कुठल्या दिवशी रांग लागते  {map}
The college|कॉलेज|कॉलेज
The ration office|राशन दफ़्तर|रेशन ऑफिस
The court|कोर्ट|कोर्ट
Ask the girl with the carbon paper|कार्बन पेपर वाली लड़की से पूछें|कार्बन पेपरवाल्या मुलीला विचारा
The copier|कॉपी मशीन|कॉपी मशीन
Something is stuck in the machine  {act}|मशीन में कुछ अटका है  {act}|मशीनमध्ये काहीतरी अडकलंय  {act}
Pull the sheet out|काग़ज़ खींच के निकालें|कागद ओढून काढा
Pull faster than the rollers  {act}|रोलर से तेज़ खींचें  {act}|रोलरपेक्षा जोरात ओढा  {act}
Pull  ·  {n} %|खींचें  ·  {n} %|ओढा  ·  {n} %
Pull|खींचें|ओढा
The van|गाड़ी|गाडी
Get in the van  {enter}|गाड़ी में बैठें  {enter}|गाडीत बसा  {enter}
Back into the van  {enter}|वापस गाड़ी में  {enter}|परत गाडीत  {enter}
Bring her back to the line at the college|इसे कॉलेज की लाइन तक वापस पहुँचाएँ|हिला कॉलेजच्या रांगेपर्यंत परत पोचवा
The copy shop has fallen to pieces|कॉपी की दुकान बिखर गई|कॉपीचं दुकान मोडून पडलं
She drove on without you|वो आपके बिना ही चली गई|ती तुमच्याशिवायच निघून गेली
Twelve o’clock. The window is shut, the line has gone home|बारह बज गए। खिड़की बंद, लाइन घर चली गई|बारा वाजले. खिडकी बंद, रांग घरी गेली
You gave it to the wrong man|आपने ग़लत आदमी को दे दी|तुम्ही चुकीच्या माणसाला दिलीत
A copy shop on three wheels stands across the shutter. Nobody ordered it.|तीन पहियों पर एक कॉपी की दुकान शटर के आगे खड़ी है। किसी ने मँगाई नहीं।|तीन चाकांवरचं कॉपीचं दुकान शटरसमोर उभं आहे. कोणी मागवलं नव्हतं.
Find the owner at the first place you ask|पहली ही जगह पूछने पर मालिक मिल जाए|पहिल्याच ठिकाणी विचारून मालक सापडावा
Lose no more than three sheets on the way|रास्ते में तीन से ज़्यादा काग़ज़ न गिरें|वाटेत तीनपेक्षा जास्त कागद पडू नयेत
Start: Return to Sender|शुरू करें: भेजने वाले को वापस|सुरू करा: पाठवणाऱ्याला परत`);
