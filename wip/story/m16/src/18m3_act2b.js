/* ============================================================
   18m3  ACT TWO, MISSIONS SIXTEEN TO TWENTY: what they share. The missions themselves: 18m3b (M16) to 18m3f (M20).
         A2B.frame(x, z, yaw)       a place with metres of its own: at(u, v) -> [x, z], p(u, height, v) -> [x, y, z], yaw(a), of(x, z) -> [u, v]
         A2B.folk(seed, kind, x, y, z, yaw, 'dance')   somebody of a crowd: p.now = what he does, p.to = where he looks, until told otherwise
         A2B.marks({ goal, me, w, hold, cap })         two chalk marks on a line, his own and the one it has to meet; null takes them away
         A2B.mesh(build)            a thing made with the kit, hidden until it is needed        A2B.card(name, {...})   how a hand holds a new thing
         New people: Olga, Flory and Agnes Lobo, Lucky Sethi, Omkar Tandel, and those who stand at the rope of Raat Rani
   ============================================================ */
const A2B = {};

/* ---------- places ---------- */
A2B.frame = (x, z, yaw, y = CURB) => {
  const c = Math.cos(yaw),
    s = Math.sin(yaw);
  return {
    x,
    z,
    y0: y,
    at: (u, v) => [x + u * c + v * s, z - u * s + v * c],
    p: (u, h, v) => [x + u * c + v * s, y + h, z - u * s + v * c],
    of: (a, b) => [(a - x) * c - (b - z) * s, (a - x) * s + (b - z) * c],
    yaw: a => yaw + a,
  };
};

/* ---------- people of a crowd ---------- */
A2B.folk = function (seed, kind, x, y, z, yaw, st = 'idle', o) {
  const p = newPerson(RNG(seed), kind, x, y, z, yaw),
    f = seed % 7;
  Object.assign(p.o, { hold: null, umb: null, prop: null, phone: 0 }, o);
  Object.assign(p, {
    keep: true,
    hold: true,
    onWalk: true,
    fix: 1,
    mode: 'keep',
    hp: 60,
    sp: 0,
    st,
    now: st,
    to: yaw,
    sway: st === 'dance' ? 0.5 : 0.16,
  });
  p.brain = (q, dt) => {
    if (q.st === 'down' || q.st === 'hit') {
      pedAI(q, dt);
      return;
    }
    q.t2 = (q.t2 || f) + dt;
    q.sp = 0;
    q.st = q.now;
    q.yaw = dampA(q.yaw, q.to + q.sway * Math.sin(q.t2 * 0.31 + f), 3, dt);
  };
  PEDS.push(p);
  return p;
};
/* something more or something less on somebody's head or body: earphones, a hat */
A2B.wear = (p, k, on = 1, col) => {
  const o = p.o,
    L = (o.g || []).filter(q => q[0] !== k);
  if (on) L.push([k, col ?? null]);
  o.g = L;
};

/* ---------- things made with the kit, and how a hand takes them ---------- */
A2B.mesh = (f, n = 6000, o = {}) => {
  const g = new GB(n);
  g.at(0, 0, 0, 0);
  f(g);
  const m = new THREE.Mesh(g.geo(), MAT.kit);
  m.castShadow = o.cast !== false;
  m.receiveShadow = true;
  m.visible = false;
  m.layers.set(LAYER_DYN);
  scene.add(m);
  return m;
};
A2B.card = (n, C) => {
  if (typeof GRIP !== 'undefined' && GRIP.put && !(GRIP.card && GRIP.card[n])) GRIP.put(n, C);
};
/* a thing of the kit set down: metres of a frame, height above its ground, turned and tilted */
A2B.set = (m, F, u, h, v, ry = 0, rx = 0, rz = 0) => {
  m.matrixAutoUpdate = true;
  m.position.set(...F.p(u, h, v));
  m.rotation.set(rx, F.yaw(ry), rz, 'YXZ');
  m.visible = true;
  return m;
};

