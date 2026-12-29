/* ============================================================
   18wo  INSIDE THE WARD HOUSE (09n): the public hall with its benches, three counters behind brass bars and a display for token numbers that has hung at 037 since anybody can remember,
         and one door further the reading room: registers up to the ceiling, bundles in red cloth, a long table with a green lamp, the desk of the record keeper with his telephone.
         Open Monday to Friday, ten to half past five. For missions, all on WARD:
         open(1|0)   both rooms at once, door open, lamps on, nobody but your own people | back to its hours
         at(place, i) -> [x, y, z, yaw] on the map: 'counter' 0..2 (before the window) · 'clerk' 0..2 (behind it) · 'bench' 0..19 (seats, the bench is .46 high) · 'display' · 'stool' (standing on it) · 'token' · 'door' · 'step'
                        'shelf' 0..3 · 'table' 0..4 (chairs) · 'desk' (visitor) · 'keeper' (behind the desk) · 'phone' · 'map' · 'typist' · 'lens' 0..5 (good places for a camera, eye height)
         token(n)    the three digits · digits(0|1) dark or lit · flap(0..1) lets the front of the display down · plug(0..1) the loose plug inside · stool(1|0) puts the steps under it
         lamp(0..1)  the green lamp on the table · light(0..1) the tubes of both rooms · run(1|0) the numbers go on by themselves · folk(1|0) the everyday people of the house
   ============================================================ */
const WARD = {
  n: 37,
  on: 1,
  fl: 0,
  pl: 0,
  st: 0,
  lk: 0,
  tl: 1,
  go: 0,
  want: 0,
  ppl: null,
  sol: [],
  a: [],
  job: null,
  near: 0,
  door: 0,
  gone: 0,
};
const WOB = [
    [-3.95, -2.15, PI],
    [-1.55, -2.15, PI],
    [-3.95, -3.55, PI],
    [-1.55, -3.55, PI],
    [4.62, -1.62, -PI / 2],
  ],
  WOC = [-3.3, -0.4, 2.5],
  WOT = { x: 0.75, z: -4.1, hw: 0.52, hl: 1.45 },
  WOX = -1.4,
  WORX = 7.15;
/* places. H = the hall, R = the reading room; x from the middle of the room, z into the room (minus), height over its floor, where one looks (0 = out to the lane) */
WARD.AT = (k, i = 0) => {
  if (k === 'counter') return ['H', WOC[i % 3], 0, -5.12, PI];
  if (k === 'clerk') return ['H', WOC[i % 3], 0, -6.78, 0];
  if (k === 'bench') {
    const b = WOB[(i >> 2) % 5],
      s = ((i & 3) - 1.5) * 0.52,
      c = Math.cos(b[2]),
      d = Math.sin(b[2]);
    return ['H', b[0] + s * c + 0.04 * d, 0, b[1] - s * d + 0.04 * c, b[2]];
  }
  if (k === 'shelf')
    return [
      ['R', -0.6, 0, -5.98, PI],
      ['R', 0.9, 0, -7.42, PI],
      ['R', 1.92, 0, -3.3, PI / 2],
      ['R', -1.5, 0, -7.42, PI],
    ][i & 3];
  if (k === 'table')
    return [
      ['R', 1.62, 0, -3.35, -PI / 2],
      ['R', 1.62, 0, -4.15, -PI / 2],
      ['R', 1.62, 0, -4.95, -PI / 2],
      ['R', -0.12, 0, -3.7, PI / 2],
      ['R', -0.12, 0, -4.65, PI / 2],
    ][i % 5];
  if (k === 'lens')
    return [
      ['H', 4.55, 1.62, -0.7, -2.42],
      ['H', -4.7, 1.66, -4.75, 2.1],
      ['H', -0.4, 1.72, -3.0, PI],
      ['R', -2.6, 1.62, -6.0, 0.62],
      ['R', 2.2, 1.6, -0.75, -2.72],
      ['R', -2.25, 1.5, -7.42, PI / 2],
    ][i % 6];
  return {
    display: ['H', -0.4, 0, -5.12, PI],
    stool: ['H', -0.4, 0.5, -5.14, PI],
    token: ['H', 3.42, 0, -1.95, 0],
    door: ['H', 1.4, 0, -0.85, PI],
    step: ['H', 1.4, -0.32, 4.0, PI],
    map: ['H', -4.35, 0, -2.85, -PI / 2],
    desk: ['R', -1.55, 0, -2.75, 0],
    keeper: ['R', -1.55, 0, -1.02, PI],
    phone: ['R', -1.15, 0.8, -1.62, PI],
    typist: ['H', 9.85, 0, 1.72 - 0.42, 0],
  }[k];
};
WARD.p = (r, x, y, z) => {
  const q = WHS.w((r === 'R' ? WORX : WOX) + x, -WHS.gal - 0.27 + z);
  return [q[0], CURB + WHS.fl + y, q[1]];
};
WARD.at = (k, i) => {
  const q = WARD.AT(k, i);
  if (!q) return null;
  const p = WARD.p(q[0], q[1], q[2], q[3]);
  return [p[0], p[1], p[2], wrapA(WHS.yaw + q[4])];
};

