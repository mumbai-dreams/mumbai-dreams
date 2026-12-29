/* ============================================================
   00a  TUNING, CHANCE AND CHECKS: config values read live, one seeded random stream, address options
   ============================================================ */
const PARAMS = new URLSearchParams(location.search),
  tune = new Proxy({}, { get: (_, k) => CONFIG[k].value });
const CHEAP = PARAMS.get('render') === 'cheap',
  MANUAL = PARAMS.get('manual') === '1',
  STEP = 1 / 60;
const gclock = window.GAME_CLOCK || { now: () => performance.now() / 1000 };
/* mulberry32. rng() decides anything that changes play; fxr() is for sparks, sound and looks, so they never disturb a replay */
const stream = s => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), s | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const SEED = Number(PARAMS.get('seed')) || CONFIG.seed || (Date.now() % 1e9) + 1;
let rng = stream(SEED),
  fxr = stream(SEED ^ 0x5bd1e995);
const EVENTS = [];
const loopEv = step => {
  if (EVENTS.length < 400) EVENTS.push({ kind: 'loop', step });
};
/* assets sit in <script> data blocks in the one-file build and in assets/*.js in the project */
const assetText = id => {
  if (window.ASSETS && window.ASSETS[id]) {
    const t = window.ASSETS[id];
    window.ASSETS[id] = null;
    return t;
  }
  const e = document.getElementById(id),
    t = e.textContent;
  e.remove();
  return t;
};
/* a check plays the game as soon as the page has loaded, so hold the load event until the city is ready */
let loadHold = null;
if (window.GAME_CLOCK || MANUAL) {
  loadHold = document.createElement('iframe');
  loadHold.style.display = 'none';
  document.body.appendChild(loadHold);
  loadHold.contentDocument.open();
  loadHold.contentDocument.write('<p>');
}
const releaseLoad = () => {
  if (loadHold) {
    loadHold.contentDocument.close();
    loadHold = null;
  }
};