/* ============================================================ two chalk marks on a line ============================================================ */
/* one sign for everything that has to be brought together: beat and beat, a slider and a row of dancers, water and bass. goal and me run from 0 to 1, w = how wide the good part is, hold = how long he has held it already */
{
  let E = null,
    on = 0,
    last = '';
  A2B.marks = o => {
    A2B.mk = o || null;
    if (!E) return;
    if (!o) {
      if (on) {
        on = 0;
        E.el.classList.remove('on');
      }
      return;
    }
    if (!on) {
      on = 1;
      E.el.classList.add('on');
    }
    const pc = v => (100 * sat(v)).toFixed(1) + '%',
      w = o.w ?? 0.08;
    E.zone.style.left = pc(o.goal - w);
    E.zone.style.width = pc(Math.min(1, o.goal + w) - Math.max(0, o.goal - w));
    E.goal.style.left = pc(o.goal);
    E.me.style.left = pc(o.me);
    const good = Math.abs(o.goal - o.me) <= w;
    E.el.classList.toggle('good', good);
    E.bar.style.width = pc(o.hold || 0);
    const c = o.cap ? SUBS.tx(o.cap) : '';
    if (c !== last) {
      last = c;
      E.cap.textContent = c;
    }
  };
  HOOK.load.push(() => {
    const s = document.createElement('style');
    s.textContent =
      '#mk{left:50%;bottom:168px;width:min(420px,56vw);transform:translateX(-50%);opacity:0;transition:opacity .2s;text-align:center;pointer-events:none}#mk.on{opacity:1}#mk .l{position:relative;height:34px}#mk .l:before{content:"";position:absolute;left:0;right:0;top:16px;height:2px;background:#fff3d666;border-radius:2px}#mk .z{position:absolute;top:9px;height:16px;border-radius:8px;background:#fff3d62b}#mk .g,#mk .m{position:absolute;top:17px;border-radius:50%;transform:translate(-50%,-50%);box-sizing:border-box}#mk .g{width:30px;height:30px;border:3px solid #fff3d6}#mk .m{width:16px;height:16px;background:var(--y);box-shadow:0 0 0 2px #0f0d0acc}#mk.good .g{border-color:var(--y)}#mk .h{height:3px;width:180px;margin:4px auto 0;background:#fff3d62e;border-radius:2px;overflow:hidden}#mk .h i{display:block;height:100%;width:0;background:var(--y)}#mk span{display:block;margin-top:7px;font-size:17px;font-weight:600;color:#fff3d6;text-shadow:0 1px 3px #000c}@media(prefers-reduced-motion:reduce){#mk{transition:none}}';
    document.head.appendChild(s);
    const el = document.createElement('div');
    el.id = 'mk';
    el.innerHTML =
      '<div class="l"><div class="z"></div><div class="g"></div><div class="m"></div></div><div class="h"><i></i></div><span></span>';
    document.getElementById('hud').appendChild(el);
    const q = c => el.querySelector(c);
    E = { el, zone: q('.z'), goal: q('.g'), me: q('.m'), bar: q('.h i'), cap: q('span') };
    if (!E.zone || !E.bar) E = null;
  });
  TIDYUP.push(() => A2B.marks(null));
}

