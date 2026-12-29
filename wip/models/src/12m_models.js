/* ============================================================
   12m  MODELS FROM OUTSIDE: 3D models brought in as GLB files by tools/models/glb2game.mjs (how that works: docs/MODELS.md).
        Each is a package m_NAME of build/pack/ with three steps of detail, a sheet of pictures for each and boxes to bump into. Nothing is loaded before somebody asks for it.
        MODEL.get(name)                    loads it (a promise)
        MODEL.place(name, x, z, yaw, o)    puts one into the world and returns its handle { move(x, z, yaw, y), hide(on), remove() }.  o: { y, scale, tint, solid: false }
        MODEL.vehicle(type, name)          lets it be the body of one of our vehicles (12n_modelcars.js)
        MODEL.show(name)                   puts it down in front of you; also with ?model=NAME in the address of the page
   ============================================================ */
const MODEL = { all: new Map(), wait: new Map(), used: [], lx: 1e9, lz: 1e9, fx: 0, fz: 1, dirty: false };

/* names of everything that is there to be loaded */
MODEL.names = () => {
  const L = new Set();
  for (const k of Object.keys(PACKS)) if (k.startsWith('m_')) L.add(k.slice(2));
  if (window.ASSETS) for (const k of Object.keys(window.ASSETS)) if (k.startsWith('m_') && window.ASSETS[k]) L.add(k.slice(2));
  for (const e of document.querySelectorAll('script[id^="a:m_"]')) L.add(e.id.slice(4));
  for (const k of MODEL.all.keys()) L.add(k);
  return [...L].sort();
};
MODEL.has = name => MODEL.all.has(name) || asset.has('m_' + name);

/* ---------- reading a package ---------- */
/* bytes: for each step the planes x y z (low and high byte), u v, normal in two numbers, shade, own light, part, then the triangles. Everything is the difference to the one before */
function modelStep(B, h, box) {
  const n = h.n,
    m = (h.solid + h.glass) * 3,
    pos = new Float32Array(n * 3),
    nor = new Int8Array(n * 4),
    uv = new Uint16Array(n * 2),
    ex = new Uint8Array(n * 4),
    ix = new Uint16Array(m);
  let at = h.at;
  const wide = put => {
      let v = 0;
      for (let i = 0; i < n; i++) {
        const d = B[at + i] | (B[at + n + i] << 8);
        v = (v + ((d >>> 1) ^ -(d & 1))) & 65535;
        put(i, v);
      }
      at += 2 * n;
    },
    slim = put => {
      let v = 0;
      for (let i = 0; i < n; i++) {
        const d = B[at + i];
        v = (v + ((d >>> 1) ^ -(d & 1))) & 255;
        put(i, v);
      }
      at += n;
    };
  for (let c = 0; c < 3; c++) wide((i, v) => (pos[i * 3 + c] = box.lo[c] + (v / 65535) * box.size[c]));
  for (let c = 0; c < 2; c++) wide((i, v) => (uv[i * 2 + c] = v));
  const a = new Int8Array(n);
  slim((i, v) => (a[i] = (v << 24) >> 24));
  slim((i, v) => {
    /* the direction folded into a square, folded out again */
    let x = a[i] / 127,
      y = ((v << 24) >> 24) / 127;
    const z = 1 - Math.abs(x) - Math.abs(y);
    if (z < 0) {
      const q = x;
      x = (1 - Math.abs(y)) * (x < 0 ? -1 : 1);
      y = (1 - Math.abs(q)) * (y < 0 ? -1 : 1);
    }
    const l = Math.hypot(x, y, z) || 1;
    nor[i * 4] = Math.round((x / l) * 127);
    nor[i * 4 + 1] = Math.round((y / l) * 127);
    nor[i * 4 + 2] = Math.round((z / l) * 127);
  });
  slim((i, v) => (ex[i * 4] = v));
  slim((i, v) => (ex[i * 4 + 1] = v));
  slim((i, v) => (ex[i * 4 + 2] = v));
  let top = 0;
  for (let i = 0; i < m; i++) {
    const d = B[at + i] | (B[at + m + i] << 8);
    ix[i] = top - d;
    if (!d) top++;
  }
  return { n, pos, nor, uv, ex, ix };
}
async function modelPicture(b64, type, srgb, size) {
  const s = atob(b64),
    u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  const im = await createImageBitmap(new Blob([u], { type }), {
      premultiplyAlpha: 'none',
      colorSpaceConversion: 'none',
      resizeWidth: size,
      resizeHeight: size,
      resizeQuality: 'high',
    }),
    t = new THREE.Texture(im);
  t.flipY = false;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.anisotropy = [1, 2, 4, 8][Q.level];
  t.needsUpdate = true;
  return t;
}

