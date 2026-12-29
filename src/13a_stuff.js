/* ============================================================
   13a  WHAT CLOTHES AND CARRIED THINGS ARE MADE OF: one stack of tiling pictures, painted at load.
   Cloth is painted in three inks: red = the wearer's first colour, green = the second, blue = gold thread (zari), so one weave
   serves every sari in the city. Things carry their own colours.
   ============================================================ */
const INKS = 19,
  ST = {},
  STM = {}; /* name -> layer, name -> metres one repeat covers */
[
  'plain',
  'silk',
  'silk2',
  'check',
  'check2',
  'flower',
  'flower2',
  'bandh',
  'bandh2',
  'chiff',
  'chiff2',
  'leher',
  'leher2',
  'madras',
  'gamcha',
  'cotton',
  'oil',
  'strand',
  'hivis',
  'web',
  'reflect',
  'paint',
  'steel',
  'wood',
  'cane',
  'jute',
  'card',
  'news',
  'leather',
  'marigold',
  'jasmine',
  'fish',
  'nuts',
  'bread',
  'coconut',
  'clay',
  'hair',
  'rubble',
  'print',
  'corn',
  'glassy',
  'bamboo',
].forEach((n, i) => {
  ST[n] = i;
  STM[n] = i < INKS ? 1.15 : 0.5;
});
Object.assign(STM, {
  plain: 0.5,
  cotton: 0.5,
  web: 0.2,
  hivis: 0.5,
  strand: 0.5,
  reflect: 0.3,
  paint: 0.6,
  steel: 0.4,
  wood: 0.6,
  cane: 0.22,
  jute: 0.3,
  card: 0.5,
  news: 0.42,
  leather: 0.3,
  marigold: 0.2,
  jasmine: 0.12,
  fish: 0.26,
  nuts: 0.12,
  bread: 0.16,
  coconut: 0.3,
  clay: 0.3,
  hair: 0.16,
  rubble: 0.3,
  print: 0.3,
  corn: 0.12,
  glassy: 0.3,
  bamboo: 0.4,
});
function makeStuff() {
  const S = Q.level > 2 ? 1024 : 512,
    names = Object.keys(ST),
    gl = renderer.getContext(),
    t = new THREE.DataArrayTexture(null, S, S, names.length);
  t.format = THREE.RGBAFormat;
  t.type = THREE.UnsignedByteType;
  t.colorSpace = THREE.NoColorSpace;
  t.generateMipmaps = true;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.anisotropy = 8;
  t.source.dataReady = false;
  t.needsUpdate = true;
  renderer.initTexture(t);
  const h = renderer.properties.get(t).__webglTexture;
  const c = cv(S),
    g = c.getContext('2d', { willReadFrequently: false }),
    R = RNG(4242),
    TA = '#f00',
    TB = '#0f0',
    ZA = '#00f';
  /* overlays: threads, grain, blotches (all tile) */
  const over = (n, f) => {
    const q = cv(n),
      x = q.getContext('2d'),
      d = x.createImageData(n, n);
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const v = clamp(f(i, j) * 255, 0, 255),
          k = (j * n + i) * 4;
        d.data[k] = d.data[k + 1] = d.data[k + 2] = v;
        d.data[k + 3] = 255;
      }
    x.putImageData(d, 0, 0);
    return q;
  };
  const ln = new Float32Array(512).map(() => R()),
    ln2 = new Float32Array(512).map(() => R()),
    nz = fbm(256, 4, 4, 5, 311),
    nf = fbm(256, 16, 16, 4, 77);
  const thread = over(512, (i, j) => 0.8 + 0.1 * ln[i] + 0.1 * ln2[j] - 0.1 * (((i >> 1) + (j >> 1)) & 1)),
    grain = over(256, (i, j) => 0.72 + 0.28 * nf[j * 256 + i]),
    blot = over(256, (i, j) => 0.62 + 0.4 * nz[j * 256 + i]);
  const mul = (q, k = 1) => {
    g.globalCompositeOperation = 'multiply';
    g.drawImage(q, 0, 0, S * k, S * k);
    if (k < 1)
      for (let x = 0; x < 1 / k; x++) for (let y = 0; y < 1 / k; y++) if (x + y) g.drawImage(q, x * S * k, y * S * k, S * k, S * k);
    g.globalCompositeOperation = 'source-over';
  };
  const fill = (col, x = 0, y = 0, w = 1, q = 1) => {
      g.fillStyle = col;
      g.fillRect(x * S, y * S, w * S, q * S);
    },
    dot = (x, y, r, col) => {
      g.fillStyle = col;
      for (const a of [-1, 0, 1])
        for (const b of [-1, 0, 1]) {
          if (x + a < -r || x + a > 1 + r || y + b < -r || y + b > 1 + r) continue;
          g.beginPath();
          g.ellipse((x + a) * S, (y + b) * S, r * S, r * S, 0, 0, TAU);
          g.fill();
        }
    };
  const poly = (P, col) => {
    g.fillStyle = col;
    g.beginPath();
    P.forEach(p => g.lineTo(p[0] * S, p[1] * S));
    g.closePath();
    g.fill();
  };
  const paisley = (x, y, s, r, col, in_) => {
    g.save();
    g.translate(x * S, y * S);
    g.rotate(r);
    g.scale(s * S, s * S);
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(0, -1);
    g.bezierCurveTo(0.9, -0.9, 0.95, 0.5, 0.1, 0.7);
    g.bezierCurveTo(-0.7, 0.75, -0.85, -0.1, -0.3, -0.3);
    g.bezierCurveTo(-0.05, -0.5, -0.2, -0.8, 0, -1);
    g.fill();
    if (in_) {
      g.fillStyle = in_;
      g.beginPath();
      g.ellipse(0.08, 0.18, 0.3, 0.34, 0, 0, TAU);
      g.fill();
    }
    g.restore();
  };
  const flower = (x, y, s, col, mid, n = 5) => {
    for (const a of [-1, 0, 1])
      for (const b of [-1, 0, 1]) {
        const X = x + a,
          Y = y + b;
        if (X < -s * 2 || X > 1 + s * 2 || Y < -s * 2 || Y > 1 + s * 2) continue;
        const r0 = x * 40;
        g.fillStyle = col;
        for (let i = 0; i < n; i++) {
          const q = r0 + (i / n) * TAU;
          g.beginPath();
          g.ellipse((X + Math.cos(q) * s * 0.62) * S, (Y + Math.sin(q) * s * 0.62) * S, s * 0.52 * S, s * 0.34 * S, q, 0, TAU);
          g.fill();
        }
        g.fillStyle = mid;
        g.beginPath();
        g.arc(X * S, Y * S, s * 0.24 * S, 0, TAU);
        g.fill();
      }
  };
  /* a woven border along one edge: ground, gold lines, a running motif */
  const border = (w, ground, o = {}) => {
    for (const [y, d] of [
      [0, 1],
      [1, -1],
    ]) {
      const k = d > 0 ? w : w * (o.top ?? 0.5),
        Y = v => (d > 0 ? v * k : 1 - v * k),
        band = (a, b, col) => fill(col, 0, Math.min(Y(a), Y(b)), 1, Math.abs(b - a) * k);
      band(0, 1, ground);
      if (o.zari !== 0) {
        band(0.03, 0.14, ZA);
        band(0.8, 0.93, ZA);
        band(0.18, 0.21, ZA);
        band(0.73, 0.76, ZA);
      }
      const n = o.n || 24;
      if (o.motif === 'temple')
        for (let i = 0; i < n; i++) {
          const x = i / n,
            e = 1 / n;
          poly(
            [
              [x, Y(0.93)],
              [x + e / 2, Y(1.42)],
              [x + e, Y(0.93)],
            ],
            ZA,
          );
        }
      if (o.motif && d > 0)
        for (let i = 0; i < n; i++) {
          const x = (i + 0.5) / n;
          o.motif === 'dots' ? dot(x, Y(0.47), k * 0.13, ZA) : paisley(x, Y(0.47), k * 0.2, i & 1 ? 0 : PI, ZA, ground);
        }
    }
  };
  const D = {
    plain() {
      fill('#ececec');
      mul(grain);
    },
    cotton() {
      fill(TA);
      mul(thread);
      mul(blot);
    },
    strand() {
      fill('#8c0000');
      g.globalAlpha = 0.7;
      for (let i = 0; i < 1500; i++) {
        const k = R.r(50, 255) | 0;
        g.strokeStyle = `rgb(${k},0,0)`;
        g.lineWidth = S * R.r(0.0012, 0.004);
        const x = R.r(-0.05, 1.05),
          y = R.r(-0.2, 0.9);
        g.beginPath();
        g.moveTo(x * S, y * S);
        g.bezierCurveTo(
          (x + R.r(-0.02, 0.02)) * S,
          (y + 0.1) * S,
          (x + R.r(-0.03, 0.03)) * S,
          (y + 0.2) * S,
          (x + R.r(-0.03, 0.03)) * S,
          (y + 0.3) * S,
        );
        g.stroke();
      }
      g.globalAlpha = 1;
    },
    web() {
      fill('#e8e8e8');
      for (let i = 0; i < 24; i++) {
        fill(i & 1 ? '#b9b9b9' : '#f2f2f2', i / 24, 0, 1 / 24, 1);
      }
      g.globalAlpha = 0.35;
      for (let i = 0; i < 48; i += 2) fill('#777', 0, i / 48, 1, 1 / 48);
      g.globalAlpha = 1;
    },
    silk() {
      fill(TA);
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 8; j++) {
          const x = (i + (j & 1) * 0.5) / 8,
            y = 0.16 + j * 0.1;
          if (y > 0.93) continue;
          dot(x, y, 0.008, ZA);
          for (const [a, b] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ])
            dot(x + a * 0.013, y + b * 0.013, 0.0045, ZA);
        }
      border(0.105, TB, { motif: 'temple', n: 26 });
      mul(thread, 0.5);
    },
    silk2() {
      fill(TB);
      for (let i = 0; i < 5; i++) {
        const x = 0.69 + i * 0.062;
        fill(ZA, x, 0, 0.01 + 0.008 * (i & 1), 1);
        fill(ZA, x + 0.026, 0, 0.003, 1);
      }
      for (let j = 0; j < 9; j++) for (let i = 0; i < 2; i++) paisley(0.735 + i * 0.125, (j + 0.5) / 9, 0.04, i ? PI / 2 : -PI / 2, ZA, TA);
      for (let j = 0; j < 30; j++)
        poly(
          [
            [0.985, j / 30],
            [1, (j + 0.5) / 30],
            [0.985, (j + 1) / 30],
          ],
          ZA,
        );
      border(0.105, TB, { motif: 'temple', n: 26 });
      mul(thread, 0.5);
    },
    check() {
      fill(TA);
      g.globalAlpha = 0.38;
      for (let i = 0; i < 40; i++) {
        fill(TB, i / 40, 0, 0.004, 1);
        fill(TB, 0, i / 40, 1, 0.004);
      }
      g.globalAlpha = 0.8;
      for (let i = 0; i < 10; i++) {
        fill(TB, i / 10, 0, 0.003, 1);
        fill(TB, 0, i / 10, 1, 0.003);
      }
      g.globalAlpha = 1;
      border(0.085, TB, { n: 40, top: 0.8, motif: 'dots' });
      mul(thread, 0.5);
    },
    check2() {
      D.check();
      for (let i = 0; i < 4; i++) fill(TB, 0.7 + i * 0.075, 0, 0.038, 1);
      for (let i = 0; i < 4; i++) fill(ZA, 0.744 + i * 0.075, 0, 0.006, 1);
      mul(thread, 0.5);
    },
    flower() {
      fill(TA);
      const r = RNG(9);
      for (let i = 0; i < 30; i++) {
        const x = r(),
          y = r(),
          s = r.r(0.022, 0.05);
        for (let q = 0; q < 3; q++) {
          const a = r() * TAU;
          g.globalAlpha = 0.55;
          g.fillStyle = '#7a0000';
          g.beginPath();
          g.ellipse((x + Math.cos(a) * s * 1.5) * S, (y + Math.sin(a) * s * 1.5) * S, s * 0.8 * S, s * 0.26 * S, a, 0, TAU);
          g.fill();
          g.globalAlpha = 1;
        }
        flower(x, y, s, TB, '#a00000', 5 + (i % 3));
      }
      for (let i = 0; i < 60; i++) dot(r(), r(), 0.004, TB);
      border(0.035, TB, { zari: 0, top: 1 });
      mul(thread);
    },
    flower2() {
      D.flower();
      for (let i = 0; i < 6; i++) fill(TB, 0.72 + i * 0.045, 0, 0.007, 1);
    },
    bandh() {
      fill(TA);
      for (let i = 0; i < 9; i++)
        for (let j = 0; j < 9; j++) {
          const x = (i + 0.5) / 9,
            y = (j + 0.5) / 9;
          for (let q = 0; q < 12; q++) {
            const a = (q / 12) * TAU,
              e = 0.036 / (Math.abs(Math.cos(a)) + Math.abs(Math.sin(a)));
            dot(x + Math.cos(a) * e, y + Math.sin(a) * e, 0.0042, TB);
          }
          dot(x, y, 0.005, TB);
        }
      border(0.05, TB, { n: 34 });
      mul(thread, 0.5);
    },
    bandh2() {
      D.bandh();
      for (let i = 0; i < 26; i++) for (let j = 0; j < 40; j++) dot(0.7 + i * 0.0115, (j + (i & 1) * 0.5) / 40, 0.0034, TB);
      fill(ZA, 0.972, 0, 0.012, 1);
    },
    chiff() {
      fill(TA);
      mul(blot);
      fill(TB, 0, 0, 1, 0.022);
      fill(ZA, 0, 0.004, 1, 0.006);
      fill(TB, 0, 0.978, 1, 0.022);
      fill(ZA, 0, 0.99, 1, 0.006);
      mul(thread);
    },
    chiff2() {
      D.chiff();
      for (let i = 0; i < 3; i++) {
        fill(TB, 0.8 + i * 0.06, 0, 0.022, 1);
        fill(ZA, 0.808 + i * 0.06, 0, 0.005, 1);
      }
    },
    leher() {
      fill(TA);
      for (let i = -12; i < 24; i++)
        poly(
          [
            [i / 12, 0],
            [i / 12 + 0.035, 0],
            [i / 12 + 1.035, 1],
            [i / 12 + 1, 1],
          ],
          TB,
        );
      border(0.045, TB, { n: 30, top: 1 });
      mul(thread, 0.5);
    },
    leher2() {
      D.leher();
      fill(ZA, 0.93, 0, 0.02, 1);
      fill(TB, 0.95, 0, 0.05, 1);
    },
    madras() {
      fill(TA);
      const r = RNG(5);
      g.globalAlpha = 0.62;
      for (let i = 0; i < 9; i++) {
        const x = i / 9;
        fill(TB, x, 0, 0.04, 1);
        fill('#ff9000', x + 0.058, 0, 0.005, 1);
        fill('#300', x + 0.078, 0, 0.01, 1);
      }
      g.globalAlpha = 0.45;
      for (let i = 0; i < 9; i++) {
        const x = i / 9;
        fill(TB, 0, x, 1, 0.04);
        fill('#ff9000', 0, x + 0.058, 1, 0.005);
        fill('#300', 0, x + 0.078, 1, 0.01);
      }
      g.globalAlpha = 1;
      mul(thread, 0.5);
    },
    oil() {
      /* oilskin: smooth, with soft folds from the packet */ fill('#e80000');
      for (let i = 0; i < 26; i++) {
        const x = R(),
          y = R(),
          l = R.r(0.1, 0.35),
          a = R.r(-0.5, 0.5) + (R.b(0.5) ? PI / 2 : 0);
        for (const [o, c, w] of [
          [0, '#a80000', 0.01],
          [0.006, '#ff0000', 0.006],
        ]) {
          g.globalAlpha = 0.35;
          g.strokeStyle = c;
          g.lineWidth = S * w;
          for (const ox of [-1, 0, 1])
            for (const oy of [-1, 0, 1]) {
              g.beginPath();
              g.moveTo((x + ox) * S, (y + oy + o) * S);
              g.lineTo((x + ox + Math.cos(a) * l) * S, (y + oy + o + Math.sin(a) * l) * S);
              g.stroke();
            }
        }
      }
      g.globalAlpha = 1;
      mul(blot);
    },
    gamcha() {
      fill(TB);
      for (let i = 0; i < 44; i += 2) {
        g.globalAlpha = 0.6;
        fill(TA, i / 44, 0, 1 / 44, 1);
        fill(TA, 0, i / 44, 1, 1 / 44);
      }
      g.globalAlpha = 1;
      for (const x of [0.02, 0.93]) fill(TA, 0, x, 1, 0.05);
      mul(thread, 0.5);
    },
    hivis() {
      fill(TA);
      for (let i = 0; i < 64; i++)
        for (let j = 0; j < 64; j += 1)
          if ((i + j) & 1) {
            g.globalAlpha = 0.22;
            fill('#600000', i / 64, j / 64, 1 / 64, 1 / 64);
          }
      g.globalAlpha = 1;
      mul(blot);
    },
    reflect() {
      fill('#c9ccd0');
      for (let i = 0; i < 24; i++)
        for (let j = 0; j < 24; j++)
          if ((i + j) & 1)
            poly(
              [
                [i / 24, j / 24],
                [(i + 1) / 24, j / 24],
                [(i + 0.5) / 24, (j + 1) / 24],
              ],
              '#dfe3e8',
            );
    },
    paint() {
      fill('#e9e9e9');
      mul(blot);
      g.globalAlpha = 0.5;
      for (let i = 0; i < 60; i++) {
        const x = R(),
          y = R(),
          l = R.r(0.01, 0.06);
        g.strokeStyle = R.b(0.5) ? '#fff' : '#6a6a6a';
        g.lineWidth = S * 0.0016;
        g.beginPath();
        g.moveTo(x * S, y * S);
        g.lineTo((x + l) * S, (y + R.r(-0.02, 0.02)) * S);
        g.stroke();
      }
      g.globalAlpha = 0.55;
      for (let i = 0; i < 14; i++) dot(R(), R(), R.r(0.004, 0.012), '#7a5a44');
      g.globalAlpha = 1;
    },
    steel() {
      fill('#e2e2e2');
      g.globalAlpha = 0.1;
      for (let i = 0; i < 420; i++) fill(R.b(0.5) ? '#fff' : '#555', 0, R(), 1, R.r(0.001, 0.004));
      g.globalAlpha = 1;
      mul(blot);
    },
    wood() {
      for (let k = 0; k < 5; k++) {
        const b = R.r(0.78, 1);
        fill(`rgb(${230 * b},${196 * b},${150 * b})`, 0, k / 5, 1, 1 / 5);
        g.globalAlpha = 0.28;
        for (let i = 0; i < 46; i++) {
          g.strokeStyle = R.b(0.5) ? '#5a3a1e' : '#8a6238';
          g.lineWidth = S * R.r(0.0008, 0.003);
          const y = (k + R()) / 5;
          g.beginPath();
          g.moveTo(0, y * S);
          g.bezierCurveTo(0.33 * S, (y + R.r(-0.008, 0.008)) * S, 0.66 * S, (y + R.r(-0.008, 0.008)) * S, S, y * S);
          g.stroke();
        }
        g.globalAlpha = 1;
        fill('#3a2412', 0, k / 5, 1, 0.005);
        for (const x of [0.04, 0.95]) dot(x, (k + 0.5) / 5, 0.006, '#4a4038');
      }
      mul(blot);
    },
    cane() {
      fill('#7a5128');
      const n = 12;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const v = (i + j) & 1,
            x = i / n,
            y = j / n,
            e = 1 / n,
            k = R.r(0.82, 1.05),
            a = g.createLinearGradient(v ? x * S : 0, v ? 0 : y * S, v ? (x + e) * S : 0, v ? 0 : (y + e) * S);
          const q = m => `rgb(${Math.min(255, 214 * k * m)},${Math.min(255, 168 * k * m)},${Math.min(255, 104 * k * m)})`;
          a.addColorStop(0, q(0.45));
          a.addColorStop(0.5, q(1.08));
          a.addColorStop(1, q(0.45));
          g.fillStyle = a;
          g.fillRect((x + (v ? 0.004 : 0)) * S, (y + (v ? 0 : 0.004)) * S, (e - (v ? 0.008 : 0)) * S, (e - (v ? 0 : 0.008)) * S);
        }
      mul(grain);
    },
    jute() {
      fill('#c9a873');
      const n = 48;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const k = ((i + j) & 1 ? 0.74 : 1) * R.r(0.82, 1.08);
          fill(`rgb(${206 * k},${172 * k},${118 * k})`, i / n, j / n, 1 / n - 0.003, 1 / n - 0.003);
        }
      mul(blot);
      g.globalAlpha = 0.5;
      g.strokeStyle = '#e8cfa0';
      g.lineWidth = 1;
      for (let i = 0; i < 80; i++) {
        const x = R(),
          y = R();
        g.beginPath();
        g.moveTo(x * S, y * S);
        g.lineTo((x + R.r(-0.03, 0.03)) * S, (y + R.r(-0.03, 0.03)) * S);
        g.stroke();
      }
      g.globalAlpha = 1;
    },
    card() {
      fill('#d9b98c');
      g.globalAlpha = 0.12;
      for (let i = 0; i < 90; i++) fill(i & 1 ? '#fff' : '#6b4a26', i / 90, 0, 1 / 180, 1);
      g.globalAlpha = 1;
      mul(blot);
      fill('#c7b08a', 0, 0.46, 1, 0.08);
      g.globalAlpha = 0.6;
      g.strokeStyle = '#4a3420';
      g.lineWidth = S * 0.004;
      g.strokeRect(0.14 * S, 0.12 * S, 0.12 * S, 0.16 * S);
      g.beginPath();
      g.moveTo(0.2 * S, 0.25 * S);
      g.lineTo(0.2 * S, 0.15 * S);
      g.lineTo(0.17 * S, 0.19 * S);
      g.moveTo(0.2 * S, 0.15 * S);
      g.lineTo(0.23 * S, 0.19 * S);
      g.stroke();
      g.globalAlpha = 1;
    },
    news() {
      fill('#e4dfd0');
      mul(blot);
      g.fillStyle = '#23201c';
      for (let c0 = 0; c0 < 4; c0++)
        for (let r0 = 0; r0 < 44; r0++) {
          const y = 0.16 + r0 * 0.019,
            x = 0.02 + c0 * 0.245;
          if ((c0 === 1 && r0 > 4 && r0 < 20) || (c0 === 2 && r0 > 4 && r0 < 20)) continue;
          g.globalAlpha = 0.62;
          let q = x;
          const e = x + 0.225 * (r0 % 9 === 8 ? 0.5 : 1);
          while (q < e) {
            const w = R.r(0.008, 0.028);
            g.fillRect(q * S, y * S, Math.min(w, e - q) * S, 0.008 * S);
            q += w + 0.005;
          }
        }
      g.globalAlpha = 1;
      fill('#2a2622', 0.02, 0.04, 0.7, 0.05);
      fill('#8d1f1a', 0.76, 0.04, 0.22, 0.05);
      fill('#3a352e', 0.02, 0.112, 0.95, 0.016);
      fill('#8f8a7e', 0.27, 0.25, 0.465, 0.27);
      fill('#5f6a6e', 0.29, 0.27, 0.425, 0.12);
      fill('#b9a98c', 0.36, 0.34, 0.1, 0.17);
      fill('#a4937c', 0.54, 0.36, 0.12, 0.15);
    },
    leather() {
      fill('#dcdcdc');
      for (let i = 0; i < 2600; i++) {
        g.globalAlpha = 0.35;
        dot(R(), R(), R.r(0.002, 0.006), R.b(0.5) ? '#8a8a8a' : '#fff');
      }
      g.globalAlpha = 1;
      mul(blot);
      g.setLineDash([S * 0.012, S * 0.008]);
      g.strokeStyle = '#fff';
      g.lineWidth = S * 0.004;
      for (const y of [0.03, 0.97]) {
        g.beginPath();
        g.moveTo(0, y * S);
        g.lineTo(S, y * S);
        g.stroke();
      }
      g.setLineDash([]);
    },
    marigold() {
      fill('#7a3a00');
      for (let i = 0; i < 150; i++) {
        const x = R(),
          y = R(),
          s = R.r(0.05, 0.075),
          o = R.b(0.6);
        for (let k = 3; k > 0; k--)
          flower(
            x,
            y,
            (s * k) / 3,
            k === 3 ? (o ? '#c65f04' : '#d89a06') : k === 2 ? (o ? '#ee8210' : '#f4bc18') : o ? '#ffa62e' : '#ffd84a',
            '#8a4a00',
            9,
          );
      }
    },
    jasmine() {
      fill('#3f5a2a');
      for (let i = 0; i < 190; i++) flower(R(), R(), R.r(0.035, 0.05), R.b(0.85) ? '#f4f1e2' : '#dcd8bf', '#d9cf8a', 6);
    },
    fish() {
      fill('#3c464c');
      for (let i = 0; i < 70; i++) {
        const x = R(),
          y = R(),
          a = R.r(-0.7, 0.7),
          l = R.r(0.13, 0.18),
          k = R.r(0.75, 1.05);
        for (const ox of [-1, 0, 1])
          for (const oy of [-1, 0, 1]) {
            if (x + ox < -0.2 || x + ox > 1.2 || y + oy < -0.2 || y + oy > 1.2) continue;
            g.save();
            g.translate((x + ox) * S, (y + oy) * S);
            g.rotate(a);
            const gr = g.createLinearGradient(0, -0.04 * S, 0, 0.04 * S);
            gr.addColorStop(0, `rgb(${70 * k},${88 * k},${104 * k})`);
            gr.addColorStop(0.45, `rgb(${196 * k},${206 * k},${212 * k})`);
            gr.addColorStop(1, `rgb(${238 * k},${236 * k},${228 * k})`);
            g.fillStyle = gr;
            g.beginPath();
            g.moveTo(-l * S, 0);
            g.quadraticCurveTo(-0.2 * l * S, -0.048 * S, 0.7 * l * S, -0.008 * S);
            g.lineTo(l * S, -0.035 * S);
            g.lineTo(0.9 * l * S, 0);
            g.lineTo(l * S, 0.035 * S);
            g.lineTo(0.7 * l * S, 0.008 * S);
            g.quadraticCurveTo(-0.2 * l * S, 0.048 * S, -l * S, 0);
            g.fill();
            g.fillStyle = '#111';
            g.beginPath();
            g.arc(-0.82 * l * S, -0.006 * S, 0.006 * S, 0, TAU);
            g.fill();
            g.restore();
          }
      }
    },
    nuts() {
      fill('#6b4322');
      for (let i = 0; i < 420; i++) {
        const k = R.r(0.75, 1.1),
          x = R(),
          y = R();
        dot(x, y, R.r(0.022, 0.034), `rgb(${150 * k},${96 * k},${52 * k})`);
        dot(x - 0.008, y - 0.008, 0.01, `rgb(${206 * k},${152 * k},${100 * k})`);
      }
    },
    bread() {
      fill('#8a5524');
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 5; j++) {
          const x = ((i + 0.5) / 5) * S,
            y = ((j + 0.5) / 5) * S,
            q = g.createRadialGradient(x - 0.02 * S, y - 0.02 * S, 0, x, y, 0.12 * S);
          q.addColorStop(0, '#e2a45a');
          q.addColorStop(0.6, '#c47d36');
          q.addColorStop(1, '#8a5222');
          g.fillStyle = q;
          g.beginPath();
          g.roundRect(x - 0.094 * S, y - 0.094 * S, 0.188 * S, 0.188 * S, 0.06 * S);
          g.fill();
        }
      mul(grain);
    },
    coconut() {
      fill('#6f9a4a');
      mul(blot);
      g.globalAlpha = 0.4;
      for (let i = 0; i < 90; i++) {
        g.strokeStyle = R.b(0.6) ? '#4f7a34' : '#a9b868';
        g.lineWidth = S * R.r(0.002, 0.008);
        const x = R();
        g.beginPath();
        g.moveTo(x * S, 0);
        g.quadraticCurveTo((x + R.r(-0.04, 0.04)) * S, S / 2, x * S, S);
        g.stroke();
      }
      g.globalAlpha = 0.5;
      for (let i = 0; i < 12; i++) dot(R(), R(), R.r(0.01, 0.03), '#8a7440');
      g.globalAlpha = 1;
    },
    clay() {
      fill('#e8b48c');
      mul(blot);
      mul(grain);
    },
    hair() {
      fill('#8a8a8a');
      g.globalAlpha = 0.6;
      for (let i = 0; i < 900; i++) {
        const k = R.r(40, 235);
        g.strokeStyle = `rgb(${k},${k},${k})`;
        g.lineWidth = S * R.r(0.001, 0.004);
        const x = R.r(-0.1, 1.1);
        g.beginPath();
        g.moveTo(x * S, 0);
        g.bezierCurveTo((x + R.r(-0.03, 0.03)) * S, 0.3 * S, (x + R.r(-0.03, 0.03)) * S, 0.7 * S, x * S, S);
        g.stroke();
      }
      g.globalAlpha = 1;
    },
    rubble() {
      fill('#6a6258');
      for (let i = 0; i < 260; i++) {
        const k = R.r(0.6, 1.15),
          x = R(),
          y = R(),
          r = R.r(0.012, 0.045),
          P = [];
        for (let q = 0; q < 6; q++) {
          const a = (q / 6) * TAU + R();
          P.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
        }
        poly(P, `rgb(${168 * k},${154 * k},${136 * k})`);
      }
      mul(grain);
    },
    print() {
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 3; j++) {
          const x = i / 4,
            y = j / 3;
          fill(R.p(['#b3261e', '#1f5f8b', '#d79b1f', '#2f7a4e', '#6a3a7a', '#d9d2c2', '#c25a1f']), x + 0.008, y + 0.008, 0.234, 0.317);
          fill('#efe9da', x + 0.03, y + 0.04, 0.19, 0.05);
          fill('#20201e', x + 0.04, y + 0.055, 0.13, 0.012);
          dot(x + 0.125, y + 0.2, 0.06, R.p(['#e8c79a', '#c9925e', '#e9e2cf']));
          fill('#20201e', x + 0.03, y + 0.29, 0.12, 0.01);
        }
      mul(blot);
    },
    corn() {
      fill('#caa030');
      for (let i = 0; i < 16; i++)
        for (let j = 0; j < 16; j++) {
          const k = R.r(0.75, 1.1),
            b = R.b(0.18);
          dot(
            (i + 0.5) / 16,
            (j + (i & 1) * 0.5) / 16,
            0.029,
            b ? `rgb(${120 * k},${74 * k},${30 * k})` : `rgb(${240 * k},${196 * k},${80 * k})`,
          );
        }
    },
    glassy() {
      fill('#f0f4f4');
      mul(blot);
    },
    bamboo() {
      fill('#c9a866');
      g.globalAlpha = 0.3;
      for (let i = 0; i < 160; i++) fill(R.b(0.5) ? '#8a6a34' : '#ecd49a', 0, R(), 1, R.r(0.001, 0.005));
      g.globalAlpha = 1;
      for (const x of [0.2, 0.7]) {
        fill('#6e5328', x, 0, 0.012, 1);
        fill('#e6cc92', x + 0.012, 0, 0.012, 1);
      }
      mul(blot);
    },
  };
  names.forEach((n, i) => {
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    D[n]();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, h);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, S, S, 1, gl.RGBA, gl.UNSIGNED_BYTE, c);
  });
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  renderer.resetState();
  return t;
}
