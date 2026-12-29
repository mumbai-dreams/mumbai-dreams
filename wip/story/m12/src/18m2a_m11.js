/* ============================================================
   18m2a  M11 LIGHTS, CAMERA, TRAFFIC: on a Saturday the widest road of the office quarter belongs to nobody, so a film borrows it. He is the man at the wheel: stop on a chalk
          cross, drive through the stall that is made of foam and not through the one that is not, stay in the picture while real traffic breaks in and the director
          will not hear of a cut. She has lost her glasses, and nobody dares to say so.
          Beside the road the art department has put up an old lane out of plywood and old things bought by weight. One of them he knows: the sign of Chandan Lane.
          In the last take he is to drive through the wall it hangs on. The player decides with the brake.
          M11.at(l, a) = a place on the avenue: l metres to the left of somebody driving south, a metres from its north end; M11.set(x, z) = a place in the lane of the set
   ============================================================ */
const M11 = { boxH: 0.52, box: null, c: null, on: 0, wall: 1, solid: [], sign: 'wall', slateNo: [22, 1] };
/* the avenue: two one-way streets side by side, nothing crosses them for 470 metres, a wide green on the one side */
M11.road = () => {
  if (M11.F) return M11.F;
  const far = (x, z, u, w) => hyp(x - u, z - w),
    ends = e => [e.p[0], e.p[1], e.p[e.p.length - 2], e.p[e.p.length - 1]],
    pick = (a, b, c, d) => {
      let r = null,
        best = 60;
      for (const e of MAP.edges) {
        const q = ends(e),
          k = far(q[0], q[1], a, b) + far(q[2], q[3], c, d);
        if (k < best) {
          best = k;
          r = e;
        }
      }
      return r;
    };
  M11.S = pick(328.6, 984.3, 312.3, 1457.6);
  M11.N = pick(302.5, 1464.9, 319.1, 996.4);
  const q = M11.S ? ends(M11.S) : [328.6, 984.3, 312.3, 1457.6];
  M11.F = ACT2.frame(q[0], q[1], Math.atan2(q[2] - q[0], q[3] - q[1]));
  return M11.F;
};
M11.at = (l, a) => M11.road().at(l, a);
M11.of = (x, z) => M11.road().of(x, z);
/* where things are. The lane of the set runs from the avenue into the green: x to its left (north), z = how deep; its mouth lies 8 metres from the middle of the road */
const M11A = {
  mouth: [8, 24.5],
  len: 40,
  half: 3.35,
  camp: 50,
  start: 62,
  cross: 225,
  two: 242,
  stalls: 395,
  three: 440,
  bars: [-12.3, -8.4, -4.3, 3.2],
};
M11.set = (x, z) => M11.at(M11A.mouth[0] + z, M11A.mouth[1] - x);
M11.deep = v => {
  const [l, a] = M11.of(v.x + Math.sin(v.yaw) * v.S.hl, v.z + Math.cos(v.yaw) * v.S.hl);
  return [M11A.mouth[1] - a, l - M11A.mouth[0]];
};
const m11Y = d => M11.road().yaw + d;

/* ============================================================ the people of the film ============================================================ */
HOOK.load.push(() => {
  Object.assign(CAST, {
    bulbul: {
      name: ['Bulbul Bakshi', 'बुलबुल बख़्शी', 'बुलबुल बक्षी'],
      full: ['Bulbul Bakshi, director', 'बुलबुल बख़्शी, निर्देशक', 'बुलबुल बक्षी, दिग्दर्शिका'],
      col: '#ffb3c7',
      f0: 196,
      rate: 5.6,
      tract: 1.08,
      grit: 0.35,
      talk: 'ftalk1',
      listen: 'flisten',
      idle: 'fidle1',
      pace: 1.1,
      seed: 281,
      wear: () => ({
        ty: 'kurti',
        head: FACE('h_fx4'),
        k: 'f',
        skin: srgb('#b98560'),
        shirt: srgb('#7a2f6a'),
        tunic: srgb('#7a2f6a'),
        pant: srgb('#2b2530'),
        size: 0.94,
        age: 0.9,
        fat: 0.35,
        g: [
          ['stole', srgb('#e0a53a'), srgb('#b8472f'), 'silk'],
          ['sunhat', srgb('#e6d3a8')],
        ],
      }),
    },
    dara: {
      name: ['Dara', 'दारा', 'दारा'],
      full: ['Dara, stunt master', 'दारा, स्टंट मास्टर', 'दारा, स्टंट मास्टर'],
      col: '#c8d2b0',
      f0: 96,
      rate: 4.5,
      tract: 0.94,
      grit: 0.55,
      talk: 'talk1',
      listen: 'listen',
      idle: 'wait',
      pace: 0.95,
      seed: 283,
      wear: () => ({
        ty: 'mouche',
        head: FACE('h_poln'),
        k: 'm',
        skin: srgb('#8a5a3a'),
        shirt: srgb('#41566e'),
        pant: srgb('#33302c'),
        size: 1.03,
        age: 0.75,
        fat: 0.15,
        g: [['towel', srgb('#b8472f'), srgb('#e8dcc0'), 'gamcha']],
      }),
    },
    nandu: {
      name: ['Nandu', 'नंदू', 'नंदू'],
      full: ['Nandu, keeper of the props', 'नंदू, सामान का रखवाला', 'नंदू, सामानाचा राखणदार'],
      col: '#d8c2e0',
      f0: 134,
      rate: 5.2,
      tract: 1.0,
      talk: 'talk2',
      listen: 'listen',
      idle: 'look',
      pace: 1.2,
      seed: 285,
      wear: () => ({
        ty: 'clerk',
        head: FACE('h_mx4'),
        k: 'm',
        skin: srgb('#a06a45'),
        shirt: srgb('#c9b27a'),
        pant: srgb('#4a4038'),
        size: 0.95,
        age: 0.5,
        fat: 0.2,
        g: [['lanyard', srgb('#2a2a30')]],
      }),
    },
  });
  /* the man behind the camera on the lorry, one with a cart full of ice, one who has his lunch behind a door that leads nowhere */
  const face = (n, name, hi, mr, h, ty, skin, shirt, pant, g) => ({
    name: [name, hi, mr],
    col: '#d9c9a3',
    f0: 118 + n * 9,
    rate: 5.4,
    tract: 1,
    talk: 'talk1',
    listen: 'listen',
    idle: 'idle1',
    seed: 290 + n,
    wear: () => ({
      ty,
      head: FACE(h),
      k: 'm',
      skin: srgb(skin),
      shirt: srgb(shirt),
      pant: srgb(pant),
      size: 0.97 + n * 0.01,
      age: 0.35,
      g: g || [],
    }),
  });
  Object.assign(CAST, {
    lensman: face(0, 'Cameraman', 'कैमरामैन', 'कॅमेरामन', 'h_mx1', 'cap', '#94603d', '#4a5a48', '#3a3630'),
    barfwala: face(1, 'Ice seller', 'बर्फ़वाला', 'बर्फवाला', 'h_mx3', 'mouche', '#7a4a2e', '#e2ddcf', '#5a6a7a', [
      ['towel', srgb('#c9b27a'), srgb('#7a2f2a'), 'gamcha'],
    ]),
    spotboy: face(2, 'Lunch guest', 'खाना खाने वाला', 'जेवणारा', 'h_mx5', 'clerk', '#8a5638', '#8f3d2f', '#4a4038'),
  });
  /* somebody who only passes through the picture and has a question */
  if (!CAST.autowala)
    CAST.autowala = {
      name: ['Auto driver', 'ऑटो वाला', 'रिक्षावाला'],
      col: '#d9c9a3',
      f0: 128,
      rate: 5.6,
      tract: 1,
      talk: 'talk1',
      listen: 'listen',
      idle: 'idle1',
      seed: 287,
      wear: () => ({
        ty: 'cap',
        head: FACE('h_mx6'),
        k: 'm',
        skin: srgb('#8a5638'),
        shirt: srgb('#a8905a'),
        pant: srgb('#6a5a42'),
        size: 0.97,
        age: 0.4,
        g: [],
      }),
    };
});

/* ============================================================ letters: the sign, its back, the board at the barrier ============================================================ */
ACT2.paint.push(g => {
  const cell = (k, f) => {
      const [x, y, w, h] = ACT2.cell[k];
      g.save();
      g.beginPath();
      g.rect(x, y, w, h);
      g.clip();
      g.translate(x, y);
      f(w, h);
      g.restore();
    },
    R = RNG(1928),
    word = (t, x, y, font, col, al = 'center', max) => {
      g.font = font;
      g.fillStyle = col;
      g.textAlign = al;
      g.textBaseline = 'alphabetic';
      g.fillText(t, x, y, max);
    },
    /* a place where the enamel has come off: rust, a dark core, a pale halo */
    chip = (x, y, r, k = 9) => {
      const ring = (q, c) => {
        g.fillStyle = c;
        g.beginPath();
        for (let i = 0; i <= k; i++) {
          const a = (i / k) * TAU,
            d = r * q * (0.72 + 0.5 * R());
          g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * d, y + Math.sin(a) * d * 0.85);
        }
        g.closePath();
        g.fill();
      };
      ring(1.5, 'rgba(120,62,26,.45)');
      ring(1.12, '#6d3718');
      ring(0.8, '#2a1a12');
    },
    runs = (w, h, n, c) => {
      for (let i = 0; i < n; i++) {
        const x = R() * w,
          y = R() * h * 0.6,
          l = h * (0.15 + R() * 0.45),
          q = g.createLinearGradient(0, y, 0, y + l);
        q.addColorStop(0, c);
        q.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = q;
        g.fillRect(x, y, 2 + R() * 5, l);
      }
    };
  cell('sign', (w, h) => {
    const q = g.createLinearGradient(0, 0, w, h);
    q.addColorStop(0, '#1d4f9e');
    q.addColorStop(0.55, '#173f86');
    q.addColorStop(1, '#143668');
    g.fillStyle = q;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#eef0ea';
    g.lineWidth = 9;
    g.strokeRect(17, 17, w - 34, h - 34);
    word('चंदन गल्ली', w / 2, 172, '700 132px "Khand", "Poppins", sans-serif', '#f2f3ec', 'center', w - 90);
    word('CHANDAN LANE', w / 2, 282, '400 82px "Archivo Black", "Anton", sans-serif', '#f2f3ec', 'center', w - 90);
    runs(w, h, 26, 'rgba(60,34,16,.20)');
    for (const [x, y] of [
      [40, 40],
      [w - 40, 40],
      [40, h - 40],
      [w - 40, h - 40],
    ]) {
      chip(x, y, 11);
      g.fillStyle = '#c9c4b6';
      g.beginPath();
      g.arc(x, y, 5, 0, TAU);
      g.fill();
    }
    /* the one that was made by a cricket ball; M11.whole = the sign before that day */
    if (!M11.whole) {
      chip(w - 86, h - 74, 32, 12);
      g.strokeStyle = 'rgba(30,18,10,.7)';
      g.lineWidth = 2;
      for (let i = 0; i < 7; i++) {
        const a = R() * TAU;
        g.beginPath();
        g.moveTo(w - 86 + Math.cos(a) * 28, h - 74 + Math.sin(a) * 24);
        g.lineTo(w - 86 + Math.cos(a + 0.12) * (52 + R() * 26), h - 74 + Math.sin(a + 0.12) * (44 + R() * 22));
        g.stroke();
      }
    }
    chip(120, h - 32, 10);
    chip(330, 20, 9);
  });
  cell('back', (w, h) => {
    g.fillStyle = '#4b3226';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = ['rgba(140,76,36,.22)', 'rgba(30,18,12,.25)', 'rgba(170,110,60,.14)'][i % 3];
      g.beginPath();
      g.arc(R() * w, R() * h, 2 + R() * 13, 0, TAU);
      g.fill();
    }
    g.save();
    g.translate(w / 2, h / 2);
    g.rotate(-0.02);
    const c = 'rgba(232,224,204,.86)';
    g.strokeStyle = c;
    g.lineWidth = 6;
    g.strokeRect(-230, -112, 460, 224);
    word('WARD C', 0, -34, '400 62px "Archivo Black", sans-serif', c);
    word('No. 114', -108, 60, '400 54px "Archivo Black", sans-serif', c);
    word('1928', 128, 60, '400 54px "Archivo Black", sans-serif', c);
    g.fillRect(-206, -8, 412, 5);
    g.restore();
    runs(w, h, 30, 'rgba(20,10,6,.35)');
  });
  cell('names', (w, h) => {
    g.fillStyle = '#5b4632';
    g.fillRect(0, 0, w, h);
    const N = [
      'SETT B. J.',
      'L. LOBO',
      'B. PEDNEKAR',
      'GAWDE',
      'KULKARNI',
      'M. SHAIKH',
      'S. RAO',
      'D. MISTRY',
      'P. JADHAV',
      'NAIK',
      'R. SAWANT',
      'A. D’COSTA',
      'GAIKWAD',
      'CARETAKER',
    ];
    N.forEach((t, i) => {
      const x = 12 + (i % 2) * 186,
        y = 14 + (i >> 1) * 71;
      g.fillStyle = ['#e6dcc0', '#d9cba6', '#efe8d2'][i % 3];
      g.fillRect(x, y, 174, 40);
      word(t, x + 87, y + 30, '700 25px "Poppins", sans-serif', i % 4 === 1 ? '#7a1f1a' : '#23303f', 'center', 160);
      g.fillStyle = '#140f0b';
      g.fillRect(x + 10, y + 46, 154, 12);
    });
    runs(w, h, 24, 'rgba(30,18,8,.3)');
  });
  cell('film', (w, h) => {
    g.fillStyle = '#e9c22e';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#16140f';
    g.fillRect(0, 0, w, 20);
    g.fillRect(0, h - 20, w, 20);
    word('शेवटची सवारी', w / 2, 104, '700 78px "Khand", sans-serif', '#16140f', 'center', w - 40);
    word('THE LAST FARE', w / 2, 168, '400 50px "Archivo Black", sans-serif', '#8a1f1a', 'center', w - 40);
    word('FILM SHOOTING  ·  ROAD CLOSED', w / 2, 228, '700 29px "Poppins", sans-serif', '#16140f', 'center', w - 40);
    word('शूटिंग चालू आहे', w / 2, 276, '700 36px "Khand", sans-serif', '#16140f', 'center', w - 40);
  });
  cell('slate', (w, h) => {
    g.fillStyle = '#17191b';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#d9d9d2';
    g.lineWidth = 2;
    for (const y of [62, 118]) {
      g.beginPath();
      g.moveTo(8, y);
      g.lineTo(w - 8, y);
      g.stroke();
    }
    word('THE LAST FARE', w / 2, 44, '700 26px "Poppins", sans-serif', '#eceae0');
    word('SCENE ' + M11.slateNo[0], 12, 99, '700 23px "Poppins", sans-serif', '#eceae0', 'left');
    word('TAKE ' + M11.slateNo[1], w - 12, 99, '700 23px "Poppins", sans-serif', '#eceae0', 'right');
    word('B. BAKSHI', 14, 158, '700 24px "Poppins", sans-serif', '#eceae0', 'left');
  });
  cell('side', (w, h) => {
    g.fillStyle = '#c9a26b';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) {
      g.strokeStyle = `rgba(110,72,34,${0.06 + R() * 0.14})`;
      g.beginPath();
      const y = R() * h;
      g.moveTo(0, y);
      g.bezierCurveTo(w * 0.3, y + R() * 14 - 7, w * 0.6, y + R() * 14 - 7, w, y);
      g.stroke();
    }
    word('LANE 4', w / 2, 84, '400 52px "Archivo Black", sans-serif', 'rgba(20,20,20,.75)');
    word('THIS SIDE BACK', w / 2, 138, '700 25px "Poppins", sans-serif', 'rgba(20,20,20,.7)');
  });
  cell('rust', (w, h) => {
    g.fillStyle = '#5a3a26';
    g.fillRect(0, 0, w, h);
  });
});

