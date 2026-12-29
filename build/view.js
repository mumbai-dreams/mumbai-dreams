/* node view.js page.html W H name:px,py,pz,tx,ty,tz,fov,tod ... */
const { chromium } = require('playwright');
(async () => {
  const [, , page, W, H, ...views] = process.argv;
  const b = await chromium.launch({
    ...(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' }),
    args: [
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
      '--no-sandbox',
      '--disable-background-networking',
    ],
  });
  const p = await b.newPage({ viewport: { width: +W, height: +H } });
  p.on('console', m => {
    const t = m.text();
    if (!/GPU stall|swiftshader/i.test(t)) console.log('LOG', t.slice(0, 1500));
  });
  p.on('pageerror', e => console.log('PAGEERR', e.stack.slice(0, 900)));
  await p.goto('file://' + page);
  await p.waitForFunction(() => document.title.startsWith('ok') || document.title.startsWith('ERR'), null, { timeout: 180000 });
  console.log((await p.title()).slice(0, 900), JSON.stringify(await p.evaluate(() => window.T)));
  for (const v of views) {
    const ci = v.indexOf(':'),
      n = v.slice(0, ci),
      a = v.slice(ci + 1);
    const t = Date.now();
    const r = await p.evaluate(a => {
      const r = a[0] === '!' ? eval(a.slice(1)) : shot(...a.split(',').map(x => (x === '' ? undefined : +x)));
      const u = document.getElementById('c').toDataURL('image/jpeg', 0.9);
      return [r, u];
    }, a);
    require('fs').writeFileSync(`shots/${n}.jpg`, Buffer.from(r[1].split(',')[1], 'base64'));
    console.log(n, JSON.stringify(r[0]), Date.now() - t, 'ms');
  }
  await b.close();
})().catch(e => {
  console.log('FAIL', e.message.slice(0, 600));
  process.exit(1);
});