/* ---------- what is printed: signs over the windows, the map of the ward, notices, spines of registers, an open page ---------- */
{
  const kh = s => `700 ${s}px "Khand"`,
    ba = s => `700 ${s}px "Baloo 2"`,
    T = (g, t, x, y, f, c, mx) => {
      g.font = f;
      g.fillStyle = c;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(t, x, y, mx);
    };
  [
    ['1', 'अर्ज', 'APPLICATIONS'],
    ['2', 'अभिलेख', 'RECORDS'],
    ['3', 'रोख', 'CASH'],
  ].forEach(([n, a, b], i) =>
    prn('wo_w' + (i + 1), 160, 64, ({ g, W, H }) => {
      g.fillStyle = '#f1ead6';
      g.fillRect(0, 0, W, H);
      g.fillStyle = '#1d4a78';
      g.fillRect(0, 0, 46, H);
      T(g, n, 23, 35, kh(52), '#fff6e0');
      T(g, a, 103, 22, ba(26), '#1d2a38', 108);
      T(g, b, 103, 47, kh(20), '#1d2a38', 108);
    }),
  );
  prn('wo_tok', 256, 32, ({ g, W, H }) => {
    g.fillStyle = '#141617';
    g.fillRect(0, 0, W, H);
    T(g, 'टोकन क्रमांक  ·  NOW SERVING', W / 2, H / 2 + 1, ba(18), '#f3e8c8', W - 12);
  });
  prn('wo_read', 224, 64, ({ g, W, H }) => {
    g.fillStyle = '#efe7d2';
    g.fillRect(0, 0, W, H);
    g.strokeStyle = '#5a1a16';
    g.lineWidth = 4;
    g.strokeRect(4, 4, W - 8, H - 8);
    T(g, 'अभिलेख कक्ष', W / 2, 22, ba(24), '#5a1a16');
    T(g, 'RECORDS  ·  READING ROOM', W / 2, 46, kh(18), '#26201c', W - 20);
  });
  prn('wo_rule', 160, 96, ({ g, W, H }) => {
    g.fillStyle = '#f0ead8';
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#a3231d';
    g.fillRect(0, 0, W, 20);
    T(g, 'सूचना · NOTICE', W / 2, 11, ba(14), '#fff3dc');
    T(g, 'कृपया रांगेत उभे रहा', W / 2, 34, ba(15), '#26201c', W - 8);
    T(g, 'PLEASE STAND IN A QUEUE', W / 2, 50, kh(14), '#26201c', W - 8);
    T(g, 'मूळ कागदपत्रे सोबत आणा', W / 2, 69, ba(14), '#26201c', W - 8);
    T(g, 'BRING ORIGINALS AND 3 COPIES', W / 2, 85, kh(13), '#26201c', W - 8);
  });
  prn('wo_box', 96, 64, ({ g, W, H }) => {
    g.fillStyle = '#e8e2cf';
    g.fillRect(0, 0, W, H);
    T(g, 'तक्रार पेटी', W / 2, 20, ba(18), '#a3231d', W - 8);
    T(g, 'COMPLAINTS', W / 2, 44, kh(18), '#26201c', W - 8);
  });
  prn('wo_note', 256, 192, ({ g, W, H, R }) => {
    g.fillStyle = '#b9a983';
    g.fillRect(0, 0, W, H);
    [
      ['परिपत्रक', 'CIRCULAR 14'],
      ['सेवा शुल्क', 'FEES FROM 1 APRIL'],
      ['कर्मचारी यादी', 'STAFF LIST'],
      ['अभिलेख प्रत', 'COPIES OF RECORDS'],
    ].forEach(([a, b], i) =>
      whNotice(g, R, 3 + (i & 1) * 128, 3 + (i >> 1) * 96, 122, 90, a, b, ['#efe6cd', '#f4f1e6', '#e6d9b4', '#eef0e8'][i]),
    );
  });
  /* sixteen spines: cloth in ox-blood, bottle green and buff, each with its year and its ward */
  prn('wo_reg', 256, 96, ({ g, W, H, R }) => {
    let x = 0;
    for (let i = 0; i < 16; i++) {
      const w = 16,
        c = R.p(['#5c1f1b', '#6a2a20', '#2f4738', '#26382e', '#8a734a', '#9c8558', '#3a3f55', '#4a2a20']);
      g.fillStyle = c;
      g.fillRect(x, 0, w, H);
      const q = g.createLinearGradient(x, 0, x + w, 0);
      q.addColorStop(0, 'rgba(0,0,0,.55)');
      q.addColorStop(0.25, 'rgba(255,240,210,.16)');
      q.addColorStop(0.75, 'rgba(0,0,0,0)');
      q.addColorStop(1, 'rgba(0,0,0,.6)');
      g.fillStyle = q;
      g.fillRect(x, 0, w, H);
      g.fillStyle = 'rgba(222,188,110,.65)';
      for (const y of [8, 11, H - 12, H - 9]) g.fillRect(x + 1, y, w - 2, 1);
      g.fillStyle = '#eadfbe';
      g.fillRect(x + 2, 24, w - 4, 34);
      g.save();
      g.translate(x + w / 2, 41);
      g.rotate(-PI / 2);
      T(g, String(1948 + ((R() * 66) | 0)), 0, 1, kh(13), '#2a2018');
      g.restore();
      if (R() < 0.4) {
        g.fillStyle = 'rgba(200,190,170,.35)';
        g.fillRect(x + 1, H - 22, w - 2, 12);
      }
      x += w;
    }
  });
  prn('wo_open', 256, 160, ({ g, W, H, R }) => {
    g.fillStyle = '#e9dcb6';
    g.fillRect(0, 0, W, H);
    const q = g.createLinearGradient(0, 0, W, 0);
    q.addColorStop(0, 'rgba(96,62,26,.18)');
    q.addColorStop(0.46, 'rgba(96,62,26,0)');
    q.addColorStop(0.5, 'rgba(60,36,16,.55)');
    q.addColorStop(0.54, 'rgba(96,62,26,0)');
    q.addColorStop(1, 'rgba(96,62,26,.18)');
    g.fillStyle = q;
    g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(150,40,40,.5)';
    for (const x of [16, 40, 98, 144, 168, 226]) g.fillRect(x, 6, 1, H - 12);
    g.fillStyle = 'rgba(60,80,130,.28)';
    for (let y = 22; y < H - 6; y += 8) {
      g.fillRect(6, y, 116, 1);
      g.fillRect(134, y, 116, 1);
    }
    g.strokeStyle = 'rgba(24,28,84,.82)';
    g.lineWidth = 1;
    for (const x0 of [6, 134])
      for (let y = 20; y < H - 8; y += 8) {
        if (R() < 0.12) continue;
        for (const [a, b] of [
          [2, 8],
          [13, 32 + R() * 56],
          [94, 112],
        ]) {
          let x = x0 + a;
          g.beginPath();
          g.moveTo(x, y);
          while (x < x0 + b) {
            x += 1.2 + R() * 1.5;
            g.lineTo(x, y - R() * 5);
            g.lineTo(x + 0.5, y);
          }
          g.stroke();
        }
      }
    T(g, '9', 118, 12, kh(12), '#a3231d');
  });
  /* the map on the wall, from the streets as they are. Where one lane was, somebody has pasted a piece of white paper */
  prn('wo_map', 256, 320, ({ g, W, H, R }) => {
    oldPaper(g, W, H, '#e8dcb8', R);
    const X = 372,
      Z = -1217,
      k = 0.47,
      P = (x, z) => [W / 2 + (x - X) * k, 170 + (z - Z) * k];
    g.save();
    g.beginPath();
    g.rect(10, 40, W - 20, H - 58);
    g.clip();
    g.fillStyle = '#d9b98a';
    g.fillRect(0, 0, W, H);
    g.lineCap = g.lineJoin = 'round';
    for (const [c, a] of [
      ['#8a6a44', 2.2],
      ['#f6efd8', 0],
    ]) {
      g.strokeStyle = c;
      for (const e of MAP.edges) {
        const q = e.p;
        if (!q || Math.abs(q[0] - X) > 420 || Math.abs(q[1] - Z) > 480) continue;
        g.lineWidth = Math.max(1.6, (e.hw || 4) * 2 * k) + a;
        g.beginPath();
        for (let i = 0; i < q.length; i += 2) {
          const [x, y] = P(q[i], q[i + 1]);
          i ? g.lineTo(x, y) : g.moveTo(x, y);
        }
        g.stroke();
      }
    }
    g.strokeStyle = 'rgba(163,35,29,.8)';
    g.lineWidth = 3;
    g.setLineDash([9, 5]);
    g.strokeRect(24, 54, W - 48, H - 86);
    g.setLineDash([]);
    {
      const [x, y] = P(CHANDAN.x + 8, CHANDAN.z - 22);
      g.save();
      g.translate(x, y);
      g.rotate(-0.12);
      g.fillStyle = 'rgba(0,0,0,.2)';
      g.fillRect(-23, -17, 50, 38);
      g.fillStyle = '#f7f4ea';
      g.fillRect(-25, -19, 50, 38);
      g.strokeStyle = 'rgba(90,50,140,.6)';
      g.strokeRect(-18, -8, 36, 15);
      T(g, 'REVISED', 0, 0, kh(10), 'rgba(90,50,140,.8)');
      g.restore();
    }
    g.restore();
    T(g, 'विभाग सी चा नकाशा', W / 2, 15, ba(17), '#2a2018');
    T(g, 'CITY ESTATES  ·  PLAN OF WARD C  ·  1 : 2500', W / 2, 31, kh(12), '#2a2018');
    g.strokeStyle = '#2a2018';
    g.lineWidth = 1.5;
    g.strokeRect(10, 40, W - 20, H - 58);
    const [ax, ay] = P(X - 6, Z - 24);
    g.fillStyle = '#a3231d';
    g.beginPath();
    g.arc(ax, ay, 4.5, 0, TAU);
    g.fill();
    T(g, 'C', ax + 12, ay, kh(15), '#a3231d');
  });
  if (typeof gtLayout === 'function') gtLayout();
}
const woPic = (g, id, a, b, c, d, u = [0, 0, 1, 1], ro = 0.7) => {
  if (g.cell) {
    g.cell(id, ro);
    g.face(a, b, c, d, ...u);
  } else {
    g.mat(K.print, 0xd8cdb0, ro);
    g.quad(a, b, c, d);
  }
};
/* a bundle of files tied up in cloth: soft corners, a cord both ways, a knot, a label */
function woBundle(g, x, y, z, w, h, d, c, R) {
  const b = 0.035,
    P = [
      [-w / 2, b],
      [-w / 2 + b, 0],
      [w / 2 - b, 0],
      [w / 2, b],
      [w / 2 + 0.012, h * 0.5],
      [w / 2, h - b],
      [w / 2 - b, h],
      [-w / 2 + b, h],
      [-w / 2, h - b],
      [-w / 2 - 0.012, h * 0.5],
    ];
  g.push();
  g.sub(x, y, z);
  g.mat(K.cotton, c, 0.95);
  g.extrude(P, [], -d / 2, d / 2 - 0.02);
  g.extrude(
    P.map(q => [q[0] * 0.9, h / 2 + (q[1] - h / 2) * 0.88]),
    [],
    d / 2 - 0.02,
    d / 2,
  );
  g.mat(K.rope, [0.62, 0.54, 0.4], 0.9);
  const u = (R() - 0.5) * w * 0.3;
  g.box(u - 0.006, 0, d / 2, u + 0.006, h + 0.004, d / 2 + 0.006, 'bd');
  g.box(-w / 2, h * 0.5 - 0.006, d / 2, w / 2, h * 0.5 + 0.006, d / 2 + 0.006, 'b');
  g.ball(u, h * 0.5, d / 2 + 0.008, 0.018, 0.014, 5, 3, null, -1);
  if (R() < 0.7) {
    g.mat(K.plain, [0.8, 0.74, 0.58], 0.9);
    const s = u > 0 ? -1 : 1,
      e = u + s * w * 0.24;
    g.quad(
      [e - 0.05, h * 0.18, d / 2 + 0.002],
      [e + 0.05, h * 0.18, d / 2 + 0.002],
      [e + 0.05, h * 0.42, d / 2 + 0.002],
      [e - 0.05, h * 0.42, d / 2 + 0.002],
    );
  }
  g.pop();
}
/* a rack of angle iron along x: shelves full of registers and bundles, the lower ones fuller than the upper. Face to +z */
function* woRack(f, g, x0, x1, z, dep, H, R, two) {
  const n = Math.max(1, Math.round((x1 - x0) / 1.0)),
    L = (x1 - x0) / n,
    S = 5,
    dy = (H - 0.12) / S;
  g.mat(K.paint, [0.26, 0.32, 0.3], 0.5, 0.4);
  for (let i = 0; i <= n; i++)
    for (const q of [z + 0.015, z + dep - 0.015]) g.box(x0 + i * L - 0.018, 0, q - 0.018, x0 + i * L + 0.018, H + 0.02, q + 0.018, 'd');
  for (let j = 0; j <= S; j++) g.box(x0, 0.1 + j * dy, z, x1, 0.125 + j * dy, z + dep);
  f.done();
  yield;
  const row = (zf, dir) => {
    g.push();
    g.sub(0, 0, zf, dir < 0 ? PI : 0);
    for (let i = 0; i < n; i++)
      for (let j = 0; j <= S; j++) {
        let a = x0 + i * L + 0.035;
        const b = a + L - 0.07,
          y = 0.125 + j * dy,
          hm = j < S ? dy - 0.04 : 0.34;
        const X = v => (dir < 0 ? -v : v);
        while (a < b - 0.09) {
          const k = R();
          if (j === S || k < 0.38) {
            const w = Math.min(b - a, R.r(0.26, 0.38)),
              h = Math.min(hm, R.r(0.17, 0.3)),
              c = R() < 0.78 ? [R.r(0.36, 0.52), R.r(0.05, 0.08), 0.05] : R() < 0.5 ? [0.52, 0.42, 0.26] : [0.24, 0.3, 0.24];
            if (w > 0.16) woBundle(g, X(a + w / 2), y, -0.17, w - 0.02, h, 0.3, c, R);
            a += w;
          } else if (k < 0.86) {
            const m = R.i(3, 7),
              w = Math.min(b - a, m * 0.058),
              q = Math.max(1, Math.round(w / 0.058)),
              o = R.i(0, 15 - q),
              h = Math.min(hm, R.r(0.33, 0.39)),
              u0 = X(a),
              u1 = X(a + w),
              p0 = Math.min(u0, u1),
              p1 = Math.max(u0, u1);
            woPic(
              g,
              'wo_reg',
              [p0, y, -0.015],
              [p1, y, -0.015],
              [p1, y + h, -0.015],
              [p0, y + h, -0.015],
              [o / 16 + 0.002, 0.02, (o + q) / 16 - 0.002, 0.98],
              0.75,
            );
            g.mat(K.plain, [0.62, 0.54, 0.4], 0.95);
            g.quad([p0, y + h - 0.006, -0.015], [p1, y + h - 0.006, -0.015], [p1, y + h - 0.006, -0.3], [p0, y + h - 0.006, -0.3]);
            g.mat(K.cotton, [0.2, 0.1, 0.08], 0.9);
            g.quad([p1, y, -0.015], [p1, y, -0.3], [p1, y + h, -0.3], [p1, y + h, -0.015]);
            g.quad([p0, y, -0.3], [p0, y, -0.015], [p0, y + h, -0.015], [p0, y + h, -0.3]);
            a += w + 0.004;
          } else if (k < 0.94) {
            const w = Math.min(b - a, 0.3),
              m = R.i(2, 5);
            for (let e = 0; e < m; e++) {
              const h = 0.045,
                p = X(a + w / 2) + R.r(-0.01, 0.01);
              if (y + (e + 1) * h > y + hm) break;
              g.mat(K.cotton, R() < 0.5 ? [0.36, 0.08, 0.06] : [0.3, 0.26, 0.16], 0.9);
              g.box(p - w / 2 + 0.01, y + e * h, -0.32, p + w / 2 - 0.01, y + (e + 1) * h - 0.003, -0.03, 'd');
              g.mat(K.plain, [0.78, 0.7, 0.52], 0.9);
              g.box(p - w / 2 + 0.015, y + e * h + 0.006, -0.032, p + w / 2 - 0.015, y + (e + 1) * h - 0.009, -0.026, 'bd');
            }
            a += w;
          } else a += R.r(0.06, 0.18);
        }
      }
    g.pop();
  };
  row(z + dep, 1);
  f.done();
  yield;
  if (two) {
    row(z, -1);
    f.done();
    yield;
  }
}
/* a chair with a woven seat */
function woChair(g, x, z, a, k = 1) {
  g.push();
  g.sub(x, 0, z, a);
  g.mat(K.wood, [0.55 * k, 0.34 * k, 0.21 * k], 0.42);
  for (const [u, v, h] of [
    [-0.19, 0.19, 0.44],
    [0.19, 0.19, 0.44],
    [-0.19, -0.19, 0.92],
    [0.19, -0.19, 0.92],
  ])
    g.box(u - 0.02, 0, v - 0.02, u + 0.02, h, v + 0.02, 'd');
  for (const [y, e] of [
    [0.38, 0.05],
    [0.2, 0.025],
  ]) {
    g.box(-0.19, y, 0.175, 0.19, y + e, 0.205);
    g.box(-0.19, y, -0.205, 0.19, y + e, -0.175);
    g.box(-0.205, y, -0.19, -0.175, y + e, 0.19);
    g.box(0.175, y, -0.19, 0.205, y + e, 0.19);
  }
  g.box(-0.19, 0.8, -0.205, 0.19, 0.9, -0.185);
  g.box(-0.19, 0.62, -0.2, 0.19, 0.68, -0.185);
  g.mat(K.jute, [0.62, 0.5, 0.32], 0.85);
  g.box(-0.2, 0.425, -0.2, 0.2, 0.45, 0.2, 'd');
  g.pop();
}
const woTube = (g, x, y, z, l) => {
  g.mat(K.paint, [0.72, 0.74, 0.72], 0.5, 0.2);
  g.box(x - l / 2, y, z - 0.025, x + l / 2, y + 0.045, z + 0.025);
  g.mat(K.ceramic, 0xf6fbf8, 0.2, 0, 0.96);
  g.tube(
    [
      [x - l / 2 + 0.04, y - 0.018, z],
      [x + l / 2 - 0.04, y - 0.018, z],
    ],
    0.015,
    7,
  );
};
/* walls of a room of w by d: oil paint to the shoulder, a dark line, distemper above; holes per wall in [x or z from, to, y0, y1] */
function woShell(f, g, r, h, dado) {
  const X = r.w / 2,
    D = r.d,
    H = r.h,
    O = homeTools(g),
    R = f.R,
    W = [
      [[X, 0], [-X, 0], h.f.map(q => [X - q[1], X - q[0], q[2], q[3]])],
      [[-X, -D], [X, -D], []],
      [[X, -D], [X, 0], h.r.map(q => [q[0] + D, q[1] + D, q[2], q[3]])],
      [[-X, 0], [-X, -D], h.l.map(q => [-q[1], -q[0], q[2], q[3]])],
    ];
  for (const [a, b, q] of W) {
    g.mat(K.plaster, dado, 0.5);
    O.wall(a, b, 0.12, 1.36, q, 1.3);
    g.mat(K.plaster, [0.3, 0.11, 0.08], 0.5);
    O.wall(a, b, 1.36, 1.4, q, 3);
    g.mat(K.plaster, [0.8, 0.76, 0.62], 0.9);
    O.wall(a, b, 1.4, H, q, 1.3);
    g.mat(K.stone, [0.2, 0.2, 0.19], 0.5);
    O.wall(a, b, 0, 0.12, q, 3);
  }
  const nx = Math.round(r.w / 0.87),
    nz = Math.round(D / 0.84);
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const x0 = -X + (i * r.w) / nx,
        x1 = x0 + r.w / nx - 0.006,
        z1 = (-j * D) / nz,
        z0 = z1 - D / nz + 0.006,
        k = 0.84 + 0.28 * R();
      g.mat(K.stone, [0.34 * k, 0.39 * k, 0.34 * k], 0.3);
      g.quad([x0, 0, z1], [x1, 0, z1], [x1, 0, z0], [x0, 0, z0]);
    }
  g.mat(K.plain, [0.1, 0.11, 0.1], 0.8);
  g.quad([-X, -0.003, 0], [X, -0.003, 0], [X, -0.003, -D], [-X, -0.003, -D]);
  g.mat(K.plain, [0.05, 0.045, 0.035], 0.9);
  g.quad([-X, H + 0.004, -D], [X, H + 0.004, -D], [X, H + 0.004, 0], [-X, H + 0.004, 0]);
  for (let i = 0; i < 40; i++) {
    const k = 0.9 + 0.16 * R(),
      z1 = (-i * D) / 40 - 0.004,
      z0 = (-(i + 1) * D) / 40 + 0.004;
    g.mat(K.plain, [0.66 * k, 0.61 * k, 0.48 * k], 0.75);
    g.quad([-X, H, z0], [X, H, z0], [X, H, z1], [-X, H, z1]);
  }
  g.mat(K.plain, [0.58, 0.53, 0.41], 0.7);
  for (let z = -1.1; z > -D + 0.3; z -= 1.24) g.box(-X, H - 0.22, z - 0.07, X, H, z + 0.07, 'tlr');
}
const woAo = r => (x, y, z, nx, ny) => {
  const X = r.w / 2 - Math.abs(x),
    a = Math.min(X, -z, z + r.d);
  return (ny < -0.5 ? 0.62 : 1) * (0.6 + 0.4 * Math.min(1, Math.max(0, a) / 0.7 + 0.15)) * (y < 0.25 && ny < 0.5 ? 0.86 : 1);
};
const woPart = (f, r, k, fn, ao) => {
  f.done(ao);
  const v0 = f.b.nv;
  fn();
  f.done(ao);
  r.rg = r.rg || {};
  r.rg[k] = { a: v0, b: f.b.nv, p: f.b.p ? f.b.p.slice(v0 * 3, f.b.nv * 3) : null };
};