/* ============================================================ the lane of plywood ============================================================ */
/* a painted front with holes in it. Before it, weathered plaster; behind it, raw boards. holes = [[x0, y0, x1, y1], ...], seen from the lane: x to the right, y up, z towards the lane */
function m11Front(g, w, h, holes, col, seed) {
  const cut = (a, b, k) =>
      [...new Set([a, b, ...holes.flatMap(q => [q[k], q[k + 2]])])].filter(v => v >= a && v <= b).sort((p, q) => p - q),
    X = cut(-w / 2, w / 2, 0),
    noise = (x, y) => 0.5 + 0.5 * Math.sin(x * 5.1 + seed) * Math.sin(y * 3.7 + seed * 2.1) * Math.cos(x * 1.7 - y * 2.3);
  for (let i = 0; i + 1 < X.length; i++) {
    const x0 = X[i],
      x1 = X[i + 1],
      m = (x0 + x1) / 2,
      H = holes.filter(q => q[0] < m && q[2] > m).sort((p, q) => p[1] - q[1]);
    let y = 0;
    const put = (y0, y1) => {
      if (y1 - y0 < 0.01) return;
      g.mat(K.plaster, col, 0.93);
      g.sheet(
        Math.max(1, Math.round((x1 - x0) / 0.7)),
        Math.max(1, Math.round((y1 - y0) / 0.7)),
        (u, v) => {
          const x = lerp(x0, x1, u),
            q = lerp(y1, y0, v),
            damp_ = 0.34 * sat((0.95 - q) / 0.95),
            top = 0.16 * sat((q - h + 0.7) / 0.7),
            run = 0.14 * Math.max(0, Math.sin(x * 6.3 + seed * 3)) * sat((h - q) / h);
          return [x, q, 0, 1.03 - damp_ - top - run - 0.12 * noise(x, q), 0];
        },
        (u, v) => [lerp(x0, x1, u), lerp(y1, y0, v)],
      );
      g.mat(K.wood, 0xcda56c, 0.8);
      g.quad([x1, y0, -0.03], [x0, y0, -0.03], [x0, y1, -0.03], [x1, y1, -0.03]);
    };
    for (const q of H) {
      put(y, q[1]);
      y = q[3];
    }
    put(y, h);
  }
  g.mat(K.wood, 0xb98f58, 0.8);
  g.box(-w / 2, h, -0.03, w / 2, h + 0.012, 0);
}
/* frame, leaves with two panels each, a ring; open = one leaf stands ajar and shows the green behind it */
function m11Door(g, x, y, w, h, col, open = 0) {
  g.mat(K.wood, 0x5b3f28, 0.75);
  g.box(x - w / 2 - 0.09, y, -0.1, x - w / 2, y + h + 0.09, 0.045);
  g.box(x + w / 2, y, -0.1, x + w / 2 + 0.09, y + h + 0.09, 0.045);
  g.box(x - w / 2, y + h, -0.1, x + w / 2, y + h + 0.09, 0.045);
  g.mat(K.stone, 0x8c8478, 0.9);
  g.box(x - w / 2 - 0.16, y - 0.1, -0.02, x + w / 2 + 0.16, y, 0.24);
  for (const s of [-1, 1]) {
    const a = s < 0 ? -open : 0;
    g.push();
    g.sub(x + (s * w) / 2, y, -0.045, a);
    const n = w / 2,
      L = (p, q) => (s < 0 ? [p, q] : [-q, -p]);
    g.mat(K.paint, col, 0.62);
    let [p, q] = L(0.004, n - 0.004);
    g.box(p, 0.02, -0.018, q, h - 0.01, 0.018);
    g.mat(K.paint, col, 0.5);
    for (const [y0, y1] of [
      [0.12, h * 0.44],
      [h * 0.52, h - 0.14],
    ]) {
      [p, q] = L(0.08, n - 0.08);
      g.box(p, y0, 0.018, q, y1, 0.03);
      [p, q] = L(0.13, n - 0.13);
      g.box(p, y0 + 0.05, 0.03, q, y1 - 0.05, 0.036);
    }
    g.mat(K.brass, 0xa98a4a, 0.4, 0.8);
    [p, q] = L(n - 0.09, n - 0.055);
    g.box(p, h * 0.47, 0.03, q, h * 0.47 + 0.09, 0.055);
    g.pop();
  }
}
/* bars, a sill, two shutters with slats that stand open, half a curtain */
function m11Window(g, x, y, w, h, col, o = {}) {
  g.mat(K.wood, 0x6a4a30, 0.75);
  for (const s of [-1, 1])
    g.box(x + (s * w) / 2 - (s < 0 ? 0.07 : 0), y - 0.06, -0.08, x + (s * w) / 2 + (s < 0 ? 0 : 0.07), y + h + 0.06, 0.035);
  g.box(x - w / 2, y + h, -0.08, x + w / 2, y + h + 0.06, 0.035);
  g.mat(K.stone, 0x9a9184, 0.9);
  g.box(x - w / 2 - 0.12, y - 0.1, -0.05, x + w / 2 + 0.12, y - 0.045, 0.11);
  g.mat(K.metal, 0x3c4143, 0.55, 0.6);
  for (let i = 1; i < Math.round(w / 0.12); i++) {
    const u = x - w / 2 + (i * w) / Math.round(w / 0.12);
    g.tube(
      [
        [u, y - 0.045, -0.02],
        [u, y + h, -0.02],
      ],
      0.008,
      5,
    );
  }
  if (o.cloth) {
    g.mat(K.cotton, o.cloth, 0.9);
    g.sheet(
      8,
      3,
      (u, v) => [x + (u - 0.5) * w, y + h * (1 - v * 0.58), -0.07 + 0.018 * Math.sin(u * 22), 1 - 0.12 * Math.cos(u * 22), 0],
      (u, v) => [u * w * 1.6, v * h],
      { back: true },
    );
  }
  for (const s of [-1, 1]) {
    g.push();
    g.sub(x + (s * (w + 0.02)) / 2, y, 0.03, s * (o.ang ?? 2.3) * -1);
    const n = w / 2,
      [p, q] = s < 0 ? [0, n] : [-n, 0];
    g.mat(K.paint, col, 0.55);
    g.box(p, 0, -0.012, p + 0.05, h, 0.012);
    g.box(q - 0.05, 0, -0.012, q, h, 0.012);
    for (const v of [0, h / 2 - 0.025, h - 0.05]) g.box(p, v, -0.012, q, v + 0.05, 0.012);
    for (let v = 0.075; v < h - 0.06; v += 0.052)
      if (Math.abs(v - h / 2) > 0.04)
        g.quad([p + 0.05, v, 0.01], [q - 0.05, v, 0.01], [q - 0.05, v + 0.045, -0.01], [p + 0.05, v + 0.045, -0.01]);
    for (let v = 0.075; v < h - 0.06; v += 0.052)
      if (Math.abs(v - h / 2) > 0.04)
        g.quad([q - 0.05, v, 0.008], [p + 0.05, v, 0.008], [p + 0.05, v + 0.045, -0.012], [q - 0.05, v + 0.045, -0.012]);
    g.pop();
  }
}
/* a balcony of wood that nobody could stand on: brackets, boards, a rail, posts, a roof of old iron */
function m11Balcony(g, x0, x1, y, col, iron, wash) {
  const d = 0.86,
    n = Math.max(2, Math.round((x1 - x0) / 1.5));
  g.mat(K.wood, 0x5e432c, 0.8);
  for (let i = 0; i <= n; i++) {
    const x = lerp(x0 + 0.05, x1 - 0.05, i / n);
    g.box(x - 0.045, y - 0.16, 0, x + 0.045, y - 0.05, d);
    g.tube(
      [
        [x, y - 0.75, 0.02],
        [x, y - 0.42, 0.34],
        [x, y - 0.12, d - 0.12],
      ],
      0.034,
      6,
    );
    g.box(x - 0.04, y, d - 0.08, x + 0.04, y + 2.2, d);
  }
  g.box(x0, y - 0.05, 0, x1, y, d);
  g.mat(K.paint, col, 0.55);
  g.box(x0, y + 0.86, d - 0.075, x1, y + 0.93, d - 0.005);
  g.box(x0, y + 0.08, d - 0.065, x1, y + 0.13, d - 0.015);
  for (let x = x0 + 0.09; x < x1 - 0.05; x += 0.135) g.box(x - 0.014, y + 0.13, d - 0.054, x + 0.014, y + 0.86, d - 0.026);
  for (const s of [x0 + 0.02, x1 - 0.02]) g.box(s - 0.02, y + 0.86, 0, s + 0.02, y + 0.93, d);
  g.mat(K.corrugated, iron, 0.75, 0.2);
  g.sheet(
    Math.round((x1 - x0) / 0.5),
    2,
    (u, v) => [
      lerp(x0 - 0.12, x1 + 0.12, u),
      y + 2.62 - v * 0.42 + 0.018 * Math.sin(u * 40),
      v * (d + 0.24),
      1 - 0.15 * Math.sin(u * 9) ** 2,
      0,
    ],
    (u, v) => [u * (x1 - x0), v],
    { back: true },
  );
  /* what hangs over the rail */
  (wash || []).forEach(([u, w, c, k]) => {
    const x = lerp(x0, x1, u);
    g.mat(k || K.cotton, c, 0.92);
    g.sheet(
      7,
      5,
      (p, q) => [
        x + (p - 0.5) * w,
        y + 0.945 - q * 0.62 - 0.02 * Math.sin(p * 9),
        d + 0.004 + 0.035 * Math.sin(q * 1.5) + 0.016 * Math.sin(p * 19 + q * 3),
        1 - 0.1 * Math.cos(p * 19 + q * 3),
        0,
      ],
      (p, q) => [p * w, q * 0.62],
      { back: true },
    );
  });
}
/* ten houses, five on either side: width, height, colour, door [x, colour, ajar], windows [x, y, w, h, colour, curtain], balcony [x0, x1, colour, washing] */
const M11HOUSES = [
  [
    {
      w: 8.2,
      h: 7.1,
      c: 0x8fa9ad,
      d: [-2.4, 0x2f5f57, 0],
      W: [
        [0.5, 1.1, 1.15, 1.35, 0x2f5f57, 0xb8472f],
        [2.7, 1.1, 1.15, 1.35, 0x2f5f57],
        [-2.2, 4.25, 1.05, 1.45, 0x2f5f57],
        [2.4, 4.25, 1.05, 1.45, 0x2f5f57, 0xd8b04a],
      ],
      b: [-0.9, 1.1, 0x2f5f57, [[0.5, 0.9, 0xb23a4a, 'saree']]],
    },
    {
      w: 7.6,
      h: 6.3,
      c: 0xc9a06a,
      d: [1.9, 0x6b2f22, 0],
      W: [
        [-1.2, 1.05, 1.2, 1.4, 0x6b2f22, 0x3f7a6a],
        [-2.6, 4.1, 1.0, 1.3, 0x6b2f22],
        [0, 4.1, 1.0, 1.3, 0x6b2f22, 0xe6dcc0],
        [2.6, 4.1, 1.0, 1.3, 0x6b2f22],
      ],
    },
    {
      w: 8.4,
      h: 7.9,
      c: 0xb9705f,
      d: [-0.2, 0x274a72, 0.9],
      W: [
        [-2.8, 1.1, 1.1, 1.35, 0x274a72],
        [2.6, 1.1, 1.1, 1.35, 0x274a72, 0xe0c890],
      ],
      b: [
        -3.6,
        3.6,
        0x274a72,
        [
          [0.16, 1.1, 0xe9e2cf],
          [0.42, 0.8, 0x2f6f92, 'saree'],
          [0.8, 0.9, 0xd8a83a],
        ],
      ],
      bw: [
        [-2.4, 0x274a72],
        [0, 0x274a72],
        [2.4, 0x274a72],
      ],
    },
    {
      w: 7.9,
      h: 6.6,
      c: 0xa8b48c,
      d: [2.5, 0x4a3a28, 0],
      W: [
        [-2.4, 1.1, 1.3, 1.4, 0x5a6a44],
        [0.1, 1.1, 1.3, 1.4, 0x5a6a44, 0xa8332a],
        [-2.2, 4.2, 1.05, 1.4, 0x5a6a44, 0xe6dcc0],
        [0.6, 4.2, 1.05, 1.4, 0x5a6a44],
      ],
    },
    {
      w: 7.9,
      h: 7.4,
      c: 0xd2c2a2,
      d: [-1.6, 0x35524a, 0],
      W: [
        [1.5, 1.05, 1.25, 1.45, 0x35524a, 0x4a6a8a],
        [-2.6, 4.3, 1.0, 1.4, 0x35524a],
        [2.6, 4.3, 1.0, 1.4, 0x35524a],
      ],
      b: [-1.6, 1.4, 0x35524a, [[0.6, 1.0, 0x8a2a5a, 'saree']]],
    },
  ],
  [
    {
      w: 7.8,
      h: 6.5,
      c: 0xbf8a62,
      d: [2.2, 0x23475a, 0],
      W: [
        [-1.9, 1.1, 1.3, 1.4, 0x23475a, 0xe8dcc0],
        [-2.3, 4.2, 1.05, 1.35, 0x23475a],
        [0.3, 4.2, 1.05, 1.35, 0x23475a, 0x8a2a3a],
        [2.7, 4.2, 0.95, 1.35, 0x23475a],
      ],
    },
    {
      w: 8.5,
      h: 7.8,
      c: 0x7f9aa8,
      d: [-2.9, 0x5e2a24, 0],
      W: [
        [-0.4, 1.05, 1.2, 1.4, 0x5e2a24],
        [2.4, 1.05, 1.2, 1.4, 0x5e2a24, 0xd8b04a],
      ],
      b: [
        -3.7,
        3.7,
        0x5e2a24,
        [
          [0.2, 0.9, 0x3f7a4a],
          [0.62, 1.2, 0xe9e2cf],
          [0.88, 0.7, 0xc85a2a],
        ],
      ],
      bw: [
        [-2.5, 0x5e2a24],
        [0, 0x5e2a24],
        [2.5, 0x5e2a24],
      ],
    },
    {
      w: 7.7,
      h: 6.9,
      c: 0xcdb487,
      d: [0.3, 0x2d5a3c, 0],
      W: [
        [-2.4, 1.1, 1.1, 1.35, 0x2d5a3c, 0xb8472f],
        [2.6, 1.1, 1.1, 1.35, 0x2d5a3c],
        [-2.2, 4.25, 1.05, 1.4, 0x2d5a3c],
        [2.3, 4.25, 1.05, 1.4, 0x2d5a3c, 0xe6dcc0],
      ],
      b: [-0.9, 1.2, 0x2d5a3c, []],
    },
    {
      w: 8.1,
      h: 7.2,
      c: 0xb8867a,
      d: [-2.6, 0x3a3a52, 0],
      W: [
        [0, 1.1, 1.25, 1.4, 0x3a3a52],
        [2.7, 1.1, 1.1, 1.4, 0x3a3a52, 0x3f7a6a],
        [-2.5, 4.3, 1.05, 1.4, 0x3a3a52, 0xd8b04a],
        [0.2, 4.3, 1.05, 1.4, 0x3a3a52],
        [2.8, 4.3, 0.95, 1.4, 0x3a3a52],
      ],
    },
    {
      w: 7.9,
      h: 6.4,
      c: 0x9fb0a0,
      d: [1.2, 0x6a3a22, 0],
      W: [
        [-1.9, 1.1, 1.2, 1.35, 0x6a3a22, 0xe6dcc0],
        [-2.4, 4.1, 1.0, 1.3, 0x6a3a22],
        [0.2, 4.1, 1.0, 1.3, 0x6a3a22, 0x4a6a8a],
        [2.7, 4.1, 0.95, 1.3, 0x6a3a22],
      ],
    },
  ],
];
function m11House(g, q, seed) {
  const holes = [[q.d[0] - 0.56, 0.16, q.d[0] + 0.56, 2.36], ...q.W.map(w => [w[0] - w[2] / 2, w[1], w[0] + w[2] / 2, w[1] + w[3]])];
  if (q.b) {
    if (q.bw) for (const [x] of q.bw) holes.push([x - 0.5, 3.5, x + 0.5, 5.6]);
    else holes.push([(q.b[0] + q.b[1]) / 2 - 0.5, 3.5, (q.b[0] + q.b[1]) / 2 + 0.5, 5.6]);
  }
  m11Front(g, q.w - 0.06, q.h, holes, q.c, seed);
  /* plinth, a band between the floors, a cornice */
  g.mat(K.basalt, 0x6f6a62, 0.95);
  for (const [a, b] of [
    [-q.w / 2, q.d[0] - 0.7],
    [q.d[0] + 0.7, q.w / 2],
  ])
    if (b - a > 0.1) g.box(a, 0, -0.02, b, 0.42, 0.07);
  g.mat(K.plaster, 0xd8d0be, 0.9);
  if (!q.b || q.b[1] - q.b[0] < 5) g.box(-q.w / 2, 3.02, 0, q.w / 2, 3.16, 0.07);
  g.box(-q.w / 2, q.h - 0.34, 0, q.w / 2, q.h - 0.2, 0.11);
  g.box(-q.w / 2, q.h - 0.2, 0, q.w / 2, q.h - 0.08, 0.17);
  m11Door(g, q.d[0], 0.16, 1.12, 2.2, q.d[1], q.d[2]);
  for (const w of q.W) m11Window(g, w[0], w[1], w[2], w[3], w[4], { cloth: w[5], ang: 2.0 + 0.5 * Math.abs(Math.sin(w[0] * 3 + seed)) });
  if (q.b) {
    for (const [x, c] of q.bw || [[(q.b[0] + q.b[1]) / 2, q.b[2]]]) m11Door(g, x, 3.5, 1.0, 2.1, c, seed % 3 ? 0 : 0.7);
    m11Balcony(
      g,
      q.b[0],
      q.b[1],
      3.42,
      q.b[2],
      0x8d8f8a,
      (q.b[3] || []).map(w => [w[0], w[1], w[2], w[3] && K[w[3]]]),
    );
  }
  /* behind it: posts, slanting struts, sandbags. Nobody is meant to see this */
  g.mat(K.wood, 0xd2ab74, 0.8);
  for (let x = -q.w / 2 + 0.3; x < q.w / 2; x += 1.9) {
    g.box(x - 0.035, 0, -0.12, x + 0.035, q.h, -0.03);
    g.tube(
      [
        [x, q.h * 0.78, -0.1],
        [x, 0.04, -1.55],
      ],
      0.032,
      4,
    );
  }
  for (const y of [1.2, 3.3, q.h - 0.5]) g.box(-q.w / 2, y, -0.1, q.w / 2, y + 0.07, -0.03);
  g.mat(K.jute, 0xb59a6a, 0.95);
  for (let x = -q.w / 2 + 0.3; x < q.w / 2; x += 1.9) g.ball(x, 0.11, -1.62, 0.26, 0.12, 9, 5);
}
function m11Lane(g) {
  const [x, z] = M11.set(0, 0);
  g.at(x, CURB + 0.02, z, m11Y(PI / 2));
  M11HOUSES.forEach((L, i) => {
    let d = 0.15;
    L.forEach((q, k) => {
      const s = i ? -1 : 1;
      g.push();
      g.sub(s * M11A.half, 0, d + q.w / 2, s > 0 ? -PI / 2 : PI / 2);
      m11House(g, q, i * 7 + k * 3 + 1);
      g.pop();
      d += q.w;
    });
  });
  /* flagstones, a gutter on either side, a ramp of boards over the kerb */
  g.mat(K.stone, 0x8f877a, 0.92);
  g.sheet(
    6,
    20,
    (u, v) => [
      lerp(-3.2, 3.2, u),
      0.012 + 0.012 * Math.sin(u * PI),
      lerp(M11A.len, 0, v),
      0.78 + 0.2 * Math.sin(u * 5 + v * 31) * Math.sin(v * 17),
      0,
    ],
    (u, v) => [u * 6.4, v * M11A.len],
  );
  g.mat(K.concrete, 0x5c5a54, 0.9);
  for (const s of [-1, 1]) g.box(s * 3.02 - 0.09, 0.004, 0, s * 3.02 + 0.09, 0.022, M11A.len);
  g.mat(K.wood, 0xb48a55, 0.85);
  for (let k = 0; k < 14; k++)
    g.quad(
      [-2.9 + k * 0.415, -CURB - 0.015, -4.4],
      [-2.9 + k * 0.415 + 0.4, -CURB - 0.015, -4.4],
      [-2.9 + k * 0.415 + 0.4, 0.012, -3.2],
      [-2.9 + k * 0.415, 0.012, -3.2],
    );
  /* wires, two lines with washing, a lamp in a tin shade */
  g.mat(K.cable, 0x1e1d1b, 0.7);
  for (const [z0, y, sag] of [
    [6, 6.1, 0.5],
    [14.6, 5.9, 0.6],
    [15.1, 6.0, 0.7],
    [25, 6.2, 0.55],
    [33.5, 5.7, 0.5],
  ]) {
    const P = [];
    for (let i = 0; i <= 10; i++)
      P.push([lerp(-M11A.half, M11A.half, i / 10), y - sag * Math.sin((i / 10) * PI), z0 + 0.5 * Math.sin(i * 0.4)]);
    g.tube(P, 0.009, 4);
  }
  for (const [z0, y, L] of [
    [
      10.2,
      5.0,
      [
        [-2.2, 0.9, 1.25, 0xe9e2cf, 'cotton'],
        [-1.0, 0.7, 0.95, 0x3c6a92, 'cotton'],
        [0.2, 1.1, 1.7, 0xb8334a, 'saree'],
        [1.7, 0.8, 0.9, 0xd9b45a, 'towel'],
      ],
    ],
    [
      28.4,
      4.9,
      [
        [-1.9, 1.2, 1.8, 0x2f7a5a, 'saree'],
        [-0.3, 0.8, 1.0, 0xe4dccb, 'cotton'],
        [1.0, 0.7, 0.8, 0xc8602a, 'towel'],
        [2.2, 0.8, 1.15, 0x8fa9bd, 'cotton'],
      ],
    ],
  ]) {
    g.mat(K.rope, 0xc9b27a, 0.9);
    g.tube(
      [
        [-M11A.half, y + 0.1, z0],
        [0, y - 0.05, z0],
        [M11A.half, y + 0.1, z0],
      ],
      0.007,
      4,
    );
    for (const [cx, w, h, c, k] of L) {
      g.mat(K[k], c, 0.92);
      g.sheet(
        8,
        7,
        (u, v) => [
          cx + (u - 0.5) * w * (1 - 0.05 * v),
          y - v * h,
          z0 + 0.05 * Math.sin(u * 13 + cx) * v + 0.1 * v * v,
          1 - 0.1 * Math.cos(u * 13 + cx),
          0.02 * v,
        ],
        (u, v) => [u * w, v * h],
        { back: true },
      );
    }
  }
  g.mat(K.cable, 0x1e1d1b, 0.7);
  g.tube(
    [
      [0, 5.62, 25.2],
      [0, 4.86, 25.2],
    ],
    0.007,
    4,
  );
  g.mat(K.metal, 0x3f5b4e, 0.5, 0.4);
  g.lathe(
    0,
    25.2,
    [
      [0.21, 4.7],
      [0.2, 4.72],
      [0.06, 4.84],
      [0.03, 4.9],
      [0.001, 4.9],
    ],
    16,
  );
  g.mat(K.plain, 0xf2ead6, 0.2);
  g.ball(0, 4.7, 25.2, 0.045, 0.06, 10, 6);
  /* what makes a lane: pots of tulsi and marigold, a bench, buckets, a bicycle that nobody rides, a cart wheel */
  const pot = (px, pz, r, c, f) => {
    g.mat(K.terra, c, 0.9);
    g.lathe(
      px,
      pz,
      [
        [r * 0.62, 0.02],
        [r * 0.95, r * 1.35],
        [r * 1.05, r * 1.4],
        [r * 1.02, r * 1.52],
        [r * 0.86, r * 1.5],
      ],
      14,
    );
    const Q = RNG(px * 31 + pz * 17);
    for (let i = 0; i < 26; i++) {
      const a = Q() * TAU,
        d = r * (0.3 + Q() * 1.1);
      g.mat(K.plain, i % 7 === 0 && f ? f : [0x3f6f35, 0x4c8040, 0x35602c][i % 3], 0.7);
      g.ball(px + Math.cos(a) * d, r * 1.55 + Q() * r * 2.2, pz + Math.sin(a) * d, r * (0.16 + Q() * 0.12), r * 0.11, 5, 3);
    }
  };
  pot(2.75, 3.1, 0.17, 0xa8583a, 0xe9a52a);
  pot(-2.8, 12.6, 0.15, 0x9a4f34);
  pot(-2.75, 13.1, 0.12, 0xb0603c, 0xd8402a);
  pot(2.8, 21.4, 0.18, 0xa35236);
  pot(-2.78, 30.2, 0.16, 0xb0603c, 0xf0c23a);
  g.mat(K.wood, 0x6f4f33, 0.8);
  g.box(-3.05, 0.4, 5.2, -2.62, 0.45, 7.0);
  for (const pz of [5.35, 6.85]) for (const px of [-3.0, -2.67]) g.box(px - 0.025, 0, pz - 0.025, px + 0.025, 0.4, pz + 0.025);
  for (const [px, pz, c] of [
    [2.7, 14.2, 0x2f6f92],
    [2.45, 14.5, 0xb8472f],
    [-2.7, 23.4, 0x3f7a5a],
  ]) {
    g.mat(K.plastic, c, 0.45);
    g.lathe(
      px,
      pz,
      [
        [0.001, 0.01],
        [0.11, 0.01],
        [0.145, 0.27],
        [0.15, 0.28],
        [0.138, 0.275],
        [0.105, 0.03],
        [0.001, 0.03],
      ],
      14,
    );
  }
  const bike = [2.72, 17.8];
  g.mat(K.rubber, 0x1d1c1a, 0.85);
  for (const o of [-0.52, 0.52])
    g.tube(
      Array.from({ length: 19 }, (_, i) => [
        bike[0] + 0.05,
        0.34 + 0.32 * Math.sin((i / 18) * TAU),
        bike[1] + o + 0.32 * Math.cos((i / 18) * TAU),
      ]),
      0.014,
      5,
    );
  g.mat(K.metal, 0x2b2f31, 0.45, 0.6);
  for (const P of [
    [
      [0, 0.34, -0.52],
      [0, 0.82, -0.2],
      [0, 0.34, -0.04],
      [0, 0.34, -0.52],
    ],
    [
      [0, 0.82, -0.2],
      [0, 0.78, 0.36],
      [0, 0.34, -0.04],
    ],
    [
      [0, 0.34, 0.52],
      [0, 0.98, 0.34],
      [-0.24, 1.02, 0.28],
    ],
    [
      [0, 0.82, -0.2],
      [0, 0.96, -0.24],
    ],
  ])
    g.tube(
      P.map(p => [bike[0] + 0.05 + p[0], p[1], bike[1] + p[2]]),
      0.013,
      5,
    );
  g.mat(K.leather, 0x3a2417, 0.6);
  g.box(bike[0] - 0.03, 0.96, bike[1] - 0.38, bike[0] + 0.13, 1.0, bike[1] - 0.14);
}
/* the end of the lane: one more front, but only laths and thin boards, and behind it a mountain of cartons for whoever comes through */
function m11End(g) {
  const [x, z] = M11.set(0, M11A.len);
  g.at(x, CURB + 0.02, z, m11Y(-PI / 2));
  m11Front(
    g,
    6.72,
    5.7,
    [
      [-2.45, 1.15, -1.35, 2.5],
      [1.35, 1.15, 2.45, 2.5],
      [-0.6, 0.16, 0.6, 2.4],
    ],
    0xc4b394,
    5,
  );
  g.mat(K.basalt, 0x6f6a62, 0.95);
  g.box(-3.36, 0, -0.02, -0.74, 0.42, 0.06);
  g.box(0.74, 0, -0.02, 3.36, 0.42, 0.06);
  g.mat(K.plaster, 0xd8d0be, 0.9);
  g.box(-3.36, 5.3, 0, 3.36, 5.42, 0.13);
  g.box(-3.36, 3.5, 0, 3.36, 3.6, 0.06);
  m11Door(g, 0, 0.16, 1.2, 2.24, 0x7a3a26, 0);
  m11Window(g, -1.9, 1.15, 1.1, 1.35, 0x7a3a26, { cloth: 0xe6dcc0, ang: 2.2 });
  m11Window(g, 1.9, 1.15, 1.1, 1.35, 0x7a3a26, { ang: 1.9 });
  g.mat(K.wood, 0xd2ab74, 0.8);
  for (let u = -3.2; u <= 3.21; u += 0.8) g.box(u - 0.025, 0, -0.08, u + 0.025, 5.7, -0.03);
  for (const y of [0.9, 2.7, 4.6]) g.box(-3.36, y, -0.09, 3.36, y + 0.05, -0.03);
  const Q = RNG(40);
  for (let i = 0; i < 34; i++) {
    const u = Q.r(-2.8, 2.8),
      k = i < 16 ? 0 : i < 28 ? 1 : 2;
    g.push();
    g.sub(u * (1 - k * 0.2), k * 0.43, -2.4 - Q() * 3.2 - k * 0.2, Q.r(-0.5, 0.5));
    g.mat(K.carton, [0xb98d5c, 0xc79a68, 0xa87f50][i % 3], 0.9);
    g.box(-0.3, 0.01, -0.24, 0.3, 0.42, 0.24);
    g.mat(K.plain, 0xd8c49a, 0.4);
    g.box(-0.31, 0.415, -0.03, 0.31, 0.424, 0.03);
    g.pop();
  }
}

