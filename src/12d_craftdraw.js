/* ============================================================
   12d  CRAFT, WHAT YOU SEE: where every craft is drawn, rotor blur, searchlight, crew, the parachute,
        and the city made ready to be looked at from above
   ============================================================ */
/* ---------- two movable spotlights inside the shared shader code: nothing recompiles when one is switched on ---------- */
const SL = {
  uSLn: { value: 0 },
  uSLp: { value: [new THREE.Vector4(), new THREE.Vector4()] },
  uSLd: { value: [new THREE.Vector4(), new THREE.Vector4()] },
  uSLc: { value: [new THREE.Vector4(), new THREE.Vector4()] },
};
{
  const p0 = patch;
  patch = function (mat, key, o = {}) {
    const m = p0(mat, key, o),
      f = m.onBeforeCompile;
    m.onBeforeCompile = s => {
      f(s);
      Object.assign(s.uniforms, SL);
      s.fragmentShader = s.fragmentShader
        .replace(
          'void main() {',
          `uniform int uSLn; uniform vec4 uSLp[2]; uniform vec4 uSLd[2]; uniform vec4 uSLc[2];
vec3 slight(vec3 p,vec3 n){ vec3 o=vec3(0.); for(int i=0;i<2;i++){ if(i>=uSLn) break; vec3 L=uSLp[i].xyz-p; float d=length(L); L/=d; float c=dot(-L,uSLd[i].xyz),k=smoothstep(uSLd[i].w,uSLc[i].w,c); if(k>0.) o+=uSLc[i].rgb*k*(.18+.82*max(dot(n,L),0.))/(1.+d*d*uSLp[i].w); } return o; }
void main() {`,
        )
        .replace(
          '#include <lights_fragment_end>',
          `if(uSLn>0){ vec3 sN_=inverseTransformDirection(normal,viewMatrix),sL_=slight(vWPos,sN_); irradiance+=sL_; vec3 sv_=normalize(cameraPosition-vWPos); vec3 sr_=reflect(-sv_,sN_); for(int i=0;i<2;i++){ if(i>=uSLn) break; vec3 L=normalize(uSLp[i].xyz-vWPos); float rg=max(roughnessFactor,.06); radiance+=sL_*pow(max(dot(sr_,L),0.),2./(rg*rg)+1.)*(.25/rg); } }\n#include <lights_fragment_end>`,
        );
    };
    return m;
  };
}
function setSpot(i, x, y, z, tx, ty, tz, half, I, fall = 0.0005) {
  let dx = tx - x,
    dy = ty - y,
    dz = tz - z;
  const l = Math.hypot(dx, dy, dz) || 1;
  SL.uSLp.value[i].set(x, y, z, fall);
  SL.uSLd.value[i].set(dx / l, dy / l, dz / l, Math.cos(half));
  SL.uSLc.value[i].set(I * 1.0, I * 0.96, I * 0.86, Math.cos(half * 0.72));
}