/* ============================================================ the people of these five days ============================================================ */
/* the moustache of somebody who is sixteen: drawn on, a little crooked */
{
  const f = defineThings;
  defineThings = function () {
    f();
    thing('painted', HEADO, 16, g => {
      if (g.dl > 1) return;
      g.mat(K.plain, 0x1a1412, 0.9);
      for (const s of [-1, 1])
        g.tube(
          [
            [s * 0.003, 0.0425, 0.1185],
            [s * 0.014, 0.04 + (s > 0 ? 0.0015 : 0), 0.1165],
            [s * 0.027, 0.044, 0.1085],
          ],
          0.0026,
          4,
        );
    });
  };
}
HOOK.load.push(() => {
  const S = srgb,
    has = (...L) => L.find(k => HUM.by[k] !== undefined) || 'office',
    add = (id, C) => {
      if (!CAST[id]) CAST[id] = C;
    };
  /* Philomena's eldest: she bought an ice factory, and then its roof went. A man's jacket, and a list in her head */
  add('olga', {
    name: ['Olga Lobo', 'ओल्गा लोबो', 'ओल्गा लोबो'],
    col: '#e58a9c',
    f0: 184,
    rate: 5.5,
    tract: 1.09,
    grit: 0.35,
    talk: 'ftalk2',
    listen: 'flisten',
    idle: 'fwait',
    pace: 1.25,
    seed: 401,
    wear: () => ({
      ty: has('modern', 'tee', 'kurti'),
      head: FACE('h_fx2'),
      k: 'f',
      skin: S('#99653f'),
      shirt: S('#3a1520'),
      pant: S('#17181c'),
      size: 0.97,
      age: 0.28,
      fat: 0.1,
      g: [],
    }),
  });
  /* and the youngest: counts everything in per cent, above all the bass */
  add('flory', {
    name: ['Flory Lobo', 'फ्लोरी लोबो', 'फ्लोरी लोबो'],
    col: '#8fd0f5',
    f0: 238,
    rate: 7.2,
    tract: 1.18,
    talk: 'ftalk1',
    listen: 'flisten',
    idle: 'fidle1',
    pace: 1.5,
    seed: 403,
    wear: () => ({
      ty: has('tee', 'student'),
      head: FACE('h_f10'),
      k: 'f',
      skin: S('#a8714c'),
      shirt: S('#e8c63a'),
      pant: S('#22303f'),
      size: 0.9,
      fat: -0.35,
      g: [['earph', S('#3f8fe0')]],
    }),
  });
  /* Philomena's sister has heard nothing since she was nine, and speaks with her hands */
  add('agnes', {
    name: ['Agnes', 'एग्नेस', 'अ‍ॅग्नेस'],
    col: '#e6d3f2',
    f0: 176,
    rate: 4.2,
    tract: 1.1,
    talk: 'ftalk2',
    listen: 'flisten',
    idle: 'fidle1',
    pace: 0.7,
    seed: 405,
    wear: () => ({
      ty: has('kurti', 'saree'),
      head: FACE('h_fx6'),
      k: 'f',
      skin: S('#9d6a47'),
      shirt: S('#e4dfd0'),
      pant: S('#cfc6b4'),
      size: 0.87,
      age: 0.85,
      fat: -0.1,
      step: 0.74,
      g: [],
    }),
  });
  /* sells the forty-first floor and gets giddy on the third */
  add('lucky', {
    name: ['Lucky Sethi', 'लकी सेठी', 'लकी सेठी'],
    full: ['Lucky Sethi, Surya Cityworks, sales', 'लकी सेठी, सूर्या सिटीवर्क्स, सेल्स', 'लकी सेठी, सूर्या सिटीवर्क्स, सेल्स'],
    col: '#ffb648',
    f0: 134,
    rate: 6.6,
    tract: 1,
    talk: 'talk3',
    listen: 'laugh',
    idle: 'idle2',
    pace: 1.35,
    seed: 407,
    wear: () => ({
      ty: 'office',
      head: FACE('h_a08'),
      k: 'm',
      skin: S('#b27b54'),
      shirt: S('#d2571f'),
      pant: S('#20242e'),
      size: 1.0,
      age: 0.05,
      fat: 0.25,
      g: [],
    }),
  });
  add('monty', {
    name: ['Monty', 'मॉन्टी', 'मॉन्टी'],
    col: '#ffd08a',
    f0: 118,
    rate: 5.6,
    tract: 0.98,
    talk: 'talk2',
    listen: 'laugh',
    idle: 'wait',
    pace: 1.3,
    seed: 409,
    wear: () => ({
      ty: 'shop',
      head: FACE('h_mx2'),
      k: 'm',
      skin: S('#a06a45'),
      shirt: S('#e8a317'),
      pant: S('#2b3242'),
      size: 0.98,
      fat: 0.45,
      g: [],
    }),
  });
  /* a young engineer. He pays for other people and does not say why */
  add('omkar', {
    name: ['Omkar Tandel', 'ओंकार तांडेल', 'ओंकार तांडेल'],
    col: '#bcd8c6',
    f0: 126,
    rate: 4.7,
    tract: 1.01,
    grit: 0.1,
    talk: 'talk1',
    listen: 'listen',
    idle: 'wait',
    pace: 1.1,
    seed: 411,
    wear: () => ({
      ty: 'student',
      head: FACE('h_a11'),
      k: 'm',
      skin: S('#7d4d31'),
      shirt: S('#6f8a96'),
      pant: S('#3a3a34'),
      size: 0.97,
      age: 0,
      fat: -0.4,
      g: [],
    }),
  });
  /* those at the rope */
  add('dancer1', {
    name: ['A gentleman', 'एक सज्जन', 'एक गृहस्थ'],
    col: '#d8d0b0',
    f0: 112,
    rate: 4.2,
    tract: 0.97,
    grit: 0.5,
    talk: 'talk1',
    listen: 'listen',
    idle: 'wait',
    pace: 0.95,
    seed: 413,
    wear: () => ({
      ty: 'uncle',
      head: FACE('h_a15'),
      k: 'm',
      skin: S('#a06a45'),
      shirt: S('#efe9da'),
      pant: S('#3a3026'),
      size: 0.95,
      age: 0.95,
      fat: 0.1,
      g: [],
    }),
  });
  add('dancer2', {
    name: ['His wife', 'उनकी पत्नी', 'त्यांची बायको'],
    col: '#f2c0a8',
    f0: 192,
    rate: 5.0,
    tract: 1.1,
    grit: 0.3,
    talk: 'ftalk2',
    listen: 'flisten',
    idle: 'fidle1',
    pace: 0.95,
    seed: 415,
    wear: () => ({
      ty: has('saree', 'kurti'),
      head: FACE('h_fmed'),
      k: 'f',
      skin: S('#97633f'),
      shirt: S('#8a1f3a'),
      pant: S('#d8b060'),
      size: 0.89,
      age: 0.85,
      fat: 0.3,
      step: 0.8,
      g: HUM.by.saree
        ? [
            ['saree_skirt', S('#8a1f3a'), S('#d8b060'), 'check'],
            ['saree_pallu', S('#8a1f3a'), S('#d8b060'), 'check'],
            ['bindi', S('#8a1020')],
          ]
        : [],
    }),
  });
  add('sixteen', {
    name: ['Young man', 'नौजवान', 'तरुण'],
    col: '#c8e0ff',
    f0: 166,
    rate: 6.2,
    tract: 1.06,
    talk: 'talk3',
    listen: 'listen',
    idle: 'look',
    pace: 1.4,
    seed: 417,
    wear: () => ({
      ty: 'student',
      head: FACE('h_a17'),
      k: 'm',
      skin: S('#8f5b3b'),
      shirt: S('#f0f0ea'),
      pant: S('#2c3b63'),
      size: 0.92,
      age: 0,
      fat: -0.5,
      g: [['painted', null]],
    }),
  });
  add('mummy', {
    name: ['Lady with a tiffin', 'डिब्बे वाली महिला', 'डबा घेतलेली बाई'],
    col: '#f4cfa0',
    f0: 198,
    rate: 4.8,
    tract: 1.11,
    grit: 0.4,
    talk: 'ftalk2',
    listen: 'flisten',
    idle: 'fwait',
    pace: 0.8,
    seed: 419,
    wear: () => ({
      ty: has('saree', 'kurti'),
      head: FACE('h_fx3'),
      k: 'f',
      skin: S('#8f5b3b'),
      shirt: S('#4f6a3a'),
      pant: S('#c9a24a'),
      size: 0.88,
      age: 0.75,
      fat: 0.5,
      step: 0.76,
      g: HUM.by.saree
        ? [
            ['saree_skirt', S('#4f6a3a'), S('#c9a24a'), 'check'],
            ['saree_pallu', S('#4f6a3a'), S('#c9a24a'), 'check'],
            ['bindi', S('#8a1020')],
          ]
        : [],
    }),
  });
  add('pushpa', {
    name: ['Pushpa', 'पुष्पा', 'पुष्पा'],
    col: '#a8e0c0',
    f0: 216,
    rate: 6.0,
    tract: 1.15,
    talk: 'ftalk1',
    listen: 'flisten',
    idle: 'fidle1',
    pace: 1.3,
    seed: 421,
    wear: () => ({
      ty: has('kurti', 'tee'),
      head: FACE('h_fx1'),
      k: 'f',
      skin: S('#8f5b3b'),
      shirt: S('#2f6a5a'),
      tunic: S('#2f6a5a'),
      pant: S('#e8e0cc'),
      size: 0.92,
      age: 0.1,
      fat: 0,
      g: [],
    }),
  });
  /* knows everything about vibrations, since the wall has been teaching her every Friday */
  add('hertz', {
    name: ['The second floor', 'दूसरी मंज़िल', 'दुसरा मजला'],
    col: '#c6f0a0',
    f0: 222,
    rate: 7.4,
    tract: 1.16,
    talk: 'ftalk1',
    listen: 'flisten',
    idle: 'fidle1',
    pace: 1.4,
    seed: 423,
    wear: () => ({
      ty: has('kurti', 'tee'),
      head: FACE('h_f05'),
      k: 'f',
      skin: S('#a06a45'),
      shirt: S('#c8d8e8'),
      pant: S('#8fa8c0'),
      size: 0.91,
      age: 0,
      fat: -0.2,
      g: [['specs', null, null, 0, true]],
    }),
  });
});

