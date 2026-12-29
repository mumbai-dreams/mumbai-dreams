/* ============================================================
   09g  LEHAR STADIUM FROM NEAR: the rows with their seats, aisles, tunnels and rails, the walk under the stands, boards and letters, the fins
        outside, gates and ticket windows, benches of the teams, flags. Made in slices when somebody comes within a few hundred metres
   ============================================================ */
const SDF = { R0: 330, R1: 390, m: [], on: false, done: false, gen: null, rows: [], tex: null, sign: null };
/* blocks of seats between two aisles: [from, to] in bays */
function sdBlocks(up) {
  const L = [],
    a = 0.047;
  for (const [k0, k1] of SDS)
    for (let b = k0; b < k1 - 0.01; b++) {
      const m = b + 0.5,
        t = SD_.tun.some(q => Math.abs(((((m - q) % 28) + 42) % 28) - 14) < 0.01);
      if (!up && t) L.push([b + a, m - SD_.tw - 0.02], [m + SD_.tw + 0.02, b + 1 - a]);
      else L.push([b + a, b + 1 - a]);
    }
  return L;
}
/* place in the frame of the ring: x to the side, y up, z outwards */
const sdAt = (g, k, d = 0) => {
  const q = sdP(k, d);
  g.push();
  return g.sub(q[0], 0, q[1], Math.atan2(q[2], q[3]));
};
function sdSeatMat() {
  return (
    SDF.mat ||
    (SDF.mat = patch(std({ color: 0xffffff, roughness: 0.48, side: THREE.DoubleSide }), 'sdseat', {
      vp: 'attribute vec3 aC; varying vec3 vC; varying vec2 vS;',
      vb: 'vC=aC; vS=uv;',
      fp: 'varying vec3 vC; varying vec2 vS; uniform float uSeatR;',
      map: `float su_=fract(vS.x)-.5,sw_=fwidth(vS.x)+1e-4,sf_=smoothstep(.10,.55,sw_),sb_=step(1.5,vS.y),sv_=clamp(vS.y-2.*sb_,0.,1.),se_=.455-mix(.07*(1.-sv_)*(1.-sv_)*(1.-sv_),.13*sv_*sv_*sv_*sv_,sb_); if(sf_<.6&&abs(su_)>se_) discard; if(distance(vWPos,cameraPosition)<uSeatR) discard;
 float sh_=fract(sin(floor(vS.x)*12.9898+floor(vWPos.y*5.)*78.233)*43758.5453),sd_=mix(.66+.40*sv_,.72+.36*sv_,sb_)*(1.-.34*smoothstep(.26,.45,abs(su_))*(1.-sf_)); vec3 sc_=vC*(.86+.22*sh_)*sd_; sc_=mix(sc_,vec3(dot(sc_,vec3(.33))),.10+.10*sh_); diffuseColor.rgb=mix(sc_,sc_*.84,sf_);`,
      norm: 'if(!gl_FrontFacing) normal=-normal; { vec3 sr_=normalize(dFdx(vWPos)*sign(dFdx(vS.x)+1e-9)+vec3(1e-6)); normal=normalize(normal+(viewMatrix*vec4(sr_,0.)).xyz*su_*.55*(1.-sf_)); }',
      u: { uSeatR: SDF.uR || (SDF.uR = { value: 0 }) },
    }))
  );
}
/* ---------- the seats: shells of coloured plastic drawn on two strips a row, each seat cut out by the shader; within 24 m real ones stand there instead (16j) ---------- */
function* sdSeatGen() {
  const P = [],
    N = [],
    U = [],
    C = [],
    I = [];
  let v = 0;
  SDF.rows.length = 0;
  const strip = (pts, nor, us, col, w) => {
    for (let i = 0; i < pts.length; i++) {
      const [a, b] = pts[i],
        n = nor[i],
        c = col[i];
      P.push(...a, ...b);
      N.push(...n, ...n);
      U.push(us[i], w, us[i], w + 1);
      C.push(...c, ...c);
      if (i) {
        const q = v + i * 2;
        I.push(q - 2, q - 1, q + 1, q - 2, q + 1, q);
      }
    }
    v += pts.length * 2;
  };
  for (const up of [0, 1]) {
    const Z = up ? SD_.up : SD_.low,
      B = sdBlocks(up);
    for (let r = 0; r < Z.n; r++) {
      if (r % 2) yield 0;
      for (const [a, b] of B) {
        const d = Z.d + r * Z.dd + 0.42,
          y = Z.y + r * Z.dy + CURB,
          m = Math.max(1, Math.round((b - a) * 4));
        let len = 0;
        const F = [],
          K1 = [],
          NF = [],
          NB = [],
          CO = [],
          S = [];
        let q0 = null;
        for (let i = 0; i <= m; i++) {
          const k = lerp(a, b, i / m),
            q = sdP(k, d);
          if (q0) len += hyp(q[0] - q0[0], q[1] - q0[1]);
          q0 = q;
          S.push(len);
          const X = STD.x + q[0],
            Z_ = STD.z + q[1],
            nx = q[2],
            nz = q[3],
            at = (o, h) => [X + nx * o, y + h, Z_ + nz * o];
          F.push([at(-0.2, 0.42), at(0.2, 0.39)]);
          K1.push([at(0.19, 0.4), at(0.29, 0.84)]);
          NF.push([-nx * 0.1, 0.995, -nz * 0.1]);
          NB.push([-nx * 0.97, 0.24, -nz * 0.97]);
          CO.push(sdSeat(k, r + (up ? 14 : 0)));
        }
        const n = Math.max(1, Math.floor(len / 0.5)),
          us = S.map(s => (s / len) * n);
        strip(F, NF, us, CO, 0);
        strip(K1, NB, us, CO, 2);
        SDF.rows.push([a, b, d, y, n, r + (up ? 14 : 0)]);
      }
    }
  }
  yield 0;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setAttribute('aC', new THREE.Float32BufferAttribute(C, 3));
  g.setIndex(I);
  g.computeBoundingSphere();
  const m = new THREE.Mesh(g, sdSeatMat());
  m.receiveShadow = true;
  m.castShadow = false;
  m.userData.lm = 'stadium seats';
  return m;
}
const sdSeatMesh = () => {
  const G = sdSeatGen();
  for (;;) {
    const q = G.next();
    if (q.done) return q.value;
  }
};
/* one real seat: a dished shell on a steel arm. Colour comes in five sorts */
function sdSeatGeo(c) {
  const g = new GB(300);
  g.mat(K.plastic, c, 0.42);
  const P = (u, v) => {
    const x = (u - 0.5) * 0.44,
      e = (u - 0.5) * 2;
    if (v < 0.5) {
      const t = v * 2;
      return [x * (1 - 0.06 * (1 - t)), 0.43 + 0.035 * e * e - 0.035 * Math.sin(t * PI) - 0.05 * (1 - t) * (1 - t), -0.21 + 0.4 * t];
    }
    const t = v * 2 - 1;
    return [x * (1 - 0.16 * t * t * t), 0.42 + 0.43 * t, 0.19 + 0.1 * t - 0.05 * e * e * (1 - t * 0.4)];
  };
  g.sheet(
    4,
    6,
    (u, v) => P(1 - u, 1 - v),
    (u, v) => [u * 0.44, v * 0.8],
    { back: 1 },
  );
  g.mat(K.metal, 0x3a4246, 0.5, 0.5);
  g.box(-0.03, 0.0, 0.1, 0.03, 0.4, 0.16, 'dt');
  g.box(-0.16, 0.37, -0.12, 0.16, 0.4, 0.16, 'tf');
  return g;
}
/* ---------- all letters and boards in one small picture ---------- */
const SDBR = [
  ['CHANDNI CHAI', '#8a1f2c', '#ffe2a8'],
  ['RIMJHIM UMBRELLAS', '#0f4f7f', '#ffffff'],
  ['BIJLI BATTERIES', '#f2c21a', '#1b1b1b'],
  ['PATANG AIRWAYS', '#ffffff', '#c2321e'],
  ['GHUNGROO MASALA', '#c4541a', '#fff3d8'],
  ['TARANG RADIO 96.4', '#1b2436', '#7fe3d8'],
  ['MAYURA MOTORS', '#e9ecee', '#1d3f6b'],
  ['NARIYAL COLA', '#1d6b46', '#f6f2de'],
  ['SHEHNAI SAREES', '#6b1f5a', '#ffd9ec'],
  ['PAPAD KING', '#f4efe2', '#8e1c14'],
  ['KHUSHBOO SOAP', '#cfe8ee', '#1b5a6b'],
  ['TOOFAN FANS', '#23282c', '#f2c21a'],
];
const SDW = { cell: {} };
function sdSigns() {
  const S = 1024,
    c = document.createElement('canvas');
  c.width = c.height = S;
  const x = c.getContext('2d');
  x.fillStyle = '#0f5f7f';
  x.fillRect(0, 0, S, S);
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  const put = (n, X, Y, W, H, bg, fg, t, f, sz, t2, f2, sz2) => {
    SDW.cell[n] = [X / S, Y / S, W / S, H / S];
    x.fillStyle = bg;
    x.fillRect(X, Y, W, H);
    x.fillStyle = fg;
    const fit = (s, F, z, y) => {
      let q = z;
      x.font = `${F[0]} ${q}px "${F[1]}",sans-serif`;
      const m = x.measureText(s).width;
      if (m > W - 24) {
        q *= (W - 24) / m;
        x.font = `${F[0]} ${q}px "${F[1]}",sans-serif`;
      }
      x.fillText(s, X + W / 2, y);
    };
    if (t2) {
      fit(t, f, sz, Y + H * 0.34);
      fit(t2, f2, sz2, Y + H * 0.76);
    } else fit(t, f, sz, Y + H * 0.54);
  };
  const K_ = [700, 'Khand'],
    Y_ = [400, 'Yatra One'],
    B_ = [700, 'Baloo 2'];
  SDBR.forEach(([t, a, b], i) =>
    put('ad' + i, (i & 1) * 512, (i >> 1) * 88, 512, 88, a, b, t, i % 3 === 0 ? Y_ : i % 3 === 1 ? K_ : B_, 62),
  );
  /* wave and small print on the boards */ for (let i = 0; i < 12; i++) {
    x.strokeStyle = SDBR[i][2];
    x.globalAlpha = 0.55;
    x.lineWidth = 3;
    x.beginPath();
    for (let u = 0; u <= 32; u++) {
      const X = (i & 1) * 512 + 8 + u * 15.5,
        Y = (i >> 1) * 88 + 80 + 3 * Math.sin(u * 0.8);
      u ? x.lineTo(X, Y) : x.moveTo(X, Y);
    }
    x.stroke();
    x.globalAlpha = 1;
  }
  put('name', 0, 528, 1024, 128, '#0f5f7f', '#ffffff', 'LEHAR STADIUM', Y_, 104);
  put('named', 0, 656, 512, 96, '#0f5f7f', '#ffe9c0', 'लहर स्टेडियम', Y_, 76);
  put('tick', 512, 656, 512, 96, '#f0a03c', '#1c2a33', 'तिकीट · टिकट · TICKETS', B_, 54);
  for (let i = 0; i < 8; i++)
    put(
      'gate' + (i + 1),
      i * 128,
      752,
      128,
      96,
      i & 1 ? '#14789a' : '#0b3f63',
      '#ffffff',
      'GATE ' + (i + 1),
      K_,
      44,
      'द्वार ' + '१२३४५६७८'[i],
      B_,
      34,
    );
  ['SAGAR END', 'RAILWAY SIDE', 'MONSOON STAND', 'HARBOUR STAND'].forEach((t, i) =>
    put('st' + i, (i & 1) * 512, 848 + (i >> 1) * 64, 512, 64, '#f2ead8', '#0b3f63', t, K_, 50),
  );
  put('exit', 0, 976, 256, 48, '#1d6b46', '#ffffff', 'बाहेर · EXIT', B_, 34);
  put('snack', 256, 976, 384, 48, '#8a1f2c', '#ffe2a8', 'VADA PAV · CHAI · BHEL', B_, 34);
  put('no', 640, 976, 384, 48, '#f4efe2', '#8e1c14', 'NO BOTTLES · NO FIREWORKS', K_, 34);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  const m = MAT.sign.clone();
  m.onBeforeCompile = MAT.sign.onBeforeCompile;
  m.customProgramCacheKey = MAT.sign.customProgramCacheKey;
  m.map = t;
  SDF.sign = m;
  SDF.tex = t;
}
/* a board in the frame of the ring, seen from inside (s = -1) or outside (s = 1) */
function sdBoard(S, k, d, y, hw, hh, cell, s, glow = 0, tilt = 0, dx = 0) {
  const q = sdP(k, d),
    nx = q[2] * s,
    nz = q[3] * s,
    rx = nz,
    rz = -nx;
  S.add(STD.x + q[0] + rx * dx, y + CURB, STD.z + q[1] + rz * dx, rx, rz, hw, hh, SDW.cell[cell], glow, tilt);
}
/* the cut ends of the stands, seen from every train: waves of broken tile over the whole wall, the name in the middle */
function sdMural(g, S, k, s) {
  sdAt(g, k);
  const H = z => 6 + ((z - 2.4) * 13.8) / 24.2,
    Y = (j, z) =>
      j < 0 ? 0.5 : Math.min(H(z) - 0.35, H(z) * (0.1 + 0.135 * j) + 0.55 * Math.sin(z * 0.52 + j * 0.95) + 0.22 * Math.sin(z * 1.3 - j)),
    C = [SDCOL[0], SDCOL[1], [0.02, 0.2, 0.3], SDCOL[2], SDCOL[1], SDCOL[3], SDCOL[2]],
    n = 22,
    X = s * 0.06;
  for (let j = 0; j < 7; j++) {
    g.mat(K.ceramic, C[j], 0.3);
    for (let i = 0; i < n; i++) {
      const a = lerp(2.7, 26.3, i / n),
        b = lerp(2.7, 26.3, (i + 1) / n),
        P = [
          [X, Y(j - 1, a), a],
          [X, Y(j - 1, b), b],
          [X, Y(j, b), b],
          [X, Y(j, a), a],
        ];
      if (P[2][1] - P[1][1] < 0.03 && P[3][1] - P[0][1] < 0.03) continue;
      g.quad(...(s > 0 ? [P[1], P[0], P[3], P[2]] : P));
    }
  }
  /* a white joint between the colours, a coping of stone */ g.mat(K.stone, 0xf4ede0, 0.5);
  for (let j = 0; j < 6; j++) {
    const L = [];
    for (let i = 0; i <= n; i++) {
      const z = lerp(2.7, 26.3, i / n);
      L.push([X, Y(j, z), z]);
    }
    g.tube(L, 0.055, 4);
  }
  g.quad(
    ...(s > 0
      ? [
          [X + 0.1, 6.0, 2.4],
          [X - 0.4, 6.0, 2.4],
          [X - 0.4, 19.95, 26.6],
          [X + 0.1, 19.95, 26.6],
        ]
      : [
          [X + 0.4, 6.0, 2.4],
          [X - 0.1, 6.0, 2.4],
          [X - 0.1, 19.95, 26.6],
          [X + 0.4, 19.95, 26.6],
        ]),
  );
  g.pop();
  {
    const q = sdP(k, 17.2),
      tx = q[3] * s,
      tz = -q[2] * s;
    for (const [y, hw, hh, c] of [
      [7.4, 7.0, 0.88, 'name'],
      [5.5, 3.6, 0.66, 'named'],
    ])
      S.add(STD.x + q[0] + tx * 0.14, y + CURB, STD.z + q[1] + tz * 0.14, tz, -tx, hw, hh, SDW.cell[c], 0.55);
  }
}
/* what stands on the flat roof of the players' house: sun panels in rows, planters, the works of the lifts */
function sdPavRoof(g) {
  const y = 18.2;
  for (let i = 0; i < 9; i++) {
    sdAt(g, lerp(19.75, 22.25, i / 8));
    for (const z of [18.2, 20.6, 23.0]) {
      g.mat(K.ceramic, 0x14223c, 0.12, 0.2);
      g.quad([-2.2, y + 0.35, z + 0.75], [2.2, y + 0.35, z + 0.75], [2.2, y + 1.05, z - 0.75], [-2.2, y + 1.05, z - 0.75]);
      g.mat(K.plain, 0xcfd6d8, 0.4, 0.2);
      for (const x of [-2.2, -1.1, 0, 1.1, 2.2])
        g.quad(
          [x - 0.02, y + 0.362, z + 0.76],
          [x + 0.02, y + 0.362, z + 0.76],
          [x + 0.02, y + 1.062, z - 0.74],
          [x - 0.02, y + 1.062, z - 0.74],
        );
      g.quad([2.2, y, z - 0.75], [-2.2, y, z - 0.75], [-2.2, y + 1.05, z - 0.75], [2.2, y + 1.05, z - 0.75]);
    }
    g.pop();
  }
  for (const k of [20.2, 21.8]) {
    sdAt(g, k, 25.2);
    g.mat(K.plaster, 0xe6dfcf, 0.6);
    g.box(-2.6, y, -1.1, 2.6, y + 2.6, 1.0, 'd');
    g.mat(K.plain, 0x9aa4a8, 0.5, 0.2);
    for (let i = 0; i < 7; i++) g.box(-2.2 + i * 0.6, y + 0.5, -1.16, -1.8 + i * 0.6, y + 2.0, -1.1, 'f');
    g.pop();
  }
}
/* a round planter with real leaves */
function sdPlanter(g, L, x, z, R) {
  g.mat(K.stone, 0xe6dfd0, 0.5);
  g.lathe(
    x,
    z,
    [
      [0.75, 0],
      [0.95, 0.55],
      [1.0, 0.62],
      [0.86, 0.62],
      [0.84, 0.5],
      [0.01, 0.5],
    ],
    16,
  );
  const b = g.v;
  g.mat(K.veg, [0.36, 0.5, 0.29], 0.75);
  g.ball(x, 0.95, z, 0.8, 0.62, 8, 4, VEG.greens, -0.4, x);
  twTuft(g, b, x, 0.95, z, 0.3);
  for (let i = 0; i < 26; i++) {
    const a = R() * TAU,
      e = R.r(-0.2, 1.35),
      q = R.r(0.75, 1.12);
    L.card(
      [
        STD.x + x + Math.cos(a) * Math.cos(e) * 0.95 * q,
        CURB + 0.95 + Math.sin(e) * 0.85 * q,
        STD.z + z + Math.sin(a) * Math.cos(e) * 0.95 * q,
      ],
      [STD.x + x, CURB + 0.7, STD.z + z],
      R.r(0.3, 0.48),
      R,
      i % 2 === 0,
      0.5,
    );
  }
}
function* sdFine(add) {
  const mk = n => new GB(n).at(STD.x, CURB, STD.z, 0);
  let g = mk(60000);
  const S = new SB(),
    cl = mk(3000),
    conc = (c = 0xd2ccbe, r = 0.55) => g.mat(K.concrete, c, r),
    steel = (c = 0xe4eaec) => g.mat(K.plain, c, 0.36, 0.15),
    Lw = SD_.low,
    U = SD_.up,
    sm = (R, o0, y0, o1, y1, b) => twBand(g, R, o0, y0, o1, y1, b),
    warm = (em, c = 0xfff0d8) => g.mat(K.ceramic, c, 0.5, 0, em);
  if (!SDF.sign) {
    sdSigns();
    yield 0;
  }
  /* ---- steps, aisles ---- */
  for (const up of [0, 1]) {
    const Z = up ? U : Lw;
    for (const [k0, k1] of up ? SDS : STD.cut) {
      const R = sdRun(k0, k1, 3);
      for (let r = 0; r < Z.n; r++) {
        const d = Z.d + r * Z.dd,
          y = Z.y + r * Z.dy;
        conc(r & 1 ? 0xcfc9bb : 0xc8c2b4, 0.6);
        if (r) sm(R, d, y - Z.dy, d, y, true);
        sm(R, d, y, d + Z.dd, y, true);
      }
      yield 0;
    }
    for (const [k0, k1] of SDS)
      for (let k = k0; k <= k1 + 0.01; k++) {
        sdAt(g, k);
        const l = k > k0 ? -0.6 : 0,
          h = k < k1 - 0.01 ? 0.6 : 0;
        for (let r = 0; r < Z.n - 1; r++) {
          const z = Z.d + (r + 1) * Z.dd,
            y = Z.y + r * Z.dy;
          conc(0xdcd6c8, 0.5);
          g.box(-h, y, z - 0.31, -l, y + Z.dy / 2, z, 'fd');
          g.mat(K.paint, 0xe8b830, 0.6);
          g.quad(
            [-h, y + Z.dy / 2 + 0.004, z - 0.25],
            [-l, y + Z.dy / 2 + 0.004, z - 0.25],
            [-l, y + Z.dy / 2 + 0.004, z - 0.31],
            [-h, y + Z.dy / 2 + 0.004, z - 0.31],
          );
        }
        g.pop();
        if ((k | 0) % 4 === 0) yield 0;
      }
  }
  add(g, 'steps');
  g = mk(40000);
  yield 0;
  {
    const m = yield* sdSeatGen();
    add(m, 'seats');
  }
  yield 0;
  /* ---- tunnels: tiled sides, a floor, the edge of the walk above ---- */
  for (const t of SD_.tun) {
    for (const s of [-1, 1]) {
      sdAt(g, t + s * SD_.tw);
      const w = s * 0.16,
        y0 = Lw.y + 0.95,
        y1 = SD_.con + 0.95;
      for (const [z0, z1, a, b] of [
        [Lw.d, Lw.d1, y0, y1],
        [Lw.d1, 15.4, y1, y1],
      ]) {
        g.mat(K.ceramic, 0x14789a, 0.3);
        const f =
          s > 0
            ? [
                [0, 0, z0],
                [0, 0, z1],
                [0, b, z1],
                [0, a, z0],
              ]
            : [
                [0, 0, z1],
                [0, 0, z0],
                [0, a, z0],
                [0, b, z1],
              ];
        g.quad(...f);
        conc(0xe6e0d2);
        g.quad(
          ...(s > 0
            ? [
                [w, 0, z1],
                [w, 0, z0],
                [w, a, z0],
                [w, b, z1],
              ]
            : [
                [w, 0, z0],
                [w, 0, z1],
                [w, b, z1],
                [w, a, z0],
              ]),
        );
        g.quad(
          ...(s > 0
            ? [
                [0, a, z0],
                [0, b, z1],
                [w, b, z1],
                [w, a, z0],
              ]
            : [
                [w, a, z0],
                [w, b, z1],
                [0, b, z1],
                [0, a, z0],
              ]),
        );
      }
      conc(0xe6e0d2);
      g.box(Math.min(0, w), 0, Lw.d - 0.02, Math.max(0, w), y0, Lw.d, 'bdtlr');
      g.box(Math.min(0, w), 0, Lw.d - 0.03, Math.max(0, w), y0, Lw.d - 0.02, 'fd');
      g.pop();
    }
    const R = sdRun(t - SD_.tw, t + SD_.tw, 8);
    conc(0xc4beb0);
    sm(R, 1.6, 0.05, 15.6, 0.05, true);
    conc(0xe6e0d2);
    sm(R, Lw.d1, 5.55, Lw.d1, SD_.con, true);
    sm(R, Lw.d1, 5.55, 15.5, 5.55, false);
    warm(0.5);
    sm(R, 14.2, 5.54, 14.4, 5.54, false);
    sdBoard(S, t, Lw.d1 - 0.02, 5.8, 1.1, 0.2, 'exit', -1, 0.5);
  }
  yield 0;
  /* ---- the walk under the stands ---- */
  for (const [k0, k1] of SDS) {
    const R = sdRun(k0, k1, 3);
    g.mat(K.paver, 0xb9b0a2, 0.5);
    sm(R, 15.3, 0.04, 25.7, 0.04, true);
    conc(0xbab4a6);
    sm(R, 15.4, 5.55, 25.6, 5.55, false);
    warm(0.42);
    for (const d of [18.2, 22.6]) sm(R, d, 5.53, d + 0.14, 5.53, false);
    g.mat(K.plaster, 0xe9e3d4, 0.6);
    sm(R, 25.55, 0, 25.55, 5.55, true);
    g.mat(K.ceramic, 0x1f86a4, 0.3);
    sm(R, 25.53, 1.0, 25.53, 1.5, true);
    g.mat(K.ceramic, 0xf2ead8, 0.3);
    sm(R, 25.52, 1.5, 25.52, 1.62, true);
  }
  for (const [a, b] of STD.cut) {
    const R = sdRun(a, b, 3);
    g.mat(K.plaster, 0xe9e3d4, 0.6);
    sm(R, 15.42, 0, 15.42, 5.55, false);
    g.mat(K.ceramic, 0x1f86a4, 0.3);
    sm(R, 15.44, 1.0, 15.44, 1.5, false);
    g.mat(K.ceramic, 0xf2ead8, 0.3);
    sm(R, 15.45, 1.5, 15.45, 1.62, false);
  }
  yield 0;
  for (const [k0, k1] of SDS)
    for (let k = Math.ceil(k0); k < k1; k++) {
      sdAt(g, k);
      conc(0xe0dacb, 0.5);
      g.cyl(0, 0.04, 20.6, 0.36, 5.55, 0.36, 12, false);
      g.mat(K.ceramic, 0x0b3f63, 0.3);
      g.lathe(
        0,
        20.6,
        [
          [0.4, 0.04],
          [0.4, 1.1],
          [0.37, 1.14],
        ],
        12,
      );
      /* counters: vada pav and tea */ if (
        Math.abs(k % 28) % 3 === 1 &&
        !SD_.tun.some(t => Math.abs(((((k - t) % 28) + 42) % 28) - 14) < 0.3)
      ) {
        g.mat(K.timber, 0x9a6a3c, 0.5);
        g.box(-2.6, 0.04, 15.5, 2.6, 1.08, 16.3, 'bd');
        g.mat(K.galv, 0xffffff, 0.4, 0.6);
        g.box(-2.7, 1.08, 15.5, 2.7, 1.13, 16.42, 'b');
        g.mat(K.canvas, k & 1 ? 0xc4541a : 0x1d6b46, 0.7);
        for (let i = 0; i < 6; i++) {
          g.mat(K.canvas, i & 1 ? 0xf6f0e2 : k & 1 ? 0xc4541a : 0x1d6b46, 0.7);
          g.quad([-2.7 + i * 0.9, 2.62, 16.9], [-1.8 + i * 0.9, 2.62, 16.9], [-1.8 + i * 0.9, 3.1, 15.5], [-2.7 + i * 0.9, 3.1, 15.5]);
        }
        g.mat(K.brass, 0xd8a848, 0.4, 0.8);
        g.lathe(
          1.6,
          15.9,
          [
            [0.2, 1.13],
            [0.26, 1.35],
            [0.24, 1.5],
            [0.08, 1.58],
            [0.03, 1.66],
          ],
          12,
        );
        g.mat(K.packet, 0xffffff, 0.5);
        g.box(-2.2, 1.13, 15.55, -0.6, 1.75, 15.75, 'd');
        warm(0.7, 0xffe0b0);
        g.box(-1.2, 2.5, 16.0, 1.2, 2.55, 16.1, 't');
        sdBoard(S, k, 15.52, 3.55, 2.4, 0.3, 'snack', 1, 0.35);
      }
      g.pop();
    }
  yield 0;
  /* ---- rails and glass, boxes, boards round the field ---- */
  steel();
  for (const [a, b] of STD.cut) {
    const R = sdRun(a, b, 3),
      T = (d, y, r) =>
        g.tube(
          R.map(q => [q[0] + q[2] * d, y, q[1] + q[3] * d]),
          r,
          5,
        );
    T(2.46, 2.1, 0.03);
    T(2.46, 1.72, 0.018);
    for (let i = 0; i < R.length; i++) {
      const q = R[i];
      g.tube(
        [
          [q[0] + q[2] * 2.46, 1.2, q[1] + q[3] * 2.46],
          [q[0] + q[2] * 2.46, 2.1, q[1] + q[3] * 2.46],
        ],
        0.02,
        4,
      );
    }
  }
  yield 0;
  for (const [k0, k1] of SDS) {
    const R = sdRun(k0, k1, 3);
    steel();
    g.tube(
      R.map(q => [q[0] + q[2] * 12.05, 11.45, q[1] + q[3] * 12.05]),
      0.035,
      5,
    );
    for (const q of R)
      g.tube(
        [
          [q[0] + q[2] * 12.05, 10.55, q[1] + q[3] * 12.05],
          [q[0] + q[2] * 12.05, 11.45, q[1] + q[3] * 12.05],
        ],
        0.02,
        4,
      );
    twBand(cl, R, 12.08, 10.58, 12.08, 11.38, true);
    g.tube(
      R.map(q => [q[0] + q[2] * 26.9, U.y1 + 2.2, q[1] + q[3] * 26.9]),
      0.03,
      4,
    );
    /* partitions and posts of the boxes */ for (let k = k0; k < k1 - 0.01; k += 1 / 3) {
      sdAt(g, k);
      steel(0x39454b);
      g.box(-0.05, SD_.con, 16.02, 0.05, 9.33, 16.2, 'fd');
      g.pop();
    }
    steel(0x39454b);
    sm(R, 16.12, 7.05, 16.12, 7.12, true);
    yield 0;
  }
  for (let i = 0; i < 112; i++) {
    const k = i / 4 + 0.125,
      z = (a, b) => Math.abs(((((k - a) % 28) + 42) % 28) - 14) < b;
    if (z(0, 0.46) || z(14, 0.46) || z(21, 0.22) || SD_.tun.some(t => z(t, 0.27))) continue;
    const a = sdP(k - 0.125, 0.5),
      b = sdP(k + 0.125, 0.5),
      w = hyp(a[0] - b[0], a[1] - b[1]) / 2 - 0.03;
    sdBoard(S, k, 0.5, 0.62, w, 0.43, 'ad' + ((i * 5) % 12), -1, 0.1, -0.1);
    sdAt(g, k, 0);
    steel(0x4a5358);
    g.box(-w, 0.12, 0.53, w, 1.05, 0.6, 'd');
    for (const x of [-w * 0.8, w * 0.8])
      g.tube(
        [
          [x, 0.95, 0.6],
          [x, 0.04, 1.15],
        ],
        0.025,
        4,
      );
    g.pop();
    if (i % 28 === 27) yield 0;
  }
  /* a ribbon of light round the upper stand */ for (const [k0, k1] of SDS)
    for (let k = k0 + 0.25; k < k1; k += 0.5) {
      const a = sdP(k - 0.25, 11.86),
        b = sdP(k + 0.25, 11.86);
      sdBoard(
        S,
        k,
        11.86,
        9.95,
        hyp(a[0] - b[0], a[1] - b[1]) / 2 - 0.02,
        0.5,
        ((k * 2) | 0) % 4 === 1 ? 'st' + ((k | 0) % 4) : 'ad' + (((k * 6) | 0) % 12),
        -1,
        0.42,
      );
    }
  yield 0;
  sdMural(g, S, 5.5, 1);
  sdMural(g, S, 8.5, -1);
  yield 0;
  sdPavRoof(g);
  add(g, 'walk, rails');
  g = mk(40000);
  yield 0;
  /* ---- outside: nine fins that run round the ring like swell, blue below, foam on top ---- */
  for (const [k0, k1] of SDS)
    for (let q = 0; q < 9; q++) {
      const n = Math.round((k1 - k0) * 4),
        t = q / 8,
        c =
          t < 0.4
            ? [lerp(SDCOL[0][0], SDCOL[1][0], t / 0.4), lerp(SDCOL[0][1], SDCOL[1][1], t / 0.4), lerp(SDCOL[0][2], SDCOL[1][2], t / 0.4)]
            : t < 0.8
              ? [
                  lerp(SDCOL[1][0], SDCOL[2][0], t * 2.5 - 1),
                  lerp(SDCOL[1][1], SDCOL[2][1], t * 2.5 - 1),
                  lerp(SDCOL[1][2], SDCOL[2][2], t * 2.5 - 1),
                ]
              : SDCOL[3];
      g.mat(K.plain, c, 0.4, 0.15);
      let p = null;
      for (let i = 0; i <= n; i++) {
        const k = k0 + i / 4,
          o = 28.25 + 0.42 * Math.sin(k * 2.1 + q * 0.9),
          y = 7.7 + q * 1.42 + 0.62 * Math.sin(k * 1.35 + q * 0.42),
          r = sdP(k, o),
          s = sdP(k, o - 0.5),
          b = [
            [r[0], y, r[1]],
            [r[0], y + 0.62, r[1]],
            [s[0], y + 0.72, s[1]],
            [s[0], y + 0.06, s[1]],
          ];
        if (p) {
          g.quad(p[0], b[0], b[1], p[1]);
          g.quad(p[1], b[1], b[2], p[2]);
          g.quad(p[3], b[3], b[0], p[0]);
        }
        p = b;
      }
      if (q % 3 === 2) yield 0;
    }
  /* brackets that carry the fins, slabs and rails of the walk behind them */ for (const [k0, k1] of SDS) {
    const R = sdRun(k0, k1, 2);
    for (let k = k0 + 0.5; k < k1; k++) {
      sdAt(g, k);
      steel(0xcfd8dc);
      g.tube(
        [
          [0, 6.6, 26.9],
          [0, 13, 27.7],
          [0, 19.6, 27.5],
        ],
        0.11,
        5,
      );
      g.pop();
    }
    conc(0xe4decf);
    sm(R, 26.2, 12.9, 27.2, 12.9, false);
    sm(R, 27.2, 12.9, 27.2, 13.2, false);
    sm(R, 27.2, 13.2, 26.2, 13.2, false);
    steel();
    for (const y of [7.6, 14.2])
      g.tube(
        R.map(q => [q[0] + q[2] * 26.95, y, q[1] + q[3] * 26.95]),
        0.03,
        4,
      );
    /* doors and windows of the upper walk */ for (let k = k0 + 0.25; k < k1; k += 0.5) {
      sdAt(g, k);
      g.mat(K.metal, 0x2c3a42, 0.4, 0.3);
      for (const y of [6.62, 13.22]) g.box(-1.1, y, 26.2, 1.1, y + 2.3, 26.25, 'bd');
      warm(0.1, 0xffe0b0);
      for (const y of [9.6, 16.3]) g.box(-2.4, y, 26.2, 2.4, y + 1.1, 26.24, 'bd');
      g.pop();
    }
    yield 0;
  }
  /* street level, bay by bay: gates, ticket windows, doors, posters */
  let gt = 0;
  for (const [k0, k1] of SDS)
    for (let k = Math.ceil(k0); k < k1; k++) {
      const K0 = k % 28;
      if (K0 === 0) continue;
      sdAt(g, k);
      const side = Math.abs(K0 - 14) === 13,
        gate = SD_.tun.includes(K0) || K0 === 9 || K0 === 23 || K0 === 5;
      if (side) {
        /* ticket windows on both sides of the south gate */ g.mat(K.stone, 0xf2ead8, 0.45);
        g.box(-5.6, 0, 25.6, 5.6, 4.6, 26.3, 'bd');
        for (let i = 0; i < 4; i++) {
          const x = -4.1 + i * 2.73;
          g.mat(K.metal, 0x23323a, 0.4, 0.4);
          g.box(x - 0.85, 0.98, 26.3, x + 0.85, 2.5, 26.33, 'bd');
          warm(0.34, 0xffe6bc);
          g.box(x - 0.75, 1.08, 26.33, x + 0.75, 2.4, 26.34, 'bd');
          g.mat(K.stone, 0x3a3230, 0.2);
          g.box(x - 0.95, 0.92, 26.3, x + 0.95, 0.98, 26.62, 'b');
          steel();
          for (let b = 0; b < 7; b++)
            g.tube(
              [
                [x - 0.72 + b * 0.24, 1.08, 26.38],
                [x - 0.72 + b * 0.24, 2.4, 26.38],
              ],
              0.011,
              3,
            );
          for (const e of [-1.2, 1.2])
            g.tube(
              [
                [x + e, 0, 27.0],
                [x + e, 1.0, 27.0],
                [x + e, 1.0, 30.5],
                [x + e, 0, 30.5],
              ],
              0.025,
              5,
            );
        }
        g.mat(K.canvas, 0xf0a03c, 0.7);
        g.quad([-5.8, 3.0, 27.7], [5.8, 3.0, 27.7], [5.8, 3.5, 26.3], [-5.8, 3.5, 26.3]);
        g.quad([5.8, 2.98, 27.7], [-5.8, 2.98, 27.7], [-5.8, 3.48, 26.3], [5.8, 3.48, 26.3]);
        sdBoard(S, k, 26.33, 4.05, 3.6, 0.4, 'tick', 1, 0.45);
      } else if (gate) {
        gt++;
        g.mat(K.stone, 0xf2ead8, 0.45);
        g.box(-4.2, 0, 25.6, 4.2, 5.2, 25.95, 'bd');
        for (let i = 0; i < 3; i++) {
          const x = -2.6 + i * 2.6;
          g.mat(K.metal, 0x14506b, 0.45, 0.4);
          g.box(x - 1.1, 0.05, 25.95, x + 1.1, 3.3, 26.0, 'bd');
          steel(0xb8c2c6);
          for (let b = 0; b < 9; b++) g.box(x - 1.0 + b * 0.25 - 0.015, 0.12, 26.0, x - 1.0 + b * 0.25 + 0.015, 3.2, 26.03, 'bd');
          g.box(x - 1.1, 1.5, 26.0, x + 1.1, 1.58, 26.05, 'bd');
        }
        sdBoard(S, k, 26.0, 4.3, 0.95, 0.7, 'gate' + (1 + (gt % 8)), 1, 0.4);
        warm(0.6);
        g.box(-3.4, 5.0, 26.0, 3.4, 5.06, 26.2, 't');
      } else {
        g.mat(K.metal, 0x5b666b, 0.5, 0.4);
        g.box(-6.2, 0.05, 25.6, -4.9, 2.25, 25.66, 'bd');
        g.box(4.7, 3.2, 25.6, 6.6, 4.3, 25.66, 'bd');
        g.mat(K.corrugated, 0x8fa0a6, 0.5, 0.3);
        g.box(-2.6, 0.05, 25.6, 2.0, 3.1, 25.68, 'bd');
        g.mat(K.galv, 0xffffff, 0.5, 0.5);
        g.tube(
          [
            [7.2, 5.6, 25.8],
            [7.2, 0.2, 25.8],
          ],
          0.07,
          6,
        );
        sdBoard(S, k, 25.7, 3.75, 2.1, 0.36, 'ad' + ((k * 7) % 12), 1, 0.06, 0, -0.3);
        g.mat(K.print, 0xffffff, 0.6);
        g.quad([3.0, 1.0, 25.63], [4.2, 1.0, 25.63], [4.2, 2.6, 25.63], [3.0, 2.6, 25.63]);
      }
      g.pop();
      if (k % 3 === 0) yield 0;
    }
  /* the south gate: an opening two bays wide at its mouth, turnstiles, the name over it */ {
    sdAt(g, 0);
    g.mat(K.stone, 0xf2ead8, 0.45);
    for (const s of [-1, 1]) g.box(s * 5.6 - 0.55, 0, 25.4, s * 5.6 + 0.55, 5.7, 27.4, 'd');
    g.box(-6.2, 5.0, 25.5, 6.2, 5.9, 27.5);
    steel();
    for (let i = -4; i <= 4; i++) {
      if (!i) continue;
      const x = i * 1.12;
      g.box(x - 0.12, 0.05, 26.0, x + 0.12, 1.05, 27.0, 'd');
      if (i < 4)
        for (let a = 0; a < 3; a++) {
          const t = (a / 3) * TAU + 0.5;
          g.tube(
            [
              [x + 0.14, 0.85, 26.5],
              [x + 0.62, 0.85 + 0.24 * Math.sin(t), 26.5 + 0.24 * Math.cos(t)],
            ],
            0.022,
            5,
          );
        }
    }
    warm(0.7);
    g.box(-4.6, 4.95, 26.2, 4.6, 5.0, 26.5, 't');
    g.mat(K.metal, 0x0f5f7f, 0.4, 0.3);
    g.box(-7.6, 6.7, 28.9, 7.6, 9.0, 29.2, 'd');
    g.pop();
    sdBoard(S, 0, 29.23, 7.85, 7.3, 0.92, 'name', 1, 0.85);
    sdBoard(S, 0.42, 26.0, 4.45, 0.95, 0.55, 'gate1', 1, 0.4);
    sdBoard(S, 27.58, 26.0, 4.45, 0.95, 0.55, 'gate1', 1, 0.4);
  }
  /* letters on the arch at D Road, both sides */ {
    const X = SDGATE[0],
      Z = STD.z + 206;
    S.add(X, 6.5 + CURB, Z + 0.18, 1, 0, 5.3, 0.66, SDW.cell.name, 0.8);
    S.add(X, 6.5 + CURB, Z - 0.18, -1, 0, 5.3, 0.66, SDW.cell.named, 0.8);
  }
  add(g, 'outside');
  g = mk(40000);
  yield 0;
  /* ---- the field: stumps, creases, inner circle, cushions on the rope, benches of the teams, covers and roller ---- */
  {
    const y = 0.05;
    g.mat(K.wood, 0xe6cfa0, 0.5);
    for (const s of [-1, 1]) {
      const z = s * 10.06;
      for (const x of [-0.115, 0, 0.115]) g.cyl(x, y, z, 0.019, y + 0.72, 0.019, 7);
      for (const x of [-0.058, 0.058]) g.box(x - 0.055, y + 0.72, z - 0.012, x + 0.055, y + 0.742, z + 0.012);
      g.mat(K.plain, 0xf6f4ee, 0.8);
      for (const [a, b, c, d] of [
        [-1.32, z - 0.025, 1.32, z + 0.025],
        [-1.83, z - s * 1.22 - 0.025, 1.83, z - s * 1.22 + 0.025],
      ])
        g.quad([a, y + 0.006, d], [c, y + 0.006, d], [c, y + 0.006, b], [a, y + 0.006, b]);
      for (const x of [-1.32, 1.32]) {
        const a = Math.min(z + s * 1.2, z - s * 1.22),
          b = Math.max(z + s * 1.2, z - s * 1.22);
        g.quad([x - 0.025, y + 0.006, b], [x + 0.025, y + 0.006, b], [x + 0.025, y + 0.006, a], [x - 0.025, y + 0.006, a]);
      }
      g.mat(K.wood, 0xe6cfa0, 0.5);
    }
    g.mat(K.canvas, 0xffffff, 0.6);
    for (let i = 0; i < 44; i++) {
      const a = (i / 44) * TAU,
        r = 27.4,
        dz = Math.cos(a) * r + (Math.cos(a) > 0 ? 10 : -10);
      g.lathe(
        Math.sin(a) * r,
        dz,
        [
          [0.09, y - 0.01],
          [0.09, y + 0.008],
          [0.01, y + 0.012],
        ],
        7,
      );
    }
    /* foam triangles with the names of those who pay */ for (let i = 0; i < 112; i++) {
      const k = i / 4 + 0.125;
      sdAt(g, k, -3.2);
      const w = 1.35;
      g.mat(K.canvas, srgb(SDBR[i % 12][1]), 0.6);
      g.quad([-w, 0.06, 0.16], [w, 0.06, 0.16], [w, 0.3, 0], [-w, 0.3, 0]);
      g.quad([w, 0.06, -0.16], [-w, 0.06, -0.16], [-w, 0.3, 0], [w, 0.3, 0]);
      g.pop();
      if (i % 40 === 39) yield 0;
    }
    for (const k of [20.35, 21.65]) {
      /* shelter of clear plastic over a bench */ sdAt(g, k, 0.3);
      g.mat(K.metal, 0x14789a, 0.4, 0.3);
      for (let i = 0; i <= 5; i++) {
        const x = -3.2 + i * 1.28;
        g.tube(
          [
            [x, 0.05, 1.7],
            [x, 1.7, 1.6],
            [x, 2.25, 0.9],
            [x, 2.35, 0.0],
          ],
          0.035,
          5,
        );
      }
      g.box(-3.2, 0.42, 0.85, 3.2, 0.5, 1.35);
      g.box(-3.2, 0.55, 1.36, 3.2, 1.05, 1.42);
      for (let i = 0; i < 5; i++)
        for (const [a, b] of [
          [
            [1.7, 1.6],
            [2.25, 0.9],
          ],
          [
            [2.25, 0.9],
            [2.35, 0],
          ],
        ])
          cl.push()
            .sub(...(q => [q[0], 0, q[1], Math.atan2(q[2], q[3])])(sdP(k, 0.3)))
            .quad(
              [-3.2 + i * 1.28, a[0], a[1]],
              [-1.92 + i * 1.28, a[0], a[1]],
              [-1.92 + i * 1.28, b[0], b[1]],
              [-3.2 + i * 1.28, b[0], b[1]],
            )
            .pop();
      g.pop();
    }
    /* rolled covers, the heavy roller */ sdAt(g, 3.2, -1.4);
    g.mat(K.canvas, 0x2a6ab0, 0.6);
    g.push();
    g.mtx(new M4().makeRotationZ(PI / 2).setPosition(6, 0.55, 0));
    g.lathe(
      0,
      0,
      [
        [0.02, 0],
        [0.5, 0],
        [0.52, 0.1],
        [0.52, 11.9],
        [0.5, 12],
        [0.02, 12],
      ],
      14,
    );
    g.mtx(null);
    g.pop();
    g.pop();
    sdAt(g, 24.8, -1.2);
    g.mat(K.metal, 0x8a3b24, 0.7, 0.4);
    g.push();
    g.mtx(new M4().makeRotationZ(PI / 2).setPosition(0.75, 0.52, 0));
    g.lathe(
      0,
      0,
      [
        [0.02, 0],
        [0.48, 0],
        [0.48, 1.5],
        [0.02, 1.5],
      ],
      18,
    );
    g.mtx(null);
    g.pop();
    g.mat(K.metal, 0x3a4246, 0.5, 0.5);
    g.tube(
      [
        [-0.82, 0.52, 0],
        [-0.82, 0.75, -1.5],
        [0.82, 0.75, -1.5],
        [0.82, 0.52, 0],
      ],
      0.035,
      6,
    );
    g.pop();
  }
  yield 0;
  /* ---- roof: lamps along the inner edge, flags on the ribs, loudspeakers ---- */
  for (const [k0, k1] of SDS)
    for (let k = k0; k <= k1 + 0.01; k++) {
      const a = sdRib(k, 0.87),
        b = sdRib(k, 0.52);
      steel(0x39454b);
      if (k > k0) {
        const m = sdRib(k - 0.5, 0.82);
        g.tube(
          [
            [a[0], a[1] - 0.3, a[2]],
            [m[0] + m[3] * 0.4, m[1] - 1.7, m[2] + m[4] * 0.4],
            (q => [q[0], q[1] - 0.3, q[2]])(sdRib(k - 1, 0.87)),
          ],
          0.05,
          4,
        );
        warm(0.55, 0xf4faff);
        g.ball(m[0] + m[3] * 0.4, m[1] - 1.75, m[2] + m[4] * 0.4, 0.2, 0.14, 7, 3, null, -0.9);
      }
      steel();
      g.tube(
        [
          [b[0], b[1] + 0.3, b[2]],
          [b[0], b[1] + 4.4, b[2]],
        ],
        0.05,
        5,
        0.03,
      );
      g.mat(K.canvas, SDCOL[1 + (((Math.round(k) % 4) + 4) % 4)], 0.6);
      g.push();
      g.sub(b[0], b[1] + 3.2, b[2], 1.1 + 0.4 * Math.sin(k * 3));
      g.sheet(
        5,
        2,
        (u, v) => [u * 1.9, 1.1 - v * 1.1 * (1 - 0.35 * u), 0.1 * Math.sin(u * 7 + k), 1, u],
        (u, v) => [u * 1.9, v * 1.1],
        { back: 1 },
      );
      g.sway(0);
      g.pop();
    }
  add(g, 'field, flags');
  yield 0;
  g = mk(20000);
  /* ---- forecourt: lamps, planters, benches along the path from D Road ---- */
  const LV = new LB(),
    RV = RNG(88);
  {
    const X = SDGATE[0] - STD.x;
    for (let i = 0; i < 6; i++) {
      const t = i / 5,
        xc = lerp(0, X, t),
        z = lerp(110, 200, t);
      for (const s of [-1, 1]) {
        const x = xc + s * 8.4;
        sdPlanter(g, LV, x, z, RV);
        if (i % 2 === 0) {
          steel(0x2a3a42);
          g.lathe(
            x,
            z + 4.5,
            [
              [0.12, 0],
              [0.12, 0.3],
              [0.055, 0.5],
              [0.045, 4.2],
            ],
            8,
          );
          warm(0.8, 0xfff0d8);
          g.ball(x, 4.42, z + 4.5, 0.26, 0.26, 9, 5, null, -0.95);
        } else {
          g.mat(K.timber, 0xa8784a, 0.5);
          for (let q = 0; q < 4; q++) g.box(x - 0.25 + q * 0.14, 0.43, z + 3, x - 0.14 + q * 0.14, 0.47, z + 5);
          g.mat(K.metal, 0x39454b, 0.5, 0.4);
          for (const e of [3.2, 4.7]) g.box(x - 0.24, 0, z + e, x + 0.28, 0.43, z + e + 0.06, 'dt');
        }
      }
    }
  }
  /* railing on the bank by the railway */ steel(0x2f5a4a);
  {
    const R = sdRun(5.6, 8.4, 6);
    for (const y of [1.25, 1.7, 2.15])
      g.tube(
        R.map(q => [q[0] + q[2] * 26.25, y, q[1] + q[3] * 26.25]),
        0.022,
        4,
      );
    for (const q of R)
      g.tube(
        [
          [q[0] + q[2] * 26.25, 1.1, q[1] + q[3] * 26.25],
          [q[0] + q[2] * 26.25, 2.25, q[1] + q[3] * 26.25],
        ],
        0.03,
        5,
      );
  }
  yield 0;
  add(g, 'forecourt');
  yield 0;
  {
    const m = new THREE.Mesh(LV.geo(), MAT.leaf);
    m.geometry.computeBoundingSphere();
    m.castShadow = m.receiveShadow = true;
    m.userData.lm = 'stadium leaves';
    add(m);
  }
  yield 0;
  {
    const m = new THREE.Mesh(S.geo(), SDF.sign);
    m.receiveShadow = true;
    m.castShadow = false;
    m.userData.lm = 'stadium boards';
    add(m);
  }
  yield 0;
  twGlass();
  {
    const m = new THREE.Mesh(cl.geo(), TWR.glass);
    m.renderOrder = 28;
    m.castShadow = false;
    m.userData.lm = 'stadium clear glass';
    add(m);
  }
}
function sdAdd(q, n) {
  if (q instanceof GB) {
    if (!q.v) return;
    const m = new THREE.Mesh(q.geo(), MAT.kit);
    m.castShadow = m.receiveShadow = true;
    m.userData.lm = 'stadium near ' + n;
    q = m;
  }
  if (q.geometry.index) onceOnGPU(q.geometry);
  q.matrixAutoUpdate = false;
  q.visible = SDF.on;
  scene.add(q);
  SDF.m.push(q);
}
