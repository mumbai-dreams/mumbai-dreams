/* ============================================================
   09f  LEHAR STADIUM, the wave: a cricket ground between Marine Drive and the western line. An invented ground with an invented name.
        A ring of steel ribs, each bent like a breaking wave, carries sails of white cloth over the stands; coloured seats run round the bowl in
        waves; on the railway side the ring is open, so that the trains look in and the players see them pass.
        This file: the plan, the outlines and everything that is seen from afar. 09g: rows, seats, rails, boards. 16j: the match, the crowd, the
        groundsmen.
        Own frame: origin in the middle of the pitch, x to the east, z to the south. k = way round in bays (0 south, 7 east, 14 north, 21 west; whole
        numbers are the middles, ribs stand on the halves), d = metres outwards from the inner oval
   ============================================================ */
const STD = { x: 84, z: -431, ix: 56, iz: 70, n: 28, far: [], near: [], lampOn: null, lampOff: null };
LMK.wankhede = { x: STD.x, z: STD.z, r: 106 };
/* the way in from D Road: one house goes, and what the old plan put on the lawn */
clearPlot(24, -223, 0, -13, -14, 13, 14, 0.2);
clearPlot(STD.x, STD.z, 0, -92, -106, 92, 184, 0);
/* equal steps round the oval, measured in the middle of the lower stand */
const SDT = (() => {
  const N = 1680,
    S = [0],
    P = t => {
      const a = Math.sin(t) / STD.ix,
        b = Math.cos(t) / STD.iz,
        l = hyp(a, b);
      return [Math.sin(t) * STD.ix + (a / l) * 12, Math.cos(t) * STD.iz + (b / l) * 12];
    };
  let p = P(0);
  for (let i = 1; i <= N; i++) {
    const q = P((i / N) * TAU);
    S.push(S[i - 1] + hyp(q[0] - p[0], q[1] - p[1]));
    p = q;
  }
  const T = [],
    M = STD.n * 16;
  let j = 0;
  for (let i = 0; i <= M; i++) {
    const w = (S[N] * i) / M;
    while (j < N - 1 && S[j + 1] < w) j++;
    T.push(((j + (w - S[j]) / (S[j + 1] - S[j])) / N) * TAU);
  }
  STD.per = S[N];
  return T;
})();
const sdT = k => {
  k = (((k % 28) + 28) % 28) * 16;
  const i = Math.min(447, Math.floor(k));
  return lerp(SDT[i], SDT[i + 1], k - i);
};
const sdP = (k, d) => {
  const t = sdT(k),
    a = Math.sin(t) / STD.ix,
    b = Math.cos(t) / STD.iz,
    l = hyp(a, b),
    nx = a / l,
    nz = b / l;
  return [Math.sin(t) * STD.ix + nx * d, Math.cos(t) * STD.iz + nz * d, nx, nz, 0];
};
/* a stretch of the ring for twBand: m steps to a bay */
function sdRun(k0, k1, m = 4) {
  const n = Math.max(1, Math.round((k1 - k0) * m)),
    R = [];
  for (let i = 0; i <= n; i++) {
    const q = sdP(lerp(k0, k1, i / n), 0);
    const p = R[R.length - 1];
    q[4] = p ? p[4] + hyp(q[0] - p[0], q[1] - p[1]) * 1.2 : 0;
    R.push(q);
  }
  return R;
}
/* the plan */
const SD_ = {
  gap: [5.5, 8.5],
  pav: [19.5, 22.5],
  tun: [2, 12, 16, 26],
  tw: 0.19,
  low: { d: 2.4, y: 1.05, n: 14, dd: 0.8, dy: 0.36 },
  up: { d: 12.2, y: 10.2, n: 17, dd: 0.84, dy: 0.56 },
  con: 6.09,
  /* one rib from its foot to the curl of the wave: d, y, half width */
  rib: [
    [27.2, 0, 0.62],
    [27.6, 6, 0.58],
    [28.5, 13, 0.54],
    [28.9, 18.4, 0.5],
    [27.9, 23.0, 0.46],
    [24.7, 26.3, 0.42],
    [19.5, 28.4, 0.38],
    [13.5, 29.5, 0.33],
    [8.0, 29.4, 0.28],
    [4.5, 28.3, 0.23],
    [2.7, 26.5, 0.18],
    [3.1, 24.9, 0.11],
  ],
};
SD_.low.d1 = SD_.low.d + SD_.low.n * SD_.low.dd;
SD_.low.y1 = SD_.low.y + SD_.low.n * SD_.low.dy;
SD_.up.d1 = SD_.up.d + SD_.up.n * SD_.up.dd;
SD_.up.y1 = SD_.up.y + SD_.up.n * SD_.up.dy;
/* the roof stands highest over the pavilion and comes down towards the railway */
const sdH = k => 1 + 0.075 * -Math.sin(sdT(k)),
  sdY = (k, y) => y + (sdH(k) - 1) * 30 * smooth(12, 26, y);