/* ---------- the hall ---------- */
const WOD = { x: -0.4, y: 2.92, w: 1.3, h: 0.56, z0: -6.02, z1: -5.8 };
const WOSEG = [
    [0, 1, 1, 0],
    [1, 0.5, 0, 1],
    [1, 0, 0, 1],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
    [0, 0.5, 0, 1],
    [0, 0.5, 1, 0],
  ],
  WODIG = [0x3f, 0x06, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 0x07, 0x7f, 0x6f];
function woSeg(g, z) {
  for (let d = 0; d < 3; d++)
    for (const [sx, sy, lx] of WOSEG) {
      const w = 0.15,
        h = 0.27,
        x = WOD.x - 0.32 + d * 0.245 + sx * w,
        y = WOD.y + 0.085 + sy * h,
        t = 0.014;
      lx
        ? g.quad([x + 0.018, y - t, z], [x + w - 0.018, y - t, z], [x + w - 0.018, y + t, z], [x + 0.018, y + t, z])
        : g.quad([x - t, y + 0.018, z], [x + t, y + 0.018, z], [x + t, y + h / 2 - 0.018, z], [x - t, y + h / 2 - 0.018, z]);
    }
}
function* woHall(f, r) {
  const g = f.g,
    R = f.R,
    X = r.w / 2,
    D = r.d,
    H = r.h,
    ao = woAo(r),
    teak = (k = 1) => g.mat(K.wood, [0.62 * k, 0.4 * k, 0.25 * k], 0.36),
    brass = () => g.mat(K.plain, [0.6, 0.43, 0.17], 0.32, 0.85),
    iron = () => g.mat(K.plain, [0.05, 0.06, 0.058], 0.5, 0.3),
    paper = (g_, id, x, y, z, w, h, u) =>
      woPic(g_, id, [x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z], u);
  f.fr(0, 0, 0, 0);
  woShell(
    f,
    g,
    r,
    {
      f: [
        [0.45, 2.35, 0, 3],
        [-4.35, -2.45, 0.95, 3],
        [3.3, 4.5, 0.95, 3],
      ],
      r: [[-4.3, -3.1, 0, 2.4]],
      l: [],
    },
    [0.3, 0.44, 0.37],
  );
  f.done(ao);
  yield;
  /* doorway to the reading room: thickness, frame, its plate */ {
    const a = X,
      b = X + 0.35;
    g.mat(K.plaster, [0.72, 0.68, 0.56], 0.9);
    g.quad([a, 0, -4.3], [b, 0, -4.3], [b, 2.4, -4.3], [a, 2.4, -4.3]);
    g.quad([b, 0, -3.1], [a, 0, -3.1], [a, 2.4, -3.1], [b, 2.4, -3.1]);
    g.quad([a, 2.4, -4.3], [b, 2.4, -4.3], [b, 2.4, -3.1], [a, 2.4, -3.1]);
    g.mat(K.stone, [0.32, 0.36, 0.32], 0.35);
    g.quad([a, 0.002, -3.1], [b, 0.002, -3.1], [b, 0.002, -4.3], [a, 0.002, -4.3]);
    teak(0.9);
    g.box(a - 0.02, 0, -3.1, a + 0.1, 2.48, -3.0, 'd');
    g.box(a - 0.02, 0, -4.4, a + 0.1, 2.48, -4.3, 'd');
    g.box(a - 0.02, 2.4, -4.4, a + 0.1, 2.5, -3.0);
    g.push();
    g.sub(X, 0, -3.7, -PI / 2);
    teak(0.7);
    g.box(-0.52, 2.56, 0, 0.52, 2.9, 0.03, 'b');
    paper(g, 'wo_read', 0, 2.73, 0.032, 0.98, 0.28);
    g.pop();
  }
  /* counter: panels of teak, a slab worn by elbows, posts, brass bars with a gap for papers, a head rail with the signs */
  {
    const z = -5.9,
      a = -X,
      b = 4.15,
      y1 = 2.42;
    teak();
    g.box(a, 0, z - 0.12, b, 1.05, z, 'd');
    for (let i = 0; i < 9; i++) {
      const u = a + 0.08 + (i * (b - a - 0.1)) / 9,
        w = (b - a - 0.1) / 9 - 0.1;
      teak(i & 1 ? 1.14 : 1.06);
      g.box(u, 0.16, z, u + w, 0.92, z + 0.022, 'b');
      teak(0.86);
      g.box(u + 0.06, 0.24, z + 0.022, u + w - 0.06, 0.84, z + 0.034, 'b');
    }
    teak(0.6);
    g.box(a, 0, z, b, 0.11, z + 0.03, 'db');
    g.mat(K.stone, [0.17, 0.17, 0.18], 0.16);
    g.box(a, 1.05, z - 0.38, b + 0.02, 1.1, z + 0.36);
    teak(0.95);
    g.box(a, y1, z - 0.06, b, y1 + 0.12, z + 0.02);
    g.box(a, y1 + 0.44, z - 0.06, b, y1 + 0.5, z + 0.02);
    for (const u of [a + 0.05, ...WOC.flatMap(c => [c - 0.8, c + 0.8]), b - 0.05])
      g.box(u - 0.05, 1.1, z - 0.06, u + 0.05, y1 + 0.46, z + 0.02, 'd');
    const S = [a + 0.1, ...WOC.flatMap(c => [c - 0.85, c + 0.85]), b - 0.1];
    for (let i = 0; i < S.length; i += 2)
      if (S[i + 1] - S[i] > 0.05) {
        g.mat(K.plain, [0.17, 0.29, 0.225], 0.45);
        g.box(S[i], 1.1, z - 0.035, S[i + 1], y1, z - 0.005);
        g.mat(K.plain, [0.13, 0.23, 0.18], 0.45);
        for (const [a0, b0, a1, b1] of [
          [0.1, 1.2, 0.14, y1 - 0.1],
          [-0.14, 1.2, -0.1, y1 - 0.1],
        ])
          g.box((a0 > 0 ? S[i] : S[i + 1]) + a0, b0, z - 0.005, (a0 > 0 ? S[i] : S[i + 1]) + a1, b1, z + 0.006, 'b');
        for (const v of [1.2, y1 - 0.14]) g.box(S[i] + 0.14, v, z - 0.005, S[i + 1] - 0.14, v + 0.04, z + 0.006, 'b');
      }
    g.mat(K.plain, [0.62, 0.56, 0.4], 0.6);
    g.box(a, y1 + 0.12, z - 0.035, b, y1 + 0.44, z - 0.005, 'tdlr');
    WOC.forEach((c, i) => {
      brass();
      for (let k = 0; k <= 16; k++)
        g.tube(
          [
            [c - 0.75 + (k * 1.5) / 16, 1.44, z - 0.02],
            [c - 0.75 + (k * 1.5) / 16, y1, z - 0.02],
          ],
          0.0065,
          5,
        );
      for (const y of [1.44, 1.9]) g.box(c - 0.75, y - 0.012, z - 0.03, c + 0.75, y + 0.012, z - 0.01);
      for (const s of [-1, 1])
        g.tube(
          [
            [c + s * 0.75, 1.1, z - 0.02],
            [c + s * 0.75, 1.44, z - 0.02],
          ],
          0.01,
          5,
        );
      const o = [];
      for (let k = 0; k <= 10; k++) o.push([c - 0.32 + k * 0.064, 1.44 - 0.03 + 0.0 - 0.0 * k, z - 0.02]);
      g.tube(o, 0.009, 4);
      paper(g, 'wo_w' + (i + 1), c, y1 + 0.28, z + 0.022, 0.82, 0.29);
      teak(0.7);
      g.box(c - 0.43, y1 + 0.12, z - 0.005, c + 0.43, y1 + 0.44, z + 0.02, 'b');
    });
    /* window three is shut, as always: a board with a hook */ {
      const c = WOC[2];
      g.mat(K.wood, [0.7, 0.5, 0.34], 0.5);
      g.box(c - 0.72, 1.11, z - 0.09, c + 0.72, 1.86, z - 0.06);
      g.mat(K.plain, [0.86, 0.82, 0.7], 0.8);
      g.box(c - 0.22, 1.3, z + 0.001, c + 0.22, 1.52, z + 0.006, 'b');
      g.mat(K.plain, [0.55, 0.08, 0.06], 0.7);
      g.box(c - 0.19, 1.385, z + 0.006, c + 0.19, 1.435, z + 0.008, 'b');
      iron();
      g.tube(
        [
          [c - 0.12, 1.52, z + 0.003],
          [c, 1.62, z + 0.003],
          [c + 0.12, 1.52, z + 0.003],
        ],
        0.003,
        3,
      );
    }
    /* the low swing door for the staff */ teak(0.95);
    g.box(4.22, 0.14, z - 0.07, X - 0.04, 0.98, z - 0.03);
    teak(1.15);
    g.box(4.32, 0.24, z - 0.03, X - 0.14, 0.88, z - 0.018, 'b');
    brass();
    g.ball(4.32, 0.74, z - 0.004, 0.022, 0.022, 7, 4, null, -1);
    teak(0.9);
    g.box(X - 0.06, 0, z - 0.1, X, 1.2, z, 'd');
    f.done(ao);
    yield;
  }
  /* on the slab: ink pads, rubber stamps, a pin cushion, trays of forms, a brass bell, glasses of tea */
  for (const [c, k] of [
    [WOC[0], 0],
    [WOC[1], 1],
  ]) {
    const z = -6.16,
      y = 1.1;
    for (const [u, w, d, h] of [
      [-0.55, 0.23, 0.32, 0.09],
      [0.52, 0.23, 0.32, 0.05],
    ]) {
      g.mat(K.metal, [0.34, 0.38, 0.36], 0.5, 0.5);
      g.box(c + u - w / 2, y, z - d / 2 + 0.02, c + u + w / 2, y + 0.012, z + d / 2 - 0.06);
      g.mat(K.plain, [0.8, 0.75, 0.62], 0.9);
      g.box(c + u - w / 2 + 0.012, y + 0.012, z - d / 2 + 0.03, c + u + w / 2 - 0.012, y + h, z + d / 2 - 0.07, 'd');
    }
    g.mat(K.plain, [0.05, 0.05, 0.16], 0.6);
    g.box(c + 0.18, y, z - 0.06, c + 0.3, y + 0.016, z + 0.02);
    teak(0.6);
    for (let i = 0; i < 3; i++)
      g.lathe(
        c - 0.22 + i * 0.055,
        z - 0.03,
        [
          [0.018, y],
          [0.018, y + 0.018],
          [0.008, y + 0.03],
          [0.012, y + 0.06],
          [0.004, y + 0.075],
        ],
        8,
      );
    if (k) {
      brass();
      g.lathe(
        c + 0.05,
        z + 0.34,
        [
          [0.045, y],
          [0.045, y + 0.008],
          [0.036, y + 0.03],
          [0.012, y + 0.046],
          [0.006, y + 0.056],
        ],
        12,
      );
    }
    g.mat(K.ceramic, [0.42, 0.2, 0.09], 0.1);
    g.lathe(
      c - 0.33,
      z - 0.02,
      [
        [0.018, y + 0.004],
        [0.024, y + 0.055],
        [0.002, y + 0.056],
      ],
      10,
    );
    g.mat(K.ceramic, [0.8, 0.84, 0.82], 0.08);
    g.lathe(
      c - 0.33,
      z - 0.02,
      [
        [0.021, y],
        [0.027, y + 0.078],
        [0.025, y + 0.078],
        [0.024, y + 0.057],
      ],
      10,
    );
  }
  f.done(ao);
  yield;
  /* behind it: the clerks' stools, racks along the wall, bundles on the floor where the racks end */
  for (const c of WOC) {
    teak(0.8);
    g.lathe(
      c,
      -6.98,
      [
        [0.17, 0.6],
        [0.18, 0.63],
        [0.18, 0.65],
        [0.01, 0.655],
      ],
      14,
    );
    for (let i = 0; i < 4; i++) {
      const a = ((i + 0.5) / 4) * TAU;
      mcRod(g, [c + Math.sin(a) * 0.11, 0.61, -6.98 + Math.cos(a) * 0.11], [c + Math.sin(a) * 0.2, 0, -6.98 + Math.cos(a) * 0.2], 0.015, 5);
    }
  }
  f.done(ao);
  yield* woRack(f, g, -X + 0.06, X - 0.06, -D + 0.04, 0.42, 2.72, R);
  for (let i = 0; i < 7; i++)
    woBundle(
      g,
      R.r(3.6, 5.0),
      (i % 3) * 0.24,
      -7.55 + R.r(-0.25, 0.25) * (i % 3 ? 0.3 : 1),
      0.36,
      0.23,
      0.3,
      [R.r(0.38, 0.5), 0.06, 0.05],
      R,
    );
  f.done(ao);
  yield;
  /* benches */ for (const [x, z, a] of WOB) {
    g.push();
    g.sub(x, 0, z, a);
    for (let i = 0; i < 5; i++) {
      teak(1 + 0.1 * (i & 1));
      g.box(-1.09, 0.43, -0.21 + i * 0.088, 1.09, 0.458, -0.21 + i * 0.088 + 0.08);
    }
    for (let i = 0; i < 3; i++) g.box(-1.09, 0.62 + i * 0.13, -0.262 - i * 0.018, 1.09, 0.71 + i * 0.13, -0.24 - i * 0.018);
    for (const u of [-0.96, 0, 0.96]) {
      iron();
      mcRod(g, [u, 0, 0.19], [u, 0.43, 0.17], 0.016, 6);
      mcRod(g, [u, 0, -0.27], [u, 0.43, -0.21], 0.016, 6);
      mcRod(g, [u, 0.43, -0.21], [u, 0.97, -0.305], 0.016, 6);
      mcRod(g, [u, 0.42, -0.22], [u, 0.42, 0.19], 0.014, 6);
      if (u) {
        teak(0.9);
        g.box(u - 0.03, 0.66, -0.24, u + 0.03, 0.69, 0.2);
        iron();
        mcRod(g, [u, 0.43, 0.17], [u, 0.66, 0.18], 0.013, 5);
      }
    }
    g.pop();
  }
  f.done(ao);
  yield;
  /* the desk for tokens beside the door: a red box with a paper tongue, a stool, a bunch of keys */
  {
    const x = 3.42,
      z = -0.98;
    teak(0.95);
    g.box(x - 0.46, 0.7, z - 0.28, x + 0.46, 0.74, z + 0.28);
    for (const [a, b] of [
      [-0.42, -0.24],
      [0.42, -0.24],
      [-0.42, 0.24],
      [0.42, 0.24],
    ])
      g.box(x + a - 0.022, 0, z + b - 0.022, x + a + 0.022, 0.7, z + b + 0.022, 'td');
    g.box(x - 0.42, 0.58, z - 0.25, x + 0.42, 0.7, z - 0.235);
    g.mat(K.plain, [0.46, 0.035, 0.03], 0.28);
    g.box(x - 0.12, 0.74, z - 0.1, x + 0.12, 0.98, z + 0.1);
    g.lathe(
      x,
      z,
      [
        [0.1, 0.98],
        [0.09, 1.0],
        [0.01, 1.012],
      ],
      12,
    );
    g.mat(K.plain, [0.9, 0.87, 0.76], 0.8);
    GB.prototype.sheet.call(
      g,
      1,
      5,
      (u, v) => [x - 0.03 + u * 0.06, 0.8 - 0.05 * v * v, z - 0.1 - 0.05 * v + 0.012 * Math.sin(v * 3), 1],
      (u, v) => [u * 0.06, v * 0.1],
      { back: 1 },
    );
    g.box(x - 0.055, 0.86, z - 0.1015, x + 0.055, 0.93, z - 0.1, 'f');
    g.mat(K.plain, [0.8, 0.75, 0.62], 0.9);
    g.box(x + 0.2, 0.74, z - 0.16, x + 0.4, 0.765, z + 0.12, 'd');
    teak(0.8);
    g.lathe(
      x,
      z + 0.52,
      [
        [0.16, 0.43],
        [0.17, 0.46],
        [0.01, 0.465],
      ],
      12,
    );
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU;
      mcRod(
        g,
        [x + Math.sin(a) * 0.1, 0.44, z + 0.52 + Math.cos(a) * 0.1],
        [x + Math.sin(a) * 0.17, 0, z + 0.52 + Math.cos(a) * 0.17],
        0.014,
        5,
      );
    }
  }
  /* on the walls: the map in its frame, a clock, notices, the box for complaints with its lock, a steel water filter */
  g.push();
  g.sub(-X, 0, -2.85, PI / 2);
  teak(0.7);
  for (const [a, b, c, d] of [
    [-0.62, 1.52, 0.62, 1.57],
    [-0.62, 2.98, 0.62, 3.03],
    [-0.62, 1.57, -0.57, 2.98],
    [0.57, 1.57, 0.62, 2.98],
  ])
    g.box(a, b, 0, c, d, 0.035, 'b');
  paper(g, 'wo_map', 0, 2.275, 0.012, 1.14, 1.41);
  g.pop();
  g.push();
  g.sub(-X, 0, -4.75, PI / 2);
  paper(g, 'wo_note', 0, 1.86, 0.004, 0.98, 0.74);
  g.pop();
  g.push();
  g.sub(-X, 0, -1.0, PI / 2);
  paper(g, 'wo_rule', 0, 1.92, 0.004, 0.74, 0.45);
  g.pop();
  g.push();
  g.sub(X, 0, -5.0, -PI / 2);
  g.mat(K.paint, [0.2, 0.26, 0.36], 0.5, 0.3);
  g.box(-0.15, 1.24, 0, 0.15, 1.6, 0.17, 'b');
  g.mat(K.plain, [0.03, 0.03, 0.03], 0.8);
  g.box(-0.1, 1.602, 0.06, 0.1, 1.604, 0.085, 'd');
  paper(g, 'wo_box', 0, 1.42, 0.172, 0.26, 0.17);
  g.mat(K.metal, [0.5, 0.5, 0.5], 0.4, 0.8);
  g.box(-0.025, 1.23, 0.165, 0.025, 1.28, 0.19);
  g.pop();
  {
    const x = -4.75,
      z = -0.42;
    g.mat(K.metal, 0xc6cacc, 0.22, 0.9);
    g.lathe(
      x,
      z,
      [
        [0.17, 0.72],
        [0.17, 1.3],
        [0.18, 1.305],
        [0.16, 1.36],
        [0.02, 1.4],
      ],
      18,
    );
    g.box(x - 0.012, 0.8, z - 0.24, x + 0.012, 0.83, z - 0.16);
    iron();
    for (const [a, b] of [
      [-0.16, -0.16],
      [0.16, -0.16],
      [-0.16, 0.16],
      [0.16, 0.16],
    ])
      mcRod(g, [x + a, 0, z + b], [x + a * 0.9, 0.72, z + b * 0.9], 0.014, 5);
    g.mat(K.metal, 0xb4babc, 0.25, 0.9);
    g.lathe(
      x + 0.1,
      z - 0.26,
      [
        [0.026, 0.72],
        [0.034, 0.81],
        [0.031, 0.81],
        [0.026, 0.725],
      ],
      10,
    );
    iron();
    g.box(x - 0.2, 0.7, z - 0.32, x + 0.2, 0.72, z + 0.18);
  }
  f.done(ao);
  yield;
  /* lamps, wire in casing, rods of the fans */ for (const q of r.lamps)
    for (const s of [-1, 1]) {
      woTube(g, q[0] + s * q[3] * 0.52, q[1] + 0.03, q[2], 1.22);
      for (const e of [-0.5, 0.5]) {
        iron();
        mcRod(g, [q[0] + s * q[3] * 0.52 + e, q[1] + 0.07, q[2]], [q[0] + s * q[3] * 0.52 + e, H - 0.02, q[2]], 0.004, 3);
      }
    }
  for (const [x, z] of r.fans) {
    iron();
    g.lathe(
      x,
      z,
      [
        [0.012, H - 0.6],
        [0.012, H - 0.06],
        [0.06, H - 0.02],
        [0.06, H],
      ],
      8,
    );
  }
  g.mat(K.plain, [0.68, 0.65, 0.54], 0.7);
  g.box(-X, 3.42, -D, X, 3.45, -D + 0.02, 'b');
  f.done(ao);
  if (f.b.frame) r.fans.forEach(([x, z], i) => f.put('cfan', x, H - 0.62, z, { sp: i + 1, t1: tcol('#d9d2c0'), t2: tcol('#8a7a5a') }));
  yield;
  /* ---- the display: a steel box on two chains; its front hangs on hinges at the bottom ---- */
  {
    const { x, y, w, h, z0, z1 } = WOD,
      a = x - w / 2,
      b = x + w / 2;
    g.mat(K.paint, [0.16, 0.17, 0.18], 0.45, 0.5);
    g.box(a, y, z0, b, y + h, z0 + 0.02, 'b');
    g.box(a, y, z0 + 0.02, a + 0.02, y + h, z1, 'b');
    g.box(b - 0.02, y, z0 + 0.02, b, y + h, z1, 'b');
    g.box(a, y, z0 + 0.02, b, y + 0.02, z1, 'b');
    g.box(a, y + h - 0.02, z0 + 0.02, b, y + h, z1, 'b');
    g.quad([a, y, z0], [a, y + h, z0], [b, y + h, z0], [b, y, z0]);
    iron();
    for (const u of [a + 0.15, b - 0.15]) mcRod(g, [u, y + h, z0 + 0.1], [u, H - 0.22, z0 + 0.1], 0.006, 4);
    /* inside: a green board with relays and a row of clips, a transformer, a flat cable, dust, and the empty socket */ g.mat(
      K.plain,
      [0.07, 0.24, 0.14],
      0.5,
    );
    g.box(x - 0.46, y + 0.1, z0 + 0.02, x + 0.3, y + 0.46, z0 + 0.028, 'b');
    for (let i = 0; i < 9; i++) {
      g.mat(K.plain, i % 3 ? [0.06, 0.06, 0.07] : [0.62, 0.6, 0.54], 0.4);
      g.box(x - 0.42 + i * 0.078, y + 0.3, z0 + 0.028, x - 0.375 + i * 0.078, y + 0.36 + (i % 2) * 0.04, z0 + 0.06, 'b');
    }
    brass();
    for (let i = 0; i < 14; i++) g.box(x - 0.43 + i * 0.05, y + 0.13, z0 + 0.028, x - 0.41 + i * 0.05, y + 0.16, z0 + 0.042, 'b');
    g.mat(K.metal, [0.3, 0.28, 0.26], 0.6, 0.6);
    g.box(x + 0.36, y + 0.08, z0 + 0.02, x + 0.56, y + 0.28, z0 + 0.15, 'b');
    g.mat(K.brass, [0.62, 0.34, 0.18], 0.4, 0.8);
    g.box(x + 0.385, y + 0.115, z0 + 0.15, x + 0.535, y + 0.245, z0 + 0.165, 'b');
    g.mat(K.cable, [0.5, 0.08, 0.06], 0.6);
    g.tube(
      [
        [x + 0.36, y + 0.2, z0 + 0.08],
        [x + 0.32, y + 0.26, z0 + 0.1],
        [x + 0.24, y + 0.22, z0 + 0.05],
      ],
      0.005,
      4,
    );
    g.mat(K.plain, [0.85, 0.83, 0.76], 0.5);
    g.box(x + 0.1, y + 0.18, z0 + 0.028, x + 0.2, y + 0.24, z0 + 0.055, 'b');
    f.done();
    /* its front, that can be let down, the dark digits, the lit ones */ woPart(f, r, 'flap', () => {
      g.mat(K.paint, [0.14, 0.15, 0.16], 0.4, 0.5);
      for (const [p, q, s, t] of [
        [a, y, b, y + 0.035],
        [a, y + h - 0.1, b, y + h],
        [a, y + 0.035, a + 0.035, y + h - 0.1],
        [b - 0.035, y + 0.035, b, y + h - 0.1],
      ])
        g.box(p, q, z1, s, t, z1 + 0.022);
      g.mat(K.plain, [0.03, 0.008, 0.008], 0.12);
      g.box(a + 0.035, y + 0.035, z1 + 0.002, b - 0.035, y + h - 0.1, z1 + 0.01);
      woPic(
        g,
        'wo_tok',
        [a + 0.02, y + h - 0.092, z1 + 0.0225],
        [b - 0.02, y + h - 0.092, z1 + 0.0225],
        [b - 0.02, y + h - 0.008, z1 + 0.0225],
        [a + 0.02, y + h - 0.008, z1 + 0.0225],
      );
      g.mat(K.plain, [0.075, 0.014, 0.012], 0.2);
      woSeg(g, z1 + 0.0108);
    });
    woPart(f, r, 'seg', () => {
      g.mat(K.ceramic, [1, 0.07, 0.035], 0.2, 0, 0.4);
      woSeg(g, z1 + 0.0116);
    });
    woPart(f, r, 'plug', () => {
      g.mat(K.cable, [0.55, 0.53, 0.5], 0.6);
      for (let i = 0; i < 4; i++)
        g.tube(
          [
            [x - 0.3, y + 0.115, z0 + 0.045 + i * 0.006],
            [x - 0.12, y + 0.075, z0 + 0.075 + i * 0.006],
            [x + 0.1, y + 0.1, z0 + 0.08 + i * 0.006],
            [x + 0.15, y + 0.21, z0 + 0.07 + i * 0.004],
          ],
          0.0024,
          3,
        );
      g.mat(K.plain, [0.88, 0.86, 0.8], 0.4);
      g.box(x + 0.105, y + 0.185, z0 + 0.056, x + 0.195, y + 0.235, z0 + 0.085);
    });
  }
  /* the steps: two treads of steel, folded against the wall or put under the display */ woPart(
    f,
    r,
    'stool',
    () => {
      g.mat(K.paint, [0.62, 0.58, 0.2], 0.5, 0.3);
      g.box(-0.21, 0.47, -0.13, 0.21, 0.5, 0.13);
      g.box(-0.2, 0.22, 0.14, 0.2, 0.25, 0.33);
      for (const u of [-0.19, 0.19]) {
        mcRod(g, [u, 0.47, 0.11], [u, 0, 0.36], 0.013, 5);
        mcRod(g, [u, 0.47, -0.11], [u, 0, -0.22], 0.013, 5);
      }
      g.mat(K.rubber, [0.06, 0.06, 0.06], 0.9);
      g.box(-0.19, 0.5, -0.11, 0.19, 0.504, 0.11, 'd');
    },
    ao,
  );
  f.solid(-X, -6.3, X, -5.52, 1.6);
  for (const [x, z, a] of WOB)
    Math.abs(Math.sin(a)) > 0.5 ? f.solid(x - 0.24, z - 1.1, x + 0.28, z + 1.1, 0.9) : f.solid(x - 1.1, z - 0.24, x + 1.1, z + 0.28, 0.9);
  f.solid(2.94, -1.28, 3.9, -0.68, 0.9);
  f.solid(-4.95, -0.7, -4.5, 0, 1.3);
}

