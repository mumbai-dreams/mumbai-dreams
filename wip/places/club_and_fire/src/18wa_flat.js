/* ============================================================
   18wa  THE FAMILY'S FLAT over the garage: one room and a half and a kitchen. His old bed and trunk, his sister's drawing board, his mother's stove, and the chair nobody sits in.
         The house is 09f, the light of a room at home and all that can be done in one is 18t, people who live by the clock are 18w.
         Marks for scenes: RATHOD.at('stove'), 'board', 'baba', 'shrine' ...; a prompt can be taken over with RATHOD.use.<name>
   ============================================================ */
/* x = 0 the middle, z = 0 the outside of the gallery wall, y = 0 the floor. xa: the thin wall of the half room, ga: the way through it. zb: the kitchen wall, gb: its opening, hb: how high */
const FLT = {
  u: 0.6,
  w: 7.8,
  d: 7.2,
  h: 2.88,
  t: 0.22,
  xa: -1.4,
  ga: [-3.95, -3.05],
  ha: 2.06,
  zb: -4.35,
  gb: [0.9, 2.1],
  hb: 2.16,
  dm: [-1.22, -0.24, 2.12],
  wm: [0.55, 2.45, 0.78, 2.12],
  wh: [-3.55, -2.15, 0.82, 2.1],
  tube: [1.42, 2.5, -4.22, 0.6],
  bulb: [-0.35, 2.34, -5.62],
  half: [-2.72, 2.3, -2.3],
  desk: [0.62, 1.5, -0.62],
};
/* do two points see each other past both inner walls? 0..1, soft at the edge of the way through. The same in the shader (FLSEE) and here, for the third lamp */
function flSee(p, q) {
  const F = FLT,
    S = (a, b, x) => {
      const t = clamp((x - a) / (b - a), 0, 1);
      return t * t * (3 - 2 * t);
    };
  let a = 1;
  if ((p[0] - F.xa) * (q[0] - F.xa) < 0) {
    const t = (F.xa - p[0]) / (q[0] - p[0]),
      y = lerp(p[1], q[1], t),
      z = lerp(p[2], q[2], t);
    a *=
      z < F.zb ? 0 : S(F.ga[0] - 0.06, F.ga[0] + 0.1, z) * (1 - S(F.ga[1] - 0.1, F.ga[1] + 0.06, z)) * (1 - S(F.ha - 0.1, F.ha + 0.06, y));
  }
  if ((p[2] - F.zb) * (q[2] - F.zb) < 0) {
    const t = (F.zb - p[2]) / (q[2] - p[2]),
      y = lerp(p[1], q[1], t),
      x = lerp(p[0], q[0], t);
    a *= S(F.gb[0] - 0.06, F.gb[0] + 0.1, x) * (1 - S(F.gb[1] - 0.1, F.gb[1] + 0.06, x)) * (1 - S(F.hb - 0.1, F.hb + 0.06, y));
  }
  return a;
}
const FLSEE = (() => {
  const F = FLT,
    n = v => v.toFixed(3),
    g = (a, c) => `smoothstep(${n(a - 0.06)},${n(a + 0.1)},${c})`,
    k = (a, c) => `(1.-smoothstep(${n(a - 0.1)},${n(a + 0.06)},${c}))`;
  return `float homeWall(vec3 p,vec3 q){ float a=1.; vec3 d=q-p; if((p.x-(${n(F.xa)}))*(q.x-(${n(F.xa)}))<0.){ vec3 c=p+d*((${n(F.xa)}-p.x)/d.x); a*=step(${n(F.zb)},c.z)*${g(F.ga[0], 'c.z')}*${k(F.ga[1], 'c.z')}*${k(F.ha, 'c.y')}; } if((p.z-(${n(F.zb)}))*(q.z-(${n(F.zb)}))<0.){ vec3 c=p+d*((${n(F.zb)}-p.z)/d.z); a*=${g(F.gb[0], 'c.x')}*${k(F.gb[1], 'c.x')}*${k(F.hb, 'c.y')}; } return a; }
/* which room a point is in: x main room, y kitchen, z half room; a little of the neighbours comes round the corner */
vec3 homeIn3(vec3 p){ float k=1.-smoothstep(${n(F.zb - 0.08)},${n(F.zb + 0.08)},p.z),h=(1.-k)*(1.-smoothstep(${n(F.xa - 0.08)},${n(F.xa + 0.08)},p.x)),m=(1.-k)*(1.-h); return vec3(m+.16*k+.14*h,k+.10*m,h+.05*m); }`;
})();
function flBake(b, from) {
  if (!b.l || !b.p) return from;
  const L = FLT.half;
  for (let i = from; i < b.nv; i++) {
    const x = b.p[i * 3],
      y = b.p[i * 3 + 1],
      z = b.p[i * 3 + 2],
      dx = L[0] - x,
      dy = L[1] - y,
      dz = L[2] - z,
      q = dx * dx + dy * dy + dz * dz,
      l = Math.sqrt(q) || 1,
      nl = (dx * b.n[i * 4] + dy * b.n[i * 4 + 1] + dz * b.n[i * 4 + 2]) / (127 * l),
      s = x > 1.5 || (z < FLT.zb - 0.1 && x > FLT.xa) ? 0 : flSee([x, y, z], L);
    b.l[i * 4 + 2] = s <= 0 ? 0 : Math.min(255, 255 * Math.sqrt((s * (Math.max(nl, 0) * 1.75 + 0.26 * (1 + nl))) / (q + 0.42) / 4));
  }
  return b.nv;
}
/* ---------- furniture that is used more than once; g stands in the piece's own frame, front towards +z ---------- */
function flatThings(g) {
  const T = {},
    B = (...a) => g.box(...a),
    P = K.plain,
    wood = (c = 0x7a5638, r = 0.5) => g.mat(K.wood, c, r),
    iron = (c = 0x3c3e3f, r = 0.5) => g.mat(K.metal, c, r, 0.6);
  /* the father's chair: teak, a seat and a back of cane, arms broad enough for a glass and a newspaper */
  T.arm = () => {
    wood(0x6b432a, 0.3);
    for (const s of [-1, 1]) {
      const x = s * 0.3;
      g.tube(
        [
          [x, 0, 0.27],
          [x, 0.6, 0.25],
        ],
        0.026,
        8,
        0.023,
      );
      g.tube(
        [
          [x, 0, -0.33],
          [x * 0.98, 0.38, -0.25],
          [x * 0.96, 1.02, -0.42],
        ],
        0.026,
        8,
        0.02,
      );
      B(x - 0.022, 0.33, -0.27, x + 0.022, 0.39, 0.25);
      const q = [];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        q.push([x, 0.615 + 0.012 * Math.sin(t * PI), lerp(0.36, -0.3, t)]);
      }
      for (let i = 0; i < 10; i++) {
        const a = q[i],
          b = q[i + 1],
          w0 = 0.038 + 0.022 * Math.sin((Math.min(1, i / 5) * PI) / 2) - (i > 7 ? (i - 7) * 0.01 : 0),
          w1 = 0.038 + 0.022 * Math.sin((Math.min(1, (i + 1) / 5) * PI) / 2) - (i > 6 ? (i - 6) * 0.01 : 0);
        g.quad([a[0] - w0, a[1], a[2]], [a[0] + w0, a[1], a[2]], [b[0] + w1, b[1], b[2]], [b[0] - w1, b[1], b[2]]);
        g.quad(
          [a[0] + w0, a[1] - 0.028, a[2]],
          [a[0] - w0, a[1] - 0.028, a[2]],
          [b[0] - w1, b[1] - 0.028, b[2]],
          [b[0] + w1, b[1] - 0.028, b[2]],
        );
        g.quad([a[0] + w0, a[1] - 0.028, a[2]], [b[0] + w1, b[1] - 0.028, b[2]], [b[0] + w1, b[1], b[2]], [a[0] + w0, a[1], a[2]]);
        g.quad([b[0] - w1, b[1] - 0.028, b[2]], [a[0] - w0, a[1] - 0.028, a[2]], [a[0] - w0, a[1], a[2]], [b[0] - w1, b[1], b[2]]);
      }
    }
    B(-0.29, 0.34, 0.21, 0.29, 0.39, 0.255);
    B(-0.29, 0.34, -0.27, 0.29, 0.39, -0.225);
    g.tube(
      [
        [-0.3, 1.0, -0.415],
        [0, 1.045, -0.44],
        [0.3, 1.0, -0.415],
      ],
      0.03,
      8,
    );
    B(-0.28, 0.5, -0.305, 0.28, 0.54, -0.275);
    const C = (u, v) => [lerp(-0.27, 0.27, u), 0.392 - 0.028 * Math.sin(u * PI) * Math.sin(v * PI), lerp(0.21, -0.23, v)],
      D = (u, v) => [lerp(-0.27, 0.27, u), lerp(0.54, 0.99, v), lerp(-0.285, -0.405, v) - 0.02 * Math.sin(u * PI) * Math.sin(v * PI)];
    g.mat(K.jute, 0xd2b27a, 0.7);
    for (const F of [C, D])
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 5; j++) {
          const a = F(i / 5, j / 5),
            b = F((i + 1) / 5, j / 5),
            c = F((i + 1) / 5, (j + 1) / 5),
            d = F(i / 5, (j + 1) / 5);
          g.quad(a, b, c, d);
          g.quad(b, a, d, c);
        }
  };
  /* a steel folding chair with a seat of painted tin */
  T.fold = (c = 0x8f3a2e) => {
    iron(0x5a5f63, 0.4);
    for (const s of [-1, 1]) {
      const x = s * 0.19;
      g.tube(
        [
          [x, 0, 0.2],
          [x, 0.44, -0.12],
          [x, 0.84, -0.2],
        ],
        0.011,
        6,
      );
      g.tube(
        [
          [x * 0.9, 0, -0.22],
          [x * 0.9, 0.44, 0.14],
        ],
        0.011,
        6,
      );
    }
    g.tube(
      [
        [-0.19, 0.84, -0.2],
        [0.19, 0.84, -0.2],
      ],
      0.011,
      6,
    );
    g.mat(K.paint, c, 0.4, 0.2);
    B(-0.18, 0.432, -0.14, 0.18, 0.448, 0.19);
    B(-0.18, 0.64, -0.185, 0.18, 0.82, -0.172);
  };
  T.books = (n, R, h0 = 0.2, dep = 0.15) => {
    let x = 0;
    for (let i = 0; i < n; i++) {
      const w = R.r(0.016, 0.042),
        h = h0 * R.r(0.82, 1.08),
        c = R.p([0x7a2f28, 0x26406a, 0xa8741e, 0x2f5a44, 0xb8b09a, 0x5a2f4a, 0x3a3d44, 0x8a4a22, 0x1f5a6a]);
      g.mat(P, c, 0.75);
      B(x, 0, -dep, x + w, h, 0, 'd');
      g.mat(P, 0xe9e2cc, 0.9);
      B(x + 0.003, h - 0.004, -dep + 0.004, x + w - 0.003, h + 0.0005, -0.006, 'd');
      g.mat(P, shade3(c, 1.7), 0.7);
      if (i % 3) B(x + w * 0.2, h * 0.62, 0, x + w * 0.8, h * 0.8, 0.0008, 'b');
      x += w + 0.0015;
    }
    return x;
  };
  /* a frame on the wall with something flat in it; the picture itself is hung by the paper builder */
  T.frame = (x, y, w, h, c = 0x4a2f1c, t = 0.022) => {
    g.mat(K.wood, c, 0.4);
    B(x - w / 2 - t, y - h / 2 - t, 0, x + w / 2 + t, y - h / 2, 0.02, 'b');
    B(x - w / 2 - t, y + h / 2, 0, x + w / 2 + t, y + h / 2 + t, 0.02, 'b');
    B(x - w / 2 - t, y - h / 2, 0, x - w / 2, y + h / 2, 0.02, 'b');
    B(x + w / 2, y - h / 2, 0, x + w / 2 + t, y + h / 2, 0.02, 'b');
    g.mat(P, 0xcfc6b0, 0.9);
    g.quad([x - w / 2, y - h / 2, 0.004], [x + w / 2, y - h / 2, 0.004], [x + w / 2, y + h / 2, 0.004], [x - w / 2, y + h / 2, 0.004]);
  };
  /* a curtain on a wire, gathered: one cloth from x0 to x1 in n half folds, both its sides. em 1/255 marks thin cloth: in a window the day shines through it (18t) */
  T.drape = (x0, x1, y0, y1, z, n, c, m = K.cotton, dp = 0.03, em = 0) => {
    const w = x1 - x0,
      R = RNG(n * 31 + ((w * 997) | 0)),
      a = [],
      b = [];
    for (let i = 0; i <= n; i++) {
      a.push(R.r(0.6, 1.15));
      b.push(i && i < n ? (R.r(-0.3, 0.3) * w) / n : 0);
    }
    g.mat(m, c, 0.95, 0, em);
    for (const k of [1, -1])
      GB.prototype.sheet.call(
        g,
        n,
        3,
        (u, v, i) => {
          const j = k > 0 ? i : n - i;
          return [
            x0 + (j / n) * w + b[j] * (0.2 + 0.8 * v),
            y1 + (y0 - y1) * v + (v > 0.99 ? 0.007 * Math.sin(j * 1.9) : 0),
            z + (j % 2 ? dp * a[j] * (0.6 + 0.4 * v) : 0) - (k < 0 ? 0.0015 : 0),
            j % 2 === (k > 0 ? 0 : 1) ? 0.86 : 1.06,
          ];
        },
        (u, v) => [u * w * 1.3, v * (y1 - y0)],
        { cr: 0.5 },
      );
  };
  T.jar = (x, y, z, r, h, c, lid = 0xc8a24a) => {
    g.mat(P, c, 0.12);
    g.lathe(
      x,
      z,
      [
        [0.001, y],
        [r, y + 0.004],
        [r, y + h * 0.82],
        [r * 0.72, y + h * 0.9],
        [r * 0.72, y + h],
      ],
      12,
    );
    g.mat(K.metal, lid, 0.35, 0.8);
    g.lathe(
      x,
      z,
      [
        [r * 0.78, y + h * 0.9],
        [r * 0.78, y + h * 1.04],
        [0.001, y + h * 1.05],
      ],
      12,
    );
  };
  T.plate = (x, y, z, r, tilt = 0) => {
    g.mat(K.metal, 0xc8ccd0, 0.24, 0.95);
    const L = [
      [0.001, 0],
      [r * 0.86, 0],
      [r, 0.013],
      [r, 0.016],
      [r * 0.9, 0.014],
      [r * 0.82, 0.003],
      [0.001, 0.003],
    ];
    if (!tilt) {
      g.lathe(
        x,
        z,
        L.map(q => [q[0], q[1] + y]),
        18,
      );
      return;
    }
    g.push();
    g.mtx(new M4().makeRotationX(PI / 2 - tilt).setPosition(x, y + r, z));
    g.lathe(0, 0, L, 16);
    g.mtx(null);
    g.pop();
  };
  T.glassw = (x, y, z, h = 0.11, r = 0.033) => {
    g.mat(K.metal, 0xccd0d4, 0.22, 0.95);
    g.lathe(
      x,
      z,
      [
        [0.001, y],
        [r * 0.78, y],
        [r, y + h],
        [r * 0.94, y + h],
        [r * 0.74, y + 0.006],
      ],
      12,
    );
  };
  return T;
}
/* ---------- the whole flat as one mesh ---------- */
function* familyRoom(f, r) {
  let n = 0;
  for (const _ of familyThings(f, r)) {
    n = flBake(f.b, n);
    yield;
  }
  flBake(f.b, n);
}
function* familyThings(f, r) {
  const g = f.g,
    O = homeTools(g),
    T = flatThings(g),
    F = FLT,
    R = f.R,
    W = F.w / 2,
    D = F.d,
    H = F.h,
    t = F.t,
    xa = F.xa,
    zb = F.zb,
    P = K.plain,
    M = K.metal,
    fine = RM.lv > 0,
    B = (...a) => g.box(...a),
    wood = (c = 0x7a5638, r = 0.5) => g.mat(K.wood, c, r),
    iron = (c = 0x3c3e3f, r = 0.5) => g.mat(M, c, r, 0.6),
    steel = (r = 0.25) => g.mat(M, 0xc6cace, r, 0.95),
    brass = (c = 0xc8a24a, r = 0.3) => g.mat(K.brass, c, r, 0.95),
    pal = DECOX.wall.o[decoOf('wall')],
    low = pal[1],
    hi = pal[2],
    at = (x, y, z, yaw = 0) => {
      g.push();
      g.sub(x, y, z, yaw);
    },
    end = () => g.pop();
  const ao = (x, y, z, nx, ny) => (ny < -0.5 ? 0.4 : 0.58 + 0.42 * Math.min(1, Math.max(0, y) / 0.45)),
    done = () => f.done(ao),
    part = (k, fn) => {
      done();
      const v0 = f.b.nv;
      fn();
      done();
      r.rg = r.rg || {};
      r.rg[k] = { a: v0, b: f.b.nv, p: f.b.p ? f.b.p.slice(v0 * 3, f.b.nv * 3) : null };
    };
  O.pm = K.timber;
  f.fr(0, 0, 0, 0);
  /* ---- floors: patterned cement tiles in the room, red oxide in the half room, kota stone in the kitchen; paler where everybody walks ---- */
  {
    const x0 = xa + 0.05,
      s = 0.25,
      nx = 21,
      nz = 17,
      dz = (zb + 0.06 + t) / -nz;
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const a = x0 + i * s,
          b = -t - j * dz,
          x = a + s / 2,
          z = b - dz / 2,
          worn = Math.exp(-((x + 0.1 + z * 0.42) ** 2 * 1.4)) * 0.16,
          k = 0.92 + R() * 0.1 + worn,
          e = i < 1 || j < 1 || i > nx - 2 || j > nz - 2,
          q = (y, h, c, ro) => {
            g.mat(P, c, ro);
            g.quad([x - h, y, z + h], [x + h, y, z + h], [x + h, y, z - h], [x - h, y, z - h]);
          },
          d = (y, h, c, ro) => {
            g.mat(P, c, ro);
            g.quad([x, y, z + h], [x + h, y, z], [x, y, z - h], [x - h, y, z]);
          };
        q(0, s / 2 - 0.0012, e ? [0.23 * k, 0.055 * k, 0.038 * k] : [0.5 * k, 0.455 * k, 0.36 * k], 0.3);
        if (!e) {
          if ((i + j) & 1) {
            d(0.0012, s * 0.44, [0.25 * k, 0.065 * k, 0.045 * k], 0.3);
            q(0.0022, s * 0.13, [0.52 * k, 0.47 * k, 0.37 * k], 0.3);
          } else {
            q(0.0012, s * 0.3, [0.07 * k, 0.11 * k, 0.085 * k], 0.3);
            d(0.0022, s * 0.25, [0.5 * k, 0.455 * k, 0.36 * k], 0.3);
            d(0.003, s * 0.1, [0.27 * k, 0.07 * k, 0.045 * k], 0.3);
          }
        }
      }
  }
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 12; j++) {
      const a = lerp(-W, xa - 0.05, i / 7),
        b = lerp(-W, xa - 0.05, (i + 1) / 7),
        c = lerp(-t, zb + 0.06, j / 12),
        e = lerp(-t, zb + 0.06, (j + 1) / 12),
        k = 1 + 0.26 * Math.exp(-(((a + b) / 2 + 2.2) ** 2) * 1.6) + (R() - 0.5) * 0.06;
      g.mat(P, [0.27 * k, 0.06 * k, 0.04 * k], 0.4);
      g.quad([a, 0, c], [b, 0, c], [b, 0, e], [a, 0, e]);
    }
  for (let i = 0; i < 13; i++)
    for (let j = 0; j < 5; j++) {
      const a = -W + i * 0.6,
        c = zb - 0.06 - j * 0.558,
        k = 0.86 + R() * 0.26;
      g.mat(P, [0.235 * k, 0.262 * k, 0.222 * k], 0.42);
      g.quad([a + 0.003, 0, c - 0.003], [a + 0.597, 0, c - 0.003], [a + 0.597, 0, c - 0.555], [a + 0.003, 0, c - 0.555]);
    }
  g.mat(P, 0x2a2824, 0.9);
  g.quad([-W, -0.003, zb - 0.05], [W, -0.003, zb - 0.05], [W, -0.003, -D], [-W, -0.003, -D]);
  g.mat(K.stone, 0x5c5850, 0.45);
  B(F.gb[0], 0, zb - 0.07, F.gb[1], 0.006, zb + 0.07, 'd');
  g.mat(K.timber, 0x6a4a34, 0.6);
  B(xa - 0.055, 0, F.ga[0], xa + 0.055, 0.014, F.ga[1], 'd');
  g.mat(K.stone, 0x8a8478, 0.5);
  B(F.dm[0], 0, -t - 0.02, F.dm[1], 0.01, 0.02, 'd');
  done();
  yield;
  /* ---- ceiling: boards on beams, painted once in a colour that has given up ---- */
  for (let i = 0; i < 30; i++) {
    const a = lerp(-W, W, i / 30),
      b = lerp(-W, W, (i + 1) / 30) - 0.008,
      k = 0.84 + R() * 0.26;
    g.mat(P, [0.5 * k, 0.505 * k, 0.44 * k], 0.95);
    g.quad([a, H - (i % 3) * 0.004, -D], [b, H - (i % 3) * 0.004, -D], [b, H - (i % 3) * 0.004, 0], [a, H - (i % 3) * 0.004, 0]);
  }
  g.mat(P, 0x14110d, 0.97);
  g.quad([-W, H + 0.004, -D], [W, H + 0.004, -D], [W, H + 0.004, 0], [-W, H + 0.004, 0]);
  g.mat(K.timber, 0xa89f8c, 0.9);
  for (let z = -0.58; z > -D; z -= 0.74) B(-W, H - 0.13, z - 0.045, W, H, z + 0.045, 't');
  done();
  yield;
  /* ---- walls: oil paint below, limewash above. Every room has its own colour, because three people never agreed ---- */
  const face = (a, b, L, H1, holes, c0, c1, st = 1.2) => {
      for (const [y0, y1, c, ro] of [
        [0, L, c0, 0.44],
        [L, H1, c1, 0.9],
      ]) {
        g.mat(P, c, ro);
        O.wall(a, b, y0, y1, holes, st);
      }
    },
    dm = F.dm,
    wm = F.wm,
    wh = F.wh,
    lowH = shade3(low, 1.05),
    blue = 0x6f93a6,
    blueH = 0xd6dfdc,
    kl = 0x9a8f74,
    kh = 0xd9ceb0;
  face(
    [W, -t],
    [xa + 0.05, -t],
    1.1,
    H,
    [
      [W - dm[1], W - dm[0], 0, dm[2]],
      [W - wm[1], W - wm[0], wm[2], wm[3]],
    ],
    lowH,
    hi,
  );
  face([xa - 0.05, -t], [-W, -t], 1.1, H, [[xa - 0.05 - wh[1], xa - 0.05 - wh[0], wh[2], wh[3]]], blue, blueH);
  face([-W, 0], [-W, zb + 0.06], 1.1, H, [], blue, blueH);
  face([W, zb + 0.06], [W, 0], 1.1, H, [], lowH, hi);
  const gA = [F.ga[0] - zb - 0.06, F.ga[1] - zb - 0.06, 0, F.ha];
  face([xa - 0.05, zb + 0.06], [xa - 0.05, -t], 1.1, H, [gA], blue, blueH);
  face([xa + 0.05, -t], [xa + 0.05, zb + 0.06], 1.1, H, [[-t - F.ga[1], -t - F.ga[0], 0, F.ha]], lowH, hi);
  face([-W, zb + 0.06], [xa - 0.05, zb + 0.06], 1.1, H, [], blue, blueH);
  face([xa + 0.05, zb + 0.06], [W, zb + 0.06], 1.1, H, [[F.gb[0] - xa - 0.05, F.gb[1] - xa - 0.05, 0, F.hb]], lowH, hi);
  face([W, zb - 0.06], [-W, zb - 0.06], 1.35, H, [[W - F.gb[1], W - F.gb[0], 0, F.hb]], kl, kh);
  face([-W, zb], [-W, -D], 1.35, H, [], kl, kh);
  face([W, -D], [W, zb], 1.35, H, [], kl, kh);
  const lw = [1.46, 2.34, 1.22, 2.02];
  face([-W, -D], [W, -D], 1.35, H, [[lw[0] + W, lw[1] + W, lw[2], lw[3]]], kl, kh);
  for (const [x0, z0, x1, z1, c] of [
    [xa + 0.05, zb + 0.06, xa + 0.058, F.ga[0], low],
    [xa + 0.05, F.ga[1], xa + 0.058, -t, low],
    [W - 0.008, zb + 0.06, W, -t, low],
    [xa + 0.05, zb + 0.06, F.gb[0], zb + 0.068, low],
    [F.gb[1], zb + 0.06, W, zb + 0.068, low],
    [dm[1] + 0.08, -t - 0.008, W, -t, low],
    [-W, zb + 0.06, -W + 0.008, -t, blue],
    [-W, zb + 0.06, xa - 0.05, zb + 0.068, blue],
    [xa - 0.058, F.ga[1], xa - 0.05, -t, blue],
  ]) {
    g.mat(P, shade3(c, 0.5), 0.5);
    B(x0, 1.085, z0, x1, 1.115, z1);
    B(x0, 0, z0, x1, 0.09, z1);
  }
  done();
  yield;
  /* the thickness of the openings, frames, the board over the kitchen door */
  g.mat(P, 0xe4dcc4, 0.85);
  const jamb = (x0, x1, z0, z1, h) => {
    if (x1 - x0 < 0.2) {
      g.quad([x0, 0, z1], [x1, 0, z1], [x1, h, z1], [x0, h, z1]);
      g.quad([x1, 0, z0], [x0, 0, z0], [x0, h, z0], [x1, h, z0]);
      g.quad([x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1]);
    } else {
      g.quad([x0, 0, z0], [x0, 0, z1], [x0, h, z1], [x0, h, z0]);
      g.quad([x1, 0, z1], [x1, 0, z0], [x1, h, z0], [x1, h, z1]);
      g.quad([x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1]);
    }
  };
  /* seen from inside the way: the two sides look at each other */ {
    const [z0, z1] = F.ga,
      h = F.ha,
      a = xa - 0.05,
      b = xa + 0.05;
    g.quad([a, 0, z0], [b, 0, z0], [b, h, z0], [a, h, z0]);
    g.quad([b, 0, z1], [a, 0, z1], [a, h, z1], [b, h, z1]);
    g.quad([a, h, z0], [b, h, z0], [b, h, z1], [a, h, z1]);
    const [x0, x1] = F.gb,
      H1 = F.hb,
      c = zb - 0.06,
      d = zb + 0.06;
    g.quad([x0, 0, d], [x0, 0, c], [x0, H1, c], [x0, H1, d]);
    g.quad([x1, 0, c], [x1, 0, d], [x1, H1, d], [x1, H1, c]);
    g.quad([x0, H1, c], [x1, H1, c], [x1, H1, d], [x0, H1, d]);
  }
  void jamb;
  const trim = 0x5f8879;
  g.mat(
    K.timber,
    srgb(trim).map(v => v * 1.7),
    0.55,
  );
  for (const [q, a, b] of [
    [dm, 0, dm[2]],
    [wm, wm[2], wm[3]],
    [wh, wh[2], wh[3]],
  ]) {
    B(q[0] - 0.06, a, -t - 0.02, q[0], b + 0.06, -t);
    B(q[1], a, -t - 0.02, q[1] + 0.06, b + 0.06, -t);
    B(q[0], b, -t - 0.02, q[1], b + 0.06, -t);
    if (a) B(q[0] - 0.08, a - 0.045, -t - 0.12, q[1] + 0.08, a, -t + 0.02);
  }
  for (const [a, b] of [
    [F.ga[0] - 0.055, F.ga[0]],
    [F.ga[1], F.ga[1] + 0.055],
  ])
    for (const x of [xa - 0.062, xa + 0.05]) B(x, 0, a, x + 0.012, F.ha + 0.055, b, 'd');
  for (const x of [xa - 0.062, xa + 0.05]) B(x, F.ha, F.ga[0], x + 0.012, F.ha + 0.055, F.ga[1], '');
  done();
  yield;
  /* stains and nails, paler squares where pictures hung for thirty years, a crack that is painted over each Diwali */
  {
    const blot = (p, u, w, h, c, k) => {
      for (const [q, e] of [
        [1, 0.5],
        [0.72, 0.3],
        [0.45, 0.2],
      ]) {
        const f0 = 1 - (1 - k) * e,
          n = 22,
          L = [];
        g.mat(P, shade3(c, 1 - (1 - k) * (q > 0.9 ? 0.34 : q > 0.6 ? 0.68 : 1)), 0.92);
        void f0;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU,
            m = q * (0.86 + 0.14 * Math.sin(a * 3 + w * 9) + 0.08 * Math.sin(a * 7 + h * 5));
          L.push([Math.cos(a) * w * m, Math.sin(a) * h * m]);
        }
        const at_ = (a, d) => [p[0] + u[0] * a[0] + (u[2] ? d : 0), p[1] + a[1], p[2] + u[2] * a[0] + (u[2] ? 0 : d)],
          d = (1.3 - q) * 0.0012 * (u[3] || 1);
        for (let i = 0; i < n; i++) g.quad(at_([0, 0], d), at_(L[i], d), at_(L[(i + 1) % n], d), at_(L[(i + 1) % n], d));
      }
    };
    blot([lw[0] - 0.22, 2.02, -D], [1, 0, 0], 0.3, 0.5, kh, 0.9);
    blot([lw[1] + 0.2, 1.76, -D], [1, 0, 0], 0.16, 0.36, kh, 0.9);
    blot([-W, 2.42, -1.1], [0, 0, -1], 0.5, 0.26, blueH, 0.93);
    blot([2.75, 2.66, zb + 0.06], [1, 0, 0], 0.55, 0.15, hi, 0.93);
    g.mat(P, shade3(hi, 1.1), 0.9);
    g.quad([W - 0.001, 1.62, -2.36], [W - 0.001, 1.62, -1.96], [W - 0.001, 1.94, -1.96], [W - 0.001, 1.94, -2.36]);
    g.mat(P, shade3(hi, 0.8), 0.9);
    const cr = [
      [W - 0.0015, 2.8, -1.1],
      [W - 0.0015, 2.52, -1.18],
      [W - 0.0015, 2.31, -1.12],
      [W - 0.0015, 2.02, -1.27],
      [W - 0.0015, 1.8, -1.22],
    ];
    for (let i = 0; i < 4; i++) g.tube([cr[i], cr[i + 1]], 0.0022, 3);
  }
  done();
  yield;
  /* ---- the lamps: a tube over the kitchen door, a bulb in the kitchen, one by his bed ---- */
  {
    const [x, y, z, l] = F.tube;
    g.mat(P, 0xe6e7e0, 0.4);
    B(x - l - 0.04, y + 0.015, zb + 0.06, x + l + 0.04, y + 0.075, zb + 0.1, 'b');
    g.mat(P, 0xdfe5e6, 0.25);
    B(x - l, y - 0.014, z - 0.014, x + l, y + 0.014, z + 0.014);
    part('glow0', () => {
      g.mat(P, 0xeef7ff, 0.3, 0, 0.9);
      B(x - l, y - 0.016, z - 0.016, x + l, y + 0.016, z + 0.016);
    });
    g.mat(P, 0x23211f, 0.6);
    for (const s of [-1, 1]) B(x + s * (l + 0.012) - 0.014, y - 0.022, zb + 0.09, x + s * (l + 0.012) + 0.014, y + 0.04, z + 0.02);
  }
  [F.bulb, F.half].forEach(([x, y, z], i) => {
    g.mat(P, 0x17171a, 0.6);
    B(x - 0.003, y + 0.05, z - 0.003, x + 0.003, H - 0.13, z + 0.003, 'td');
    g.lathe(
      x,
      z,
      [
        [0.022, y + 0.03],
        [0.02, y + 0.08],
        [0.006, y + 0.09],
      ],
      7,
    );
    g.mat(P, 0xd8cdb4, 0.15);
    g.lathe(
      x,
      z,
      [
        [0.001, y - 0.053],
        [0.023, y - 0.043],
        [0.033, y - 0.015],
        [0.025, y + 0.015],
        [0.019, y + 0.032],
      ],
      9,
    );
    part('glow' + (i + 1), () => {
      g.mat(P, 0xffd898, 0.3, 0, 0.9);
      g.lathe(
        x,
        z,
        [
          [0.001, y - 0.056],
          [0.025, y - 0.046],
          [0.035, y - 0.015],
          [0.027, y + 0.015],
          [0.021, y + 0.033],
        ],
        9,
      );
    });
  });
  {
    const [x, z] = r.fans[0];
    iron(0xd8d4c8, 0.4);
    g.tube(
      [
        [x, H - 0.13, z],
        [x, H - 0.4, z],
      ],
      0.011,
      6,
    );
    g.lathe(
      x,
      z,
      [
        [0.05, H - 0.13],
        [0.045, H - 0.18],
        [0.011, H - 0.19],
      ],
      10,
    );
  }
  done();
  yield;
  /* ================= the room ================= */
  /* half a lace curtain in the window, a full one beside the door if he bought it */
  g.mat(M, 0xb89a5a, 0.3, 0.9);
  g.tube(
    [
      [wm[0] - 0.02, 1.52, -t - 0.012],
      [wm[1] + 0.02, 1.52, -t - 0.012],
    ],
    0.004,
    5,
  );
  T.drape(wm[0], wm[1], wm[2] + 0.05, 1.52, -t - 0.03, 46, 0xf6f2e6, K.sheet, 0.013, 1 / 255);
  {
    const cu = decoOf('curtain');
    if (cu) {
      const c = cu === 1 ? [0x3f7a4a, K.check] : [0xf0e6d0, K.sheet];
      g.tube(
        [
          [wm[0] - 0.16, wm[3] + 0.13, -t - 0.06],
          [wm[1] + 0.16, wm[3] + 0.13, -t - 0.06],
        ],
        0.01,
        6,
      );
      T.drape(wm[0] - 0.14, wm[0] + 0.26, 0.55, wm[3] + 0.12, -t - 0.08, 10, c[0], c[1], 0.03, 1 / 255);
      T.drape(wm[1] - 0.26, wm[1] + 0.14, 0.55, wm[3] + 0.12, -t - 0.08, 10, c[0], c[1], 0.03, 1 / 255);
    }
  }
  /* the curtain of the half room, drawn aside */ g.mat(M, 0xb89a5a, 0.3, 0.9);
  g.tube(
    [
      [xa + 0.085, F.ha + 0.02, F.ga[0] - 0.08],
      [xa + 0.085, F.ha + 0.02, F.ga[1] + 0.08],
    ],
    0.007,
    6,
  );
  at(xa + 0.07, 0, F.ga[1] + 0.1, PI / 2);
  T.drape(-0.02, 0.3, 0.05, F.ha + 0.015, 0, 10, 0x8a3b32, K.check);
  end();
  done();
  yield;
  /* his sister's drawing board. She looks west, the window is on her left: that is how one draws with the right hand */
  at(0.72, 0, -0.98, PI / 2);
  {
    const y0 = 0.8,
      y1 = 1.4,
      z0 = 0.24,
      z1 = -0.32,
      L = 0.62,
      Q = (u, v, h = 0) => {
        const k = Math.hypot(y1 - y0, z1 - z0),
          ny = (z0 - z1) / k,
          nz = (y1 - y0) / k;
        return [lerp(-L, L, u), lerp(y0, y1, v) + ny * h, lerp(z0, z1, v) + nz * h];
      };
    const slab = (u0, v0, u1, v1, h0, h1) => {
      const a = Q(u0, v0, h1),
        b = Q(u1, v0, h1),
        c = Q(u1, v1, h1),
        d = Q(u0, v1, h1),
        e = Q(u0, v0, h0),
        i = Q(u1, v0, h0),
        j = Q(u1, v1, h0),
        k = Q(u0, v1, h0);
      g.quad(a, b, c, d);
      g.quad(i, e, k, j);
      g.quad(e, i, b, a);
      g.quad(j, k, d, c);
      g.quad(i, j, c, b);
      g.quad(k, e, a, d);
    };
    r.board = Q;
    g.mat(P, 0xd9bd8a, 0.62);
    slab(0, 0, 1, 1, -0.022, 0);
    wood(0xb08a56, 0.6);
    slab(-0.004, 0, 0, 1, -0.023, 0.001);
    slab(1, 0, 1.004, 1, -0.023, 0.001);
    wood(0x6d4a30, 0.5);
    slab(0, 0, 1, 0.02, 0, 0.012);
    slab(0, 0.98, 1, 1, 0, 0.006);
    /* trestle */ wood(0x8a6238, 0.5);
    for (const s of [-1, 1]) {
      const x = s * 0.5;
      g.tube(
        [
          [x, 0, 0.34],
          [x, 1.02, -0.05],
        ],
        0.02,
        4,
      );
      g.tube(
        [
          [x, 0, -0.4],
          [x, 1.18, -0.02],
        ],
        0.02,
        4,
      );
      g.tube(
        [
          [x, 0.26, 0.24],
          [x, 0.26, -0.33],
        ],
        0.015,
        4,
      );
    }
    g.tube(
      [
        [-0.5, 0.26, -0.33],
        [0.5, 0.26, -0.33],
      ],
      0.016,
      4,
    );
    g.tube(
      [
        [-0.5, 0.62, 0.1],
        [0.5, 0.62, 0.1],
      ],
      0.014,
      4,
    );
    /* T-square, set squares, scale, pencils in the ledge */ g.mat(K.timber, 0xb0713a, 0.35);
    slab(0.01, 0.3, 0.985, 0.345, 0.0035, 0.0075);
    slab(-0.02, 0.22, 0.032, 0.43, 0.0035, 0.014);
    g.mat(P, 0xf0ead6, 0.4);
    slab(0.012, 0.334, 0.985, 0.345, 0.0075, 0.0082);
    g.mat(P, 0x9fc46a, 0.1);
    {
      const a = Q(0.62, 0.36, 0.005),
        b = Q(0.9, 0.36, 0.005),
        c = Q(0.62, 0.7, 0.005),
        i = Q(0.67, 0.41, 0.005),
        j = Q(0.8, 0.41, 0.005),
        k = Q(0.67, 0.57, 0.005);
      g.quad(a, b, j, i);
      g.quad(b, c, k, j);
      g.quad(c, a, i, k);
      g.quad(b, a, i, j);
      g.quad(c, b, j, k);
      g.quad(a, c, k, i);
    }
    for (const [u, c, l] of [
      [0.12, 0xd8a21e, 0.15],
      [0.26, 0x26406a, 0.14],
      [0.38, 0x8a2a24, 0.12],
      [0.46, 0x1c1c1e, 0.13],
    ]) {
      const a = Q(u, 0.035, 0.017),
        b = Q(u + l, 0.035, 0.017);
      g.mat(P, c, 0.4);
      g.tube([a, b], 0.0036, 6);
      g.mat(P, 0xd8b88a, 0.7);
      g.tube([b, Q(u + l + 0.012, 0.035, 0.017)], 0.0034, 6, 0.0006);
    }
    g.mat(P, 0xe8e4da, 0.7);
    slab(0.52, 0.02, 0.56, 0.05, 0.012, 0.026);
    /* the lamp with its jointed arm */ iron(0x1f5a58, 0.35);
    const a = Q(0.06, 0.98, 0.01),
      b = [a[0] - 0.02, a[1] + 0.34, a[2] - 0.14],
      c = [a[0] + 0.2, a[1] + 0.52, a[2] + 0.1];
    g.tube([a, b], 0.008, 6);
    g.tube([b, c], 0.008, 6);
    g.ball(b[0], b[1], b[2], 0.016, 0.016, 8, 5);
    g.push();
    g.mtx(new M4().makeRotationX(0.55).setPosition(c[0], c[1], c[2]));
    g.lathe(
      0,
      0,
      [
        [0.02, 0.06],
        [0.032, 0.05],
        [0.085, -0.05],
        [0.088, -0.055],
      ],
      16,
    );
    g.mat(P, 0xf4f0e4, 0.3);
    g.lathe(
      0,
      0,
      [
        [0.084, -0.052],
        [0.03, 0.046],
      ],
      16,
    );
    g.mat(P, 0xffe2b0, 0.3, 0, 0.6);
    g.ball(0, -0.018, 0, 0.024, 0.03, 9, 6);
    g.mtx(null);
    g.pop();
  }
  end();
  f.solid(0.36, -1.62, 1.02, -0.36, 1.3);
  done();
  yield;
  /* her stool, her bag, rolled sheets in an old oil tin, a bridge made of ice-cream sticks on the sill */
  wood(0x9a6a40, 0.5);
  g.lathe(
    1.52,
    -1.02,
    [
      [0.001, 0.585],
      [0.155, 0.585],
      [0.165, 0.6],
      [0.16, 0.62],
      [0.001, 0.625],
    ],
    18,
  );
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2 + 0.78;
    g.tube(
      [
        [1.52 + Math.sin(a) * 0.2, 0, -1.02 + Math.cos(a) * 0.2],
        [1.52 + Math.sin(a) * 0.11, 0.59, -1.02 + Math.cos(a) * 0.11],
      ],
      0.015,
      6,
    );
  }
  g.tube(
    Array.from({ length: 13 }, (_, i) => [1.52 + Math.sin((i / 12) * TAU) * 0.168, 0.24, -1.02 + Math.cos((i / 12) * TAU) * 0.168]),
    0.008,
    5,
  );
  f.solid(1.36, -1.18, 1.68, -0.86, 0.6);
  O.tin(0.16, 0, -0.36, 0.1, 0.34, 0xb8862a);
  for (let i = 0; i < 6; i++) {
    const a = i * 1.9,
      x = 0.16 + Math.sin(a) * 0.045,
      z = -0.36 + Math.cos(a) * 0.045,
      l = 0.62 + (i % 3) * 0.11;
    g.mat(P, i % 2 ? 0xf0ead8 : 0xe2d8c0, 0.85);
    g.tube(
      [
        [x, 0.12, z],
        [x + Math.sin(a) * 0.05, l, z + Math.cos(a) * 0.03],
      ],
      0.021,
      9,
    );
  }
  {
    const X = 0.72,
      Y = wm[2],
      Z = -t - 0.055;
    g.mat(K.wood, 0xd9bf88, 0.8);
    const w = 0.62,
      h = 0.1,
      n = 8;
    for (const z of [Z - 0.035, Z + 0.035]) {
      g.tube(
        [
          [X, Y + 0.03, z],
          [X + w, Y + 0.03, z],
        ],
        0.004,
        4,
      );
      g.tube(
        [
          [X + w * 0.06, Y + h + 0.03, z],
          [X + w * 0.94, Y + h + 0.03, z],
        ],
        0.004,
        4,
      );
      for (let i = 0; i < n; i++) {
        const a = X + (w * i) / n,
          b = X + (w * (i + 1)) / n;
        g.tube(
          [
            [i & 1 ? a : a, Y + 0.03 + (i & 1 ? h : 0), z],
            [b, Y + 0.03 + (i & 1 ? 0 : h), z],
          ],
          0.0032,
          4,
        );
      }
    }
    for (let i = 0; i <= n; i++)
      g.tube(
        [
          [X + (w * i) / n, Y + 0.03, Z - 0.035],
          [X + (w * i) / n, Y + 0.03, Z + 0.035],
        ],
        0.003,
        4,
      );
    g.mat(P, 0x8a8478, 0.9);
    for (const x of [X + 0.02, X + w - 0.02]) B(x - 0.03, Y, Z - 0.05, x + 0.03, Y + 0.028, Z + 0.05, 'd');
  }
  done();
  yield;
  /* the father's chair in the light of the window. The shawl, the case of his glasses and the newspaper of that week lie as they lay */
  at(2.42, 0, -0.92, PI - 0.42);
  T.arm();
  g.mat(K.cotton, 0x6d7078, 0.95);
  for (let i = 0; i < 8; i++) {
    const a = lerp(-0.24, 0.2, i / 8),
      b = lerp(-0.24, 0.2, (i + 1) / 8),
      w = 0.012 * Math.sin(i * 2.2);
    g.quad([a, 0.62 + w, -0.292 + 0.01], [b, 0.62 - w, -0.292 + 0.01], [b, 1.075, -0.405], [a, 1.075, -0.405]);
    g.quad([b, 0.7, -0.49], [a, 0.7, -0.49], [a, 1.078, -0.445], [b, 1.078, -0.445]);
    g.quad([a, 1.075, -0.405], [b, 1.075, -0.405], [b, 1.08, -0.445], [a, 1.08, -0.445]);
  }
  g.mat(P, 0x2a1c16, 0.35);
  B(0.262, 0.628, 0.08, 0.322, 0.65, 0.23, 'd');
  g.mat(P, 0x4a2c1a, 0.5);
  g.lathe(
    -0.3,
    0.2,
    [
      [0.03, 0.6285],
      [0.034, 0.6288],
      [0.03, 0.629],
    ],
    14,
  );
  end();
  f.solid(2.06, -1.28, 2.8, -0.56, 1.0);
  done();
  yield;
  /* his mother's sewing machine by the window: black and gold, a treadle of cast iron, a blouse under the needle */
  at(W - 0.24, 0, -0.86, -PI / 2);
  {
    iron(0x1c1d1f, 0.5);
    for (const s of [-1, 1]) {
      const x = s * 0.36;
      g.tube(
        [
          [x, 0.02, 0.17],
          [x * 0.92, 0.3, 0.03],
          [x, 0.7, 0.16],
        ],
        0.013,
        6,
      );
      g.tube(
        [
          [x, 0.02, -0.17],
          [x * 0.92, 0.3, -0.03],
          [x, 0.7, -0.16],
        ],
        0.013,
        6,
      );
      B(x - 0.02, 0, -0.19, x + 0.02, 0.03, 0.19, 'd');
    }
    g.tube(
      [
        [-0.36, 0.3, 0],
        [0.36, 0.3, 0],
      ],
      0.01,
      5,
    );
    B(-0.17, 0.085, -0.1, 0.17, 0.1, 0.13);
    for (let i = 0; i < 6; i++) B(-0.15 + i * 0.052, 0.1, -0.09, -0.13 + i * 0.052, 0.106, 0.12, 'd');
    g.push();
    g.mtx(new M4().makeRotationZ(PI / 2).setPosition(0.3, 0.36, 0));
    g.lathe(
      0,
      0,
      [
        [0.15, -0.008],
        [0.162, 0],
        [0.15, 0.008],
      ],
      22,
    );
    g.mtx(null);
    g.pop();
    wood(0x7d4c2a, 0.3);
    B(-0.46, 0.7, -0.21, 0.46, 0.735, 0.21);
    B(-0.44, 0.6, -0.12, -0.24, 0.7, 0.2);
    B(0.24, 0.6, -0.12, 0.44, 0.7, 0.2);
    brass();
    g.ball(-0.34, 0.65, 0.205, 0.01, 0.01, 7, 5);
    g.ball(0.34, 0.65, 0.205, 0.01, 0.01, 7, 5);
    iron(0x101112, 0.16);
    B(-0.2, 0.735, -0.085, 0.2, 0.765, 0.085, 'd');
    g.tube(
      [
        [0.15, 0.76, 0],
        [0.15, 0.9, 0],
        [0.1, 0.955, 0],
        [-0.1, 0.955, 0],
        [-0.155, 0.93, 0],
        [-0.16, 0.84, 0],
      ],
      0.032,
      10,
      0.026,
    );
    g.tube(
      [
        [-0.16, 0.85, 0],
        [-0.16, 0.79, 0],
      ],
      0.011,
      6,
    );
    steel();
    g.tube(
      [
        [-0.16, 0.8, 0],
        [-0.16, 0.765, 0],
      ],
      0.0025,
      4,
    );
    g.push();
    g.mtx(new M4().makeRotationZ(PI / 2).setPosition(0.235, 0.9, 0));
    g.lathe(
      0,
      0,
      [
        [0.058, -0.01],
        [0.066, 0],
        [0.058, 0.01],
        [0.02, 0.012],
      ],
      18,
    );
    g.mtx(null);
    g.pop();
    brass(0xd0a63e, 0.35);
    for (const x of [-0.08, 0.02, 0.1]) B(x - 0.022, 0.935, 0.0315, x + 0.022, 0.941, 0.033, '');
    B(-0.19, 0.7655, 0.055, 0.19, 0.7662, 0.06, 'd');
    steel(0.3);
    g.lathe(
      0.03,
      0,
      [
        [0.004, 0.985],
        [0.004, 1.02],
      ],
      5,
    );
    g.mat(P, 0xb8341f, 0.8);
    g.lathe(
      0.03,
      0,
      [
        [0.01, 0.988],
        [0.012, 0.992],
        [0.012, 1.018],
        [0.01, 1.022],
      ],
      9,
    );
    g.mat(K.cotton, 0x2f6a5a, 0.95);
    for (let i = 0; i < 6; i++) {
      const a = -0.44 + i * 0.075,
        b = a + 0.075,
        h = i < 2 ? (0.1 * (2 - i)) / 2 : 0,
        h1 = i < 1 ? 0.05 : 0;
      g.quad([a, 0.7685 - h, 0.14], [b, 0.7685 - h1, 0.14], [b, 0.7685 - h1, -0.1], [a, 0.7685 - h, -0.1]);
    }
    g.mat(P, 0xe8c83a, 0.7);
    g.tube(
      [
        [0.3, 0.74, 0.1],
        [0.24, 0.742, 0.02],
        [0.32, 0.742, -0.08],
        [0.4, 0.742, -0.02],
        [0.46, 0.73, 0.06],
        [0.47, 0.52, 0.09],
      ],
      0.0045,
      4,
    );
  }
  end();
  f.solid(W - 0.46, -1.34, W, -0.38, 0.95);
  at(3.06, 0, -0.88, 0);
  O.stool(0, 0, 0.44, 0x8a6240);
  end();
  f.solid(2.9, -1.04, 3.22, -0.72, 0.45);
  done();
  yield;
  /* her bed along the wall, by day the family's sofa: a patchwork quilt sewn from everybody's old clothes */
  {
    const x0 = 3.04,
      z0 = -3.55,
      z1 = -1.55;
    wood(0x7a4c2c, 0.35);
    B(x0, 0.1, z0, W, 0.36, z1, 'r');
    B(x0 - 0.015, 0.3, z0, x0, 0.36, z1);
    for (const z of [z0 + 0.03, (z0 + z1) / 2, z1 - 0.03]) B(x0 + 0.01, 0, z - 0.03, x0 + 0.07, 0.1, z + 0.03, 'td');
    brass(0xb08a3e, 0.4);
    for (const z of [-3.05, -2.05]) {
      B(x0 - 0.022, 0.205, z - 0.06, x0 - 0.015, 0.235, z + 0.06);
    }
    g.mat(K.sheet, 0xd9d2c0, 0.95);
    B(x0 + 0.015, 0.36, z0 + 0.02, W, 0.45, z1 - 0.02, 'rd');
    const C = [0x8a3b32, 0xd9b25a, 0x2f5a6a, 0xe6dcc4, 0x4f7a5a, 0xb8683a, 0x6a4a6a, 0xc9a08a];
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 6; j++) {
        const a = lerp(z1 - 0.02, z0 + 0.42, i / 12),
          b = lerp(z1 - 0.02, z0 + 0.42, (i + 1) / 12),
          c = lerp(x0, W - 0.01, j / 6),
          d = lerp(x0, W - 0.01, (j + 1) / 6),
          y = (u, v) => 0.462 + 0.008 * Math.sin(u * 9 + j) + 0.006 * Math.sin(v * 11 + i);
        g.mat((i + j) % 3 ? K.cotton : K.check, C[(i * 3 + j * 5 + (i >> 2)) % 8], 0.95);
        g.quad([c, y(a, c), a], [d, y(a, d), a], [d, y(b, d), b], [c, y(b, c), b]);
        if (!j)
          g.quad(
            [x0 - 0.006, 0.22 + 0.012 * Math.sin(i * 1.9), a],
            [x0, y(a, c), a],
            [x0, y(b, c), b],
            [x0 - 0.006, 0.22 + 0.012 * Math.sin((i + 1) * 1.9), b],
          );
      }
    g.mat(K.cotton, 0xe9e3d2, 0.95);
    g.lathe(
      (x0 + W) / 2,
      z0 + 0.22,
      [
        [0.001, 0.45],
        [0.28, 0.46],
        [0.33, 0.51],
        [0.28, 0.575],
        [0.001, 0.59],
      ],
      18,
      0,
      TAU,
      true,
      0.56,
    );
    g.mat(K.cotton, 0x8f4a3a, 0.95);
    at(W - 0.13, 0.56, -2.4, 0);
    g.push();
    g.mtx(new M4().makeRotationX(PI / 2));
    g.lathe(
      0,
      0,
      [
        [0.001, -0.42],
        [0.09, -0.41],
        [0.105, -0.36],
        [0.105, 0.36],
        [0.09, 0.41],
        [0.001, 0.42],
      ],
      14,
    );
    g.mtx(null);
    g.pop();
    end();
    f.solid(x0 - 0.02, z0 - 0.02, W, z1 + 0.02, 0.62);
    g.mat(P, 0x5a6a72, 0.45, 0.3);
    B(x0 + 0.1, 0.02, -3.35, x0 + 0.5, 0.28, -2.75);
  }
  done();
  yield;
  /* the folding table where they eat, two tin chairs, oilcloth, a jug, bananas, the strip of tablets nobody mentions */
  {
    const x0 = 2.12,
      x1 = 2.76,
      z0 = -3.06,
      z1 = -2.16;
    iron(0x6a6e72, 0.4);
    for (const z of [z0 + 0.1, z1 - 0.1]) {
      g.tube(
        [
          [x0 + 0.06, 0, z],
          [x1 - 0.06, 0.72, z],
        ],
        0.012,
        6,
      );
      g.tube(
        [
          [x1 - 0.06, 0, z],
          [x0 + 0.06, 0.72, z],
        ],
        0.012,
        6,
      );
    }
    g.mat(K.check, 0xb84a3a, 0.35);
    B(x0, 0.72, z0, x1, 0.742, z1);
    g.quad([x0 - 0.004, 0.6, z0], [x0 - 0.004, 0.6, z1], [x0, 0.743, z1], [x0, 0.743, z0]);
    g.quad([x0, 0.6, z1 + 0.004], [x1, 0.6, z1 + 0.004], [x1, 0.743, z1], [x0, 0.743, z1]);
    steel();
    g.lathe(
      2.5,
      -2.34,
      [
        [0.001, 0.742],
        [0.052, 0.744],
        [0.07, 0.8],
        [0.06, 0.88],
        [0.036, 0.925],
        [0.042, 0.95],
      ],
      16,
    );
    g.tube(
      [
        [2.556, 0.915, -2.34],
        [2.612, 0.88, -2.34],
        [2.605, 0.81, -2.34],
        [2.566, 0.79, -2.34],
      ],
      0.005,
      5,
    );
    T.glassw(2.36, 0.742, -2.4);
    T.glassw(2.62, 0.742, -2.44);
    g.mat(K.bamboo ?? K.wood, 0xb98a4a, 0.8);
    g.lathe(
      2.46,
      -2.78,
      [
        [0.001, 0.744],
        [0.1, 0.746],
        [0.145, 0.8],
        [0.15, 0.805],
        [0.138, 0.8],
        [0.095, 0.752],
        [0.001, 0.751],
      ],
      18,
    );
    g.mat(P, 0xe2b530, 0.5);
    for (let i = 0; i < 5; i++) {
      const a = -0.5 + i * 0.25,
        q = [];
      for (let k = 0; k <= 6; k++) {
        const s = (k / 6) * 2 - 1;
        q.push([2.46 + s * 0.085 * Math.cos(a) + 0.02 * i - 0.04, 0.775 + 0.035 * s * s + i * 0.003, -2.78 + s * 0.085 * Math.sin(a)]);
      }
      g.tube(q, 0.017, 7, 0.01);
    }
    g.mat(M, 0xb9bdc4, 0.35, 0.8);
    B(2.22, 0.743, -2.66, 2.27, 0.746, -2.56, 'd');
    g.mat(P, 0xd86a5a, 0.4);
    for (let i = 0; i < 8; i++) g.ball(2.234 + (i % 2) * 0.022, 0.7465, -2.648 + (i >> 1) * 0.024, 0.007, 0.003, 6, 3);
    f.solid(x0 - 0.02, z0, x1, z1, 0.75);
    for (const [z, a, c] of [
      [-2.38, 0.06, 0x8f3a2e],
      [-2.86, -0.1, 0x2f5a6a],
    ]) {
      at(1.84, 0, z, PI / 2 + a);
      T.fold(c);
      end();
    }
    f.solid(1.66, -2.58, 2.02, -2.18, 0.5);
    f.solid(1.66, -3.06, 2.02, -2.66, 0.5);
  }
  done();
  yield;
  /* the family's corner: a small wooden shrine with closed doors, a lamp, marigolds, a bell. Under it a chest with the brass that comes out for feasts */
  at(2.72, 1.3, zb + 0.06, 0);
  wood(0x7a4422, 0.45);
  B(-0.27, 0, 0, 0.27, 0.022, 0.27);
  for (const s of [-0.22, 0.22]) {
    B(s - 0.012, -0.14, 0, s + 0.012, 0, 0.2);
  }
  B(-0.21, 0.022, 0, 0.21, 0.38, 0.17);
  wood(0x8f5228, 0.4);
  B(-0.195, 0.04, 0.17, -0.005, 0.36, 0.183);
  B(0.005, 0.04, 0.17, 0.195, 0.36, 0.183);
  g.gable(-0.21, 0, 0.21, 0.17, 0.38, 0.13, true, 0.03);
  brass(0xd8a83a, 0.25);
  g.lathe(
    0,
    0.085,
    [
      [0.012, 0.505],
      [0.018, 0.535],
      [0.004, 0.555],
      [0.001, 0.585],
    ],
    10,
  );
  for (const s of [-1, 1])
    g.lathe(
      s * 0.02,
      0.187,
      [
        [0.006, 0.2],
        [0.008, 0.204],
        [0.001, 0.208],
      ],
      8,
    );
  g.lathe(
    0,
    0.222,
    [
      [0.001, 0.022],
      [0.03, 0.024],
      [0.036, 0.038],
      [0.032, 0.039],
    ],
    12,
  );
  g.lathe(
    -0.16,
    0.225,
    [
      [0.001, 0.022],
      [0.032, 0.024],
      [0.034, 0.052],
      [0.03, 0.052],
    ],
    10,
  );
  g.lathe(
    0.16,
    0.225,
    [
      [0.024, 0.022],
      [0.01, 0.034],
      [0.012, 0.05],
      [0.026, 0.058],
      [0.03, 0.085],
      [0.004, 0.1],
    ],
    10,
  );
  g.mat(P, 0xe8821a, 0.8);
  for (let i = 0; i < 19; i++) {
    const q = i / 18;
    g.ball(lerp(-0.22, 0.22, q), 0.365 - 0.09 * Math.sin(q * PI), 0.196, 0.015, 0.013, 6, 4);
  }
  for (let i = 0; i < 6; i++) g.ball(-0.17 + (i % 3) * 0.016, 0.057 + (i >> 1) * 0.012, 0.225 + (i % 2) * 0.016, 0.012, 0.01, 6, 4);
  end();
  r.diya = [2.72, 1.3 + 0.048, zb + 0.06 + 0.222];
  wood(0x5f3a22, 0.4);
  B(2.34, 0.04, zb + 0.06, 3.06, 0.46, zb + 0.42, 'b');
  wood(0x744a2c, 0.4);
  for (const [a, b] of [
    [2.36, 2.69],
    [2.71, 3.04],
  ])
    B(a, 0.07, zb + 0.42, b, 0.43, zb + 0.434);
  brass();
  g.ball(2.66, 0.26, zb + 0.442, 0.01, 0.01, 7, 5);
  g.ball(2.74, 0.26, zb + 0.442, 0.01, 0.01, 7, 5);
  O.pot(2.5, 0.46, zb + 0.24, 1.0);
  brass(0xc8a24a, 0.28);
  g.lathe(
    2.86,
    zb + 0.24,
    [
      [0.085, 0.46],
      [0.075, 0.475],
      [0.018, 0.49],
      [0.014, 0.7],
      [0.05, 0.72],
      [0.075, 0.735],
      [0.07, 0.738],
      [0.012, 0.74],
      [0.01, 0.8],
      [0.001, 0.83],
    ],
    16,
  );
  f.solid(2.32, zb, 3.08, zb + 0.44, 0.5);
  done();
  yield;
  /* a steel cupboard, older than both children; hospital films on top in their big yellow envelope */
  {
    const x0 = -1.28,
      x1 = -0.4,
      z0 = zb + 0.06,
      z1 = zb + 0.56;
    g.mat(P, 0x7f8f86, 0.38, 0.2);
    B(x0, 0.07, z0, x1, 1.96, z1, 'b');
    g.mat(P, 0x73837a, 0.38, 0.2);
    B(x0 + 0.02, 0.09, z1, (x0 + x1) / 2 - 0.004, 1.94, z1 + 0.016);
    B((x0 + x1) / 2 + 0.004, 0.09, z1, x1 - 0.02, 1.94, z1 + 0.016);
    iron(0x3f463f);
    for (let i = 0; i < 2; i++)
      for (let k = 0; k < 5; k++)
        B(x0 + 0.1 + i * 0.44, 1.7 + k * 0.032, z1 + 0.016, x0 + 0.34 + i * 0.44, 1.708 + k * 0.032, z1 + 0.0175, 'b');
    steel();
    B((x0 + x1) / 2 + 0.025, 0.98, z1 + 0.016, (x0 + x1) / 2 + 0.05, 1.13, z1 + 0.05);
    iron(0x2a2c2a);
    for (const x of [x0 + 0.05, x1 - 0.05])
      for (const z of [z0 + 0.05, z1 - 0.05]) B(x - 0.03, 0, z - 0.03, x + 0.03, 0.07, z + 0.03, 'td');
    g.mat(P, 0xd2a63c, 0.9);
    B(x0 + 0.1, 1.96, z0 + 0.06, x0 + 0.52, 1.978, z0 + 0.42, 'd');
    g.mat(P, 0x2c3138, 0.3);
    B(x0 + 0.5, 1.962, z0 + 0.1, x0 + 0.56, 1.972, z0 + 0.38, 'd');
    g.mat(K.cotton, 0x6a5a78, 0.9);
    B(x0 + 0.56, 1.96, z0 + 0.06, x1 - 0.06, 2.16, z1 - 0.08, 'd');
    g.mat(P, [0xd84a3a, 0x3a7ac0, 0xe8c83a][0], 0.5);
    for (let i = 0; i < 5; i++) {
      g.mat(P, [0xd84a3a, 0x3a7ac0, 0xe8c83a, 0x4a9a5a, 0xd87a9a][i], 0.5);
      g.lathe(
        x0 + 0.12 + i * 0.05,
        z1 + 0.0165,
        [
          [0.001, 1.5],
          [0.0005, 1.5],
        ],
        3,
      );
      B(
        x0 + 0.1 + (i % 3) * 0.07,
        1.3 + (i >> 1) * 0.08,
        z1 + 0.016,
        x0 + 0.15 + (i % 3) * 0.07,
        1.345 + (i >> 1) * 0.08,
        z1 + 0.0166,
        'b',
      );
    }
    f.solid(x0, z0 - 0.02, x1, z1 + 0.03, 2);
  }
  done();
  yield;
  /* the water corner beside the kitchen door: clay pot on its stand, or the refrigerator */
  {
    const x0 = 0.02,
      x1 = 0.56,
      z = zb + 0.32,
      fr = decoOf('fridge');
    if (fr) {
      const c = fr === 1 ? 0x8fc0cc : 0xa5241c;
      g.mat(P, c, 0.22);
      B(x0, 0.06, zb + 0.07, x1, 1.16, zb + 0.62);
      g.mat(P, shade3(c, 0.8), 0.3);
      B(x0, 1.16, zb + 0.07, x1, 1.19, zb + 0.62);
      steel(0.2);
      B(x1 - 0.1, 0.64, zb + 0.62, x1 - 0.07, 0.94, zb + 0.65);
      B(x0 + 0.14, 1.04, zb + 0.62, x0 + 0.28, 1.07, zb + 0.624);
      g.mat(K.cotton, 0xf0ead8, 0.95);
      B(x0 + 0.04, 1.19, zb + 0.12, x1 - 0.04, 1.195, zb + 0.56, 'd');
      f.solid(x0, zb, x1, zb + 0.64, 1.2);
    } else {
      wood(0x7a5436, 0.5);
      B(x0 + 0.02, 0.48, zb + 0.08, x1 - 0.02, 0.51, zb + 0.54);
      for (const x of [x0 + 0.06, x1 - 0.06])
        for (const q of [zb + 0.12, zb + 0.5]) B(x - 0.02, 0, q - 0.02, x + 0.02, 0.48, q + 0.02, 'td');
      g.mat(K.terra ?? K.plaster, 0xc07a52, 0.85);
      g.lathe(
        x0 + 0.27,
        z,
        [
          [0.001, 0.51],
          [0.09, 0.515],
          [0.175, 0.62],
          [0.18, 0.7],
          [0.12, 0.82],
          [0.075, 0.85],
          [0.1, 0.89],
          [0.092, 0.895],
        ],
        22,
      );
      O.tin(x0 + 0.27, 0.895, z, 0.085, 0.02, 0xb8bcc0);
      steel();
      g.tube(
        [
          [x0 + 0.27, 0.93, z],
          [x0 + 0.3, 1.02, z + 0.02],
          [x0 + 0.37, 1.04, z + 0.03],
        ],
        0.005,
        5,
      );
      T.glassw(x0 + 0.46, 0.51, zb + 0.46);
      f.solid(x0, zb, x1, zb + 0.56, 0.9);
    }
  }
  done();
  yield;
  /* along the thin wall: his father's old cabinet with the radio, or the television, on a crocheted cloth; her books by the door */
  {
    const x0 = xa + 0.05,
      z0 = -2.52,
      z1 = -1.62;
    wood(0x6d452a, 0.35);
    B(x0, 0.06, z0, x0 + 0.44, 0.56, z1, 'l');
    wood(0x5d3a22, 0.4);
    for (const [a, b] of [
      [z0 + 0.02, (z0 + z1) / 2 - 0.006],
      [(z0 + z1) / 2 + 0.006, z1 - 0.02],
    ]) {
      B(x0 + 0.44, 0.09, a, x0 + 0.455, 0.53, b);
    }
    brass();
    for (const s of [-0.035, 0.035]) g.ball(x0 + 0.463, 0.33, (z0 + z1) / 2 + s, 0.01, 0.01, 7, 5);
    g.mat(K.cotton, 0xf2ecdc, 0.95);
    B(x0 + 0.03, 0.56, z0 + 0.1, x0 + 0.43, 0.565, z1 - 0.1, 'd');
    for (let i = 0; i < 9; i++) {
      const z = lerp(z1 - 0.1, z0 + 0.1, i / 9),
        y = lerp(z1 - 0.1, z0 + 0.1, (i + 1) / 9);
      g.quad([x0 + 0.4405, 0.565, z], [x0 + 0.4405, 0.565, y], [x0 + 0.4405, 0.49, (z + y) / 2], [x0 + 0.4405, 0.49, (z + y) / 2]);
    }
    f.solid(x0, z0, x0 + 0.47, z1, 0.8);
    if (decoOf('tv')) {
      at(x0 + 0.23, 0.565, -2.07, PI / 2);
      g.mat(P, 0x1c1d20, 0.35);
      B(-0.31, 0.015, -0.19, 0.31, 0.47, 0.17);
      B(-0.16, 0, -0.12, 0.16, 0.015, 0.12);
      g.mat(P, 0x0b0d0f, 0.06);
      g.quad([-0.265, 0.06, 0.176], [0.265, 0.06, 0.176], [0.265, 0.43, 0.176], [-0.265, 0.43, 0.176]);
      end();
      r.tv = 1;
      r.tvq = [x0 + 0.23, 0.8, -2.07, PI / 2];
    } else {
      at(x0 + 0.22, 0.565, -2.07, PI / 2);
      wood(0x4f2f1c, 0.3);
      B(-0.24, 0, -0.1, 0.24, 0.26, 0.1);
      g.mat(K.canvas, 0xc8b07a, 0.9);
      B(-0.21, 0.05, 0.1, 0.03, 0.23, 0.104, 'b');
      g.mat(P, 0xffd890, 0.4, 0, 0.22);
      B(0.06, 0.15, 0.1, 0.21, 0.22, 0.104, 'b');
      brass();
      for (const x of [0.09, 0.18])
        (g.push(),
          g.mtx(new M4().makeRotationX(PI / 2).setPosition(x, 0.08, 0.1)),
          g.lathe(
            0,
            0,
            [
              [0.022, 0],
              [0.02, 0.018],
              [0.001, 0.02],
            ],
            12,
          ),
          g.mtx(null),
          g.pop());
      steel();
      g.tube(
        [
          [0.2, 0.26, -0.06],
          [0.34, 0.62, -0.07],
        ],
        0.0025,
        4,
      );
      end();
    }
  }
  {
    at(xa + 0.05, 0, -1.13, PI / 2);
    const w = 0.42;
    wood(0x8a6238, 0.5);
    for (const y of [0.04, 0.42, 0.78, 1.14]) B(-w, y, 0, w, y + 0.022, 0.24, 'b');
    for (const x of [-w, w - 0.022]) B(x, 0, 0, x + 0.022, 1.42, 0.24, 'bd');
    g.mat(P, 0x6d4c30, 0.8);
    g.quad([-w, 0.04, 0.003], [w, 0.04, 0.003], [w, 1.4, 0.003], [-w, 1.4, 0.003]);
    const RB = RNG(77);
    for (const [y, x, n] of [
      [0.064, -0.39, 11],
      [0.444, -0.39, 8],
      [0.444, 0.06, 8],
      [0.804, -0.39, 17],
      [1.164, -0.24, 8],
    ]) {
      at(x, y, 0.2, 0);
      T.books(n, RB, y > 1.1 ? 0.19 : 0.24);
      end();
    }
    brass(0xd0a63e, 0.25);
    g.lathe(
      0.31,
      0.12,
      [
        [0.05, 1.162],
        [0.045, 1.18],
        [0.012, 1.2],
        [0.012, 1.25],
        [0.045, 1.3],
        [0.05, 1.36],
        [0.046, 1.36],
      ],
      14,
    );
    g.mat(P, 0x2a5f8a, 0.5);
    g.lathe(
      -0.35,
      0.12,
      [
        [0.035, 1.162],
        [0.038, 1.26],
        [0.034, 1.26],
      ],
      12,
    );
    for (let i = 0; i < 6; i++) {
      g.mat(P, [0xd8a21e, 0x26406a, 0x8a2a24, 0x1c1c1e, 0x3f8a4a, 0xc86a2a][i], 0.4);
      g.tube(
        [
          [-0.35 + Math.sin(i) * 0.012, 1.18, 0.12 + Math.cos(i) * 0.012],
          [-0.35 + Math.sin(i) * 0.03, 1.33 + (i % 3) * 0.02, 0.12 + Math.cos(i) * 0.03],
        ],
        0.0036,
        5,
      );
    }
    end();
    f.solid(xa + 0.05, -1.57, xa + 0.31, -0.69, 1.4);
  }
  done();
  yield;
  /* between the two windows: pegs with an umbrella and her shawl, shoes in a row below */
  wood(0x8f6a44, 0.5);
  B(-0.12, 1.74, -t - 0.025, 0.42, 1.8, -t, 'f');
  g.mat(M, 0xb89a5a, 0.3, 0.9);
  for (const x of [-0.02, 0.15, 0.32])
    g.tube(
      [
        [x, 1.77, -t - 0.025],
        [x, 1.765, -t - 0.085],
        [x, 1.795, -t - 0.095],
      ],
      0.006,
      5,
    );
  g.mat(K.cotton, 0x8a4a5a, 0.95);
  for (let i = 0; i < 6; i++) {
    const a = -0.09 + i * 0.024,
      b = a + 0.024,
      z = -t - 0.06 - (i % 2) * 0.03,
      y = -t - 0.06 - (i % 2 ? 0 : 0.03);
    g.quad([b, 1.1 + (i % 3) * 0.03, y], [a, 1.1 + (i % 3) * 0.03, z], [a, 1.77, z], [b, 1.77, y]);
    g.quad([a, 1.1 + (i % 3) * 0.03, z], [b, 1.1 + (i % 3) * 0.03, y], [b, 1.77, y], [a, 1.77, z]);
  }
  g.mat(P, 0x17171a, 0.5);
  g.lathe(
    0.32,
    -t - 0.09,
    [
      [0.004, 0.96],
      [0.03, 1.1],
      [0.036, 1.5],
      [0.012, 1.66],
    ],
    9,
  );
  g.tube(
    [
      [0.32, 1.66, -t - 0.09],
      [0.32, 1.8, -t - 0.09],
      [0.35, 1.83, -t - 0.09],
      [0.375, 1.8, -t - 0.09],
    ],
    0.008,
    6,
  );
  wood(0x7a5436, 0.6);
  for (const y of [0.1, 0.28]) B(-0.14, y, -t - 0.27, 0.46, y + 0.018, -t, 'f');
  for (const x of [-0.14, 0.44]) B(x, 0, -t - 0.27, x + 0.02, 0.3, -t, 'fd');
  for (const [x, y, c] of [
    [-0.05, 0.118, 0x2a2a2e],
    [0.06, 0.118, 0x2a2a2e],
    [0.2, 0.118, 0x8a3b52],
    [0.3, 0.118, 0x8a3b52],
    [0.0, 0.298, 0x7a4a2a],
    [0.11, 0.298, 0x7a4a2a],
    [0.26, 0.298, 0x3a5a8a],
    [0.36, 0.298, 0x3a5a8a],
  ]) {
    at(x, y, -t - 0.13, 0);
    g.mat(K.rubber, c, 0.7);
    B(-0.04, 0, -0.11, 0.04, 0.018, 0.11);
    B(-0.04, 0.018, -0.1, 0.04, 0.04, -0.045);
    end();
  }
  f.solid(-0.16, -t - 0.28, 0.48, -t, 0.4);
  done();
  yield;
  /* ================= the half room: his, and nobody has moved a thing in five years ================= */
  {
    const x0 = -W + 0.04,
      x1 = -W + 0.88,
      z0 = -1.78,
      z1 = -3.8;
    g.mat(M, 0x2f5a78, 0.45, 0.4);
    for (const [x, z] of [
      [x0, z0],
      [x1, z0],
      [x0, z1],
      [x1, z1],
    ]) {
      const q = z === z1 ? 0.96 : 0.74;
      g.tube(
        [
          [x, 0, z],
          [x, q, z],
        ],
        0.018,
        7,
      );
    }
    for (const z of [z0, z1]) {
      const q = z === z1 ? 0.96 : 0.74;
      g.tube(
        [
          [x0, q, z],
          [x1, q, z],
        ],
        0.018,
        7,
      );
      for (let i = 1; i < 6; i++)
        g.tube(
          [
            [lerp(x0, x1, i / 6), 0.42, z],
            [lerp(x0, x1, i / 6), q, z],
          ],
          0.008,
          5,
        );
    }
    for (const x of [x0, x1]) B(x - 0.015, 0.36, z1, x + 0.015, 0.42, z0);
    g.mat(K.sheet, 0xe4dfd0, 0.95);
    B(x0 + 0.01, 0.42, z1 + 0.03, x1 - 0.01, 0.53, z0 - 0.03);
    const bc = DECOX.bed.o[decoOf('bed')];
    O.cover(x0, 0.538, z0 - 0.02, x1, z1 + 0.62, bc[1], bc[2], bc[3], false, 0.2);
    g.mat(K.cotton, 0xf0ead8, 0.95);
    g.lathe(
      (x0 + x1) / 2,
      z1 + 0.3,
      [
        [0.001, 0.53],
        [0.27, 0.54],
        [0.32, 0.585],
        [0.27, 0.645],
        [0.001, 0.66],
      ],
      18,
      0,
      TAU,
      true,
      0.6,
    );
    f.solid(-W, z1 - 0.03, x1 + 0.02, z0 + 0.03, 0.72);
  }
  /* the trunk at the foot of it: tin, green, with a padlock that opens to a hairpin. The bag he came with stands beside it */
  g.mat(P, 0x2f6a48, 0.42, 0.2);
  B(-W + 0.08, 0.03, -1.62, -W + 0.8, 0.38, -1.18);
  g.mat(P, 0x28593c, 0.4, 0.2);
  B(-W + 0.07, 0.34, -1.63, -W + 0.81, 0.42, -1.17, 'd');
  g.mat(P, 0xe0b23a, 0.5);
  B(-W + 0.18, 0.16, -1.179, -W + 0.7, 0.2, -1.1775, 'b');
  for (let i = 0; i < 8; i++) B(-W + 0.2 + i * 0.062, 0.225, -1.179, -W + 0.235 + i * 0.062, 0.285, -1.1775, 'b');
  iron(0x8a8f94, 0.35);
  B(-W + 0.405, 0.29, -1.18, -W + 0.475, 0.36, -1.16);
  g.ball(-W + 0.44, 0.275, -1.166, 0.02, 0.024, 8, 6);
  f.solid(-W, -1.66, -W + 0.84, -1.14, 0.44);
  {
    g.mat(K.canvas, 0x4a4e48, 0.85);
    at(-W + 1.1, 0, -2.1, 0.5);
    g.push();
    g.mtx(new M4().makeRotationZ(PI / 2).setPosition(0, 0.16, 0));
    g.lathe(
      0,
      0,
      [
        [0.001, -0.29],
        [0.13, -0.285],
        [0.16, -0.25],
        [0.165, 0.25],
        [0.13, 0.285],
        [0.001, 0.29],
      ],
      14,
    );
    g.mtx(null);
    g.pop();
    g.mat(K.canvas, 0x2f322e, 0.8);
    for (const s of [-0.13, 0.13])
      g.tube(
        [
          [s, 0.1, 0.16],
          [s * 0.7, 0.34, 0.1],
          [s * 0.5, 0.42, 0],
          [s * 0.7, 0.34, -0.1],
          [s, 0.1, -0.16],
        ],
        0.011,
        5,
      );
    end();
  }
  done();
  yield;
  /* under his window: a school table, a cassette player with one button missing, a taxi made of a biscuit tin, a cup for running, a jar of screws */
  {
    const x0 = -3.46,
      x1 = -2.36,
      z0 = -0.72,
      z1 = -t - 0.02,
      y = 0.74;
    wood(0x9a6c42, 0.4);
    B(x0, y - 0.035, z0, x1, y, z1);
    for (const x of [x0 + 0.05, x1 - 0.05])
      for (const z of [z0 + 0.05, z1 - 0.05]) B(x - 0.022, 0, z - 0.022, x + 0.022, y - 0.035, z + 0.022, 'td');
    B(x0 + 0.06, y - 0.13, z0 + 0.02, x1 - 0.06, y - 0.035, z0 + 0.04);
    g.mat(P, 0x2a2f36, 0.35, 0.3);
    at(-3.16, y, -0.42, PI - 0.12);
    B(-0.23, 0, -0.07, 0.23, 0.15, 0.07, 'd');
    g.mat(M, 0xb0b4b8, 0.35, 0.8);
    for (const s of [-0.15, 0.15]) {
      g.push();
      g.mtx(new M4().makeRotationX(PI / 2).setPosition(s, 0.07, 0.07));
      g.lathe(
        0,
        0,
        [
          [0.055, 0],
          [0.052, 0.006],
          [0.048, 0.002],
          [0.001, 0.003],
        ],
        16,
      );
      g.mtx(null);
      g.pop();
    }
    g.mat(P, 0x14161a, 0.3);
    B(-0.075, 0.03, 0.07, 0.075, 0.1, 0.074, 'b');
    g.mat(P, 0xc8ccd0, 0.4);
    for (let i = 0; i < 5; i++) if (i !== 3) B(-0.07 + i * 0.03, 0.135, 0.02, -0.048 + i * 0.03, 0.156, 0.05, 'd');
    g.tube(
      [
        [-0.21, 0.15, 0],
        [-0.2, 0.2, 0],
        [0.2, 0.2, 0],
        [0.21, 0.15, 0],
      ],
      0.008,
      5,
    );
    end();
    at(-2.8, y, -0.46, PI - 0.5);
    g.mat(M, 0x17181a, 0.4, 0.5);
    B(-0.055, 0.018, -0.12, 0.055, 0.055, 0.12);
    g.mat(M, 0xe2b11e, 0.4, 0.4);
    B(-0.05, 0.055, -0.055, 0.05, 0.095, 0.06);
    g.mat(K.rubber, 0x101010, 0.8);
    for (const s of [-0.055, 0.055])
      for (const z of [-0.075, 0.075]) {
        g.push();
        g.mtx(new M4().makeRotationZ(PI / 2).setPosition(s, 0.02, z));
        g.lathe(
          0,
          0,
          [
            [0.02, -0.006],
            [0.02, 0.006],
            [0.001, 0.007],
          ],
          10,
        );
        g.mtx(null);
        g.pop();
      }
    g.mat(P, 0xf0ead8, 0.4);
    B(-0.014, 0.098, -0.01, 0.014, 0.112, 0.014, 'd');
    end();
    brass(0xd0a63e, 0.25);
    g.lathe(
      -2.5,
      -0.4,
      [
        [0.045, y],
        [0.04, y + 0.014],
        [0.01, y + 0.03],
        [0.01, y + 0.075],
        [0.042, y + 0.12],
        [0.048, y + 0.175],
        [0.044, y + 0.176],
      ],
      14,
    );
    T.jar(-2.62, y, -0.36, 0.04, 0.11, 0x9aa8a4, 0x8a2f24);
    at(-3.44, y, -0.3, 0);
    T.books(5, RNG(31), 0.18, 0.13);
    end();
    f.solid(x0 - 0.02, z0 - 0.02, x1 + 0.02, 0, 0.8);
    at(-2.86, 0, -1.02, 0);
    O.stool(0, 0, 0.44, 0x9a6a40);
    end();
    f.solid(-3.02, -1.18, -2.7, -0.86, 0.45);
  }
  done();
  yield;
  /* the cupboard with the long glass in its door */
  {
    const x0 = -2.62,
      x1 = -1.76,
      z0 = zb + 0.06,
      z1 = zb + 0.56;
    g.mat(P, 0x8a9a86, 0.38, 0.2);
    B(x0, 0.07, z0, x1, 1.98, z1, 'b');
    g.mat(P, 0x7c8d7a, 0.38, 0.2);
    B(x0 + 0.02, 0.09, z1, (x0 + x1) / 2 - 0.004, 1.96, z1 + 0.016);
    B((x0 + x1) / 2 + 0.004, 0.09, z1, x1 - 0.02, 1.96, z1 + 0.016);
    steel();
    B((x0 + x1) / 2 + 0.02, 0.98, z1 + 0.016, (x0 + x1) / 2 + 0.045, 1.13, z1 + 0.05);
    r.longz = [x0 + 0.06, 0.42, (x0 + x1) / 2 - 0.06, 1.86, z1 + 0.018];
    iron(0x2a2c2a);
    for (const x of [x0 + 0.05, x1 - 0.05])
      for (const z of [z0 + 0.05, z1 - 0.05]) B(x - 0.03, 0, z - 0.03, x + 0.03, 0.07, z + 0.03, 'td');
    g.mat(K.carton, 0xffffff, 0.85);
    B(x0 + 0.06, 1.98, z0 + 0.04, x0 + 0.5, 2.24, z1 - 0.06, 'd');
    f.solid(x0, z0 - 0.02, x1, z1 + 0.03, 2);
  }
  /* pegs on the thin wall: his shirts, a towel, the school bag; the bat leans below. A kite and its reel, a shelf with books and a carrom board */
  {
    const x = xa - 0.05;
    wood(0x8f6a44, 0.5);
    B(x - 0.028, 1.78, -2.62, x, 1.84, -0.72, 'r');
    g.mat(M, 0xb89a5a, 0.3, 0.9);
    for (const z of [-0.86, -1.3, -1.74, -2.16, -2.5])
      g.tube(
        [
          [x - 0.028, 1.815, z],
          [x - 0.085, 1.81, z],
          [x - 0.095, 1.84, z],
        ],
        0.006,
        5,
      );
    at(x - 0.03, 1.78, -0.88, -PI / 2);
    O.shirt(0x5a7a94, 0x4a6a84);
    end();
    at(x - 0.032, 1.78, -1.76, -PI / 2);
    O.shirt(0x8a3a34, 0x742e2a);
    end();
    O.line([x - 0.088, 1.835, -2.6], [x - 0.088, 1.835, -2.1], [[0.04, 0.36, 0.62, 0xe0d4a8, 0x3a6a8a]]);
    g.mat(K.canvas, 0x5a5236, 0.85);
    at(x - 0.09, 1.24, -1.31, -PI / 2);
    B(-0.17, 0, -0.05, 0.17, 0.36, 0.06);
    B(-0.15, 0.1, 0.06, 0.15, 0.3, 0.075, 'b');
    g.tube(
      [
        [-0.1, 0.36, 0],
        [-0.05, 0.56, -0.01],
        [0.05, 0.56, -0.01],
        [0.1, 0.36, 0],
      ],
      0.01,
      5,
    );
    end();
    wood(0xd9bd86, 0.45);
    g.push();
    g.mtx(new M4().makeRotationZ(-0.1).setPosition(x - 0.14, 0, -0.52));
    B(-0.018, 0.02, -0.052, 0.018, 0.58, 0.052);
    g.mat(K.rubber, 0x2a4a8a, 0.7);
    g.tube(
      [
        [0, 0.58, 0],
        [0, 0.86, 0],
      ],
      0.016,
      8,
    );
    g.mtx(null);
    g.pop();
    f.solid(x - 0.24, -0.62, x, -0.42, 0.5);
  }
  {
    const x = -W;
    at(x + 0.012, 2.12, -1.05, PI / 2);
    const K4 = [
      [0, 0.33],
      [0.27, 0],
      [0, -0.33],
      [-0.27, 0],
    ];
    for (let i = 0; i < 4; i++) {
      const a = K4[i],
        b = K4[(i + 1) % 4];
      g.mat(P, i & 1 ? 0xd8b02a : 0xc23a2a, 0.8);
      g.quad([0, 0, 0.006], [a[0], a[1], 0.002], [b[0], b[1], 0.002], [b[0] * 0.5, b[1] * 0.5, 0.005]);
      g.quad([0, 0, 0.0062], [b[0], b[1], 0.0022], [a[0], a[1], 0.0022], [a[0] * 0.5, a[1] * 0.5, 0.0052]);
    }
    wood(0xc8a468, 0.7);
    g.tube(
      [
        [0, 0.33, 0.01],
        [0, -0.33, 0.01],
      ],
      0.003,
      4,
    );
    g.tube(
      [
        [-0.27, 0, 0.01],
        [-0.14, 0.12, 0.012],
        [0, 0.155, 0.012],
        [0.14, 0.12, 0.012],
        [0.27, 0, 0.01],
      ],
      0.0026,
      4,
    );
    g.mat(P, 0xc23a2a, 0.8);
    g.quad([-0.05, -0.42, 0.004], [0.05, -0.42, 0.004], [0, -0.32, 0.004], [0, -0.32, 0.004]);
    end();
  }
  {
    const x = -W;
    wood(0x8f6a44, 0.5);
    B(x, 1.56, -3.72, x + 0.2, 1.582, -2.42, 'l');
    for (const z of [-3.6, -2.56]) B(x, 1.46, z - 0.01, x + 0.15, 1.56, z + 0.01, 'l');
    at(x + 0.165, 1.582, -2.46, PI / 2);
    T.books(11, RNG(53), 0.2, 0.14);
    end();
    wood(0xb8803e, 0.4);
    at(x + 0.03, 1.582, -3.42, PI / 2);
    g.push();
    g.mtx(new M4().makeRotationX(-0.12));
    B(-0.24, 0, 0, 0.24, 0.46, 0.022);
    g.mat(P, 0xe0c48a, 0.5);
    B(-0.205, 0.035, 0.022, 0.205, 0.425, 0.0235, 'b');
    g.mat(P, 0x8a2a22, 0.5);
    g.lathe(
      0,
      0,
      [
        [0.001, 0],
        [0.0005, 0],
      ],
      3,
    );
    B(-0.03, 0.2, 0.0235, 0.03, 0.26, 0.0242, 'b');
    g.mtx(null);
    g.pop();
    end();
  }
  done();
  yield;
  /* ================= the kitchen ================= */
  const kz = -D + 0.6,
    k0 = -0.55,
    k1 = 3.18,
    ky = 0.81;
  {
    g.mat(K.brick, 0xffffff, 0.9);
    for (const x of [k0, 0.98, 2.22, k1 - 0.11]) B(x, 0, -D, x + 0.11, ky - 0.05, kz - 0.04, 'bd');
    g.mat(K.basalt, 0x3b3e40, 0.2);
    B(k0 - 0.02, ky - 0.05, -D, k1 + 0.02, ky, kz, 'b');
    for (let i = 0; i < 25; i++)
      for (let j = 0; j < (fine ? 3 : 2); j++) {
        const w = fine ? 0.1525 : 0.2287,
          a = k0 + (fine ? 0 : 0) + i * 0.1492,
          y = ky + 0.004 + j * (fine ? 0.13 : 0.197);
        g.mat(K.ceramic, (i * 3 + j * 5) % 11 ? 0xeef0ea : 0x9fc8d0, 0.16);
        B(a + 0.001, y, -D, a + 0.1482, y + (fine ? 0.1285 : 0.195), -D + 0.01, 'b');
        void w;
      }
    f.solid(k0 - 0.02, -D, k1 + 0.02, kz, 0.82);
    f.solid(k0 - 0.02, -D, k1 + 0.02, -D + 0.1, 1.2);
    T.drape(k0 + 0.11, 0.98, 0.05, ky - 0.07, kz - 0.06, 16, 0x7a8a4a, K.check);
    T.drape(1.09, 1.6, 0.05, ky - 0.07, kz - 0.06, 8, 0x7a8a4a, K.check);
  }
  /* the red cylinder, the stove, the big pot that is never empty, the cooker, a flat pan with one chapati */
  g.mat(P, 0xb3241c, 0.38, 0.3);
  g.lathe(
    1.9,
    -6.86,
    [
      [0.001, 0.02],
      [0.13, 0.02],
      [0.15, 0.06],
      [0.155, 0.4],
      [0.13, 0.5],
      [0.05, 0.55],
      [0.045, 0.57],
      [0.001, 0.575],
    ],
    18,
  );
  iron(0x9a1f18, 0.4);
  g.tube(
    Array.from({ length: 13 }, (_, i) => [1.9 + Math.sin((i / 12) * TAU) * 0.09, 0.6, -6.86 + Math.cos((i / 12) * TAU) * 0.09]),
    0.008,
    5,
  );
  g.mat(K.rubber, 0xc86a2a, 0.6);
  g.tube(
    [
      [1.9, 0.58, -6.86],
      [1.78, 0.66, -6.72],
      [1.4, 0.7, -6.7],
      [1.1, 0.78, -6.8],
      [1.08, 0.84, -6.86],
    ],
    0.009,
    6,
  );
  {
    const x0 = 0.32,
      x1 = 1.06,
      z0 = -7.1,
      z1 = -6.72;
    g.mat(M, 0xc0c4c8, 0.26, 0.92);
    B(x0, ky + 0.02, z0, x1, ky + 0.082, z1);
    iron(0x1c1e20);
    for (const x of [x0 + 0.05, x1 - 0.05])
      for (const z of [z0 + 0.05, z1 - 0.05]) B(x - 0.015, ky, z - 0.015, x + 0.015, ky + 0.02, z + 0.015, 'd');
    for (const x of [0.51, 0.87]) {
      g.lathe(
        x,
        -6.91,
        [
          [0.072, ky + 0.082],
          [0.08, ky + 0.087],
          [0.08, ky + 0.099],
          [0.066, ky + 0.101],
        ],
        14,
      );
      for (let q = 0; q < 4; q++) {
        const a = (q * PI) / 2 + 0.78;
        g.tube(
          [
            [x + Math.sin(a) * 0.03, ky + 0.108, -6.91 + Math.cos(a) * 0.03],
            [x + Math.sin(a) * 0.115, ky + 0.108, -6.91 + Math.cos(a) * 0.115],
          ],
          0.005,
          4,
        );
      }
    }
    g.mat(P, 0x16181a, 0.4);
    for (const x of [0.51, 0.87]) {
      g.push();
      g.mtx(new M4().makeRotationX(PI / 2).setPosition(x, ky + 0.05, z1));
      g.lathe(
        0,
        0,
        [
          [0.022, 0],
          [0.02, 0.02],
          [0.001, 0.022],
        ],
        10,
      );
      g.mtx(null);
      g.pop();
    }
    r.flame = [
      [0.51, ky + 0.112, -6.91],
      [0.87, ky + 0.112, -6.91],
    ];
    brass(0xb8803a, 0.32);
    g.lathe(
      0.51,
      -6.91,
      [
        [0.001, ky + 0.115],
        [0.1, ky + 0.117],
        [0.155, ky + 0.165],
        [0.16, ky + 0.235],
        [0.128, ky + 0.285],
        [0.14, ky + 0.3],
        [0.134, ky + 0.302],
        [0.122, ky + 0.288],
        [0.15, ky + 0.235],
      ],
      24,
    );
    g.mat(P, 0xb8681e, 0.35);
    g.disc(0.51, ky + 0.262, -6.91, 0.134, 18);
    g.mat(P, 0x4f7a2a, 0.6);
    for (let i = 0; i < 7; i++)
      g.ball(
        0.51 + Math.sin(i * 2.4) * 0.08 * (((i % 3) + 1) / 3),
        ky + 0.264,
        -6.91 + Math.cos(i * 2.4) * 0.08 * (((i % 3) + 1) / 3),
        0.008,
        0.003,
        5,
        3,
      );
    steel(0.24);
    g.tube(
      [
        [0.55, ky + 0.24, -6.89],
        [0.66, ky + 0.46, -6.8],
        [0.67, ky + 0.475, -6.79],
      ],
      0.006,
      6,
    );
    steel(0.26);
    g.lathe(
      0.87,
      -6.91,
      [
        [0.001, ky + 0.116],
        [0.104, ky + 0.116],
        [0.118, ky + 0.13],
        [0.118, ky + 0.262],
        [0.122, ky + 0.27],
        [0.112, ky + 0.292],
        [0.02, ky + 0.306],
        [0.018, ky + 0.33],
        [0.001, ky + 0.335],
      ],
      22,
    );
    g.mat(P, 0x1c1c1e, 0.5);
    B(0.95, ky + 0.238, -6.93, 1.17, ky + 0.262, -6.89);
    iron(0x222426, 0.6);
    g.lathe(
      -0.16,
      -6.9,
      [
        [0.001, ky + 0.002],
        [0.145, ky + 0.004],
        [0.15, ky + 0.01],
        [0.145, ky + 0.012],
        [0.001, ky + 0.008],
      ],
      22,
    );
    g.tube(
      [
        [-0.03, ky + 0.012, -6.86],
        [0.14, ky + 0.03, -6.8],
      ],
      0.009,
      6,
    );
    g.mat(P, 0xdcc08a, 0.9);
    g.lathe(
      -0.16,
      -6.9,
      [
        [0.11, ky + 0.01],
        [0.108, ky + 0.016],
        [0.001, ky + 0.017],
      ],
      20,
    );
  }
  /* the board where the dough is rolled, flour, a stack under a cloth; the open recipe book leans on a tin (the page is hung by the paper builder) */
  wood(0xb98a56, 0.6);
  g.lathe(
    1.42,
    -6.86,
    [
      [0.125, ky + 0.025],
      [0.13, ky + 0.03],
      [0.13, ky + 0.042],
      [0.001, ky + 0.043],
    ],
    24,
  );
  for (let i = 0; i < 3; i++) g.ball(1.42 + Math.sin(i * 2.1) * 0.09, ky + 0.012, -6.86 + Math.cos(i * 2.1) * 0.09, 0.014, 0.013, 6, 4);
  g.mat(P, 0xe6d2a4, 0.85);
  g.lathe(
    1.42,
    -6.86,
    [
      [0.08, ky + 0.043],
      [0.078, ky + 0.047],
      [0.001, ky + 0.0475],
    ],
    18,
  );
  for (let i = 0; i < 4; i++) g.ball(1.62 + (i % 2) * 0.045, ky + 0.022, -6.94 + (i >> 1) * 0.05, 0.024, 0.021, 9, 6);
  wood(0xc89a62, 0.5);
  g.tube(
    [
      [1.34, ky + 0.06, -6.76],
      [1.52, ky + 0.06, -6.92],
    ],
    0.013,
    8,
  );
  g.tube(
    [
      [1.3, ky + 0.06, -6.725],
      [1.56, ky + 0.06, -6.955],
    ],
    0.006,
    6,
  );
  O.tin(1.98, ky, -6.96, 0.075, 0.11, 0xc4c8cc);
  g.mat(K.cotton, 0xe8e2d0, 0.95);
  g.lathe(
    2.16,
    -6.92,
    [
      [0.12, ky],
      [0.115, ky + 0.05],
      [0.08, ky + 0.068],
      [0.001, ky + 0.072],
    ],
    16,
  );
  g.mat(K.wood, 0x7a5030, 0.6);
  g.push();
  g.mtx(new M4().makeRotationX(-0.42).setPosition(-0.42, ky, -7.02));
  B(-0.11, 0, -0.012, 0.11, 0.27, 0);
  g.mtx(null);
  g.pop();
  r.page = [-0.42, ky, -7.02, -0.42];
  done();
  yield;
  /* the light well: a barred window, a pane that was last clean when the building was painted; the sink, a brass tap, wet plates */
  {
    const [a, b, c, d] = lw;
    g.mat(P, 0xc8bd9e, 0.85);
    g.push();
    g.at(0, 0, -D, 0);
    O.reveal(a, b, c, d, 0.16);
    g.pop();
    f.fr(0, 0, 0, 0);
    g.mat(P, 0xc6cac2, 0.3);
    g.lay = 63;
    g.quad([a, c, -D - 0.15], [b, c, -D - 0.15], [b, d, -D - 0.15], [a, d, -D - 0.15]);
    O.bars(a, b, c, d, -D - 0.05, 0x3a3d40, 7);
    g.mat(
      K.timber,
      srgb(trim).map(v => v * 1.5),
      0.6,
    );
    B(a - 0.05, c - 0.05, -D, a, d + 0.05, -D + 0.02, 'b');
    B(b, c - 0.05, -D, b + 0.05, d + 0.05, -D + 0.02, 'b');
    B(a, d, -D, b, d + 0.05, -D + 0.02, 'b');
    B(a - 0.07, c - 0.05, -D, b + 0.07, c, -D + 0.07, 'b');
    g.mat(K.terra ?? K.plaster, 0xa0522c, 0.85);
    g.lathe(
      1.62,
      -D + 0.035 - 0.09,
      [
        [0.035, c + 0.002],
        [0.048, c + 0.075],
        [0.045, c + 0.076],
      ],
      10,
    );
    g.mat(P, 0x3f8a3a, 0.7);
    for (let i = 0; i < 9; i++) {
      const q = i * 2.4;
      g.tube(
        [
          [1.62, c + 0.07, -D - 0.055],
          [1.62 + Math.sin(q) * 0.05, c + 0.15 + (i % 3) * 0.03, -D - 0.055 + Math.cos(q) * 0.03],
        ],
        0.004,
        4,
        0.002,
      );
    }
  }
  steel(0.22);
  {
    const x = 2.72,
      z = -6.9;
    B(x - 0.24, ky - 0.001, z - 0.18, x + 0.24, ky + 0.006, z - 0.15, '');
    B(x - 0.24, ky - 0.001, z + 0.15, x + 0.24, ky + 0.006, z + 0.18, '');
    B(x - 0.24, ky - 0.001, z - 0.15, x - 0.21, ky + 0.006, z + 0.15, '');
    B(x + 0.21, ky - 0.001, z - 0.15, x + 0.24, ky + 0.006, z + 0.15, '');
    g.mat(M, 0x9aa0a4, 0.3, 0.9);
    g.quad(
      [x - 0.21, ky + 0.0012, z + 0.15],
      [x + 0.21, ky + 0.0012, z + 0.15],
      [x + 0.21, ky + 0.0012, z - 0.15],
      [x - 0.21, ky + 0.0012, z - 0.15],
    );
    brass(0xb8903e, 0.3);
    g.tube(
      [
        [x, 1.12, -D],
        [x, 1.12, -D + 0.16],
        [x, 1.06, -D + 0.19],
      ],
      0.012,
      7,
    );
    B(x - 0.03, 1.138, -D + 0.07, x + 0.03, 1.15, -D + 0.1);
    g.tube(
      [
        [x, 1.12, -D + 0.02],
        [x + 0.28, 1.12, -D + 0.02],
        [x + 0.28, 2.2, -D + 0.02],
        [x + 0.28, 2.55, -D + 0.02],
      ],
      0.01,
      6,
    );
    for (let i = 0; i < 4; i++) T.plate(3.06, ky + 0.004, -6.98 + i * 0.035, 0.115, 0.16);
    T.glassw(2.98, ky, -6.76);
    T.glassw(3.08, ky, -6.74);
  }
  done();
  yield;
  /* shelves over the stove: tins with labels only she can read, jars of pickle, copper; ladles on hooks; the small radio that knows all the old songs */
  wood(0x8a6442, 0.55);
  for (const y of [1.56, 1.94]) {
    B(k0, y, -D, 1.3, y + 0.024, -D + 0.22, 'b');
    for (const x of [k0 + 0.12, 1.1]) B(x, y - 0.1, -D, x + 0.02, y, -D + 0.15, 'b');
  }
  [-0.47, -0.31, -0.14, 0.05].forEach((x, i) => O.tin(x, 1.584, -D + 0.11, 0.062 + i * 0.005, 0.17 + i * 0.014));
  [
    [0.25, 0xb8481e],
    [0.37, 0x6a7a2a],
    [0.49, 0xc88a1e],
  ].forEach(([x, c]) => T.jar(x, 1.584, -D + 0.11, 0.05, 0.17, c, 0xb8341f));
  [0.7, 0.92, 1.14].forEach((x, i) => O.pot(x, 1.584, -D + 0.11, 0.95 + i * 0.06, i & 1 ? 0xb87a34 : 0xc8923a));
  for (const x of [-0.42, -0.18]) for (let q = 0; q < 6; q++) T.plate(x, 1.966 + q * 0.011, -D + 0.11, 0.098);
  g.mat(P, 0x7a2f28, 0.8);
  B(0.02, 1.966, -D + 0.02, 0.26, 2.19, -D + 0.19, 'd');
  g.mat(P, 0xc9a24a, 0.7);
  B(0.3, 1.966, -D + 0.02, 0.48, 2.15, -D + 0.18, 'd');
  [0.62, 0.8].forEach((x, i) => O.pot(x, 1.966, -D + 0.11, 1.15, i ? 0xc8923a : 0xa86a30));
  {
    g.mat(P, 0x9a3a2a, 0.4);
    B(0.96, 1.966, -D + 0.04, 1.22, 2.11, -D + 0.13, 'd');
    g.mat(P, 0xe8dcb8, 0.5);
    B(1.1, 1.985, -D + 0.13, 1.205, 2.09, -D + 0.134, 'b');
    iron(0x2a2a2a);
    for (let i = 0; i < 5; i++) B(0.98, 1.99 + i * 0.02, -D + 0.13, 1.08, 1.998 + i * 0.02, -D + 0.1335, 'b');
    steel();
    g.tube(
      [
        [1.2, 2.11, -D + 0.06],
        [1.34, 2.36, -D + 0.06],
      ],
      0.002,
      4,
    );
  }
  for (let i = 0; i < 6; i++) {
    const x = -0.5 + i * 0.1;
    steel(0.28);
    g.tube(
      [
        [x, 1.54, -D + 0.02],
        [x, 1.38, -D + 0.025],
      ],
      0.005,
      4,
    );
    g.lathe(
      x,
      -D + 0.03,
      [
        [0.001, 1.33],
        [0.028, 1.345],
        [0.032, 1.362],
        [0.022, 1.378],
      ],
      8,
    );
  }
  done();
  yield;
  /* the plate rack on the east wall, the food cupboard with its door of wire, onions, the stone that grinds */
  {
    at(W, 0, -5.4, -PI / 2);
    const w = 0.78;
    iron(0x9aa0a4, 0.32);
    for (const x of [-w, w]) {
      g.tube(
        [
          [x, 1.06, 0.02],
          [x, 2.1, 0.02],
        ],
        0.007,
        5,
      );
      g.tube(
        [
          [x, 1.06, 0.24],
          [x, 2.1, 0.24],
        ],
        0.007,
        5,
      );
      for (const y of [1.06, 1.42, 1.78, 2.1])
        g.tube(
          [
            [x, y, 0.02],
            [x, y, 0.24],
          ],
          0.006,
          5,
        );
    }
    for (const y of [1.06, 1.42, 1.78, 2.1])
      for (const z of [0.02, 0.13, 0.24])
        g.tube(
          [
            [-w, y, z],
            [w, y, z],
          ],
          0.005,
          5,
        );
    for (let i = 0; i < 6; i++) T.plate(-w + 0.13 + i * 0.125, 1.066, 0.08 + (i % 2) * 0.05, 0.125, 0.14);
    for (let i = 0; i < 6; i++) T.glassw(0.08 + i * 0.085, 1.066, 0.13, 0.12, 0.034);
    for (let i = 0; i < 6; i++) T.plate(-w + 0.11 + i * 0.098, 1.426, 0.07 + (i % 2) * 0.05, 0.1, 0.14);
    for (let i = 0; i < 5; i++)
      for (let q = 0; q < 3; q++) {
        steel();
        g.lathe(
          -0.1 + i * 0.19,
          0.13,
          [
            [0.03, 1.426 + q * 0.02],
            [0.062, 1.466 + q * 0.02],
            [0.058, 1.466 + q * 0.02],
            [0.001, 1.432 + q * 0.02],
          ],
          14,
        );
      }
    for (let i = 0; i < 4; i++) O.tin(-w + 0.15 + i * 0.27, 1.786, 0.13, 0.085, 0.14 + (i % 2) * 0.05);
    [-0.55, -0.18, 0.22, 0.56].forEach((x, i) => O.pot(x, 2.104, 0.13, 1.35 - (i % 2) * 0.15, i % 2 ? 0xb87a34 : 0xc8923a));
    end();
    f.solid(W - 0.26, -6.22, W, -4.58, 2.1);
  }
  {
    const x0 = W - 0.46,
      z0 = -5.36,
      z1 = -4.62;
    wood(0x7a5234, 0.5);
    B(x0, 0.1, z0, W, 0.96, z1, 'r');
    for (const z of [z0 + 0.04, z1 - 0.04]) B(x0 + 0.02, 0, z - 0.025, x0 + 0.07, 0.1, z + 0.025, 'td');
    g.mat(M, 0x5a6058, 0.6, 0.4);
    for (const [a, b] of [
      [z0 + 0.05, (z0 + z1) / 2 - 0.03],
      [(z0 + z1) / 2 + 0.03, z1 - 0.05],
    ]) {
      B(x0 - 0.003, 0.2, a, x0, 0.88, b, 'r');
    }
    g.mat(M, 0x9aa294, 0.5, 0.5);
    for (const [a, b] of [
      [z0 + 0.05, (z0 + z1) / 2 - 0.03],
      [(z0 + z1) / 2 + 0.03, z1 - 0.05],
    ]) {
      for (let i = 1; i < 9; i++)
        g.tube(
          [
            [x0 - 0.005, 0.2, lerp(a, b, i / 9)],
            [x0 - 0.005, 0.88, lerp(a, b, i / 9)],
          ],
          0.0011,
          3,
        );
      for (let i = 1; i < 14; i++)
        g.tube(
          [
            [x0 - 0.005, 0.2 + i * 0.0486, a],
            [x0 - 0.005, 0.2 + i * 0.0486, b],
          ],
          0.0011,
          3,
        );
    }
    f.solid(x0, z0, W, z1, 0.98);
    g.mat(K.bamboo ?? K.wood, 0xb58a50, 0.85);
    g.lathe(
      W - 0.3,
      -5.72,
      [
        [0.001, 0.005],
        [0.15, 0.01],
        [0.2, 0.14],
        [0.205, 0.15],
        [0.19, 0.145],
        [0.14, 0.03],
      ],
      18,
    );
    for (let i = 0; i < 15; i++) {
      const a = i * 2.4,
        q = 0.035 + (i % 4) * 0.035;
      g.mat(P, i % 3 ? 0xa8485a : 0xc8a878, 0.5);
      g.ball(W - 0.3 + Math.sin(a) * q, 0.1 + (i % 3) * 0.035, -5.72 + Math.cos(a) * q, 0.034, 0.031, 9, 6);
    }
    f.solid(W - 0.52, -5.94, W - 0.08, -5.5, 0.2);
  }
  g.mat(K.basalt, 0x55585a, 0.8);
  g.push();
  g.sub(-0.98, 0, -5.96, 0.3);
  B(-0.15, 0, -0.24, 0.15, 0.075, 0.24);
  g.tube(
    [
      [-0.13, 0.115, 0.03],
      [0.13, 0.115, 0.03],
    ],
    0.04,
    12,
  );
  g.pop();
  f.solid(-1.18, -6.24, -0.78, -5.68, 0.12);
  wood(0x8a5e3a, 0.5);
  B(-0.42, 0.02, -5.8, -0.02, 0.055, -5.46);
  for (const x of [-0.38, -0.06]) B(x - 0.02, 0, -5.78, x + 0.02, 0.02, -5.48, 'td');
  g.mat(K.plastic, 0x2f6aa8, 0.5);
  g.lathe(
    -1.06,
    -6.88,
    [
      [0.24, 0],
      [0.265, 0.36],
      [0.25, 0.38],
      [0.265, 0.4],
      [0.25, 0.78],
      [0.22, 0.83],
      [0.001, 0.83],
    ],
    20,
  );
  steel();
  g.lathe(
    -1.06,
    -6.88,
    [
      [0.055, 0.832],
      [0.065, 0.9],
      [0.06, 0.9],
      [0.05, 0.836],
    ],
    12,
  );
  f.solid(-1.34, -D, -0.78, -6.6, 0.86);
  done();
  yield;
  /* the washing corner: a low wall, tap and bucket, a small glass; towels on a line */
  {
    const mx = -2.34,
      mz = -5.86;
    g.mat(K.ceramic, 0xdfeceb, 0.2);
    B(-W, 0, mz - 0.09, mx, 0.32, mz, 'l');
    B(mx - 0.09, 0, -D, mx, 0.32, mz - 0.09, 'b');
    for (let j = 0; j < 9; j++) {
      for (let i = 0; i < 10; i++) {
        g.mat(K.ceramic, (i + j) % 7 ? 0xe4efee : 0xa9cdd2, 0.2);
        B(-W + 0.002 + i * 0.152, 0.02 + j * 0.152, -D, -W + 0.15 + i * 0.152, 0.168 + j * 0.152, -D + 0.009, 'b');
      }
      for (let i = 0; i < 8; i++) {
        g.mat(K.ceramic, (i * 2 + j) % 7 ? 0xe4efee : 0xa9cdd2, 0.2);
        B(-W, 0.02 + j * 0.152, -D + 0.01 + i * 0.152, -W + 0.009, 0.168 + j * 0.152, -D + 0.158 + i * 0.152, 'l');
      }
    }
    g.mat(K.stone, 0x8a9088, 0.3);
    g.quad([-W, 0.012, mz - 0.09], [mx - 0.09, 0.012, mz - 0.09], [mx - 0.09, 0.012, -D], [-W, 0.012, -D]);
    brass(0xc8a24a, 0.28);
    g.tube(
      [
        [-3.06, 0.92, -D + 0.01],
        [-3.06, 0.92, -D + 0.15],
        [-3.06, 0.86, -D + 0.17],
      ],
      0.014,
      7,
    );
    B(-3.085, 0.94, -D + 0.06, -3.035, 0.955, -D + 0.1);
    g.mat(K.plastic, 0xb83226, 0.5);
    g.lathe(
      -3.06,
      -D + 0.32,
      [
        [0.1, 0.012],
        [0.145, 0.27],
        [0.155, 0.28],
        [0.14, 0.28],
        [0.105, 0.03],
        [0.001, 0.03],
      ],
      16,
    );
    g.mat(P, 0x9fc4c8, 0.1);
    g.disc(-3.06, 0.235, -D + 0.32, 0.135, 14);
    g.mat(K.plastic, 0x2f8a8a, 0.5);
    g.lathe(
      -3.36,
      -D + 0.24,
      [
        [0.05, 0.02],
        [0.06, 0.13],
        [0.055, 0.13],
        [0.045, 0.03],
        [0.001, 0.03],
      ],
      12,
    );
    g.mat(P, 0x9ad0c8, 0.8);
    B(-2.92, 1.06, -D, -2.64, 1.075, -D + 0.1, 'b');
    g.mat(P, 0xe8d08a, 0.6);
    B(-2.86, 1.075, -D + 0.02, -2.77, 1.105, -D + 0.08, 'd');
    wood(0x5a2a14, 0.4);
    B(-3.28, 1.42, -D, -2.84, 1.98, -D + 0.025, 'b');
    r.glass = [-3.25, 1.45, -2.87, 1.95, -D + 0.027];
    f.solid(-W, -D, mx, mz, 0.5);
    g.mat(K.stone, 0x6a6f68, 0.6);
    g.lathe(
      -3.6,
      -6.5,
      [
        [0.06, 0.0135],
        [0.001, 0.0135],
      ],
      10,
    );
    O.line(
      [-3.75, 2.18, -5.2],
      [-1.95, 2.18, -5.2],
      [
        [0.1, 0.42, 0.66, 0xe8e2d0, 0xa5201c],
        [0.62, 0.36, 0.5, 0x7fa6c8],
        [1.08, 0.46, 0.6, 0xd9c8a0, 0x4f7a5a],
      ],
    );
    iron();
    for (const x of [-3.78, -1.92])
      g.tube(
        [
          [x, 2.18, -5.2],
          [x, H - 0.13, -5.2],
        ],
        0.004,
        4,
      );
  }
  done();
  yield;
  {
    const rg = decoOf('rug');
    if (rg) {
      const c = rg === 1 ? [0x2f4f8a, 0xe6e0cc, 0xc08a1e] : [0xa02a22, 0xf0e2b8, 0x26406a];
      O.cover(-0.3, 0.01, -1.7, 1.3, -3.45, c[0], c[1], c[2], false);
      done();
    }
  }
  /* the newspaper of that day on the seat. After the Sunday with everybody (18wb) it lies on her bed, and the seat is free */ part(
    'news',
    () => {
      at(2.42, 0, -0.92, PI - 0.42);
      g.mat(P, 0xddd6c2, 0.95);
      B(-0.17, 0.384, -0.13, 0.15, 0.398, 0.1, 'd');
      g.mat(P, 0x8f8a7e, 0.95);
      for (let i = 0; i < 6; i++)
        B(-0.15 + (i % 2) * 0.16, 0.3982, -0.1 + (i >> 1) * 0.06, -0.03 + (i % 2) * 0.16, 0.3986, -0.066 + (i >> 1) * 0.06, 'd');
      end();
    },
  );
  /* at night her sister's mattress lies here: Kavya sleeps by the door, with the lamp on the board still warm */ part('mat', () => {
    const a = -0.72,
      b = 0.06,
      c = -0.95,
      d = -2.9;
    g.mat(K.check, 0x9a8a6a, 0.95);
    B(a, 0.01, d, b, 0.085, c);
    g.mat(K.sheet, 0xb8c4cc, 0.95);
    for (let i = 0; i < 8; i++) {
      const z0 = lerp(c - 0.02, d + 0.55, i / 8),
        z1 = lerp(c - 0.02, d + 0.55, (i + 1) / 8),
        y = z => 0.1 + 0.1 * Math.sin(sat((c - z) / 1.35) * PI) * 0.8;
      g.quad([a + 0.03, 0.088, z0], [(a + b) / 2, y(z0), z0], [(a + b) / 2, y(z1), z1], [a + 0.03, 0.088, z1]);
      g.quad([(a + b) / 2, y(z0), z0], [b - 0.03, 0.088, z0], [b - 0.03, 0.088, z1], [(a + b) / 2, y(z1), z1]);
    }
    g.mat(K.cotton, 0xe8e2d2, 0.95);
    g.lathe(
      (a + b) / 2,
      d + 0.24,
      [
        [0.001, 0.085],
        [0.22, 0.09],
        [0.26, 0.12],
        [0.22, 0.16],
        [0.001, 0.17],
      ],
      16,
      0,
      TAU,
      true,
      0.62,
    );
  });
  yield;
  /* ---- small things that move: the door, two flames, the picture of the television, the flame of the little lamp ---- */
  part('door', () => {
    const mid = (dm[0] + dm[1]) / 2;
    O.leaf(dm[0] + 0.006, mid - 0.003, 0.012, dm[2] - 0.01, -t + 0.06, 0.04, 0x5f8879, 0x507467);
    O.leaf(mid + 0.003, dm[1] - 0.006, 0.012, dm[2] - 0.01, -t + 0.06, 0.04, 0x5f8879, 0x507467);
    brass();
    for (const s of [-1, 1]) {
      B(mid + s * 0.05 - 0.012, 0.98, -t + 0.06, mid + s * 0.05 + 0.012, 1.12, -t + 0.082);
      B(mid + s * 0.05 - 0.012, 0.98, -t - 0.004, mid + s * 0.05 + 0.012, 1.12, -t + 0.02);
    }
    iron();
    B(mid - 0.16, 1.24, -t + 0.008, mid + 0.1, 1.262, -t + 0.022);
  });
  part('gas', () => {
    for (const [x, y, z] of r.flame) {
      g.mat(P, 0x2a6ae0, 0.4, 0, 1);
      g.lathe(
        x,
        z,
        [
          [0.05, y - 0.012],
          [0.058, y + 0.004],
          [0.03, y + 0.01],
        ],
        14,
      );
    }
  });
  part('diya', () => {
    const [x, y, z] = r.diya;
    g.mat(P, 0xffc04a, 0.3, 0, 1);
    g.lathe(
      x,
      z,
      [
        [0.0055, y],
        [0.0065, y + 0.01],
        [0.001, y + 0.028],
      ],
      7,
    );
  });
  if (r.tv && f.b.frame)
    part('tvs', () => {
      const q = r.tvq;
      g.push();
      g.sub(q[0], 0.565, q[2], PI / 2);
      g.mat(P, 0xffffff, 0.12, 0, 0);
      g.lay = 61;
      g.us = 1;
      g.face([-0.26, 0.065, 0.178], [0.26, 0.065, 0.178], [0.26, 0.425, 0.178], [-0.26, 0.425, 0.178]);
      g.pop();
    });
  yield;
  /* ---- on the walls: switches, frames, the hour; glass that mirrors ---- */
  {
    const sw = (x, y, z, a, n) => {
      at(x, y, z, a);
      wood(0x5a3a20, 0.5);
      B(-0.13, -0.1, 0, 0.13, 0.1, 0.03, 'b');
      g.mat(P, 0xf4f0e6, 0.35);
      for (let i = 0; i < n; i++) {
        B(-0.11 + i * 0.055, -0.02, 0.03, -0.07 + i * 0.055, 0.04, 0.036, 'b');
        B(-0.1 + i * 0.055, i & 1 ? 0.008 : -0.012, 0.036, -0.08 + i * 0.055, i & 1 ? 0.03 : 0.01, 0.044, 'b');
      }
      g.mat(P, 0x2a2420, 0.5);
      B(-0.1, -0.085, 0.03, -0.03, -0.035, 0.042, 'b');
      g.mat(P, 0xe4ddcc, 0.6);
      B(-0.012, 0.1, 0, 0.012, H - y - 0.13, 0.014, 'b');
      end();
    };
    sw(-0.02, 1.46, -t, PI, 4);
    sw(xa - 0.05, 1.4, F.ga[1] + 0.22, -PI / 2, 2);
    sw(F.gb[1] + 0.2, 1.4, zb - 0.06, PI, 3);
    at(F.gb[1] + 0.18, 1.4, zb + 0.06, 0);
    wood(0x5a3a20, 0.5);
    B(-0.09, -0.09, 0, 0.09, 0.09, 0.028, 'b');
    g.mat(P, 0xf0ece0, 0.4);
    g.push();
    g.mtx(new M4().makeRotationX(PI / 2).setPosition(0, 0, 0.028));
    g.lathe(
      0,
      0,
      [
        [0.048, 0],
        [0.044, 0.022],
        [0.001, 0.024],
      ],
      14,
    );
    g.mtx(null);
    g.pop();
    g.mat(P, 0x2a2420, 0.5);
    B(-0.004, 0.012, 0.05, 0.004, 0.04, 0.054, 'b');
    end();
  }
  for (const [x, y, w, h, c] of FLPIC.main) {
    at(xa + 0.05, 0, x, PI / 2);
    T.frame(0, y, w, h, c);
    end();
  }
  {
    const q = FLPIC.baba;
    at(q[0], 0, zb + 0.06, 0);
    T.frame(0, q[1], q[2], q[3], 0x3a2114, 0.034);
    g.mat(P, 0xe8861a, 0.8);
    for (let i = 0; i < 33; i++) {
      const s = i / 32,
        a = lerp(-0.24, 0.24, s),
        y = q[1] + q[3] / 2 + 0.05 - Math.sin(s * PI) * (q[3] + 0.06);
      g.mat(P, i % 5 === 2 ? 0xf6e9c8 : i % 2 ? 0xe8861a : 0xf0a92a, 0.8);
      g.ball(a, y, 0.036 + 0.008 * Math.sin(i), 0.017, 0.015, 6, 4);
    }
    end();
  }
  done();
  yield;
  if (f.b.frame) {
    const zl = z => -D / 2 - z,
      zr = z => D / 2 + z;
    f.clock('R', zr(-1.62), 2.22, 0.27, '#5a2a14');
    f.fr(0, 0, 0, 0);
    const mir = (a, b, c, d) => {
      g.mat(P, 0xffffff, 0.03);
      g.lay = 59;
      g.quad(a, b, c, d);
    };
    {
      const [x0, y0, x1, y1, z] = r.glass;
      mir([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]);
    }
    {
      const [x0, y0, x1, y1, z] = r.longz;
      mir([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]);
    }
    done();
    const po = decoOf('poster');
    f.paper('L', po === 1 ? 'hmhero' : 'hmcric', zl(-2.72), 2.16, 0.6, 0.8, { curl: 0.02 });
    f.fr(0, 0, 0, 0);
    r.fans.forEach(([x, z]) => f.put('cfan', x, H - 0.52, z, { sp: 1, t1: tcol('#d9d2c0'), t2: tcol('#8a7a5a') }));
  }
  yield;
}
/* pictures in frames: along the thin wall [z, height, width, high, colour of the frame]; his father's, over the water corner [x, height, width, high] */
const FLPIC = {
  main: [
    [-1.72, 1.62, 0.36, 0.27, 0x4a2f1c],
    [-2.12, 1.66, 0.24, 0.32, 0x6a4a2a],
    [-2.46, 1.6, 0.3, 0.22, 0x3a2416],
    [-2.8, 1.72, 0.22, 0.3, 0x4a2f1c],
  ],
  baba: [0.28, 1.8, 0.36, 0.46],
};
/* the flat as builder and light want it. The first opening is the door: it opens and shuts */
const FLOWN = { wall: 'uniform vec3 uL3; ' + FLSEE, u: { uL3: { value: new C3(0, 0, 0) } }, lamp3: 'uL3' };
const familySpec = () =>
  homeRoom({
    id: -83,
    x: rtW(FLT.u, 0)[0],
    y: CURB + RTH.y1 + 0.012,
    z: rtW(FLT.u, 0)[1],
    yaw: RTH.yaw,
    w: FLT.w,
    d: FLT.d,
    h: FLT.h,
    sd: 8231,
    rc: [
      [FLT.dm[0], 0, FLT.dm[1], FLT.dm[2]],
      [FLT.wm[0], FLT.wm[2], FLT.wm[1], FLT.wm[3]],
      [FLT.wh[0], FLT.wh[2], FLT.wh[1], FLT.wh[3]],
    ],
    gal: [2.55, 1.5, 1],
    lamps: [FLT.tube, [...FLT.bulb, 0.02]],
    fans: [[0.95, -2.35]],
    gen: familyRoom,
    lc: [1, 0.96, 0.88],
    li: 0.95,
    hor: 0.55,
  });
