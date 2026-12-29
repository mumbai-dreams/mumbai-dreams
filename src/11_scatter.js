/* ============================================================
   11  STREET FURNITURE + TREES + TETRAPODS
   Thousands of placed objects; only the ones near you are drawn (instanced).
   ============================================================ */
const _m4 = new M4(),
  _qt = new THREE.Quaternion(),
  _ps = new V3(),
  _sc = new V3(),
  _eu = new THREE.Euler();
class Scatter {
  constructor(parts, max, r0, r1) {
    this.parts = parts.map(p => {
      const m = new THREE.InstancedMesh(p.geo, p.mat, max);
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.count = 0;
      m.frustumCulled = false;
      m.castShadow = p.cast !== false;
      m.receiveShadow = true;
      if (p.noref) m.layers.set(LAYER_NOREF);
      if (p.color) {
        m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3);
        m.instanceColor.setUsage(THREE.DynamicDrawUsage);
      }
      scene.add(m);
      return m;
    });
    this.max = max;
    this.r0 = r0 || 0;
    this.r1 = r1;
    this.g = new Grid(40);
    this.mats = new Buf(Float32Array, 1024);
    this.cols = null;
    this.n = 0;
    this.lx = 1e9;
    this.lz = 1e9;
    this.dirty = true;
    this.step = Math.max(6, r1 * 0.06);
  }
  add(x, y, z, yaw, s = 1, tiltX = 0, tiltZ = 0, sy) {
    _eu.set(tiltX, yaw, tiltZ, 'YXZ');
    _m4.compose(_ps.set(x, y, z), _qt.setFromEuler(_eu), _sc.set(s, sy || s, s));
    this.mats.need(16);
    this.mats.a.set(_m4.elements, this.mats.n);
    this.mats.n += 16;
    this.g.addBox(x, z, x, z, this.n);
    return this.n++;
  }
  setMat(i, m) {
    this.mats.a.set(m.elements, i * 16);
    this.dirty = true;
  }
  update(px, pz, force) {
    if (!force && !this.dirty && hyp(px - this.lx, pz - this.lz) < this.step) return;
    this.lx = px;
    this.lz = pz;
    this.dirty = false;
    const R = this.r1,
      R2 = R * R,
      r2 = this.r0 * this.r0,
      c = this.g.cs,
      A = this.mats.a,
      dst = this.parts.map(p => p.instanceMatrix.array);
    let k = 0;
    for (let i = Math.floor((px - R) / c); i <= Math.floor((px + R) / c); i++)
      for (let j = Math.floor((pz - R) / c); j <= Math.floor((pz + R) / c); j++) {
        const l = this.g.cell(i, j);
        if (!l) continue;
        for (const q of l) {
          const o = q * 16,
            dx = A[o + 12] - px,
            dz = A[o + 14] - pz,
            d = dx * dx + dz * dz;
          if (d > R2 || d < r2 || k >= this.max) continue;
          for (const D of dst) D.set(A.subarray(o, o + 16), k * 16);
          if (this.cols)
            for (const p of this.parts)
              if (p.instanceColor) {
                p.instanceColor.array[k * 3] = this.cols[q * 3];
                p.instanceColor.array[k * 3 + 1] = this.cols[q * 3 + 1];
                p.instanceColor.array[k * 3 + 2] = this.cols[q * 3 + 2];
              }
          k++;
        }
      }
    for (const p of this.parts) {
      p.count = k;
      p.visible = k > 0;
      p.instanceMatrix.clearUpdateRanges();
      p.instanceMatrix.addUpdateRange(0, k * 16);
      p.instanceMatrix.needsUpdate = true;
      if (p.instanceColor) {
        p.instanceColor.needsUpdate = true;
      }
    }
  }
}
/* ---------- lamp posts: painted steel and cast iron that has stood in the sea wind ---------- */
function lampGeo(t) {
  const g = new GB(900),
    iron = 0x26302f,
    foot = (r, h) => {
      /* flange, bolts, little door */ g.mat(K.concrete, 0xb8b2a6, 0.5);
      g.bx(0, -0.02, 0, r * 3.6, 0.07, r * 3.6, 'd');
      g.mat(K.galv, 0xffffff, 0.5, 0.5);
      for (const [x, z] of [
        [1, 1],
        [-1, 1],
        [1, -1],
        [-1, -1],
      ])
        g.cyl(x * r * 1.42, 0.05, z * r * 1.42, 0.016, 0.085, 0.014, 5);
      if (h) {
        g.mat(K.paint, 0x7c8284, 0.5, 0.3);
        g.box(-r * 0.55, 0.62, r * 0.9, r * 0.55, 0.98, r * 1.06, 'b');
      }
    };
  g.at(0, 0, 0, 0);
  if (t === 0 || t === 1) {
    foot(0.15, 1);
    g.mat(K.metal, 0x9ba1a2, 0.5, 0.35);
    g.lathe(
      0,
      0,
      [
        [0.17, 0.06],
        [0.17, 0.5],
        [0.12, 0.6],
        [0.075, 7.4],
      ],
      9,
    );
    for (const y of [1.55, 1.95]) {
      g.mat(K.paint, y > 1.6 ? 0xd8a820 : 0x1f1e1c, 0.55);
      g.lathe(
        0,
        0,
        [
          [0.1165, y - 0.16],
          [0.1145, y + 0.16],
        ],
        9,
      );
    }
    g.mat(K.metal, 0x9ba1a2, 0.5, 0.35);
    g.tube(
      [
        [0, 7.3, 0],
        [0, 8.2, 0.1],
        [0, 8.65, 0.6],
        [0, 8.75, 1.4],
        [0, 8.72, 1.9],
      ],
      0.045,
      6,
      0.035,
    );
    g.mat(K.galv, 0xffffff, 0.5, 0.5);
    for (const y of [7.36, 8.0])
      g.lathe(
        0,
        y > 7.5 ? 0.04 : 0,
        [
          [0.082, y - 0.05],
          [0.088, y],
          [0.082, y + 0.05],
        ],
        8,
      );
    g.mat(K.metal, 0x8b9294, 0.45, 0.3);
    g.box(-0.13, 8.64, 1.5, 0.13, 8.76, 2.2);
    g.box(-0.1, 8.76, 1.55, 0.1, 8.8, 2.1, 'd');
    g.mat(K.ceramic, 0xffb040, 0.3, 0, 1);
    g.box(-0.09, 8.585, 1.6, 0.09, 8.645, 2.12, 't');
  } else if (t === 2) {
    foot(0.2);
    g.mat(K.metal, 0x2a3836, 0.5, 0.3);
    g.lathe(
      0,
      0,
      [
        [0.26, 0.06],
        [0.26, 0.16],
        [0.2, 0.24],
        [0.17, 0.8],
        [0.21, 0.88],
        [0.11, 1.02],
        [0.085, 4],
        [0.12, 4.06],
        [0.08, 4.14],
        [0.062, 7.3],
        [0.1, 7.4],
        [0.05, 7.55],
      ],
      10,
    );
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      g.tube(
        [
          [Math.sin(a) * 0.2, 0.26, Math.cos(a) * 0.2],
          [Math.sin(a) * 0.172, 0.8, Math.cos(a) * 0.172],
        ],
        0.013,
        3,
      );
    }
    for (const s of [1, -1]) {
      g.tube(
        [
          [0, 7.1, 0],
          [0, 7.9, s * 0.25],
          [0, 8.42, s * 0.75],
          [0, 8.42, s * 1.25],
          [0, 8.25, s * 1.5],
        ],
        0.035,
        6,
        0.028,
      );
      g.tube(
        [
          [0, 7.62, 0],
          [0, 7.72, s * 0.22],
          [0, 7.98, s * 0.3],
          [0, 8.12, s * 0.2],
          [0, 8.02, s * 0.12],
        ],
        0.014,
        4,
      );
    }
    for (const s of [1, -1]) {
      g.mat(K.metal, 0x2a3836, 0.5, 0.3);
      g.lathe(
        0,
        s * 1.5,
        [
          [0.02, 8.36],
          [0.12, 8.33],
          [0.2, 8.2],
          [0.2, 8.16],
        ],
        10,
      );
      g.mat(K.ceramic, 0xffb040, 0.3, 0, 1);
      g.lathe(
        0,
        s * 1.5,
        [
          [0.19, 8.17],
          [0.16, 8.05],
          [0.08, 7.97],
          [0.01, 7.95],
        ].reverse(),
        10,
      );
    }
    g.mat(K.metal, 0x2a3836, 0.5, 0.3);
    g.lathe(
      0,
      0,
      [
        [0.05, 7.5],
        [0.07, 8.0],
        [0.03, 8.25],
        [0.09, 8.35],
        [0.01, 8.6],
      ],
      8,
    );
  } else if (t === 3) {
    foot(0.19);
    g.mat(K.metal, iron, 0.5, 0.3);
    g.lathe(
      0,
      0,
      [
        [0.25, 0.06],
        [0.25, 0.14],
        [0.17, 0.3],
        [0.15, 0.8],
        [0.19, 0.9],
        [0.09, 1.06],
        [0.07, 4.4],
        [0.13, 4.5],
        [0.06, 4.66],
        [0.05, 5.0],
      ],
      10,
    );
    g.tube(
      [
        [-0.42, 4.62, 0],
        [0.42, 4.62, 0],
      ],
      0.025,
      5,
    );
    for (const s of [-1, 1]) g.ball(s * 0.44, 4.62, 0, 0.035, 0.035, 6, 3, null, -0.95);
    g.lathe(
      0,
      0,
      [
        [0.05, 5.0],
        [0.17, 5.08],
        [0.17, 5.12],
      ],
      6,
    );
    g.lathe(
      0,
      0,
      [
        [0.31, 5.78],
        [0.33, 5.84],
        [0.12, 6.06],
        [0.04, 6.12],
        [0.05, 6.22],
        [0.01, 6.32],
      ],
      6,
    );
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      g.tube(
        [
          [Math.sin(a) * 0.16, 5.1, Math.cos(a) * 0.16],
          [Math.sin(a) * 0.27, 5.8, Math.cos(a) * 0.27],
        ],
        0.012,
        3,
      );
    }
    g.mat(K.ceramic, 0xffb24a, 0.3, 0, 0.55);
    g.lathe(
      0,
      0,
      [
        [0.15, 5.12],
        [0.255, 5.78],
      ],
      6,
    );
  } else {
    g.mat(K.concrete, 0xaaa498, 0.5);
    g.bx(0, -0.02, 0, 0.34, 0.08, 0.34, 'd');
    g.mat(K.metal, 0x7d7b72, 0.6, 0.25);
    g.lathe(
      0,
      0,
      [
        [0.085, 0],
        [0.078, 1.6],
        [0.06, 5.1],
      ],
      7,
    );
    g.tube(
      [
        [0, 4.9, 0],
        [0, 5.12, 0.4],
        [0, 5.08, 0.8],
      ],
      0.022,
      4,
    );
    g.mat(K.galv, 0xffffff, 0.5, 0.4);
    for (const y of [2.2, 4.86])
      g.lathe(
        0,
        0,
        [
          [0.082, y - 0.03],
          [0.088, y],
          [0.082, y + 0.03],
        ],
        7,
      );
    g.box(-0.09, 2.3, 0.06, 0.09, 2.62, 0.16, 'b');
    g.mat(K.metal, 0x9a9d98, 0.5, 0.3);
    g.lathe(
      0,
      0.74,
      [
        [0.17, 5.02],
        [0.1, 5.12],
        [0.03, 5.16],
      ],
      8,
    );
    g.mat(K.ceramic, 0xffd79a, 0.3, 0, 1);
    g.lathe(
      0,
      0.74,
      [
        [0.03, 4.93],
        [0.075, 4.99],
        [0.06, 5.06],
      ],
      7,
    );
  }
  return g.geo();
}
/* ---------- trees ---------- */
class LB {
  /* leaf cards */
  constructor() {
    this.p = [];
    this.n = [];
    this.u = [];
    this.s = [];
    this.ix = [];
    this.v = 0;
  }
  quad(P, N, U, S) {
    for (let i = 0; i < 4; i++) {
      this.p.push(...P[i]);
      this.n.push(...N[i]);
      this.u.push(...U[i]);
      this.s.push(S[i]);
    }
    const v = this.v;
    this.ix.push(v, v + 1, v + 2, v, v + 2, v + 3);
    this.v += 4;
  }
  card(c, cc, sz, R, dense, sway = 1) {
    /* c centre, cc canopy centre */ let nx = c[0] - cc[0],
      ny = (c[1] - cc[1]) * 1.6 + 0.6,
      nz = c[2] - cc[2];
    const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    nx /= l;
    ny /= l;
    nz /= l;
    const f = new V3(nx + R.r(-0.7, 0.7), ny + R.r(-0.7, 0.7), nz + R.r(-0.7, 0.7)).normalize(),
      a = new V3(0, 1, 0);
    if (Math.abs(f.y) > 0.9) a.set(1, 0, 0);
    const r = new V3().crossVectors(a, f).normalize(),
      u = new V3().crossVectors(f, r),
      t = R() * TAU,
      ct = Math.cos(t),
      st = Math.sin(t),
      rr = r.clone().multiplyScalar(ct).addScaledVector(u, st),
      uu = u.clone().multiplyScalar(ct).addScaledVector(r, -st),
      P = [],
      h = sz;
    for (const [x, y] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ])
      P.push([c[0] + (rr.x * x + uu.x * y) * h, c[1] + (rr.y * x + uu.y * y) * h, c[2] + (rr.z * x + uu.z * y) * h]);
    const o = dense ? 0.5 : 0;
    this.quad(
      P,
      P.map(p => {
        const v = new V3(p[0] - cc[0], (p[1] - cc[1]) * 1.6 + 0.5, p[2] - cc[2]).normalize();
        return [v.x, v.y, v.z];
      }),
      [
        [o + 0.01, 0.01],
        [o + 0.49, 0.01],
        [o + 0.49, 0.49],
        [o + 0.01, 0.49],
      ],
      [sway, sway, sway, sway],
    );
  }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    g.setAttribute('aSway', new THREE.Float32BufferAttribute(this.s, 1));
    g.setIndex(this.ix);
    return g;
  }
}
/* where the prop roots of a banyan may stand: along the pavement, never in the traffic. The tree is turned so that its own +z looks at the road */
function rootSpot(R) {
  for (;;) {
    const a = R() * TAU,
      r = R.r(1.7, 4.7),
      x = Math.cos(a) * r,
      z = Math.sin(a) * r * 0.45 - 1;
    if (z < 0.62 && hyp(x, z) > 1.45) return [x, z];
  }
}
function treeGeo(t, hi) {
  const g = new GB(3000),
    L = new LB(),
    R = RNG(900 + t * 77),
    bark = () => (t === 2 ? g.mat(K.palm, 0xe8dccb, 0.8) : g.mat(K.bark, t === 1 ? 0xf2e6d6 : 0xe2d3c0, 0.8));
  const canopy = (cy, rx, ry, n, sz, dense) => {
    const cc = [0, cy, 0];
    for (let i = 0; i < n; i++) {
      const a = R() * TAU,
        u = R(),
        r = Math.pow(u, 0.42),
        e = Math.asin(R.r(-0.55, 1));
      L.card(
        [Math.cos(a) * Math.cos(e) * rx * r, cy + Math.sin(e) * ry * r, Math.sin(a) * Math.cos(e) * rx * r],
        cc,
        sz * R.r(0.8, 1.25),
        R,
        dense ?? R.b(0.5),
      );
    }
  };
  bark();
  if (t === 0 || t === 4) {
    const k = t === 0 ? 1 : 0.8,
      h = 2.9 * k;
    g.tube(
      [
        [0, -0.1, 0],
        [0.08, 1.2, 0.03],
        [0, h, 0],
      ],
      0.3 * k,
      7,
      0.22 * k,
    );
    const nb = 5;
    for (let i = 0; i < nb; i++) {
      const a = (i / nb) * TAU + R(),
        l = R.r(2.4, 3.8) * k;
      g.tube(
        [
          [0, h - 0.15, 0],
          [Math.cos(a) * l * 0.4, h + 1.4 * k, Math.sin(a) * l * 0.4],
          [Math.cos(a) * l, h + 3.1 * k, Math.sin(a) * l],
        ],
        0.15 * k,
        5,
        0.045,
      );
    }
    canopy(h + 3.5 * k, 5 * k, 2.3 * k, t === 0 ? 118 : 92, 1.15 * k);
  }
  if (t === 1) {
    /* banyan: fused trunks, prop roots, curtains of aerial roots */ for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU,
        r = R.r(0.45, 0.85),
        r2 = R.r(1.4, 3.4);
      g.tube(
        [
          [Math.cos(a) * r * 1.4, -0.1, Math.sin(a) * r * 1.4],
          [Math.cos(a + 0.5) * r * 0.8, 1.6, Math.sin(a + 0.5) * r * 0.8],
          [Math.cos(a + 1) * r * 0.8, 3.2, Math.sin(a + 1) * r * 0.8],
          [Math.cos(a + 0.8) * r2 * 0.6, 5.2, Math.sin(a + 0.8) * r2 * 0.6],
          [Math.cos(a + 0.7) * r2 * 1.5, 7.2, Math.sin(a + 0.7) * r2 * 1.5],
        ],
        0.34,
        6,
        0.07,
      );
    }
    for (let i = 0; i < 8; i++) {
      const [x, z] = rootSpot(R);
      g.tube(
        [
          [x + R.r(-0.2, 0.2), -0.1, z + R.r(-0.2, 0.2)],
          [x + R.r(-0.15, 0.15), 2.4, z + R.r(-0.15, 0.15)],
          [x, 6.6, z],
        ],
        R.r(0.05, 0.13),
        5,
        0.05,
      );
    }
    if (!hi)
      for (let i = 0; i < 26; i++) {
        /* curtains of roots, from afar only: close up they are real strands, see treeNear */ const a = R() * TAU,
          r = R.r(1.4, 5.6),
          x = Math.cos(a) * r,
          z = Math.sin(a) * r,
          y1 = R.r(6, 7.4),
          l = R.r(2, 4.4),
          b = R() * TAU,
          w = R.r(0.45, 0.85),
          cx = Math.cos(b) * w,
          cz = Math.sin(b) * w,
          n = [-Math.sin(b), 0.3, Math.cos(b)];
        L.quad(
          [
            [x - cx, y1 - l, z - cz],
            [x + cx, y1 - l, z + cz],
            [x + cx, y1, z + cz],
            [x - cx, y1, z - cz],
          ],
          [n, n, n, n],
          [
            [0.52, 0.985],
            [0.97, 0.985],
            [0.97, 0.505],
            [0.52, 0.505],
          ],
          [1.6, 1.6, 0, 0],
        );
      }
    canopy(8.3, 7.2, 2.7, 172, 1.3, true);
  }
  if (t === 2) {
    /* coconut palm */ const bend = 1.3,
      h = 8.6,
      pt = [];
    for (let i = 0; i <= 7; i++) {
      const k = i / 7;
      pt.push([bend * k * k, h * k, 0.25 * Math.sin(k * 3)]);
    }
    g.tube(pt, 0.21, 7, 0.115);
    const top = pt[7];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      g.mat(i % 3 ? K.leather : K.veg, i % 3 ? [0.24, 0.33, 0.09] : 0xffffff, 0.5);
      g.ball(top[0] + Math.cos(a) * 0.2, top[1] - 0.22, top[2] + Math.sin(a) * 0.2, 0.13, 0.16, 6, 3, i % 3 ? null : VEG.husk, -0.9);
    }
    for (let i = 0; i < 17; i++) {
      const a = (i / 17) * TAU + R.r(-0.15, 0.15),
        el = R.r(-0.15, 0.95),
        len = R.r(2.7, 3.5),
        n = 4,
        P = [];
      let y = top[1],
        r = 0.05,
        e = el;
      P.push([r, y]);
      for (let k = 0; k < n; k++) {
        r += (Math.cos(e) * len) / n;
        y += (Math.sin(e) * len) / n;
        e -= R.r(0.34, 0.5);
        P.push([r, y]);
      }
      const ca = Math.cos(a),
        sa = Math.sin(a),
        W = 0.62;
      for (let k = 0; k < n; k++)
        for (const s of [-1, 1]) {
          const [r0, y0] = P[k],
            [r1, y1] = P[k + 1],
            w = W,
            dr = -0.24,
            p = [
              [top[0] + ca * r0, y0, top[2] + sa * r0],
              [top[0] + ca * r1, y1, top[2] + sa * r1],
              [top[0] + ca * r1 - sa * w * s, y1 + dr, top[2] + sa * r1 + ca * w * s],
              [top[0] + ca * r0 - sa * w * s, y0 + dr, top[2] + sa * r0 + ca * w * s],
            ],
            N = [ca * 0.15 - sa * s * 0.35, 0.9, sa * 0.15 + ca * s * 0.35],
            u0 = 0.005 + (0.49 * k) / n,
            u1 = 0.005 + (0.49 * (k + 1)) / n,
            v0 = 0.75,
            v1 = 0.75 + s * 0.175;
          L.quad(
            p,
            [N, N, N, N],
            [
              [u0, v0],
              [u1, v0],
              [u1, v1],
              [u0, v1],
            ],
            [k * 0.5, k * 0.5 + 0.5, k * 0.5 + 0.8, k * 0.5 + 0.3],
          );
        }
    }
  }
  if (t === 3) {
    g.tube(
      [
        [0, -0.1, 0],
        [0.03, 9.4, 0],
      ],
      0.15,
      6,
      0.04,
    );
    for (let i = 0; i < 84; i++) {
      const k = i / 84,
        y = 1.6 + k * 8.2,
        r = 0.85 * (1 - k * 0.8),
        a = i * 2.4;
      L.card([Math.cos(a) * r, y, Math.sin(a) * r], [0, y + 0.8, 0], 0.62 * (1 - k * 0.45), R, true, 0.6);
    }
  }
  if (hi) return treeNear(t, L, R, canopy);
  return [g.geo(), L.geo()];
}
/* ---------- tetrapods ---------- */
function tetraGeo(seg) {
  const g = new GB(600);
  g.mat(K.mossy, 0xffffff, 0.5);
  const D = [
    [0, 1, 0],
    [0.943, -0.333, 0],
    [-0.471, -0.333, 0.816],
    [-0.471, -0.333, -0.816],
  ];
  for (const d of D) {
    const q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), new V3(...d));
    g.mtx(new M4().makeRotationFromQuaternion(q));
    g.lathe(
      0,
      0,
      seg > 6
        ? [
            [0.44, 0.05],
            [0.4, 0.5],
            [0.335, 1.0],
            [0.27, 1.09],
          ]
        : [
            [0.44, 0.05],
            [0.32, 1.06],
          ],
      seg,
    );
    g.disc(0, seg > 6 ? 1.09 : 1.06, 0, seg > 6 ? 0.27 : 0.32, seg);
  }
  g.mtx(null);
  return g.geo();
}
/* ---------- props ---------- */
/* a glass jar or tumbler: one cell of the jar sheet wrapped round it */
function jarAt(g, x, y, z, r, h, i, lid, seg = 8) {
  const c = JAR(i),
    b = g.v,
    P =
      lid === undefined
        ? [
            [r * 0.8, 0],
            [r * 0.84, 0.08],
            [r, 1],
          ]
        : [
            [r * 0.92, 0],
            [r, 0.06],
            [r, 0.8],
            [r * 0.72, 1],
          ];
  g.mat(K.jar, 0xffffff, 0.7);
  for (let k = 0; k < P.length; k++)
    for (let j = 0; j <= seg; j++) {
      const a = (j / seg) * TAU,
        s = Math.sin(a),
        q = Math.cos(a);
      g.vert(
        x + s * P[k][0],
        y + P[k][1] * h,
        z + q * P[k][0],
        s,
        k === P.length - 1 && lid !== undefined ? 0.5 : 0,
        q,
        c[0] + (c[2] * j) / seg,
        c[1] + c[3] * P[k][1],
      );
    }
  for (let k = 0; k < P.length - 1; k++)
    for (let j = 0; j < seg; j++) {
      const a = b + k * (seg + 1) + j,
        m = a + seg + 1;
      g.tri(a, a + 1, m + 1);
      g.tri(a, m + 1, m);
    }
  if (lid === undefined) {
    g.mat(K.ceramic, 0xc9a06a, 0.5);
    g.disc(x, y + h * 0.8, z, r * 0.95, seg);
  } else {
    g.mat(lid ? K.plastic : K.galv, lid || 0xffffff, 0.5, lid ? 0 : 0.5);
    g.lathe(
      x,
      z,
      [
        [r * 0.78, y + h * 0.99],
        [r * 0.8, y + h * 1.1],
        [0.01, y + h * 1.12],
      ],
      seg,
    );
  }
}
/* a spoked iron wheel with a rubber tyre */
function wheelAt(g, x, y, z, r, seg = 13) {
  const P = [],
    Q = [];
  for (let i = 0; i <= seg; i++) {
    const a = (i / seg) * TAU;
    P.push([x + Math.cos(a) * r, y + Math.sin(a) * r, z]);
    Q.push([x + Math.cos(a) * r * 0.93, y + Math.sin(a) * r * 0.93, z]);
  }
  g.mat(K.rubber, 0x26231f, 0.5);
  g.tube(P, 0.019, 4);
  g.mat(K.paint, 0x3c5058, 0.5, 0.3);
  g.tube(Q, 0.013, 3);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + 0.1,
      b = a + 0.25;
    g.tube(
      [
        [x + Math.cos(b) * 0.035, y + Math.sin(b) * 0.035, z + (i & 1 ? 0.02 : -0.02)],
        [x + Math.cos(a) * r * 0.93, y + Math.sin(a) * r * 0.93, z],
      ],
      0.006,
      3,
    );
  }
  g.push();
  g.mtx(new M4().makeRotationX(PI / 2).setPosition(x, y, z));
  g.lathe(
    0,
    0,
    [
      [0.05, -0.045],
      [0.05, 0.045],
    ],
    7,
  );
  g.disc(0, 0.045, 0, 0.05, 7);
  g.disc(0, -0.045, 0, 0.05, 7, -1);
  g.mtx(null);
  g.pop();
}
/* the glow of a bare bulb on what stands under it: an emissive of 1..5 in 255 means "lit by a warm lamp from above" to the kit shader, more is a lamp itself */
function lit(g, v0, y0, y1, n) {
  const P = g.p.a,
    S = g.s.a;
  for (let i = v0; i < g.v; i++) if (P[i * 3 + 1] > y0 && P[i * 3 + 1] < y1 && !S[i * 4 + 3] && S[i * 4] !== K.ceramic) S[i * 4 + 3] = n;
}
function propGeo(k) {
  const g = new GB(5000),
    S = new SB(),
    F = (x, y, z, hw, hh, uv, gl, back) => {
      S.add(x, y, z, 1, 0, hw, hh, uv, gl || 0);
      if (back) S.add(x, y, z - 0.02, -1, 0, hw, hh, uv, gl || 0);
    },
    R = RNG(k.length * 131 + 7);
  g.at(0, 0, 0, 0);
  if (!STOCK) STOCK = stock();
  if (!WASH) WASH = garments();
  if (k === 'tapri') {
    /* roadside chai stall. What stands on it is lit a little by its own bulbs: see lit() */ const v0 = g.v;
    /* counter: plank sides, chipped blue sheet in front, dented steel top */ g.mat(K.wood, 0xd0b090, 0.6);
    g.box(-1.1, 0.04, -0.55, 1.1, 0.86, 0.4, 'f');
    g.mat(K.paint, 0x2c67a0, 0.55, 0.1);
    g.quad([-1.08, 0.08, 0.405], [1.08, 0.08, 0.405], [1.08, 0.8, 0.405], [-1.08, 0.8, 0.405]);
    g.mat(K.timber, 0xd8c4a0, 0.5);
    for (const [a, b, c, d] of [
      [-1.12, 0.02, 1.12, 0.09],
      [-1.12, 0.79, 1.12, 0.86],
      [-1.12, 0.09, -1.05, 0.79],
      [1.05, 0.09, 1.12, 0.79],
      [-0.03, 0.09, 0.03, 0.79],
    ])
      g.box(a, b, 0.39, c, d, 0.425, 'b');
    g.mat(K.print, 0xffffff, 0.6);
    {
      const c = PRT.chai;
      g.boxUV(0.3, 0.2, 0.41, 0.8, 0.7, 0.428, { f: c });
    }
    g.mat(K.galv, 0xffffff, 0.55, 0.55);
    g.box(-1.18, 0.86, -0.6, 1.18, 0.905, 0.5);
    g.box(-1.18, 0.82, 0.47, 1.18, 0.87, 0.5, 'bt');
    g.mat(K.bamboo, 0xffffff, 0.5);
    for (const x of [-1.08, 1.08])
      for (const [z, h] of [
        [-0.55, 2.46],
        [0.42, 2.24],
      ])
        g.tube(
          [
            [x, 0.0, z],
            [x + R.r(-0.02, 0.02), h * 0.5, z],
            [x, h, z],
          ],
          0.03,
          6,
          0.026,
        );
    g.tube(
      [
        [-1.35, 2.2, 0.44],
        [1.35, 2.22, 0.44],
      ],
      0.024,
      5,
    );
    g.tube(
      [
        [-1.3, 2.42, -0.55],
        [1.32, 2.41, -0.55],
      ],
      0.024,
      5,
    );
    /* roof: corrugated iron with a tarpaulin over the leaky half, held by a brick and rope */ g.stamp(
      STOCK.a_tin[1],
      0,
      2.52,
      -0.8,
      0,
      0.863,
      [[1, 0.96, 0.9]],
      { sy: 0.34 / 0.47 / 0.863, sz: 1.8 / 1.4 / 0.863 },
    );
    {
      const P = (u, v) => {
        const z = lerp(-0.62, 1.06, v),
          y = 2.56 - (0.34 * (z + 0.8)) / 1.8;
        return [
          -1.52 + 1.72 * u + 0.02 * Math.sin(v * 7),
          v > 0.86 ? lerp(y, y - 0.3, (v - 0.86) / 0.14) : y + 0.012 * Math.sin(u * 23) * (1 - v),
          v > 0.86 ? 1.03 + 0.05 * Math.sin(u * 9) * (v - 0.86) * 7 : z,
          1,
          v > 0.86 ? (v - 0.86) * 3 : 0,
        ];
      };
      g.mat(K.tarp, 0x2a63a8, 0.5);
      g.sheet(8, 6, P, (u, v) => [u * 1.72, -v * 1.9], { back: 1, vs: [0, 0.3, 0.6, 0.86, 0.93, 1, 1.0001].slice(0, 7) });
      g.mat(K.brick, 0xffffff, 0.6);
      g.push();
      g.sub(-0.6, 2.44, -0.2, 0.4);
      g.bx(0, 0, 0, 0.22, 0.075, 0.11, 'd');
      g.sub(1.2, -0.03, 0.3, 0.7);
      g.bx(0, 0, 0, 0.22, 0.075, 0.11, 'd');
      g.pop();
      g.mat(K.rope, 0xd8cfb4, 0.5);
      for (const x of [-1.5, 0.18])
        g.tube(
          [
            [x, 2.22, 1.04],
            [x * 0.96, 2.05, 0.75],
            [x < 0 ? -1.08 : 0.3, 2.02, 0.44],
          ],
          0.006,
          3,
        );
    }
    g.mat(K.timber, 0xb09a78, 0.5);
    for (let q = 0; q < 5; q++) g.box(-1.08, 0.92 + q * 0.3, -0.56, 1.08, 1.19 + q * 0.3, -0.535, 'bd');
    for (const y of [1.35, 1.8]) g.box(-1.02, y, -0.52, 1.02, y + 0.03, -0.28);
    /* jars: biscuits, toffee, farsan, khari.. */ for (let i = 0; i < 8; i++)
      for (const y of [1.38, 1.83]) {
        if (y > 1.5 && i === 7) continue;
        jarAt(
          g,
          -0.9 + i * 0.255 + R.r(-0.02, 0.02),
          y,
          -0.4,
          0.085,
          0.24,
          (i + (y > 1.5 ? 3 : 0)) % 7,
          [0xb8372c, 0, 0x2a63a8, 0xd8b23a, 0][(i + (y > 1.5 ? 1 : 0)) % 5],
          7,
        );
      }
    /* stove and blue flame, kettle, saucepan of tea, ladle */ g.mat(K.galv, 0x8a857c, 0.7, 0.4);
    g.box(-0.8, 0.905, -0.32, -0.16, 0.985, 0.22, 'd');
    for (const x of [-0.62, -0.33]) {
      g.mat(K.brass, 0xa8874a, 0.8, 0.7);
      g.lathe(
        x,
        -0.05,
        [
          [0.07, 0.985],
          [0.075, 1.005],
          [0.03, 1.01],
        ],
        8,
      );
      g.mat(K.ceramic, 0x4a9cff, 0.3, 0, 0.5);
      g.lathe(
        x,
        -0.05,
        [
          [0.05, 1.0],
          [0.062, 1.025],
          [0.03, 1.05],
        ],
        7,
      );
      g.mat(K.paint, 0x2a2826, 0.7, 0.3);
      for (let q = 0; q < 3; q++) {
        const a = (q / 3) * TAU + 0.4;
        g.tube(
          [
            [x + Math.cos(a) * 0.13, 0.985, -0.05 + Math.sin(a) * 0.13],
            [x + Math.cos(a) * 0.1, 1.05, -0.05 + Math.sin(a) * 0.1],
            [x, 1.052, -0.05],
          ],
          0.006,
          3,
        );
      }
    }
    g.mat(K.brass, 0xd9dcdc, 0.8, 0.85);
    g.lathe(
      -0.62,
      -0.05,
      [
        [0.12, 1.055],
        [0.165, 1.085],
        [0.175, 1.16],
        [0.15, 1.23],
        [0.09, 1.275],
        [0.085, 1.29],
        [0.03, 1.315],
        [0.012, 1.345],
        [0.018, 1.36],
        [0.001, 1.37],
      ],
      11,
    );
    g.tube(
      [
        [-0.47, 1.14, -0.05],
        [-0.385, 1.2, -0.05],
        [-0.35, 1.29, -0.05],
      ],
      0.024,
      5,
      0.013,
    );
    g.tube(
      [
        [-0.75, 1.24, -0.05],
        [-0.7, 1.4, -0.05],
        [-0.54, 1.4, -0.05],
        [-0.49, 1.24, -0.05],
      ],
      0.009,
      4,
    );
    g.lathe(
      -0.33,
      -0.05,
      [
        [0.11, 1.055],
        [0.135, 1.07],
        [0.14, 1.19],
        [0.15, 1.195],
      ],
      11,
    );
    g.tube(
      [
        [-0.2, 1.17, -0.05],
        [-0.02, 1.2, 0.02],
      ],
      0.01,
      4,
    );
    g.mat(K.ceramic, 0xa8703c, 0.5);
    g.disc(-0.33, 1.165, -0.05, 0.136, 10);
    /* tray of cutting-chai glasses, plate of bhaji, newspaper, packets on a string */ g.mat(K.galv, 0xffffff, 0.5, 0.7);
    g.lathe(
      0.36,
      0.16,
      [
        [0.24, 0.908],
        [0.255, 0.93],
        [0.245, 0.932],
        [0.235, 0.912],
        [0.01, 0.912],
      ],
      12,
    );
    for (let i = 0; i < 9; i++) jarAt(g, 0.27 + (i % 3) * 0.09, 0.914, 0.07 + ((i / 3) | 0) * 0.09, 0.034, 0.088, 7, undefined, 6);
    g.mat(K.galv, 0xffffff, 0.5, 0.7);
    g.lathe(
      0.82,
      0.08,
      [
        [0.15, 0.908],
        [0.23, 0.935],
        [0.225, 0.945],
        [0.14, 0.92],
        [0.01, 0.92],
      ],
      12,
    );
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4,
        r = i < 8 ? 0.13 : 0.05;
      g.mat(K.veg, [R.r(0.85, 1.1), R.r(0.8, 1), 0.9], 0.6);
      g.ball(0.82 + Math.cos(a) * r, i < 8 ? 0.945 : 0.99, 0.08 + Math.sin(a) * r, 0.046, 0.04, 7, 2, VEG.fried, -0.1, i);
    }
    g.mat(K.print, 0xe8e4d8, 0.6);
    g.boxUV(0.6, 0.908, 0.28, 0.8, 0.925, 0.46, { t: PRT.card(4), f: PRT.card(4) });
    for (let i = 0; i < 4; i++) g.stamp(STOCK.strip[i % 3], 0.55 + i * 0.14, 2.2, 0.47, R.r(-0.4, 0.4), 1);
    lit(g, v0, 0.9, 2.0, 5);
    /* bare warm bulbs */ bulb(g, -0.5, 1.98, 0.2, 0.32, 0xffb75a, 1, 9);
    bulb(g, 0.56, 1.98, 0.2, 0.32, 0xffb75a, 1, 9);
    /* bench, water drum, bucket, gas, a gamcha drying on the post */ g.mat(K.timber, 0xc8ac84, 0.5);
    for (const z of [1.02, 1.15, 1.28]) g.box(-1, 0.4, z - 0.055, 0.2, 0.43, z + 0.055);
    for (const x of [-0.9, 0.1]) {
      g.bx(x, 0.0, 1.05, 0.05, 0.4, 0.05, 'td');
      g.bx(x, 0.0, 1.26, 0.05, 0.4, 0.05, 'td');
      g.box(x - 0.02, 0.16, 1.05, x + 0.02, 0.2, 1.26, 'fb');
    }
    g.stamp(STOCK.buckets[0], 0.78, 0, 1.18, 0.5, 1, [
      [0.55, 0.06, 0.04],
      [0.05, 0.16, 0.42],
      [0.05, 0.28, 0.1],
    ]);
    g.mat(K.plastic, 0x1f5590, 0.6);
    g.lathe(
      1.42,
      0.1,
      [
        [0.19, 0],
        [0.225, 0.04],
        [0.23, 0.28],
        [0.222, 0.3],
        [0.23, 0.32],
        [0.23, 0.56],
        [0.19, 0.66],
        [0.12, 0.69],
        [0.12, 0.73],
        [0.01, 0.735],
      ],
      12,
    );
    g.stamp(STOCK.lpg[0], -1.55, 0, 0.0, 0.3, 1);
    g.stamp(WASH.gamcha[0], 1.12, 1.86, 0.5, 0.15, 0.62, [srgb('#a8402e')]);
    g.stamp(STOCK.bottles[0], -0.45, 0, 0.62, -0.1, 0.95, [[0.42, 0.05, 0.04]]);
    g.mat(K.timber, 0x9a8468, 0.5);
    g.box(-1.0, 1.755, 0.44, 1.0, 2.285, 0.485, 'b');
    F(0, 2.02, 0.5, 0.95, 0.24, SIGN.shop(1), 0.9);
  }
  if (k === 'barr') {
    /* blue and white police barricade: stencilled sheet on a tube frame, chipped, one leg bent */ const w = 0.98,
      blue = () => g.mat(K.paint, 0x2350a8, 0.5, 0.2);
    blue();
    for (const s of [-1, 1])
      g.tube(
        [
          [s * w, 0.12, 0],
          [s * w + (s > 0 ? 0.012 : 0), 0.7, s > 0 ? 0.014 : 0],
          [s * w, 1.2, 0],
        ],
        0.026,
        6,
      );
    g.tube(
      [
        [-w, 1.2, 0],
        [w, 1.2, 0],
      ],
      0.026,
      6,
    );
    g.tube(
      [
        [-w, 0.18, 0],
        [w, 0.18, 0],
      ],
      0.022,
      6,
    );
    g.tube(
      [
        [-w, 0.53, 0],
        [w, 0.53, 0],
      ],
      0.016,
      5,
    );
    g.mat(K.galv, 0xffffff, 0.5, 0.4);
    for (const s of [-1, 1])
      for (const y of [0.62, 1.02])
        g.lathe(
          s * w,
          0,
          [
            [0.029, y - 0.02],
            [0.034, y],
            [0.029, y + 0.02],
          ],
          6,
        );
    g.mat(K.print, 0xffffff, 0.6, 0.1);
    g.boxUV(-w + 0.03, 0.575, -0.01, w - 0.03, 1.065, 0.01, { f: PRT.police, b: PRT.police, t: [0.2, 0.99, 0.1, 0.004] });
    g.boxUV(-w + 0.03, 0.225, -0.008, w - 0.03, 0.5, 0.008, { f: PRT.low, b: PRT.low, t: [0.2, 0.74, 0.1, 0.004] });
    g.mat(K.paint, 0x33363a, 0.6, 0.3);
    for (const x of [-w + 0.16, w - 0.16]) {
      const b = x > 0 ? 0.05 : 0;
      g.tube(
        [
          [x + b, 0.05, -0.34],
          [x, 0.14, 0],
          [x, 0.05, 0.34],
        ],
        0.024,
        5,
      );
      g.tube(
        [
          [x, 0.1, 0.2],
          [x, 0.3, 0],
        ],
        0.012,
        4,
      );
      for (const z of [-0.34, 0.34]) {
        g.mat(K.rubber, 0x1f1d1b, 0.5);
        g.lathe(
          x + (z < 0 ? b : 0),
          z,
          [
            [0.02, 0],
            [0.05, 0.03],
            [0.05, 0.07],
            [0.02, 0.1],
          ],
          7,
        );
        g.mat(K.paint, 0x33363a, 0.6, 0.3);
      }
    }
    for (const [s, c] of [
      [-1, 0xff2a1a],
      [1, 0x2a6bff],
    ]) {
      g.mat(K.rubber, 0x1f1d1b, 0.5);
      g.lathe(
        s * (w - 0.1),
        0,
        [
          [0.055, 1.205],
          [0.055, 1.235],
        ],
        7,
      );
      g.mat(K.ceramic, c, 0.3, 0, 0.55);
      g.lathe(
        s * (w - 0.1),
        0,
        [
          [0.05, 1.235],
          [0.058, 1.3],
          [0.02, 1.345],
        ],
        7,
      );
    }
    g.mat(K.rope, 0xc8bfa4, 0.5);
    g.tube(
      [
        [-w, 0.86, 0.02],
        [-w - 0.035, 0.84, 0],
        [-w, 0.82, -0.02],
        [-w + 0.03, 0.84, 0.02],
        [-w - 0.02, 0.6, 0.03],
      ],
      0.006,
      3,
    );
  }
  if (k === 'cart') {
    /* hand cart with fruit under a bulb */ const v0 = g.v;
    g.mat(K.wood, 0xe0bc90, 0.6);
    g.box(-0.95, 0.8, -0.55, 0.95, 0.86, 0.55);
    g.mat(K.timber, 0xb89a70, 0.5);
    for (const z of [-0.42, 0.42]) g.box(-1.0, 0.72, z - 0.035, 1.0, 0.8, z + 0.035);
    for (const x of [-0.62, 0.62]) g.box(x - 0.035, 0.7, -0.55, x + 0.035, 0.76, 0.55);
    for (const z of [-0.55, 0.55]) g.box(-0.97, 0.84, z - 0.015, 0.97, 0.94, z + 0.015);
    for (const x of [-0.96, 0.96]) g.box(x - 0.015, 0.84, -0.55, x + 0.015, 0.94, 0.55);
    for (const z of [-0.38, 0.38])
      g.tube(
        [
          [0.95, 0.8, z],
          [1.38, 0.86, z],
        ],
        0.022,
        6,
        0.018,
      );
    g.tube(
      [
        [1.36, 0.86, -0.4],
        [1.36, 0.86, 0.4],
      ],
      0.018,
      5,
    );
    for (const x of [-0.62, 0.62]) for (const z of [-0.62, 0.62]) wheelAt(g, x, 0.38, z, 0.36);
    g.mat(K.paint, 0x4a4a48, 0.6, 0.4);
    for (const x of [-0.62, 0.62]) {
      g.tube(
        [
          [x, 0.38, -0.62],
          [x, 0.38, 0.62],
        ],
        0.02,
        5,
      );
      for (const z of [-0.42, 0.42]) g.box(x - 0.02, 0.38, z - 0.02, x + 0.02, 0.72, z + 0.02, 'td');
    }
    /* heaps on jute, sorted by kind, price cards, bananas, a brass balance, paper bags */ g.mat(K.jute, 0xffffff, 0.5);
    g.sheet(
      9,
      5,
      (u, v) => [lerp(-0.93, 0.93, u), 0.868 + 0.012 * Math.sin(u * 17 + v * 5) * Math.sin(v * 9), lerp(-0.53, 0.53, v)],
      (u, v) => [u * 1.86, -v * 1.06],
    );
    const kinds = ['orange', 'mosambi', 'apple', 'mango', 'guava'];
    for (let q = 0; q < 5; q++) {
      const [cell, T] = FRUITS[kinds[q]],
        cx = -0.72 + q * 0.335,
        r = q === 3 ? 0.046 : 0.04,
        put = (x, y, z) => {
          const t = T[R.i(0, T.length - 1)],
            m = R.r(0.82, 1.08);
          g.mat(K.fruit, [t[0] * m, t[1] * m, t[2] * m], 0.5);
          g.ball(
            cx + x + R.r(-0.005, 0.005),
            y,
            z + R.r(-0.005, 0.005),
            r * R.r(0.94, 1.06),
            r * (q === 3 ? 0.82 : 0.95),
            7,
            2,
            cell,
            0,
            R() * 6,
          );
        };
      for (const [n, m, y] of [
        [4, 5, 0],
        [3, 4, 1],
        [2, 2, 2],
      ])
        for (let a = 0; a < n; a++)
          for (let b = 0; b < m; b++) {
            if (y < 1 && a > 0 && a < n - 1 && b < m - 1) continue;
            put((a - (n - 1) / 2) * r * 1.92, 0.885 + r * 0.6 + y * r * 1.35, 0.12 + (b - (m - 1) / 2) * r * 1.92);
          }
      g.mat(K.bamboo, 0xffffff, 0.5);
      g.tube(
        [
          [cx, 0.95, 0.34],
          [cx, 1.16, 0.33],
        ],
        0.004,
        3,
      );
      g.mat(K.print, 0xffffff, 0.5);
      const c = PRT.card(q);
      g.boxUV(cx - 0.075, 1.11, 0.332, cx + 0.075, 1.185, 0.336, { f: c, b: c });
    }
    for (const [x, a] of [
      [-0.55, 0.3],
      [-0.18, 1.4],
    ])
      for (let q = 0; q < 6; q++) {
        const e = a + (q - 2.5) * 0.24,
          P = [];
        for (let i = 0; i <= 3; i++) {
          const t = i / 3;
          P.push([
            x + Math.cos(e) * (0.02 + 0.17 * t),
            0.895 + 0.055 * Math.sin(t * PI) + (q % 2) * 0.012,
            -0.34 + Math.sin(e) * (0.02 + 0.17 * t),
          ]);
        }
        const b = g.v,
          U = g.uv.a;
        g.mat(K.veg, 0xffffff, 0.5);
        g.tube(P, 0.019, 5, 0.01);
        for (let n = b, m = 0; n < g.v; n++, m++) {
          g.uv.a[n * 2] = VEG.banana[0] + (VEG.banana[2] * (m % 6)) / 5;
          g.uv.a[n * 2 + 1] = VEG.banana[1] + VEG.banana[3] * (1 - ((m / 6) | 0) / 3);
        }
      }
    g.mat(K.brass, 0xc89a48, 0.8, 0.85);
    g.tube(
      [
        [0.52, 0.88, -0.34],
        [0.52, 1.26, -0.34],
      ],
      0.01,
      5,
    );
    g.tube(
      [
        [0.34, 1.25, -0.34],
        [0.7, 1.22, -0.34],
      ],
      0.007,
      4,
    );
    for (const [x, y] of [
      [0.34, 1.02],
      [0.7, 0.98],
    ]) {
      g.lathe(
        x,
        -0.34,
        [
          [0.01, y],
          [0.07, y + 0.008],
          [0.085, y + 0.028],
        ],
        9,
      );
      g.mat(K.rope, 0xb8a888, 0.5);
      for (let q = 0; q < 3; q++) {
        const a = (q / 3) * TAU;
        g.tube(
          [
            [x + Math.cos(a) * 0.08, y + 0.026, -0.34 + Math.sin(a) * 0.08],
            [x, x < 0.5 ? 1.25 : 1.22, -0.34],
          ],
          0.0025,
          3,
        );
      }
      g.mat(K.brass, 0xc89a48, 0.8, 0.85);
    }
    g.mat(K.carton, [0.95, 0.92, 0.86], 0.5);
    for (let q = 0; q < 3; q++) g.box(0.8 - q * 0.004, 0.87 + q * 0.016, -0.46 + q * 0.01, 0.92, 0.886 + q * 0.016, -0.24 + q * 0.01, 'd');
    lit(g, v0, 0.84, 1.6, 5);
    g.mat(K.bamboo, 0xe8d8b8, 0.5);
    g.tube(
      [
        [-0.9, 0.84, -0.5],
        [-0.89, 1.5, -0.5],
        [-0.86, 2.05, -0.48],
      ],
      0.018,
      5,
    );
    g.mat(K.galv, 0xffffff, 0.5, 0.4);
    g.tube(
      [
        [-0.86, 2.03, -0.48],
        [-0.5, 2.2, -0.25],
        [0, 2.18, 0],
      ],
      0.008,
      4,
    );
    bulb(g, 0, 2.02, 0, 0.15, 0xffd58e, 1, 9);
    g.stamp(STOCK.c_onion[0], -0.28, 0.14, 0.0, 0, 0.9, [srgb('#8a3a4e')]);
    g.mat(K.timber, 0xb89a70, 0.5);
    g.box(-0.62, 0.1, -0.3, 0.62, 0.135, 0.3);
    g.stamp(STOCK.sackshut[0], 0.34, 0.135, 0.02, 1, 0.72);
    g.stamp(WASH.gamcha[1], 1.08, 0.845, 0.0, PI / 2, 0.55, [srgb('#8a4a30')]);
  }
  if (k === 'postbox') {
    g.mat(K.concrete, 0xb0a898, 0.5);
    g.bx(0, -0.02, 0, 0.62, 0.06, 0.62, 'd');
    g.mat(K.paint, 0x1a1714, 0.55, 0.2);
    g.lathe(
      0,
      0,
      [
        [0.26, 0.04],
        [0.26, 0.14],
        [0.235, 0.19],
      ],
      14,
    );
    g.mat(K.paint, 0xb8281c, 0.5, 0.1);
    g.lathe(
      0,
      0,
      [
        [0.225, 0.18],
        [0.22, 0.2],
        [0.22, 1.16],
        [0.235, 1.19],
        [0.27, 1.24],
        [0.275, 1.3],
        [0.25, 1.33],
        [0.2, 1.42],
        [0.09, 1.475],
        [0.01, 1.485],
      ],
      16,
    );
    g.mat(K.paint, 0x140c0a, 0.7);
    g.box(-0.115, 1.02, 0.19, 0.115, 1.055, 0.232, 'b');
    g.mat(K.paint, 0xb8281c, 0.5, 0.1);
    g.box(-0.13, 1.055, 0.19, 0.13, 1.075, 0.262, 'b');
    g.box(-0.135, 0.52, 0.19, 0.135, 0.56, 0.236, 'b');
    g.box(-0.12, 0.56, 0.19, 0.12, 0.92, 0.228, 'b');
    g.mat(K.ceramic, 0xf0e6cc, 0.8);
    g.box(-0.09, 0.7, 0.2, 0.09, 0.88, 0.2315, 'b');
    g.mat(K.leather, 0x2a2420, 0.5);
    for (let q = 0; q < 4; q++) g.box(-0.07, 0.845 - q * 0.035, 0.2, 0.05 - q * 0.015, 0.853 - q * 0.035, 0.2325, 'btd');
    g.mat(K.brass, 0xc89a48, 0.8, 0.8);
    g.push();
    g.sub(0.1, 0.66, 0.232);
    g.box(-0.012, -0.018, 0, 0.012, 0.018, 0.006, 'b');
    g.pop();
  }
  if (k === 'bin') {
    /* wet and dry waste bins, lids, wheels, a split bag, paper cups */ for (const [x, c, a] of [
      [-0.32, 0x2c7a3d, 0],
      [0.32, 0x2a5fa8, 0.55],
    ]) {
      g.mat(K.plastic, c, 0.6);
      g.extrude(
        [
          [x - 0.22, 0.06],
          [x + 0.22, 0.06],
          [x + 0.29, 0.93],
          [x - 0.29, 0.93],
        ],
        [],
        -0.24,
        0.25,
        true,
      );
      g.box(x - 0.305, 0.9, -0.26, x + 0.305, 0.95, 0.28);
      for (const q of [-0.12, 0, 0.12]) g.box(x + q - 0.012, 0.14, 0.25, x + q + 0.012, 0.8, 0.262, 'b');
      g.push();
      g.mtx(new M4().makeRotationX(-a).setPosition(x, 0.95, -0.26));
      g.box(-0.3, 0, 0, 0.3, 0.045, 0.55);
      g.box(-0.24, 0.045, 0.05, 0.24, 0.062, 0.48, 'd');
      g.tube(
        [
          [-0.1, 0.02, 0.55],
          [-0.09, 0.02, 0.585],
          [0.09, 0.02, 0.585],
          [0.1, 0.02, 0.55],
        ],
        0.01,
        4,
      );
      g.mtx(null);
      g.pop();
      g.mat(K.rubber, 0x1d1b19, 0.5);
      for (const s of [-1, 1]) {
        g.push();
        g.mtx(new M4().makeRotationZ(PI / 2).setPosition(x + s * 0.2, 0.075, -0.2));
        g.lathe(
          0,
          0,
          [
            [0.075, -0.025],
            [0.075, 0.025],
          ],
          9,
        );
        g.disc(0, 0.025, 0, 0.075, 9);
        g.disc(0, -0.025, 0, 0.075, 9, -1);
        g.mtx(null);
        g.pop();
      }
    }
    g.mat(K.tarp, 0x1c1c1f, 0.6);
    for (const [x, z, r] of [
      [0.8, 0.12, 0.25],
      [1.08, -0.05, 0.19],
    ]) {
      g.ball(x, r * 0.55, z, r, r * 0.8, 10, 5, null, -0.6, r);
      g.tube(
        [
          [x, r * 1.3, z],
          [x + 0.02, r * 1.55, z + 0.01],
          [x + 0.06, r * 1.7, z],
        ],
        0.025,
        5,
        0.05,
      );
    }
    g.mat(K.ceramic, 0xe8e0d0, 0.8);
    for (let q = 0; q < 5; q++) {
      const x = R.r(-0.6, 1.2),
        z = R.r(0.36, 0.62),
        a = R() * TAU;
      g.push();
      g.mtx(
        new M4()
          .makeRotationZ(PI / 2 - 0.12)
          .premultiply(new M4().makeRotationY(a))
          .setPosition(x, 0.035, z),
      );
      g.lathe(
        0,
        0,
        [
          [0.024, 0],
          [0.034, 0.075],
        ],
        7,
      );
      g.mtx(null);
      g.pop();
    }
    g.mat(K.packet, 0xffffff, 0.8, 0.2);
    for (let q = 0; q < 4; q++) {
      const c = PKT(q * 3 + 1),
        x = R.r(-0.5, 1.1),
        z = R.r(0.34, 0.7),
        a = R() * TAU,
        ca = Math.cos(a) * 0.06,
        sa = Math.sin(a) * 0.06,
        b = g.v;
      for (const [u, v] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ])
        g.vert(
          x + (u * 2 - 1) * ca - (v * 2 - 1) * sa * 1.2,
          0.006 + 0.012 * ((u + v) & 1),
          z + (u * 2 - 1) * sa + (v * 2 - 1) * ca * 1.2,
          0,
          1,
          0,
          c[0] + c[2] * u,
          c[1] + c[3] * v,
        );
      g.tri(b, b + 2, b + 1);
      g.tri(b, b + 3, b + 2);
      g.tri(b, b + 1, b + 2);
      g.tri(b, b + 2, b + 3);
    }
  }
  if (k === 'bench') {
    g.mat(K.stone, 0xe8ddc8, 0.5);
    for (const [a, b] of [
      [-0.92, -0.005],
      [0.005, 0.92],
    ])
      g.box(a, 0.425, -0.24, b, 0.5, 0.24);
    g.mat(K.concrete, 0xc8beac, 0.5);
    for (const s of [-1, 1]) {
      g.box(s * 0.65 - 0.1, 0, -0.2, s * 0.65 + 0.1, 0.36, 0.2, 'd');
      g.box(s * 0.65 - 0.13, 0.36, -0.22, s * 0.65 + 0.13, 0.425, 0.22, 'td');
      g.box(s * 0.65 - 0.13, -0.02, -0.23, s * 0.65 + 0.13, 0.06, 0.23, 'd');
    }
  }
  if (k === 'busstop') {
    g.mat(K.concrete, 0xaaa498, 0.5);
    for (const x of [-2, 2]) g.bx(x, -0.02, -0.5, 0.3, 0.07, 0.3, 'd');
    g.mat(K.galv, 0xe8ecee, 0.5, 0.5);
    for (const x of [-2, 2]) {
      g.cyl(x, 0, -0.5, 0.06, 2.6, 0.055, 9);
      g.tube(
        [
          [x, 2.15, -0.5],
          [x, 2.5, -0.1],
          [x, 2.58, 0.5],
        ],
        0.028,
        5,
      );
      g.lathe(
        x,
        -0.5,
        [
          [0.075, 2.5],
          [0.085, 2.56],
          [0.075, 2.6],
        ],
        8,
      );
    }
    g.mat(K.paint, 0xb3241c, 0.5, 0.1);
    g.box(-2.4, 2.62, -0.9, 2.4, 2.72, 0.9);
    g.mat(K.paint, 0xe8e4d8, 0.5, 0.1);
    g.box(-2.42, 2.6, 0.88, 2.42, 2.74, 0.92);
    g.box(-2.42, 2.6, -0.92, 2.42, 2.74, -0.88);
    g.mat(K.metal, 0xc8ccce, 0.5, 0.3);
    for (let q = 0; q < 6; q++) g.box(-2.2 + q * 0.88 - 0.02, 2.585, -0.86, -2.2 + q * 0.88 + 0.02, 2.62, 0.86, 't');
    g.mat(K.galv, 0xffffff, 0.4, 0.6);
    for (const z of [-0.6, -0.49, -0.38, -0.27])
      g.tube(
        [
          [-1.7, 0.49, z],
          [1.7, 0.49, z],
        ],
        0.024,
        6,
      );
    g.mat(K.paint, 0x3a4448, 0.5, 0.3);
    for (const x of [-1.5, 0, 1.5]) {
      g.box(x - 0.025, 0, -0.46, x + 0.025, 0.47, -0.4, 'td');
      g.box(x - 0.025, 0.44, -0.64, x + 0.025, 0.475, -0.23);
    }
    g.mat(K.ceramic, 0xeaf6ff, 0.4, 0, 0.4);
    g.tube(
      [
        [-1.9, 2.555, -0.05],
        [1.9, 2.555, -0.05],
      ],
      0.018,
      6,
    );
    g.mat(K.paint, 0x3a4448, 0.5, 0.2);
    {
      const X = 1.56,
        a = 0.74,
        b = 2.26;
      g.box(-X, a, -0.62, X, b, -0.565, 'f');
      for (const [p, q, r, t] of [
        [-X, b - 0.05, X, b],
        [-X, a, X, a + 0.05],
        [-X, a, -X + 0.05, b],
        [X - 0.05, a, X, b],
      ])
        g.box(p, q, -0.57, r, t, -0.545, 'b');
    }
    g.box(-1.34, 2.72, 0.46, -1.3, 3.43, 0.5);
    g.box(1.3, 2.72, 0.46, 1.34, 3.43, 0.5);
    F(0, 3.14, 0.5, 1.3, 0.27, SIGN.sp.route, 0.9, true);
    F(0, 1.5, -0.56, 1.5, 0.7, SIGN.hoard(5), 0.5);
  }
  return { g: g.geo(), s: S.v ? S.geo() : null };
}
const SC = {}; /* all scatter sets */
const SEAWALL = [],
  ROADEND = [];