/* ---------- the reading room ---------- */
function* woRead(f, r) {
  const g = f.g,
    R = f.R,
    X = r.w / 2,
    D = r.d,
    H = r.h,
    ao = woAo(r),
    teak = (k = 1) => g.mat(K.wood, [0.58 * k, 0.36 * k, 0.22 * k], 0.34),
    brass = () => g.mat(K.plain, [0.6, 0.43, 0.17], 0.3, 0.85),
    iron = () => g.mat(K.plain, [0.05, 0.06, 0.058], 0.5, 0.3);
  f.fr(0, 0, 0, 0);
  woShell(
    f,
    g,
    r,
    {
      f: [
        [-2.3, -0.7, 0.95, 3],
        [0.7, 2.3, 0.95, 3],
      ],
      r: [],
      l: [[-4.3, -3.1, 0, 2.4]],
    },
    [0.42, 0.33, 0.2],
  );
  teak(0.9);
  g.box(-X - 0.02, 0, -3.1, -X + 0.03, 2.5, -3.0, 'dl');
  g.box(-X - 0.02, 0, -4.4, -X + 0.03, 2.5, -4.3, 'dl');
  g.box(-X - 0.02, 2.4, -4.3, -X + 0.03, 2.5, -3.1, 'l');
  f.done(ao);
  yield;
  /* racks: right wall, back wall, and one row that stands free with files on both sides */
  f.fr(X - 0.04, 0, -4.55, -PI / 2);
  yield* woRack(f, g, -3.1, 3.1, 0, 0.4, 2.72, R);
  f.fr(0, 0, 0, 0);
  yield* woRack(f, g, -X + 0.06, X - 0.5, -D + 0.04, 0.42, 2.72, R);
  yield* woRack(f, g, -1.75, 1.45, -6.9, 0.52, 2.18, R, true);
  f.fr(0, 0, 0, 0);
  /* the ladder that leans at the racks */ teak(1.25);
  for (const u of [-0.21, 0.21]) mcRod(g, [1.72, 0, -6.6 + u], [2.5, 2.62, -6.6 + u], 0.024, 6);
  for (let i = 1; i < 9; i++) {
    const t = i / 9;
    mcRod(g, [lerp(1.72, 2.5, t), 2.62 * t, -6.81], [lerp(1.72, 2.5, t), 2.62 * t, -6.39], 0.015, 5);
  }
  f.done(ao);
  yield;
  /* the long table: a leather top, drawers, a brass rail, the lamp with its green glass, open register, reading glass, slips of paper */
  {
    const { x, z, hw, hl } = WOT,
      y = 0.77;
    teak();
    g.box(x - hw, y - 0.045, z - hl, x + hw, y, z + hl);
    g.mat(K.leather, [0.12, 0.24, 0.16], 0.5);
    g.box(x - hw + 0.09, y, z - hl + 0.09, x + hw - 0.09, y + 0.003, z + hl - 0.09, 'd');
    teak(0.85);
    g.box(x - hw + 0.06, y - 0.15, z - hl + 0.06, x + hw - 0.06, y - 0.045, z + hl - 0.06, 'td');
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        g.lathe(
          x + a * (hw - 0.1),
          z + b * (hl - 0.1),
          [
            [0.03, 0],
            [0.045, 0.06],
            [0.028, 0.14],
            [0.042, 0.34],
            [0.05, 0.44],
            [0.032, 0.52],
            [0.05, 0.62],
          ],
          10,
        );
    for (let i = 0; i < 3; i++)
      for (const s of [-1, 1]) {
        brass();
        g.ball(x + s * (hw - 0.045), y - 0.1, z - 0.9 + i * 0.9, 0.016, 0.016, 6, 4, null, -1);
      }
    brass();
    g.lathe(
      x,
      z,
      [
        [0.1, y + 0.003],
        [0.1, y + 0.02],
        [0.03, y + 0.05],
        [0.014, y + 0.09],
        [0.012, y + 0.36],
        [0.03, y + 0.38],
        [0.01, y + 0.4],
      ],
      16,
    );
    g.tube(
      [
        [x, y + 0.36, z - 0.16],
        [x, y + 0.385, z],
        [x, y + 0.36, z + 0.16],
      ],
      0.008,
      5,
    );
    g.mat(K.ceramic, [0.06, 0.34, 0.18], 0.1, 0, 0.02);
    {
      const n = 8,
        r0 = 0.095;
      for (const [s, k] of [
        [1, 1],
        [-1, 0.7],
      ])
        for (let i = 0; i < n; i++) {
          const a = (PI * i) / n,
            b = (PI * (i + 1)) / n,
            q = (t, e) => [x + Math.cos(t) * r0, y + 0.33 + Math.sin(t) * r0 * 0.85, z + e * 0.22],
            P = [q(a, 1), q(a, -1), q(b, -1), q(b, 1)];
          s < 0 && g.mat(K.ceramic, [0.85, 0.92, 0.82], 0.2, 0, 0.1);
          g.quad(...(s > 0 ? P : P.reverse()));
        }
      for (const s of [-1, 1]) {
        g.mat(K.ceramic, [0.06, 0.34, 0.18], 0.1);
        const P = [];
        for (let i = 0; i <= 8; i++) P.push([Math.cos((PI * i) / 8) * r0, y + 0.33 + Math.sin((PI * i) / 8) * r0 * 0.85]);
        g.push();
        g.sub(x, 0, z + s * 0.22, s > 0 ? 0 : PI);
        g.extrude(P, [], -0.003, 0.001, true);
        g.pop();
      }
    }
    g.push();
    g.sub(x + 0.03, y + 0.003, z + 0.72, PI / 2 + 0.06);
    g.mat(K.cotton, [0.34, 0.1, 0.08], 0.9);
    g.box(-0.31, 0, -0.215, 0.31, 0.012, 0.215, 'd');
    g.mat(K.plain, [0.8, 0.72, 0.54], 0.9);
    for (const s of [-1, 1]) {
      const P = [
        [0, 0.012],
        [s * 0.29, 0.012],
        [s * 0.29, 0.034],
        [s * 0.12, 0.05],
        [0, 0.034],
      ];
      g.push();
      g.sub(0, 0, 0, 0);
      g.extrude(P, [], -0.2, 0.2, true);
      g.pop();
      const a = [
        [0, 0.0345],
        [0.12, 0.0505],
        [0.29, 0.0345],
      ];
      for (let i = 0; i < 2; i++) {
        const [p, q] = [a[i], a[i + 1]],
          u0 = s > 0 ? 0.5 + p[0] / 0.58 : 0.5 - q[0] / 0.58,
          u1 = s > 0 ? 0.5 + q[0] / 0.58 : 0.5 - p[0] / 0.58,
          l = s > 0 ? p : q,
          m = s > 0 ? q : p;
        woPic(
          g,
          'wo_open',
          [s * l[0], l[1], 0.2],
          [s * m[0], m[1], 0.2],
          [s * m[0], m[1], -0.2],
          [s * l[0], l[1], -0.2],
          [u0, 0, u1, 1],
          0.85,
        );
      }
    }
    g.pop();
    g.push();
    g.sub(x - 0.28, y + 0.006, z + 0.35, 0.5);
    brass();
    g.extrude(
      ring(0, 0, 0.05, 18).map(p => p),
      [ring(0, 0, 0.043, 18)],
      0,
      0.001,
    );
    g.pop();
    {
      const c = [x - 0.28, y + 0.01, z + 0.3],
        P = [];
      for (let i = 0; i <= 18; i++) {
        const a = (i / 18) * TAU;
        P.push([c[0] + Math.cos(a) * 0.047, c[1], c[2] + Math.sin(a) * 0.047]);
      }
      brass();
      g.tube(P, 0.004, 4);
      teak(0.5);
      mcRod(g, [c[0] + 0.05, c[1], c[2] + 0.02], [c[0] + 0.15, c[1], c[2] + 0.06], 0.008, 6);
      g.mat(K.ceramic, [0.7, 0.78, 0.76], 0.03);
      g.disc(c[0], c[1] - 0.002, c[2], 0.045, 14);
    }
    for (const [u, v, a] of [
      [-0.2, -0.55, 0.3],
      [0.25, -0.8, -0.4],
      [-0.25, -1.1, 0.1],
    ]) {
      g.push();
      g.sub(x + u, y + 0.004, z + v, a);
      g.mat(K.plain, [0.84, 0.79, 0.64], 0.9);
      g.box(-0.1, 0, -0.14, 0.1, 0.004 + 0.02 * Math.abs(a), 0.14, 'd');
      g.pop();
    }
    woBundle(g, x + 0.18, y + 0.004, z - 1.12, 0.34, 0.16, 0.28, [0.46, 0.06, 0.05], R);
    f.done(ao);
    f.solid(x - hw - 0.02, z - hl - 0.02, x + hw + 0.02, z + hl + 0.02, 0.9);
  }
  for (const i of [0, 1, 2, 3, 4]) {
    const [, x, , z, a] = WARD.AT('table', i);
    woChair(g, x + (a < 0 ? 0.1 : -0.1), z, a, 0.9 + 0.2 * R());
    f.solid(x - 0.22, z - 0.22, x + 0.22, z + 0.22, 0.5);
  }
  f.done(ao);
  yield;
  /* the record keeper's desk: glass over a green cloth, telephone with a dial, trays, stamps on their carousel, a bell, a plate */
  {
    const x = -1.55,
      z = -1.78,
      y = 0.76;
    teak(1.05);
    g.box(x - 0.72, y - 0.04, z - 0.36, x + 0.72, y, z + 0.36);
    teak(0.85);
    for (const s of [-1, 1]) {
      g.box(x + s * 0.52 - 0.17, 0.05, z - 0.32, x + s * 0.52 + 0.17, y - 0.04, z + 0.32, 't');
      for (let i = 0; i < 3; i++) {
        teak(1.1);
        g.box(x + s * 0.52 - 0.14, 0.1 + i * 0.205, z + 0.32, x + s * 0.52 + 0.14, 0.28 + i * 0.205, z + 0.332, 'b');
        brass();
        g.box(x + s * 0.52 - 0.03, 0.18 + i * 0.205, z + 0.332, x + s * 0.52 + 0.03, 0.195 + i * 0.205, z + 0.345, 'b');
        teak(0.85);
      }
    }
    g.box(x - 0.35, 0.28, z - 0.32, x + 0.35, y - 0.04, z - 0.3);
    g.mat(K.cotton, [0.1, 0.26, 0.17], 0.9);
    g.box(x - 0.62, y, z - 0.28, x + 0.3, y + 0.002, z + 0.28, 'd');
    g.mat(K.ceramic, [0.3, 0.42, 0.36], 0.04);
    g.box(x - 0.63, y + 0.002, z - 0.29, x + 0.31, y + 0.006, z + 0.29, 'd');
    /* telephone, black, heavier than it looks */ g.push();
    g.sub(x + 0.4, y, z + 0.08, PI + 0.25);
    g.mat(K.plain, [0.012, 0.012, 0.014], 0.16);
    g.extrude(
      [
        [-0.11, 0],
        [0.11, 0],
        [0.115, 0.02],
        [0.07, 0.105],
        [0.04, 0.115],
        [-0.04, 0.115],
        [-0.07, 0.105],
        [-0.115, 0.02],
      ],
      [],
      -0.085,
      0.075,
      true,
    );
    g.push();
    g.sub(0, 0.062, 0.077);
    g.extrude(ring(0, 0, 0.05, 20), [], -0.004, 0.01);
    g.mat(K.metal, 0xb9bdbf, 0.3, 0.9);
    g.extrude(
      ring(0, 0, 0.046, 20),
      Array.from({ length: 10 }, (_, i) => {
        const a = -0.4 + i * 0.48;
        return ring(Math.sin(a) * 0.034, Math.cos(a) * 0.034, 0.0068, 7);
      }),
      0.01,
      0.013,
    );
    g.mat(K.plain, [0.85, 0.82, 0.72], 0.6);
    g.extrude(ring(0, 0, 0.018, 14), [], 0.013, 0.015);
    g.pop();
    g.mat(K.plain, [0.012, 0.012, 0.014], 0.16);
    for (const s of [-1, 1]) {
      g.box(s * 0.075 - 0.012, 0.105, -0.03, s * 0.075 + 0.012, 0.14, 0.03, 'd');
      g.ball(s * 0.105, 0.148, 0, 0.032, 0.026, 9, 5, null, -1);
    }
    g.tube(
      [
        [-0.1, 0.165, 0],
        [-0.05, 0.185, 0],
        [0.05, 0.185, 0],
        [0.1, 0.165, 0],
      ],
      0.014,
      8,
    );
    g.mat(K.cable, [0.02, 0.02, 0.02], 0.6);
    const P = [];
    for (let i = 0; i <= 40; i++)
      P.push([
        -0.12 - 0.05 * Math.sin((i / 40) * PI) + 0.006 * Math.cos(i * 1.3),
        0.14 * (1 - i / 40) + 0.006 + 0.02 * Math.sin((i / 40) * PI),
        -0.02 - i * 0.0022 + 0.006 * Math.sin(i * 1.3),
      ]);
    g.tube(P, 0.0028, 4);
    g.pop();
    for (const [u, v, n] of [
      [-0.5, 0.14, 5],
      [-0.5, -0.16, 3],
    ]) {
      g.mat(K.metal, [0.3, 0.34, 0.32], 0.5, 0.5);
      g.box(x + u - 0.13, y + 0.006, z + v - 0.13, x + u + 0.13, y + 0.016, z + v + 0.13);
      for (let i = 0; i < n; i++) {
        g.mat(K.cotton, i & 1 ? [0.6, 0.52, 0.36] : [0.42, 0.3, 0.18], 0.9);
        const e = R.r(-0.012, 0.012);
        g.box(x + u - 0.115 + e, y + 0.016 + i * 0.014, z + v - 0.115, x + u + 0.115 + e, y + 0.029 + i * 0.014, z + v + 0.12, 'd');
      }
    }
    g.mat(K.metal, 0x9aa0a2, 0.3, 0.9);
    mcRod(g, [x + 0.08, y + 0.006, z - 0.16], [x + 0.08, y + 0.16, z - 0.16], 0.005, 5);
    teak(0.5);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      g.lathe(
        x + 0.08 + Math.sin(a) * 0.045,
        z - 0.16 + Math.cos(a) * 0.045,
        [
          [0.012, y + 0.06],
          [0.012, y + 0.075],
          [0.006, y + 0.085],
          [0.009, y + 0.125],
          [0.003, y + 0.135],
        ],
        6,
      );
    }
    g.mat(K.plain, [0.08, 0.06, 0.22], 0.6);
    g.box(x - 0.1, y + 0.006, z - 0.22, x + 0.01, y + 0.02, z - 0.13);
    teak(0.6);
    g.box(x - 0.2, y, z + 0.3, x + 0.16, y + 0.055, z + 0.33);
    g.mat(K.brass, [0.7, 0.56, 0.3], 0.35, 0.8);
    g.box(x - 0.185, y + 0.01, z + 0.33, x + 0.145, y + 0.048, z + 0.332, 'b');
    f.solid(x - 0.74, z - 0.38, x + 0.74, z + 0.38, 0.9);
    woChair(g, x, -0.98, PI, 0.8);
    woChair(g, x + 0.1, -2.62, 0, 1.05);
    f.done(ao);
    yield;
  }
  /* a portrait of nobody, a calendar, the clock with its long case, lamps and fan */
  g.push();
  g.sub(-X, 0, -1.5, PI / 2);
  woPic(g, 'wo_note', [-0.4, 1.62, 0.004], [0.4, 1.62, 0.004], [0.4, 2.22, 0.004], [-0.4, 2.22, 0.004]);
  g.pop();
  g.push();
  g.sub(-X, 0, -5.4, PI / 2);
  teak(0.7);
  g.box(-0.14, 1.35, 0, 0.14, 2.35, 0.12, 'b');
  g.extrude(
    [
      [-0.17, 2.35],
      [0.17, 2.35],
      [0, 2.52],
    ],
    [],
    0,
    0.13,
  );
  g.mat(K.ceramic, 0xf2ead2, 0.3);
  g.push();
  g.sub(0, 2.15, 0.121);
  g.extrude(ring(0, 0, 0.105, 20), [], 0, 0.004);
  g.mat(K.plain, [0.05, 0.04, 0.03], 0.6);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU,
      s = Math.sin(a),
      c = Math.cos(a);
    g.quad(
      [s * 0.08 - c * 0.003, c * 0.08 + s * 0.003, 0.005],
      [s * 0.08 + c * 0.003, c * 0.08 - s * 0.003, 0.005],
      [s * 0.097 + c * 0.003, c * 0.097 - s * 0.003, 0.005],
      [s * 0.097 - c * 0.003, c * 0.097 + s * 0.003, 0.005],
    );
  }
  g.pop();
  g.mat(K.ceramic, [0.1, 0.1, 0.09], 0.05);
  g.box(-0.09, 1.45, 0.12, 0.09, 1.98, 0.122, 'b');
  brass();
  g.push();
  g.sub(0, 1.6, 0.124);
  g.extrude(ring(0, 0, 0.045, 14), [], 0, 0.004);
  g.pop();
  g.box(-0.003, 1.62, 0.1235, 0.003, 1.96, 0.125, 'b');
  g.pop();
  f.done(ao);
  f.fr(-X, 0, -5.4, PI / 2);
  woPart(
    f,
    r,
    'hands',
    () => {
      g.mat(K.plain, [0.03, 0.03, 0.03], 0.5);
      g.quad([-0.005, 2.13, 0.1275], [0.005, 2.13, 0.1275], [0.003, 2.215, 0.1275], [-0.003, 2.215, 0.1275]);
      g.quad([-0.004, 2.12, 0.1285], [0.004, 2.12, 0.1285], [0.002, 2.242, 0.1285], [-0.002, 2.242, 0.1285]);
    },
    ao,
  );
  f.fr(0, 0, 0, 0);
  for (const q of r.lamps) {
    woTube(g, q[0], q[1] + 0.03, q[2], 1.22);
    for (const e of [-0.5, 0.5]) {
      iron();
      mcRod(g, [q[0] + e, q[1] + 0.07, q[2]], [q[0] + e, H - 0.02, q[2]], 0.004, 3);
    }
  }
  for (const [x, z] of r.fans) {
    iron();
    g.lathe(
      x,
      z,
      [
        [0.012, H - 0.6],
        [0.012, H - 0.06],
        [0.06, H - 0.02],
        [0.06, H],
      ],
      8,
    );
  }
  f.done(ao);
  if (f.b.frame) r.fans.forEach(([x, z]) => f.put('cfan', x, H - 0.62, z, { sp: 1, t1: tcol('#6a4a30'), t2: tcol('#b89a5a') }));
  woPart(f, r, 'bulb', () => {
    g.mat(K.ceramic, [1, 0.86, 0.62], 0.2, 0, 0.98);
    g.tube(
      [
        [WOT.x, 1.085, WOT.z - 0.15],
        [WOT.x, 1.085, WOT.z + 0.15],
      ],
      0.014,
      7,
    );
  });
  f.solid(X - 0.46, -7.7, X, -1.4, 2.5);
  f.solid(-X, -D, X, -7.92, 2.5);
  f.solid(-1.78, -6.92, 1.48, -6.36, 2.2);
}