/* what is left of it once somebody has driven through: a hole with torn edges, the wall above it still hangs */
function m11Rest(g) {
  const [x, z] = M11.set(0, M11A.len),
    H = [
      [-2.45, 1.15, -2.12, 2.5],
      [-2.12, 0, -1.62, 2.55],
      [-1.62, 0, -0.86, 3.06],
      [-0.86, 0, 0.18, 3.38],
      [0.18, 0, 0.98, 3.12],
      [0.98, 0, 1.52, 2.74],
      [1.52, 0, 2.16, 2.5],
      [2.16, 1.15, 2.45, 2.5],
    ],
    Q = RNG(77);
  g.at(x, CURB + 0.02, z, m11Y(-PI / 2));
  m11Front(g, 6.72, 5.7, H, 0xc4b394, 5);
  g.mat(K.basalt, 0x6f6a62, 0.95);
  g.box(-3.36, 0, -0.02, -2.12, 0.42, 0.06);
  g.box(2.16, 0, -0.02, 3.36, 0.42, 0.06);
  g.mat(K.plaster, 0xd8d0be, 0.9);
  g.box(-3.36, 5.3, 0, 3.36, 5.42, 0.13);
  g.box(-3.36, 3.5, 0, 3.36, 3.6, 0.06);
  g.mat(K.wood, 0xd2ab74, 0.8);
  for (let u = -3.2; u <= 3.21; u += 0.8) {
    const h = H.find(q => q[0] <= u && q[2] > u);
    g.box(u - 0.025, h && Math.abs(u) < 2.2 ? h[3] - Q() * 0.25 : 0, -0.08, u + 0.025, 5.7, -0.03);
  }
  for (const [x0, x1, y] of [
    [-3.36, -2.0, 0.9],
    [2.25, 3.36, 0.9],
    [-3.36, -1.5, 2.7],
    [1.35, 3.36, 2.7],
    [-3.36, 3.36, 4.6],
  ])
    g.box(x0, y, -0.09, x1, y + 0.05, -0.03);
  /* splinters all round the hole */
  for (let i = 0; i < 46; i++) {
    const q = H[1 + (i % 6)],
      side = i % 5 === 0,
      u = side ? (i & 1 ? 2.14 : -2.1) : lerp(q[0], q[2], Q()),
      y = side ? 0.3 + Q() * 2.1 : q[3];
    g.push();
    g.mtx(new M4().makeRotationZ(side ? (u > 0 ? 1.57 : -1.57) + Q.r(-0.7, 0.7) : Q.r(-0.5, 0.5)).setPosition(u, y, Q.r(-0.03, 0.01)));
    g.mat(i % 3 ? K.wood : K.plaster, i % 3 ? 0xd8b27c : 0xc4b394, 0.85);
    g.quad([-0.05, 0.03, 0.004], [-0.012, -0.1 - Q() * 0.26, 0.004], [0.012, -0.1 - Q() * 0.2, 0.004], [0.06, 0.03, 0.004]);
    g.quad([0.06, 0.03, -0.004], [0.012, -0.1 - Q() * 0.2, -0.004], [-0.012, -0.1 - Q() * 0.26, -0.004], [-0.05, 0.03, -0.004]);
    g.mtx(null);
    g.pop();
  }
}

/* ============================================================ what a film brings along ============================================================ */
HOOK.load.push(() => {
  const pl = K.plain,
    mt = K.metal;
  Object.assign(CINE.prop, {
    /* the clapper: a black board, a striped stick that is a little open */
    clap: {
      pose: 'chest',
      palm: 1,
      g(g, shut) {
        g.mat(K.wood, 0x1b1d1f, 0.6);
        g.box(-0.145, -0.13, -0.006, 0.145, 0.085, 0.006);
        g.mat(pl, 0xe9e6dc, 0.7);
        for (const y of [0.03, -0.03]) g.box(-0.13, y, 0.0062, 0.13, y + 0.003, 0.0068);
        for (const [x, y, w] of [
          [-0.1, 0.052, 0.16],
          [-0.1, -0.006, 0.09],
          [0.02, -0.006, 0.08],
          [-0.1, -0.075, 0.13],
        ])
          g.box(x, y, 0.0062, x + w, y + 0.012, 0.0068);
        for (const a of [0, 0.3]) {
          g.push();
          g.mtx(new M4().makeRotationZ(shut ? 0 : a).setPosition(-0.145, a ? 0.112 : 0.085, 0));
          for (let i = 0; i < 6; i++) {
            g.mat(pl, i & 1 ? 0xe9e6dc : 0x17191b, 0.6);
            g.box(i * 0.0483, 0, -0.008, (i + 1) * 0.0483, 0.026, 0.008);
          }
          g.mtx(null);
          g.pop();
        }
      },
    },
    clapshut: { pose: 'chest', palm: 1, g: g => CINE.prop.clap.g(g, 1) },
    /* two flat boxes, one on the other: every film has them, for whoever is too short */
    applebox: {
      up: 1,
      g(g) {
        for (const [y, a] of [
          [0, 0.04],
          [0.26, -0.03],
        ]) {
          g.push();
          g.sub(0, y, 0, a);
          g.mat(K.wood, y ? 0xc49a62 : 0xb58a54, 0.75);
          g.box(-0.34, 0.004, -0.21, 0.34, 0.255, 0.21);
          g.mat(pl, 0x14110d, 0.6);
          for (const z of [-0.2105, 0.2105]) g.box(-0.08, 0.15, Math.min(z, z * 1.002), 0.08, 0.185, Math.max(z, z * 1.002));
          g.pop();
        }
      },
    },
    /* what the director shouts through */
    mega: {
      pose: 'chest',
      g(g) {
        g.push();
        g.mtx(new M4().makeRotationX(0.95));
        g.mat(pl, 0xd9d5c8, 0.4);
        g.lathe(
          0,
          0,
          [
            [0.022, -0.1],
            [0.026, 0.0],
            [0.05, 0.09],
            [0.098, 0.21],
            [0.103, 0.215],
            [0.096, 0.212],
            [0.045, 0.085],
            [0.018, -0.02],
          ],
          20,
        );
        g.mat(pl, 0xb8372a, 0.45);
        g.lathe(
          0,
          0,
          [
            [0.099, 0.2],
            [0.106, 0.216],
            [0.1, 0.222],
          ],
          20,
        );
        g.box(-0.012, -0.13, -0.05, 0.012, 0.03, -0.024);
        g.mtx(null);
        g.pop();
      },
    },
    /* a film camera on three legs, with a magazine for real film */
    filmcam: {
      up: 1,
      g(g) {
        g.mat(K.wood, 0x9a7446, 0.6);
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * TAU + 0.5;
          g.tube(
            [
              [Math.sin(a) * 0.05, 1.22, Math.cos(a) * 0.05],
              [Math.sin(a) * 0.52, 0.01, Math.cos(a) * 0.52],
            ],
            0.021,
            6,
          );
        }
        g.mat(mt, 0x2c2f31, 0.45, 0.7);
        g.lathe(
          0,
          0,
          [
            [0.07, 1.2],
            [0.075, 1.27],
            [0.05, 1.33],
            [0.001, 1.33],
          ],
          14,
        );
        g.tube(
          [
            [0.02, 1.28, -0.06],
            [0.16, 1.12, -0.46],
          ],
          0.012,
          6,
        );
        g.mat(pl, 0x1a1c1e, 0.42);
        g.box(-0.1, 1.33, -0.2, 0.1, 1.58, 0.17);
        g.tube(
          [
            [0, 1.47, 0.17],
            [0, 1.47, 0.31],
          ],
          0.052,
          14,
          0.066,
        );
        g.box(-0.13, 1.37, 0.31, 0.13, 1.57, 0.4, 'f');
        for (const z of [0.02, -0.17])
          g.tube(
            [
              [-0.045, 1.7, z],
              [0.045, 1.7, z],
            ],
            0.115,
            20,
          );
        g.box(-0.04, 1.58, -0.24, 0.04, 1.72, 0.1);
        g.tube(
          [
            [0.1, 1.5, -0.08],
            [0.17, 1.5, -0.12],
            [0.17, 1.5, -0.27],
          ],
          0.022,
          8,
          0.03,
        );
        g.mat(pl, 0x4a5f7a, 0.06);
        g.disc(0, 0, 0, 0.001, 4);
        g.box(-0.045, 1.425, 0.306, 0.045, 1.515, 0.309);
        g.mat(mt, 0xb4b8bb, 0.3, 0.9);
        for (const z of [0.02, -0.17])
          g.tube(
            [
              [-0.049, 1.7, z],
              [0.049, 1.7, z],
            ],
            0.028,
            10,
          );
      },
    },
    cone: {
      up: 1,
      g(g) {
        g.mat(K.rubber, 0x23211f, 0.9);
        g.box(-0.18, 0, -0.18, 0.18, 0.03, 0.18);
        g.mat(K.plastic, 0xd9531e, 0.5);
        g.lathe(
          0,
          0,
          [
            [0.14, 0.03],
            [0.03, 0.62],
            [0.001, 0.625],
          ],
          16,
        );
        g.mat(K.plastic, 0xeceae2, 0.45);
        g.lathe(
          0,
          0,
          [
            [0.108, 0.21],
            [0.088, 0.32],
          ],
          16,
        );
        g.lathe(
          0,
          0,
          [
            [0.071, 0.41],
            [0.053, 0.5],
          ],
          16,
        );
      },
    },
    /* blocks of ice under wet sacking, on two high wheels */
    icecart: {
      up: 1,
      g(g) {
        g.mat(K.wood, 0x8a6a44, 0.85);
        for (let i = 0; i < 6; i++) g.box(-0.48 + i * 0.16, 0.66, -0.98, -0.48 + i * 0.16 + 0.152, 0.695, 0.98);
        for (const x of [-0.4, 0.4])
          g.tube(
            [
              [x, 0.63, -1.0],
              [x, 0.63, 0.98],
              [x * 0.75, 0.86, 1.72],
            ],
            0.032,
            6,
          );
        g.tube(
          [
            [-0.31, 0.86, 1.72],
            [0.31, 0.86, 1.72],
          ],
          0.024,
          6,
        );
        for (const x of [-0.6, 0.6]) {
          const ring = r => Array.from({ length: 23 }, (_, i) => [x, 0.44 + Math.sin((i / 22) * TAU) * r, Math.cos((i / 22) * TAU) * r]);
          g.mat(mt, 0x3b3d3e, 0.6, 0.5);
          g.tube(ring(0.43), 0.014, 5);
          g.mat(K.wood, 0x7a5a38, 0.85);
          g.tube(ring(0.4), 0.026, 5);
          for (let i = 0; i < 10; i++)
            g.tube(
              [
                [x, 0.44, 0],
                [x, 0.44 + Math.sin((i / 10) * TAU) * 0.4, Math.cos((i / 10) * TAU) * 0.4],
              ],
              0.013,
              4,
            );
        }
        for (const [x, y, z, a] of [
          [-0.24, 0.7, -0.5, 0.05],
          [0.24, 0.7, -0.45, -0.06],
          [-0.22, 0.7, 0.42, -0.04],
          [0.25, 0.7, 0.46, 0.07],
          [0.02, 0.98, 0.02, 0.2],
        ]) {
          g.push();
          g.sub(x, y, z, a);
          g.mat(pl, 0xcfe6ee, 0.06);
          g.box(-0.19, 0, -0.4, 0.19, 0.27, 0.4);
          g.pop();
        }
        g.mat(K.jute, 0x9a8255, 0.95);
        g.sheet(
          10,
          10,
          (u, v) => {
            const x = (u - 0.5) * 1.02,
              z = (v - 0.5) * 1.2 - 0.35;
            return [x, 0.99 + 0.03 * Math.sin(u * 9 + v * 7) - 0.42 * sat((Math.abs(x) - 0.4) / 0.11), z, 1 - 0.1 * Math.sin(u * 11), 0];
          },
          (u, v) => [u, v * 1.2],
          { back: true },
        );
      },
    },
  });
});
/* what stands in the street while the film is there: the chalk cross, the place of the director, lamps, silver boards, lunch, barriers */
function m11Street(g) {
  const Y = m11Y(0),
    at = (l, a, y, yaw = 0) => {
      const [x, z] = M11.at(l, a);
      g.at(x, y, z, Y + yaw);
    };
  /* the cross, and a line where every take begins */
  g.mat(K.paint, 0xf4f1e6, 0.7);
  for (const s of [-1, 1]) {
    at(0, M11A.cross, 0.004, (s * PI) / 4);
    g.box(-0.62, 0, -0.055, 0.62, 0.007, 0.055);
  }
  for (const [l, a] of [
    [0, M11A.start],
    [0, M11A.two],
    [0, M11A.three],
  ]) {
    at(l, a, 0.004);
    for (let i = -3; i <= 3; i++) g.box(i * 0.5 - 0.16, 0, -0.04, i * 0.5 + 0.16, 0.006, 0.04);
  }
  /* an umbrella as big as a room, a folding chair with a canvas back, a small table */
  const shade = (l, a, c1, c2) => {
    at(l, a, 0);
    g.mat(K.wood, 0x8a6a44, 0.7);
    g.tube(
      [
        [0, 0, 0],
        [0, 2.62, 0],
      ],
      0.028,
      8,
    );
    g.mat(K.concrete, 0x77736a, 0.95);
    g.lathe(
      0,
      0,
      [
        [0.28, 0],
        [0.26, 0.12],
        [0.05, 0.16],
      ],
      14,
    );
    for (let i = 0; i < 8; i++) {
      g.mat(K.canvas, i & 1 ? c1 : c2, 0.85);
      g.sheet(
        4,
        5,
        (u, v) => {
          const w = ((i + u) / 8) * TAU,
            r = 0.03 + v * 1.62;
          return [Math.sin(w) * r, 2.62 - 0.52 * v * v - 0.05 * Math.sin(u * PI) * v, Math.cos(w) * r, 1 - 0.12 * Math.sin(u * PI) * v, 0];
        },
        (u, v) => [u, v * 1.6],
        { back: true },
      );
    }
  };
  const chair = (l, a, yaw, c) => {
    at(l, a, 0, yaw);
    g.mat(K.wood, 0xa88452, 0.6);
    for (const s of [-1, 1]) {
      g.tube(
        [
          [s * 0.27, 0.02, -0.2],
          [-s * 0.27, 0.46, -0.2],
        ],
        0.014,
        5,
      );
      g.tube(
        [
          [s * 0.27, 0.02, 0.2],
          [-s * 0.27, 0.46, 0.2],
        ],
        0.014,
        5,
      );
      g.box(s * 0.28 - 0.02, 0.44, -0.24, s * 0.28 + 0.02, 0.48, 0.24);
      g.box(s * 0.28 - 0.017, 0.46, -0.24, s * 0.28 + 0.017, 0.94, -0.2);
      g.box(s * 0.28 - 0.03, 0.64, -0.24, s * 0.28 + 0.03, 0.665, 0.24);
      g.box(s * 0.28 - 0.017, 0.46, 0.16, s * 0.28 + 0.017, 0.65, 0.2);
    }
    g.mat(K.canvas, c, 0.9);
    g.sheet(
      6,
      3,
      (u, v) => [(u - 0.5) * 0.56, 0.47 - 0.045 * Math.sin(u * PI), (v - 0.5) * 0.4, 1, 0],
      (u, v) => [u * 0.56, v * 0.4],
      { back: true },
    );
    g.sheet(
      6,
      2,
      (u, v) => [(u - 0.5) * 0.56, 0.93 - v * 0.2, -0.235 - 0.02 * Math.sin(u * PI), 1, 0],
      (u, v) => [u * 0.56, v * 0.2],
      { back: true },
    );
  };
  shade(-8.7, 232, 0xc8452c, 0xe9dcc0);
  chair(-8.4, 231.2, 0.9, 0x23405e);
  chair(-9.5, 232.4, 0.7, 0x23405e);
  at(-9.0, 230.2, 0, 0.4);
  g.mat(K.wood, 0x8a6a44, 0.7);
  g.box(-0.25, 0.5, -0.2, 0.25, 0.53, 0.2);
  for (const x of [-0.21, 0.21]) for (const z of [-0.16, 0.16]) g.box(x - 0.015, 0, z - 0.015, x + 0.015, 0.5, z + 0.015);
  g.mat(K.metal, 0xb9bdbf, 0.3, 0.85);
  g.lathe(
    -0.08,
    0,
    [
      [0.05, 0.53],
      [0.05, 0.74],
      [0.03, 0.78],
      [0.034, 0.83],
      [0.001, 0.83],
    ],
    14,
  );
  /* a lamp on a stand, as tall as a man with good shoulders */
  const lamp = (l, a, yaw) => {
    at(l, a, 0, yaw);
    g.mat(K.metal, 0x2b2d2f, 0.5, 0.6);
    for (let i = 0; i < 3; i++) {
      const w = (i / 3) * TAU;
      g.tube(
        [
          [0, 0.5, 0],
          [Math.sin(w) * 0.42, 0.015, Math.cos(w) * 0.42],
        ],
        0.011,
        5,
      );
    }
    g.tube(
      [
        [0, 0.3, 0],
        [0, 1.55, 0],
      ],
      0.015,
      7,
    );
    g.box(-0.24, 1.5, -0.03, 0.24, 1.54, 0.03);
    g.mat(K.paint, 0x7d1f1c, 0.4);
    g.tube(
      [
        [0, 1.74, -0.2],
        [0, 1.74, 0.16],
      ],
      0.17,
      18,
    );
    g.mat(K.metal, 0x1f2123, 0.5, 0.5);
    for (const [x0, x1, y0, y1] of [
      [-0.2, 0.2, 1.9, 2.02],
      [-0.2, 0.2, 1.46, 1.58],
    ])
      g.quad([x0, y0, 0.17], [x1, y0, 0.17], [x1, y1, 0.3], [x0, y1, 0.3]);
    g.mat(K.plain, 0xfff3d8, 0.2, 0, 0.5);
    g.tube(
      [
        [0, 1.74, 0.155],
        [0, 1.74, 0.165],
      ],
      0.15,
      18,
    );
  };
  lamp(-6.4, 236.5, 2.7);
  lamp(5.6, 217, -2.2);
  lamp(9.0, 21.6, 1.2);
  /* silver boards that throw the sun back */
  const silver = (l, a, yaw) => {
    at(l, a, 0, yaw);
    g.mat(K.metal, 0x2b2d2f, 0.5, 0.6);
    g.tube(
      [
        [0, 0, 0.1],
        [0, 1.2, 0],
      ],
      0.014,
      6,
    );
    g.tube(
      [
        [0, 0, -0.5],
        [0, 1.1, 0],
      ],
      0.012,
      5,
    );
    g.mat(K.metal, 0xdfe3e6, 0.22, 0.95);
    g.sheet(
      5,
      4,
      (u, v) => [(u - 0.5) * 1.35, 1.95 - v * 0.95, 0.12 - v * 0.3 + 0.012 * Math.sin(u * 17 + v * 11), 1, 0],
      (u, v) => [u, v],
      { back: true },
    );
    g.mat(K.wood, 0x8a6a44, 0.7);
    for (const y of [0, 0.95]) g.box(-0.69, 1.94 - y, 0.1 - y * 0.32, 0.69, 1.98 - y, 0.13 - y * 0.32);
  };
  silver(-4.9, 217.5, 0.6);
  silver(5.5, 233, -2.5);
  /* lunch: a long table under a cloth, three pots as big as wheels, plates, a crate of bananas */
  shade(13.4, 66, 0x2f7a5a, 0xe9dcc0);
  at(13.4, 68.5, CURB + 0.02);
  g.mat(K.cotton, 0xe6dfcc, 0.9);
  g.sheet(
    14,
    6,
    (u, v) => {
      const z = (u - 0.5) * 3.4,
        x = (v - 0.5) * 1.5,
        o = sat((Math.abs(x) - 0.38) / 0.37);
      return [-x, 0.78 - o * 0.5 + 0.015 * Math.sin(z * 9) * o, z, 1 - 0.1 * o * Math.sin(z * 9), 0];
    },
    (u, v) => [u * 3.4, v * 1.5],
    { back: true },
  );
  for (const [z, c] of [
    [-1.1, 0xd8902a],
    [-0.1, 0x7a3a1c],
    [0.9, 0x5f7a2c],
  ]) {
    g.mat(K.metal, 0xb4a27a, 0.35, 0.85);
    g.lathe(
      0,
      z,
      [
        [0.001, 0.79],
        [0.2, 0.79],
        [0.29, 0.92],
        [0.27, 1.1],
        [0.3, 1.12],
        [0.26, 1.1],
        [0.25, 0.98],
      ],
      18,
    );
    g.mat(K.plain, c, 0.4);
    g.disc(0, 1.03, z, 0.255, 18);
  }
  g.mat(K.metal, 0xd9dcdd, 0.25, 0.9);
  for (let i = 0; i < 9; i++)
    g.lathe(
      0.1,
      1.45,
      [
        [0.001, 0.79 + i * 0.012],
        [0.12, 0.79 + i * 0.012],
        [0.14, 0.815 + i * 0.012],
      ],
      16,
    );
  /* trunks with metal corners, a drum of cable, the cable itself across the grass */
  for (const [l, a, w, h, d, c, yaw] of [
    [11.6, 44.5, 0.9, 0.55, 0.55, 0x2a2c30, 0.2],
    [11.8, 45.9, 0.7, 0.4, 0.5, 0x3a4a3a, -0.3],
    [11.7, 44.6, 0.6, 0.35, 0.45, 0x5a2a22, 0.5],
    [12.9, 45.4, 1.1, 0.5, 0.6, 0x2a2c30, 0.05],
  ]) {
    at(l, a, CURB + 0.02 + (c === 0x5a2a22 ? 0.55 : 0), yaw);
    g.mat(K.paint, c, 0.55);
    g.box(-w / 2, 0, -d / 2, w / 2, h, d / 2);
    g.mat(K.metal, 0xb4b8bb, 0.35, 0.85);
    for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) g.box(x - 0.018, 0, z - 0.018, x + 0.018, h + 0.004, z + 0.018);
    g.box(-w / 2 - 0.004, h * 0.68, -d / 2 - 0.004, w / 2 + 0.004, h * 0.7, d / 2 + 0.004);
  }
  g.at(0, 0, 0, 0);
  g.mat(K.cable, 0x1a1917, 0.7);
  const line = (L, y) =>
    g.tube(
      L.map(([l, a]) => {
        const p = M11.at(l, a);
        return [p[0], (l > 4.6 ? CURB + 0.02 : 0) + y, p[1]];
      }),
      0.014,
      5,
    );
  line(
    [
      [12.8, 88],
      [11, 80],
      [11.4, 60],
      [10.6, 44],
      [9.4, 30],
      [9.1, 22],
    ],
    0.014,
  );
  line(
    [
      [4.9, 208],
      [4.4, 214],
      [-1.5, 216.5],
      [-4.6, 218],
      [-6.2, 236],
    ],
    0.014,
  );
  /* barriers at both ends */
  for (const a of [-4.5, 474])
    for (const l of M11A.bars) {
      at(l, a, 0, a < 0 ? PI : 0);
      g.mat(K.metal, 0xd9a21b, 0.5, 0.3);
      for (const x of [-1.05, 1.05]) {
        g.tube(
          [
            [x, 0, 0.28],
            [x, 1.1, 0],
          ],
          0.022,
          6,
        );
        g.tube(
          [
            [x, 0, -0.28],
            [x, 1.1, 0],
          ],
          0.022,
          6,
        );
      }
      for (const y of [0.45, 1.08])
        g.tube(
          [
            [-1.1, y, 0],
            [1.1, y, 0],
          ],
          0.02,
          6,
        );
    }
}
/* solid while it stands there: [l, a, half width, half length] on the avenue, or in the lane of the set */
const M11SOLID = [
  ...[-1, 1].map(s => ({ s: [s * (M11A.half + 0.75), M11A.len / 2], w: 0.72, d: M11A.len / 2 + 0.1, h: 7 })),
  { s: [0, M11A.len + 0.08], w: 3.4, d: 0.12, h: 6, wall: 1 },
  { a: [-8.7, 231.7], w: 1.2, d: 1.5, h: 1.2 },
  { a: [-6.4, 236.5], w: 0.35, d: 0.35, h: 1.9 },
  { a: [-4.9, 217.5], w: 0.6, d: 0.3, h: 1.9 },
  { a: [13.4, 68.5], w: 0.5, d: 1.8, h: 1.1 },
  { a: [12.2, 45.2], w: 1.0, d: 1.0, h: 0.9 },
  { a: [-7.0, 227.5], w: 0.45, d: 0.45, h: 1.7 },
  ...[-4.5, 474].flatMap(a => M11A.bars.map(l => ({ a: [l, a], w: 1.12, d: 0.2, h: 1.0 }))),
];
HOOK.load.push(() => {
  M11.road();
  for (const q of M11SOLID) {
    const [x, z] = q.s ? M11.set(...q.s) : M11.at(...q.a),
      i = addSolid(x, z, q.s ? (q.wall ? q.w : q.w) : q.w, q.d, m11Y(q.s ? PI / 2 : 0), CURB + q.h);
    SOLID.h[i] = -9;
    M11.solid.push({ i, h: CURB + q.h, wall: q.wall });
  }
});
/* the set comes and goes: 1 = it stands there, 0 = the green is a green. wall: 1 whole, 0 driven through, and for the car a wall of air as long as open is set */
M11.show = function (on, wall = 1, open = 0) {
  this.on = on;
  this.wall = wall;
  for (const q of this.solid) SOLID.h[q.i] = on && !(q.wall && (!wall || open)) ? q.h : -9;
  if (on && this.lane === undefined) {
    this.lane = ACT2.mesh(60000, m11Lane);
    this.end = ACT2.mesh(9000, m11End);
    this.rest = ACT2.mesh(7000, m11Rest);
    this.street = ACT2.mesh(16000, m11Street);
    this.plate = ACT2.plate(0.64, 0.35, 'sign', 'back');
    this.bent = ACT2.plate(0.64, 0.35, 'sign', 'back', 0.075);
    this.names = ACT2.sheet('names', 0.8, 1.06);
    this.board = [0, 1].map(() => ACT2.sheet('film', 1.62, 1.0));
    this.slate = ACT2.sheet('slate', 0.284, 0.212);
  }
};
{
  const q = new THREE.Quaternion(),
    e = new THREE.Euler();
  /* the sign: on the wall of the set, in his hands (its face towards him; turned: its back), on the bench, and from then on at home */
  const put = (m, p, yaw, rx = 0, rz = 0) => {
    m.visible = true;
    m.position.set(...p);
    m.rotation.set(rx, yaw, rz, 'YXZ');
  };
  HOOK.draw.push(() => {
    const c = M11.c,
      on = M11.on,
      cam = camera.position,
      home = !on && campDone('M11') && !campPast('M11');
    if (M11.lane === undefined) {
      if (!home || hyp(cam.x - GRJ.w(0.75, 0)[0], cam.z - GRJ.w(0.75, 0)[1]) > 60) return;
      M11.lane = null;
      M11.plate = ACT2.plate(0.64, 0.35, 'sign', 'back');
      M11.bent = ACT2.plate(0.64, 0.35, 'sign', 'back', 0.075);
    }
    const [mx, mz] = M11.set(0, 20),
      near = on && hyp(cam.x - mx, cam.z - mz) < 420;
    if (M11.lane) M11.lane.visible = near;
    if (M11.end) M11.end.visible = near && !!M11.wall;
    if (M11.rest) M11.rest.visible = near && !M11.wall;
    if (M11.street) M11.street.visible = !!on;
    if (M11.board)
      M11.board.forEach((m, i) => {
        if (!m) return;
        m.visible = !!on;
        const [x, z] = M11.at(M11A.bars[i ? 1 : 2], i ? 474.02 : -4.52);
        m.position.set(x, 0.78, z);
        m.rotation.set(-0.02, m11Y(i ? 0 : PI), 0, 'YXZ');
      });
    if (M11.names) {
      const [x, z] = M11.set(-M11A.half + 0.035, 29.7);
      M11.names.visible = near;
      M11.names.position.set(x, CURB + 1.62, z);
      M11.names.rotation.set(0, m11Y(PI), 0);
    }
    const bent = CANON.picked('m11.wall') === 'through' || (c && c.wall === 'through'),
      s = bent && M11.sign !== 'wall' ? M11.bent : M11.plate;
    for (const m of [M11.plate, M11.bent]) if (m) m.visible = false;
    if (s) {
      if (on && M11.sign === 'wall' && near && M11.wall) {
        const [x, z] = M11.set(0, M11A.len - 0.035);
        put(M11.plate, [x, CURB + 2.98, z], m11Y(-PI / 2));
      } else if (M11.sign === 'hand' && c && c.holds) {
        const b = c.holds.b || PL,
          sn = Math.sin(b.yaw),
          cs = Math.cos(b.yaw);
        put(s, [b.x + sn * 0.36, b.y + 1.08, b.z + cs * 0.36], b.yaw + (M11.turned ? 0 : PI), M11.turned ? 0.5 : -0.5);
      } else if (M11.sign === 'down' && on) {
        const [x, z] = M11.set(0.6, 40.7);
        put(s, [x, CURB + 0.075, z], m11Y(-PI / 2) + 0.45, -PI / 2 + 0.07);
      } else if (M11.sign === 'bench' && GRJ.on()) put(s, GRJ.p(8.62, 1.06, -5.9), GRJ.yaw - PI / 2, -0.38);
      else if (home) put(s, GRJ.p(0.75, 2.36, 0.075), GRJ.yaw);
    }
    if (M11.slate) M11.slate.visible = false;
    if (!on) return;
    /* the clapper before the lens: he holds it by its edge and by its stick */
    const w = M11.clapper;
    if (w) {
      q.setFromEuler(e.set(0, w.yaw, 0));
      CINE.show(w.shut ? 'clapshut' : 'clap', w.p[0], w.p[1], w.p[2], q);
      if (M11.slate) {
        M11.slate.visible = true;
        M11.slate.position.set(w.p[0] + Math.sin(w.yaw) * 0.0095, w.p[1] - 0.0225, w.p[2] + Math.cos(w.yaw) * 0.0095);
        M11.slate.quaternion.copy(q);
      }
    }
    if (M11.box) {
      const [x, z] = M11.set(...M11.box);
      q.setFromEuler(e.set(0, m11Y(PI / 2) + 0.06, 0));
      CINE.show('applebox', x, CURB + 0.02, z, q);
    }
    /* cones along the marks, the camera on its legs */
    q.setFromEuler(e.set(0, m11Y(0), 0));
    const cones = M11.cones || [];
    for (const [l, a] of cones) {
      const [x, z] = M11.at(l, a);
      CINE.show('cone', x, 0, z, q);
    }
    if (M11.cam && !(c && c.lorry)) {
      const [l, a, yaw] = M11.cam,
        [x, z] = M11.at(l, a);
      q.setFromEuler(e.set(0, m11Y(yaw), 0));
      CINE.show('filmcam', x, l > 4.6 ? CURB + 0.02 : 0, z, q);
    }
    if (c && c.lorry && VEHS.includes(c.lorry)) {
      const v = c.lorry,
        p = toWorld(v, 0.12, -1.35);
      q.setFromEuler(e.set(v.pitch || 0, v.yaw + PI, v.roll || 0, 'YXZ'));
      CINE.show('filmcam', p[0], (v.y ?? v.y0) + M11.bed, p[1], q, 0.82);
    }
    if (c && c.ice) {
      q.setFromEuler(e.set(0, c.ice.yaw, 0));
      CINE.show('icecart', c.ice.x, Math.max(0, groundAt(c.ice.x, c.ice.z, 0.5)), c.ice.z, q);
    }
    if (c && c.stalls)
      for (const w of c.stalls) {
        if (w.gone) continue;
        const [x, z] = M11.at(w.l, w.a);
        q.setFromEuler(e.set(0, m11Y(PI), 0));
        CINE.show('stall22', x, 0, z, q);
        const sn = Math.sin(m11Y(PI)),
          cs = Math.cos(m11Y(PI));
        q.setFromEuler(e.set(0.2, m11Y(PI), 0, 'YXZ'));
        for (const k in M04.slot) CINE.show('cr_' + k, x + cs * M04.slot[k] + sn * 0.3, 0.86, z - sn * M04.slot[k] + cs * 0.3, q);
      }
  });
}
M11.bed = 0.66;

