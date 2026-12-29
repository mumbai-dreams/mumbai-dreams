/* ============================================================
   18kd  THE LAST STOP: the set for the arrival on the local train.
        West of the tracks, between Charni Road and Marine Lines, Surya Cityworks builds: two towers in the raw, their cranes, a blue fence, and the lit board
        "Tomorrow belongs to everyone." It stands in the city for good, one can see it from the trains and from Marine Drive.
        Then what only the film needs: a window pane with drops on it, the photograph of his father, a telephone that rings without a sound.
        Places along the line are (s, o) of RAIL.L.W: s = metres from the buffers of Churchgate, o = metres to the east of its middle
   ============================================================ */
const SURYA = {
  L: RAIL.L.W,
  board: { s: 1716, o: -20.5, w: 15, h: 6.56, y: 6.4 },
  T: [
    { s: 1808, o: -66, f: 31, W: 25, D: 19 },
    { s: 1756, o: -84, f: 24, W: 22, D: 19 },
  ],
  lit: { value: 1 },
  tex: {},
};
/* the houses that would stand there keep away (07d asks the landmarks) */
{
  const p = SURYA.L.at(1786, -72, {});
  LMK.suryasite = { x: p.x, z: p.z, r: 42 };
  const b = SURYA.board,
    q = SURYA.L.at(b.s, b.o, {});
  LMK.suryaboard = { x: q.x, z: q.z, r: 7 };
  /* it looks up the line, at the trains that come in */ const v = SURYA.L.at(b.s + 78, -2.4, {});
  b.x = q.x;
  b.z = q.z;
  b.yaw = Math.atan2(v.x - q.x, v.z - q.z);
}
SURYA.build = function () {
  const L = SURYA.L,
    g = new GB(24000),
    CO = [K.concrete, 0xb7b1a6, 0.86],
    DK = [K.concrete, 0x8f897f, 0.9],
    ST = [K.paint, 0xd9a21c, 0.5, 0.1],
    GR = [K.galv, 0x8d9498, 0.5, 0.5],
    yawAt = s => {
      const p = L.at(s, 0, {});
      return Math.atan2(p.dx, p.dz);
    };
  /* ---------- the towers: slabs, pillars, the core with the lifts, green nets, props under the youngest floors, starter bars on top ---------- */
  SURYA.T.forEach((T, ti) => {
    const p = L.at(T.s, T.o, {}),
      yaw = yawAt(T.s) + (ti ? 0.16 : 0),
      fh = 3.45,
      W = T.W / 2,
      D = T.D / 2,
      H = T.f * fh,
      Q = RNG(71 + ti * 9);
    g.at(p.x, CURB, p.z, yaw);
    T.x = p.x;
    T.z = p.z;
    T.H = H;
    g.mat(...DK);
    g.box(-W * 0.3, 0, -D * 0.34, W * 0.3, H + 5.2, D * 0.34, 'b');
    addSolid(p.x, p.z, W + 0.4, D + 0.4, yaw, H);
    for (let f = 0; f <= T.f; f++) {
      const y = f * fh,
        raw = f > T.f - 4;
      g.mat(...CO);
      if (f) g.box(-W, y - 0.24, -D, W, y, D);
      if (f === T.f) break;
      g.mat(...(raw ? CO : DK));
      for (const x of [-1, -0.36, 0.36, 1])
        for (const z of [-1, 0, 1]) {
          if (z === 0 && Math.abs(x) < 0.5) continue;
          g.box(x * (W - 0.5) - 0.32, y, z * (D - 0.5) - 0.32, x * (W - 0.5) + 0.32, y + fh - 0.24, z * (D - 0.5) + 0.32, 'tb');
        }
      if (raw) {
        g.mat(K.timber, 0xb08a56, 0.8);
        for (let i = 0; i < 9; i++) {
          const x = Q.r(-W + 1, W - 1),
            z = (Q() < 0.5 ? -1 : 1) * Q.r(D * 0.5, D - 0.8);
          g.tube(
            [
              [x, y, z],
              [x, y + fh - 0.24, z],
            ],
            0.05,
            4,
          );
        }
      } else if (f < T.f * 0.55) {
        /* brick between the pillars, holes for windows */ g.mat(K.brick, f < 5 ? 0xb9b2a4 : 0xb5694a, 0.85);
        for (const z of [-1, 1])
          for (let i = 0; i < 3; i++) {
            if (Q() < 0.16) continue;
            const a = lerp(-W + 0.8, W - 0.8, i / 3),
              b = lerp(-W + 0.8, W - 0.8, (i + 1) / 3),
              zz = z * (D - 0.35);
            g.box(a, y, zz - 0.1, b, y + 1.0, zz + 0.1);
            g.box(a, y + 2.4, zz - 0.1, b, y + fh - 0.24, zz + 0.1);
            g.box(a, y + 1.0, zz - 0.1, a + (b - a) * 0.22, y + 2.4, zz + 0.1);
            g.box(b - (b - a) * 0.22, y + 1.0, zz - 0.1, b, y + 2.4, zz + 0.1);
          }
      }
      /* a bulb here and there, left burning for the night watch */ if (Q() < 0.3) {
        g.mat(K.plain, 0xffe2b0, 0.5, 0, 0.9);
        const x = Q.r(-W + 1.5, W - 1.5),
          z = (Q() < 0.6 ? 1 : -1) * (D - 1.4);
        g.bx(x, y + fh - 0.75, z, 0.16, 0.22, 0.16);
      }
    }
    /* nets */ g.mat(K.tarp, 0x2c7a4c, 0.9);
    for (const z of [-1, 1])
      for (let i = 0; i < 4; i++) {
        if (Q() < 0.22) continue;
        const a = lerp(-W, W, i / 4),
          b = lerp(-W, W, (i + 1) / 4),
          y0 = Math.floor(T.f * Q.r(0.52, 0.62)) * fh,
          y1 = (T.f - 3 - Math.floor(Q() * 3)) * fh;
        g.sheet(
          5,
          9,
          (u, v) => [
            lerp(a, b, u),
            lerp(y1, y0, v),
            z * (D + 0.22 + 0.16 * Math.sin(u * 6.3 + v * 9 + i) * (0.3 + v)),
            1 - 0.16 * Math.sin(v * 31),
            0,
          ],
          (u, v) => [u * 6, v * (y1 - y0)],
          { back: true },
        );
      }
    /* starter bars */ g.mat(K.rope, 0x6b4a36, 0.8);
    for (const x of [-1, -0.36, 0.36, 1])
      for (const z of [-1, 1])
        for (let i = 0; i < 4; i++)
          g.tube(
            [
              [x * (W - 0.5) + (i & 1 ? 0.2 : -0.2), H, z * (D - 0.5) + (i & 2 ? 0.2 : -0.2)],
              [x * (W - 0.5) + (i & 1 ? 0.24 : -0.24), H + 1.5 + Q() * 0.4, z * (D - 0.5) + (i & 2 ? 0.2 : -0.2)],
            ],
            0.022,
            3,
          );
    /* ---------- a tower crane beside it: lattice mast, cabin, jib, counterweight, red lamps ---------- */
    const cx = (ti ? -1 : 1) * (W + 3.6),
      cz = -D * 0.2,
      ch = H + 22,
      m = 0.85;
    g.mat(...ST);
    for (const x of [-1, 1])
      for (const z of [-1, 1]) g.box(cx + x * m - 0.09, 0, cz + z * m - 0.09, cx + x * m + 0.09, ch, cz + z * m + 0.09, 'b');
    for (let y = 0, i = 0; y < ch - 2; y += 2.9, i++)
      for (const [x0, z0, x1, z1] of i & 1
        ? [
            [-m, -m, m, -m],
            [m, -m, m, m],
            [m, m, -m, m],
            [-m, m, -m, -m],
          ]
        : [
            [m, -m, -m, -m],
            [m, m, m, -m],
            [-m, m, m, m],
            [-m, -m, -m, m],
          ])
        g.tube(
          [
            [cx + x0, y, cz + z0],
            [cx + x1, y + 2.9, cz + z1],
          ],
          0.05,
          3,
        );
    const ja = ti ? 2.5 : 0.55,
      jc = Math.cos(ja),
      js = Math.sin(ja),
      J = (d, y, o = 0) => [cx + js * d + jc * o, y, cz + jc * d - js * o];
    g.mat(...ST);
    for (const o of [-0.7, 0.7]) g.tube([J(-14, ch, o), J(46, ch, o)], 0.1, 4);
    g.tube([J(2, ch + 1.5), J(46, ch + 0.9)], 0.09, 4);
    g.tube([J(0, ch + 7.5), J(28, ch + 1.3)], 0.035, 3);
    g.tube([J(0, ch + 7.5), J(-13, ch + 0.1)], 0.035, 3);
    for (const o of [-0.7, 0.7]) g.tube([J(0, ch, o), J(0, ch + 7.5)], 0.09, 4);
    for (let d = 2, i = 0; d < 45; d += 2.2, i++)
      for (const o of [-0.7, 0.7]) g.tube([J(d, ch, o), J(d + 2.2 * (i & 1 ? 0 : 1), ch + 1.4)], 0.04, 3);
    g.mat(...DK);
    {
      const a = J(-13, ch - 2.4);
      g.at(p.x, CURB, p.z, yaw);
      g.push();
      g.sub(a[0], a[1], a[2], ja);
      g.box(-1, 0, -1.6, 1, 2.5, 1.6);
      g.pop();
    }
    g.mat(K.paint, 0xe8e4da, 0.4);
    {
      const a = J(1.2, ch - 2.2, 1.5);
      g.push();
      g.sub(a[0], a[1], a[2], ja);
      g.box(-0.7, 0, -0.8, 0.7, 1.9, 0.8);
      g.pop();
    }
    g.mat(K.cable, 0x20242a, 0.5, 0.4);
    {
      const d = ti ? 18 : 31,
        a = J(d, ch),
        b = J(d, ch - 34);
      g.tube([a, b], 0.03, 3);
      g.mat(K.timber, 0x9a7a4a, 0.8);
      g.bx(b[0], b[1] - 0.4, b[2], 2.6, 0.3, 0.5);
    }
    g.mat(K.plain, 0xff2a18, 0.4, 0, 1);
    for (const a of [J(0, ch + 7.7), J(45.5, ch + 1.2), J(-13.8, ch + 0.5)]) g.bx(a[0], a[1], a[2], 0.34, 0.34, 0.34);
  });
  /* ---------- the fence along the railway wall, sheds of the workers with wet tin roofs, heaps ---------- */
  {
    const pts = [];
    for (let s = 1700; s <= 1868; s += 4) {
      const p = L.at(s, -13.2 - (s < 1730 ? (1730 - s) * 0.02 : 0), {});
      pts.push(p);
    }
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i],
        b = pts[i + 1],
        l = hyp(b.x - a.x, b.z - a.z);
      g.at((a.x + b.x) / 2, CURB, (a.z + b.z) / 2, Math.atan2(b.x - a.x, b.z - a.z));
      g.mat(K.corrugated, hash(i * 3.1) < 0.12 ? 0x7f8f99 : 0x2f6d9e, 0.55);
      g.box(-0.03, 0.1, -l / 2, 0.03, 2.7 + 0.06 * hash(i), l / 2, 'b');
      g.mat(...GR);
      g.tube(
        [
          [0, 0, l / 2],
          [0, 2.9, l / 2],
        ],
        0.04,
        4,
      );
      addSolid(g.ox, g.oz, 0.12, l / 2, Math.atan2(b.x - a.x, b.z - a.z), 2.8);
    }
  }
  {
    const Q = RNG(404);
    for (let i = 0; i < 13; i++) {
      const s = 1698 + i * 12.6 + Q.r(-1.5, 1.5),
        o = -19.5 - Q.r(0, 4) - (i & 1 ? 6.5 : 0),
        b = SURYA.board;
      if (Math.abs(s - b.s) < 10.5 && o > -29) continue;
      const p = L.at(s, o, {}),
        w = Q.r(2.8, 4.2),
        d = Q.r(4.2, 6),
        h = Q.r(2.3, 2.8),
        y = yawAt(s) + Q.r(-0.1, 0.1);
      g.at(p.x, CURB, p.z, y);
      g.mat(K.corrugated, [0x6c7f86, 0x8b7a66, 0x5f7f92][i % 3], 0.7);
      g.box(-w / 2, 0, -d / 2, w / 2, h, d / 2, 'tb');
      g.mat(K.corrugated, [0x9aa7ac, 0x8f6a52, 0x7d9bb0, 0x77848a][i % 4], 0.42);
      g.quad(
        [-w / 2 - 0.35, h - 0.02, d / 2 + 0.3],
        [w / 2 + 0.35, h + 0.55, d / 2 + 0.3],
        [w / 2 + 0.35, h + 0.55, -d / 2 - 0.3],
        [-w / 2 - 0.35, h - 0.02, -d / 2 - 0.3],
      );
      g.quad(
        [w / 2 + 0.35, h + 0.53, d / 2 + 0.3],
        [-w / 2 - 0.35, h - 0.04, d / 2 + 0.3],
        [-w / 2 - 0.35, h - 0.04, -d / 2 - 0.3],
        [w / 2 + 0.35, h + 0.53, -d / 2 - 0.3],
      );
      /* tarpaulin with stones, a water drum, washing */ if (i % 3 === 0) {
        g.mat(K.tarp, 0x2454a8, 0.55);
        g.sheet(
          6,
          6,
          (u, v) => {
            const x = lerp(-w / 2 - 0.2, w * 0.2, u),
              q = ((x + w / 2 + 0.35) / (w + 0.7)) * 0.57;
            return [x, h + 0.03 + q + 0.03 * Math.sin(u * 9 + v * 7), lerp(-d / 2, d * 0.3, v), 1, 0];
          },
          (u, v) => [u * 3, v * 3],
          { back: true },
        );
      }
      g.mat(K.plastic, 0x1f2326, 0.45);
      g.cyl(w / 2 + 0.6, 0, d * 0.2, 0.32, 1.0, 0.32, 12);
      if (i % 4 === 1) {
        g.mat(K.plain, 0xffdfa6, 0.5, 0, 0.8);
        g.bx(-w / 2 - 0.06, h - 0.5, d * 0.2, 0.12, 0.16, 0.12);
      }
      addSolid(p.x, p.z, w / 2, d / 2, y, h);
    }
  }
  /* ---------- the board: steel legs, lattice, catwalk, six floodlights on arms ---------- */
  const B = SURYA.board,
    p = { x: B.x, z: B.z },
    yaw = B.yaw;
  g.at(p.x, CURB, p.z, yaw);
  const w = B.w / 2,
    y0 = B.y,
    y1 = B.y + B.h;
  g.mat(...GR);
  for (const x of [-0.78, -0.26, 0.26, 0.78]) {
    g.box(x * w - 0.11, 0, -1.05, x * w + 0.11, y1, -0.83);
    g.tube(
      [
        [x * w, 0.1, -4.2],
        [x * w, y0 + B.h * 0.7, -1],
      ],
      0.075,
      5,
    );
    g.box(x * w - 0.4, 0, -1.4, x * w + 0.4, 0.5, -0.5, 'b');
    addSolid(p.x + x * w * Math.cos(yaw) - 0.94 * Math.sin(yaw), p.z - x * w * Math.sin(yaw) - 0.94 * Math.cos(yaw), 0.3, 0.3, yaw, y1);
  }
  for (let i = 0; i <= 5; i++) {
    const y = lerp(y0 + 0.15, y1 - 0.15, i / 5);
    g.tube(
      [
        [-w, y, -0.5],
        [w, y, -0.5],
      ],
      0.05,
      4,
    );
  }
  for (const x of [-1, -0.5, 0, 0.5, 1])
    g.tube(
      [
        [x * w, y0, -0.5],
        [x * w, y1, -0.5],
      ],
      0.05,
      4,
    );
  g.mat(K.metal, 0x565d62, 0.6, 0.5);
  g.box(-w - 0.1, y0 - 0.12, -0.44, w + 0.1, y0, -0.04);
  g.box(-w - 0.1, y1, -0.44, w + 0.1, y1 + 0.12, -0.04);
  g.box(-w - 0.12, y0 - 0.12, -0.44, -w, y1 + 0.12, -0.04);
  g.box(w, y0 - 0.12, -0.44, w + 0.12, y1 + 0.12, -0.04);
  g.box(-w, y0, -0.44, w, y1, -0.4);
  g.box(-w, y0, -1.46, w, y1, -1.42);
  g.box(-w, y0 - 0.75, 0.1, w, y0 - 0.7, 0.95);
  for (let i = 0; i < 6; i++) {
    const x = lerp(-w * 0.86, w * 0.86, i / 5);
    g.mat(...GR);
    g.tube(
      [
        [x, y0 - 0.7, 0.5],
        [x, y0 - 0.55, 1.9],
      ],
      0.03,
      4,
    );
    g.mat(K.paint, 0x2b2f33, 0.5);
    g.box(x - 0.24, y0 - 0.66, 1.75, x + 0.24, y0 - 0.44, 2.1);
    g.mat(K.plain, 0xfff1d2, 0.3, 0, 1);
    g.box(x - 0.2, y0 - 0.44, 1.78, x + 0.2, y0 - 0.425, 2.07);
  }
  g.mat(...GR);
  g.tube(
    [
      [w * 0.9, 0.5, -1.3],
      [w * 0.9, y1, -0.6],
    ],
    0.03,
    4,
  );
  g.tube(
    [
      [w * 0.9 + 0.4, 0.5, -1.3],
      [w * 0.9 + 0.4, y1, -0.6],
    ],
    0.03,
    4,
  );
  for (let y = 0.8; y < y1; y += 0.42) {
    const k = (y - 0.5) / (y1 - 0.5);
    g.tube(
      [
        [w * 0.9, y, lerp(-1.3, -0.6, k)],
        [w * 0.9 + 0.4, y, lerp(-1.3, -0.6, k)],
      ],
      0.015,
      3,
    );
  }
  const m = new THREE.Mesh(g.geo(), MAT.kit);
  m.geometry.computeBoundingSphere();
  m.castShadow = m.receiveShadow = true;
  scene.add(m);
  SURYA.mesh = m;
  EXTRA_LIGHTS.push([p.x + Math.sin(yaw) * 5, p.z + Math.cos(yaw) * 5, 0.9, 13, 1]);
};
/* a picture from build/pack/film.json as a texture; without a browser (small tests) a grey one */
SURYA.picture = async function (b64, w, h) {
  const t = new THREE.Texture();
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  try {
    const s = atob(b64),
      u = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    t.image = await createImageBitmap(new Blob([u], { type: 'image/avif' }), { imageOrientation: 'flipY', premultiplyAlpha: 'none' });
    t.flipY = false;
  } catch (e) {
    const d = new Uint8Array(16).fill(150),
      q = new THREE.DataTexture(d, 2, 2);
    q.colorSpace = THREE.SRGBColorSpace;
    q.needsUpdate = true;
    return q;
  }
  t.needsUpdate = true;
  return t;
};

