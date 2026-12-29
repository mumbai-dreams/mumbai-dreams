/* ============================================================
   18j  DEKO: places the story built for itself. The union's sign and the society's notice board at Sagar Niwas,
        and the builder's yard: a corner of the maidan behind blue tin sheets, with containers, a watchman's hut and two lamps
   ============================================================ */
const DEKO = { cells: {}, tex: null, mat: null, gate: null, door: null, sol: {} };
/* ---------- lettering: one sheet of paint for all of it, 1024 x 2048. name -> [x, y, w, h] in pixels ---------- */
Object.assign(DEKO.cells, {
  union: [0, 0, 1024, 196],
  house: [0, 200, 640, 120],
  notice: [644, 200, 380, 300],
  evict: [0, 324, 236, 320],
  hoard: [240, 504, 784, 330],
  keys: [240, 324, 400, 176],
  danger: [0, 650, 236, 180],
  stamp: [0, 840, 512, 180],
  ghost: [516, 840, 508, 180],
  page: [0, 1040, 440, 620],
  wed: [450, 1040, 574, 180],
  reg: [450, 1230, 574, 170],
  closed: [450, 1410, 574, 170],
  coop: [450, 1590, 574, 190],
  lease: [0, 1670, 440, 330],
  door: [450, 1790, 300, 220],
  proof: [760, 1790, 264, 220],
});
function paintSets() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 2048;
  const g = c.getContext('2d'),
    R = RNG(4711),
    T = (t, x, y, f, col, al = 'center', w) => {
      g.font = f;
      g.fillStyle = col;
      g.textAlign = al;
      g.textBaseline = 'alphabetic';
      w ? g.fillText(t, x, y, w) : g.fillText(t, x, y);
    },
    Y = s => `400 ${s}px "Yatra One"`,
    B = s => `700 ${s}px "Baloo 2"`,
    H = s => `700 ${s}px "Khand"`;
  const wear = (x, y, w, h, n, col = 'rgba(40,30,20,.10)') => {
    for (let i = 0; i < n; i++) {
      g.fillStyle = col;
      const a = x + R() * w,
        b = y + R() * h,
        l = 2 + R() * 26;
      g.fillRect(a, b, l, 0.6 + R() * 1.6);
    }
    for (let i = 0; i < n / 5; i++) {
      const a = x + R() * w,
        b = y + R() * h,
        q = 6 + R() * 34,
        G = g.createRadialGradient(a, b, 0, a, b, q);
      G.addColorStop(0, 'rgba(60,40,20,.16)');
      G.addColorStop(1, 'rgba(60,40,20,0)');
      g.fillStyle = G;
      g.fillRect(a - q, b - q, q * 2, q * 2);
    }
  };
  g.fillStyle = '#d9c9a0';
  g.fillRect(0, 0, 1024, 2048);
  {
    const [x, y, w, h] = DEKO.cells.union;
    g.fillStyle = '#17140f';
    g.fillRect(x, y, w, h);
    g.fillStyle = '#f5b81c';
    g.fillRect(x + 10, y + 10, w - 20, h - 20);
    g.fillStyle = '#17140f';
    g.fillRect(x + 18, y + 18, w - 36, h - 36);
    T('टॅक्सी चालक संघ', 512, 104, Y(84), '#f7c02a');
    T('TAXI DRIVERS’ UNION  ·  ROOM 9', 512, 164, H(44), '#fff3d6');
    wear(x, y, w, h, 60, 'rgba(255,240,200,.07)');
  }
  {
    const [x, y, w, h] = DEKO.cells.house;
    g.fillStyle = '#f3ead2';
    g.fillRect(x, y, w, h);
    g.strokeStyle = '#1f4f8f';
    g.lineWidth = 6;
    g.strokeRect(x + 9, y + 9, w - 18, h - 18);
    T('सागर निवास', x + w / 2, y + 74, Y(68), '#1f4f8f');
    T('SAGAR NIWAS  ·  EST. 1926', x + w / 2, y + 105, H(27), '#7a2a24');
    wear(x, y, w, h, 70);
  }
  {
    const [x, y, w, h] = DEKO.cells.notice;
    g.fillStyle = '#1f5a3f';
    g.fillRect(x, y, w, h);
    wear(x, y, w, h, 90, 'rgba(255,255,255,.06)');
    T('सूचना फलक', x + w / 2, y + 34, B(27), '#fff3d6');
    const P = [
      [20, 52, 104, 132, '#f6efdc', -3],
      [142, 60, 118, 88, '#ffe9a8', 2],
      [276, 52, 84, 112, '#e6eef4', -2],
      [28, 200, 122, 82, '#f3d9d2', 3],
      [262, 182, 98, 104, '#f6efdc', -4],
    ];
    for (const [a, b, u, v, col, r] of P) {
      g.save();
      g.translate(x + a + u / 2, y + b + v / 2);
      g.rotate(r / 57);
      g.fillStyle = 'rgba(0,0,0,.25)';
      g.fillRect(-u / 2 + 3, -v / 2 + 3, u, v);
      g.fillStyle = col;
      g.fillRect(-u / 2, -v / 2, u, v);
      g.fillStyle = '#3a342a';
      for (let i = 0; i < v / 13 - 2; i++) g.fillRect(-u / 2 + 10, -v / 2 + 26 + i * 12, (u - 20) * (0.55 + R() * 0.45), 3);
      g.fillStyle = '#b02a20';
      g.fillRect(-u / 2 + 10, -v / 2 + 9, u * 0.5, 6);
      g.beginPath();
      g.arc(0, -v / 2 + 5, 4, 0, TAU);
      g.fill();
      g.restore();
    }
  }
  /* the paper itself. The seven has a line through it, as only one man writes it */
  {
    const [x, y, w, h] = DEKO.cells.evict;
    g.fillStyle = '#f4f0e4';
    g.fillRect(x, y, w, h);
    g.fillStyle = '#8c1f24';
    g.fillRect(x + 14, y + 14, w - 28, 40);
    T('सूचना  ·  NOTICE', x + w / 2, y + 43, B(23), '#fff');
    T('सागर निवास', x + w / 2, y + 82, B(24), '#1a1815');
    const f = 'italic 700 40px "Baloo 2"';
    T('सर्व', x + 52, y + 136, B(26), '#1a1815');
    T('4', x + 104, y + 140, f, '#1f3f9a');
    T('7', x + 130, y + 140, f, '#1f3f9a');
    g.strokeStyle = '#1f3f9a';
    g.lineWidth = 3.4;
    g.beginPath();
    g.moveTo(x + 116, y + 127);
    g.lineTo(x + 143, y + 123);
    g.stroke();
    T('खोल्या', x + 184, y + 136, B(26), '#1a1815');
    T('30 तारखेपर्यंत', x + w / 2, y + 180, B(26), '#8c1f24');
    T('रिकाम्या करा', x + w / 2, y + 212, B(26), '#1a1815');
    T('ALL ROOMS TO BE VACATED', x + w / 2, y + 242, H(17), '#1a1815');
    g.strokeStyle = '#1f3f9a';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x + 120, y + 284);
    g.bezierCurveTo(x + 140, y + 250, x + 150, y + 300, x + 176, y + 272);
    g.lineTo(x + 212, y + 280);
    g.stroke();
    g.save();
    g.translate(x + 62, y + 278);
    g.rotate(-0.2);
    g.strokeStyle = 'rgba(120,40,140,.7)';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(0, 0, 26, 0, TAU);
    g.stroke();
    T('N.K.', 0, 8, H(22), 'rgba(120,40,140,.8)');
    g.restore();
  }
  {
    const [x, y, w, h] = DEKO.cells.hoard,
      G = g.createLinearGradient(0, y, 0, y + h);
    G.addColorStop(0, '#0f3a5a');
    G.addColorStop(0.62, '#4d8fa8');
    G.addColorStop(1, '#f2c27a');
    g.fillStyle = G;
    g.fillRect(x, y, w, h);
    for (const [a, b, u, k] of [
      [610, 34, 70, 1],
      [688, 74, 58, 0.85],
      [552, 96, 50, 0.8],
    ]) {
      g.fillStyle = 'rgba(245,238,220,' + k + ')';
      g.fillRect(x + a, y + b, u, h - b);
      g.fillStyle = 'rgba(40,90,120,.75)';
      for (let i = 0; i < (h - b) / 11 - 1; i++)
        for (let j = 0; j < 4; j++)
          if ((i * 7 + j * 3) % 5) g.fillRect(x + a + 6 + (j * (u - 10)) / 4, y + b + 9 + i * 11, (u - 22) / 4, 6);
    }
    g.fillStyle = 'rgba(20,70,95,.55)';
    g.fillRect(x, y + h - 26, w, 26);
    T('नवकिनारा', x + 34, y + 122, Y(104), '#fff6dc', 'left');
    T('NAVKINARA BUILDERS', x + 40, y + 174, H(44), '#ffe08a', 'left');
    T('A new shore for Mumbai.', x + 40, y + 226, B(29), '#fff', 'left');
    T('Sea view from every bathroom.', x + 40, y + 262, B(29), '#fff', 'left');
    wear(x, y, w, h, 50);
  }
  {
    const [x, y, w, h] = DEKO.cells.keys;
    g.fillStyle = '#7a5a38';
    g.fillRect(x, y, w, h);
    T('चाव्या  KEYS', x + w / 2, y + 34, B(24), '#fff3d6');
    for (let i = 0; i < 10; i++) {
      const a = x + 38 + (i % 5) * 80,
        b = y + 62 + ((i / 5) | 0) * 58;
      g.fillStyle = '#efe2c0';
      g.fillRect(a - 13, b - 12, 26, 15);
      T(String(i + 1), a, b, H(15), '#1a1815');
    }
    wear(x, y, w, h, 40);
  }
  {
    const [x, y, w, h] = DEKO.cells.danger;
    g.fillStyle = '#f5f0e2';
    g.fillRect(x, y, w, h);
    g.strokeStyle = '#b3241c';
    g.lineWidth = 9;
    g.strokeRect(x + 9, y + 9, w - 18, h - 18);
    T('प्रवेश बंद', x + w / 2, y + 82, B(50), '#b3241c');
    T('NO ENTRY', x + w / 2, y + 132, H(44), '#1a1815');
    wear(x, y, w, h, 40);
  }
  {
    const [x, y, w, h] = DEKO.cells.stamp;
    g.fillStyle = '#2d62a8';
    g.fillRect(x, y, w, h);
    T('NAVKINARA', x + w / 2, y + 118, H(118), 'rgba(255,250,235,.82)');
    wear(x, y, w, h, 120, 'rgba(20,40,80,.35)');
  }
  {
    const [x, y, w, h] = DEKO.cells.ghost;
    g.fillStyle = '#c9bfa6';
    g.fillRect(x, y, w, h);
    T('ROOM  9 · 12 · 14 · 31', x + w / 2, y + 108, H(56), '#3a342a');
    wear(x, y, w, h, 60);
  }
  /* act two and three. The footpath's own newspaper: one sheet, one price, no advertisement */
  {
    const [x, y, w, h] = DEKO.cells.page;
    g.fillStyle = '#ece5d2';
    g.fillRect(x, y, w, h);
    T('फूटपाथ', x + w / 2, y + 76, Y(82), '#1a1815');
    T('THE FOOTPATH', x + w / 2, y + 104, H(27), '#8c1f24');
    g.fillStyle = '#1a1815';
    g.fillRect(x + 18, y + 114, w - 36, 3);
    g.fillRect(x + 18, y + 120, w - 36, 1.4);
    T('किंमत: एक कटिंग चहा', x + 20, y + 140, B(17), '#1a1815', 'left');
    T('अंक 1', x + w - 20, y + 140, B(17), '#1a1815', 'right');
    T('हे शहर कोणाचं?', x + w / 2, y + 206, Y(64), '#1a1815', 'center', w - 40);
    T('WHOSE CITY IS THIS?', x + w / 2, y + 242, H(35), '#1a1815');
    /* the photograph: a house front, forty-seven windows, one with a light */ g.fillStyle = '#3a372f';
    g.fillRect(x + 20, y + 258, w - 40, 176);
    for (let i = 0; i < 48; i++) {
      const a = x + 34 + (i % 12) * 31.4,
        b = y + 272 + ((i / 12) | 0) * 40;
      if (i === 47) continue;
      g.fillStyle = i === 21 ? '#f6efdc' : 'rgba(236,229,210,' + (0.16 + R() * 0.2) + ')';
      g.fillRect(a, b, 20, 26);
    }
    for (let i = 0; i < 1500; i++) {
      g.fillStyle = R() < 0.5 ? 'rgba(236,229,210,.10)' : 'rgba(20,18,14,.16)';
      g.fillRect(x + 20 + R() * (w - 42), y + 258 + R() * 174, 2, 2);
    }
    T('47 खोल्या. 20 इमारती. एकच खातं: N. K.', x + w / 2, y + 460, B(20), '#8c1f24', 'center', w - 40);
    for (let k = 0; k < 3; k++)
      for (let i = 0; i < 11; i++) {
        g.fillStyle = 'rgba(26,24,21,.78)';
        g.fillRect(x + 20 + k * 136, y + 474 + i * 12, (i === 10 ? 60 : 122) - R() * 10, 4.4);
      }
    wear(x, y, w, h, 60);
  }
  {
    const [x, y, w, h] = DEKO.cells.wed;
    g.fillStyle = '#a3182b';
    g.fillRect(x, y, w, h);
    for (let i = 0; i < 44; i++)
      for (const b of [y + 9, y + h - 9]) {
        g.fillStyle = i & 1 ? '#f28c12' : '#f5b81c';
        g.beginPath();
        g.arc(x + 7 + i * 13, b, 7.4, 0, TAU);
        g.fill();
      }
    T('शुभ विवाह', x + w / 2, y + 96, Y(78), '#ffd23c');
    T('आशा व महेश  ·  सागर निवास', x + w / 2, y + 146, B(34), '#fff3d6');
    wear(x, y, w, h, 30, 'rgba(255,240,200,.05)');
  }
  {
    const [x, y, w, h] = DEKO.cells.reg;
    g.fillStyle = '#1d3f6e';
    g.fillRect(x, y, w, h);
    g.strokeStyle = '#e9e2cf';
    g.lineWidth = 4;
    g.strokeRect(x + 8, y + 8, w - 16, h - 16);
    T('सहकारी संस्था नोंदणी कार्यालय', x + w / 2, y + 70, B(36), '#fff');
    T('REGISTRAR OF HOUSING SOCIETIES', x + w / 2, y + 108, H(33), '#e9e2cf');
    T('खिडकी 3   ·   WINDOW 3   ·   5:00', x + w / 2, y + 146, B(28), '#ffd23c');
    wear(x, y, w, h, 60, 'rgba(255,255,255,.05)');
  }
  {
    const [x, y, w, h] = DEKO.cells.closed;
    g.fillStyle = '#c6281c';
    g.fillRect(x, y, w, h);
    g.fillStyle = '#fff';
    g.fillRect(x + 10, y + 10, w - 20, h - 20);
    for (let i = 0; i < 16; i++) {
      g.fillStyle = '#c6281c';
      g.beginPath();
      g.moveTo(x + 10 + i * 37, y + h - 10);
      g.lineTo(x + 28 + i * 37, y + h - 10);
      g.lineTo(x + 46 + i * 37, y + h - 34);
      g.lineTo(x + 28 + i * 37, y + h - 34);
      g.fill();
    }
    T('वादळ  ·  सागरी सेतू बंद', x + w / 2, y + 74, B(46), '#c6281c');
    T('STORM  ·  SEA LINK CLOSED', x + w / 2, y + 120, H(46), '#1a1815');
    wear(x, y, w, h, 40);
  }
  {
    const [x, y, w, h] = DEKO.cells.coop;
    g.fillStyle = '#1f6a4a';
    g.fillRect(x, y, w, h);
    g.fillStyle = '#f5b81c';
    g.fillRect(x + 8, y + 8, w - 16, 5);
    g.fillRect(x + 8, y + h - 13, w - 16, 5);
    T('सागर निवास', x + w / 2, y + 86, Y(72), '#fff3d6');
    T('सहकारी गृहनिर्माण संस्था', x + w / 2, y + 128, B(34), '#fff3d6');
    T('CO-OPERATIVE HOUSING SOCIETY  ·  47 ROOMS', x + w / 2, y + 162, H(26), '#f5b81c');
  }
  /* the old lease: typed in 1926, folded in eight for ninety-nine years */
  {
    const [x, y, w, h] = DEKO.cells.lease;
    g.fillStyle = '#d8c394';
    g.fillRect(x, y, w, h);
    T('LEASE  ·  1926', x + w / 2, y + 46, H(42), '#2a2016');
    T('Plot 47, Back Bay  ·  99 years', x + w / 2, y + 76, H(24), '#2a2016');
    for (let i = 0; i < 9; i++) {
      g.fillStyle = 'rgba(42,32,22,.74)';
      g.fillRect(x + 30, y + 96 + i * 15, 380 - R() * 60, 3.6);
    }
    T('“... and thereafter to the tenants.”', x + w / 2, y + 252, 'italic 700 25px "Baloo 2"', '#7a1420');
    g.strokeStyle = 'rgba(42,32,22,.28)';
    g.lineWidth = 2;
    for (const q of [0.25, 0.5, 0.75]) {
      g.beginPath();
      g.moveTo(x + w * q, y);
      g.lineTo(x + w * q, y + h);
      g.stroke();
    }
    g.beginPath();
    g.moveTo(x, y + h / 2);
    g.lineTo(x + w, y + h / 2);
    g.stroke();
    for (let i = 0; i < 6; i++) {
      const a = x + 40 + i * 64,
        b = y + 296;
      g.strokeStyle = 'rgba(50,40,110,.7)';
      g.lineWidth = 1.6;
      for (let k = 1; k < 5; k++) {
        g.beginPath();
        g.ellipse(a, b, k * 3.4, k * 4.6, 0.2, 0, TAU);
        g.stroke();
      }
    }
    wear(x, y, w, h, 120);
  }
  {
    const [x, y, w, h] = DEKO.cells.door;
    g.fillStyle = '#c9a24a';
    g.fillRect(x, y, w, h);
    g.fillStyle = '#e8cf8a';
    g.fillRect(x + 7, y + 7, w - 14, h - 14);
    T('निशिकांत कर्णिक', x + w / 2, y + 92, B(37), '#2a2016');
    T('NISHIKANT KARNIK', x + w / 2, y + 134, H(36), '#2a2016');
    T('NAVKINARA', x + w / 2, y + 174, H(26), '#7a5a20');
  }
  {
    const [x, y, w, h] = DEKO.cells.proof;
    g.fillStyle = '#eef0ea';
    g.fillRect(x, y, w, h);
    T('पंचनामा', x + w / 2, y + 46, B(34), '#1a1815');
    T('47 खोल्या', x + w / 2, y + 96, B(38), '#1f3f9a');
    T('सर्व राहत्या', x + w / 2, y + 136, B(34), '#1f3f9a');
    T('ALL OCCUPIED', x + w / 2, y + 168, H(29), '#1a1815');
    g.save();
    g.translate(x + 200, y + 190);
    g.rotate(-0.25);
    g.strokeStyle = 'rgba(160,30,40,.75)';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(0, 0, 21, 0, TAU);
    g.stroke();
    g.restore();
  }
  const t = (DEKO.tex = new THREE.CanvasTexture(c));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  DEKO.mat = patch(std({ map: t, roughness: 0.72 }), 'setboard', {});
}
/* a painted board: front face with its lettering, wooden edges and back come from the kit. x left, y up, z out, metres, in g's present frame */
class SetFace {
  constructor() {
    this.p = [];
    this.n = [];
    this.u = [];
    this.ix = [];
  }
  add(g, k, x0, y0, x1, y1, z) {
    const [a, b, w, h] = DEKO.cells[k],
      i = this.p.length / 3,
      P = [
        [x0, y0],
        [x1, y0],
        [x1, y1],
        [x0, y1],
      ],
      U = [
        [a, b + h],
        [a + w, b + h],
        [a + w, b],
        [a, b],
      ];
    for (let q = 0; q < 4; q++) {
      const X = g.ox + P[q][0] * g.cs + z * g.sn,
        Z = g.oz - P[q][0] * g.sn + z * g.cs;
      this.p.push(X, g.oy + P[q][1], Z);
      this.n.push(g.sn, 0, g.cs);
      this.u.push((U[q][0] + (q === 0 || q === 3 ? 1 : -1)) / 1024, 1 - (U[q][1] + (q > 1 ? 1 : -1)) / 2048);
    }
    this.ix.push(i, i + 1, i + 2, i, i + 2, i + 3);
    return this;
  }
  mesh() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    g.setIndex(this.ix);
    const m = new THREE.Mesh(g, DEKO.mat);
    m.receiveShadow = true;
    return m;
  }
}
/* a lettered sheet or board of its own, to be put anywhere: DEKO.flat('page', .42, .59). both: printed on the two sides */
DEKO.flat = (k, w, h, both) => {
  const g = new GB(60),
    F = new SetFace();
  g.at(0, 0, 0, 0);
  F.add(g, k, -w / 2, -h / 2, w / 2, h / 2, 0);
  if (both) {
    g.at(0, 0, 0, PI);
    F.add(g, k, -w / 2, -h / 2, w / 2, h / 2, 0.001);
  }
  const m = F.mesh();
  m.castShadow = true;
  m.visible = false;
  scene.add(m);
  return m;
};
/* a thing made once, when a scene first needs it, and put away again when the scene is over */
DEKO.kept = {};
DEKO.model = (k, make) => {
  let m = DEKO.kept[k];
  if (!m) {
    const g = new GB(5000);
    g.at(0, 0, 0, 0);
    make(g);
    m = DEKO.kept[k] = new THREE.Mesh(g.geo(), MAT.kit2);
    m.castShadow = m.receiveShadow = true;
    m.visible = false;
    scene.add(m);
  }
  return m;
};
const setMesh = g => {
  const m = new THREE.Mesh(g.geo(), MAT.kit2);
  m.castShadow = m.receiveShadow = true;
  m.matrixAutoUpdate = false;
  scene.add(m);
  return m;
};

