/* ============================================================
   11f  WHAT BELONGS TO A ROAD: traffic signs, street-name boards in Marathi and English, keep-left markers on the dividers, speed humps,
        painted kerb stones and the dropped kerbs at the zebras.
        Everything is modelled once, whole and light, and stamped into the street cells like the stalls (10e, 11d), so it needs no draw call of its own.
        Only what is written on the signs is one mesh over the whole city, with a picture sheet that is painted here while loading.
        For others: ROADKIT.humps [{ e, s, x, z, h, hl, hw }], ROADKIT.signs [{ k, x, z, yaw }], ROADKIT.boards [{ name, x, z, yaw }], ROADKIT.ramps [{ x, z, ux, uz, w }]
        riseAt(x, z): how much higher (a hump) or lower (a dropped kerb) the ground is there than the plain road or pavement; groundAt() already knows it
   ============================================================ */
const ROADKIT = { humps: [], signs: [], boards: [], ramps: [], faces: [], cell: new Map(), n: {}, done: false };
/* the kerb stones are a layer of the material sheets: bands of 36 cm, two stones of 90 cm wide. 0 and 1 painted black and yellow, 2 plain, 3 and 4 painted for the higher dividers.
   In a band the face of the stone comes first (19 cm), then its top */
K.kerb = KIT_M.push(1.8) - 1;
const KERB = { band: 0.36, face: 0.19, stone: 0.9 };
{
  const goods = kitFood;
  kitFood = function (X) {
    goods(X);
    const { layer, setc, own, n1, n2, n3, n5, st, wh } = X;
    layer(K.kerb, 4, (u, v, i, o) => {
      const b = Math.floor(v * 5),
        y = (v * 5 - b) * KERB.band,
        s = u < 0.5 ? 0 : 1,
        x = (u * 2 - s) * KERB.stone,
        joint = 1 - smooth(0.003, 0.009, Math.min(x, KERB.stone - x)),
        high = b > 2,
        edge = high ? 1 - smooth(0.0, 0.05, KERB.band - 0.02 - y) : 1 - smooth(0.0, 0.032, Math.abs(y - KERB.face)),
        ends = 1 - smooth(0.0, 0.05, Math.min(x, KERB.stone - x)),
        age = b === 0 || b === 3 ? 0 : 0.085,
        pit = n3[i] > 0.78 ? (n3[i] - 0.78) * 2.6 : 0,
        chip = smooth(0.6 - age, 0.64 - age, n3[i] * 0.44 + n2[i] * 0.4 + n1[i] * 0.12 + edge * 0.115 + ends * 0.05),
        dirt = smooth(0.1, 0.0, y) * (0.45 + 0.5 * n1[i]) + smooth(0.55, 0.8, n5[i]) * 0.22,
        rub = high || y > KERB.face ? 0 : smooth(0.66, 0.74, n1[i] * 0.5 + st[i] * 0.5) * smooth(0.02, 0.06, y);
      const stone = (0.5 + 0.16 * n1[i] + 0.09 * n2[i] - pit * 0.25) * (s ? 1 : 0.94);
      setc(o, 1, 0.975, 0.93, stone);
      o[5] = 1;
      if (b !== 2) {
        const w = 1 - chip,
          k = 0.86 + 0.2 * n2[i] - 0.1 * wh[i];
        if (s) own(o, 0.86 * k, 0.58 * k, 0.045 * k, w * 0.96);
        else own(o, 0.055 * k, 0.052 * k, 0.05 * k, w * 0.96);
      }
      own(o, 0.2, 0.165, 0.12, dirt * 0.62);
      own(o, 0.05, 0.046, 0.043, rub * 0.55);
      own(o, 0.07, 0.06, 0.05, joint * 0.9);
      o[3] = 0.5 + n3[i] * 0.1 + n2[i] * 0.06 - pit * 0.4 - joint * 0.5 - (b !== 2 ? chip * 0.1 : 0);
      o[4] = b === 2 ? 0.86 + 0.1 * n2[i] : lerp(0.58 + 0.14 * n2[i], 0.9, chip);
      o[6] = 1 - pit * 0.6 - joint * 0.5;
    });
  };
}

/* ---------- the shape of the ground: humps and dropped kerbs ---------- */
const RISE = new Grid(6),
  DROP = { deep: 1.0, lip: 0.022 };
/* a hump across its width: rubber strips are short and steep, those of asphalt long and round */
const humpAt = (q, t) => {
  const a = Math.abs(t) / q.hl;
  return a >= 1 ? 0 : q.h * (q.k ? 0.5 + 0.5 * Math.cos(a * PI) : a < 0.3 ? 1 : 1 - Math.pow((a - 0.3) / 0.7, 1.6));
};
function riseAt(x, z) {
  const l = RISE.at(x, z);
  if (!l) return 0;
  for (const q of l) {
    const dx = x - q.x,
      dz = z - q.z,
      t = dx * q.ux + dz * q.uz,
      w = Math.abs(dx * q.uz - dz * q.ux);
    if (w > q.hw) continue;
    if (q.hl) {
      if (Math.abs(t) < q.hl) return humpAt(q, t) * Math.min(1, (q.hw - w) / 0.12);
    } else if (t >= 0 && t < DROP.deep) return DROP.lip + ((CURB - DROP.lip) * t) / DROP.deep - CURB;
  }
  return 0;
}
{
  const ground = groundAt;
  groundAt = function (x, z, y = 0) {
    const g = ground(x, z, y);
    return g === 0 || g === CURB ? g + riseAt(x, z) : g;
  };
}
/* the kerb line of a pavement as it is drawn: with a notch where the kerb is dropped (notch[k] = 1: this side runs along a slab, 2: behind it, flush). What is pavement and what is road (blockAt) stays as the plan says */
function kerbRing(r, i) {
  const R = ROADKIT.ramps.filter(q => q.b === i);
  if (!R.length) return r;
  let P = [];
  for (let k = 0; k < r.length; k += 2) P.push([r[k], r[k + 1]]);
  for (const q of R) {
    /* where the two sides of the slab cut the kerb line, near the middle of the slab */ const cut = side => {
      const ax = q.x + q.uz * q.hw * side - q.ux * 1.5,
        az = q.z - q.ux * q.hw * side - q.uz * 1.5;
      let best = null;
      for (let k = 0; k < P.length; k++) {
        const a = P[k],
          b = P[(k + 1) % P.length],
          ex = b[0] - a[0],
          ez = b[1] - a[1],
          D = q.ux * ez - q.uz * ex;
        if (Math.abs(D) < 1e-6) continue;
        const t = ((a[0] - ax) * ez - (a[1] - az) * ex) / D,
          m = ((a[0] - ax) * q.uz - (a[1] - az) * q.ux) / D;
        if (m < 0 || m >= 1 || t < 0 || t > 2.6) continue;
        if (!best || Math.abs(t - 1.5) < Math.abs(best.t - 1.5)) best = { k, m, t, x: ax + q.ux * t, z: az + q.uz * t };
      }
      return best;
    };
    const A = cut(1),
      B = cut(-1);
    if (!A || !B) {
      q.off = true;
      continue;
    }
    /* go round so that the piece between the two cuts is the short one */ const n = P.length,
      from = (A.k + A.m - (B.k + B.m) + n) % n,
      to = (B.k + B.m - (A.k + A.m) + n) % n,
      [S, E] = from < to ? [B, A] : [A, B],
      inner = (c, k) => [c.x + q.ux * (DROP.deep + 1.5 - c.t), c.z + q.uz * (DROP.deep + 1.5 - c.t), k],
      Q = [[S.x, S.z], inner(S, 1), inner(E, 2), [E.x, E.z]];
    for (let k = (E.k + 1) % n, g = 0; g < n; g++, k = (k + 1) % n) {
      Q.push(P[k]);
      if (k === S.k) break;
    }
    P = Q;
  }
  const line = Float32Array.from(P.flatMap(p => [p[0], p[1]]));
  line.notch = new Uint8Array(P.length);
  P.forEach((p, k) => {
    if (p[2] === 1) {
      line.notch[k] = 2;
      line.notch[(k + P.length - 1) % P.length] = 1;
    } else if (p[2] === 2) line.notch[k] = 1;
  });
  return line;
}
/* painted black and yellow: kerbs along main roads and round their corners. Pavements without a main road anywhere near need no closer look */
let mainRoads = null;
const PLAINKERB = [];
function kerbPainted(x, z, i) {
  if (!mainRoads) {
    mainRoads = new Grid(16);
    for (const e of MAP.edges) {
      if (e.cls > 1) continue;
      const n = Math.max(1, Math.ceil(e.len / 4));
      for (let i = 0; i <= n; i++) {
        const o = edgeAt(e, (e.len * i) / n, {});
        mainRoads.addBox(o.x, o.z, o.x, o.z, [o.x, o.z, o.dx, o.dz, e.hw + 2.8]);
      }
    }
  }
  if (PLAINKERB[i] === undefined) {
    const [x0, z0, x1, z1] = blockBox[i].map(v => Math.floor(v / 16));
    PLAINKERB[i] = true;
    for (let a = x0 - 1; a < x1 + 2 && PLAINKERB[i]; a++)
      for (let b = z0 - 1; b < z1 + 2; b++) if (mainRoads.cell(a, b)) PLAINKERB[i] = false;
  }
  if (PLAINKERB[i]) return false;
  const ci = Math.floor(x / 16),
    cj = Math.floor(z / 16);
  for (let a = -1; a < 2; a++)
    for (let b = -1; b < 2; b++) {
      const l = mainRoads.cell(ci + a, cj + b);
      if (l)
        for (const q of l) {
          const dx = x - q[0],
            dz = z - q[1];
          if (Math.abs(dx * q[2] + dz * q[3]) < 3.4 && Math.abs(dx * q[3] - dz * q[2]) < q[4]) return true;
        }
    }
  return false;
}
/* kind: 0 pavement, 1 traffic island, 2 divider, 3 beside a slab */
const kerbBand = (kind, i, x, z) => (kind === 2 ? 3 + (i & 1) : kind === 3 ? 2 : kind === 1 || kerbPainted(x, z, i) ? i & 1 : 2);
/* the faces of all kerbs, seen from any distance */
function kerbSide(g, r, y0, y1, kind, i) {
  const n = r.length / 2;
  let acc = 0;
  for (let a = 0; a < n; a++) {
    const b = (a + 1) % n,
      x0 = r[a * 2],
      z0 = r[a * 2 + 1],
      x1 = r[b * 2],
      z1 = r[b * 2 + 1],
      L = hyp(x1 - x0, z1 - z0),
      side = r.notch ? r.notch[a] : 0;
    if (L < 0.02 || side === 2) continue;
    const nx = -(z1 - z0) / L,
      nz = (x1 - x0) / L,
      v = kerbBand(side ? 3 : kind, i, (x0 + x1) / 2, (z0 + z1) / 2) * KERB.band + 0.004,
      h = kind === 2 ? KERB.band - 0.012 : KERB.face;
    g.mat(K.kerb, 0xffffff, 0.6);
    const k = g.vert(x0, y0, z0, nx, 0, nz, acc, v);
    g.vert(x1, y0, z1, nx, 0, nz, acc + L, v);
    g.vert(x1, y1, z1, nx, 0, nz, acc + L, v + Math.min(h, y1 - y0));
    g.vert(x0, y1, z0, nx, 0, nz, acc, v + Math.min(h, y1 - y0));
    g.tri(k, k + 1, k + 2);
    g.tri(k, k + 2, k + 3);
    acc += L;
  }
}
/* the slabs in the notches, and behind each the yellow strip that a stick or a foot can feel */
function dropSlabs(g) {
  for (const q of ROADKIT.ramps) {
    if (q.off) continue;
    const P = (u, t, y) => [q.x + q.uz * u + q.ux * t, y, q.z - q.ux * u + q.uz * t];
    g.mat(K.concrete, 0xc2bcae, 0.62);
    const w = q.hw,
      D = DROP.deep;
    g.quad(P(w, -0.04, 0), P(-w, -0.04, 0), P(-w, 0, DROP.lip), P(w, 0, DROP.lip));
    g.quad(P(w, 0, DROP.lip), P(-w, 0, DROP.lip), P(-w, D, CURB), P(w, D, CURB));
    g.mat(K.tile, 0xd9a520, 0.6);
    g.quad(P(w, D + 0.02, CURB + 0.006), P(-w, D + 0.02, CURB + 0.006), P(-w, D + 0.6, CURB + 0.006), P(w, D + 0.6, CURB + 0.006));
  }
}

