/* ============================================================
   19wa  WHAT TRAFFIC LEAVES ON THE ROAD: two polished tracks in every lane, drips of oil between them, most of all where one waits, and dust along the kerbs.
         One mesh for the streets round the player, built again in small slices as he moves. It has no light of its own: it only makes the road below it
         darker or paler (2 x multiply), so it is right in the sun, at night and in the rain.
         For others: ROADWEAR.on = false switches it off
   ============================================================ */
const ROADWEAR = { mesh: null, x: 1e9, z: 1e9, job: null, on: true, R: [70, 100, 130, 160], n: 0, ms: 0 };
{
  const VS = `attribute vec4 aWear; varying vec4 vWear; varying vec3 vAt; varying float vFade; uniform float uFar;
void main(){ vWear=aWear; vec4 w=modelMatrix*vec4(position,1.); vAt=w.xyz; vFade=1.-smoothstep(uFar*.55,uFar*.95,distance(w.xyz,cameraPosition)); gl_Position=projectionMatrix*viewMatrix*w; }`,
    /* aWear: kind (0 track, 1 oil, 2 dust), strength, metres along, place across -1..1 (dust: 0 at the kerb, 1 where it ends) */ FS = `precision highp float; uniform sampler2D uNoise; uniform float uWet; varying vec4 vWear; varying vec3 vAt; varying float vFade;
void main(){
  float v=vWear.w,a=clamp(1.-v*v,0.,1.); vec4 n=texture2D(uNoise,vAt.xz*.071),l=texture2D(uNoise,vec2(vWear.z*.013,v*.045+floor(vWear.z*.004)*.37)); vec3 f=vec3(1.);
  if(vWear.x<.5){ float k=a*(.45+.75*l.g)*(.55+.7*n.r)*vWear.y; f=mix(vec3(1.),vec3(.70,.70,.715),clamp(k,0.,1.)); }
  else if(vWear.x<1.5){ float d=texture2D(uNoise,vAt.xz*.31).g*.62+n.b*.38,k=a*smoothstep(.47,.66,d+.10*vWear.y)*vWear.y; f=mix(vec3(1.),vec3(.52,.51,.52),clamp(k,0.,1.)); }
  else { float e=1.-clamp(v,0.,1.),g=texture2D(uNoise,vAt.xz*.23).r,k=e*(.35+.9*g)*smoothstep(.25,.6,n.g+.25*e)*vWear.y; f=mix(vec3(1.),vec3(1.34,1.23,1.03),clamp(k,0.,1.)); f*=mix(1.,.66,smoothstep(.80,1.,e)*(.5+.5*g)); }
  f=mix(vec3(1.),f,vFade*(1.-.55*clamp(uWet,0.,1.))); gl_FragColor=vec4(clamp(f*.5,0.,1.),1.);
}`;
  let P, A, I, n;
  const o = {};
  /* a band along a street: from s0 to s1, off metres beside its lane's middle, half as wide as w */
  const band = (e, d, k, s0, s1, off, w, kind, force) => {
      const m = Math.max(1, Math.ceil((s1 - s0) / 7));
      for (let i = 0; i <= m; i++) {
        const s = s0 + ((s1 - s0) * i) / m,
          q = laneX(e, d, k, s) + off;
        laneAt(e, d, s, q, o);
        for (const v of [-1, 1]) {
          P.p3(o.x + o.dz * w * v, 0.009, o.z - o.dx * w * v);
          A.p4(kind, force(s), s + e.i * 17, v);
        }
        if (i) (I.p3(n - 2, n, n + 1), I.p3(n - 2, n + 1, n - 1));
        n += 2;
      }
    },
    ends = (s, len) => Math.min(1, s / 5, (len - s) / 3);
  function* build(x, z, R) {
    P = new Buf(Float32Array, 30000);
    A = new Buf(Float32Array, 40000);
    I = new Buf(Uint32Array, 40000);
    n = 0;
    for (const e of MAP.edges) {
      if (e.cls > 4 || e.quay || TR.closed.has(e.i)) continue;
      let near = false;
      for (let i = 0; i < e.p.length && !near; i += 2) near = Math.abs(e.p[i] - x) < R + 40 && Math.abs(e.p[i + 1] - z) < R + 40;
      if (!near && e.len > 80) {
        edgeAt(e, e.len / 2, o);
        near = Math.abs(o.x - x) < R + 40 && Math.abs(o.z - z) < R + 40;
      }
      if (!near) continue;
      const inside = CL.inn[e.i],
        busy = [1, 0.95, 0.8, 0.6, 0.45][e.cls];
      for (const d of e.two ? [1, -1] : [1]) {
        const L = lanesOf(e, d);
        for (let k = 0; k < L; k++) {
          const force = s => busy * (inside ? 0.6 : Math.max(0, ends(s, e.len)));
          for (const t of [-0.74, 0.74]) band(e, d, k, 0, e.len, t, 0.27, 0, force);
          /* where one waits, it drips */ if (!inside && e.len > 14) {
            const s0 = Math.max(0, e.len - 26);
            band(e, d, k, s0, e.len - 2, 0, 0.4, 1, s => busy * sat((s - s0) / 12));
            if (s0 > 12) band(e, d, k, 0, s0, 0, 0.3, 1, () => 0.42 * busy);
          }
        }
      }
      yield 0;
    }
    /* dust lies where no wheel sweeps it: along the kerbs, thick in the lanes, thin on the big roads */
    if (!kerbCells) kerbIndex();
    yield 0;
    const cs = CITY.dcs,
      m = Math.ceil(R / cs);
    for (let i = -m; i <= m; i++)
      for (let j = -m; j <= m; j++) {
        for (const [x0, z0, x1, z1, acc, kind, b, wx, wz] of kerbCells.get(Math.floor(x / cs) + i + ',' + (Math.floor(z / cs) + j)) || []) {
          const mx = (x0 + x1) / 2,
            mz = (z0 + z1) / 2;
          if (Math.abs(mx - x) > R || Math.abs(mz - z) > R) continue;
          const l = hyp(x1 - x0, z1 - z0),
            nx = -(z1 - z0) / l,
            nz = (x1 - x0) / l,
            w = kerbBand(kind, b, wx, wz) === 2 ? 1 : 0.7,
            h = (kind === 2 ? 0.5 : 0.85) * (0.6 + 0.5 * hash(Math.round(mx) * 7 + Math.round(mz)));
          if (!LAND(mx + nx * 0.4, mz + nz * 0.4) || blockAt(mx + nx * 0.3, mz + nz * 0.3) >= 0) continue;
          for (const [X, Z, s] of [
            [x0, z0, acc],
            [x1, z1, acc + l],
          ]) {
            P.p3(X, 0.008, Z);
            A.p4(2, h, s, 0);
            P.p3(X + nx * w, 0.008, Z + nz * w);
            A.p4(2, h, s, 1);
          }
          I.p3(n, n + 2, n + 3);
          I.p3(n, n + 3, n + 1);
          n += 4;
        }
        yield 0;
      }
  }
  const geometry = (x, z, R) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P.out(), 3));
    g.setAttribute('aWear', new THREE.BufferAttribute(A.out(), 4));
    g.setIndex(new THREE.BufferAttribute(I.out(), 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(x, 0, z), R * 1.6 + 60);
    ROADWEAR.n = n;
    P = A = I = null;
    return g;
  };
  /* all at once, for tests */
  ROADWEAR.make = (x, z, R) => {
    const j = build(x, z, R);
    while (!j.next().done);
    return geometry(x, z, R);
  };
  HOOK.load.push(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
    g.setAttribute('aWear', new THREE.BufferAttribute(new Float32Array(12), 4));
    g.setIndex([0, 1, 2]);
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
    const m = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        uniforms: { uNoise: GU.uNoise, uWet: GU.uWet, uFar: { value: 120 } },
        vertexShader: VS,
        fragmentShader: FS,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -8,
        blending: THREE.CustomBlending,
        blendEquation: THREE.AddEquation,
        blendSrc: THREE.DstColorFactor,
        blendDst: THREE.SrcColorFactor,
        blendSrcAlpha: THREE.ZeroFactor,
        blendDstAlpha: THREE.OneFactor,
      }),
    );
    m.matrixAutoUpdate = false;
    m.layers.set(LAYER_NOREF);
    m.renderOrder = -5;
    m.userData.lm = 'road wear';
    scene.add(m);
    ROADWEAR.mesh = m;
  });
  HOOK.draw.push(() => {
    const W = ROADWEAR,
      m = W.mesh;
    if (!m) return;
    m.visible = W.on && camera.position.y < 90;
    if (!m.visible) return;
    const x = camera.position.x,
      z = camera.position.z,
      R = W.R[Q.level];
    if (!W.job) {
      if (Math.abs(x - W.x) + Math.abs(z - W.z) < 26) return;
      W.x = x;
      W.z = z;
      W.job = build(x, z, R);
    }
    const t = performance.now();
    let end = false;
    do end = W.job.next().done;
    while (!end && performance.now() - t < 1);
    W.ms += performance.now() - t;
    if (!end) return;
    W.job = null;
    const g = geometry(W.x, W.z, R);
    m.geometry.dispose();
    m.geometry = g;
    m.material.uniforms.uFar.value = R;
  });
}