/* ============================================================ who stands where ============================================================ */
/* the way from one place of the avenue to another, against the direction of the avenue */
const m11To = (l, a, L, A) => Math.atan2(L - l, A - a);
/* people of the cast at each part of the day: [l, a, where they look] */
const M11FOLK = {
  one: { bulbul: [-7.7, 230.9, 0, 224], dara: [6.4, 226.2, 0, 224], nandu: [7.4, 229, 0, 224], chintu: [-9.8, 224.6, 0, 224] },
  two: { bulbul: [-7.6, 409.4, -4, 395], dara: [6.4, 372, 0, 380], chintu: [-6.6, 406.2, -4, 395] },
  three: { dara: [6.4, 432, 0, 430], nandu: [7.0, 386, 0, 390] },
  lunch: { bulbul: [12.3, 64.6, 13, 66], dara: [6.9, 28.6, 12, 24], chintu: [12.0, 67.2, 13.4, 67] },
  four: { bulbul: [-13.2, 28.9, 8, 24.5], dara: [6.7, 29.6, 0, 24], nandu: [6.9, 18.9, 8, 24], chintu: [-5.9, 28.2, 8, 24.5] },
};
/* the lens in that part, what it looks at, and the cones: [l, a] */
const M11SET = {
  one: {
    cam: [-7, 227.5, 0, 62],
    cones: [
      [2.8, 185],
      [2.8, 195],
      [2.8, 205],
      [2.8, 215],
      [2.8, 225],
      [-2.8, 225],
    ],
  },
  two: {
    cam: [-4.7, 408.6, -2, 300],
    cones: [
      [-4.7, 330],
      [-4.7, 345],
      [-4.7, 360],
    ],
  },
  three: { cones: [] },
  lunch: { cam: [-12.9, 26.8, 8, 24.5], cones: [] },
  four: {
    cam: [-12.9, 26.8, 8, 24.5],
    cones: [
      [3.6, 28.6],
      [3.6, 20.4],
    ],
  },
};
/* and those who only work there: a seed for how they look, a place, what they look at */
const M11CREW = [
  [31, -7.75, 228.2, 0, 224],
  [32, -5.9, 216.2, 0, 224],
  [33, -7.3, 237.3, 0, 224],
  [34, -9.9, 229.4, -8, 231],
  [35, 6.9, 218.6, 0, 224],
  [36, 7.4, 220.0, 0, 224],
  [37, 5.6, 58.5, 0, 66],
  [38, 14.7, 68.4, 12, 68.4],
  [39, 12.0, 69.9, 13.4, 69.5],
  [40, 5.7, 402, 0, 396],
  [41, -14.4, 397, -9, 395],
];
M11.folk = function (c, part) {
  const T = M11FOLK[part] || {};
  c.who = c.who || {};
  for (const id in c.who) if (!T[id]) M11.off(c, id);
  for (const id in T) {
    const [l, a, L, A] = T[id],
      [x, z] = M11.at(l, a),
      y = m11Y(m11To(l, a, L, A)),
      w = c.who[id];
    if (w && CINE.all.has(w)) {
      w.bed = null;
      if (w.p.brain !== idleBrain) w.p.brain = idleBrain;
      w.anim = null;
      w.put(x, z, y);
    } else c.who[id] = standIn(id, x, z, y);
    c.who[id].look = undefined;
  }
  if (!c.crew)
    c.crew = M11CREW.map(([n, l, a, L, A]) => {
      const [x, z] = M11.at(l, a),
        p = A1B.extra(n * 13 + 5, x, z, m11Y(m11To(l, a, L, A))),
        stand = p.brain;
      p.brain = (q, dt) => {
        const d = q.aside;
        if (!d || q.st === 'down') return stand(q, dt);
        q.st = 'run';
        q.sp = 3.8;
        q.yaw = dampA(q.yaw, d.yaw, 12, dt);
        q.x += Math.sin(d.yaw) * 3.8 * dt;
        q.z += Math.cos(d.yaw) * 3.8 * dt;
        if ((d.t -= dt) < 0) q.aside = null;
      };
      return p;
    });
  /* behind the door that stands ajar a man has his lunch */
  if (!c.eater && part === 'lunch') {
    const [x, z] = M11.set(M11A.half + 1.3, 20.3);
    c.eater = standIn('spotboy', x, z, m11Y(-PI / 2));
    c.eater.sit(x, z, m11Y(0) + PI, CURB + 0.5);
    c.eater.hold('L', 'plate');
    c.eater.look = null;
  }
};
/* the sign between both hands, before the chest */
M11.grip = a => {
  const E = e => () => {
    const b = a.b,
      s = Math.sin(b.yaw),
      c = Math.cos(b.yaw);
    return {
      P: [b.x + s * 0.36 + c * 0.315 * e, b.y + 1.06, b.z + c * 0.36 - s * 0.315 * e],
      n: [-c * e, 0, s * e],
      f: [s * 0.8, 0.45, c * 0.8],
    };
  };
  a.hold('R', null);
  a.g('grip', { d: 999, L: E(1), R: E(-1) });
  M11.c = M11.c || {};
  M11.c.holds = a;
  M11.sign = 'hand';
  M11.turned = 0;
};
M11.off = (c, id) => {
  const a = c.who && c.who[id];
  if (!a) return;
  if (CINE.all.has(a)) a.leave();
  delete c.who[id];
};
/* before a scene: everybody of the cast makes room for themselves */
M11.clearFolk = c => {
  for (const id in c.who || {}) M11.off(c, id);
};
/* Rani at a place of the avenue, he at the wheel. t = against the direction of the avenue */
M11.car = (l, a, t = 0) => {
  const [x, z] = M11.at(l, a);
  return A1B.rani(x, z, m11Y(t));
};
M11.nose = v => M11.of(v.x + Math.sin(v.yaw) * v.S.hl, v.z + Math.cos(v.yaw) * v.S.hl);
/* has he driven into somebody? One look every step is enough */
M11.hurt = c => (c.crew || []).some(p => p.st === 'down') || Object.values(c.who || {}).some(a => a.p && a.p.st === 'down');
const m11Kmh = v => Math.round(Math.abs(v.v) * 3.6);

