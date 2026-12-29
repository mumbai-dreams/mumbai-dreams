/* node play.js W H script.js : loads the real game with the loop stopped, then runs steps from the script */
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [, , W, H, script, q] = process.argv;
  const b = await chromium.launch({
    ...(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' }),
    args: [
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
      '--no-sandbox',
      '--autoplay-policy=no-user-gesture-required',
    ],
  });
  const p = await b.newPage({ viewport: { width: +W, height: +H } });
  let errs = 0;
  p.on('console', m => {
    const t = m.text();
    if (!/GPU stall|swiftshader|Automatic fallback/i.test(t) && errs++ < 14) console.log('LOG', t.slice(0, 900));
  });
  p.on('pageerror', e => {
    if (errs++ < 14) console.log('PAGEERR', e.stack.slice(0, 900));
  });
  await p.addInitScript(`window.FORCEQ=${q || 1}`);
  await p.goto('file://' + __dirname + '/play.html' + (process.env.SEED ? '?seed=' + process.env.SEED : ''), {
    timeout: 600000,
    waitUntil: 'commit',
  });
  await p.waitForFunction(() => window.READY || document.getElementById('err')?.classList.contains('on'), null, { timeout: 1500000 });
  const er = await p.evaluate(() => document.getElementById('err').textContent);
  if (er) console.log('ERR', er);
  await p.evaluate(() => {
    window.step = (s, d = 1 / 30) => {
      const rf = renderFrame;
      renderFrame = () => {};
      let n = Math.round(s / d);
      while (n-- > 0) frame(d);
      renderFrame = rf;
    };
  });
  const api = {
    ev: (f, a) => p.evaluate(f, a),
    shot: async (n, hud) => {
      await p.evaluate(() => {
        frame(1 / 60);
        renderer.getContext().finish();
      });
      await p.screenshot({ path: `shots/${n}.png`, timeout: 400000 });
    },
    p,
  };
  await require(script)(api);
  await b.close();
})().catch(e => {
  console.log('FAIL', e.message.slice(0, 1500));
  process.exit(1);
});
