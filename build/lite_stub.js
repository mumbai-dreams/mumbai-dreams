/* the light game, for sim.js (LITE=1) and for pages made with LITE=1 build/run_s.sh: streets, player, menus, map, saves, missions,
   but no houses, crowds, traffic, people or models. Runs just before boot() */
{
  const N = () => {},
    A = async () => {};
  if (typeof SC !== 'undefined')
    for (const k of ['tetHi', 'tetLo']) if (!SC[k]) SC[k] = { g: { at: () => null }, mats: { a: [] }, update: N };
  if (typeof updateScatter !== 'undefined') updateScatter = N;
  const mm = makeMaterials;
  makeMaterials = () => {
    try {
      makeVehicleMaterials = N;
      mm();
    } catch (e) {}
  };
  loadVehicles = async () => {
    VMOD = {
      items: new Proxy(
        {},
        { get: () => ({ S: [], side: 0.9, drv: [-0.3, 0.6, 0.1], wheelS: [-0.3, 0.9, 0.5], head: [0.6, 0.7, 2], tail: [0.6, 0.7, -2] }) },
      ),
    };
    vehSpecs();
    for (const k in VEH) VEH[k].key = k;
  };
  loadAnimals = loadHumans = A;
  buildVehicleRenderer =
    placeCattle =
    buildPeopleParts =
    streetFrontage =
    dressPlazas =
    buildGround =
    buildCityBase =
    buildMarine =
    indexDetail =
    indexMid =
      N;
  const bl = buildLandmarks;
  buildLandmarks = () => {
    buildSeaLink();
    Object.assign(LMK, {
      gateway: { x: 1009, z: 1438, r: 34 },
      taj: { x: 930, z: 1300, r: 60 },
      csmt: { x: 1062, z: -516, r: 50 },
      bmc: { x: 976, z: -524, r: 26 },
      churchgate: { x: 258, z: 120, r: 30 },
      flora: { x: 690, z: 270, r: 8 },
      rajabai: { x: 530, z: 590, r: 14 },
      court: { x: 540, z: 425, r: 40 },
      museum: { x: 800, z: 880, r: 34 },
      townhall: { x: 1172, z: 350, r: 22 },
      crawford: { x: 1036, z: -1308, r: 26 },
    });
  };
  populate = populateReset = populateHot = populateKeepers = stockItems = N;
  drawWorld = dt => {
    /* time goes on for his body: lying, getting up */ const p = PL.person;
    if (p && dt > 0) {
      p.t = (p.t || 0) + dt;
      p.at = (p.at || 0) + dt;
    }
  };
  drawPerson = N;
  const bs = buildScatter;
  buildScatter = () => {
    const P = MAP.props;
    for (let i = 0; i < P.n; i++) if (P.t[i] === 0) TAPRIS.push({ x: P.x[i], z: P.z[i], yaw: P.yaw[i] });
  };
  buildPlazaDressing = buildLampGlows = addLandmarkGlows = N;
  buildLampGlows = () => ({ commit() {}, mesh: new THREE.Object3D() });
  animate = N;
  if (typeof hawkMake === 'function') hawkMake = () => null; /* there is no crowd here for the hawkers to stand in */
}
