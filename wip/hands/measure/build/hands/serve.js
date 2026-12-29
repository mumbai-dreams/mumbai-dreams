/* serve.js: keeps the loaded game in memory and runs jobs, so that a small question does not cost a whole start.
   node --expose-internals build/hands/serve.js FOLDER [idle seconds]: runs every FOLDER/*.job (a Node module: async ({ B, HQ, need, log }) => ...), writes FOLDER/NAME.out, ends when nothing has come for so long */
const fs = require('fs'), path = require('path');
(async () => {
  const dir = path.resolve(process.argv[2]), idle = +(process.argv[3] || 90) * 1000, src = process.env.SRC || 'src', t0 = Date.now();
  fs.mkdirSync(dir, { recursive: true });
  const B = await require('./bench.js')({ src, q: 2, vehicles: !!process.env.VEHICLES });
  /* the files of this folder are read again for every job */
  const need = f => { const p = require.resolve('./' + f); for (const k of Object.keys(require.cache)) if (k.startsWith(__dirname) && !/bench|serve/.test(k)) delete require.cache[k]; return require(p); };
  const load = () => { B.ev(fs.readFileSync(path.join(__dirname, 'ingame.js'), 'utf8'), 'ingame.js'); };
  load();
  const say = s => fs.appendFileSync(path.join(dir, 'log'), s + '\n');
  say(`ready after ${((Date.now() - t0) / 1000).toFixed(1)} s, cpu ${(process.cpuUsage().user / 1e6).toFixed(1)} s, ${Math.round(process.memoryUsage().rss / 1048576)} MB, left out: ${B.missed.join(' | ')}`);
  let last = Date.now();
  while (Date.now() - last < idle) {
    const L = fs.readdirSync(dir).filter(f => f.endsWith('.job')).sort();
    if (!L.length) { await new Promise(r => setTimeout(r, 300)); continue; }
    const f = path.join(dir, L[0]), out = f.replace(/job$/, 'out'), run = f.replace(/job$/, 'run.js'), lines = [];
    fs.renameSync(f, run);
    const log = (...a) => lines.push(a.map(x => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ')), c0 = process.cpuUsage().user;
    try { delete require.cache[run]; const r = await require(run)({ B, HQ: globalThis.HQ, need, log }); if (r !== undefined) log(r); } catch (e) { log('ERR ' + B.where(e.stack || e).slice(0, 1800)); }
    log(`-- ${((process.cpuUsage().user - c0) / 1e6).toFixed(1)} s of processor, ${Math.round(process.memoryUsage().rss / 1048576)} MB`);
    fs.writeFileSync(out + '.tmp', lines.join('\n') + '\n'); fs.renameSync(out + '.tmp', out); fs.unlinkSync(run);
    if (L[0] === 'end.job') break;
    last = Date.now();
  }
  process.exit(0);
})().catch(e => { console.log('FAIL', String(e.stack || e).slice(0, 2000)); process.exit(1); });