/* ============================================================ the scenes ============================================================ */
SCN.M11_open = {
  place(S) {
    S.sky({ h: 10.05, rain: 0 });
    ACT2.stage();
    /* the lane of plywood is built now, while the picture is still dark; it stands two kilometres away */
    if (!CINE.reel) M11.show(1);
    const v = ensureTaxi(),
      k = GRJ.at('kerb');
    S.park(v, k[0], k[2], k[3]);
    const F = (S.F = (l, a) => toWorld(v, l, a));
    S.go(...F(v.S.hw + 0.7, 1.35));
    S.set(...F(v.S.hw + 0.9, 1.3), 5.5);
    S.hero(...F(v.S.hw + 0.55, 1.25), v.yaw - PI / 2);
    S.cast('chintu', ...F(v.S.hw + 1.7, 3.6), v.yaw - PI / 2 - 1.0).hold('R', 'clap', 'chest');
    S.cast('rustom', ...GRJ.w(1.2, 1.2), GRJ.yaw + 0.3).hold('R', 'cloth', 'low');
    S.side = 1;
  },
  *run(S) {
    const r = S.A.raghu,
      m = S.A.chintu,
      u = S.A.rustom,
      F = S.F,
      v = GAME.taxi;
    r.look = inCar(v, 0.35, 0.95, 1.3);
    r.g('work', { d: 3.2, at: () => inCar(v, 0.68, 0.97, 1.22), bend: 0.16 });
    m.walk(...F(v.S.hw + 1.5, 1.85), { sp: 1.5 });
    S.cut(
      S.wide(atH(F(v.S.hw + 4.6, 3.9), CURB + 1.6), atH(F(v.S.hw + 0.6, 1.4), CURB + 1.2), {
        p2: atH(F(v.S.hw + 4.0, 3.4), CURB + 1.55),
        d: 6,
        fov: 38,
        see: [r],
        name: 'a clap in the morning',
      }),
    );
    yield 0.9;
    SFX('click');
    SFX('clank');
    yield* S.say(
      'chintu',
      ['Scene one! A man, a taxi, a Saturday!', 'सीन एक! एक आदमी, एक टैक्सी, एक शनिवार!', 'सीन एक! एक माणूस, एक टॅक्सी, एक शनिवार!'],
      { to: 'raghu', k: 'over', gap: 0.4 },
    );
    yield* S.say('raghu', ['Give me the cloth.', 'कपड़ा दे।', 'फडकं दे.'], { to: 'chintu', k: 'close', gap: 0.2 });
    r.turn(m);
    r.look = m;
    yield* S.until(S.there(m), 2);
    yield S.pass ? S.pass(m, r, 'clap', { t: 0.7, hold: 0.3, sfx: 'click', pose: 'chest' }) : 0.7;
    yield* S.say('raghu', ['That is not the cloth.', 'ये कपड़ा नहीं है।', 'हे फडकं नाही.'], { to: 'chintu', k: 'close', gap: 0.2 });
    yield* S.say(
      'chintu',
      [
        'It is better. It says when something begins. Brother, today every office is shut! The widest road in the city, and nobody needs it!',
        'इससे बेहतर है। ये बताता है कि कुछ शुरू कब होता है। भाई, आज सब दफ़्तर बंद हैं! शहर की सबसे चौड़ी सड़क, और किसी को नहीं चाहिए!',
        'याहून भारी आहे. हे सांगतं, काहीतरी कधी सुरू होतं. भाऊ, आज सगळी ऑफिसं बंद! शहरातला सगळ्यात रुंद रस्ता, आणि कोणालाच नकोय!',
      ],
      { to: 'raghu', k: 'over', gap: 0.3 },
    );
    yield* S.say(
      'raghu',
      [
        'And what does one do with a road nobody needs?',
        'और जो सड़क किसी को नहीं चाहिए, उसका क्या करते हैं?',
        'आणि जो रस्ता कोणालाच नको, त्याचं काय करतात?',
      ],
      { to: 'chintu', k: 'close', gap: 0.3 },
    );
    if (S.pass) S.pass(r, m, 'clap', { t: 0.6, hold: 0.25, pose: 'chest' });
    yield* S.say(
      'chintu',
      [
        'A film! A real one, with a lorry for the lunch. Their stunt driver is in hospital.',
        'फ़िल्म! असली वाली, खाने का अलग टेंपो है। उनका स्टंट ड्राइवर अस्पताल में है।',
        'फिल्म! खरी, जेवणाचा वेगळा टेम्पो आहे. त्यांचा स्टंट ड्रायव्हर हॉस्पिटलमध्ये आहे.',
      ],
      { to: 'raghu', k: 'close', gap: 0.3 },
    );
    yield* S.say('raghu', ['What did he drive into?', 'किससे टकराया?', 'कशाला धडकला?'], { to: 'chintu', k: 'close', gap: 0.2 });
    yield* S.say(
      'chintu',
      ['Into nothing. He fell off the lunch lorry.', 'किसी से नहीं। खाने वाले टेंपो से गिर गया।', 'कशालाच नाही. जेवणाच्या टेम्पोतून पडला.'],
      { to: 'raghu', k: 'close', gap: 0.6 },
    );
    u.look = m;
    yield* S.say(
      'rustom',
      [
        'Go, dikra. If he stays, he will announce everything I do.',
        'जा, दिकरा। ये रुका, तो मेरे हर काम का एलान करेगा।',
        'जा, दिकरा. हा थांबला, तर माझ्या प्रत्येक कामाची घोषणा करेल.',
      ],
      { to: 'raghu', k: 'over', gap: 0.5 },
    );
    yield* S.say(
      'chintu',
      [
        'They want a taxi that looks as if she had lived.',
        'उन्हें ऐसी टैक्सी चाहिए जिसने ज़िंदगी देखी हो।',
        'त्यांना अशी टॅक्सी हवीय, जिने आयुष्य पाहिलंय.',
      ],
      { to: 'raghu', k: 'over', gap: 0.5 },
    );
    r.look = inCar(v, 0.2, 0.9, 1.0);
    r.g('pat', { d: 1.6, at: () => inCar(v, 0.7, 0.97, 1.2), bend: 0.12 });
    yield* S.say('raghu', ['She will ask for more money than I do.', 'ये मुझसे ज़्यादा पैसे माँगेगी।', 'ही माझ्यापेक्षा जास्त पैसे मागेल.'], {
      to: 'chintu',
      k: 'close',
      gap: 0.9,
    });
  },
  end(S) {
    const v = GAME.taxi;
    for (const id of ['chintu', 'raghu']) if (S.A[id]) S.A[id].hold('R', null);
    const [x, z] = v ? toWorld(v, -(v.S.hw + 1.0), 0.2) : GRJ.w(0.4, 4.3);
    placePlayer(x, z, v ? v.yaw + PI / 2 : GRJ.yaw);
  },
};
/* the set. She sees shapes, and she is very sure of them */
SCN.M11_set = {
  place(S, c) {
    S.sky({ h: 10.8, rain: 0 });
    M11.show(1);
    M11.sign = 'wall';
    if (c) M11.clearFolk(c);
    const at = M11.at,
      y = m11Y;
    S.go(...at(0, 224));
    S.set(...at(-5, 229), 8);
    const v = ensureTaxi(),
      [cx, cz] = at(0, 221.5);
    S.park(v, cx, cz, y(0));
    S.hero(...at(-2.3, 224.6), y(m11To(-2.3, 224.6, -6.3, 232)));
    S.cast('bulbul', ...at(-7.4, 232.2), y(m11To(-7.4, 232.2, -2, 222))).hold('R', 'mega', 'chest');
    S.cast('dara', ...at(-1.3, 227.2), y(m11To(-1.3, 227.2, -2.6, 224.4)));
    S.cast('chintu', ...at(-3.6, 225.6), y(m11To(-3.6, 225.6, -7, 232)));
    S.side = 1;
  },
  *run(S) {
    const r = S.A.raghu,
      b = S.A.bulbul,
      d = S.A.dara,
      m = S.A.chintu,
      H = (l, a, h) => atH(M11.at(l, a), h);
    S.cut(
      S.wide(H(-13.4, 239.5, 2.5), H(-3.5, 226, 1.1), {
        p2: H(-12.6, 238.4, 2.3),
        d: 8,
        fov: 42,
        see: [b, r],
        name: 'a road with a film on it',
      }),
    );
    yield 1.7;
    yield* S.say(
      'bulbul',
      [
        'Who has put that wreck into my picture? ... No. Leave it there. It is perfect.',
        'मेरे फ़्रेम में ये कबाड़ किसने रखा? ... नहीं। रहने दो। परफ़ेक्ट है।',
        'माझ्या फ्रेममध्ये हे भंगार कोणी ठेवलं? ... नको. राहू दे. परफेक्ट आहे.',
      ],
      { to: 'chintu', k: 'close', gap: 0.4 },
    );
    yield* S.say('chintu', ['Madam, this is the driver.', 'मैडम, ये ड्राइवर है।', 'मॅडम, हा ड्रायव्हर.'], { to: 'bulbul', k: 'over', gap: 0.2 });
    /* she turns to the lamp that stands beside her */
    b.walk(...M11.at(-7.0, 235.4), { sp: 0.9 });
    yield* S.until(S.there(b), 3.4);
    b.turn({ x: M11.at(-6.4, 236.5)[0], z: M11.at(-6.4, 236.5)[1] });
    b.look = H(-6.4, 236.5, 1.74);
    S.cut(S.wide(H(-4.4, 237.6, 1.62), H(-6.7, 235.9, 1.5), { p2: H(-4.6, 237.4, 1.6), d: 6, fov: 34, see: [b], name: 'good shoulders' }));
    yield* S.say('bulbul', ['Good shoulders. A little thin on top.', 'कंधे अच्छे हैं। ऊपर से ज़रा पतला है।', 'खांदे छान आहेत. वरून जरा बारीक आहे.'], {
      stay: 1,
      gap: 0.8,
    });
    d.look = r;
    yield* S.say('raghu', ['She is talking to a lamp.', 'वो लैंप से बात कर रही हैं।', 'त्या दिव्याशी बोलतायत.'], {
      to: 'dara',
      k: 'over',
      gap: 0.3,
    });
    yield* S.say(
      'dara',
      [
        'Since Tuesday. Her glasses are gone, and nobody dares to tell her.',
        'मंगलवार से। चश्मा खो गया है, और बताने की किसी में हिम्मत नहीं।',
        'मंगळवारपासून. चष्मा हरवलाय, आणि सांगायची कोणात हिंमत नाही.',
      ],
      { to: 'raghu', k: 'close', gap: 0.3 },
    );
    yield* S.say('raghu', ['And how does she film?', 'तो फिर शूट कैसे करती हैं?', 'मग शूट कसं करतात?'], { to: 'dara', k: 'close', gap: 0.2 });
    yield* S.say(
      'dara',
      [
        'By ear. ... I am Dara. My back is in two hundred films.',
        'कान से। ... मैं दारा। मेरी पीठ दो सौ फ़िल्मों में है।',
        'कानाने. ... मी दारा. माझी पाठ दोनशे सिनेमांत आहे.',
      ],
      { to: 'raghu', k: 'close', gap: 0.4 },
    );
    yield* S.say('raghu', ['And your face?', 'और चेहरा?', 'आणि चेहरा?'], { to: 'dara', k: 'close', gap: 0.6 });
    yield* S.say(
      'dara',
      [
        'In none. That was the job. ... One thing, beta: a car does not stop with the brake. It stops with the eye.',
        'एक में भी नहीं। काम ही वही था। ... एक बात, बेटा: गाड़ी ब्रेक से नहीं रुकती। नज़र से रुकती है।',
        'एकातही नाही. कामच ते होतं. ... एक गोष्ट, पोरा: गाडी ब्रेकने थांबत नाही. नजरेने थांबते.',
      ],
      { to: 'raghu', k: 'close', gap: 0.7 },
    );
    b.look = undefined;
    b.turn(r);
    b.g('point', { d: 1.8 });
    S.cut(S.wide(H(-4.7, 233.4, 1.64), H(-7.0, 235.4, 1.5), { p2: H(-4.9, 233.6, 1.62), d: 5, fov: 34, see: [b], name: 'places' }));
    yield* S.say(
      'bulbul',
      [
        'Places! Before the city notices that we have borrowed it!',
        'अपनी-अपनी जगह! इससे पहले कि शहर को पता चले, हमने उसे उधार लिया है!',
        'आपापल्या जागी! शहराला कळायच्या आत, की आपण ते उसनं घेतलंय!',
      ],
      { stay: 1, gap: 0.6 },
    );
    void m;
  },
  end() {
    M11.show(1);
    M11.car(0, M11A.start);
  },
};
/* before the wall at the end of the lane */
SCN.M11_sign = {
  place(S, c) {
    S.sky({ h: 13.3, rain: 0 });
    M11.show(1);
    M11.sign = 'wall';
    if (c) M11.clearFolk(c);
    const W = M11.set,
      y = m11Y(PI / 2);
    S.go(...W(0, 37));
    S.set(...W(0, 36.5), 5);
    M11.box = [0.02, 39.3];
    const [hx, hz] = W(0.05, 39.22);
    S.hero(hx, hz, y, CURB + 0.02 + M11.boxH);
    S.cast('nandu', ...W(-1.7, 32.2), y).hold('L', 'ledger', 'chest');
    S.side = -1;
    S.W = W;
  },
  *run(S) {
    const r = S.A.raghu,
      n = S.A.nandu,
      W = S.W,
      y = m11Y(PI / 2),
      P = (x, h, z) => atH(W(x, z), CURB + h),
      sign = P(0, 2.98, 40);
    r.look = sign;
    r.g('touch', {
      d: 3.6,
      side: 'R',
      P: () => P(0.2, 2.86, 39.95),
      n: () => [Math.sin(m11Y(PI / 2)), 0, Math.cos(m11Y(PI / 2))],
      f: () => [0, 1, 0],
    });
    n.walk(...W(-1.25, 37.3), { sp: 1.1 });
    S.cut(S.wide(P(1.9, 1.35, 33.4), P(0, 2.1, 40), { p2: P(1.5, 1.35, 34.6), d: 7, fov: 40, see: [r], name: 'white on blue' }));
    yield 2.3;
    S.cut(S.wide(P(0.75, 2.75, 38.5), sign, { p2: P(0.6, 2.82, 38.7), d: 5, fov: 28, raw: 1, name: 'the chip at the corner' }));
    yield 1.8;
    yield* S.until(S.there(n), 3);
    n.turn(r);
    yield* S.say('nandu', ['Do not touch. That one is old.', 'हाथ मत लगाओ। वो पुराना है।', 'हात लावू नका. ते जुनं आहे.'], {
      to: 'raghu',
      k: 'over',
      gap: 0.4,
    });
    yield* S.say(
      'raghu',
      [
        'I know. The chip at the corner is from a cricket ball.',
        'मालूम है। कोने का ये निशान क्रिकेट की गेंद का है।',
        'माहितीये. कोपऱ्यातला टवका क्रिकेटच्या बॉलचा आहे.',
      ],
      { to: 'nandu', k: 'close', gap: 0.4 },
    );
    yield* S.say('nandu', ['How do you know that?', 'आपको कैसे पता?', 'तुम्हाला कसं माहीत?'], { to: 'raghu', k: 'close', gap: 0.5 });
    yield* S.say('raghu', ['It was my ball.', 'गेंद मेरी थी।', 'बॉल माझा होता.'], { to: 'nandu', k: 'close', gap: 1.0 });
    r.turn(n);
    r.look = n;
    yield* S.say(
      'nandu',
      [
        'I bought it by weight. A whole lorry from a building site: doors, letterboxes, this. Old things look good on the screen.',
        'तौल के ख़रीदा था। एक साइट से पूरा ट्रक: दरवाज़े, लेटरबॉक्स, ये। पर्दे पे पुरानी चीज़ें अच्छी लगती हैं।',
        'वजनावर घेतलं. एका साइटवरून अख्खा ट्रक: दारं, पत्रपेट्या, हे. पडद्यावर जुन्या वस्तू छान दिसतात.',
      ],
      { to: 'raghu', k: 'over', gap: 0.4 },
    );
    yield* S.say('raghu', ['Did they say which street?', 'बताया, कौन सी गली?', 'सांगितलं, कोणती गल्ली?'], {
      to: 'nandu',
      k: 'close',
      gap: 0.4,
    });
    yield* S.say('nandu', ['They said there was no street.', 'बोले, कोई गली थी ही नहीं।', 'म्हणाले, गल्ली नव्हतीच.'], {
      to: 'raghu',
      k: 'close',
      gap: 0.9,
    });
    /* he lifts it off its two nails, steps down and turns it round */
    r.turn({ x: W(0, 40)[0], z: W(0, 40)[1] });
    r.look = sign;
    yield 0.5;
    SFX('clank');
    r.put(...W(0.25, 38.1), y - 0.35);
    n.put(...W(-1.05, 37.2), y);
    n.turn(r);
    M11.grip(r);
    r.look = undefined;
    S.cut(
      S.wide(P(-1.6, 1.6, 39.1), P(0.2, 1.3, 38.2), { p2: P(-1.45, 1.6, 38.9), d: 6, fov: 36, see: [r], name: 'he has taken it down' }),
    );
    yield 1.5;
    M11.turned = 1;
    SFX('clink');
    S.cut(
      S.wide(P(0.95, 1.72, 37.55), P(0.12, 1.1, 38.45), {
        p2: P(0.85, 1.66, 37.7),
        d: 6,
        fov: 30,
        raw: 1,
        see: [],
        name: 'what is written behind it',
      }),
    );
    yield 1.6;
    yield* S.say(
      'raghu',
      [
        '“Ward C. 1928. Number 114.” ... They numbered a street that was not there.',
        '“वार्ड सी। 1928। नंबर 114।” ... जो गली थी ही नहीं, उसे नंबर दे दिया।',
        '“विभाग सी. 1928. क्रमांक 114.” ... जी गल्ली नव्हतीच, तिला नंबर दिला.',
      ],
      { stay: 1, gap: 0.9 },
    );
    yield* S.say(
      'nandu',
      [
        'After lunch you drive through this wall. With everything on it. It is in the plan.',
        'खाने के बाद आप इसी दीवार में से निकलेंगे। जो भी इस पर है, उसके साथ। प्लान में है।',
        'जेवणानंतर तुम्ही याच भिंतीतून जाणार. तिच्यावर जे आहे त्यासकट. प्लॅनमध्ये आहे.',
      ],
      { to: 'raghu', k: 'close', gap: 1.4 },
    );
    /* and he hangs it up again */
    r.drop('grip');
    M11.sign = 'wall';
    M11.c.holds = null;
    r.put(...W(0.05, 39.22), y, CURB + 0.02 + M11.boxH);
    r.look = sign;
    SFX('clank');
    S.cut(S.wide(P(1.35, 2.9, 38.3), P(0.02, 2.55, 39.5), { p2: P(1.2, 2.86, 38.5), d: 5, fov: 34, see: [r], name: 'it hangs again' }));
    yield 2.2;
  },
  end() {
    M11.sign = 'wall';
    M11.box = null;
    M11.turned = 0;
    if (M11.c) M11.c.holds = null;
    M11.show(1);
    const [x, z] = M11.set(0.2, 34);
    placePlayer(x, z, m11Y(-PI / 2));
  },
};
/* after the last take. Two endings: c.wall = 'stopped' or 'through' */
SCN.M11_wall = {
  place(S, c) {
    const W = M11.set,
      y = m11Y(PI / 2),
      thru = c.wall === 'through';
    S.sky({ h: 15.6, rain: 0 });
    M11.show(1, thru ? 0 : 1);
    M11.sign = thru ? 'down' : 'wall';
    M11.clearFolk(c);
    S.go(...W(0, 34));
    S.set(...W(0, thru ? 40 : 35), 8);
    const v = ensureTaxi(),
      [x, z] = W(0, thru ? 46.4 : M11A.len - 0.55 - v.S.hl);
    S.park(v, x, z, y);
    S.W = W;
    if (thru && !ACT2.bits.L.length) M11.crash(6, true);
    S.hero(...W(thru ? 1.7 : -1.45, thru ? 44.9 : 37.7), thru ? y + PI : y + 0.5);
    S.cast('bulbul', ...W(-1.9, thru ? 32 : 30), y).hold('R', 'mega', 'chest');
    S.cast('chintu', ...W(-2.7, thru ? 32.6 : 30.8), y).hold('R', 'clap', 'low');
    S.cast('dara', ...W(2.4, thru ? 34 : 31.4), y);
    S.cast('nandu', ...W(-2.6, thru ? 30.2 : 28), y).hold('L', 'ledger', 'chest');
    S.side = 1;
  },
  *run(S, c) {
    const r = S.A.raghu,
      b = S.A.bulbul,
      m = S.A.chintu,
      d = S.A.dara,
      n = S.A.nandu,
      W = S.W,
      y = m11Y(PI / 2),
      v = GAME.taxi,
      P = (x, h, z) => atH(W(x, z), CURB + h),
      sign = P(0, 2.98, 40);
    if (c.wall === 'through') {
      S.cut(
        S.wide(P(2.6, 1.9, 35.6), P(0, 1.2, 44), { p2: P(2.2, 1.8, 36.6), d: 7, fov: 42, see: [r], name: 'light at the end of the lane' }),
      );
      r.walk(...W(1.35, 41.6), { sp: 1.1 });
      b.walk(...W(-1.4, 38.2), { sp: 1.3 });
      m.walk(...W(-2.4, 37.6), { sp: 1.4 });
      yield 1.4;
      yield* S.say('bulbul', ['Cut! That is what an end sounds like!', 'कट! अंत की आवाज़ ऐसी होती है!', 'कट! शेवटाचा आवाज असा असतो!'], {
        to: 'chintu',
        stay: 1,
        gap: 0.6,
      });
      yield* S.until(S.there(r), 4);
      d.walk(...W(1.9, 39.9), { sp: 1.0 });
      r.turn({ x: W(0.6, 40.7)[0], z: W(0.6, 40.7)[1] });
      r.look = P(0.6, 0.05, 40.7);
      r.g('take', { d: 2.0, y: 0.5 });
      yield 0.8;
      SFX('crate');
      yield* S.say('dara', ['What are you looking for? That was only wood.', 'क्या ढूँढ रहा है? लकड़ी ही थी।', 'काय शोधतोयस? लाकूडच होतं.'], {
        to: 'raghu',
        k: 'over',
        gap: 0.5,
      });
      M11.grip(r);
      M11.turned = 1;
      SFX('clank');
      r.look = undefined;
      yield* S.say('raghu', ['Not all of it.', 'सब नहीं।', 'सगळं नाही.'], { to: 'dara', k: 'close', gap: 0.9 });
      r.turn(d);
      n.walk(...W(-1.0, 37.4), { sp: 1.0 });
      yield* S.say(
        'dara',
        [
          'Bent. ... So was I, many times. It goes back.',
          'मुड़ गया। ... मैं भी मुड़ा हूँ, कई बार। सीधा हो जाता है।',
          'वाकलंय. ... मीही वाकलोय, पुष्कळदा. सरळ होतं.',
        ],
        { to: 'raghu', k: 'close', gap: 0.8 },
      );
    } else {
      r.look = sign;
      S.cut(S.wide(P(2.2, 1.0, 34.6), P(0, 2.0, 40), { p2: P(1.9, 1.0, 35.2), d: 8, fov: 40, see: [], name: 'a hand’s breadth' }));
      yield 2.8;
      b.walk(...W(-1.5, 35.3), { sp: 1.0 });
      m.walk(...W(-2.6, 34.6), { sp: 1.2 });
      d.walk(...W(1.42, 35.7), { sp: 0.9 });
      yield* S.say('bulbul', ['... Cut.', '... कट।', '... कट.'], { stay: 1, gap: 0.8 });
      yield* S.until(S.there(b), 6);
      b.turn(r);
      yield* S.say(
        'bulbul',
        [
          'Forty years I have sent men through walls. Not one of them ever stopped.',
          'चालीस साल से मर्दों को दीवारों में से निकाल रही हूँ। आज तक कोई रुका नहीं।',
          'चाळीस वर्षं मी पुरुषांना भिंतींतून पाठवतेय. आजवर एकही थांबला नाही.',
        ],
        { to: 'raghu', k: 'close', gap: 0.9 },
      );
      yield* S.say('raghu', ['People live here.', 'यहाँ लोग रहते हैं।', 'इथे माणसं राहतात.'], { to: 'bulbul', k: 'close', gap: 1.3 });
      yield* S.say('bulbul', ['Who wrote that?', 'ये किसने लिखा?', 'हे कोणी लिहिलं?'], { to: 'chintu', k: 'close', gap: 0.2 });
      yield* S.say('chintu', ['Nobody, madam.', 'किसी ने नहीं, मैडम।', 'कोणीच नाही, मॅडम.'], { to: 'bulbul', k: 'close', gap: 0.4 });
      b.g('point', { d: 1.8 });
      n.walk(...W(-0.4, 33.6), { sp: 1.0 });
      yield* S.say(
        'bulbul',
        ['Then write it down! That is the end! He stops!', 'तो लिखो! यही अंत है! वो रुक जाता है!', 'मग लिहा! हाच शेवट! तो थांबतो!'],
        { to: 'chintu', k: 'close', gap: 0.7 },
      );
      d.g('pat', { d: 1.8, at: () => inCar(v, 0.72, 0.98, -1.62), bend: 0.12 });
      yield* S.say('dara', ['With the eye.', 'नज़र से।', 'नजरेने.'], { to: 'raghu', k: 'over', gap: 1.0 });
      SFX('clank');
      r.put(...W(-1.5, 38.35), y + PI * 0.8);
      M11.grip(r);
      M11.turned = 1;
      r.look = undefined;
      S.cut(
        S.wide(P(1.95, 1.72, 39.25), P(-1.4, 1.25, 38.2), {
          p2: P(1.75, 1.7, 39.3),
          d: 6,
          fov: 34,
          see: [r],
          name: 'he takes it with him',
        }),
      );
      yield 1.2;
    }
    /* one more word with the man who keeps the list */
    if (c.wall === 'through') n.walk(...W(0.2, 40.2), { sp: 1.3 });
    else {
      m.walk(...W(-2.75, 34.9), { sp: 1.0 });
      n.walk([W(-0.9, 34.2), W(-2.05, 35.9), W(-2.15, 37.1)], { sp: 1.2 });
    }
    yield* S.until(S.there(n), 7);
    n.turn(r);
    r.turn(n);
    yield* S.say(
      'nandu',
      [
        'The sign is on my list. It has to go back to the store.',
        'बोर्ड मेरी लिस्ट में है। स्टोर में वापस जाना है।',
        'पाटी माझ्या यादीत आहे. स्टोअरमध्ये परत जायला हवी.',
      ],
      { to: 'raghu', k: 'over', gap: 0.5 },
    );
    yield* S.say('raghu', ['What does it cost to rent?', 'किराया कितना है?', 'भाडं किती?'], { to: 'nandu', k: 'close', gap: 0.3 });
    yield* S.say('nandu', ['Forty rupees a day. For how long?', 'चालीस रुपये रोज़। कब तक के लिए?', 'चाळीस रुपये रोज. किती दिवसांसाठी?'], {
      to: 'raghu',
      k: 'close',
      gap: 0.7,
    });
    yield* S.say('raghu', ['Until the street is back.', 'जब तक गली वापस न आ जाए।', 'गल्ली परत येईपर्यंत.'], {
      to: 'nandu',
      k: 'close',
      gap: 1.2,
    });
    n.look = P(0.1, 1.1, 37);
    yield* S.say('nandu', ['Until ... the street ... is back.', 'जब तक ... गली ... वापस न आए।', 'गल्ली ... परत ... येईपर्यंत.'], {
      to: 'raghu',
      k: 'over',
      gap: 1.2,
    });
  },
  end(S, c) {
    M11.turned = 0;
    c.holds = null;
    M11.sign = 'gone';
    M11.show(1, c.wall === 'through' ? 0 : 1);
    const [x, z] = M11.set(1.6, 33);
    placePlayer(x, z, m11Y(-PI / 2));
  },
};
/* the workbench, one lamp. A plate goes cold because somebody reads */
SCN.M11_home = {
  place(S, c) {
    S.sky({ h: 20.6, rain: 0 });
    M11.show(0);
    ACT2.sweep();
    if (c) M11.clearFolk(c);
    ACT2.stage({ sh1: 0 });
    M11.sign = 'bench';
    const q = GRJ.at('bench');
    S.go(q[0], q[2]);
    S.set(...GRJ.w(7.4, -5.6), 5);
    S.hero(q[0], q[2], q[3], q[1]).hold('R', 'cloth', 'low');
    S.cast('savita', ...GRJ.w(5.2, -8.6), GRJ.yaw + 0.9).hold('L', 'glass', 'low');
    S.side = -1;
  },
  *run(S) {
    const r = S.A.raghu,
      m = S.A.savita,
      p = (a, y, b) => GRJ.p(a, y, b),
      sign = p(8.62, 1.1, -5.9),
      lamp = [p(8.3, 2.1, -5.9), p(8.5, 1.05, -5.9), 1.9];
    r.look = sign;
    S.cut(
      S.wide(p(7.0, 1.55, -4.5), sign, { p2: p(7.25, 1.5, -4.75), d: 7, fov: 32, raw: 1, lamp, see: [], name: 'the lane on the bench' }),
    );
    yield 2.2;
    m.walk([GRJ.w(6.0, -7.4), GRJ.w(6.95, -6.75)], { sp: 0.75 });
    yield* S.until(S.there(m), 6);
    m.look = sign;
    m.turn({ x: sign[0], z: sign[2] });
    S.cut(S.close(m, sign, { lamp }));
    yield 2.4;
    r.look = m;
    yield* S.say('raghu', ['Aai. It was in a film.', 'आई। ये एक फ़िल्म में था।', 'आई. ही एका सिनेमात होती.'], {
      to: 'savita',
      k: 'over',
      mr: 1,
      gap: 1.3,
    });
    m.walk(...GRJ.w(7.8, -5.42), { sp: 0.6 });
    yield* S.until(S.there(m), 3);
    m.g('pat', { d: 2.6, at: () => p(8.5, 1.07, -5.72), bend: 0.1 });
    SFX('wipe');
    yield 1.5;
    yield* S.say(
      'savita',
      [
        'Your father stood under this. Three evenings. He said he was repairing the lamp.',
        'तेरे बाबा इसके नीचे खड़े रहते थे। तीन शामें। कहते थे, लैंप ठीक कर रहा हूँ।',
        'तुझे बाबा हिच्याखाली उभे राहायचे. तीन संध्याकाळी. म्हणायचे, दिवा दुरुस्त करतोय.',
      ],
      { to: 'raghu', k: 'close', mr: 1, gap: 0.8 },
    );
    yield* S.say('raghu', ['And was he?', 'और कर रहे थे?', 'आणि करत होते?'], { to: 'savita', k: 'close', mr: 1, gap: 0.9 });
    yield* S.say('savita', ['There was no lamp.', 'वहाँ कोई लैंप था ही नहीं।', 'तिथे दिवाच नव्हता.'], {
      to: 'raghu',
      k: 'close',
      mr: 1,
      gap: 1.6,
    });
    yield* S.say(
      'savita',
      [
        'On the fourth evening I came down and told him so. After that there was one.',
        'चौथी शाम मैं नीचे आई और बता दिया। उसके बाद से वहाँ एक लैंप था।',
        'चौथ्या संध्याकाळी मी खाली आले आणि सांगितलं. त्यानंतर तिथे एक दिवा होता.',
      ],
      { to: 'raghu', k: 'close', mr: 1, gap: 2.0 },
    );
    r.look = sign;
    yield* S.say('raghu', ['Where shall it hang?', 'कहाँ लगाऊँ?', 'कुठे लावू?'], { to: 'savita', k: 'close', mr: 1, gap: 0.6 });
    yield* S.say(
      'savita',
      [
        'Where one can read it. ... But first you eat. A street can wait that long.',
        'जहाँ पढ़ा जा सके। ... पर पहले खाना खा। गली इतना रुक सकती है।',
        'जिथे वाचता येईल. ... पण आधी जेव. गल्ली तेवढी थांबू शकते.',
      ],
      { to: 'raghu', k: 'over', mr: 1, gap: 2.2 },
    );
  },
  end(S) {
    if (S.A.raghu) S.A.raghu.hold('R', null);
    M11.sign = 'home';
    const [x, z] = GRJ.w(2.2, 1.9);
    placePlayer(x, z, GRJ.yaw + PI);
  },
};
for (const n of ['M11_open', 'M11_set', 'M11_sign', 'M11_wall', 'M11_home']) {
  SCN[n].again = () => {
    ACTI.keep();
    return (M11.c = { wall: CANON.picked('m11.wall') || 'stopped' });
  };
  SCN[n].tidy = () => {
    if (CINE.reel && CINE.reel.L.length && !CINE.reel.stop) return;
    M11.c = null;
    M11.show(0);
    M11.sign = 'home';
    ACT2.sweep();
    ACTI.clear();
  };
}