/* place on the line of a rib, t = 0..1 from foot to tip */
function sdRib(k, t) {
  const L = SD_.rib,
    m = sat(t) * (L.length - 1),
    i = Math.min(L.length - 2, Math.floor(m)),
    f = m - i,
    a = L[Math.max(0, i - 1)],
    b = L[i],
    c = L[i + 1],
    d = L[Math.min(L.length - 1, i + 2)],
    q = n =>
      0.5 *
      (2 * b[n] + (c[n] - a[n]) * f + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * f * f + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * f * f * f),
    y = q(1),
    p = sdP(k, q(0));
  return [p[0], sdY(k, y), p[1], p[2], p[3], q(2), q(0)];
}
/* seats: three sea colours, sand and foam, in waves round the bowl. r = row 0..30 counted through both stands */
const SDCOL = [0x0b3f63, 0x14789a, 0x3cb7b4, 0xf2ead8, 0xf09a3a].map(srgb),
  sdSeat = (k, r) => {
    const w = r + 3.4 * Math.sin(((k * TAU) / 28) * 7) + 1.8 * Math.sin(((k * TAU) / 28) * 11 + 1.3);
    return SDCOL[w < 4.5 ? 0 : w < 10 ? 1 : w < 15.5 ? 2 : w < 18.5 ? 3 : w < 22 ? 2 : w < 27.5 ? 1 : 0];
  };
