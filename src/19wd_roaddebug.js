/* ROAD OVERLAY for testing, off by default: "road_overlay" in the tweak panel, or window.ROADDEBUG = 1, 2 or 3.
     1  lanes with their direction, crossings (cyan), the way a car takes through them (yellow), everything wrong in red and listed with its place
     2  the walking network too: pavements green, zebras white, other places to cross orange
     3  the ways through the crossings for a bus instead of a car */
const ROADDEBUG_ = {
  mesh: null,
  box: null,
  t: 0,
  x: 1e9,
  z: 1e9,
  lv: 0,
  bad: [],
  n: {},
  on(v = 2) {
    window.ROADDEBUG = v === true ? 2 : +v || 0;
    this.x = 1e9;
  },
};
{
  const RANGE = 130,
    CO = [
      [1, 0.25, 0.12],
      [1, 0.55, 0.1],
      [1, 0.82, 0.12],
      [0.3, 0.72, 1],
      [0.55, 0.95, 0.35],
      [1, 0.45, 0.85],
      [1, 1, 1],
    ],
    RED = [1, 0.02, 0.02],
    CY = [0.1, 0.95, 0.95],
    YL = [1, 0.95, 0.25],
    GR = [0.15, 0.9, 0.35],
    WHT = [1, 1, 1],
    OR = [1, 0.6, 0.2],
    a = {},
    b = {};
  let P, C, I, v;
  const seg = (x0, z0, x1, z1, w, c, y = 0.24) => {
    const dx = x1 - x0,
      dz = z1 - z0,
      l = hyp(dx, dz);
    if (l < 0.02) return;
    const nx = ((dz / l) * w) / 2,
      nz = ((-dx / l) * w) / 2;
    P.push(x0 + nx, y, z0 + nz, x0 - nx, y, z0 - nz, x1 - nx, y, z1 - nz, x1 + nx, y, z1 + nz);
    for (let i = 0; i < 4; i++) C.push(c[0], c[1], c[2]);
    I.push(v, v + 1, v + 2, v, v + 2, v + 3);
    v += 4;
  };
  const wrong = (t, x, z) => {
    const D = ROADDEBUG_;
    seg(x - 1, z - 1, x + 1, z + 1, 0.3, RED, 0.34);
    seg(x - 1, z + 1, x + 1, z - 1, 0.3, RED, 0.34);
    if (!D.bad.some(q => q.t === t && hyp(q.x - x, q.z - z) < 8)) D.bad.push({ t, x: Math.round(x), z: Math.round(z) });
  };
  const solid = (x, z, r) => {
    for (const k of solidsNear(x, z, r)) if (SOLID.h[k] > 0.25 && circleSolid(x, z, r, k)) return true;
    return false;
  };
  function draw(px, pz, lv) {
    const D = ROADDEBUG_,
      near = new Set();
    P = [];
    C = [];
    I = [];
    v = 0;
    D.bad = [];
    D.n = { lanes: 0, turns: 0, crossings: 0 };
    for (let i = Math.floor((px - RANGE) / 48); i <= Math.floor((px + RANGE) / 48); i++)
      for (let j = Math.floor((pz - RANGE) / 48); j <= Math.floor((pz + RANGE) / 48); j++) {
        const l = edgeGrid.cell(i, j);
        if (l) for (const k of l) near.add(k);
      }
    const inR = (x, z) => hyp(x - px, z - pz) < RANGE,
      areas = new Map(),
      S = VEH[lv > 2 ? 'bus' : 'taxi'],
      top = DRIVER[lv > 2 ? 'bus' : 'taxi'].cls;
    for (const id of near) {
      const e = MAP.edges[id];
      if (e.cls === 6) continue;
      const shut = TR.closed.has(id),
        c = shut ? RED : CO[e.cls];
      if (shut) {
        edgeAt(e, e.len / 2, a);
        if (inR(a.x, a.z)) wrong('street closed ' + id, a.x, a.z);
      }
      for (const d of e.two ? [1, -1] : [1]) {
        for (let k = 0, n = lanesOf(e, d); k < n; k++) {
          D.n.lanes++;
          let x = 0,
            z = 0,
            had = false;
          const m = Math.max(1, Math.ceil(e.len / 6));
          for (let i = 0; i <= m; i++) {
            const s = (e.len * i) / m;
            laneAt(e, d, s, laneX(e, d, k, s), a);
            if (had && inR(a.x, a.z)) {
              seg(x, z, a.x, a.z, 0.13, c);
              if (i % 3 === 1)
                for (const q of [1, -1]) seg(a.x, a.z, a.x - a.dx * 0.9 + a.dz * q * 0.55, a.z - a.dz * 0.9 - a.dx * q * 0.55, 0.13, c);
            }
            x = a.x;
            z = a.z;
            had = true;
          }
          for (let s = 1; s < e.len - 0.5; s += 2) {
            laneAt(e, d, s, laneX(e, d, k, s), a);
            if (!inR(a.x, a.z)) continue;
            const q = blockAt(a.x, a.z);
            if (q >= 0) wrong(q >= medOff ? 'lane over a divider' : 'lane over a pavement', a.x, a.z);
            else if (solid(a.x, a.z, 0.8)) wrong('something solid in the lane', a.x, a.z);
          }
        }
        /* crossing: the line where each arm stops, joined round the middle */ const nd = d > 0 ? e.b : e.a,
          key = CL.of[nd];
        if (!CL.inn[id] && CL.ext.get(key) > 2) {
          laneAt(e, d, Math.max(0, e.len - stopLine(e, d)), 0, a);
          if (inR(a.x, a.z)) {
            const w = widthAt(e, d, Math.max(0, e.len - stopLine(e, d)));
            let l = areas.get(key);
            if (!l) areas.set(key, (l = []));
            l.push([a.x + a.dz * w.l, a.z - a.dx * w.l], [a.x - a.dz * w.r, a.z + a.dx * w.r]);
          }
        }
        /* turning paths */ if (shut || (e.cls > top && e.cls !== 5) || e.len < 7) continue;
        laneAt(e, d, e.len, 0, a);
        if (!inR(a.x, a.z)) continue;
        const hx = a.dx,
          hz = a.dz;
        for (const q of OUT[nd]) {
          if (q.e === e || q.e.cls === 6 || TR.closed.has(q.e.i) || (q.e.cls > top && q.e.cls !== 5)) continue;
          laneAt(q.e, q.d, 0, 0, b);
          const dt = hx * b.dx + hz * b.dz;
          if (dt < -0.6) continue;
          const w = newVeh(lv > 2 ? 'bus' : 'taxi', 0, 0, 0, { ai: 'lane' });
          w.e = e;
          w.d = d;
          w.s = Math.max(0, e.len - 12);
          w.k = dt > 0.84 ? 0 : hx * b.dz - hz * b.dx < 0 ? lanesOf(e, d) - 1 : 0;
          w.off = w.tOff = w.aOff = laneX(e, d, w.k, w.s);
          w.nx = q;
          w.rt = [];
          w.nerve = 0.5;
          w.fac = 1;
          planTurn(w);
          let c = w.cv;
          if (c && c.ok && c.across) {
            planCurve(w);
            c = w.cv;
          }
          if (!c || !c.ok) continue;
          D.n.turns++;
          let x = 0,
            z = 0;
          for (let i = 0; i <= 8; i++) {
            const u = i / 8;
            bezAt(c, u, a);
            if (i) seg(x, z, a.x, a.z, 0.1, YL, 0.27);
            const dx = a.x - x,
              dz = a.z - z,
              l = hyp(dx, dz) || 1;
            if (i)
              for (const f of [0.9, -0.9])
                for (const g of [1, -1]) {
                  const X = a.x + (dx / l) * f * S.hl + (dz / l) * g * S.hw,
                    Z = a.z + (dz / l) * f * S.hl - (dx / l) * g * S.hw;
                  if (blockAt(X, Z) >= 0 && blockAt(X - (dz / l) * g * 0.25, Z + (dx / l) * g * 0.25) >= 0) {
                    wrong('a ' + (lv > 2 ? 'bus' : 'car') + ' turns over the kerb', X, Z);
                    i = 99;
                    break;
                  }
                }
            x = a.x;
            z = a.z;
          }
        }
      }
    }
    for (const l of areas.values()) {
      D.n.crossings++;
      let cx = 0,
        cz = 0;
      for (const p of l) {
        cx += p[0] / l.length;
        cz += p[1] / l.length;
      }
      l.sort((p, q) => Math.atan2(p[0] - cx, p[1] - cz) - Math.atan2(q[0] - cx, q[1] - cz));
      l.forEach((p, i) => {
        const q = l[(i + 1) % l.length];
        seg(p[0], p[1], q[0], q[1], 0.16, CY, 0.22);
      });
    }
    if (lv > 1 && typeof WALKNET !== 'undefined' && WALKNET.ready) {
      const W = WALKNET.raw();
      D.n.posts = 0;
      for (let i = 0; i < W.B.length; i++) {
        if (!inR(W.X[i], W.Z[i])) continue;
        D.n.posts++;
        const n = Math.max(1, Math.ceil(W.LN[i] / 5));
        let x = 0,
          z = 0;
        for (let k = 0; k <= n; k++) {
          ringAt(W.B[i], W.T[i] + (W.LN[i] * k) / n, 1.5, a);
          if (k) seg(x, z, a.x, a.z, 0.12, W.SH[i] > 3 && W.SH[i] < 255 ? RED : GR, CURB + 0.12);
          x = a.x;
          z = a.z;
        }
        if (W.SH[i] > 3 && W.SH[i] < 255) wrong('pavement blocked for ' + W.SH[i] + ' m', x, z);
      }
      for (const c of W.C)
        if (inR(W.X[c[0]], W.Z[c[0]]))
          seg(W.X[c[0]], W.Z[c[0]], W.X[c[1]], W.Z[c[1]], c[4] === 'zebra' ? 0.3 : 0.12, c[4] === 'zebra' ? WHT : OR, 0.26);
    }
    if (!D.mesh) {
      const m = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false, side: THREE.DoubleSide });
      D.mesh = new THREE.Mesh(new THREE.BufferGeometry(), m);
      D.mesh.frustumCulled = false;
      D.mesh.renderOrder = 9;
      scene.add(D.mesh);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(C), 3));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(I), 1));
    D.mesh.geometry.dispose();
    D.mesh.geometry = g;
    D.mesh.visible = true;
    P = C = I = null;
    if (!D.box) {
      const q = (D.box = document.createElement('div'));
      q.style.cssText =
        'position:fixed;right:14px;top:14px;z-index:60;max-width:340px;font:12px/1.45 ui-monospace,Menlo,monospace;color:#f4f1e6;background:rgba(12,14,16,.78);padding:10px 12px;border-radius:6px;white-space:pre-wrap;pointer-events:none';
      document.body.appendChild(q);
    }
    D.box.style.display = 'block';
    D.box.textContent =
      'ROADS within ' +
      RANGE +
      ' m: ' +
      D.n.lanes +
      ' lanes, ' +
      D.n.crossings +
      ' crossings, ' +
      D.n.turns +
      ' turns' +
      (D.n.posts ? ', ' + D.n.posts + ' posts' : '') +
      '\n' +
      (D.bad.length
        ? D.bad.length +
          ' faults\n' +
          D.bad
            .sort((p, q) => hyp(p.x - px, p.z - pz) - hyp(q.x - px, q.z - pz))
            .slice(0, 12)
            .map(q => q.t + '  ' + q.x + ', ' + q.z)
            .join('\n')
        : 'no faults');
  }
  HOOK.draw.push(() => {
    const D = ROADDEBUG_,
      lv = +window.ROADDEBUG || (typeof CONFIG !== 'undefined' && CONFIG.road_overlay ? CONFIG.road_overlay.value : 0);
    if (!lv) {
      if (D.lv) {
        D.lv = 0;
        if (D.mesh) D.mesh.visible = false;
        if (D.box) D.box.style.display = 'none';
      }
      return;
    }
    const x = PL.on ? PL.on.x : PL.x,
      z = PL.on ? PL.on.z : PL.z;
    if (lv === D.lv && hyp(x - D.x, z - D.z) < 45) return;
    D.lv = lv;
    D.x = x;
    D.z = z;
    draw(x, z, lv);
  });
  ROADDEBUG_.draw = draw;
}
