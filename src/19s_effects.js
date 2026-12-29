/* ============================================================
   19s  WHAT THE SETTINGS CAN CHANGE. The values behind the four presets one by one, sharpness, contrast, grain and glow in the last pass,
        clouds, open shops and how far one sees, frame limit and automatic quality, parts of the screen, driving, police, clock and weather,
        a key layout for one hand, the sound of a quiet night. What the menu looks like is in 19sa, its pages in 19sb, its pictures in 19sc.
        A value that is not in SET means: as the game was made.
        SET.gx = { shd, rfl, ao, msaa, rooms, cld, far, tex } holds only what differs from the preset (places in the lists below)
   ============================================================ */
const GXT = {
  /* v: the values to choose from, by: which of them each preset has */
  shd: { v: [1024, 2048, 4096, 8192], by: [0, 1, 2, 3] },
  rfl: { v: [0, 0.34, 0.5, 0.66, 1], by: [1, 2, 3, 4] },
  ao: { v: [0, 1], by: [0, 0, 1, 1] },
  msaa: { v: [0, 2, 4, 8], by: [0, 2, 2, 3] },
  rooms: { v: [0, 5, 9, 12, 16], by: [1, 2, 3, 4] },
  cld: { v: [0, 1, 2, 3], by: [0, 1, 2, 3] },
  far: { v: [0.6, 0.8, 1, 1.25], by: [2, 2, 2, 2] },
  tex: { v: [1, 4, 8, 16], by: [2, 2, 2, 2] },
};
const gxOwn = k => !!(SET.gx && SET.gx[k] !== undefined),
  gxOf = (k, l = Q.level) => {
    const T = GXT[k],
      i = gxOwn(k) ? SET.gx[k] : T.by[l];
    return clamp(i | 0, 0, T.v.length - 1);
  },
  gxVal = k => GXT[k].v[gxOf(k)],
  gxAny = () => Object.keys(GXT).some(gxOwn);
