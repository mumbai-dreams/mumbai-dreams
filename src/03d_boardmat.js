/* ============================================================
   03d  BOARDS IN THE WORLD: one draw call for every shop board in sight. A board far off shows a small picture of itself, one within
        reach its full painting; both are painted as you come near, one or two a frame. Letters that stand off their panel, carving and
        neon tubes have real depth: the eye ray is walked through the mask, so you see the sides of the letters as you pass
   ============================================================ */
const BST = ['tin', 'wall', 'peel', 'acr', 'flex', 'wood', 'neon', 'enam', 'bras', 'clot', 'glas', 'cut', 'blac', 'led', 'lamp'],
  BSI = {};
BST.forEach((k, i) => {
  BSI[k] = i;
});
/* L: every board of the streamed streets; only those in range are copied into the drawing (build) */
const BD = {
  max: 4200,
  n: 0,
  L: [],
  mesh: null,
  cur: null,
  near: null,
  far: null,
  nl: [],
  fc: [],
  a: {},
  t: 0,
  ms: 1.2,
  px: 1e9,
  pz: 1e9,
  pics: {},
  gen: 40,
  on: true,
  stat: { near: 0, far: 0 },
};
function boardTextures() {
  const lv = Q.level,
    hi = lv > 1,
    W = hi ? 1024 : 512,
    NL = [18, 26, 36, 44][lv],
    CW = hi ? 256 : 128,
    AW = hi ? 4096 : 2048,
    AH = hi ? (lv > 2 ? 4096 : 2048) : 1024;
  BD.W = W;
  BD.H = W / 4;
  BD.NL = NL;
  BD.CW = CW;
  BD.CH = CW / 4;
  BD.cols = AW / CW;
  BD.rows = AH / BD.CH;
  BD.NF = BD.cols * BD.rows;
  BD.R1 = [15, 19, 25, 32][lv];
  BD.R2 = lv > 2 ? 135 : 100;
  const gl = renderer.getContext(),
    arr = (w, h, n, srgb) => {
      const t = new THREE.DataArrayTexture(null, w, h, n);
      t.format = THREE.RGBAFormat;
      t.type = THREE.UnsignedByteType;
      t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      t.generateMipmaps = true;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.magFilter = THREE.LinearFilter;
      t.anisotropy = 8;
      t.source.dataReady = false;
      t.needsUpdate = true;
      renderer.initTexture(t);
      return t;
    };
  BD.near = arr(W, W / 4, NL, true);
  BD.mask = arr(W / 2, W / 8, NL, false);
  const f = (BD.far = new THREE.DataTexture(null, AW, AH, THREE.RGBAFormat));
  f.colorSpace = THREE.SRGBColorSpace;
  f.generateMipmaps = true;
  f.minFilter = THREE.LinearMipmapLinearFilter;
  f.magFilter = THREE.LinearFilter;
  f.anisotropy = 8;
  f.source.dataReady = false;
  f.needsUpdate = true;
  renderer.initTexture(f);
  /* cells must not bleed into each other: no mip smaller than a few pixels of a cell */ renderer.state.activeTexture(gl.TEXTURE0);
  const h = renderer.properties.get(f).__webglTexture;
  if (h) {
    renderer.state.bindTexture(gl.TEXTURE_2D, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, 3);
  }
  for (const t of [BD.near, BD.mask]) {
    const q = renderer.properties.get(t).__webglTexture;
    if (q) {
      renderer.state.bindTexture(gl.TEXTURE_2D_ARRAY, q);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAX_LEVEL, t === BD.near ? 6 : 5);
    }
  }
  const work = (w, h, n) =>
    Array.from({ length: n }, (_, i) => {
      const c = cv(Math.max(1, w >> i), Math.max(1, h >> i)),
        g = c.getContext('2d', { alpha: false, willReadFrequently: true });
      g.imageSmoothingQuality = 'high';
      return { c, g };
    });
  BD.wA = work(W, W / 4, 7);
  BD.wM = work(W / 2, W / 8, 6);
  BD.wF = work(CW, CW / 4, 4);
  BD.nl = new Array(NL).fill(null);
  BD.fc = new Array(BD.NF).fill(null);
}
/* hand a painted canvas and its smaller copies to the graphics card */
function putCanvas(tex, L, layer, x, y) {
  const gl = renderer.getContext(),
    h = renderer.properties.get(tex).__webglTexture;
  if (!h) return;
  const T = layer === undefined ? gl.TEXTURE_2D : gl.TEXTURE_2D_ARRAY;
  for (let i = 1; i < L.length; i++) L[i].g.drawImage(L[i - 1].c, 0, 0, L[i].c.width, L[i].c.height);
  renderer.state.activeTexture(gl.TEXTURE0);
  renderer.state.bindTexture(T, h);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  for (let i = 0; i < L.length; i++) {
    const c = L[i].c;
    if (layer === undefined) gl.texSubImage2D(T, i, x >> i, y >> i, gl.RGBA, gl.UNSIGNED_BYTE, c);
    else gl.texSubImage3D(T, i, 0, 0, layer, c.width, c.height, 1, gl.RGBA, gl.UNSIGNED_BYTE, c);
  }
}
/* [letters stand off by (m), gloss from afar, light from inside, cloth] by make */
const BSP = {
  tin: [0, 0.45],
  wall: [0, 0.05],
  peel: [0, 0.15],
  acr: [0, 0.75],
  flex: [0, 0.5],
  wood: [0.011, 0.4],
  neon: [0.03, 0.5],
  enam: [0, 0.9],
  bras: [0.016, 0.8],
  clot: [0, 0.02],
  glas: [0, 0.95],
  cut: [0.034, 0.5],
  blac: [0, 0.05],
  led: [0, 0.3],
  lamp: [0, 0.4],
};
function makeBoardMat() {
  const f = v => v.toFixed(4),
    dep = BST.map(k => f(BSP[k][0])),
    glo = BST.map(k => f(BSP[k][1])),
    n = BST.length;
  MAT.board = patch(std({ roughness: 0.6 }), 'board', {
    u: { uBA: { value: BD.near }, uBM: { value: BD.mask }, uBF: { value: BD.far } },
    vp: 'uniform float uTime,uRain; attribute vec4 iA,iB,iC,iD; varying vec2 vB; flat varying vec4 vJ,vK; flat varying vec3 vSz; varying vec3 vTb,vUb,vNb;',
    vb: `float cy_=cos(iA.w),sy_=sin(iA.w),ct_=cos(iB.w),st_=sin(iB.w); vec3 n0_=vec3(sy_,0.,cy_); vTb=vec3(cy_,0.,-sy_); vNb=n0_*ct_-vec3(0.,st_,0.); vUb=vec3(0.,ct_,0.)+n0_*st_; float rt_=step(31.5,iB.z),mk_=iB.z-rt_*32.;
 transformed=iA.xyz+vTb*position.x*iB.x+vUb*position.y*iB.y; vB=mix(position.xy*.5+.5,vec2(position.y*.5+.5,.5-position.x*.5),rt_); vSz=vec3(mix(iB.xy,iB.yx,rt_)*2.,rt_); vJ=vec4(mk_,iC.z,iC.w,iD.y); vK=vec4(iC.x,iC.y,clamp((uTime-iD.x)*2.5,0.,1.),iD.z);
 if(iD.w>.001){ /* a tied cloth: hangs in a shallow bow, belly out, and breathes */ float x_=position.x,w_=uTime*1.35+iC.w*40.; float b_=(1.-x_*x_)*(.55+.45*sin(w_*.63)); transformed.y-=(1.-x_*x_)*.05*iB.x; float o_=b_*.10+sin(w_+x_*5.+position.y*1.3)*.030*(1.-x_*x_); transformed+=n0_*o_*iD.w*(1.+uRain); vNb=normalize(vNb-vTb*(cos(w_+x_*5.+position.y*1.3)*.16-x_*.14)*iD.w); }
 vNormal=normalize((viewMatrix*vec4(vNb,0.)).xyz);`,
    fp: `precision highp sampler2DArray; uniform highp sampler2DArray uBA,uBM; uniform sampler2D uBF; varying vec2 vB; flat varying vec4 vJ,vK; flat varying vec3 vSz; varying vec3 vTb,vUb,vNb;
const float BDEP[${n}]=float[${n}](${dep}); const float BGLO[${n}]=float[${n}](${glo});
vec3 bFar(vec2 u,float c,vec2 dx,vec2 dy){ const vec2 G=vec2(${BD.cols}.,${BD.rows}.),S=vec2(${BD.CW}.,${BD.CH}.); float l=clamp(.5*log2(max(max(dot(dx*S,dx*S),dot(dy*S,dy*S)),1e-6)),0.,3.); vec2 m=exp2(l)*.5/S; u=clamp(u,m,1.-m); return textureGrad(uBF,(vec2(mod(c,G.x),floor(c/G.x))+vec2(u.x,1.-u.y))/G,dx/G,dy/G).rgb; }`,
    map: `int si_=int(vJ.x+.5); float ds_=distance(vWPos,cameraPosition); vec3 vw_=(vWPos-cameraPosition)/ds_; vec3 rd_=vec3(dot(vw_,vTb),dot(vw_,vUb),dot(vw_,vNb)); if(vSz.z>.5) rd_.xy=vec2(rd_.y,-rd_.x); vec2 sz_=vSz.xy,uv_=vB,dx_=dFdx(vB),dy_=dFdy(vB); bool nr_=vK.x>-.5; float ly_=max(vK.x,0.),dp_=BDEP[si_],kind_=0.,led_=0.; vec3 bn_=vec3(0.,0.,1.),bk_=vec3(0.,0.,BGLO[si_]),col_; float halo_=0.;
 if(si_==14){ /* the lit side of the lamps: vK.w round shades in a row, or one long tube (0) */ col_=vJ.z<.5?vec3(1.,.80,.52):vec3(.90,.97,1.); if(vK.w>.5){ vec2 c_=vec2((fract(vB.x*vK.w)-.5)*sz_.x/vK.w,(vB.y-.5)*sz_.y); float l_=length(c_); if(l_>.062) discard; col_*=mix(1.25,.55,smoothstep(.02,.062,l_)); } else if(abs(vB.x-.5)>.485) col_=vec3(.05); }
 else if(si_==13){ /* a moving line of light-emitting diodes: 24 rows of dots. The text is one long strip, folded into four rows of the picture; vK.w = how many of them are full */ float as_=sz_.x/sz_.y; vec2 g_=vec2(as_*24.,24.),c_=(floor(uv_*g_)+.5)/g_; float ps_=mod(c_.x*as_/16.+uTime*(.045+.025*vJ.z)+vJ.z*4.,max(vK.w,.5)),rw_=floor(ps_); vec2 q_=vec2(fract(ps_),1.-(rw_+1.-c_.y)*.25),e_=vec2(as_/16.,.25);
  col_=nr_?textureLod(uBA,vec3(q_.x,1.-q_.y,ly_),1.4).rgb:bFar(q_,vK.y,dx_*e_,dy_*e_); vec2 f_=fract(uv_*g_)-.5; float pw_=max(length(dx_*g_),length(dy_*g_)); led_=mix(1.-smoothstep(.26,.46,length(f_)),.42,clamp(pw_*1.2-.2,0.,1.)); bk_=vec3(0.,1.,.25); }
 else { vec3 far_=bFar(uv_,vK.y,dx_,dy_); col_=far_;
  if(nr_){ vec2 fl_=vec2(1.,-1.);
#define HM(p) textureGrad(uBM,vec3((p).x,1.-(p).y,ly_),dx_*fl_,dy_*fl_).r
   if(dp_>.001&&ds_<18.&&uReflOn>.5){ vec2 s_=rd_.xy/max(-rd_.z,.16)*dp_/sz_; bool cv_=si_==5; float h_=HM(uv_); if(cv_) h_=1.-h_; if(h_<.5){ float t_=1.,a_=0.; bool hit_=false; if(si_!=6) for(int i=1;i<=9;i++){ float q=float(i)/9.; float v=HM(uv_+s_*q); if(cv_) v=1.-v; if(v>.5){ t_=q; hit_=true; break; } a_=q; } if(hit_){ for(int i=0;i<3;i++){ float m=.5*(a_+t_); float v=HM(uv_+s_*m); if(cv_) v=1.-v; if(v>.5) t_=m; else a_=m; } kind_=2.; uv_+=s_*t_; vec2 e=1.6/vec2(textureSize(uBM,0).xy); vec2 gr=vec2(HM(uv_+vec2(e.x,0.))-HM(uv_-vec2(e.x,0.)),HM(uv_+vec2(0.,e.y))-HM(uv_-vec2(0.,e.y))); if(cv_) gr=-gr; bn_=normalize(vec3(-gr/(length(gr)+1e-3),.25)); uv_+=s_*.05; } else uv_+=s_; } else kind_=1.; }
   vec4 mk_=textureGrad(uBM,vec3(uv_.x,1.-uv_.y,ly_),dx_*fl_,dy_*fl_); bk_=mk_.rgb; vec3 nc_=textureGrad(uBA,vec3(uv_.x,1.-uv_.y,ly_),dx_*fl_,dy_*fl_).rgb; col_=mix(far_,nc_,vK.z);
   if(dp_>.001){ vec2 e=2.2/vec2(textureSize(uBM,0).xy); vec2 gr=vec2(HM(uv_+vec2(e.x,0.))-HM(uv_-vec2(e.x,0.)),HM(uv_+vec2(0.,e.y))-HM(uv_-vec2(0.,e.y))); if(kind_<1.5) bn_=normalize(vec3(-gr*(si_==6?1.2:.75)*(si_==5?-1.:1.),1.)); if(kind_<.5&&si_!=5){ /* what stands off the panel shades it, and light behind the letters washes over it */ float sh_=HM(uv_+vec2(-.006,.020)*dp_*28./sz_.y*vec2(sz_.y/sz_.x,1.)); col_*=1.-.5*sh_*(si_==6?0.:1.); vec4 b4_=textureLod(uBM,vec3(uv_.x,1.-uv_.y,ly_),3.6); halo_=si_==11?b4_.r*b4_.g*2.2:0.; } else if(kind_>1.5) col_*=si_==5?.55:si_==11?.62:.55; } }
 } diffuseColor.rgb=col_;
 vec4 nw_=texture2D(uNoise,vB*vec2(sz_.x,sz_.y)*vec2(.21,.33)+vJ.z*7.); if(si_==4||si_==9){ vec2 w_=(texture2D(uNoise,vB*sz_*.23+vJ.z*5.+vec2(.02,0.)).rg-nw_.rg); bn_.xy+=w_*(si_==4?1.1:2.2); } else if(si_==0||si_==2) bn_.xy+=(nw_.gb-.5)*.10; bn_=normalize(bn_); diffuseColor.rgb*=.90+.22*nw_.g;`,
    rough: 'roughnessFactor=clamp(mix(.94,.05,bk_.b)+(nw_.a-.5)*.12,.04,1.); if(led_>0.) roughnessFactor=.6;',
    metal: 'metalnessFactor=(si_==8&&bk_.r>.5||si_==10&&bk_.b<.75&&nr_)?.92:0.;',
    norm: 'vec2 nx_=vSz.z>.5?vec2(-bn_.y,bn_.x):bn_.xy; normal=normalize((viewMatrix*vec4(vTb*nx_.x+vUb*nx_.y+vNb*bn_.z,0.)).xyz);',
    emis: `{ float li_=vJ.y*uGlow; vec3 al_=diffuseColor.rgb; if(si_==14) totalEmissiveRadiance+=al_*vJ.y*max(uGlow,.12)*(vK.w>.5?7.:5.); else if(si_==13) totalEmissiveRadiance+=col_*led_*vJ.y*max(uGlow,.35)*2.3; else if(si_==6){ float fk_=step(.04,fract(sin(floor(uTime*9.)+vJ.z*91.)*43.7))+step(vJ.z,.86); totalEmissiveRadiance+=al_*(nr_?mix(.55,3.1,bk_.g):2.0)*vJ.y*max(uGlow,.30)*min(1.,fk_); }
 else if(vJ.w>.5&&vJ.w<1.5){ float tb_=.80+.20*cos((vB.y-.5)*6.28); totalEmissiveRadiance+=al_*li_*tb_*1.15; }
 else if(vJ.w>1.5){ /* lamps on arms above the board */ float n_=max(1.,vK.w),s_=0.; vec2 pm_=vSz.z>.5?vec2(1.-vB.y,vB.x)*sz_.yx:vB*sz_; vec2 sm_=vSz.z>.5?sz_.yx:sz_; for(int i=0;i<5;i++){ if(float(i)>=n_) break; vec2 d_=vec2(pm_.x-(float(i)+.5)/n_*sm_.x,sm_.y-pm_.y+.12); s_+=1./(.45+d_.x*d_.x*5.+d_.y*d_.y*2.2); } vec3 lc_=vJ.w>2.5?vec3(.86,.95,1.):vec3(1.,.74,.44); totalEmissiveRadiance+=al_*lc_*s_*li_*.62*max(.25,bn_.z+bn_.y*.5); if(bk_.b>.6) totalEmissiveRadiance+=lc_*s_*li_*.025; }
 if(si_==11&&nr_){ totalEmissiveRadiance+=vec3(1.,.93,.80)*halo_*li_*.9; if(kind_>.5&&bk_.g>.4) totalEmissiveRadiance+=al_*li_*(kind_>1.5?.5:1.25); } }`,
  });
}
function buildBoards() {
  /* a test without a graphics card: keep the records, paint nothing */ if (
    !renderer.state ||
    typeof renderer.state.activeTexture !== 'function'
  ) {
    BD.on = false;
    BD.stock = { tin: [0] };
    for (const k of ['iA', 'iB', 'iC', 'iD']) BD.a[k] = { setXYZW() {} };
    return;
  }
  boardTextures();
  makeBoardMat();
  const N = BD.max,
    p = new THREE.PlaneGeometry(2, 2, 8, 1),
    g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', p.attributes.position);
  g.setAttribute('normal', p.attributes.normal);
  g.setAttribute('uv', p.attributes.uv);
  g.setIndex(p.index);
  BD.a = {};
  for (const k of ['iA', 'iB', 'iC', 'iD']) {
    const a = (BD.a[k] = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4));
    a.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute(k, a);
  }
  g.instanceCount = 0;
  const m = (BD.mesh = new THREE.Mesh(g, MAT.board));
  m.frustumCulled = false;
  m.receiveShadow = true;
  m.castShadow = false;
  m.matrixAutoUpdate = false;
  scene.add(m);
  /* boards too far off to read wear one of forty stock faces */ const w = BD.wF;
  for (let i = 0; i < BD.gen; i++) {
    const st = ['tin', 'flex', 'acr', 'tin', 'flex', 'acr', 'peel', 'wood', 'glas', 'cut', 'enam', 'clot', 'neon', 'bras', 'wall', 'led'][
        i % 16
      ],
      t = (i * 23 + 7) % TRADES.length;
    paintBoard(w[0].g, null, st, shopName(t, i * 17 + 3, i * 91), 4, i * 57 + 11, { age: 0.4 });
    BD.fc[i] = { stock: st };
    putCanvas(BD.far, w, undefined, (i % BD.cols) * BD.CW, Math.floor(i / BD.cols) * BD.CH);
  }
  BD.stock = {};
  for (let i = 0; i < BD.gen; i++) (BD.stock[BD.fc[i].stock] = BD.stock[BD.fc[i].stock] || []).push(i);
}
/* o: { x, y, z, yaw, w, h, st (make), q (names), sd, light, mode 0 dark 1 lit from inside 2 warm lamps 3 cold lamps, n lamps, tilt, rot, wave, age, far (how far it is worth drawing) }. dropBoard gives the place back */
function addBoard(o) {
  if (!BD.stock) return null;
  const r = Object.assign(
      {
        i: BD.L.length,
        near: -1,
        cell: -1,
        tilt: 0,
        rot: 0,
        wave: 0,
        light: 0,
        mode: 0,
        n: 3,
        on: 1,
        range: 400,
        d: 999,
        v: new Float32Array(16),
      },
      o,
    ),
    S = BD.stock[r.st] || BD.stock.tin;
  r.stock = S[Math.floor(hash(r.sd * 3 + 1) * S.length)];
  BD.L.push(r);
  const v = r.v;
  v[0] = r.x;
  v[1] = r.y;
  v[2] = r.z;
  v[3] = r.yaw;
  v[4] = r.w / 2;
  v[5] = r.h / 2;
  v[6] = BSI[r.st] + (r.rot ? 32 : 0);
  v[7] = r.tilt;
  boardState(r);
  BD.look = true;
  return r;
}
function boardState(r) {
  const v = r.v;
  v[8] = r.near;
  v[9] = r.cell >= 0 ? r.cell : r.stock;
  v[10] = r.light * r.on;
  v[11] = r.st === 'lamp' ? r.cold || 0 : hash(r.sd * 11 + 5);
  v[12] = r.t0 ?? -9;
  v[13] = r.mode;
  v[14] = r.st === 'led' ? r.len || 2 : r.n;
  v[15] = r.wave;
  BD.dirty = true;
}
function dropBoard(r) {
  if (!r || BD.L[r.i] !== r) return;
  if (r.near >= 0) BD.nl[r.near] = null;
  if (r.cell >= 0) BD.fc[r.cell] = null;
  const l = BD.L.pop();
  if (l !== r) {
    BD.L[r.i] = l;
    l.i = r.i;
  }
  r.i = -1;
  r.near = r.cell = -1;
  BD.dirty = true;
}
/* the drawing: whatever is in range, packed together */
function boardPack() {
  BD.dirty = false;
  const A = [BD.a.iA.array, BD.a.iB.array, BD.a.iC.array, BD.a.iD.array];
  let n = 0;
  for (const r of BD.L) {
    if (r.d > r.range) continue;
    if (n >= BD.max) break;
    const v = r.v,
      k = n * 4;
    for (let q = 0; q < 4; q++) {
      const a = A[q],
        o = q * 4;
      a[k] = v[o];
      a[k + 1] = v[o + 1];
      a[k + 2] = v[o + 2];
      a[k + 3] = v[o + 3];
    }
    n++;
  }
  BD.n = n;
  for (const a of Object.values(BD.a)) {
    a.clearUpdateRanges();
    a.addUpdateRange(0, n * 4);
    a.needsUpdate = true;
  }
  BD.mesh.geometry.instanceCount = n;
  BD.mesh.visible = n > 0;
}
const picsOf = r => {
  const k = r.q && r.st === 'flex' ? BPICS[r.q.k] : null;
  if (!k) return null;
  const L = k.map(q => BD.pics[q]).filter(Boolean);
  return L.length ? L : null;
};
function paintNear(r, l) {
  const old = BD.nl[l];
  if (old) {
    old.near = -1;
    boardState(old);
  }
  const P = paintBoard(BD.wA[0].g, BD.wM[0].g, r.st, r.q, r.as || (r.rot ? r.h / r.w : r.w / r.h), r.sd, { age: r.age, pics: picsOf(r) });
  putCanvas(BD.near, BD.wA, l);
  putCanvas(BD.mask, BD.wM, l);
  BD.nl[l] = r;
  r.near = l;
  r.t0 = GU.uTime.value;
  r.len = P.len || 2;
  boardState(r);
  BD.stat.near++;
}
function paintFar(r, c) {
  const P = paintBoard(BD.wF[0].g, null, r.st, r.q, r.as || (r.rot ? r.h / r.w : r.w / r.h), r.sd, { age: r.age, pics: picsOf(r) });
  putCanvas(BD.far, BD.wF, undefined, (c % BD.cols) * BD.CW, Math.floor(c / BD.cols) * BD.CH);
  BD.fc[c] = r;
  r.cell = c;
  r.len = P.len || 2;
  boardState(r);
  BD.stat.far++;
}
/* which boards deserve paint: looked at a few times a second. all: paint the lot now (after a jump, or for a picture) */
function boardStep(px, pz, all) {
  if (!BD.mesh || !BD.on || !signFonts.ok) return;
  const jump = hyp(px - BD.px, pz - BD.pz) > 45;
  if (jump) all = Math.max(all || 0, 26);
  BD.px = px;
  BD.pz = pz;
  if (--BD.t < 0 || all || BD.look) {
    BD.t = 12;
    BD.look = false;
    const N = [],
      F = [],
      R1 = BD.R1,
      R2 = BD.R2;
    for (const r of BD.L) {
      const dx = r.x - px,
        dz = r.z - pz,
        d = Math.sqrt(dx * dx + dz * dz),
        was = r.d > r.range;
      r.d = d;
      if (was !== d > r.range) BD.dirty = true;
      if (r.st === 'lamp') continue;
      /* its back is no use to anybody */ const fr = -(dx * Math.sin(r.yaw) + dz * Math.cos(r.yaw));
      if (d < R1 && fr > -1) N.push(r);
      if (r.cell < 0 && d < R2 && fr > -4) F.push(r);
      if (r.cell >= 0 && d > R2 * 1.35) {
        BD.fc[r.cell] = null;
        r.cell = -1;
        boardState(r);
      }
      if (r.near >= 0 && (d > R1 * 1.3 || fr < -3)) {
        BD.nl[r.near] = null;
        r.near = -1;
        boardState(r);
      }
    }
    N.sort((a, b) => a.d - b.d);
    F.sort((a, b) => a.d - b.d);
    BD.qN = N.slice(0, BD.NL).filter(r => r.near < 0);
    BD.qF = F;
  }
  const t = performance.now();
  let k = 0;
  const lim = all || 6;
  while (k < lim) {
    let r = BD.qF && BD.qF.length && (!(BD.qN && BD.qN.length) || BD.qF[0].d < 40) ? BD.qF.shift() : null;
    if (r) {
      if (r.i < 0 || r.cell >= 0) continue;
      let c = BD.fcI || BD.gen,
        q = 0;
      while (q < BD.NF && BD.fc[c]) {
        c = c + 1 < BD.NF ? c + 1 : BD.gen;
        q++;
      }
      if (q >= BD.NF) {
        /* full: take the farthest one's */ let b = null;
        for (const s of BD.fc) if (s && s.v && (!b || s.d > b.d)) b = s;
        if (!b || b.d < r.d + 8) {
          BD.qF.length = 0;
          continue;
        }
        c = b.cell;
        b.cell = -1;
        boardState(b);
        BD.fc[c] = null;
      }
      BD.fcI = c;
      paintFar(r, c);
      k++;
    } else if (BD.qN && BD.qN.length) {
      r = BD.qN.shift();
      if (r.i < 0 || r.near >= 0) continue;
      let l = BD.nl.indexOf(null);
      if (l < 0) {
        let b = null;
        for (const s of BD.nl) if (!b || s.d > b.d) b = s;
        if (b.d < r.d + 1) {
          BD.qN.length = 0;
          continue;
        }
        l = b.near;
      }
      paintNear(r, l);
      k += 3;
    } else break;
    if (!all && performance.now() - t > BD.ms) break;
  }
  if (BD.dirty) boardPack();
}
/* pictures of the goods for printed boards: the models the shops sell, photographed (18d) */
const BPICS = {
  veg: ['thali', 'dosa', 'idli'],
  tea: ['chai', 'bunmaska', 'samosa'],
  general: ['biscuit', 'soap', 'chips'],
  medical: ['tablets', 'syrup', 'balm'],
  vada: ['vada', 'samosa', 'misal'],
  tailor: ['shirt', 'pantk', 'safari'],
  irani: ['chai2', 'bunmaska', 'cake'],
  sweets: ['sweetbox', 'ladoo', 'jalebi'],
  electric: ['bulb', 'fan', 'torch'],
  books: ['book3', 'comic', 'notebook'],
  paan: ['paan', 'coconutw', 'elaichi'],
  saree: ['saree', 'paithani', 'nauvari'],
  optical: ['aviator', 'roundg', 'wayfarer'],
  juice: ['mosambi', 'melon', 'falooda'],
  shoes: ['runner', 'leathers', 'kolhapuri'],
  kirana: ['atta', 'haldi', 'papad'],
  bangles: ['bangles', 'lac', 'goldset'],
  photo: ['camera', 'frame'],
  bakery: ['pavs', 'cake', 'khari'],
  malvani: ['fishthali', 'curry', 'solkadhi'],
  stationery: ['notebook', 'pen', 'book4'],
  masala: ['mirchi', 'haldi', 'goda'],
  gift: ['teddy', 'frame', 'card'],
  coffee: ['coffee', 'coldcoffee'],
  tv: ['bigradio', 'radio'],
  jewel: ['goldset', 'nath', 'kada'],
  dairy: ['milk', 'chaas', 'aamras'],
  garments: ['shirtblue', 'checks', 'tee'],
  toys: ['teddy'],
  sports: ['bat', 'it_hockey'],
  dryfruit: ['dryfruit', 'kesar'],
  attar: ['perfume'],
  watch: ['watchs', 'watchl', 'clock'],
  umbrella: ['umbrella', 'umbrellar'],
  fruit: ['it_crate', 'fruitplate'],
  cloth: ['kurtacloth', 'dupatta'],
};
/* taken a few at a time while the title is on the screen, so nothing waits for them */
function boardPics() {
  if (typeof warePics !== 'function' || BD.picDone) return;
  const want = [...new Set(Object.values(BPICS).flat())].filter(k => !BD.pics[k] && WARE[k]);
  if (!want.length) {
    BD.picDone = 1;
    return;
  }
  const L = want.slice(0, 8);
  try {
    warePics(L);
  } catch (e) {
    BD.picDone = 1;
    console.warn('board pictures', e.message);
    return;
  }
  for (const k of L) if (WPIC[k]) BD.pics[k] = WPIC[k];
}
HOOK.load.push(async () => {
  await signFonts.p;
  buildBoards();
});
{
  let t = 90;
  HOOK.draw.push(() => {
    const a = ATTRACT.on;
    if (a && !CHEAP && (t -= 1) < 0) {
      t = 45;
      boardPics();
    }
    boardStep(a ? camera.position.x : PL.x, a ? camera.position.z : PL.z);
  });
}