/* ---------- the wet window. Two sheets over the openings of the sea side: drops (solid, so that the lens can put its focus on them), and the glass itself, which mirrors
   what stands beside the line and mists over from the breath of forty people. A hand can wipe it: PANEW.u.uW = how far the hand has come (0..3).
   What is mirrored is not drawn twice: env() follows the ray from the pane to the wall, the houses, the far towers, the lit board and the lamps of the station, all at their true
   distance and true place along the line, so everything slides over his face as fast as it does outside ---------- */
const PANEW = {
  W: [
    [1.24, 2.53],
    [1.02, 2.47],
    [1.3, 2.38],
    [1.04, 2.29],
  ],
  u: {
    uTm: GU.uTime,
    uRn: { value: 0.8 },
    uSl: { value: 0.45 },
    uS: { value: 1800 },
    uY: { value: 0.4 },
    uHz: { value: new V3(0.3, 0.33, 0.38) },
    uSk: { value: new V3(0.4, 0.44, 0.5) },
    uCm: { value: new V3(3, 2.4, 1) },
    uBd: { value: null },
    uBc: { value: new V3(0, 0, -500) },
    uBn: { value: new V3(1, 0, 0) },
    uBr: { value: new V3(0, 0, 1) },
    uBs: { value: new THREE.Vector3(15, 6.56, 0) },
    uW: { value: 0 },
    uFg: { value: 0.82 },
    uWp: { value: [0, 1, 2, 3].map(() => new THREE.Vector2()) },
    uK: { value: 1 },
  },
  m: null,
  g: null,
};
PANEW.env = /* glsl */ `uniform float uTm,uRn,uSl,uS,uY,uK; uniform vec3 uHz,uSk,uCm,uBc,uBn,uBr,uBs; uniform sampler2D uBd;
float h1_(float n){ return fract(sin(n*12.9898+4.1)*43758.5453); }
vec3 h3_(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yxz+33.33); return fract((q.xxy+q.yzz)*q.zyx); }
/* p, d in metres of the coach: x to the sea side, y up from the rail, z back along the line */
vec3 env(vec3 p,vec3 d){ float ix=1./max(d.x,.05),up=clamp(d.y*1.5+.12,0.,1.); vec3 c=mix(uHz,uSk,up); float t,z,y;
 /* far off: tall houses, the two raw towers and their cranes */
 t=(82.-p.x)*ix; z=uS+p.z+d.z*t; y=p.y+d.y*t+uY; { float i=floor(z/15.),h=10.+22.*h1_(i)*h1_(i+7.),a=0.; if(abs(z-1808.)<12.5) h=107.; else if(abs(z-1756.)<11.) h=83.; if(abs(z-1792.)<.8&&y<128.||abs(y-128.)<.7&&abs(z-1804.)<30.) a=1.; if(y<h||a>.5){ vec2 q=vec2(z/3.1,y/3.45),f=fract(q); float w=h1_(floor(q.x)*3.1+floor(q.y)*17.3+i); c=mix(vec3(.050,.056,.066),c,.42); if(h>60.) c*=.80+.35*step(.24,f.y); else if(w>.86&&f.x>.25&&f.x<.8&&f.y>.3&&f.y<.75) c+=vec3(.62,.38,.16)*.55; } }
 /* near: the wall of the sports grounds, and trees behind it */
 t=(17.5-p.x)*ix; z=uS+p.z+d.z*t; y=p.y+d.y*t+uY; { float q=z*.31,i=floor(q),f=q-i; f=f*f*(3.-2.*f); float h=2.6+5.2*mix(h1_(i),h1_(i+1.),f)+.35*sin(z*1.9)+.22*sin(z*4.3); if(abs(z-1786.)<46.) h=2.9; if(y<h) c=mix(vec3(.022,.026,.026),vec3(.045,.050,.048),clamp((y-1.)/max(h,1.),0.,1.)); if(y<2.1) c=vec3(.060,.057,.052); }
 /* the lit board, at its own place */
 { float dn=dot(d,uBn); if(abs(dn)>1e-3){ float s=dot(uBc-p,uBn)/dn; if(s>0.){ vec3 q=p+d*s-uBc; vec2 w=vec2(dot(q,uBr)/uBs.x,q.y/uBs.y)+.5; if(w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.) c=textureLod(uBd,w,1.).rgb*uBs.z*(dn<0.?1.:.05); else if(abs(w.x-.5)<.53&&w.y<=0.&&w.y>-1.&&abs(fract(w.x*4.)-.5)<.03) c*=.25; } } }
 /* the wall beside the line; in the cutting it is all there is to see, in the station there are lamps on it */
 t=(7.0-p.x)*ix; z=uS+p.z+d.z*t; y=p.y+d.y*t; float st=step(1232.,z)*step(z,1497.),top=max(1.5,.9-uY); if(y<top||st>.5){ float n=h1_(floor(z/.62)+floor(y/.40)*31.); c=vec3(.060,.056,.052)*(.55+.9*n); { float e=fract(z/26.)-.5,o=(e*26.)*(e*26.)+(y-3.9)*(y-3.9); if(uY<-.4&&st<.5){ c+=vec3(.95,.62,.30)*.55*exp(-o*.55); if(o<.012) c=vec3(7.,4.8,2.5); } } if(st>.5){ c=vec3(.20,.20,.185)*(.62+.38*n); if(y>3.75) c=vec3(.055,.06,.062); float l=fract(z/9.)-.5; if(y>3.62&&y<3.80&&abs(l)<.075) c=vec3(5.4,5.7,5.6); else c+=vec3(.26,.27,.26)*exp(-(l*l*60.+(y-3.6)*(y-3.6)*1.6)); if(y<1.05) c=vec3(.10,.10,.095); } }
 return min(max(c*uK,vec3(0.)),vec3(60.)); }
`;
PANEW.drops = /* glsl */ `
/* drops that stand: a grid of cells, one drop in some of them, flatter below than above. -> place inside it (-1..1), distance from its middle, is there one */
vec4 beads(vec2 p,float n,float dens){ vec2 q=p*n,c=floor(q),f=fract(q)-.5; vec3 h=h3_(c); vec2 d=f-(h.xy-.5)*.44; float r=.095+.185*h.z*h.z,k=step(h3_(c+7.3).x,dens); d.x+=d.y*(h.x-.5)*.35; d.y*=d.y>0.?.80:1.14; float l=length(d)/r; return vec4(d/r,l,k*step(l,1.)); }
/* drops that run: a heavy head that sticks, slides and sticks again on a crooked way, and the thin wet line it leaves. The wind of the train pushes them back */
vec4 runs(vec2 p,float n){ p.x-=p.y*uSl; float x=p.x*n,c=floor(x),fx=fract(x)-.5; vec3 h=h3_(vec2(c,3.1)); float t=uTm/(3.4+5.*h.y)+h.x*9.,k=floor(t),f=fract(t); vec3 g=h3_(vec2(c,k)); float go=f<.35?.514*f:f<.6?.18+.02*(f-.35):.185+2.0375*(f-.6),yh=2.80-go; float bend=.17*sin(p.y*19.+h.z*20.+g.x*6.)+.08*sin(p.y*47.+g.y*9.),hb=.17*sin(yh*19.+h.z*20.+g.x*6.)+.08*sin(yh*47.+g.y*9.); float r=.0044+.0034*g.z,on=step(g.y,.25+.6*uRn); vec2 d=vec2((fx-(g.x-.5)*.4-hb)/n,p.y-yh); d.y*=d.y>0.?.55:1.; float l=length(d)/r; if(l<1.) return vec4(d/r,l,on);
 float a=(p.y-yh)/.42; if(a>0.&&a<1.){ float w=max(r*.42*(1.-a*.7)*(.75+.25*sin(p.y*130.+h.x*9.)),1e-5),e=abs((fx-(g.x-.5)*.4-bend)/n)/w; if(e<1.) return vec4((fx-(g.x-.5)*.4-bend)/n/w,0.,e,on*.5); } return vec4(0.,0.,2.,0.); }
`;
PANEW.wiped = /* glsl */ `uniform float uW,uFg; uniform vec2 uWp[4];
/* how far the glass is wiped clear at (z, y): along the way of the hand, up to where it has come */
float wiped(vec2 p){ if(uW<=0.) return 0.; float m=0.,n=.010*sin(p.x*90.+p.y*31.)+.006*sin(p.y*170.); for(int i=0;i<3;i++){ float e=clamp(uW-float(i),0.,1.); if(e<=0.) break; vec2 a=uWp[i],b=mix(a,uWp[i+1],e),u=b-a,v=p-a; float k=clamp(dot(v,u)/max(dot(u,u),1e-5),0.,1.),d=length(v-u*k)+n; m=max(m,1.-smoothstep(.052,.078,d)); } return m; }
`;
PANEW.build = function () {
  const P = [],
    I = [];
  for (const S of WINS)
    for (const [a, b] of S) {
      const n = P.length / 3,
        x = 1.59;
      P.push(x, WY0, a, x, WY0, b, x, WY1, b, x, WY1, a);
      I.push(n, n + 1, n + 2, n, n + 2, n + 3);
    }
  PANEW.W.forEach((q, i) => PANEW.u.uWp.value[i].set(q[0], q[1]));
  PANEW.u.uBd.value = SURYA.tex.board;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setIndex(I);
  const VS = 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    put = (g, m, o) => {
      const M = new THREE.Mesh(g, m);
      M.frustumCulled = false;
      M.matrixAutoUpdate = false;
      M.visible = false;
      M.renderOrder = o;
      scene.add(M);
      return M;
    },
    OVER = {
      side: THREE.DoubleSide,
      transparent: true,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      blendEquation: THREE.AddEquation,
      uniforms: PANEW.u,
      vertexShader: VS,
    };
  PANEW.g = put(
    g,
    new THREE.ShaderMaterial(
      Object.assign(
        {
          depthWrite: false,
          fragmentShader:
            'precision highp float; varying vec3 vP;\n' +
            PANEW.env +
            PANEW.wiped +
            `void main(){ vec2 p=vec2(vP.z,vP.y); vec3 V=vP-uCm; V*=inversesqrt(max(dot(V,V),1e-6)); float cs=clamp(abs(V.x),0.,1.),k=1.-cs,F=.085+.80*k*k*k*k; float w=wiped(p),n=h3_(floor(p*300.)).x,mist=uFg*(1.-w)*(.92+.08*n)*(.72+.28*smoothstep(1.95,2.40,p.y))+uFg*.05; /* where the hand was, the water is left in fine streaks */ mist+=uFg*.09*w*step(.82,h3_(vec2(floor(p.y*150.+p.x*12.),3.)).x);
 vec3 c=vec3(0.); if(uCm.x>1.59) c+=env(vP,vec3(abs(V.x),V.y,V.z))*F*1.35; vec3 m=uCm.x>1.59?uHz*.62+vec3(.100,.096,.086)*uK:uHz*.95+vec3(.035,.034,.031)*uK; gl_FragColor=vec4(min(max(c*(1.-mist*.55)+m*mist,vec3(0.)),vec3(3e4)),clamp(mist+F*.5,0.,1.)); }`,
        },
        OVER,
      ),
    ),
    3,
  );
  /* a drop is a small lens. From inside one sees the city in it upside down; from outside it lets through what lies behind it, is dark along its lower edge and carries one bright point. It writes its depth, so that the lens can put the focus on the glass */
  PANEW.m = put(
    g,
    new THREE.ShaderMaterial(
      Object.assign(
        {
          depthWrite: true,
          fragmentShader:
            'precision highp float; varying vec3 vP;\n' +
            PANEW.env +
            PANEW.wiped +
            PANEW.drops +
            `void main(){ vec2 p=vec2(vP.z,vP.y); float w=wiped(p); vec4 b=runs(p,13.); if(b.w<.4) b=runs(p+vec2(.37,.11),8.5); if(b.w<.4) b=beads(p,44.,(.17+.12*uRn)*(1.-.55*w)); if(b.w<.4) b=beads(p+3.7,92.,.17*(1.-.7*w)); if(b.w<.4) discard; float l=min(b.z,1.),line=step(b.w,.75)*step(.4,b.w); vec2 n=b.xy*(.30+.70*l); vec3 V=vP-uCm; V*=inversesqrt(max(dot(V,V),1e-6)); vec3 c; float a; vec2 q=b.xy-vec2(-.36,.40); float pt=1.-smoothstep(.015,.075,dot(q,q)),edge=smoothstep(.55,1.,l);
 if(uCm.x<1.59){ vec3 d=vec3(max(V.x,.35),V.y-n.y*.85,V.z-n.x*.85); d*=inversesqrt(max(dot(d,d),1e-6)); c=env(vP,d)*(1.-.60*edge); a=.92; c*=a; c+=uHz*pt*1.6; }
 else { vec3 N=vec3(.62,n.y,n.x); N*=inversesqrt(max(dot(N,N),1e-6)); vec3 R=V-2.*dot(V,N)*N; float f=1.-clamp(-dot(V,N),0.,1.); f=.04+.55*f*f*f; float low=smoothstep(.15,.95,-b.y); a=.16+.74*edge*(.35+.65*low)+.10*low; c=vec3(.012,.013,.016)*a; if(R.x>0.) c+=env(vP,R)*f*(1.-low*.7); c+=(uHz*2.4+vec3(.10,.10,.095)*uK)*pt; }
 if(line>.5){ a*=.35; c*=.45; } float s=1.-smoothstep(.86,1.,l); gl_FragColor=vec4(min(max(c*s,vec3(0.)),vec3(3e4)),clamp(a*s,0.,1.)); }`,
        },
        OVER,
      ),
    ),
    4,
  );
  /* the rubber round his window and the strip of metal that holds it, seen from both sides; the bent pole outside the door that everybody hangs on */
  {
    const h = new GB(900),
      [z0, z1] = WINS[2][2],
      R = (a, b, c, d, x0, x1, m) => {
        h.mat(...m);
        for (const [p, q, u, v] of [
          [z0 - a, z1 + a, WY0 - a, WY0 + b],
          [z0 - a, z1 + a, WY1 - b, WY1 + a],
          [z0 - a, z0 + b, WY0 + b, WY1 - b],
          [z1 - b, z1 + a, WY0 + b, WY1 - b],
        ])
          h.box(x0, u, p, x1, v, q);
      };
    R(0.004, 0.02, 0, 0, 1.578, 1.6, [K.rubber, 0x121314, 0.85]);
    R(0.004, 0.007, 0, 0, 1.572, 1.604, [K.metal, 0xaab0b3, 0.38, 0.85]);
    /* steel that many hands have made dull: it shows the light of the sky and of the lamps, not only what it mirrors */ h.mat(
      K.metal,
      0xc4c9cc,
      0.38,
      0.5,
    );
    const D = 2.5;
    h.tube(
      [
        [1.625, 1.96, D + 0.6],
        [1.655, 1.99, D + 0.585],
        [1.665, 2.06, D + 0.575],
        [1.665, 3.02, D + 0.575],
        [1.655, 3.09, D + 0.585],
        [1.625, 3.12, D + 0.6],
      ],
      0.0155,
      9,
    );
    PANEW.f = put(h.geo(), MAT.kit2, 2);
    PANEW.f.castShadow = PANEW.f.receiveShadow = true;
  }
};
/* the panes ride with the coach F; null = put them away */
PANEW.at = function (F) {
  const M = PANEW.m,
    u = PANEW.u;
  if (!M) return;
  M.visible = PANEW.g.visible = PANEW.f.visible = !!F;
  if (!F) return;
  for (const m of [M, PANEW.g, PANEW.f]) {
    m.matrix.fromArray(F);
    m.matrixWorldNeedsUpdate = true;
  }
  const dl = (o, x, y, z) => o.set(F[0] * x + F[1] * y + F[2] * z, F[4] * x + F[5] * y + F[6] * z, F[8] * x + F[9] * y + F[10] * z),
    a = GU.uFogA.value,
    B = SURYA.board,
    C = camera.position;
  dl(u.uCm.value, C.x - F[12], C.y - F[13], C.z - F[14]);
  u.uS.value = F.s;
  u.uY.value = F[13] - CURB;
  u.uHz.value.set(a.r, a.g, a.b);
  u.uSk.value.set(a.r * 1.15, a.g * 1.18, a.b * 1.25);
  dl(u.uBc.value, B.x - F[12], CURB + B.y + B.h / 2 - F[13], B.z - F[14]);
  dl(u.uBn.value, Math.sin(B.yaw), 0, Math.cos(B.yaw));
  dl(u.uBr.value, Math.cos(B.yaw), 0, -Math.sin(B.yaw));
  u.uBs.value.set(B.w, B.h, SURYA.lit.value);
  u.uRn.value = Math.max(0.35, WX.rain);
};
/* the hand on the glass: where it is when it has come q (0..3) along its way */
PANEW.hand = q => {
  const W = PANEW.W,
    i = Math.min(2, Math.floor(q)),
    k = Math.min(1, q - i);
  return [lerp(W[i][0], W[i + 1][0], k), lerp(W[i][1], W[i + 1][1], k)];
};