/* ---------- papers of the flat: one more layer beside those of the workshop (18w): her drawing, the calendar, a recipe, a timetable, four photographs ---------- */
const FPC = {
    draw: [0, 0, 1000, 707],
    cal: [1010, 0, 300, 430],
    rec: [1010, 440, 300, 400],
    tt: [1320, 0, 270, 200],
    env: [1320, 210, 270, 230],
    tix: [1320, 450, 270, 390],
    f0: [0, 717, 360, 270],
    f1: [370, 717, 240, 320],
    f2: [620, 717, 330, 242],
    f3: [960, 850, 205, 280],
  },
  FPL = 4;
/* real photographs, if the pack 'rathod' brings them { fam: [four pictures] }; until then old prints that have faded so far that one only knows them if one was there */
const FAMILY = { img: [], sea: null };
function fpPaint(g) {
  const cell = (k, fn) => {
      const [x, y, w, h] = FPC[k];
      g.save();
      g.beginPath();
      g.rect(x, y, w, h);
      g.clip();
      g.translate(x, y);
      fn(w, h, RNG(x * 7 + y + 5));
      g.restore();
    },
    T = (t, x, y, f, c, a = 'left') => {
      g.font = f;
      g.fillStyle = c;
      g.textAlign = a;
      g.textBaseline = 'middle';
      g.fillText(t, x, y);
    },
    L = (a, b, c, d, w = 1.4, s = 'rgba(38,42,54,.82)') => {
      g.strokeStyle = s;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(a, b);
      g.lineTo(c, d);
      g.stroke();
    };
  /* a footbridge over railway lines, elevation and plan, half inked and half pencil: she is not done yet */
  cell('draw', (w, h, R) => {
    g.fillStyle = '#eee9dc';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      g.fillStyle = `rgba(120,110,90,${R.r(0.01, 0.035).toFixed(3)})`;
      g.beginPath();
      g.ellipse(R() * w, R() * h, R.r(20, 120), R.r(10, 60), R() * 3, 0, TAU);
      g.fill();
    }
    g.strokeStyle = 'rgba(30,34,46,.9)';
    g.lineWidth = 2.6;
    g.strokeRect(26, 26, w - 52, h - 52);
    const x0 = 120,
      x1 = 880,
      y0 = 262,
      H = 78,
      n = 12;
    L(60, 356, w - 60, 356, 1.2, 'rgba(38,42,54,.5)');
    for (const [a, b] of [[x0, x1]]) {
      L(a, y0, b, y0, 3);
      L(a, y0 - 7, b, y0 - 7, 1.2);
      L(a + (b - a) / n, y0 - H, b - (b - a) / n, y0 - H, 3);
      for (let i = 0; i < n; i++) {
        const p = a + ((b - a) * i) / n,
          q = a + ((b - a) * (i + 1)) / n,
          up = i & 1;
        const top = i === 0 || i === n ? y0 : y0 - H;
        void top;
        L(p, up ? y0 - H : y0, q, up ? y0 : y0 - H, 1.9);
        if (i) L(p, y0, p, y0 - H, 1.5);
      }
    }
    for (const x of [x0 + 8, (x0 + x1) / 2, x1 - 8]) {
      L(x - 13, y0 + 3, x - 17, 356, 2);
      L(x + 13, y0 + 3, x + 17, 356, 2);
      for (let i = 0; i < 5; i++) L(x - 17, y0 + 16 + i * 17, x + 17, y0 + 24 + i * 17, 1);
      g.fillStyle = 'rgba(38,42,54,.10)';
      g.fillRect(x - 34, 356, 68, 22);
      g.strokeRect(x - 34, 356, 68, 22);
      for (let i = 0; i < 9; i++) L(x - 34 + i * 8, 378, x - 28 + i * 8, 356, 0.7);
    }
    for (let i = 0; i < 26; i++) L(x0 - 50 + i * 3.8, 356 - i * 3.7, x0 - 50 + i * 3.8, 352 - i * 3.7, 1.2);
    L(x0 - 50, 356, x0 + 46, y0, 1.6);
    L(x1 + 50, 356, x1 - 46, y0, 1.6);
    for (const x of [250, 305, 640, 695]) {
      L(x, 349, x + 22, 349, 3);
      L(x + 4, 349, x + 4, 356, 1);
      L(x + 18, 349, x + 18, 356, 1);
    }
    /* measures */ for (const [a, b, y, t] of [
      [x0, (x0 + x1) / 2, 408, '18 000'],
      [(x0 + x1) / 2, x1, 408, '18 000'],
      [x0, x1, 434, '36 000'],
    ]) {
      L(a, y, b, y, 0.9);
      for (const x of [a, b]) {
        L(x, y - 9, x, y + 9, 0.9);
        L(x - 5, y + 5, x + 5, y - 5, 1.1);
      }
      T(t, (a + b) / 2, y - 9, '500 15px "Barlow Condensed","Khand"', '#2a2e3c', 'center');
    }
    L(x1 + 66, y0, x1 + 66, 356, 0.9);
    T('5 400', x1 + 72, 312, '500 14px "Barlow Condensed","Khand"', '#2a2e3c');
    T('ELEVATION   1 : 100', x0, 158, '600 17px "Barlow Condensed","Khand"', '#22263a');
    /* plan, still pencil */ const P = 'rgba(70,74,90,.45)';
    for (const y of [500, 552]) L(x0, y, x1, y, 1.3, P);
    for (let i = 0; i <= 24; i++) L(x0 + (i * (x1 - x0)) / 24, 500, x0 + (i * (x1 - x0)) / 24, 552, 0.8, P);
    L(x0 - 60, 526, x1 + 60, 526, 0.8, P);
    T('PLAN', x0, 480, '600 17px "Barlow Condensed","Khand"', 'rgba(60,64,80,.6)');
    /* title block, a coffee ring, a correction in red */ g.strokeStyle = 'rgba(30,34,46,.9)';
    g.lineWidth = 1.6;
    g.strokeRect(w - 336, h - 128, 310, 102);
    L(w - 336, h - 92, w - 26, h - 92, 1.2);
    L(w - 336, h - 60, w - 26, h - 60, 1.2);
    L(w - 150, h - 60, w - 150, h - 26, 1.2);
    T('FOOT BRIDGE OVER THE LINES', w - 326, h - 110, '600 19px "Barlow Condensed","Khand"', '#1c2030');
    T('K. RATHOD   ·   CIVIL, THIRD YEAR   ·   ROLL 27', w - 326, h - 76, '500 14px "Barlow Condensed","Khand"', '#2a2e3c');
    T('SHEET 4 OF 6', w - 326, h - 43, '500 14px "Barlow Condensed","Khand"', '#2a2e3c');
    g.strokeStyle = 'rgba(110,70,30,.20)';
    g.lineWidth = 5;
    g.beginPath();
    g.arc(150, 600, 34, 0.3, 5.6);
    g.stroke();
    handLine(g, 'check load here!', 470, 226, 22, '#b3261c', RNG(3), { max: 190 });
    g.strokeStyle = 'rgba(179,38,28,.8)';
    g.lineWidth = 1.8;
    g.beginPath();
    g.ellipse(500, 262, 26, 15, 0.1, 0, TAU);
    g.stroke();
  });
  cell('cal', (w, h, R) => {
    oldPaper(g, w, h, '#f3ead2', R, 0.4);
    g.fillStyle = '#a32a1c';
    g.fillRect(0, 0, w, 92);
    T('जून', w * 0.3, 48, '400 58px "Yatra One"', '#ffe9b0', 'center');
    T('JUNE', w * 0.7, 40, '700 46px "Khand"', '#fff3d0', 'center');
    T('2026', w * 0.7, 74, '600 24px "Khand"', '#ffd98a', 'center');
    'MTWTFSS'.split('').forEach((d, i) => T(d, 28 + i * 41, 116, '700 22px "Khand"', i > 5 ? '#b3261c' : '#4a3a28', 'center'));
    for (let d = 1; d <= 30; d++) {
      const c = (d - 1) % 7,
        r = ((d - 1) / 7) | 0;
      T(String(d), 28 + c * 41, 156 + r * 52, '700 30px "Khand"', c > 5 ? '#b3261c' : '#1e1a18', 'center');
    }
    /* the ninth has a small lamp drawn beside it, the thirtieth a ring; milk is paid for till the twentieth */ g.strokeStyle = '#1d2f6e';
    g.lineWidth = 2.4;
    g.beginPath();
    g.ellipse(28 + 41, 156 + 208, 21, 19, 0.1, 0, TAU);
    g.stroke();
    g.strokeStyle = '#7a2a18';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(58, 226);
    g.quadraticCurveTo(69, 236, 80, 226);
    g.stroke();
    g.beginPath();
    g.moveTo(69, 224);
    g.quadraticCurveTo(64, 214, 69, 206);
    g.quadraticCurveTo(74, 214, 69, 224);
    g.stroke();
    for (let d = 10; d <= 20; d++) {
      const c = (d - 1) % 7,
        r = ((d - 1) / 7) | 0;
      g.fillStyle = 'rgba(29,47,110,.8)';
      g.fillRect(38 + c * 41, 168 + r * 52, 6, 6);
    }
  });
  cell('rec', (w, h, R) => {
    oldPaper(g, w, h, '#efe3c6', R, 0.8);
    for (let i = 0; i < 13; i++) L(14, 64 + i * 25, w - 14, 64 + i * 25, 0.8, 'rgba(70,110,150,.35)');
    const mr = typeof uiLang === 'function' && uiLang() !== 'en';
    handLine(g, mr ? 'त्यांच्या आवडीची आमटी' : 'Dal, his way', 26, 44, 26, '#7a1f2a', RNG(4), { max: 230 });
    (mr
      ? [
          'तूरडाळ २ वाट्या',
          'लसूण, ते म्हणतात त्याहून जास्त',
          'गुळाचा खडा',
          'आमसुलं ४',
          'हिरव्या मिरच्या ३',
          'तूप: मोजू नये',
          'कढीपत्ता जोशींकडून',
          '',
          'मंद आच. रेडिओ चालू.',
          'भूक नाही म्हणतात.',
          'पाच जणांचं करावं.',
        ]
      : [
          'tur dal 2 cups',
          'garlic, more than he admits',
          'jaggery, a thumb',
          'kokum 4',
          'green chilli 3',
          'ghee: do not count',
          'curry leaves from Joshi',
          '',
          'slow. radio on.',
          'he says he is not hungry.',
          'make for five.',
        ]
    ).forEach((t, i) => t && handLine(g, t, 24, 86 + i * 25, 15, '#23306a', RNG(20 + i), { max: w - 44 }));
    g.fillStyle = 'rgba(190,120,20,.28)';
    for (const [x, y, a] of [
      [210, 120, 17],
      [230, 250, 11],
      [60, 330, 14],
    ]) {
      g.beginPath();
      g.ellipse(x, y, a, a * 0.8, 0.4, 0, TAU);
      g.fill();
    }
  });
  cell('tt', (w, h, R) => {
    oldPaper(g, w, h, '#f4f1e6', R, 0.2);
    T('SEM VI', 12, 18, '700 20px "Khand"', '#22304a');
    const D = ['M', 'T', 'W', 'T', 'F', 'S'],
      S = ['STRUCT', 'SURVEY', 'HYDR', 'SOIL', 'MATHS', 'LAB'];
    for (let i = 0; i < 6; i++) {
      T(D[i], 14, 46 + i * 26, '700 17px "Khand"', '#7a1f1a');
      for (let j = 0; j < 4; j++) {
        const k = (i * 5 + j * 3) % 6;
        g.fillStyle = ['#f0c8b8', '#c8dcc0', '#bcd4e4', '#e8dca8', '#d8c8e0', '#e4e0d4'][k];
        g.fillRect(34 + j * 58, 34 + i * 26, 55, 23);
        T(S[k], 38 + j * 58, 46 + i * 26, '600 14px "Khand"', '#2a2a30');
      }
    }
  });
  cell('env', (w, h, R) => {
    g.fillStyle = '#d2a63c';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 24; i++) {
      g.fillStyle = `rgba(90,60,10,${R.r(0.02, 0.07).toFixed(3)})`;
      g.fillRect(R() * w, 0, R.r(1, 5), h);
    }
    g.fillStyle = '#efe6cc';
    g.fillRect(28, 60, w - 56, 104);
    T('X-RAY  ·  DO NOT BEND', w / 2, 34, '700 21px "Khand"', '#5a2010', 'center');
    handLine(g, 'Mrs. S. Rathod', 44, 104, 24, '#23306a', RNG(8), { max: 180 });
    handLine(g, 'March, three years ago', 44, 142, 15, '#23306a', RNG(9), { max: 190 });
  });
  cell('tix', (w, h, R) => {
    g.clearRect(0, 0, w, h);
    const card = (x, y, a, b, r, c, fn) => {
      g.save();
      g.translate(x, y);
      g.rotate(r);
      g.fillStyle = 'rgba(20,14,8,.28)';
      g.fillRect(3, 4, a, b);
      g.fillStyle = c;
      g.fillRect(0, 0, a, b);
      fn(a, b);
      g.restore();
    };
    card(18, 16, 150, 92, -0.05, '#e6d8b4', (a, b) => {
      T('SEASON TICKET', a / 2, 20, '700 18px "Khand"', '#7a1f1a', 'center');
      T('MARINE LINES', a / 2, 44, '600 17px "Khand"', '#22304a', 'center');
      T('ANDHERI', a / 2, 64, '600 17px "Khand"', '#22304a', 'center');
      L(8, 78, a - 8, 78, 1);
      void b;
    });
    card(120, 122, 128, 66, 0.08, '#d8a0a0', a => {
      T('STALLS   ROW K   14', a / 2, 24, '700 16px "Khand"', '#3a1414', 'center');
      T('MATINEE', a / 2, 46, '600 15px "Khand"', '#3a1414', 'center');
    });
    card(14, 208, 196, 150, -0.02, '#f1ead8', (a, b) => {
      if (photoIn(g, FAMILY.sea, 8, 8, a - 16, b - 16)) return;
      const q = g.createLinearGradient(0, 0, 0, b);
      q.addColorStop(0, '#8fb4c8');
      q.addColorStop(0.52, '#d8c8a0');
      q.addColorStop(0.56, '#4a7a86');
      q.addColorStop(1, '#2f5a66');
      g.fillStyle = q;
      g.fillRect(8, 8, a - 16, b - 16);
    });
  });
  /* photographs */ for (let i = 0; i < 4; i++)
    cell('f' + i, (w, h, R) => {
      if (FAMILY.img[i]) {
        const im = FAMILY.img[i],
          k = Math.max(w / im.width, h / im.height);
        g.drawImage(im, (w - im.width * k) / 2, (h - im.height * k) / 2, im.width * k, im.height * k);
      } else {
        const s = cv(24, 18),
          q = s.getContext('2d'),
          A = [
            ['#c8b48a', '#8a6a48', '#3a4a4a'],
            ['#b8c0b0', '#a88a5a', '#5a3a2a'],
            ['#d8b878', '#c8783a', '#3a4a6a'],
            ['#a8b8b8', '#8a7a5a', '#4a4a3a'],
          ][i];
        for (let y = 0; y < 18; y++)
          for (let x = 0; x < 24; x++) {
            q.fillStyle = A[y < 7 ? 0 : y < 12 ? 1 : 2];
            q.globalAlpha = R.r(0.55, 1);
            q.fillRect(x, y, 1, 1);
          }
        g.imageSmoothingEnabled = true;
        g.imageSmoothingQuality = 'high';
        g.drawImage(s, 0, 0, w, h);
      }
      g.fillStyle = 'rgba(214,160,86,.20)';
      g.fillRect(0, 0, w, h);
      const v = g.createRadialGradient(w / 2, h / 2, h * 0.2, w / 2, h / 2, h * 0.8);
      v.addColorStop(0, 'rgba(60,30,10,0)');
      v.addColorStop(1, 'rgba(60,30,10,.38)');
      g.fillStyle = v;
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#efe6cf';
      g.lineWidth = 14;
      g.strokeRect(0, 0, w, h);
    });
}
function flatPapers(f, r) {
  const g = f.g,
    F = FLT,
    W = F.w / 2,
    D = F.d,
    pap = (c, ro = 0.62) => {
      g.lay = 64 + c.l;
      g.col = [0, 0, 0];
      g.ro = ro;
      g.me = g.em = 0;
      g.us = 1;
      g.fl = 0;
      g.cl = c;
    },
    of = k => rpCell(FPL, ...FPC[k]),
    up = (c, x, y, w, h, z = 0.004, curl = 0, ro) => {
      pap(c, ro);
      g.face(
        [x - w / 2, y - h / 2, z + curl],
        [x + w / 2, y - h / 2, z + curl * 0.4],
        [x + w / 2, y + h / 2, z],
        [x - w / 2, y + h / 2, z],
      );
    };
  f.fr(0.72, 0, -0.98, PI / 2);
  {
    const Q = r.board;
    if (Q) {
      pap(of('draw'), 0.8);
      g.face(Q(0.165, 0.13, 0.0025), Q(0.835, 0.13, 0.0025), Q(0.835, 0.85, 0.0025), Q(0.165, 0.85, 0.0025));
    }
  }
  f.done();
  FLPIC.main.forEach(([z, y, w, h], i) => {
    f.fr(F.xa + 0.05, 0, z, PI / 2);
    up(of('f' + i), 0, y, w, h, 0.006, 0, 0.2);
    f.done();
  });
  {
    const [x, y, w, h] = FLPIC.baba;
    f.fr(x, 0, F.zb + 0.06, 0);
    up(rpOf('photo'), 0, y, w, h, 0.006, 0, 0.2);
    f.done();
  }
  f.fr(W, 0, -2.78, -PI / 2);
  up(of('cal'), 0, 1.74, 0.3, 0.43, 0.004, 0.025);
  f.done();
  f.fr(F.xa + 0.05, 0, -1.13, PI / 2);
  up(of('tt'), 0.08, 1.6, 0.25, 0.185, 0.004, 0.01);
  f.done();
  f.fr(-W, 0, -2.92, PI / 2);
  up(of('tix'), 0, 1.18, 0.27, 0.39, 0.004);
  f.done();
  {
    const [x, y, z, t] = r.page || [0, 0, 0, 0];
    f.fr(x, y, z, 0);
    g.push();
    g.mtx(new M4().makeRotationX(t));
    up(of('rec'), 0, 0.14, 0.19, 0.253, 0.002, 0, 0.85);
    g.mtx(null);
    g.pop();
    f.done();
  }
  f.fr(-1.28 + 0.31, 1.9795, F.zb + 0.3, 0);
  pap(of('env'), 0.9);
  g.face([-0.2, 0, 0.17], [0.2, 0, 0.17], [0.2, 0, -0.17], [-0.2, 0, -0.17]);
  f.done();
  void D;
}
/* ==== game ==== */
/* ---------- where he stands for each thing, in the measures of the house [u, v, the way he looks, how near is near enough, 1 = first floor]. Same list, same prompts, same way for a story to take a thing over as in the garage: RATHOD.use.<name> ---------- */
{
  const R = (x, z, yaw, near) => [x + FLT.u, z, yaw, near, 1];
  Object.assign(RSPOT, {
    gallery: [1.9, 0.58, 0, undefined, 1],
    terrace: [3.0, -2.0, 0, undefined, 2],
    hall: R(-0.73, -0.8, PI),
    stove: R(0.62, -6.24, PI, 0.95),
    kitchen: R(1.5, -5.15, PI),
    wash: R(-3.02, -5.5, PI, 0.85),
    water: R(0.3, -3.48, PI, 0.55),
    shrine: R(2.68, -3.72, PI, 0.6),
    drawing: R(1.3, -1.9, -0.55, 0.55),
    baba: R(2.72, -1.78, -0.36, 0.62),
    table: R(1.44, -2.62, PI / 2, 0.72),
    cot: R(-2.46, -2.7, -PI / 2, 0.95),
    trunk: R(-2.72, -1.4, -PI / 2, 0.6),
    mirror: R(-2.2, -3.18, PI, 0.55),
    light: R(-0.02, -0.82, 0, 0.55),
    hislight: R(-1.72, -2.84, PI / 2, 0.5),
    fan: R(2.0, -3.84, 2.55, 0.42),
    radio2: R(-0.52, -2.07, -PI / 2, 0.72),
    film: R(-0.84, -3.4, PI, 0.55),
    sew: R(2.42, -1.72, 0.9, 0.4),
    bedseat: R(2.86, -1.86, PI / 2),
    rail: [1.9, 0.58, 0, 0.8, 1],
    roofs: [3.0, -0.55, 0, 1.1, 2],
  });
}
const FLG = {
  r: null,
  p: null,
  tex: null,
  sol: [],
  sets: {},
  glow: [],
  his: 0,
  kit: 0,
  dark: null,
  mat: null,
  mt: 0,
  said: {},
  desk: 0,
  out: 0,
  NV: 62000,
};
const flAt = (x, z) => rtW(x + FLT.u, z),
  flOpen = () => RATHOD.st.flat !== 0;
