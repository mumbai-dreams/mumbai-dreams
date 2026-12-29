/* ============================================================
   05c  THE DAY: a clock of 24 hours. Sun, moon, sky, haze, lamps and windows all follow it,
        and the weather is laid on top: clear, cloud, drizzle, storm.
        Colours and strengths follow a calculation of sunlight through Mumbai's air (build/lab/atm.py), then a photographer's eye
   ============================================================ */
Object.assign(TOD[0], { hour: 18 });
Object.assign(TOD[1], { hour: 18.85 });
Object.assign(TOD[2], { hour: 21.5 });
/* new in every look. mie: wide, very wide and tight glow round the sun. disc: how bright the ball itself is. on: how many street lamps are lit, 0..1.
   tone: the dusk taste of the finish. soft: a gentler curve, so that noon shade is not black. halo: how far light spills. moon: 0..1 */
const LK0 = { mieX: 0.5, mieY: 0.16, mieZ: 1, disc: 0, on: 1, tone: 1, soft: 0, halo: 0.3, moon: 0, up: 0 };
Object.assign(TOD[0], LK0, { mieX: 0.42, mieY: 0.17, mieZ: 0.9, disc: 11, halo: 0.3, soft: 0.25 });
Object.assign(TOD[1], LK0, { mieX: 0.3, mieY: 0.16, mieZ: 0, halo: 0.38, stars: 0.15 });
Object.assign(TOD[2], LK0, {
  mieX: 0,
  mieY: 0,
  mieZ: 0,
  halo: 0.44,
  moon: 1,
  up: 1,
  stars: 0.55,
  cl: lin(0.06, 0.058, 0.066),
  cd: lin(0.034, 0.028, 0.029),
});
TOD.push(
  {
    ...LK0,
    name: 'Morning',
    hour: 7.7,
    shade: 1.45,
    fill: lin(0.15, 0.14, 0.13),
    beam: 0,
    flare: 0.15,
    sunEl: 23,
    sunAz: 101,
    sun: lin(1.0, 0.82, 0.6),
    sunI: 4.4,
    zen: lin(0.115, 0.195, 0.37),
    mid: lin(0.26, 0.345, 0.49),
    horS: lin(1.3, 1.04, 0.76),
    horO: lin(0.47, 0.49, 0.54),
    cl: lin(1.5, 1.28, 1.02),
    cd: lin(0.4, 0.43, 0.49),
    fogA: lin(0.43, 0.455, 0.5),
    fogB: lin(1.02, 0.86, 0.66),
    fogD: 0.0005,
    lampK: 0,
    on: 0,
    lit: 0.05,
    glow: 0.22,
    env: 1.0,
    exp: 1.0,
    sea: lin(0.022, 0.052, 0.058),
    stars: 0,
    mieX: 0.75,
    mieY: 0.3,
    mieZ: 1.6,
    disc: 40,
    tone: 0.25,
    soft: 0.9,
    halo: 0.14,
  },
  {
    ...LK0,
    name: 'Midday',
    hour: 12.6,
    shade: 1.28,
    fill: lin(0.1, 0.1, 0.1),
    beam: 0,
    flare: 0.05,
    sunEl: 71,
    sunAz: 172,
    sun: lin(1.0, 0.95, 0.87),
    sunI: 5.0,
    zen: lin(0.105, 0.215, 0.47),
    mid: lin(0.25, 0.385, 0.62),
    horS: lin(0.7, 0.74, 0.78),
    horO: lin(0.57, 0.64, 0.73),
    cl: lin(1.75, 1.72, 1.66),
    cd: lin(0.5, 0.55, 0.62),
    fogA: lin(0.5, 0.565, 0.645),
    fogB: lin(0.66, 0.69, 0.72),
    fogD: 0.00037,
    lampK: 0,
    on: 0,
    lit: 0.03,
    glow: 0.16,
    env: 1.0,
    exp: 0.8,
    sea: lin(0.02, 0.06, 0.07),
    stars: 0,
    mieX: 0.7,
    mieY: 0.18,
    mieZ: 2,
    disc: 60,
    tone: 0.1,
    soft: 1,
    halo: 0.1,
  },
);
const DAY = { h: 18, rate: 1 / 120, run: false, envAt: -9, envT: 0, over: 0, K: null, shown: -1 };
{
  const G = TOD[0],
    B = TOD[1],
    N = TOD[2],
    M = TOD[3],
    D = TOD[4],
    v = (p, o) => Object.assign({}, p, o);
  /* [hour, look]. The three evening looks sit on flat stretches, so the city keeps its evening the longest. Windows go dark one by one after eleven and light again before dawn */
  DAY.K = [
    [0, v(N, { sunEl: 40, sunAz: 232, lit: 0.4 })],
    [2, v(N, { sunEl: 30, sunAz: 246, lit: 0.15, glow: 0.9 })],
    [4.4, v(N, { sunEl: 14, sunAz: 262, lit: 0.09, glow: 0.85, fogD: 0.00066 })],
    [4.9, v(N, { sunEl: 9, sunAz: 266, sunI: 0, moon: 0, lit: 0.13, glow: 0.85, fogD: 0.00074 })],
    [4.92, v(N, { sunEl: 0.3, sunAz: 92, sunI: 0, moon: 0, lit: 0.13, glow: 0.85, fogD: 0.00074 })],
    [
      5.6,
      v(B, {
        sunAz: 93,
        sunEl: 0.3,
        sunI: 0.3,
        zen: lin(0.013, 0.034, 0.098),
        horS: lin(0.46, 0.24, 0.2),
        horO: lin(0.085, 0.092, 0.165),
        cl: lin(0.34, 0.17, 0.17),
        fogA: lin(0.058, 0.07, 0.118),
        fogB: lin(0.25, 0.15, 0.14),
        fogD: 0.00082,
        exp: 1.32,
        lit: 0.24,
        stars: 0.1,
      }),
    ],
    [
      6.25,
      {
        ...LK0,
        name: 'Sunrise',
        shade: 1.3,
        fill: lin(0.22, 0.19, 0.18),
        beam: 0.45,
        flare: 0.5,
        sunEl: 2.6,
        sunAz: 94,
        sun: lin(1.0, 0.54, 0.28),
        sunI: 2.6,
        zen: lin(0.048, 0.105, 0.235),
        mid: lin(0.2, 0.25, 0.37),
        horS: lin(1.35, 0.7, 0.38),
        horO: lin(0.33, 0.29, 0.36),
        cl: lin(1.25, 0.66, 0.47),
        cd: lin(0.15, 0.155, 0.2),
        fogA: lin(0.25, 0.24, 0.3),
        fogB: lin(0.92, 0.53, 0.33),
        fogD: 0.00078,
        lampK: 0.6,
        on: 1,
        lit: 0.34,
        glow: 0.8,
        env: 1.1,
        exp: 1.06,
        sea: lin(0.012, 0.034, 0.05),
        stars: 0,
        mieX: 0.55,
        mieY: 0.22,
        mieZ: 0.8,
        disc: 9,
        tone: 0.75,
        soft: 0.35,
        halo: 0.3,
      },
    ],
    [
      6.9,
      v(M, {
        sunEl: 11,
        sunAz: 97,
        sun: lin(1.0, 0.7, 0.43),
        sunI: 3.7,
        zen: lin(0.08, 0.15, 0.31),
        mid: lin(0.23, 0.3, 0.42),
        horS: lin(1.4, 0.95, 0.58),
        horO: lin(0.42, 0.41, 0.45),
        cl: lin(1.45, 1.02, 0.72),
        cd: lin(0.28, 0.3, 0.36),
        fogA: lin(0.36, 0.37, 0.42),
        fogB: lin(1.05, 0.76, 0.5),
        fogD: 0.00066,
        exp: 1.04,
        on: 0,
        lampK: 0.3,
        lit: 0.12,
        disc: 24,
        tone: 0.45,
        soft: 0.65,
      }),
    ],
    [7.7, M],
    [
      9.8,
      v(M, {
        sunEl: 50,
        sunAz: 116,
        sun: lin(1.0, 0.92, 0.8),
        sunI: 4.8,
        exp: 0.86,
        shade: 1.35,
        zen: lin(0.11, 0.21, 0.42),
        mid: lin(0.26, 0.37, 0.56),
        horS: lin(0.96, 0.88, 0.76),
        horO: lin(0.53, 0.58, 0.65),
        cl: lin(1.68, 1.6, 1.46),
        cd: lin(0.46, 0.5, 0.57),
        fogA: lin(0.47, 0.52, 0.585),
        fogB: lin(0.82, 0.77, 0.69),
        fogD: 0.00041,
        tone: 0.15,
        soft: 1,
        disc: 55,
        lit: 0.03,
        glow: 0.17,
      }),
    ],
    [12.6, D],
    [14.6, v(D, { sunEl: 50, sunAz: 226, exp: 0.83, horS: lin(0.86, 0.84, 0.78), fogB: lin(0.76, 0.75, 0.71) })],
    [
      16.5,
      v(M, {
        name: 'Afternoon',
        sunEl: 25,
        sunAz: 239,
        sun: lin(1.0, 0.84, 0.62),
        sunI: 4.6,
        exp: 0.95,
        horS: lin(1.3, 1.02, 0.7),
        cl: lin(1.55, 1.32, 1.02),
        fogB: lin(1.02, 0.84, 0.6),
        fogD: 0.00045,
      }),
    ],
    [
      17.3,
      v(G, {
        sunEl: 13,
        sunAz: 245,
        sun: lin(1.0, 0.7, 0.42),
        sunI: 4.3,
        exp: 0.96,
        lampK: 0.7,
        on: 0.12,
        lit: 0.22,
        glow: 0.5,
        mid: lin(0.22, 0.31, 0.48),
        zen: lin(0.062, 0.14, 0.315),
        horS: lin(1.42, 0.86, 0.44),
        horO: lin(0.4, 0.38, 0.45),
        cl: lin(1.5, 0.96, 0.6),
        cd: lin(0.24, 0.25, 0.31),
        fogA: lin(0.31, 0.315, 0.375),
        fogB: lin(1.04, 0.66, 0.38),
        disc: 22,
        tone: 0.7,
        soft: 0.6,
        halo: 0.22,
      }),
    ],
    [17.85, G],
    [18.2, v(G, { sunEl: 4.0, sunAz: 250, disc: 8 })],
    [
      18.45,
      v(G, {
        sunEl: 2.2,
        sunAz: 251,
        disc: 4,
        sun: lin(1.0, 0.43, 0.17),
        sunI: 2.1,
        zen: lin(0.027, 0.068, 0.175),
        mid: lin(0.12, 0.165, 0.3),
        horS: lin(1.05, 0.42, 0.16),
        horO: lin(0.21, 0.18, 0.28),
        cl: lin(0.98, 0.38, 0.22),
        cd: lin(0.066, 0.078, 0.132),
        fogA: lin(0.12, 0.125, 0.195),
        fogB: lin(0.68, 0.3, 0.15),
        exp: 1.12,
        lit: 0.55,
        soft: 0.12,
        halo: 0.34,
        lampK: 1.08,
      }),
    ],
    [18.7, B],
    [19.0, B],
    [19.45, v(N, { sunEl: 0.1, sunAz: 253, sunI: 0, moon: 0, exp: 1.45, horS: lin(0.14, 0.07, 0.07), stars: 0.3 })],
    [19.47, v(N, { sunEl: 12, sunAz: 178, sunI: 0, moon: 0, exp: 1.45, horS: lin(0.14, 0.07, 0.07), stars: 0.3 })],
    [20.1, v(N, { sunEl: 18, sunAz: 190 })],
    [21.5, N],
    [23, v(N, { sunEl: 32, sunAz: 220, lit: 0.56 })],
    [24, v(N, { sunEl: 40, sunAz: 232, lit: 0.4 })],
  ];
}
const _day = {};
for (const k in TOD[0]) _day[k] = TOD[0][k] instanceof C3 ? new C3() : TOD[0][k];
function dayLook(h) {
  h = ((h % 24) + 24) % 24;
  const K = DAY.K;
  let i = 0;
  while (i < K.length - 2 && K[i + 1][0] <= h) i++;
  const [a, A] = K[i],
    [b, B] = K[i + 1],
    k = sat((h - a) / (b - a));
  for (const q in _day) {
    const x = A[q],
      y = B[q];
    if (x instanceof C3) _day[q].copy(x).lerp(y, k);
    else if (typeof x === 'number' && typeof y === 'number') _day[q] = x + (y - x) * k;
    else _day[q] = k < 0.5 ? x : y;
  }
  return _day;
}
const _dc = new C3(),
  grey = (c, k, m = 1) => {
    const l = (c.r * 0.3 + c.g * 0.59 + c.b * 0.11) * m;
    return c.lerp(_dc.setRGB(l * 0.97, l, l * 1.04), k);
  };
