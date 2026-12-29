/* ============================================================
   16j  LEHAR STADIUM, its life. By day the ground is open: anybody may walk in through the south gate, along the walk under the stands and
        through a tunnel on to the grass, where the groundsmen work and a bat waits at the crease. On two evenings out of three there is a match
        under the lights: eleven against two, a ball every quarter of a minute, a full house that jumps for a six and sends waves round the ring.
        SDL.on = a match is being played, SDL.cheer = how loud the house is (0..1), SDL.ev = the last thing that happened
   ============================================================ */
const SDL = {
  on: false,
  lit: false,
  crowd: null,
  uW: { value: -99 },
  uC: { value: 0 },
  uF: { value: 1 },
  uMe: { value: new THREE.Vector4(0, -99, 0, 0) },
  uMe2: { value: new THREE.Vector4(0, -99, 0, 2.05) },
  rc: 8,
  close: null,
  nb: null,
  view: null,
  sitT: 0,
  cheer: 0,
  men: null,
  day: null,
  fans: null,
  t: 0,
  tick: 0,
  ticket: -1,
  M: null,
  scr: null,
  ev: '',
  bed: null,
  waveT: 40,
  near: null,
  nx: 1e9,
  nz: 1e9,
};
const SDH = { a: 18.6, b: 22.6 }; /* first and last ball */
/* two evenings out of three; the day is counted from the start of the game */
const sdDay = () => Math.floor(((typeof GAME !== 'undefined' && GAME.t) || 0) / 2880),
  sdMatchHour = () => {
    const h = hourNow();
    return h > SDH.a && h < SDH.b && WX.rain < 0.55 && (window.SDMATCH !== undefined ? !!window.SDMATCH : sdDay() % 3 !== 2);
  };
/* ---------- feet on the steps: rows of both stands, the floor of the boxes ---------- */
function sdFloor(x, z, y) {
  const dx = x - STD.x,
    dz = z - STD.z;
  if (y < 0.9 || Math.abs(dx) > 90 || Math.abs(dz) > 104) return -99;
  const k = sdKat(dx, dz),
    d = sdDat(dx, dz, k),
    L = SD_.low,
    U = SD_.up;
  if (d < L.d || d > 27.4) return -99;
  /* the rows above are more than half a metre high: one step at a time, with half steps in the aisles */ const top = y + 0.62,
    row = (Z, r) =>
      Z.y + r * Z.dy + (Math.abs(k - Math.floor(k) - 0.5) < 0.05 && r < Z.n - 1 && (d - Z.d) / Z.dd - r > 0.62 ? Z.dy / 2 : 0);
  let g = -99;
  const put = h => {
    h += CURB;
    if (h <= top && h > g) g = h;
  };
  if (sdHas(k, false)) {
    if (d < L.d1) put(row(L, Math.floor((d - L.d) / L.dd)));
    else if (d < 16.2) put(SD_.con);
  } else if (sdHas(k, true) && d >= L.d1 && d < 16.2) put(SD_.con);
  if (sdHas(k, true)) {
    if (d > 11.9 && d < U.d) put(U.y);
    else if (d >= U.d && d < U.d1) put(row(U, Math.floor((d - U.d) / U.dd)));
    else if (d >= U.d1) put(U.y1);
  } else if (k > SD_.pav[0] && k < SD_.pav[1]) {
    for (const [a, b] of [
      [6.4, 0.88],
      [8.8, 4.98],
      [11.4, 9.18],
      [14.6, 13.38],
    ])
      if (d > a - 3 && d < a) put(b);
    if (d > 14.6 && d < 26.6) put(18.2);
  }
  return g;
}
{
  const f = groundAt;
  groundAt = function (x, z, y = 0) {
    const g = f(x, z, y);
    if (y < 0.9 || x < -8 || x > 176 || z < -536 || z > -326) return g;
    const s = sdFloor(x, z, y);
    return s > g ? s : g;
  };
}
/* rotor blades and parachutes: walls and the roof */
{
  const f = airHit;
  airHit = function (x, y, z) {
    if (f(x, y, z)) return true;
    if (x < -8 || x > 176 || z < -536 || z > -326 || y > 36) return false;
    const t = sdAir(x, y, z);
    if (!t) return false;
    const k = sdKat(x - STD.x, z - STD.z),
      d = sdDat(x - STD.x, z - STD.z, k),
      q = sdP(k, 0),
      s = d < 15 ? -1 : 1;
    _ah.top = t;
    if (t - y < 1.5) {
      _ah.x = _ah.z = 0;
      _ah.y = 1;
      _ah.d = t - y;
    } else {
      _ah.x = q[2] * s;
      _ah.z = q[3] * s;
      _ah.y = 0;
      _ah.d = 0.8;
    }
    return true;
  };
}
{
  const f = landmarkRoofs;
  landmarkRoofs = function () {
    f();
    /* the round bowl that stood here before */ ROOF.lm = ROOF.lm.filter(m => !(m.bowl && hyp(m.x - 72, m.z + 408) < 3));
  };
}
/* ---------- the house: four people to a piece, drawn by the graphics card alone ---------- */
function sdCrowdMat(near) {
  const n = near ? 'mat2' : 'mat';
  return (
    SDL[n] ||
    (SDL[n] = patch(std({ color: 0xffffff, roughness: 0.85, side: THREE.DoubleSide }), 'sdcrowd', {
      u: { uWave: SDL.uW, uCheer: SDL.uC, uFill: SDL.uF, uMe: near ? SDL.uMe2 : SDL.uMe, uMx: { value: near ? SDL.rc : 1e6 } },
      vp: 'attribute vec3 aUp; attribute vec2 aPart; attribute vec3 iS; varying vec3 vCr; varying vec4 vFc; uniform float uWave,uCheer,uFill,uTime,uMx; uniform vec4 uMe;',
      vb: `float ih_=fract(sin(iS.x*91.7+aPart.x*37.31)*4375.545),i2_=fract(ih_*57.31+iS.x*3.17),i3_=fract(i2_*91.73),dw_=min(abs(iS.y-uWave),abs(iS.y-uWave+28.)),bw_=clamp(1.-dw_*.55,0.,1.); bw_=bw_*bw_*(3.-2.*bw_); float ec_=clamp(uCheer*1.7-ih_*.85,0.,1.)*(.55+.45*sin(uTime*(6.5+3.*i2_)+ih_*40.)),ex_=max(bw_,ec_);
 transformed=mix(position,aUp,aPart.y>2.5?ex_:0.); if(aPart.y<1.5||aPart.y>2.5) transformed.y+=ex_*.36+.012*sin(uTime*(.6+i2_)+ih_*30.); transformed.x+=.02*sin(uTime*(.4+.5*i3_)+ih_*60.)*step(aPart.y,1.5); /* nobody where the camera is, and round your own seat real people sit instead */ vec4 pw_=vec4((aPart.x-1.5)*.5,.95,0.,1.);
#ifdef USE_INSTANCING
 pw_=instanceMatrix*pw_;
#endif
 pw_=modelMatrix*pw_; transformed*=step(ih_,uFill)*step(1.5,distance(pw_.xyz,cameraPosition))*step(uMe.w,distance(pw_.xyz,uMe.xyz))*step(distance(pw_.xyz,uMe.xyz),uMx);
 if((aPart.y>7.5&&aPart.y<8.5&&i3_<.64)||(aPart.y>8.5&&aPart.y<9.5&&(i2_>.54||ih_<.35))) transformed=vec3((aPart.x-1.5)*.5,1.17,0.); /* long hair and caps: not everybody */
 vec3 sh_=i2_<.36?vec3(.03,.24,.46):i2_<.54?vec3(.05,.42,.45):i2_<.66?vec3(.84,.34,.05):i2_<.80?vec3(.72,.70,.66):i2_<.88?vec3(.48,.05,.07):i2_<.94?vec3(.08,.25,.11):vec3(.13,.12,.13),sk_=mix(vec3(.27,.145,.085),vec3(.50,.31,.20),i3_);
 vCr=aPart.y<.5?sh_*(.8+.4*i3_):aPart.y<1.5?(position.y>1.215||position.z<-.035?vec3(.016,.012,.010):sk_):aPart.y<2.5?mix(vec3(.05,.07,.13),vec3(.30,.26,.20),step(.6,i3_)):mix(sk_,sh_,.35);
 vFc=vec4(position.x-(aPart.x-1.5)*.5,position.y,position.z,aPart.y>4.5&&aPart.y<5.5?1.+i2_:0.);
 if(aPart.y>3.5){ vec3 hr_=mix(vec3(.016,.012,.010),vec3(.30,.29,.28),step(.88,fract(ih_*13.7))*step(i3_,.64)); vCr=aPart.y<4.5?hr_:aPart.y<5.5?sk_:aPart.y<6.5?sh_*(.8+.4*i3_):aPart.y<7.5?sk_:aPart.y<8.5?hr_:aPart.y<9.5?(i2_<.36?vec3(.62,.60,.55):vec3(.80,.30,.04)):vec3(.035,.030,.028); }`,
      fp: 'varying vec3 vCr; varying vec4 vFc; uniform float uFill;',
      /* faces, for those who sit close enough: brows, eyes, mouth, on some a beard */ map: `diffuseColor.rgb=vCr; if(vFc.w>.5&&vFc.z>.04&&vFc.y>1.075){ vec2 f_=vec2(abs(vFc.x),vFc.y),e_=f_-vec2(.0305,1.1865); float w_=fwidth(vFc.y)+1e-4,k_=1.-smoothstep(.004,.012,w_); vec3 c_=vCr,h_=vec3(.022,.016,.013);
 c_=mix(c_,h_,step(vFc.w,1.42)*(1.-smoothstep(1.132,1.150,f_.y))*.62*k_); c_=mix(c_,vec3(.40,.38,.35),(1.-smoothstep(.85,1.15+w_*60.,length(e_/vec2(.0140,.0070))))*k_); c_=mix(c_,vec3(.02),(1.-smoothstep(.0046,.0062+w_,length(e_)))*k_); c_=mix(c_,h_,(1.-smoothstep(.0030,.0042+w_,abs(f_.y-1.2085+.35*abs(f_.x-.027))))*(1.-smoothstep(.018,.022+w_,abs(f_.x-.031)))*.9*k_); c_=mix(c_,vCr*vec3(.42,.27,.25),(1.-smoothstep(.0022,.0042+w_,abs(f_.y-1.1235-.10*f_.x)))*(1.-smoothstep(.019,.024+w_,f_.x))*k_); diffuseColor.rgb=c_; }`,
      norm: 'if(!gl_FrontFacing) normal=-normal;',
      emis: '/* what the floodlights leave on the stands */ totalEmissiveRadiance+=diffuseColor.rgb*uFill*uLampK*.045;',
    }))
  );
}
/* somebody worth looking at from two metres: skull, hair, ears, neck, a body with shoulders, sleeves, hands, knees, shoes. Parts as the shader counts them: 0 shirt, 2 trousers, 4 hair, 5 skin, 6 sleeve, 7 arm,
   8 long hair, 9 cap, 10 shoes; aUp is the same point with the arms thrown up. Four to a piece, like the plain ones, so everybody keeps his colours */