homeInside.chawl = (u, v, y) => {
  const q = y - CURB - RTH.y1;
  if (q < -1 || q > 2.9) return null;
  if (v >= -0.04) return v < RTH.gal + 0.15 && u > -5.9 && u < RTH.u1 + 0.1 ? 'gallery' : null;
  return u > -3.42 && u < 4.55 && v > -7.3 ? 'room' : null;
};
homeFloor.chawl = (u, v, y) => {
  const q = y - CURB - RTH.y1;
  return q > -1.2 && q < 2.6 && u > -3.4 && u < 4.55 && v < -0.02 && v > -7.3 ? HOMEL[0].y0 : null;
};
HUSE.chawl = [guestDoor(-0.73, -0.3)];
/* the home as 18t wants it */
function familySetup(h) {
  const r = (FLG.r = familySpec()),
    T = RTH;
  Object.assign(h, {
    k: 'chawl',
    x: T.x,
    z: T.z,
    c: T.c,
    s: T.s,
    yaw: T.yaw,
    u0: FLT.u,
    y0: r.y,
    gy: CURB + T.y1,
    box: 60,
    rooms: [r],
    rm: r,
    hs: new Set(),
    main: 0,
    low: [],
    high: [],
    r2: 130,
    front: { visible: true },
    plug: T.m.plugup || { visible: true },
    door: rtW(-4.08, -7.95),
    dry: [2.3, 1.45, 6.1, 9, CURB + T.y2 - 0.1],
    level: y => (y > CURB + T.y1 - 1.2 ? 1 : 0),
    covers: () => false,
    light: flLamps,
    leaf: flDoor,
    onReady: flReady,
    onShut: () => {
      if (FLG.p) FLG.p.slot.m.visible = false;
      FLG.mat = null;
      r.dx = undefined;
    },
    more: flMore,
  });
  if (MAT.room && MAT.room.uniforms) {
    r.mat = homeMat(r.rc, r.gal, FLOWN);
    const s = ownSlot(FLG.NV);
    if (s) {
      s.m.material = r.mat;
      s.m.userData.lm = 'family flat';
      r.mk = () => {
        s.b.reset();
        return s;
      };
    }
  }
}
/* furniture stands in the way of people upstairs, and of nobody below */
function flReady(h) {
  const r = h.rm,
    sg = JSON.stringify(r.solids);
  for (const i of FLG.sol) SOLID.h[i] = -9;
  FLG.sol = FLG.sets[sg] =
    FLG.sets[sg] ||
    r.solids.map(q => {
      const [x, z] = flAt((q[0] + q[2]) / 2, (q[1] + q[3]) / 2);
      return bodySolid(x, z, (q[2] - q[0]) / 2, (q[3] - q[1]) / 2, RTH.yaw, h.y0 + q[4], h.y0 - 0.3);
    });
  FLG.sol.forEach((i, k) => {
    SOLID.h[i] = h.y0 + r.solids[k][4];
  });
  FLG.mat = null;
  FLG.glow = [];
  r.dx = undefined;
}
/* its papers: a mesh of their own, one more layer of the workshop's sheet */
function* flMore(h) {
  const r = h.rm;
  if (!r.mk || typeof renderer === 'undefined' || !GT.tex) return;
  rpMake();
  if (!RPT.tex) return;
  FLG.p = yield* paperMesh(FLG.p, r, 5200, 'family papers', f => flatPapers(f, r));
  if (FLG.tex === RPT.tex) return;
  yield* rpFonts();
  if (!RPT.tex) return;
  rpSend(FPL, fpPaint);
  FLG.tex = RPT.tex;
}
HOOK.load.push(() => {
  rPrints()
    .then(J => {
      const hang = (q, put) => {
        if (!q) return;
        const im = new Image();
        im.onload = () => {
          put(im);
          FLG.tex = null;
          if (RPT.tex && HOMEL[0].open) {
            rpSend(FPL, fpPaint);
            FLG.tex = RPT.tex;
          }
        };
        im.src = q;
      };
      (J.fam || []).slice(0, 4).forEach((q, i) =>
        hang(q, im => {
          FAMILY.img[i] = im;
        }),
      );
      hang(J.sea, im => {
        FAMILY.sea = im;
      });
    })
    .catch(e => console.warn('family: pictures', e.message));
});
/* three lamps: the tube goes with the switch by the door, the bulb in the kitchen with whoever cooks, the one over his bed with his own switch. By day the light well does what it can */
function flLamps(h, r, U, dt, k) {
  const H = HOME,
    F = U.uFl.value,
    C = U.uFc.value,
    dark = homeLit(),
    cook = FPEO[0].now && FPEO[0].now.k === 'stove';
  if (FLG.dark !== null && FLG.dark !== dark && !H.nap) {
    H.lamp = dark && DAY.h < 23.2 && DAY.h > 5.5 ? 1 : 0;
    H.dark = 0;
  }
  FLG.dark = dark;
  if (dark && H.lamp && (DAY.h > 23.3 || DAY.h < 5.5) && H.at !== 'room') H.lamp = 0;
  FLG.kit = damp(
    FLG.kit,
    cook ||
      H.gas /* the light well alone is not enough to cook by */ ||
      ((dark || WX.rain > 0.4) && ((H.at === 'room' && H.v < -4.3) || (DAY.h > 18 && DAY.h < 22)))
      ? 1
      : 0,
    9,
    dt,
  );
  FLG.hk = damp(FLG.hk || 0, FLG.his, 14, dt);
  FLG.desk = damp(FLG.desk, dark && FPEO[1].now && FPEO[1].now.k === 'draw' && FPEO[1].p ? 1 : 0, 9, dt);
  U.uLk.value[0].setRGB(0.93 * k, k, 1.05 * k);
  U.uLk.value[1].setRGB(FLG.kit, 0.78 * FLG.kit, 0.5 * FLG.kit);
  U.uL3.value.setRGB(FLG.hk, 0.8 * FLG.hk, 0.53 * FLG.hk);
  [k > 0.5, FLG.kit > 0.5, FLG.hk > 0.5].forEach((on, i) => {
    if (FLG.glow[i] === on) return;
    FLG.glow[i] = on;
    homeMove(r, 'glow' + i, on ? (x, y, z) => [x, y, z] : (x, y, z) => [x, y - 90, z]);
  });
  const o = RM.u.uOut.value;
  F[2].set(1.9, 1.62, -6.95, 0.4);
  C[2].setRGB(o.r, o.g, o.b);
  F[3].set(0.53, 1.8, -0.66, 0.085 * FLG.desk);
  C[3].setRGB(1, 0.76, 0.44);
  const x = H.u - FLT.u;
  r.lampK = H.at !== 'room' ? k : H.v < FLT.zb ? FLG.kit : x < FLT.xa ? FLG.hk : k;
  if (H.at === 'room') FLG.out = 0;
  else if ((FLG.out += dt) > 50) FLG.his = 0;
}
/* the two leaves open for him and fall shut behind him. While a story keeps the door shut (RATHOD.set({ flat: 0 })) it stays shut and one knocks */
function flDoor(h, r, U, dt) {
  const H = HOME,
    c = (FLT.dm[0] + FLT.dm[1]) / 2,
    dx = H.u - FLT.u - c,
    dv = H.v + 0.15,
    want =
      FLG.hold !== undefined
        ? FLG.hold
        : (flOpen() && !H.nap && H.at && dx * dx + dv * dv < 1.7) ||
            FPEO.some(q => {
              if (!q.path || !q.p) return false;
              const [a, b] = rtL(q.p.x, q.p.z);
              return hyp(a - FLT.u - c, b + 0.15) < 1.25 && q.p.y > 4;
            })
          ? 1
          : 0;
  r.dr = r.dr ?? 0;
  if (r.dr !== want) {
    if ((want && r.dr === 0) || (!want && r.dr === 1)) SND.door();
    r.dr = want ? Math.min(1, r.dr + dt * 2.6) : Math.max(0, r.dr - dt * 1.7);
  }
  if (RTH.sol.fdoor !== undefined) SOLID.h[RTH.sol.fdoor] = r.dr > 0.35 ? -9 : CURB + RTH.y1 + 2.2;
  const a = smooth(0, 1, r.dr) * 1.5;
  if (a === r.dx) return;
  r.dx = a;
  const hz = -0.14,
    C = Math.cos(a),
    S = Math.sin(a),
    l = FLT.dm[0] + 0.006,
    q = FLT.dm[1] - 0.006;
  homeMove(r, 'door', (x, y, z) =>
    x < c
      ? [l + (x - l) * C + (z - hz) * S, y, hz - (x - l) * S + (z - hz) * C]
      : [q + (x - q) * C - (z - hz) * S, y, hz + (x - q) * S + (z - hz) * C],
  );
  if (U && U.uRc) {
    const w = ((q - l) / 2) * (1 - C) + 0.001;
    U.uRc.value[0].x = a < 0.04 ? 9 : c - w;
    U.uRc.value[0].z = c + w;
  }
}
/* ---------- mother and sister. Who is at home, and where, follows the clock. [x, z, the way they look, what they do, how high the seat] ---------- */
if (typeof POSES !== 'undefined' && typeof mkMove === 'function') {
  /* at the drawing board: the left hand holds the paper, the right one draws a line, slowly, and goes back */ const D = mkMove(
    [[0, { bd: 0.2, hp: 0.22, hk: 0.3, L: [0.24, 1.18, 0.4], R: [-0.12, 1.16, 0.44], gl: 0.15, gr: 0.8 }]],
    { base: Object.assign({}, FREE, legsOff, { Lp: [0.8, -0.7, -0.3], Rp: [-0.8, -0.7, -0.3] }) },
  );
  POSES.draw = {
    feet: 2,
    bl: 0.3,
    rel: 0.3,
    clip: 'idle1',
    v(c, b, V) {
      moveAt(D, 0, V);
      const t = c.t * 0.55,
        k = t - Math.floor(t),
        e = k < 0.7 ? k / 0.7 : 1 - (k - 0.7) / 0.3;
      V[PN.R] += lerp(-0.16, 0.14, e * e * (3 - 2 * e));
      V[PN.R + 1] += (k < 0.7 ? 0 : 0.03 * Math.sin(((k - 0.7) / 0.3) * PI)) + 0.05 * Math.sin(Math.floor(t) * 2.3);
    },
  };
}
const FAMSPOT = {
  shrine: [2.62, -3.7, PI, 'idle', 0, 'k1'],
  stove: [0.62, -6.26, PI, 'stir', 0, 'sk'],
  sew: [3.06, -0.88, PI / 2, 'sit', 0.44, 'b'],
  bed: [3.16, -1.98, -PI / 2, 'sit', 0.47, 'b'],
  rail: [3.35, 0.6, 0, 'idle', 0, 'r'],
  sleepS: [3.47, -1.72, 0, 'lie', 0.6, 'b'],
  draw: [1.2, -1.02, -PI / 2, 'draw', 0, 'mid'],
  eatK: [1.84, -2.86, PI / 2 - 0.1, 'sit', 0.448, 'e'],
  railK: [1.55, 0.62, 0.25, 'idle', 0, 'r'],
  sleepK: [-0.33, -1.12, 0, 'lie', 0.16, 'hall'],
  help: [1.52, -6.28, PI, 'stir', 0, 'k2'],
  away: [-4.68, -7.4, PI, 'idle', 0, 'st0'],
};
/* the ways through the flat, round the furniture, out to the gallery and down the stairs */
const FLN = {
    st0: [-4.68, -7.4],
    st1: [-4.68, 0.42],
    out: [-0.73, 0.48],
    in: [-0.73, -0.78],
    hall: [0.1, -2.0],
    mid: [1.26, -1.95],
    k1: [1.47, -3.72],
    k2: [1.47, -5.0],
    sk: [0.95, -5.7],
    c: [2.4, -1.72],
    b: [2.9, -1.64],
    e: [1.42, -2.9],
    r: [2.4, 0.52],
  },
  FLE = 'st0-st1 st1-out out-in out-r in-hall hall-mid hall-k1 mid-k1 mid-e e-k1 mid-c c-b k1-k2 k2-sk'.split(' ').map(q => q.split('-'));
