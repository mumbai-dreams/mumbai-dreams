/* ============================================================
   19z  INSIDE CLAUDE.AI: share, comment and "install as an app" in the pause menu. In the plain HTML file nothing of this shows
   ============================================================ */
{
  const row = document.getElementById('pmore'),
    cl = window.claude;
  if (row && cl && cl.use) {
    const st = document.createElement('style');
    st.textContent =
      '#pmore claude-share,#pmore claude-comment{--claude-color:#fff3d6;--claude-background:#14110d;--claude-radius:4px;--claude-height:40px;--claude-font-family:"Baloo 2",sans-serif}#pmore .app{font:700 15px/1 "Baloo 2",sans-serif;background:#14110d;color:#fff3d6;border:2px solid #f5b400;border-radius:4px;height:40px;padding:0 14px;cursor:pointer}';
    document.head.appendChild(st);
    row.appendChild(document.createElement('claude-share'));
    row.appendChild(document.createElement('claude-comment'));
    /* a window and an icon of its own on this computer */ const b = document.createElement('button');
    b.className = 'app';
    b.type = 'button';
    b.hidden = true;
    row.appendChild(b);
    let desk = null,
      asked = false;
    const offer = s => {
      if (s === 'opened' || s === 'cancelled') return;
      const open = s === 'installed' && desk.install.open;
      b.hidden = !(open || s === 'available');
      b.textContent = open ? 'Open the app' : 'Install on this computer';
      b.onclick = () => desk.install[open ? 'open' : 'request']().then(offer, () => {});
    };
    const ask = async () => {
      if (asked) return;
      asked = true;
      try {
        desk = await cl.use('desktop');
        if (!desk) return;
        if (desk.install) offer(await desk.install.state());
        if (desk.app && desk.app.dock) desk.app.dock.setIcon(appIcon()).catch(() => {});
      } catch (e) {}
    };
    {
      const pg = pauseGame;
      pauseGame = function (v) {
        pg(v);
        if (GAME.paused) ask();
      };
    }
    setTimeout(ask, 20000);
  }
}
/* the game's own icon: a black cab with a yellow roof before the evening sky */
function appIcon() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d'),
    s = g.createLinearGradient(0, 0, 0, 256);
  s.addColorStop(0, '#1d2350');
  s.addColorStop(0.55, '#d9683a');
  s.addColorStop(0.75, '#f7b54a');
  g.fillStyle = s;
  g.beginPath();
  g.roundRect(0, 0, 256, 256, 56);
  g.fill();
  g.save();
  g.clip();
  g.fillStyle = '#ffe6a8';
  g.beginPath();
  g.arc(186, 118, 26, 0, 7);
  g.fill();
  g.fillStyle = '#17130f';
  g.fillRect(0, 196, 256, 60);
  g.fillStyle = '#f5b400';
  for (let i = 0; i < 6; i++) g.fillRect(12 + i * 44, 224, 24, 6);
  g.fillStyle = '#f5b400';
  g.beginPath();
  g.moveTo(70, 132);
  g.lineTo(92, 92);
  g.quadraticCurveTo(128, 82, 164, 92);
  g.lineTo(186, 132);
  g.closePath();
  g.fill();
  g.fillStyle = '#24303c';
  g.beginPath();
  g.moveTo(84, 130);
  g.lineTo(100, 101);
  g.quadraticCurveTo(128, 95, 156, 101);
  g.lineTo(172, 130);
  g.closePath();
  g.fill();
  g.fillStyle = '#0d0c0b';
  g.beginPath();
  g.roundRect(48, 128, 160, 62, 20);
  g.fill();
  g.fillRect(62, 180, 28, 26);
  g.fillRect(166, 180, 28, 26);
  g.fillStyle = '#e9edf0';
  g.beginPath();
  g.roundRect(96, 146, 64, 22, 6);
  g.fill();
  g.fillStyle = '#fff6d0';
  for (const x of [72, 184]) {
    g.beginPath();
    g.arc(x, 157, 12, 0, 7);
    g.fill();
  }
  g.fillStyle = '#ffd23c';
  g.fillRect(108, 172, 40, 11);
  g.beginPath();
  g.roundRect(112, 72, 32, 14, 4);
  g.fill();
  g.restore();
  return c.toDataURL('image/png');
}
