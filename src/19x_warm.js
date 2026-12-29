/* ============================================================
   19x  THE LAST STRETCH OF LOADING: programs for the graphics card, the first pictures, and a clock for every step
        A graphics card needs a program for every kind of surface, and a browser makes it the moment the first one is seen: the first pictures after
        loading stood still for seconds, and new sights in the city gave a jerk. Here all of them are ordered while the poster is still on the screen
        (the browser makes several at once, beside the game); then the mirror picture is looked at and a few real pictures are drawn behind the poster
   ============================================================ */
const WARM = { on: true, log: [], n: 0, late: 0, ms: 0, max: 24000, end: 0, err: '' };
const warmMark = m => {
  WARM.log.push([m, performance.now()]);
};
/* the slowest steps in words, for the small line in the menu: a photo of it says where the time goes */
function warmText() {
  const L = WARM.log;
  if (!WARM.end || L.length < 2) return '';
  const D = L.map((a, i) => [a[0], ((i + 1 < L.length ? L[i + 1][1] : WARM.end) - a[1]) / 1000])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);
  return (
    'loaded in ' +
    (WARM.end / 1000).toFixed(0) +
    ' s (' +
    D.map(d => d[0].toLowerCase() + ' ' + d[1].toFixed(1)).join(', ') +
    '), ' +
    WARM.n +
    '+' +
    WARM.late +
    ' programs'
  );
}
async function warmUp(say) {
  if (CHEAP || !WARM.on || (window.TESTING && !window.WARMTEST)) return;
  const R = renderer,
    P = R.info.programs,
    t0 = performance.now(),
    nap = ms => new Promise(r => setTimeout(r, ms)),
    left = () => {
      let n = 0;
      for (const p of P) if (!p.isReady()) n++;
      return n;
    };
  R.debug.checkShaderErrors = window.FORCEQ !== undefined; /* a player's browser need not wait for the report on every program */
  /* one object of each kind: same surface, same sort of mesh, same columns of numbers */
  const seen = new Set(),
    L = [],
    num = new Map(),
    id = m => {
      let i = num.get(m);
      if (!i) num.set(m, (i = num.size + 1));
      return i;
    };
  scene.traverse(o => {
    if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite) || !o.material || !o.geometry) return;
    const k =
      (Array.isArray(o.material) ? o.material.map(id).join('.') : id(o.material)) +
      (o.isInstancedMesh ? 'i' : o.isSkinnedMesh ? 's' : 'm') +
      Object.keys(o.geometry.attributes).join();
    if (!seen.has(k)) {
      seen.add(k);
      L.push(o);
    }
  });
  R.setRenderTarget(composer.renderTarget1);
  let t = performance.now();
  for (let i = 0; i < L.length; i++) {
    const o = L[i];
    try {
      R.compile({ traverse: f => f(o), traverseVisible() {} }, camera, scene);
    } catch (e) {
      WARM.err = e.message;
    }
    if (performance.now() - t > 14) {
      say((0.3 * i) / L.length);
      await nap(0);
      R.setRenderTarget(composer.renderTarget1);
      t = performance.now();
    }
  }
  R.setRenderTarget(null);
  while (performance.now() - t0 < WARM.max) {
    const n = left();
    say(0.3 + 0.4 * (1 - n / Math.max(1, P.length)));
    if (!n) break;
    await nap(40);
  }
  /* the light around the player: all six sides at once, then give the check time to answer (05b) */
  try {
    for (let k = 0; k < 3 && PROBE.rt && !PROBE.on && !PROBE.off; k++) {
      cullCity(PL.x, PL.z);
      probeStep(PL.x, PL.y + 1.35, PL.z, true);
      say(0.74 + k * 0.03);
      await nap(120);
    }
  } catch (e) {
    WARM.err = e.message;
  }
  /* real pictures: everything that only shows itself while drawing (shadows, glow, films over the lens, the pictures on the card) */
  for (let k = 0; k < 4; k++) {
    try {
      frame(1 / 60);
    } catch (e) {
      WARM.err = e.message;
    }
    say(0.84 + k * 0.04);
    await nap(k < 2 ? 60 : 16);
  }
  WARM.n = P.length;
  WARM.ms = performance.now() - t0;
  HOOK.draw.push(() => {
    if (P.length > WARM.n + WARM.late) WARM.late = P.length - WARM.n;
  });
}
if (typeof WORDS_ !== 'undefined')
  Object.assign(WORDS_, {
    'Switching on the lights': ['बत्तियाँ जल रही हैं', 'दिवे लागतायत'],
    'Bringing in the city': ['शहर आ रहा है', 'शहर येतंय'],
  });