/* the presets of 20_main carry the player's own values from the first moment, so nothing is built twice */
let gxBase = null;
function gxPreset() {
  if (!gxBase) gxBase = PRESET.map(p => Object.assign({}, p));
  PRESET.forEach((p, l) => {
    Object.assign(p, gxBase[l]);
    if (gxOwn('shd')) p.shadow = GXT.shd.v[gxOf('shd', l)];
    if (gxOwn('rfl')) p.reflect = GXT.rfl.v[gxOf('rfl', l)];
    if (gxOwn('ao')) p.ao = GXT.ao.v[gxOf('ao', l)];
    if (gxOwn('msaa')) p.msaa = GXT.msaa.v[gxOf('msaa', l)];
  });
}
{
  const f = loadSettings;
  loadSettings = function () {
    f();
    if (!isObj(SET.gx)) SET.gx = undefined;
    else
      for (const k in SET.gx)
        if (!GXT[k] || !Number.isInteger(SET.gx[k]) || SET.gx[k] < 0 || SET.gx[k] >= GXT[k].v.length) delete SET.gx[k];
    gxPreset();
  };
}
/* ---------- one value at a time, while the city stands behind the menu. Each takes the value itself, so a comparison can try another one and put the old one back ---------- */
const GXDO = {
  shd: n => {
    if (!sunLight || Q.shadow === n) return;
    Q.shadow = n;
    sunLight.shadow.mapSize.set(n, n);
    if (sunLight.shadow.map) {
      sunLight.shadow.map.dispose();
      sunLight.shadow.map = null;
    }
  },
  rfl: k => {
    if (Q.reflect === k) return;
    Q.reflect = k;
    if (reflectRT) reflectRT.dispose();
    if (k > 0) {
      reflectRT = new THREE.WebGLRenderTarget(Math.max(64, (vpW * k) | 0), Math.max(64, (vpH * k) | 0), {
        type: THREE.HalfFloatType,
        generateMipmaps: true,
        minFilter: THREE.LinearMipmapLinearFilter,
        magFilter: THREE.LinearFilter,
      });
      GU.uReflect.value = reflectRT.texture;
    } else {
      reflectRT = null;
      GU.uReflect.value = TEX.black;
    }
    GU.uReflOn.value = k > 0 ? 1 : 0;
  },
  ao: k => {
    Q.ao = k;
    if (k && !aoPass) {
      if (vpW) buildComposer(vpW, vpH);
    } else if (aoPass) aoPass.enabled = !!k;
  },
  msaa: n => {
    if (Q.msaa === n) return;
    Q.msaa = n;
    if (vpW) buildComposer(vpW, vpH);
  },
  rooms: n => {
    if (typeof ROOM === 'undefined') return;
    ROOM.N0 = ROOM.N0 || ROOM.N;
    ROOM.N = gxOwn('rooms') || n !== GXT.rooms.v[GXT.rooms.by[Q.level]] ? ROOM.N0.map(() => n) : ROOM.N0;
    ROOM.t = 0;
  },
  cld: l => cloudSetup(l),
  far: k => {
    FAR_.k = k;
    for (const S of [STREAM.near, STREAM.mid]) {
      S.R0 = S.R0 || S.R;
      S.R = S.R0.map(r => r * Math.min(1.25, k));
      S.t = 0;
    }
  },
  tex: n => texSharp(n),
};
const gxSet = (k, i) => {
  SET.gx = Object.assign({}, SET.gx);
  if (i === undefined || i === GXT[k].by[Q.level]) delete SET.gx[k];
  else SET.gx[k] = i;
  if (!Object.keys(SET.gx).length) SET.gx = undefined;
  gxPreset();
  saveSet();
  GXDO[k](gxVal(k));
};
/* a new preset lights the sky again: at the hour it is, not at the nearest of the five fixed ones (the clock of the city used to jump, also when the automatic took a step down) */
{
  const f = setQuality;
  setQuality = function (l, live) {
    const h = DAY.h,
      s = setTOD;
    setTOD = () => setHour(h);
    try {
      f(l, live);
    } finally {
      setTOD = s;
    }
  };
}
/* a preset takes every value back to its own */
const gxLevel = l => {
  SET.gx = undefined;
  gxPreset();
  setQuality(l, true);
  GXDO.rooms(gxVal('rooms'));
  GXDO.far(gxVal('far'));
  GXDO.tex(gxVal('tex'));
};
/* the clouds are painted at the size of a level of their own */ {
  const f = cloudSetup;
  cloudSetup = function (l) {
    const q = Q.level;
    Q.level = l === undefined ? gxOf('cld') : l;
    try {
      f();
    } finally {
      Q.level = q;
    }
  };
}
/* how far the city is drawn. Beyond 1 only the far towers are added, the near streets are built round you a little further out */
const FAR_ = { k: 1 };
{
  const f = cullCity;
  cullCity = function (x, z, k = 1) {
    f(x, z, k);
    const q = FAR_.k;
    if (q === 1) return;
    for (const c of CITY.cells) {
      const d = hyp(c.c.x - x, c.c.z - z) - c.r,
        lim = (c.H > 34 ? 3400 : 1650) * k;
      if (q < 1) {
        if (c.m.visible && d > lim * q) c.m.visible = false;
      } else if (d < lim * q) c.m.visible = true;
    }
  };
}
/* pictures on streets and walls seen at a flat angle: the graphics card is told directly, nothing is sent again */
function texSharp(n) {
  if (!renderer || !renderer.getContext || !renderer.state || !renderer.state.bindTexture) return 0;
  const gl = renderer.getContext(),
    X = renderer.extensions && renderer.extensions.get && renderer.extensions.get('EXT_texture_filter_anisotropic');
  if (!X) return 0;
  const m = Math.min(n, renderer.capabilities.getMaxAnisotropy()),
    S = new Set(),
    add = t => {
      if (t && t.isTexture && (t.ani0 || t.anisotropy) > 1) S.add(t);
    },
    mat = q => {
      if (!q) return;
      for (const k in q) add(q[k]);
      if (q.uniforms) for (const k in q.uniforms) add(q.uniforms[k].value);
    };
  for (const k in TEX) add(TEX[k]);
  for (const k in GU) add(GU[k].value);
  for (const k in MAT) mat(MAT[k]);
  scene.traverse(o => {
    if (o.material) Array.isArray(o.material) ? o.material.forEach(mat) : mat(o.material);
  });
  let c = 0;
  for (const t of S) {
    t.ani0 = t.ani0 || t.anisotropy;
    t.anisotropy = m;
    const p = renderer.properties.get(t);
    if (!p || !p.__webglTexture) continue;
    const T =
      t.isDataArrayTexture || t.isCompressedArrayTexture
        ? gl.TEXTURE_2D_ARRAY
        : t.isData3DTexture
          ? gl.TEXTURE_3D
          : t.isCubeTexture
            ? gl.TEXTURE_CUBE_MAP
            : gl.TEXTURE_2D;
    renderer.state.bindTexture(T, p.__webglTexture);
    gl.texParameterf(T, X.TEXTURE_MAX_ANISOTROPY_EXT, Math.max(1, m));
    c++;
  }
  if (c) renderer.state.unbindTexture();
  return c;
}
/* ---------- the last pass learns four things: sharpness, grain, brightness, contrast. All four rest at "as it was" ---------- */
const GUX = { shp: { value: 0 }, grn: { value: 0 }, bri: { value: 1 }, con: { value: 0 } };
{
  const put = (a, b) => {
    if (!FINAL.fs.includes(a)) {
      console.warn('settings: the last pass has changed, not found: ' + a.slice(0, 40));
      return;
    }
    FINAL.fs = FINAL.fs.replace(a, () => b);
  };
  put(
    'varying vec2 vUv;',
    `uniform float uShp,uGrn,uBri,uCon; varying vec2 vUv;
/* bright and dark weigh the same here, so a lamp gets no dark ring */ vec3 tq(vec2 u){ vec3 v=min(max(texture2D(tDiffuse,u).rgb,vec3(0.)),vec3(900.)); return v/(1.+max(v.r,max(v.g,v.b))); }
/* each point is set off against its four neighbours, less where there is hard contrast already */
vec3 crisp(vec2 u,vec3 c){ vec2 e=1./uPx; vec3 m=c/(1.+max(c.r,max(c.g,c.b))),a=tq(u+vec2(e.x,0.)),b=tq(u-vec2(e.x,0.)),d=tq(u+vec2(0.,e.y)),f=tq(u-vec2(0.,e.y)); vec3 lo=min(m,min(min(a,b),min(d,f))),hi=max(m,max(max(a,b),max(d,f))); vec3 w=-.16*uShp*sqrt(clamp(min(lo,1.-hi)/max(hi,vec3(1e-4)),0.,1.)); vec3 r=clamp((m+(a+b+d+f)*w)/(1.+4.*w),0.,.9985); return r/(1.-max(r.r,max(r.g,r.b))); }`,
  );
  put(' if(uSpeed>.02){', ' if(uShp>.01) col=crisp(uv,min(max(col,vec3(0.)),vec3(900.)));\n if(uSpeed>.02){');
  put(
    'gl_FragColor=sRGBTransferOETF(vec4(max(col,0.),1.)); }',
    `vec3 o=sRGBTransferOETF(vec4(max(col,0.),1.)).rgb; /* brighter opens the shade and leaves white alone; contrast bends the curve, black stays black */ o=clamp(o,0.,1.); o=o*uBri/(1.+(uBri-1.)*o); o+=(o*o*(3.-2.*o)-o)*uCon;
 if(uGrn>.001){ float g=h(floor(uv*uPx/1.5)+fract(uT*7.13)*191.)+h(floor(uv*uPx/1.5)*1.7+fract(uT*3.71)*83.)-1.; o+=g*uGrn*(.35+.65*(1.-dot(o,vec3(.3,.59,.11))))*(1.-uFade); } gl_FragColor=vec4(clamp(o,0.,1.),1.); }`,
  );
}
/* the shaders of glow and corner shade stay the same whatever the size: the old ones are let go only when the new ones are in use, so nothing is compiled again (on some cards that would take a second) */
const SPENT = [];
{
  const f = buildComposer;
  buildComposer = function (w, h) {
    for (const p of [bloomPass, aoPass]) if (p) SPENT.push(p);
    bloomPass = aoPass = null;
    while (SPENT.length > 8) SPENT.shift().dispose();
    f(w, h);
    if (finalPass) Object.assign(finalPass.uniforms, { uShp: GUX.shp, uGrn: GUX.grn, uBri: GUX.bri, uCon: GUX.con });
    if (aoPass) aoPass.enabled = !!Q.ao;
  };
}
/* the player's own scale comes on top of what the automatic does */
{
  const f = resize;
  resize = function (force) {
    const s = Q.scale;
    Q.scale = s * (SET.rs || 1);
    try {
      f(force);
    } finally {
      Q.scale = s;
    }
  };
}
/* glow and the shine of wet streets are the hour's and the weather's own: only the share is mine */
/* whoever reads the depth of the picture this time gets it copied: the fire (16i) stops the copy when it has burnt down, by the preset, not knowing that corner shade was taken back in the menu */
function depthFor() {
  const T = composer && composer.renderTarget2;
  if (T && T.depthTexture && ((aoPass && aoPass.enabled) || (typeof CINE !== 'undefined' && CINE.dof && CINE.dof.enabled)))
    T.resolveDepthBuffer = true;
}
{
  const f = renderFrame;
  renderFrame = function (a, b) {
    const g = HALO.k.value,
      w = GU.uWet.value,
      u = finalPass && finalPass.uniforms.uSpeed,
      s = u && u.value;
    if (SET.glow !== undefined) HALO.k.value = g * SET.glow;
    if (SET.wet !== undefined) GU.uWet.value = w * SET.wet;
    if (u && SET.blur !== undefined) u.value = s * SET.blur;
    depthFor();
    f(a, b);
    while (SPENT.length) SPENT.pop().dispose();
    HALO.k.value = g;
    GU.uWet.value = w;
    if (u) u.value = s;
  };
}
/* the card has given up and the page starts again one step lower (19y): what the player had added by himself must not bring it down a second time */
{
  const f = graphicsLost;
  graphicsLost = function () {
    try {
      SET.gx = undefined;
      if (SET.rs > 1) delete SET.rs;
      saveSet();
    } catch (e) {}
    f();
  };
}
/* which card, how large the picture is, which preset, how fast: one line for the page and for a photo of it */
let gpuName = null;
function gpuCard() {
  if (gpuName !== null) return gpuName;
  let c = '';
  try {
    const gl = renderer.getContext(),
      x = gl.getExtension && gl.getExtension('WEBGL_debug_renderer_info');
    c = String((x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)) || '');
    const m = /ANGLE \([^,]*, ([^,]*?)( Direct3D| \(0x|,|\)| OpenGL| Metal)/.exec(c);
    if (m) c = m[1];
    c = c
      .replace(/^ANGLE Metal Renderer: /, '')
      .replace(/\((R|TM)\)/g, '')
      .slice(0, 44)
      .trim();
    if (!/[A-Za-z]{3}/.test(c)) c = '';
  } catch (e) {}
  return (gpuName = c);
}
/* where the time of loading went (19x_warm.js): the four slowest steps, so that a photo of the page says it */
const warmLine = () => {
  if (typeof WARM === 'undefined' || !WARM.end || WARM.log.length < 2) return '';
  const L = WARM.log,
    D = L.map((a, i) => [a[0], ((i + 1 < L.length ? L[i + 1][1] : WARM.end) - a[1]) / 1000])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);
  return (
    trf('Loaded in {n} s', { n: Math.round(WARM.end / 1000) }) +
    ': ' +
    D.map(d => tr(d[0]) + ' ' + d[1].toFixed(1)).join(', ') +
    '  ·  ' +
    trf('{n} programs for the graphics card', { n: WARM.n + '+' + WARM.late })
  );
};
const gpuLine = () => {
  const c = $('c');
  return [
    gpuCard(),
    (c.width || 0) + ' × ' + (c.height || 0),
    gxAny() ? tr('Your own') : tr(Q.names[Q.level]),
    UI.fps ? Math.round(UI.fps) + ' fps' : '',
  ]
    .filter(Boolean)
    .join('  ·  ');
};
/* ---------- frames: a limit, the automatic with an eye on that limit, and a small picture of the last two seconds ---------- */
{
  const f = loop;
  let t0 = 0;
  loop = function (t) {
    const c = SET.cap | 0;
    if (c && !window.STOP) {
      const gap = 1000 / c;
      if (t - t0 < gap - 1.2) {
        requestAnimationFrame(loop);
        return;
      }
      t0 = t - t0 > gap * 3 ? t : t0 + gap;
    }
    f(t);
  };
}
const FPS_ = { t: 0, n: 0, slow: 0, L: new Float32Array(120), i: 0, k: 0 };
autoQuality = function (dt) {
  const F = FPS_;
  if (!(dt > 0.5)) {
    F.L[F.i] = dt * 1000;
    F.i = (F.i + 1) % 120;
    if (SET.fps === 2 && !(F.k = (F.k + 1) % 6)) fpsPaint();
  }
  if (window.TESTING || CHEAP || MANUAL || document.hidden || dt > 0.5) return;
  F.t += dt;
  F.n++;
  if (F.t < 1.6) return;
  const f = F.n / F.t;
  UI.fps = f;
  F.t = F.n = 0;
  if (SET.autoq === 0 || (typeof TRIAL !== 'undefined' && TRIAL.on)) return;
  const goal = Math.min(60, SET.cap || 60);
  if (f < goal * 0.6) {
    F.slow++;
    if (Q.scale > 0.62) {
      Q.scale = Math.max(0.6, Q.scale - (f < goal * 0.4 ? 0.16 : 0.08));
      resize();
    } else if (F.slow > 3 && Q.level > 0 && f < goal * 0.5) {
      F.slow = 0;
      setQuality(Q.level - 1, true);
    }
  } else {
    F.slow = 0;
    if (f > goal * 0.95 && Q.scale < 1) {
      Q.scale = Math.min(1, Q.scale + 0.04);
      resize();
    }
  }
};
/* each frame a stroke: green within 60 a second, yellow within 30, red beyond */
function fpsPaint() {
  const e = $('fps');
  let c = e._c;
  if (!c) {
    c = e._c = document.createElement('canvas');
    c.width = 240;
    c.height = 72;
    c.style.cssText = 'display:block;width:120px;height:36px;margin-bottom:3px;background:#0b0a08b0;border-radius:3px';
  }
  if (c.parentNode !== e) {
    e.textContent = '';
    e.appendChild(c);
    e._s = document.createElement('span');
    e.appendChild(e._s);
  }
  const g = c.getContext('2d'),
    F = FPS_;
  g.clearRect(0, 0, 240, 72);
  let w = 0,
    m = 0;
  for (let i = 0; i < 120; i++) {
    const v = F.L[(F.i + i) % 120];
    w = Math.max(w, v);
    m += v / 120;
    g.fillStyle = v < 17.6 ? '#8fe0a4' : v < 34.5 ? '#ffd23c' : '#ff7a5c';
    const h = Math.min(72, v * 1.44);
    g.fillRect(i * 2, 72 - h, 2, h);
  }
  g.fillStyle = '#fff3d680';
  g.fillRect(0, 72 - 16.7 * 1.44, 240, 1);
  if (!((FPS_.w = (FPS_.w || 0) + 1) % 5))
    e._s.textContent = Math.round(1000 / Math.max(0.1, m)) + ' fps   ' + m.toFixed(1) + ' ms   ' + w.toFixed(0);
}
/* ---------- a value of config.js, also when tea or oil is changing it for a while (18f_life) ---------- */
const cfgPut = (k, v) => {
  if (!CONFIG[k]) return;
  let c = false;
  if (typeof MODV !== 'undefined')
    for (const q in MODV)
      if (MODV[q] === k && MODB[q] !== undefined) {
        CONFIG[k].value = v * (MODB[q] ? CONFIG[k].value / MODB[q] : 1);
        MODB[q] = v;
        c = true;
      }
  if (!c) CONFIG[k].value = v;
};
/* easy, as made, true to life: grip, wheel, lean, what a crash costs, and how much the car helps out of a slide */
const DRIVES = [
  { tyre_grip: 1.3, steering: 1.1, body_roll: 0.7, crash_damage: 0.5, esc: 1.8 },
  { tyre_grip: 1, steering: 1, body_roll: 1, crash_damage: 1, esc: 1 },
  { tyre_grip: 0.92, steering: 0.95, body_roll: 1.2, crash_damage: 1.4, esc: 0.4 },
];
function driveStyle(i) {
  const D = DRIVES[i] || DRIVES[1];
  for (const k in D) if (k !== 'esc') cfgPut(k, D[k]);
  if (typeof HX !== 'undefined') {
    const S = driveStyle;
    S.b = S.b || {};
    S.f = S.f || 1;
    for (const k in HX)
      if (HX[k] && HX[k].esc !== undefined) {
        const b = S.b[k] ?? (S.b[k] = HX[k].esc / S.f);
        /* made up later: it has the share of its pattern already */ HX[k].esc = b * D.esc;
      }
    S.f = D.esc;
  }
}
/* weather that is chosen stays: a scene may change it, a few seconds later it comes back */
const WXS = {
  clear: ['clear', 0, 0, 0.18],
  cloudy: ['grey', 0.86, 0, 0.22],
  drizzle: ['drizzle', 0.92, 0.16, 0.25],
  rain: ['rain', 0.9, 0.55, 0.42],
  storm: ['storm', 1, 0.95, 1],
};
function wxHold(k) {
  const w = WXS[k];
  if (!w) {
    if (WX.held) {
      WX.held = null;
      WX.auto = true;
      WX.q = [];
      WX.t = 0;
    }
    return;
  }
  WX.held = k;
  WX.auto = true;
  WX.q = [];
  WX.ep = 'grey';
  WX.t = 1e9;
  [WX.kind, WX.sky, WX.target, WX.wind] = w;
  WX.flash = k === 'storm' ? 1 : 0;
}

