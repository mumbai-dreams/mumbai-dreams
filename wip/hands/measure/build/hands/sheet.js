/* sheet.js: pictures of interactions as the game draws them, without a browser: from the front, from the side, close to the hand. Two folders of source = two rows, before and after.
   heavy.sh 1300 node --expose-internals --max-old-space-size=520 build/hands/sheet.js src=src out=shots/x.png only='pose:print+photo;pose:strap' [body=hero] [at=1.6] [views=front,side,hand] [size=520,640] [hour=16]
   node build/hands/sheet.js join=before.png,after.png out=both.png names=before,after     puts rows of the same size under each other (small, no booking)
   at = seconds after the interaction begins (or -N = picture number N of a run at 60 a second, as the tables of measure.js count) */
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const A = Object.fromEntries(process.argv.slice(2).map(a => { const i = a.indexOf('='); return i < 0 ? [a, 1] : [a.slice(0, i), a.slice(i + 1)]; }));

/* a PNG read back into rows of colour (only what this program writes itself: 8 bits, no interlace) */
function unpng(file) {
  const b = fs.readFileSync(file); let i = 8, w = 0, h = 0, ch = 3; const d = [];
  while (i < b.length) { const n = b.readUInt32BE(i), t = b.toString('latin1', i + 4, i + 8), q = b.subarray(i + 8, i + 8 + n); if (t === 'IHDR') { w = q.readUInt32BE(0); h = q.readUInt32BE(4); ch = q[9] === 6 ? 4 : q[9] === 2 ? 3 : 1; } if (t === 'IDAT') d.push(q); i += n + 12; }
  const r = zlib.inflateSync(Buffer.concat(d)), L = w * ch, o = Buffer.alloc(w * h * 3), p = Buffer.alloc(L), c = Buffer.alloc(L);
  for (let y = 0; y < h; y++) { const f = r[y * (L + 1)], s = r.subarray(y * (L + 1) + 1, (y + 1) * (L + 1)); for (let x = 0; x < L; x++) { const a = x >= ch ? c[x - ch] : 0, u = p[x], v = x >= ch ? p[x - ch] : 0; let e = 0; if (f === 1) e = a; else if (f === 2) e = u; else if (f === 3) e = (a + u) >> 1; else if (f === 4) { const g = a + u - v, da = Math.abs(g - a), du = Math.abs(g - u), dv = Math.abs(g - v); e = da <= du && da <= dv ? a : du <= dv ? u : v; } c[x] = (s[x] + e) & 255; } for (let x = 0; x < w; x++) for (let k = 0; k < 3; k++) o[(y * w + x) * 3 + k] = c[x * ch + (ch > 2 ? k : 0)]; c.copy(p); }
  return { w, h, px: o };
}
const { png } = require('./peek.js');
function below(files, out) {
  const P = files.map(unpng), w = Math.max(...P.map(p => p.w)), h = P.reduce((s, p) => s + p.h + 6, -6), px = Buffer.alloc(w * h * 3, 20); let y = 0;
  for (const p of P) { for (let r = 0; r < p.h; r++) p.px.copy(px, (y + r) * w * 3, r * p.w * 3, (r + 1) * p.w * 3); y += p.h + 6; }
  png(out, w, h, px);
}
const beside = (P, out) => { const w = P.reduce((s, p) => s + p.w + 4, -4), h = Math.max(...P.map(p => p.h)), px = Buffer.alloc(w * h * 3, 20); let x = 0; for (const p of P) { for (let r = 0; r < p.h; r++) p.px.copy(px, (r * w + x) * 3, r * p.w * 3, (r + 1) * p.w * 3); x += p.w + 4; } png(out, w, h, px); };