/* ---------- see-through things that belong to craft ---------- */
const CFX = {};
function buildCraftFX() {
  const im = (g, m, n, ord) => {
      const q = new THREE.InstancedMesh(g, m, n);
      q.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      q.count = 0;
      q.visible = false;
      q.frustumCulled = false;
      q.renderOrder = ord;
      q.layers.set(LAYER_DYN);
      scene.add(q);
      return q;
    },
    ia = (g, k, n) => {
      const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
      a.setUsage(THREE.DynamicDrawUsage);
      g.setAttribute(k, a);
      return a;
    };
  /* rotor discs: each blade smeared over the arc it travels while the shutter is open */
  {
    const g = new THREE.RingGeometry(0.06, 1, 72, 5);
    g.rotateX(PI / 2);
    const D = ia(g, 'iD', 8),
      E = ia(g, 'iE', 8),
      m = new THREE.ShaderMaterial({
        uniforms: Object.assign({}, GU),
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false,
        vertexShader:
          'attribute vec4 iD,iE; varying vec2 vP; varying vec4 vD,vE; varying vec3 vWPos; varying float vUp; void main(){ vec3 p=position; vP=p.xz; vD=iD; vE=iE; float r=length(p.xz); p.y+=iE.w*r*r; vec4 w=modelMatrix*instanceMatrix*vec4(p,1.); vWPos=w.xyz; vUp=normalize((modelMatrix*instanceMatrix*vec4(0.,1.,0.,0.)).xyz).y; gl_Position=projectionMatrix*viewMatrix*w; }',
        fragmentShader:
          GLSL_SHARED +
          'varying vec2 vP; varying vec4 vD,vE; varying float vUp; void main(){ float r=length(vP); float a=atan(vP.x,vP.y)-vD.x, n=vD.y, s=6.28318/n, b=vD.z, w=min(1.2,vE.x/max(r,.05)); float q=abs(mod(a+b*.5+.5*s,s)-.5*s); float cov=clamp((.5*(w+b)-q)/max(.02,min(w,b)),0.,1.)*min(1.,w/b); float al=max(cov*.95,.05+n*w/6.283*.8)*vD.w*smoothstep(.10,.20,r)*(1.-smoothstep(.985,1.,r)); vec3 V=normalize(cameraPosition-vWPos); vec3 c=vec3(.016,.017,.020)+uFogA*.10; if(vE.y>.5) c=mix(c,vec3(.50,.34,.02)*(uFogB*.35+uFogA*.6+.03),smoothstep(.880,.888,r)*(1.-smoothstep(.930,.938,r))); if(vE.z>.5) c=mix(vec3(.42)*(uFogB*.35+uFogA*.6+.02),vec3(.45,.02,.02)*(uFogB*.4+uFogA*.6+.02),step(.60,r)*step(r,.75)+step(.87,r)); vec3 h=normalize(V+uSun); vec2 rd=vP/max(r,.01); float gl=pow(1.-abs(h.x*rd.x+h.z*rd.y),24.)*pow(max(h.y,0.),2.); c+=uSunCol*gl*cov*.8; gl_FragColor=vec4(applyHaze(c,vWPos),al); }',
      });
    CFX.disc = im(g, m, 8, 61);
    CFX.discD = D;
    CFX.discE = E;
  }
  /* searchlight beam: mist lit from inside, thin when seen from the side, bright when it points at you */
  {
    const g = new THREE.CylinderGeometry(1, 0.035, 1, 40, 14, true);
    g.translate(0, 0.5, 0);
    const m = new THREE.ShaderMaterial({
      uniforms: Object.assign({}, GU),
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
      vertexShader:
        'varying vec3 vWPos,vN; varying float vT; void main(){ vT=position.y; vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vWPos=w.xyz; vN=normalize((modelMatrix*instanceMatrix*vec4(position.x,0.,position.z,0.)).xyz); gl_Position=projectionMatrix*viewMatrix*w; }',
      fragmentShader:
        GLSL_SHARED +
        'varying vec3 vN; varying float vT; void main(){ vec3 V=normalize(cameraPosition-vWPos); float e=abs(dot(normalize(vN),V)); float n=texture2D(uNoise,vWPos.xz*.013+vWPos.y*.017+uTime*.01).r*.6+texture2D(uNoise,vWPos.xy*.05-uTime*.02).g*.4; float a=pow(e,2.2)*(1.-smoothstep(.75,1.,vT))*(.05+.55*exp(-vT*3.))*(.55+.9*n); gl_FragColor=vec4(vec3(1.,.95,.84)*a*(.10+.32*uLampK*uLampK*.5)*(1.+uRain*1.6),1.); }',
    });
    CFX.cone = im(g, m, 4, 88);
  }
  /* water, dust and leaves pressed outwards under a hovering rotor: running rings on whatever lies below */
  {
    const g = new THREE.RingGeometry(0.12, 1, 64, 10);
    g.rotateX(-PI / 2);
    const D = ia(g, 'iD', 4),
      m = new THREE.ShaderMaterial({
        uniforms: Object.assign({}, GU),
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -8,
        vertexShader:
          'attribute vec4 iD; varying vec2 vP; varying vec4 vD; varying vec3 vWPos; void main(){ vP=position.xz; vD=iD; vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vWPos=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
        fragmentShader:
          GLSL_SHARED +
          'varying vec2 vP; varying vec4 vD; void main(){ float r=length(vP),R=r*vD.y; vec2 d=vP/max(r,.01); float n=texture2D(uNoise,vWPos.xz*.21-d*uTime*.55).a,n2=texture2D(uNoise,vWPos.xz*.07-d*uTime*.22).r; float rg=.5+.5*sin(R*5.2-uTime*17.+n2*7.); float env=smoothstep(.12,.34,r)*(1.-smoothstep(.55,1.,r)); float a=env*vD.x*mix(rg*rg*smoothstep(.35,.7,n)*.55,rg*.55+.55*smoothstep(.5,.75,n),vD.z); float lo=texture2D(uNoise,vWPos.xz/83.).r*.60+texture2D(uNoise,vWPos.xz/23.).g*.40; a*=mix(smoothstep(.50,.58,lo)*uWet,1.,vD.z); vec3 c=(uFogA*1.5+uFogB*.45+lampAt(vWPos.xz)*uLampK*.35+.03)*mix(.75,1.,vD.z); gl_FragColor=vec4(applyHaze(c,vWPos),a*.8); }',
      });
    CFX.wash = im(g, m, 4, 17);
    CFX.washD = D;
  }
  CFX.n = { disc: 0, cone: 0, wash: 0 };
}
/* ---------- the crew ---------- */
/* body in its own frame: hands on the sticks, feet on the pedals; numbers in metres from the root, x left, y up, z ahead */
const FLYPOSE = {
  heli: { root: [-0.345, 0.455, 0.48], R: [0.0, 0.665, 0.42], L: [0.225, 0.595, 0.28], foot: [0.095, 0.38, 0.74], lean: 0.13 },
  heliCo: { root: [0.345, 0.455, 0.46], R: [0.12, 0.65, 0.32], L: [-0.12, 0.65, 0.32], foot: [0.1, 0.37, 0.7], lean: 0.05 },
}; /* wrists on the stick and the lever of the model, caps clear of the roof */
{
  const bc = baseClip;
  baseClip = function (c) {
    switch (c.st) {
      case 'fly':
      case 'helm':
        return CLP('sit1');
      case 'hang':
      case 'fall':
      case 'crawl':
      case 'breast':
      case 'float':
      case 'dive':
      case 'climb':
        return CLP('idle1');
      case 'stand':
        return CLP(c.o.k === 'f' ? 'fidle1' : 'idle2');
    }
    return bc(c);
  };
  const pq = procPre;
  procPre = function (c) {
    pq(c);
    if (typeof swimPre === 'function') swimPre(c);
    if (c.st === 'hang') {
      const t = c.t;
      adj(0, 1, 0, 0, 0.1 + 0.03 * Math.sin(t * 1.1));
      bendF(0.1);
      adj(5, 1, 0, 0, 0.22);
    } else if (c.st === 'fall') {
      const t = c.t;
      adj(0, 1, 0, 0, 1.18 + 0.1 * Math.sin(t * 2.3));
      bendF(-0.42);
      adj(5, 1, 0, 0, -0.55);
      c.dip = -0.1;
    }
  };
  const pp = procPost;
  procPost = function (c) {
    pp(c);
    const F = c.fp;
    if (F && (c.st === 'fly' || c.st === 'helm')) {
      const j = c.jog || 0,
        k = c.jol || 0;
      reach(c, 'R', F.R[0] + k * 0.05, F.R[1], F.R[2] + j * 0.06, -0.7, -1, -0.2);
      reach(c, 'L', F.L[0], F.L[1] + (c.col || 0) * 0.07, F.L[2], 0.7, -1, -0.3);
      reach(c, 'l', F.foot[0], F.foot[1], F.foot[2] + (c.rud || 0) * 0.05, 0.12, 1, 0.4);
      reach(c, 'r', -F.foot[0], F.foot[1], F.foot[2] - (c.rud || 0) * 0.05, -0.12, 1, 0.4);
    } else if (c.st === 'hang') {
      const t = c.t,
        a = c.brL || 0,
        b = c.brR || 0;
      reach(c, 'L', 0.27, 1.95 - a * 0.42, 0.1, 0.9, -0.2, -0.4);
      reach(c, 'R', -0.27, 1.95 - b * 0.42, 0.1, -0.9, -0.2, -0.4);
      const s = Math.sin(t * 1.7) * 0.05;
      reach(c, 'l', 0.13, 0.12, 0.16 + s, 0.1, 0.1, 1);
      reach(c, 'r', -0.13, 0.08, 0.02 - s, -0.1, 0.1, 1);
    } else if (c.st === 'fall') {
      const t = c.t,
        s = Math.sin(t * 7),
        q = Math.cos(t * 6.1);
      reach(c, 'L', 0.78, 1.62 + s * 0.16, 0.1 + q * 0.12, 0.5, -0.4, -0.8);
      reach(c, 'R', -0.78, 1.62 - s * 0.16, 0.1 - q * 0.12, -0.5, -0.4, -0.8);
      reach(c, 'l', 0.34, 0.22 + q * 0.08, -0.42 + s * 0.1, 0.3, -0.2, 1);
      reach(c, 'r', -0.34, 0.22 - q * 0.08, -0.42 - s * 0.1, -0.3, -0.2, 1);
    }
    if (typeof swimPost === 'function') swimPost(c);
  };
}
const _cQ = new THREE.Quaternion(),
  _cE = new THREE.Euler(),
  _cM = new M4(),
  _cM2 = new M4(),
  _cP = new V3(),
  _cS = new V3(1, 1, 1);
