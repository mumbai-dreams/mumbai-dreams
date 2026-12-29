/* ============================================================
   14k  WATERLOGGING: after long heavy rain brown water stands in the low streets of the old town.
        Depths come from floodAt() in 14g; here is the clock that fills and drains it, and the water you see
   ============================================================ */
FLOOD.meshes = [];
FLOOD.hold = null; /* FLOOD.hold = metres keeps a level for a mission or a test */
/* a sheet of water for each low place, lifted by the level: shallow at the rim, deepest in the middle, hidden by the kerbs until it tops them */
function floodBuild() {
  const M = patch(std({ transparent: true, roughness: 0.06 }), 'flood', {
    u: { uFl: FLOOD.u },
    vp: 'attribute float aLow; uniform float uFl; varying float vDp;',
    vb: 'vDp=uFl*aLow-.012; transformed.y=max(vDp,-.3)+.006;',
    fp: GLSL_WET + 'varying float vDp;',
    map: 'if(vDp<.002) discard; vec2 gp=vWPos.xz; float silt=texture2D(uNoise,gp/19.+uTime*.0016).g*.55+texture2D(uNoise,gp/5.3-uTime*.003).r*.45; diffuseColor.rgb=mix(vec3(.105,.082,.052),vec3(.058,.047,.032),smoothstep(.02,.24,vDp))*(.75+.5*silt); /* scum and litter lines gather at the edge */ float ed=(1.-smoothstep(.010,.030,vDp))*smoothstep(.45,.62,silt); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.18,.14),ed*.6); diffuseColor.a=smoothstep(.002,.05,vDp)*.94;',
    rough: 'roughnessFactor=.07+.25*ed;',
    norm: 'float fd=1./(1.+length(vViewPosition)*.02); vec2 wv=((texture2D(uWaterN,gp/2.9+uTime*vec2(.021,.014)).xy+texture2D(uWaterN,gp/1.6-uTime*vec2(.018,.026)).xy)-1.)*.085*fd; if(uRain>.01&&fd>.3) wv+=ripples(gp)*.17*uRain; vec3 Nw=normalize(vec3(wv.x,1.,wv.y)); normal=normalize((viewMatrix*vec4(Nw,0.)).xyz);',
    env: 'float mk=uReflOn; if(mk>.01){ vec3 pr=mirror(mirrorUV(vWPos,Nw,.07),.09); radiance=mix(radiance,pr*1.1,mk); }',
    lampMul: '*1.6',
  });
  for (const [x, z, r] of FLOOD.Z) {
    const st = 2.6,
      n = Math.ceil(r / st),
      P = [],
      L = [],
      N = [],
      I = [],
      id = new Map(),
      v = (i, j) => {
        const k = i * 1000 + j;
        let q = id.get(k);
        if (q === undefined) {
          const X = x + i * st,
            Z = z + j * st;
          id.set(k, (q = L.length));
          P.push(X, 0, Z);
          N.push(0, 1, 0);
          L.push(lowAt(X, Z));
        }
        return q;
      };
    for (let i = -n; i < n; i++)
      for (let j = -n; j < n; j++) {
        const X = x + (i + 0.5) * st,
          Z = z + (j + 0.5) * st;
        if (Math.hypot(X - x, Z - z) > r) continue;
        const lw = lowAt(X, Z);
        if (lw < 0.03 || !LAND(X, Z)) continue;
        /* a pavement only goes under when the water could top the kerb */ if (
          lw * FLOOD.max < CURB - 0.02 &&
          blockAt(X, Z) >= 0 &&
          blockAt(X - st, Z) >= 0 &&
          blockAt(X + st, Z) >= 0 &&
          blockAt(X, Z - st) >= 0 &&
          blockAt(X, Z + st) >= 0
        )
          continue;
        const a = v(i, j),
          b = v(i, j + 1),
          c = v(i + 1, j + 1),
          d = v(i + 1, j);
        I.push(a, b, c, a, c, d);
      }
    if (!I.length) continue;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute('aLow', new THREE.Float32BufferAttribute(L, 1));
    g.setIndex(I);
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, M);
    m.receiveShadow = true;
    m.layers.set(LAYER_NOREF);
    m.renderOrder = 12;
    m.visible = false;
    m.userData.z = [x, z, r];
    scene.add(m);
    FLOOD.meshes.push(m);
  }
}
HOOK.load.push(floodBuild);
/* it takes a couple of minutes of real monsoon to fill the streets, and the drains need twice as long to swallow it */
function floodStep(dt) {
  if (FLOOD.hold !== null) FLOOD.h = damp(FLOOD.h, FLOOD.hold, 2, dt);
  else {
    const r = GU.uRain.value;
    FLOOD.h = clamp(
      FLOOD.h + (r > 0.55 ? FLOOD.max * FLOOD.rise * (r - 0.35) * 1.55 : -FLOOD.max * FLOOD.fall * (r > 0.1 ? 0.35 : 1)) * dt,
      0,
      FLOOD.max,
    );
  }
  FLOOD.u.value = FLOOD.h;
  const on = FLOOD.h > 0.013;
  for (const m of FLOOD.meshes) {
    const q = m.userData.z;
    m.visible = on && Math.hypot(q[0] - camera.position.x, q[1] - camera.position.z) < q[2] + 420;
  }
  if (!on) {
    FLOOD.told = false;
    return;
  }
  if (!FLOOD.told && PL.on && !PL.on.S.craft && floodAt(PL.on.x, PL.on.z) > 0.1) {
    FLOOD.told = true;
    UI.toast('Waterlogged street. Go slowly, deep water stalls small engines');
  }
}
HOOK.sim.push(floodStep);
