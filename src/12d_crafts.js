/* ============================================================
   12d  CRAFT: helicopters and boats. Meshes from 12d_craftdata.js, skins painted here in metres,
        one instanced draw per model and level of detail
   ============================================================ */
let CMOD = null;
const CR = { types: {}, tex: { value: null }, hgt: { value: null }, S: 0 };
async function loadCraftModels() {
  const D = (CMOD = CRAFTDATA),
    u = b64(D.bin);
  D.bin = null;
  D.buf = new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  const l = c => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  D.col = D.mats.map(m => m.slice(0, 3).map(c => Math.round(Math.sqrt(l(c)) * 255)));
  D.srf = D.mats.map(m => [m[3], Math.round(m[4] * 255), Math.round(m[5] * 255), m[6]]);
}
function craftGeo(h) {
  const B = CMOD.buf,
    n = h.nv,
    p = new Float32Array(n * 3),
    nr = new Int8Array(n * 4),
    c = new Uint8Array(n * 4),
    f = new Uint8Array(n * 4),
    uv = new Float32Array(n * 2);
  let o = h.o;
  const run = fn => {
    let a = 0;
    for (let i = 0; i < n; i++) {
      const z = B[o + i] | (B[o + n + i] << 8);
      a = ((a + ((z >>> 1) ^ -(z & 1))) << 16) >> 16;
      fn(i, a);
    }
    o += n * 2;
  };
  for (let k = 0; k < 3; k++)
    run((i, a) => {
      p[i * 3 + k] = a * h.s;
    });
  const sb = v => (v > 127 ? v - 256 : v);
  for (let i = 0; i < n; i++) {
    let x = sb(B[o + i]) / 127,
      y = sb(B[o + n + i]) / 127,
      z = 1 - Math.abs(x) - Math.abs(y);
    if (z < 0) {
      const t = x;
      x = (1 - Math.abs(y)) * (x >= 0 ? 1 : -1);
      y = (1 - Math.abs(t)) * (y >= 0 ? 1 : -1);
    }
    const l = 127 / (Math.hypot(x, y, z) || 1);
    nr[i * 4] = x * l;
    nr[i * 4 + 1] = y * l;
    nr[i * 4 + 2] = z * l;
    const m = B[o + 2 * n + i],
      C = CMOD.col[m],
      S = CMOD.srf[m];
    c[i * 4] = C[0];
    c[i * 4 + 1] = C[1];
    c[i * 4 + 2] = C[2];
    c[i * 4 + 3] = B[o + 3 * n + i];
    f[i * 4] = S[0];
    f[i * 4 + 1] = S[1];
    f[i * 4 + 2] = S[2];
    f[i * 4 + 3] = S[3];
  }
  o += n * 4;
  for (let k = 0; k < 2; k++)
    run((i, a) => {
      const kd = f[i * 4 + 3];
      uv[i * 2 + k] = kd === 1 || kd === 3 || kd === 4 ? a / 32767 : a / 1024 / (KIT_M[f[i * 4]] || 1);
    });
  const m = h.ni,
    ix = n < 65536 ? new Uint16Array(m) : new Uint32Array(m);
  let hw = -1;
  for (let i = 0; i < m; i++) {
    const a = hw + 1 - (B[o + i] | (B[o + m + i] << 8) | (B[o + 2 * m + i] << 16));
    ix[i] = a;
    if (a > hw) hw = a;
  }
  const g = new THREE.BufferGeometry(),
    at = (k, a, s, norm) => g.setAttribute(k, new THREE.BufferAttribute(a, s, norm));
  at('position', p, 3, false);
  at('normal', nr, 4, true);
  at('aCol', c, 4, true);
  at('aSrf', f, 4, true);
  at('uv', uv, 2, false);
  g.setIndex(new THREE.BufferAttribute(ix, 1));
  g.computeBoundingSphere();
  return g;
}
/* ---------- materials ---------- */
function makeCraftMaterials() {
  const U = { uCrA: CR.tex, uCrH: CR.hgt };
  MAT.craft = patch(
    new THREE.MeshPhysicalMaterial({ roughness: 1, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, side: THREE.DoubleSide }),
    'craft',
    {
      u: U,
      tinted: true,
      vp: 'attribute vec4 aSrf; attribute vec4 aCol; varying vec4 vSrf; varying vec3 vCol; varying vec2 vKuv; varying vec3 vOb; varying float vAo; varying vec4 vSt;\n#ifdef USE_INSTANCING\n attribute vec4 aState;\n#endif\n',
      vb: 'vSrf=aSrf; vCol=aCol.rgb*aCol.rgb; vAo=aCol.a; vKuv=uv; vOb=position;\n#ifdef USE_INSTANCING\n vSt=aState; /* rotor blades hang at rest and cone up in flight */ if(aState.w<-.5&&aState.w>-2.) transformed.y+=(aState.w+1.)*dot(position.xz,position.xz)*.04;\n#else\n vSt=vec4(0.,1.,0.,0.);\n#endif\n',
      fp:
        'precision highp sampler2DArray; uniform sampler2DArray uKitA,uKitN,uCrA,uCrH; varying vec4 vSrf; varying vec3 vCol; varying vec2 vKuv; varying vec3 vOb; varying float vAo; varying vec4 vSt;' +
        COTAN,
      map: `float kd=floor(vSrf.w*255.+.5),ly=floor(vSrf.x*255.+.5); vec2 dx_=dFdx(vKuv),dy_=dFdy(vKuv); vec4 kN=vec4(.5,.5,.5,0.),hT=vec4(.5,.5,0.,1.); vec2 bmp=vec2(0.); float lac=step(.5,kd)*step(kd,1.5),atl=max(lac,step(2.5,kd)*step(kd,4.5)); vec3 lit=vec3(0.);
 if(atl>.5){ float lv=floor(vSt.x+.5),hl=max(0.,lv-1.); vec4 cA=textureGrad(uCrA,vec3(vKuv,lv),dx_,dy_); hT=textureGrad(uCrH,vec3(vKuv,hl),dx_,dy_); float e=1./float(textureSize(uCrH,0).x); bmp=vec2(hT.r-textureGrad(uCrH,vec3(vKuv+vec2(e,0.),hl),dx_,dy_).r,hT.r-textureGrad(uCrH,vec3(vKuv+vec2(0.,e),hl),dx_,dy_).r)*2.2; diffuseColor.rgb=cA.rgb*vCol; lit=cA.rgb; }
 else if(kd<.5||kd>4.5){ vec4 kA=textureGrad(uKitA,vec3(vKuv,ly),dx_,dy_); kN=textureGrad(uKitN,vec3(vKuv,ly),dx_,dy_); bmp=kN.xy*2.-1.; diffuseColor.rgb=kA.rgb*vCol*(.55+.45*kA.a); }
 else diffuseColor.rgb=vCol;
 if(vSt.w<-.5){ float rr_=vSt.w<-2.?length(vOb.yz)*4.:length(vOb.xz); if(rr_>.82&&h21(floor(gl_FragCoord.xy)+fract(uTime)*17.)<vSt.y*1.02) discard; }
 float soot_=vSt.z*smoothstep(.25,.62,texture2D(uNoise,vOb.xz*.31+vOb.y*vec2(.17,.23)).r*.6+vSt.z*.62); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.011,.010,.009),soot_); float wtop=uWet*smoothstep(.4,.9,normalize(cross(dFdx(vWPos),dFdy(vWPos))+vec3(0.,1e-9,0.)).y); if(kd<.5||kd>4.5) diffuseColor.rgb*=mix(1.,.78,wtop);`,
      rough:
        'roughnessFactor=atl>.5?clamp(vSrf.y*hT.g*2.,.03,1.):kd<.5||kd>4.5?clamp(kN.b*vSrf.y*2.*mix(1.,.62,wtop),.04,1.):vSrf.y; roughnessFactor=mix(roughnessFactor,.92,soot_);',
      metal: 'metalnessFactor=mix(max(vSrf.z,atl*hT.b),0.,soot_);',
      norm: `if(kd<1.5||kd>2.5) normal=bumpN(normal,-vViewPosition,vKuv,bmp,atl>.5?1.:.8); if(lac>.5&&uWet>.2){ vec2 dq=vOb.xz*17.+vOb.y*vec2(13.,9.); float dn=texture2D(uNoise,dq*.11).a; vec2 dd=vec2(dFdx(dn),dFdy(dn)); normal=normalize(normal-vec3(dd,0.)*.55*(1.-smoothstep(6.,26.,length(vViewPosition)))*step(.62,dn)); }`,
      phys: '/* paint shines through its lacquer, hardly by itself */ material.clearcoat=lac*(1.-soot_)*(1.-hT.b)*(1.-smoothstep(.62,.95,hT.g)); material.specularColor*=mix(1.,.18,material.clearcoat*(1.-metalnessFactor));',
      ao: `float ao_=vAo, so_=smoothstep(.05,.75,vAo); reflectedLight.indirectDiffuse*=ao_; reflectedLight.directDiffuse*=mix(.6,1.,ao_); reflectedLight.indirectSpecular*=so_; reflectedLight.directSpecular*=mix(.4,1.,so_);
#ifdef USE_CLEARCOAT
 clearcoatSpecularIndirect*=so_; clearcoatSpecularDirect*=mix(.4,1.,so_);
#endif
`,
      emis: `clearcoatNormal=normal; if(kd>1.5&&kd<2.5&&vSt.z<.5){ float k=0.,ph=vWPos.x*.013,t1=fract(uTime*.95+ph),t2=fract(uTime*.8+ph+.4); if(ly<2.5) k=5.*vSt.y; else if(ly<3.5) k=(.6+26.*smoothstep(.10,.0,abs(t1-.1)))*vSt.y; else if(ly<4.5) k=.15+30.*vSt.w; else if(ly<5.5) k=34.*vSt.y*step(min(abs(t2-.05),abs(t2-.16)),.018); else if(ly<6.5) k=4.*vSt.y; else k=1.5*vSt.y; totalEmissiveRadiance+=vCol*k*uGlow; } if(kd>3.5&&kd<4.5) totalEmissiveRadiance+=lit*lit*1.5*vSt.y*(1.-vSt.z)*uGlow;`,
    },
  );
  MAT.cglass = patch(
    std({
      color: 0x0d1a1c,
      roughness: 0.03,
      transparent: true,
      opacity: 0.2,
      envMapIntensity: 1.5,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    'cglass',
    {
      phys: 'material.specularColor=vec3(.10);',
      emis: 'float fr=pow(clamp(1.-abs(dot(normalize(vViewPosition),normal)),0.,1.),2.6); diffuseColor.a=mix(.17,.86,fr);',
    },
  );
  PROBE.mats.push(MAT.craft, MAT.cglass);
}
/* ---------- skins: colour and relief drawn on canvases, straight into two texture arrays ---------- */
function craftArray(n, S, srgbOn, paint) {
  const gl = renderer.getContext(),
    t = new THREE.DataArrayTexture(null, S, S, n);
  t.format = THREE.RGBAFormat;
  t.type = THREE.UnsignedByteType;
  t.colorSpace = srgbOn ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.anisotropy = 8;
  t.source.dataReady = false;
  t.needsUpdate = true;
  renderer.initTexture(t);
  for (let i = 0; i < n; i++) {
    const c = paint(i);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, renderer.properties.get(t).__webglTexture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, S, S, 1, gl.RGBA, gl.UNSIGNED_BYTE, c);
  }
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  renderer.resetState();
  return t;
}
/* a pen that works in metres on one piece of the sheet: x along the hull, y up */
class Pen {
  constructor(g, R, k) {
    this.g = g;
    this.R = R;
    this.k = k;
  }
  on(n) {
    const [x, y, D, a0, b1, w, h] = this.R[n],
      g = this.g,
      k = this.k;
    g.setTransform(k, 0, 0, k, 0, 0);
    g.restore();
    g.save();
    g.setTransform(k, 0, 0, k, 0, 0);
    g.beginPath();
    g.rect(x - 3, y - 3, w + 6, h + 6);
    g.clip();
    g.transform(D, 0, 0, -D, x - a0 * D, y + b1 * D);
    this.px = 1 / D / k;
    this.b = [a0, b1 - h / D, a0 + w / D, b1];
    return this;
  }
  fill(c, a = 1) {
    const g = this.g,
      b = this.b;
    g.globalAlpha = a;
    g.fillStyle = c;
    g.fillRect(b[0] - 0.02, b[1] - 0.02, b[2] - b[0] + 0.04, b[3] - b[1] + 0.04);
    g.globalAlpha = 1;
    return this;
  }
  poly(P, c, a = 1) {
    const g = this.g;
    g.globalAlpha = a;
    g.fillStyle = c;
    g.beginPath();
    P.forEach((p, i) => (i ? (p.length > 2 ? g.bezierCurveTo(...p) : g.lineTo(p[0], p[1])) : g.moveTo(p[0], p[1])));
    g.closePath();
    g.fill();
    g.globalAlpha = 1;
    return this;
  }
  line(P, w, c, a = 1) {
    const g = this.g;
    g.globalAlpha = a;
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    P.forEach((p, i) => (i ? (p.length > 2 ? g.bezierCurveTo(...p) : g.lineTo(p[0], p[1])) : g.moveTo(p[0], p[1])));
    g.stroke();
    g.globalAlpha = 1;
    return this;
  }
  text(t, x, y, h, c, font = '700 ', fam = '"Khand"', al = 'center', sx = 1, rot = 0) {
    const g = this.g;
    g.save();
    g.translate(x, y);
    if (rot) g.rotate(rot);
    g.scale((h / 100) * sx, -h / 100);
    g.font = font + '100px ' + fam + ',sans-serif';
    g.textAlign = al;
    g.textBaseline = 'middle';
    g.fillStyle = c;
    g.fillText(t, 0, 0);
    g.restore();
    return this;
  }
  dots(P, r, c, a = 1) {
    const g = this.g;
    g.globalAlpha = a;
    g.fillStyle = c;
    g.beginPath();
    for (const [x, y] of P) {
      g.moveTo(x + r, y);
      g.arc(x, y, r, 0, TAU);
    }
    g.fill();
    g.globalAlpha = 1;
    return this;
  }
  noise(tile, m, op, a) {
    const g = this.g;
    g.save();
    g.globalCompositeOperation = op;
    g.globalAlpha = a;
    const p = g.createPattern(tile, 'repeat');
    {
      const k = m / tile.width;
      p.setTransform({ a: k, b: 0, c: 0, d: k, e: 0, f: 0 });
    }
    g.fillStyle = p;
    g.fillRect(this.b[0] - 0.02, this.b[1] - 0.02, this.b[2] - this.b[0] + 0.04, this.b[3] - this.b[1] + 0.04);
    g.restore();
    return this;
  }
}
/* grey tiles for wear: soft clouds, fine grain, streaks */
function craftTiles() {
  const mk = (px, py, oct, seed, f) => {
    const S = 256,
      n = fbm(S, px, py, oct, seed, 0.55),
      c = cv(S),
      g = c.getContext('2d'),
      d = g.createImageData(S, S);
    for (let i = 0; i < S * S; i++) {
      const [v, a] = f(n[i]);
      d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v;
      d.data[i * 4 + 3] = a;
    }
    g.putImageData(d, 0, 0);
    return c;
  };
  return {
    cloud: mk(3, 3, 6, 71, v => [255 * (0.55 + 0.45 * smooth(0.25, 0.75, v)), 255]),
    grain: mk(40, 40, 3, 83, v => [255 * (0.72 + 0.28 * v), 255]),
    streak: mk(3, 40, 4, 97, v => [255 * (0.6 + 0.4 * smooth(0.3, 0.75, v)), 255]),
    drip: mk(44, 3, 4, 101, v => [255 * (0.45 + 0.55 * smooth(0.3, 0.72, v)), 255]),
    chip: mk(26, 26, 4, 113, v => [235, v > 0.8 ? 255 * smooth(0.8, 0.86, v) : 0]),
  };
}
/* rows of rivets along a line, both sides of a seam */
const rivets = (a, b, st = 0.026, off = 0.013) => {
  const l = hyp(b[0] - a[0], b[1] - a[1]),
    n = Math.max(1, Math.round(l / st)),
    ux = (b[0] - a[0]) / l,
    uy = (b[1] - a[1]) / l,
    o = [];
  for (let i = 0; i <= n; i++)
    for (const s of off ? [-1, 1] : [0]) o.push([a[0] + (ux * l * i) / n - uy * off * s, a[1] + (uy * l * i) / n + ux * off * s]);
  return o;
};
/* the lines a sheet-metal worker leaves: shared by both paint jobs and by the relief */
const HELISEAMS = {
  cab: [
    [
      [1.72, -1.1],
      [1.72, -0.3],
    ],
    [
      [1.98, -0.98],
      [1.98, -0.12],
    ],
    [
      [0.262, -1.1],
      [0.262, -0.39],
    ],
    [
      [-0.82, -1.1],
      [-0.82, 1.4],
    ],
    [
      [-1.22, -1.1],
      [-1.22, 0.74],
    ],
    [
      [-1.6, -0.9],
      [-1.6, 0.9],
    ],
    [
      [-1.7, -0.4],
      [2.25, -0.4],
    ],
    [
      [-1.7, -0.78],
      [2.0, -0.78],
    ],
    [
      [-1.7, 0.62],
      [-0.8, 0.8],
    ],
    [
      [-0.8, 1.12],
      [1.2, 1.12],
    ],
    [
      [0.262, 0.92],
      [0.262, 1.4],
    ],
    [
      [1.25, 1.02],
      [1.25, 1.4],
    ],
  ],
  boom: [
    [
      [-1.86, -0.5],
      [-1.86, 0.6],
    ],
    [
      [-2.52, -0.5],
      [-2.52, 0.6],
    ],
    [
      [-3.42, -0.4],
      [-3.42, 0.4],
    ],
    [
      [-4.3, -0.4],
      [-4.3, 0.4],
    ],
    [
      [-5.32, -0.4],
      [-5.32, 0.4],
    ],
    [
      [-6.12, -0.4],
      [-6.12, 0.4],
    ],
    [
      [-6.5, -0.235],
      [-1.7, -0.4],
    ],
  ],
  cowl: [
    [
      [0.92, 0],
      [0.5, 1.1],
    ],
    [
      [-1.56, 0],
      [-1.62, 1.1],
    ],
    [
      [-2.0, 0],
      [-2.0, 0.7],
    ],
    [
      [-1.56, 0.93],
      [0.4, 0.93],
    ],
  ],
  fin: [
    [
      [-6.6, 1.8],
      [-5.6, 1.8],
    ],
    [
      [-6.32, 1.8],
      [-6.52, 2.74],
    ],
    [
      [-6.36, 1.7],
      [-6.42, 1.2],
    ],
    [
      [-6.75, 2.3],
      [-5.9, 2.3],
    ],
  ],
  stab: [
    [
      [-0.01, 0.16],
      [0.45, 0.16],
    ],
    [
      [0.33, 0],
      [0.33, 0.95],
    ],
    [
      [0.46, 0.16],
      [0.93, 0.16],
    ],
    [
      [0.8, 0],
      [0.8, 0.95],
    ],
  ],
};
function paintHeli(g, k, kind, T) {
  const p = new Pen(g, CMOD.R.heli, k),
    pol = kind === 0;
  g.save();
  const W = pol ? '#e9ecee' : '#f1efe9',
    A = pol ? '#123c80' : '#b11d22',
    A2 = pol ? '#0c2a5c' : '#8a1418',
    Y = pol ? '#f0ae08' : '#d9a441';
  p.on('cab')
    .fill(W)
    .poly(
      [
        [2.7, 0.06],
        [1.9, 0.02, 0.9, -0.16, 0.1, -0.2],
        [-0.6, -0.24, -1.2, -0.12, -1.74, 0],
        [-1.74, -1.2],
        [2.7, -1.2],
      ],
      A,
    )
    .line(
      [
        [2.7, 0.098],
        [1.9, 0.058, 0.9, -0.122, 0.1, -0.162],
        [-0.6, -0.202, -1.2, -0.082, -1.74, 0.038],
      ],
      0.03,
      Y,
    );
  if (!pol)
    p.poly(
      [
        [2.7, 0.6],
        [2.0, 0.62, 1.6, 0.74, 1.2, 0.92],
        [0.4, 1.06, -0.6, 1.0, -1.74, 0.7],
        [-1.74, 1.6],
        [2.7, 1.6],
      ],
      A,
    ).line(
      [
        [2.7, 0.575],
        [2.0, 0.595, 1.6, 0.715, 1.2, 0.895],
        [0.4, 1.035, -0.6, 0.975, -1.74, 0.675],
      ],
      0.014,
      Y,
    );
  else
    p.poly(
      [
        [2.7, 0.5],
        [2.3, 0.47],
        [2.12, 0.6],
        [2.12, 1.6],
        [2.7, 1.6],
      ],
      '#1a1c20',
      0.92,
    ); /* a matt patch ahead of the screens stops glare */
  p.on('boom')
    .fill(W)
    .poly(
      [
        [-1.6, 0],
        [-1.9, 0.02, -2.2, -0.3, -2.5, -0.6],
        [-1.6, -0.6],
      ],
      A,
    )
    .line(
      [
        [-1.6, 0.03],
        [-1.9, 0.05, -2.22, -0.27, -2.53, -0.6],
      ],
      0.024,
      Y,
    )
    .poly(
      [
        [-6.6, -0.6],
        [-6.6, 0.7],
        [-5.62, 0.7],
        [-5.4, -0.6],
      ],
      A,
    )
    .line(
      [
        [-5.6, 0.7],
        [-5.38, -0.6],
      ],
      0.03,
      Y,
    );
  if (!pol)
    p.poly(
      [
        [-1.6, 0.53],
        [-2.6, 0.28],
        [-5.6, 0.2],
        [-5.6, 0.7],
        [-1.6, 0.7],
      ],
      A,
    ).line(
      [
        [-1.6, 0.515],
        [-2.6, 0.265],
        [-5.6, 0.185],
      ],
      0.012,
      Y,
    );
  p.on('cowl')
    .fill(pol ? A : A)
    .poly(
      [
        [1.1, 0],
        [1.1, 0.34],
        [0.2, 0.5, -1.2, 0.4, -2.5, 0.1],
        [-2.5, 0],
      ],
      W,
    )
    .line(
      [
        [1.1, 0.355],
        [0.2, 0.515, -1.2, 0.415, -2.5, 0.115],
      ],
      0.022,
      Y,
    );
  p.on('fin')
    .fill(A)
    .poly(
      [
        [-6.95, 2.02],
        [-5.3, 1.6],
        [-5.3, 1.95],
        [-6.95, 2.4],
      ],
      W,
    )
    .line(
      [
        [-6.95, 2.425],
        [-5.3, 1.975],
      ],
      0.025,
      Y,
    )
    .line(
      [
        [-6.95, 1.995],
        [-5.3, 1.575],
      ],
      0.025,
      Y,
    );
  p.on('stab')
    .fill(W)
    .poly(
      [
        [-0.05, 0.62],
        [0.5, 0.62],
        [0.5, 1],
        [-0.05, 1],
      ],
      A,
    )
    .poly(
      [
        [0.45, 0.62],
        [0.98, 0.62],
        [0.98, 1],
        [0.45, 1],
      ],
      A,
    )
    .line(
      [
        [-0.05, 0.62],
        [0.98, 0.62],
      ],
      0.02,
      Y,
    );
  p.on('text')
    .fill(W)
    .poly(
      [
        [2.62, 0],
        [3.3, 0],
        [3.3, 0.4],
        [2.62, 0.4],
      ],
      A,
    )
    .text(pol ? 'पोलीस' : 'NA', 2.79, 0.195, pol ? 0.085 : 0.1, W, '700 ', pol ? '"Baloo 2"' : '"Khand"')
    .text(pol ? 'MP 07' : '2026', 3.09, 0.195, 0.085, W);
  if (!pol)
    p.poly(
      [
        [-0.1, 0.345],
        [2.6, 0.31],
        [2.6, 0.5],
        [-0.1, 0.5],
      ],
      A,
    ).line(
      [
        [-0.1, 0.335],
        [2.6, 0.3],
      ],
      0.012,
      Y,
    );
  if (pol)
    p.text('POLICE', 0.62, 0.195, 0.27, A, '700 ', '"Khand"', 'center', 1.25).text(
      'पोलीस',
      1.86,
      0.185,
      0.2,
      A,
      '700 ',
      '"Baloo 2"',
      'center',
      1.15,
    );
  else
    p.text('NECKLACE AIR', 0.8, 0.165, 0.19, A, '700 ', '"Khand"', 'center', 1.2).text(
      'मरीन ड्राइव्ह',
      1.98,
      0.16,
      0.135,
      '#3a3d42',
      '400 ',
      '"Yatra One"',
    );
  /* stencils */ const st = pol ? '#f3f5f7' : '#f5efe6',
    dk = '#2a2c30';
  p.on('cab');
  for (const [t, x, y, h, c] of [
    ['PULL', 0.36, 0.125, 0.022, dk],
    ['PULL', -0.665, 0.125, 0.022, dk],
    ['EMERGENCY EXIT  PULL HANDLE', 0.9, -0.055, 0.02, dk],
    ['NO STEP', 1.42, -0.62, 0.03, st],
    ['LIFT POINT', -0.8, -0.52, 0.026, st],
    ['JET A-1  380 LITRES', -0.99, 0.2, 0.026, '#b01a1a'],
    ['STATIC PORT KEEP CLEAR', 1.86, -0.2, 0.016, dk],
    ['GROUND', -1.45, -0.5, 0.024, st],
  ]) {
    g.save();
    g.translate(x, y);
    p.text(t, 0, 0, h, c);
    g.restore();
  }
  p.on('cowl')
    .text('NO STEP', -0.3, 0.82, 0.05, st)
    .text('HOT', -1.3, 0.74, 0.045, '#ffd23c')
    .text('OIL', -0.2, 0.16, 0.035, dk)
    .text('OPEN BOTH LATCHES', -1.1, 0.055, 0.018, dk);
  p.on('fin').text('DANGER', -6.05, 1.9, 0.055, '#b01a1a').text('TAIL ROTOR', -6.05, 1.84, 0.045, '#b01a1a');
  /* seams, rivets, then the years: soot from the pipes, grime along the belly, chips on the nose */
  for (const n in HELISEAMS) {
    p.on(n);
    const L = HELISEAMS[n];
    for (const s of L) p.line(s, 0.0045, '#15171a', 0.62);
    p.dots(
      L.flatMap(s => rivets(s[0], s[s.length - 1])),
      0.0036,
      '#1a1d22',
      0.33,
    );
  }
  for (const n of ['cab', 'boom', 'cowl', 'fin', 'stab', 'text'])
    p.on(n)
      .noise(T.cloud, n === 'fin' ? 1.1 : 1.9, 'multiply', 0.2)
      .noise(n === 'fin' || n === 'stab' ? T.streak : T.streak, 1.3, 'multiply', 0.22)
      .noise(T.grain, 0.5, 'multiply', 0.16);
  const soft = (n, P) => {
    p.on(n);
    for (const [x, y, rx, ry, c, a] of P) {
      g.save();
      g.translate(x, y);
      g.scale(rx, ry);
      const q = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      q.addColorStop(0, c);
      q.addColorStop(1, 'rgba(20,18,16,0)');
      g.globalAlpha = a;
      g.fillStyle = q;
      g.beginPath();
      g.arc(0, 0, 1, 0, TAU);
      g.fill();
      g.restore();
    }
  };
  soft('cowl', [
    [-1.75, 0.7, 0.75, 0.4, '#171412', 0.85],
    [-1.42, 0.8, 0.3, 0.2, '#0d0b0a', 0.8],
    [-2.2, 0.4, 0.5, 0.4, '#1c1816', 0.5],
    [0.38, 0.26, 0.2, 0.12, '#2a2622', 0.4],
  ]);
  soft('boom', [
    [-2.1, 0.52, 0.9, 0.25, '#1b1715', 0.55],
    [-3.1, 0.4, 1.2, 0.16, '#241f1c', 0.35],
    [-5.95, 0.05, 0.28, 0.22, '#201b18', 0.5],
  ]);
  soft('cab', [
    [-0.3, -1.05, 2.4, 0.26, '#1d1916', 0.55],
    [1.1, -1.0, 1.2, 0.2, '#2c2620', 0.35],
    [0.36, 0.1, 0.13, 0.08, '#3a332c', 0.3],
    [-0.665, 0.1, 0.13, 0.08, '#3a332c', 0.3],
    [-1.0, 0.2, 0.12, 0.3, '#3a332c', 0.22],
  ]);
  soft('fin', [[-6.5, 1.9, 0.5, 0.3, '#1e1a17', 0.45]]);
  p.on('cab');
  g.save();
  g.beginPath();
  g.ellipse(2.45, -0.1, 0.5, 0.8, 0, 0, TAU);
  g.clip();
  p.noise(T.chip, 0.14, 'source-over', 0.45);
  g.restore();
  p.on('fin');
  g.save();
  g.beginPath();
  g.moveTo(-5.4, 1.1);
  g.lineTo(-5.62, 1.8);
  g.lineTo(-6.35, 2.85);
  g.lineTo(-6.28, 2.85);
  g.lineTo(-5.52, 1.8);
  g.lineTo(-5.3, 1.1);
  g.clip();
  p.noise(T.chip, 0.12, 'source-over', 0.7);
  g.restore();
  heliPanel(p, g);
  g.restore();
}
/* flight displays, round clocks, warning lights, switches; and the radio stack */
function heliPanel(p, g) {
  p.on('panel').fill('#0b0c0e');
  g.save();
  g.translate(0, 0.94);
  g.rotate(-PI / 2);
  /* now x runs across the panel (0 left of the crew .. .94 right), y down */ g.scale(1, 1);
  const C = (x, y, r, c) => {
      g.fillStyle = c;
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fill();
    },
    B = (x, y, w, h, c) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    },
    tx = (t, x, y, h, c, al = 'center') => {
      g.save();
      g.translate(x, y);
      g.scale(h / 100, h / 100);
      g.font = '700 100px "Khand",sans-serif';
      g.textAlign = al;
      g.textBaseline = 'middle';
      g.fillStyle = c;
      g.fillText(t, 0, 0);
      g.restore();
    },
    ln = (a, b, c, d, w, col) => {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(a, b);
      g.lineTo(c, d);
      g.stroke();
    };
  B(0, 0, 0.94, 0.42, '#15171a');
  const pfd = (x, y, w, h) => {
    B(x - 0.012, y - 0.012, w + 0.024, h + 0.024, '#2a2d31');
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    B(x, y, w, h * 0.52, '#1b62b8');
    B(x, y + h * 0.52, w, h * 0.5, '#6b4420');
    ln(x, y + h * 0.52, x + w, y + h * 0.52, 0.002, '#f2f4f6');
    for (let i = -3; i < 4; i++)
      if (i)
        ln(
          x + w * 0.5 - (i & 1 ? 0.01 : 0.02),
          y + h * (0.52 + i * 0.1),
          x + w * 0.5 + (i & 1 ? 0.01 : 0.02),
          y + h * (0.52 + i * 0.1),
          0.0012,
          '#e8ecef',
        );
    B(x + 0.006, y + h * 0.12, 0.03, h * 0.76, 'rgba(10,12,16,.72)');
    B(x + w - 0.036, y + h * 0.12, 0.03, h * 0.76, 'rgba(10,12,16,.72)');
    for (let i = 0; i < 7; i++) {
      tx(String(40 + i * 10), x + 0.021, y + h * (0.82 - i * 0.11), 0.012, '#dfe6ea');
      tx(String(i * 50), x + w - 0.021, y + h * (0.82 - i * 0.11), 0.012, '#dfe6ea');
    }
    ln(x + w * 0.32, y + h * 0.52, x + w * 0.42, y + h * 0.52, 0.004, '#ffd23c');
    ln(x + w * 0.58, y + h * 0.52, x + w * 0.68, y + h * 0.52, 0.004, '#ffd23c');
    g.strokeStyle = '#8fe6a0';
    g.lineWidth = 0.0014;
    g.beginPath();
    g.arc(x + w * 0.5, y + h * 1.02, h * 0.22, PI, TAU);
    g.stroke();
    g.restore();
  };
  const map = (x, y, w, h) => {
    B(x - 0.012, y - 0.012, w + 0.024, h + 0.024, '#2a2d31');
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    B(x, y, w, h, '#0a2438');
    g.fillStyle = '#23301f';
    g.beginPath();
    g.moveTo(x + w * 0.45, y);
    g.bezierCurveTo(x + w * 0.2, y + h * 0.3, x + w * 0.75, y + h * 0.55, x + w * 0.4, y + h);
    g.lineTo(x + w, y + h);
    g.lineTo(x + w, y);
    g.fill();
    g.strokeStyle = '#e055d0';
    g.lineWidth = 0.003;
    g.beginPath();
    g.moveTo(x + w * 0.5, y + h * 0.85);
    g.lineTo(x + w * 0.55, y + h * 0.45);
    g.lineTo(x + w * 0.72, y + h * 0.12);
    g.stroke();
    g.strokeStyle = '#6f8a94';
    g.lineWidth = 0.001;
    for (const r of [0.25, 0.5]) {
      g.beginPath();
      g.arc(x + w * 0.5, y + h * 0.85, h * r, 0, TAU);
      g.stroke();
    }
    g.fillStyle = '#fff';
    g.beginPath();
    g.moveTo(x + w * 0.5, y + h * 0.8);
    g.lineTo(x + w * 0.53, y + h * 0.88);
    g.lineTo(x + w * 0.47, y + h * 0.88);
    g.fill();
    tx('GS 98', x + 0.03, y + 0.014, 0.013, '#8fe6a0');
    tx('ETE 04:12', x + w - 0.04, y + 0.014, 0.013, '#e055d0');
    g.restore();
  };
  const clock = (x, y, r, t, a, red) => {
    C(x, y, r + 0.008, '#3a3d42');
    C(x, y, r, '#08090a');
    for (let i = 0; i <= 10; i++) {
      const q = -2.4 + i * 0.48,
        c = red && i > 8 ? '#ff4030' : i > 6 && red ? '#f2c21a' : '#dfe3e0';
      ln(
        x + Math.sin(q) * r * 0.95,
        y - Math.cos(q) * r * 0.95,
        x + Math.sin(q) * r * (i % 2 ? 0.82 : 0.74),
        y - Math.cos(q) * r * (i % 2 ? 0.82 : 0.74),
        0.0016,
        c,
      );
    }
    tx(t, x, y + r * 0.45, r * 0.3, '#cfd4d0');
    ln(x, y, x + Math.sin(a) * r * 0.72, y - Math.cos(a) * r * 0.72, 0.0032, '#f4f6f4');
    C(x, y, r * 0.1, '#22252a');
  };
  pfd(0.585, 0.075, 0.165, 0.185);
  map(0.785, 0.075, 0.135, 0.185);
  clock(0.075, 0.11, 0.05, 'NR', 0.6, 1);
  clock(0.195, 0.11, 0.05, 'TRQ', -0.4, 1);
  clock(0.315, 0.11, 0.05, 'TOT', 0.1, 1);
  clock(0.075, 0.245, 0.042, 'FUEL', -0.9);
  clock(0.18, 0.245, 0.042, 'OIL', -0.2, 1);
  clock(0.285, 0.245, 0.042, 'VOLT', 0.2);
  clock(0.455, 0.1, 0.055, 'KTS', 0.3);
  clock(0.455, 0.235, 0.055, 'ALT', -1.4);
  ['ENG', 'FIRE', 'BATT', 'DOOR', 'CHIP', 'OIL P', 'GEN', 'FUEL'].forEach((t, i) => {
    B(0.03 + i * 0.066, 0.315, 0.06, 0.022, i === 3 ? '#8a5a08' : '#2a1410');
    tx(t, 0.06 + i * 0.066, 0.3265, 0.014, i === 3 ? '#ffd76a' : '#7a3a30');
  });
  for (let i = 0; i < 16; i++) {
    C(0.045 + i * 0.034, 0.375, 0.0075, '#090909');
    B(0.0432 + i * 0.034, 0.362, 0.0036, 0.014, '#aeb4b8');
  }
  for (let i = 0; i < 6; i++) C(0.62 + i * 0.055, 0.345, 0.01, '#0a0b0c');
  tx('AVIONICS', 0.75, 0.385, 0.014, '#8b9196');
  for (let i = 0; i < 40; i++) C(0.012 + (i % 20) * 0.048, i < 20 ? 0.012 : 0.408, 0.003, '#3d4146');
  g.restore();
  p.on('misc').fill('#141619');
  const D = p.g;
  for (let r = 0; r < 5; r++) {
    const y = 1.3 - r * 0.125;
    p.poly(
      [
        [0.02, y],
        [0.37, y],
        [0.37, y - 0.105],
        [0.02, y - 0.105],
      ],
      '#1f2226',
    )
      .poly(
        [
          [0.05, y - 0.018],
          [0.23, y - 0.018],
          [0.23, y - 0.06],
          [0.05, y - 0.06],
        ],
        '#06110a',
      )
      .text(['118.10', '121.50', '243.00', 'XPDR 7000', 'ADF 325'][r], 0.14, y - 0.04, 0.034, '#ff9a2a')
      .dots(
        [
          [0.285, y - 0.045],
          [0.335, y - 0.045],
        ],
        0.016,
        '#0b0c0d',
      )
      .dots(
        Array.from({ length: 6 }, (_, i) => [0.055 + i * 0.034, y - 0.083]),
        0.009,
        '#50565c',
      );
  }
}
function paintHeliRelief(g, k) {
  const p = new Pen(g, CMOD.R.heli, k);
  g.save();
  g.fillStyle = 'rgb(128,128,0)';
  g.fillRect(0, 0, 2048, 2048);
  const lin = (s, w, v) => p.line(s, w, `rgb(${v},150,0)`);
  for (const n in HELISEAMS) {
    p.on(n);
    for (const s of HELISEAMS[n]) {
      p.line(s, 0.04, 'rgb(136,128,0)');
      lin(s, 0.0048, 30);
    }
    const P = HELISEAMS[n].flatMap(s => rivets(s[0], s[s.length - 1]));
    p.dots(P, 0.0042, 'rgb(176,120,30)').dots(P, 0.0022, 'rgb(214,104,50)');
  }
  p.on('cab')
    .dots(
      [
        [1.86, -0.16],
        [1.8, -0.16],
      ],
      0.01,
      'rgb(20,190,0)',
    )
    .on('cowl');
  g.restore();
}
/* the speedboat wears the cab's colours: black topsides, yellow band, white deck with grip pads */
function paintSpeed(g, k, T) {
  const p = new Pen(g, CMOD.R.speed, k),
    Y = '#f2ae0a',
    B = '#101113',
    W = '#ece8dc',
    soft = (x, y, rx, ry, c, a) => {
      g.save();
      g.translate(x, y);
      g.scale(rx, ry);
      const q = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      q.addColorStop(0, c);
      q.addColorStop(1, 'rgba(30,26,20,0)');
      g.globalAlpha = a;
      g.fillStyle = q;
      g.beginPath();
      g.arc(0, 0, 1, 0, TAU);
      g.fill();
      g.restore();
    };
  g.save();
  p.on('side')
    .fill(B)
    .poly(
      [
        [-3, 0.56],
        [-1, 0.56, 0.6, 0.6, 3.4, 0.8],
        [3.4, 1.1],
        [-3, 1.1],
      ],
      Y,
    )
    .line(
      [
        [-3, 0.535],
        [-1, 0.535, 0.6, 0.575, 3.4, 0.775],
      ],
      0.016,
      '#f4f1e6',
    )
    .line(
      [
        [-3, 0.1],
        [0, 0.1, 1.4, 0.16, 3.4, 0.56],
      ],
      0.035,
      Y,
    );
  /* chequer, as on the oldest cabs */ for (let i = 0; i < 26; i++)
    for (let j = 0; j < 2; j++)
      if ((i + j) & 1)
        p.poly(
          [
            [-2.72 + i * 0.1, 0.6 + j * 0.045],
            [-2.62 + i * 0.1, 0.6 + j * 0.045],
            [-2.62 + i * 0.1, 0.645 + j * 0.045],
            [-2.72 + i * 0.1, 0.645 + j * 0.045],
          ],
          B,
        );
  p.noise(T.cloud, 1.6, 'multiply', 0.22).noise(T.streak, 1.1, 'multiply', 0.22).noise(T.grain, 0.4, 'multiply', 0.14);
  for (let i = 0; i < 26; i++) {
    const x = -2.7 + hash(i * 7) * 5.8,
      y = 0.12 + hash(i * 3 + 1) * 0.5,
      l = 0.05 + hash(i * 5) * 0.35;
    p.line(
      [
        [x, y],
        [x + l, y + (hash(i) - 0.5) * 0.03],
      ],
      0.0035,
      '#b9b6ac',
      0.35,
    );
  }
  g.save();
  g.globalAlpha = 0.5;
  const q = g.createLinearGradient(0, -0.05, 0, 0.2);
  q.addColorStop(0, '#6a6a4c');
  q.addColorStop(1, 'rgba(90,92,70,0)');
  g.fillStyle = q;
  g.fillRect(-3, -0.1, 6.4, 0.3);
  g.restore();
  p.on('text')
    .fill(B)
    .text('JAL TAXI', 0.54, 0.18, 0.25, Y, '700 ', '"Khand"', 'center', 1.2)
    .text('जल टॅक्सी', 1.42, 0.175, 0.17, '#f4f1e6', '700 ', '"Baloo 2"')
    .noise(T.cloud, 1.6, 'multiply', 0.22)
    .noise(T.streak, 1.1, 'multiply', 0.22);
  p.on('transom')
    .fill(B)
    .poly(
      [
        [-1.3, 0.5],
        [1.3, 0.5],
        [1.3, 1],
        [-1.3, 1],
      ],
      Y,
    )
    .text('मुंबई', -0.7, 0.3, 0.16, '#f4f1e6', '700 ', '"Baloo 2"')
    .text('MUMBAI', 0.72, 0.3, 0.15, '#f4f1e6')
    .text('2026', 0.72, 0.62, 0.1, B)
    .text('JT 07', -0.7, 0.62, 0.1, B)
    .noise(T.cloud, 1.4, 'multiply', 0.3)
    .noise(T.drip, 1.3, 'multiply', 0.4);
  p.on('bottom')
    .fill('#5c1f19')
    .noise(T.cloud, 1.2, 'multiply', 0.55)
    .noise(T.streak, 0.9, 'multiply', 0.4)
    .noise(T.chip, 0.5, 'source-over', 0.35);
  p.on('deck').fill(W);
  const pad = (x0, y0, x1, y1) =>
    p.poly(
      [
        [x0, y0],
        [x1, y0],
        [x1, y1],
        [x0, y1],
      ],
      '#c9c5b8',
    );
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) pad(-2.1 + i * 0.86, s * 1.03, -1.32 + i * 0.86, s * 0.95);
  }
  pad(-2.1, -0.8, -0.05, 0.8);
  pad(0.02, -0.8, 1.34, 0.8);
  p.poly(
    [
      [1.62, -0.62],
      [2.5, -0.42],
      [2.92, -0.14],
      [2.92, 0.14],
      [2.5, 0.42],
      [1.62, 0.62],
    ],
    '#c9c5b8',
  );
  p.line(
    [
      [1.46, -0.9],
      [2.6, -0.62],
      [3.2, -0.1],
    ],
    0.02,
    Y,
  ).line(
    [
      [1.46, 0.9],
      [2.6, 0.62],
      [3.2, 0.1],
    ],
    0.02,
    Y,
  );
  p.noise(T.cloud, 1.3, 'multiply', 0.28).noise(T.grain, 0.35, 'multiply', 0.22);
  soft(-0.4, -0.4, 0.7, 0.35, '#5b5244', 0.4);
  soft(0.8, 0.4, 0.6, 0.35, '#5b5244', 0.35);
  soft(-1.6, 0, 0.6, 0.7, '#4a4338', 0.45);
  soft(-2.6, 0, 0.4, 1.0, '#3a352c', 0.5);
  p.on('cowl')
    .fill(B)
    .poly(
      [
        [-3.6, 0.7],
        [-2.5, 0.78],
        [-2.5, 0.88],
        [-3.6, 0.8],
      ],
      Y,
    );
  for (let i = 0; i < 12; i++)
    for (let j = 0; j < 2; j++)
      if ((i + j) & 1)
        p.poly(
          [
            [-3.62 + i * 0.09, 0.915 + j * 0.04],
            [-3.53 + i * 0.09, 0.915 + j * 0.04],
            [-3.53 + i * 0.09, 0.955 + j * 0.04],
            [-3.62 + i * 0.09, 0.955 + j * 0.04],
          ],
          '#e9e6dc',
        );
  p.noise(T.cloud, 0.9, 'multiply', 0.25);
  /* clocks */ p.on('dash').fill('#131417');
  const D = (x, y, r, t, a) => {
    p.dots([[x, y]], r + 0.008, '#8d9296').dots([[x, y]], r, '#f0ede2');
    for (let i = 0; i <= 10; i++) {
      const w = -2.3 + i * 0.46;
      p.line(
        [
          [x - Math.sin(w) * r * 0.9, y + Math.cos(w) * r * 0.9],
          [x - Math.sin(w) * r * 0.72, y + Math.cos(w) * r * 0.72],
        ],
        0.003,
        i > 8 ? '#c4281c' : '#222',
      );
    }
    p.text(t, x, y - r * 0.5, r * 0.34, '#222')
      .line(
        [
          [x, y],
          [x - Math.sin(a) * r * 0.7, y + Math.cos(a) * r * 0.7],
        ],
        0.005,
        '#c4281c',
      )
      .dots([[x, y]], 0.009, '#222');
  };
  D(0.17, 0.26, 0.085, 'RPM', 1.6);
  D(0.38, 0.26, 0.085, 'KM/H', 1.9);
  D(0.55, 0.3, 0.05, 'FUEL', -0.4);
  D(0.55, 0.17, 0.05, 'TEMP', 0.4);
  D(0.68, 0.3, 0.05, 'VOLT', 0.1);
  D(0.68, 0.17, 0.05, 'OIL', -0.2);
  p.poly(
    [
      [0.75, 0.12],
      [0.85, 0.12],
      [0.85, 0.34],
      [0.75, 0.34],
    ],
    '#0d2f4a',
  )
    .line(
      [
        [0.77, 0.15],
        [0.8, 0.22],
        [0.79, 0.32],
      ],
      0.004,
      '#7fd08a',
    )
    .text('GPS', 0.8, 0.325, 0.018, '#dfe6ea');
  for (let i = 0; i < 9; i++)
    p.dots([[0.1 + i * 0.06, 0.075]], 0.01, '#5a5f64').poly(
      [
        [0.096 + i * 0.06, 0.075],
        [0.104 + i * 0.06, 0.075],
        [0.104 + i * 0.06, 0.095],
        [0.096 + i * 0.06, 0.095],
      ],
      '#c9ced2',
    );
  g.restore();
}
function paintSpeedRelief(g, k) {
  const p = new Pen(g, CMOD.R.speed, k);
  g.save();
  g.fillStyle = 'rgb(128,128,0)';
  g.fillRect(0, 0, 2048, 2048);
  p.on('deck');
  const P = [],
    in_ = (x, y) =>
      (x > -2.1 && x < 1.34 && Math.abs(y) < 0.8 && Math.abs(x + 0.015) > 0.04) ||
      (x > 1.62 && x < 2.92 && Math.abs(y) < 0.62 - (x - 1.62) * 0.36) ||
      (Math.abs(Math.abs(y) - 0.99) < 0.035 && x > -2.1 && x < 2.2);
  for (let x = -2.1; x < 2.95; x += 0.022)
    for (let y = -1.03; y < 1.04; y += 0.022) if (in_(x, y)) P.push([x + (((y / 0.022) | 0) & 1) * 0.011, y]);
  p.dots(P, 0.0065, 'rgb(188,176,0)');
  p.on('side').line(
    [
      [-2.7, 0.56],
      [-1, 0.56, 0.6, 0.6, 3.3, 0.79],
    ],
    0.006,
    'rgb(90,128,0)',
  );
  p.on('bottom').noise(craftTiles().chip, 0.3, 'source-over', 0.4);
  g.restore();
}

