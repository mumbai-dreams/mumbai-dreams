/* bench.js: the whole game script in plain Node with the real skeletons, movements and bodies of its people, but without a page, pictures, houses or sound.
   const B = await require('./bench.js')({ src: 'src', q: 2, seed: 7 });  B.ev('js text') runs inside the game, B.missed = start-up jobs that need a page and were left out.
   gl: [width, height] = draw for real, with the software OpenGL of build/gl/glx.js (sheet.js uses it).
   src = folder with the game's files (another folder = another version of the game). About 5 s to load, 300 to 400 MB */
const fs = require('fs'), vm = require('vm'), path = require('path'), g = globalThis;
const ROOT = path.join(__dirname, '..', '..');

/* ---------- a page that answers every question with itself ---------- */
const NONE = new Set(['firstChild', 'lastChild', 'nextSibling', 'previousSibling', 'parentNode', 'parentElement', 'firstElementChild', 'nextElementSibling']);
const kids = () => new Proxy([], { get: (t, k) => (typeof k === 'string' && /^\d+$/.test(k) ? any() : t[k]) });
const OWN = new Set(['length', 'name', 'prototype', 'arguments', 'caller', 'toString']);
const any = () =>
  new Proxy(function () {}, {
    get(t, k) {
      if (NONE.has(k)) return null;
      if (k === 'children' || k === 'childNodes') return kids();
      if (k === 'querySelectorAll') return () => [];
      if (k === 'nextNode' || k === 'closest') return () => null;
      if (k in t && !OWN.has(k)) return t[k];
      if (k === Symbol.toPrimitive) return () => 0;
      if (k === 'length') return 0;
      if (k === 'then') return undefined;
      if (k === Symbol.iterator) return function* () {};
      return any();
    },
    set(t, k, v) {
      if (k !== 'length' && k !== 'name') t[k] = v;
      return true;
    },
    apply: () => any(),
    construct: () => any(),
  });

/* no picture: a renderer that says yes to everything */
const FAKE = `renderer = { domElement: { height: 720, width: 1280, style: {} }, capabilities: { maxTextureSize: 8192, isWebGL2: true, getMaxAnisotropy: () => 1 }, getContext: () => ({}), initTexture() {}, properties: { get: () => ({}) }, info: { render: {}, memory: {} }, shadowMap: {}, getRenderTarget: () => null, setRenderTarget() {}, render() {}, clear() {} };`;
/* a real picture: the game's engine, sky and light, plain colours instead of the photographs of cloth and skin; the hero brings his own (build/pack/hero.json) */
const STAGE = ([w, h]) => `Q.ao = 0; Q.reflect = 0; initEngine(GLX.canvas); renderer.setPixelRatio(1); renderer.setSize(${w}, ${h}, false); vpW = ${w}; vpH = ${h};
    makeStuff = () => { const N = Object.keys(ST).length, S = 16, d = new Uint8Array(S * S * 4 * N), M = { wood: [150, 110, 70], cane: [170, 130, 80], jute: [165, 135, 95], card: [180, 150, 110], news: [190, 185, 170], leather: [200, 200, 200], marigold: [230, 120, 20], jasmine: [235, 235, 215], hair: [40, 34, 30], bamboo: [190, 155, 95] }; for (const [n, l] of Object.entries(ST)) { const c = l < INKS ? [232, 0, 0] : M[n] || [236, 236, 236]; for (let i = 0; i < S * S; i++) d.set([...c, 255], (l * S * S + i) * 4); } const t = new THREE.DataArrayTexture(d, S, S, N); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return t; };
    { let nth = 0; texStack = async (l, s, srgb) => { const c = [[205, 160, 130, 255], [128, 128, 255, 255], [0, 0, 255, 255], [120, 100, 80, 255], [205, 160, 130, 255], [128, 128, 255, 255], [0, 0, 255, 255]][nth++] || [128, 128, 128, 255], n = Math.max(1, l.length), d = new Uint8Array(16 * n * 4); for (let i = 0; i < 16 * n; i++) d.set(c, i * 4); const t = new THREE.DataArrayTexture(d, 4, 4, n); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.needsUpdate = true; return t; }; flatTex = async () => new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); }
    GU.uNoise.value = makeNoise(); TEX.black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); TEX.black.needsUpdate = true; GU.uReflect.value = TEX.black; try { proSetup(); } catch (e) { console.log('light: ' + e.message); } try { scene.add(makeSky()); } catch (e) { console.log('sky: ' + e.message); }`;

/* people.json without its photographs: everything a pose needs. Made once from build/people.json, again when that file is newer */
function geometry() {
  const from = path.join(ROOT, 'build/people.json'), to = path.join(__dirname, 'people_geo.json');
  if (!fs.existsSync(to) || (fs.existsSync(from) && fs.statSync(from).mtimeMs > fs.statSync(to).mtimeMs)) {
    const d = JSON.parse(fs.readFileSync(from, 'utf8'));
    for (const k in d.img) d.img[k] = Array.isArray(d.img[k]) ? d.img[k].map(() => '') : '';
    fs.writeFileSync(to, JSON.stringify(d));
  }
  return fs.readFileSync(to, 'utf8');
}