function flWay(a, b) {
  const D = { [a]: 0 },
    P = {},
    Q = [a];
  while (Q.length) {
    Q.sort((p, q) => D[p] - D[q]);
    const n = Q.shift();
    if (n === b) break;
    for (const [x, y] of FLE) {
      const m = x === n ? y : y === n ? x : null;
      if (!m) continue;
      const d = D[n] + hyp(FLN[n][0] - FLN[m][0], FLN[n][1] - FLN[m][1]);
      if (!(D[m] <= d)) {
        D[m] = d;
        P[m] = n;
        if (!Q.includes(m)) Q.push(m);
      }
    }
  }
  const L = [];
  for (let n = b; n; n = P[n]) L.unshift(FLN[n]);
  return L;
}
const FPEO = [
  {
    id: 'savita',
    n: 'Aai',
    sd: 201,
    day: [
      [5.8, 'shrine'],
      [6.6, 'stove'],
      [9.6, 'sew'],
      [11.4, 'stove'],
      [13.9, 'bed'],
      [15.4, 'sew'],
      [16.9, 'rail'],
      [18.1, 'shrine'],
      [18.6, 'stove'],
      [20.0, 'bed'],
      [22.6, 'sleepS'],
    ],
    o: () => ({
      ty: HUM.by.saree ? 'saree' : 'kurti',
      k: 'f',
      skin: srgb('#8f5b3b'),
      shirt: srgb('#e9e4d8'),
      tunic: srgb('#e9e4d8'),
      pant: srgb('#8b95a8'),
      size: 0.92,
      age: 0.7,
      fat: 0.2,
      g: HUM.by.saree
        ? [
            ['saree_skirt', srgb('#ece7da'), srgb('#7d879c'), 'check'],
            ['saree_pallu', srgb('#ece7da'), srgb('#7d879c'), 'check'],
          ]
        : [],
    }),
  },
  {
    id: 'kavya',
    n: 'Kavya',
    sd: 203,
    day: [
      [6.6, 'draw'],
      [8.1, 'eatK'],
      [8.8, null],
      [15.7, 'help'],
      [16.4, 'draw'],
      [19.3, 'railK'],
      [20.0, 'eatK'],
      [20.8, 'draw'],
      [23.4, 'sleepK'],
    ],
    o: () => ({
      ty: HUM.by.kurti ? 'kurti' : 'jacket',
      k: 'f',
      skin: srgb('#9c6845'),
      shirt: srgb('#cf8a26'),
      tunic: srgb('#cf8a26'),
      pant: srgb('#35455f'),
      size: 0.95,
      fat: -0.25,
      g: [],
    }),
  },
];
const flWhen = q => {
  let k = q.day[q.day.length - 1][1];
  for (const [h, p] of q.day) if (DAY.h >= h) k = p;
  if (WX.rain > 0.5 && (k === 'rail' || k === 'railK')) k = q.id === 'savita' ? 'sew' : 'draw';
  return k;
};
const flIn = k => k && FAMSPOT[k][3] === 'lie';
function flBrain(p, dt) {
  const q = p.fam,
    w = q.now,
    S = w && FAMSPOT[w.k];
  if (p.st === 'down') {
    pedAI(p, dt);
    return;
  }
  if (!S) return;
  /* on the way from one place to the next */ if (q.path) {
    const T = q.path[0];
    if (T) {
      const [a, b] = flAt(T[0], T[1]),
        dx = a - p.x,
        dz = b - p.z,
        l = hyp(dx, dz),
        v = q.id === 'savita' ? 0.82 : 1.15,
        ahead = !PL.on && Math.abs(PL.y - p.y) < 1.4 && hyp(PL.x - p.x, PL.z - p.z) < 0.75 && (PL.x - p.x) * dx + (PL.z - p.z) * dz > 0;
      p.fixed = 0;
      p.rootQ = null;
      p.onWalk = true;
      if (ahead && (q.wait = (q.wait || 0) + dt) < 3.5) {
        p.st = 'idle';
        p.sp = 0;
        return;
      }
      if (!ahead) q.wait = 0;
      if (l < 0.07) {
        q.path.shift();
        return;
      }
      const m = Math.min(l, v * dt);
      p.x += (dx / l) * m;
      p.z += (dz / l) * m;
      p.y = damp(p.y, groundAt(p.x, p.z, p.y + 0.35), 16, dt);
      p.yaw = dampA(p.yaw, Math.atan2(dx, dz), 7, dt);
      p.sp = v;
      p.st = 'walk';
      return;
    }
    q.path = null;
    q.now = q.goal;
    q.goal = null;
    p.sp = 0;
    if (q.now && q.now.k === 'away') {
      p.gone = true;
      p.keep = p.hold = false;
      q.p = null;
      q.now = null;
    }
    return;
  }
  const [x, z] = flAt(S[0], S[1]),
    d = hyp(PL.x - p.x, PL.z - p.z),
    up = Math.abs(PL.y - p.y) < 1.6,
    see = up && d < 2.6 && S[3] !== 'lie',
    sit = S[3] === 'sit',
    y = CURB + RTH.y1 + (S[1] > 0 ? 0 : 0.012);
  p.x = x;
  p.z = z;
  p.sp = 0;
  p.onWalk = true;
  p.fixed = 1;
  p.y = y + (sit ? S[4] - 0.46 : S[3] === 'lie' ? S[4] : 0);
  p.tm = Math.max(0, (p.tm || 0) - dt);
  /* one looks up when he comes in, then goes on with what one is doing */ q.sees = see ? (q.sees || 0) + dt : 0;
  const face = !sit && S[3] !== 'lie' && (p.tm > 0 || (see && q.sees < 2.2)),
    a = face ? Math.atan2(PL.x - x, PL.z - z) : RTH.yaw + S[2];
  p.yaw = dampA(p.yaw, a, 4, dt);
  p.st = S[3] === 'lie' ? poseOr('lie', 'sit') : sit ? 'sit' : face ? (p.tm > 0 ? 'talk' : 'idle') : poseOr(S[3], 'idle');
  if (S[3] === 'lie') {
    if (!p.rootQ)
      p.rootQ = new THREE.Quaternion()
        .setFromAxisAngle(_v1.set(0, 1, 0), RTH.yaw + S[2])
        .multiply(new THREE.Quaternion().setFromAxisAngle(_v1.set(1, 0, 0), -PI / 2));
  } else p.rootQ = null;
}
/* is somebody behind the camera? A thing in the hand, a bag on the back: put on or off */
const flBehind = p => {
    const dx = p.x - camera.position.x,
      dz = p.z - camera.position.z;
    camera.getWorldDirection(_v1);
    return dx * _v1.x + dz * _v1.z < 0.1 * hyp(dx, dz);
  },
  flThing = (p, n, on) => {
    const g = p.o.g || [];
    if (on !== g.some(q => q[0] === n)) p.o.g = on ? [...g, [n, null, null, 0, true]] : g.filter(q => q[0] !== n);
  };