/* write a look into every material at once. A closed sky takes the sun, evens out the colours, thickens the air and makes the camera open up; rain darkens all of it again */
function applyLook(p, now) {
  const o = DAY.over,
    r = WX.rain || 0,
    day = sat(p.sunI / 3) * (1 - p.moon),
    vl = CLD.veil,
    night = p.moon;
  if (o > 0.004) {
    const deep = Math.pow(sat((r - 0.28) / 0.72), 1.3),
      m = (p.mid.r + p.mid.g + p.mid.b) / 3;
    grey(p.zen, 0.75 * o, 1.35);
    grey(p.mid, 0.85 * o, 0.95);
    grey(p.horS, 0.9 * o, 0.8 - 0.42 * deep);
    grey(p.horO, 0.88 * o, 0.98 - 0.52 * deep);
    grey(p.fogA, 0.85 * o, 1.02 - 0.56 * deep);
    grey(p.fogB, 0.9 * o, 0.8 - 0.44 * deep);
    grey(p.sea, 0.55 * o, 1.05 - 0.45 * deep);
    /* the underside of the cloud is what lights a grey day */ const lo =
      m * (1.45 - 1.07 * deep) * day + ((1 - day) * (p.cd.r + p.cd.g + p.cd.b)) / 3;
    _dc.setRGB(lo * 0.97, lo, lo * 1.045);
    if (day > 0.02) p.cd.lerp(_dc.clone(), 0.9 * o * day);
    /* after sunset the city lights the cloud from below, a warm grey */ if (day < 0.9) {
      const n = (1 - day) * o;
      grey(p.cd, 0.62 * n);
      p.cd.r += 0.017 * n;
      p.cd.g += 0.0125 * n;
      p.cd.b += 0.01 * n;
    }
    grey(p.cl, 0.85 * o, 1 - 0.42 * o);
    p.sunI *= 1 - 0.95 * o;
    p.fogD *= 1 + 0.9 * o;
    p.exp *= 1 + (0.42 - 0.17 * deep) * o * day;
    if (p.shade) p.shade = 1 + (p.shade - 1) * (1 - o) * vl;
    p.stars *= 1 - o;
    const dark = sat((p.sunEl < 16 ? 1 : 0) + (o > 0.85 && r > 0.5 ? 1 : 0));
    if (dark > 0 && p.moon < 0.5) {
      p.lampK = Math.max(p.lampK, 0.75 * o * dark);
      p.on = Math.max(p.on, o * dark);
    }
    p.lit = Math.max(p.lit, 0.24 * o * (0.5 + 0.5 * r));
    p.glow = Math.max(p.glow, 0.5 * o * (0.6 + 0.4 * r));
    p.flare *= 1 - o;
    p.disc *= 1 - o;
    p.mieX *= 1 - 0.8 * o;
    p.mieY *= 1 - 0.6 * o;
    p.mieZ *= 1 - o;
    p.soft = lerp(p.soft, 0.8, 0.6 * o * day);
    p.moon *= 1 - o;
    p.halo *= 1 + 0.45 * r;
  }
  /* a cloud over the sun: the light goes flat for a minute and the eye opens a little */ if (vl < 1 && p.sunEl > 3) {
    p.sunI *= lerp(0.16, 1, vl);
    p.exp *= lerp(1.13, 1, vl);
  }
  Object.assign(TODCUR, p);
  const el = (p.sunEl * PI) / 180,
    az = (p.sunAz * PI) / 180;
  GU.uSun.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
  const s = (u, c) => GU[u].value.copy(c);
  s('uSunCol', p.sun);
  s('uZen', p.zen);
  s('uMid', p.mid);
  s('uHorS', p.horS);
  s('uHorO', p.horO);
  s('uCloudL', p.cl);
  s('uCloudD', p.cd);
  s('uFogA', p.fogA);
  s('uFogB', p.fogB);
  s('uSea', p.sea);
  s('uFillC', p.fill);
  /* sunlight thrown back up from the street and across from the houses opposite: what keeps shaded walls from going black at noon */ GU.uBnc.value
    .copy(p.sun)
    .multiplyScalar(p.sunI * 0.22 * (Math.sin(el) * 0.7 + Math.cos(el) * 0.35) * sat((p.sunEl - 3) / 15));
  GU.uDisc.value.copy(p.sun).multiplyScalar(p.disc);
  GU.uMie.value.set(p.mieX, p.mieY, p.mieZ, 0);
  GU.uMoonK.value = p.moon;
  GU.uCldN.value = night * (1 - 0.5 * o);
  GU.uLampOn.value = p.on;
  HALO.k.value = p.halo;
  HALO.tone.value = p.tone;
  HALO.soft.value = p.soft;
  GU.uCldU.value = p.up;
  GU.uFogD.value = p.fogD;
  GU.uLampK.value = p.lampK;
  GU.uLit.value = p.lit;
  GU.uGlow.value = p.glow;
  GU.uStars.value = p.stars;
  GU.uCov.value = o;
  const b = VR.beam;
  if (b) b.m.material.color.setRGB(0.42 * p.beam, 0.33 * p.beam, 0.2 * p.beam);
  sunLight.color.copy(p.sun);
  sunLight.intensity = p.sunI;
  if (now) {
    if (finalPass) finalPass.uniforms.toneMappingExposure.value = p.exp;
    renderer.toneMappingExposure = p.exp;
  }
}
/* the sky's own light on everything is filtered afresh only when it has changed enough to notice.
   A camera balances for blue skylight, so by day that light is made greyer than the sky you see; dusk keeps its blue */