/* ---------- the parts that move ---------- */
const woSet = () => {
  const W = WARD,
    h = W.r && W.r[0];
  if (!h || !h.ready) return;
  const { y, z1 } = WOD,
    a = W.fl * 1.9,
    c = Math.cos(a),
    s = Math.sin(a),
    rot = (u, v) => [y + (u - y) * c - (v - z1) * s, z1 + (u - y) * s + (v - z1) * c],
    S = String(Math.max(0, W.n | 0) % 1000).padStart(3, '0'),
    on = [];
  for (const ch of S) for (let i = 0; i < 7; i++) on.push(W.on && (WODIG[+ch] >> i) & 1);
  homeMove(h, 'flap', (x, u, v) => {
    const q = rot(u, v);
    return [x, q[0], q[1]];
  });
  let n = 0;
  homeMove(h, 'seg', (x, u, v) => {
    const k = n++ >> 2,
      q = rot(u, on[k] ? v : v - 0.006);
    return [x, q[0], q[1]];
  });
  const d = 1 - W.pl;
  homeMove(h, 'plug', (x, u, v) => {
    const t = clamp((x - (WOD.x - 0.3)) / 0.45, 0, 1);
    return [x - 0.05 * d * t, u - 0.15 * d * t * t, v + 0.06 * d * t];
  });
  homeMove(
    h,
    'stool',
    W.st ? (x, u, v) => [x + WARD.AT('stool')[1], u, v + WARD.AT('stool')[3]] : (x, u, v) => [-4.3 + v * 0.4, u, -5.32 + x],
  );
};
WARD.token = n => {
  WARD.n = n;
  woSet();
};
WARD.digits = k => {
  WARD.on = k ? 1 : 0;
  woSet();
};
WARD.flap = k => {
  WARD.fl = clamp(k, 0, 1);
  woSet();
};
WARD.plug = k => {
  WARD.pl = clamp(k, 0, 1);
  woSet();
};
WARD.stool = k => {
  const W = WARD;
  W.st = k ? 1 : 0;
  woSet();
  if (!W.ssol && k) {
    const p = W.at('stool');
    W.ssol = [bodySolid(p[0], p[2], 0.24, 0.28, WHS.yaw, p[1], p[1] - 0.6)];
  }
  if (W.ssol) for (const i of W.ssol) SOLID.h[i] = k ? W.at('stool')[1] : -9;
};
WARD.lamp = k => {
  WARD.lk = clamp(k, 0, 1);
};
WARD.light = k => {
  WARD.tl = clamp(k, 0, 1);
};
WARD.run = k => {
  WARD.go = k ? 1 : 0;
};
WARD.state = () => ({ n: WARD.n, on: WARD.on, run: WARD.go, plug: WARD.pl });