function sdCloseGeo() {
  const P = [],
    N = [],
    U = [],
    A = [],
    I = [];
  let v = 0;
  const put = (p, n, u, part, w) => {
      P.push(...p);
      N.push(...n);
      U.push(...(u || p));
      A.push(w, part);
      return v++;
    },
    grid = (nu, nv, f, part, w) => {
      const b = v;
      for (let j = 0; j <= nv; j++)
        for (let i = 0; i <= nu; i++) {
          const [p, n, u] = f(i / nu, j / nv);
          put(p, n, u, part, w);
        }
      for (let j = 0; j < nv; j++)
        for (let i = 0; i < nu; i++) {
          const a = b + j * (nu + 1) + i;
          I.push(a, a + 1, a + nu + 2, a, a + nu + 2, a + nu + 1);
        }
    },
    un = (x, y, z) => {
      const l = Math.sqrt(x * x + y * y + z * z) || 1;
      return [x / l, y / l, z / l];
    };
  for (let w = 0; w < 4; w++) {
    const X = (w - 1.5) * 0.5,
      egg = (c, r, nu, nv, part, f) =>
        grid(
          nu,
          nv,
          (a, b) => {
            const t = a * TAU,
              e = (b - 0.5) * PI,
              x = Math.sin(t) * Math.cos(e),
              y = Math.sin(e),
              z = Math.cos(t) * Math.cos(e),
              k = f ? f(x, y, z) : 1;
            return [
              [X + c[0] + x * r[0] * k, c[1] + y * r[1] * (f ? Math.min(1, k + 0.06) : 1), c[2] + z * r[2] * k],
              un(x / r[0], y / r[1], z / r[2]),
            ];
          },
          part,
          w,
        );
    /* limb: rings from a to b to c; q = the same three joints with the arms up */ const limb = (J, R, part, q, nu = 6) => {
      const at = (L, s) => {
          const i = Math.min(L.length - 2, Math.floor(s)),
            f = s - i;
          return [0, 1, 2].map(k => lerp(L[i][k], L[i + 1][k], f));
        },
        ring = (L, s, a, r) => {
          const p = at(L, s),
            i = Math.min(L.length - 2, Math.floor(s)),
            d = un(L[i + 1][0] - L[i][0], L[i + 1][1] - L[i][1], L[i + 1][2] - L[i][2]),
            h = Math.abs(d[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0],
            x = un(d[1] * h[2] - d[2] * h[1], d[2] * h[0] - d[0] * h[2], d[0] * h[1] - d[1] * h[0]),
            y = [x[1] * d[2] - x[2] * d[1], x[2] * d[0] - x[0] * d[2], x[0] * d[1] - x[1] * d[0]],
            c = Math.cos(a),
            s_ = Math.sin(a),
            n = [x[0] * c + y[0] * s_, x[1] * c + y[1] * s_, x[2] * c + y[2] * s_];
          return [[X + p[0] + n[0] * r, p[1] + n[1] * r, p[2] + n[2] * r], n];
        },
        m = J.length - 1;
      grid(
        nu,
        m,
        (a, b) => {
          const s = b * m,
            i = Math.min(m - 1, Math.floor(s)),
            r = lerp(R[i], R[i + 1], s - i),
            o = ring(J, s, -a * TAU, r);
          return [o[0], o[1], q ? ring(q, s, -a * TAU, r)[0] : null];
        },
        part,
        w,
      );
    };
    egg([0, 1.172, 0.006], [0.074, 0.112, 0.093], 8, 6, 5, (x, y, z) => (y < -0.2 && z > 0 ? 1 - 0.1 * Math.abs(x) : 1));
    /* the hair lies on top and behind; in front it stays under the skin */ egg(
      [0, 1.192, -0.01],
      [0.083, 0.104, 0.101],
      8,
      5,
      4,
      (x, y, z) => (z > 0.25 && y < 0.52 ? 0.8 : y < -0.55 ? 0.7 : 1),
    );
    egg([0, 1.158, 0.1], [0.012, 0.02, 0.016], 4, 2, 5);
    for (const s of [-1, 1]) egg([s * 0.076, 1.165, 0.004], [0.01, 0.026, 0.017], 4, 3, 5);
    egg([0, 1.09, -0.082], [0.066, 0.15, 0.04], 6, 4, 8);
    egg([0, 1.216, -0.004], [0.088, 0.082, 0.104], 8, 4, 9, (x, y) => (y < -0.1 ? 0.55 : 1));
    grid(
      6,
      1,
      (a, b) => {
        const t = (0.5 - a) * 2.2;
        return [
          [X + Math.sin(t) * (0.08 + b * 0.004), 1.214 - b * 0.012 - 0.01 * t * t * b, Math.cos(t) * 0.094 + b * 0.062 * Math.cos(t * 0.7)],
          [0, 1, 0.1],
        ];
      },
      9,
      w,
    );
    limb(
      [
        [0, 1.0, -0.012],
        [0, 1.09, 0],
      ],
      [0.052, 0.047],
      5,
      null,
      6,
    );
    /* body */ {
      const S = [
        [0.46, 0.15, 0.118, 0.01],
        [0.6, 0.158, 0.12, 0.004],
        [0.8, 0.184, 0.122, -0.004],
        [0.93, 0.196, 0.108, -0.01],
        [0.995, 0.168, 0.08, -0.014],
        [1.035, 0.07, 0.058, -0.012],
      ];
      grid(
        10,
        5,
        (a, b) => {
          const j = Math.round(b * 5),
            [y, rx, rz, cz] = S[j],
            t = a * TAU,
            x = Math.sin(t),
            z = Math.cos(t),
            e = 0.8,
            q = S[Math.min(5, j + 1)],
            o = S[Math.max(0, j - 1)],
            sl = -(q[1] - o[1]) / (q[0] - o[0]);
          return [
            [X + rx * Math.sign(x) * Math.pow(Math.abs(x), e), y, cz + rz * Math.sign(z) * Math.pow(Math.abs(z), e)],
            un((x / rx) * 0.15, sl * 0.9, (z / rz) * 0.15),
          ];
        },
        0,
        w,
      );
    }
    for (const s of [-1, 1]) {
      const sh = [s * 0.178, 0.955, -0.012],
        el = [s * 0.238, 0.715, 0.07],
        ha = [s * 0.115, 0.595, 0.335],
        eu = [s * 0.285, 1.165, 0.035],
        hu = [s * 0.232, 1.44, 0.085],
        mid = (a, b, f) => a.map((q, i) => lerp(q, b[i], f));
      limb([sh, mid(sh, el, 0.5), mid(sh, el, 0.86)], [0.06, 0.054, 0.05], 6, [sh, mid(sh, eu, 0.5), mid(sh, eu, 0.86)], 7);
      limb([mid(sh, el, 0.8), el, ha], [0.036, 0.036, 0.024], 7, [mid(sh, eu, 0.8), eu, hu]);
      {
        const b = v;
        egg([ha[0], ha[1] - 0.006, ha[2] + 0.03], [0.036, 0.022, 0.05], 5, 3, 7);
        for (let i = b; i < v; i++) {
          U[i * 3] = X + hu[0] + (P[i * 3] - X - ha[0]) * 1.1;
          U[i * 3 + 1] = hu[1] + 0.04 + (P[i * 3 + 2] - ha[2] - 0.03);
          U[i * 3 + 2] = hu[2] + (P[i * 3 + 1] - ha[1]) * 0.9;
        }
      }
      limb(
        [
          [s * 0.08, 0.515, 0.02],
          [s * 0.1, 0.53, 0.46],
          [s * 0.102, 0.1, 0.425],
        ],
        [0.082, 0.062, 0.042],
        2,
      );
      egg([s * 0.102, 0.05, 0.475], [0.044, 0.04, 0.118], 6, 3, 10);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('aUp', new THREE.Float32BufferAttribute(U, 3));
  g.setAttribute('aPart', new THREE.Float32BufferAttribute(A, 2));
  g.setIndex(I);
  return g;
}
/* the pieces of the house within reach of your seat, laid out again in the fine version */
function sdCloseMesh() {
  const S = SDL;
  if (S.close) return S.close;
  S.rc = [3.4, 4.2, 5, 6.2][Q.level];
  const g = sdCloseGeo(),
    n = 96;
  g.setAttribute('iS', new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3));
  const m = (S.close = new THREE.InstancedMesh(g, sdCrowdMat(true), n));
  m.castShadow = false;
  m.receiveShadow = true;
  m.frustumCulled = false;
  m.count = 0;
  m.visible = false;
  m.userData.lm = 'crowd close';
  scene.add(m);
  return m;
}
function sdClose(x, y, z) {
  const m = sdCloseMesh(),
    R = SDL.rc,
    s = m.geometry.attributes.iS;
  let n = 0;
  for (const c of SDL.crowd || []) {
    if (hyp(c.x - x, c.z - z) > 60) continue;
    const M = c.hi,
      a = M.instanceMatrix.array,
      q = M.geometry.attributes.iS.array;
    for (let i = 0; i < M.count && n < 96; i++) {
      const k = i * 16,
        dx = a[k + 12] - x,
        dy = a[k + 13] - y,
        dz = a[k + 14] - z;
      if (dx * dx + dy * dy + dz * dz > (R + 1.2) * (R + 1.2)) continue;
      m.instanceMatrix.array.set(a.subarray(k, k + 16), n * 16);
      s.setXYZ(n, q[i * 3], q[i * 3 + 1], q[i * 3 + 2]);
      n++;
    }
  }
  m.count = n;
  m.visible = n > 0;
  m.instanceMatrix.needsUpdate = true;
  s.needsUpdate = true;
  return n;
}
function sdPeopleGeo(hi) {
  const P = [],
    N = [],
    U = [],
    A = [],
    I = [];
  let v = 0;
  const quad = (p, q, part, u) => {
    const e = [0, 1, 2].map(i => q[1][i] - q[0][i]),
      f = [0, 1, 2].map(i => q[3][i] - q[0][i]),
      n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]],
      l = Math.sqrt(n[0] * n[0] + n[1] * n[1] + n[2] * n[2]) || 1;
    for (let i = 0; i < 4; i++) {
      P.push(...q[i]);
      U.push(...(u ? u[i] : q[i]));
      N.push(n[0] / l, n[1] / l, n[2] / l);
      A.push(p, part);
    }
    I.push(v, v + 1, v + 2, v, v + 2, v + 3);
    v += 4;
  };
  for (let p = 0; p < 4; p++) {
    const x = (p - 1.5) * 0.5,
      X = a => a.map(q => [q[0] + x, q[1], q[2]]);
    /* chest, back, shoulders */ quad(
      p,
      X([
        [-0.16, 0.46, 0.1],
        [0.16, 0.46, 0.1],
        [0.2, 0.98, 0.11],
        [-0.2, 0.98, 0.11],
      ]),
      0,
    );
    quad(
      p,
      X([
        [-0.2, 0.98, 0.11],
        [0.2, 0.98, 0.11],
        [0.17, 1.04, -0.08],
        [-0.17, 1.04, -0.08],
      ]),
      0,
    );
    if (hi) {
      quad(
        p,
        X([
          [0.16, 0.46, -0.1],
          [-0.16, 0.46, -0.1],
          [-0.17, 1.04, -0.08],
          [0.17, 1.04, -0.08],
        ]),
        0,
      );
      quad(
        p,
        X([
          [0.16, 0.46, 0.1],
          [0.16, 0.46, -0.1],
          [0.17, 1.04, -0.08],
          [0.2, 0.98, 0.11],
        ]),
        0,
      );
      quad(
        p,
        X([
          [-0.16, 0.46, -0.1],
          [-0.16, 0.46, 0.1],
          [-0.2, 0.98, 0.11],
          [-0.17, 1.04, -0.08],
        ]),
        0,
      );
    }
    /* head */ const n = hi ? 5 : 3,
      r = 0.088,
      y0 = 1.06,
      y1 = 1.18,
      y2 = 1.305;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + 0.4,
        b = ((i + 1) / n) * TAU + 0.4,
        c = (t, y, k) => [Math.sin(t) * r * k, y, Math.cos(t) * r * 1.15 * k];
      if (hi) {
        quad(p, X([c(a, y0, 0.55), c(b, y0, 0.55), c(b, y1, 1.04), c(a, y1, 1.04)]), 1);
        quad(p, X([c(a, y1, 1.04), c(b, y1, 1.04), c(b, y2, 0.45), c(a, y2, 0.45)]), 1);
      } else quad(p, X([c(a, y0, 0.9), c(b, y0, 0.9), c(b, y2, 0.62), c(a, y2, 0.62)]), 1);
    }
    /* thighs, shins */ quad(
      p,
      X([
        [-0.17, 0.53, 0.52],
        [0.17, 0.53, 0.52],
        [0.16, 0.55, 0.05],
        [-0.16, 0.55, 0.05],
      ]),
      2,
    );
    if (hi)
      quad(
        p,
        X([
          [-0.15, 0.06, 0.46],
          [0.15, 0.06, 0.46],
          [0.17, 0.53, 0.52],
          [-0.17, 0.53, 0.52],
        ]),
        2,
      );
    /* arms: resting on the knees, or thrown up */ for (const s of [-1, 1]) {
      const w = 0.035,
        d = [
          [s * 0.21 - w, 0.93, 0.02],
          [s * 0.21 + w, 0.93, 0.02],
          [s * 0.12 + w, 0.6, 0.38],
          [s * 0.12 - w, 0.6, 0.38],
        ],
        u = [
          [s * 0.21 - w, 0.93, 0.02],
          [s * 0.21 + w, 0.93, 0.02],
          [s * 0.27 + w, 1.5, 0.1],
          [s * 0.27 - w, 1.5, 0.1],
        ];
      quad(p, X(d), 3, X(u));
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('aUp', new THREE.Float32BufferAttribute(U, 3));
  g.setAttribute('aPart', new THREE.Float32BufferAttribute(A, 2));
  g.setIndex(I);
  return g;
}
/* who sits where: eight stretches of the ring, each with a fine and a plain version of its people. Made a stretch at a time */
function* sdSeatPeople() {
  const max = [1100, 2600, 4300, 5600][Q.level],
    hi = sdPeopleGeo(true),
    lo = sdPeopleGeo(false),
    L = Array.from({ length: 8 }, () => []),
    C = [];
  for (const [a, b, d, y, n, r] of SDF.rows)
    for (let i = 0; i + 4 <= n; i += 4) {
      const k = lerp(a, b, (i + 2) / n);
      C.push([k, d, y, r]);
    }
  yield 0;
  /* best places first: low rows, the long sides */ const R = RNG(77),
    W = C.map((c, i) => [i, R() * 0.75 + (c[3] < 14 ? 0.3 : 0) + 0.12 * Math.abs(Math.sin(sdT(c[0])))]);
  yield 0;
  W.sort((p, q) => q[1] - p[1]);
  yield 0;
  for (const [i] of W.slice(0, max)) L[Math.floor((((C[i][0] % 28) + 28) % 28) / 3.5) % 8].push(C[i]);
  yield 0;
  SDL.crowd = [];
  const m4 = new M4(),
    q4 = new THREE.Quaternion(),
    e = new THREE.Euler(),
    p = new V3(),
    s = new V3(1, 1, 1);
  for (let j = 0; j < 8; j++) {
    const S = L[j],
      n = S.length;
    if (!n) continue;
    const iS = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
    let cx = 0,
      cy = 0,
      cz = 0;
    const mk = base => {
        const g = new THREE.BufferGeometry();
        for (const k in base.attributes) g.setAttribute(k, base.attributes[k]);
        g.setIndex(base.index);
        g.setAttribute('iS', iS);
        const m = new THREE.InstancedMesh(g, sdCrowdMat(), n);
        m.castShadow = false;
        m.receiveShadow = true;
        m.visible = false;
        m.userData.lm = 'crowd';
        return m;
      },
      A = mk(hi),
      B = mk(lo);
    for (let i = 0; i < n; i++) {
      if (i % 150 === 149) yield 0;
      const [k, d, y, r] = S[i],
        q = sdP(k, d - 0.02);
      e.set(0, Math.atan2(-q[2], -q[3]), 0);
      m4.compose(p.set(STD.x + q[0], y, STD.z + q[1]), q4.setFromEuler(e), s);
      A.setMatrixAt(i, m4);
      iS.setXYZ(i, hash(i * 13 + j * 7.7) * 97, ((k % 28) + 28) % 28, r / 31);
      cx += p.x / n;
      cy += p.y / n;
      cz += p.z / n;
    }
    B.instanceMatrix = A.instanceMatrix;
    for (const m of [A, B]) {
      m.boundingSphere = new THREE.Sphere(new V3(cx, cy, cz), 42);
      scene.add(m);
    }
    SDL.crowd.push({ hi: A, lo: B, x: cx, y: cy, z: cz });
    yield 0;
  }
}
/* ---------- the big screen and the score ---------- */
const TEAMS = [
    ['MUMBAI MONSOONS', 'मुंबई मान्सून्स', 'MUM', '#14789a'],
    ['DECCAN DRUMS', 'डेक्कन ड्रम्स', 'DEC', '#8a1f2c'],
  ],
  TMEN = [
    ['Kadam', 'Salunkhe', 'D’Mello', 'Irani', 'Ansari', 'Gaikwad', 'Pinto', 'Mhatre', 'Shetty', 'Qureshi', 'Naik'],
    ['Rao', 'Reddy', 'Kulkarni', 'Baig', 'Naidu', 'Thomas', 'Pasha', 'Gowda', 'Shaikh', 'Verma', 'Iyer'],
  ];
function sdScreenMade() {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 412;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  const m = MAT.sign.clone();
  m.onBeforeCompile = MAT.sign.onBeforeCompile;
  m.customProgramCacheKey = MAT.sign.customProgramCacheKey;
  m.map = t;
  const S = new SB(),
    a = SDSC.a,
    nx = Math.sin(a),
    nz = Math.cos(a);
  S.add(
    STD.x + SDSC.x + nx * 0.02,
    (SDSC.y0 + SDSC.y1) / 2 + CURB,
    STD.z + SDSC.z + nz * 0.02,
    nz,
    -nx,
    SDSC.w,
    (SDSC.y1 - SDSC.y0) / 2,
    [0, 0, 1, 1],
    1.0,
  );
  const M = new THREE.Mesh(S.geo(), m);
  M.receiveShadow = true;
  M.matrixAutoUpdate = false;
  M.userData.lm = 'stadium screen';
  scene.add(M);
  SDL.scr = { c, t, m: M, x: c.getContext('2d') };
  sdScore();
}
function sdScore(big) {
  const S = SDL.scr;
  if (!S) return;
  const x = S.x,
    W = 768,
    H = 412,
    M = SDL.M;
  x.textBaseline = 'middle';
  x.textAlign = 'center';
  const T = (t, f, s, X, Y, c, al = 'center') => {
    x.font = `${f === 'Khand' ? 700 : 400} ${s}px "${f}",sans-serif`;
    x.fillStyle = c;
    x.textAlign = al;
    x.fillText(t, X, Y);
  };
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0b2233');
  g.addColorStop(1, '#0f4f6f');
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(60,183,180,.5)';
  x.lineWidth = 6;
  for (let i = 0; i < 3; i++) {
    x.beginPath();
    for (let u = 0; u <= 40; u++) {
      const X = (u * W) / 40,
        Y = H - 34 - i * 16 + 9 * Math.sin(u * 0.42 + i * 1.1);
      u ? x.lineTo(X, Y) : x.moveTo(X, Y);
    }
    x.stroke();
  }
  if (big) {
    T(big, 'Yatra One', big.length > 4 ? 150 : 210, W / 2, H / 2 + 6, '#ffe2a8');
  } else if (M && SDL.on) {
    const b = TEAMS[M.bat];
    x.fillStyle = b[3];
    x.fillRect(0, 0, W, 74);
    T(b[0], 'Khand', 52, 26, 40, '#ffffff', 'left');
    T('v ' + TEAMS[1 - M.bat][2], 'Khand', 40, W - 26, 40, '#ffe2a8', 'right');
    T(M.runs + ' / ' + M.out, 'Khand', 142, W * 0.32, 160, '#ffffff');
    T(Math.floor(M.balls / 6) + '.' + (M.balls % 6) + ' overs', 'Khand', 50, W * 0.78, 136, '#bfe9e6');
    T(M.need, 'Khand', 34, W * 0.78, 188, '#ffe2a8');
    const N = TMEN[M.bat];
    for (let i = 0; i < 2; i++) {
      T((M.st === i ? '* ' : '') + N[M.men[i].n % 11], 'Khand', 42, 36, 262 + i * 46, '#ffffff', 'left');
      T(M.men[i].r + ' (' + M.men[i].b + ')', 'Khand', 42, 360, 262 + i * 46, '#ffffff', 'right');
    }
    T(M.log.slice(-6).join('  '), 'Khand', 44, W * 0.75, 284, '#ffe2a8');
  } else {
    T('LEHAR STADIUM', 'Yatra One', 78, W / 2, 110, '#ffffff');
    T('लहर स्टेडियम', 'Yatra One', 62, W / 2, 190, '#ffe2a8');
    T(
      sdDay() % 3 !== 2 ? 'TONIGHT 6:30  ·  MONSOONS v DRUMS' : 'NO MATCH TONIGHT  ·  THE GROUND IS OPEN',
      'Khand',
      42,
      W / 2,
      270,
      '#bfe9e6',
    );
  }
  S.t.needsUpdate = true;
}
/* ---------- the match: four overs a side, a ball every ten seconds or so, so that it fits into one evening of the game ---------- */
const sdRoll = () => {
  const r = rng();
  return r < 0.06 ? 'W' : r < 0.13 ? 6 : r < 0.28 ? 4 : r < 0.37 ? 2 : r < 0.7 ? 1 : 0;
};
function sdCount(M, o) {
  const b = M.men[M.st];
  M.balls++;
  b.b++;
  if (o === 'W') {
    M.out++;
    M.log.push('W');
    if (M.out < 10) M.men[M.st] = { n: M.next++, r: 0, b: 0 };
  } else {
    M.runs += o;
    b.r += o;
    M.log.push(String(o));
    if (o === 1) M.st ^= 1;
  }
  if (M.balls % 6 === 0) {
    M.st ^= 1;
    M.dir *= -1;
  }
  if (M.inn === 1 ? M.balls >= 24 || M.out >= 10 : M.runs > M.tgt || M.balls >= 24 || M.out >= 10) {
    if (M.inn === 1) {
      M.tgt = M.runs;
      Object.assign(M, {
        inn: 2,
        bat: 1 - M.bat,
        runs: 0,
        out: 0,
        balls: 0,
        st: 0,
        next: 2,
        men: [
          { n: 0, r: 0, b: 0 },
          { n: 1, r: 0, b: 0 },
        ],
        log: [],
      });
    } else {
      M.end = M.runs > M.tgt ? M.bat : 1 - M.bat;
    }
  }
  M.need = M.end !== undefined ? '' : M.inn === 1 ? 'four overs a side' : 'need ' + (M.tgt + 1 - M.runs) + ' from ' + (24 - M.balls);
}
function sdBegin() {
  const M = (SDL.M = {
    inn: 1,
    bat: sdDay() & 1,
    runs: 0,
    out: 0,
    balls: 0,
    st: 0,
    next: 2,
    men: [
      { n: 0, r: 0, b: 0 },
      { n: 1, r: 0, b: 0 },
    ],
    log: [],
    dir: 1,
    t: 2,
    ph: 'set',
    need: 'four overs a side',
    B: [0, 0.1, 0],
    V: null,
    show: 0,
    tgt: 0,
  });
  /* who comes late finds it well under way */ const n = Math.floor(sat((hourNow() - SDH.a) / (SDH.b - SDH.a)) * 46);
  for (let i = 0; i < n && M.end === undefined; i++) sdCount(M, sdRoll());
  SDL.on = true;
  sdScore();
}
/* where eleven men stand: x, z with the batsman at z = +9 (turned round when the bowling changes ends) */
const SDFLD = [
  [0.7, -23],
  [0, 15.5],
  [-2.8, 17],
  [-23, 8],
  [-24, -9],
  [-11, -24],
  [12, -25],
  [27, -3],
  [25, 12],
  [-36, 34],
  [38, 30],
];
function sdMen() {
  const M = SDL.M,
    L = (SDL.men = []),
    mk = (x, z, o, col, pant) => {
      const p = extra(STD.x + x, STD.z + z, 0, { ty: o, st: 'idle', stay: 1 });
      p.o.shirt = srgb(col);
      p.o.pant = srgb(pant);
      p.st = 'idle';
      p.sp = 0;
      p.y = CURB + 0.04;
      L.push(p);
      return p;
    },
    A = TEAMS[1 - M.bat][3],
    B = TEAMS[M.bat][3];
  for (const [x, z] of SDFLD) mk(x, z * M.dir, 'youth', A, A);
  for (const [x, z] of [
    [0.75, 8.7],
    [1.7, -9.6],
  ]) {
    const p = mk(x, z * M.dir, 'youth', B, B);
    p.weapon = 'bat';
  }
  for (const [x, z] of [
    [0, -14.5],
    [22, 9],
  ])
    mk(x, z * M.dir, 'uncle', '#f2f0ea', '#1c2026');
  SDL.home = M.bat;
}
function sdMenOff(k) {
  for (const p of SDL[k] || []) {
    p.keep = p.hold = false;
    p.gone = 1;
  }
  SDL[k] = null;
}
/* who is late, waits for a friend or sings outside the south gate: bay, metres out, which way he looks, who, what he does */
const SDFANS = [
  [0.62, 31, 2.6, 'student', 'cheer'],
  [0.72, 31.8, -2.4, 'modern', 'idle'],
  [0.8, 30.9, -1.5, 'studentF', 'talk'],
  [27.2, 32.5, 0.4, 'uncle', 'idle'],
  [27.12, 33.6, 2.9, 'man', 'listen'],
  [1.55, 30.4, PI, 'student', 'idle'],
  [1.62, 31.5, PI, 'officeF', 'idle'],
  [26.4, 30.6, PI, 'kurta', 'idle'],
  [0.25, 38, 1.2, 'student', 'cheer'],
  [0.12, 38.9, 0.6, 'student', 'cheer'],
];
function sdFans() {
  SDL.fans = SDFANS.map(([k, d, a, role, st], i) => {
    const q = sdP(k, d),
      p = extra(STD.x + q[0], STD.z + q[1], Math.atan2(q[2], q[3]) + a, { role, st, stay: 1 });
    if (st === 'cheer' || i % 3 === 0) p.o.shirt = srgb(TEAMS[i % 4 === 3 ? 1 : 0][3]);
    return p;
  });
}
/* one man on his way to a place; v = how fast */
function sdGo(p, x, z, v, dt, fx, fz) {
  const X = STD.x + x,
    Z = STD.z + z,
    dx = X - p.x,
    dz = Z - p.z,
    d = hyp(dx, dz);
  if (d > 0.18) {
    p.sp = Math.min(v, Math.max(1.1, d * 2.2));
    p.yaw = dampA(p.yaw, Math.atan2(dx, dz), 9, dt);
    const s = Math.min(d, p.sp * dt);
    p.x += (dx / d) * s;
    p.z += (dz / d) * s;
    p.st = 'walk';
    return false;
  }
  p.sp = 0;
  if (p.st === 'walk') p.st = 'idle';
  if (fx !== undefined) p.yaw = dampA(p.yaw, Math.atan2(STD.x + fx - p.x, STD.z + fz - p.z), 6, dt);
  return true;
}
/* the house answers: how loud, which roar */
function sdRoar(k, i) {
  SDL.cheer = Math.max(SDL.cheer, k);
  if (SND.ok && SND.shot) {
    const d = hyp(PL.x - STD.x, PL.z - STD.z);
    if (d < 900)
      SND.shot('house' + i, {
        x: STD.x,
        z: STD.z,
        y: 9,
        ref: 62,
        max: 900,
        g: 0.95 * k,
        see: d < 60 ? 1 : undefined,
        bus: 'amb',
        cat: 'far',
        pri: 2.5,
        rate: 0.94 + rng() * 0.12,
      });
  }
}
function sdBall(dt) {
  const M = SDL.M,
    B = M.B,
    d = M.dir,
    P = SDL.men;
  M.t -= dt;
  const at = (x, z) => [STD.x + x, STD.z + z];
  if (M.end !== undefined) {
    if (!M.won) {
      M.won = 1;
      sdRoar(1, 1);
      sdScore(TEAMS[M.end][2] + ' WIN!');
      M.t = 9;
    }
    if (M.t < 0 && M.won < 9) {
      M.won++;
      M.t = 14;
      sdRoar(0.6, 0);
    }
    if (P)
      P.forEach((p, i) => {
        if (i > 12) return sdGo(p, i - 13, 2, 1.3, dt, 0, 0);
        if (sdGo(p, -6 + i, (i & 1) * 1.6 - 14 * d, 1.6, dt, 0, 60) && i < 11 === (M.end !== M.bat)) p.st = 'cheer';
      });
    return;
  }
  /* everybody to his place */ if (M.ph === 'set') {
    let ok = true;
    if (P)
      P.forEach((p, i) => {
        const f =
          i < 11
            ? SDFLD[i]
            : i < 13
              ? [
                  [0.75, 8.7],
                  [1.7, -9.6],
                ][i - 11]
              : [
                  [0, -14.5],
                  [22, 9],
                ][i - 13];
        if (!sdGo(p, f[0], f[1] * d, M.t < 1 ? 4.6 : 2.1, dt, 0, (i === 11 ? -20 : 9) * d) && i < 13 && M.t > -5) ok = false;
        if (i === 11 && p.st === 'idle') p.st = 'batidle';
        if (i === 1 && p.st === 'idle' && M.t < 0.6) p.st = 'cower';
      });
    B[0] = 0.6;
    B[1] = 1.2;
    B[2] = -23 * d;
    if (M.t < 0 && ok) {
      M.ph = 'run';
      M.t = 2.35;
      M.o = sdRoll();
      M.sw = 0;
    }
    return;
  }
  if (M.ph === 'run') {
    const u = 1 - M.t / 2.35,
      z = lerp(-23, -10.4, u * u * (1.6 - 0.6 * u));
    if (P) {
      const p = P[0],
        [x, q] = at(lerp(0.7, 0.55, u), z * d);
      p.sp = 1.5 + 4.6 * u;
      p.yaw = d > 0 ? 0 : PI;
      p.x = x;
      p.z = q;
      p.st = 'walk';
      B[0] = 0.55;
      B[1] = 1.3;
      B[2] = z * d;
    }
    if (M.t < 0) {
      M.ph = 'fly';
      M.t = M.T = 0.62;
      if (P) {
        P[0].st = 'punchR';
        P[0].at = 0;
        P[0].sp = 0;
      }
    }
    return;
  }
  if (M.ph === 'fly') {
    const u = sat(1 - M.t / M.T),
      b = 0.66;
    B[0] = lerp(0.5, M.o === 'W' ? 0.02 : 0.35, u);
    B[2] = lerp(-9.6, 9, u) * d;
    B[1] = u < b ? lerp(2.15, 0.06, Math.pow(u / b, 1.4)) : 0.06 + 0.75 * Math.sin(((u - b) / (1 - b)) * 1.35);
    if (u > 0.45 && !M.sw) {
      M.sw = 1;
      if (P) {
        P[11].st = 'swing';
        P[11].at = 0;
      }
    }
    if (M.t < 0) {
      const o = M.o,
        X = STD.x + B[0],
        Z = STD.z + B[2];
      M.ph = 'play';
      M.u = 0;
      M.done = 0;
      const side = rng() < 0.5 ? -1 : 1,
        a = (rng() * 1.9 + 0.25) * side;
      M.V = [0, 0, 0];
      if (o === 'W') {
        SND.shot && SND.shot('gr_wood0', { x: X, z: Z, ref: 9, max: 160, g: 1, see: 1 });
        M.t = 3.6;
        sdRoar(SDL.home === M.bat ? 0.55 : 0.95, SDL.home === M.bat ? 2 : 0);
        sdScore('OUT!');
        M.show = 2.6;
        if (P) {
          P[11].st = 'idle';
          for (let i = 0; i < 11; i++) P[i].st = 'cheer';
        }
      } else {
        SND.shot && SND.shot('hit_bat' + ((rng() * 4) | 0), { x: X, z: Z, ref: 14, max: 260, g: o ? 0.9 : 0.45, see: 1, rate: 1.25 });
        const sp = o === 6 ? 27 : o === 4 ? 25 : o === 2 ? 15 : o === 1 ? 10 : 4;
        M.V = [Math.sin(a) * sp, o === 6 ? 15.5 : o === 4 ? 4.5 : o === 0 ? 1 : 2.4, -Math.cos(a) * sp * d];
        M.t = o === 6 ? 4.6 : o === 4 ? 3.9 : o === 2 ? 4.7 : o === 1 ? 3.0 : 1.7;
        if (o === 6) {
          sdRoar(1, 1);
          sdScore('SIX');
          M.show = 3;
        } else if (o === 4) {
          sdRoar(0.75, 0);
          sdScore('FOUR');
          M.show = 2.6;
        } else if (o) SDL.cheer = Math.max(SDL.cheer, 0.22);
      }
      M.fx = null;
    }
    return;
  }
  if (M.ph === 'play') {
    const V = M.V,
      o = M.o;
    M.u += dt;
    if (o !== 'W' && !M.held) {
      V[1] -= 9.8 * dt;
      for (let i = 0; i < 3; i++) B[i] += V[i] * dt;
      if (B[1] < 0.09) {
        B[1] = 0.09;
        V[1] = Math.abs(V[1]) * 0.42;
        if (V[1] < 0.5) V[1] = 0;
        const f = Math.exp(-(o === 4 ? 0.35 : 1.1) * dt * 3);
        V[0] *= f;
        V[2] *= f;
      }
      const e = (B[0] / (STD.ix + 1)) ** 2 + (B[2] / (STD.iz + 1)) ** 2;
      if (e > 1 && B[1] < 1.2) {
        V[0] *= -0.2;
        V[2] *= -0.2;
      }
    }
    if (P && o !== 'W') {
      /* the two nearest go after it */ if (!M.fx && M.u > 0.18) {
        const tx = B[0] + V[0] * 0.9,
          tz = B[2] + V[2] * 0.9;
        M.fx = [...P.keys()]
          .slice(1, 11)
          .map(i => [hyp(P[i].x - STD.x - tx, P[i].z - STD.z - tz), i])
          .sort((a, b) => a[0] - b[0])
          .slice(0, 2)
          .map(q => q[1]);
        if (M.fx[0] === 1 && P[1].st === 'cower') P[1].st = 'idle';
      }
      if (M.fx)
        for (const i of M.fx) {
          const lx = B[0] + V[0] * 0.35,
            lz = B[2] + V[2] * 0.35,
            k = Math.min(1, 1 / Math.sqrt((lx / (STD.ix - 4)) ** 2 + (lz / (STD.iz - 4)) ** 2 + 1e-6));
          if (sdGo(P[i], lx * k, lz * k, 6.4, dt, B[0], B[2]) && o < 3 && B[1] < 1 && !M.held) {
            M.held = 1;
            M.hx = [P[i].x - STD.x, P[i].z - STD.z];
          }
        }
      if (o === 1 || o === 2) {
        const n = o * 18.3,
          s = Math.min(n, M.u * 6.2),
          one = s % 36.6,
          q = one < 18.3 ? one : 36.6 - one,
          z0 = 8.9 - q;
        sdGo(P[11], 1.0, z0 * d, 7, dt, 0, -20 * d);
        sdGo(P[12], -1.2, (-9.3 + q) * d, 7, dt, 0, 20 * d);
      } else if (M.u > 0.5 && P[11].st === 'swing') P[11].st = 'batidle';
    }
    if (M.held && M.hx) {
      /* thrown back in an arc */ M.h = (M.h || 0) + dt;
      const u = sat((M.h - 0.35) / 1.1);
      B[0] = lerp(M.hx[0], 0, u);
      B[2] = lerp(M.hx[1], -9 * d, u);
      B[1] = 1.4 + 5.5 * Math.sin(u * PI);
    }
    if ((M.show -= dt) < 0 && !M.done) {
      M.done = 1;
      const w = M.bat;
      sdCount(M, o);
      sdScore();
      if (M.bat !== w) {
        sdMenOff('men');
      }
    }
    if (M.t < 0) {
      if (!M.done) {
        sdCount(M, o);
        sdScore();
      }
      M.ph = 'set';
      M.t = 1.5;
      M.held = 0;
      M.h = 0;
      M.hx = null;
      if (P) for (let i = 0; i < 13; i++) if (P[i].st === 'cheer' || P[i].st === 'cower') P[i].st = 'idle';
    }
  }
}
/* ---------- by day: a mower that draws the stripes, a man behind the heavy roller, brooms between the seats ---------- */
function sdDayGang() {
  const L = (SDL.day = []),
    mk = (x, z, y, yaw, role, st) => {
      const p = extra(STD.x + x, STD.z + z, yaw, { role, st, stay: 1 });
      p.y = y + CURB;
      p.st = st;
      L.push(p);
      return p;
    };
  const a = mk(0, 0, 0.55, 0, 'labour', 'sit');
  a.job2 = 'mow';
  const b = mk(0, 6, 0.04, 0, 'labour', 'push');
  b.job2 = 'roll';
  for (const [k, r] of [
    [24.2, 6],
    [15.3, 9],
    [3.4, 4],
  ]) {
    const d = SD_.low.d + (r + 0.22) * SD_.low.dd,
      q = sdP(k, d),
      p = mk(q[0], q[1], SD_.low.y + r * SD_.low.dy, Math.atan2(q[2], q[3]) + PI / 2, 'sweeper', 'broom');
    p.job2 = 'sweep';
    p.k0 = k;
    p.r0 = r;
  }
  {
    const p = mk(-4.6, 10, 0.04, 2.4, 'uncle', 'idle');
    p.job2 = 'boss';
  }
  if (SDL.mow) return;
  const at = g => new THREE.Mesh(g.geo(), MAT.kit);
  {
    /* a small red tractor with a cylinder of blades in front */ const g = new GB(3000);
    g.mat(K.paint, 0xb3261e, 0.4, 0.2);
    g.box(-0.42, 0.42, -0.2, 0.42, 0.86, 1.0);
    g.box(-0.46, 0.36, -1.0, 0.46, 0.52, -0.2);
    g.mat(K.rubber, 0x1c1b1a, 0.8);
    for (const [x, z, r] of [
      [0.55, -0.62, 0.38],
      [-0.55, -0.62, 0.38],
      [0.48, 0.72, 0.24],
      [-0.48, 0.72, 0.24],
    ]) {
      g.push();
      g.mtx(new M4().makeRotationZ(PI / 2).setPosition(x + 0.1, r, z));
      g.lathe(
        0,
        0,
        [
          [0.02, 0],
          [r, 0.02],
          [r, 0.18],
          [0.02, 0.2],
        ],
        14,
      );
      g.mtx(null);
      g.pop();
    }
    g.mat(K.metal, 0x3a4246, 0.5, 0.5);
    g.tube(
      [
        [0, 0.86, 0.55],
        [0, 1.12, 0.28],
      ],
      0.025,
      5,
    );
    {
      const C = [];
      for (let i = 0; i <= 14; i++) {
        const t = (i / 14) * TAU;
        C.push([Math.cos(t) * 0.17, 1.12 + Math.sin(t) * 0.06, 0.28 + Math.sin(t) * 0.15]);
      }
      g.tube(C, 0.014, 4);
    }
    g.mat(K.leather, 0x2a2624, 0.6);
    g.box(-0.24, 0.52, -0.78, 0.24, 0.62, -0.34, 'd');
    g.box(-0.24, 0.62, -0.86, 0.24, 0.98, -0.76, 'd');
    g.mat(K.paint, 0x1d6b46, 0.4, 0.2);
    g.box(-1.1, 0.16, 1.15, 1.1, 0.46, 1.65);
    g.mat(K.metal, 0xb9bec2, 0.35, 0.8);
    g.push();
    g.mtx(new M4().makeRotationZ(PI / 2).setPosition(1.05, 0.17, 1.85));
    g.lathe(
      0,
      0,
      [
        [0.02, 0],
        [0.15, 0],
        [0.15, 2.1],
        [0.02, 2.1],
      ],
      12,
    );
    g.mtx(null);
    g.pop();
    const m = (SDL.mow = at(g));
    m.castShadow = m.receiveShadow = true;
    m.userData.lm = 'mower';
    scene.add(m);
  }
  {
    const g = new GB(800);
    g.mat(K.metal, 0x8a3b24, 0.7, 0.4);
    g.push();
    g.mtx(new M4().makeRotationZ(PI / 2).setPosition(0.75, 0.48, 0));
    g.lathe(
      0,
      0,
      [
        [0.02, 0],
        [0.48, 0],
        [0.48, 1.5],
        [0.02, 1.5],
      ],
      20,
    );
    g.mtx(null);
    g.pop();
    g.mat(K.metal, 0x3a4246, 0.5, 0.5);
    g.tube(
      [
        [-0.82, 0.48, 0],
        [-0.8, 0.98, 1.35],
        [0.8, 0.98, 1.35],
        [0.82, 0.48, 0],
      ],
      0.035,
      6,
    );
    const m = (SDL.roll = at(g));
    m.castShadow = m.receiveShadow = true;
    m.userData.lm = 'roller';
    scene.add(m);
  }
}
/* the mower goes up one stripe and down the next; the roller up and down the pitch */
function sdDayStep(dt) {
  SDL.dt = (SDL.dt || 0) + dt;
  const w = 5.6,
    e = i => (STD.iz - 4) * Math.sqrt(Math.max(0.05, 1 - (((i + 0.5) * w) / (STD.ix - 1)) ** 2));
  for (const p of SDL.day) {
    if (p.st === 'down') continue;
    if (p.job2 === 'mow') {
      const M = SDL.mw || (SDL.mw = { i: -7, z: 0, d: 1, yaw: 0, turn: 0 });
      let x = (M.i + 0.5) * w;
      if (M.turn > 0) {
        M.turn -= dt / 3.4;
        const u = 1 - sat(M.turn);
        x = lerp(x, x + w, u);
        M.zz = M.z + M.d * Math.sin(u * PI) * 2.8;
        M.yaw = (M.d > 0 ? 0 : PI) + (M.d > 0 ? 1 : -1) * u * PI;
        if (M.turn <= 0) {
          M.i = M.i >= 6 ? -7 : M.i + 1;
          M.d *= -1;
          M.yaw = M.d > 0 ? 0 : PI;
        }
      } else {
        M.z += M.d * 1.9 * dt;
        M.zz = M.z;
        if (Math.abs(M.i + 0.5) < 1.6 && Math.abs(M.z) < 14) {
          M.i = M.i < 0 ? 2 : -7;
          M.z = -M.d * e(M.i);
        }
        if (M.z * M.d > e(M.i)) M.turn = 1;
      }
      const X = STD.x + x,
        Z = STD.z + M.zz,
        s = Math.sin(M.yaw),
        c = Math.cos(M.yaw);
      SDL.mow.position.set(X, CURB + 0.03, Z);
      SDL.mow.rotation.y = M.yaw;
      p.x = X - s * 0.52;
      p.z = Z - c * 0.52;
      p.y = CURB + 0.2;
      p.yaw = M.yaw;
    } else if (p.job2 === 'roll') {
      const u = ((SDL.dt * 0.42) / 19) % 2,
        f = u < 1 ? u : 2 - u,
        dir = u < 1 ? 1 : -1,
        z = lerp(-9, 9, f) + 0,
        X = STD.x + 3.5,
        Z = STD.z + z;
      SDL.roll.position.set(X, CURB + 0.045, Z);
      SDL.roll.rotation.y = dir > 0 ? PI : 0;
      p.x = X;
      p.z = Z - dir * 1.75;
      p.yaw = dir > 0 ? 0 : PI;
      p.sp = 0.42;
      p.st = 'push';
    } else if (p.job2 === 'sweep') {
      const k = p.k0 + 0.35 * Math.sin(SDL.dt * 0.02 + p.r0),
        d = SD_.low.d + (p.r0 + 0.24) * SD_.low.dd,
        q = sdP(k, d);
      p.x = STD.x + q[0];
      p.z = STD.z + q[1];
      p.yaw = Math.atan2(q[2], q[3]) + (Math.cos(SDL.dt * 0.02 + p.r0) > 0 ? PI / 2 : -PI / 2);
    }
  }
}
/* ---------- real seats round the camera ---------- */
function sdNearSeats(force) {
  const N = SDL.near,
    x = camera.position.x - STD.x,
    y = camera.position.y - CURB,
    z = camera.position.z - STD.z;
  if (!N) return;
  if (!force && hyp(x - SDL.nx, z - SDL.nz) < 1.6) return;
  SDL.nx = x;
  SDL.nz = z;
  const R = 22;
  for (const m of N) m.count = 0;
  const k = sdKat(x, z),
    d = sdDat(x, z, k);
  if (d < -24 || d > 30 || y > 40) {
    SDF.uR.value = 0;
    for (const m of N) m.visible = false;
    return;
  }
  SDF.uR.value = R + 1.5;
  for (const [a, b, dd, Y, n, r] of SDF.rows) {
    const m = (a + b) / 2,
      dk = Math.abs(((((m - k) % 28) + 42) % 28) - 14);
    if (dk > 1.9 || Math.abs(dd - d) > R + 3) continue;
    for (let i = 0; i < n; i++) {
      const kk = lerp(a, b, (i + 0.5) / n),
        q = sdP(kk, dd),
        ex = q[0] - x,
        ez = q[1] - z,
        ey = Y - CURB - y;
      if (ex * ex + ez * ez + ey * ey > (R + 2.4) * (R + 2.4)) continue;
      const c = sdSeat(lerp(a, b, Math.round(((i + 0.5) / n) * 4) / 4), r),
        mm = N[SDCOL.indexOf(c)] || N[0];
      if (mm.count >= mm.max_) continue;
      _eu.set(0, Math.atan2(-q[2], -q[3]), 0, 'YXZ');
      mm.setMatrixAt(mm.count++, _m4.compose(_ps.set(STD.x + q[0], Y, STD.z + q[1]), _qt.setFromEuler(_eu), _sc.set(1, 1, 1)));
    }
  }
  for (const m of N) {
    m.visible = m.count > 0;
    m.instanceMatrix.needsUpdate = true;
  }
}
/* ---------- what you can do here ---------- */
const SDSEAT = [
  [1.2, 7],
  [26.8, 9],
  [15.2, 8],
  [23.3, 6],
];
function sdTake() {
  const i = (rng() * SDSEAT.length) | 0,
    [k, r] = SDSEAT[i],
    L = SD_.low,
    q = sdP(k, L.d + (r + 0.2) * L.dd);
  SDL.seat = i;
  liftTo(STD.x + q[0], STD.z + q[1], L.y + r * L.dy + CURB, Math.atan2(-q[2], -q[3]));
  if (SDL.on) {
    sdNext(k, r);
    SDL.sitT = 1.75;
  }
}
/* real people in the seats round yours: two rows in front, both sides, nobody right behind you (there the camera sits) */
function sdNext(k, r) {
  sdMenOff('nb');
  {
    const q = sdP(k, SD_.low.d + (r + 0.46) * SD_.low.dd);
    sdClose(STD.x + q[0], SD_.low.y + r * SD_.low.dy + CURB + 0.95, STD.z + q[1]);
  }
  const L = SD_.low,
    N = (SDL.nb = []),
    a = sdP(k - 0.5, L.d + r * L.dd),
    b = sdP(k + 0.5, L.d + r * L.dd),
    st = 0.5 / hyp(a[0] - b[0], a[1] - b[1]),
    max = [6, 10, 15, 18][Q.level],
    who = ['student', 'uncle', 'studentF', 'kurta', 'officeF', 'man', 'student', 'modern', 'saree', 'student', 'sardar', 'uncle'];
  for (const [dr, ds] of [
    [0, -1],
    [0, 1],
    [-1, 0],
    [-1, 1],
    [-1, -1],
    [0, 2],
    [-1, -2],
    [-2, 0],
    [-1, 2],
    [0, -2],
    [-2, 1],
    [-2, -1],
    [0, 3],
    [1, 2],
    [1, -2],
    [-1, 3],
    [-2, 2],
    [-1, -3],
  ]) {
    if (N.length >= max) break;
    if (hash(dr * 7 + ds * 13 + k) < 0.12) continue;
    const q = sdP(k + ds * st, L.d + (r + dr + 0.46) * L.dd),
      p = extra(STD.x + q[0], STD.z + q[1], Math.atan2(-q[2], -q[3]), { role: who[N.length % who.length], st: 'sit', stay: 1 });
    p.y = L.y + (r + dr) * L.dy + CURB - 0.04;
    p.st = 'sit';
    if (N.length % 2 === 0 && !/saree|kurta/.test(who[N.length % who.length])) p.o.shirt = srgb(TEAMS[0][3]);
    N.push(p);
  }
}
function sdSit() {
  const [k, r] = SDSEAT[SDL.seat],
    L = SD_.low,
    q = sdP(k, L.d + (r + 0.46) * L.dd),
    y = L.y + r * L.dy + CURB,
    a = Math.atan2(-q[2], -q[3]),
    x = STD.x + q[0],
    z = STD.z + q[1];
  HOME.seat = { at: [PL.x, PL.z, PL.y], t: 0, h: null, o: {} };
  LIFE.pose = { st: 'sit', p: [x, y - 0.04, z, a] };
  PL.person.clip = undefined;
  SDL.view = { p: [x - Math.sin(a) * 0.98, y + 1.74, z - Math.cos(a) * 0.98], l: null, a: 0, b: 0, still: 9 };
  UI.toast('Move to get up');
}
/* the view from the seat: over his head on to the pitch, and after the ball when it flies. Mouse or right stick look round */
{
  const uc = updateCamera;
  updateCamera = function (dt) {
    const V = SDL.view;
    if (!V) {
      uc(dt);
      return;
    }
    if (PANEL.on || !HOME.seat || !LIFE.pose || PL.on) {
      SDL.view = null;
      CAM.snap = true;
      uc(dt);
      return;
    }
    const M = SDL.M,
      B = M && M.B,
      hit = M && M.ph === 'play' && M.o !== 'W',
      t = [STD.x + (hit ? B[0] : 0), CURB + (hit ? Math.max(1, B[1]) : 1), STD.z + (hit ? B[2] : 0)];
    if (!V.l) V.l = t;
    for (let i = 0; i < 3; i++) V.l[i] = damp(V.l[i], t[i], hit ? 3.4 : 1.5, dt);
    const s = 0.0022 * (GAME.sens || 1);
    V.still = Math.abs(MOUSE.dx) + Math.abs(MOUSE.dy) > 0.5 ? 0 : V.still + dt;
    V.a = clamp(V.a - MOUSE.dx * s, -2.2, 2.2);
    V.b = clamp(V.b - MOUSE.dy * s, -0.7, 0.8);
    MOUSE.dx = MOUSE.dy = 0;
    if (V.still > 3.5) {
      V.a = damp(V.a, 0, 1.3, dt);
      V.b = damp(V.b, 0, 1.3, dt);
    }
    const p = V.p,
      dx = V.l[0] - p[0],
      dy = V.l[1] - p[1],
      dz = V.l[2] - p[2],
      y = Math.atan2(dx, dz) + V.a,
      e = clamp(Math.atan2(dy, hyp(dx, dz)) + V.b, -1.3, 1.3);
    camera.position.set(p[0], p[1], p[2]);
    camera.lookAt(p[0] + Math.sin(y) * Math.cos(e), p[1] + Math.sin(e), p[2] + Math.cos(y) * Math.cos(e));
    if (Math.abs(camera.fov - 48) > 0.1) {
      camera.fov = CAM.fov = 48;
      camera.updateProjectionMatrix();
    }
    CAM.yaw = y;
    CAM.snap = true;
  };
}
ACT1.push(() => {
  const x = PL.x - STD.x,
    z = PL.z - STD.z;
  if (Math.abs(x) > 96 || Math.abs(z) > 112) return;
  const k = sdKat(x, z),
    d = sdDat(x, z, k),
    y = PL.y - CURB,
    near = (a, w) => Math.abs(((((k - a) % 28) + 42) % 28) - 14) < w,
    m = SDL.on || sdMatchHour();
  if (y < 1 && d > 26 && d < 31 && (near(1, 0.36) || near(27, 0.36))) {
    if (!m)
      return {
        txt: 'No match just now. The ground is open: walk in',
        fn: () => UI.toast('Through the south gate, along the walk under the stands, then the tunnel'),
      };
    if (SDL.ticket !== sdDay())
      return {
        txt: 'Buy a ticket  ·  ₹120',
        fn: () => {
          if (PL.money < 120) {
            UI.toast('₹120 a seat. Drive a fare first');
            return;
          }
          PL.money -= 120;
          SDL.ticket = sdDay();
          SND.jingle('money');
          UI.toast('Lower stand. The gate is on your side of the arch');
        },
      };
    return;
  }
  if (!m) {
    if (y > 5 && d > 13 && d < 16.4)
      return {
        txt: 'Back down to the walk',
        fn: () => {
          const q = sdP(k, 17.6);
          liftTo(STD.x + q[0], STD.z + q[1], CURB, Math.atan2(q[2], q[3]));
        },
      };
    if (
      y < 1 &&
      d > 15.2 &&
      d < 25.5 &&
      SD_.tun.some(t => near(t, 0.3)) === false &&
      SDS.length &&
      near(Math.round(k), 0.2) &&
      Math.round(k) % 3 === 0
    )
      return { txt: 'Stairs up to the seats', fn: sdTake };
    return;
  }
  if (y < 1 && d > 15.2 && d < 25.5 && SD_.tun.some(t => near(t, 0.3))) return { txt: 'Go to your seat', fn: sdTake };
  if (y > 1.2 && d < 16.4 && d > 2.4)
    return {
      txt: 'Leave the stand',
      fn: () => {
        const q = sdP(0, 32);
        liftTo(STD.x + q[0], STD.z + q[1], CURB, Math.atan2(q[2], q[3]));
      },
    };
});
/* the turnstiles let nobody through without a ticket while there is a match, and the tunnels are shut to the grass */
function sdDoors() {
  const m = SDL.on,
    S =
      SDL.gates ||
      (SDL.gates = [
        ...SD_.tun.map(t => {
          const q = sdP(t, 2.1);
          return bodySolid(STD.x + q[0], STD.z + q[1], 3.4, 0.12, Math.atan2(q[2], q[3]), -9);
        }),
        (() => {
          const q = sdP(0, 26.5);
          return bodySolid(STD.x + q[0], STD.z + q[1], 5.2, 0.5, 0, -9);
        })(),
      ]);
  S.forEach((i, n) => {
    SOLID.h[i] = m && (n < S.length - 1 || SDL.ticket !== sdDay()) ? 2.4 : -9;
  });
  if (SDL.tg) SDL.tg.visible = m;
}
/* ---------- every step, every frame ---------- */
HOOK.sim.push(dt => {
  const S = SDL;
  if (!STD.far.length) return;
  const d = hyp(PL.x - STD.x, PL.z - STD.z);
  if ((S.t -= dt) < 0) {
    S.t = 0.5;
    const m = sdMatchHour() && d < 700;
    if (m && !S.on) sdBegin();
    if (!m && S.on && !sdMatchHour()) {
      S.on = false;
      S.M = null;
      sdMenOff('men');
      sdScore();
    }
    sdDoors();
    const h = hourNow(),
      day = h > 6.4 && h < 17.8 && WX.rain < 0.3 && !S.on;
    if (S.on && !S.men && d < 128 && !GAME.war) sdMen();
    if (S.men && d > 170) sdMenOff('men');
    {
      const e = hyp(PL.x - STD.x, PL.z - STD.z - 104);
      if (S.on && !S.fans && e < 95 && !GAME.war) sdFans();
      if (S.fans && (!S.on || e > 135)) sdMenOff('fans');
    }
    if (day && !S.day && d < 135) sdDayGang();
    if (S.day && (!day || d > 180)) sdMenOff('day');
    if (S.mow) S.mow.visible = S.roll.visible = !!S.day;
    /* the sound of the house: a murmur, near and far */ if (SND.ok && SND.bed && SND.hear) {
      if (!S.bed) S.bed = SND.bed('crowd_market');
      const H = SND.hear(STD.x, STD.z, 60, 620, 8);
      S.bed.set(S.on ? H.g * (0.34 + 0.5 * S.cheer) : 0, H.pan, Math.min(H.lp, 2600), 0.6, 0.84);
    }
  }
  if (S.sitT > 0 && (S.sitT -= dt) <= 0 && S.on && !PL.on && PL.y > 1.2) sdSit();
  if (S.nb) {
    S.uMe.value.set(...(p => [p[0], p[1] + 0.95, p[2]])(LIFE.pose ? LIFE.pose.p : [PL.x, PL.y, PL.z]), 2.05);
    S.uMe2.value.copy(S.uMe.value);
    if (S.close && S.close.visible) S.uMe.value.w = S.rc;
    const up = S.cheer > 0.5;
    S.nb.forEach((p, i) => {
      if (p.st === 'down') return;
      const w = up && hash(i * 3.7 + (S.M ? S.M.balls : 0)) < S.cheer ? 'cheer' : 'sit';
      if (p.st !== w) {
        p.st = w;
        p.at = 0;
      }
    });
    if ((PL.y < 1 && !GAME.fade) || (!S.on && S.uF.value < 0.3)) {
      sdMenOff('nb');
      S.uMe.value.w = 0;
      if (S.close) S.close.visible = false;
    }
  }
  if (S.day) sdDayStep(dt);
  if (S.on && S.M) sdBall(Math.min(dt, 0.05));
  S.cheer = Math.max(S.on ? 0.06 : 0, S.cheer * Math.exp(-dt * 0.42));
});
HOOK.draw.push(dt => {
  if (!STD.far.length) return;
  const S = SDL,
    x = camera.position.x - STD.x,
    z = camera.position.z - STD.z,
    d = hyp(x, z),
    on = d < (SDF.on ? SDF.R1 : SDF.R0 + 20);
  if (!SDF.done && d < SDF.R0 + 60 && S.ready) {
    if (!SDF.gen) SDF.gen = sdFine(sdAdd);
    const t0 = performance.now();
    do {
      if (SDF.gen.next().done) {
        SDF.done = true;
        SDF.gen = null;
        S.make = sdSeatPeople();
        break;
      }
    } while (performance.now() - t0 < 2.2);
  } else if (S.make) {
    if (S.make.next().done) S.make = null;
  }
  if (SDF.done && !S.near) {
    S.near = SDCOL.map(c => {
      const n = 520,
        m = new THREE.InstancedMesh(sdSeatGeo(c).geo(), MAT.kit, n);
      m.max_ = n;
      m.count = 0;
      m.castShadow = m.receiveShadow = true;
      m.frustumCulled = false;
      m.userData.lm = 'near seats';
      scene.add(m);
      return m;
    });
    S.nx = 1e9;
  }
  if (on !== SDF.on) {
    SDF.on = on;
    for (const m of SDF.m) m.visible = on;
  }
  STD.slope.visible = !(on && SDF.done);
  if (on && SDF.done) sdNearSeats();
  else if (S.near) for (const m of S.near) m.visible = false;
  if (S.scr) S.scr.m.visible = d < 460;
  /* lights: on from dusk until the last people have gone home */ const h = hourNow(),
    lit = GU.uLampK.value > 0.25 && h > 15 && h < 23.4;
  if (lit !== S.lit) {
    S.lit = lit;
    STD.lampOn.visible = lit;
    STD.lampOff.visible = !lit;
    if (S.glow) S.glow.mesh.visible = lit;
  }
  /* the house */ if (S.crowd) {
    const fill = S.on ? 1 : 0;
    S.uF.value = damp(S.uF.value, fill, 0.25, dt);
    if (!S.on && S.uF.value < 0.02) S.uF.value = 0;
    const show = d < 420 && S.uF.value > 0.01;
    S.uC.value = damp(S.uC.value, S.cheer, 5, dt);
    for (const c of S.crowd) {
      const e = hyp(c.x - camera.position.x, c.z - camera.position.z);
      c.hi.visible = show && e < 46;
      c.lo.visible = show && e >= 46;
    }
    /* now and then a wave runs round, when nothing much happens */ if (S.on) {
      S.waveT -= dt;
      if (S.uW.value > -50) {
        S.uW.value += dt * 1.9;
        if (S.uW.value > 34.5) {
          S.uW.value = -99;
          S.waveT = 45 + rng() * 70;
        }
      } else if (S.waveT < 0 && S.cheer < 0.3) S.uW.value = 7.5;
    } else S.uW.value = -99;
  }
  if (S.ball) {
    const b = S.on && S.M && d < 210;
    S.ball.visible = !!b;
    if (b) {
      const B = S.M.B,
        X = STD.x + B[0],
        Z = STD.z + B[2],
        e = hyp(X - camera.position.x, Z - camera.position.z);
      S.ball.position.set(X, CURB + B[1], Z);
      S.ball.scale.setScalar(clamp(e / 13, 1, 5));
    }
  }
});
HOOK.load.push(async () => {
  if (!STD.far.length) return;
  if (!SDF.sign) sdSigns();
  sdScreenMade();
  {
    const g = new GB(200);
    g.mat(K.plain, 0xfbfaf4, 0.4, 0, 0.1);
    g.ball(0, 0, 0, 0.037, 0.037, 10, 6, null, -0.999);
    const m = (SDL.ball = new THREE.Mesh(g.geo(), MAT.kit));
    m.castShadow = true;
    m.visible = false;
    m.userData.lm = 'ball';
    scene.add(m);
  }
  {
    /* halos of the lamps */ const G = (SDL.glow = new Glows(48, { min: 0.0016 }));
    for (const h of STD.heads) G.add(h[0], h[1], h[2], 6.4, 0.95, 1.05, 1.2);
    for (const [k0, k1] of SDS)
      for (let k = k0 + 0.5; k < k1; k++) {
        const q = sdRib(k, 0.82);
        G.add(STD.x + q[0], q[1] - 1.5 + CURB, STD.z + q[2], 1.3, 0.8, 0.9, 1.0);
      }
    G.commit();
    G.mesh.visible = false;
    scene.add(G.mesh);
  }
  /* one seat and one row of people out of sight, so that the graphics programs for them are made behind the loading picture (19x) and not when the ground comes into view */ {
    const g = new THREE.BufferGeometry(),
      n = 3;
    for (const [k, w] of [
      ['position', 3],
      ['normal', 3],
      ['uv', 2],
      ['aC', 3],
    ])
      g.setAttribute(k, new THREE.Float32BufferAttribute(new Float32Array(n * w), w));
    g.setIndex([0, 1, 2]);
    const a = new THREE.Mesh(g, sdSeatMat()),
      h = sdPeopleGeo(false);
    h.setAttribute('iS', new THREE.InstancedBufferAttribute(new Float32Array(3), 3));
    const b = new THREE.InstancedMesh(h, sdCrowdMat(), 1);
    sdCloseMesh();
    for (const m of [a, b]) {
      m.visible = false;
      m.receiveShadow = true;
      m.position.set(STD.x, -40, STD.z);
      m.userData.lm = 'made ready';
      scene.add(m);
    }
  }
  /* steel gates at the mouths of the tunnels, shut during a match */ {
    const g = new GB(3000).at(STD.x, CURB, STD.z, 0);
    for (const t of SD_.tun) {
      sdAt(g, t);
      g.mat(K.metal, 0xdfe6e8, 0.4, 0.35);
      for (const y of [0.12, 1.2, 2.2])
        g.tube(
          [
            [-3.2, y, 2.1],
            [3.2, y, 2.1],
          ],
          0.03,
          5,
        );
      for (let i = 0; i <= 26; i++)
        g.tube(
          [
            [-3.2 + i * 0.246, 0.1, 2.1],
            [-3.2 + i * 0.246, 2.25, 2.1],
          ],
          0.014,
          4,
        );
      g.pop();
    }
    const m = (SDL.tg = new THREE.Mesh(g.geo(), MAT.kit));
    m.castShadow = m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    m.visible = false;
    m.userData.lm = 'tunnel gates';
    scene.add(m);
  }
  /* the old patch of grass becomes the real pitch: batsman at the southern crease */ if (typeof PITCH !== 'undefined' && PITCH[1]) {
    PITCH[1][0] = STD.x;
    PITCH[1][1] = STD.z + 8.96;
    PITCH[1][2] = PI;
  }
  for (const q of SIGHTL)
    if (q[0] === 'wankhede') {
      q[1] = 'Lehar Stadium';
      q[2] = 'लहर स्टेडियम';
    }
  if (typeof SIGHTS !== 'undefined')
    for (const q of SIGHTS)
      if (q[0] === 'Wankhede') {
        q[0] = 'Lehar Stadium';
        q[1] = 24;
        q[2] = -212;
        q[3] = 'When somebody hits a six in here, they hear it in Colaba. The trains slow down to look.';
      }
  SDL.ready = true;
  if (typeof WORDS_ !== 'undefined')
    for (const l of `When somebody hits a six in here, they hear it in Colaba. The trains slow down to look.|यहाँ छक्का लगे तो कोलाबा तक सुनाई देता है। ट्रेनें देखने के लिए धीमी हो जाती हैं।|इथे षटकार बसला की कुलाब्यापर्यंत ऐकू येतो. गाड्या बघायला हळू होतात.
Buy a ticket  ·  ₹120|टिकट ख़रीदें  ·  ₹120|तिकीट घ्या  ·  ₹120
Go to your seat|अपनी सीट पर जाएँ|आपल्या जागेवर जा
Leave the stand|स्टैंड से बाहर|स्टँडबाहेर पडा
Stairs up to the seats|सीढ़ियाँ: ऊपर सीटों तक|पायऱ्या: वर आसनांकडे
Back down to the walk|नीचे गलियारे में|खाली मार्गिकेत
No match just now. The ground is open: walk in|अभी मैच नहीं है। मैदान खुला है, अंदर आइए|आत्ता सामना नाही. मैदान खुलं आहे, आत या
Through the south gate, along the walk under the stands, then the tunnel|दक्षिण गेट से, स्टैंड के नीचे के गलियारे से, फिर सुरंग|दक्षिण दरवाजातून, स्टँडखालच्या मार्गिकेने, मग बोगदा
₹120 a seat. Drive a fare first|एक सीट ₹120 की है। पहले एक सवारी कीजिए|एक जागा ₹120. आधी एक भाडं करा
Lower stand. The gate is on your side of the arch|निचला स्टैंड। गेट मेहराब की इसी ओर है|खालचा स्टँड. दरवाजा कमानीच्या याच बाजूला आहे`.split('\n')) {
      const q = l.split('|');
      WORDS_[q[0]] = [q[1], q[2]];
    }
});