/* the harbour launch: house paint over old planks, renewed every year before the season, worn by ropes and tyres */
const LSHEER = [
    [-6.05, 1.3],
    [-5.2, 1.2],
    [-3, 1.08],
    [0, 1.04],
    [2.6, 1.16],
    [4.4, 1.38],
    [5.6, 1.6],
    [6.25, 1.75],
    [6.6, 1.86],
  ],
  lsheer = z => {
    let i = 0;
    while (i < LSHEER.length - 2 && LSHEER[i + 1][0] < z) i++;
    const a = LSHEER[i],
      b = LSHEER[i + 1];
    return lerp(a[1], b[1], sat((z - a[0]) / (b[0] - a[0])));
  };
function paintLaunch(g, k, T) {
  const p = new Pen(g, CMOD.R.launch, k),
    C = '#ece5cf',
    B = '#1c5fa6',
    R = '#a82c1c',
    Y = '#eeb01c',
    G = '#1f7a4c',
    Z = [];
  for (let z = -6.7; z <= 6.9; z += 0.3) Z.push(z);
  const strake = (a, b) =>
    Z.map(z => [z, lsheer(z) - a]).concat(
      Z.slice()
        .reverse()
        .map(z => [z, lsheer(z) - b]),
    );
  g.save();
  p.on('side')
    .fill(C)
    .poly(strake(-0.1, 0.3), B)
    .poly(strake(0.3, 0.335), Y)
    .poly(strake(0.7, 0.73), B)
    .poly(
      Z.map(z => [z, 0.2]).concat(
        Z.slice()
          .reverse()
          .map(z => [z, -0.3]),
      ),
      R,
    )
    .line(
      [
        [-6.8, 0.2],
        [6.9, 0.2],
      ],
      0.022,
      '#f3eedd',
    );
  /* planks */ for (let i = 1; i < 9; i++)
    p.line(
      Z.map(z => [z, lerp(-0.02, lsheer(z) - 0.02, i / 9) + Math.sin(z * 1.7 + i) * 0.003]),
      0.0065,
      '#3a3126',
      0.5,
    );
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 7; j++) {
      const z = -6 + (j + hash(i * 13 + j)) * 1.8,
        y = (lsheer(z) + 0.02) / 9;
      p.line(
        [
          [z, lerp(-0.02, lsheer(z) - 0.02, i / 9)],
          [z, lerp(-0.02, lsheer(z) - 0.02, i / 9) + y],
        ],
        0.005,
        '#3a3126',
        0.5,
      );
    }
  {
    const D = [];
    for (let z = -6; z < 6.4; z += 0.31)
      for (let i = 0; i < 9; i++)
        D.push([z, lerp(-0.02, lsheer(z) - 0.02, (i + 0.22) / 9)], [z, lerp(-0.02, lsheer(z) - 0.02, (i + 0.78) / 9)]);
    p.dots(D, 0.006, '#6b4a34', 0.45);
  }
  p.text('सागर', -4.6, lsheer(-4.6) - 0.52, 0.2, R, '700 ', '"Baloo 2"').text('214', -3.7, lsheer(-3.7) - 0.52, 0.2, B);
  p.noise(T.cloud, 1.7, 'multiply', 0.34)
    .noise(T.streak, 1.2, 'multiply', 0.34)
    .noise(T.drip, 1.5, 'multiply', 0.42)
    .noise(T.grain, 0.5, 'multiply', 0.22)
    .noise(T.chip, 0.7, 'source-over', 0.2);
  for (const z of [-4.6, -2.4, -0.2, 2.0, 4.0]) {
    g.save();
    g.translate(z, 0.62);
    g.scale(0.4, 0.62);
    const q = g.createRadialGradient(0, 0, 0.2, 0, 0, 1);
    q.addColorStop(0, 'rgba(22,20,18,.62)');
    q.addColorStop(1, 'rgba(22,20,18,0)');
    g.fillStyle = q;
    g.beginPath();
    g.arc(0, 0, 1, 0, TAU);
    g.fill();
    g.restore();
  }
  {
    const q = g.createLinearGradient(0, -0.05, 0, 0.3);
    q.addColorStop(0, 'rgba(52,66,36,.9)');
    q.addColorStop(0.55, 'rgba(70,82,48,.45)');
    q.addColorStop(1, 'rgba(80,90,60,0)');
    g.fillStyle = q;
    g.fillRect(-6.8, -0.3, 13.8, 0.65);
  }
  p.on('bottom')
    .fill('#6d2a1e')
    .noise(T.cloud, 1.3, 'multiply', 0.55)
    .noise(T.streak, 1, 'multiply', 0.45)
    .noise(T.chip, 0.6, 'source-over', 0.4)
    .noise(T.drip, 1.1, 'multiply', 0.4);
  p.on('name')
    .fill(C)
    .poly(
      [
        [0.02, 0.02],
        [2.6, 0.02],
        [2.6, 0.055],
        [0.02, 0.055],
      ],
      B,
    )
    .text('सागर राणी', 1.285, 0.245, 0.27, '#7c1d10', '700 ', '"Baloo 2"')
    .text('सागर राणी', 1.27, 0.255, 0.27, R, '700 ', '"Baloo 2"')
    .line(
      [
        [0.12, 0.1],
        [2.4, 0.1],
      ],
      0.012,
      Y,
    );
  for (const x of [0.16, 2.38]) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      p.dots([[x + Math.cos(a) * 0.055, 0.25 + Math.sin(a) * 0.055]], 0.026, i & 1 ? Y : '#e2632a');
    }
    p.dots([[x, 0.25]], 0.028, R);
  }
  p.line(
    [
      [-0.1, 0.015],
      [2.8, 0.015],
    ],
    0.006,
    '#3a3126',
    0.5,
  )
    .line(
      [
        [-0.1, 0.16],
        [2.8, 0.16],
      ],
      0.005,
      '#3a3126',
      0.35,
    )
    .line(
      [
        [-0.1, 0.32],
        [2.8, 0.32],
      ],
      0.005,
      '#3a3126',
      0.35,
    )
    .noise(T.cloud, 1.4, 'multiply', 0.3)
    .noise(T.streak, 1.2, 'multiply', 0.3)
    .noise(T.chip, 0.8, 'source-over', 0.14);
  /* canopy edge: flags and flowers all the way round */ p.on('fascia').fill(Y);
  for (let i = 0; i < 80; i++) {
    const x = i * 0.125;
    p.poly(
      [
        [x, 0.34],
        [x + 0.125, 0.34],
        [x + 0.0625, 0.235],
      ],
      [R, G, B][i % 3],
    ).poly(
      [
        [x, 0.02],
        [x + 0.125, 0.02],
        [x + 0.0625, 0.075],
      ],
      [B, R, G][i % 3],
    );
  }
  p.line(
    [
      [0, 0.345],
      [9.6, 0.345],
    ],
    0.014,
    '#f5efdc',
  ).line(
    [
      [0, 0.015],
      [9.6, 0.015],
    ],
    0.014,
    '#f5efdc',
  );
  for (const [x, t, c, f] of [
    [1.0, 'फेरी बोट', R, '"Baloo 2"'],
    [2.35, 'FERRY', B, '"Khand"'],
    [3.7, 'सागर राणी', G, '"Baloo 2"'],
    [5.2, 'फेरी बोट', R, '"Baloo 2"'],
    [6.6, 'FERRY', B, '"Khand"'],
    [8.0, 'सागर राणी', G, '"Baloo 2"'],
  ])
    p.text(t, x, 0.155, 0.135, c, '700 ', f);
  for (const x of [0.3, 1.7, 3.0, 4.45, 5.9, 7.3, 8.8])
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      p.dots([[x + Math.cos(a) * 0.032, 0.155 + Math.sin(a) * 0.032]], 0.017, i & 1 ? '#e2632a' : R);
    }
  p.noise(T.cloud, 1.2, 'multiply', 0.3).noise(T.streak, 0.9, 'multiply', 0.36).noise(T.chip, 0.6, 'source-over', 0.16);
  p.on('cab')
    .fill(C)
    .poly(
      [
        [-1.1, 0.0],
        [1.1, 0],
        [1.1, 0.22],
        [-1.1, 0.22],
      ],
      B,
    );
  for (const s of [-1, 1]) {
    const x = s * 0.49;
    p.poly(
      [
        [x - 0.4, 0.3],
        [x + 0.4, 0.3],
        [x + 0.4, 0.86],
        [x - 0.4, 0.86],
      ],
      B,
    )
      .poly(
        [
          [x - 0.37, 0.33],
          [x + 0.37, 0.33],
          [x + 0.37, 0.83],
          [x - 0.37, 0.83],
        ],
        '#f3ecd6',
      )
      .poly(
        [
          [x, 0.36],
          [x + 0.3, 0.58],
          [x, 0.8],
          [x - 0.3, 0.58],
        ],
        R,
      )
      .poly(
        [
          [x, 0.42],
          [x + 0.22, 0.58],
          [x, 0.74],
          [x - 0.22, 0.58],
        ],
        Y,
      )
      .poly(
        [
          [x, 0.48],
          [x + 0.14, 0.58],
          [x, 0.68],
          [x - 0.14, 0.58],
        ],
        G,
      );
  }
  p.noise(T.cloud, 1.1, 'multiply', 0.3).noise(T.drip, 1.0, 'multiply', 0.34).noise(T.grain, 0.4, 'multiply', 0.2);
  p.on('plate')
    .fill('#f2eddc')
    .line(
      [
        [0.03, 0.03],
        [1.56, 0.03],
        [1.56, 0.37],
        [0.03, 0.37],
        [0.03, 0.03],
      ],
      0.014,
      R,
    )
    .text('प्रवासी ५०', 0.42, 0.265, 0.125, B, '700 ', '"Baloo 2"')
    .text('PASSENGERS 50', 1.1, 0.265, 0.115, B)
    .text('हळू चढा', 0.42, 0.115, 0.115, R, '700 ', '"Baloo 2"')
    .text('MIND THE STEP', 1.1, 0.115, 0.105, R)
    .noise(T.cloud, 0.9, 'multiply', 0.28)
    .noise(T.drip, 0.8, 'multiply', 0.3);
  g.restore();
}
function paintLaunchRelief(g, k) {
  const p = new Pen(g, CMOD.R.launch, k),
    Z = [];
  for (let z = -6.7; z <= 6.9; z += 0.3) Z.push(z);
  g.save();
  g.fillStyle = 'rgb(128,128,0)';
  g.fillRect(0, 0, 2048, 2048);
  p.on('side');
  for (let i = 1; i < 9; i++)
    p.line(
      Z.map(z => [z, lerp(-0.02, lsheer(z) - 0.02, i / 9) + Math.sin(z * 1.7 + i) * 0.003]),
      0.012,
      'rgb(74,150,0)',
    );
  p.noise(craftTiles().grain, 0.5, 'source-over', 0.1);
  p.on('name')
    .line(
      [
        [-0.1, 0.16],
        [2.8, 0.16],
      ],
      0.01,
      'rgb(74,150,0)',
    )
    .line(
      [
        [-0.1, 0.32],
        [2.8, 0.32],
      ],
      0.01,
      'rgb(74,150,0)',
    );
  p.on('cab');
  for (const s of [-1, 1]) {
    const x = s * 0.49;
    p.line(
      [
        [x - 0.4, 0.3],
        [x + 0.4, 0.3],
        [x + 0.4, 0.86],
        [x - 0.4, 0.86],
        [x - 0.4, 0.3],
      ],
      0.014,
      'rgb(176,128,0)',
    );
  }
  g.restore();
}

