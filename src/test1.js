async function testInit(level) {
  await Promise.all(
    ['400 40px "Yatra One"', '700 40px "Baloo 2"', '500 40px "Baloo 2"', '700 40px "Khand"'].map(f => document.fonts.load(f, 'Aअ')),
  );
  Q.level = level ?? 1;
  Q.msaa = 4;
  const t0 = performance.now();
  initEngine(document.getElementById('c'));
  KITRAW = makeKit(512);
  const F = makeFacades(1024),
    A = makeAsphalt(1024);
  GU.uKitA.value = KITRAW.a;
  GU.uKitN.value = KITRAW.n;
  GU.uFacA.value = F.a;
  GU.uFacN.value = F.n;
  GU.uAspA.value = A.a;
  GU.uAspN.value = A.n;
  GU.uNoise.value = makeNoise();
  GU.uWaterN.value = makeWaterN();
  TEX.sign = makeSigns();
  TEX.leaf = makeLeaves();
  TEX.glow = radialTex([
    [0, '#fff'],
    [0.12, 'rgba(255,255,255,.75)'],
    [0.35, 'rgba(255,255,255,.26)'],
    [0.7, 'rgba(255,255,255,.06)'],
    [1, 'rgba(0,0,0,0)'],
  ]);
  TEX.black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
  TEX.black.needsUpdate = true;
  GU.uReflect.value = TEX.black;
  makeMaterials();
  scene.add(makeSky());
  scene.add(makeSea());
  buildLandmarks();
  GU.uLamp.value = bakeLampMap();
  buildGround();
  buildPaint();
  buildCityBase();
  buildMarine();
  indexDetail();
  buildScatter();
  buildVehicleRenderer();
  buildPeopleParts(130);
  const g = buildLampGlows();
  addLandmarkGlows(g);
  g.commit();
  scene.add(g.mesh);
  resize(true);
  setTOD(0);
  window.T = [Math.round(performance.now() - t0)];
  document.title = 'ok';
}
function shot(px, py, pz, tx, ty, tz, fov, tod) {
  if (tod != null && tod !== todIndex) setTOD(tod);
  camera.fov = fov || 58;
  camera.position.set(px, py, pz);
  camera.lookAt(tx, ty, tz);
  camera.updateProjectionMatrix();
  for (let q = 0; q < 60 && streamDetail(px, pz, 4) > 4; q++);
  updateScatter(px, pz, true);
  const d = hyp(tx - px, tz - pz) || 1,
    k = Math.min(60, d);
  renderFrame(px + ((tx - px) / d) * k, pz + ((tz - pz) / d) * k);
  renderer.getContext().finish();
  return { calls: renderer.info.render.calls, tris: renderer.info.render.triangles, prog: renderer.info.programs.length };
}

/* line up every vehicle for inspection */
function parade(x, z, yaw, list) {
  vrBegin();
  list.forEach((k, i) => {
    const [type, dx, dz, dy, o] = k,
      c = Math.cos(yaw),
      s = Math.sin(yaw);
    vrDraw(
      Object.assign(
        {
          type,
          x: x + dx * c + dz * s,
          y: 0,
          z: z - dx * s + dz * c,
          yaw: yaw + (dy || 0),
          paint: srgb(PAINTS[type][i % PAINTS[type].length]),
          driver: srgb('#d9d2c4'),
          steer: 0.25,
          spin: 0.4,
        },
        o || {},
      ),
    );
  });
  vrEnd();
}

function crowd(x, z, yaw, list) {
  vrBegin();
  pplBegin();
  const R = RNG(5);
  list.forEach((k, i) => {
    const [dx, dz, st, kind, o] = k,
      c = Math.cos(yaw),
      s = Math.sin(yaw),
      p = newPerson(R, kind, x + dx * c + dz * s, CURB, z - dx * s + dz * c, yaw + ((o && o.y) || 0));
    p.st = st;
    p.sp = (o && o.sp) || 0;
    Object.assign(p, o || {});
    if (o && o.o) Object.assign(p.o, o.o);
    for (let q = 0; q < 40; q++) {
      const at = p.at;
      animate(p, 0.03);
      if (o && o.at !== undefined) p.at = o.at;
    }
    drawPerson(p, 0);
  });
  vrEnd();
  pplEnd();
}
const HERO = {
  shirt: srgb('#b08f52'),
  pant: srgb('#2b2f38'),
  skin: srgb('#8f5f40'),
  hair: srgb('#0d0a09'),
  shoe: srgb('#3b2a1c'),
  k: 'm',
  mous: true,
  long: false,
  scarf: [srgb('#b3271f'), srgb('#d9cfbd')],
  size: 1.02,
  umb: null,
  bag: null,
  pack: null,
  phone: 0,
};