{
  let t = 0;
  HOOK.sim.push(dt => {
    if ((t += dt) < 4) return;
    t = 0;
    const w = WXS[SET.wx];
    if (!w || (typeof CINE !== 'undefined' && CINE.on) || (GAME.active && GAME.active.run)) return;
    if (WX.target !== w[2] || WX.sky !== w[1] || WX.t < 1e8) wxHold(SET.wx);
  });
}
/* ---------- in the hands ---------- */
{
  const f = rumble;
  rumble = function (a, b, ms) {
    const k = SET.rmb ?? 1;
    if (k > 0) f(a * k, b * k, ms);
  };
  /* the mouse alone: slower while aiming, turned over if somebody likes it so. One hand on the keyboard: walking sideways turns the view along */
  const ri = readInput;
  readInput = function (dt) {
    const y = CAM.yaw,
      p = CAM.pitch;
    ri(dt);
    if (PAD.on) {
      /* aim help: none, or it reaches out further. 19g finds the man and turns the view */ const A =
        typeof AIM !== 'undefined' && AIM.held ? AIM : null;
      if (A && SET.aimh === 0 && A.lock) {
        A.lock = null;
        A.lockT = 0.2;
        CAM.yaw = y;
        CAM.pitch = p;
      } else if (A && SET.aimh === 2 && !A.lock && !(A.lockT > 0) && Math.max(Math.abs(PAD.rx), Math.abs(PAD.ry)) < 0.5) {
        const t = bestTarget(0.68, 48, A.skip);
        if (t) A.lock = t;
      }
      return;
    }
    const z = typeof AIM !== 'undefined' ? AIM.z || 0 : 0;
    if (z > 0.05 && SET.aims !== undefined) {
      const s = lerp(1, SET.aims, z);
      MOUSE.dx *= s;
      MOUSE.dy *= s;
    }
    if (SET.minv) MOUSE.dy *= -1;
    if (SET.hand && GAME.on && !PL.on && Math.abs(IN.mx) > 0.1) MOUSE.dx += (IN.mx * 620 * dt) / Math.max(0.3, GAME.sens || 1);
  };
}
/* keys within reach of one hand. Pairs change places; hitting and aiming get a key as well */
const HANDK = [
  null,
  {
    map: [
      ['KeyM', 'KeyZ'],
      ['KeyP', 'Backquote'],
      ['KeyN', 'Digit5'],
      ['KeyH', 'KeyC'],
      ['KeyL', 'Digit6'],
      ['KeyY', 'KeyT'],
      ['KeyI', 'CapsLock'],
    ],
    hit: 'KeyX',
    aim: 'KeyV',
    n: 'Left hand',
  },
  {
    map: [
      ['KeyW', 'KeyI'],
      ['KeyA', 'KeyJ'],
      ['KeyS', 'KeyK'],
      ['KeyD', 'KeyL'],
      ['KeyE', 'KeyO'],
      ['KeyQ', 'KeyU'],
      ['KeyF', 'Semicolon'],
      ['KeyG', 'Quote'],
      ['KeyC', 'Period'],
      ['KeyT', 'Comma'],
      ['KeyR', 'BracketLeft'],
      ['ShiftLeft', 'ShiftRight'],
      ['ControlLeft', 'ControlRight'],
      ['Tab', 'BracketRight'],
    ],
    hit: 'Backslash',
    aim: 'Slash',
    n: 'Right hand',
  },
];
function handKeys(i) {
  KEYS_.k = {};
  const H = HANDK[i];
  if (H)
    for (const [a, b] of H.map) {
      KEYS_.k[b] = a;
      KEYS_.k[a] = b;
    }
  if (H) SET.keys = Object.assign({}, KEYS_.k);
  else delete SET.keys;
  if (i) SET.hand = i;
  else delete SET.hand;
  /* holding Shift and three more is too much for one hand: sprinting becomes a tap, and goes back with the layout */ if (
    H &&
    !SET.sprint
  ) {
    SET.sprint = 1;
    SET.hsp = 1;
  } else if (!H && SET.hsp) {
    delete SET.sprint;
    delete SET.hsp;
  }
  saveSet();
  keyLabels();
  UI.redraw();
  paintControls();
}
for (const t of ['keydown', 'keyup'])
  addEventListener(
    t,
    e => {
      const H = HANDK[SET.hand | 0];
      if (
        !H ||
        e._k ||
        !GAME.on ||
        PL.on ||
        GAME.paused ||
        UI.mapOpen ||
        PANEL.on ||
        PHONE.on ||
        (typeof TALK !== 'undefined' && TALK.on) ||
        (e.code !== H.hit && e.code !== H.aim)
      )
        return;
      const g = e.target;
      if (g && /^(INPUT|TEXTAREA)$/.test(g.tagName)) return;
      e.preventDefault();
      e.stopImmediatePropagation && e.stopImmediatePropagation();
      if (e.repeat) return;
      const d = t === 'keydown';
      if (e.code === H.hit) {
        MOUSE.l = d;
        if (d) attack();
      } else MOUSE.r = d;
    },
    true,
  );