/* where people can stand and sit: false in the gap, the pavilion and at the mouths of the tunnels */
const sdHas = (k, up) => {
  k = ((k % 28) + 28) % 28;
  if ((k > SD_.gap[0] - 0.02 && k < SD_.gap[1] + 0.02) || (k > SD_.pav[0] - 0.02 && k < SD_.pav[1] + 0.02)) return false;
  return up || !SD_.tun.some(t => Math.abs(k - t) < SD_.tw);
};
/* stretches of the ring that are built alike */
const SDS = [
  [8.5, 19.5],
  [22.5, 33.5],
];
/* ---------- seen from everywhere ---------- */
function sdBuildFar() {
  const g = new GB(40000),
    M = new GB(6000),
    Z0 = new GB(9000),
    G = (STD.turf = new GB(2500)),
    F = new FB(),
    S = SD_,
    U = S.up,
    Lw = S.low;
  for (const q of [g, M, Z0, G]) q.at(STD.x, CURB, STD.z, 0);
  const conc = (c = 0xd9d3c6, r = 0.55) => g.mat(K.concrete, c, r),
    steel = (c = 0xdfe6e8) => g.mat(K.plain, c, 0.38, 0.15);
  const sm = (R, o0, y0, o1, y1, back) => twBand(g, R, o0, y0, o1, y1, back),
    dull = c => [c[0] * 0.78, c[1] * 0.78, c[2] * 0.78];
  /* the ground: outfield in mown squares, warning track, paving round the ring */
  sdField(g);
  for (const [k0, k1] of SDS) {
    const R = sdRun(k0, k1, 3),
      n = R.length - 1;
    /* both stands as slopes of seats, a colour for every third of a bay; the rows themselves come when you are near */
    for (const [Z, r0, b] of [
      [Lw, 0, 5],
      [U, 14, 6],
    ])
      for (let q = 0; q < b; q++) {
        const a0 = q / b,
          a1 = (q + 1) / b,
          d0 = lerp(Z.d + 0.5, Z.d1, a0),
          d1 = lerp(Z.d + 0.5, Z.d1, a1),
          y0 = lerp(Z.y + 0.3, Z.y1 + 0.1, a0),
          y1 = lerp(Z.y + 0.3, Z.y1 + 0.1, a1);
        for (let i = 0; i < n; i++) {
          const k = lerp(k0, k1, (i + 0.5) / n),
            c = sdSeat(k, r0 + ((a0 + a1) / 2) * Z.n);
          if (!sdHas(k, Z === U)) {
            continue;
          }
          Z0.mat(K.plastic, dull(c), 0.6);
          twBand(Z0, R.slice(i, i + 2), d0, y0, d1, y1, true);
        }
      }
    /* the blue ribbons outside, broad ones for the distance */ for (let q = 0; q < 4; q++)
      for (let i = 0; i < n; i++) {
        const w = j => 0.75 * Math.sin((k0 + j / 3) * 1.35 + q * 0.8),
          a = R[i],
          b = R[i + 1],
          y = 7.9 + q * 2.9,
          c = [SDCOL[0], SDCOL[1], SDCOL[2], SDCOL[3]][q],
          o = 28.4;
        Z0.mat(K.plain, dull(c), 0.42, 0.15);
        Z0.quad(
          [a[0] + a[2] * o, y + w(i), a[1] + a[3] * o],
          [b[0] + b[2] * o, y + w(i + 1), b[1] + b[3] * o],
          [b[0] + b[2] * o, y + 1.9 + w(i + 1), b[1] + b[3] * o],
          [a[0] + a[2] * o, y + 1.9 + w(i), a[1] + a[3] * o],
        );
      }
    /* walls: in front of the lower stand, parapet of the upper one with a line of light, behind the boxes, soffit */
    conc(0xe6e0d2);
    sm(R, Lw.d, 0, Lw.d, Lw.y + 0.2, true);
    g.mat(K.ceramic, 0x0f5f7f, 0.3, 0, 0.05);
    sm(R, 11.9, 9.35, 11.9, 10.55, true);
    conc(0xeee8da);
    sm(R, 11.9, 10.55, 12.25, 10.55, true);
    sm(R, 12.25, 10.55, 12.25, 10.2, false);
    conc();
    sm(R, 11.9, 9.35, 16.2, 9.35, false);
    g.mat(K.concrete, 0xc9c2b4, 0.5);
    sm(R, Lw.d1, S.con, 16.2, S.con, true);
    sm(R, U.d1, U.y1, 27.4, U.y1, true);
    conc(0xd2ccbe);
    sm(R, 27.4, U.y1, 27.4, U.y1 + 1.2, true);
    /* outside: wall with openings at street level, first floor, then the ribbons of blue */
    conc(0xcfc8b8, 0.6);
    sm(R, 25.6, 0, 25.6, 5.7, false);
    conc(0xe4decf);
    sm(R, 27.0, 5.7, 27.0, 6.6, false);
    sm(R, 25.6, 5.7, 27.0, 5.7, false);
    sm(R, 27.0, 6.6, 26.2, 6.6, false);
    g.mat(K.plaster, 0xdcd5c6, 0.6, 0, 0.012);
    sm(R, 26.2, 6.6, 26.2, 19.6, false);
    conc(0xe4decf);
    sm(R, 27.4, 19.4, 27.4, U.y1 + 1.2, false);
    sm(R, 26.2, 19.4, 27.4, 19.4, false);
    /* roof sails, both sides, hanging between the ribs like cloth in the wind */ for (let b = k0; b < k1 - 0.01; b++) sdSail(M, b, 4, 5);
    /* glass of the boxes */ twFacAt(F, g, R, 16.2, S.con + 0.02, 9.33, 1, FL.glass, 3, [1, 1.02, 1.02], 131 + Math.round(k0), 0.7, true);
  }
  /* ribs, one more at each end of the gap */ for (const [k0, k1] of SDS) for (let k = k0; k <= k1 + 0.01; k++) sdRibAt(g, k, 7);
  sdPavilion(g, F);
  sdScreen(g);
  sdScreens(g);
  sdForecourt(g);
  const add = (geo, mat, n, o = {}) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = o.cast !== false;
    m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    m.userData.lm = 'stadium far ' + n;
    onceOnGPU(geo);
    scene.add(m);
    STD.far.push(m);
    return m;
  };
  add(g.geo(), MAT.kit, 'kit');
  STD.slope = add(Z0.geo(), MAT.kit, 'slopes');
  {
    const m = sdLawn();
    m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    m.userData.lm = 'stadium far lawn';
    scene.add(m);
    STD.far.push(m);
  }
  add(M.geo(), MAT.kit2, 'sails');
  add(F.geo(), MAT.fac, 'glass');
  sdMasts(add);
}
/* facade glass that looks inwards: the outline is walked the other way round */
function twFacAt(F, g, R, o, y0, y1, nf, lay, bay, tint, sd, lit, inw) {
  const Q = inw
    ? R.slice()
        .reverse()
        .map((q, i, A) => [q[0], q[1], -q[2], -q[3], A[0][4] - q[4]])
    : R;
  twFac(F, g, Q, inw ? -o : o, y0, y1, nf, lay, bay, tint, sd, lit);
}
/* the outfield: short, watered, mown both ways. Blades that lean away from you look lighter than those that lean towards you, so the stripes change as you walk round the ground, as they do on real ones */
function sdLawnMat() {
  return (
    STD.lawn ||
    (STD.lawn = patch(std({ color: 0xffffff, roughness: 0.88 }), 'sdlawn', {
      fp: 'uniform highp sampler2DArray uKitA,uKitN; float sq_(float x,float w){ return clamp((abs(fract(x*.5)*2.-1.)-.5)/max(w,1e-4)+.5,0.,1.)*2.-1.; }',
      map: `vec2 p_=vWPos.xz-vec2(${STD.x.toFixed(1)},${STD.z.toFixed(1)}),s_=p_/5.6,w_=fwidth(s_)+1e-4,e_=cameraPosition.xz-vWPos.xz,ap_=abs(p_); float d_=distance(vWPos,cameraPosition),in_=1.-smoothstep(1.03,1.07,length(p_/vec2(${STD.ix.toFixed(1)},${STD.iz.toFixed(1)}))); e_/=max(length(e_),.01);
 vec3 a_=texture(uKitA,vec3(vWPos.xz*mix(.42,.83,in_),${K.grass}.)).rgb,b_=texture(uKitA,vec3(vWPos.zx*.31+.37,${K.grass}.)).rgb; float l_=dot(a_,vec3(.3,.6,.1))/.115,m_=dot(b_,vec3(.3,.6,.1))/.115,bl_=mix(clamp(mix(l_,1.,smoothstep(6.,40.,d_)*.7),.45,1.7),clamp(m_,.6,1.5),.35);
 vec4 n_=texture2D(uNoise,vWPos.xz*.011),nb_=texture2D(uNoise,vWPos.zx*.047+.31); float st_=(sq_(s_.x,w_.x)*e_.y*.17+sq_(s_.y,w_.y)*e_.x*.10)*(1.-smoothstep(.25,1.2,max(w_.x,w_.y))); vec3 g_=mix(vec3(.058,.112,.027),vec3(.088,.130,.036),clamp(n_.r*1.3-.2,0.,1.))*bl_*(1.+st_);
 /* outside the ring nobody waters it: longer, duller, a little dry in soft patches */ vec3 r_=mix(vec3(.066,.100,.034),vec3(.135,.120,.062),smoothstep(.40,.78,n_.g*.6+nb_.r*.4))*mix(bl_,1.,.25);
 /* the square: five strips of clay side by side, four at rest under thin grass, the middle one rolled hard and pale, scuffed where batsmen stand and bowlers land */ float i_=clamp(floor(p_.x/3.5+.5),-2.,2.),ox_=abs(p_.x-i_*3.5),e1_=(1.-smoothstep(1.34,1.62,ox_+.22*(nb_.g-.5)))*(1.-smoothstep(11.1,11.8,ap_.y+.5*(nb_.r-.5))),mid_=1.-step(.5,abs(i_)),sc_=smoothstep(7.4,8.7,ap_.y)*(1.-smoothstep(10.2,11.2,ap_.y))*(1.-smoothstep(.35,1.15,ox_))*smoothstep(.30,.62,nb_.b*.5+l_*.28); vec3 c_=mix(vec3(.335,.262,.150),vec3(.385,.315,.200),n_.b)*(.90+.12*l_); c_=mix(c_,vec3(.205,.145,.085),sc_*.75);
 /* straw where bowlers run up */ float t_=(1.-smoothstep(1.1,2.6,ap_.x))*smoothstep(11.5,13.,ap_.y)*(1.-smoothstep(20.,29.,ap_.y))*smoothstep(.42,.62,n_.g+.25*l_-.2); g_=mix(g_,vec3(.20,.155,.078)*bl_,t_*.55); g_=mix(g_,c_,e1_*mix(.34+.22*nb_.g,.95,mid_)); diffuseColor.rgb=mix(r_,g_,in_);`,
      norm: 'vec3 h_=texture(uKitN,vec3(vWPos.xz*mix(.42,.83,in_),14.)).xyz*2.-1.; normal=normalize(normal+(viewMatrix*vec4(h_.x,0.,h_.y,0.)).xyz*mix(.45,.32*(1.-e1_*mid_),in_)*(1.-smoothstep(3.,22.,d_)));',
    }))
  );
}
function sdLawn() {
  const g = STD.turf;
  g.mat(K.grass, 0xffffff, 0.88);
  twCap(g, sdRun(0, 28, 3), 2.42, 0.035, true);
  STD.turf = null;
  return new THREE.Mesh(g.geo(), sdLawnMat());
}
/* the boundary: a white rope */
function sdField(g) {
  const y = 0.035;
  g.mat(K.canvas, 0xffffff, 0.6);
  {
    const P = [];
    for (let i = 0; i <= 112; i++) {
      const q = sdP(i / 4, -3.2);
      P.push([q[0], y + 0.08, q[1]]);
    }
    g.tube(P, 0.085, 4);
  }
}
/* one sail between two ribs. nu across, nv along the wave */
function sdSail(g, k, nu, nv, lift = 0.3) {
  const tint = Math.round(k * 2) % 4;
  g.mat(K.canvas, tint === 1 ? [0.8, 0.95, 0.96] : [0.98, 0.98, 0.95], 0.55, 0, 0.008);
  g.sheet(
    nu,
    nv,
    (u, v) => {
      const s = Math.sin(u * PI),
        t = lerp(0.355, 0.9 - 0.055 * s, v),
        q = sdRib(k + u, t),
        sag = (0.35 + 1.15 * Math.sin(v * PI * 0.92 + 0.1)) * s,
        a = sdRib(k + u, t - 0.02),
        b = sdRib(k + u, t + 0.02),
        dy = b[1] - a[1],
        dd = b[6] - a[6],
        l = hyp(dy, dd) || 1;
      /* outwards from the wave's hollow */ const oy = -dd / l,
        od = dy / l,
        h = lift - sag;
      return [q[0] + q[3] * od * h, q[1] + oy * h, q[2] + q[4] * od * h];
    },
    (u, v) => [u * 17, v * 34],
  );
}
/* a rib: a steel horn, broad at the foot, thin at the tip */
function sdRibAt(g, k, n) {
  g.mat(K.plain, 0xe6ecee, 0.34, 0.1);
  const P = [];
  for (let i = 0; i <= n * 2; i++) P.push(sdRib(k, i / n / 2));
  const w = i => P[i][5];
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i],
      b = P[i + 1],
      tx = -a[4],
      tz = a[3],
      T = (p, s, r) => [p[0] + tx * s * r * 0.55, p[1], p[2] + tz * s * r * 0.55],
      tn = (p, q, s, h) => {
        const dy = q[1] - p[1],
          dd = q[6] - p[6],
          l = hyp(dy, dd) || 1;
        return [s[0] + ((p[3] * dy) / l) * h, s[1] - (dd / l) * h, s[2] + ((p[4] * dy) / l) * h];
      };
    const nx = P[Math.min(P.length - 1, i + 2)],
      A = [],
      B = [];
    for (const s of [-1, 1])
      for (const h of [-1, 1]) {
        A.push(tn(a, b, T(a, s, w(i)), h * w(i)));
        B.push(
          tn(
            b,
            i + 2 < P.length ? nx : [2 * b[0] - a[0], 2 * b[1] - a[1], 0, b[3], b[4], 0, 2 * b[6] - a[6]],
            T(b, s, w(i + 1)),
            h * w(i + 1),
          ),
        );
      }
    /* 0: left under, 1: left over, 2: right under, 3: right over */ g.quad(A[1], A[3], B[3], B[1]);
    g.quad(A[2], A[0], B[0], B[2]);
    g.quad(A[0], A[1], B[1], B[0]);
    g.quad(A[3], A[2], B[2], B[3]);
  }
}
/* players' house on the sea side: three floors of balconies under the same roof */
function sdPavilion(g, F) {
  const [a, b] = SD_.pav,
    R = sdRun(a, b, 4),
    st = (c = 0xf2ece0, r = 0.45) => g.mat(K.stone, c, r),
    band = (o0, y0, o1, y1, bk) => twBand(g, R, o0, y0, o1, y1, bk),
    L = [
      [6.4, 0.9, 4.6],
      [8.8, 5.0, 8.8],
      [11.4, 9.2, 13.0],
      [14.6, 13.4, 17.4],
    ];
  L.forEach(([d, y0, y1], i) => {
    twFacAt(F, g, R, d, y0, y1, 1, i ? FL.glass : FL.lobby, 3.1, [1.02, 1, 0.95], 171 + i * 6, 0.85, true);
    const e = d - (i ? 3.0 : 2.6),
      y = y0 - 0.02;
    st();
    band(e, y - 0.42, e, y + 0.06, true);
    band(e, y + 0.06, d, y + 0.06, true);
    if (i) band(e, y - 0.42, d, y - 0.42, false);
    g.mat(K.ceramic, 0xffcf96, 0.5, 0, 0.3);
    if (i) band(e - 0.01, y - 0.34, e - 0.01, y - 0.26, true);
  });
  st(0xe9e2d2);
  band(3.8, 0, 3.8, 0.95, true);
  band(14.6, 17.4, 14.6, 18.2, true);
  band(14.6, 18.2, 26.6, 18.2, true);
  /* steps down to the field */ for (let i = 0; i < 6; i++) {
    const Q = sdRun(20.86, 21.14, 2);
    g.mat(K.stone, 0xe2dac8, 0.5);
    twBand(g, Q, 1.9 + i * 0.32, 0.15 + i * 0.15, 2.22 + i * 0.32, 0.15 + i * 0.15, true);
    twBand(g, Q, 1.9 + i * 0.32, i * 0.15, 1.9 + i * 0.32, 0.15 + i * 0.15, true);
  }
  /* the back, towards Marine Drive */ st(0xe6dfcf);
  band(26.6, 0, 26.6, 5.2, false);
  band(26.6, 17.2, 26.6, 18.2, false);
  twFacAt(F, g, R, 26.5, 5.2, 17.2, 3, FL.office, 3.2, [1, 0.98, 0.92], 193, 0.7, false);
  /* closed sides where the stands end */ for (const k of [a, b]) sdFlank(g, k, 3.8, 18.2);
}
/* a wall across the ring, seen from both sides */
function sdFlank(g, k, d0, h) {
  const p = sdP(k, d0),
    q = sdP(k, 26.6);
  g.mat(K.concrete, 0xe0d9ca, 0.55);
  g.quad([p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], h, q[1]], [p[0], Math.min(h, 6), p[1]]);
  g.quad([q[0], 0, q[1]], [p[0], 0, p[1]], [p[0], Math.min(h, 6), p[1]], [q[0], h, q[1]]);
}
/* the big screen stands in the southern third of the gap; its picture is drawn by 16j. Legs, frame, back with a walkway */
const SDSC = { k: 6.12, d: 10.5, w: 8.6, y0: 4.2, y1: 13.4 };
function sdScreen(g) {
  const q = sdP(SDSC.k, SDSC.d),
    a = Math.atan2(-q[2], -q[3]) + 0.1,
    w = SDSC.w;
  SDSC.x = q[0];
  SDSC.z = q[1];
  SDSC.a = a;
  g.push();
  g.sub(q[0], 0, q[1], a);
  g.mat(K.metal, 0x2a3034, 0.5, 0.4);
  g.box(-w - 0.3, SDSC.y0 - 0.3, -0.9, w + 0.3, SDSC.y1 + 0.3, -0.05);
  g.mat(K.metal, 0xdfe6e8, 0.4, 0.35);
  for (const x of [-w * 0.7, 0, w * 0.7]) {
    g.box(x - 0.28, 0, -0.8, x + 0.28, SDSC.y0 - 0.3, -0.25, 'dt');
    g.tube(
      [
        [x, SDSC.y1, -0.9],
        [x, 5.5, -2.4],
        [x, 0, -3.6],
      ],
      0.16,
      5,
    );
  }
  g.mat(K.ceramic, 0x0f5f7f, 0.4, 0, 0.05);
  g.box(-w - 0.3, SDSC.y1 + 0.3, -0.7, w + 0.3, SDSC.y1 + 1.7, -0.2);
  g.pop();
  /* low wall and rails along the gap: grass bank behind them */ const R = sdRun(5.5, 8.5, 5);
  twBand(STD.turf, R, 2.4, 0.45, 9.5, 1.0, true);
  twBand(STD.turf, R, 9.5, 1.0, 16, 0.06, true);
  g.mat(K.concrete, 0xe6e0d2, 0.55);
  twBand(g, R, 2.4, 0, 2.4, 0.5, true);
  sdFlank(g, 5.5, 2.4, 19.8);
  sdFlank(g, 8.5, 2.4, 19.8);
  g.mat(K.concrete, 0xd9d2c2, 0.6);
  twBand(g, R, 26.4, 0, 26.4, 1.1, false);
  twBand(g, R, 26.4, 1.1, 26.1, 1.1, false);
  twBand(g, R, 26.1, 0, 26.1, 1.1, true);
}
/* white sight screens at both ends of the pitch */
function sdScreens(g) {
  for (const s of [1, -1]) {
    g.push();
    g.sub(0, 0, s * (STD.iz + 1.7), s > 0 ? PI : 0);
    g.mat(K.canvas, 0xffffff, 0.6);
    g.box(-6.6, 0.5, -0.25, 6.6, 6.6, -0.05, 'd');
    g.mat(K.metal, 0xdfe6e8, 0.4, 0.3);
    for (let i = 0; i <= 4; i++) {
      const x = -6.6 + i * 3.3;
      g.box(x - 0.06, 0.05, -0.32, x + 0.06, 6.7, -0.24, 'd');
    }
    g.pop();
  }
}
/* four masts with a head like a leaf, forty lamps in each */
const SDM = [3.6, 10.4, 17.6, 24.4],
  SDMH = 50;
