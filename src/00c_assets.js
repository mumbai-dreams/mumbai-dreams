/* ============================================================
   00c  BIG DATA: people, vehicles, animals and every other package of build/pack/ are inside the page in the one-file build
        and files beside it (assets/NAME.json) in the split build, where the head of the page starts to fetch them at once.
        await asset('name') gives the text, await assetBytes('name') the bytes of a package that holds base64. asset.has('name') says whether it exists
   ============================================================ */
const PACKS = window.PACKS || {}; /* name -> { u: address, n: bytes }, written by the build */
const asset = async id => {
  if (window.ASSETS && window.ASSETS[id] !== undefined && window.ASSETS[id] !== null) {
    const t = window.ASSETS[id];
    window.ASSETS[id] = null;
    return t;
  }
  const e = document.getElementById('a:' + id);
  if (e) {
    const t = e.textContent;
    e.remove();
    return t;
  }
  if (window.GRAB && PACKS[id]) return window.GRAB(id);
  throw new Error('no package called ' + id);
};
asset.has = id => !!((window.ASSETS && window.ASSETS[id]) || PACKS[id] || document.getElementById('a:' + id));
const assetBytes = async id => {
  const s = atob(await asset(id)),
    u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  return u;
};
/* the three packages every start needs, before anything reads them. say(0..1) moves the bar with the bytes that have arrived */
async function assetsIn(say) {
  if (!window.GRAB) return;
  const need = ['pdata', 'veh-data', 'an-data'].filter(id => PACKS[id]);
  if (!need.length) return;
  window.ASSETS = window.ASSETS || {};
  let on = true;
  (async () => {
    while (on) {
      let a = 0,
        n = 0;
      for (const id of need) {
        a += window.GRABBED[id] || 0;
        n += PACKS[id].n;
      }
      say(Math.min(1, a / n));
      await new Promise(r => setTimeout(r, 120));
    }
  })();
  try {
    await Promise.all(
      need.map(async id => {
        window.ASSETS[id] = await window.GRAB(id);
      }),
    );
  } catch (e) {
    throw new Error('Part of the game did not arrive. Please check the connection and reload the page.');
  } finally {
    on = false;
  }
  say(1);
}