module.exports = async function (O = {}) {
  const src = O.src || process.env.SRC || 'src', dir = path.isAbsolute(src) ? src : path.join(ROOT, src);
  const store = new Map(), missed = [];
  g.window = g; g.self = g; g.FORCEQ = O.q ?? 2; g.TESTING = 1; g.STOP = 1;
  const gl = O.gl ? require('../gl/glx.js')(O.gl[0], O.gl[1]) : null;
  if (gl) { const f = gl.texStorage2D; gl.texStorage2D = (t, l, ...r) => f(t, Math.floor(l), ...r); g.GLX = gl; g.createImageBitmap = async (b, o = {}) => { const u = Buffer.from(await b.arrayBuffer()), w = o.resizeWidth || 1024, h = o.resizeHeight || 1024, d = gl.decode(u, w, h); return { data: new Uint8Array(d.buffer, d.byteOffset, d.length), width: w, height: h, close() {} }; }; }
  {
    const D = any(), pen = c => new Proxy({}, { get: (t, k) => (k === 'canvas' ? c : k === 'createImageData' || k === 'getImageData' ? (...a) => { const w = a[a.length > 2 ? 2 : 0] | 0, h = a[a.length > 2 ? 3 : 1] | 0; return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4).fill(200) }; } : k === 'measureText' ? () => ({ width: 40 }) : k in t ? t[k] : () => ({ addColorStop() {} })), set: (t, k, v) => { t[k] = v; return true; } });
    const make = (...a) => { if (a[a.length - 1] !== 'canvas' || !gl) return D.createElement(...a); const c = { width: 300, height: 150, style: {}, addEventListener() {}, removeEventListener() {} }; c.getContext = () => c._x || (c._x = pen(c)); return c; };
    g.document = new Proxy({}, { get: (t, k) => (k === 'getElementById' ? id => (/^a:/.test(id) ? null : any()) : k === 'createElement' || k === 'createElementNS' ? make : D[k]), set: () => true });
  }
  g.location = { search: '?seed=' + (O.seed || 7), href: 'file:///x' };
  const put = (k, v) => Object.defineProperty(g, k, { configurable: true, writable: true, value: v });
  put('localStorage', { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) });
  put('navigator', { getGamepads: () => [], userAgent: 'node' });
  for (const k of ['MutationObserver', 'ResizeObserver', 'IntersectionObserver'])
    g[k] = g[k] || class { observe() {} unobserve() {} disconnect() {} takeRecords() { return []; } };
  g.addEventListener = g.removeEventListener = () => {};
  g.matchMedia = () => ({ matches: false, addEventListener() {} });
  g.requestAnimationFrame = () => 0;
  g.Image = any(); g.Path2D = any(); g.AudioContext = undefined;
  g.FontFace = class { load() { return Promise.resolve(this); } };
  g.innerWidth = 1280; g.innerHeight = 720; g.devicePixelRatio = 1;

  const rd = f => fs.readFileSync(path.isAbsolute(f) ? f : path.join(ROOT, f), 'utf8'), at = [];
  /* a place in the joined script as file and line */
  const where = st =>
    String(st || '').replace(/game\.js:(\d+):(\d+)/g, (m, l, c) => {
      let b = at[0];
      for (const q of at) if (q[0] <= +l) b = q;
      return b[1] + ':' + (+l - b[0] + 1) + ':' + c;
    });
  const run = (s, n) => vm.runInThisContext(s, { filename: n });
  const ev = (s, n = 'ev.js') => {
    try { return run(s, n); } catch (e) { e.message = where(e.stack).slice(0, 900); throw e; }
  };

  run(rd('build/three.bundle.js'), 'three.js');
  const V = JSON.parse(rd('build/veh.json'));
  if (!O.vehicles) V.bin = '';
  g.ASSETS = { 'veh-data': JSON.stringify(V), 'an-data': '{}', pdata: '{}' };
  for (const k of O.packs || ['motion']) for (const x of ['.json', '.txt']) { const f = path.join(ROOT, 'build/pack', k + x); if (fs.existsSync(f)) g.ASSETS[k] = fs.readFileSync(f, 'utf8'); }
  /* wheels and handlebars, if wheels.js has taken them out of the vehicles */ { const f = path.join(__dirname, 'wheels.json'); g.__wheels = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; }
  run('const MAPDATA=' + rd('map/data.json') + ';', 'data.js');
  run(rd(path.join(dir, 'config.js')), 'config.js');
  const files = fs.readdirSync(dir).filter(f => /^[0-9][0-9].*_.*\.js$/.test(f)).sort(), parts = [];
  let ln = 1;
  for (const f of files) {
    let t = rd(path.join(dir, f));
    if (f.startsWith('20_main')) t = t.replace(/\nboot\(\)\.catch[\s\S]*$/, '\n');
    if (f > '00_core.js') t += `\n;(globalThis.__jobs=globalThis.__jobs||[]).push([${JSON.stringify(f)},HOOK.load.length,HOOK.draw.length]);`;
    at.push([ln, f]);
    parts.push(t);
    ln += t.split('\n').length;
  }
  try { run(parts.join('\n'), 'game.js'); } catch (e) { throw new Error('the game script does not load: ' + where(e.stack).slice(0, 900)); }
  g.__any = any; g.__missed = missed; g.__where = where;

  /* a flat world: ground at zero, nobody about, no picture */
  ev(`Q.level = window.FORCEQ; Object.assign(Q, PRESET[Q.level]);
    camera = new THREE.PerspectiveCamera(58, 16 / 9, 0.12, 5200); scene = new THREE.Scene();
    /* the start-up jobs come after the engine */
    vehHead(); vehSpecs();
    { const e = (BR.e = MAP.edges.find(q => q.cls === 6)); BR.L = e.len; const n = Math.ceil(e.len / 10), P = [];
      for (let i = 0; i <= n; i++) { const s = Math.min(e.len, i * 10), a = edgeAt(e, s, {}); P.push({ s, x: a.x, z: a.z, y: bridgeY(s), dx: a.dx, dz: a.dz }); } BR.P = P; }
    indexBridge(); findJunctions();
    groundAt = () => 0;
    ${gl ? STAGE(O.gl) : FAKE}
    for (const k in SND) if (typeof SND[k] === 'function') SND[k] = () => ({});
    ${gl ? '' : "setHour = h => { DAY.h = ((h % 24) + 24) % 24; }; if (typeof applyLook === 'function') applyLook = () => {};"}
    UI.el = new Proxy({}, { get: (t, k) => t[k] || (t[k] = __any()) }); UI.mc = __any();
    for (const k of ['banner', 'toast', 'say', 'hint', 'weapon', 'obj']) UI[k] = () => {};
    for (const k of ['kit', 'kit2', 'sign', 'leaf', 'fac', 'road', 'paint', 'ground', 'deck', 'galv', 'metal', 'veh', 'vsign', 'glass']) MAT[k] = MAT[k] || new THREE.MeshBasicMaterial();
    if (typeof vehTop !== 'undefined' && ${!O.vehicles}) { vehTop = v => v.S.h * 0.62; vehMap = t => ({ nx: 1, nz: 1, h: [VEH[t].h * 0.62], hw: VEH[t].hw, hl: VEH[t].hl }); }
    GAME.on = true; DAY.run = false; WX.auto = false; WX.rain = WX.target = 0;`, 'boot.js');

  /* the start-up jobs of the files, in their order; those that need a page or a picture fail and are listed */
  if (O.jobs !== false) {
    g.__skip = new RegExp(O.skip || '^(03|09|10|11|12|14c|14k_w|16i|16k|17|18c|18lc|18ld|19t|19p|19m|19q|19s|19y|19x|20)');
    await ev(`(async () => { let a = 0; for (const [f, b] of __jobs) { if (!__skip.test(f)) for (let i = a; i < b; i++) try { const r = HOOK.load[i](); if (r && r.then) await Promise.race([r, new Promise(k => setTimeout(k, 400))]); } catch (e) { __missed.push(f + ': ' + String(e.message).slice(0, 90)); } a = b; } })()`, 'jobs.js');
  }
  /* people: real bones, movements and shapes; no photographs */
  if (O.people !== false) {
    g.ASSETS.pdata = geometry();
    await ev(`${gl ? '' : `texStack = async () => new THREE.Texture(); flatTex = async () => new THREE.Texture(); makeStuff = () => new THREE.Texture();
      humanMat = () => new THREE.MeshBasicMaterial(); humanDepth = () => new THREE.MeshBasicMaterial(); putRows = () => {};`}
      { const gm = getMove; getMove = () => null; window.__bakes = () => { getMove = gm; }; }
      ${gl ? '' : '{ const rt = rowTex; rowTex = (w, h, half) => (half ? { image: { data: null } } : rt(w, h, half)); }'}
      loadHumans(() => {})`, 'people.js');
    ev('__bakes()');
    g.ASSETS.pdata = null;
    ev(`VR.blob = VR.blob || { n: 0, max: 0 }; ${gl ? '' : 'HUM.kt = { image: { data: null } };'} makeFists(); PL.person = newPerson(RNG(5), 'cabbie', 0, 0, 0, 0); PL.person.id = 0; PL.person.o = HERO; PL.on = null; PL.dead = false; PL.hp = PL.st = 100;`, 'hero.js');
  }
  return { ev, run, where, missed, files, dir, gl };
};

if (require.main === module)
  (async () => {
    const t0 = Date.now(), B = await module.exports({});
    console.log('ready after ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s, ' + Math.round(process.memoryUsage().rss / 1048576) + ' MB, people ' + B.ev('HUM.ready') + ', left out ' + B.missed.length + ': ' + B.missed.join(' | ').slice(0, 3000));
    process.exit(0);
  })().catch(e => { console.log('FAIL', String(e.message).slice(0, 1500)); process.exit(1); });