/* ---------- the surface: its own colours and bumps, under the haze, the lamps and the rain of the city ---------- */
function modelMaterial(step, tex, o) {
  const glass = !!o.glass,
    cut = tex.a === 'cut' && !glass,
    m = std(glass ? { transparent: true, opacity: o.glass, depthWrite: false, envMapIntensity: 1.3 } : {});
  if (o.both) m.side = THREE.DoubleSide;
  if (cut) m.alphaToCoverage = Q.msaa > 0;
  const u = {
    uMc: { value: tex.c },
    uMn: { value: tex.n },
    uMo: { value: new THREE.Vector4(tex.a === 'metal' ? 1 : 0, 0, 1, o.glass || 1) },
  };
  patch(m, 'mdl' + (glass ? 'g' : '') + (cut ? 'c' : ''), {
    u,
    vp: 'attribute vec4 aEx; varying vec2 vMu; varying vec4 vEx;\n',
    vb: 'vMu=uv; vEx=aEx;',
    fp: 'uniform sampler2D uMc,uMn; uniform vec4 uMo; varying vec2 vMu; varying vec4 vEx;' + COTAN,
    map: `vec4 mc_=texture2D(uMc,vMu),mn_=texture2D(uMn,vMu); ${cut ? 'if(mc_.a<.45) discard;' : ''} diffuseColor.rgb=mc_.rgb;
#if defined(USE_COLOR) || defined(USE_INSTANCING_COLOR)
 diffuseColor.rgb*=vColor.rgb;
#endif
 vec3 mg_=normalize(cross(dFdx(vWPos),dFdy(vWPos))+vec3(0.,1e-9,0.)); float mu_=max(mg_.y,0.),mt_=uWet*smoothstep(.55,.95,mu_); vec4 mz_=texture2D(uNoise,vWPos.xz*.31+vWPos.y*.17);
 /* dust of the street on the lowest hand's breadth, water on what lies open to the sky */ float md_=exp(-max(vWPos.y-.17,0.)*5.)*step(-.1,vWPos.y)*(1.-mu_)*(.15+.45*mz_.g); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.55,.50,.43)+vec3(.006,.005,.004),clamp(md_,0.,.5)); diffuseColor.rgb*=mix(1.,.74,mt_);
 ${glass ? 'diffuseColor=vec4(diffuseColor.rgb*.35+.01,uMo.w);' : ''}`,
    tinted: true,
    rough: glass ? 'roughnessFactor=.05;' : 'roughnessFactor=clamp(mn_.b+md_*.15,.04,1.); roughnessFactor*=mix(mix(1.,.82,uWet),.45,mt_);',
    metal: glass ? 'metalnessFactor=0.;' : 'metalnessFactor=uMo.x>.5?clamp((1.-mc_.a)/.6,0.,1.):uMo.y;',
    norm: glass ? '' : 'normal=bumpN(normal,-vViewPosition,vMu,(mn_.xy*2.-1.)*(1.-smoothstep(30.,90.,length(vViewPosition))),1.);',
    ao: glass
      ? ''
      : `float ao_=clamp(vEx.x,0.,1.); reflectedLight.indirectDiffuse*=ao_; reflectedLight.directDiffuse*=mix(.72,1.,ao_); reflectedLight.indirectSpecular*=smoothstep(.05,.85,ao_);`,
    /* lamps, screens and signs of the model: by day faint, after dusk as bright as the street lamps come on */
    emis: glass ? '' : 'if(vEx.y>.006) totalEmissiveRadiance+=mc_.rgb*vEx.y*7.97*mix(.10,1.,lampGate(vWPos.xz))*uMo.z*uGlow;',
  });
  return m;
}
/* leaves and nets throw their own shadow, not that of the sheet they are printed on */
const modelShadow = tex => {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex.c, alphaTest: 0.45 });
  return m;
};

