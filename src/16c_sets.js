/* ============================================================
   16c  PLACES OF THE HUSTLE: yards, dens and gyms, each a corner of the city built by hand on a free plot.
        SETS.add(name, x, z, yaw, { build(g, s), boards, solid, lamp, light, glow, r }): local frame, x to the right as seen from the road, z towards it, y from
        the ground up. One mesh of kit geometry, one of painted boards; both only drawn when somebody is near enough to care.
        1. THE DENT CLINIC (Doctor Dent, "painless extraction"): a vehicle yard dressed up as a hospital
   ============================================================ */
const SETS = (() => {
  const L = [],
    LITB = 3 / 255; /* cloth and goods under a bulb after dark */
  const world = (s, x, z) => [s.x + x * s.c + z * s.s, s.z - x * s.s + z * s.c];
  function add(n, x, z, yaw, o) {
    const s = Object.assign(
      { n, x, z, yaw, c: Math.cos(yaw), s: Math.sin(yaw), r: 170, boards: [], solid: [], lamp: [], light: [], glow: [], tone: 0.5 },
      o,
    );
    L.push(s);
    for (const l of s.light) EXTRA_LIGHTS.push([...world(s, l[0], l[1]), l[2], l[3], l[4]]);
    return s;
  }
  /* a street lamp or two of its own, before the light of the city is baked */
  {
    const d = dressPlazas;
    dressPlazas = function () {
      d();
      const A = [];
      for (const s of L) for (const q of s.lamp) A.push([...world(s, q[0], q[1]), s.yaw + q[2], q[3]]);
      if (A.length) addLamps(A);
    };
  }

  /* ---------- shapes the kit has no word for ---------- */
  /* something that leans: turned about its own point, inside whatever frame is current */
  const tilt = (g, x, y, z, rx, ry, rz, f) => {
    const m = g.m ? g.m.clone() : new THREE.Matrix4();
    /* the builder sets a matrix inside its frame by itself */ g.push();
    g.mtx(
      m.multiply(
        new THREE.Matrix4().compose(
          new V3(x, y, z),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')),
          new V3(1, 1, 1),
        ),
      ),
    );
    f(g);
    g.pop();
  };
  /* a flat round end, facing along axis ax (0 x, 1 y, 2 z) */
  function cap(g, x, y, z, r, seg, ax, s) {
    const n = [0, 0, 0];
    n[ax] = s;
    const c = g.vert(x, y, z, n[0], n[1], n[2], 0.5, 0.5),
      b = g.v;
    for (let j = 0; j <= seg; j++) {
      const a = (TAU * j) / seg,
        u = Math.cos(a) * r,
        v = Math.sin(a) * r;
      g.vert(
        x + (ax === 2 ? u : ax === 1 ? v : 0),
        y + (ax === 2 ? v : ax === 0 ? u : 0),
        z + (ax === 0 ? v : ax === 1 ? u : 0),
        n[0],
        n[1],
        n[2],
        u + 0.5,
        v + 0.5,
      );
    }
    for (let j = 0; j < seg; j++) s > 0 ? g.tri(c, b + j, b + j + 1) : g.tri(c, b + j + 1, b + j);
  }
  /* a disc with a thickness: pulleys, wheels, lids */
  function disk(g, x, y, z, ax, r, w, seg = 14) {
    const d = [0, 0, 0];
    d[ax] = w / 2;
    g.tube(
      [
        [x - d[0], y - d[1], z - d[2]],
        [x + d[0], y + d[1], z + d[2]],
      ],
      r,
      seg,
    );
    cap(g, x + d[0], y + d[1], z + d[2], r, seg, ax, 1);
    cap(g, x - d[0], y - d[1], z - d[2], r, seg, ax, -1);
  }
  const rod = (g, a, b, r, seg = 6) => g.tube([a, b], r, seg);
  const TYRE = [
    [0.185, 0.02],
    [0.24, 0.004],
    [0.295, 0.016],
    [0.312, 0.05],
    [0.312, 0.14],
    [0.295, 0.174],
    [0.24, 0.186],
    [0.185, 0.17],
    [0.172, 0.095],
    [0.185, 0.02],
  ];
  const tyre = (g, x, y, z, k = 1) => {
    g.mat(K.rubber, 0x24262a, 0.85);
    g.lathe(
      x,
      z,
      TYRE.map(p => [p[0] * k, y + p[1] * k]),
      16,
    );
  };
  function drum(g, x, z, c, R) {
    g.mat(K.paint, c, 0.5, 0.1);
    g.lathe(
      x,
      z,
      [
        [0.288, 0],
        [0.288, 0.27],
        [0.302, 0.29],
        [0.288, 0.31],
        [0.288, 0.56],
        [0.302, 0.58],
        [0.288, 0.6],
        [0.288, 0.86],
        [0.292, 0.88],
        [0.268, 0.88],
        [0.268, 0.862],
      ],
      16,
    );
    g.disc(x, 0.862, z, 0.268, 16);
    g.mat(K.galv, 0x9aa0a4, 0.5, 0.5);
    g.cyl(x + 0.15, 0.862, z + 0.05, 0.032, 0.885, 0.032, 8);
  }
  /* a car door off its car, 1.04 wide, 1.22 high, seen from outside at +z */
  function carDoor(g, c, glass) {
    g.mat(K.paint, c, 0.42, 0.15);
    g.extrude(
      [
        [0.03, 0.02],
        [0.97, 0.02],
        [1.03, 0.12],
        [1.03, 0.74],
        [0.97, 1.19],
        [0.92, 1.22],
        [0.44, 1.22],
        [0.38, 1.19],
        [0.01, 0.74],
        [0, 0.1],
      ],
      [
        [
          [0.11, 0.76],
          [0.94, 0.76],
          [0.9, 1.15],
          [0.46, 1.15],
        ],
      ],
      -0.035,
      0.035,
      true,
    );
    g.box(0.02, 0.4, 0.035, 1.02, 0.425, 0.043, 'b');
    g.mat(K.metal, 0xd4d8da, 0.25, 0.9);
    g.box(0.8, 0.6, 0.035, 0.95, 0.625, 0.062, 'b');
    if (glass) {
      g.mat(K.plain, 0x16222a, 0.08, 0.2);
      g.quad([0.11, 0.76, 0.004], [0.94, 0.76, 0.004], [0.9, 1.15, 0.004], [0.46, 1.15, 0.004]);
      g.quad([0.94, 0.76, -0.004], [0.11, 0.76, -0.004], [0.46, 1.15, -0.004], [0.9, 1.15, -0.004]);
    }
  }
  /* somebody's engine, out of its car: block, head, red cover, belt and pulleys, manifold, a hose with nothing at its end */
  function engine(g, c) {
    g.mat(K.paint, c, 0.55, 0.2);
    g.box(-0.26, 0.1, -0.16, 0.26, 0.34, 0.16);
    for (let i = 0; i < 5; i++) g.box(-0.24 + i * 0.11, 0.13, 0.16, -0.2 + i * 0.11, 0.31, 0.176, 'b');
    g.mat(K.galv, 0xa3a9ad, 0.45, 0.6);
    g.box(-0.25, 0.34, -0.135, 0.25, 0.415, 0.135);
    g.mat(K.paint, 0xa8281c, 0.38, 0.1);
    g.box(-0.225, 0.415, -0.095, 0.225, 0.47, 0.095);
    g.mat(K.metal, 0x2a2d30, 0.5, 0.5);
    g.box(-0.2, 0, -0.115, 0.2, 0.1, 0.115);
    for (let i = 0; i < 4; i++) {
      g.mat(K.plain, 0x15161a, 0.5);
      g.cyl(-0.15 + i * 0.1, 0.47, 0, 0.017, 0.497, 0.014, 7);
      g.tube(
        [
          [-0.15 + i * 0.1, 0.49, 0],
          [-0.12 + i * 0.1, 0.53, -0.05],
          [-0.02 + i * 0.05, 0.52, -0.13],
          [0.1, 0.44, -0.17],
        ],
        0.007,
        4,
      );
    }
    g.mat(K.metal, 0x34383c, 0.4, 0.7);
    disk(g, -0.3, 0.18, 0, 0, 0.1, 0.035, 16);
    disk(g, -0.3, 0.36, 0.07, 0, 0.055, 0.035, 12);
    disk(g, -0.3, 0.33, -0.09, 0, 0.045, 0.035, 12);
    disk(g, 0.285, 0.19, 0, 0, 0.145, 0.035, 18);
    g.mat(K.rubber, 0x1c1c1e, 0.7);
    {
      const P = [];
      for (let i = 0; i <= 18; i++) {
        const a = (i / 18) * TAU;
        P.push([-0.3, 0.245 + 0.195 * Math.cos(a), -0.005 + (0.105 - 0.02 * Math.cos(a)) * Math.sin(a)]);
      }
      g.tube(P, 0.009, 4);
    }
    g.mat(K.metal, 0x7a4a34, 0.8, 0.3);
    for (let i = 0; i < 4; i++)
      g.tube(
        [
          [-0.17 + i * 0.115, 0.375, 0.13],
          [-0.17 + i * 0.115, 0.37, 0.205],
          [-0.12 + i * 0.08, 0.27, 0.225],
          [0.02, 0.17, 0.22],
        ],
        0.019,
        6,
      );
    g.tube(
      [
        [0.02, 0.18, 0.22],
        [0.02, 0.03, 0.22],
      ],
      0.026,
      7,
    );
    g.mat(K.rubber, 0x202224, 0.6);
    g.tube(
      [
        [-0.2, 0.4, -0.12],
        [-0.27, 0.48, -0.16],
        [-0.34, 0.42, -0.2],
        [-0.38, 0.24, -0.21],
      ],
      0.021,
      6,
    );
  }
  /* four small wheels and a tube frame under anything that rolls about in a hospital */
  const castor = (g, x, z) => {
    g.mat(K.rubber, 0x2a2c30, 0.6);
    disk(g, x, 0.045, z, 0, 0.045, 0.026, 10);
    g.mat(K.galv, 0xb8bec2, 0.4, 0.7);
    g.box(x - 0.02, 0.075, z - 0.014, x + 0.02, 0.1, z + 0.014);
  };

  /* ---------- boards: every painted thing of a place on one canvas, lit after dark like the signs over the shops ---------- */
  /* s.boards: { x, y, z, yaw, tip, w, h, cell: [px, py, pw, ph], draw(c, w, h) }; the cell lies on a canvas of 1024 */
  function boards(s) {
    const N = 1024,
      c = cv(N),
      k = c.getContext('2d'),
      P = [],
      NR = [],
      U = [],
      I = [];
    k.fillStyle = '#777';
    k.fillRect(0, 0, N, N);
    s.paint = b => {
      k.save();
      k.beginPath();
      k.rect(...b.cell);
      k.clip();
      k.translate(b.cell[0], b.cell[1]);
      b.draw(k, b.cell[2], b.cell[3]);
      k.restore();
      if (s.tex) s.tex.needsUpdate = true;
    };
    for (const b of s.boards) {
      s.paint(b);
      const m = new THREE.Matrix4().compose(
          new V3(b.x, b.y, b.z),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(b.tip || 0, b.yaw || 0, b.roll || 0, 'YXZ')),
          new V3(1, 1, 1),
        ),
        n = new V3(0, 0, 1).transformDirection(m),
        i = P.length / 3;
      for (const [u, v] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]) {
        const q = new V3((u - 0.5) * b.w, (v - 0.5) * b.h, 0).applyMatrix4(m);
        P.push(q.x, q.y, q.z);
        NR.push(n.x, n.y, n.z);
        U.push((b.cell[0] + 1 + u * (b.cell[2] - 2)) / N, 1 - (b.cell[1] + 1 + (1 - v) * (b.cell[3] - 2)) / N);
      }
      I.push(i, i + 1, i + 2, i, i + 2, i + 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(NR, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    g.setIndex(I);
    const t = (s.tex = new THREE.CanvasTexture(c));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return new THREE.Mesh(
      g,
      patch(std({ map: t, roughness: 0.55 }), 'hboard', { emis: `totalEmissiveRadiance+=diffuseColor.rgb*.30*uGlow;` }),
    );
  }
  /* lettering the way a sign painter does it: fill, a hard shadow to one side, squeezed to fit */
  function letter(k, t, x, y, px, o = {}) {
    const F = o.f || '"Khand",sans-serif';
    k.font = `${o.wt || 700} ${px}px ${F}`;
    let w = k.measureText(t).width;
    if (o.max && w > o.max) {
      px *= o.max / w;
      k.font = `${o.wt || 700} ${px}px ${F}`;
      w = o.max;
    }
    k.textAlign = o.al || 'center';
    k.textBaseline = 'middle';
    if (o.sh) {
      k.fillStyle = o.sh;
      const d = Math.max(1.5, px * 0.05);
      k.fillText(t, x + d, y + d);
    }
    k.fillStyle = o.c || '#222';
    k.fillText(t, x, y);
    return w;
  }
  const YO = '"Yatra One",serif';
  /* weather: a thousand little specks and a few runs of rust, so nothing looks printed yesterday */
  function worn(k, w, h, seed, n = 1) {
    const R = RNG(seed);
    for (let i = 0; i < 260 * n; i++) {
      const a = R();
      k.fillStyle = a < 0.5 ? `rgba(60,40,25,${R.r(0.04, 0.22)})` : `rgba(255,250,235,${R.r(0.04, 0.2)})`;
      const r = R.r(0.4, 1.9);
      k.fillRect(R() * w, R() * h, r * 2, r);
    }
    for (let i = 0; i < 7 * n; i++) {
      const x = R() * w,
        l = R.r(0.1, 0.4) * h,
        q = k.createLinearGradient(0, 0, 0, l);
      q.addColorStop(0, 'rgba(110,58,26,.34)');
      q.addColorStop(1, 'rgba(110,58,26,0)');
      k.fillStyle = q;
      k.save();
      k.translate(x, 0);
      k.fillRect(0, 0, R.r(1, 4), l);
      k.restore();
    }
  }
  /* the outline of a vehicle from the side, for cards and charts */
  const OUTLINE = {
    sedan: [
      [
        [0.02, 0.66],
        [0.03, 0.5],
        [0.24, 0.45],
        [0.36, 0.24],
        [0.65, 0.22],
        [0.8, 0.43],
        [0.97, 0.48],
        [0.985, 0.66],
      ],
      0.21,
      0.79,
    ],
    hatch: [
      [
        [0.07, 0.66],
        [0.08, 0.48],
        [0.29, 0.43],
        [0.42, 0.2],
        [0.8, 0.2],
        [0.92, 0.43],
        [0.935, 0.66],
      ],
      0.26,
      0.78,
    ],
    suv: [
      [
        [0.04, 0.64],
        [0.05, 0.42],
        [0.27, 0.38],
        [0.35, 0.14],
        [0.9, 0.14],
        [0.95, 0.4],
        [0.96, 0.64],
      ],
      0.22,
      0.79,
    ],
    bus: [
      [
        [0.05, 0.74],
        [0.05, 0.05],
        [0.95, 0.05],
        [0.95, 0.74],
      ],
      0.22,
      0.76,
    ],
    tempo: [
      [
        [0.04, 0.68],
        [0.04, 0.36],
        [0.1, 0.2],
        [0.27, 0.2],
        [0.27, 0.12],
        [0.97, 0.12],
        [0.97, 0.68],
      ],
      0.18,
      0.78,
    ],
    bike: [
      [
        [0.3, 0.52],
        [0.36, 0.4],
        [0.5, 0.36],
        [0.58, 0.42],
        [0.74, 0.4],
        [0.78, 0.46],
        [0.62, 0.52],
        [0.54, 0.6],
        [0.4, 0.6],
      ],
      0.2,
      0.8,
    ],
  };
  function sideView(k, ty, x, y, w, h, c) {
    const [P, a, b] = OUTLINE[ty] || OUTLINE.sedan,
      bike = ty === 'bike',
      r = bike ? h * 0.22 : h * (ty === 'bus' ? 0.11 : 0.135),
      wy = y + h * (bike ? 0.7 : ty === 'bus' ? 0.76 : 0.68);
    k.lineJoin = 'round';
    if (bike) {
      k.strokeStyle = '#2a2a2a';
      k.lineWidth = h * 0.035;
      k.beginPath();
      k.moveTo(x + a * w, wy);
      k.lineTo(x + 0.36 * w, y + 0.4 * h);
      k.lineTo(x + 0.33 * w, y + 0.24 * h);
      k.lineTo(x + 0.4 * w, y + 0.2 * h);
      k.moveTo(x + 0.42 * w, y + 0.6 * h);
      k.lineTo(x + b * w, wy);
      k.lineTo(x + 0.66 * w, y + 0.46 * h);
      k.stroke();
    }
    k.fillStyle = c;
    k.strokeStyle = '#1b1714';
    k.lineWidth = 2;
    k.beginPath();
    P.forEach((p, i) => k[i ? 'lineTo' : 'moveTo'](x + p[0] * w, y + p[1] * h));
    k.closePath();
    k.fill();
    k.stroke();
    k.fillStyle = '#bcd3da';
    const win = (u0, v0, u1, v1, s = 0) => {
      k.beginPath();
      k.moveTo(x + (u0 + s) * w, y + v0 * h);
      k.lineTo(x + (u1 - s * 0.5) * w, y + v0 * h);
      k.lineTo(x + u1 * w, y + v1 * h);
      k.lineTo(x + u0 * w, y + v1 * h);
      k.closePath();
      k.fill();
    };
    if (ty === 'bus') {
      for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) win(0.09 + i * 0.14, 0.1 + j * 0.3, 0.2 + i * 0.14, 0.24 + j * 0.3);
    } else if (ty === 'tempo') win(0.07, 0.25, 0.2, 0.4, 0.03);
    else if (!bike) {
      win(0.31, ty === 'suv' ? 0.19 : 0.27, 0.53, 0.42, 0.07);
      win(0.55, ty === 'suv' ? 0.19 : 0.27, ty === 'suv' ? 0.86 : 0.75, 0.42, -0.0);
    }
    for (const u of [a, b]) {
      k.fillStyle = '#1c1a19';
      k.beginPath();
      k.arc(x + u * w, wy, r, 0, TAU);
      k.fill();
      k.fillStyle = bike ? '#efe6d2' : '#b9bdc0';
      k.beginPath();
      k.arc(x + u * w, wy, r * (bike ? 0.78 : 0.48), 0, TAU);
      k.fill();
      if (bike) {
        k.strokeStyle = '#8a8a86';
        k.lineWidth = 1;
        for (let i = 0; i < 6; i++) {
          k.beginPath();
          k.moveTo(x + u * w, wy);
          k.lineTo(x + u * w + Math.cos(i * 1.047) * r * 0.78, wy + Math.sin(i * 1.047) * r * 0.78);
          k.stroke();
        }
      }
    }
  }

  /* ============================================================
   1. THE DENT CLINIC
   ============================================================ */
  /* the wall list: three cards on a green board, as Doctor Dent sees them */
  function listBoard(k, w, h) {
    const G = typeof GAADI !== 'undefined' ? GAADI : null,
      T = G && G.list;
    k.fillStyle = '#1f4034';
    k.fillRect(0, 0, w, h);
    const R = RNG(41);
    for (let i = 0; i < 60; i++) {
      k.fillStyle = `rgba(235,240,225,${R.r(0.01, 0.05)})`;
      k.beginPath();
      k.ellipse(R() * w, R() * h, R.r(20, 90), R.r(4, 18), R.r(-0.4, 0.4), 0, TAU);
      k.fill();
    }
    letter(k, 'आजचे पेशंट', w * 0.27, 38, 45, { f: YO, wt: 400, c: '#f7e9b4' });
    letter(k, 'ADMISSIONS WANTED', w * 0.71, 41, 40, { c: '#f3efe2', max: w * 0.5 });
    k.strokeStyle = '#e8e2cc88';
    k.lineWidth = 2;
    k.beginPath();
    k.moveTo(24, 72);
    k.lineTo(w - 24, 70);
    k.stroke();
    if (!T) return;
    T.s.forEach((id, i) => {
      const q = G.SPEC[id],
        got = T.got[id],
        cw = w * 0.29,
        ch = h - 108,
        x = w * (0.04 + i * 0.315),
        y = 86;
      k.save();
      k.translate(x + cw / 2, y + ch / 2);
      k.rotate([-0.022, 0.013, -0.012][i]);
      k.translate(-cw / 2, -ch / 2);
      k.fillStyle = '#0006';
      k.fillRect(4, 5, cw, ch);
      k.fillStyle = ['#f6efdc', '#f1ead0', '#f7f1e4'][i];
      k.fillRect(0, 0, cw, ch);
      k.fillStyle = '#c8372b';
      k.beginPath();
      k.arc(cw / 2, 10, 6, 0, TAU);
      k.fill();
      sideView(k, q.t[0], 14, 26, cw - 28, cw * 0.56, q.c || '#b3241c');
      let y1 = 26 + cw * 0.56 + 26;
      const ws = q.n.replace(/^(The|A) /, '').split(' '),
        L2 =
          ws.length > 1 && q.n.length > 13
            ? [ws.slice(0, Math.ceil(ws.length / 2)).join(' '), ws.slice(Math.ceil(ws.length / 2)).join(' ')]
            : [ws.join(' ')];
      for (const l of L2) {
        letter(k, l.charAt(0).toUpperCase() + l.slice(1), cw / 2, y1, 33, { c: '#231c15', max: cw - 20 });
        y1 += 30;
      }
      letter(k, q.dev, cw / 2, y1 + 6, 25, { f: YO, wt: 400, c: '#7a2a1c', max: cw - 20 });
      const a = PARKED[T.at[i]];
      if (a)
        (letter(k, 'seen near', cw / 2, ch - 84, 19, { c: '#6b5f4c' }),
          letter(k, G.areaOf(a.x, a.z), cw / 2, ch - 64, 24, { c: '#3a3026', max: cw - 16 }));
      k.fillStyle = '#231c15';
      k.fillRect(10, ch - 46, cw - 20, 36);
      letter(k, '₹' + q.p.toLocaleString('en-IN'), cw / 2, ch - 26, 34, { c: '#ffd23c' });
      if (got) {
        k.translate(cw / 2, ch * 0.46);
        k.rotate(-0.42);
        k.strokeStyle = k.fillStyle = '#c4261acc';
        k.lineWidth = 5;
        k.strokeRect(-cw * 0.47, -23, cw * 0.94, 46);
        letter(k, 'DISCHARGED', 0, 2, 36, { c: '#c4261ae0', max: cw * 0.86 });
      }
      k.restore();
    });
    worn(k, w, h, 7, 0.4);
  }
  /* the great board over the shed */
  function mainBoard(k, w, h) {
    k.fillStyle = '#f3ead2';
    k.fillRect(0, 0, w, h);
    k.fillStyle = '#17415f';
    k.fillRect(0, 0, w, 12);
    k.fillRect(0, h - 44, w, 44);
    k.fillRect(0, 0, 10, h);
    k.fillRect(w - 10, 0, 10, h);
    k.fillStyle = '#c8321f';
    k.fillRect(10, 12, w - 20, 4);
    /* the emblem: a dent, with a plaster on it */ const X = 98,
      Y = h * 0.44;
    k.fillStyle = '#c8321f';
    k.beginPath();
    k.arc(X, Y, 62, 0, TAU);
    k.fill();
    k.fillStyle = '#e2513a';
    k.beginPath();
    k.arc(X - 6, Y - 8, 47, 0, TAU);
    k.fill();
    k.fillStyle = '#8c1d10';
    k.beginPath();
    k.ellipse(X + 5, Y + 6, 28, 20, -0.5, 0, TAU);
    k.fill();
    k.save();
    k.translate(X + 3, Y + 5);
    k.rotate(-0.62);
    k.fillStyle = '#eec79a';
    k.beginPath();
    k.roundRect(-45, -12, 90, 24, 11);
    k.fill();
    k.fillStyle = '#fae6c8';
    k.fillRect(-14, -12, 28, 24);
    k.fillStyle = '#c99a68';
    for (const d of [-34, -26, 24, 32]) {
      k.fillRect(d, -5, 3, 3);
      k.fillRect(d, 3, 3, 3);
    }
    k.restore();
    letter(k, 'डेंट क्लिनिक', 365, h * 0.45, 96, { f: YO, wt: 400, c: '#c8321f', sh: '#f2b632', max: 380 });
    letter(k, 'DENT CLINIC', 768, h * 0.36, 96, { c: '#17415f', sh: '#e9b13a', max: 400 });
    letter(k, 'Dr. D. Dent, M.D. (Mostly Dents)', 768, h * 0.655, 32, { c: '#3a2c1e', max: 400 });
    letter(k, 'PAINLESS EXTRACTION   ·   NO QUESTIONS   ·   OPEN ALL NIGHT', w / 2, h - 20, 32, { c: '#ffe9ae', max: w - 60 });
    worn(k, w, h, 3);
  }
  /* the anatomy of the patient */
  function chart(k, w, h) {
    k.fillStyle = '#efe3c2';
    k.fillRect(0, 0, w, h);
    k.strokeStyle = '#6b5130';
    k.lineWidth = 4;
    k.strokeRect(6, 6, w - 12, h - 12);
    letter(k, 'THE PATIENT', w / 2, 30, 32, { c: '#7a2a1c' });
    sideView(k, 'sedan', 62, 62, w - 124, 142, '#d8b98c');
    k.strokeStyle = '#a8321f';
    k.lineWidth = 3;
    k.beginPath();
    k.moveTo(92, 132);
    k.bezierCurveTo(150, 160, 230, 118, w - 92, 142);
    k.stroke();
    k.fillStyle = '#b3241c';
    k.beginPath();
    k.arc(108, 134, 11, 0, TAU);
    k.fill();
    const T = (t, x, y, X, Y) => {
      k.strokeStyle = '#3a2c1e';
      k.lineWidth = 1.5;
      k.beginPath();
      k.moveTo(x, y + (y < 100 ? 10 : -10));
      k.lineTo(X, Y);
      k.stroke();
      letter(k, t, x, y, 21, { c: '#2c2118' });
    };
    T('Heart', 52, 78, 104, 128);
    T('Lunch box', 300, 62, 262, 106);
    T('Ego', 336, 232, 318, 166);
    T('Knees', 92, 232, 124, 170);
    T('Kidneys', 218, 238, 208, 152);
    worn(k, w, h, 11, 0.5);
  }
  const strip = (bg, a, b) => (k, w, h) => {
    k.fillStyle = bg;
    k.fillRect(0, 0, w, h);
    k.strokeStyle = '#fff8';
    k.lineWidth = 3;
    k.strokeRect(5, 5, w - 10, h - 10);
    letter(k, a, w / 2, h * 0.36, h * 0.4, { c: '#fff6dc', max: w - 28 });
    letter(k, b, w / 2, h * 0.72, h * 0.3, { c: '#ffd98a', max: w - 28 });
    worn(k, w, h, 19, 0.3);
  };

  function buildClinic(g) {
    const R = RNG(5150),
      SH = ['#5d7f8c', '#7f8c6d', '#9c5a3a', '#8b9094', '#3f6f9a', '#a59554', '#6a7a80'];
    /* the floor: old concrete that has drunk a lot of oil */ g.mat(K.concrete, 0x9a9386, 0.9);
    g.box(-5, -0.02, -7, 5, 0.012, 0.02, 'd');
    for (const [x, z, r] of [
      [-0.6, -0.9, 0.62],
      [-0.1, -1.3, 0.4],
      [1.2, -3.2, 0.55],
      [2.6, -4.8, 0.7],
      [2.2, -5.2, 0.42],
      [-3.2, -1.5, 0.34],
      [0.4, -5.9, 0.5],
      [1.6, -0.7, 0.28],
    ]) {
      g.mat(K.plain, R.b(0.5) ? 0x2a2723 : 0x3a352e, 0.32);
      const b = g.v;
      g.disc(x, 0.0155, z, r, 16);
      for (let i = b + 1; i < g.v; i++) {
        const k = 0.82 + 0.26 * Math.sin((i - b) * 2.4 + x * 9) * Math.sin((i - b) * 0.8);
        g.p.a[i * 3] = x + (g.p.a[i * 3] - x) * k;
        g.p.a[i * 3 + 2] = z + (g.p.a[i * 3 + 2] - z) * k;
      }
      g.p.a.set(g.p.a.subarray((b + 1) * 3, (b + 2) * 3), (g.v - 1) * 3);
    }
    /* fences of corrugated sheet, no two of one colour or height */
    const fence = (x0, z0, x1, z1, inX, inZ) => {
      const l = hyp(x1 - x0, z1 - z0),
        n = Math.round(l / 0.84),
        a = Math.atan2(-(z1 - z0), x1 - x0);
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n,
          h = 2.35 + R.r(0, 0.42),
          o = (i & 1) * 0.022;
        g.mat(K.corrugated, SH[(i * 3 + Math.round(l)) % SH.length], 0.7, 0.25);
        g.push();
        g.sub(lerp(x0, x1, t) + inX * o, 0.0, lerp(z0, z1, t) + inZ * o, a);
        g.box(-l / n / 2 - 0.03, 0.02, -0.012, l / n / 2 + 0.03, h, 0.012, 'lrd');
        g.pop();
      }
      g.push();
      g.sub((x0 + x1) / 2 + inX * 0.06, 0, (z0 + z1) / 2 + inZ * 0.06, a);
      g.mat(K.timber, 0xb89a72, 0.8);
      for (const y of [0.55, 1.85]) g.box(-l / 2, y, -0.03, l / 2, y + 0.075, 0.03);
      g.pop();
    };
    fence(-5, -7, 5, -7, 0, 1);
    fence(-5, -0.25, -5, -7, 1, 0);
    fence(5, -7, 5, -0.25, -1, 0);
    g.mat(K.timber, 0x9a7a54, 0.85);
    for (const [x, z] of [
      [-4.93, -0.25],
      [4.93, -0.25],
      [-4.93, -6.93],
      [4.93, -6.93],
    ])
      g.bx(x, 0, z, 0.1, 2.75, 0.1, 'd');
    /* along the pavement: doors of five cars, hung on a rail */
    g.mat(K.galv, 0x8f979b, 0.5, 0.5);
    for (const x of [-3.86, -2.79, -1.72, 3.88]) g.cyl(x, 0, -0.12, 0.032, 1.62, 0.032, 8);
    for (const y of [0.16, 1.44]) {
      rod(g, [-4.95, y, -0.17], [-1.7, y, -0.17], 0.018);
      rod(g, [3.86, y, -0.17], [4.95, y, -0.17], 0.018);
    }
    [
      [-4.9, '#8e2f2a', 0.02],
      [-3.83, '#d8b23a', -0.03],
      [-2.76, '#3f7fa8', 0.025],
      [3.9, '#e6dfcb', -0.02],
    ].forEach(([x, c, a], i) => tilt(g, x, 0.17 + (i % 2) * 0.03, -0.09, 0, 0, a, g => carDoor(g, c, i !== 1)));
    /* the gate, always open: one leaf of sheet on a tube frame, folded back inside */ g.push();
    g.sub(-1.72, 0.06, -0.16, 1.42);
    g.mat(K.corrugated, 0x4f7a6a, 0.7, 0.25);
    g.box(0.05, 0.1, -0.01, 1.55, 1.85, 0.01);
    g.mat(K.galv, 0x8f979b, 0.5, 0.5);
    for (const [a, b] of [
      [
        [0.03, 0.06, 0],
        [0.03, 1.9, 0],
      ],
      [
        [1.57, 0.06, 0],
        [1.57, 1.9, 0],
      ],
      [
        [0.03, 0.07, 0],
        [1.57, 0.07, 0],
      ],
      [
        [0.03, 1.89, 0],
        [1.57, 1.89, 0],
      ],
      [
        [0.03, 0.07, 0.016],
        [1.57, 1.89, 0.016],
      ],
    ])
      rod(g, a, b, 0.02);
    g.pop();
    /* the shed */
    g.mat(K.galv, 0x7f8a8e, 0.5, 0.5);
    for (const x of [-4.72, -1.78, 1.16]) {
      g.cyl(x, 0, -2.5, 0.046, 3.12, 0.046, 9);
      g.cyl(x, 0, -6.72, 0.046, 2.68, 0.046, 9);
      g.box(x - 0.11, 0.012, -2.61, x + 0.11, 0.04, -2.39);
      rod(g, [x, 3.1, -2.5], [x, 2.66, -6.72], 0.034);
      rod(g, [x, 2.72, -2.5], [x + (x > 0 ? -0.45 : 0.45), 3.09, -2.5], 0.022);
    }
    rod(g, [-4.92, 3.13, -2.5], [1.36, 3.13, -2.5], 0.042);
    rod(g, [-4.92, 2.68, -6.72], [1.36, 2.68, -6.72], 0.036);
    rod(g, [-4.92, 2.91, -4.6], [1.36, 2.91, -4.6], 0.03);
    for (let i = 0; i < 7; i++) {
      const x0 = -5.02 + i * 0.93,
        x1 = x0 + 0.96,
        y = (i % 2) * 0.014;
      g.mat(K.corrugated, ['#7f8a90', '#8a5a3e', '#7d8b91', '#5b7f96', '#87837a', '#7f8a90', '#946246'][i], 0.75, 0.25);
      const a = [x0, 3.24 + y, -2.18],
        b = [x1, 3.24 + y, -2.18],
        c = [x1, 2.7 + y, -7.02],
        d = [x0, 2.7 + y, -7.02];
      g.quad(a, b, c, d);
      g.quad([d[0], d[1] - 0.012, d[2]], [c[0], c[1] - 0.012, c[2]], [b[0], b[1] - 0.012, b[2]], [a[0], a[1] - 0.012, a[2]]);
      g.quad([a[0], a[1] - 0.012, a[2]], [b[0], b[1] - 0.012, b[2]], b, a);
    }
    /* what keeps the roof down in the monsoon */ for (const [x, z, ry] of [
      [-3.9, -4.1, 0.2],
      [-0.4, -5.2, 1],
      [0.5, -3.1, 2],
    ])
      tilt(g, x, 3.24 - (-2.18 - z) * 0.1116, z, -0.111, ry, 0, g => tyre(g, 0, 0, 0));
    {
      const S = (u, v) => {
        const x = lerp(-2.9, -0.7, u),
          z = lerp(-6.4, -3.6, v),
          e = Math.max(Math.abs(u - 0.5), Math.abs(v - 0.5)) * 2;
        return [x, 3.24 - (-2.18 - z) * 0.1116 + 0.035 + 0.025 * Math.sin(u * 13 + v * 5) * Math.sin(v * 9) - 0.02 * smooth(0.85, 1, e), z];
      };
      g.mat(K.tarp, 0x2f6fb0, 0.5);
      g.sheet(9, 10, S, (u, v) => [u * 2.2, v * 2.8]);
    }
    /* the frame of the great board, two lamps bowing over it */
    g.mat(K.timber, 0x8a6a44, 0.8);
    g.box(-4.83, 3.28, -2.24, 1.23, 4.5, -2.175);
    g.mat(K.galv, 0x7f8a8e, 0.5, 0.5);
    for (const x of [-4.4, -1.8, 0.8]) rod(g, [x, 4.3, -2.24], [x, 3.12, -3.4], 0.02);
    for (const x of [-3.4, -0.2]) {
      g.mat(K.metal, 0x2b3134, 0.45, 0.5);
      g.tube(
        [
          [x, 4.48, -2.2],
          [x, 4.72, -2.1],
          [x, 4.8, -1.86],
          [x, 4.7, -1.66],
        ],
        0.016,
        6,
      );
      tilt(g, x, 4.7, -1.66, 0.62, 0, 0, g => {
        g.lathe(
          0,
          0,
          [
            [0.115, -0.1],
            [0.07, -0.03],
            [0.03, 0.02],
            [0.012, 0.04],
          ],
          12,
        );
        g.lathe(
          0,
          0,
          [
            [0.03, 0.012],
            [0.068, -0.034],
            [0.112, -0.1],
          ],
          12,
        );
        g.mat(K.plain, 0xffd9a0, 0.4, 0, 0.9);
        g.dome(0, -0.035, 0, 0.042, -0.055, 9, 3);
      });
    }
    /* tube lights under the front beam */ for (const x of [-3.3, -0.3]) {
      g.mat(K.plain, 0xd8d6cc, 0.5);
      g.box(x - 0.64, 3.0, -2.66, x + 0.64, 3.06, -2.6);
      g.mat(K.plain, 0xe8f3ff, 0.4, 0, 0.85);
      g.tube(
        [
          [x - 0.58, 2.975, -2.63],
          [x + 0.58, 2.975, -2.63],
        ],
        0.016,
        7,
      );
      g.mat(K.cable, 0x202224, 0.7);
      g.tube(
        [
          [x, 3.05, -2.63],
          [x + 0.2, 3.1, -2.56],
          [x + 0.5, 3.12, -2.51],
        ],
        0.006,
        4,
      );
    }
    /* THE WARD. A stretcher with a patient on it: one engine, a pillow, a sheet that has seen things, and a drip of the finest engine oil */
    g.push();
    g.sub(0.1, 0.012, -3.75, 0.14);
    g.mat(K.galv, 0xc2c8cb, 0.35, 0.7);
    for (const s of [-1, 1]) {
      rod(g, [-0.95, 0.74, s * 0.29], [0.95, 0.74, s * 0.29], 0.018, 7);
      rod(g, [-0.95, 0.22, s * 0.27], [0.95, 0.22, s * 0.27], 0.013);
      for (const e of [-1, 1]) rod(g, [e * 0.82, 0.1, s * 0.27], [e * 0.55, 0.74, s * 0.29], 0.015);
      rod(g, [-0.6, 0.94, s * 0.33], [0.7, 0.94, s * 0.33], 0.011);
      for (const x of [-0.6, 0.05, 0.7]) rod(g, [x, 0.74, s * 0.3], [x, 0.94, s * 0.33], 0.009);
    }
    for (const e of [-1, 1]) {
      rod(g, [e * 0.95, 0.74, -0.29], [e * 0.95, 0.74, 0.29], 0.018, 7);
      rod(g, [e * 0.82, 0.22, -0.27], [e * 0.82, 0.22, 0.27], 0.013);
      for (const s of [-1, 1]) castor(g, e * 0.82, s * 0.27);
    }
    g.mat(K.cotton, 0x6f8f86, 0.8, 0, LITB);
    g.box(-0.92, 0.755, -0.28, 0.92, 0.83, 0.28);
    g.mat(K.cotton, 0xf0ece2, 0.8, 0, LITB);
    g.sheet(
      16,
      9,
      (u, v) => {
        /* flat on top, then down over the near rail in folds */ const x = lerp(-0.62, 0.9, u),
          q = v * 1.22,
          t = Math.max(0, q - 0.6);
        return t
          ? [x, 0.838 - t, 0.32 + 0.012 * Math.sin(u * 21) * Math.min(1, t * 4)]
          : [x, 0.838 + 0.006 * Math.sin(u * 19 + v * 7), -0.3 + q];
      },
      (u, v) => [u * 1.5, v * 1.2],
      { back: true },
    );
    g.ball(-0.74, 0.865, 0, 0.17, 0.055, 12, 5, undefined, -0.6);
    g.push();
    g.sub(0.12, 0.85, 0.0, 0.35);
    engine(g, 0x3f5f56);
    g.pop();
    g.pop();
    g.push();
    g.sub(1.02, 0.012, -4.35);
    g.mat(K.galv, 0xc2c8cb, 0.3, 0.8);
    rod(g, [0, 0.08, 0], [0, 2.02, 0], 0.012, 7);
    g.tube(
      [
        [-0.14, 1.95, 0],
        [-0.13, 2.0, 0],
        [0, 2.02, 0],
        [0.13, 2.0, 0],
        [0.14, 1.95, 0],
      ],
      0.007,
      5,
    );
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 2 + 0.4;
      rod(g, [0, 0.1, 0], [Math.sin(a) * 0.24, 0.085, Math.cos(a) * 0.24], 0.011);
      castor(g, Math.sin(a) * 0.24, Math.cos(a) * 0.24);
    }
    g.mat(K.plain, 0x2c1604, 0.08, 0.1);
    g.lathe(
      -0.14,
      0,
      [
        [0.001, 1.66],
        [0.036, 1.67],
        [0.04, 1.7],
        [0.04, 1.84],
      ],
      10,
    );
    g.mat(K.plain, 0xc9d8d4, 0.06, 0.1);
    g.lathe(
      -0.14,
      0,
      [
        [0.041, 1.84],
        [0.041, 1.88],
        [0.014, 1.92],
        [0.012, 1.945],
      ],
      10,
    );
    g.mat(K.cable, 0x3a2412, 0.4);
    g.tube(
      [
        [-0.14, 1.66, 0],
        [-0.16, 1.45, 0.06],
        [-0.38, 1.2, 0.26],
        [-0.62, 1.32, 0.45],
        [-0.72, 1.36, 0.52],
      ],
      0.0055,
      5,
    );
    g.pop();
    /* the folding screen */ {
      const P = [
        [-4.35, -3.05],
        [-3.55, -3.42],
        [-2.76, -3.05],
        [-2.02, -3.4],
      ];
      for (let i = 0; i < 3; i++) {
        const a = P[i],
          b = P[i + 1],
          l = hyp(b[0] - a[0], b[1] - a[1]);
        g.push();
        g.sub(a[0], 0.012, a[1], Math.atan2(-(b[1] - a[1]), b[0] - a[0]));
        g.mat(K.galv, 0xdfe3e2, 0.4, 0.5);
        for (const x of [0.03, l - 0.03]) {
          rod(g, [x, 0.02, 0], [x, 1.72, 0], 0.013);
        }
        for (const y of [0.26, 1.7]) rod(g, [0.03, y, 0], [l - 0.03, y, 0], 0.011);
        g.mat(K.cotton, i === 1 ? 0xa9cdbf : 0x9cc4b4, 0.8, 0, LITB);
        g.sheet(
          18,
          2,
          (u, v) => [lerp(0.05, l - 0.05, u), lerp(1.68, 0.29, v), 0.016 * Math.sin(u * 44 + i) * (0.6 + 0.4 * v)],
          (u, v) => [u * l * 1.2, v * 1.4],
          { back: true },
        );
        g.pop();
      }
    }
    /* behind it, under a blue sheet, somebody who is still waiting for his operation */
    {
      const H = v =>
        v < 0.04
          ? (0.62 * v) / 0.04
          : v < 0.27
            ? lerp(0.62, 0.84, smooth(0.04, 0.1, v))
            : v < 0.41
              ? lerp(0.85, 1.4, smooth(0.27, 0.41, v))
              : v < 0.7
                ? 1.42
                : v < 0.84
                  ? lerp(1.42, 0.98, smooth(0.7, 0.84, v))
                  : v < 0.96
                    ? 0.95
                    : lerp(0.95, 0, smooth(0.96, 1, v));
      g.push();
      g.sub(-3.02, 0.012, -5.35, -PI / 2);
      g.mat(K.canvas, 0x5a86a8, 0.8, 0, LITB);
      g.sheet(
        22,
        34,
        (u, v) => {
          const s = u * 2 - 1,
            k = Math.abs(s),
            hw = 0.82 - 0.1 * smooth(0.4, 0.3, v) * smooth(0.0, 0.1, v),
            t = sat((k - 0.6) / 0.4),
            f = Math.sin(v * 61 + s * 3) * 0.5 + Math.sin(v * 27 + 2) * 0.5,
            top = H(v),
            x =
              Math.sign(s) *
              ((Math.min(k, 0.6) / 0.6) * hw * (0.8 + 0.2 * smooth(1.45, 0.8, top)) +
                (0.05 + 0.055 * f) * t +
                hw * 0.2 * smooth(0.8, 1.45, top) * smooth(0, 0.5, t));
          return [
            x,
            top * (1 - t) + 0.05 * t - 0.025 * (k / 0.6) ** 2 * (1 - t),
            lerp(-1.86, 1.86, v) + (v < 0.04 ? 0.02 * f : 0),
            1 - 0.1 * t,
          ];
        },
        (u, v) => [u * 3.4, v * 4],
        {},
      );
      g.mat(K.rope, 0xd8c8a0, 0.7);
      for (const z of [-0.95, 0.75]) {
        const P = [];
        for (let i = 0; i <= 14; i++) {
          const s = i / 7 - 1,
            k = Math.abs(s),
            t = sat((k - 0.6) / 0.4),
            h = z < 0 ? 0.86 : 1.3;
          P.push([Math.sign(s) * ((Math.min(k, 0.6) / 0.6) * 0.8 + 0.09 * t), h * (1 - t) + 0.02 + 0.06 * t, z]);
        }
        g.tube(P, 0.01, 5);
      }
      g.pop();
    }
    /* hubcaps on the wall, like medals */ for (let j = 0; j < 2; j++)
      for (let i = 0; i < 6; i++) {
        const x = -0.35 + i * 0.5 + j * 0.2,
          y = 1.18 + j * 0.52,
          r = R.r(0.165, 0.2);
        tilt(g, x, y, -6.9, PI / 2, 0, 0, g => {
          g.mat(K.metal, R.b(0.7) ? 0xd2d6d8 : 0xa8a294, 0.22, 0.92);
          g.lathe(
            0,
            0,
            [
              [r, 0],
              [r * 0.97, 0.018],
              [r * 0.8, 0.02],
              [r * 0.74, 0.012],
              [r * 0.4, 0.03],
              [r * 0.36, 0.052],
              [r * 0.2, 0.06],
              [0.001, 0.062],
            ],
            18,
          );
        });
      }
    /* the operating hoist, an engine on its chain */
    g.push();
    g.sub(2.75, 0.012, -4.85, -0.25);
    for (const s of [-1, 1]) for (const e of [-1, 1]) castor(g, s * 0.86, e * 0.62);
    g.mat(K.paint, 0xc98a1c, 0.5, 0.2);
    for (const s of [-1, 1]) {
      for (const e of [-1, 1])
        g.tube(
          [
            [s * 0.86, 0.1, e * 0.62],
            [s * 0.8, 2.36, e * 0.04],
          ],
          0.03,
          7,
        );
      rod(g, [s * 0.845, 0.42, -0.52], [s * 0.845, 0.42, 0.52], 0.02);
      g.box(s * 0.86 - 0.035, 0.09, -0.7, s * 0.86 + 0.035, 0.15, 0.7);
    }
    g.box(-0.92, 2.33, -0.05, 0.92, 2.45, 0.05);
    g.mat(K.metal, 0x3a4044, 0.4, 0.7);
    g.box(-0.09, 2.12, -0.06, 0.09, 2.31, 0.06);
    disk(g, 0, 2.2, 0.085, 2, 0.095, 0.05, 14);
    for (let i = 0; i < 9; i++) {
      const y = 2.1 - i * 0.062;
      if (i & 1) g.box(-0.016, y - 0.036, -0.005, 0.016, y + 0.036, 0.005);
      else g.box(-0.005, y - 0.036, -0.016, 0.005, y + 0.036, 0.016);
    }
    g.tube(
      [
        [0, 1.58, 0],
        [0.045, 1.545, 0],
        [0.03, 1.5, 0],
        [-0.02, 1.495, 0],
        [-0.045, 1.53, 0],
      ],
      0.012,
      6,
    );
    {
      const P = [];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        P.push([0.06, 2.18 - 1.25 * Math.sin(t * PI) ** 0.9 * (t < 0.5 ? 1 : 0.85), 0.11 + 0.05 * t]);
      }
      g.mat(K.metal, 0x6a7074, 0.4, 0.8);
      g.tube(P, 0.006, 4);
    }
    for (const s of [-1, 1])
      g.tube(
        [
          [0, 1.5, 0],
          [s * 0.2, 1.36, 0],
        ],
        0.007,
        4,
      );
    g.push();
    g.sub(0, 0.89, 0, 0.5);
    engine(g, 0x5a5f63);
    g.pop();
    g.pop();
    /* oil, and what used to be oil */ g.push();
    g.sub(0, 0.012, 0);
    drum(g, 4.42, -6.42, 0x2f6fa8, R);
    drum(g, 3.74, -6.5, 0xb03a26, R);
    drum(g, 4.45, -5.72, 0x6d7a3c, R);
    g.push();
    g.sub(4.05, 0.88, -6.44);
    g.mat(K.jute, 0xc0a878, 0.9);
    g.box(-0.22, 0, -0.15, 0.22, 0.1, 0.15);
    g.pop();
    g.mat(K.plastic, 0xe8e2d2, 0.5);
    g.bx(4.42, 0.88, -5.72, 0.24, 0.3, 0.15);
    g.mat(K.plastic, 0xc23a2a, 0.5);
    g.cyl(4.36, 1.18, -5.72, 0.026, 1.215, 0.026, 8);
    g.pop();
    /* tyres: a tower, a small tower with marigolds in it, some resting */ g.push();
    g.sub(0, 0.012, 0);
    for (let i = 0; i < 6; i++) tyre(g, 4.52 + Math.sin(i * 2.1) * 0.03, i * 0.184, -3.55 + Math.cos(i * 1.7) * 0.03);
    for (let i = 0; i < 2; i++) tyre(g, 4.5, i * 0.184, -0.72);
    g.pop();
    g.mat(K.sand, 0x5a4632, 0.9);
    g.disc(4.5, 0.36, -0.72, 0.19, 12);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        r = 0.05 + 0.018 * i,
        x = 4.5 + Math.sin(a) * r,
        z = -0.72 + Math.cos(a) * r,
        h = 0.58 + 0.1 * Math.sin(i * 3.1);
      g.mat(K.grass, 0x4f7a34, 0.8);
      g.tube(
        [
          [4.5 + Math.sin(a) * r * 0.4, 0.36, -0.72 + Math.cos(a) * r * 0.4],
          [x, h, z],
        ],
        0.005,
        4,
      );
      for (let q = 0; q < 3; q++) {
        const w = a + q * 2.1;
        g.quad(
          [x, h - 0.12 - q * 0.04, z],
          [x + Math.sin(w) * 0.05, h - 0.13 - q * 0.04, z + Math.cos(w) * 0.05],
          [x + Math.sin(w) * 0.09, h - 0.1 - q * 0.04, z + Math.cos(w) * 0.09],
          [x + Math.sin(w + 0.5) * 0.05, h - 0.09 - q * 0.04, z + Math.cos(w + 0.5) * 0.05],
        );
      }
      g.mat(K.flower, i % 3 ? 0xf09a1c : 0xe8641a, 0.7);
      g.ball(x, h, z, 0.034, 0.027, 8, 4, undefined, -0.5);
    }
    for (const [x, z, ry, rz] of [
      [-4.5, -0.62, 0, 0],
      [-4.42, -0.86, 0.5, 0],
    ])
      tilt(g, x, 0.35, z, 1.3, ry, rz, g => tyre(g, 0, -0.09, 0));
    g.push();
    g.sub(0, 0.012, 0);
    for (let i = 0; i < 3; i++) tyre(g, -4.48, i * 0.184, -1.75);
    g.pop();
    /* the reception: a table, the register, a bell, a glass of chai, and the instruments laid out on a tray */
    g.push();
    g.sub(2.05, 0.012, -2.62, -0.1);
    g.mat(K.timber, 0xa07a4a, 0.7);
    g.box(-0.56, 0.735, -0.3, 0.56, 0.77, 0.3);
    g.mat(K.galv, 0x6f787c, 0.5, 0.5);
    for (const x of [-0.5, 0.5]) for (const z of [-0.25, 0.25]) rod(g, [x, 0, z], [x, 0.735, z], 0.014);
    for (const x of [-0.5, 0.5]) rod(g, [x, 0.18, -0.25], [x, 0.18, 0.25], 0.01);
    g.mat(K.leather, 0x7a2a22, 0.7);
    g.box(-0.46, 0.77, -0.16, -0.12, 0.8, 0.12);
    g.mat(K.carton, [1, 0.98, 0.92], 0.9);
    g.box(-0.45, 0.773, -0.155, -0.125, 0.797, 0.124, 'l');
    g.mat(K.brass, 0xffffff, 0.25, 0.8);
    g.lathe(
      0.12,
      0.1,
      [
        [0.05, 0.77],
        [0.05, 0.778],
        [0.044, 0.786],
        [0.04, 0.805],
        [0.022, 0.826],
        [0.006, 0.832],
        [0.006, 0.842],
        [0.001, 0.846],
      ],
      14,
    );
    g.mat(K.galv, 0xd4dadc, 0.22, 0.85);
    g.box(0.2, 0.77, -0.24, 0.5, 0.776, 0.02);
    for (const [a, b, c, d] of [
      [0.2, -0.24, 0.5, -0.235],
      [0.2, 0.015, 0.5, 0.02],
      [0.2, -0.24, 0.205, 0.02],
      [0.495, -0.24, 0.5, 0.02],
    ])
      g.box(a, 0.776, b, c, 0.79, d);
    for (let i = 0; i < 4; i++) {
      const x = 0.245 + i * 0.065;
      g.box(x - 0.006, 0.777, -0.2, x + 0.006, 0.783, -0.05 + i * 0.01);
      g.lathe(
        x,
        -0.045 + i * 0.01,
        [
          [0.017, 0.777],
          [0.017, 0.784],
          [0.009, 0.784],
          [0.009, 0.777],
        ],
        8,
      );
    }
    g.mat(K.plain, 0xb8702e, 0.1);
    g.cyl(-0.02, 0.77, -0.18, 0.02, 0.835, 0.026, 10);
    g.pop();
    /* and a steel chair for the relatives */ g.push();
    g.sub(0.92, 0.012, -1.98, 0.7);
    g.mat(K.paint, 0x7a8a8e, 0.5, 0.3);
    for (const s of [-1, 1]) {
      g.tube(
        [
          [s * 0.2, 0, 0.22],
          [s * 0.2, 0.44, 0.02],
          [s * 0.2, 0.84, -0.2],
        ],
        0.011,
        6,
      );
      g.tube(
        [
          [s * 0.2, 0, -0.2],
          [s * 0.2, 0.44, 0.17],
        ],
        0.011,
        6,
      );
    }
    g.box(-0.2, 0.435, -0.17, 0.2, 0.45, 0.19);
    g.quad([-0.2, 0.6, -0.095], [0.2, 0.6, -0.095], [0.2, 0.82, -0.195], [-0.2, 0.82, -0.195]);
    g.quad([0.2, 0.6, -0.105], [-0.2, 0.6, -0.105], [-0.2, 0.82, -0.205], [0.2, 0.82, -0.205]);
    g.pop();
    /* the wall list on its two legs, under a little roof of its own with a bulb */
    g.push();
    g.sub(2.98, 0.012, -0.78, -0.2);
    g.mat(K.timber, 0x8a6236, 0.75);
    for (const x of [-1.02, 1.02]) g.box(x - 0.035, 0, -0.05, x + 0.035, 2.52, 0.02);
    g.box(-1.04, 0.86, -0.035, 1.04, 0.93, 0.035);
    g.box(-1.04, 2.26, -0.035, 1.04, 2.33, 0.035);
    g.box(-1.0, 0.93, -0.03, 1.0, 2.26, -0.004, 'f');
    g.box(-1.0, 0.93, -0.004, -0.965, 2.26, 0.025);
    g.box(0.965, 0.93, -0.004, 1.0, 2.26, 0.025);
    g.mat(K.corrugated, 0x8a5a3e, 0.75, 0.25);
    {
      const a = [-1.18, 2.5, 0.34],
        b = [1.18, 2.5, 0.34],
        c = [1.18, 2.62, -0.22],
        d = [-1.18, 2.62, -0.22];
      g.quad(a, b, c, d);
      g.quad([d[0], d[1] - 0.01, d[2]], [c[0], c[1] - 0.01, c[2]], [b[0], b[1] - 0.01, b[2]], [a[0], a[1] - 0.01, a[2]]);
    }
    g.mat(K.cable, 0x202224, 0.7);
    g.tube(
      [
        [0, 2.55, 0.1],
        [0, 2.46, 0.16],
      ],
      0.006,
      4,
    );
    g.mat(K.plain, 0xffd08a, 0.4, 0, 0.95);
    g.ball(0, 2.425, 0.16, 0.034, 0.04, 9, 6, undefined, -1);
    g.pop();
    /* a string of coloured bulbs from the shed to the gatepost: it is a festival somewhere */
    {
      const A = [1.2, 3.02, -2.44],
        B = [4.93, 2.7, -0.25],
        C = ['#ff5a3c', '#ffd23c', '#4fd07a', '#4aa8ff', '#ff7ad0'],
        at = t => [lerp(A[0], B[0], t), lerp(A[1], B[1], t) - 0.42 * Math.sin(t * PI), lerp(A[2], B[2], t)];
      g.mat(K.cable, 0x1c1e20, 0.7);
      g.tube(
        Array.from({ length: 15 }, (_, i) => at(i / 14)),
        0.006,
        4,
      );
      for (let i = 1; i < 13; i++) {
        const p = at(i / 13);
        g.mat(K.plain, 0x1c1e20, 0.6);
        g.cyl(p[0], p[1] - 0.035, p[2], 0.012, p[1], 0.012, 6);
        g.mat(K.plain, C[i % 5], 0.3, 0, 0.85);
        g.ball(p[0], p[1] - 0.058, p[2], 0.021, 0.028, 7, 5, undefined, -1);
      }
    }
    /* the washing line of the staff: one white coat that was white once */ {
      g.mat(K.rope, 0xd8c8a0, 0.7);
      g.tube(
        [
          [1.18, 2.1, -6.6],
          [3.0, 2.02, -6.78],
          [4.9, 2.12, -6.6],
        ],
        0.006,
        4,
      );
      g.mat(K.cotton, 0xe9e6da, 0.85, 0, LITB);
      g.push();
      g.sub(3.02, 1.0, -6.7);
      g.sheet(
        12,
        6,
        (u, v) => {
          const s = u * 2 - 1,
            w = v < 0.22 ? lerp(0.17, 0.27, v / 0.22) : 0.23 + 0.05 * (v - 0.22);
          return [s * w, lerp(1.0, 0.08, v), 0.03 * Math.sin(u * 17) * v + 0.02];
        },
        (u, v) => [u * 0.6, v],
        { back: true },
      );
      g.pop();
    }
  }
  /* the plot by the docks: a quiet road on the landward side of the basin, free of houses, its back to nobody */
  const DENT = add('dent', 1731.2, 77.6, 1.619, {
    build: buildClinic,
    r: 190,
    lamp: [[-5.35, 0.75, 2.3, 4]],
    light: [
      [-1.9, -2.2, 1.0, 9, 1],
      [2.9, -0.2, 0.45, 5, 0],
    ],
    glow: [
      [-3.4, 4.62, -1.62, 0.55, 1.5, 0.85, 0.36],
      [-0.2, 4.62, -1.62, 0.55, 1.5, 0.85, 0.36],
      [-3.3, 2.97, -2.58, 0.5, 0.75, 0.92, 1.05],
      [-0.3, 2.97, -2.58, 0.5, 0.75, 0.92, 1.05],
      [2.95, 2.44, -0.6, 0.38, 1.5, 0.85, 0.36],
    ],
    solid: [
      [0, -7, 5, 0.1, 2.6],
      [-5, -3.6, 0.1, 3.4, 2.6],
      [5, -3.6, 0.1, 3.4, 2.6],
      [-3.35, -0.12, 1.65, 0.1, 1.4],
      [4.42, -0.12, 0.55, 0.1, 1.4],
      [-3.02, -5.35, 1.9, 0.95, 1.4],
      [-3.2, -3.22, 1.18, 0.12, 1.7],
      [0.1, -3.75, 0.98, 0.34, 1.0],
      [1.16, -2.5, 0.07, 0.07, 3],
      [-1.78, -2.5, 0.07, 0.07, 3],
      [2.75, -4.85, 0.95, 0.72, 2.4],
      [4.2, -6.2, 0.72, 0.62, 1],
      [4.5, -3.55, 0.33, 0.33, 1.2],
      [4.5, -0.72, 0.32, 0.32, 0.6],
      [-4.45, -1.1, 0.36, 1.0, 0.6],
      [2.05, -2.62, 0.58, 0.32, 0.8],
      [2.98, -0.78, 1.05, 0.08, 2.4],
    ],
    boards: [
      { x: -1.8, y: 3.9, z: -2.168, w: 5.92, h: 1.12, cell: [0, 0, 1024, 194], draw: mainBoard },
      {
        x: 2.98 + 0.012 * Math.sin(-0.2),
        y: 1.63,
        z: -0.78 + 0.012 * Math.cos(0.2),
        yaw: -0.2,
        w: 1.93,
        h: 1.33,
        cell: [0, 194, 720, 496],
        draw: listBoard,
        list: 1,
      },
      { x: 4.1, y: 1.62, z: -6.9, w: 1.14, h: 0.78, cell: [0, 690, 384, 263], draw: chart },
      {
        x: -3.3,
        y: 1.13,
        z: -0.035,
        w: 0.84,
        h: 0.23,
        cell: [384, 690, 384, 105],
        draw: strip('#8c2416', 'NO HORN', 'Patients are resting'),
      },
      {
        x: 1.42,
        y: 1.52,
        z: -2.44,
        yaw: 0.1,
        w: 0.5,
        h: 0.137,
        cell: [384, 795, 384, 105],
        draw: strip('#17415f', 'RING THE BELL', 'Emergencies first, buses last'),
      },
    ],
  });

  /* ---------- raising them, and hiding what is far away ---------- */
  function raise(s) {
    s.y = Math.max(0, groundAt(s.x - s.s * 3, s.z - s.c * 3, 1));
    const g = new GB(26000);
    s.build(g, s);
    const m = new THREE.Mesh(g.geo(), MAT.kit);
    s.m = [m];
    s.verts = g.v;
    if (s.boards.length) {
      const b = boards(s);
      s.m.push(b);
    }
    for (const q of s.m) {
      q.position.set(s.x, s.y, s.z);
      q.rotation.y = s.yaw;
      q.castShadow = q === m;
      q.receiveShadow = true;
      q.visible = false;
      q.updateMatrixWorld(true);
      q.matrixAutoUpdate = false;
      scene.add(q);
    }
    for (const [x, z, hw, hd, h, a] of s.solid) {
      const w = world(s, x, z);
      addSolid(w[0], w[1], hw, hd, s.yaw + (a || 0), s.y + h);
    }
  }
  /* passers-by keep to the pavement in front and don't stroll through: the inner lanes of the kerb are taken there */
  function keepOff(s, w0 = 5.3, d = 7.3) {
    const b = blockAt(s.x - s.s * 0.6, s.z - s.c * 0.6);
    if (typeof pave !== 'function' || b < 0 || b >= medOff) return;
    const w = pave(b),
      q = {};
    for (let i = 0; i < w.n; i++)
      for (let k = WALK0; k < TRK; k++) {
        ringAt(b, ((i + 0.5) * w.L) / w.n, trk(k), q);
        const dx = q.x - s.x,
          dz = q.z - s.z,
          a = dx * s.c - dz * s.s,
          e = dx * s.s + dz * s.c;
        if (Math.abs(a) < w0 && e < 0.25 && e > -d) w.o[i] |= 1 << k;
      }
  }
  HOOK.load.push(() => {
    const GL = [];
    for (const s of L) {
      raise(s);
      keepOff(s, s.kw, s.kd);
      for (const q of s.glow) {
        const w = world(s, q[0], q[2]);
        GL.push([w[0], s.y + q[1], w[1], q[3], q[4], q[5], q[6]]);
      }
    }
    if (GL.length) {
      const G = (SETS.glows = new Glows(GL.length));
      for (const q of GL) G.add(...q);
      G.commit();
      G.mesh.visible = false;
      scene.add(G.mesh);
    }
    /* nobody else parks on the clinic's doorstep */ const d = world(DENT, 0, 3);
    for (const p of PARKED) if (hyp(p.x - d[0], p.z - d[1]) < 8) p.taken = 1;
    if (typeof GAADI !== 'undefined') {
      Object.assign(GAADI.YARD, { x: DENT.x, z: DENT.z, yaw: DENT.yaw, ok: true });
      GAADI.onList = () => {
        for (const b of DENT.boards) if (b.list) DENT.paint(b);
      };
    }
  });
  let seeT = 0;
  HOOK.draw.push(dt => {
    if ((seeT -= dt) > 0) return;
    seeT = 0.25;
    for (const s of L) {
      if (!s.m) continue;
      const v = hyp(s.x - camera.position.x, s.z - camera.position.z) < s.r;
      if (v !== s.on) {
        s.on = v;
        for (const q of s.m) q.visible = v;
      }
    }
    if (SETS.glows) SETS.glows.mesh.visible = L.some(s => s.on);
  });
  return { L, add, world, tilt, cap, disk, rod, tyre, drum, engine, castor, boards, letter, worn, YO, LITB, DENT };
})();