/* one person sitting or standing in a craft whose matrix is M */
function craftPerson(v, slot, M, q, F, st, o) {
  const key = 'cr' + slot;
  let c = v[key];
  if (!c) {
    c = v[key] = newPerson(RNG(v.id * 977 + slot * 31 + 7), v.kind === 'police' ? 'police' : 0, 0, 0, 0, 0);
    c.o.umb = c.o.bag = c.o.prop = null;
    c.o.phone = 0;
    c.rootQ = new THREE.Quaternion();
  }
  if (o && c.o !== o) c.o = o;
  c.st = st;
  c.sp = 0;
  c.fp = F;
  const k = c.o.size || 1;
  c.rootQ.copy(q);
  if (F.yaw) c.rootQ.multiply(_q2.setFromAxisAngle(_cP.set(0, 1, 0), F.yaw));
  _cP.set(F.root[0], F.root[1] + PELV * (1 - k), F.root[2]).applyMatrix4(M);
  c.x = _cP.x;
  c.y = _cP.y;
  c.z = _cP.z;
  c.yaw = v.yaw + (F.yaw || 0);
  c.lean = F.lean || 0;
  c.hold = true;
  c.gy = -60;
  animate(c, FDT);
  drawPerson(c, 0);
  return c;
}
/* ---------- every craft, every frame; called while people and vehicles are being collected ---------- */
const CNEAR = [18, 34, 48, 75];
function craftDraw() {
  if (!CR.types.heli || !CFX.n) return;
  const cx = camera.position.x,
    cy = camera.position.y,
    cz = camera.position.z,
    G = VR.glow,
    t = GU.uTime.value;
  CFX.n.disc = CFX.n.cone = CFX.n.wash = 0;
  SL.uSLn.value = 0;
  let sl = 0;
  for (const v of CRAFTS) {
    if (v.gone) continue;
    const dx = v.x - cx,
      dy = v.y - cy,
      dz = v.z - cz,
      d = Math.hypot(dx, dy, dz),
      T = CR.types[v.type];
    if (!T || d > (v.S.craft === 'air' ? 3200 : 1900)) continue;
    const me = v === PL.on;
    if (d > 26 && (dx * camF.x + dz * camF.z) / d < (cy > 30 ? -0.85 : -0.35) && !me) {
      if (!v.lightOn) continue;
    }
    _cE.set(v.pitch, v.yaw, v.roll, 'YXZ');
    _cQ.setFromEuler(_cE);
    _cM.compose(_cP.set(v.x, v.y, v.z), _cQ, _cS);
    const near = d < CNEAR[Q.level] || (me && d < 60),
      lit = v.lights > 0.1 && !v.soot ? 1 : 0;
    if (!(near && craftPut(T.near, _cM, v.lv, lit, v.soot, v.land))) craftPut(T.far, _cM, v.lv, lit, v.soot, v.land);
    else if (T.glass && !v.soot) craftPut(T.glass, _cM);
    if (v.type === 'heli') drawHeliParts(v, T, d, near, lit);
    else drawBoatParts(v, T, d, near, lit);
    if (v.type === 'heli' && (v.lightOn || v.land) && !v.soot && sl < 2) {
      /* searchlight or landing light */ const s = v.lightOn,
        q = hullPoint(v, s ? [0.27, 0.36, 1.62] : [0, 0.9, 2.55], [0, 0, 0]);
      let tx, ty, tz;
      if (s) {
        tx = v.aimX;
        tz = v.aimZ;
        ty = v.aimY ?? Math.max(0, under(tx, 60, tz));
      } else {
        const a = v.yaw,
          r = Math.max(7, Math.min(60, (v.y - (v.ground || 0)) * 0.9));
        tx = q[0] + Math.sin(a) * r;
        tz = q[2] + Math.cos(a) * r;
        ty = Math.min(q[1] - r * 0.55, v.ground || 0);
      }
      const L = Math.hypot(tx - q[0], ty - q[1], tz - q[2]) || 1,
        half = s ? 0.085 : 0.26,
        I = (s ? 26 : 13) * (0.35 + 0.65 * Math.min(1.4, GU.uLampK.value));
      setSpot(sl++, q[0], q[1], q[2], tx, ty, tz, half, I, s ? 0.00006 : 0.0012);
      SL.uSLn.value = sl;
      if (CFX.n.cone < 4) {
        const R = Math.tan(half) * L * 1.12;
        _cM2.compose(
          _cP.set(q[0], q[1], q[2]),
          _q2.setFromUnitVectors(_v1.set(0, 1, 0), _dp.set((tx - q[0]) / L, (ty - q[1]) / L, (tz - q[2]) / L)),
          _sc.set(R, L * 1.03, R),
        );
        CFX.cone.instanceMatrix.array.set(_cM2.elements, CFX.n.cone++ * 16);
      }
      G.add(q[0], q[1], q[2], s ? 1.5 : 1.1, 2.4, 2.2, 1.8);
    }
  }
  drawChutes();
  for (const k of ['disc', 'cone', 'wash']) {
    const m = CFX[k],
      n = CFX.n[k];
    m.count = n;
    m.visible = n > 0;
    if (n) m.instanceMatrix.needsUpdate = true;
  }
  if (CFX.n.disc) CFX.discD.needsUpdate = CFX.discE.needsUpdate = true;
  if (CFX.n.wash) CFX.washD.needsUpdate = true;
  craftFlush();
}
function drawHeliParts(v, T, d, near, lit) {
  const G = VR.glow,
    t = GU.uTime.value,
    rp = v.rpm,
    bl = smooth(0.3, 0.62, rp),
    hub = _cM2.makeRotationY(v.ra).setPosition(0, 3.02, 0);
  /* the disc leans a little ahead of the body */ if (!v.soot || v.down) {
    const lean = _wm.makeRotationFromEuler(
      _cE.set(clamp(v.pitch * 0.12 + (v.pv || 0) * 0.03, -0.08, 0.08), 0, clamp(v.roll * 0.1 + (v.rv || 0) * 0.03, -0.08, 0.08), 'YXZ'),
    );
    lean.setPosition(0, 3.02, 0);
    hub.makeRotationY(v.ra).premultiply(lean).premultiply(_cM);
    if (d < 400 || rp < 0.3) craftPut(T.rotor, hub, v.lv, bl, v.soot, -1 + lerp(-0.17, 0.1, rp));
    if (d < 160) {
      _wm.makeRotationX(v.ta).setPosition(0.262, 1.78, -6.05).premultiply(_cM);
      craftPut(T.tail, _wm, v.lv, bl, v.soot, -3);
    }
    if (rp > 0.25 && CFX.n.disc < 7) {
      const k = smooth(0.25, 0.6, rp),
        n = CFX.n.disc;
      _wm.makeRotationFromEuler(
        _cE.set(clamp(v.pitch * 0.12 + (v.pv || 0) * 0.03, -0.08, 0.08), 0, clamp(v.roll * 0.1 + (v.rv || 0) * 0.03, -0.08, 0.08), 'YXZ'),
      );
      _wm.scale(_sc.set(5.05, 5.05, 5.05));
      _wm.setPosition(0, 3.02, 0);
      _wm.premultiply(_cM);
      CFX.disc.instanceMatrix.array.set(_wm.elements, n * 16);
      CFX.discD.setXYZW(n, v.ra, 3, Math.max(0.04, rp * 0.42), k);
      CFX.discE.setXYZW(n, 0.062, 1, 0, 0.05 * lerp(-0.6, 0.5, rp));
      CFX.n.disc++;
      if (d < 220) {
        const m = CFX.n.disc;
        _wm
          .makeRotationZ(PI / 2)
          .scale(_sc.set(0.8, 0.8, 0.8))
          .setPosition(0.284, 1.78, -6.05)
          .premultiply(_cM);
        CFX.disc.instanceMatrix.array.set(_wm.elements, m * 16);
        CFX.discD.setXYZW(m, -v.ta, 2, Math.max(0.05, rp * 1.5), k);
        CFX.discE.setXYZW(m, 0.175, 0, 1, 0);
        CFX.n.disc++;
      }
    }
  }
  /* lamps you can see from across the bay */ if (lit) {
    const g = (p, s, r, a, b) => {
        const q = hullPoint(v, p);
        G.add(q[0], q[1], q[2], s, r, a, b);
      },
      far = 0.1 + 0.9 * smooth(16, 110, d),
      ph = v.x * 0.013,
      b1 = fractP(t * 0.95 + ph),
      b2 = fractP(t * 0.8 + ph + 0.4);
    if (b1 < 0.2) {
      const k = (1 - Math.abs(b1 - 0.1) * 10) * 2.6 * far;
      g([0, 2.86, -6.42], 1.4, k, 0.1 * k, 0.05 * k);
      g([0, 0.56, -0.55], 1.2, k, 0.1 * k, 0.05 * k);
    }
    if (Math.abs(b2 - 0.05) < 0.018 || Math.abs(b2 - 0.16) < 0.018) {
      g([1.0, 1.7, -4.3], 1.3, 3 * far, 3 * far, 3.2 * far);
      g([-1.0, 1.7, -4.3], 1.3, 3 * far, 3 * far, 3.2 * far);
    }
    g([1.0, 1.66, -4.28], 0.5, 1.1 * far, 0.06, 0.03);
    g([-1.0, 1.66, -4.28], 0.5, 0.04, 1.0 * far, 0.2);
    g([0, 1.86, -6.55], 0.5, 0.9 * far, 0.85 * far, 0.7 * far);
  }
  /* pilots */ if (near && !v.soot && HUM.ready && d < [14, 24, 40, 60][Q.level]) {
    const me = v === PL.on;
    if (me && !(CAM.mode === 2 && PL.on)) {
      const c = craftPerson(v, 'P', _cM, _cQ, FLYPOSE.heli, 'fly', HERO);
      c.jog = _hu.p;
      c.jol = -_hu.b;
      c.col = _hu.l;
      c.rud = _hu.t;
    } else if (!me && ((v.auto && GAME.t - v.auto < 1) || v.crew)) {
      const c = craftPerson(v, 'P', _cM, _cQ, FLYPOSE.heli, 'fly');
      c.jog = clamp(v.pitch * 2, -1, 1);
      c.jol = clamp(-v.roll * 2, -1, 1);
      if (v.kind === 'police') craftPerson(v, 'O', _cM, _cQ, FLYPOSE.heliCo, 'fly');
    }
  }
  /* contact shadow and the wash of the rotor */ const h = v.y - (v.ground ?? 0),
    B = VR.cont;
  if (h < 2.2 && B.n < B.max && d < 160) {
    _e1.set(0, v.yaw, 0, 'YXZ');
    _wm.compose(
      _v1.set(v.x + Math.sin(v.yaw) * 0.2, (v.ground ?? 0) + 0.03, v.z + Math.cos(v.yaw) * 0.2),
      _q2.setFromEuler(_e1),
      _sc.set(3.1 + h, 1, 4.6 + h),
    );
    B.m.instanceMatrix.array.set(_wm.elements, B.n++ * 16);
  }
  if (rp > 0.45 && h < 16 && CFX.n.wash < 3 && d < 260) {
    const n = CFX.n.wash++,
      R = 10 + h * 0.55,
      sea = v.gy !== undefined && v.gy < -1 ? 1 : 0;
    _wm.makeScale(R, 1, R).setPosition(v.x, (v.ground ?? 0) + (sea ? 0.16 : 0.035), v.z);
    CFX.wash.instanceMatrix.array.set(_wm.elements, n * 16);
    CFX.washD.setXYZW(n, (1 - h / 16) * smooth(0.45, 0.9, rp), R, sea, 0);
  }
}
const fractP = x => x - Math.floor(x);
{
  const vb = vrBegin;
  vrBegin = function () {
    vb();
    craftDraw();
  };
}
/* ---------- parachute: nine cells of nylon in taxi colours, lines, risers ---------- */
function chuteGeo() {
  const g = new GB(5000),
    W = 8.4,
    C = 3.0,
    H = 5.2,
    N = 9,
    K_ = 7,
    at = (u, t, low) => {
      /* u -1..1 across, t 0..1 from the nose back */ const a = u * 0.62,
        r = W / 2 / Math.sin(0.62),
        x = Math.sin(a) * r,
        y0 = H + Math.cos(a) * r - r,
        cell = Math.sin((u * 0.5 + 0.5) * N * PI) ** 2,
        th = 0.34 * Math.sqrt(t) * (1 - t) * 2.6 * (1 - 0.25 * Math.abs(u) ** 3),
        z = C * (0.42 - t);
      return [x * (1 - 0.02 * low), y0 + (low ? -th * 0.12 - 0.05 * cell : th * 0.62 + 0.09 * cell) - 0.1 * t, z];
    };
  for (let c = 0; c < N; c++) {
    const col = c % 2 ? 0x15140f : 0xf0ad08;
    g.mat(K.plain, col, 0.78);
    const M = 4;
    for (let j = 0; j < K_; j++)
      for (let i = 0; i < M; i++) {
        const u0 = ((c + i / M) / N) * 2 - 1,
          u1 = ((c + (i + 1) / M) / N) * 2 - 1,
          t0 = (j / K_) ** 1.5,
          t1 = ((j + 1) / K_) ** 1.5;
        g.quad(at(u0, t0, 0), at(u1, t0, 0), at(u1, t1, 0), at(u0, t1, 0));
        g.quad(at(u1, t0, 1), at(u0, t0, 1), at(u0, t1, 1), at(u1, t1, 1));
      }
    /* ribs and the open mouth */ g.mat(K.plain, c % 2 ? 0x24221c : 0xb8860c, 0.85);
    for (const u of [(c / N) * 2 - 1])
      for (let j = 0; j < K_; j++) {
        const t0 = (j / K_) ** 1.5,
          t1 = ((j + 1) / K_) ** 1.5;
        g.quad(at(u, t0, 1), at(u, t1, 1), at(u, t1, 0), at(u, t0, 0));
        g.quad(at(u, t1, 1), at(u, t0, 1), at(u, t0, 0), at(u, t1, 0));
      }
  }
  for (let j = 0; j < K_; j++) {
    const t0 = (j / K_) ** 1.5,
      t1 = ((j + 1) / K_) ** 1.5;
    for (const u of [-1, 1]) {
      const o = u * 1.0;
      g.mat(K.plain, 0xf0ad08, 0.8);
      g.quad(at(o, t0, 1), at(o, t1, 1), at(o, t1, 0), at(o, t0, 0));
      g.quad(at(o, t1, 1), at(o, t0, 1), at(o, t0, 0), at(o, t1, 0));
    }
  }
  g.mat(K.plain, 0xd9d6cc, 0.7);
  for (let c = 0; c <= N; c++)
    for (const [t, f] of [
      [0.06, 1],
      [0.34, 1],
      [0.64, -1],
      [0.95, -1],
    ]) {
      const u = (c / N) * 2 - 1,
        s = u < 0 ? -1 : 1;
      g.tube([at(u, t, 1), [s * 0.24, 1.72, f * 0.05 + 0.02]], 0.0048, 3);
    }
  g.mat(K.plain, 0x20231f, 0.8);
  for (const s of [-1, 1])
    for (const f of [1, -1])
      g.tube(
        [
          [s * 0.24, 1.72, f * 0.05 + 0.02],
          [s * 0.19, 1.36, f * 0.06],
        ],
        0.013,
        4,
      );
  for (const s of [-1, 1]) {
    g.tube(
      [
        [s * 0.15, 1.4, 0.1],
        [s * 0.13, 1.05, 0.13],
        [s * 0.14, 0.92, 0.05],
      ],
      0.017,
      5,
    );
    g.tube(
      [
        [s * 0.15, 1.4, 0.1],
        [s * 0.16, 1.44, -0.04],
        [s * 0.13, 1.2, -0.13],
      ],
      0.017,
      5,
    );
  }
  g.box(-0.18, 0.98, -0.27, 0.18, 1.42, -0.12);
  return g.geo();
}
function drawChutes() {
  const c = PL.chute,
    L = CHUTEFX.drop;
  if (!c && !L.length) {
    if (CHUTEFX.m) CHUTEFX.m.visible = false;
    return;
  }
  if (!CHUTEFX.m) {
    const m = (CHUTEFX.m = new THREE.InstancedMesh(chuteGeo(), MAT.kit2, 4));
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled = false;
    m.castShadow = m.receiveShadow = true;
    m.layers.set(LAYER_DYN);
    scene.add(m);
  }
  let n = 0;
  const m = CHUTEFX.m,
    put_ = (x, y, z, yaw, pit, rol, w, h, l) => {
      _cE.set(pit, yaw, rol, 'YXZ');
      _cM2.compose(_cP.set(x, y, z), _q2.setFromEuler(_cE), _sc.set(w, h, l));
      m.instanceMatrix.array.set(_cM2.elements, n++ * 16);
    };
  if (c && PL.on === null) {
    const o = smooth(0, 1.15, c.t),
      wob = (1 - o) * Math.sin(c.t * 22) * 0.12,
      fl = Math.sin(GU.uTime.value * 9) * 0.012;
    put_(
      PL.x,
      PL.y,
      PL.z,
      c.yaw,
      0.05 - c.fl * 0.16 + wob * 0.4,
      c.sw + wob,
      lerp(0.12, 1, o) + fl,
      lerp(0.62, 1, sat(o * 1.6)),
      lerp(0.25, 1, o) - fl,
    );
    PL.person.rootQ = (PL.person.rootQ || new THREE.Quaternion()).setFromEuler(_cE.set(-0.06 + c.fl * 0.12, c.yaw, c.sw * 0.8, 'YXZ'));
    PL.person.brL = Math.max(0, -(-c.w) * 0.8) + c.fl;
    PL.person.brR = Math.max(0, -c.w * 0.8) + c.fl;
  } else if (PL.person && PL.person.rootQ && !(PL.sea > 0)) PL.person.rootQ = null;
  for (let i = L.length - 1; i >= 0 && n < 4; i--) {
    /* an empty canopy drifts down and folds */ const q = L[i];
    q.t += FDT;
    const g = under(q.x, q.y + 1, q.z);
    q.x += q.vx * FDT;
    q.z += q.vz * FDT;
    q.y = Math.max(g - 4.6, q.y - 1.5 * FDT);
    if (q.t > 5.5) {
      L.splice(i, 1);
      continue;
    }
    const k = 1 - smooth(1, 5, q.t);
    put_(q.x, q.y, q.z, q.yaw, 0.1 + q.t * 0.1, 0.05 * Math.sin(q.t * 3), 0.55 + 0.45 * k, 0.55 + 0.45 * k, 0.4 + 0.6 * k);
  }
  m.count = n;
  m.visible = n > 0;
  m.instanceMatrix.needsUpdate = true;
}