/* the clock says where each of them is. Seen, they walk there; unseen, they are there already */
function flPeople() {
  const near = RATHOD.near,
    h = HOMEL[0],
    unseen = HOME.nap || GAME.fade || (HOME.at === null && (near > 14 || PL.y < 3.2));
  for (const q of FPEO) {
    let p = q.p;
    if (p && (p.gone || !PEDS.includes(p))) p = q.p = null;
    const k =
        q.off || RATHOD.st.farewell /* they are down in the yard */ || (RATHOD.st.away && RATHOD.st.away[q.id]) ? null : q.at || flWhen(q),
      here = near < 62 && h.open;
    if (p && !here && near > 78) {
      p.gone = true;
      p.keep = p.hold = false;
      q.p = q.path = q.goal = null;
      q.now = null;
      continue;
    }
    if (p && !q.now && !q.path) q.now = { k: k || 'away' };
    if (p) {
      const cur = q.path ? q.goal && q.goal.k : q.now && q.now.k,
        to = k || 'away';
      flThing(p, 'ladle', !q.path && cur === 'stove');
      if (!q.path && (unseen || flBehind(p))) flThing(p, 'pack', false);
      if (cur === to) {
        if (q.path && unseen) q.path = [];
        continue;
      }
      if (unseen) {
        q.path = q.goal = null;
        p.rootQ = null;
        p.tm = 0;
        if (!k) {
          p.gone = true;
          p.keep = p.hold = false;
          q.p = null;
          q.now = null;
        } else q.now = { k };
        continue;
      }
      if (q.path) continue;
      if (flIn(k) || (q.now && flIn(q.now.k))) {
        /* to bed and out of it: the moment he looks elsewhere */ if (k && flBehind(p)) {
          p.rootQ = null;
          q.now = { k };
        }
        continue;
      }
      const S = FAMSPOT[to];
      q.path = flWay(FAMSPOT[q.now.k][5], S[5]);
      if (to !== 'away') q.path.push([S[0], S[1]]);
      q.goal = { k: to };
      q.wait = 0;
      continue;
    }
    if (!k || !here) continue;
    const come = !unseen && HOME.at && q.was,
      S = FAMSPOT[come ? 'away' : k],
      [x, z] = flAt(S[0], S[1]),
      made = typeof CAST !== 'undefined' && CAST.make && CAST[q.id],
      e = made ? CAST.make(q.id, x, z, RTH.yaw + S[2]) : newPerson(RNG(q.sd), 0, x, CURB, z, RTH.yaw + S[2]);
    if (!made) e.o = q.o();
    e.o.hold = e.o.umb = e.o.bag = e.o.prop = null;
    if (e.o.g && !come) e.o.g = e.o.g.filter(g => g[0] !== 'pack');
    e.o.phone = 0;
    e.mode = 'keep';
    e.keep = e.hold = true;
    e.hp = 90;
    e.y = come ? CURB : CURB + RTH.y1;
    e.fam = q;
    e.brain = flBrain;
    e.name = q.n;
    e.who = q.id;
    e.fixed = 1;
    PEDS.push(e);
    q.p = e;
    q.was = 1;
    q.now = { k: come ? 'away' : k };
    q.path = q.goal = null;
    if (come) {
      const T = FAMSPOT[k];
      q.path = flWay('st0', T[5]);
      q.path.push([T[0], T[1]]);
      q.goal = { k };
    }
  }
  const night = FPEO[1].now && FPEO[1].now.k === 'sleepK' && FPEO[1].p ? 1 : 0;
  if (h.open && FLG.mat !== night) {
    FLG.mat = night;
    homeMove(h.rm, 'mat', night ? (x, y, z) => [x, y, z] : (x, y, z) => [x, y - 90, z]);
  }
}
/* a story puts one of them somewhere, or takes one away for a while: RATHOD.family('savita', 'stove'), RATHOD.family('kavya', null), RATHOD.family('kavya') gives her back to the clock */
RATHOD.family = (id, place) => {
  const q = FPEO.find(a => a.id === id);
  if (!q) return null;
  q.off = place === null;
  q.at = place && FAMSPOT[place] ? place : undefined;
  if (q.at) q.was = 0;
  /* put there at once, not coming up the stairs */ const k = q.off ? null : q.at || flWhen(q);
  q.now = k ? { k } : null;
  q.path = q.goal = null;
  if (q.p) {
    q.p.rootQ = null;
    if (!k) {
      q.p.gone = true;
      q.p = null;
    }
  }
  flPeople();
  return q.p;
};
const FSAY = {
  savita: [
    'You are thin. Sit.',
    'He always came up at one. At one I still put out his plate.',
    'The notice has four pages. The milk bill has one. I read the milk bill first.',
    'Do not mend the fan. It is the only one here that complains out loud.',
    'Turn the flame down and talk to me.',
    'Your sister works too late. You work too late. Only the fan rests.',
    'He wrote everything down, your father. Everything except what he was afraid of.',
  ],
  kavya: [
    'Do not touch the scale. Five years, and you still touch everything.',
    'Thirty-six metres, three supports. The professor says two. The professor does not use the bridge.',
    'I pay my own fees. Remember that before you offer.',
    'Aai talks to his chair when she thinks I am asleep.',
    'Rani sounds better. Or I have stopped listening. With brothers it is the same thing.',
    'Hold the end of this. No, the other end. How did you ever mend a car?',
  ],
};
function flSay(id) {
  const q = FPEO.find(a => a.id === id),
    p = q && q.p;
  if (!p) return;
  let t = null,
    mood = 'friendly';
  if (id === 'savita') {
    if (PL.hp < 45) {
      t = 'Whose blood is that? And do not say nobody’s.';
      mood = 'worry';
    } else if ((LIFE.food ?? 80) < 30) t = 'I can hear your stomach from here. There is dal.';
    else if (DAY.h < 8 && !(FLG.said.tea === HOME.day)) {
      FLG.said.tea = HOME.day;
      t = 'Tea is in the pan. Strain it, do not look at it.';
    } else if (RATHOD.st.power === 0 && !FLG.said.dark) {
      FLG.said.dark = 1;
      t = 'It is dark below. In thirty years I have never seen it dark below.';
    }
  }
  if (!t) {
    const L = FSAY[id],
      i = (FLG.said[id] = ((FLG.said[id] ?? Math.floor(rng() * L.length)) + 1) % L.length);
    t = L[i];
  }
  p.tm = 3.4;
  talkFace(p, t, 3.4, mood);
  UI.say(q.n, t, 3.8);
}
const famAct = () => {
  if (PL.on || PANEL.on || UI.talking || HOME.nap || HOME.job || LIFE.pose || (GAME.active && GAME.active.run && !HOME.at)) return null;
  let b = null,
    bd = 1.7;
  for (const q of FPEO) {
    const p = q.p;
    if (!p || q.guest || p.st === 'down' || (q.now && flIn(q.now.k)) || Math.abs(p.y - PL.y) > 1.3) continue;
    const d = hyp(p.x - PL.x, p.z - PL.z),
      f = ((p.x - PL.x) * Math.sin(PL.yaw) + (p.z - PL.z) * Math.cos(PL.yaw)) / (d || 1);
    if (d < bd && f > 0.35) {
      bd = d;
      b = q;
    }
  }
  if (!b) return null;
  const U = RATHOD.use[b.id],
    Q = typeof U === 'function' ? U() : U;
  return Q && Q.txt ? { txt: Q.txt, fn: () => Q.fn() } : { txt: 'Talk to ' + b.n, fn: () => flSay(b.id) };
};
famAct.first = true;
HOOK.act.unshift(famAct); /* a person before the thing she stands at */
/* ---------- what E does ---------- */
const flFree = () => HOME.near === HOMEL[0] && HOME.at === 'room' && !HOME.job && !HOME.nap && !LIFE.pose,
  flGo =
    (txt, fn, on = 1) =>
    () =>
      on && (typeof on !== 'function' || on()) && flFree()
        ? {
            txt,
            fn: () => {
              if (LIFE.eat) eatEnd(LIFE.eat, true);
              fn(HOMEL[0]);
            },
          }
        : null,
  flHands = (x, z, mid) => homeDo('touch', 0.8, [x, z], mid, 0.36),
  flMeal = () => HOME.ate !== HOME.day && ((DAY.h > 12.4 && DAY.h < 14.2) || (DAY.h > 19.8 && DAY.h < 21.6)) && !!FPEO[0].p;