/* ---------- hours, making and giving back ---------- */
/* Monday to Friday, ten to half past five; the first day of the story is a Monday */
const woHours = () => {
  const h = hourNow(),
    d = typeof CANON !== 'undefined' && CANON.day ? (CANON.day() - 1) % 7 : 0;
  return d < 5 && h >= 10 && h < 17.5;
};
const woIn = (x, y, z) => {
  const W = WHS;
  if (!WARD.r || y < CURB + W.fl - 0.4 || y > CURB + W.fl + 3.4) return 0;
  const [u, v] = W.l(x, z),
    e = v + W.gal + 0.27;
  if (e > 0.12 || e < -8.45) return 0;
  return u > W.hall[0] - W.hall[1] - 0.05 && u < W.hall[0] + W.hall[1] + 0.2
    ? 1
    : u >= W.hall[0] + W.hall[1] + 0.2 && u < W.read[0] + W.read[1] + 0.05
      ? 2
      : 0;
};
function* woMake() {
  const W = WARD;
  for (let i = 0; i < 2; i++) {
    const r = W.r[i];
    r.solids.length = 0;
    r.rg = {};
    r.ready = 0;
    yield* r.mk ? homeBuild(r) : homeBuildPlain(r);
  }
  const y0 = CURB + WHS.fl;
  if (!W.sol.length)
    for (const [i, R] of [
      [0, 'H'],
      [1, 'R'],
    ])
      for (const q of W.r[i].solids) {
        const p = WARD.p(R, (q[0] + q[2]) / 2, 0, (q[1] + q[3]) / 2);
        W.sol.push([bodySolid(p[0], p[2], (q[2] - q[0]) / 2, (q[3] - q[1]) / 2, WHS.yaw, y0 + q[4], y0 - 0.3), y0 + q[4]]);
      }
  else for (const [i, h] of W.sol) SOLID.h[i] = h;
  W.ready = 1;
  if (WHS.dark) WHS.dark.visible = false;
  woSet();
  W.ph = -1;
  W.bulb = -1;
}
function woDrop() {
  const W = WARD;
  if (!W.ready) return;
  for (const r of W.r) {
    if (r.slot && r.slot.m) r.slot.m.visible = false;
    r.ready = 0;
  }
  W.ready = 0;
  W.job = null;
  for (const [i] of W.sol) SOLID.h[i] = -9;
  if (WHS.dark) WHS.dark.visible = true;
}
WARD.open = k => {
  const W = WARD;
  W.want = k ? 1 : 0;
  if (!k || !W.r) return 0;
  if (!W.ready) {
    W.job = W.job || woMake();
    while (!W.job.next().done);
    W.job = null;
  }
  W.door = 1;
  return 1;
};
/* two leaves of teak, hinge at x = 0 */
function woLeafGeo() {
  const g = new GB(900),
    W = 0.86,
    B = (...a) => g.box(...a);
  g.mat(K.wood, [0.62, 0.4, 0.26], 0.45);
  B(0, 0.02, -0.022, W, 2.36, 0.022);
  for (const s of [-1, 1])
    for (const [a, b] of [
      [0.14, 0.72],
      [0.86, 1.52],
      [1.66, 2.24],
    ]) {
      g.mat(K.wood, [0.7, 0.46, 0.3], 0.45);
      B(0.12, a, s > 0 ? 0.022 : -0.036, W - 0.12, b, s > 0 ? 0.036 : -0.022);
      g.mat(K.wood, [0.56, 0.36, 0.23], 0.45);
      B(0.18, a + 0.06, s > 0 ? 0.036 : -0.044, W - 0.18, b - 0.06, s > 0 ? 0.044 : -0.036);
    }
  g.mat(K.plain, [0.6, 0.43, 0.17], 0.32, 0.85);
  for (const s of [-1, 1]) {
    B(W - 0.1, 1.02, s > 0 ? 0.022 : -0.03, W - 0.05, 1.22, s > 0 ? 0.03 : -0.022);
    g.tube(
      [
        [W - 0.075, 1.12, s * 0.03],
        [W - 0.075, 1.12, s * 0.075],
        [W - 0.18, 1.12, s * 0.075],
      ],
      0.008,
      5,
    );
  }
  return g.geo();
}
const woLeaves = a => {
  const m = WARD.leaf;
  if (!m) return;
  for (let i = 0; i < 2; i++) {
    const s = i ? -1 : 1,
      [x, z] = WHS.w(-s * 0.87, -WHS.gal - 0.1);
    mkA.makeRotationY(WHS.yaw + (i ? PI - a * 1.62 : a * 1.62)).setPosition(x, CURB + WHS.fl, z);
    m.setMatrixAt(i, mkA);
  }
  m.instanceMatrix.needsUpdate = true;
};
HOOK.load.push(() => {
  if (!WHS.far.length) return;
  const O = (id, R, w, rc, lamps, fans, gen, lc, li) => {
    const [x, y, z] = WARD.p(R, 0, 0, 0),
      r = homeRoom({
        id,
        x,
        y,
        z,
        yaw: WHS.yaw,
        w,
        d: 8.4,
        h: 4,
        sd: 1912 - id,
        rc,
        gal: [3.2, 2.0, 0.4],
        lamps,
        fans,
        gen,
        lc,
        li,
        hor: 0.9,
        lampK: 1,
      });
    if (MAT.room && MAT.room.uniforms) {
      r.mat = homeMat(r.rc, r.gal);
      const s = typeof ownSlot === 'function' ? ownSlot(id === -92 ? 36000 : 50000) : null;
      if (s) {
        s.m.material = r.mat;
        s.m.userData.lm = 'ward ' + (id === -92 ? 'hall' : 'reading room');
        s.m.visible = false;
        r.mk = () => {
          s.b.reset();
          return s;
        };
      }
    }
    return r;
  };
  WARD.r = [
    O(
      -92,
      'H',
      WHS.hall[1] * 2,
      [
        [0.45, 0, 2.35, 3],
        [-4.35, 0.95, -2.45, 3],
        [3.3, 0.95, 4.5, 3],
      ],
      [
        [-0.4, 3.3, -3.0, 1.9],
        [-0.4, 3.3, -7.0, 1.9],
      ],
      [
        [-3.0, -4.35],
        [3.2, -4.35],
      ],
      woHall,
      [0.95, 1, 0.95],
      0.95,
    ),
    O(
      -93,
      'R',
      WHS.read[1] * 2,
      [
        [-2.3, 0.95, -0.7, 3],
        [0.7, 0.95, 2.3, 3],
      ],
      [
        [0, 3.3, -2.2, 0.6],
        [-0.2, 3.3, -7.4, 0.6],
      ],
      [[-0.6, -4.4]],
      woRead,
      [1, 0.96, 0.84],
      0.85,
    ),
  ];
  const m = (WARD.leaf = new THREE.InstancedMesh(woLeafGeo(), MAT.kit, 2));
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  m.userData.lm = 'ward door';
  onceOnGPU(m.geometry);
  scene.add(m);
  WARD.da = -1;
});
if (typeof roomWhere === 'function') {
  const f = roomWhere;
  roomWhere = function () {
    if (WALK.now && WARD.r && WARD.r.includes(WALK.now)) WALK.now = null;
    f();
    if (!WALK.now && WARD.ready) {
      const i = woIn(PL.x, PL.y, PL.z);
      if (i) WALK.now = WARD.r[i - 1];
    }
  };
}