/* ============================================================ the day of filming ============================================================ */
/* a part of the day is put up: who stands where, what lies on the road, where the lens is. For a new try and for a saved game just the same */
M11.part = function (c, k, wall = 1) {
  const q = M11SET[k];
  M11.c = c;
  c.part = k;
  c.holds = null;
  M11.turned = 0;
  M11.sign = 'wall';
  M11.clapper = null;
  M11.strike(c);
  ACT2.sweep();
  M11.show(1, wall, k === 'four' ? 1 : 0);
  M11.folk(c, k);
  M11.cones = q.cones;
  M11.box = k === 'lunch' ? [0.02, 39.3] : null;
  M11.cam = q.cam ? [q.cam[0], q.cam[1], m11To(...q.cam)] : null;
};
/* everything that drives, walks or runs through the third take goes, and the two stalls */
M11.strike = c => {
  for (const v of [c.lorry, ...(c.comers || [])]) A1B.gone(v);
  for (const a of [c.lens, c.iceman, c.auto]) if (a && CINE.all.has(a)) a.leave();
  if (c.goats)
    for (const g of c.goats) {
      const i = ANM.fixed.indexOf(g);
      if (i >= 0) ANM.fixed.splice(i, 1);
    }
  c.lorry = c.comers = c.lens = c.iceman = c.auto = c.goats = c.ice = c.stalls = c.run = null;
};
/* whoever stands where he is about to drive jumps out of the way: a film crew has seen this before */
M11.aside = c => {
  const v = PL.on;
  if (!v || Math.abs(v.v) < 3.5) return;
  const s = Math.sin(v.yaw) * Math.sign(v.v),
    k = Math.cos(v.yaw) * Math.sign(v.v),
    far = v.S.hl + 1.2 + Math.abs(v.v) * 1.15,
    look = (p, go) => {
      const dx = p.x - v.x,
        dz = p.z - v.z,
        lx = dx * k - dz * s,
        lz = dx * s + dz * k;
      if (lz < -0.5 || lz > far || Math.abs(lx) > v.S.hw + 0.75) return;
      go(Math.sign(lx) || 1, v.S.hw + 1.5 - Math.abs(lx));
    };
  for (const p of c.crew || [])
    if (!p.aside && p.st !== 'down') look(p, (e, m) => (p.aside = { yaw: Math.atan2(k * e, -s * e), t: m / 3.8 }));
  for (const a of [...Object.values(c.who || {}), c.iceman, c.auto]) {
    if (!a || a.bed || !CINE.all.has(a) || (a.path && a.hop > GAME.t)) continue;
    look(a.p, (e, m) => {
      a.hop = GAME.t + 1.4;
      a.walk(a.p.x + k * e * m, a.p.z - s * e * m, { sp: 3.8 });
    });
  }
};
/* he waits at the line with the engine running */
M11.wait = () => {
  const v = PL.on,
    q = M11.pin;
  if (!v) return;
  if (!q || q.v !== v || GAME.t - q.t > 0.25) M11.pin = { v, x: v.x, z: v.z, yaw: v.yaw, t: GAME.t };
  else {
    q.t = GAME.t;
    v.x = q.x;
    v.z = q.z;
    v.yaw = q.yaw;
  }
  v.vx = v.vz = v.v = v.w = 0;
};
/* the clapper. L = [clapper l, a, its height, where the lens is l, a, height, angle of view]: the picture is seen through the film camera; without it he does it before the bonnet */
function* m11Clap(c, n, t, L) {
  const m = c.who.chintu,
    line = [`Scene ${n}, take ${t}!`, `सीन ${n}, टेक ${t}!`, `सीन ${n}, टेक ${t}!`];
  if (!L) {
    SUBS.show('chintu', line);
    let w = 0,
      done = 0;
    yield dt => {
      M11.wait();
      if ((w += dt) > 1.5 && !done) {
        done = 1;
        SFX('click');
        SFX('clank');
      }
      return w > 1.9;
    };
    return;
  }
  M11.slateNo = [n, t];
  if (ACT2.redraw) ACT2.redraw();
  const [l, a, h, L0, A0, h0, fov] = L,
    d = m11To(l, a, L0, A0),
    [bx, bz] = M11.at(l, a),
    yaw = m11Y(d),
    P = (x, y, z) => [bx + Math.cos(yaw) * x + Math.sin(yaw) * z, h + y, bz - Math.sin(yaw) * x + Math.cos(yaw) * z],
    back = m && [m.p.x, m.p.z, m.p.yaw],
    from = M11.at(L0, A0),
    w = (M11.clapper = { p: [bx, h, bz], yaw, shut: 0 });
  if (m) {
    const q = P(-0.1, 0, -0.4);
    m.path = null;
    m.hold('R', null);
    m.put(q[0], q[2], yaw);
    m.look = [from[0], h0, from[1]];
    /* the right hand under the board, the left one at the end of the stick */
    m.g('grip', {
      d: 99,
      in: 0.05,
      R: () => ({
        P: P(-0.15, -0.09, -0.004),
        n: [Math.cos(yaw), 0.1, -Math.sin(yaw)],
        f: [Math.sin(yaw) * 0.55, 0.8, Math.cos(yaw) * 0.55],
      }),
      L: () => ({ P: P(0.12, w.shut ? 0.128 : 0.165, -0.002), n: [0, -1, 0], f: [Math.sin(yaw) * 0.9, 0.15, Math.cos(yaw) * 0.9] }),
    });
  }
  MIS.view = () => [[from[0], h0, from[1]], P(0.18, 0.08, -2), fov];
  SUBS.show('chintu', line);
  let s = 0;
  yield dt => {
    M11.wait();
    s += dt;
    if (s > 1.75 && !w.shut) {
      w.shut = 1;
      SFX('click');
      SFX('clank');
    }
    return s > 2.35;
  };
  M11.clapper = null;
  MIS.view = null;
  CAM.snap = true;
  if (m) {
    m.drop('grip');
    m.put(...back);
    m.look = undefined;
  }
}
function* m11Action(c) {
  SUBS.show('bulbul', ['Action!', 'एक्शन!', 'ॲक्शन!']);
  let t = 0;
  yield dt => {
    if ((t += dt) < 0.35) M11.wait();
    return t > 0.35;
  };
  void c;
}
/* is he still in the picture at all? '' or what the objective says instead */
const m11Lost = v => (PL.on !== v ? 'Back to Rani  {enter}' : '');
/* everything back to the beginning, and once more */
const M11TAKES = ['', 'Take one', 'Take two', 'Take three', 'Take four', 'Take five'];
const m11Again = (c, n, f) => turnPage(f, M11TAKES[n], 'Everybody back');

/* ---------- take one: the cross ---------- */
function* m11Cross(c) {
  const v = GAME.taxi,
    [x, z] = M11.at(0, M11A.cross),
    say = (...L) => A1B.co(A1B.talk(...L));
  for (let n = 1; ; n++) {
    yield* m11Clap(c, 22, n, n === 1 ? [-7.25, 225.3, 1.34, -7, 227.0, 1.46, 24] : null);
    yield* m11Action(c);
    const m = marker(x, z, { icon: 'M', label: 'The cross', r: 1.2 });
    let top = 0,
      idle = 0,
      still = 0,
      t = 0,
      res = '',
      d = 0,
      told = 0,
      held = null,
      over = 0,
      shown = '';
    UI.setRoute(null);
    yield dt => {
      const lost = m11Lost(v),
        s = lost || 'Faster than 45 km/h, then stop with the nose on the cross';
      if (s !== shown) UI.obj((shown = s));
      if (!cabOk(v)) return (res = 'wreck');
      M11.aside(c);
      const [l, a] = M11.nose(v),
        k = m11Kmh(v);
      t += dt;
      d = a - M11A.cross;
      if (d > -110 && d < -4) top = Math.max(top, k);
      if (lost) return false;
      if (a < M11A.start + 8) {
        idle += dt;
        if (idle > 9 && !told && !UI.talking) {
          told = 1;
          SUBS.show('chintu', ['Brother, “action” means now.', 'भाई, “एक्शन” मतलब अभी।', 'भाऊ, “ॲक्शन” म्हणजे आत्ता.']);
        }
        if (a < 20 || (told && idle > 60)) return (res = 'short');
        return false;
      }
      if (Math.abs(l) > 7 || d > 34) return (res = 'long');
      /* what counts is where he comes to rest first: creeping on to the cross afterwards is not a stop */
      if (k < 4 && d > -70 && held === null) held = d;
      still = k < 2 && held !== null ? still + dt : 0;
      if (held !== null) d = Math.abs(d - held) < 0.6 ? d : held;
      if (still > 0.7 || (held !== null && (over += dt) > 2.5))
        return (res = d < -3.5 ? 'short' : d > 3.5 ? 'long' : top < 45 ? 'slow' : Math.abs(d) <= 1.2 ? 'spot' : 'near');
      return false;
    };
    unmark(m);
    UI.obj('');
    if (res === 'wreck') return 'Rani is out of the picture';
    const ok = res === 'spot' || res === 'near';
    if (n === 1) MIS.x.first = res === 'spot';
    MIS.x.off = +d.toFixed(2);
    const T = say(
      ...(res === 'spot'
        ? [
            [
              'dara',
              [
                'On the cross. I have seen that twice. Once it was me.',
                'क्रॉस के ऊपर। दो बार देखा है ये। एक बार मैं ही था।',
                'बरोबर फुलीवर. हे दोनदा पाहिलंय. एकदा मीच होतो.',
              ],
            ],
          ]
        : res === 'near'
          ? [
              [
                'dara',
                [
                  'A hand’s breadth. The audience sits further away than that.',
                  'एक बित्ता। दर्शक इससे दूर बैठते हैं।',
                  'एक वीत. प्रेक्षक याहून लांब बसतात.',
                ],
              ],
            ]
          : res === 'short'
            ? [
                [
                  'bulbul',
                  [
                    'He stops like somebody who is looking for a parking place! Again!',
                    'ऐसे रुकता है जैसे पार्किंग ढूँढ रहा हो! फिर से!',
                    'पार्किंग शोधतोय असा थांबतो! पुन्हा!',
                  ],
                ],
              ]
            : res === 'slow'
              ? [['bulbul', ['Faster! They have paid for their tickets!', 'तेज़! लोगों ने टिकट के पैसे दिए हैं!', 'वेगाने! लोकांनी तिकिटाचे पैसे दिलेत!']]]
              : [
                  [
                    'chintu',
                    [
                      'That was my foot! ... It was nearly my foot!',
                      'वो मेरा पैर था! ... लगभग मेरा पैर था!',
                      'तो माझा पाय होता! ... जवळजवळ माझा पाय होता!',
                    ],
                  ],
                ]),
      ...(!ok && n > 2
        ? [
            0.4,
            [
              'bulbul',
              [
                'We take the first one. Nobody looks at the road anyway.',
                'पहला वाला रख लेते हैं। सड़क की तरफ़ वैसे भी कोई नहीं देखता।',
                'पहिलाच घेऊ. रस्त्याकडे तसंही कोणी बघत नाही.',
              ],
            ],
          ]
        : []),
    );
    yield dt => {
      M11.wait();
      return T.step(dt);
    };
    if (ok || n > 2) return '';
    yield* m11Again(c, n + 1, () => {
      M11.part(c, 'one');
      M11.car(0, M11A.start);
    });
  }
}

/* ---------- take two: the stall of foam and the stall of vegetables ---------- */
M11.burst = (w, v) => {
  const [x, z] = M11.at(w.l, w.a),
    n = w.foam ? 1 : 0.8,
    f = Math.min(16, Math.abs(v.v)),
    s = Math.sin(v.yaw),
    k = Math.cos(v.yaw),
    put = (q, N, y0, y1, up) => {
      for (let i = 0; i < N; i++) {
        const l = (fxr() - 0.5) * 1.9,
          b = (fxr() - 0.5) * 0.8,
          o = l * 1.6 + (fxr() - 0.5) * 2.5,
          g = f * (0.35 + fxr() * 0.7);
        ACT2.fly(
          q,
          x + k * l + s * b,
          lerp(y0, y1, fxr()),
          z - s * l + k * b,
          s * g + k * o,
          up * (0.5 + fxr()),
          k * g - s * o,
          0.85 + fxr() * 0.3,
        );
      }
    };
  w.gone = 1;
  put('plank', 16 * n, 0.3, 2.0, 3.2);
  put('carton', 6 * n, 0.4, 0.9, 2.6);
  put('tomato', 22 * n, 0.9, 1.1, 4.4);
  put('onion', 15 * n, 0.9, 1.1, 4);
  put('greens', 15 * n, 0.9, 1.1, 3.6);
  SFX('smash');
  SFX('crate');
  CAM.shake = Math.min(1, (CAM.shake || 0) + 0.45);
  v.vx *= 0.86;
  v.vz *= 0.86;
};
function* m11Foam(c) {
  const v = GAME.taxi;
  for (let n = 1; ; n++) {
    /* which one it is changes with every take */
    const side = rng() < 0.5 ? 0 : 1,
      W = (c.stalls = [0, 1].map(i => ({ l: i ? -9.3 : 0, a: M11A.stalls, foam: i === side ? 1 : 0, gone: 0 }))),
      [real, foam] = [W.find(w => !w.foam), W.find(w => w.foam)],
      stand = (id, w) => {
        const l = w.l ? w.l - 3.3 : w.l + 3.3,
          [x, z] = M11.at(l, M11A.stalls - 1.2),
          y = m11Y(m11To(l, M11A.stalls - 1.2, 0, 300));
        if (c.who[id] && CINE.all.has(c.who[id])) c.who[id].put(x, z, y);
        else c.who[id] = standIn(id, x, z, y);
        return c.who[id];
      },
      lata = stand('lata', real),
      nandu = stand('nandu', foam);
    void nandu;
    yield* m11Clap(c, 23, n, n === 1 ? [-4.95, 406.9, 1.34, -4.7, 408.6, 1.46, 30] : null);
    if (n === 1) {
      const T = A1B.co(
        A1B.talk(
          [
            'chintu',
            [
              'Two stalls, brother. One is foam. Through that one!',
              'दो ठेले हैं, भाई। एक फ़ोम का। उसी में से!',
              'दोन टपऱ्या आहेत, भाऊ. एक फोमची. तिच्यातूनच!',
            ],
          ],
          ['raghu', ['And the other?', 'और दूसरा?', 'आणि दुसरी?'], { vo: 1 }],
          [
            'chintu',
            ['That is Lata tai. Where people stand, there she stands.', 'वो लता ताई हैं। जहाँ लोग, वहाँ वो।', 'ती लता ताई. जिथे माणसं, तिथे ती.'],
          ],
        ),
      );
      yield dt => {
        M11.wait();
        return T.step(dt);
      };
    }
    yield* m11Action(c);
    let res = '',
      shown = '',
      t = 0,
      wave = 0,
      hit = 0;
    yield dt => {
      const lost = m11Lost(v),
        s = lost || 'Drive through the stall of foam. Lata stands beside the real one';
      if (s !== shown) UI.obj((shown = s));
      if (!cabOk(v)) return (res = 'wreck');
      M11.aside(c);
      if (lost) return false;
      const [l, a] = M11.nose(v),
        k = m11Kmh(v);
      t += dt;
      /* she points out what is hers */
      if (a > 290 && (wave -= dt) < 0) {
        wave = 2.6;
        lata.look = [v.x, 1.2, v.z];
        lata.g('point', { d: 2 });
      }
      if (hit) return (hit += dt) > 1.5;
      for (const w of W)
        if (!w.gone && a > w.a - 0.55 && a < w.a + 3.4 && Math.abs(l - w.l) < 0.98 + v.S.hw * 0.86) {
          M11.burst(w, v);
          res = !w.foam ? 'real' : k < 26 ? 'slow' : 'foam';
          if (!w.foam) SND.horn3D && SND.horn3D(v);
          hit = 0.01;
          return false;
        }
      if (a > M11A.stalls + 9 || a < 215 || l > 9 || l < -17) return (res = 'round');
      return false;
    };
    UI.obj('');
    if (res === 'wreck') return 'Rani is out of the picture';
    const ok = res === 'foam',
      last = !ok && n > 2;
    let bill = 0;
    if (res === 'real') {
      bill = Math.min(300, PL.money);
      PL.money -= bill;
      if (bill) UI.toast('Lata’s vegetables go on your bill');
    }
    MIS.x.veg = (MIS.x.veg || 0) + (res === 'real' ? 1 : 0);
    const T = A1B.co(
      A1B.talk(
        ...(ok
          ? [
              ['bulbul', ['Beautiful! One can smell it!', 'क्या बात है! ख़ुशबू तक आ रही है!', 'सुंदर! वासही येतोय!']],
              ['lata', ['That is mine you smell.', 'वो मेरे ठेले की है।', 'तो माझ्या टपरीचा आहे.']],
            ]
          : res === 'real'
            ? [
                ['lata', ['Forty kilos, Rathod! Forty!', 'चालीस किलो, राठौड़! चालीस!', 'चाळीस किलो, राठोड! चाळीस!']],
                ['raghu', ['Write it down, Lata tai.', 'लिख लीजिए, लता ताई।', 'लिहून ठेवा, लता ताई.'], { vo: 1 }],
              ]
            : res === 'slow'
              ? [['bulbul', ['Faster! They have paid for their tickets!', 'तेज़! लोगों ने टिकट के पैसे दिए हैं!', 'वेगाने! लोकांनी तिकिटाचे पैसे दिलेत!']]]
              : [
                  [
                    'bulbul',
                    [
                      'He drives round it! Who drives round a stall in the last reel? Again!',
                      'बगल से निकल गया! आख़िरी रील में ठेले से कौन बचता है? फिर से!',
                      'बाजूने गेला! शेवटच्या रीळमध्ये टपरीला कोण वाचवतं? पुन्हा!',
                    ],
                  ],
                ]),
        ...(last
          ? [
              0.3,
              [
                'bulbul',
                [
                  'We take it as it is. In the cinema everybody is eating anyway.',
                  'जैसा है, रख लेते हैं। हॉल में वैसे भी सब खा रहे होते हैं।',
                  'जसं आहे तसं घेऊ. थिएटरमध्ये तसंही सगळे खात असतात.',
                ],
              ],
            ]
          : []),
      ),
    );
    yield dt => T.step(dt);
    if (ok || last) return '';
    yield* m11Again(c, n + 1, () => {
      M11.part(c, 'two');
      M11.car(0, M11A.two);
    });
  }
}

