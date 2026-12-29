/* ============================================================
   14b  STREET ANIMALS: dogs, cows, goats. Rocketbox meshes posed in code (animals/*.py);
        every frame of the walk, idle and rest cycles sits in a float texture the vertex shader reads
   ============================================================ */
const ANM = { ready: false, k: {}, list: [], fixed: [], t: 0 };
async function loadAnimals() {
  const J = JSON.parse(assetText('an-data'));
  const s = atob(J.bin),
    u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  const B = new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  for (const k of ['cow', 'dog', 'goat']) {
    const h = J[k],
      V = h.nv,
      F = h.nf,
      M = V * F;
    let o = h.o;
    const P = new Float32Array(M * 3);
    for (let a = 0; a < 3; a++) {
      for (let f = 0; f < F; f++) {
        let c = 0;
        for (let v = 0; v < V; v++) {
          const i = o + a * M + f * V + v,
            z = B[i] | (B[i + 3 * M] << 8),
            d = (z >>> 1) ^ -(z & 1);
          if (f) P[(f * V + v) * 3 + a] = ((P[((f - 1) * V + v) * 3 + a] + d) << 16) >> 16;
          else {
            c = ((c + d) << 16) >> 16;
            P[v * 3 + a] = c;
          }
        }
      }
    }
    for (let i = 0; i < P.length; i++) P[i] *= h.s;
    o += M * 6;
    const u16 = n => {
        const r = new Uint16Array(B.slice(o, o + n * 2).buffer);
        o += n * 2;
        return r;
      },
      src = u16(h.n),
      uv = u16(h.n * 2),
      T = u16(h.nt * 3),
      W = h.n,
      tp = new Float32Array(W * F * 4),
      tn = new Float32Array(W * F * 4),
      N = new Float32Array(V * 3);
    for (let f = 0; f < F; f++) {
      N.fill(0);
      const b = f * V * 3;
      for (let t = 0; t < T.length; t += 3) {
        const i = src[T[t]] * 3,
          j = src[T[t + 1]] * 3,
          l = src[T[t + 2]] * 3,
          ux = P[b + j] - P[b + i],
          uy = P[b + j + 1] - P[b + i + 1],
          uz = P[b + j + 2] - P[b + i + 2],
          vx = P[b + l] - P[b + i],
          vy = P[b + l + 1] - P[b + i + 1],
          vz = P[b + l + 2] - P[b + i + 2],
          nx = uy * vz - uz * vy,
          ny = uz * vx - ux * vz,
          nz = ux * vy - uy * vx;
        for (const q of [i, j, l]) {
          N[q] += nx;
          N[q + 1] += ny;
          N[q + 2] += nz;
        }
      }
      for (let w = 0; w < W; w++) {
        const v = src[w] * 3,
          g = (f * W + w) * 4,
          l = Math.hypot(N[v], N[v + 1], N[v + 2]) || 1;
        for (let a = 0; a < 3; a++) {
          tp[g + a] = P[b + v + a];
          tn[g + a] = N[v + a] / l;
        }
      }
    }
    const ft = a => {
        const t = new THREE.DataTexture(a, W, F, THREE.RGBAFormat, THREE.FloatType);
        t.needsUpdate = true;
        return t;
      },
      im = await createImageBitmap(new Blob([Uint8Array.from(atob(h.tex), c => c.charCodeAt(0))], { type: 'image/avif' }), {
        imageOrientation: 'flipY',
      }),
      map = new THREE.Texture(im);
    map.flipY = false;
    map.colorSpace = THREE.SRGBColorSpace;
    map.generateMipmaps = true;
    map.minFilter = THREE.LinearMipmapLinearFilter;
    map.anisotropy = 8;
    map.needsUpdate = true;
    const g = new THREE.BufferGeometry(),
      uf = new Float32Array(h.n * 2);
    for (let i = 0; i < uf.length; i++) uf[i] = uv[i] / 65535;
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(h.n * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(h.n * 3).fill(1), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uf, 2));
    g.setIndex(new THREE.BufferAttribute(T, 1));
    const mx = 40,
      iF = new THREE.InstancedBufferAttribute(new Float32Array(mx * 4), 4),
      iT = new THREE.InstancedBufferAttribute(new Float32Array(mx * 3), 3);
    iF.setUsage(THREE.DynamicDrawUsage);
    iT.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('iF', iF);
    g.setAttribute('iT', iT);
    const U = { uVP: { value: ft(tp) }, uVN: { value: ft(tn) } },
      head = 'precision highp sampler2D; uniform sampler2D uVP,uVN; attribute vec4 iF; ',
      fetch = s => `mix(texelFetch(${s},ivec2(gl_VertexID,int(iF.x)),0).xyz,texelFetch(${s},ivec2(gl_VertexID,int(iF.y)),0).xyz,iF.z)`;
    const mat = patch(std({ map, roughness: 0.82 }), 'animal', {
      u: U,
      vp: head + 'attribute vec3 iT; varying vec4 vT;',
      vb: `transformed=${fetch('uVP')}; vT=vec4(iT,iF.w);`,
      fp: 'varying vec4 vT;',
      map: '#include <map_fragment>\n float lu_=dot(diffuseColor.rgb,vec3(.3,.59,.11)); diffuseColor.rgb=mix(diffuseColor.rgb*vT.rgb,pow(lu_,.55)*vT.rgb,vT.a); diffuseColor.rgb*=mix(1.,.82,uWet);',
      rough: 'roughnessFactor*=mix(1.,.72,uWet);',
      emis: 'vec3 vv_=normalize(vViewPosition); totalEmissiveRadiance+=diffuseColor.rgb*uFillC*(.4+.5*clamp(dot(normal,vv_),0.,1.));',
    });
    {
      const f = mat.onBeforeCompile;
      mat.onBeforeCompile = q => {
        f(q);
        q.vertexShader = q.vertexShader.replace('#include <beginnormal_vertex>', `vec3 objectNormal=normalize(${fetch('uVN')});`);
      };
    }
    const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    dm.onBeforeCompile = q => {
      Object.assign(q.uniforms, U);
      q.vertexShader = q.vertexShader
        .replace('#include <common>', '#include <common>\n' + head)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed=${fetch('uVP')};`);
    };
    dm.customProgramCacheKey = () => 'animalDepth';
    const m = new THREE.InstancedMesh(g, mat, mx);
    m.customDepthMaterial = dm;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled = false;
    m.castShadow = m.receiveShadow = true;
    m.count = 0;
    m.layers.set(LAYER_DYN);
    scene.add(m);
    PROBE.mats.push(mat);
    ANM.k[k] = { m, iF, iT, n: 0, mx, seg: h.seg };
  }
  ANM.ready = true;
}
/* cows and goats keep to the same corners of the old town, so people learn to drive round them */
function placeCattle() {
  const R = RNG(8128),
    S = [
      [930, -900, 5, 300],
      [560, -420, 4, 260],
      [1080, 620, 4, 280],
      [300, -1500, 4, 420],
      [1000, -1700, 3, 420],
    ];
  for (const [cx, cz, n, r] of S)
    for (let i = 0, t = 0; i < n && t < 60; t++) {
      const x = cx + R.r(-r, r),
        z = cz + R.r(-r, r),
        l = blockGrid.at(x, z);
      if (!l) continue;
      const c = l.filter(i => i < medOff && MAP.btype[i] !== 1);
      if (!c.length) continue;
      const b = c[0],
        q = ringNearest(b, x, z),
        o = {};
      ringAt(b, q, 1.35, o);
      if (distSolid(o.x, o.z, 0.9) || ANM.fixed.some(a => hyp(a.x - o.x, a.z - o.z) < 18)) continue;
      const goat = R.b(0.32),
        m = goat ? 1 + R.i(0, 2) : 1;
      for (let j = 0; j <= m - 1; j++) {
        const yaw = Math.atan2(o.dx, o.dz) + (R.b(0.5) ? PI : 0) + R.r(-0.3, 0.3),
          ax = o.x + o.dx * j * 1.5,
          az = o.z + o.dz * j * 1.5;
        ANM.fixed.push({
          k: goat ? 'goat' : 'cow',
          x: ax,
          z: az,
          y: CURB,
          yaw,
          st: R.b(goat ? 0.35 : 0.55) ? 'lie' : 'idle',
          t: R() * 9,
          sp: 0,
          sc: goat ? R.r(0.82, 0.98) : R.r(0.9, 1.02),
          des: goat ? R.r(0, 0.7) : R.b(0.62) ? R.r(0.75, 1) : R.r(0, 0.25),
          tint: goat
            ? R.p([
                [1, 1, 1],
                [0.55, 0.5, 0.48],
                [1.25, 1.2, 1.12],
              ])
            : R.p([
                [1.0, 0.95, 0.86],
                [0.74, 0.7, 0.66],
                [0.95, 0.82, 0.66],
                [0.9, 0.9, 0.9],
              ]),
          snd: 6 + R() * 30,
          fixed: true,
        });
        if (!goat) addSolid(ax, az, 0.34, 0.95, yaw, 1.3);
      }
      i++;
    }
}
const DOGC = [
  [1, 1, 1, 0],
  [1.15, 1.08, 1.0, 0.1],
  [0.62, 0.52, 0.46, 0],
  [1.05, 1.0, 0.92, 0.85],
  [0.22, 0.2, 0.2, 0.6],
  [0.85, 0.72, 0.58, 0.1],
  [1.2, 1.0, 0.78, 0],
];
function spawnDog(px, pz, a, b) {
  for (let q = 0; q < 5; q++) {
    const an = rng() * TAU,
      r = lerp(a, b, Math.sqrt(rng())),
      x = px + Math.sin(an) * r,
      z = pz + Math.cos(an) * r,
      l = blockGrid.at(x, z);
    if (!l) continue;
    const c = l.filter(i => i < medOff && MAP.btype[i] !== 1);
    if (!c.length) continue;
    const bl = c[Math.floor(rng() * c.length)],
      t = ringNearest(bl, x, z),
      ins = 0.7 + rng() * 1.6,
      o = {};
    ringAt(bl, t, ins, o);
    if (hyp(o.x - px, o.z - pz) < a || distSolid(o.x, o.z, 0.45)) continue;
    const C = DOGC[Math.floor(rng() * DOGC.length)],
      w = rng();
    ANM.list.push({
      k: 'dog',
      x: o.x,
      z: o.z,
      y: CURB,
      yaw: rng() * TAU,
      b: bl,
      rt: t,
      dir: rng() < 0.5 ? 1 : -1,
      ins,
      st: w < 0.5 ? 'lie' : w < 0.72 ? 'idle' : 'walk',
      t: rng() * 9,
      tm: 6 + rng() * 25,
      sp: 0,
      w: 0.85 + rng() * 0.7,
      sc: 0.8 + rng() * 0.16,
      tint: C,
      des: C[3],
      snd: 4 + rng() * 30,
    });
    return true;
  }
  return false;
}
function animalsStep(dt, px, pz) {
  if (!ANM.ready) return;
  ANM.t -= dt;
  const L = ANM.list,
    want = Math.round([5, 9, 14, 20][Q.level] * tune.street_dogs);
  if (ANM.t < 0) {
    ANM.t = 0.5;
    for (let i = L.length - 1; i >= 0; i--) if (hyp(L[i].x - px, L[i].z - pz) > 130) L.splice(i, 1);
    if (!ANM.seed || hyp(ANM.seed[0] - px, ANM.seed[1] - pz) > 160) {
      for (let i = 0; i < 60 && L.length < want; i++) spawnDog(px, pz, 7, 105);
    } else if (L.length < want) spawnDog(px, pz, 62, 118);
    ANM.seed = [px, pz];
  }
  for (const a of L) {
    a.t += dt;
    a.tm -= dt; /* bolt from anything fast, or from a fight */
    if (a.st !== 'run')
      for (const v of VEHS) {
        const dx = a.x - v.x,
          dz = a.z - v.z;
        if (Math.abs(dx) > 9 || Math.abs(dz) > 9) continue;
        const sp = Math.abs(v.v || 0);
        if (sp < 3.5) continue;
        const s = Math.sin(v.yaw),
          c = Math.cos(v.yaw),
          f = (dx * s + dz * c) * Math.sign(v.v),
          l = Math.abs(dx * c - dz * s);
        if (f > -1 && f < 3 + sp * 0.75 && l < v.S.hw + (v === PL.on ? 1.1 : 0.35)) {
          a.st = 'run';
          a.tm = 1.6 + rng();
          const sd = dx * c - dz * s > 0 ? 1 : -1;
          a.fy = Math.atan2(c * sd + s * 0.4, -s * sd + c * 0.4);
          break;
        }
      }
    if (!PL.on && a.st !== 'run' && PL.sp > 4.5 && hyp(a.x - px, a.z - pz) < 2.6) {
      a.st = 'run';
      a.tm = 1.8;
      a.fy = Math.atan2(a.x - px, a.z - pz);
      SND.bark(a, 2);
    }
    if (a.st === 'run') {
      a.sp = damp(a.sp, 5.6, 7, dt);
      a.yaw = dampA(a.yaw, a.fy, 10, dt);
      a.x += Math.sin(a.yaw) * a.sp * dt;
      a.z += Math.cos(a.yaw) * a.sp * dt;
      if (pushOut(a, 0.3)) a.fy += 1.3;
      const g = groundAt(a.x, a.z, a.y);
      if (g < -1) {
        a.fy += PI;
        a.x -= Math.sin(a.yaw) * 0.8;
        a.z -= Math.cos(a.yaw) * 0.8;
      } else a.y = damp(a.y, g, 14, dt);
      if (a.tm < 0) {
        const b = blockAt(a.x, a.z);
        if (b >= 0 && b < medOff) {
          a.b = b;
          a.rt = ringNearest(b, a.x, a.z);
          a.st = 'idle';
          a.tm = 3 + rng() * 6;
        } else a.tm = 0.5;
      }
    } else if (a.st === 'walk') {
      a.sp = damp(a.sp, a.w, 3, dt);
      a.rt += a.dir * a.sp * dt;
      ringAt(a.b, a.rt, a.ins, _pr);
      const dx = _pr.x - a.x,
        dz = _pr.z - a.z;
      a.yaw = dampA(a.yaw, Math.atan2(_pr.dx * a.dir + dx, _pr.dz * a.dir + dz), 5, dt);
      a.x += dx * Math.min(1, dt * 4);
      a.z += dz * Math.min(1, dt * 4);
      a.y = damp(a.y, CURB, 10, dt);
      if (a.tm < 0) {
        a.st = rng() < 0.6 ? 'idle' : 'lie';
        a.tm = 8 + rng() * 30;
      }
    } else {
      a.sp = damp(a.sp, 0, 8, dt);
      if (a.tm < 0) {
        a.st = a.st === 'lie' ? 'idle' : 'walk';
        a.tm = a.st === 'idle' ? 3 + rng() * 5 : 12 + rng() * 25;
      }
    }
    a.snd -= dt;
    if (a.snd < 0) {
      a.snd = 14 + rng() * 45;
      if (a.st === 'idle' || a.st === 'run') SND.bark(a, 1 + ((rng() * 3) | 0));
    }
  }
  for (const a of ANM.fixed) {
    a.t += dt;
    a.snd -= dt;
    if (a.snd < 0) {
      a.snd = 25 + rng() * 50;
      if (hyp(a.x - px, a.z - pz) < 45) SND.moo(a, a.k === 'goat');
    }
  }
}
const FPSA = { idle: 4, lie: 3 },
  ADV = { dog: 0.85, cow: 0.94, goat: 0.65 };
function animalsDraw(dt, vis) {
  if (!ANM.ready) return;
  for (const k in ANM.k) ANM.k[k].n = 0;
  for (const S of [ANM.list, ANM.fixed])
    for (const a of S) {
      if (!vis(a.x, a.z, 1.5, a.k === 'cow' ? 170 : 120)) continue;
      const K = ANM.k[a.k];
      if (K.n >= K.mx) continue;
      const seg = a.st === 'run' ? 'walk' : a.st,
        [o, n] = K.seg[seg];
      if (a.sg !== seg) {
        a.pf = a.cf ?? o;
        a.sg = seg;
        a.bl = a.cf === undefined ? 1 : 0;
        a.ph = 0;
      }
      a.ph = (a.ph ?? a.t) + (seg === 'walk' ? (a.sp / (ADV[a.k] * a.sc)) * n : FPSA[seg]) * dt;
      const p = a.ph % n,
        i = Math.floor(p);
      let A = o + i,
        B = o + ((i + 1) % n),
        m = p - i;
      if (a.bl < 1) {
        a.bl = Math.min(1, a.bl + dt / (seg === 'lie' || a.wl ? 1.1 : 0.25));
        A = a.pf;
        B = o;
        m = a.bl;
        a.ph = 0;
        if (a.bl >= 1) a.wl = seg === 'lie';
      }
      a.cf = m > 0.5 ? B : A;
      const j = K.n++;
      _e1.set(0, a.yaw, 0, 'YXZ');
      _wm.compose(_v1.set(a.x, a.y, a.z), _q2.setFromEuler(_e1), _sc.set(a.sc, a.sc, a.sc));
      K.m.instanceMatrix.array.set(_wm.elements, j * 16);
      K.iF.setXYZW(j, A, B, m, a.des);
      K.iT.setXYZ(j, a.tint[0], a.tint[1], a.tint[2]);
      const bl = VR.blob;
      if (bl.n < bl.max) {
        const w = a.k === 'cow' ? 1.35 : 0.62,
          l = a.k === 'cow' ? 2.5 : 1.25;
        _wm.compose(_v1.set(a.x, a.y + 0.02, a.z), _q2, _sc.set(w, 1, l));
        bl.m.instanceMatrix.array.set(_wm.elements, bl.n++ * 16);
      }
    }
  for (const k in ANM.k) {
    const K = ANM.k[k];
    K.m.count = K.n;
    K.m.visible = K.n > 0;
    if (K.n) {
      K.m.instanceMatrix.needsUpdate = K.iF.needsUpdate = K.iT.needsUpdate = true;
    }
  }
}
