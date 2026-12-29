/* ============================================================
   08  LAMP GLOWS: every street lamp in the city as one instanced draw
   ============================================================ */
const LAMPH = [8.6, 8.6, 8.2, 5.6, 5.0],
  LAMPR = [1.9, 1.9, 1.5, 0.0, 0.7];
let glowMesh, glowMat;
class Glows {
  constructor(max, opts = {}) {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    this.pos = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4);
    this.col = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3);
    if (opts.dynamic) {
      this.pos.setUsage(THREE.DynamicDrawUsage);
      this.col.setUsage(THREE.DynamicDrawUsage);
    }
    g.setAttribute('iP', this.pos);
    g.setAttribute('iC', this.col);
    g.instanceCount = 0;
    this.g = g;
    this.max = max;
    /* a street lamp warms up: a dull red ember first, then its full colour. Each comes on in its own moment, stretch by stretch (lampGate in 04). Damp air makes every halo wider and softer */
    this.mat = new THREE.ShaderMaterial({
      uniforms: Object.assign(
        {
          uMin: { value: opts.min || 0.0016 },
          uFar: { value: opts.far || 1 },
          uSoft: { value: opts.soft || 0 },
          uGate: { value: opts.lamp ? 1 : 0 },
        },
        GU,
      ),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
      vertexShader: `attribute vec4 iP; attribute vec3 iC; varying vec2 vU; varying vec3 vC; varying float vK,vW; uniform float uMin,uFogD,uSoft,uGate,uLampOn,uRain,uGlow,uLampK; uniform sampler2D uNoise;
void main(){ vec4 mv=viewMatrix*modelMatrix*vec4(iP.xyz,1.); float d=-mv.z,wet=1.+uRain*.9; float s=max(iP.w*wet*(.34+.66*smoothstep(8.,75.,d)),uMin*d); float dim=min(1.,iP.w*iP.w/(s*s)*3.+.25)*smoothstep(.6,5.,d); vC=iC;
 if(uGate>.5){ vec2 p=iP.xz; float g=1.; if(uLampOn<.995){ float n=textureLod(uNoise,p/1900.+.37,0.).g*.62+textureLod(uNoise,p.yx/510.,0.).r*.38; g=uLampOn<.005?0.:smoothstep(-.03,.03,uLampOn*1.1-.05-smoothstep(.22,.78,n)+(fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5)-.5)*.09); } vC*=mix(vec3(.55,.13,.05),vec3(1.),g)*g; dim*=g; } else dim*=mix(.12,1.,min(1.,uLampK));
 mv.xy+=position.xy*s; mv.z+=min(.6,d*.05); vK=mix(1.,smoothstep(5.,38.,d),uSoft); vW=uRain; vU=position.xy; vC*=dim*uGlow*exp(-pow(max(d,0.)*uFogD*.55,1.1)); gl_Position=dot(vC,vec3(1.))<.004?vec4(2.,2.,2.,1.):projectionMatrix*mv; }`,
      fragmentShader: `varying vec2 vU; varying vec3 vC; varying float vK,vW; void main(){ float r=length(vU); if(r>1.) discard; float e=1.-r; float skirt=(exp(-r*6.5)*.42+exp(-r*2.6)*.05*(1.+2.*vW))*e*e, core=exp(-r*r*150.)*9.*vK; gl_FragColor=vec4(vC*(skirt+core),1.); }`,
    });
    this.mesh = new THREE.Mesh(g, this.mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 100;
    this.n = 0;
  }
  clear() {
    this.n = 0;
  }
  add(x, y, z, s, r, g, b) {
    if (this.n >= this.max) return;
    const i = this.n++;
    this.pos.setXYZW(i, x, y, z, s);
    this.col.setXYZ(i, r, g, b);
  }
  commit() {
    this.g.instanceCount = this.n;
    this.pos.needsUpdate = true;
    this.col.needsUpdate = true;
  }
}
function buildLampGlows() {
  const L = MAP.lamps,
    G = new Glows(L.n + 400, { lamp: 1 });
  for (let i = 0; i < L.n; i++) {
    const t = L.t[i],
      k = LAMPR[t],
      w = hash(i) < 0.05 ? 0.0 : 1;
    if (!w) continue;
    const cool = t === 4 && hash(i * 3) < 0.4;
    G.add(
      L.x[i] + Math.sin(L.yaw[i]) * k,
      LAMPH[t] - 0.12,
      L.z[i] + Math.cos(L.yaw[i]) * k,
      t === 4 ? 0.7 : 1.15,
      cool ? 0.85 : 1.5,
      cool ? 0.95 : 0.66,
      cool ? 1.0 : 0.16,
    );
  }
  return G;
}
function addLandmarkGlows(G) {
  for (let s = 20; s < BR.L; s += 15) {
    const a = edgeAt(BR.e, s, {}),
      q = Math.round(s / 15) & 1 ? 1 : -1,
      y = bridgeY(s) + 9;
    G.add(a.x + a.dz * 7.6 * q, y, a.z - a.dx * 7.6 * q, 1.35, 1.7, 0.72, 0.17);
  }
  for (const p of BR.pyl) {
    G.add(p.x, p.top + 3, p.z, 2.4, 2.6, 0.12, 0.08);
    G.add(p.x, 78, p.z, 1.6, 2.2, 0.12, 0.08);
  }
  for (const f of LMK.floods || []) G.add(f[0], f[1], f[2], 5.2, 0.85, 0.95, 1.1);
}