/* ---------- take three: a city comes into the picture ---------- */
/* a vehicle that follows a line: l and a on the avenue, dir = 1 south, -1 north */
const m11Set = (v, l, a, l1, dir, sp, dt, ax = 0) => {
  const [x, z] = M11.at(l, a),
    yaw = m11Y(m11To(l, a, l1, a + dir * 1.5)),
    w = dt > 0 ? wrapA(yaw - v.yaw) / dt : 0;
  v.x = x;
  v.z = z;
  v.yaw = yaw;
  v.v = sp;
  v.vx = Math.sin(yaw) * sp;
  v.vz = Math.cos(yaw) * sp;
  v.w = w;
  v.steer = clamp(w * 0.22, -0.5, 0.5);
  v.y = v.y0 = Math.max(0, groundAt(x, z, 0.5));
  v.spin += (sp / v.S.wr) * dt;
  v.brake = ax < -1.2 ? 1 : 0;
  bodyMotion(v, ax, clamp(w * sp, -4, 4), dt);
};
const m11Hump = u => (Math.abs(u) < 1 ? 0.5 + 0.5 * Math.cos(u * PI) : 0);
/* the line the lorry takes: round the cart with the ice on the one side, round the stopped auto on the other */
M11.line = (c, a) => -2.8 * (c.ice ? m11Hump((a - M11.of(c.ice.x, c.ice.z)[1]) / 17) : 0) + 2.7 * m11Hump((a - 166) / 18);
/* how fast it goes there. It waits for goats, not for people */
M11.pace = (c, a) => {
  let k =
    a > 395
      ? 9.5
      : a > 346
        ? 11.5
        : a > 300
          ? 8
          : a > 276
            ? 11
            : a > 190
              ? 11.5
              : a > 148
                ? 7.4
                : a > 98
                  ? 12
                  : Math.max(0, (a - 72) * 0.46);
  for (const g of c.goats || []) {
    const [l, b] = M11.of(g.x, g.z);
    if (Math.abs(l) < 2.9 && a - b > 0 && a - b < 17) k = Math.min(k, Math.max(0, (a - b - 5.2) * 0.8));
  }
  return k;
};
M11.goat = (c, dt) => {
  const R = c.run,
    v = PL.on;
  for (const g of c.goats || []) {
    if (!(R && R.a < g.when)) continue;
    const [l] = M11.of(g.x, g.z);
    if (l < -12.4 - g.k * 0.4) {
      g.st = 'idle';
      g.sp = 0;
      continue;
    }
    let sp = g.w,
      yaw = m11Y(-PI / 2) + 0.35 * Math.sin(g.t * 0.6 + g.k * 2);
    /* a car close by: goats do not stop, they hurry, and never to where one expects */
    if (v && Math.abs(v.v) > 2 && hyp(v.x - g.x, v.z - g.z) < 7) {
      sp = 3.4;
      yaw = m11Y(-PI / 2) + (g.k & 1 ? 0.5 : -0.5);
    }
    g.st = 'walk';
    g.sp = damp(g.sp, sp, 5, dt);
    g.yaw = dampA(g.yaw, yaw, 4, dt);
    g.x += Math.sin(g.yaw) * g.sp * dt;
    g.z += Math.cos(g.yaw) * g.sp * dt;
    g.y = damp(g.y, Math.max(0, groundAt(g.x, g.z, g.y + 0.3)), 12, dt);
  }
};
/* the whole of it is put up: the lorry with the lens, the cart, the goats, an auto that has lost its way, a bus, a scooter, a car */
M11.city = function (c) {
  const go = (type, l, a, dir, o, mind) => {
      const [x, z] = M11.at(l, a),
        v = newVeh(
          type,
          x,
          z,
          m11Y(dir > 0 ? 0 : PI),
          Object.assign({ ai: 'rocky', keep: true, noEnter: true, prop: 1, driver: srgb('#c9c2b0'), lights: 0 }, o),
        );
      v.y = v.y0 = Math.max(0, groundAt(x, z, 0.5));
      v.mind = mind(v);
      VEHS.push(v);
      return v;
    },
    comer = (l, a, when, sp, stop) => v => {
      let s = 0,
        b = a;
      return (_, dt) => {
        const R = c.run,
          on = R && R.a < when,
          w = !on ? 0 : stop ? clamp((stop - b) * 0.55, 0, sp) : b > 466 ? 0 : sp,
          was = s;
        s = damp(s, w, 1.3, dt);
        b += s * dt;
        m11Set(v, l(b), b, l(b + 1.5), 1, s, dt, dt > 0 ? (s - was) / dt : 0);
        if (on && !v.said && R.a - b < 26) {
          v.said = 1;
          SND.horn3D && SND.horn3D(v);
        }
      };
    };
  const R = (c.run = { a: M11A.three - 12, sp: 0, go: 0, t: 0, L: [], pic: 0, near: 0, far: 0 });
  c.lorry = go('mini', 0, R.a, -1, { driver: srgb('#7a8a5a') }, v => (_, dt) => {
    const want = R.go ? M11.pace(c, R.a) : 0,
      was = R.sp;
    R.sp = damp(R.sp, want, want < R.sp ? 2.4 : 0.95, dt);
    if (want < 0.05 && R.sp < 0.3) R.sp = 0;
    R.a -= R.sp * dt;
    m11Set(v, M11.line(c, R.a), R.a, M11.line(c, R.a - 1.5), -1, R.sp, dt, dt > 0 ? (R.sp - was) / dt : 0);
  });
  /* she stands beside the lens, he behind it, both look back */
  const b = c.who.bulbul || (c.who.bulbul = standIn('bulbul', c.lorry.x, c.lorry.z, 0)),
    m = c.who.chintu || (c.who.chintu = standIn('chintu', c.lorry.x, c.lorry.z, 0));
  c.lens = standIn('lensman', c.lorry.x, c.lorry.z, 0);
  ACT2.aboard(b, c.lorry, -0.48, M11.bed - 0.01, -0.62, PI - 0.15);
  ACT2.aboard(c.lens, c.lorry, 0.14, M11.bed - 0.01, -0.62, PI);
  ACT2.aboard(m, c.lorry, 0.42, M11.bed - 0.01, 0.12, PI + 0.3);
  b.hold('R', 'mega', 'chest');
  c.lens.look = m.look = b.look = 'me';
  /* the ice */
  const [ix, iz] = M11.at(3.0, 351);
  c.iceman = standIn('barfwala', ix, iz, m11Y(PI));
  c.iceman.look = undefined;
  c.ice = { x: ix, z: iz, yaw: m11Y(PI) };
  /* the goats come over the green from the east */
  c.goats = Array.from({ length: 6 }, (_, k) => {
    const [x, z] = M11.at(7.4 + (k % 3) * 1.5, 256 + k * 1.7);
    return {
      k: 'goat',
      nr: k,
      x,
      z,
      y: CURB,
      yaw: m11Y(-PI / 2),
      st: 'idle',
      t: k * 1.7,
      sp: 0,
      sc: 0.84 + (k % 4) * 0.045,
      des: (k % 3) * 0.3,
      tint: [
        [1, 1, 1],
        [0.55, 0.5, 0.48],
        [1.25, 1.2, 1.12],
      ][k % 3],
      snd: 4 + k * 2,
      fixed: true,
      w: 1.45 + (k % 3) * 0.16,
      when: 322,
    };
  });
  for (const g of c.goats) ANM.fixed.push(g);
  c.comers = [
    go('auto', -2.3, 166, -1, { ai: 'parked', noEnter: true }, () => null),
    go(
      'bus',
      -1.2,
      6,
      1,
      {},
      comer(a => lerp(-1.2, -7.6, smooth(12, 62, a)), 6, 216, 9.5, 186),
    ),
    go(
      'hatch',
      -1.2,
      -9,
      1,
      {},
      comer(a => lerp(-1.2, -7.4, smooth(12, 62, a)), -9, 208, 9, 172),
    ),
    go(
      'scooter',
      -2.9,
      34,
      1,
      {},
      comer(() => -3.0, 34, 300, 11.5),
    ),
  ];
  c.comers[0].yaw = m11Y(PI) + 0.42;
  const [ux, uz] = M11.at(-0.7, 163.6);
  c.auto = standIn('autowala', ux, uz, m11Y(0.4));
};
M11.cityStep = (c, dt) => {
  const R = c.run,
    i = c.iceman,
    v = PL.on;
  /* the cart goes where its man goes */
  if (i && c.ice) {
    if (!i.path && R.go && M11.of(i.p.x, i.p.z)[1] > 200) i.walk(...M11.at(3.0, 190), { sp: 1.15 });
    const y = i.p.yaw;
    c.ice.yaw = dampA(c.ice.yaw, y, 4, dt);
    c.ice.x = i.p.x - Math.sin(c.ice.yaw) * 2.05;
    c.ice.z = i.p.z - Math.cos(c.ice.yaw) * 2.05;
  }
  M11.goat(c, dt);
  R.t += R.go ? dt : 0;
  const l0 = M11.line(c, R.a);
  if (!R.L.length || R.L[R.L.length - 1][0] - R.a > 0.8) R.L.push([R.a, l0]);
  if (!v || !R.go) return (R.st = 'in');
  /* how he looks to the lens: so and so far behind it, so and so far beside its track */
  const [l, a] = M11.nose(v),
    d = a - (R.a + c.lorry.S.hl);
  let side = Math.abs(l - l0);
  for (const q of R.L) if (Math.abs(q[0] - a) < 1.2) side = Math.min(side, Math.abs(l - q[1]));
  R.d = d;
  return (R.st = d > 15.5 ? 'far' : d < 2.6 ? 'near' : side > 2.7 ? 'side' : 'in');
};
const M11WORD = {
  in: ['In the picture', 'फ़्रेम में', 'फ्रेममध्ये'],
  far: ['Too far away', 'बहुत दूर', 'फार लांब'],
  near: ['Too close', 'बहुत पास', 'फार जवळ'],
  side: ['Too far to the side', 'बगल में निकल गए', 'बाजूला गेलात'],
};
function* m11City(c) {
  const v = GAME.taxi;
  for (let n = 1; ; n++) {
    M11.city(c);
    const R = c.run;
    /* a moment for everybody to take their places on the lorry */
    let t0 = 0;
    yield dt => {
      M11.wait();
      M11.cityStep(c, dt);
      return (t0 += dt) > 0.5;
    };
    {
      const m = c.who.chintu;
      m.bed = null;
      m.p.brain = idleBrain;
      const C = A1B.co(m11Clap(c, 24, n, n === 1 ? [0.3, 431.7, 1.34, 0.12, 429.7, 1.62, 34] : null));
      yield dt => {
        M11.cityStep(c, dt);
        return C.step(dt);
      };
      ACT2.aboard(m, c.lorry, 0.42, M11.bed - 0.01, 0.12, PI + 0.3);
    }
    SUBS.show('bulbul', [
      'Action! Stay behind us, my boy! Not too near, not too far! Like a son!',
      'एक्शन! हमारे पीछे रहो, बेटा! न बहुत पास, न बहुत दूर! बेटों की तरह!',
      'ॲक्शन! आमच्या मागे राहा, बाळा! फार जवळ नको, फार लांब नको! मुलासारखं!',
    ]);
    R.go = 1;
    let shown = '',
      bad = '',
      out = 0,
      gone = 0,
      scold = 0;
    const talk = talker([
      [
        () => R.a < 402,
        [
          [
            'chintu',
            [
              'Madam, somebody has moved the barrier! That is real traffic!',
              'मैडम, किसी ने बैरियर हटा दिया! ये असली ट्रैफ़िक है!',
              'मॅडम, कोणीतरी बॅरियर हटवलं! हे खरं ट्रॅफिक आहे!',
            ],
            0.2,
          ],
          ['bulbul', ['Real? Keep it in!', 'असली? रहने दो!', 'खरं? राहू दे!'], 0.4],
        ],
      ],
      [
        () => R.a < 338,
        [
          ['bulbul', ['Ice! In this heat! What does it mean?', 'बर्फ़! इस गर्मी में! इसका मतलब क्या है?', 'बर्फ! या उन्हात! याचा अर्थ काय?'], 0.1],
          ['chintu', ['It means ice, madam!', 'मतलब बर्फ़, मैडम!', 'अर्थ बर्फ, मॅडम!'], 0.4],
        ],
      ],
      [
        () => R.a < 281,
        [
          [
            'bulbul',
            ['Goats! At last somebody who can act!', 'बकरियाँ! आख़िर कोई तो है जो एक्टिंग कर सकता है!', 'शेळ्या! शेवटी कोणीतरी आहे ज्याला अभिनय येतो!'],
            0.6,
          ],
        ],
      ],
      [
        () => R.a < 184,
        [
          ['autowala', ['Is this the way to Grant Road?', 'ग्रांट रोड यही जाता है क्या?', 'ग्रँट रोड हाच का?'], 0.1],
          ['bulbul', ['What a line! Who wrote that?', 'क्या डायलॉग है! किसने लिखा?', 'काय डायलॉग आहे! कोणी लिहिला?'], 0.4],
        ],
      ],
      [
        () => R.a < 132,
        [
          ['chintu', ['Madam, nobody has ordered a bus!', 'मैडम, बस तो हमने मँगवाई ही नहीं!', 'मॅडम, बस आपण मागवलीच नव्हती!'], 0.1],
          ['bulbul', ['Then it is free of charge! Keep it in!', 'तो मुफ़्त की है! रहने दो!', 'मग ती फुकट आहे! राहू दे!'], 0.4],
        ],
      ],
    ]);
    yield dt => {
      const lost = m11Lost(v),
        s = lost || 'Follow the camera lorry and stay in the picture';
      if (s !== shown) UI.obj((shown = s));
      if (!cabOk(v)) return (bad = 'Rani is out of the picture');
      M11.aside(c);
      const st = M11.cityStep(c, dt),
        T = Math.max(R.t, 0.01);
      if (R.a < 424 && R.a > 74) {
        R.all = (R.all || 0) + dt;
        if (st === 'in' && !lost) R.pic += dt;
      }
      const k = R.all > 1 ? R.pic / R.all : 1;
      MIS.bar([k, M11WORD[lost ? 'far' : st]]);
      out = st === 'in' ? 0 : out + dt;
      gone = lost || R.d > 60 ? gone + dt : 0;
      if (out > 1.6 && scold < 2 && !UI.talking && T > 5 && GAME.t > (c.scold || 0)) {
        scold++;
        c.scold = GAME.t + 9;
        SUBS.show(
          'bulbul',
          st === 'near'
            ? ['He is in my lap!', 'ये तो मेरी गोद में आ गया!', 'हा तर माझ्या मांडीवर आला!']
            : [
                'I cannot see him! ... I cannot see anybody, but him less!',
                'वो दिख नहीं रहा! ... दिखता तो कोई नहीं, पर वो और भी कम!',
                'तो दिसत नाहीये! ... तसा कोणीच दिसत नाही, पण तो जरा जास्तच!',
              ],
        );
      } else talk(dt);
      return gone > 7 || (R.a < 76 && R.sp < 0.9);
    };
    MIS.bar();
    UI.obj('');
    if (bad) return bad;
    const k = R.pic / Math.max(1, R.all || 1),
      ok = k >= 0.65 && gone < 7,
      last = !ok && n > 2;
    if (!MIS.x.pic || k > MIS.x.pic) MIS.x.pic = +k.toFixed(3);
    const T = A1B.co(
      ok || last
        ? A1B.talk(
            [
              'bulbul',
              [
                'Cut! That is how a city looks! Nobody could have arranged that!',
                'कट! शहर ऐसा ही दिखता है! इसे कोई सजा नहीं सकता था!',
                'कट! शहर असंच दिसतं! हे कोणी रचू शकलं नसतं!',
              ],
            ],
            0.3,
          )
        : A1B.talk(
            ['bulbul', ['Again! Everybody back! The goats as well!', 'फिर से! सब वापस! बकरियाँ भी!', 'पुन्हा! सगळे मागे! शेळ्यासुद्धा!']],
            0.2,
          ),
    );
    yield dt => {
      M11.cityStep(c, dt);
      M11.aside(c);
      return T.step(dt);
    };
    if (ok || last) return '';
    yield* m11Again(c, n + 1, () => {
      M11.part(c, 'three');
      M11.car(0, M11A.three, PI);
    });
  }
}

/* ---------- lunch: a lane that is old on one side ---------- */
const M11LOOK = [
  /* what, where he stands (x, z of the lane), lens from, lens to, angle, the words on the prompt */
  ['door', [2.35, 20.2], [1.9, 1.5, 19.7], [4.7, 1.02, 20.35], 40, 'Look behind the door'],
  ['wall', [4.9, 1.0], [7.2, 1.7, -1.6], [3.7, 2.5, 11.5], 46, 'Look behind the houses'],
  ['names', [-2.3, 29.7], [-1.75, 1.62, 29.4], [-3.32, 1.62, 29.75], 34, 'Look at the letterboxes'],
];
const M11SAYS = {
  door: [
    ['spotboy', ['Shut the door! There is a draught!', 'दरवाज़ा बंद करो! हवा आती है!', 'दार लावा! वारा येतोय!'], 0.4],
    [
      'raghu',
      [
        'Behind the door there is a man with his lunch. And behind him the maidan.',
        'दरवाज़े के पीछे एक आदमी खाना खा रहा है। और उसके पीछे मैदान।',
        'दारामागे एक माणूस जेवतोय. आणि त्याच्यामागे मैदान.',
      ],
      0.3,
    ],
  ],
  wall: [
    [
      'raghu',
      [
        'Plywood. ... From the front I would pay rent for it.',
        'प्लाईवुड। ... सामने से देखो तो किराया देने का मन करे।',
        'प्लायवूड. ... समोरून पाहिलं तर भाडं द्यावंसं वाटतं.',
      ],
      0.3,
    ],
  ],
  names: [
    [
      'raghu',
      [
        'Fourteen letterboxes. Lobo. Pednekar. ... These were not made for a film.',
        'चौदह लेटरबॉक्स। लोबो। पेडणेकर। ... ये फ़िल्म के लिए नहीं बने।',
        'चौदा पत्रपेट्या. लोबो. पेडणेकर. ... या सिनेमासाठी बनवलेल्या नाहीत.',
      ],
      0.3,
    ],
  ],
};
function* m11Lunch(c) {
  const x = MIS.x,
    end = M11.set(0, 38.2),
    M = marker(...M11.set(0, 2.5), { icon: 'M', label: 'The lane', r: 1.6 });
  x.saw = x.saw || [];
  let pick = null,
    shown = '',
    t = 0,
    inside = 0;
  MIS.acts = [
    () => {
      if (hyp(PL.x - end[0], PL.z - end[1]) < 1.9 && !PL.on) return { txt: 'Look at the sign', fn: () => (pick = 'sign') };
      const q = !PL.on && M11LOOK.find(q => !x.saw.includes(q[0]) && hyp(PL.x - M11.set(...q[1])[0], PL.z - M11.set(...q[1])[1]) < 1.7);
      return q ? { txt: q[5], fn: () => (pick = q[0]) } : null;
    },
  ];
  /* Dara sends him there */
  const T = A1B.co(
    A1B.talk(0.8, [
      'dara',
      [
        'Lunch. Go and look at the lane they have built. It took them nine days.',
        'खाने की छुट्टी। जा, देख आ, कैसी गली बनाई है। नौ दिन लगे।',
        'जेवणाची सुट्टी. जा, बघून ये, कशी गल्ली बांधलीय. नऊ दिवस लागले.',
      ],
    ]),
  );
  for (;;) {
    yield dt => {
      t += dt;
      T.step(dt);
      const [px, pz] = (() => {
        const [l, a] = M11.of(PL.x, PL.z);
        return [M11A.mouth[1] - a, l - M11A.mouth[0]];
      })();
      if (Math.abs(px) < 3.4 && pz > 0) inside += dt;
      /* from the moment he is in the lane the mark hangs at its end */
      const [mx, mz] = inside > 0 ? end : M11.set(0, 2.5);
      M.x = mx;
      M.z = mz;
      M.label = inside > 0 ? 'The sign' : 'The lane';
      const s = PL.on
        ? 'Look round the lane on foot  {enter}'
        : inside > 0
          ? 'Look round the lane, and at the sign at its end  {act}  ·  ' + x.saw.length + ' / 3'
          : 'Go and look at the lane they have built';
      if (s !== shown) UI.obj((shown = s));
      return pick;
    };
    const k = pick,
      q = M11LOOK.find(o => o[0] === k);
    pick = null;
    if (k === 'sign') break;
    x.saw.push(k);
    if (UI.talking) yield () => !UI.talking;
    const P = ([a, h, b]) => atH(M11.set(a, b), CURB + h),
      [sx, sz] = M11.set(...q[1]);
    if (k === 'door' && c.eater) c.eater.look = P([1.9, 1.5, 19.7]);
    SFX(k === 'door' ? 'creak' : 'steps');
    A1B.stay('idle', PL.x, PL.y, PL.z, Math.atan2(P(q[3])[0] - sx, P(q[3])[2] - sz));
    MIS.view = () => [P(q[2]), P(q[3]), q[4]];
    const W = A1B.co(A1B.talk(0.7, ...M11SAYS[k].flatMap(l => [[l[0], l[1], l[0] === 'raghu' ? { vo: 1 } : {}], l[2]]), 0.5));
    yield dt => W.step(dt);
    A1B.up();
    shown = '';
  }
  MIS.acts = null;
  unmark(M);
  UI.obj('');
  return '';
}

