/* ============================================================
   19y  WHEN THE GRAPHICS CARD GIVES UP: the browser takes the picture away when the card runs out of memory or its driver restarts.
        Half of the city would come back black (people first). So: save, go one step lower, start again by itself. Also a line in the pause
        menu that says which card, size and setting are in use
   ============================================================ */
function graphicsLost() {
  if (graphicsLost.on) return;
  graphicsLost.on = 1;
  const K = 'mumbai-dreams.gl';
  let was = null;
  try {
    was = JSON.parse(localStorage.getItem(K));
  } catch (e) {}
  const soon = was && Date.now() - was.t < 90000,
    q = Math.max(0, Q.level - 1);
  try {
    if (GAME.on) saveGame();
  } catch (e) {}
  try {
    localStorage.setItem(K, JSON.stringify({ t: Date.now(), q: Q.level, n: (was ? was.n || 0 : 0) + 1 }));
    localStorage.setItem('kaali-peeli.q', q);
  } catch (e) {}
  if (window.TESTING || (soon && !Q.level)) {
    showError('The graphics card stopped twice. Close other games and tabs, then reload the page. Your progress is saved.');
    return;
  }
  showError('The graphics card ran out of memory. Starting again with ' + Q.names[q] + ' graphics, your progress is saved …');
  setTimeout(() => {
    try {
      location.reload();
    } catch (e) {
      showError('Please reload the page. Your progress is saved.');
    }
  }, 1800);
}
HOOK.load.push(async () => {
  let card = '';
  try {
    const gl = renderer.getContext(),
      x = gl.getExtension && gl.getExtension('WEBGL_debug_renderer_info');
    card = String(x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER) || '');
    const m = /ANGLE \([^,]*, ([^,]*?)( Direct3D| \(0x|,|\)| OpenGL| Metal)/.exec(card);
    if (m) card = m[1];
    card = card.replace(/^ANGLE Metal Renderer: /, '').slice(0, 48);
  } catch (e) {}
  const row = $('pmore');
  if (!row || !row.parentNode || !document.createElement) return;
  const d = document.createElement('div');
  d.id = 'gpuline';
  d.style.cssText = 'margin-top:8px;font-size:12.5px;opacity:.62;letter-spacing:.02em';
  row.parentNode.insertBefore(d, row.nextSibling);
  const say = () => {
    const c = $('c');
    d.textContent = [
      card,
      c.width + '×' + c.height,
      Q.names[Q.level],
      UI.fps ? Math.round(UI.fps) + ' fps' : '',
      PROBE.note || '',
      warmText(),
    ]
      .filter(Boolean)
      .join('  ·  ');
  };
  const pg = pauseGame;
  pauseGame = function (v) {
    pg(v);
    if (GAME.paused) say();
  };
});
