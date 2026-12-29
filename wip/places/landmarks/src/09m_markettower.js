/* ============================================================
   09m  THE CLOCK TOWER OF THE OLD MARKET: buff stone with red bands, four dials of milky glass in iron frames, an open storey with a bell, a steep tiled
        roof and on its very top, where others have a cock, a mango of brass. The clock has stood at ten past four for nineteen years.
        MCLOCK is the handle for everybody: hands(hour) turns the hands outside and their shadows inside (18wm_clockroom.js, the room behind the glass),
        light(0..1) is the lamp behind the dials. marketTower(g) is called by 09_landmarks.js in the frame of the tower
   ============================================================ */
const MCLOCK = {
  x: 0,
  z: 0,
  y: 0,
  yaw: 0,
  c: 1,
  s: 0,
  w: 4.3,
  r: 1.8,
  yd: 25,
  floor: 22.2,
  inn: 2.8,
  zg: 3.72,
  hour: 4 + 1 / 6,
  lit: 0.35,
  u: null,
  dial: null,
  hand: null,
};
/* a place in the frame of the tower: x to the right of the dial that looks at the street, y from the ground, z out of it -> on the map */
MCLOCK.p = (x, y, z) => [MCLOCK.x + x * MCLOCK.c + z * MCLOCK.s, MCLOCK.y + y, MCLOCK.z - x * MCLOCK.s + z * MCLOCK.c];
MCLOCK.l = (x, z) => {
  const a = x - MCLOCK.x,
    b = z - MCLOCK.z;
  return [a * MCLOCK.c - b * MCLOCK.s, a * MCLOCK.s + b * MCLOCK.c];
};
const mkA = new THREE.Matrix4(),
  mkB = new THREE.Matrix4(),
  mkS = new THREE.Vector3();
/* h: hours, 0 to 24, with their fractions. The same on all four sides */
MCLOCK.hands = h => {
  const M = MCLOCK;
  M.hour = h;
  const am = (h % 1) * TAU,
    ah = ((h % 12) / 12) * TAU;
  if (M.u) M.u.uHA.value.set(am, ah);
  if (!M.hand) return;
  for (let k = 0; k < 4; k++)
    for (let i = 0; i < 2; i++) {
      mkA
        .makeRotationY((k * PI) / 2)
        .multiply(mkB.makeTranslation(0, M.yd, i ? 3.9 : 3.84))
        .multiply(mkB.makeRotationZ(-(i ? am : ah)))
        .scale(i ? mkS.set(0.92, 1.42, 1) : mkS.set(1.35, 1.02, 1));
      M.hand.setMatrixAt(k * 2 + i, mkA);
    }
  M.hand.instanceMatrix.needsUpdate = true;
};
MCLOCK.light = k => {
  MCLOCK.lit = k;
  if (MCLOCK.u) MCLOCK.u.uLit.value = k;
};