/* ============================================================ evidence of the second act ============================================================ */
HOOK.load.push(() => {
  const L3 = (e, h, m) => [e, h, m],
    P = (id, m, n, t, src) => {
      if (!CANON.PROOF[id]) CANON.PROOF[id] = { m, n, t, src };
    };
  P(
    'bill',
    'M16',
    L3('An unpaid bill', 'एक बिल, जो चुका नहीं', 'एक न भरलेलं बिल'),
    L3(
      'Raat Rani, table six, Saturday the 9th. Six people from Surya Cityworks. At 22:37 a telephone rings, and all six leave their glasses standing.',
      'रात रानी, मेज़ नंबर छह, शनिवार, 9 तारीख़। सूर्या सिटीवर्क्स के छह लोग। 22:37 पर एक फ़ोन बजता है, और छहों अपने गिलास छोड़कर चले जाते हैं।',
      'रात राणी, टेबल सहा, शनिवार, 9 तारीख. सूर्या सिटीवर्क्सचे सहा जण. 22:37 ला एक फोन वाजतो, आणि सहाही जण आपले ग्लास तसेच सोडून निघून जातात.',
    ),
    ['olga', 'nail', 'omkar'],
  );
  P(
    'jeep',
    'M17',
    L3('The trip book of the jeep', 'जीप की लॉग बुक', 'जीपची लॉग बुक'),
    L3(
      'Saturday the 9th, 22:50. Gate 2 to Dhobi Talao. Load: one jack.',
      'शनिवार, 9 तारीख़, 22:50। गेट 2 से धोबी तालाब। सामान: एक जैक।',
      'शनिवार, 9 तारीख, 22:50. गेट 2 ते धोबी तलाव. सामान: एक जॅक.',
    ),
    ['book', 'olga'],
  );
  P(
    'jack2',
    'M18',
    L3('A jack that was not ours', 'एक जैक, जो अपना नहीं था', 'एक जॅक, जो आपला नव्हता'),
    L3(
      'Rustom signed that it was the jack of the garage. It was not. Ours hung on its hook.',
      'रुस्तम ने दस्तख़त किए कि वो गैरेज का जैक था। नहीं था। अपना तो हुक पर टँगा था।',
      'रुस्तमने सही केली की तो गॅरेजचा जॅक होता. नव्हता. आपला हुकावर टांगलेला होता.',
    ),
    ['rustom', 'second'],
  );
  P(
    'file',
    'M19',
    L3('Closed at a quarter past one', 'सवा एक बजे बंद', 'सव्वा एकला बंद'),
    L3(
      'The office closed his file at 01:15. Rustom found him at 06:10.',
      'दफ़्तर ने उनकी फ़ाइल 01:15 पर बंद की। रुस्तम को वो 06:10 पर मिले।',
      'ऑफिसने त्यांची फाईल 01:15 ला बंद केली. रुस्तमला ते 06:10 ला सापडले.',
    ),
    ['register', 'kelkar'],
  );
  P(
    'page2',
    'M20',
    L3('Page two', 'दूसरा पन्ना', 'दुसरं पान'),
    L3(
      'It lay between cover and board for all these years. An agreement, and under it his name. The signature is real.',
      'इतने बरस वो जिल्द और गत्ते के बीच पड़ा था। एक करारनामा, और नीचे उनका नाम। दस्तख़त असली हैं।',
      'इतकी वर्षं ते पुठ्ठा आणि कापड यांच्यामध्ये पडून होतं. एक करारनामा, आणि खाली त्यांचं नाव. सही खरी आहे.',
    ),
    ['cover', 'kavya'],
  );
  if (typeof CASEBOARD !== 'undefined' && CASEBOARD.SRC)
    for (const [k, v] of Object.entries({
      olga: L3('Olga Lobo', 'ओल्गा लोबो', 'ओल्गा लोबो'),
      nail: L3('the nail with the bills', 'बिलों वाली कील', 'बिलांचा खिळा'),
      omkar: L3('Omkar Tandel', 'ओंकार तांडेल', 'ओंकार तांडेल'),
      book: L3('the trip book', 'लॉग बुक', 'लॉग बुक'),
      second: L3('his second statement', 'उनका दूसरा बयान', 'त्यांचा दुसरा जबाब'),
      register: L3('the register', 'रजिस्टर', 'रजिस्टर'),
      cover: L3('the cover of the ledger', 'बही की जिल्द', 'वहीचं कव्हर'),
    }))
      if (!CASEBOARD.SRC[k]) CASEBOARD.SRC[k] = v;
});