/* ---------- the photograph: a print of the nineties, ten by thirteen, its corners bent from the wallet ---------- */
CINE.prop.photo = {
  pose: 'print',
  lie: [0.052, 0.014, 0.003],
  im() {
    const W = 0.05,
      H = 0.0635,
      g = new THREE.PlaneGeometry(W * 2, H * 2, 8, 10),
      P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i) / W,
        y = P.getY(i) / H;
      P.setZ(i, 0.005 * x * x - 0.0045 * y * y + (x > 0.74 && y > 0.78 ? 0.0035 : 0));
    }
    g.computeVertexNormals();
    const f = SURYA.tex.photo,
      m = patch(new THREE.MeshStandardMaterial({ map: f, roughness: 0.34, side: THREE.DoubleSide }), 'human_photo', {
        u: { uSlit: ARR.slit },
        fp: 'uniform vec4 uSlit;',
        map: ' if(dot(uSlit.xyz,vWPos)+uSlit.w>0.) discard;\n#include <map_fragment>\n if(!gl_FrontFacing) diffuseColor.rgb=vec3(.80,.78,.72);',
      });
    return new THREE.InstancedMesh(g, m, 12);
  },
};

/* ---------- his telephone with the list of calls on it, in the language that is read. ARR.scr = how bright the glass is, 0 = switched off ---------- */
CINE.prop.phoneV = {
  pose: 'read',
  lie: [0.03, 0.02, 0.003],
  im() {
    const G = new THREE.PlaneGeometry(0.0655, 0.1385),
      P = G.attributes.position;
    for (let i = 0; i < P.count; i++) P.setZ(i, 0.0052);
    const u = { uSc: ARR.scr, uLg: ARR.lg },
      m = patch(new THREE.MeshStandardMaterial({ map: SURYA.tex.phone, roughness: 0.12 }), 'human_phoneV', {
        u,
        fp: 'uniform float uSc,uLg;',
        map: 'vec3 sc_=texture2D(map,vec2((vMapUv.x+uLg)/3.,vMapUv.y)).rgb; diffuseColor.rgb=vec3(.012);',
        emis: 'totalEmissiveRadiance+=sc_*uSc;',
      });
    const M = new THREE.InstancedMesh(G, m, 12);
    return M;
  },
};