/* ---------- take four: the wall ---------- */
M11.crash = (sp, lying) => {
  const n = [m11Y(PI / 2), 0],
    s = Math.sin(n[0]),
    k = Math.cos(n[0]),
    put = (q, N) => {
      for (let i = 0; i < N; i++) {
        const u = (fxr() - 0.5) * 4.4,
          y = 0.2 + fxr() * 3.0,
          [x, z] = M11.set(u, M11A.len + (lying ? 0.7 + fxr() * 11 : fxr() * 0.4)),
          o = u * 1.1 + (fxr() - 0.5) * 3,
          g = sp * (0.3 + fxr() * 0.85) * (1 - Math.abs(u) * 0.16);
        ACT2.fly(
          q,
          x,
          CURB + (lying ? 0.05 : y),
          z,
          lying ? 0 : s * g + k * o,
          lying ? 0 : 1.2 + fxr() * 4.5,
          lying ? 0 : k * g - s * o,
          0.8 + fxr() * 0.6,
        );
        if (lying) {
          const b = ACT2.bits.L[ACT2.bits.L.length - 1];
          if (b) {
            b.y = CURB + b.r + (q === 'carton' ? 0 : fxr() * 0.05);
            b.a = b.c = 0;
            b.still = 1;
          }
        }
      }
    };
  put('plank', 58);
  put('chip', 54);
  put('carton', 24);
};
function* m11Wall(c) {
  const v = GAME.taxi;
  for (let n = 1; ; n++) {
    yield* m11Clap(c, 25, n, null);
    {
      const T = A1B.co(
        A1B.talk([
          'bulbul',
          [
            'The end of the lane! Full speed, through the wall, out into the light! It is only wood! ... Action!',
            'गली का अंत! पूरी रफ़्तार, दीवार के पार, रोशनी में! लकड़ी ही तो है! ... एक्शन!',
            'गल्लीचा शेवट! पूर्ण वेग, भिंतीतून, उजेडात! लाकूडच तर आहे! ... ॲक्शन!',
          ],
        ]),
      );
      yield dt => {
        M11.wait();
        return T.step(dt);
      };
    }
    let shown = '',
      res = '',
      idle = 0,
      still = 0,
      told = 0,
      over = 0;
    yield dt => {
      const lost = m11Lost(v),
        s = lost || 'Into the lane: through the wall at its end, or stop before it';
      if (s !== shown) UI.obj((shown = s));
      if (over) return (over += dt) > 1.15;
      if (!cabOk(v)) return (res = 'wreck');
      M11.aside(c);
      if (lost) return false;
      const [x, z] = M11.deep(v),
        k = m11Kmh(v);
      if (z > M11A.len - 0.05 && z < M11A.len + 4 && Math.abs(x) < 3.4) {
        /* wood is wood: it does not hold a car, however slowly it comes */
        res = 'through';
        M11.show(1, 0, 1);
        M11.sign = 'down';
        c.wall = 'through';
        M11.crash(Math.max(5, Math.abs(v.v)));
        SFX('smash');
        SFX('thud');
        CAM.shake = 1;
        v.vx *= 0.8;
        v.vz *= 0.8;
        over = 0.01;
        return false;
      }
      if (z < 3) idle += dt;
      still = k < 1.5 ? still + dt : 0;
      if (idle > 10 && !told && !UI.talking) {
        told = 1;
        SUBS.show('chintu', ['Brother? ... She has said “action”.', 'भाई? ... वो “एक्शन” बोल चुकी हैं।', 'भाऊ? ... त्यांनी “ॲक्शन” म्हटलंय.']);
      } else if (idle > 24 && told === 1 && !UI.talking) {
        told = 2;
        SUBS.show('bulbul', ['He is thinking! Keep it in!', 'सोच रहा है! रहने दो!', 'विचार करतोय! राहू दे!']);
      }
      if (z > 3 && z < 21 && still > 2.4 && told < 3 && !UI.talking) {
        told = 3;
        SUBS.show('dara', [
          'Closer, beta. Whoever stops has to mean it.',
          'और पास, बेटा। रुकना है तो दिल से रुको।',
          'अजून जवळ, पोरा. थांबायचं तर मनापासून.',
        ]);
      }
      if (z > 21 && still > 1.3) return (res = 'stopped');
      const [l, a] = M11.of(v.x, v.z);
      if (z > M11A.len + 6 || l < -24 || a < -20 || a > 90) return (res = 'away');
      return false;
    };
    UI.obj('');
    if (res === 'wreck') return 'Rani is out of the picture';
    if (res !== 'away') {
      c.wall = res;
      MIS.x.wall = res;
      return '';
    }
    yield* m11Again(c, n + 1, () => {
      M11.part(c, 'four');
      M11.car(-10.5, M11A.mouth[1], PI / 2);
    });
  }
}

/* ============================================================ the mission ============================================================ */
/* what is known afterwards, and the paper on the board: two photographs of the sign, the front and the back, printed on one sheet */
HOOK.load.push(() => {
  if (!CANON.PROOF.sign)
    CANON.PROOF.sign = {
      m: 'M11',
      n: ['The sign of Chandan Lane', 'चंदन गली का बोर्ड', 'चंदन गल्लीची पाटी'],
      t: [
        'White on blue: Chandan Lane. On its back: Ward C, 1928, number 114. Nobody numbers a street that does not exist.',
        'नीले पर सफ़ेद: चंदन गली। पीछे: वार्ड सी, 1928, नंबर 114। जो गली थी ही नहीं, उसे कोई नंबर नहीं देता।',
        'निळ्यावर पांढरं: चंदन गल्ली. मागे: वॉर्ड सी, 1928, क्रमांक 114. जी गल्लीच नाही, तिला कोणी क्रमांक देत नाही.',
      ],
      src: ['set', 'savita', 'star'],
    };
  if (typeof CASEBOARD === 'undefined') return;
  const { photo, put, write, F, INK } = CASEBOARD.pen;
  CASEBOARD.card({
    id: 'sign',
    act: 2,
    at: [330, 300],
    s: [250, 268],
    r: -2.4,
    fix: 'nail',
    ev: 'sign',
    when: (d, k) => k('sign'),
    n: ['The sign of Chandan Lane', 'चंदन गली का बोर्ड', 'चंदन गल्लीची पाटी'],
    t: [
      'Rented for forty rupees a day, until the street is back. The chip at the corner is mine.',
      'चालीस रुपये रोज़ पर किराये पर, जब तक गली वापस न आ जाए। कोने का निशान मेरा है।',
      'चाळीस रुपये रोजाने भाड्याने, गल्ली परत येईपर्यंत. कोपऱ्यातला टवका माझा आहे.',
    ],
    face(g, w, h, R, i) {
      const im = ACT2.tex && ACT2.tex.image;
      photo(g, w, h, R, (g, w, h) => {
        g.fillStyle = '#cbb891';
        g.fillRect(0, 0, w, h);
        g.fillStyle = '#8a7a5c';
        g.fillRect(0, h * 0.5 - 1.5, w, 3);
        [
          ['sign', 0.26, -0.03],
          ['back', 0.75, 0.02],
        ].forEach(([k, y, a]) => {
          const [X, Y, W, H] = ACT2.cell[k],
            b = w * 0.86,
            t = (b * H) / W;
          g.save();
          g.translate(w / 2, h * y);
          g.rotate(a);
          g.fillStyle = 'rgba(0,0,0,.35)';
          g.fillRect(-b / 2 + 3, -t / 2 + 5, b, t);
          if (im) g.drawImage(im, X, Y, W, H, -b / 2, -t / 2, b, t);
          else {
            g.fillStyle = k === 'sign' ? '#173f86' : '#4b3226';
            g.fillRect(-b / 2, -t / 2, b, t);
            put(g, k === 'sign' ? 'CHANDAN LANE' : 'WARD C  No. 114  1928', 0, 6, F.sans(16, 700), '#f2f3ec', 'center', b - 14);
          }
          g.restore();
        });
      });
      write(g, ['₹ 40 a day', '₹ 40 रोज़', '₹ 40 रोज'][i] || '₹ 40 a day', 22, h - 20, w - 60, 20, F.hand(21, 1), INK.red, { seed: 4 });
    },
  });
});

campaign({
  id: 'M11',
  title: 'Lights, Camera, Traffic',
  dev: 'लाईट्स, कॅमेरा, ट्रॅफिक',
  act: 'Act II',
  brief: 'A film, a road that nobody needs on a Saturday, and a wall at the end.',
  at: () => GRJ.xz('bay'),
  medal: ['Stop on the cross at the first take', () => !!MIS.x.first],
  medal2: ['Stay in the picture for nine tenths of the third take', () => (MIS.x.pic || 0) >= 0.9],
  films: ['M11_open', 'M11_set', 'M11_sign', 'M11_wall', 'M11_home'],
  faces: ['chintu', 'rustom', 'savita', 'lata'],
  told: [
    'A film needed an old lane and had bought one by weight: doors, letterboxes, and the blue sign of Chandan Lane. He was to drive through it. Now he rents it, until the street is back.',
    'एक फ़िल्म को पुरानी गली चाहिए थी, और उसने तौल के ख़रीद ली: दरवाज़े, लेटरबॉक्स, और चंदन गली का नीला बोर्ड। अर्जुन को उसी में से गाड़ी निकालनी थी। अब बोर्ड उसके पास किराये पर है, जब तक गली वापस न आ जाए।',
    'एका सिनेमाला जुनी गल्ली हवी होती, आणि त्यांनी ती वजनावर विकत घेतली: दारं, पत्रपेट्या, आणि चंदन गल्लीची निळी पाटी. अर्जुनला तिच्यातूनच गाडी न्यायची होती. आता ती पाटी त्याच्याकडे भाड्याने आहे, गल्ली परत येईपर्यंत.',
  ],
  *run() {
    const k = MIS.take(),
      c = (M11.c = {}),
      first = MIS.i === GAME.mission && !JOBS.done.has('Lights, Camera, Traffic'),
      A = M11A;
    MIS.quiet();
    ACTI.run = true;
    ACTI.won = false;
    if (!first) ACTI.keep();
    CANON.day(Math.max(13, CANON.day()));
    ACT2.stage();
    ACT2.weekend(1);
    M11.road();
    ACT2.empty([M11.S, M11.N].filter(Boolean), (x, z) => {
      const [l, a] = M11.of(x, z);
      return l > -15.5 && l < 6.5 && a > -7 && a < 478;
    });
    let bad = '';
    /* ---------- a man, a taxi, a Saturday ---------- */
    if (k < 1) {
      ACTI.sky(0, 10.05);
      yield* film('M11_open', c);
      MIS.cp(1);
    }
    if (k < 2) {
      ACTI.sky(0, 10.2);
      M11.show(1);
      const v = ensureTaxi(),
        m = (c.who = { chintu: standIn('chintu', v.x, v.z, 0) }).chintu;
      m.ride(v, 'l');
      const M = marker(...M11.at(0, 42), { icon: 'M', label: 'The film', r: 4 });
      UI.setRoute(M);
      let run = 0,
        shown = '';
      const talk = talker([
        [
          () => run > 90,
          [
            [
              'chintu',
              [
                'It is called “The Last Fare”. A driver who only carries people who do not want to arrive.',
                'नाम है “आख़िरी सवारी”। एक ड्राइवर, जो सिर्फ़ उन्हें बिठाता है जो पहुँचना नहीं चाहते।',
                'नाव आहे “शेवटची सवारी”. एक ड्रायव्हर, जो फक्त अशांनाच घेतो, ज्यांना पोचायचंच नाही.',
              ],
              0.5,
            ],
            ['raghu', ['And then?', 'और फिर?', 'आणि मग?'], 0.4],
            ['chintu', ['In the interval he explodes.', 'इंटरवल में वो फट जाता है।', 'इंटरव्हलला तो फुटतो.'], 0.7],
            ['raghu', ['Why?', 'क्यों?', 'का?'], 0.4],
            ['chintu', ['It is in the contract.', 'कॉन्ट्रैक्ट में लिखा है।', 'करारात आहे.'], 1],
          ],
        ],
        [
          () => run > 800,
          [
            ['raghu', ['And what do you do there?', 'और तू वहाँ क्या करता है?', 'आणि तू तिथे काय करतोस?'], 0.4],
            [
              'chintu',
              [
                'I hold the clapper. Six years. My hand is in forty-one films. My mother knows it every time.',
                'क्लैप पकड़ता हूँ। छह साल से। मेरा हाथ इकतालीस फ़िल्मों में है। माँ हर बार पहचान लेती है।',
                'क्लॅप धरतो. सहा वर्षं. माझा हात एक्केचाळीस सिनेमांत आहे. आई दर वेळी ओळखते.',
              ],
              0.5,
            ],
            ['raghu', ['And the rest of you?', 'और बाक़ी का तू?', 'आणि बाकीचा तू?'], 0.8],
            [
              'chintu',
              [
                'The rest of me is out of the picture. ... Somebody has to be.',
                'बाक़ी का मैं फ़्रेम के बाहर हूँ। ... किसी को तो होना पड़ता है।',
                'बाकीचा मी फ्रेमच्या बाहेर. ... कोणीतरी असावंच लागतं.',
              ],
              1,
            ],
          ],
        ],
      ]);
      yield dt => {
        const on = PL.on === v,
          s = on ? 'Drive to the film' : 'Get in  {enter}';
        if (s !== shown) UI.obj((shown = s));
        if (!cabOk(v)) return (bad = 'Rani is out of the picture');
        if (on) {
          run += Math.abs(v.v) * dt;
          talk(dt);
        }
        return on && hyp(v.x - M.x, v.z - M.z) < 11 && Math.abs(v.v) < 1.8;
      };
      unmark(M);
      UI.obj('');
      if (bad) return { fail: bad };
      if (UI.talking) yield () => !UI.talking;
      if (m && CINE.all.has(m)) m.leave();
      c.who = {};
      exitVehicle(true);
      ACTI.sky(0, 10.8);
      yield* film('M11_set', c);
      MIS.cp(2);
    }
    /* ---------- three takes ---------- */
    const put = (part, h, a, t) => () => {
      ACTI.sky(0, h);
      M11.part(c, part);
      M11.car(0, a, t);
    };
    if (k < 3) {
      put('one', 10.9, A.start)();
      bad = yield* m11Cross(c);
      if (bad) return { fail: bad };
      MIS.cp(3);
    }
    if (k < 4) {
      const f = put('two', 11.6, A.two);
      if (k < 3) yield* turnPage(f, 'Scene twenty-three', 'A stall in the way');
      else f();
      bad = yield* m11Foam(c);
      if (bad) return { fail: bad };
      MIS.cp(4);
    }
    if (k < 5) {
      const f = put('three', 12.3, A.three, PI);
      if (k < 4) yield* turnPage(f, 'Scene twenty-four', 'A quiet street');
      else f();
      bad = yield* m11City(c);
      if (bad) return { fail: bad };
      MIS.cp(5);
    }
    /* ---------- lunch ---------- */
    if (k < 6) {
      const lunch = () => {
        ACTI.sky(0, 13.05);
        M11.part(c, 'lunch');
        M11.car(2.9, 47);
        exitVehicle(true);
        const [x, z] = M11.at(9.0, 58);
        placePlayer(x, z, m11Y(PI));
      };
      if (k < 5) yield* turnPage(lunch, 'One o’clock', 'Lunch');
      else lunch();
      yield* m11Lunch(c);
      yield* film('M11_sign', c);
      CANON.know('sign', 'set');
      MIS.cp(6);
    }
    /* ---------- the last take ---------- */
    if (k < 7) {
      const four = () => {
        ACTI.sky(0, 15.5);
        M11.part(c, 'four');
        M11.car(-10.5, A.mouth[1], PI / 2);
      };
      if (k < 6) yield* turnPage(four, 'Half past three', 'The last take');
      else four();
      bad = yield* m11Wall(c);
      if (bad) return { fail: bad };
      if (PL.on) exitVehicle(true);
      yield* film('M11_wall', c);
      CANON.pick('m11.wall', MIS.x.wall || 'stopped');
      MIS.cp(7);
    }
    c.wall = MIS.x.wall || CANON.picked('m11.wall') || 'stopped';
    yield* turnPage(
      () => {
        M11.part(c, 'lunch');
        M11.clearFolk(c);
        A1B.drop(c.crew);
        c.crew = null;
        if (c.eater) c.eater.leave();
        c.eater = null;
        M11.show(0);
        M11.sign = 'bench';
        ACT2.empty(null);
        ACTI.sky(0, 20.5);
        const v = ensureTaxi(),
          q = GRJ.at('kerb'),
          b = GRJ.at('bench');
        A1B.put(v, q[0], q[2], q[3]);
        placePlayer(b[0], b[2], b[3]);
      },
      'Half past eight in the evening',
      'Rathod Motors',
    );
    yield* film('M11_home', c);
    CANON.know('sign', 'savita');
    CANON.add('chintu', 4, 'was in his picture');
    CANON.add('savita', 3, 'brought the sign home');
    ACTI.won = true;
    GRJ.set({ rustom: 1, sh1: 1 });
    return MIS.pay(c.wall === 'through' ? 2300 : 2000);
  },
});
TIDYUP.push(() => {
  const c = M11.c;
  M11.c = null;
  M11.clapper = null;
  M11.cones = null;
  M11.cam = null;
  M11.box = null;
  if (!c) {
    if (M11.on) M11.show(0);
    M11.sign = 'home';
    return;
  }
  M11.strike(c);
  M11.clearFolk(c);
  A1B.drop(c.crew);
  c.crew = null;
  if (c.eater && CINE.all.has(c.eater)) c.eater.leave();
  M11.show(0);
  M11.sign = 'home';
  MIS.acts = null;
  MIS.bar();
});
storyWords(`Lights, Camera, Traffic|लाइट्स, कैमरा, ट्रैफ़िक|लाईट्स, कॅमेरा, ट्रॅफिक
Act II|अंक दो|अंक दोन
A film, a road that nobody needs on a Saturday, and a wall at the end.|एक फ़िल्म, एक सड़क जिसकी शनिवार को किसी को ज़रूरत नहीं, और आख़िर में एक दीवार।|एक सिनेमा, शनिवारी कोणालाच नको असलेला रस्ता, आणि शेवटी एक भिंत.
Stop on the cross at the first take|पहले ही टेक में क्रॉस पर रुकें|पहिल्याच टेकला फुलीवर थांबा
Stay in the picture for nine tenths of the third take|तीसरे सीन में नब्बे फ़ीसदी वक़्त फ़्रेम में रहें|तिसऱ्या सीनमध्ये नव्वद टक्के वेळ फ्रेममध्ये राहा
The film|फ़िल्म|सिनेमा
Drive to the film|शूटिंग की जगह चलें|शूटिंगच्या जागी चला
Get in  {enter}|बैठें  {enter}|बसा  {enter}
Back to Rani  {enter}|वापस रानी में  {enter}|परत राणीत  {enter}
The cross|क्रॉस|फुली
Faster than 45 km/h, then stop with the nose on the cross|45 से तेज़, फिर गाड़ी की नाक ठीक क्रॉस पर रोकें|45 पेक्षा वेगाने, मग गाडीचं नाक बरोबर फुलीवर थांबवा
Drive through the stall of foam. Lata stands beside the real one|फ़ोम वाले ठेले में से निकलें। असली वाले के पास लता ताई खड़ी हैं|फोमच्या टपरीतून गाडी न्या. खऱ्या टपरीपाशी लता ताई उभी आहे
Lata’s vegetables go on your bill|लता ताई की सब्ज़ी आपके हिसाब में|लता ताईची भाजी तुमच्या खात्यावर
Follow the camera lorry and stay in the picture|कैमरे वाली गाड़ी के पीछे चलें और फ़्रेम में रहें|कॅमेऱ्याच्या गाडीमागे चला आणि फ्रेममध्ये राहा
Take two|टेक दो|टेक दोन
Take three|टेक तीन|टेक तीन
Take four|टेक चार|टेक चार
Take five|टेक पाँच|टेक पाच
Everybody back|सब अपनी जगह वापस|सगळे परत आपल्या जागी
Scene twenty-three|सीन तेईस|सीन तेवीस
A stall in the way|रास्ते में एक ठेला|वाटेत एक टपरी
Scene twenty-four|सीन चौबीस|सीन चोवीस
A quiet street|एक शांत सड़क|एक शांत रस्ता
One o’clock|दोपहर एक बजे|दुपारी एक वाजता
Lunch|खाने की छुट्टी|जेवणाची सुट्टी
The lane|गली|गल्ली
The sign|बोर्ड|पाटी
Look at the sign|बोर्ड देखें|पाटी बघा
Look behind the door|दरवाज़े के पीछे देखें|दारामागे बघा
Look behind the houses|घरों के पीछे देखें|घरांच्या मागे बघा
Look at the letterboxes|लेटरबॉक्स देखें|पत्रपेट्या बघा
Go and look at the lane they have built|जाकर वो गली देखें जो उन्होंने बनाई है|त्यांनी बांधलेली गल्ली जाऊन बघा
Look round the lane on foot  {enter}|गली पैदल देखें  {enter}|गल्ली पायी बघा  {enter}
Look round the lane, and at the sign at its end  {act}|गली में घूमें, और आख़िर में लगा बोर्ड देखें  {act}|गल्लीत फिरा, आणि शेवटी लावलेली पाटी बघा  {act}
Half past three|साढ़े तीन बजे|साडेतीन वाजता
The last take|आख़िरी टेक|शेवटचा टेक
Into the lane: through the wall at its end, or stop before it|गली में चलें: आख़िर की दीवार के पार, या उससे पहले रुक जाएँ|गल्लीत चला: शेवटच्या भिंतीतून पार, किंवा तिच्याआधी थांबा
Half past eight in the evening|रात के साढ़े आठ|रात्रीचे साडेआठ
Rani is out of the picture|रानी फ़्रेम से बाहर हो गई|राणी फ्रेमच्या बाहेर गेली`);