/* ---------- near you the kerb is built stone by stone ---------- */
let kerbCells = null;
function kerbIndex() {
  kerbCells = new Map();
  const add = (r, kind, i) => {
    const n = r.length / 2;
    let acc = 0;
    for (let a = 0; a < n; a++) {
      const b = (a + 1) % n,
        x0 = r[a * 2],
        z0 = r[a * 2 + 1],
        x1 = r[b * 2],
        z1 = r[b * 2 + 1],
        L = hyp(x1 - x0, z1 - z0),
        side = r.notch ? r.notch[a] : 0;
      if (L < 0.02 || side === 2) continue;
      const m = Math.max(1, Math.ceil(L / 40));
      for (let k = 0; k < m; k++) {
        const t = k / m,
          e = (k + 1) / m,
          X = lerp(x0, x1, (t + e) / 2),
          Z = lerp(z0, z1, (t + e) / 2),
          c = Math.floor(X / CITY.dcs) + ',' + Math.floor(Z / CITY.dcs);
        let l = kerbCells.get(c);
        if (!l) kerbCells.set(c, (l = []));
        l.push([
          lerp(x0, x1, t),
          lerp(z0, z1, t),
          lerp(x0, x1, e),
          lerp(z0, z1, e),
          acc + L * t,
          side ? 3 : kind,
          i,
          (x0 + x1) / 2,
          (z0 + z1) / 2,
        ]);
      }
      acc += L;
    }
  };
  MAP.blocks.forEach((r, i) => add(kerbRing(r, i), MAP.btype[i] === 1 ? 1 : 0, i));
  MAP.medians.forEach((r, i) => add(r, 2, i));
}
function* kerbStones(g, ci, cj) {
  if (!kerbCells) kerbIndex();
  let n = 0;
  for (const [x0, z0, x1, z1, acc, kind, i, mx, mz] of kerbCells.get(ci + ',' + cj) || []) {
    const L = hyp(x1 - x0, z1 - z0),
      dx = (x1 - x0) / L,
      dz = (z1 - z0) / L,
      nx = -dz,
      nz = dx,
      top = kind === 2 ? 0.32 : CURB,
      band = kerbBand(kind, i, mx, mz) * KERB.band + 0.004,
      face = kind === 2 ? KERB.band - 0.012 : KERB.face,
      deep = kind === 2 ? 0.1 : 0.145;
    g.mat(K.kerb, 0xffffff, 0.6);
    for (let s = 0; s < L - 0.01;) {
      const q = Math.floor((acc + s) / KERB.stone + 1e-5),
        e = Math.min(L, (q + 1) * KERB.stone - acc),
        h = hash(q * 7 + i * 131),
        a = s + 0.003,
        b = Math.max(a + 0.004, e - 0.003),
        out = 0.013 + 0.006 * (h - 0.5),
        up = 0.004 + 0.006 * h,
        k = g.v,
        /* from the road up: foot, shoulder, rounded edge, back of the stone. out, height, normal out, normal up, how far along the picture */ C =
          [
            [out + 0.006, -0.02, 1, 0.05, 0],
            [out, top - 0.024, 1, 0.12, face - 0.024],
            [out - 0.009, top - 0.004 + up, 0.7, 0.7, face],
            [out - 0.028, top + up, 0.1, 1, face + 0.02],
            [-deep, top + up, 0, 1, Math.min(KERB.band - 0.01, face + 0.02 + deep)],
            [-deep - 0.004, top - 0.004, -0.7, 0.7, Math.min(KERB.band - 0.008, face + 0.024 + deep)],
          ];
      for (const [t, u] of [
        [a, acc + a],
        [b, acc + b],
      ])
        for (const c of C) g.vert(x0 + dx * t + nx * c[0], c[1], z0 + dz * t + nz * c[0], nx * c[2], c[3], nz * c[2], u, band + c[4]);
      for (let c = 0; c < C.length - 1; c++) {
        g.tri(k + c, k + 6 + c, k + 7 + c);
        g.tri(k + c, k + 7 + c, k + 1 + c);
      }
      s = e;
      if (++n % 60 === 0) yield 0;
    }
  }
}