/* ---------- the glass: numerals and iron bars, from the street lit by the lamp behind it, from the room by the city before it ---------- */
const MCGLSL = `varying vec2 vD; varying float vFc; uniform vec2 uHA; uniform float uLit,uNt; uniform vec3 uCity;
float seg_(vec2 p,vec2 a,vec2 b){ vec2 q=b-a; return length(p-a-q*clamp(dot(p-a,q)/dot(q,q),0.,1.)); }
/* roman numerals as strokes. p: place on the dial, 1 = its rim; w: softness */
float roman(vec2 p,float w){ float r=length(p); if(r<.68||r>.97) return 0.; float k=floor(atan(p.x,p.y)*1.9098593+.5),a=k*.5235988; vec2 d=vec2(sin(a),cos(a)),q=vec2(p.x*d.y-p.y*d.x,dot(p,d)-.735)/.185; int h=int(mod(k+12.5,12.));
 int c=h==0?311:h==1?1:h==2?11:h==3?111:h==4?1111:h==5?2:h==6?21:h==7?211:h==8?2111:h==9?13:h==10?3:31; float W=0.; int n=c; for(int i=0;i<4;i++){ int g=n%10; if(g==0) break; W+=g==1?.24:.60; n/=10; }
 float x=W*.5,m=9.; n=c; for(int i=0;i<4;i++){ int g=n%10; if(g==0) break; float b=g==1?.24:.60; x-=b*.5; float e=g==1?max(abs(q.x-x)-.068,abs(q.y-.5)-.5):g==2?min(seg_(q,vec2(x-.24,.97),vec2(x,.03))-.075,seg_(q,vec2(x+.24,.97),vec2(x,.03))-.045):min(seg_(q,vec2(x-.24,.97),vec2(x+.24,.03))-.075,seg_(q,vec2(x+.24,.97),vec2(x-.24,.03))-.045); m=min(m,e); x-=b*.5; n/=10; }
 return 1.-smoothstep(-w,w,m*.185); }
/* the iron that holds the panes: three rings, twelve bars between the hours, a boss in the middle */
float iron_(vec2 p,float w){ float r=length(p),a=fract(atan(p.x,p.y)*1.9098593+1.)-.5,m=min(min(abs(r-.70)-.010,abs(r-.38)-.010),abs(r-.985)-.018); m=min(m,max(abs(r*sin(a*.5235988))-.0085,max(.38-r,r-.985))); m=min(m,r-.10); return 1.-smoothstep(-w,w,m); }
float hand_(vec2 p,float a,float l,float t,float s){ vec2 d=vec2(sin(a),cos(a)); float u=dot(p,d),v=abs(p.x*d.y-p.y*d.x),e=(u-l*.70)/.07,g=t*(u<0.?1.5:mix(1.,.5,clamp(u/l,0.,1.)))+t*1.5*exp(-e*e); return (1.-smoothstep(g-s*.4,g+s,v))*smoothstep(-.25-s,-.25+s,u)*(1.-smoothstep(l-s,l+s,u)); }`;
function mcDialMat() {
  MCLOCK.u = {
    uHA: { value: new THREE.Vector2(0, 0) },
    uLit: { value: MCLOCK.lit },
    uNt: { value: 0 },
    uCity: { value: new C3(0.4, 0.45, 0.5) },
  };
  return patch(std({ color: 0xffffff, roughness: 0.32 }), 'mcdial', {
    u: MCLOCK.u,
    vp: 'attribute float aFc; varying vec2 vD; varying float vFc;',
    vb: 'vD=uv; vFc=aFc;',
    fp: MCGLSL,
    map: `float w_=max(fwidth(vD.x)+fwidth(vD.y),.002),in_=step(9.5,vFc),dr_=length(vD); float nu_=roman(vD,w_*.6),ir_=iron_(vD,w_*.6); vec2 mt_=vec2(atan(vD.x,vD.y)*9.5492966,dr_); float ti_=(1.-smoothstep(.10,.10+w_*10.,abs(fract(mt_.x+.5)-.5)))*step(.945,dr_)*step(dr_,.967); vec4 dn_=texture2D(uNoise,vD*.31+vFc*.17); diffuseColor.rgb=vec3(.80,.76,.64)*(.72+.42*dn_.r)*mix(1.,.74,smoothstep(.55,1.,dr_)*dn_.g*1.4); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.016,.015),clamp(max(nu_,max(ir_,ti_)),0.,1.)*(1.-in_)); if(in_>.5) diffuseColor.rgb=vec3(.02);`,
    emis: `if(in_<.5){ float sp_=.62+.38*(1.-dr_)+.25*dn_.b; totalEmissiveRadiance+=vec3(1.,.86,.58)*(1.-max(nu_,max(ir_,ti_)*.92))*sp_*1.05*uLit*uGlow; }
 else { /* the city through milk: sky above, roofs below, and in the evening its lamps, swimming */ float f_=vFc-10.,sk_=texture2D(uNoise,vec2(vD.x*.19+f_*.37,.13)).r; vec3 T_=uCity*mix(.62,1.,smoothstep(-.5,.95,vD.y))*(.86+.28*dn_.r)*mix(1.,.45,uNt); T_*=mix(1.,.34,smoothstep(.11,-.11,vD.y+.34-sk_*.55)); vec3 L_=vec3(0.);
  for(int i=0;i<3;i++){ float fi=float(i); vec2 g_=vD*(2.4+fi*1.15)+vec2(fi*3.7+f_*5.1,fi*1.9+f_),c_=floor(g_); vec4 n_=texture2D(uNoise,(c_+.5)/53.+fi*.31); float ra_=.20+.17*n_.r,d_=length(fract(g_)-.5-(n_.gb-.5)*.36); float a_=(1.-smoothstep(ra_*.72,ra_,d_))*step(.44,n_.a)*smoothstep(.22,-.30,vD.y); L_+=(n_.r<.52?vec3(1.,.66,.30):n_.r<.62?vec3(1.,.88,.66):n_.g<.5?vec3(1.,.20,.10):vec3(.35,.80,.62))*a_*(.62+.38*sin(uTime*(.5+n_.b*2.2)+n_.a*40.)); }
  T_+=L_*uNt*.42; float sh_=max(hand_(vD,uHA.x,.90,.030,.030),hand_(vD,uHA.y,.64,.044,.026)); T_*=(1.-.80*max(nu_,ti_*.8))*(1.-.93*ir_)*(1.-.84*sh_)*mix(1.,.70,smoothstep(.72,1.,dr_)); totalEmissiveRadiance+=T_; }`,
  });
}
function mcDialGeo() {
  const p = [],
    n = [],
    u = [],
    f = [],
    ix = [],
    M = MCLOCK,
    S = 40;
  let v = 0;
  for (let k = 0; k < 4; k++)
    for (const e of [1, -1]) {
      const a = (k * PI) / 2,
        c = Math.cos(a),
        s = Math.sin(a),
        z = M.zg - (e < 0 ? 0.03 : 0),
        put = (x, y) => {
          p.push(x * c + z * s, y, -x * s + z * c);
          n.push(e * s, 0, e * c);
          u.push(x / M.r, (y - M.yd) / M.r);
          f.push(e > 0 ? k : 10 + k);
          return v++;
        },
        m = put(0, M.yd),
        o = v;
      for (let i = 0; i <= S; i++) {
        const t = (i / S) * TAU;
        put(Math.sin(t) * (M.r + 0.04), M.yd + Math.cos(t) * (M.r + 0.04));
      }
      for (let i = 0; i < S; i++) e > 0 ? ix.push(m, o + i + 1, o + i) : ix.push(m, o + i, o + i + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
  g.setAttribute('aFc', new THREE.Float32BufferAttribute(f, 1));
  g.setIndex(ix);
  g.computeBoundingSphere();
  return g;
}
/* one hand, one metre long, pointing up: a tail that balances it, a thin stem, a spade, a point */
function mcHandGeo() {
  const g = new GB(300);
  g.mat(K.paint, 0x15120f, 0.45, 0.3);
  g.extrude(
    [
      [-0.05, -0.34],
      [0.05, -0.34],
      [0.045, -0.1],
      [0.07, 0],
      [0.03, 0.1],
      [0.022, 0.62],
      [0.075, 0.7],
      [0.085, 0.76],
      [0.03, 0.84],
      [0.008, 1.0],
      [-0.008, 1.0],
      [-0.03, 0.84],
      [-0.085, 0.76],
      [-0.075, 0.7],
      [-0.022, 0.62],
      [-0.03, 0.1],
      [-0.07, 0],
      [-0.045, -0.1],
    ],
    [],
    -0.012,
    0.012,
    true,
  );
  g.mat(K.brass, 0xffffff, 0.35, 0.8);
  g.disc(0, 0, 0, 0.001, 4);
  return g.geo();
}

/* a band of stone round the head of a pointed light, from spring to spring: a, b = its sides, y = the spring, h = how high the point is over it, t = width of the band */
function mcBand(g, a, b, y, h, t, z0, z1) {
  const O = pointedArch(a - t, b + t, y - 0.3, y, y + h + t * 1.35, 5),
    I = pointedArch(a, b, y - 0.3, y, y + h, 5);
  for (let i = 0; i + 1 < O.length; i++) {
    const p = O[i],
      q = O[i + 1],
      r = I[i + 1],
      s = I[i];
    g.quad([s[0], s[1], z1], [p[0], p[1], z1], [q[0], q[1], z1], [r[0], r[1], z1]);
    g.quad([p[0], p[1], z1], [p[0], p[1], z0], [q[0], q[1], z0], [q[0], q[1], z1]);
    g.quad([r[0], r[1], z1], [r[0], r[1], z0], [s[0], s[1], z0], [s[0], s[1], z1]);
  }
}

/* ---------- the stone. g stands in the middle of the tower on the ground, +z looks at the street ---------- */
function marketTower(g) {
  const M = MCLOCK,
    W = M.w;
  Object.assign(M, { x: g.ox, z: g.oz, y: g.oy, c: g.cs, s: g.sn, yaw: Math.atan2(g.sn, g.cs) });
  const S = () => g.mat(K.sandstone, 0xffffff, 0.52),
    T = () => g.mat(K.sandstone, TRIM, 0.5),
    R = () => g.mat(K.sandstone, 0xb5613f, 0.55),
    B = (a, y0, y1) => g.box(-a, y0, -a, a, y1, a);
  /* core up to the room, bands of red stone, stepped piers on the corners */ S();
  g.box(-W + 0.5, 0, -W + 0.5, W - 0.5, 21.4, W - 0.5, 'd');
  R();
  for (const y of [5.9, 12.3, 19.3]) B(W + 0.07, y, y + 0.42);
  T();
  for (const y of [6.32, 12.72, 19.72]) B(W + 0.16, y, y + 0.16);
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      const x = a * (W - 0.1),
        z = b * (W - 0.1);
      S();
      g.box(x - 0.78, 0, z - 0.78, x + 0.78, 12.3, z + 0.78, 'd');
      g.box(x - 0.64, 12.3, z - 0.64, x + 0.64, 21.6, z + 0.64, 'd');
      T();
      g.pyramid(x, 12.72, z, 1.08, 0.75, 4);
      g.box(x - 0.74, 21.6, z - 0.74, x + 0.74, 21.9, z + 0.74);
      S();
      g.box(x - 0.56, 21.9, z - 0.56, x + 0.56, 29.2, z + 0.56, 'td');
      T();
      for (const y of [25.6, 28.9]) g.box(x - 0.64, y, z - 0.64, x + 0.64, y + 0.3, z + 0.64);
      g.box(x - 0.72, 30.0, z - 0.72, x + 0.72, 30.3, z + 0.72);
      S();
      g.box(x - 0.5, 30.3, z - 0.5, x + 0.5, 32.0, z + 0.5, 'td');
      T();
      g.pyramid(x, 32.0, z, 0.86, 3.6, 4, 0.12);
      g.ball(x, 35.65, z, 0.13, 0.16, 6, 4, null, -1);
    }
  for (let k = 0; k < 4; k++) {
    g.push();
    g.sub(0, 0, 0, (k * PI) / 2);
    /* two storeys of pointed lights: two below, three above */ const A = [
        [-2.05, -0.45],
        [0.45, 2.05],
      ].map(q => pointedArch(q[0], q[1], 6.9, 10.1, 11.7, 5)),
      C = [
        [-2.75, -1.35],
        [-0.7, 0.7],
        [1.35, 2.75],
      ].map(q => pointedArch(q[0], q[1], 13.3, 16.8, 18.5, 5));
    S();
    g.extrude(rectPts(-W, 0, W, 21.4), [...A, ...C], W - 0.5, W);
    for (const [a, b, y0, y1] of [
      [-2.0, -0.5, 6.9, 11.2],
      [0.5, 2.0, 6.9, 11.2],
      [-2.7, -1.4, 13.3, 18.0],
      [-0.65, 0.65, 13.3, 18.0],
      [1.4, 2.7, 13.3, 18.0],
    ]) {
      pane(g, a, b, y0, y1, W - 0.46, 0xffc27a, 0.035 + 0.03 * hash(k * 7 + a), 0.8);
      T();
      g.box(a - 0.22, y0 - 0.34, W - 0.05, b + 0.22, y0 - 0.04, W + 0.22);
    }
    R();
    for (const [q, y, h] of [
      [A, 10.1, 1.6],
      [C, 16.8, 1.7],
    ])
      for (const p of q) mcBand(g, p[p.length - 1][0], p[0][0], y, h, 0.18, W, W + 0.1);
    /* the storey of the clock: a deep wall with a round hole, on two sides a slit beside it through which one sees the city */ const w = 4.15,
      y0 = 21.6,
      y1 = 29.2,
      slit = k === 0 || k === 3,
      H = [ring(0, M.yd, M.r + 0.02, 32)];
    if (slit) H.push(pointedArch(2.32, 2.66, 23.2, 25.0, 25.5, 3));
    S();
    g.extrude(rectPts(-w, y0, w, y1), H, M.zg - 0.1, w);
    T();
    g.extrude(ring(0, M.yd, 2.32, 32), [ring(0, M.yd, 1.98, 32)], w, w + 0.22);
    g.extrude(ring(0, M.yd, 1.99, 32), [ring(0, M.yd, 1.8, 32)], w - 0.14, w + 0.1);
    R();
    for (let i = 0; i < 24; i++) {
      const a = ((i + 0.5) / 24) * TAU;
      if (i & 1) continue;
      g.push();
      g.sub(0, M.yd, w + 0.2);
      g.extrude(
        [
          [Math.sin(a - 0.11) * 2.02, Math.cos(a - 0.11) * 2.02],
          [Math.sin(a - 0.11) * 2.28, Math.cos(a - 0.11) * 2.28],
          [Math.sin(a + 0.11) * 2.28, Math.cos(a + 0.11) * 2.28],
          [Math.sin(a + 0.11) * 2.02, Math.cos(a + 0.11) * 2.02],
        ].reverse(),
        [],
        0,
        0.035,
      );
      g.pop();
    }
    T();
    for (const [x, y] of [
      [-3.05, 22.75],
      [3.05, 22.75],
      [-3.05, 27.85],
      [3.05, 27.85],
    ]) {
      if (slit && x > 0 && y < 24) continue;
      g.push();
      g.sub(x, y, w);
      g.extrude(ring(0, 0, 0.42, 12), [ring(0, 0, 0.27, 12)], 0, 0.1);
      g.extrude(ring(0, 0, 0.13, 8), [], 0, 0.13);
      g.pop();
    }
    dentils(g, -w, w, 28.85, w, 0.26, 0.3);
    /* parapet, the open storey of the bell with slats in its side lights, gables over it */ balustrade(
      g,
      -3.6,
      3.6,
      30.0,
      4.25,
      1.05,
      0.42,
    );
    const v = 3.15,
      E = [
        [-2.5, -1.15],
        [-0.72, 0.72],
        [1.15, 2.5],
      ].map((q, i) => pointedArch(q[0], q[1], 30.9, i === 1 ? 34.0 : 33.6, i === 1 ? 35.4 : 34.8, 5));
    S();
    g.extrude(rectPts(-v, 30.0, v, 36.2), E, v - 0.5, v);
    g.mat(K.wood, 0x5a4632, 0.7);
    for (const [a, b] of [
      [-2.5, -1.15],
      [1.15, 2.5],
    ])
      for (let i = 0; i < 8; i++) {
        const y = 31.0 + i * 0.46;
        g.quad([a, y, v - 0.16], [b, y, v - 0.16], [b, y + 0.34, v - 0.42], [a, y + 0.34, v - 0.42]);
        g.quad([b, y - 0.02, v - 0.16], [a, y - 0.02, v - 0.16], [a, y + 0.32, v - 0.42], [b, y + 0.32, v - 0.42]);
      }
    R();
    g.box(-v, 30.42, v - 0.02, v, 30.72, v + 0.06);
    g.pop();
  }
  /* a narrow door in the arcade: the way up for whoever winds the clock */ T();
  g.box(-1.32, 0, W, 0.32, 2.78, W + 0.1, 'd');
  g.mat(K.wood, [0.3, 0.38, 0.33], 0.6);
  g.box(-1.12, 0.02, W + 0.1, 0.12, 2.55, W + 0.15, 'bd');
  g.mat(K.metal, 0x2c2a28, 0.5, 0.6);
  for (const y of [0.45, 1.3, 2.15]) g.box(-1.1, y, W + 0.15, -0.1, y + 0.07, W + 0.165, 'b');
  g.box(-0.06, 1.16, W + 0.15, 0.04, 1.3, W + 0.2);
  /* slabs: one under the room, one over it with a way up to the bell */ g.mat(K.stone, [0.62, 0.58, 0.5], 0.7);
  const w = 4.15;
  cornice(g, -w, -w, w, w, 29.25, 0.7, 0.5);
  for (const [a, b, c, d] of [
    [-w, -w, w, -0.8],
    [-w, 0.8, w, w],
    [-w, -0.8, -0.8, 0.8],
    [0.8, -0.8, w, 0.8],
  ])
    g.box(a, 29.2, b, c, 30.0, d);
  g.box(-3.7, 21.1, -3.7, 3.7, 21.55, 3.7);
  /* the bell under its beam, green with age, and the hammer beside it */ g.mat(K.timber, 0x4a3626, 0.7);
  g.box(-3.0, 34.35, -0.16, 3.0, 34.68, 0.16);
  g.mat(K.brass, [0.36, 0.42, 0.34], 0.5, 0.6);
  g.lathe(
    0,
    0,
    [
      [0.03, 34.35],
      [0.16, 34.3],
      [0.34, 34.1],
      [0.43, 33.72],
      [0.48, 33.3],
      [0.6, 32.95],
      [0.78, 32.72],
      [0.8, 32.62],
      [0.7, 32.64],
      [0.52, 32.95],
      [0.4, 33.4],
      [0.3, 33.9],
      [0.02, 34.05],
    ],
    24,
  );
  g.mat(K.metal, 0x2c2a28, 0.6, 0.6);
  g.lathe(
    0,
    0,
    [
      [0.03, 33.9],
      [0.03, 32.85],
      [0.1, 32.74],
      [0.09, 32.6],
      [0.01, 32.55],
    ],
    8,
  );
  g.tube(
    [
      [1.5, 34.3, 0.5],
      [1.05, 33.1, 0.3],
      [0.92, 32.78, 0.18],
    ],
    0.035,
    5,
  );
  g.ball(0.9, 32.72, 0.16, 0.11, 0.09, 7, 4, null, -1);
  g.tube(
    [
      [1.5, 34.3, 0.5],
      [1.5, 30.0, 0.62],
    ],
    0.012,
    3,
  );
  /* roof: two slopes like a bell mouth, ridges, small dormers, ball, mango, arrow */ T();
  cornice(g, -3.2, -3.2, 3.2, 3.2, 36.2, 0.5, 0.42);
  g.mat(K.tile, 0xffffff, 0.5);
  g.lathe(
    0,
    0,
    [
      [5.35, 36.62],
      [4.35, 37.7],
      [3.55, 39.4],
      [0.22, 47.2],
    ],
    4,
    PI / 4,
    PI / 4 + TAU,
    false,
  );
  g.mat(K.metal, [0.3, 0.42, 0.36], 0.6, 0.4);
  for (let k = 0; k < 4; k++) {
    const a = PI / 4 + (k * PI) / 2,
      q = (r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
    g.tube([q(5.37, 36.66), q(4.37, 37.74), q(3.57, 39.44), q(0.24, 47.2)], 0.085, 5, 0.05);
    g.push();
    g.sub(0, 0, 0, (k * PI) / 2);
    S();
    g.box(-0.52, 39.2, 1.5, 0.52, 40.6, 2.55, 'bd');
    g.mat(K.plain, 0x17120e, 0.8);
    g.quad([-0.34, 39.35, 2.56], [0.34, 39.35, 2.56], [0.34, 40.45, 2.56], [-0.34, 40.45, 2.56]);
    g.mat(K.tile, 0xffffff, 0.5);
    g.quad([-0.68, 40.5, 2.74], [0, 41.35, 2.74], [0, 41.35, 1.4], [-0.68, 40.5, 1.4]);
    g.quad([0, 41.35, 2.74], [0.68, 40.5, 2.74], [0.68, 40.5, 1.4], [0, 41.35, 1.4]);
    T();
    g.extrude(
      [
        [-0.6, 40.5],
        [0.6, 40.5],
        [0, 41.25],
      ],
      [],
      2.5,
      2.66,
    );
    g.pop();
  }
  g.mat(K.metal, [0.3, 0.42, 0.36], 0.5, 0.5);
  g.lathe(
    0,
    0,
    [
      [0.3, 47.1],
      [0.34, 47.3],
      [0.12, 47.6],
      [0.1, 48.3],
      [0.24, 48.5],
      [0.1, 48.7],
      [0.045, 48.8],
      [0.04, 51.2],
    ],
    8,
  );
  g.mat(K.brass, 0xffffff, 0.25, 0.9);
  g.tube(
    [
      [-0.9, 49.6, 0],
      [0.8, 49.6, 0],
    ],
    0.022,
    4,
  );
  g.quad([0.8, 49.42, 0], [1.15, 49.6, 0], [0.8, 49.78, 0], [0.86, 49.6, 0]);
  g.quad([0.86, 49.6, 0], [0.8, 49.78, 0], [1.15, 49.6, 0], [0.8, 49.42, 0]);
  g.quad([-0.9, 49.38, 0], [-0.6, 49.6, 0], [-0.9, 49.82, 0], [-1.12, 49.6, 0]);
  g.quad([-1.12, 49.6, 0], [-0.9, 49.82, 0], [-0.6, 49.6, 0], [-0.9, 49.38, 0]);
  g.ball(0, 51.55, 0, 0.34, 0.44, 12, 8, null, -1);
  g.ball(0.14, 51.42, 0, 0.26, 0.32, 10, 6, null, -1);
  g.mat(K.brass, [0.55, 0.75, 0.45], 0.3, 0.8);
  g.extrude(
    [
      [0, 0],
      [0.24, 0.16],
      [0.52, 0.2],
      [0.26, 0.04],
    ],
    [],
    -0.02,
    0.02,
    true,
  );
  /* the room is hollow: four walls that keep people in and rotor blades out */ const a = M.inn,
    b = W + 0.1;
  for (const [x0, z0, x1, z1] of [
    [-b, a, b, b],
    [-b, -b, b, -a],
    [-b, -a, -a, a],
    [a, -a, b, a],
  ])
    solidLocal(g, x0, z0, x1, z1, 29.2);
  for (const [x, z] of [
    [-3, 9],
    [3, 9],
  ])
    lightLocal(g, x, z, 0.8, 14, 1);
}
/* dials and hands are meshes of their own: they are seen from half the city and they move */
function mcFaces() {
  const M = MCLOCK;
  if ((!M.c && !M.s) || !M.x) return;
  const mx = new THREE.Matrix4().makeRotationY(M.yaw).setPosition(M.x, M.y, M.z),
    add = (m, n) => {
      m.matrixAutoUpdate = false;
      m.matrix.copy(mx);
      m.matrixWorldNeedsUpdate = true;
      m.receiveShadow = true;
      m.userData.lm = 'market ' + n;
      scene.add(m);
      return m;
    };
  M.dial = add(new THREE.Mesh(mcDialGeo(), mcDialMat()), 'dials');
  const h = new THREE.InstancedMesh(mcHandGeo(), MAT.kit, 8);
  h.castShadow = true;
  h.frustumCulled = false;
  M.hand = add(h, 'hands');
  M.hands(M.hour);
}
{
  const f = buildLandmarks;
  buildLandmarks = function () {
    f();
    mcFaces();
  };
}
{
  const f = landmarkRoofs;
  landmarkRoofs = function () {
    f();
    const M = MCLOCK;
    if (M.x)
      ROOF.lm.push({
        x: M.x,
        z: M.z,
        c: M.c,
        s: M.s,
        R: 9,
        box: [[-4.6, -4.6, 4.6, 4.6, 0, 36.6 + M.y]],
        rnd: [[0, 0, 5.3, 36.4, 0.3, 47.4]],
      });
  };
}