HOOK.load.push(async () => {
  let D = null;
  try {
    D = JSON.parse(await asset('film'));
  } catch (e) {
    console.warn('pictures for the arrival are missing', e.message);
  }
  SURYA.tex.board = await SURYA.picture(D && D.board);
  SURYA.tex.photo = await SURYA.picture(D && D.photo);
  /* without the picture of his father nobody sees an empty card: the lens then stays on his face */ ARR.print = !!(
    D &&
    D.photo &&
    D.photo.length > 4000
  );
  SURYA.tex.phone = await SURYA.picture(D && D.phone);
  SURYA.build();
  const B = SURYA.board,
    t = SURYA.tex.board,
    m = patch(
      new THREE.MeshStandardMaterial({ map: t, roughness: 0.55, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 1 }),
      'suryaB',
      { u: { uBl: SURYA.lit }, fp: 'uniform float uBl;', emis: 'totalEmissiveRadiance*=uBl;' },
    ),
    q = new THREE.Mesh(new THREE.PlaneGeometry(B.w, B.h), m);
  q.position.set(B.x + Math.sin(B.yaw) * 0.0, CURB + B.y + B.h / 2, B.z + Math.cos(B.yaw) * 0.0);
  q.rotation.y = B.yaw;
  q.receiveShadow = true;
  scene.add(q);
  SURYA.face = q;
  /* the same picture on its back, for those who look round when the train has passed */ {
    const k = new THREE.Mesh(q.geometry, m),
      d = 1.5;
    k.position.set(B.x - Math.sin(B.yaw) * d, q.position.y, B.z - Math.cos(B.yaw) * d);
    k.rotation.y = B.yaw + PI;
    k.receiveShadow = true;
    scene.add(k);
  }
  PANEW.build();
  CINE.mesh('photo');
  CINE.mesh('phoneV');
});
/* the floodlights come on with the street lamps */
HOOK.draw.push(() => {
  const n = 1 - sat(TODCUR.sunI / 1.5);
  SURYA.lit.value = (0.02 + 2.1 * Math.max(n, GU.uGlow ? sat(GU.uGlow.value) * 0.8 : 0)) / Math.max(0.6, TODCUR.exp || 1);
});