/* ---------- instanced drawing ---------- */
function craftSkins(S) {
  const T = craftTiles(),
    k = S / 2048,
    one = f => {
      const c = cv(S),
        g = c.getContext('2d');
      f(g, k, T);
      return c;
    },
    L = [(g, k, T) => paintHeli(g, k, 0, T), (g, k, T) => paintHeli(g, k, 1, T)],
    H = [paintHeliRelief];
  if (CMOD.R.speed) {
    L.push(paintSpeed);
    H.push(paintSpeedRelief);
  }
  if (CMOD.R.launch) {
    L.push(paintLaunch);
    H.push(paintLaunchRelief);
  }
  CR.S = S;
  CR.tex.value = craftArray(L.length, S, true, i => one(L[i]));
  CR.hgt.value = craftArray(H.length, S, false, i => one(H[i]));
}
function craftMesh(geo, mat, max, o = {}) {
  const m = new THREE.InstancedMesh(geo, mat, max);
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  m.count = 0;
  m.visible = false;
  m.frustumCulled = false;
  m.castShadow = !!o.cast;
  m.receiveShadow = !o.glass;
  if (o.order) m.renderOrder = o.order;
  m.layers.set(LAYER_DYN);
  let st = null;
  if (!o.glass) {
    st = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4);
    st.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aState', st);
  }
  scene.add(m);
  return { m, st, n: 0, max };
}
function buildCraftRenderer() {
  for (const [k, it] of Object.entries(CMOD.items)) {
    const T = (CR.types[k] = {
      info: it.info,
      near: craftMesh(craftGeo(it.body[0][0]), MAT.craft, 4, { cast: true }),
      glass: it.body[0][1] ? craftMesh(craftGeo(it.body[0][1]), MAT.cglass, 4, { glass: true, order: 31 }) : null,
      far: craftMesh(craftGeo(it.body[1][0]), MAT.craft, 40, { cast: true }),
    });
    if (it.rotor) {
      T.rotor = craftMesh(craftGeo(it.rotor[0][0]), MAT.craft, 12, { cast: true });
      T.tail = craftMesh(craftGeo(it.tail[0][0]), MAT.craft, 12, {});
    }
  }
}
const craftPut = (P, M, a = 0, b = 1, c = 0, d = 0) => {
  if (P.n >= P.max) return false;
  const i = P.n++;
  P.m.instanceMatrix.array.set(M.elements, i * 16);
  if (P.st) P.st.setXYZW(i, a, b, c, d);
  return true;
};
function craftFlush() {
  for (const T of Object.values(CR.types))
    for (const k of ['near', 'glass', 'far', 'rotor', 'tail']) {
      const P = T[k];
      if (!P) continue;
      P.m.count = P.n;
      P.m.visible = P.n > 0;
      if (P.n) {
        P.m.instanceMatrix.clearUpdateRanges();
        P.m.instanceMatrix.addUpdateRange(0, P.n * 16);
        P.m.instanceMatrix.needsUpdate = true;
        if (P.st) P.st.needsUpdate = true;
      }
      P.n = 0;
    }
}