/* ---------- what is written: one sheet for all boards and signs ---------- */
const ROADSHEET = { S: 2048, names: [], at: new Map() };
/* the outlines of the plates: points anticlockwise round the middle, metres */
const RPLATE = {
  round: (r, n) => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * TAU) * r, Math.sin((i / n) * TAU) * r]),
  /* corners cut off round: list of corners, radius, steps */
  soft(C, r, n) {
    const P = [];
    C.forEach((c, i) => {
      const a = C[(i + C.length - 1) % C.length],
        b = C[(i + 1) % C.length],
        u = [a[0] - c[0], a[1] - c[1]],
        v = [b[0] - c[0], b[1] - c[1]],
        lu = hyp(u[0], u[1]),
        lv = hyp(v[0], v[1]),
        cs = (u[0] * v[0] + u[1] * v[1]) / (lu * lv),
        d = r / Math.tan(Math.acos(clamp(cs, -1, 1)) / 2);
      for (let k = 0; k <= n; k++) {
        const t = k / n,
          p = 1 - t;
        /* a curve through the two points where the corner is left, drawn to the corner */ P.push([
          c[0] + (p * p * (u[0] / lu) + t * t * (v[0] / lv)) * d,
          c[1] + (p * p * (u[1] / lu) + t * t * (v[1] / lv)) * d,
        ]);
      }
    });
    return P;
  },
  make(k, n) {
    if (k === 'round') return this.round(0.3, n ? 28 : 10);
    if (k === 'eight') return this.round(0.36, 8).map(([x, y]) => [x * 0.9239 - y * 0.3827, x * 0.3827 + y * 0.9239]);
    if (k === 'up')
      return this.soft(
        [
          [0.39, -0.27],
          [0, 0.4],
          [-0.39, -0.27],
        ],
        0.045,
        n ? 5 : 1,
      );
    if (k === 'down')
      return this.soft(
        [
          [0.39, 0.27],
          [-0.39, 0.27],
          [0, -0.4],
        ],
        0.045,
        n ? 5 : 1,
      );
    const [w, h] = { square: [0.3, 0.3], wide: [0.48, 0.17], stripes: [0.15, 0.36] }[k];
    return this.soft(
      [
        [w, -h],
        [w, h],
        [-w, h],
        [-w, -h],
      ],
      0.028,
      n ? 4 : 1,
    );
  },
};
/* name: outline, half the width of its picture in metres, height of the middle above the ground */
const RSIGNS = {
  stop: ['eight', 0.36],
  give: ['down', 0.41],
  noentry: ['round', 0.3],
  nopark: ['round', 0.3],
  slow30: ['round', 0.3],
  slow40: ['round', 0.3],
  slow50: ['round', 0.3],
  zebra: ['up', 0.41],
  hump: ['up', 0.41],
  left: ['round', 0.3],
  park: ['square', 0.3],
  nohorn: ['round', 0.3],
  taxi: ['square', 0.3],
  stripes: ['stripes', 0.36],
  oneway: ['wide', 0.48],
};
const RINK = { red: '#b5191c', white: '#f3f2ec', black: '#14130f', blue: '#12408c', green: '#0d5a38', yellow: '#f0b818', cream: '#ece4cc' };
/* every sign is drawn in a square of -100..100, y down */
const RDRAW = {
  ring(g, bg = RINK.white, line = RINK.red, w = 17) {
    g.fillStyle = line;
    g.beginPath();
    g.arc(0, 0, 100, 0, TAU);
    g.fill();
    g.fillStyle = bg;
    g.beginPath();
    g.arc(0, 0, 100 - w, 0, TAU);
    g.fill();
  },
  bar(g, a, w = 15, col = RINK.red) {
    g.save();
    g.rotate(a);
    g.fillStyle = col;
    g.fillRect(-92, -w / 2, 184, w);
    g.restore();
  },
  three(g, up) {
    const s = up ? 1 : -1;
    for (const [k, col] of [
      [1, RINK.red],
      [0.74, RINK.white],
    ]) {
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(0, -s * (97.6 * k + (1 - k) * 12));
      g.lineTo(95 * k, s * (66 * k - (1 - k) * 12));
      g.lineTo(-95 * k, s * (66 * k - (1 - k) * 12));
      g.closePath();
      g.fill();
    }
  },
  text(g, t, x, y, w, size, font, col) {
    const [f, k] = { dev: ['Baloo 2', 700], cap: ['Khand', 700], fat: ['Archivo Black', 400] }[font],
      set = s => (g.font = `${k} ${s}px "${f}", "Baloo 2", "Nirmala UI", "Kohinoor Devanagari", sans-serif`);
    set(size);
    const m = g.measureText(t).width;
    if (m > w) set((size * w) / m);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = col;
    g.fillText(t, x, y);
  },
  line(g, P, w, col = RINK.black) {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.lineCap = g.lineJoin = 'round';
    g.beginPath();
    P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    g.stroke();
  },
  stop(g) {
    for (const [r, col] of [
      [100, RINK.white],
      [90, RINK.red],
    ]) {
      g.fillStyle = col;
      g.beginPath();
      for (let i = 0; i < 8; i++) g.lineTo(Math.cos(((i + 0.5) / 8) * TAU) * r, Math.sin(((i + 0.5) / 8) * TAU) * r);
      g.closePath();
      g.fill();
    }
    this.text(g, 'थांबा', 0, -30, 150, 46, 'dev', RINK.white);
    this.text(g, 'STOP', 0, 25, 160, 82, 'cap', RINK.white);
  },
  give(g) {
    this.three(g, 0);
    this.text(g, 'GIVE', 0, -34, 90, 30, 'cap', RINK.black);
    this.text(g, 'WAY', 0, -8, 70, 30, 'cap', RINK.black);
  },
  noentry(g) {
    this.ring(g, RINK.red, RINK.white, 5);
    g.fillStyle = RINK.white;
    g.fillRect(-68, -17, 136, 34);
  },
  nopark(g) {
    this.ring(g, RINK.blue);
    this.bar(g, PI / 4, 17);
  },
  slow(g, n) {
    this.ring(g);
    this.text(g, n, 0, 7, 130, 104, 'cap', RINK.black);
  },
  slow30(g) {
    this.slow(g, '30');
  },
  slow40(g) {
    this.slow(g, '40');
  },
  slow50(g) {
    this.slow(g, '50');
  },
  zebra(g) {
    this.three(g, 1);
    /* a walker in a long stride */ g.fillStyle = RINK.black;
    g.beginPath();
    g.arc(4, -38, 9.5, 0, TAU);
    g.fill();
    this.line(
      g,
      [
        [2, -22],
        [-2, 8],
      ],
      14,
    );
    this.line(
      g,
      [
        [-2, 8],
        [12, 24],
        [14, 44],
      ],
      9,
    );
    this.line(
      g,
      [
        [-2, 8],
        [-10, 26],
        [-24, 40],
      ],
      9,
    );
    this.line(
      g,
      [
        [2, -20],
        [-16, -8],
        [-18, 6],
      ],
      6.5,
    );
    this.line(
      g,
      [
        [2, -20],
        [18, -8],
        [26, 2],
      ],
      6.5,
    );
    for (let i = -2; i < 3; i++) g.fillRect(i * 17 - 5, 49, 10, 5);
  },
  hump(g) {
    this.three(g, 1);
    g.fillStyle = RINK.black;
    g.beginPath();
    g.moveTo(-52, 42);
    g.lineTo(-52, 34);
    g.lineTo(-34, 34);
    g.bezierCurveTo(-18, 34, -18, 0, 0, 0);
    g.bezierCurveTo(18, 0, 18, 34, 34, 34);
    g.lineTo(52, 34);
    g.lineTo(52, 42);
    g.closePath();
    g.fill();
  },
  left(g) {
    this.ring(g, RINK.blue, RINK.white, 6);
    g.save();
    g.rotate(PI * 0.75);
    g.fillStyle = RINK.white;
    g.beginPath();
    g.moveTo(-58, -12);
    g.lineTo(8, -12);
    g.lineTo(8, -38);
    g.lineTo(62, 0);
    g.lineTo(8, 38);
    g.lineTo(8, 12);
    g.lineTo(-58, 12);
    g.closePath();
    g.fill();
    g.restore();
  },
  park(g) {
    g.fillStyle = RINK.white;
    g.fillRect(-100, -100, 200, 200);
    g.fillStyle = RINK.blue;
    g.fillRect(-93, -93, 186, 186);
    this.text(g, 'P', 0, -22, 120, 150, 'cap', RINK.white);
    this.text(g, 'वाहनतळ', 0, 68, 160, 42, 'dev', RINK.white);
  },
  nohorn(g) {
    this.ring(g);
    /* an old bulb horn */ g.fillStyle = RINK.black;
    g.beginPath();
    g.arc(-46, 14, 17, 0, TAU);
    g.fill();
    g.beginPath();
    g.moveTo(-32, 8);
    g.lineTo(14, -4);
    g.lineTo(54, -30);
    g.lineTo(54, 34);
    g.lineTo(14, 14);
    g.lineTo(-32, 20);
    g.closePath();
    g.fill();
    this.bar(g, PI / 4, 13);
  },
  taxi(g) {
    g.fillStyle = RINK.black;
    g.fillRect(-100, -100, 200, 200);
    g.fillStyle = RINK.yellow;
    g.fillRect(-93, -93, 186, 186);
    this.text(g, 'टॅक्सी', 0, -34, 165, 74, 'dev', RINK.black);
    this.text(g, 'TAXI', 0, 38, 165, 84, 'cap', RINK.black);
  },
  stripes(g) {
    g.fillStyle = RINK.yellow;
    g.fillRect(-100, -100, 200, 200);
    g.fillStyle = RINK.black;
    /* they fall towards the side on which one passes: the left */ for (let i = -4; i < 6; i++) {
      g.beginPath();
      g.moveTo(-60, i * 44 + 30);
      g.lineTo(60, i * 44 - 90);
      g.lineTo(60, i * 44 - 68);
      g.lineTo(-60, i * 44 + 52);
      g.closePath();
      g.fill();
    }
  },
  oneway(g) {
    g.fillStyle = RINK.white;
    g.fillRect(-100, -36, 200, 72);
    g.fillStyle = RINK.blue;
    g.fillRect(-97.5, -33.5, 195, 67);
    g.fillStyle = RINK.white;
    g.beginPath();
    g.moveTo(-88, -23);
    g.lineTo(56, -23);
    g.lineTo(56, -31);
    g.lineTo(92, 0);
    g.lineTo(56, 31);
    g.lineTo(56, 23);
    g.lineTo(-88, 23);
    g.closePath();
    g.fill();
    this.text(g, 'एक दिशा', -44, 1, 74, 24, 'dev', RINK.blue);
    this.text(g, 'ONE WAY', 28, 2, 60, 24, 'cap', RINK.blue);
  },
};
/* enamel gets old: rain runs, rust at the screws, a chip here and there */
function boardWear(g, R, x, y, w, h, k) {
  const v = g.createLinearGradient(0, y, 0, y + h);
  v.addColorStop(0, 'rgba(255,255,255,.07)');
  v.addColorStop(0.5, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(30,20,10,.22)');
  g.fillStyle = v;
  g.fillRect(x, y, w, h);
  for (let i = 0; i < 9 * k; i++) {
    g.fillStyle = `rgba(48,34,20,${R.r(0.03, 0.12).toFixed(3)})`;
    g.fillRect(x + R() * w, y + R() * h * 0.4, R.r(1, 4), h * R.r(0.3, 0.6));
  }
  for (let i = 0; i < 7 * k; i++) {
    const e = R() < 0.7,
      a = x + (e ? (R() < 0.5 ? R.r(2, 14) : w - R.r(2, 14)) : R() * w),
      b = y + (e ? R() * h : R() < 0.5 ? R.r(2, 9) : h - R.r(2, 9)),
      r = R.r(1.2, 4.5);
    g.fillStyle = 'rgba(122,62,24,.5)';
    g.beginPath();
    g.arc(a, b, r * 1.7, 0, TAU);
    g.fill();
    g.fillStyle = '#2c1c14';
    g.beginPath();
    g.arc(a, b, r, 0, TAU);
    g.fill();
  }
}
/* boards: 5 in a row, 408 x 100 pixels each. A lane has a place left for its number */
function roadSheet() {
  const S = ROADSHEET.S,
    c = cv(S, S),
    g = c.getContext('2d'),
    R = RNG(4127);
  g.fillStyle = '#4a4a46';
  g.fillRect(0, 0, S, S);
  ROADSHEET.names.forEach((q, i) => {
    const x = (i % 5) * 408,
      y = Math.floor(i / 5) * 100,
      bg = q.lane ? RINK.green : RINK.blue;
    g.fillStyle = bg;
    g.fillRect(x, y, 408, 100);
    g.strokeStyle = RINK.white;
    g.lineWidth = 3.5;
    g.strokeRect(x + 11, y + 9, 382, 78);
    const X = q.lane ? x + 152 : x + 202,
      W = q.lane ? 256 : 356;
    RDRAW.text(g, q.dev, X, y + 32, W, 38, 'dev', RINK.white);
    RDRAW.text(g, q.en.toUpperCase(), X, y + 72, W, 27, 'cap', RINK.white);
    if (q.lane) {
      g.fillStyle = RINK.white;
      g.fillRect(x + 288, y + 18, 3, 60);
    }
    boardWear(g, R, x, y, 404, 96, R.r(0.5, 1.7));
    ROADSHEET.at.set(q.key, [x + 2, y + 2, 400, 92]);
  });
  Object.keys(RSIGNS).forEach((k, i) => {
    const x = (i % 8) * 256,
      y = 1472 + (i >> 3) * 256;
    g.save();
    g.beginPath();
    g.rect(x, y, 254, 254);
    g.clip();
    g.translate(x + 127, y + 127);
    g.scale(1.2, 1.2);
    RDRAW[k](g);
    g.restore();
    boardWear(g, R, x + 8, y + 8, 238, 238, 0.5);
    ROADSHEET.at.set(k, [x + 7, y + 7, 240, 240]);
  });
  /* figures: white on green for the lanes, black on cream for the small number plates */
  '0123456789ABCD'.split('').forEach((t, i) => {
    for (const [j, bg, ink] of [
      [0, RINK.green, RINK.white],
      [1, RINK.cream, RINK.black],
    ]) {
      const y = 1400,
        X = i * 64 + (j ? 1000 : 0);
      if (!j && i > 9) continue;
      g.fillStyle = bg;
      g.fillRect(X, y, 64, 70);
      RDRAW.text(g, t, X + 32, y + 38, 52, 74, 'cap', ink);
      ROADSHEET.at.set((j ? 'n' : 'l') + t, [X + 8, y + 3, 48, 64]);
    }
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  ROADSHEET.c = c;
  return t;
}
/* the faces of all boards and signs of the city */
function roadFaces() {
  const S = new SB(),
    uv = (key, a, b) => {
      const [x, y, w, h] = ROADSHEET.at.get(key);
      return [(x + w * a) / ROADSHEET.S, 1 - (y + h * b) / ROADSHEET.S];
    };
  for (const f of ROADKIT.faces) {
    const c = Math.cos(f.yaw),
      s = Math.sin(f.yaw),
      P = f.P || [
        [f.w, -f.h],
        [f.w, f.h],
        [-f.w, f.h],
        [-f.w, -f.h],
      ],
      b = S.v;
    for (const [px, py] of P) {
      const X = f.u + px,
        Y = f.y + py + px * (f.tilt || 0);
      S.p.p3(f.x + X * c + f.o * s, Y, f.z - X * s + f.o * c);
      S.n.p3(s, 0, c);
      S.u.p2(...uv(f.key, 0.5 + px / (2 * f.w), 0.5 - py / (2 * f.h)));
      S.g.p1(f.glow || 0);
    }
    /* the outlines run anticlockwise seen from the front */ for (let i = 1; i < P.length - 1; i++) S.ix.p3(b, b + i, b + i + 1);
    S.v += P.length;
  }
  return S.geo();
}

/* ---------- models ---------- */
let ROADTHINGS = null;
const SIGN_Y = 2.34 /* middle of a plate above the pavement */,
  ROADBOARD = { w: 0.66, h: 0.152, y: 2.02, post: 0.71, ny: 1.7, nw: 0.165, nh: 0.052 };
function roadThings3D() {
  const T = {},
    mk = (k, f) => {
      const g = new GB(5000);
      f(g, 0);
      const h = g.ix.n;
      g.lite = true;
      f(g, 1);
      T[k] = g.proto(h);
    };
  const GREY = [0.5, 0.51, 0.52],
    foot = (g, far) => {
      if (far) return;
      g.mat(K.concrete, 0xa8a294, 0.7);
      g.lathe(
        0,
        0,
        [
          [0.125, -0.01],
          [0.115, 0.022],
          [0.07, 0.034],
          [0.03, 0.04],
        ],
        9,
      );
    },
    /* a pipe, painted in bands as far as a hand reaches */ pipe = (g, far, x, y0, y1, r, bands = 1.5) => {
      const n = far ? 4 : 8;
      let y = y0;
      if (bands)
        for (let i = 0; y < bands - 0.01; i++, y += 0.3) {
          g.slot(K.paint, 1 + (i & 1), 0.55, 0.15);
          g.cyl(x, y, 0, r, Math.min(y + 0.3, y1), r, n, false);
        }
      g.mat(K.galv, 0xd5d8d8, 0.55, 0.45);
      if (y < y1) g.cyl(x, y, 0, r, y1, r, n, false);
      if (!far) g.dome(x, y1, 0, r * 1.12, 0.022, 8, 2);
    };
  /* one plate on the pipe: the face itself comes from roadFaces() */
  const plate = (g, far, kind, y) => {
    const P = RPLATE.make(kind, !far).map(p => [p[0], p[1] + y]),
      w = kind === 'wide' ? 0.36 : kind === 'stripes' ? 0.1 : 0.2,
      up = kind === 'wide' ? 0.09 : kind === 'stripes' ? 0.22 : 0.13;
    g.mat(K.paint, GREY, 0.5, 0.3);
    g.extrude(P, [], 0.0365, 0.0405, true);
    if (far) return;
    for (const e of [-1, 1]) {
      const Y = y + e * up - (kind === 'up' ? 0.06 : 0) + (kind === 'down' ? 0.06 : 0);
      g.mat(K.galv, 0xffffff, 0.5, 0.6);
      g.box(-w, Y - 0.016, 0.03, w, Y + 0.016, 0.0365, 'f');
      g.mat(K.metal, [0.3, 0.29, 0.28], 0.5, 0.7);
      g.box(-0.042, Y - 0.014, -0.04, 0.042, Y + 0.014, 0.03, 'f');
      /* bolt heads on the face */ g.extrude(
        RPLATE.round(0.0085, 6).map(p => [p[0], p[1] + Y]),
        [],
        0.041,
        0.047,
      );
    }
  };
  for (const kind of ['round', 'eight', 'up', 'down', 'square', 'wide'])
    mk(kind, (g, far) => {
      foot(g, far);
      pipe(g, far, 0, 0.02, kind === 'wide' ? SIGN_Y + 0.22 : SIGN_Y + 0.4, 0.03);
      plate(g, far, kind, SIGN_Y);
    });
  /* on the nose of a divider: keep left, and the striped plate below */
  mk('nose', (g, far) => {
    foot(g, far);
    pipe(g, far, 0, 0.02, 1.86, 0.03, 0);
    plate(g, far, 'stripes', 0.74);
    plate(g, far, 'round', 1.52);
  });
  /* street name: an enamelled sheet between two square posts, a small number plate under it */
  mk('name', (g, far) => {
    const B = ROADBOARD;
    for (const x of [-B.post, B.post]) {
      if (!far) {
        g.mat(K.concrete, 0xa8a294, 0.7);
        g.box(x - 0.09, -0.01, -0.09, x + 0.09, 0.025, 0.09, 'd');
      }
      g.slot(K.paint, 2, 0.55, 0.2);
      g.box(x - 0.022, 0, -0.022, x + 0.022, B.y + B.h + 0.07, 0.022, 'dt');
      if (far) continue;
      g.pyramid(x, B.y + B.h + 0.07, 0, 0.034, 0.03, 4);
      g.mat(K.galv, 0xffffff, 0.5, 0.6);
      for (const y of [B.y - 0.1, B.y + 0.1])
        g.box(Math.min(x, x - Math.sign(x) * 0.075), y - 0.012, -0.014, Math.max(x, x - Math.sign(x) * 0.075), y + 0.012, 0.014);
    }
    g.slot(K.paint, 1, 0.35, 0.1);
    g.box(-B.w - 0.012, B.y - B.h - 0.012, -0.011, B.w + 0.012, B.y + B.h + 0.012, 0.011);
    /* the number plate hangs from two straps */ g.mat(K.paint, [0.78, 0.72, 0.55], 0.45);
    g.box(-B.nw, B.ny - B.nh, -0.006, B.nw, B.ny + B.nh, 0.006);
    if (far) return;
    g.mat(K.galv, 0xffffff, 0.5, 0.6);
    for (const x of [-0.11, 0.11]) g.box(x - 0.01, B.ny + B.nh - 0.01, -0.0075, x + 0.01, B.y - B.h, 0.0075, 'tb');
  });
  return T;
}
/* a hump is built for the width of its street. Local frame: x across the street, z along it */
function humpMesh(g, q) {
  const lite = g.lite;
  g.at(q.x, 0, q.z, Math.atan2(q.ux, q.uz));
  if (!q.k) {
    /* rubber: black and yellow pieces bolted down side by side, a gap at the kerb for the water */
    const w = lite ? 1 : 0.5,
      n = Math.max(2, Math.round((q.hw * 2) / w)),
      W = (q.hw * 2) / n,
      T = lite ? [-1, -0.3, 0.3, 1] : [-1, -0.78, -0.3, 0.3, 0.78, 1];
    for (let i = 0; i < n; i++) {
      const a = -q.hw + i * W + 0.004,
        b = a + W - 0.008,
        ye = i & 1;
      g.mat(K.rubber, ye ? [0.6, 0.35, 0.02] : [0.045, 0.045, 0.045], 0.75);
      for (let k = 0; k < T.length - 1; k++) {
        const t0 = T[k] * q.hl,
          t1 = T[k + 1] * q.hl,
          y0 = Math.max(0.002, humpAt(q, t0)),
          y1 = Math.max(0.002, humpAt(q, t1));
        g.quad([a, y0, t0], [a, y1, t1], [b, y1, t1], [b, y0, t0]);
      }
      if (lite) continue;
      for (const [x, s] of [
        [a, -1],
        [b, 1],
      ]) {
        const c = g.v;
        for (const t of T) g.vert(x, Math.max(0, humpAt(q, t * q.hl)), t * q.hl, s, 0, 0, t * q.hl, humpAt(q, t * q.hl));
        for (let k = 1; k < T.length - 1; k++) s > 0 ? g.tri(c, c + k + 1, c + k) : g.tri(c, c + k, c + k + 1);
      }
      g.mat(K.metal, [0.16, 0.155, 0.15], 0.6, 0.6);
      for (const t of [-0.52, 0.52]) g.disc((a + b) / 2, humpAt(q, t * q.hl) + 0.003, t * q.hl, 0.02, 7);
      if (ye) {
        /* small reflectors on both slopes */ g.mat(K.ceramic, [0.95, 0.42, 0.05], 0.3);
        for (const s of [-1, 1]) {
          const t = s * 0.86 * q.hl,
            u = s * 0.72 * q.hl,
            y = humpAt(q, t) + 0.003,
            v = humpAt(q, u) + 0.003;
          for (const x of [(a + b) / 2 - 0.13, (a + b) / 2 + 0.13])
            s > 0
              ? g.quad([x - 0.03, v, u], [x - 0.03, y, t], [x + 0.03, y, t], [x + 0.03, v, u])
              : g.quad([x - 0.03, y, t], [x - 0.03, v, u], [x + 0.03, v, u], [x + 0.03, y, t]);
        }
      }
    }
    return;
  }
  /* asphalt: laid by hand, long and round, its ends drawn out to the gutter; bars of paint, worn where the wheels go */
  const n = lite ? 4 : 10,
    E = 0.35,
    X = [-q.hw, -q.hw + E, q.hw - E, q.hw],
    side = [0, 1, 1, 0],
    b = g.v;
  g.mat(K.concrete, [0.235, 0.23, 0.225], 0.92);
  for (let i = 0; i <= n; i++) {
    const t = ((i / n) * 2 - 1) * q.hl,
      y = humpAt(q, t),
      sl = -(humpAt(q, t + 0.05) - humpAt(q, t - 0.05)) / 0.1,
      l = Math.sqrt(1 + sl * sl);
    X.forEach((x, k) => g.vert(x, 0.002 + y * side[k], t, 0, 1 / l, sl / l, x, t));
  }
  for (let i = 0; i < n; i++)
    for (let k = 0; k < 3; k++) {
      const a = b + i * 4 + k;
      g.tri(a, a + 4, a + 5);
      g.tri(a, a + 5, a + 1);
    }
  const m = Math.floor((q.hw * 2 - 1) / 0.8);
  for (let j = 0; j < m; j++) {
    const x0 = (-m * 0.8) / 2 + j * 0.8 + 0.2,
      x1 = x0 + 0.4;
    g.mat(K.paint, j & 1 ? [0.55, 0.33, 0.03] : [0.52, 0.51, 0.48], 0.7);
    const c = g.v;
    for (let i = 0; i <= n; i++) {
      const t = ((i / n) * 2 - 1) * q.hl * 0.94,
        y = humpAt(q, t) + 0.006;
      g.vert(x0, y, t, 0, 1, 0, x0, t);
      g.vert(x1, y, t, 0, 1, 0, x1, t);
    }
    for (let i = 0; i < n; i++) {
      const a = c + i * 2;
      g.tri(a, a + 2, a + 3);
      g.tri(a, a + 3, a + 1);
    }
  }
}
/* the studs of the yellow strip behind a dropped kerb */
function dropStuds(g, q) {
  g.at(0, 0, 0, 0);
  g.mat(K.tile, 0xd9a520, 0.55);
  const w = q.hw,
    y = CURB + 0.006;
  for (let i = 0; i < 6; i++)
    for (let k = 0, m = Math.round((w * 2) / 0.1); k < m; k++) {
      const u = -w + (k + 0.5) * ((w * 2) / m),
        t = DROP.deep + 0.07 + i * 0.096,
        x = q.x + q.uz * u + q.ux * t,
        z = q.z - q.ux * u + q.uz * t,
        b = g.v;
      /* a low button: four corners and a flat top */ for (let a = 0; a < 5; a++) {
        const c = (a / 5) * TAU;
        g.vert(x + Math.cos(c) * 0.019, y, z + Math.sin(c) * 0.019, Math.cos(c) * 0.8, 0.6, Math.sin(c) * 0.8, 0, 0);
        g.vert(x + Math.cos(c) * 0.012, y + 0.0055, z + Math.sin(c) * 0.012, 0, 1, 0, 0.01, 0);
      }
      for (let a = 0; a < 5; a++) {
        const p = b + a * 2,
          r = b + ((a + 1) % 5) * 2;
        g.tri(p, p + 1, r + 1);
        g.tri(p, r + 1, r);
        if (a > 0 && a < 4) g.tri(b + 1, r + 1, p + 1);
      }
    }
}
/* one street cell: g casts shadows, f holds what is fine */
function* roadCell(g, f, ci, cj) {
  if (!ROADTHINGS) ROADTHINGS = roadThings3D();
  let n = 0;
  for (const q of ROADKIT.cell.get(ci + ',' + cj) || []) {
    if (q.hl) humpMesh(f, q);
    else if (q.drop) {
      if (!f.lite) dropStuds(f, q.drop);
    } else {
      g.at(q.x, q.y, q.z, q.yaw);
      g.stamp(ROADTHINGS[q.m], 0, 0, 0, 0, 1, q.T);
    }
    if (++n % 4 === 0) yield 0;
  }
  if (!f.lite) {
    f.at(0, 0, 0, 0);
    yield* kerbStones(f, ci, cj);
  }
}
{
  const things = streetThings;
  streetThings = function* (g, f, S, ci, cj) {
    yield* things(g, f, S, ci, cj);
    yield 0;
    yield* roadCell(g, f, ci, cj);
  };
}

/* ---------- where it all stands ---------- */
/* planned after the stalls, on what is still free: nothing that was there before moves. F: the free-place tests of the street plan (11d) */
/* Places a turning bus or lorry brushes past, found by driving every way through every crossing (ROADFIX.Q, 1/4 m). No sign stands there, and what the plan of the street has put there is taken out again.
   That happens after everything is planned, so that nothing else moves */
const SWEPT = new Grid(8);
for (const [x, z] of (typeof ROADFIX !== 'undefined' && ROADNET.on && ROADFIX.Q) || [])
  SWEPT.addBox(x / 4 - 1, z / 4 - 1, x / 4 + 1, z / 4 + 1, [x / 4, z / 4]);
const swept = (x, z, r) => (SWEPT.at(x, z) || []).some(q => hyp(q[0] - x, q[1] - z) < r);
/* where the zebras of the plan meet the pavement: x and z a step behind the kerb */
const LANDINGS = new Grid(8);
for (const [x, z, a, l, r] of (typeof ROADFIX !== 'undefined' && ROADNET.on && ROADFIX.Z) || [])
  for (const m of l + r ? [l / 10 + 0.75, -r / 10 - 0.75] : []) {
    const X = x / 8 + Math.sin(a / 1000) * m,
      Z = z / 8 - Math.cos(a / 1000) * m;
    LANDINGS.addBox(X - 3, Z - 3, X + 3, Z + 3, [X, Z]);
  }
/* does this street thing (its solid parts: middle, half width, half depth) leave less than 0.7 m around such a place? */
const onLanding = (o, c, s, so) =>
  (LANDINGS.at(o.x, o.z) || []).some(([X, Z]) => {
    const u = (X - o.x) * c - (Z - o.z) * s,
      v = (X - o.x) * s + (Z - o.z) * c;
    return so.some(q => hyp(Math.max(0, Math.abs(u - q[0]) - q[2]), Math.max(0, Math.abs(v - q[1]) - q[3])) < 0.7);
  });
function clearTurns() {
  if (!SWEPT.m.size && !LANDINGS.m.size) return;
  THELA.none = [{ so: [], hw: 0.01, hd: 0.01 }];
  RASTA.list.forEach((o, n) => {
    const c = Math.cos(o.yaw),
      s = Math.sin(o.yaw),
      P = THELA[o.k][o.i];
    const so = P.so || [[0, 0, o.hw, o.hd]];
    if (!so.some(q => swept(o.x + q[0] * c + q[1] * s, o.z - q[0] * s + q[1] * c, 0.3)) && !onLanding(o, c, s, so)) return;
    const L = RASTA.by.get(Math.floor(o.x / 72) + ',' + Math.floor(o.z / 72)) || [],
      i = L.indexOf(n);
    if (i >= 0) L.splice(i, 1);
    /* its lamp, its steam and its fire go with it */ for (const A of [RASTA.hot, TAPRIS])
      for (let k = A.length; k--;) if (A[k].o === o) A.splice(k, 1);
    if (P.bulbs || P.lamp)
      for (let k = EXTRA_LIGHTS.length; k--;)
        if (hyp(EXTRA_LIGHTS[k][0] - o.x - s * 0.4, EXTRA_LIGHTS[k][1] - o.z - c * 0.4) < 0.01) EXTRA_LIGHTS.splice(k, 1);
    Object.assign(o, { k: 'none', i: 0, y: CURB, at: null, hw: 0.01, hd: 0.01 });
    ROADKIT.n['out of the way'] = (ROADKIT.n['out of the way'] || 0) + 1;
  });
}
function planRoadKit(F) {
  if (ROADKIT.done || !F) return;
  ROADKIT.done = true;
  const { clear, put, house, held, railed } = F,
    N = ROADKIT.n,
    cnt = k => {
      N[k] = (N[k] || 0) + 1;
    },
    o = {},
    walk = (x, z) => {
      const b = blockAt(x, z);
      return b >= 0 && b < medOff && MAP.btype[b] !== 1 ? b : -1;
    },
    into = (x, z, q) => {
      const c = Math.floor(x / CITY.dcs) + ',' + Math.floor(z / CITY.dcs);
      let l = ROADKIT.cell.get(c);
      if (!l) ROADKIT.cell.set(c, (l = []));
      l.push(q);
    };
  /* ---------- dropped kerbs and zebras, from the street plan ---------- */
  const X = typeof ROADFIX !== 'undefined' && ROADNET.on ? ROADFIX : {};
  for (const [b, x, z, a, w] of X.K || []) {
    const q = { b, x: x / 32, z: z / 32, ux: Math.cos(a / 1000), uz: Math.sin(a / 1000), hw: w / 20, w: w / 10 };
    ROADKIT.ramps.push(q);
    kerbRing(MAP.blocks[b], b);
  }
  for (const q of ROADKIT.ramps) {
    if (q.off) {
      cnt('dropped kerbs that do not fit');
      continue;
    }
    const e = DROP.deep + 0.1,
      x1 = q.x + q.ux * e,
      z1 = q.z + q.uz * e;
    RISE.addBox(Math.min(q.x, x1) - q.hw, Math.min(q.z, z1) - q.hw, Math.max(q.x, x1) + q.hw, Math.max(q.z, z1) + q.hw, q);
    into(q.x, q.z, { drop: q });
    put(q.x + q.ux, q.z + q.uz, q.hw + 0.25);
    cnt('dropped kerbs');
  }
  const zebras = new Grid(24);
  for (const [x, z, a, l, r, lit] of X.Z || []) {
    if (!(l + r)) continue;
    const q = { x: x / 8, z: z / 8, dx: Math.cos(a / 1000), dz: Math.sin(a / 1000), l: l / 10, r: r / 10, lit };
    zebras.addBox(q.x - 22, q.z - 22, q.x + 22, q.z + 22, q);
  }
  const onZebra = (x, z, m) => {
    const l = zebras.at(x, z);
    return (
      !!l &&
      l.some(q => {
        const u = (x - q.x) * q.dz - (z - q.z) * q.dx;
        return Math.abs((x - q.x) * q.dx + (z - q.z) * q.dz) < m && u < q.l + 1.5 && u > -q.r - 1.5;
      })
    );
  };
  /* ---------- a place at the kerb ---------- */
  /* the kerb beside a street, s metres on in direction d: where it is, outward normal, pavement */
  const kerb = (e, d, s, left) => {
    laneAt(e, d, s, 0, o);
    const k = left ? 1 : -1,
      nx = o.dz * k,
      nz = -o.dx * k;
    for (let w = 1.4; w < e.hw + 5; w += 0.3) {
      const b = blockAt(o.x + nx * w, o.z + nz * w);
      if (b < 0) continue;
      if (b >= medOff || MAP.btype[b] === 1) return null;
      let c = w;
      while (c > w - 0.3 && blockAt(o.x + nx * (c - 0.05), o.z + nz * (c - 0.05)) === b) c -= 0.05;
      return { x: o.x + nx * c, z: o.z + nz * c, nx, nz, b, w: c };
    }
    return null;
  };
  /* a free place for a post, back metres behind the kerb; wide: half the length of a board along the street */
  const spot = (e, d, s, left, back, wide = 0) => {
    for (const q of [0, 1.2, -1.2, 2.4, -2.4, 3.8, -3.8, 5.4, -5.4]) {
      const S = s + q;
      if (S < 2 || S > e.len - 2) continue;
      const k = kerb(e, d, S, left);
      if (!k) continue;
      const x = k.x + k.nx * back,
        z = k.z + k.nz * back;
      /* behind it somebody has to get past */ if (walk(x, z) !== k.b || walk(x + k.nx * 0.9, z + k.nz * 0.9) < 0) continue;
      let ok = true;
      for (const u of wide ? [-wide, 0, wide] : [0]) {
        const a = x + o.dx * u,
          b = z + o.dz * u;
        if (
          walk(a, b) < 0 ||
          walk(a - k.nx * 0.3, b - k.nz * 0.3) < 0 ||
          !clear(a, b, 0.24) ||
          swept(a, b, 0.7) ||
          held(a, b, 0.2) ||
          house(a, b, 0.3) >= 0 ||
          house(a + k.nx * 0.95, b + k.nz * 0.95, 0) >= 0 ||
          onZebra(a, b, 2.4)
        )
          ok = false;
      }
      if (ok) return { x, z, dx: o.dx, dz: o.dz, nx: k.nx, nz: k.nz, s: S, w: k.w };
    }
    return null;
  };
  const BANDS = [
    [srgb('#e8e6de'), srgb('#1b1a18')],
    [srgb('#e2b21c'), srgb('#1b1a18')],
    [srgb('#c9cbca'), srgb('#c9cbca')],
  ];
  const plates = new Map(),
    outline = k => {
      let P = plates.get(k);
      if (!P) plates.set(k, (P = RPLATE.make(k, k !== 'round')));
      return P;
    };
  const face = (k, x, y0, z, yaw, y, tilt) => {
    const [shape, h] = RSIGNS[k];
    ROADKIT.faces.push({
      key: k,
      P: shape === 'round' ? RPLATE.round(0.297, 20) : outline(shape),
      x,
      z,
      yaw,
      u: 0,
      o: 0.0418,
      y: y0 + y,
      w: h,
      h,
      glow: 0.03,
      tilt,
    });
  };
  /* a sign beside a street for those who drive in direction d (front 1), for those who come the other way (front -1), or along the street, seen from the road (front 0) */
  const sign = (k, e, d, s, left, front = 1) => {
    const p = spot(e, d, s, left, 0.44);
    if (!p) return false;
    const h = hash(e.i * 37 + s * 3 + (left ? 1 : 0)),
      yaw = (front ? Math.atan2(-p.dx * front, -p.dz * front) : Math.atan2(-p.nx, -p.nz)) + (h - 0.5) * 0.16,
      T = BANDS[h < 0.45 ? 0 : h < 0.75 ? 1 : 2],
      q = { m: RSIGNS[k][0], k, x: p.x, y: CURB, z: p.z, yaw, T };
    into(p.x, p.z, q);
    ROADKIT.signs.push(q);
    face(k, p.x, CURB, p.z, yaw, SIGN_Y, 0);
    put(p.x, p.z, 0.3);
    cnt(k);
    return true;
  };
  const degree = new Map();
  for (const e of MAP.edges) for (const n of [e.a, e.b]) if (e.cls !== 6 && e.cls !== 5) degree.set(n, (degree.get(n) || 0) + 1);
  const biggest = (e, n) => {
      let c = 9;
      for (const q of OUTS.get(n) || []) if (q !== e) c = Math.min(c, q.cls);
      return c;
    },
    OUTS = new Map();
  for (const e of MAP.edges)
    if (e.cls < 5)
      for (const n of [e.a, e.b]) {
        let l = OUTS.get(n);
        if (!l) OUTS.set(n, (l = []));
        l.push(e);
      }
  const bridge = e => {
      edgeAt(e, e.len / 2, o);
      return e.cls > 4 || e.quay || bridgeAt(o.x, o.z).on;
    },
    list = MAP.edges.filter(e => e.len > 24 && !bridge(e));
  /* ---------- street-name boards ---------- */
  const placed = [],
    lanes = new Map(),
    sheet = (key, q) => {
      if (!ROADSHEET.names.some(n => n.key === key)) ROADSHEET.names.push(Object.assign({ key }, q));
    },
    quarter = (x, z) => {
      let b = 1e9,
        r = null;
      for (const p of PLACES) {
        const q = hyp(p[0] - x, p[1] - z);
        if (q < b) {
          b = q;
          r = p;
        }
      }
      return r;
    };
  const board = (e, d, s, left, key, lane, no) => {
    const p = spot(e, d, s, left, 0.55, ROADBOARD.post);
    if (!p) return false;
    const yaw = Math.atan2(-p.nx, -p.nz),
      T = [srgb(lane ? RINK.green : RINK.blue), srgb(lane ? '#3f5a48' : hash(e.i) < 0.5 ? '#c9cbca' : '#2a2a28')],
      y = CURB,
      n = 100 + Math.floor(hash(e.i * 11 + 5) * 899),
      small = 'ABCD'[Math.floor(hash(e.i * 7 + 1) * 4)] + n;
    into(p.x, p.z, { m: 'name', x: p.x, y, z: p.z, yaw, T });
    ROADKIT.boards.push({ name: key, x: p.x, z: p.z, yaw, no });
    for (const a of [yaw, yaw + PI]) {
      const f = (k, u, v, w, h, out) => ROADKIT.faces.push({ key: k, x: p.x, z: p.z, yaw: a, u, o: out, y: y + v, w, h, glow: 0.02 });
      f(key, 0, ROADBOARD.y, ROADBOARD.w, ROADBOARD.h, 0.0125);
      if (lane) {
        const t = String(no),
          w = t.length > 1 ? 0.07 : 0.078;
        t.split('').forEach((c, i) => f('l' + c, 0.455 + (i - (t.length - 1) / 2) * w * 1.75, ROADBOARD.y + 0.004, w, 0.098, 0.0135));
      }
      small.split('').forEach((c, i) => f('n' + c, -0.105 + i * 0.066 + (i ? 0.012 : 0), ROADBOARD.ny, 0.03, 0.043, 0.0072));
    }
    for (const u of [-ROADBOARD.post, 0, ROADBOARD.post]) put(p.x + p.dx * u, p.z + p.dz * u, 0.35);
    placed.push([p.x, p.z, key + (no || '')]);
    cnt(lane ? 'lane boards' : 'street boards');
    return true;
  };
  const near = (x, z, key, r) => placed.some(q => (q[2] === key || !key) && Math.abs(q[0] - x) < r && Math.abs(q[1] - z) < r);
  for (const e of list) {
    const name = MAP.names[e.name] || '';
    if (!name || name === 'x' || !ROAD_DEV[name] || e.len < 30) continue;
    const gap = e.cls < 2 ? 190 : 120;
    for (const d of e.two ? [1, -1] : [1, 0]) {
      /* at a corner: 9 m after the crossing, and at the other end 9 m before it */ const D = d || 1,
        s = d ? 9 : e.len - 9,
        n = D > 0 === !!d ? e.a : e.b;
      if ((degree.get(n) || 0) < 3) continue;
      laneAt(e, D, s, 0, o);
      if (near(o.x, o.z, name, gap) || near(o.x, o.z, '', 9)) continue;
      sheet(name, { en: name, dev: ROAD_DEV[name] });
      board(e, D, s, true, name, false) || (e.two || e.cls > 1 ? board(e, D, s, false, name, false) : 0);
    }
  }
  for (const e of list) {
    if (e.name || e.cls < 3 || e.len < 55 || e.len > 420) continue;
    edgeAt(e, e.len / 2, o);
    const q = quarter(o.x, o.z),
      no = (lanes.get(q[2]) || 0) + 1;
    if (no > 60 || hash(e.i * 53 + 9) > 0.5) continue;
    const s = biggest(e, e.a) <= biggest(e, e.b) ? 7 : e.len - 7,
      key = 'lane ' + q[2];
    edgeAt(e, s, o);
    if (near(o.x, o.z, '', 34)) continue;
    if (board(e, 1, s, true, key, true, no) || board(e, 1, s, false, key, true, no)) {
      lanes.set(q[2], no);
      sheet(key, { en: q[2] + ' Lane No.', dev: q[3] + ' गल्ली क्र.', lane: true });
    }
  }
  /* ---------- speed humps ---------- */
  const flatAt = (x, z, r) => {
      for (let i = -1; i < 2; i++)
        for (let j = -1; j < 2; j++)
          for (const q of RASTA.flat.get(Math.floor(x / 72) + i + ',' + (Math.floor(z / 72) + j)) || [])
            if (hyp(q[3] - x, q[4] - z) < r) return true;
      return false;
    },
    parked = new Grid(16);
  PARKED.forEach(p => parked.addBox(p.x, p.z, p.x, p.z, p));
  const carBy = (x, z, r) => {
    const a = Math.floor(x / 16),
      b = Math.floor(z / 16);
    let n = 0;
    for (let i = -1; i < 2; i++)
      for (let j = -1; j < 2; j++) for (const p of parked.cell(a + i, b + j) || []) if (hyp(p.x - x, p.z - z) < r) n++;
    return n;
  };
  for (const e of list) {
    if (e.cls < 2 || e.cls > 4 || e.len < 64) continue;
    const h = hash(e.i * 61 + 17);
    if (h > (e.cls === 2 ? 0.3 : 0.34)) continue;
    const end = biggest(e, e.b),
      start = biggest(e, e.a);
    for (const s of [end < e.cls ? e.len - 17 : start < e.cls ? 17 : e.len * 0.5, e.len * 0.42, e.len * 0.6, e.len - 22, 22]) {
      if (s < 15 || s > e.len - 14) continue;
      edgeAt(e, s, o);
      const x = o.x,
        z = o.z,
        ux = o.dx,
        uz = o.dz,
        long = e.cls === 2;
      if (ROADKIT.humps.some(q => hyp(q.x - x, q.z - z) < 85) || railed(x, z, 6) || onZebra(x, z, 8)) continue;
      const a = kerb(e, 1, s, true),
        b = kerb(e, 1, s, false);
      if (!a || !b || a.w + b.w < 4.2 || a.w + b.w > 13) continue;
      const mid = (a.w - b.w) / 2,
        cx = x + uz * mid,
        cz = z - ux * mid,
        hw = (a.w + b.w) / 2 - 0.42;
      /* no open drain, cover, pothole, road works or parked car on it, and the kerbs run on straight */ let ok = true;
      for (let u = -hw; u <= hw + 0.1 && ok; u += 1.2)
        for (const t of long ? [-1.2, 0, 1.2] : [0]) {
          const X = cx + uz * u + ux * t,
            Z = cz - ux * u + uz * t;
          if (blockAt(X, Z) >= 0 || !LAND(X, Z) || flatAt(X, Z, 1.15) || !clear(X, Z, 0.5) || dipAt(X, Z) > 0) ok = false;
        }
      if (!ok || carBy(cx + uz * hw, cz - ux * hw, 3) || carBy(cx - uz * hw, cz + ux * hw, 3) || held(cx, cz, 4)) continue;
      const q = { e: e.i, s, x: cx, z: cz, ux, uz, hw, hl: long ? 1.55 : 0.19, h: long ? 0.085 : 0.05, k: long ? 1 : 0 };
      ROADKIT.humps.push(q);
      into(cx, cz, q);
      const r = hw + q.hl;
      RISE.addBox(cx - r, cz - r, cx + r, cz + r, q);
      cnt(long ? 'humps of asphalt' : 'humps of rubber');
      /* told in time */ if (e.cls < 4) {
        if (s > 34) sign('hump', e, 1, s - 24, true);
        if (e.two && e.len - s > 34) sign('hump', e, -1, e.len - s - 24, true);
      }
      break;
    }
  }
  /* ---------- keep left: on the noses of the dividers ---------- */
  MAP.medians.forEach((r, i) => {
    let A = 0,
      B = 0,
      m = 0;
    const n = r.length / 2,
      st = Math.max(1, n >> 5);
    for (let a = 0; a < n; a += st)
      for (let b = a + 1; b < n; b++) {
        const q = hyp(r[a * 2] - r[b * 2], r[a * 2 + 1] - r[b * 2 + 1]);
        if (q > m) {
          m = q;
          A = a;
          B = b;
        }
      }
    if (m < 14) return;
    for (const t of [A, B]) {
      const x = r[t * 2],
        z = r[t * 2 + 1];
      /* inwards: to the middle of what lies within five metres of the tip */ let cx = 0,
        cz = 0,
        k = 0;
      for (let u = 0.5; u < 5; u += 0.5)
        for (let a = 0; a < TAU; a += 0.2) {
          const X = x + Math.cos(a) * u,
            Z = z + Math.sin(a) * u;
          if (blockAt(X, Z) === medOff + i) {
            cx += X;
            cz += Z;
            k++;
          }
        }
      if (k < 6) continue;
      const l = hyp(cx / k - x, cz / k - z) || 1,
        ux = (cx / k - x) / l,
        uz = (cz / k - z) / l,
        /* further back where a bus swings over the tip */ q = swept(x + ux * 0.75, z + uz * 0.75, 0.6) ? 2.2 : 0.75,
        px = x + ux * q,
        pz = z + uz * q;
      if (swept(px, pz, 0.6)) continue;
      if (
        blockAt(px, pz) !== medOff + i ||
        blockAt(px + uz * 0.2, pz - ux * 0.2) !== medOff + i ||
        blockAt(px - uz * 0.2, pz + ux * 0.2) !== medOff + i
      )
        continue;
      if (!clear(px, pz, 0.2) || hash(i * 5 + t) > 0.86) continue;
      const yaw = Math.atan2(-ux, -uz);
      into(px, pz, { m: 'nose', x: px, y: 0.32, z: pz, yaw, T: BANDS[1] });
      ROADKIT.signs.push({ m: 'nose', k: 'left', x: px, y: 0.32, z: pz, yaw });
      face('stripes', px, 0.32, pz, yaw, 0.74, 0);
      face('left', px, 0.32, pz, yaw, 1.52, 0);
      put(px, pz, 0.3);
      cnt('keep left');
    }
  });
  /* ---------- traffic signs ---------- */
  /* the lights are not up yet when this is planned: a crossing has some if one of its zebras is guarded */
  const lights = n => (zebras.at(MAP.nx[n], MAP.nz[n]) || []).some(q => q.lit);
  for (const e of list) {
    const h = hash(e.i * 29 + 3),
      A = (degree.get(e.a) || 0) > 2,
      B = (degree.get(e.b) || 0) > 2;
    if (!e.two && e.len > 34 && h < (e.cls < 2 ? 0.3 : 0.42)) {
      /* one way: told at the mouth, forbidden at the other end */ if (B && biggest(e, e.b) <= e.cls + 1)
        sign('noentry', e, 1, e.len - 7.5, false, -1);
      if (A && e.cls > 1) sign('oneway', e, 1, 7.5, true, 0);
    }
    for (const d of e.two ? [1, -1] : [1]) {
      const n = d > 0 ? e.b : e.a,
        c = biggest(e, n),
        k = hash(e.i * 17 + d * 5 + 40);
      /* a small street meets a big one */ if (e.cls > 1 && c < 2 && c < e.cls && (degree.get(n) || 0) > 2 && k < 0.5 && !lights(n))
        sign(e.cls === 2 || k < 0.14 ? 'stop' : 'give', e, d, e.len - 5.5, true);
      if (e.cls < 3 && e.len > 88 && k > 0.38 && k < (e.cls < 2 ? 0.8 : 0.62))
        sign(e.cls === 0 ? 'slow50' : e.cls === 1 ? 'slow40' : 'slow30', e, d, 20 + k * 8, true);
    }
    if (e.cls < 3 && e.len > 80)
      for (let s = 40 + h * 30; s < e.len - 24; s += 130) {
        edgeAt(e, s, o);
        const l = kerb(e, 1, s, true);
        if (!l) continue;
        const cars = carBy(l.x, l.z, 11);
        if (cars > 2) h < 0.45 && sign('park', e, 1, s, true);
        else if (!cars && h > 0.35 && h < 0.75) sign('nopark', e, 1, s, true);
      }
  }
  /* a zebra without lights is announced */
  for (const [x, z, , l, r, lit] of X.Z || []) {
    if (lit || !(l + r)) continue;
    const q = nearestEdge(x / 8, z / 8, 9, e => e.cls < 3);
    if (!q || q.e.len < 24) continue;
    for (const d of q.e.two ? [1, -1] : [1]) {
      const s = (d > 0 ? q.s : q.e.len - q.s) - 21;
      if (s > 8) sign('zebra', q.e, d, s, true);
    }
  }
  /* quiet in front of the hospitals */
  for (const [, x, z, what] of typeof PLACES_ !== 'undefined' ? PLACES_ : []) {
    if (what !== 'c') continue;
    const q = nearestEdge(x, z, 60, e => e.cls < 4);
    if (q) for (const d of q.e.two ? [1, -1] : [1]) sign('nohorn', q.e, d, clamp((d > 0 ? q.s : q.e.len - q.s) - 20, 8, q.e.len - 6), true);
  }
}
/* the free-place tests are lent by the street plan; what is planned here comes last */
{
  let F = null;
  RASTA.first.push(q => {
    F = q;
  });
  const plan = planStreet;
  planStreet = function () {
    const first = !RASTA.done;
    plan();
    if (!first) return;
    clearTurns();
    planRoadKit(F);
  };
  const solid = solidStreet;
  solidStreet = function () {
    solid();
    for (const q of ROADKIT.signs) addPost(q.x, q.z, 0.045, q.m === 'nose' ? 2.2 : 2.7);
    for (const q of ROADKIT.boards)
      for (const u of [-ROADBOARD.post, ROADBOARD.post]) addPost(q.x + Math.cos(q.yaw) * u, q.z - Math.sin(q.yaw) * u, 0.045, 2.3);
  };
}
/* the writing: painted once the letters are there */
HOOK.load.push(async () => {
  await signFonts.p;
  const map = roadSheet(),
    m = MAT.sign.clone();
  m.onBeforeCompile = MAT.sign.onBeforeCompile;
  m.customProgramCacheKey = MAT.sign.customProgramCacheKey;
  m.map = map;
  const q = new THREE.Mesh(roadFaces(), m);
  q.receiveShadow = true;
  q.matrixAutoUpdate = false;
  q.layers.set(LAYER_NOREF);
  q.userData.lm = 'road signs';
  scene.add(q);
  ROADKIT.mesh = q;
});

/* ---------- traffic and people on humps and slabs ---------- */
{
  /* drivers brake for a hump and roll over it, everyone at his own pace */
  const PACE = { bus: 2.4, truck: 2.4, tanker: 2.4, tempo: 2.9, auto: 3.1, bike: 4.4, scooter: 4.2, cycle: 9, handcart: 9, luxe: 2.2 },
    by = new Map(),
    look = sense;
  sense = function (v, cd) {
    look(v, cd);
    if (!by.size) {
      if (!ROADKIT.humps.length) return;
      for (const q of ROADKIT.humps) by.set(q.e, (by.get(q.e) || []).concat(q));
    }
    const L = by.get(v.e.i);
    if (!L || v.cu >= 0) return;
    for (const q of L) {
      const far = (v.d > 0 ? q.s : v.e.len - q.s) - v.s,
        nose = far - v.S.hl * 0.7 - q.hl;
      if (nose > 34 || far < -v.S.hl * 0.7 - q.hl) continue;
      const slow = (PACE[v.type] || 3) * (q.k ? 1.15 : 1),
        k = Math.sqrt(slow * slow + 3.4 * Math.max(0, nose));
      if (k < v.want) v.want = k;
    }
  };
  /* and near you one sees each axle climb it */
  const deck = deckHeight;
  deckHeight = function (v, dt) {
    deck(v, dt);
    if (v.e.cls < 2 || v.e.cls === 6 || Math.abs(v.x - camera.position.x) + Math.abs(v.z - camera.position.z) > 90) return;
    const s = Math.sin(v.yaw),
      c = Math.cos(v.yaw),
      w = v.S.hl * 0.62,
      a = riseAt(v.x + s * w, v.z + c * w),
      b = riseAt(v.x - s * w, v.z - c * w);
    if (a <= 0 && b <= 0) return;
    v.y0 = Math.max(0, a + b) / 2;
    v.pitch0 = -Math.atan((Math.max(0, a) - Math.max(0, b)) / (2 * w));
  };
  /* walkers have the height of the pavement: on a slab they follow the slope */
  HOOK.sim.push(() => {
    if (!ROADKIT.ramps.length) return;
    const x = camera.position.x,
      z = camera.position.z;
    for (const p of PEDS) {
      if (Math.abs(p.x - x) + Math.abs(p.z - z) > 45 || p.inV || p.st === 'sit' || p.y > CURB + 0.05 || p.y < -0.05) continue;
      const r = riseAt(p.x, p.z);
      if (r < 0) p.y = Math.min(p.y, CURB + r + 0.01);
    }
  });
}