Object.assign(RACT, {
  door: () =>
    flOpen()
      ? null
      : {
          txt: 'Knock',
          fn: () => {
            SND.thud(0.3);
            setTimeout(() => SND.thud(0.3), 240);
            if (DAY.h > 6 && DAY.h < 22.5)
              UI.say(
                'Aai',
                pickL([
                  'Wash your hands first. I can smell the garage through the door.',
                  'It is open for whoever has eaten. For you too, after that.',
                  'Later, beta. The floor is wet.',
                ]),
                3.4,
              );
            else UI.toast('Everybody is asleep');
          },
        },
  stove: flGo('The stove', h => stovePanel(h)),
  wash: flGo('The washing corner', h => washPanel(h)),
  cot: flGo('His old bed', h => cotPanel(h)),
  trunk: flGo('The trunk', h => homeBox(h)),
  mirror: flGo('Change clothes', h => homeMirror(h)),
  water: flGo('A glass of water', h => {
    homeDo(
      'touch',
      0.9,
      [0.3, -4.1],
      () => {
        eatNow('water');
        feed(4, 40);
      },
      0.4,
    );
    void h;
  }),
  table: () =>
    !flFree()
      ? null
      : flMeal()
        ? {
            txt: 'Eat with them',
            fn: () => {
              const h = HOMEL[0];
              HOME.ate = HOME.day;
              HSIT.table(h);
              eatNow('thali');
              feed(100, 100);
              LIFE.food = 100;
              saveSoon();
              const L = [
                ['Aai', 'Three plates again. I counted, and then I counted again.'],
                ['Aai', 'Eat slowly. Nobody is chasing you in here.'],
                ['Aai', 'He liked the burnt one. Take the burnt one.'],
              ];
              setTimeout(() => {
                if (HOME.seat) UI.say(...L[HOME.day % 3], 3.8);
              }, 1600);
            },
          }
        : { txt: 'The table', fn: () => tablePanel(HOMEL[0]) },
  light: () =>
    flFree()
      ? {
          txt: HOME.lamp ? 'Light off' : 'Light on',
          fn: () =>
            flHands(-0.02, -0.22, () => {
              HOME.lamp = HOME.lamp ? 0 : 1;
              HOME.dark = HOME.lamp ? 0 : 1;
              SND.ui(1);
            }),
        }
      : null,
  hislight: () =>
    flFree()
      ? {
          txt: FLG.his ? 'Light off' : 'Light on',
          fn: () =>
            flHands(FLT.xa, -2.83, () => {
              FLG.his = FLG.his ? 0 : 1;
              SND.ui(1);
            }),
        }
      : null,
  fan: () =>
    flFree()
      ? {
          txt: HOME.fan ? 'Stop the fan' : 'Start the fan',
          fn: () =>
            flHands(2.28, FLT.zb, () => {
              HOME.fan = HOME.fan ? 0 : 1;
              SND.ui(1);
            }),
        }
      : null,
  shrine: () =>
    flFree() && !HOME.diya
      ? {
          txt: 'Light the small lamp',
          fn: () =>
            homeDo(
              'touch',
              1.0,
              [2.72, -4.07],
              () => {
                HOME.diya = 1;
                HOME.dh = DAY.h;
                PL.st = 100;
                SND.clank && SND.clank(0.05);
                if (HOME.bell !== HOME.day) {
                  HOME.bell = HOME.day;
                  UI.toast('A small flame. The room stands a little straighter');
                }
              },
              0.5,
            ),
        }
      : null,
  radio2: () =>
    !flFree()
      ? null
      : HOMEL[0].rm.tv
        ? {
            txt: HOME.tv ? 'Television off' : 'Television on',
            fn: () =>
              flHands(-1.1, -2.07, () => {
                HOME.tv = HOME.tv ? 0 : 1;
                HOME.news = 1.2;
                SND.ui(1);
              }),
          }
        : {
            txt: HOME.rad ? 'Radio: next station' : 'Radio',
            fn: () =>
              flHands(-1.1, -2.07, () => {
                const n = SND.radio();
                HOME.rad = SND.radioOn && !SND.radioOn() ? 0 : 1;
                if (n) UI.toast(String(n));
              }),
          },
  baba: () =>
    flFree()
      ? {
          txt: 'His chair',
          fn: () =>
            rOnce('chair', 'Nobody has moved the newspaper. It is from the day.', 'I know how it creaks. I do not need to hear it.'),
        }
      : null,
  drawing: () =>
    flFree()
      ? {
          txt: 'Her drawing board',
          fn: () => {
            const h = HOMEL[0],
              v = (HOME.view = { p: homePt(h, 1.42, 1.62, -0.98), l: homePt(h, 0.7, 1.1, -0.98), f: 46 });
            LIFE.pose = { st: 'idle', p: [PL.x, PL.y, PL.z, PL.yaw] };
            HOME.seat = null;
            rOnce(
              'board',
              FPEO[1].p ? 'It holds. I mean the bridge.' : 'A bridge for people who walk. Of course.',
              'Sheet four. She writes smaller than he did.',
            );
            HOME.job = {
              t: 0,
              step(j) {
                if ((j.t > 0.5 && Math.abs(IN.mx) + Math.abs(IN.my) > 0.35) || HOME.view !== v || PANEL.on || j.t > 14) {
                  HOME.job = null;
                  if (HOME.view === v) HOME.view = null;
                  LIFE.pose = null;
                  CAM.snap = true;
                }
              },
            };
          },
        }
      : null,
  rail: () => (HOME.at === 'gallery' ? flLook('Lean on the rail', [1.9, 6.05, 0.75], [-2.5, 2.2, 12], 62) : null),
  roofs: () => flLook('Look over the roofs', [3.0, 9.35, -0.5], [-16, 6.4, 60], 58),
});
/* a look over the street or the roofs: any step ends it */
function flLook(txt, p, l, f) {
  return HOME.job || HOME.view || LIFE.pose || PANEL.on
    ? null
    : {
        txt,
        fn: () => {
          const v = (HOME.view = { p: rP(...p), l: rP(...l), f, free: 1 });
          LIFE.pose = { st: 'idle', p: [PL.x, PL.y, PL.z, RTH.yaw] };
          HOME.job = { t: 0, step() {} };
          RG.look = { v, t: 0 };
        },
      };
}
HOOK.sim.push(dt => {
  if ((FLG.mt -= dt) < 0) {
    FLG.mt = 0.5;
    flPeople();
  }
  const h = HOMEL[0],
    r = h.rm,
    L = RG.look;
  if (L) {
    L.t += dt;
    if ((L.t > 0.5 && Math.abs(IN.mx) + Math.abs(IN.my) > 0.35) || HOME.view !== L.v || PANEL.on || PL.on) {
      RG.look = null;
      if (HOME.view === L.v) HOME.view = null;
      HOME.job = null;
      LIFE.pose = null;
      CAM.snap = true;
    }
  }
  /* from the lane nobody can look in: the flat is drawn for whoever stands on its floor or looks from higher up; the workshop for whoever stands on the ground */ if (
    r &&
    r.slot &&
    h.open
  ) {
    const y = camera.position.y - CURB,
      on = y > RTH.y1 - 0.4;
    if (r.slot.m.visible !== on) {
      r.slot.m.visible = on;
      h.plug.visible = !on;
      if (FLG.p) FLG.p.slot.m.visible = on;
    }
  }
  /* the pot on the stove: something is always cooking */ if (
    HOME.at === 'room' &&
    h.open &&
    r.flame &&
    (FLG.steam = (FLG.steam ?? 1) - dt) < 0
  ) {
    const cook = FPEO[0].now && FPEO[0].now.k === 'stove';
    FLG.steam = cook || HOME.gas ? 0.28 : 1.5;
    const p = homePt(h, 0.51, 1.1, -6.91);
    burst('steam', p[0], p[1], p[2], 1);
    if (!HOME.job && !HOME.nap) HOME.gas = cook ? 1 : 0;
  }
});
/* ---------- the same words in Hindi and Marathi, one line each: English|Hindi|Marathi ---------- */
const FAMWORDS = `His old bed|उसका पुराना पलंग|त्याचा जुना पलंग
His chair|उनकी कुर्सी|त्यांची खुर्ची
Her drawing board|उसका ड्रॉइंग बोर्ड|तिचा ड्रॉइंग बोर्ड
Eat with them|उनके साथ खाओ|त्यांच्यासोबत जेव
Lean on the rail|रेलिंग पर टिको|कठड्याला टेक
Look over the roofs|छतों के पार देखो|छपरांपलीकडे बघ
Kavya|काव्या|काव्या
Nobody has moved the newspaper. It is from the day.|अख़बार किसी ने हटाया नहीं। उसी दिन का है।|पेपर कुणी हलवला नाही. त्याच दिवसाचा आहे.
I know how it creaks. I do not need to hear it.|मुझे पता है यह कैसे चरमराती है। सुनने की ज़रूरत नहीं।|ती कशी करकरते मला माहीत आहे. ऐकायची गरज नाही.
It holds. I mean the bridge.|टिकेगा। मतलब, पुल।|टिकेल. म्हणजे, पूल.
A bridge for people who walk. Of course.|पैदल चलने वालों के लिए पुल। ज़ाहिर है।|पायी चालणाऱ्यांसाठी पूल. अर्थातच.
Sheet four. She writes smaller than he did.|चौथी शीट। उनसे भी छोटा लिखती है।|चौथी शीट. त्यांच्यापेक्षाही बारीक लिहिते.
A small flame. The room stands a little straighter|एक छोटी लौ। कमरा थोड़ा सीधा खड़ा हो गया|एक छोटी ज्योत. खोली जरा ताठ उभी राहिली
Three plates again. I counted, and then I counted again.|फिर से तीन थालियाँ। गिनी, और फिर दोबारा गिनी।|पुन्हा तीन ताटं. मोजली, आणि परत मोजली.
Eat slowly. Nobody is chasing you in here.|धीरे खा। यहाँ कोई तेरा पीछा नहीं कर रहा।|हळू जेव. इथे कुणी तुझ्या मागे लागलं नाहीये.
He liked the burnt one. Take the burnt one.|उन्हें जली वाली पसंद थी। जली वाली ले।|त्यांना करपलेली आवडायची. करपलेली घे.
You are thin. Sit.|दुबला हो गया है। बैठ।|बारीक झालास. बस.
He always came up at one. At one I still put out his plate.|वो हमेशा एक बजे ऊपर आते थे। एक बजे मैं आज भी उनकी थाली लगाती हूँ।|ते नेहमी एक वाजता वर यायचे. एक वाजता मी अजूनही त्यांचं ताट मांडते.
The notice has four pages. The milk bill has one. I read the milk bill first.|नोटिस चार पन्नों का है। दूध का बिल एक का। मैं पहले दूध का बिल पढ़ती हूँ।|नोटीस चार पानांची आहे. दुधाचं बिल एका पानाचं. मी आधी दुधाचं बिल वाचते.
Do not mend the fan. It is the only one here that complains out loud.|पंखा ठीक मत कर। यहाँ वही एक है जो खुलकर शिकायत करता है।|पंखा दुरुस्त करू नकोस. इथे तोच एक मोकळेपणानं तक्रार करतो.
Turn the flame down and talk to me.|आँच धीमी कर और मुझसे बात कर।|गॅस बारीक कर आणि माझ्याशी बोल.
Your sister works too late. You work too late. Only the fan rests.|तेरी बहन देर तक काम करती है। तू देर तक काम करता है। आराम बस पंखा करता है।|तुझी बहीण उशिरापर्यंत काम करते. तू उशिरापर्यंत काम करतोस. आराम फक्त पंखा करतो.
He wrote everything down, your father. Everything except what he was afraid of.|तेरे बाबा सब लिखकर रखते थे। सब, सिवाय उसके जिससे डरते थे।|तुझे बाबा सगळं लिहून ठेवायचे. सगळं, फक्त ज्याची भीती वाटायची ते नाही.
Whose blood is that? And do not say nobody’s.|यह ख़ून किसका है? और यह मत कह कि किसी का नहीं।|हे रक्त कुणाचं? आणि कुणाचंच नाही असं म्हणू नकोस.
I can hear your stomach from here. There is dal.|तेरे पेट की आवाज़ यहाँ तक आ रही है। दाल बनी है।|तुझ्या पोटाचा आवाज इथपर्यंत येतोय. आमटी आहे.
Tea is in the pan. Strain it, do not look at it.|चाय पतीले में है। छान ले, देखता मत रह।|चहा पातेल्यात आहे. गाळून घे, बघत बसू नकोस.
It is dark below. In thirty years I have never seen it dark below.|नीचे अँधेरा है। तीस साल में नीचे कभी अँधेरा नहीं देखा।|खाली अंधार आहे. तीस वर्षांत खाली कधी अंधार बघितला नव्हता.
Do not touch the scale. Five years, and you still touch everything.|स्केल को हाथ मत लगा। पाँच साल हो गए, फिर भी हर चीज़ को हाथ लगाता है।|स्केलला हात लावू नकोस. पाच वर्षं झाली, तरी सगळ्याला हात लावतोस.
Thirty-six metres, three supports. The professor says two. The professor does not use the bridge.|छत्तीस मीटर, तीन खंभे। प्रोफ़ेसर कहते हैं दो। प्रोफ़ेसर पुल से जाते नहीं।|छत्तीस मीटर, तीन खांब. सर म्हणतात दोन. सर पुलावरून जात नाहीत.
I pay my own fees. Remember that before you offer.|अपनी फ़ीस मैं ख़ुद भरती हूँ। देने से पहले याद रखना।|माझी फी मीच भरते. द्यायच्या आधी लक्षात ठेव.
Aai talks to his chair when she thinks I am asleep.|आई को लगता है मैं सो गई, तब वो उनकी कुर्सी से बात करती हैं।|मी झोपले असं वाटलं की आई त्यांच्या खुर्चीशी बोलते.
Rani sounds better. Or I have stopped listening. With brothers it is the same thing.|रानी की आवाज़ अब ठीक है। या मैंने सुनना छोड़ दिया। भाइयों के साथ भी यही होता है।|राणीचा आवाज बरा झालाय. किंवा मी ऐकणं सोडलंय. भावांच्या बाबतीतही तसंच.
Hold the end of this. No, the other end. How did you ever mend a car?|इसका सिरा पकड़। नहीं, दूसरा सिरा। तूने गाड़ी कैसे ठीक की होगी?|याचं टोक धर. नाही, दुसरं टोक. तू गाडी कशी दुरुस्त केलीस?
Home, over the garage|घर, गैरेज के ऊपर|घर, गॅरेजच्या वर
One room and a half, and everybody’s things in it|डेढ़ कमरा, और सबका सामान उसी में|दीड खोली, आणि सगळ्यांच्या वस्तू तिथेच
Only the tiles|सिर्फ़ टाइलें|फक्त फरशी
The clay pot|मटका|माठ
The old radio|पुराना रेडियो|जुना रेडिओ
Poster over his bed|उसके पलंग के ऊपर पोस्टर|त्याच्या पलंगावरचं पोस्टर
Aai’s dal and rice. Health and stomach full|आई के दाल-चावल। सेहत और पेट दोनों पूरे|आईचा वरणभात. तब्येत आणि पोट दोन्ही भरलेली
Research. Five years I kept your mother company. Somebody has to check the tea also.|रिसर्च। पाँच साल तेरी माँ का साथ दिया है। चाय भी किसी को जाँचनी पड़ती है।|रिसर्च. पाच वर्षं तुझ्या आईला सोबत केली. चहाही कुणीतरी तपासायला हवा.
And? What did she say about me?|और? मेरे बारे में क्या कहती थीं?|आणि? माझ्याबद्दल काय म्हणायची?
That you work, you eat, and one day you would telephone. Two of those were true.|कि तू काम करता है, खाता है, और एक दिन फ़ोन करेगा। इनमें से दो सच थे।|की तू काम करतोस, जेवतोस, आणि एक दिवस फोन करशील. त्यातल्या दोन गोष्टी खऱ्या होत्या.
Your mother’s milk is paid, I checked. Somebody has to.|तेरी माँ के दूध का हिसाब हो गया, मैंने देखा। किसी को तो देखना है।|तुझ्या आईच्या दुधाचं बिल भरलंय, मी बघितलं. कुणीतरी बघायला हवं.
In the flat over the garage. Knows from your voice whether you have eaten.|गैरेज के ऊपर वाले घर में। आवाज़ से जान जाती हैं कि तुमने खाया या नहीं।|गॅरेजच्या वरच्या घरात. आवाजावरून ओळखते तू जेवलास की नाही.
Your cousin saw you in the bazaar with bags. Buy less, eat at home.|तेरे चचेरे भाई ने तुझे बाज़ार में थैलों के साथ देखा। कम ख़रीद, घर पर खा।|तुझ्या चुलत भावानं तुला बाजारात पिशव्या घेऊन बघितलं. कमी खरेदी कर, घरी जेव.
I will be up for dinner.|खाने पर ऊपर आ जाऊँगा।|जेवायला वर येतो.
Yes, Aaji.|हाँ, आजी।|हो, आजी.
I am eating, Aaji.|खा रहा हूँ, आजी।|जेवतोय, आजी.
Good. The goat says hello.|अच्छा। बकरी ने नमस्ते कहा है।|छान. शेळीनं नमस्कार सांगितलाय.`;
HOOK.load.push(() => {
  if (typeof WORDS_ !== 'undefined')
    for (const l of FAMWORDS.split('\n')) {
      const [a, h, m] = l.split('|');
      if (!WORDS_[a]) WORDS_[a] = [h, m];
    }
});
