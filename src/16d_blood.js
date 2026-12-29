/* ============================================================
   16d  BLOOD: restrained. A spray where someone is hit hard, stains on the road that dry
        and wash away in the rain. No wounds. Can be switched off in the pause menu
   ============================================================ */
const BLD = { m: null, list: [], max: 140, pools: [], dirty: true };
HOOK.load.push(() => {
  const C = 128,
    c = cv(C * 4),
    g = c.getContext('2d');
  c.height = C * 2;
  const R = RNG(515);
  g.clearRect(0, 0, C * 4, C * 2);
  for (let i = 0; i < 8; i++) {
    const ox = (i % 4) * C,
      oy = (i >> 2) * C;
    g.save();
    g.beginPath();
    g.rect(ox, oy, C, C);
    g.clip();
    const blob = (x, y, r, a) => {
      const q = g.createRadialGradient(x, y, 0, x, y, r);
      q.addColorStop(0, `rgba(66,4,4,${a})`);
      q.addColorStop(0.72, `rgba(78,6,5,${a})`);
      q.addColorStop(0.9, `rgba(52,2,2,${a * 0.9})`);
      q.addColorStop(1, 'rgba(52,2,2,0)');
      g.fillStyle = q;
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fill();
    };
    if (i < 3) {
      /* pool */ for (let k = 0; k < 16; k++) {
        const a = R() * TAU,
          d = R() * 24;
        blob(ox + 64 + Math.cos(a) * d * 1.2, oy + 64 + Math.sin(a) * d, R.r(14, 30), 0.95);
      }
    } else {
      /* spatter thrown one way */ blob(ox + 34, oy + 64, R.r(9, 16), 0.95);
      for (let k = 0; k < 46; k++) {
        const t = Math.pow(R(), 0.8),
          x = 22 + t * 94,
          y = 64 + (R() - 0.5) * 62 * (0.25 + t);
        g.save();
        g.translate(ox + x, oy + y);
        g.rotate((y - 64) / 90);
        g.scale(1 + t * 1.8, 1);
        const r = R.r(0.8, 5.2) * (1.15 - t * 0.7);
        const q = g.createRadialGradient(0, 0, 0, 0, 0, r);
        q.addColorStop(0, 'rgba(74,5,5,.95)');
        q.addColorStop(0.75, 'rgba(66,4,4,.9)');
        q.addColorStop(1, 'rgba(50,2,2,0)');
        g.fillStyle = q;
        g.beginPath();
        g.arc(0, 0, r, 0, TAU);
        g.fill();
        g.restore();
      }
    }
    g.restore();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  const q = new THREE.PlaneGeometry(1, 1);
  q.rotateX(-PI / 2);
  const a = new THREE.InstancedBufferAttribute(new Float32Array(BLD.max * 2), 2);
  a.setUsage(THREE.DynamicDrawUsage);
  q.setAttribute('aB', a);
  const mat = patch(
    std({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -10 }),
    'blood',
    {
      vp: 'attribute vec2 aB; varying vec2 vB; varying vec2 vU2;',
      vb: 'vB=aB; vU2=uv;',
      fp: 'varying vec2 vB; varying vec2 vU2;',
      map: 'vec2 bc_=vec2(mod(vB.x+.5,4.),floor((vB.x+.5)/4.)); bc_.x=floor(bc_.x); vec4 bt_=texture2D(map,vec2((bc_.x+vU2.x)/4.,1.-(bc_.y+1.-vU2.y)/2.)); diffuseColor=vec4(bt_.rgb,bt_.a*vB.y);',
      rough: 'roughnessFactor=mix(.62,.16,vB.y);',
    },
  );
  const m = new THREE.InstancedMesh(q, mat, BLD.max);
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  m.count = 0;
  m.frustumCulled = false;
  m.receiveShadow = true;
  m.renderOrder = 12;
  m.layers.set(LAYER_NOREF);
  scene.add(m);
  BLD.m = m;
});
const stain = (x, z, w, l, yaw, cell, o) => {
  const y = groundAt(x, z, PL.y + 3);
  if (y < -0.5) return null;
  if (BLD.list.length >= BLD.max) BLD.list.shift();
  const d = Object.assign({ x, y, z, w, l, yaw, cell, t: 0, a: 1, g: 1 }, o);
  BLD.list.push(d);
  BLD.dirty = true;
  return d;
};
/* k: 0..1, how hard. nx,nz: the way it is thrown */
function bloodHit(x, y, z, nx, nz, k) {
  if (!SET.blood) return;
  burst('blood', x, y, z, 3 + Math.round(9 * k), nx * (1.5 + 2.5 * k), nz * (1.5 + 2.5 * k));
  const yaw = Math.atan2(nx, nz) - PI / 2,
    n = k > 0.55 ? 3 : k > 0.2 ? 2 : 1;
  for (let i = 0; i < n; i++) {
    const d = 0.25 + rng() * (0.7 + 1.5 * k),
      s = (0.22 + 0.55 * k) * (0.7 + rng() * 0.6);
    stain(
      x + nx * d + (rng() - 0.5) * 0.5,
      z + nz * d + (rng() - 0.5) * 0.5,
      s * (1.2 + k),
      s,
      yaw + (rng() - 0.5) * 0.5,
      3 + Math.floor(rng() * 5),
    );
  }
}
function bloodPool(c, k) {
  if (SET.blood && k > 0.25) BLD.pools.push({ c, t: 0, k });
}
HOOK.sim.push(dt => {
  for (let i = BLD.pools.length - 1; i >= 0; i--) {
    const p = BLD.pools[i],
      r = p.c.rd;
    p.t += dt;
    if (!p.d && p.t > 1.5 && r) p.d = stain(r.P[6], r.P[8], 0.8, 0.7, rng() * TAU, Math.floor(rng() * 3), { g: 0.05 });
    if (p.d) {
      p.d.g = Math.min(0.45 + 0.75 * p.k, p.d.g + dt * 0.16);
      BLD.dirty = true;
    }
    if (p.t > 7 || (p.t > 2.5 && !p.d)) BLD.pools.splice(i, 1);
  }
  const wash = 1 / (WX.rain > 0.1 ? 14 : 80);
  for (let i = BLD.list.length - 1; i >= 0; i--) {
    const d = BLD.list[i];
    d.t += dt;
    if (d.t < 6) continue;
    d.a -= dt * wash;
    if (d.a <= 0) BLD.list.splice(i, 1);
    BLD.dirty = true;
  }
  if (!BLD.dirty || !BLD.m) return;
  BLD.dirty = false;
  const m = BLD.m,
    A = m.geometry.attributes.aB;
  let n = 0;
  for (const d of BLD.list) {
    _im.makeRotationY(d.yaw);
    _im.scale(_is.set(d.w * d.g, 1, d.l * d.g));
    _is.set(1, 1, 1);
    _im.setPosition(d.x, d.y + 0.012 + n * 0.00004, d.z);
    m.setMatrixAt(n, _im);
    A.setXY(n++, d.cell, sat(d.a));
  }
  m.count = n;
  m.visible = n > 0;
  m.instanceMatrix.needsUpdate = A.needsUpdate = true;
});
{
  const hp = hitPed;
  hitPed = function (p, dmg, nx, nz, kb, by) {
    const a = p.hp;
    hp(p, dmg, nx, nz, kb, by);
    if (dmg > 28 && by !== 'fire') bloodHit(p.x, p.y + 1.45, p.z, nx, nz, 0.08 + sat((dmg - 28) / 60) * 0.3);
  };
}