/* ---------- a loaded model: three meshes, each draws every copy that is at its distance ---------- */
class Model {
  constructor(J, steps, tex) {
    this.J = J;
    this.name = J.name;
    this.size = J.size;
    const r = Math.hypot(...J.size),
      k = [0.6, 0.8, 1, 1.3][Q.level],
      f = J.far || [clamp(r * 6, 5, 40), clamp(r * 20, 14, 110), clamp(r * 62, 40, 330)];
    this.r = r;
    this.far = f.map(v => v * k);
    this.copies = [];
    this.lods = steps.map((s, i) => {
      const g = new THREE.BufferGeometry(),
        at = (n, a, k, norm) => g.setAttribute(n, new THREE.BufferAttribute(a, k, norm));
      at('position', s.pos, 3);
      at('normal', s.nor, 4, true);
      at('uv', s.uv, 2, true);
      at('aEx', s.ex, 4, true);
      g.setIndex(new THREE.BufferAttribute(s.ix, 1));
      g.computeBoundingSphere();
      const h = J.steps[i],
        mats = [modelMaterial(i, tex[i], { both: J.both })];
      if (h.glass) {
        g.addGroup(0, h.solid * 3, 0);
        g.addGroup(h.solid * 3, h.glass * 3, 1);
        mats.push(modelMaterial(i, tex[i], { glass: J.glass || 0.35 }));
      }
      if (tex[i].a === 'metal') PROBE.mats.push(mats[0]);
      return { g, m: mats.length > 1 ? mats : mats[0], tex: tex[i], im: null, max: 0, glass: h.glass > 0 };
    });
  }
  /* room for n copies at one step */
  room(L, i, n) {
    if (L.im && L.max >= n) return;
    const max = Math.max(4, Math.ceil(n * 1.5)),
      im = new THREE.InstancedMesh(L.g, L.m, max),
      r = this.r;
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3).fill(1), 3);
    im.frustumCulled = false;
    im.castShadow = i < 2 || r > 2.5;
    im.receiveShadow = true;
    if (r < 0.9) im.layers.set(LAYER_NOREF); /* small things need not lie in the puddles */
    if (L.tex.a === 'cut') im.customDepthMaterial = L.sh || (L.sh = modelShadow(L.tex));
    if (L.glass) im.renderOrder = 28;
    if (L.im) {
      scene.remove(L.im);
      L.im.dispose();
    }
    L.im = im;
    L.max = max;
    scene.add(im);
  }
  /* which copy is drawn at which step, seen from (x, z) towards (fx, fz). What lies behind you only throws its shadow: the coarsest step will do */
  sort(x, z, fx = 0, fz = 0) {
    const S = [[], [], []],
      f = this.far;
    for (const c of this.copies) {
      if (c.off) continue;
      const dx = c.x - x,
        dz = c.z - z,
        d = hyp(dx, dz) / c.k,
        back = dx * fx + dz * fz < -this.r * c.k - 1.5;
      if (d < (back ? f[1] : f[2])) S[back ? 2 : d < f[0] ? 0 : d < f[1] ? 1 : 2].push(c);
    }
    this.lods.forEach((L, i) => {
      const n = S[i].length;
      if (!n) {
        if (L.im) L.im.visible = false;
        return;
      }
      this.room(L, i, n);
      const A = L.im.instanceMatrix.array,
        C = L.im.instanceColor.array;
      S[i].forEach((c, j) => {
        A.set(c.m, j * 16);
        C.set(c.tint || WHITE1, j * 3);
      });
      L.im.count = n;
      L.im.visible = true;
      L.im.instanceMatrix.needsUpdate = L.im.instanceColor.needsUpdate = true;
    });
  }
}
const WHITE1 = [1, 1, 1];

MODEL.get = name => {
  if (MODEL.all.has(name)) return Promise.resolve(MODEL.all.get(name));
  if (!MODEL.wait.has(name))
    MODEL.wait.set(
      name,
      (async () => {
        const J = JSON.parse(await asset('m_' + name));
        if (J.v !== 1) throw new Error(name + ' was made for another version of the game: run glb2game again');
        const s = atob(J.bin),
          u = new Uint8Array(s.length);
        for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
        J.bin = null;
        const B = new Uint8Array(
            await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer(),
          ),
          steps = J.steps.map(h => modelStep(B, h, J.box)),
          tex = [];
        for (const [i, t] of J.tex.entries()) {
          const S = Math.max(64, Math.min(J.steps[i].sheet, [512, 1024, 2048, 2048][Q.level])),
            [c, n] = await Promise.all([modelPicture(t.c, J.type, true, S), modelPicture(t.n, J.type, false, S)]);
          tex.push({ c, n, a: t.a });
        }
        J.tex = null;
        const M = new Model(J, steps, tex);
        M.steps = steps; /* 12n builds bodies from the plain numbers */
        /* the program for the graphics card and the pictures get ready before the first copy is seen: no jerk */
        try {
          for (const t of tex) {
            renderer.initTexture(t.c);
            renderer.initTexture(t.n);
          }
          const im = new THREE.InstancedMesh(M.lods[0].g, M.lods[0].m, 1);
          im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(3).fill(1), 3);
          im.receiveShadow = true;
          await renderer.compileAsync(im, camera, scene);
          im.dispose();
        } catch (e) {
          console.warn('model ' + name + ' could not be made ready ahead: ' + e.message);
        }
        MODEL.all.set(name, M);
        return M;
      })().catch(e => {
        MODEL.wait.delete(name);
        console.warn('model ' + name + ': ' + e.message);
        throw e;
      }),
    );
  return MODEL.wait.get(name);
};

