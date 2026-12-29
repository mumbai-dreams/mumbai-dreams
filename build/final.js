/* the last check before a release: node build/final.js <page.html | folder of the split build>. Loads the real page as a player's browser does, takes pictures while loading, starts a game, walks. Must end with "errors 0 network 0" */
const { chromium } = require('playwright'),
  fs = require('fs'),
  path = require('path'),
  http = require('http');
(async () => {
  const A = path.resolve(process.argv[2]),
    dir = fs.statSync(A).isDirectory();
  let url = 'file://' + A,
    srv = null,
    org = 'file:';
  if (dir) {
    srv = http.createServer((q, r) => {
      const f = path.join(A, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
      if (!f.startsWith(A) || !fs.existsSync(f)) {
        r.writeHead(404);
        return r.end();
      }
      r.writeHead(200, {
        'content-type': f.endsWith('.html')
          ? 'text/html; charset=utf-8'
          : f.endsWith('.json')
            ? 'application/json'
            : 'application/octet-stream',
      });
      fs.createReadStream(f).pipe(r);
    });
    await new Promise(r => srv.listen(0, '127.0.0.1', r));
    org = 'http://127.0.0.1:' + srv.address().port;
    url = org + '/';
  }
  const [W, H] = (process.env.SIZE || '960x540').split('x').map(Number),
    S = 'shots/',
    b = await chromium.launch({
      ...(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' }),
      args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'],
    }),
    p = await b.newPage({ viewport: { width: W, height: H } });
  let e = 0;
  const net = [],
    own = [];
  p.on('request', r => {
    const u = r.url();
    if (/^(data|blob):/.test(u)) return;
    if (u.startsWith(org)) own.push(u);
    else net.push(u);
  });
  p.on('console', m => {
    if (m.type() === 'error' || m.type() === 'warning') {
      const t = m.text();
      if (!/GPU stall|swiftshader|fallback|favicon/i.test(t) && !/favicon/.test(m.location().url || '')) {
        console.log('LOG', t.slice(0, 300));
        e++;
      }
    }
  });
  p.on('pageerror', x => {
    console.log('ERR', x.message);
    e++;
  });
  const t = Date.now(),
    sec = () => ((Date.now() - t) / 1000).toFixed(0);
  await p.addInitScript('window.FORCEQ=' + (process.env.QL || 0));
  await p.goto(url, { waitUntil: 'commit' });
  let done = false;
  const cdp = await p.context().newCDPSession(p);
  await cdp.send('Performance.enable');
  (async () => {
    let was = '';
    while (!done) {
      await new Promise(r => setTimeout(r, 4000));
      try {
        const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value])),
          t = await Promise.race([
            p.evaluate(() => document.getElementById('lmsg').textContent).catch(() => '?'),
            new Promise(r => setTimeout(() => r(''), 3000)),
          ]);
        if (t && t !== was) {
          was = t;
          console.log(sec() + 's', t, 'heap', ((m.JSHeapUsedSize / 1e6) | 0) + ' MB');
        }
      } catch (x) {}
    }
  })();
  p.on('crash', () => console.log('CRASH at', sec() + 's'));
  const ready = p
    .waitForFunction(() => window.READY, null, { timeout: 900000 })
    .then(() => {
      done = true;
    });
  for (const at of (process.env.LOADS || '').split(',').filter(Boolean).map(Number)) {
    while (!done && (Date.now() - t) / 1000 < at) await new Promise(r => setTimeout(r, 200));
    if (done) break;
    try {
      await p.screenshot({ path: S + 'load_' + at + '.png', timeout: 90000 });
      console.log('picture of the loading at', sec() + 's');
    } catch (x) {
      console.log('no picture at', at);
    }
  }
  await ready;
  console.log('ready', sec() + 's');
  if (await p.evaluate(() => typeof WARM !== 'undefined')) {
    console.log(
      'warm',
      await p.evaluate(() =>
        JSON.stringify({
          text: warmText(),
          ms: WARM.ms | 0,
          err: WARM.err,
          mirror: !!PROBE.on,
          steps: WARM.log.map(a => [a[0], a[1] | 0]),
        }),
      ),
    );
    await p.evaluate(() => {
      window.PROG0_ = new Set(renderer.info.programs.map(q => q.cacheKey));
    });
  }
  await p.waitForTimeout(3000);
  await p.screenshot({ path: S + 'fin0.png', timeout: 240000 });
  if (process.env.MENU) await require('./tour_menu.js')(p, S);
  if (process.env.OPEN) await require('./tour9.js')(p, S);
  else await p.evaluate(() => document.getElementById('start').click());
  await p.waitForTimeout(6000);
  await p.keyboard.down('w');
  await p.waitForTimeout(2500);
  await p.keyboard.up('w');
  await p.screenshot({ path: S + 'fin1.png', timeout: 240000 });
  console.log(
    'state',
    await p.evaluate(() =>
      JSON.stringify({
        on: GAME.on,
        paused: GAME.paused,
        x: PL.x | 0,
        z: PL.z | 0,
        q: Q.level,
        scale: +Q.scale.toFixed(2),
        mis: !!GAME.active,
        sel: UI.ot,
      }),
    ),
    'errors',
    e,
    'network',
    net.length,
    'own files',
    own.length,
  );
  if (await p.evaluate(() => typeof WARM !== 'undefined'))
    console.log(
      'programs made after loading',
      await p.evaluate(() =>
        JSON.stringify(
          renderer.info.programs.filter(q => !PROG0_.has(q.cacheKey)).map(q => q.name + ' ' + (q.cacheKey || '').slice(0, 40)),
        ),
      ),
    );
  if (process.env.TOUR) {
    const e0 = e;
    await require('./' + (process.env.TOUR === '1' ? 'tour' : process.env.TOUR) + '.js')(p, S);
    console.log('errors in the tour', e - e0);
  }
  await b.close();
  if (srv) srv.close();
})().catch(x => {
  console.log('FAIL', String(x.message).slice(0, 600));
  process.exit(1);
});