/* ---------- Sagar Niwas ---------- */
const BOARD = { l: -5.35, a: 1.55 }; /* the society's notice board, on two posts at the corner of the house */
function dressNiwas() {
  const N = niwas(),
    g = new GB(3000),
    F = new SetFace();
  g.at(N.x, 0, N.z, N.yaw);
  const y1 = N.y(1),
    y2 = N.y(2);
  /* the union's sign hangs on the first gallery, two iron hooks over the rail */
  g.mat(K.timber, 0x6a4a2c, 0.7);
  g.box(-1.72, y1 + 0.16, 1.0, 1.42, y1 + 0.8, 1.035);
  F.add(g, 'union', -1.7, y1 + 0.18, 1.4, y1 + 0.78, 1.04);
  g.mat(K.metal, 0x2a2825, 0.5, 0.4);
  for (const x of [-1.35, 1.05])
    g.tube(
      [
        [x, y1 + 0.74, 1.03],
        [x, y1 + 1.07, 1.02],
        [x, y1 + 1.09, 0.9],
        [x, y1 + 0.99, 0.86],
      ],
      0.012,
      5,
    );
  /* the name of the house, one floor up */ g.mat(K.timber, 0x7a5636, 0.7);
  g.box(-1.52, y2 + 0.2, 1.0, 1.22, y2 + 0.73, 1.035);
  F.add(g, 'house', -1.5, y2 + 0.22, 1.2, y2 + 0.71, 1.04);
  /* notice board: posts, roof strip, frame */ {
    const { l, a } = BOARD,
      w = 0.66;
    g.mat(K.timber, 0x5a4028, 0.75);
    for (const s of [-1, 1]) g.bx(l + s * w, 0, a, 0.07, 2.02, 0.07, 'd');
    g.box(l - w, 0.98, a - 0.03, l + w, 2.0, a + 0.01);
    g.box(l - w - 0.04, 2.0, a - 0.14, l + w + 0.04, 2.035, a + 0.16);
    for (const y of [0.96, 1.96]) g.box(l - w, y, a + 0.01, l + w, y + 0.05, a + 0.035);
    F.add(g, 'notice', l - w + 0.035, 1.01, l + w - 0.035, 1.96, a + 0.014);
  }
  /* the union's things on the gallery: a bench against the wall, a telephone on a shelf, a bulb, a calendar's worth of clutter */ g.mat(
    K.timber,
    0x8a6238,
    0.65,
  );
  g.box(-3.9, y1 + 0.4, 0.05, -2.75, y1 + 0.44, 0.33);
  for (const x of [-3.8, -2.85]) g.bx(x, y1, 0.19, 0.05, 0.4, 0.24, 'td');
  g.box(1.95, y1 + 1.02, 0.02, 2.45, y1 + 1.045, 0.24);
  g.mat(K.plastic, 0x1d1c1a, 0.35);
  g.box(2.08, y1 + 1.045, 0.06, 2.3, y1 + 1.11, 0.2);
  g.tube(
    [
      [2.05, y1 + 1.145, 0.13],
      [2.19, y1 + 1.16, 0.13],
      [2.33, y1 + 1.145, 0.13],
    ],
    0.019,
    7,
  );
  g.mat(K.metal, 0x23201c, 0.5);
  g.tube(
    [
      [0.4, y1 + 2.98, 0.5],
      [0.4, y1 + 2.42, 0.5],
    ],
    0.006,
    4,
  );
  g.mat(K.ceramic, 0xffd79a, 0.3, 0, 1);
  g.ball(0.4, y1 + 2.36, 0.5, 0.045, 0.055, 10, 6, undefined, -1);
  setMesh(g);
  const f = F.mesh();
  scene.add(f);
  {
    const [x, z] = N.F(BOARD.l, BOARD.a);
    addSolid(x, z, 0.72, 0.08, N.yaw, 2.0);
  }
  /* the paper that is pinned up in the sixth mission: a sheet of its own, so that it can come and go */ {
    const G = new GB(60),
      P = new SetFace();
    G.at(0, 0, 0, 0);
    P.add(G, 'evict', -0.105, -0.142, 0.105, 0.142, 0);
    const m = (DEKO.paper = P.mesh());
    m.material = DEKO.mat;
    const [x, z] = N.F(BOARD.l + 0.02, BOARD.a + 0.024);
    m.position.set(x, 1.44, z);
    m.rotation.y = N.yaw + 0.02;
    m.visible = false;
    scene.add(m);
  }
}