const PROPS = []; /* knockable things: {set, i, x, z, r, yaw, kind, m, dyn} */
const propGrid = new Grid(20);
const TAPRIS = [];
function buildScatter() {
  const L = MAP.lamps,
    col = h => {
      const c = new C3(h);
      return [c.r, c.g, c.b];
    };
  SC.lamp = [0, 1, 2, 3, 4].map(
    t => new Scatter([{ geo: lampGeo(t), mat: MAT.kit, cast: t !== 4 }], t === 4 ? 160 : 180, 0, t === 2 ? 340 : 230),
  );
  for (let i = 0; i < L.n; i++) {
    SC.lamp[L.t[i]].add(L.x[i], CURB - 0.02, L.z[i], L.yaw[i]);
    addPost(L.x[i], L.z[i], L.t[i] === 2 ? 0.24 : 0.16, 8);
  }
  /* trees */ const T = MAP.trees,
    R = RNG(17);
  const NR = [0, 34, 52, 80][Q.level];
  SC.tree = [0, 1, 2, 3, 4].map(t => {
    const [a, b] = treeGeo(t);
    const s = new Scatter(
      [
        { geo: a, mat: MAT.kit },
        { geo: b, mat: MAT.leaf, color: true },
      ],
      [150, 60, 170, 70, 150][t],
      NR,
      [300, 260, 420, 230, 300][t],
    );
    s.tint = [];
    return s;
  });
  SC.treeN = NR
    ? [0, 1, 2, 4].map(t => {
        const [a, b] = treeGeo(t, true);
        const s = new Scatter(
          [
            { geo: a, mat: MAT.kit },
            { geo: b, mat: MAT.leaf, color: true },
          ],
          [40, 10, 40, 0, 40][t],
          0,
          NR,
        );
        s.step = 2;
        s.ty = t;
        s.tint = [];
        return s;
      })
    : [];
  SC.tree[3].r0 = 0;
  for (const s of SC.tree) s.step = Math.min(s.step, NR ? 2 : 99);
  for (let i = 0; i < T.n; i++) {
    const t = T.t[i],
      s = SC.tree[t];
    let yw = hash(i) * TAU;
    if (t === 1) {
      const q = nearestEdge(T.x[i], T.z[i], 24);
      if (q) {
        const e = edgeAt(q.e, q.s, {});
        yw = Math.atan2(e.x - T.x[i], e.z - T.z[i]);
      }
    }
    s.add(T.x[i], CURB - 0.05, T.z[i], yw, T.s[i] * (t === 1 ? 0.95 : 1));
    const k = 0.8 + 0.5 * hash(i * 5),
      w = hash(i * 9);
    s.tint.push(k * (0.95 + 0.25 * w), k, k * (0.8 + 0.2 * w));
    const nr = SC.treeN.find(q => q.ty === t);
    if (nr) {
      nr.add(T.x[i], CURB - 0.05, T.z[i], yw, T.s[i] * (t === 1 ? 0.95 : 1));
      nr.tint.push(k * (0.95 + 0.25 * w), k, k * (0.8 + 0.2 * w));
    }
    addPost(T.x[i], T.z[i], t === 1 ? 1.15 : 0.3, 8);
  }
  SC.tree.concat(SC.treeN).forEach(s => (s.cols = Float32Array.from(s.tint)));
  /* sea wall parapet you can sit or climb on */
  {
    const g = new GB(20000);
    g.mat(K.concrete, 0xd9d2c4, 0.5);
    MAP.blocks.forEach((r, bi) => {
      const B = blockBox[bi];
      if (B[0] > -60 || !blockIsProm(r)) return;
      const n = r.length / 2;
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n,
          x0 = r[i * 2],
          z0 = r[i * 2 + 1],
          x1 = r[j * 2],
          z1 = r[j * 2 + 1],
          mx = (x0 + x1) / 2,
          mz = (z0 + z1) / 2,
          l = hyp(x1 - x0, z1 - z0);
        if (l < 0.4 || (distToDrive(mx, mz) < 14.5 && LAND(mx - ((z1 - z0) / l) * 4, mz + ((x1 - x0) / l) * 4)) || !seaSide(mx, mz))
          continue;
        const yaw = Math.atan2(-(z1 - z0), x1 - x0);
        g.at(mx, CURB, mz, yaw);
        g.box(-l / 2 - 0.03, 0, -0.95, l / 2 + 0.03, 0.6, -0.02);
        g.box(-l / 2 - 0.03, 0.6, -1.0, l / 2 + 0.03, 0.7, 0.03);
        g.box(-l / 2 - 0.03, -3.2, -0.02, l / 2 + 0.03, 0, 0.1, 'bt');
        const s = Math.sin(yaw),
          c = Math.cos(yaw);
        addSolid(mx - 0.5 * s, mz - 0.5 * c, l / 2, 0.5, yaw, CURB + 0.7);
        SEAWALL.push({ x: mx - 0.45 * s, z: mz - 0.45 * c, yaw, l });
      }
    });
    const m = new THREE.Mesh(g.geo(), MAT.kit);
    m.receiveShadow = true;
    m.castShadow = true;
    scene.add(m);
  }
  /* tetrapods: a jumble sloping from the foot of the sea wall into the bay, laid along the wall itself */
  {
    const hi = (SC.tetHi = new Scatter([{ geo: tetraGeo(9), mat: MAT.kit, noref: false }], 460, 0, 62)),
      lo = (SC.tetLo = new Scatter([{ geo: tetraGeo(4), mat: MAT.kit, cast: false }], 3600, 62, 420)),
      slope = new GB(4000),
      RR = RNG(222),
      used = new Set();
    slope.at(0, 0, 0, 0);
    slope.mat(K.mossy, 0x6f6f68, 0.6);
    const quay = (x, z) => {
      const q = nearestEdge(x, z, 14, e => e.quay);
      return !!q && q.d < q.e.hw + 3.2;
    };
    const beach = (x, z) => {
      for (const r of MAP.beach) if (inRing(r, x, z)) return true;
      return false;
    };
    for (const w of SEAWALL) {
      const s = Math.sin(w.yaw),
        c = Math.cos(w.yaw),
        P = (u, o) => [w.x + c * u + s * (o + 0.45), w.z - s * u + c * (o + 0.45)];
      if (w.x < -1040) continue;
      const n = Math.max(1, Math.round(w.l / 2.05));
      for (let i = 0; i < n; i++)
        for (let o = 1.25; o < 14.5; o += 2.05) {
          const [px, pz] = P(((i + 0.5) / n - 0.5) * w.l + RR.r(-0.55, 0.55), o + RR.r(-0.5, 0.5)),
            key = Math.round(px / 1.7) + ',' + Math.round(pz / 1.7);
          if (used.has(key) || blockAt(px, pz) >= 0 || distToDrive(px, pz) < 8 || beach(px, pz) || quay(px, pz)) continue;
          used.add(key);
          const y = lerp(-0.55, -2.75, sat(o / 12)) + RR.r(-0.25, 0.25),
            sz = RR.r(1.25, 1.6),
            yw = RR() * TAU,
            t1 = RR.r(-1.2, 1.2),
            t2 = RR.r(-1.2, 1.2);
          hi.add(px, y, pz, yw, sz, t1, t2);
          lo.add(px, y, pz, yw, sz, t1, t2);
        }
      const L = w.l / 2 + 0.8,
        q = (u, o, y) => {
          const [x, z] = P(u, o);
          return [x, y, z];
        };
      slope.quad(q(-L, 15.5, -3.6), q(L, 15.5, -3.6), q(L, 0.1, -1.3), q(-L, 0.1, -1.3));
    }
    const m = new THREE.Mesh(slope.geo(), MAT.kit2);
    m.layers.set(LAYER_NOREF);
    scene.add(m);
  }
  /* props */
  const P = MAP.props,
    KN = ['tapri', 'barr', null, null, null, null, 'busstop', 'postbox', 'cart', 'bench', 'closed', 'bin'];
  const RAD = { tapri: 1.25, barr: 0.9, busstop: 1.6, postbox: 0.28, cart: 0.95, bench: 0.7, bin: 0.5 },
    MASS = { barr: 1, cart: 1.6, bin: 0.7 };
  SC.prop = {};
  for (const [k, n, d] of [
    ['tapri', 60, 170],
    ['barr', 160, 190],
    ['cart', 50, 150],
    ['postbox', 40, 130],
    ['bin', 40, 120],
    ['bench', 40, 120],
    ['busstop', 20, 190],
  ]) {
    const G = propGeo(k),
      a = [{ geo: G.g, mat: MAT.kit }];
    if (G.s) a.push({ geo: G.s, mat: MAT.sign, cast: false });
    SC.prop[k] = new Scatter(a, n, 0, d);
  }
  const addProp = (k, x, z, yaw, y = CURB - 0.02) => {
    const i = SC.prop[k].add(x, y, z, yaw);
    if (MASS[k]) {
      const o = { set: SC.prop[k], i, x, y, z, yaw, r: RAD[k], kind: k, m: MASS[k], dyn: null };
      PROPS.push(o);
      propGrid.addBox(x - 1.2, z - 1.2, x + 1.2, z + 1.2, PROPS.length - 1);
    } else addPost(x, z, RAD[k], 2.6);
  };
  /* stalls, barrows and mats of the street plan; some of the map's own stalls have another build there */ solidStreet();
  for (let i = 0; i < P.n; i++) {
    const k = KN[P.t[i]],
      x = P.x[i],
      z = P.z[i],
      yaw = P.yaw[i];
    if (!k || RASTA.swap[i]) continue;
    if (k === 'closed') {
      const w = P.w[i] || 4,
        n = Math.max(2, Math.ceil((w * 2) / 2.05));
      for (let q = 0; q < n; q++) {
        const o = (q - (n - 1) / 2) * 2.05;
        addProp('barr', x + Math.cos(yaw) * o, z - Math.sin(yaw) * o, yaw, 0);
      }
      addSolid(x, z, w, 0.3, yaw, 3);
      ROADEND.push({ x, z, yaw, w });
      continue;
    }
    if (k === 'barr') {
      addProp(k, x, z, yaw, blockAt(x, z) >= 0 ? CURB : 0);
      addProp(k, x + Math.cos(yaw) * 2.15, z - Math.sin(yaw) * 2.15, yaw + 0.12, 0);
      continue;
    }
    if (k === 'tapri') TAPRIS.push({ x, z, yaw });
    addProp(k, x, z, yaw);
  }
  /* barricades + stalls at the Gateway forecourt and the station front */
  for (let i = 0; i < 9; i++) addProp('barr', 890 + (i % 2) * 0.3, 1322 + i * 14.5, PI / 2, CURB);
  for (const [x, z, y] of [
    [905, 1330, 0.8],
    [925, 1318, 0.9],
    [940, 1300, 0.6],
    [915, 1440, 2.6],
  ]) {
    addProp('cart', x, z, y);
  }
  addProp('tapri', 898, 1350, PI / 2);
  TAPRIS.push({ x: 898, z: 1350, yaw: PI / 2 });
  for (let i = 0; i < 6; i++) addProp('barr', 1048, -478 - i * 14, -PI / 2, CURB);
}
function updateScatter(x, z, force) {
  for (const s of SC.lamp) s.update(x, z, force);
  for (const s of SC.tree) s.update(x, z, force);
  for (const s of SC.treeN) s.update(x, z, force);
  SC.tetHi.update(x, z, force);
  SC.tetLo.update(x, z, force);
  for (const k in SC.prop) SC.prop[k].update(x, z, force);
}
/* props that get bumped slide, tip over and stay down */
const DYN = [];
function knock(o, vx, vz) {
  if (!o.dyn) {
    o.dyn = { vx: 0, vz: 0, vy: 0, a: 0, w: 0, t: 0, y: o.y };
    DYN.push(o);
  }
  const d = o.dyn;
  d.vx = vx / o.m;
  d.vz = vz / o.m;
  d.vy = Math.min(4, hyp(vx, vz) * 0.22);
  d.w = Math.min(9, hyp(vx, vz) * 0.7);
  d.ax = Math.atan2(vx, vz);
  d.t = 0;
}
function updateDyn(dt) {
  for (let i = DYN.length - 1; i >= 0; i--) {
    const o = DYN[i],
      d = o.dyn;
    d.t += dt;
    o.x += d.vx * dt;
    o.z += d.vz * dt;
    d.vy -= 14 * dt;
    d.y += d.vy * dt;
    const fl = 0.04;
    if (d.y < fl) {
      d.y = fl;
      d.vy *= -0.25;
      const f = Math.exp(-3.2 * dt);
      d.vx *= f;
      d.vz *= f;
    }
    d.a = Math.min(PI / 2, d.a + d.w * dt);
    if (d.a >= PI / 2) d.w = 0;
    _qt.setFromAxisAngle(_ps.set(Math.cos(d.ax), 0, -Math.sin(d.ax)), d.a);
    const q = new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), o.yaw);
    _qt.multiply(q);
    _m4.compose(new V3(o.x, d.y + Math.sin(d.a) * 0.06, o.z), _qt, _sc.set(1, 1, 1));
    o.set.setMat(o.i, _m4);
    if (d.t > 5 || (d.t > 0.8 && hyp(d.vx, d.vz) < 0.05 && d.a >= PI / 2)) {
      DYN.splice(i, 1);
      d.rest = 1;
    }
  }
}