/* ============================================================
   M01, THE TRAIN. He comes home on the local, in the rain, after five years. Everything hangs on the clock of the railway: T(-20) = twenty seconds before the train stands at Marine Lines.
   His coach passes the lit board at -35.9; there the line goes down into the cutting; at -22 the platform begins. At a cut the clock may jump (S.jump), nobody sees it.
   Places are metres of the coach: x to the sea side, y up from the rail, z back along the train; it runs towards -z. D = middle of his door, the window is the third of the middle bay (z .59 to 1.51).
   The first picture takes over the last one of the prologue: same lens, same place, same man in the same door (PROLOGUE.view)
   ============================================================ */
const ARR = {
  from: -57,
  c: 4,
  D: 2.5,
  seat: [1.23, 1.43, 2.6],
  door: [1.6, -0.04, 2.15],
  out: [-1.36, -0.26, -2.13],
  scr: { value: 0 },
  lg: { value: 0 },
  /* what lies beyond this plane of the photograph is under his shirt */ slit: { value: new THREE.Vector4(0, 0, 0, -1) },
  L: {
    i1: ['Five years, brother. You remember where home is?', 'पाँच साल, भाई। याद है घर कहाँ है?', 'पाच वर्षं, भावा. घर कुठे आहे, आठवतंय?'],
    a1: ['Unless somebody moved it.', 'किसी ने हटा ना दिया हो, तो।', 'कोणी हलवलं नसेल, तर.'],
    i2: ['Give it another month.', 'एक महीना और रुक जा।', 'अजून एक महिना थांब.'],
    i3: [
      'I am outside the station. Listen for the car that coughs.',
      'स्टेशन के बाहर हूँ। जो गाड़ी खाँस रही हो, वो मेरी।',
      'स्टेशनबाहेर आहे. जी गाडी खोकत असेल, ती माझी.',
    ],
  },
};
/* the slow train that comes to rest at platform 2 of Marine Lines in `lead` seconds: the railway's clock is moved, the trains are not. Trains that would hide the sea side are taken out */
ARR.train = function (lead) {
  /* the hour may just have been set: then the timetable is written anew now, not a moment later when our train would be lost with the old one */ {
    const h = ttHour(TT.t);
    if (TT.h === null || Math.abs(wrapA(((h - TT.h) / 12) * PI)) > 0.05) ttReset();
  }
  let b = null;
  for (let g = 0; g < 3 && !b; g++) {
    for (const u of TT.list) {
      if (u.S.id !== 'slow') continue;
      const c = callAt(u, STID.ML, 2);
      if (c && c.up && c.stop && c.a > TT.t + 8 && (!b || c.a < b.a)) b = { u, a: c.a, d: c.d };
    }
    if (!b) ttFill(TT.t + 1500 * (g + 1));
  }
  if (!b) return null;
  TT.t = b.a - lead;
  TT.h = ttHour(TT.t);
  const st = {},
    q = {};
  TT.list = TT.list.filter(u => {
    if (u === b.u || u.S.k !== 'W' || u.S.mode === 'F') return true;
    for (let t = -lead; t < 6; t += 6) {
      const o = turnAt(u, b.a + t, st);
      if (!o || o.st !== 2) continue;
      const w = turnAt(b.u, b.a + t, q);
      if (w && Math.abs(o.P.s(o.x) - w.P.s(w.x)) < 420) return false;
    }
    return true;
  });
  return b;
};
/* how far wind and rain are shut out where the lens stands: 0 = in the open door, .4 = behind the glass */ ARR.hush = k => {
  if (typeof SND !== 'undefined' && SND.room) SND.room(k, 'train');
};
/* a direction of the coach in the world */ const stDir = (x, y, z) => {
  const F = STAGE.F;
  return F ? [F[0] * x + F[4] * y + F[8] * z, F[1] * x + F[5] * y + F[9] * z, F[2] * x + F[6] * y + F[10] * z] : [x, y, z];
};
/* the lens of the first picture in metres of the coach: { p, l, mm } */
ARR.view = () => {
  let v = null;
  try {
    v = typeof PROLOGUE !== 'undefined' && PROLOGUE.view && PROLOGUE.view(innerWidth / innerHeight);
  } catch (e) {
    v = null;
  }
  if (!v || !(v.mm > 10)) v = { eye: [3.4, 2.42, 1.93], dir: [-0.944, -0.035, -0.328], mm: 38 };
  const p = [1.62 + v.eye[2], v.eye[1] - 0.01, ARR.D - v.eye[0]],
    d = [v.dir[2], v.dir[1], -v.dir[0]];
  return { p, l: p.map((q, i) => q + d[i] * 4), mm: v.mm };
};
ARR.place = function (S) {
  S.sky({ h: 18.55, rain: 0.85 });
  const R = (S.R = ARR.train(-ARR.from));
  if (!R) return;
  const u = R.u,
    st = {},
    F = new Float32Array(16),
    c = ARR.c,
    D = ARR.D,
    lu = u.lu,
    tube = CABL.value;
  u.lu = 0.42;
  S.undo.push(() => {
    u.lu = lu;
    CABL.value = tube;
    PANEW.at(null);
    ARR.scr.value = 0;
    ARR.hush(0);
  });
  S.T = () => TT.t - R.a;
  S.jump = t => {
    TT.t = R.a + t;
    STAGE.step();
    for (const a of CINE.all) a.hs = null;
  };
  const frame = () => {
    if (!TT.list.includes(u)) TT.list.push(u);
    turnAt(u, TT.t, st);
    return coachFrame(st.P, st.x, c, st.v, F);
  };
  frame();
  S.go(F[12], F[14]);
  S.v = () => st.v || 0;
  ARR.lg.value = SUBS.li || 0;
  /* the others: nobody by his window or where he and the lens stand; a knot of people already waiting at the platform door */
  if (!u.fr) u.fr = Array.from({ length: NCO }, () => new Float32Array(16));
  const L = coachFolk(u, c, 0),
    keep = q =>
      (q[0] > 0.2 && q[1] > -0.5 && q[1] < D + 1.4) ||
      (q[0] > -0.95 && q[1] > D - 1.3 && q[1] < D + 1.6) ||
      (q[3] === 0 && q[0] < 0 && q[1] > 0.7 && q[1] < 2) ||
      (q[0] < -0.9 && q[1] < D && q[1] > D - 1);
  CSPOT.forEach((q, i) => {
    if (keep(q)) L.used.add(i);
  });
  for (let i = L.p.length - 1; i >= 0; i--)
    if (keep(CSPOT[L.p[i].spot])) {
      freePose(L.p[i]);
      L.p.splice(i, 1);
      RF.riders--;
    }
  let n = 0;
  CSPOT.forEach((q, i) => {
    if (n < 7 && q[3] && !L.used.has(i) && q[0] < 0 && Math.abs(q[1] - D) < 1.7) {
      L.used.add(i);
      const p = rider(L.R, RCLS[c], i, null, FML);
      L.p.push(p);
      RF.riders++;
      n++;
    }
  });
  const a = (S.a = S.hero()),
    W = ARR.door;
  S.stage(frame, x => (Math.abs(x) > 1.66 ? 0.92 : FY));
  S.side = 1;
  a.noRest = 1;
  if (a.p) a.p.wetK = 0.08;
  S.undo.push(() => {
    a.p.wetK = undefined;
    a.noRest = 0;
  });
  PANEW.u.uW.value = 0;
  PANEW.u.uFg.value = 0.86;
  /* half in the shelter of the coach: the open shirt flutters, it does not stand out like a sail */ if (typeof LOOSEJ !== 'undefined')
    for (const j of [60, 61]) {
      const J = LOOSEJ[j],
        w = J[11];
      J[11] = 0.42;
      S.undo.push(() => {
        J[11] = w;
      });
    }
  /* he stands on the sill and leans out, his right hand high on the pole, as in the last picture of the prologue */ a.aboard(
    W[0],
    D + W[1],
    W[2],
    FY,
  );
  a.look = () => STAGE.out([9, 1.75, D - 3.2]);
  a.g('leanto', { a: 0.15, f: 0.8, l: -0.6, in: 0.01 });
  a.g('touch', { side: 'R', rail: 1, d: 999, in: 0.01, P: () => STAGE.out([1.665, 2.9, D + 0.575]), u: () => stDir(0, 1, 0) });
  /* in every picture: the light of the board, lamps that go by, the tubes, the wiping hand, the panes; no rain in the coach */
  S.neon = 1;
  S.tick = dt => {
    if (!STAGE.F) return;
    const s = STAGE.F.s,
      B = SURYA.board,
      p = STAGE.inn([B.x, CURB + B.y + B.h / 2, B.z]),
      bump = (d, w) => Math.exp((-d * d) / w);
    S.glow = Math.exp(-Math.pow((p[2] - 7) / 15, 2)) * SURYA.lit.value;
    const f9 = s / 9,
      f26 = (s + 1.3) / 26;
    S.lampsBy =
      s < 1500 ? (S.v() > 0.4 ? bump(f9 - Math.floor(f9) - 0.5, 0.012) : 0) : s < 1706 ? 0.75 * bump(f26 - Math.floor(f26) - 0.5, 0.01) : 0;
    if (S.fl !== undefined) {
      S.fl += dt;
      const q = S.fl;
      S.neon = q > 0.75 ? 1 : q < 0.07 ? 0.15 : q < 0.2 ? 1 : q < 0.42 ? 0.08 : 1;
      if (q > 0.75) S.fl = undefined;
      CABL.value = tube * (0.25 + 0.75 * S.neon);
    }
    if (S.wipe) {
      S.wq = Math.min(3, (S.wq || 0) + dt * 1.5);
      PANEW.u.uW.value = S.wq;
    }
    if (S.mist !== undefined) PANEW.u.uFg.value = damp(PANEW.u.uFg.value, S.mist, 0.8, dt);
    PANEW.at(STAGE.F);
    if (GU.uCarB) {
      const G = STAGE.F;
      GU.uCarA.value.set(G[12], G[14], Math.cos(STAGE.yaw), Math.sin(STAGE.yaw));
      GU.uCarB.value.set(1.6, 10, G[13] + 3.45, 1);
    }
    if (finalPass && finalPass.uniforms.uRainL) finalPass.uniforms.uRainL.value = 0;
  };
  S.passing = () => {
    const g = S.glow || 0,
      l = S.lampsBy || 0,
      c = S.scr || 0;
    return [g * 1.5 + l * 0.62 + c * 0.2, g * 1.12 + l * 0.55 + c * 0.27, g * 0.62 + l * 0.44 + c * 0.4];
  };
};
ARR.run = function* (S) {
  const a = S.a,
    T = S.T;
  if (!S.R) return;
  const till = t => () => T() >= t,
    L = ARR.L,
    D = ARR.D,
    B = SURYA.board,
    cool = [0.8, 0.9, 1.05],
    tube = [1, 0.97, 0.9],
    hd =
      (y = 0) =>
      () => {
        const e = a.eyeS();
        return [e[0], e[1] + y, e[2]];
      },
    G = () => a.where('photo') || [1.18, 2.02, 1.02],
    V = () => a.where('phoneV') || a.where('phoneR') || [1.22, 2.08, 1.0],
    board =
      (y = 0.5) =>
      () =>
        STAGE.inn([B.x, CURB + B.y + B.h * y, B.z]);
  /* light at the window: the grey sky from outside, the tubes of the coach from above and behind */ const WIN = o =>
      Object.assign(
        { key: { loc: 84, el: 16, col: cool, k: 1.0, soft: 0.5 }, rim: { loc: -100, el: 50, col: tube, k: 0.95 }, fill: 0.09, amb: 0.32 },
        o,
      ),
    /* from outside: the lens looks for the height at which his eyes stand between two bars of the window */ OUT = (z, z2, o = {}) => {
      let y = null,
        n = 0;
      const dur = o.dur || 9;
      return S.view(
        t => {
          const e = a.eyeS(),
            q = 1.67 / Math.max(1.2, 3.25 - e[0]);
          if (n++ < 4 || y === null) {
            let b = 9;
            for (const g of [2.253, 2.387, 2.52]) {
              const h = (g - e[1] * q) / (1 - q);
              if (Math.abs(h - 2.42) < Math.abs(b - 2.42)) b = h;
            }
            y = clamp(b, 2.05, 2.72);
          }
          const k = clamp(t / dur, 0, 1);
          return [lerp(3.25, 3.1, k), y, lerp(z, z2, k)];
        },
        a,
        Object.assign({ mm: 85, dur, at: [0.53, 0.4], T: 5, hand: 0.4 }, o),
      );
    };

  /* with his own eyes: a thing in his hand */ const eyes = (T, mm, o) =>
    S.view(
      () => {
        const e = a.eyeS(),
          y = a.ab ? a.ab.yaw : 0;
        return [e[0] + Math.sin(y) * 0.02, e[1] + 0.01, e[2] + Math.cos(y) * 0.02];
      },
      T,
      Object.assign({ a, own: 1, mm, T: 2.2, hand: 0.5, dur: 5, w: 5, at: [0.5, 0.5], foc: T }, o),
    );

  /* 1. ink becomes rain. The lens stands where the draughtsman stood; when the ink has gone it moves in on his face. The title stands in the sky beside him */
  {
    const W = ARR.view(),
      end = [2.92, 2.74, D - 1.78],
      from = () => (S.inkT === undefined ? -1 : S.t - S.inkT - 1.7),
      k = () => glide(from() / 5.4),
      /* when he takes out the photograph the lens goes down to his hand with him */ low = () =>
        S.inkT === undefined ? 0 : smooth(4.9, 6.7, S.t - S.inkT),
      he = () => {
        const e = a.eyeS();
        return [e[0], e[1] - 0.02 - 0.088 * low(), e[2]];
      };
    S.lamps({
      key: { loc: 118, el: 22, col: cool, k: 1.0, soft: 0.5 },
      rim: { loc: -62, el: 46, col: tube, k: 1.0 },
      fill: 0.1,
      amb: 0.48,
    });
    const s = S.view(
      () => {
        const q = k();
        return W.p.map((v, i) => lerp(v, end[i], q));
      },
      () => {
        const q = k(),
          e = he();
        return W.l.map((v, i) => lerp(v, e[i] + (i === 2 ? 0.42 : 0), q));
      },
      { a, mm: W.mm, at: [0.5, 0.5], T: 4, hand: 0, foc: () => a, lock: 1, name: 'the door' },
    );
    const f = s.f;
    s.f = t => {
      const q = k();
      s.mm = lerp(W.mm, 56, q);
      s.T = lerp(4, 2.8, q);
      s.hand = 0.5 * q;
      return f(t);
    };
    S.cut(s);
    const heir = typeof PROLOGUE !== 'undefined' && PROLOGUE.tail;
    if (!heir) S.inkT = S.t;
    yield () => S.inkT !== undefined || S.t > 9;
    if (S.inkT === undefined) S.inkT = S.t;
    S.jump(ARR.from);
    yield 5.0;
    a.hold('L', 'photo', 'print');
    yield 0.7;
    a.look = () => STAGE.out(STAGE.with(G));
    yield till(-48.4);
  }
  /* 2. his father, laughing, before the shutter with the name on it */
  ARR.hush(0.16);
  S.lamps(WIN({ key: { loc: 120, el: 40, col: cool, k: 1.1, soft: 0.5 }, rim: { loc: -80, el: 50, col: tube, k: 1.0 } }));
  if (ARR.print) S.cut(eyes(G, 54, { T: 7, name: 'the photograph' }));
  yield 2.2;
  SFX('buzz');
  yield 0.6;
  /* 3. it rings. First he puts his father away, carefully */
  a.look = () => STAGE.out([7, 2.4, D - 4]);
  ARR.hush(0.06);
  S.lamps({ key: { loc: 112, el: 20, col: cool, k: 1.0, soft: 0.5 }, rim: { loc: -62, el: 46, col: tube, k: 1.0 }, fill: 0.1, amb: 0.44 });
  S.cut(S.view([2.86, 2.66, D - 1.62], a, { mm: 45, T: 2.2, hand: 0.6, dur: 4, at: [0.47, 0.235], name: 'he puts it away' }));
  yield 0.45;
  SFX('buzz');
  a.look = () => STAGE.out(STAGE.with(G));
  a.g('breast', { side: 'L', d: 1.9 });
  yield 0.62;
  S.sfx('paper');
  yield 0.53;
  a.hold('L', null);
  yield 0.75;

  /* 4. the window. Mist, and somebody behind it; then a palm, and his face. "You remember where home is?" */
  ARR.hush(0.4);
  a.drop();
  a.aboard(ARR.seat[0], ARR.seat[1], ARR.seat[2], FY + FML.seatH - 0.46 * a.size);
  a.st = 'sit';
  a.anim = 'sit1';
  a.elbow = [0.1, -1, 0.55];
  a.hold('R', 'phone', 'ear');
  if (a.h.R) a.h.R.t0 = -9;
  a.look = () => STAGE.out([9, 2.3, -1.9]);
  if (T() < -43.6) S.jump(-43.6);
  S.lamps(WIN({}));
  S.cut(OUT(0.82, 0.94, { foc: () => [1.59, 2.42, 1.15], name: 'the look' }));
  yield 0.25;
  {
    const say = S.say('imran', L.i1, { vo: 1, phone: 1, stay: 1, gap: 0.12 });
    a.g('touch', {
      side: 'L',
      d: 3.3,
      in: 0.5,
      out: 0.6,
      P: () => {
        const h = PANEW.hand(S.wq || 0);
        return STAGE.out([1.589, h[1], h[0]]);
      },
      n: () => stDir(1, 0, 0),
      flat: 1,
      tw: -0.16,
      bend: 0.08,
    });
    S.later(0.95, () => {
      S.wipe = 1;
    });
    S.later(1.2, () => S.pull(() => a, 0.9));
    yield* say;
  }
  /* 5. we sit opposite him. He talks, and behind him, through the wet glass, slides what he does not see */
  S.mist = 0.28;
  if (T() < -39.6) yield till(-39.6);
  PANEW.u.uFg.value = Math.min(PANEW.u.uFg.value, 0.4);
  a.look = () => STAGE.out([1.25, 2.22, -4]);
  S.lamps(WIN({ key: { loc: 114, el: 12, col: cool, k: 1.0, soft: 0.55 }, rim: { loc: 20, el: 50, col: tube, k: 0.1 }, amb: 0.48 }));
  S.cut(
    S.view([0.8, 2.12, 0.26], a, {
      p2: [0.85, 2.14, 0.36],
      mm: 31,
      dur: 6,
      at: [0.75, 0.4],
      T: 5.6,
      hand: 0.55,
      name: 'what he does not see',
    }),
  );
  yield 0.5;
  yield* S.say('raghu', L.a1, { stay: 1, gap: 0.1 });
  a.feel('smile', 0.35);
  yield till(-34.3);
  /* 6. its light goes over his face */
  S.jump(-35.8);
  a.feel('neutral', 0.5);
  a.look = () => STAGE.out([9, 2.3, -1.9]);
  S.lamps(WIN({}));
  S.cut(OUT(0.98, 1.08, { mm: 90, at: [0.52, 0.42], name: 'the light' }));
  yield* S.say('imran', L.i2, { vo: 1, phone: 1, stay: 1, gap: 0.05 });
  a.feel('laugh', 0.55);
  yield 0.9;
  a.feel('smile', 0.8);
  yield 0.5;
  a.feel('neutral', 0.8);
  yield* S.say('imran', L.i3, { vo: 1, phone: 1, stay: 1, gap: 0.25 });
  /* 7. the list. His thumb hangs over it */
  ARR.scr.value = 2.6;
  S.scr = 1;
  a.hold('R', 'phoneV', 'read');
  a.thumb = 0.05;
  a.look = () => STAGE.out(STAGE.with(V));
  S.cut(eyes(V, 58, { name: 'the list' }));
  yield 1.5;
  /* the tube over his head goes out for a moment, twice; not for those who have turned flashes down */ if ((SET.flash ?? 1) >= 0.5)
    S.fl = 0;
  yield 1.5;
  a.thumb = 0.22;
  yield 0.4;
  /* 8. behind the glass: his face in the light of the telephone. The brakes; he switches it off; the lamps of the station go over him, one by one */
  S.cut(OUT(1.02, 1.12, { mm: 92, at: [0.52, 0.42], name: 'not played' }));
  a.feel('sad', 0.45);
  S.score('home', { in: 3.5, vol: 0.8, wait: 1.2 });
  yield 1.7;
  SFX('squeal');
  yield 0.5;
  ARR.scr.value = 0;
  S.scr = 0;
  a.thumb = undefined;
  yield 0.8;
  a.look = () => STAGE.out([8, 2.55, -2]);
  yield 2.9;
  /* 9. in the open door on the platform side, a hand on the rail outside, the wind in his shirt */
  ARR.hush(0.12);
  const A = ARR.out_;
  S.jump(Math.max(T(), -8.6));
  a.hold('R', null);
  a.hold('L', null);
  a.hg = {};
  a.drop();
  a.ges = [];
  a.anim = null;
  a.feel('neutral', 1);
  a.aboard(A[0], D + A[1], A[2], FY);
  a.look = () => STAGE.out([-6, 2.5, D - 5]);
  a.g('touch', { side: 'R', rail: 1, d: 999, in: 0.01, P: () => STAGE.out([-1.675, 2.37, D - 0.74]), u: () => stDir(0, 1, 0) });
  S.lamps({
    key: { loc: -108, el: 26, col: [1, 0.94, 0.82], k: 0.9, soft: 0.4 },
    rim: { loc: 60, el: 52, col: tube, k: 0.8 },
    fill: 0.09,
    amb: 0.36,
  });
  S.cut(
    S.view([0.52, 2.63, D + 0.95], hd(-0.12), {
      a,
      p2: [0.42, 2.62, D + 0.8],
      mm: 34,
      dur: 7,
      at: [0.44, 0.47],
      T: 2,
      hand: 0.8,
      foc: () => a,
      name: 'the platform',
    }),
  );
  yield till(-2.4);
  /* 10. from the platform. The train stands, everybody pushes out past him; he is the last */
  ARR.hush(0);
  const M = STID.ML,
    P = (s, o, y) => {
      const q = M.L.at(s, o, {});
      return [q.x, M.y + y, q.z];
    },
    sD = ARR.stopS(S) + D;
  S.lamps({ key: { cam: -52, el: 40, col: [1, 0.94, 0.82], k: 1.0, soft: 0.3 }, rim: { cam: 150, el: 34, col: tube, k: 1.0 } });
  S.cut(
    S.view(P(sD - 1.75, -1.1, 1.58), hd(-0.1), {
      a,
      mm: 58,
      dur: 12,
      p2: P(sD - 1.55, -1.45, 1.58),
      at: [0.52, 0.36],
      T: 2,
      hand: 0.6,
      w: 5,
      world: 1,
      raw: 1,
      foc: () => a,
      name: 'the last one',
    }),
  );
  yield till(0.25);
  a.look = () => STAGE.out([-5, 2.6, D - 1.2]);
  ARR.off(S);
  yield 3.1;
  /* 11. one step down. The camera goes after him through the door, and stays: from here he is ours */
  {
    const W = [
      [1.1, D - 0.02],
      [-0.4, D - 0.02],
      [-1.36, D - 0.22],
      [-1.8, D - 0.12],
      [-3.05, D - 0.2],
      [-3.95, D - 1.5],
      [-4.05, D - 6],
    ];
    a.drop('touch');
    a.look = undefined;
    S.lamps(null);
    a.walk(W.slice(3), { sp: 1.2 });
    S.cut(S.trail(a, W, { mm: 30, H: 2.05, eye: 0.24, d: 1.85, d2: 3.1, dur: 5, y: 1.62, look: 0, hand: 0.8, name: 'behind him' }));
    yield 2.2;
    yield* S.settle(3.2);
  }
};
ARR.out_ = ARR.out;
/* the knot at the platform door gets off, one after the other */
ARR.off = function (S) {
  const u = S.R.u,
    L = u.folk && u.folk[ARR.c],
    e = PEDGE.find(q => q.S === STID.ML && q.pf === 2),
    D = ARR.D;
  if (!L || !e) return;
  const b = DOORZ.indexOf(D),
    fl = u.fr[ARR.c].flip || 1;
  let n = 0;
  for (const p of L.p.slice().sort((p, q) => p.lx - q.lx))
    if (!p.go && p.act !== 'sit' && p.lx < 0.3 && Math.abs(p.lz - D) < 1.8)
      p.go = {
        k: 'out',
        i: Math.abs(p.lz - D) < 0.5 ? 2 : 0,
        t: 0.05 + n++ * 0.36,
        z: D,
        x: e.sd * fl,
        e,
        s: doorS(e, ARR.c, fl > 0 ? b : 3 - b),
      };
};
/* where the middle of his coach comes to rest, in metres of the line */
ARR.stopS = S => {
  const st = {},
    F = new Float32Array(16);
  turnAt(S.R.u, S.R.a + 0.5, st);
  coachFrame(st.P, st.x, ARR.c, 0, F);
  return F.s;
};
/* play goes on: he stands on platform 2 of Marine Lines, also when the film was skipped or never shown */
ARR.end = function (S, c, skipped) {
  const M = STID.ML,
    a = S && S.a;
  if (a && a.ab && !skipped) {
    a.ashore();
    return;
  }
  if (a) a.ab = null;
  const s = M.stop + (ARR.c + 0.5) * COLEN,
    p = M.L.at(s, -2.6, {});
  placePlayer(p.x, p.z, Math.atan2(-p.dx, -p.dz));
  PL.y = PL.topY = M.y;
  syncPerson();
  populateReset();
  CAM.snap = true;
};
SCN.M01_train = {
  black: 1,
  again: () => ({}),
  place: S => ARR.place(S),
  run: S => ARR.run(S),
  end: (S, c, k) => ARR.end(S, c, k),
  tidy: () => {},
  /* the ink over the first picture begins to go: from now on the lens may move */ ink: S => {
    S.inkT = S.t;
  },
};
/* ---------- it does not rain in a station hall: the hall nearest to the lens gets a dry zone, as rooms have one (18p) ---------- */
HOOK.draw.push(() => {
  if (typeof DRY === 'undefined' || typeof STN === 'undefined' || !(WX.rain > 0.02)) return;
  let b = 130,
    H = null;
  for (const S of STN) {
    if (!S.conc || !S.hallH) continue;
    const q =
        S.dry ||
        (S.dry = (() => {
          const [a, e] = S.conc,
            [l, r] = S.lr || [S.conc[2], S.conc[3]],
            p = S.L.at(e, (l + r) / 2, {}),
            m = S.L.at(a, (l + r) / 2, {}),
            yaw = Math.atan2(p.x - m.x, p.z - m.z);
          return {
            x: p.x,
            z: p.z,
            c: Math.cos(yaw),
            s: Math.sin(yaw),
            w: (r - l) / 2,
            d: hyp(p.x - m.x, p.z - m.z),
            y: (S.deckY ?? S.y) + S.hallH,
            mx: (p.x + m.x) / 2,
            mz: (p.z + m.z) / 2,
          };
        })()),
      d = hyp(q.mx - camera.position.x, q.mz - camera.position.z);
    if (d < b) {
      b = d;
      H = q;
    }
  }
  if (H) {
    DRY.a[4].set(H.x, H.z, H.c, H.s);
    DRY.b[4].set(H.w, H.d, H.y, 1);
  }
});