/* ---------- the yard ---------- */
/* its own frame: l to the left when you look out of the gate, a = metres out towards the road (inside is negative) */
const YARD = {
  x: 590.7,
  z: -334.3,
  yaw: -1.41,
  W: 21,
  D: 37,
  lamps: [
    [4.9, -6.4],
    [-9.5, -21.5],
  ],
};
YARD.F = spotAt(YARD.x, YARD.z, YARD.yaw);
/* containers: l, a, yaw in the yard, colour. The first is the one that sings */
YARD.box = [
  [11.5, -31.2, 0, 0x2f66b0],
  [-4.6, -27.5, PI / 2, 0x9c3f26],
  [3.4, -18.2, 0, 0x3f7a5a],
  [-14.2, -12.4, PI / 2, 0xb8863a],
  [15.6, -14.6, PI / 2, 0x6d7278],
];
YARD.hut = [7.9, -2.7];
YARD.gap = [YARD.W, -27.2];
YARD.wick = [3.95, 0];
YARD.chair = [5.75, -2.25];
addLamps(
  YARD.lamps.map(([l, a], i) => {
    const [x, z] = YARD.F(l, a);
    return [x, z, YARD.yaw + (i ? 0.6 : 2.4), 3];
  }),
);
function tinFence(g, x0, z0, x1, z1, R, logo) {
  const L = hyp(x1 - x0, z1 - z0),
    n = Math.max(1, Math.round(L / 0.98)),
    w = L / n;
  g.push();
  g.sub(x0, 0, z0, Math.atan2(-(z1 - z0), x1 - x0));
  for (let i = 0; i < n; i++) {
    const t = R(),
      y = 2.36 + R.r(-0.05, 0.07),
      s = R.r(0.82, 1.08),
      z = (i & 1) * 0.018,
      c = t < 0.8 ? srgb('#2f69b4') : t < 0.92 ? srgb('#3f8a62') : srgb('#8d8a84'),
      q = R.r(-0.012, 0.012);
    g.mat(
      K.corrugated,
      c.map(v => Math.min(1, v * s)),
      0.5,
    );
    g.quad([i * w - 0.03, 0.03, z], [(i + 1) * w + 0.03, 0.03, z], [(i + 1) * w + 0.03, y + q, z], [i * w - 0.03, y - q, z]);
    g.quad(
      [(i + 1) * w + 0.03, 0.03, z - 0.004],
      [i * w - 0.03, 0.03, z - 0.004],
      [i * w - 0.03, y - q, z - 0.004],
      [(i + 1) * w + 0.03, y + q, z - 0.004],
    );
  }
  const m = Math.max(1, Math.round(L / 2.45));
  for (let i = 0; i <= m; i++) {
    g.mat(i % 3 ? K.bamboo : K.timber, i % 3 ? 0xc9a868 : 0x7a5a38, 0.7);
    g.tube(
      [
        [(L * i) / m, 0, -0.07],
        [(L * i) / m + R.r(-0.03, 0.03), 2.62 + R.r(-0.1, 0.2), -0.07 + R.r(-0.02, 0.02)],
      ],
      0.042,
      6,
      0.034,
    );
  }
  g.mat(K.timber, 0x8a683f, 0.7);
  for (const y of [0.55, 1.85]) g.box(0, y, -0.055, L, y + 0.07, -0.02);
  g.pop();
}
function buildYard() {
  const g = new GB(26000),
    F = new SetFace(),
    R = RNG(2026),
    { W, D } = YARD;
  g.at(YARD.x, 0, YARD.z, YARD.yaw);
  g.oy = CURB;
  const S = (l, a, hw, hd, yaw, h) => {
    const [x, z] = YARD.F(l, a);
    return addSolid(x, z, hw, hd, YARD.yaw + yaw, CURB + h);
  };
  /* fence: front with gate and wicket, back, and the two sides. On the left somebody has bent a sheet */
  const [, ga] = YARD.gap;
  tinFence(g, -W, 0, -2.75, 0, R);
  tinFence(g, 4.75, 0, W, 0, R);
  tinFence(g, W, 0, W, ga + 0.62, R);
  tinFence(g, W, ga - 0.62, W, -D, R);
  tinFence(g, W, -D, -W, -D, R);
  tinFence(g, -W, -D, -W, 0, R);
  for (const [l, a, hw, hd] of [
    [(-W - 2.75) / 2, 0, (W - 2.75) / 2, 0.16],
    [(W + 4.75) / 2, 0, (W - 4.75) / 2, 0.16],
    [W, (ga + 0.62) / 2, 0.16, -(ga + 0.62) / 2],
    [W, (ga - 0.62 - D) / 2, 0.16, (D + ga - 0.62) / 2],
    [0, -D, W, 0.16],
    [-W, -D / 2, 0.16, D / 2],
  ])
    S(l, a, hw, hd, 0, 2.4);
  /* the bent sheet leans out from its nails */ g.mat(K.corrugated, srgb('#2a5f9f'), 0.55);
  g.quad([W + 0.02, 0.05, ga + 0.6], [W + 0.55, 0.05, ga - 0.15], [W + 0.42, 2.2, ga - 0.05], [W + 0.02, 2.3, ga + 0.6]);
  /* gate posts, the hoarding over the front, NO ENTRY */ g.mat(K.metal, 0x34383c, 0.5, 0.4);
  for (const x of [-2.8, 2.8, 4.72, 3.18]) g.bx(x, 0, 0, 0.12, 2.75, 0.12, 'd');
  g.box(3.18, 2.45, -0.04, 4.72, 2.55, 0.04);
  g.mat(K.metal, 0x5a5f63, 0.5, 0.5);
  for (const x of [-14.1, -11.08, -8.06]) g.bx(x, 0, -0.32, 0.12, 5.7, 0.12, 'd');
  g.box(-14.6, 2.62, -0.26, -7.56, 2.72, -0.2);
  g.box(-14.6, 5.62, -0.26, -7.56, 5.72, -0.2);
  g.mat(K.galv, 0xb9bfc2, 0.5, 0.4);
  g.box(-14.6, 2.7, -0.2, -7.56, 5.65, -0.16);
  F.add(g, 'hoard', -14.5, 2.74, -7.66, 5.62, -0.155);
  F.add(g, 'danger', 5.4, 1.15, 6.5, 1.98, 0.05);
  g.mat(K.galv, 0xc4c9cc, 0.5);
  g.box(5.36, 1.11, 0.025, 6.54, 2.02, 0.045);
  /* hut: timber frame, tin walls, a sloping roof, a window with a sill, a bulb over the door */ {
    const [l, a] = YARD.hut,
      x0 = l - 1.15,
      x1 = l + 1.15,
      z0 = a - 1.0,
      z1 = a + 1.0;
    g.mat(K.timber, 0x7c5b38, 0.7);
    g.box(x0, 0, z0, x1, 0.14, z1);
    for (const x of [x0, x1]) for (const z of [z0, z1]) g.bx(x, 0, z, 0.09, 2.25, 0.09, 'd');
    const wall = c => g.mat(K.corrugated, c, 0.55);
    wall(0x7fa08a);
    g.box(x0, 0.14, z0 - 0.02, x1, 2.2, z0 + 0.02);
    g.box(x1 - 0.02, 0.14, z0, x1 + 0.02, 2.2, z1);
    g.box(x0, 0.14, z1 - 0.02, x0 + 0.62, 2.2, z1 + 0.02);
    g.box(x0 + 0.62, 0.14, z1 - 0.02, x1, 1.0, z1 + 0.02);
    g.box(x0 + 0.62, 1.85, z1 - 0.02, x1, 2.2, z1 + 0.02);
    g.box(x0 - 0.02, 0.14, z0, x0 + 0.02, 2.2, z0 + 0.7);
    g.mat(K.timber, 0x8f6a42, 0.65);
    g.box(x0 + 0.55, 0.98, z1 - 0.08, x1 + 0.03, 1.03, z1 + 0.22);
    g.mat(K.corrugated, 0xb8bcc0, 0.5);
    g.quad([x0 - 0.3, 2.18, z1 + 0.45], [x1 + 0.3, 2.18, z1 + 0.45], [x1 + 0.3, 2.62, z0 - 0.3], [x0 - 0.3, 2.62, z0 - 0.3]);
    g.quad([x1 + 0.3, 2.16, z1 + 0.45], [x0 - 0.3, 2.16, z1 + 0.45], [x0 - 0.3, 2.6, z0 - 0.3], [x1 + 0.3, 2.6, z0 - 0.3]);
    /* keys, on the outer wall beside the door */ g.push();
    g.sub(x0 - 0.025, 0, a + 0.35, -PI / 2);
    g.mat(K.timber, 0x6a4a2c, 0.7);
    g.box(-0.42, 1.2, 0, 0.42, 1.62, 0.03);
    F.add(g, 'keys', -0.4, 1.22, 0.4, 1.6, 0.033);
    g.mat(K.brass, 0xd8b04a, 0.35, 0.8);
    for (let i = 0; i < 10; i++)
      if (i !== 3 && i !== 8) {
        const x = -0.324 + (i % 5) * 0.16,
          y = 1.45 - ((i / 5) | 0) * 0.125;
        g.tube(
          [
            [x, y, 0.035],
            [x, y, 0.055],
          ],
          0.004,
          4,
        );
        g.box(x - 0.008, y - 0.065, 0.044, x + 0.008, y - 0.005, 0.05);
      }
    g.pop();
    g.mat(K.ceramic, 0xffd08a, 0.3, 0, 1);
    g.ball(x0 - 0.25, 2.02, z1 - 0.15, 0.05, 0.06, 10, 6, undefined, -1);
    g.mat(K.metal, 0x23201c, 0.5);
    g.tube(
      [
        [x0, 2.15, z1 - 0.15],
        [x0 - 0.25, 2.18, z1 - 0.15],
        [x0 - 0.25, 2.08, z1 - 0.15],
      ],
      0.008,
      4,
    );
    S(l, a, 1.18, 1.03, 0, 2.3);
  }
  /* the watchman's chair, his radio and a drum to put his tea on */ {
    const [l, a] = YARD.chair,
      c = 0xb52f24;
    g.mat(K.plastic, c, 0.4);
    g.box(l - 0.23, 0.41, a - 0.22, l + 0.23, 0.45, a + 0.22);
    for (const x of [-0.2, 0.2])
      for (const z of [-0.19, 0.19])
        g.tube(
          [
            [l + x, 0.42, a + z],
            [l + x * 1.15, 0, a + z * 1.2],
          ],
          0.018,
          5,
        );
    g.box(l - 0.22, 0.47, a - 0.235, l + 0.22, 0.86, a - 0.205);
    for (const x of [-0.235, 0.235]) {
      g.box(l + x - 0.02, 0.63, a - 0.22, l + x + 0.02, 0.655, a + 0.16);
      g.box(l + x - 0.015, 0.43, a + 0.13, l + x + 0.015, 0.64, a + 0.16);
    }
    g.mat(K.metal, 0x3f6f8a, 0.5, 0.2);
    g.lathe(
      l + 0.68,
      a + 0.1,
      [
        [0.24, 0],
        [0.25, 0.02],
        [0.24, 0.28],
        [0.25, 0.3],
        [0.24, 0.32],
        [0.24, 0.58],
        [0.25, 0.6],
        [0.001, 0.6],
      ],
      16,
    );
    g.mat(K.plastic, 0x2a2622, 0.4);
    g.box(l + 0.55, 0.6, a + 0.02, l + 0.8, 0.75, a + 0.12);
    g.mat(K.galv, 0xc9cdd0, 0.35, 0.6);
    g.disc(l + 0.62, 0.675, a + 0.121, 0.001, 3);
    g.tube(
      [
        [l + 0.78, 0.75, a + 0.07],
        [l + 0.92, 1.12, a + 0.07],
      ],
      0.003,
      4,
    );
  }
  /* containers: ribbed walls, corner posts, doors with four bars. The first one gets doors of its own that open */
  YARD.box.forEach(([l, a, yw, col], i) => {
    const L = 3.03,
      w = 1.22,
      h = 2.59;
    g.push();
    g.sub(l, 0, a, yw);
    const c = srgb('#' + col.toString(16).padStart(6, '0')),
      dk = c.map(v => v * 0.6);
    g.mat(K.corrugated, c, 0.55, 0.1);
    g.quad([-L, 0.12, w], [L, 0.12, w], [L, h, w], [-L, h, w]);
    g.quad([L, 0.12, -w], [-L, 0.12, -w], [-L, h, -w], [L, h, -w]);
    g.quad([-L, 0.12, -w], [-L, 0.12, w], [-L, h, w], [-L, h, -w]);
    g.mat(
      K.metal,
      c.map(v => v * 0.85),
      0.6,
      0.2,
    );
    g.quad([-L, h, w], [L, h, w], [L, h, -w], [-L, h, -w]);
    g.mat(K.metal, dk, 0.55, 0.2);
    for (const x of [-L, L]) for (const z of [-w, w]) g.bx(x, 0, z, 0.13, h + 0.02, 0.13);
    for (const z of [-w, w]) for (const y of [0.02, h - 0.1]) g.box(-L, y, z - 0.05, L, y + 0.13, z + 0.05);
    for (const x of [-L, L]) for (const y of [0.02, h - 0.1]) g.box(x - 0.05, y, -w, x + 0.05, y + 0.13, w);
    if (i) {
      g.mat(
        K.metal,
        c.map(v => v * 0.92),
        0.55,
        0.1,
      );
      g.quad([L, 0.12, w], [L, 0.12, -w], [L, h, -w], [L, h, w]);
      g.mat(K.galv, 0xb9bfc2, 0.4, 0.5);
      for (const z of [-0.85, -0.35, 0.35, 0.85])
        g.tube(
          [
            [L + 0.045, 0.16, z],
            [L + 0.045, h - 0.08, z],
          ],
          0.017,
          5,
        );
      for (const z of [-0.6, 0.6]) g.box(L + 0.05, 1.05, z - 0.2, L + 0.075, 1.09, z + 0.2);
    } else {
      /* the walls from inside */ {
        const u = L - 0.03,
          v = w - 0.03;
        g.mat(
          K.corrugated,
          c.map(q => q * 0.8),
          0.6,
          0.1,
        );
        g.quad([u, 0.15, v], [-u, 0.15, v], [-u, h - 0.02, v], [u, h - 0.02, v]);
        g.quad([-u, 0.15, -v], [u, 0.15, -v], [u, h - 0.02, -v], [-u, h - 0.02, -v]);
        g.quad([-u, 0.15, v], [-u, 0.15, -v], [-u, h - 0.02, -v], [-u, h - 0.02, v]);
      }
      /* meters and tap handles in crates, a sheet for a floor */ g.mat(K.wood, 0x8a6a48, 0.8);
      g.quad([-L + 0.05, 0.15, w - 0.05], [L, 0.15, w - 0.05], [L, 0.15, -w + 0.05], [-L + 0.05, 0.15, -w + 0.05]);
      g.mat(K.metal, dk, 0.7);
      g.quad([L, h - 0.02, w], [-L, h - 0.02, w], [-L, h - 0.02, -w], [L, h - 0.02, -w]);
      const Q = RNG(77);
      for (const [x, y, z] of [
        [-2.45, 0.16, -0.72],
        [-2.45, 0.16, 0.1],
        [-2.45, 0.16, 0.82],
        [-2.45, 0.62, -0.4],
        [-1.6, 0.16, -0.82],
        [-1.6, 0.16, 0.86],
        [-2.4, 0.62, 0.55],
      ]) {
        g.mat(K.timber, 0xb08a55, 0.75);
        g.box(x - 0.38, y, z - 0.28, x + 0.38, y + 0.04, z + 0.28);
        for (const s of [-1, 1]) {
          g.box(x - 0.38, y + 0.04, z + s * 0.28 - 0.012, x + 0.38, y + 0.4, z + s * 0.28 + 0.012);
          g.box(x + s * 0.38 - 0.012, y + 0.04, z - 0.28, x + s * 0.38 + 0.012, y + 0.4, z + 0.28);
        }
        for (let q = 0; q < 12; q++) {
          const u = x + Q.r(-0.3, 0.3),
            v = z + Q.r(-0.2, 0.2),
            t = y + Q.r(0.26, 0.42);
          if (q % 3) {
            g.mat(K.brass, 0xc09a48, 0.4, 0.7);
            g.lathe(
              u,
              v,
              [
                [0.001, t],
                [0.055, t],
                [0.06, t + 0.035],
                [0.045, t + 0.06],
                [0.001, t + 0.062],
              ],
              9,
            );
            g.mat(K.ceramic, 0xf2f0e6, 0.3);
            g.disc(u, t + 0.064, v, 0.038, 9);
          } else {
            g.mat(K.metal, 0xa8352a, 0.45, 0.2);
            const P = [];
            for (let e = 0; e <= 9; e++) {
              const A = (e / 9) * TAU;
              P.push([u + Math.cos(A) * 0.05, t + 0.03, v + Math.sin(A) * 0.05]);
            }
            g.tube(P, 0.009, 4);
            g.box(u - 0.05, t + 0.025, v - 0.006, u + 0.05, t + 0.035, v + 0.006);
          }
        }
      }
    }
    g.pop();
    if (i) S(l, a, L + 0.08, w + 0.08, yw, h);
    else {
      /* walls only: one can walk in */ S(l, a - w, L, 0.09, 0, h);
      S(l, a + w, L, 0.09, 0, h);
      S(l - L, a, 0.09, w, 0, h);
      DEKO.sol.door = S(l + L, a, 0.09, w, 0, h);
    }
  });
  /* stores in the open: concrete pipes, sacks under a sheet, bricks, rods, sand */ for (const [l, a, q] of [
    [-12.5, -30, 3],
    [-10.9, -30, 2],
    [-11.7, -31.2, 0],
  ]) {
    g.push();
    g.sub(l, 0, a, 0.25 + q * 0.02);
    g.mat(K.concrete, 0xb9b4aa, 0.8);
    const r = 0.62,
      P = [],
      n = 18;
    for (let i = 0; i < n; i++) {
      const A = (i / n) * TAU,
        B = ((i + 1) / n) * TAU,
        c = (t, R_, z) => [Math.cos(t) * R_, 0.64 + Math.sin(t) * R_, z];
      g.quad(c(B, r, 1.1), c(A, r, 1.1), c(A, r, -1.1), c(B, r, -1.1));
      g.quad(c(A, r - 0.08, 1.1), c(B, r - 0.08, 1.1), c(B, r - 0.08, -1.1), c(A, r - 0.08, -1.1));
      for (const z of [1.1, -1.1]) g.quad(c(A, r - 0.08, z), c(A, r, z), c(B, r, z), c(B, r - 0.08, z));
    }
    g.pop();
  }
  S(-11.7, -30.4, 1.7, 1.75, 0.25, 1.35);
  {
    g.push();
    g.sub(-13.5, 0, -22.2, 0.1);
    g.mat(K.jute, 0xc9b486, 0.9);
    const Q = RNG(5);
    for (let y = 0; y < 5; y++)
      for (let i = 0; i < 4; i++)
        for (const z of [-0.42, 0.42])
          g.ball(-1.35 + i * 0.9 + (y & 1) * 0.12, 0.14 + y * 0.22, z + Q.r(-0.03, 0.03), 0.44, 0.125, 8, 5, undefined, -1);
    g.mat(K.tarp, 0x2f6fae, 0.6);
    g.sheet(
      10,
      5,
      (u, v) => [
        (u - 0.5) * 4.3,
        1.42 - Math.pow(Math.abs(v - 0.5) * 2, 2.4) * 0.72 + 0.03 * Math.sin(u * 19 + v * 7),
        (0.5 - v) * 2.4,
        1,
        0,
      ],
      (u, v) => [u * 4.3, v * 2.4],
      { back: true },
    );
    g.pop();
    S(-13.5, -22.2, 2.0, 1.0, 0.1, 1.4);
  }
  {
    g.push();
    g.sub(14.6, 0, -23.8, 0.05);
    g.mat(K.brick, 0xb05a3a, 0.8);
    for (const [x, h] of [
      [-1.3, 1.25],
      [0, 1.5],
      [1.3, 0.95],
    ])
      g.bx(x, 0, 0, 1.2, h, 1.0, 'd');
    g.pop();
    S(14.6, -23.8, 1.95, 0.55, 0.05, 1.35);
    g.mat(K.sand, 0xd8c08a, 0.95);
    g.dome(-3.4, 0, -11.5, 2.0, 1.05, 16, 5, 0.1);
    S(-3.4, -11.5, 1.3, 1.3, 0, 0.85);
    g.mat(K.metal, 0x7a4a34, 0.7, 0.3);
    for (let i = 0; i < 14; i++)
      g.tube(
        [
          [6 + (i % 7) * 0.05, 0.06 + ((i / 7) | 0) * 0.05, -12.2],
          [6.1 + (i % 7) * 0.05, 0.06 + ((i / 7) | 0) * 0.05, -7.2],
        ],
        0.012,
        4,
      );
  }
  setMesh(g);
  scene.add(F.mesh());
  /* the gate and the doors of the blue container move */ const leaf = (n, col) => {
    const q = new GB(400),
      f = new SetFace();
    q.at(0, 0, 0, 0);
    if (n === 'gate') {
      q.mat(K.metal, 0x34383c, 0.5, 0.4);
      q.box(0, 0.08, -0.03, 5.5, 0.16, 0.03);
      q.box(0, 2.2, -0.03, 5.5, 2.28, 0.03);
      for (const x of [0, 2.75, 5.42]) q.bx(x + 0.04, 0.08, 0, 0.08, 2.2, 0.06);
      q.mat(K.corrugated, srgb('#2f69b4'), 0.5);
      q.quad([0.02, 0.14, 0.032], [5.48, 0.14, 0.032], [5.48, 2.24, 0.032], [0.02, 2.24, 0.032]);
      q.quad([5.48, 0.14, 0.028], [0.02, 0.14, 0.028], [0.02, 2.24, 0.028], [5.48, 2.24, 0.028]);
      f.add(q, 'stamp', 0.75, 0.66, 4.75, 1.86, 0.06);
    } else {
      const c = srgb('#2f66b0').map(v => v * 0.92);
      q.mat(K.corrugated, c, 0.55, 0.1);
      q.box(0, 0.14, -0.025, 1.2, 2.5, 0.025);
      q.mat(
        K.metal,
        c.map(v => v * 0.65),
        0.55,
        0.2,
      );
      q.box(0, 0.12, -0.035, 1.2, 0.24, 0.035);
      q.box(0, 2.42, -0.035, 1.2, 2.54, 0.035);
      q.mat(K.galv, 0xb9bfc2, 0.4, 0.5);
      for (const x of [0.35, 0.85])
        q.tube(
          [
            [x, 0.16, 0.05],
            [x, 2.5, 0.05],
          ],
          0.017,
          5,
        );
      q.box(0.4, 1.05, 0.05, 0.82, 1.09, 0.075);
    }
    const o = new THREE.Group(),
      m = new THREE.Mesh(q.geo(), MAT.kit2);
    m.castShadow = m.receiveShadow = true;
    o.add(m);
    if (f.p.length) o.add(f.mesh());
    scene.add(o);
    return o;
  };
  {
    const o = (DEKO.gate = leaf('gate')),
      [x, z] = YARD.F(-2.75, 0.06);
    o.position.set(x, CURB, z);
    o.rotation.y = YARD.yaw;
    DEKO.gate0 = [x, z];
    DEKO.sol.gate = S(0, 0.02, 2.75, 0.16, 0, 2.4);
  }
  DEKO.door = [1, -1].map(s => {
    const o = leaf('door'),
      [l, a] = YARD.box[0],
      [x, z] = YARD.F(l + 3.05, a + s * 1.21);
    o.position.set(x, CURB, z);
    o.userData = { s, y0: YARD.yaw + (s > 0 ? PI / 2 : -PI / 2) };
    if (s < 0) o.scale.z = -1;
    o.rotation.y = o.userData.y0;
    return o;
  });
}
/* k 0 shut, 1 open. The solid part goes with it */
DEKO.setGate = k => {
  const [x, z] = DEKO.gate0,
    d = 5.3 * k;
  DEKO.gate.position.set(x - Math.cos(YARD.yaw) * d, CURB, z + Math.sin(YARD.yaw) * d);
  const i = DEKO.sol.gate;
  if (DEKO.gh === undefined) DEKO.gh = SOLID.h[i];
  SOLID.h[i] = k > 0.5 ? -9 : DEKO.gh;
  DEKO.gk = k;
};
DEKO.setDoor = k => {
  for (const o of DEKO.door) o.rotation.y = o.userData.y0 - o.userData.s * 1.9 * k;
  const i = DEKO.sol.door;
  if (DEKO.dh === undefined) DEKO.dh = SOLID.h[i];
  SOLID.h[i] = k > 0.5 ? -9 : DEKO.dh;
  DEKO.dk = k;
};
HOOK.load.push(() => {
  paintSets();
  dressNiwas();
  buildYard();
  DEKO.setGate(0);
  DEKO.setDoor(0);
});
/* the paper hangs there from the evening of the sixth mission to the end of the story */
HOOK.draw.push(() => {
  if (DEKO.paper) DEKO.paper.visible = !!DEKO.pin || (GAME.on && GAME.mission > 5 && GAME.mission < 12);
});