/* ---------- parts of the screen one by one, the edge, the shape of the small map ---------- */
const HUDP = [
  ['mini', 'Small map', '#mini'],
  ['way', 'The next turn', '#turn'],
  ['street', 'Names of streets', '#area,#street'],
  ['money', 'Money', '#cash'],
  ['clock', 'Clock', '#clock'],
  ['weap', 'What is in your hand', '#weap'],
  ['obj', 'What to do now', '#obj'],
  ['toast', 'Short messages', '#toast'],
  ['act', 'What a key does here', '#low'],
  ['hint', 'Help with keys', '#hint'],
  ['speed', 'Speed and vehicle', '#speed'],
];
{
  const L = { way: '#turn,#gate', obj: '#obj,#next', hint: '#hint,#coach' },
    st = document.createElement('style');
  st.textContent =
    HUDP.map(
      ([k, , s]) =>
        (L[k] || s)
          .split(',')
          .map(q => `[data-off~="${k}"] ${q}`)
          .join(',') + '{visibility:hidden!important}',
    ).join('') + '#fps{text-align:right;white-space:pre}#gpuline{display:none}';
  document.head.appendChild(st);
}
{
  const f = layoutUI;
  layoutUI = function () {
    f();
    if (Number.isFinite(SET.safe)) document.documentElement.style.setProperty('--safe', SET.safe + 'vmin');
    const s = document.documentElement.style;
    s.setProperty('--u', (clamp(Math.min(innerWidth / 1600, innerHeight / 900), 0.62, 5) * (SET.txt || 1)).toFixed(4) + 'px');
    s.setProperty('--tx', String(SET.txt || 1));
  };
}
/* ---------- sound: while the menu is open the street is silent and only what is tried out can be heard ---------- */
const TRYS = {
  on: false,
  g: {},
  src: [],
  t: 0,
  an: null,
  /* one more fader in every bus, between the game and the player's own fader */ gates() {
    const S = SND;
    if (!S.ok || TRYS.g.ui) return !!S.ok;
    const T = S.tools;
    for (const [id] of S.list) {
      const b = S.bus[id];
      try {
        b.duck.disconnect(b.user);
      } catch (e) {
        continue;
      }
      const g = (TRYS.g[id] = T.gain(1, b.user));
      b.duck.connect(g);
    }
    try {
      TRYS.an = S.C.createAnalyser();
      TRYS.an.fftSize = 1024;
      S.N.pre.connect(TRYS.an);
    } catch (e) {}
    return true;
  },
  open() {
    TRYS.on = true;
    if (!SND.ok || !GAME.on) return;
    TRYS.gates();
    TRYS.hush(0);
    /* the clicks of the menu are heard */ SND.suspend(false);
  },
  hush(v) {
    const t = SND.C.currentTime;
    for (const k in TRYS.g) {
      if (k === 'ui') continue;
      const p = TRYS.g[k].gain;
      p.cancelScheduledValues(t);
      p.setValueAtTime(v, t);
    }
  },
  close() {
    TRYS.on = false;
    TRYS.stop();
    if (!SND.ok) return;
    /* on the title the street stays shut, and its own sea and music go on */ TRYS.hush(typeof PAU !== 'undefined' && PAU.shut ? 0 : 1);
    if (GAME.paused || (!GAME.on && !(typeof TM !== 'undefined' && TM.on))) SND.suspend(true);
  },
  stop() {
    for (const s of TRYS.src)
      try {
        s.stop();
      } catch (e) {}
    TRYS.src = [];
    TRYS.now = TRYS.late = null;
  },
  /* the first sound of the list that is ready */ pick(L) {
    for (const n of L) {
      const b = BANK.buf(n);
      if (b) return b;
    }
    return null;
  },
  play(id) {
    const S = SND;
    if (!S.ok) S.init();
    if (!S.ok) return false;
    TRYS.gates();
    TRYS.hush(0);
    if (S.C.state !== 'running') S.C.resume && S.C.resume();
    TRYS.stop();
    const C = S.C,
      T = S.tools,
      t = C.currentTime + 0.05,
      out = T.gain(1, S.bus[id === 'all' ? 'fx' : id].user),
      L = [],
      one = (names, g, at, o = {}) => {
        const b = TRYS.pick(names);
        if (!b) return;
        const s = C.createBufferSource(),
          a = T.gain(0, o.dst || out);
        s.buffer = b;
        s.loop = !!o.loop;
        s.playbackRate.value = o.rate || 1;
        const e = t + at + (o.len || b.duration / (o.rate || 1));
        a.gain.setValueAtTime(0, t + at);
        a.gain.linearRampToValueAtTime(g, t + at + (o.up || 0.01));
        a.gain.setValueAtTime(g, Math.max(t + at + (o.up || 0.01), e - 0.35));
        a.gain.linearRampToValueAtTime(0, e);
        s.connect(a);
        s.start(t + at);
        s.stop(e + 0.02);
        L.push(s);
      };
    const K = {
      amb: () => {
        one(['crowd_market', 'crowd_walk', 'street'], 0.5, 0, { loop: 1, len: 5, up: 0.4 });
        one(['koel', 'barbet'], 0.35, 0.8);
        one(['bell_cycle', 'bell_temple'], 0.35, 2.4);
        one(['cooker', 'far_call'], 0.3, 3.4);
      },
      veh: () => {
        one(['start_old', 'start_new'], 0.7, 0);
        one(['mot_taxi0', 'mot_car0'], 0.5, 1, { loop: 1, len: 3.4 });
        T.tone('square', 420, 415, 0.16, 0.18, out, 2.3);
        T.tone('square', 420, 415, 0.16, 0.3, out, 2.65);
      },
      fx: () => {
        one(['door_bus', 'stand'], 0.6, 0);
        one(['plates', 'clink'], 0.5, 0.7);
        T.tone('sine', 150, 52, 0.5, 0.16, out, 1.4);
        one(['gear', 'rattle'], 0.5, 1.9);
      },
      ui: () => {
        S.ui(0);
        setTimeout(() => S.ui(1), 220);
        setTimeout(() => S.jingle('money'), 500);
      },
      music: () => {
        const v = T.gain(0.9, out);
        L.push({
          stop: () => {
            v.gain.setTargetAtTime(0, C.currentTime, 0.05);
          },
        });
        if (!BANK.late) {
          /* the instruments are still being made: a few plucked notes meanwhile */ BANK.second();
          [0, 4, 7, 9, 7, 12, 9, 7].forEach((n, i) => {
            const f = 293.7 * Math.pow(2, n / 12);
            T.tone('triangle', f, f * 0.997, 0.22, 0.5, v, i * 0.32);
          });
          return;
        }
        try {
          const q = RMUSIC.song(37 * 3 + 5, 'film');
          let b = 0,
            at = t + 0.1;
          while (at < t + 6 && b < q.bars) {
            RMUSIC.bar(q, 4 + b++, at, v);
            at += q.blen;
          }
        } catch (e) {
          S.jingle('win');
        }
      },
      speech: () => {
        /* no words: the rise and fall of somebody calling out */ const f = T.filt('bandpass', 900, 1.1, out),
          g = T.filt('bandpass', 2300, 2, out);
        [
          [0, 190, 240, 0.22],
          [0.27, 245, 215, 0.16],
          [0.5, 225, 285, 0.3],
          [1.0, 205, 190, 0.18],
          [1.22, 235, 175, 0.42],
        ].forEach(([d, a, b, l]) => {
          T.tone('sawtooth', a, b, 0.3, l, f, d);
          T.tone('sawtooth', a, b, 0.12, l, g, d);
        });
      },
    };
    if (id === 'all') {
      for (const k of ['amb', 'veh']) {
        const o = T.gain(1, S.bus[k].user),
          was = out;
        one(k === 'amb' ? ['crowd_market', 'street'] : ['start_old', 'start_new'], 0.5, k === 'amb' ? 0 : 1.2, {
          dst: o,
          len: 4.2,
          loop: k === 'amb',
        });
      }
      K.fx();
    } else if (K[id]) K[id]();
    TRYS.src = L;
    TRYS.now = id;
    TRYS.t = 6.2;
    /* the workshop is still making them: once more when it is ready */ if (!L.length && !BANK.ready && id !== 'ui' && id !== 'speech')
      TRYS.late = id;
    return true;
  },
  level() {
    const a = TRYS.an;
    if (!a) return 0;
    const W = TRYS.w || (TRYS.w = new Float32Array(1024));
    a.getFloatTimeDomainData(W);
    let e = 0;
    for (let i = 0; i < 1024; i += 2) e += W[i] * W[i];
    return Math.sqrt(e / 512);
  },
};
/* a quiet night: loud things come down, soft ones come up, so a whisper can be understood while others sleep */
function nightMode(v) {
  const f = () => {
    const L = SND.N && SND.N.lim;
    if (!L || !L.threshold) return;
    const t = SND.C.currentTime,
      p = (q, x) => q.setTargetAtTime(x, t, 0.05);
    if (L.k0 === undefined) L.k0 = [L.threshold.value, L.ratio.value, L.knee.value, L.attack.value, L.release.value, L.out.gain.value];
    const n = SET.night ? [-34, 6, 14, 0.004, 0.28, 0.4] : L.k0;
    p(L.threshold, n[0]);
    p(L.ratio, n[1]);
    p(L.knee, n[2]);
    p(L.attack, n[3]);
    p(L.release, n[4]);
    p(L.out.gain, n[5]);
  };
  if (SND.ok) f();
  else if (v && !nightMode.w) {
    nightMode.w = 1;
    SND.boot.push(f);
  }
}
/* ---------- for hands, nerves and one good ear (Accessibility): one press instead of holding, one instead of many, a point that stays still, the same in both ears ---------- */
{
  /* the weapon wheel on foot: a press opens it, the next one takes what is chosen. 19h looks whether the key is down, so that is what is changed for it. In a car the short press belongs to the lights */
  const W = { on: false, d: false },
    ri = readInput;
  readInput = function (dt) {
    if (!SET.wheelt || PL.on || typeof WHL === 'undefined') {
      W.on = false;
      return ri(dt);
    }
    const kb = KEY.Tab,
      pb = PAD.b[4],
      d = !!kb || (PAD.on && pb > 0.5);
    if (d && !W.d) W.on = !W.on;
    W.d = d;
    if (W.on && !WHL.on && WHL.held > 0.5) W.on = false;
    KEY.Tab = W.on && !PAD.on;
    if (PAD.on) PAD.b[4] = W.on ? 1 : 0;
    try {
      ri(dt);
    } finally {
      KEY.Tab = kb;
      PAD.b[4] = pb;
    }
  };
  /* an officer's grip, a net: one press is the last of the five. This runs before the key reaches 19i, which does the counting */ HOOK.key.unshift(
    c => {
      if (SET.mash && c === 'Space' && !PL.on && GAME.on && !GAME.paused) {
        if (PL.net > 0) PL.net = Math.min(PL.net, 0.1);
        else if (WANTED.arrest > 0.05) LAW.struggle = 4;
      }
      return false;
    },
  );
  /* a film: a press is enough */ HOOK.draw.push(() => {
    const C = CINE;
    if (SET.skipt && C.hold > 0 && C.hold < 1 && C.S && C.S.ph === 1 && !C.ask) C.hold = 1;
    if (SET.mdot && $('mdot')) $('mdot').classList.toggle('no', typeof AIM !== 'undefined' && AIM.z > 0.25);
  });
  /* the jolts of a car belong to the shaking as well */ const uc = updateCamera;
  updateCamera = function (dt) {
    const k = SET.shake ?? 1,
      d = (k < 1 && PL.on && PL.on.D) || null,
      j = d ? d.jolt : 0;
    if (d) d.jolt = j * k;
    try {
      uc(dt);
    } finally {
      if (d) d.jolt = j;
    }
  };
  const e = document.createElement('div'),
    st = document.createElement('style');
  e.id = 'mdot';
  st.textContent =
    '#mdot{left:50%;top:50%;width:7px;height:7px;margin:-3.5px;border-radius:50%;background:#fff;box-shadow:0 0 0 2px #000a;display:none}body.mdot_ #mdot{display:block}#mdot.no,body.cine #mdot,body.phc #mdot{visibility:hidden}';
  document.head.appendChild(st);
  $('hud').appendChild(e);
}
/* everything through one channel before it leaves: nothing is heard on one side only */
function monoSound(v) {
  const f = () => {
    const m = SND.N && SND.N.master;
    if (!m) return;
    m.channelCount = SET.mono ? 1 : 2;
    m.channelCountMode = SET.mono ? 'explicit' : 'max';
    m.channelInterpretation = 'speakers';
  };
  if (SND.ok) f();
  else if (v && !monoSound.w) {
    monoSound.w = 1;
    SND.boot.push(f);
  }
}
/* ---------- applied when it is changed, and once at the start (19p) ---------- */
Object.assign(SETDO, {
  flash: v => {
    if (CONFIG.flashes) CONFIG.flashes.value = v ?? (matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.25 : 1);
  },
  bright: v => {
    GUX.bri.value = v ?? 1;
  },
  con: v => {
    GUX.con.value = v ?? 0;
  },
  shp: v => {
    GUX.shp.value = v ?? 0;
  },
  grain: v => {
    GUX.grn.value = (v ?? 0) * 0.11;
  },
  rs: () => {
    if (window.READY) resize(true);
  },
  autoq: v => {
    if (v === 0 && Q.scale !== 1) {
      Q.scale = 1;
      if (window.READY) resize(true);
    }
  },
  gx: () => {
    GXDO.rooms(gxVal('rooms'));
    if (gxOwn('far')) GXDO.far(gxVal('far'));
  },
  fps: v => {
    const e = $('fps');
    e.classList.toggle('on', !!v);
    if (v !== 2 && e._c) {
      e.textContent = '';
      KEYS_.f = 0;
    }
  },
  style: v => driveStyle(v ?? 1),
  police: v => {
    const [a, b] = [
      [0.55, 1.7],
      [1, 1],
      [1.6, 0.65],
    ][v ?? 1];
    cfgPut('police_heat', a);
    cfgPut('police_forget', b);
  },
  hurt: v => cfgPut('damage_taken', [0.5, 1, 1.6][v ?? 1]),
  day: v => cfgPut('day_speed', v ?? 1),
  showers: v => cfgPut('shower_chance', v ?? 1),
  mtime: v => cfgPut('mission_time', v ?? 1),
  camd: v => cfgPut('camera_distance', v ?? 1),
  lag: v => cfgPut('camera_spring', [80, 150, 320][v ?? 1]),
  shl: v => {
    if (typeof FCAM !== 'undefined') FCAM.want = FCAM.side = v ?? 1;
  },
  cauto: v => {
    if (typeof FCAM !== 'undefined') FCAM.auto = v ?? 1;
  },
  wx: v => wxHold(v),
  night: v => nightMode(v),
  mono: v => monoSound(v),
  mdot: v => document.body.classList.toggle('mdot_', !!v),
  hudoff: v => {
    document.body.dataset.off = Array.isArray(v) ? v.join(' ') : '';
  },
  safe: () => layoutUI(),
  txt: () => layoutUI(),
  mini: v => {
    /* the arch of earlier versions is gone */ if (v === 'arch') {
      delete SET.mini;
      v = undefined;
    }
    archShape(v);
    UI.zm = 0;
  },
});
/* sharper textures can only be asked for once the textures are there */ HOOK.load.push(async () => {
  if (gxOwn('tex'))
    setTimeout(() => {
      try {
        texSharp(gxVal('tex'));
      } catch (e) {
        console.warn('texture sharpness', e && e.message);
      }
    }, 1500);
});