/* ---------- everyday people: two clerks, the man with the tokens, those who wait, a reader, the record keeper, the writer of applications on the veranda ---------- */
function woFolk() {
  const L = (WARD.ppl = []),
    m = (k, i, role, st, hold) => {
      const q = WARD.at(k, i),
        p = extra(q[0], q[2], q[3], { role, st: st === 'sit' ? 'sit' : 'idle', stay: 1 });
      p.y = q[1];
      p.st = p.st0 = st;
      if (hold) p.ho = hold;
      L.push(p);
      return p;
    };
  m('clerk', 0, 'office', 'idle');
  m('clerk', 1, 'officeF', 'talk');
  m('counter', 1, 'uncle', 'talk');
  {
    const p = m('token', 0, 'man', 'sit'),
      q = WARD.p('H', 3.42, 0, -0.46);
    p.x = q[0];
    p.z = q[2];
    p.yaw = wrapA(WHS.yaw + PI);
  }
  const B = [
    [1, 'ajoba'],
    [2, 'saree'],
    [6, 'student'],
    [9, 'aaji'],
    [13, 'kurta'],
    [17, 'man'],
  ];
  for (const [i, r] of B.slice(0, [3, 4, 6, 6][Q.level])) m('bench', i, r, 'sit');
  m('keeper', 0, 'ajoba', 'sit');
  if (Q.level) m('table', 1, 'student', 'sit');
  {
    const [x, z] = WHS.w(8.45, -1.84),
      p = extra(x, z, WHS.yaw, { role: 'uncle', st: 'sit', stay: 1 });
    p.y = CURB + WHS.fl;
    p.st = p.st0 = 'sit';
    L.push(p);
  }
  if (Q.level) {
    const [x, z] = WHS.w(7.45, -1.3),
      p = extra(x, z, WHS.yaw + PI / 2, { role: 'saree', st: 'listen', stay: 1 });
    p.y = CURB + WHS.fl;
    p.st = p.st0 = 'listen';
    L.push(p);
  }
}
const woFolkOff = () => {
  if (!WARD.ppl) return;
  for (const p of WARD.ppl) if (!p.gone) p.gone = true;
  WARD.ppl = null;
};
WARD.folk = k => {
  WARD.fk = k ? 1 : 0;
  if (!k) woFolkOff();
};
HOOK.sim.push(dt => {
  const W = WARD;
  if (!W.r || (W.t = (W.t || 0) - dt) > 0) return;
  W.t = 0.5;
  const d = hyp(PL.x - WHS.x, PL.z - WHS.z),
    o = woHours() || W.want,
    inn = woIn(PL.x, PL.y, PL.z);
  if (d > 220 && !W.want) {
    if (W.ppl) woFolkOff();
    return;
  }
  W.door = o || inn ? 1 : 0;
  const busy = GAME.war || (W.want && !W.fk) || (typeof SC !== 'undefined' && SC.on);
  if (W.ppl && (!o || busy || d > 90)) woFolkOff();
  else if (!W.ppl && o && !busy && d < 48 && W.ready) woFolk();
  if (W.go && o) {
    if ((W.nt = (W.nt ?? 20) - 0.5) < 0) {
      W.nt = 18 + 30 * hash(W.n * 3.1);
      W.token((W.n % 999) + 1);
      const p = W.p('H', -0.4, 3, -5.8);
      if (d < 30 && SND.shot) SND.shot('bell', { x: p[0], z: p[2], ref: 4, max: 25, g: 0.25, rate: 1.7 });
    }
  }
});
HOOK.draw.push(dt => {
  const W = WARD,
    C = camera.position;
  if (!W.r) return;
  const d = hyp(C.x - WHS.x, C.z - WHS.z);
  /* the near side of the house */ {
    const N = WHS,
      on = d < (N.on ? N.R1 : N.R0 + 10);
    if (!N.done && d < N.R0 + 40) {
      N.gen = N.gen || whFine(whAdd);
      const t = performance.now();
      do {
        if (N.gen.next().done) {
          N.done = true;
          N.gen = null;
          break;
        }
      } while (performance.now() - t < 2);
    }
    if (on !== N.on) {
      N.on = on;
      for (const m of N.m) m.visible = on;
    }
  }
  if (d > 260 && !W.want) return;
  const near = d < 46 && (W.door || W.want);
  if (!W.ready && (near || W.want)) {
    W.job = W.job || woMake();
    const t = performance.now();
    do {
      if (W.job.next().done) {
        W.job = null;
        break;
      }
    } while (performance.now() - t < 2);
  }
  if (W.ready && !W.want && (d > 85 || (!W.door && d > 14))) woDrop();
  W.da < 0 ? (W.da = W.door) : (W.da = damp(W.da, W.door, 2.2, dt));
  if (Math.abs(W.da - (W.dl ?? -9)) > 0.002) {
    W.dl = W.da;
    woLeaves(W.da);
  }
  if (WHS.leaf !== undefined) SOLID.h[WHS.leaf] = W.da > 0.5 ? -9 : 3.2 + CURB;
  if (W.leaf) W.leaf.visible = d < 200;
  if (!W.ready) return;
  const p = RM.u && RM.u.uIn.value,
    L = TODCUR.lampK ?? 0,
    li = (W.door ? 1 : 0) * W.tl,
    ci = woIn(C.x, C.y - 1, C.z);
  for (let i = 0; i < 2; i++) {
    const r = W.r[i],
      U = r.mat && r.mat.uniforms;
    r.lampK = li > 0.3 ? 1 : 0;
    if (r.slot && r.slot.m) r.slot.m.visible = d < 60;
    if (!U || !U.uFl) continue;
    U.uIn.value = p * li;
    const F = U.uFl.value,
      c = U.uFc.value,
      o = RM.u.uOut.value;
    if (U.uFan) U.uFan.value = GU.uTime.value * (9 + i) * (li > 0.3 ? 1 : 0);
    if (i) {
      F[0].set(WOT.x, 1.06, WOT.z, W.lk * 0.42);
      c[0].setRGB(1, 0.8, 0.48);
    } else {
      F[0].set(WOD.x, WOD.y + 0.2, WOD.z1 + 0.25, W.on ? 0.035 : 0);
      c[0].setRGB(1, 0.1, 0.05);
    }
  }
  if (W.bulb !== W.lk) {
    W.bulb = W.lk;
    homeMove(W.r[1], 'bulb', W.lk > 0.1 ? (x, y, z) => [x, y, z] : (x, y, z) => [x, y - 90, z]);
  }
  {
    const h = hourNow(),
      k = Math.floor(h * 60);
    if (k !== W.ph) {
      W.ph = k;
      const X = W.r[1].w / 2;
      let n = 0;
      const T = [((h % 12) / 12) * TAU, (h % 1) * TAU];
      homeMove(W.r[1], 'hands', (x, y, z) => {
        const a = T[(n++ >> 2) & 1],
          u = z + 5.4,
          v = y - 2.15,
          c = Math.cos(a),
          s = Math.sin(a);
        return [x, 2.15 + v * c + u * s, -5.4 + u * c - v * s];
      });
    }
  }
});
/* a number for whoever wants to wait */
ACT1.push(() => {
  const W = WARD;
  if (PL.on || PL.dead || !W.ready || W.want || woIn(PL.x, PL.y, PL.z) !== 1) return;
  const near = (k, i, r) => {
    const q = W.at(k, i);
    return hyp(PL.x - q[0], PL.z - q[2]) < r;
  };
  if (near('token', 0, 1.1))
    return {
      txt: 'Take a token',
      fn: () => {
        W.mine = W.mine || (W.n % 900) + 177;
        UI.toast('Your number  ·  ' + W.mine + '  ·  Now serving  ·  ' + String(W.n).padStart(3, '0'));
      },
    };
});
HOOK.load.push(() => {
  if (typeof WORDS_ !== 'undefined')
    for (const l of [
      'Take a token|टोकन लें|टोकन घ्या',
      'Your number|आपका नंबर|तुमचा क्रमांक',
      'Now serving|अभी चल रहा है|आता चालू',
      'City Estates, Ward C|सिटी एस्टेट्स, वार्ड सी|शहर मालमत्ता, विभाग सी',
      'Take a token. They are at 037. They have been at 037 since anybody can remember.|टोकन लीजिए। नंबर 037 चल रहा है। जब से किसी को याद है, 037 ही चल रहा है।|टोकन घ्या. ०३७ चालू आहे. कोणाला आठवतंय तेव्हापासून ०३७ च चालू आहे.',
    ]) {
      const q = l.split('|');
      WORDS_[q[0]] = [q[1], q[2]];
    }
  if (WHS.far.length && !SIGHTL.some(q => q[0] === 'ward')) {
    SIGHTL.push(['ward', 'City Estates, Ward C', 'शहर मालमत्ता, विभाग सी']);
    const q = WHS.w(0, 2.5);
    if (typeof SIGHTS !== 'undefined')
      SIGHTS.push([
        'City Estates, Ward C',
        Math.round(q[0]),
        Math.round(q[1]),
        'Take a token. They are at 037. They have been at 037 since anybody can remember.',
      ]);
  }
});
