/* ============================================================
   07d  OPEN LAND: city blocks that the street plan left empty. Beside Marine Drive
        they become the gymkhana grounds; everywhere else, houses down to the lane
   ============================================================ */
const OPEN = { green: [], houses: 0, deep: 0, pav: [] };
function openLand(add, inB, inP) {
  const s = 5,
    R = RNG(9091),
    T = { x: [], z: [], t: [], s: [] };
  const gym = (x, z) => x > -330 && x < 265 && z > -1330 && z < -175 && distToDrive(x, z) < 330;
  MAP.blocks.forEach((r, id) => {
    if (MAP.btype[id] !== 0) return;
    let x0 = 1e9,
      z0 = 1e9,
      x1 = -1e9,
      z1 = -1e9;
    for (let i = 0; i < r.length; i += 2) {
      x0 = Math.min(x0, r[i]);
      x1 = Math.max(x1, r[i]);
      z0 = Math.min(z0, r[i + 1]);
      z1 = Math.max(z1, r[i + 1]);
    }
    if (x1 - x0 < 24 || z1 - z0 < 24) return;
    const W = Math.ceil((x1 - x0) / s),
      H = Math.ceil((z1 - z0) / s),
      M = new Uint8Array(W * H),
      N = new Uint8Array(W * H),
      stamp = (x, z, d) => {
        const a = Math.max(0, Math.floor((x - d - x0) / s)),
          b = Math.min(W - 1, Math.floor((x + d - x0) / s)),
          c = Math.max(0, Math.floor((z - d - z0) / s)),
          e = Math.min(H - 1, Math.floor((z + d - z0) / s));
        for (let j = c; j <= e; j++)
          for (let i = a; i <= b; i++) if (hyp(x0 + (i + 0.5) * s - x, z0 + (j + 0.5) * s - z) < d) N[j * W + i] = 1;
      };
    /* everything that must stay clear is stamped once: railway, landmarks, the Sea Link's ramps */ for (const L of MAP.rails)
      for (let i = 2; i < L.length; i += 2) {
        const dx = L[i] - L[i - 2],
          dz = L[i + 1] - L[i - 1],
          n = Math.max(1, Math.ceil(hyp(dx, dz) / 6));
        for (let k = 0; k <= n; k++) stamp(L[i - 2] + (dx * k) / n, L[i - 1] + (dz * k) / n, 14);
      }
    for (const k in LMK) if (LMK[k].r) stamp(LMK[k].x, LMK[k].z, LMK[k].r + 7);
    for (const p of BR.P) stamp(p.x, p.z, BR.hw + 15);
    /* and the real walls of the landmarks, which stand by now: a circle does not cover a long building */ for (
      let i = 0;
      i < SOLID.x.length;
      i++
    ) {
      const hw = SOLID.hw[i],
        hd = SOLID.hd[i],
        q = hw + hd + 5,
        X = SOLID.x[i],
        Z = SOLID.z[i];
      if (SOLID.h[i] < 2 || X + q < x0 || X - q > x1 || Z + q < z0 || Z - q > z1) continue;
      const a = Math.max(1, Math.ceil(hw / 2)),
        b = Math.max(1, Math.ceil(hd / 2)),
        c = SOLID.c[i],
        d = SOLID.s[i];
      for (let j = 0; j <= a; j++)
        for (let k = 0; k <= b; k++) {
          const u = ((j / a) * 2 - 1) * hw,
            v = ((k / b) * 2 - 1) * hd;
          stamp(X + u * c + v * d, Z - u * d + v * c, 4.5);
        }
    }
    /* the block itself, filled row by row */ for (let j = 0; j < H; j++) {
      const z = z0 + (j + 0.5) * s,
        X = [];
      for (let a = 0, b = r.length - 2; a < r.length; b = a, a += 2)
        if (r[a + 1] > z !== r[b + 1] > z) X.push(((r[b] - r[a]) * (z - r[a + 1])) / (r[b + 1] - r[a + 1]) + r[a]);
      X.sort((a, b) => a - b);
      for (let q = 0; q + 1 < X.length; q += 2)
        for (
          let i = Math.max(0, Math.ceil((X[q] - x0) / s - 0.5)), e = Math.min(W - 1, Math.floor((X[q + 1] - x0) / s - 0.5));
          i <= e;
          i++
        ) {
          const x = x0 + (i + 0.5) * s;
          if (!N[j * W + i] && !inB(x, z, -1) && !inP(x, z, -1) && !pointIn(PLAZA, x, z)) M[j * W + i] = 1;
        }
    }
    /* one cell of breathing space all round */ const E = M.slice();
    let free = 0;
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        const k = j * W + i;
        if (!E[k]) continue;
        if (!i || !j || i === W - 1 || j === H - 1 || !E[k - 1] || !E[k + 1] || !E[k - W] || !E[k + W]) M[k] = 0;
        else free++;
      }
    if (free < 40) return;
    /* separate fields */ const seen = new Uint8Array(W * H);
    for (let k0 = 0; k0 < M.length; k0++) {
      if (!M[k0] || seen[k0]) continue;
      const C = [k0];
      seen[k0] = 1;
      let sx = 0,
        sz = 0;
      for (let q = 0; q < C.length; q++) {
        const k = C[q],
          i = k % W,
          j = (k - i) / W;
        sx += i;
        sz += j;
        for (const [a, b] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const I = i + a,
            J = j + b,
            n = J * W + I;
          if (I >= 0 && J >= 0 && I < W && J < H && M[n] && !seen[n]) {
            seen[n] = 1;
            C.push(n);
          }
        }
      }
      if (C.length < 24) continue;
      const cx = x0 + (sx / C.length + 0.5) * s,
        cz = z0 + (sz / C.length + 0.5) * s,
        in_ = (x, z) => {
          const i = Math.floor((x - x0) / s),
            j = Math.floor((z - z0) / s);
          return i >= 0 && j >= 0 && i < W && j < H && M[j * W + i] === 1;
        };
      /* gymkhana cells become lawn; the rest is built up */ const G = C.filter(k =>
        gym(x0 + ((k % W) + 0.5) * s, z0 + (Math.floor(k / W) + 0.5) * s),
      );
      if (G.length > 60) {
        const set = new Set(G);
        let k = 0;
        for (const n of G) {
          const x = x0 + ((n % W) + 0.5) * s,
            z = z0 + (Math.floor(n / W) + 0.5) * s;
          OPEN.green.push([x, z, s]);
          const edge = !(set.has(n + 1) && set.has(n - 1) && set.has(n + W) && set.has(n - W));
          if (edge && hash(n * 3.3 + id) < 0.3) {
            T.x.push(x + R.r(-1.5, 1.5));
            T.z.push(z + R.r(-1.5, 1.5));
            T.t.push(R.b(0.35) ? 1 : R.b(0.5) ? 2 : 0);
            T.s.push(R.r(0.75, 1.25));
          } else if (edge && k++ % 26 === 9) {
            const e = nearestEdge(x, z, 160, q => q.cls < 6);
            if (e) {
              const o = edgeAt(e.e, e.s, {});
              OPEN.pav.push([x, z, Math.atan2(cx - x, cz - z)]);
            }
          }
        }
        for (const n of G) M[n] = 0;
      }
      const tile = 130,
        seenT = new Set();
      for (const n of C) {
        if (!M[n]) continue;
        const x = x0 + ((n % W) + 0.5) * s,
          z = z0 + (Math.floor(n / W) + 0.5) * s,
          key = Math.floor(x / tile) + ',' + Math.floor(z / tile);
        if (seenT.has(key)) continue;
        seenT.add(key);
        const [ti, tj] = key.split(',').map(Number),
          mx = (ti + 0.5) * tile,
          mz = (tj + 0.5) * tile,
          e = nearestEdge(mx, mz, 420, q => q.cls < 6);
        if (!e) continue;
        const o = edgeAt(e.e, e.s, {}),
          ax = o.dx,
          az = o.dz,
          far = e.d > 150 ? 1.25 : 1;
        let row = 0;
        for (let v = -tile * 0.72; v < tile * 0.72; row++) {
          const d = (8.4 + R() * 5) * far;
          for (let u = -tile * 0.72 + R() * 3; u < tile * 0.72;) {
            const w = (7.5 + R() * 7.5) * far,
              px = mx + (u + w / 2) * ax - (v + d / 2) * az,
              pz = mz + (u + w / 2) * az + (v + d / 2) * ax;
            if (Math.floor(px / tile) === ti && Math.floor(pz / tile) === tj) {
              let ok = true;
              for (const a of [-0.5, 0, 0.5])
                for (const b of [-0.5, 0, 0.5]) if (ok && !in_(px + a * w * ax - b * d * az, pz + a * w * az + b * d * ax)) ok = false;
              if (ok) place(px, pz, ax, az, w, d);
            }
            u += w + (R() < 0.3 ? 1.6 + R() * 2 : 0.12);
          }
          v += d + (row & 1 ? 3 + R() * 1.6 : 0.12);
        }
      }
      function place(x, z, ax, az, w, d) {
        /* close to a street: a full house with relief and shops; deeper in: a simple one */
        const e = nearestEdge(x, z, 70, q => q.cls < 6),
          near = e && e.d < e.e.hw + 34;
        if (!near) {
          const cs = 300,
            key = Math.floor(x / cs) + ',' + Math.floor(z / cs),
            h = R();
          let c = DEEP.by.get(key);
          if (!c) DEEP.by.set(key, (c = []));
          c.push({
            x,
            z,
            ax,
            az,
            w,
            d,
            H: 4 + (h < 0.2 ? 1 : h < 0.55 ? 2 : h < 0.85 ? 3 : 4) * 3.1 + R() * 0.6,
            low: CURB - 0.05,
            s: Math.floor(R() * 65535),
            solid: true,
          });
          OPEN.deep++;
          return;
        }
        const o = edgeAt(e.e, e.s, {}),
          tx = o.x - x,
          tz = o.z - z,
          a = -az * tx + ax * tz;
        let nx = -az,
          nz = ax,
          W2 = w,
          D2 = d;
        if (Math.abs(a) >= Math.abs(ax * tx + az * tz)) {
          if (a < 0) {
            nx = az;
            nz = -ax;
          }
        } else {
          const q = Math.sign(ax * tx + az * tz) || 1;
          nx = ax * q;
          nz = az * q;
          W2 = d;
          D2 = w;
        }
        const h = R();
        add.push({
          x,
          z,
          yaw: Math.atan2(nx, nz),
          w: W2,
          d: D2,
          st: h < 0.42 ? 4 : h < 0.72 ? 3 : h < 0.92 ? 1 : 0,
          fl: 2 + Math.floor(R() * R() * 4.4 + 0.6),
          zn: 0,
          g: e.d < e.e.hw + 16 && R() < 0.62 ? BF.SHOP : 0,
        });
        OPEN.houses++;
      }
    }
  });
  /* the trees join the city's own */ {
    const A = MAP.trees,
      n = T.x.length,
      g = (a, b) => {
        const o = new a.constructor(a.length + n);
        o.set(a);
        b.forEach((v, i) => {
          o[a.length + i] = v;
        });
        return o;
      };
    A.x = g(A.x, T.x);
    A.z = g(A.z, T.z);
    A.t = g(A.t, T.t);
    A.s = g(A.s, T.s);
    A.n += n;
  }
  /* club pavilions look onto the grass */ for (const [x, z, yaw] of OPEN.pav)
    add.push({ x: x + Math.sin(yaw) * 5, z: z + Math.cos(yaw) * 5, yaw, w: 15 + hash(x) * 8, d: 8, st: 1, fl: 2, zn: ZN.fort || 0, g: 0 });
}
function pointIn(r, x, z) {
  let o = false;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2)
    if (r[i + 1] > z !== r[j + 1] > z && x < ((r[j] - r[i]) * (z - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) o = !o;
  return o;
}
/* lawn, mown in stripes, with a worn pitch in the middle of each big field */
function buildLawns() {
  if (!OPEN.green.length) return;
  const P = [],
    N = [],
    G = [],
    I = [];
  for (const [x, z, s] of OPEN.green) {
    const b = P.length / 3,
      h = s / 2 + 0.01,
      y = CURB + 0.03,
      br = 0.88 + 0.16 * ((Math.floor(x / 10) + Math.floor(z / 10)) & 1) + 0.1 * hash(x * 0.7 + z);
    for (const [a, c] of [
      [-h, h],
      [h, h],
      [h, -h],
      [-h, -h],
    ]) {
      P.push(x + a, y, z + c);
      N.push(0, 1, 0);
      G.push(K.grass, (KIT_M[K.grass] / 8) * 255, (br * 255) / 1.6, 0);
    }
    I.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute(
    'aGr',
    new THREE.BufferAttribute(
      Uint8Array.from(G, v => clamp(Math.round(v), 0, 255)),
      4,
      true,
    ),
  );
  g.setIndex(I);
  g.computeBoundingSphere();
  const m = new THREE.Mesh(g, MAT.ground);
  m.receiveShadow = true;
  m.layers.set(LAYER_NOREF);
  m.renderOrder = 8;
  scene.add(m);
}