function sdMasts(add) {
  const g = new GB(9000),
    On = new GB(3000),
    Off = new GB(3000);
  for (const q of [g, On, Off]) q.at(STD.x, CURB, STD.z, 0);
  STD.heads = [];
  for (const k of SDM) {
    const q = sdP(k, 34.5),
      a = Math.atan2(-q[0], -q[1]);
    for (const G of [g, On, Off]) {
      G.push();
      G.sub(q[0], 0, q[1], a);
    }
    g.mat(K.concrete, 0xc9c2b4, 0.6);
    g.cyl(0, 0, 0, 1.7, 0.7, 1.5, 10);
    g.mat(K.plain, 0xe0e6e8, 0.36, 0.15);
    for (const s of [-1, 1])
      g.tube(
        [
          [s * 1.2, 0.5, -0.2],
          [s * 0.95, 16, -0.7],
          [s * 0.62, 32, -0.5],
          [s * 0.3, SDMH - 5, 0.6],
        ],
        0.3,
        6,
        0.16,
      );
    g.tube(
      [
        [0, 0.5, 1.1],
        [0, 16, 0.35],
        [0, 32, 0.1],
        [0, SDMH - 4, 0.8],
      ],
      0.26,
      6,
      0.14,
    );
    for (let y = 4; y < SDMH - 8; y += 5.2) {
      const w = lerp(1.2, 0.4, y / SDMH),
        z = -0.2 - 0.5 * Math.sin((y / SDMH) * PI);
      g.tube(
        [
          [-w, y, z],
          [0, y + 1.6, lerp(1.1, 0.1, y / 32)],
          [w, y, z],
          [-w, y, z],
        ],
        0.06,
        3,
      );
    }
    /* the leaf: an oval of tubes leaning over the field */ const H = [SDMH, 1.6, 0.3];
    for (const G of [g, On, Off]) {
      G.sub(0, H[0], H[1], 0);
      G.mtx(new M4().makeRotationX(H[2]));
    }
    g.mat(K.plain, 0xe0e6e8, 0.36, 0.15);
    {
      const P = [];
      for (let i = 0; i <= 24; i++) {
        const t = (i / 24) * TAU;
        P.push([Math.sin(t) * 5.3, Math.cos(t) * 3.9, 0]);
      }
      g.tube(P, 0.17, 5);
    }
    g.tube(
      [
        [0, -4.2, -0.1],
        [0, 3.8, -0.1],
      ],
      0.16,
      5,
    );
    for (let r = 0; r < 5; r++) {
      const y = -2.6 + r * 1.3,
        w = 5.1 * Math.sqrt(1 - (y / 3.9) ** 2);
      g.tube(
        [
          [-w, y, -0.05],
          [w, y, -0.05],
        ],
        0.07,
        4,
      );
      const n = Math.round((w * 2) / 1.12);
      for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * 1.12;
        g.mat(K.metal, 0x3a4246, 0.5, 0.5);
        g.box(x - 0.44, y - 0.42, -0.02, x + 0.44, y + 0.42, 0.22, 'flrtd');
        On.mat(K.ceramic, 0xf4faff, 0.3, 0, 1);
        On.quad([x - 0.4, y - 0.38, 0.23], [x + 0.4, y - 0.38, 0.23], [x + 0.4, y + 0.38, 0.23], [x - 0.4, y + 0.38, 0.23]);
        Off.mat(K.galv, 0xdfe8ee, 0.15, 0.7);
        Off.quad([x - 0.4, y - 0.38, 0.23], [x + 0.4, y - 0.38, 0.23], [x + 0.4, y + 0.38, 0.23], [x - 0.4, y + 0.38, 0.23]);
        g.mat(K.plain, 0xe0e6e8, 0.36, 0.15);
      }
    }
    for (const G of [g, On, Off]) {
      G.mtx(null);
      G.pop();
    }
    STD.heads.push([STD.x + q[0] + Math.sin(a) * 2, SDMH + CURB, STD.z + q[1] + Math.cos(a) * 2]);
  }
  add(g.geo(), MAT.kit, 'masts');
  STD.lampOn = add(On.geo(), MAT.kit, 'lamps lit', { cast: false });
  STD.lampOff = add(Off.geo(), MAT.kit, 'lamps dark', { cast: false });
  STD.lampOn.visible = false;
}
/* paving round the ring, the wide path from D Road, the arch over the way in */
const SDGATE = [24, -225];
function sdForecourt(g) {
  g.mat(K.paver, 0xc9bda8, 0.55);
  {
    const R = sdRun(0, 28, 3);
    twBand(g, R, 24, 0.03, 38.5, 0.03, true);
    /* grass from there to where the lawns of 07d begin */ for (let i = 0; i < R.length - 1; i++) {
      const a = R[i],
        b = R[i + 1],
        P = (q, o) => [q[0] + q[2] * o, 0.032, q[1] + q[3] * o],
        far = q => {
          let o = 38.5;
          while (o < 70 && hyp(q[0] + q[2] * o, q[1] + q[3] * o) < 114.5) o += 0.5;
          return o;
        };
      STD.turf.quad(P(a, far(a)), P(b, far(b)), P(b, 38.5), P(a, 38.5));
    }
  }
  g.mat(K.paver, 0xb7a892, 0.55);
  const X = SDGATE[0] - STD.x,
    P = [
      [-7, 104],
      [7, 104],
      [X + 7, 220],
      [X - 7, 220],
    ];
  g.quad([P[3][0], 0.055, P[3][1]], [P[2][0], 0.055, P[2][1]], [P[1][0], 0.055, P[1][1]], [P[0][0], 0.055, P[0][1]]);
  /* the arch: two waves that meet, with the name between them (letters: 09g) */ g.push();
  g.sub(X, 0, 206, 0);
  g.mat(K.metal, 0xe9eef0, 0.36, 0.3);
  for (const s of [-1, 1]) {
    const A = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      A.push([s * (9.4 - 9.0 * Math.pow(t, 1.7)), 7.4 * Math.sin(t * PI * 0.56) + 1.6 * t, 0]);
    }
    g.tube(A, 0.42, 7, 0.16);
    g.tube(
      A.map(p => [p[0] * 0.93, p[1] * 0.9, 0]),
      0.16,
      5,
      0.08,
    );
  }
  g.mat(K.ceramic, 0x0f5f7f, 0.4, 0, 0.03);
  g.box(-5.6, 5.7, -0.16, 5.6, 7.3, 0.16);
  g.pop();
}
/* ---------- solid for walkers, cars and rotor blades ---------- */
const SDDOOR = [
  [0, 1.0],
  [2, 0.19],
  [12, 0.19],
  [16, 0.19],
  [26, 0.19],
];
function sdSolids() {
  const P = (k, d) => {
      const q = sdP(k, d);
      return [STD.x + q[0], STD.z + q[1], Math.atan2(q[2], q[3])];
    },
    arc = (k0, k1, d0, d1, h, n = 4) => {
      for (let i = 0, m = Math.max(1, Math.round((k1 - k0) * n)); i < m; i++) {
        const a = lerp(k0, k1, i / m),
          b = lerp(k0, k1, (i + 1) / m),
          c = P((a + b) / 2, (d0 + d1) / 2),
          p = sdP(a, d1),
          q = sdP(b, d1);
        addSolid(c[0], c[1], hyp(p[0] - q[0], p[1] - q[1]) / 2 + 0.02, (d1 - d0) / 2, c[2], h + CURB);
      }
    };
  /* lower stand with its tunnels; the back of the ring round the inner walk is open at the south gate */ const T = SD_.tun,
    w = SD_.tw;
  let cut = [];
  for (const [k0, k1] of SDS) {
    let a = k0;
    for (const t of [...T, ...T.map(q => q + 28)].filter(q => q > k0 && q < k1).sort((x, y) => x - y)) {
      cut.push([a, t - w]);
      a = t + w;
    }
    cut.push([a, k1]);
  }
  for (const [a, b] of cut) {
    /* the stand itself is a floor (sdFloor in 16j); solid are the wall to the field and the one to the walk behind */ arc(
      a,
      b,
      SD_.low.d,
      SD_.low.d + 0.35,
      SD_.low.y + 0.2,
      2,
    );
    arc(a, b, 15.15, 15.5, 5.6, 2);
  }
  STD.cut = cut;
  for (const t of T)
    for (const s of [-1, 1]) {
      const p = P(t + s * (w + 0.004), 8.8);
      addSolid(p[0], p[1], 0.09, 6.5, p[2], 6.4);
    }
  /* turnstiles */ for (let i = -4; i <= 4; i++)
    if (i) {
      const q = sdP(0, 26.5),
        c = q[3],
        s = q[2];
      addPost(STD.x + q[0] + i * 1.12 * c, STD.z + q[1] - i * 1.12 * s, 0.13, 1.05 + CURB);
    }
  for (const [k0, k1] of [
    [8.5, 19.5],
    [22.5, 27.7],
    [28.3, 33.5],
  ])
    arc(k0, k1, 25.5, 26.4, 19, 2);
  arc(SD_.pav[0], SD_.pav[1], 3.8, 26.6, 18, 2);
  for (const k of [5.5, 8.5]) {
    const p = P(k, 20.5);
    addSolid(p[0], p[1], 0.3, 6.2, p[2], 19);
  }
  arc(5.5, 8.5, 26.1, 26.4, 1.1, 2);
  for (const [k0, k1] of SDS)
    for (let k = k0; k <= k1 + 0.01; k++) {
      const p = P(k, 27.4);
      addPost(p[0], p[1], 0.62, 20);
    }
  for (const k of SDM) {
    const p = P(k, 34.5);
    addPost(p[0], p[1], 1.6, 48);
  }
  {
    const c = Math.cos(SDSC.a),
      s = Math.sin(SDSC.a);
    for (const x of [-0.7, 0, 0.7]) addPost(STD.x + SDSC.x + x * SDSC.w * c - 0.5 * s, STD.z + SDSC.z - x * SDSC.w * s - 0.5 * c, 0.45, 12);
  }
  for (const s of [1, -1]) addSolid(STD.x, STD.z + s * (STD.iz + 1.85), 6.7, 0.2, 0, 6.6 + CURB);
  for (const s of [-1, 1]) addPost(SDGATE[0] + s * 9.3, STD.z + 206, 0.5, 7);
}
/* for the helicopter: stands and roof as rounds of boxes are clumsy, a ring is not */
function sdAir(x, y, z) {
  const dx = x - STD.x,
    dz = z - STD.z;
  if (Math.abs(dx) > 92 || Math.abs(dz) > 106 || y > 34) return 0;
  const k = sdKat(dx, dz),
    d = sdDat(dx, dz, k);
  if (d < 2.4 || d > 29.4) return 0;
  const gap = k > SD_.gap[0] && k < SD_.gap[1];
  if (gap) return y < 1.2 && d < 17 ? 1.2 : 0;
  const roof = sdY(k, 29.6);
  if (d > 3 && y > 21 && y < roof) return roof;
  if (d > 11.8 && y > 9 && y < SD_.up.y + ((d - SD_.up.d) / SD_.up.dd) * SD_.up.dy + 1)
    return SD_.up.y + ((d - SD_.up.d) / SD_.up.dd) * SD_.up.dy + 1;
  if (d < 15.6 && y < 1 + (d - 2.4) * 0.45) return 1 + (d - 2.4) * 0.45;
  return d > 25.4 && y < roof ? roof : 0;
}
/* bay number and distance from the inner oval of a place on the ground (own frame) */
function sdKat(x, z) {
  /* a few steps towards the foot of the perpendicular */ let t = Math.atan2(x / STD.ix, z / STD.iz);
  for (let i = 0; i < 4; i++) {
    const s = Math.sin(t),
      c = Math.cos(t),
      ex = x - STD.ix * s,
      ez = z - STD.iz * c,
      tx = STD.ix * c,
      tz = -STD.iz * s;
    t += (ex * tx + ez * tz) / (tx * tx + tz * tz);
  }
  t = ((t % TAU) + TAU) % TAU;
  let a = 0,
    b = SDT.length - 1;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    if (SDT[m] <= t) a = m;
    else b = m;
  }
  return (a + (t - SDT[a]) / (SDT[b] - SDT[a] || 1)) / 16;
}
const sdDat = (x, z, k) => {
  const q = sdP(k, 0);
  return (x - q[0]) * q[2] + (z - q[1]) * q[3];
};
function buildStadium() {
  sdBuildFar();
  sdSolids();
}
{
  const f = buildLandmarks;
  buildLandmarks = function () {
    f();
    buildStadium();
  };
}
/* light over the field and round the ring */
for (const [x, z, i, r] of [
  [0, 0, 1.7, 40],
  [0, 34, 1.6, 36],
  [0, -34, 1.6, 36],
  [28, 18, 1.5, 34],
  [-28, 18, 1.5, 34],
  [28, -18, 1.5, 34],
  [-28, -18, 1.5, 34],
  [0, 62, 1.3, 26],
  [0, -62, 1.3, 26],
  [46, 0, 1.3, 26],
  [-46, 0, 1.3, 26],
  [40, 44, 1.2, 24],
  [-40, 44, 1.2, 24],
  [40, -44, 1.2, 24],
  [-40, -44, 1.2, 24],
])
  EXTRA_LIGHTS.push([STD.x + x, STD.z + z, i, r, 1]);
for (let k = 0; k < 28; k += 1.4) {
  const q = sdP(k, 32);
  EXTRA_LIGHTS.push([STD.x + q[0], STD.z + q[1], 0.8, 15]);
}
for (let i = 0; i < 5; i++) EXTRA_LIGHTS.push([lerp(STD.x, SDGATE[0], i / 4) + 9, STD.z + 108 + i * 25, 0.8, 15]);