/* ---------- putting them down ---------- */
const _mdlM = new M4(),
  _mdlQ = new THREE.Quaternion(),
  _mdlU = new V3(0, 1, 0);
class ModelCopy {
  constructor(name, o) {
    this.name = name;
    this.k = o.scale || 1;
    this.tint = o.tint ? srgb(o.tint) : null;
    this.wants = o.solid !== false;
    this.off = !!o.hidden;
    this.M = null;
    this.sol = [];
    this.m = new Float32Array(16);
  }
  /* y left out: on whatever lies under it */
  move(x, z, yaw = this.yaw || 0, y) {
    this.x = x;
    this.z = z;
    this.yaw = yaw;
    this.y = y ?? groundAt(x, z, 2);
    _mdlM.compose(_ps.set(x, this.y, z), _mdlQ.setFromAxisAngle(_mdlU, yaw), _sc.set(this.k, this.k, this.k));
    this.m.set(_mdlM.elements);
    this.boxes();
    MODEL.dirty = true;
    return this;
  }
  boxes() {
    for (const i of this.sol) {
      SOLID.h[i] = -9;
      if (typeof fineForget === 'function') fineForget(SOLID.x[i], SOLID.z[i], 3);
    }
    this.sol = [];
    if (!this.M || !this.wants || this.off) return;
    const c = Math.cos(this.yaw),
      s = Math.sin(this.yaw),
      k = this.k;
    for (const b of this.M.J.solid || []) {
      const lx = ((b[0] + b[3]) / 2) * k,
        lz = ((b[2] + b[5]) / 2) * k;
      this.sol.push(
        addSolid(
          this.x + lx * c + lz * s,
          this.z - lx * s + lz * c,
          ((b[3] - b[0]) / 2) * k,
          ((b[5] - b[2]) / 2) * k,
          this.yaw,
          this.y + b[4] * k,
        ),
      );
    }
  }
  hide(on = true) {
    this.off = on;
    this.boxes();
    MODEL.dirty = true;
  }
  remove() {
    this.hide();
    if (this.M) this.M.copies = this.M.copies.filter(c => c !== this);
    this.gone = true;
  }
}
MODEL.place = (name, x, z, yaw = 0, o = {}) => {
  const c = new ModelCopy(name, o);
  c.move(x, z, yaw, o.y);
  c.ready = MODEL.get(name).then(
    M => {
      if (c.gone) return c;
      c.M = M;
      M.copies.push(c);
      if (!MODEL.used.includes(M)) MODEL.used.push(M);
      c.boxes();
      MODEL.dirty = true;
      return c;
    },
    () => null,
  );
  return c;
};
HOOK.draw.push(() => {
  if (!MODEL.used.length) return;
  const x = camera.position.x,
    z = camera.position.z,
    e = camera.matrixWorld.elements,
    l = hyp(e[8], e[10]) || 1,
    fx = -e[8] / l,
    fz = -e[10] / l;
  if (!MODEL.dirty && hyp(x - MODEL.lx, z - MODEL.lz) < 1.2 && fx * MODEL.fx + fz * MODEL.fz > 0.97) return;
  MODEL.lx = x;
  MODEL.lz = z;
  MODEL.fx = fx;
  MODEL.fz = fz;
  MODEL.dirty = false;
  for (const M of MODEL.used) M.sort(x, z, fx, fz);
});

/* ---------- for whoever made it: a look at it in the city ---------- */
MODEL.show = async (name, o = {}) => {
  if (!MODEL.has(name)) {
    UI.toast('No model called ' + name + '. There are: ' + (MODEL.names().join(', ') || 'none'));
    return null;
  }
  const M = await MODEL.get(name),
    d = Math.max(2.2, M.r * 0.9 + 1.4),
    a = PL.yaw,
    c = MODEL.place(name, PL.x + Math.sin(a) * d, PL.z + Math.cos(a) * d, a + PI, o);
  await c.ready;
  UI.toast(M.J.title + '  ·  ' + M.J.size.map(v => v.toFixed(2)).join(' x ') + ' m');
  return c;
};
{
  const w = /[?&]model=([\w,]+)/.exec(window.location ? window.location.search || '' : '');
  let left = w ? w[1].split(',') : null;
  if (left)
    HOOK.sim.push(() => {
      if (!left || !GAME.on || GAME.t < 1) return;
      const L = left;
      left = null;
      L.forEach((n, i) => setTimeout(() => MODEL.show(n), i * 600));
    });
}