(async () => {
  if (A.join) { below(A.join.split(','), A.out); return; }
  const [W, H] = (A.size || '520,640').split(',').map(Number), t0 = Date.now(), say = s => console.log(((Date.now() - t0) / 1000).toFixed(1) + ' s ' + s);
  const body = A.body || 'hero', packs = ['motion', 'folk', 'film'].concat(body === 'hero' ? ['hero', 'fuzz'] : []);
  const B = await require('./bench.js')({ src: A.src || 'src', gl: [W, H], packs, q: 2 }), g = globalThis;
  say('loaded, near ' + B.ev(`typeof NEARP !== 'undefined' ? NEARP.on + ' ' + NEARP.log : ''`) + ', left out ' + B.missed.length + ', ' + Math.round(process.memoryUsage().rss / 1048576) + ' MB');
  B.ev('window.NEARLIVE = NEARP.live; window.NEARON = NEARP.on;');
  B.ev(fs.readFileSync(path.join(__dirname, 'ingame.js'), 'utf8'), 'ingame.js');
  B.ev(`NEARP.live = NEARLIVE; NEARP.on = NEARON; HQ.dist = 2.2;
    window.FLOOR = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: 0x77716a, roughness: 0.92 })); FLOOR.rotation.x = -Math.PI / 2; FLOOR.receiveShadow = true; scene.add(FLOOR);
    try { buildComposer(${W}, ${H}); } catch (e) { console.log('composer: ' + e.message); }
    DAY.h = ${+(A.hour || 16)}; applyLook(dayLook(DAY.h), true); cloudWeather(0, true); skyEnv(true); scene.environmentIntensity = TODCUR.env;
    /* things in the hands: the same meshes that are measured, in their own colours */
    window.PROPS = []; window.propMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, side: THREE.DoubleSide });
    window.showHeld = () => { for (const m of PROPS) { scene.remove(m); m.geometry.dispose(); } PROPS.length = 0; for (const h of HQ.held) { if (/^thing:/.test(h.n)) continue; const q = HQ.mesh(h.n); if (!q || q.bad || !q.p.length) continue; const G = new THREE.BufferGeometry(), n = q.p.length / 3, c = new Float32Array(n * 3).fill(0.5); if (q.c) for (let i = 0; i < n * 3; i++) c[i] = q.c[i]; else for (let i = 0; i < n; i++) { c[i * 3] = 0.62; c[i * 3 + 1] = 0.55; c[i * 3 + 2] = 0.42; } G.setAttribute('position', new THREE.BufferAttribute(q.p, 3)); G.setAttribute('color', new THREE.BufferAttribute(c, 3)); if (q.ix) G.setIndex(Array.from(q.ix)); G.computeVertexNormals(); const m = new THREE.Mesh(G, propMat); m.matrixAutoUpdate = false; m.matrix.fromArray(h.m); m.matrixWorldNeedsUpdate = true; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); PROPS.push(m); } };
    window.shoot = v => { const P = HQ.P, s = HQ.s, yaw = 2 * Math.atan2(HQ.root[4], HQ.root[6]), F = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)), L = new THREE.Vector3(F.z, 0, -F.x), J = i => new THREE.Vector3(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]), left = /L$/.test(v.n), hand = J(left ? 31 : 46), chest = J(2).add(new THREE.Vector3(0, 0.2 * s, 0)); let at = chest, eye = chest.clone(), fov = 30;
      const go = (f, l, u) => eye.addScaledVector(F, f).addScaledVector(L, l).add(new THREE.Vector3(0, u, 0));
      if (v.n === 'front') go(2.3, 0, 0.1); else if (v.n === 'side') go(0.5, -2.3, 0.1); else if (v.n === 'left') go(0.5, 2.3, 0.1); else if (v.n === 'back') go(-2.3, 0, 0.1); else if (v.n === 'three') go(1.8, -1.35, 0.15);
      else { at = hand; eye = hand.clone(); fov = 24; if (/^hand/.test(v.n)) go(0.62, left ? 0.36 : -0.36, 0.14); else if (/^in/.test(v.n)) go(0.2, left ? -0.66 : 0.66, 0.12); else if (/^top/.test(v.n)) go(-0.1, 0, 0.7); else go(0.7, 0, 0); }
      camera.aspect = ${W / H}; camera.near = 0.05; camera.far = 6000; camera.fov = fov; camera.position.copy(eye); camera.lookAt(at); camera.updateMatrixWorld(true); camera.updateProjectionMatrix(); const d = new THREE.Vector3(); camera.getWorldDirection(d); camF.x = d.x; camF.z = d.z; return at; };
    window.frameNow = at => { sunLight.position.copy(GU.uSun.value).multiplyScalar(40).add(new THREE.Vector3(at.x, 0, at.z)); sunLight.target.position.set(at.x, 0, at.z); sunLight.target.updateMatrixWorld(); const c = sunLight.shadow.camera; c.left = c.bottom = -3; c.right = c.top = 3; c.near = 1; c.far = 90; c.updateProjectionMatrix(); renderer.shadowMap.needsUpdate = true; skyMesh.position.set(at.x, 0, at.z); FLOOR.position.set(at.x, 0, at.z); if (typeof PROBE !== 'undefined' && PROBE.on) probeUse(false); if (NEARP.frame) NEARP.frame(); composer.readBuffer = composer.renderTarget2; composer.writeBuffer = composer.renderTarget1; finalPass.uniforms.uFade.value = 0; renderer.info.reset(); composer.render(); };`, 'sheet.js');
  const list = require('./list.js')(B), HQ = g.HQ, rows = [], tmp = path.join(require('os').tmpdir(), 'hands_' + process.pid + '.png');
  for (const id of (A.only || 'pose:print+photo').split(';')) {
    const e = list.find(q => q.id === id); if (!e) { say('no entry ' + id); continue; }
    const views = (A.views || 'front,side,hand').split(',').map(v => (v === 'hand' || v === 'in' || v === 'top' ? v + ((e.side || e.hand) === 'L' ? 'L' : 'R') : v)), row = [];
    try {
      HQ.play(e, body); const at = +(A.at || 1.6); let r = 0;
      if (at < 0) for (let i = 0; i < -at && r >= 0; i++) r = HQ.next(1 / 60); else while (r >= 0 && HQ.t < HQ.t0 + at) r = HQ.next(1 / 60);
      for (const n of views) {
        /* the pose stands still while the lens goes round: a picture of no time for each view */
        g.VIEW = { n }; B.ev('window.AT = shoot(VIEW)'); HQ.next(1e-5); B.ev('window.AT = shoot(VIEW)'); HQ.next(1e-5);
        B.ev('pplEnd(); showHeld(); frameNow(AT)'); B.gl.save(tmp); row.push(unpng(tmp));
      }
      const f = path.resolve(A.out ? A.out.replace(/\.png$/, '') + (A.only && A.only.includes(';') ? '_' + id.replace(/[^\w]+/g, '_') : '') + '.png' : 'shots/' + id.replace(/[^\w]+/g, '_') + '.png');
      beside(row, f); rows.push(f); say(f + ' ' + B.ev(`renderer.info.render.calls + ' calls, ' + Math.round(renderer.info.render.triangles / 1000) + ' k triangles'`) + ', OpenGL ' + JSON.stringify(B.gl.errors()) + ', node ' + Math.round(process.resourceUsage().maxRSS / 1024) + ' MB, helper ' + B.gl.mem() + ' MB');
    } catch (er) { say('ERR ' + id + ' ' + B.where(er.stack).slice(0, 900)); }
  }
  try { fs.unlinkSync(tmp); } catch (e) {}
  B.gl.close(); process.exit(0);
})().catch(e => { console.log('FAIL', String(e.stack || e).slice(0, 1800)); process.exit(1); });
