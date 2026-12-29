/* wheels.js: what the hands of drivers and riders are really on, taken out of the vehicle models once: steering wheels (in their own frame: x left, y to the top spoke, with their slope), handlebars and crossbars (in the frame of the vehicle).
   heavy.sh 700 node --expose-internals --max-old-space-size=560 build/hands/wheels.js [src=src] writes build/hands/wheels.json (bench.js reads it; make it again when a vehicle changes) */
const fs = require('fs'), path = require('path');
(async () => {
  const A = Object.fromEntries(process.argv.slice(2).map(a => a.split('=')));
  const B = await require('./bench.js')({ src: A.src || 'src', vehicles: true, people: false });
  const R = B.ev(`(() => {
    const out = {};
    for (const k in VEH) {
      const S = VEH[k]; if (!S.whl || S.craft) continue;
      const t = VR.types[k] || VR.types[S.like], C = CABIN.sw[k], [wx, wy, wz, r] = S.whl, P = [], I = [], ids = new Map(); if (!t && !C) { out[k] = { none: 1 }; continue; }
      const g = C ? C.m.geometry : t.near && t.near.body && t.near.body.m.geometry; if (!g || !g.index) { out[k] = { none: 2 }; continue; }
      const q = g.attributes.position.array, ix = g.index.array, at = v => [q[v * 3], q[v * 3 + 1], q[v * 3 + 2]];
      for (let i = 0; i < ix.length; i += 3) {
        const c = [at(ix[i]), at(ix[i + 1]), at(ix[i + 2])];
        if (!C && !c.some(p => Math.abs(p[0] - wx) < r + 0.2 && Math.abs(p[1] - wy) < 0.2 && Math.abs(p[2] - wz) < 0.26)) continue;
        c.forEach((p, j) => { const v = ix[i + j]; let n = ids.get(v); if (n === undefined) { ids.set(v, (n = ids.size)); P.push(...p.map(x => +x.toFixed(4))); } I.push(n); });
      }
      out[k] = { tau: C ? +C.tau.toFixed(3) : undefined, r, c: [wx, wy, wz], pose: S.pose || '', p: P, ix: I };
    }
    return JSON.stringify(out);
  })()`);
  const D = JSON.parse(R); fs.writeFileSync(path.join(__dirname, 'wheels.json'), R);
  for (const k in D) console.log(k.padEnd(12), D[k].none ? 'no model ' + D[k].none : `${D[k].pose} slope ${D[k].tau ?? '-'} radius ${D[k].r} triangles ${D[k].ix.length / 3}`);
  console.log(Math.round(R.length / 1024) + ' KB, ' + Math.round(process.memoryUsage().rss / 1048576) + ' MB, left out: ' + B.missed.join(' | ').slice(0, 600));
  process.exit(0);
})().catch(e => { console.log('FAIL', String(e.stack || e).slice(0, 1500)); process.exit(1); });