const envGrey = () => lerp(lerp(0.36, 0.64, sat((TODCUR.sunEl - 5) / 14) * sat(TODCUR.sunI / 2.5)), 0.8, DAY.over * 0.8);
function skyEnv(now) {
  if (!envScene) {
    envScene = new THREE.Scene();
    envScene.add(new THREE.Mesh(new THREE.SphereGeometry(4000, 32, 16), skyMesh.material));
  }
  if (now) cloudNow();
  GU.uEnvG.value = envGrey();
  /* the ball of the sun is a lamp of its own, not part of the skylight */ const d = GU.uDisc.value.clone();
  GU.uDisc.value.setRGB(0, 0, 0);
  const rt = pmrem.fromScene(envScene, 0.01, 0.1, 9000);
  GU.uEnvG.value = 0;
  GU.uDisc.value.copy(d);
  if (envRT) envRT.dispose();
  envRT = rt;
  scene.environment = rt.texture;
  DAY.envAt = DAY.h;
  DAY.envO = DAY.over;
  DAY.envT = 0;
}
function setHour(h) {
  DAY.h = ((h % 24) + 24) % 24;
  applyLook(dayLook(DAY.h), true);
  cloudWeather(0, true);
  skyEnv(true);
  scene.environmentIntensity = TODCUR.env;
  let b = 9,
    k = 0;
  TOD.forEach((p, i) => {
    const d = Math.abs(((p.hour - DAY.h + 36) % 24) - 12);
    if (d < b) {
      b = d;
      k = i;
    }
  });
  todIndex = k;
}
setTOD = function (i) {
  todIndex = i;
  setHour(TOD[i].hour);
};
const clockText = () => {
  const m = Math.floor((DAY.h * 60) / 5) * 5;
  return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
};
function dayStep(dt) {
  if (DAY.run) {
    /* a game day lasts 48 minutes; dusk is given longer than its share */ const h = DAY.h,
      slow = h > 17.3 && h < 19.3 ? 0.3 : h > 5.4 && h < 7 ? 0.6 : h > 22 || h < 4.4 ? 1.8 : 1;
    DAY.h = (h + dt * DAY.rate * slow * tune.day_speed) % 24;
  }
  /* towers with blue between them are still a sunny sky: only a closing one turns the light grey */ DAY.over = damp(
    DAY.over,
    WX.auto ? Math.max(smooth(0.62, 0.92, WX.cover || 0), 0.95 * smooth(0, 0.35, WX.rain)) : WX.cover || 0,
    0.12,
    dt,
  );
  CLD.vt -= dt;
  if (CLD.vt < 0) {
    CLD.vt = 0.3;
    CLD.want = DAY.over > 0.9 ? 1 : sunVeil();
  }
  CLD.veil = damp(CLD.veil, CLD.want ?? 1, 0.45, dt);
  applyLook(dayLook(DAY.h));
  cloudWeather(dt);
  DAY.envT += dt;
  const c = Math.abs(((DAY.h - DAY.envAt + 36) % 24) - 12),
    dusk = (DAY.h > 17 && DAY.h < 20) || (DAY.h > 4.6 && DAY.h < 7.5);
  if (DAY.envT > 6 && (c > (dusk ? 0.05 : 0.3) || Math.abs(DAY.over - (DAY.envO || 0)) > 0.08 || DAY.envT > 40)) skyEnv();
  scene.environmentIntensity = TODCUR.env;
  /* rain soaks the street as fast as it is heavy: a drizzle needs a minute, a downpour three seconds. Sunshine dries it slowly; an evening street never quite dries */ const day =
      TODCUR.sunI > 2.8 && DAY.over < 0.5,
    r = WX.rain,
    u = GU.uWet;
  if (r > 0.02) u.value += (1 - u.value) * (1 - Math.exp(-r * 0.34 * dt));
  else {
    const w = day ? 0.34 : 0.86;
    u.value = damp(u.value, w, w > u.value ? 0.01 : 0.012, dt);
  }
}
HOOK.save.clock = { get: () => +DAY.h.toFixed(2), set: h => setHour(h) };
{
  let t = 0,
    c = '';
  HOOK.sim.push(dt => {
    if ((t -= dt) > 0) return;
    t = 0.5;
    const s = clockText();
    if (s !== c) {
      c = s;
      const e = document.getElementById('clock');
      if (e) e.textContent = s;
    }
  });
}
