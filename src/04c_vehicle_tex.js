/* ============================================================
   04c  VEHICLE TEXTURES: one array of 28 sheets, painted in code while the game loads
        colour (square root of a tint, 0.707 = leave the part's own colour alone) + cavity, and normal.xy + roughness + metal
        which part uses which sheet, and where the lettering sits on it, comes from the models (veh/kit.py, veh/atlas.py -> veh.json)
   ============================================================ */
const VTX = { a: { value: null }, n: { value: null }, S: 0 };
/* metres covered by one repeat, sheet by sheet, for parts without their own uv */
const VTEX_M = {
  plain: 0.6,
  paint: 0.5,
  chrome: 0.3,
  steel: 0.5,
  cast: 0.2,
  rubber: 0.3,
  plastic: 0.2,
  rexine: 0.4,
  print: 0.5,
  cloth: 0.15,
  carpet: 0.25,
  canvas: 0.8,
  chequer: 0.3,
  planks: 0.9,
  rust: 0.5,
  mesh: 0.05,
  lens: 0.05,
  jute: 0.2,
  panel: 1,
  beads: 0.25,
  crack: 0.42,
};
async function makeVehicleTextures(S, T, pause) {
  const P = S * S,
    NL = T.tex.length,
    A = new Uint8Array(P * 4 * NL),
    B = new Uint8Array(P * 4 * NL),
    Z = S / 1024,
    id = n => T.tex.indexOf(n);
  const n1 = fbm(S, 4, 4, 6, 2101),
    n2 = fbm(S, 16, 16, 5, 2111, 0.6),
    n3 = fbm(S, 64, 64, 3, 2121, 0.7),
    wh = fbm(S, S / 2, S / 2, 1, 2131),
    st = fbm(S, 40, 3, 5, 2141);
  const alb = new Float32Array(P * 3),
    h = new Float32Array(P),
    ro = new Float32Array(P),
    me = new Float32Array(P),
    ao = new Float32Array(P),
    o = [1, 1, 1, 0.5, 0.5, 1, 1];
  const code = t => (t <= 0 ? 0 : t >= 2 ? 255 : Math.sqrt(t * 0.5) * 255);
  /* a tiling sheet: fn(u, v, pixel, o) writes tint rgb, height, roughness (.5 = the part's own), metal, cavity */
  const lay = (name, str, fn) => {
    for (let y = 0, i = 0; y < S; y++)
      for (let x = 0; x < S; x++, i++) {
        o[0] = o[1] = o[2] = 1;
        o[3] = o[4] = 0.5;
        o[5] = o[6] = 1;
        fn(x / S, y / S, i, o);
        alb[i * 3] = code(o[0]);
        alb[i * 3 + 1] = code(o[1]);
        alb[i * 3 + 2] = code(o[2]);
        h[i] = o[3];
        ro[i] = clamp(o[4], 0, 1) * 255;
        me[i] = clamp(o[5], 0, 1) * 255;
        ao[i] = clamp(o[6], 0, 1) * 255;
      }
    packLayer(S, alb, h, ro, me, ao, str * Z, A, B, id(name) * P * 4);
  };
  /* some sheets hold plain numbers in the colour channels: write those bytes as they are */
  const raw = (name, fn) => {
    const q = id(name) * P * 4;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) fn(y * S + x, q + ((S - 1 - y) * S + x) * 4);
  };
  const set = (o, r, g, b, k = 1) => {
      o[0] = r * k;
      o[1] = g * k;
      o[2] = b * k;
    },
    mixT = (o, r, g, b, k) => {
      o[0] += (r - o[0]) * k;
      o[1] += (g - o[1]) * k;
      o[2] += (b - o[2]) * k;
    };
  /* draw on a 1024-unit canvas and read it back; wr() repeats a stroke over the edges so the sheet still tiles */
  const draw = f => {
    const c = cv(S),
      g = c.getContext('2d', { willReadFrequently: true });
    g.scale(Z, Z);
    f(g);
    return g.getImageData(0, 0, S, S).data;
  };
  const wr = (g, x, y, r, f) => {
    for (const dx of x < r ? [0, 1024] : x > 1024 - r ? [0, -1024] : [0])
      for (const dy of y < r ? [0, 1024] : y > 1024 - r ? [0, -1024] : [0]) {
        g.save();
        g.translate(x + dx, y + dy);
        f(g);
        g.restore();
      }
  };
  /* cells round scattered points: distance to the nearest border, and a number per cell */
  const cells = (N, n, seed) => {
    const R = RNG(seed),
      X = new Float32Array(n * n),
      Y = new Float32Array(n * n),
      f = new Float32Array(N * N),
      c = new Uint16Array(N * N);
    for (let i = 0; i < n * n; i++) {
      X[i] = 0.12 + 0.76 * R();
      Y[i] = 0.12 + 0.76 * R();
    }
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const u = (x / N) * n,
          v = (y / N) * n,
          a = Math.floor(u),
          b = Math.floor(v);
        let d1 = 9,
          d2 = 9,
          m = 0;
        for (let j = -1; j < 2; j++)
          for (let i = -1; i < 2; i++) {
            const k = ((b + j + n) % n) * n + ((a + i + n) % n),
              dx = a + i + X[k] - u,
              dy = b + j + Y[k] - v,
              d = dx * dx + dy * dy;
            if (d < d1) {
              d2 = d1;
              d1 = d;
              m = k;
            } else if (d < d2) d2 = d;
          }
        f[y * N + x] = Math.sqrt(d2) - Math.sqrt(d1);
        c[y * N + x] = m;
      }
    return { f, c };
  };
  const N4 = S >> 2,
    gr = cells(N4, 34, 2203).f,
    grain = i => Math.min(1, gr[(((i / S) | 0) % N4) * N4 + ((i % S) % N4)] * 2.2);
  const tick = async () => {
    if (pause) await pause();
  };
  await tick();
  lay('plain', 1.2, (u, v, i, o) => {
    const k = 0.93 + 0.14 * n2[i];
    set(o, k, k, k);
    o[3] = n3[i] * 0.3;
    o[4] = 0.46 + 0.1 * n1[i];
  });
  /* PAINT holds masks: r hairline scratches, g where paint chips first, b mud splashes by size, cavity = streaks down the panel */
  {
    const R = RNG(31),
      sc = draw(g => {
        g.fillStyle = '#000';
        g.fillRect(0, 0, 1024, 1024);
        g.lineCap = 'round';
        for (let k = 0; k < 620; k++) {
          const x = R() * 1024,
            y = R() * 1024,
            l = 14 + Math.pow(R(), 3) * 190,
            a = R() * TAU,
            b = (R() - 0.5) * l * 0.5,
            q = k < 40 ? 0.5 + R() * 0.5 : 0.08 + R() * 0.32;
          g.strokeStyle = `rgba(255,255,255,${q})`;
          g.lineWidth = k < 40 ? 1.2 + R() * 1.4 : 0.7 + R() * 0.6;
          wr(g, x, y, 210, g => {
            g.rotate(a);
            g.beginPath();
            g.moveTo(-l / 2, 0);
            g.quadraticCurveTo(0, b, l / 2, 0);
            g.stroke();
          });
        }
      });
    const sp = draw(g => {
      g.fillStyle = '#000';
      g.fillRect(0, 0, 1024, 1024);
      g.globalCompositeOperation = 'lighten';
      for (let k = 0; k < 5200; k++) {
        const x = R() * 1024,
          y = R() * 1024,
          r = 1.1 + Math.pow(R(), 6) * 26,
          q = (40 + 215 * R()) | 0,
          e = 1 + R() * R() * 1.8,
          a = -1.57 + (R() - 0.5) * 1.3;
        wr(g, x, y, 60, g => {
          g.rotate(a);
          g.fillStyle = `rgb(${q},${q},${q})`;
          g.beginPath();
          g.ellipse(0, 0, r * e, r, 0, 0, TAU);
          g.fill();
          if (r > 6)
            for (let j = 0; j < 5; j++) {
              const b = j * 1.26 + k;
              g.beginPath();
              g.arc(Math.cos(b) * r * 1.35 * e, Math.sin(b) * r * 1.35, r * 0.22, 0, TAU);
              g.fill();
            }
        });
      }
    });
    lay('paint', 0.8, (u, v, i, o) => {
      o[3] = n3[i] * 0.1 + n2[i] * 0.3 - (sc[i * 4] / 255) * 0.12;
      o[6] = st[i];
    });
    raw('paint', (i, k) => {
      A[k] = Math.pow(sc[i * 4] / 255, 1.2) * 255;
      A[k + 1] = clamp(n3[i] * 0.55 + n2[i] * 0.45, 0, 1) * 255;
      A[k + 2] = Math.max(sp[i * 4], (n2[i] * 0.5 + wh[i] * 0.1) * 255);
    });
    lay('chrome', 1.6, (u, v, i, o) => {
      const pit = smooth(0.8, 0.9, n3[i] * 0.7 + n2[i] * 0.3),
        s = (sc[((i * 7) % P) * 4] / 255) * 0.5 + sc[i * 4] / 255,
        k = 0.97 - 0.1 * smooth(0.5, 0.9, n1[i]);
      set(o, k, k, k);
      mixT(o, 0.42, 0.22, 0.11, pit * 0.85);
      o[3] = 0.5 - s * 0.1 - pit * 0.25;
      o[4] = 0.46 + s * 0.5 + pit * 0.5 + 0.25 * smooth(0.55, 0.85, n1[i]);
      o[5] = 1 - pit * 0.75;
    });
    await tick();
    /* rolled steel gone dull: smears, scuffs and the first freckles of rust */
    lay('steel', 3, (u, v, i, o) => {
      const s = sc[i * 4] / 255,
        rk = smooth(0.6, 0.72, n1[i] * 0.55 + n3[i] * 0.3 + n2[i] * 0.15),
        k = 0.74 + 0.42 * n2[i] - 0.2 * st[i] + s * 0.35;
      set(o, k, k, k);
      mixT(o, 0.52, 0.27, 0.13, rk * (0.55 + 0.4 * n3[i]));
      o[3] = n3[i] * 0.22 + n2[i] * 0.1 - s * 0.12 + rk * n3[i] * 0.25;
      o[4] = 0.44 + 0.2 * n1[i] + rk * 0.5 - s * 0.1;
      o[5] = 1 - rk * 0.85;
      o[6] = 0.8 + 0.2 * n2[i];
    });
    /* sand-cast aluminium with oil in the pores */
    lay('cast', 4.5, (u, v, i, o) => {
      const oil = smooth(0.55, 0.78, n1[i] * 0.7 + st[i] * 0.3),
        g = n3[i] * 0.55 + wh[i] * 0.45,
        k = (0.8 + 0.3 * n2[i]) * (1 - 0.55 * oil);
      set(o, k, k * (1 - 0.04 * oil), k * (1 - 0.14 * oil));
      o[3] = g * 0.42;
      o[4] = 0.56 + 0.25 * wh[i] - 0.22 * oil;
      o[5] = 0.95 - 0.25 * oil;
      o[6] = 0.72 + 0.28 * g;
    });
    lay('rubber', 3, (u, v, i, o) => {
      const d = smooth(0.45, 0.8, n1[i] * 0.6 + n2[i] * 0.4),
        c = smooth(0.03, 0, Math.abs(n2[i] - 0.5)) * 0.8,
        k = 0.82 + 0.5 * d + 0.16 * n3[i];
      set(o, k * 1.04, k, k * 0.95, 1 - c * 0.4);
      o[3] = n3[i] * 0.3 + wh[i] * 0.1 - c * 0.3;
      o[4] = 0.5 + 0.05 * n3[i];
      o[6] = 1 - c * 0.5;
    });
    lay('plastic', 3.4, (u, v, i, o) => {
      const g = grain(i),
        d = smooth(0.5, 0.85, n1[i]),
        k = 0.86 + 0.2 * n2[i] + 0.22 * d * (1 - g);
      set(o, k, k, k);
      o[3] = smooth(0, 0.5, g) * 0.5;
      o[4] = 0.44 + 0.14 * (1 - g) + 0.08 * n1[i] - (sc[i * 4] / 255) * 0.1;
      o[6] = 0.7 + 0.3 * smooth(0, 0.3, g);
    });
    await tick();
    /* REXINE seat, .4 m of it: five padded pleats, a double row of stitching in each valley, grain, and the shine and cracks of a thousand fares */
    lay('rexine', 6, (u, v, i, o) => {
      const x = u * 5,
        f = x - Math.floor(x),
        e = Math.min(f, 1 - f),
        pad = 1 - Math.pow(Math.abs(f * 2 - 1), 3.2),
        g = grain(i),
        sd = Math.abs(e - 0.055),
        th = (v * 46) % 1,
        stc = sd < 0.016 && th < 0.66 ? Math.sin((th / 0.66) * PI) : 0,
        worn = smooth(0.45, 0.8, n1[i]) * pad,
        cr = smooth(0.022, 0, Math.abs(n2[i] - 0.52)) * smooth(0.5, 0.7, n1[i]) * pad;
      const k = (0.46 + 0.54 * smooth(0, 0.22, e)) * (0.84 + 0.22 * n2[i]) * (0.93 + 0.07 * g) + 0.16 * worn;
      set(o, k, k, k);
      if (stc) mixT(o, 1.9, 1.7, 1.35, 0.75 * stc);
      mixT(o, 0.8, 0.72, 0.6, cr * 0.6);
      o[3] = pad * 0.9 + g * 0.05 + stc * 0.12 - cr * 0.1;
      o[4] = 0.56 - 0.16 * worn + 0.1 * (1 - g) + cr * 0.25;
      o[6] = 0.4 + 0.6 * smooth(0, 0.2, e);
    });
    /* proofed hood cloth: weave, sun-bleached patches, damp streaks, a darned tear */
    lay('canvas', 3.2, (u, v, i, o) => {
      const w = 0.5 + 0.25 * Math.sin(u * TAU * 256) * Math.sin(v * TAU * 256) + 0.25 * Math.sin((u + v) * TAU * 128),
        bl = smooth(0.5, 0.85, n1[i]),
        s = smooth(0.52, 0.85, st[i]),
        cr = 1 - Math.abs(n1[i] * 2 - 1),
        k = 0.92 + 0.12 * n2[i] + 0.1 * bl - 0.2 * s;
      set(o, k, k * (1 + 0.02 * bl), k * (1 + 0.22 * bl));
      const dx = (u - 0.31) * 14,
        dy = (v - 0.42) * 9,
        t = Math.abs(dy) < 0.5 && Math.abs(dx) < 0.7;
      if (t && Math.min(0.5 - Math.abs(dy), 0.7 - Math.abs(dx)) < 0.05 && ((((dx + dy) * 14) % 1) + 1) % 1 < 0.6)
        mixT(o, 0.5, 0.42, 0.3, 0.7);
      o[3] = w * 0.12 + Math.pow(cr, 6) * 0.35 + n2[i] * 0.12 + (t ? 0.12 : 0);
      o[4] = 0.5 + 0.1 * s - 0.06 * bl;
      o[6] = 0.9 + 0.1 * w;
    });
  }
  await tick();
  /* printed seat cloth: marigolds and mangoes on maroon, invented for this cab */
  {
    const im = draw(g => {
      g.fillStyle = '#5c1024';
      g.fillRect(0, 0, 1024, 1024);
      const pet = (n, r0, r1, w, c, a0 = 0) => {
        g.fillStyle = c;
        for (let k = 0; k < n; k++) {
          g.save();
          g.rotate(a0 + (k / n) * TAU);
          g.beginPath();
          g.moveTo(r0, 0);
          g.quadraticCurveTo((r0 + r1) / 2, -w, r1, 0);
          g.quadraticCurveTo((r0 + r1) / 2, w, r0, 0);
          g.fill();
          g.restore();
        }
      };
      const flower = (x, y, s) => {
        g.save();
        g.translate(x, y);
        g.scale(s, s);
        pet(16, 20, 100, 17, '#e89a1c');
        pet(16, 14, 78, 15, '#f6c437', 0.2);
        pet(12, 8, 52, 12, '#d9571a');
        g.fillStyle = '#7a1420';
        g.beginPath();
        g.arc(0, 0, 15, 0, TAU);
        g.fill();
        for (let k = 0; k < 8; k++) {
          g.fillStyle = '#ffe9a8';
          g.beginPath();
          g.arc(Math.cos(k * 0.785) * 9, Math.sin(k * 0.785) * 9, 2.6, 0, TAU);
          g.fill();
        }
        g.restore();
      };
      const mango = (x, y, s, a) => {
        g.save();
        g.translate(x, y);
        g.rotate(a);
        g.scale(s, s);
        for (const [k, c] of [
          [1, '#12707a'],
          [0.82, '#f3e3bd'],
          [0.68, '#c8321f'],
          [0.42, '#f0b62c'],
        ]) {
          g.save();
          g.scale(k, k);
          g.fillStyle = c;
          g.beginPath();
          g.moveTo(0, 74);
          g.bezierCurveTo(-70, 60, -58, -30, 0, -52);
          g.bezierCurveTo(28, -64, 44, -92, 18, -104);
          g.bezierCurveTo(74, -98, 84, -20, 62, 26);
          g.bezierCurveTo(48, 58, 26, 74, 0, 74);
          g.fill();
          g.restore();
        }
        g.fillStyle = '#5c1024';
        for (let k = 0; k < 9; k++) {
          const t = (k / 9) * TAU;
          g.beginPath();
          g.arc(4 + Math.cos(t) * 40, 6 + Math.sin(t) * 46, 4, 0, TAU);
          g.fill();
        }
        g.restore();
      };
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 4; i++) {
          const x = i * 256 + 128,
            y = j * 256 + 128;
          if ((i + j) & 1) flower(x, y, 0.92);
          else mango(x - 4, y + 6, 0.92, j & 1 ? 0.5 : -0.35);
          g.fillStyle = '#2f8a80';
          for (const [a, b] of [
            [-128, 0],
            [0, -128],
          ]) {
            g.beginPath();
            g.moveTo(x + a, y + b - 15);
            g.lineTo(x + a + 11, y + b);
            g.lineTo(x + a, y + b + 15);
            g.lineTo(x + a - 11, y + b);
            g.fill();
          }
        }
    });
    const L = Float32Array.from({ length: 256 }, (_, k) => Math.pow(k / 255, 2.2));
    lay('print', 2.6, (u, v, i, o) => {
      const a = u * 256,
        b = v * 256,
        ia = Math.floor(a),
        ib = Math.floor(b),
        s = (ia + ib) & 1 ? Math.sin((a - ia) * PI) : Math.sin((b - ib) * PI),
        w = smooth(0.45, 0.85, n1[i]),
        k = (0.72 + 0.34 * s) * (0.8 + 0.3 * n2[i]);
      set(o, L[im[i * 4]] * k, L[im[i * 4 + 1]] * k, L[im[i * 4 + 2]] * k);
      mixT(o, 0.2, 0.17, 0.14, 0.35 * w);
      o[3] = s * 0.22 + n2[i] * 0.3;
      o[6] = 0.8 + 0.2 * s;
    });
    /* plain-weave melange for the family cars */
    lay('cloth', 3.4, (u, v, i, o) => {
      const a = u * 128,
        b = v * 128,
        ia = Math.floor(a),
        ib = Math.floor(b),
        fa = Math.sin((a - ia) * PI),
        fb = Math.sin((b - ib) * PI),
        up = (ia + ib) & 1,
        s = up ? fa * (0.65 + 0.35 * fb) : fb * (0.65 + 0.35 * fa),
        c = hash(up ? ia * 7 + 3 : ib * 13 + 911),
        k = (0.55 + 0.55 * s) * (0.78 + 0.5 * c) * (0.86 + 0.24 * n2[i]);
      set(o, k, k, k * 1.03);
      o[3] = s * 0.55;
      o[4] = 0.52;
      o[6] = 0.5 + 0.5 * s;
    });
    lay('jute', 5, (u, v, i, o) => {
      const wob = (n2[i] - 0.5) * 0.9,
        a = u * 72 + wob,
        b = v * 72 + wob,
        ia = Math.floor(a),
        ib = Math.floor(b),
        fa = Math.sin((a - ia) * PI),
        fb = Math.sin((b - ib) * PI),
        up = (ia + ib) & 1,
        s = up ? fa * (0.6 + 0.4 * fb) : fb * (0.6 + 0.4 * fa),
        c = hash(up ? ((ia + 72) % 72) * 17 + 5 : ((ib + 72) % 72) * 31 + 77),
        hole = smooth(0.35, 0.05, Math.max(fa, fb) * 0.5 + s * 0.5),
        k = (0.42 + 0.75 * s) * (0.72 + 0.5 * c) * (0.8 + 0.4 * n1[i]) * (0.88 + 0.24 * wh[i]);
      set(o, k * 1.03, k, k * 0.93, 1 - hole * 0.6);
      o[3] = s * 0.8 + wh[i] * 0.1;
      o[4] = 0.52;
      o[6] = 0.35 + 0.65 * s;
    });
    /* moulded rubber floor mat, dust lying in its grooves */
    lay('carpet', 4, (u, v, i, o) => {
      const y = v * 32,
        f = y - Math.floor(y),
        x = u * 4,
        e = Math.min(x - Math.floor(x), Math.ceil(x) - x),
        rib = smooth(0, 0.16, Math.min(f, 1 - f) - 0.13) * smooth(0.02, 0.05, e),
        d = smooth(0.35, 0.75, n1[i]),
        k = 0.72 + 0.5 * n2[i] * rib;
      set(o, k, k, k);
      mixT(o, 1.9, 1.7, 1.4, (1 - rib) * d * 0.55 + d * 0.12);
      o[3] = rib * 0.7 + n3[i] * 0.06;
      o[6] = 0.55 + 0.45 * rib;
    });
  }
  await tick();
  /* chequer plate: raised lozenges turned left and right, tops polished by shoes, grey muck between */
  lay('chequer', 7, (u, v, i, o) => {
    const a = u * 10,
      b = v * 10,
      ia = Math.floor(a),
      ib = Math.floor(b),
      x = a - ia - 0.5,
      y = b - ib - 0.5,
      s = (ia + ib) & 1 ? 1 : -1,
      p = (x + y * s) * 0.7071,
      q = (y - x * s) * 0.7071,
      z = sat(1 - Math.pow(Math.abs(p) / 0.52, 2.4) - Math.pow(Math.abs(q) / 0.125, 2)),
      t = smooth(0, 0.45, z),
      d = smooth(0.3, 0.7, n1[i] * 0.6 + n2[i] * 0.4),
      k = 0.62 + 0.22 * n2[i];
    set(o, k, k, k);
    mixT(o, 1.35, 1.34, 1.3, t * 0.8);
    mixT(o, 0.34, 0.29, 0.23, (1 - t) * d * 0.75);
    o[3] = t * 0.7 + n3[i] * 0.05;
    o[4] = lerp(0.62 + 0.25 * d, 0.36, t);
    o[5] = lerp(1 - 0.8 * d, 1, t);
    o[6] = 0.7 + 0.3 * t;
  });
  /* deal planks with nails, gaps and old paint */
  lay('planks', 5, (u, v, i, o) => {
    const c = Math.floor(u * 6),
      f = u * 6 - c,
      e = Math.min(f, 1 - f),
      gap = smooth(0.0, 0.035, e),
      hh = hash(c * 19 + 7),
      y = v + hh,
      g1 = st[(i + ((hh * 97) | 0) * S * 7) % P],
      g2 = Math.pow(1 - Math.abs(Math.sin((g1 * 9 + f * 3 + hh * 5) * PI)), 2),
      nx = Math.min(Math.abs(f - 0.22), Math.abs(f - 0.78)) / 6,
      ny = Math.abs(((y * 2) % 1) - 0.5) / 2,
      nail = smooth(0.0065, 0.004, hyp(nx, ny)),
      k = (0.62 + 0.5 * hh) * (0.62 + 0.5 * g1) * (1 - 0.3 * g2) * (0.8 + 0.3 * n1[i]);
    set(o, k * 1.04, k, k * 0.9);
    const p = smooth(0.6, 0.66, n1[i] * 0.6 + n3[i] * 0.4) * (hh > 0.55 ? 1 : 0.25);
    mixT(o, 1.2, 1.35, 1.5, p * 0.35);
    mixT(o, 0.35, 0.22, 0.15, sat(nail * 0.8 + smooth(0.03, 0.0, hyp(nx, ny)) * smooth(0, 0.04, ny) * 0.4));
    set(o, o[0], o[1], o[2], 0.18 + 0.82 * gap);
    o[3] = gap * 0.6 + g1 * 0.16 - g2 * 0.12 - nail * 0.1;
    o[6] = 0.4 + 0.6 * gap;
  });
  lay('rust', 6, (u, v, i, o) => {
    const f = smooth(0.45, 0.62, n1[i] * 0.5 + n3[i] * 0.3 + n2[i] * 0.2),
      fl = smooth(0.55, 0.6, n2[i]) * f,
      k = 0.75 + 0.5 * n3[i];
    set(o, k, k, k);
    mixT(o, 1.9 * k, 1.05 * k, 0.55 * k, f * 0.85);
    mixT(o, 1.5, 1.25, 0.95, smooth(0.6, 0.9, st[i]) * 0.4);
    o[3] = n3[i] * 0.4 + fl * 0.3;
    o[4] = 0.5 + 0.1 * f;
    o[5] = 1 - f;
    o[6] = 0.7 + 0.3 * n3[i];
  });
  /* honeycomb behind the grilles */
  lay('mesh', 5, (u, v, i, o) => {
    const a = u * 10,
      b = v * 12,
      r = Math.floor(b),
      q = a + (r & 1) * 0.5,
      x = Math.abs(q - Math.floor(q) - 0.5),
      y = Math.abs(b - r - 0.5),
      d = Math.max(x * 0.92 + y * 0.5, y),
      w = smooth(0.36, 0.44, d),
      k = 0.1 + 1.9 * w * (0.7 + 0.5 * n2[i]);
    set(o, k, k, k);
    o[3] = w * 0.9;
    o[4] = lerp(0.5, 0.3, w);
    o[6] = 0.2 + 0.8 * w;
  });
  /* lamp lenses: rows of small pyramids that throw the light back */
  lay('lens', 9, (u, v, i, o) => {
    const x = Math.abs(((u * 12) % 1) - 0.5),
      y = Math.abs(((v * 12) % 1) - 0.5),
      p = 1 - Math.max(x, y) * 2,
      k = 0.78 + 0.5 * p;
    set(o, k, k, k);
    o[3] = p * 0.55;
  });
  /* riveted panels, one metre square, tin-canning a little between the rows */
  lay('panel', 3.2, (u, v, i, o) => {
    const M = 1024,
      x = u * M,
      y = v * M,
      near = (a, c) => {
        const d = Math.abs(a - c);
        return Math.min(d, M - d);
      },
      row = (d, t) => {
        const f = ((t / 64) % 1) - 0.5;
        return d < 9 ? sat(1 - (d * d + f * f * 4096) / 30) : 0;
      },
      r = Math.max(row(near(y, 30), x), row(near(y, 994), x), row(near(x, 30), y), row(near(x, 542), y)),
      below = near(x % 64, 32) < 5 ? smooth(60, 0, (y - 30 + M) % M) * 0.5 + smooth(60, 0, (y - 994 + M) % M) * 0.5 : 0;
    set(o, 1, 1, 1);
    mixT(o, 0.55, 0.42, 0.3, below * smooth(0.4, 0.7, n2[i]) * 0.7);
    o[3] = Math.sqrt(r) * 0.55 + n1[i] * 1.1;
    o[4] = 0.5 + below * 0.2;
    o[6] = 1 - (r > 0 && r < 0.4 ? 0.4 : 0);
  });
  await tick();
  /* standing drops: r = how soon each one appears as it gets wetter */
  {
    const R = RNG(515),
      hh = new Float32Array(P),
      id_ = new Float32Array(P),
      put = (cx, cy, r, q, sx) => {
        const X = Math.ceil(r * sx),
          Y = Math.ceil(r);
        for (let y = -Y; y <= Y; y++)
          for (let x = -X; x <= X; x++) {
            const d = (x * x) / (r * r * sx * sx) + (y * y) / (r * r);
            if (d >= 1) continue;
            const k = ((cy + y + S) % S) * S + ((cx + x + S) % S),
              z = Math.sqrt(1 - d) * r;
            if (z > hh[k]) {
              hh[k] = z;
              id_[k] = q;
            }
          }
      };
    for (let k = 0; k < 5200; k++) {
      const r = (1.6 + Math.pow(R(), 5) * 13) * Z;
      put((R() * S) | 0, (R() * S) | 0, Math.max(1, r), 0.12 + 0.88 * R(), 0.8 + R() * 0.5);
    }
    const mx = 15 * Z;
    lay('beads', 26, (u, v, i, o) => {
      const z = hh[i];
      o[3] = z / mx;
      o[5] = z > 0 ? 1 : 0;
      o[6] = z > 0 ? 1 : 0;
    });
    raw('beads', (i, k) => {
      A[k] = id_[i] * 255;
    });
  }
  /* BROKEN GLASS: r = the white lines between the dice of toughened glass, g = a number per die (which fall out first), b = the long shards of a laminated screen; every die leans its own way */
  {
    const D = cells(S, 44, 611),
      G = cells(S, 7, 617);
    lay('crack', 0, () => {});
    const q = id('crack') * P * 4;
    raw('crack', (i, k) => {
      const c = D.c[i],
        a = hash(c * 7 + 1) * TAU,
        t = 0.1 + 0.35 * hash(c * 11 + 5);
      A[k] = smooth(0.16, 0.02, D.f[i]) * 255;
      A[k + 1] = hash(c * 13 + 9) * 255;
      A[k + 2] = smooth(0.045, 0.0, G.f[i]) * 255;
      A[k + 3] = hash(G.c[i] * 5 + 3) * 255;
      B[k] = 127.5 + 127.5 * Math.cos(a) * t;
      B[k + 1] = 127.5 + 127.5 * Math.sin(a) * t;
    });
  }
  await tick();
  /* TYRES: tread centre at the top of the sheet, shoulder half way, bead at the bottom. .62 m of circumference */
  {
    const tyre = (name, tread, big, small) => {
      const im = draw(g => {
        g.fillStyle = 'rgb(150,150,150)';
        g.fillRect(0, 0, 1024, 1024);
        tread(g);
        /* sidewall */ for (let k = 0; k < 64; k++) {
          g.fillStyle = k & 1 ? 'rgb(185,185,185)' : 'rgb(120,120,120)';
          g.fillRect(k * 16, 512, 16, 74);
        }
        for (const [y, w, c] of [
          [596, 7, 205],
          [640, 3, 190],
          [842, 3, 190],
          [958, 10, 210],
          [986, 6, 190],
        ]) {
          g.fillStyle = `rgb(${c},${c},${c})`;
          g.fillRect(0, y, 1024, w);
        }
        for (let k = 0; k < 256; k++) {
          g.fillStyle = k & 1 ? 'rgb(160,160,160)' : 'rgb(140,140,140)';
          g.fillRect(k * 4, 900, 4, 50);
        }
        const txt = (t, x, y, px, sx, c) => {
          g.save();
          g.translate(x, y);
          g.scale(sx, 1);
          g.font = `700 ${px}px "Khand"`;
          g.textBaseline = 'middle';
          g.textAlign = 'center';
          g.fillStyle = c;
          g.fillText(t, 0, 0);
          g.restore();
        };
        txt(big, 512, 742, 178, 0.36, 'rgb(235,235,235)');
        txt(small, 512, 872, 58, 0.36, 'rgb(215,215,215)');
        /* moulding seam */ g.fillStyle = 'rgb(165,165,165)';
        g.fillRect(0, 512, 3, 512);
      });
      /* road dust sits in the grooves and round the letters, the tread itself is scrubbed */
      lay(name, 5.5, (u, v, i, o) => {
        const z = im[i * 4] / 255,
          side = v > 0.5 ? 1 : 0,
          deep = smooth(0.42, 0.22, z) * (1 - side),
          d = smooth(0.35, 0.75, n1[i] * 0.55 + n2[i] * 0.45),
          k = 0.86 + 0.3 * n2[i] + (side ? (z - 0.59) * 1.1 : smooth(0.6, 0.8, z) * 0.25);
        set(o, k, k, k);
        mixT(o, 1.95, 1.75, 1.5, side ? d * 0.5 + smooth(0.62, 0.5, z) * d * 0.3 : deep * d * 0.7 + 0.08);
        o[3] = z + n3[i] * 0.05;
        o[6] = side ? 0.85 + 0.15 * z : 1 - deep * 0.72;
      });
    };
    tyre(
      'tyreA',
      g => {
        const G = 'rgb(20,20,20)',
          D = 'rgb(70,70,70)';
        g.fillStyle = 'rgb(210,210,210)';
        g.fillRect(0, 0, 1024, 512);
        g.fillStyle = G;
        g.fillRect(0, 0, 1024, 30);
        g.fillRect(0, 220, 1024, 62);
        g.strokeStyle = G;
        for (let k = -1; k < 9; k++) {
          const x = k * 128;
          g.lineWidth = 17;
          g.beginPath();
          g.moveTo(x + 8, 24);
          g.lineTo(x + 78, 226);
          g.stroke();
          g.lineWidth = 24;
          g.beginPath();
          g.moveTo(x + 86, 276);
          g.quadraticCurveTo(x + 104, 400, x + 100, 520);
          g.stroke();
          g.strokeStyle = D;
          g.lineWidth = 4;
          for (const q of [34, 68]) {
            g.beginPath();
            g.moveTo(x + 8 + q, 34);
            g.lineTo(x + 24 + q, 82);
            g.lineTo(x + 14 + q, 120);
            g.lineTo(x + 58 + q, 214);
            g.stroke();
          }
          for (const q of [36, 70]) {
            g.beginPath();
            g.moveTo(x + 86 + q, 290);
            g.lineTo(x + 96 + q, 340);
            g.lineTo(x + 90 + q, 390);
            g.lineTo(x + 98 + q, 470);
            g.stroke();
          }
          g.strokeStyle = G;
        }
      },
      'GHUMAKKAD',
      '155 R13  RADIAL  TUBELESS  MADE IN INDIA',
    );
    tyre(
      'tyreB',
      g => {
        const G = 'rgb(18,18,18)';
        g.fillStyle = 'rgb(205,205,205)';
        g.fillRect(0, 0, 1024, 512);
        g.strokeStyle = G;
        g.lineJoin = 'miter';
        for (const [y, w, a] of [
          [8, 34, 20],
          [246, 46, 24],
        ]) {
          g.lineWidth = w;
          g.beginPath();
          for (let k = -1; k <= 17; k++) g.lineTo(k * 64, y + (k & 1 ? a : -a));
          g.stroke();
        }
        for (let k = -1; k < 9; k++) {
          g.lineWidth = 34;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(k * 128 + 32, 372);
          g.lineTo(k * 128 + 32, 540);
          g.stroke();
          g.lineCap = 'butt';
          g.lineWidth = 9;
          g.beginPath();
          g.moveTo(k * 128 + 64, 66);
          g.lineTo(k * 128 + 96, 190);
          g.stroke();
        }
      },
      'HATHI-RIB',
      '10 PLY RATING  HEAVY DUTY  MADE IN INDIA',
    );
  }
  await tick();
  /* TRIM: sixteen strips that repeat along a part: rope, chain, grips, seams, petals, tape, painted borders */
  {
    const RED = srgb('#b8231a'),
      YEL = srgb('#f0b61c'),
      GRN = srgb('#1f7a45'),
      BLU = srgb('#1a4f9c'),
      WHI = srgb('#f1ece0'),
      ORA = srgb('#e8641a'),
      pick = (o, c, k = 1) => set(o, c[0], c[1], c[2], k),
      fr = x => x - Math.floor(x);
    const marig = c => (u, t, i, o) => {
      const s = Math.abs(Math.sin((u * 22 + n2[i] * 2.2) * PI)),
        q = Math.abs(Math.sin((t * 5 + n3[i] * 1.4) * PI));
      pick(o, c, (0.45 + 0.75 * s) * (0.6 + 0.5 * q));
      mixT(o, 0.95, 0.42, 0.02, smooth(0.7, 1, s) * 0.5);
      o[3] = s * 0.6 + q * 0.4;
      o[6] = 0.4 + 0.6 * s;
    };
    const F = {
      rope: (u, t, i, o) => {
        const s = Math.sin(fr(u * 5 + t) * PI),
          f = Math.sin((u * 60 - t * 22) * TAU) * 0.5 + 0.5,
          k = (0.45 + 0.6 * s) * (0.85 + 0.3 * wh[i]);
        set(o, k, k, k);
        o[3] = s * 0.8 + f * 0.08;
        o[6] = 0.4 + 0.6 * s;
      },
      chain: (u, t, i, o) => {
        const x = u * 8,
          c = Math.floor(x),
          f = x - c - 0.5,
          y = (t - 0.5) * 2.2,
          pin = hyp(f * 1.25, y),
          pl = c & 1,
          on = Math.abs(y) < 0.62 - 0.26 * Math.cos(f * TAU),
          k = on ? (pin < 0.3 ? 1.5 : pl ? 1.0 : 0.72) : 0.06;
        set(o, k, k * 0.96, k * 0.88, 0.8 + 0.4 * n2[i]);
        o[3] = on ? (pin < 0.3 ? 1 : pl ? 0.8 : 0.55) : 0;
        o[4] = 0.45 + 0.2 * n1[i];
        o[5] = on ? 1 : 0.2;
        o[6] = on ? 1 : 0.3;
      },
      grip: (u, t, i, o) => {
        const s = smooth(0.25, 0.7, Math.abs(Math.sin(u * PI * 26)));
        set(o, 1, 1, 1, 0.7 + 0.4 * s + 0.2 * n2[i]);
        o[3] = s * 0.6;
        o[6] = 0.5 + 0.5 * s;
      },
      knurl: (u, t, i, o) => {
        const s = Math.min(Math.abs(fr(u * 40 + t * 5) - 0.5), Math.abs(fr(u * 40 - t * 5) - 0.5)) * 2;
        set(o, 1, 1, 1, 0.75 + 0.5 * s);
        o[3] = s * 0.5;
      },
      piping: (u, t, i, o) => {
        const b = Math.sqrt(sat(1 - Math.pow((t - 0.5) / 0.17, 2))),
          th = fr(u * 28),
          q = Math.min(Math.abs(t - 0.2), Math.abs(t - 0.8)),
          sti = q < 0.045 && th < 0.62 ? Math.sin((th / 0.62) * PI) : 0;
        set(o, 1, 1, 1, 0.72 + 0.3 * b);
        if (sti) mixT(o, 1.7, 1.55, 1.3, sti * 0.8);
        o[3] = b * 0.9 + sti * 0.25;
        o[6] = 0.55 + 0.45 * Math.max(b, sti);
      },
      mariO: marig(ORA),
      mariY: marig(YEL),
      hose: (u, t, i, o) => {
        const s = Math.max(Math.sin((u * 30 + t * 6) * TAU), Math.sin((u * 30 - t * 6) * TAU)) * 0.5 + 0.5;
        set(o, 1, 1, 1, 0.7 + 0.45 * s);
        o[3] = s * 0.3;
      },
      bolts: (u, t, i, o) => {
        const x = (fr(u * 2) - 0.5) * 512,
          y = (t - 0.5) * 64,
          a = Math.atan2(y, x),
          r = hyp(x, y) * Math.cos((((a % 1.0472) + 1.0472) % 1.0472) - 0.5236),
          b = r < 17 ? 1 : 0,
          w = hyp(x, y) < 25 ? 1 : 0;
        set(o, 1, 1, 1, 0.8 + 0.2 * n2[i] + b * 0.3);
        o[3] = w * 0.3 + b * 0.6;
        o[6] = b || !w ? 1 : 0.55;
      },
      thread: (u, t, i, o) => {
        const s = Math.abs(Math.sin((t * 14 + n2[i] * 0.8) * PI));
        set(o, 1, 1, 1, 0.5 + 0.75 * s);
        o[3] = s * 0.5;
        o[6] = 0.5 + 0.5 * s;
      },
      led: (u, t, i, o) => {
        const s = smooth(0.0, 0.08, Math.min(fr(u * 10), 1 - fr(u * 10)));
        set(o, 1, 1, 1, 0.5 + 0.7 * s);
        o[3] = s * 0.2;
      },
      fins: (u, t, i, o) => {
        const s = smooth(0.15, 0.4, Math.abs(fr(t * 5) - 0.5));
        set(o, 1, 1, 1, 0.4 + 0.8 * s);
        o[3] = s;
        o[6] = 0.3 + 0.7 * s;
      },
      hazard: (u, t, i, o) => {
        const hx = Math.abs(Math.sin(u * 200) * Math.sin(t * 34));
        pick(o, fr(u + t * 0.06) < 0.5 ? RED : WHI, (0.85 + 0.3 * hx) * (0.8 + 0.25 * n2[i]));
        mixT(o, 0.25, 0.2, 0.15, smooth(0.6, 0.8, n1[i]) * 0.5);
        o[4] = 0.42;
        o[3] = hx * 0.1;
      },
      bordA: (u, t, i, o) => {
        const x = fr(u * 4),
          a = Math.abs(x - 0.5) * 2,
          y = Math.abs(t - 0.5) * 2;
        pick(o, y > 0.86 ? YEL : a + y < 0.42 ? WHI : a + y < 0.7 ? RED : a + y < 0.92 ? YEL : x < 0.5 ? GRN : BLU, 0.8 + 0.3 * n2[i]);
        o[3] = n3[i] * 0.1;
      },
      bordB: (u, t, i, o) => {
        const x = fr(u * 5) - 0.5,
          y = (t - 0.5) * 0.64,
          r = hyp(x * 0.9, y) * 2,
          pt = 0.34 + 0.14 * Math.cos(Math.atan2(y, x) * 6);
        pick(
          o,
          Math.abs(t - 0.5) > 0.42
            ? WHI
            : r < 0.13
              ? YEL
              : r < pt
                ? WHI
                : Math.abs(x) > 0.4 && Math.abs(y) < (Math.abs(x) - 0.4) * 1.6
                  ? GRN
                  : RED,
          0.8 + 0.3 * n2[i],
        );
        o[3] = n3[i] * 0.1;
      },
      white: (u, t, i, o) => {
        set(o, 1, 1, 1, 0.9 + 0.2 * n2[i]);
      },
    };
    const fs = T.trim.map(k => F[k]);
    lay('trim', 5, (u, v, i, o) => {
      const k = Math.min(15, Math.floor(v * 16));
      fs[k](u, v * 16 - k, i, o);
    });
  }
  await tick();
  vehicleSheets(S, T, { A, B, P, Z, id, draw, n1, n2, n3, h, ro, me, ao, alb });
  await tick();
  /* once on the graphics card the pictures are not kept a second time */
  const tex = d => {
    const t = new THREE.DataArrayTexture(d, S, S, NL);
    t.format = THREE.RGBAFormat;
    t.type = THREE.UnsignedByteType;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 8;
    t.needsUpdate = true;
    t.onUpdate = () => {
      t.onUpdate = null;
      if (!window.KEEPTEX) t.image.data = null;
    };
    return t;
  };
  VTX.a.value = tex(A);
  VTX.n.value = tex(B);
  VTX.S = S;
}
/* ---------- the four painted sheets: lettering for small and for heavy vehicles, instruments, and dirt on glass ---------- */
function vehicleSheets(S, T, X) {
  const { A, B, P, Z, id, draw, n2, n3, h, ro, me, ao, alb } = X,
    LUT = Float32Array.from({ length: 256 }, (_, k) => Math.sqrt(Math.pow(k / 255, 2.2)) * 255),
    R = RNG(909);
  let g;
  const F = (wt, s, f) => `${wt} ${s}px "${f}", "Nirmala UI", "Kohinoor Devanagari", sans-serif`,
    Y = 'Yatra One',
    Bl = 'Baloo 2',
    K7 = 'Khand';
  const text = (t, x, y, w, size, fam, col, o = {}) => {
    g.save();
    let s = size;
    const wt = fam === Y ? 400 : 700;
    g.font = F(wt, s, fam);
    const m = g.measureText(t).width;
    if (m > w) {
      s *= w / m;
      g.font = F(wt, s, fam);
    }
    g.textAlign = o.al || 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    if (o.sh) {
      g.fillStyle = o.sh;
      g.fillText(t, x + s * 0.07, y + s * 0.07);
    }
    if (o.st) {
      g.strokeStyle = o.st;
      g.lineWidth = s * (o.sw || 0.13);
      g.strokeText(t, x, y);
    }
    g.fillStyle = col;
    g.fillText(t, x, y);
    g.restore();
    return s;
  };
  const on = (n, f) => {
    const [, x, y, w, hh] = T.at[n];
    g.save();
    g.beginPath();
    g.rect(x, y, w, hh);
    g.clip();
    g.translate(x, y);
    f(w, hh);
    g.restore();
  };
  const disc = (x, y, r, c) => {
      g.fillStyle = c;
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fill();
    },
    ring = (x, y, r, w, c) => {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.stroke();
    },
    rect = (x, y, w, hh, c) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, hh);
    },
    line = (P, w, c) => {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      P.forEach(p => g.lineTo(p[0], p[1]));
      g.stroke();
    },
    poly = (P, c) => {
      g.fillStyle = c;
      g.beginPath();
      P.forEach(p => g.lineTo(p[0], p[1]));
      g.fill();
    };
  const petal = (n, r0, r1, w, c, a0 = 0) => {
    g.fillStyle = c;
    for (let k = 0; k < n; k++) {
      g.save();
      g.rotate(a0 + (k / n) * TAU);
      g.beginPath();
      g.moveTo(r0, 0);
      g.quadraticCurveTo((r0 + r1) / 2, -w, r1, 0);
      g.quadraticCurveTo((r0 + r1) / 2, w, r0, 0);
      g.fill();
      g.restore();
    }
  };
  const arc = (t, cx, cy, r, a0, sp, px, fam, col, inv) => {
    g.save();
    g.font = F(700, px, fam);
    g.fillStyle = col;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const n = t.length;
    for (let k = 0; k < n; k++) {
      const a = a0 + (k - (n - 1) / 2) * sp * (inv ? -1 : 1);
      g.save();
      g.translate(cx + Math.sin(a) * r, cy - Math.cos(a) * r);
      g.rotate(inv ? a + PI : a);
      g.fillText(t[k], 0, 0);
      g.restore();
    }
    g.restore();
  };
  const lotus = (x, y, s, c = ['#e0527a', '#f59ab4', '#fff0f2', '#2f8a4a']) => {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    g.fillStyle = c[3];
    g.beginPath();
    g.ellipse(0, 46, 88, 15, 0, 0, TAU);
    g.fill();
    const p = (a, l, w, f) => {
      g.save();
      g.translate(0, 40);
      g.rotate(a);
      g.fillStyle = f;
      g.beginPath();
      g.moveTo(0, 0);
      g.bezierCurveTo(-w, -l * 0.35, -w * 0.8, -l * 0.8, 0, -l);
      g.bezierCurveTo(w * 0.8, -l * 0.8, w, -l * 0.35, 0, 0);
      g.fill();
      g.strokeStyle = 'rgba(120,20,50,.55)';
      g.lineWidth = 2.2;
      g.stroke();
      g.restore();
    };
    for (const a of [-1.25, 1.25]) p(a, 88, 26, c[0]);
    for (const a of [-0.85, 0.85]) p(a, 104, 28, c[1]);
    for (const a of [-0.42, 0.42]) p(a, 112, 28, c[0]);
    p(0, 118, 28, c[1]);
    p(0, 78, 17, c[2]);
    g.restore();
  };
  const scroll = (x, y, s, c, fl = 1) => {
    g.save();
    g.translate(x, y);
    g.scale(s * fl, s);
    g.strokeStyle = c;
    g.lineWidth = 6;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(30, -44, 86, -30, 82, 4);
    g.bezierCurveTo(80, 28, 48, 26, 50, 6);
    g.stroke();
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(26, 34, 60, 46, 104, 34);
    g.stroke();
    for (const [a, b] of [
      [112, 32],
      [96, -22],
      [24, 34],
    ])
      disc(a, b, 6, c);
    g.restore();
  };
  /* hand paint is never even: brush streaks, pin-holes and rubbed corners */
  const age = (n, k) =>
    on(n, (w, hh) => {
      g.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < ((w * hh) / 420) * k; i++) {
        g.fillStyle = `rgba(0,0,0,${0.15 + R() * 0.6})`;
        g.beginPath();
        g.ellipse(R() * w, R() * hh, 0.6 + R() * R() * 5, 0.5 + R() * 1.6, R() * 3, 0, TAU);
        g.fill();
      }
      g.globalCompositeOperation = 'source-over';
    });
  /* see-through paint: colour is stored already multiplied by its cover, so edges stay clean when it shrinks with distance */
  const decal = (name, f, relief) => {
    const d = draw(q => {
      g = q;
      f();
    });
    for (let i = 0; i < P; i++) {
      const a = d[i * 4 + 3] / 255,
        s = Math.sqrt(a),
        k = 0.88 + 0.2 * n2[i];
      alb[i * 3] = Math.min(255, LUT[d[i * 4]] * s * k);
      alb[i * 3 + 1] = Math.min(255, LUT[d[i * 4 + 1]] * s * k);
      alb[i * 3 + 2] = Math.min(255, LUT[d[i * 4 + 2]] * s * k);
      h[i] = a * relief + n3[i] * 0.05 * a;
      ro[i] = 128;
      me[i] = 255;
      ao[i] = d[i * 4 + 3];
    }
    packLayer(S, alb, h, ro, me, ao, 2.4 * Z, A, B, id(name) * P * 4);
  };
  const YL = '#f3b71d',
    WH = '#f4efe2',
    RD = '#b3201a',
    BK = '#141210',
    BL = '#1a4a94',
    GR = '#1c7a3c';
  decal(
    'decalA',
    () => {
      on('taxi_round', () => {
        ring(128, 128, 118, 9, YL);
        ring(128, 128, 82, 4, YL);
        arc('MUMBAI TAXI', 128, 128, 100, 0, 0.235, 27, K7, WH);
        arc('PERMIT', 128, 128, 101, PI, 0.2, 22, K7, WH, 1);
        for (const a of [1.75, -1.75]) {
          g.save();
          g.translate(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100);
          petal(5, 0, 11, 5, YL, -PI / 2);
          g.restore();
        }
        text('मुंबई', 128, 88, 120, 40, Bl, YL);
        text('परवाना क्र.', 128, 168, 110, 24, Bl, WH);
      });
      age('taxi_round', 0.7);
      on('taxi_cap', () => {
        text('प्रवासी 4', 118, 44, 210, 58, Bl, WH);
        text('4 PASSENGERS', 366, 46, 270, 52, K7, WH);
        rect(24, 84, 464, 4, YL);
        text('धूम्रपान मनाई  ·  NO SMOKING', 256, 106, 450, 27, Bl, YL);
      });
      age('taxi_cap', 0.8);
      on('taxi_boot', () => {
        text('मुंबई टॅक्सी', 160, 38, 300, 52, Bl, YL);
        text('MUMBAI TAXI SERVICE', 160, 76, 300, 25, K7, WH);
      });
      age('taxi_boot', 0.8);
      on('digits', () => {
        for (let k = 0; k < 10; k++) text('' + k, k * 44 + 22, 35, 44, 66, K7, YL);
      });
      on('cng', () => {
        g.save();
        g.translate(64, 64);
        g.rotate(PI / 4);
        rect(-43, -43, 86, 86, WH);
        rect(-38, -38, 76, 76, '#17803a');
        g.restore();
        text('CNG', 64, 67, 80, 42, K7, WH);
      });
      on('tariff', () => {
        rect(4, 4, 120, 120, '#f4f0de');
        rect(4, 4, 120, 22, BL);
        text('भाडे / FARE', 64, 16, 108, 16, Bl, WH);
        for (let k = 0; k < 6; k++) {
          text((k + 1) * 2 + ' km', 12, 38 + k * 14, 50, 13, K7, BK, { al: 'left' });
          text('₹' + (31 + k * 21), 116, 38 + k * 14, 50, 13, K7, RD, { al: 'right' });
          rect(8, 44 + k * 14, 112, 1, 'rgba(0,0,0,.25)');
        }
      });
      on('auto_back', () => {
        text('मुंबई माझी लाडकी', 512, 92, 700, 118, Y, RD, { st: WH, sw: 0.16, sh: 'rgba(20,20,40,.9)' });
        text('थांबला तो संपला', 512, 196, 520, 56, Bl, BL, { st: 'rgba(255,248,225,.95)', sw: 0.12 });
        lotus(98, 118, 0.95);
        lotus(926, 118, 0.95);
        scroll(190, 212, 0.9, GR, 1);
        scroll(834, 212, 0.9, GR, -1);
      });
      age('auto_back', 0.9);
      on('auto_side', () => {
        text('प्रवासी 3', 120, 42, 210, 56, Bl, YL);
        text('3 PASSENGERS', 366, 44, 270, 50, K7, YL);
        rect(20, 80, 472, 3, WH);
        text('AUTO RICKSHAW  ·  MUMBAI', 256, 104, 450, 30, K7, WH);
      });
      age('auto_side', 0.9);
      on('auto_nose', () => {
        text('शुभ यात्रा', 256, 60, 300, 84, Y, YL, { st: RD, sw: 0.1 });
        scroll(108, 74, 0.8, WH, -1);
        scroll(404, 74, 0.8, WH, 1);
      });
      age('auto_nose', 0.7);
      on('stick1', () => {
        disc(96, 96, 88, WH);
        disc(96, 96, 80, '#c42132');
        g.save();
        g.translate(96, 66);
        g.fillStyle = WH;
        g.beginPath();
        g.moveTo(0, 28);
        g.bezierCurveTo(-52, -4, -24, -44, 0, -18);
        g.bezierCurveTo(24, -44, 52, -4, 0, 28);
        g.fill();
        g.restore();
        text('मुंबई', 96, 124, 130, 52, Y, '#ffd84a');
      });
      age('stick1', 0.6);
      on('stick2', () => {
        disc(96, 96, 88, '#0f6a9c');
        ring(96, 96, 80, 4, WH);
        g.save();
        g.translate(96, 66);
        g.fillStyle = '#bfe9ff';
        g.beginPath();
        g.moveTo(0, -42);
        g.bezierCurveTo(34, 2, 24, 34, 0, 34);
        g.bezierCurveTo(-24, 34, -34, 2, 0, -42);
        g.fill();
        g.restore();
        text('पाणी वाचवा', 96, 124, 138, 32, Bl, WH);
        text('SAVE WATER', 96, 150, 110, 18, K7, WH);
      });
      age('stick2', 0.6);
      on('stick3', () => {
        rect(6, 36, 180, 120, YL);
        rect(12, 42, 168, 108, '#1b1b1b');
        text('KEEP', 96, 68, 150, 44, K7, '#ffd84a');
        text('DISTANCE', 96, 102, 150, 40, K7, '#ffffff');
        text('अंतर ठेवा', 96, 132, 150, 28, Bl, '#ffd84a');
      });
      age('stick3', 0.7);
      on('stick4', () => {
        g.save();
        g.translate(96, 96);
        petal(16, 24, 90, 15, '#e87a1a');
        petal(16, 20, 74, 13, '#f7c437', 0.196);
        disc(0, 0, 32, '#f6efda');
        g.restore();
        disc(85, 90, 4, BK);
        disc(107, 90, 4, BK);
        g.strokeStyle = BK;
        g.lineWidth = 4;
        g.beginPath();
        g.arc(96, 96, 15, 0.3, PI - 0.3);
        g.stroke();
      });
      age('stick4', 0.6);
      on('stick5', () => {
        rect(4, 14, 184, 68, WH);
        rect(8, 18, 176, 60, GR);
        text('वृक्ष लावा', 96, 38, 160, 30, Bl, WH);
        text('PLANT A TREE', 96, 64, 160, 22, K7, '#ffe27a');
      });
      age('stick5', 0.6);
      on('bike_tank', () => {
        text('RIMJHIM', 128, 42, 220, 62, K7, '#f1efe8', { sh: 'rgba(200,30,20,.95)' });
        poly(
          [
            [16, 74],
            [232, 66],
            [240, 72],
            [18, 82],
          ],
          '#e8c14a',
        );
      });
      on('bike_side', () => {
        text('125', 80, 48, 120, 82, K7, '#e9e6dc');
        text('rimjhim', 176, 40, 110, 40, Bl, '#e8c14a');
        rect(126, 64, 104, 6, '#c42a1c');
      });
      on('flap_car', () => {
        g.strokeStyle = WH;
        g.lineWidth = 6;
        g.strokeRect(14, 14, 164, 164);
        text('मुंबई', 96, 74, 140, 58, Y, YL);
        text('MUMBAI', 96, 126, 140, 44, K7, WH);
      });
      age('flap_car', 1.6);
      on('flap_big', () => {
        g.strokeStyle = YL;
        g.lineWidth = 8;
        g.strokeRect(14, 14, 356, 164);
        lotus(192, 56, 0.5);
        text('अंतर ठेवा', 192, 108, 280, 54, Bl, WH);
        text('KEEP DISTANCE', 192, 150, 280, 38, K7, YL);
      });
      age('flap_big', 1.6);
      on('scoot_side', () => {
        text('titli', 110, 46, 190, 84, Bl, '#f6f3ea', { sh: 'rgba(0,0,0,.35)' });
        text('110', 214, 58, 70, 40, K7, '#e8c14a');
      });
      for (const [n, t] of [
        ['nm_hatch', 'LEHER'],
        ['nm_sedan', 'ANMOL'],
        ['nm_suv', 'SAHYADRI'],
      ])
        on(n, () => text(t, 128, 17, 230, 30, K7, '#d9dde0', { sh: 'rgba(0,0,0,.6)' }));
      on('police_side', () => {
        text('112', 96, 50, 180, 92, K7, '#c42132');
      });
    },
    0.16,
  );
  decal(
    'decalB',
    () => {
      const two = x => {
        g.save();
        g.translate(x, 80);
        petal(12, 10, 42, 10, YL);
        petal(12, 6, 30, 8, RD, 0.26);
        disc(0, 0, 8, WH);
        g.restore();
      };
      on('horn_big', () => {
        text('HORN  OK  PLEASE', 512, 84, 860, 132, Y, YL, { st: RD, sw: 0.14, sh: BK });
        two(48);
        two(976);
      });
      age('horn_big', 0.8);
      on('goods', () => {
        text('माल वाहक', 256, 42, 420, 66, Bl, YL, { st: RD, sw: 0.08 });
        text('GOODS CARRIER', 256, 98, 470, 58, K7, WH);
      });
      age('goods', 0.8);
      on('drive', () => {
        text('सावकाश चला', 256, 44, 440, 66, Y, WH, { st: BL, sw: 0.1 });
        text('DRIVE SLOW  ·  LIVE LONG', 256, 98, 460, 42, K7, YL);
      });
      age('drive', 0.8);
      on('lotus', () => {
        ring(128, 128, 116, 10, YL);
        ring(128, 128, 100, 4, WH);
        lotus(128, 132, 1.0);
      });
      age('lotus', 0.8);
      /* a dancing peacock, the favourite of tailboard painters */
      on('peacock', () => {
        g.save();
        g.translate(128, 196);
        for (let k = -8; k <= 8; k++) {
          g.save();
          g.rotate(k * 0.17);
          line(
            [
              [0, -30],
              [0, -140],
            ],
            5,
            GR,
          );
          for (const [y, a, b, c] of [
            [-142, 15, 26, k & 1 ? '#1f8f5a' : '#2a9a86'],
            [-148, 9, 13, YL],
            [-150, 5, 8, BL],
          ]) {
            g.fillStyle = c;
            g.beginPath();
            g.ellipse(0, y, a, b, 0, 0, TAU);
            g.fill();
          }
          g.restore();
        }
        g.fillStyle = '#1552a8';
        g.beginPath();
        g.ellipse(0, -8, 24, 38, 0, 0, TAU);
        g.fill();
        g.beginPath();
        g.moveTo(-10, -30);
        g.bezierCurveTo(-22, -64, 4, -80, -2, -100);
        g.bezierCurveTo(16, -104, 20, -62, 14, -28);
        g.fill();
        disc(2, -102, 11, '#1552a8');
        disc(6, -105, 2.4, WH);
        poly(
          [
            [12, -104],
            [26, -99],
            [11, -97],
          ],
          YL,
        );
        for (const x of [-9, 9])
          line(
            [
              [x, 28],
              [x, 50],
              [x + 9, 50],
            ],
            3,
            YL,
          );
        g.restore();
      });
      age('peacock', 0.7);
      on('sunrise', () => {
        const q = g.createLinearGradient(0, 0, 0, 170);
        q.addColorStop(0, '#2f86bf');
        q.addColorStop(0.6, '#f7b54a');
        q.addColorStop(1, '#f7e09a');
        rect(10, 10, 492, 170, q);
        disc(256, 128, 40, '#e2461f');
        for (let k = 0; k < 13; k++) {
          const a = PI + (k / 12) * PI;
          line(
            [
              [256 + Math.cos(a) * 52, 128 + Math.sin(a) * 52],
              [256 + Math.cos(a) * 98, 128 + Math.sin(a) * 98],
            ],
            5,
            'rgba(255,230,140,.8)',
          );
        }
        poly(
          [
            [10, 160],
            [96, 66],
            [170, 142],
            [214, 98],
            [276, 160],
            [344, 88],
            [410, 146],
            [456, 112],
            [502, 160],
          ],
          '#3c5f8c',
        );
        rect(10, 154, 492, 92, '#2f7d3c');
        g.fillStyle = '#4aa7d6';
        g.beginPath();
        g.moveTo(236, 156);
        g.bezierCurveTo(200, 180, 330, 200, 190, 246);
        g.lineTo(340, 246);
        g.bezierCurveTo(400, 206, 250, 186, 276, 156);
        g.fill();
        for (const [x, y] of [
          [72, 196],
          [420, 204],
        ]) {
          rect(x - 24, y - 14, 48, 32, '#e9d9b0');
          poly(
            [
              [x - 34, y - 12],
              [x, y - 40],
              [x + 34, y - 12],
            ],
            RD,
          );
          rect(x - 6, y, 12, 18, BK);
        }
        for (const x of [30, 126, 380, 478]) {
          g.lineCap = 'round';
          line(
            [
              [x, 214],
              [x + 6, 178],
              [x + 4, 146],
            ],
            6,
            '#6b4424',
          );
          for (let k = 0; k < 6; k++) {
            const a = -PI * (0.05 + k * 0.18);
            line(
              [
                [x + 4, 146],
                [x + 4 + Math.cos(a) * 20, 138 + Math.sin(a) * 18],
                [x + 4 + Math.cos(a) * 34, 152 + Math.sin(a) * 18],
              ],
              7,
              '#1c5c2c',
            );
          }
        }
        for (const [x, y] of [
          [330, 40],
          [362, 54],
          [300, 58],
        ])
          line(
            [
              [x - 10, y - 5],
              [x - 4, y - 7],
              [x, y],
              [x + 4, y - 7],
              [x + 10, y - 5],
            ],
            3,
            BK,
          );
        g.strokeStyle = YL;
        g.lineWidth = 9;
        g.strokeRect(7, 7, 498, 242);
      });
      age('sunrise', 0.8);
      on('bus_ad', () => {
        const q = g.createLinearGradient(0, 0, 1024, 0);
        q.addColorStop(0, '#0e6f8e');
        q.addColorStop(0.55, '#12a0a0');
        q.addColorStop(1, '#f2c230');
        rect(0, 0, 1024, 256, q);
        for (let k = 0; k < 90; k++) {
          const x = R() * 700,
            y = R() * 256;
          line(
            [
              [x, y],
              [x - 9, y + 30],
            ],
            3,
            'rgba(255,255,255,.35)',
          );
        }
        text('CHHATRI HOUSE', 330, 78, 560, 92, Bl, '#ffffff', { sh: 'rgba(0,40,60,.6)' });
        text('छत्री हाऊस', 330, 160, 520, 78, Y, '#ffe27a', { sh: 'rgba(0,40,60,.6)' });
        text('Rain or shine, since 1961  ·  Kalbadevi', 330, 222, 560, 34, K7, '#ffffff');
        g.save();
        g.translate(820, 142);
        for (let k = 0; k < 8; k++) {
          g.fillStyle = k & 1 ? '#c4231c' : '#fff3d6';
          g.beginPath();
          g.moveTo(0, -112);
          g.arc(0, 0, 152, PI + (k * PI) / 8, PI + ((k + 1) * PI) / 8);
          g.fill();
        }
        g.translate(-820, 0);
        g.fillStyle = q;
        for (let k = 0; k < 8; k++) {
          g.beginPath();
          g.arc(820 - 152 + (k + 0.5) * 38, 4, 19, PI, 0);
          g.fill();
        }
        g.translate(820, 0);
        g.strokeStyle = '#3a2413';
        g.lineWidth = 9;
        g.beginPath();
        g.moveTo(0, -112);
        g.lineTo(0, 84);
        g.arc(-16, 84, 16, 0, PI);
        g.stroke();
        g.restore();
      });
      age('bus_ad', 0.35);
      const lab = (n, a, b, bg, c) =>
          on(n, (w, hh) => {
            if (bg) rect(3, 3, w - 6, hh - 6, bg);
            text(a, w * 0.27, hh * 0.54, w * 0.48, 38, Bl, c);
            text(b, w * 0.75, hh * 0.56, w * 0.46, 40, K7, c);
          }),
        CR = '#f7e9c8';
      lab('bus_entry', 'प्रवेश', 'ENTRY', '#1b6a37', '#fff');
      lab('bus_exit', 'बाहेर', 'EXIT', '#a81d18', '#fff');
      lab('bus_fleet', 'मुंबई', '4103', '', CR);
      lab('bus_ladies', 'महिला', 'LADIES', '#174a9a', '#fff');
      on('bus_smoke', (w, hh) => {
        rect(3, 3, w - 6, hh - 6, '#f4f0e4');
        ring(34, 32, 22, 6, RD);
        rect(18, 28, 32, 7, BK);
        line(
          [
            [18, 48],
            [50, 16],
          ],
          6,
          RD,
        );
        text('धूम्रपान मनाई', 156, 22, 180, 24, Bl, RD);
        text('NO SMOKING', 156, 46, 180, 26, K7, BK);
      });
      on('bus_seats', (w, hh) => {
        text('SEATS 43+32  STANDING 20', w / 2, 20, w - 12, 26, K7, CR);
        text('बसणारे 75  ·  MUMBAI CITY SERVICE', w / 2, 46, w - 12, 22, Bl, CR);
      });
      on('bus_emerg', (w, hh) => {
        rect(3, 3, w - 6, hh - 6, '#c4231c');
        text('EMERGENCY DOOR', w / 2, 20, w - 20, 27, K7, '#fff');
        text('आपत्कालीन दरवाजा', w / 2, 45, w - 20, 24, Bl, '#fff');
      });
      on('bus_dist', (w, hh) => {
        text('अंतर ठेवा', w / 2, 20, w - 12, 30, Bl, CR);
        text('KEEP DISTANCE', w / 2, 48, w - 12, 28, K7, CR);
      });
      on('permit', () => {
        text('महाराष्ट्र', 96, 34, 180, 44, Bl, WH);
        text('ALL INDIA PERMIT', 96, 72, 180, 26, K7, YL);
      });
      age('permit', 0.8);
      on('truck_name', () => {
        text('समुद्र राणी', 134, 50, 246, 70, Y, YL, { st: RD, sw: 0.1 });
        text('SAMUDRA RANI', 388, 52, 232, 50, K7, WH);
      });
      on('load', () => {
        text('वजन 900 किलो', 160, 30, 290, 38, Bl, WH);
        text('LOAD 900 KG  ·  TARE 780 KG', 160, 70, 300, 30, K7, WH);
      });
      age('load', 0.9);
    },
    0.16,
  );
  if (id('decalC') >= 0)
    decal(
      'decalC',
      () => {
        const OR = '#e8581c',
          NV = '#17396f',
          CRM = '#f7ecd0',
          pulse = (x, y, w, k, c, lw) => {
            const P = [
              [0, 0],
              [0.3, 0],
              [0.34, -0.18],
              [0.38, 0],
              [0.42, 0],
              [0.45, 0.22],
              [0.5, -1],
              [0.55, 0.62],
              [0.59, 0],
              [0.66, 0],
              [0.71, -0.26],
              [0.77, 0],
              [1, 0],
            ];
            g.lineJoin = g.lineCap = 'round';
            line(
              P.map(p => [x + p[0] * w, y + p[1] * k]),
              lw,
              c,
            );
          };
        /* the ambulance: mirrored on the nose so the driver ahead reads it in his mirror */
        on('amb_front', (w, hh) => {
          g.save();
          g.translate(w, 0);
          g.scale(-1, 1);
          text('AMBULANCE', w / 2, hh * 0.55, w * 0.97, 100, K7, RD);
          g.restore();
        });
        on('amb_rear', (w, hh) => {
          text('आपत्कालीन', w * 0.5, 30, w * 0.92, 46, Bl, RD);
          text('EMERGENCY · KEEP CLEAR', w * 0.5, 74, w * 0.94, 34, K7, NV);
        });
        on('amb_side', (w, hh) => {
          text('रुग्णवाहिका', 262, 60, 480, 92, Bl, RD);
          text('AMBULANCE', 760, 62, 480, 104, K7, RD);
          pulse(16, 134, 470, 30, NV, 7);
          pulse(538, 134, 470, 30, NV, 7);
        });
        on('amb_door', () => {
          ring(128, 128, 116, 9, NV);
          ring(128, 128, 80, 4, NV);
          arc('SAGAR JEEVAN SEVA', 128, 128, 98, 0, 0.168, 24, K7, NV);
          arc('२४ तास सेवा', 128, 128, 99, PI, 0.17, 24, Bl, RD, 1);
          g.save();
          g.translate(128, 118);
          g.fillStyle = RD;
          g.beginPath();
          g.moveTo(0, 46);
          g.bezierCurveTo(-84, -8, -40, -68, 0, -30);
          g.bezierCurveTo(40, -68, 84, -8, 0, 46);
          g.fill();
          g.restore();
          pulse(72, 122, 112, 34, WH, 7);
        });
        /* two bags that are never without work */
        on('bag_a', () => {
          g.save();
          g.translate(128, 74);
          g.fillStyle = WH;
          g.beginPath();
          g.moveTo(-58, 0);
          g.bezierCurveTo(-54, 46, 54, 46, 58, 0);
          g.closePath();
          g.fill();
          rect(-66, -9, 132, 11, WH);
          rect(-22, 36, 44, 8, WH);
          g.lineCap = 'round';
          for (const x of [-26, 0, 26]) {
            g.strokeStyle = WH;
            g.lineWidth = 7;
            g.beginPath();
            g.moveTo(x, -20);
            g.bezierCurveTo(x - 13, -34, x + 13, -42, x, -58);
            g.stroke();
          }
          g.restore();
          text('घरपोच', 128, 164, 236, 88, Bl, WH);
          text('GHARPOCH · HOT MEALS', 128, 222, 236, 34, K7, '#ffe27a');
        });
        on('bag_b', () => {
          g.save();
          g.translate(128, 72);
          poly(
            [
              [-54, -8],
              [54, -8],
              [42, 48],
              [-42, 48],
            ],
            WH,
          );
          g.strokeStyle = WH;
          g.lineWidth = 9;
          g.beginPath();
          g.arc(0, -8, 38, PI, TAU);
          g.stroke();
          for (const x of [-26, 0, 26]) rect(x - 4, 4, 8, 34, '#1f6f5c');
          g.fillStyle = '#ffe27a';
          g.beginPath();
          g.ellipse(-16, -20, 12, 22, -0.4, 0, TAU);
          g.fill();
          disc(16, -18, 14, '#f0a24a');
          g.restore();
          text('सामान', 128, 162, 232, 86, Bl, WH);
          text('SAAMAAN · GROCERIES', 128, 220, 236, 34, K7, '#ffe27a');
        });
        /* water tanker */
        on('tank_side', (w, hh) => {
          g.fillStyle = WH;
          g.beginPath();
          g.moveTo(0, 150);
          for (let x = 0; x <= w; x += 64) (g.quadraticCurveTo(x + 16, 128, x + 32, 150), g.quadraticCurveTo(x + 48, 172, x + 64, 150));
          g.lineTo(w, hh);
          g.lineTo(0, hh);
          g.fill();
          text('पाणी', 190, 72, 330, 134, Y, WH, { sh: 'rgba(8,24,60,.75)' });
          text('WATER', 540, 78, 320, 140, K7, WH, { sh: 'rgba(8,24,60,.75)' });
          text('पिण्याचे पाणी', 850, 50, 320, 58, Bl, '#ffe27a');
          text('10 000 LITRES', 850, 106, 320, 50, K7, '#ffe27a');
        });
        age('tank_side', 0.8);
        on('tank_rear', () => {
          g.save();
          g.translate(128, 82);
          g.fillStyle = WH;
          g.beginPath();
          g.moveTo(0, -74);
          g.bezierCurveTo(62, 4, 44, 60, 0, 60);
          g.bezierCurveTo(-44, 60, -62, 4, 0, -74);
          g.fill();
          g.restore();
          text('पाणी', 128, 92, 70, 40, Bl, NV);
          text('पाणी जपून वापरा', 128, 176, 236, 40, Bl, WH);
          text('SAVE EVERY DROP', 128, 222, 236, 36, K7, '#ffe27a');
        });
        age('tank_rear', 0.8);
        on('tank_door', () => {
          text('समुद्र जल सेवा', 144, 32, 270, 44, Bl, WH);
          text('SAMUDRA JAL SEVA · MUMBAI', 144, 74, 274, 28, K7, '#ffe27a');
        });
        age('tank_door', 0.8);
        /* handcart, luxury saloon, van */
        on('cart_name', () => {
          text('भाऊ हातगाडी सेवा', 160, 34, 290, 46, Bl, '#f3d9a0');
          text('47', 346, 36, 60, 52, K7, '#f3d9a0');
        });
        age('cart_name', 1.4);
        on('nm_luxe', () => text('M A Y U R A', 128, 17, 236, 28, K7, '#e6eaee', { sh: 'rgba(0,0,0,.6)' }));
        on('nm_van', () => text('SAHYOG', 128, 17, 230, 30, K7, '#3a3f45'));
        on('lux_badge', () => {
          g.save();
          g.translate(48, 48);
          for (const [a, b, c] of [
            [24, 44, '#c9ced3'],
            [20, 38, '#1c2a5e'],
            [15, 27, '#1f8f8a'],
            [9, 15, '#e8c14a'],
            [5, 8, '#1c2a5e'],
          ]) {
            g.fillStyle = c;
            g.beginPath();
            g.ellipse(0, (44 - b) * 0.35, a, b, 0, 0, TAU);
            g.fill();
          }
          g.restore();
        });
        /* truck: the board over the cab, the door, a band of painted panels */
        on('truck_crown', (w, hh) => {
          rect(0, 0, w, hh, '#b3201a');
          rect(0, 0, w, 9, YL);
          rect(0, hh - 9, w, 9, YL);
          text('मुंबई', 200, 58, 300, 82, Y, YL, { sh: BK });
          text('नाशिक', 512, 58, 280, 82, Y, WH, { sh: BK });
          text('पुणे', 824, 58, 280, 82, Y, YL, { sh: BK });
          for (const x of [356, 668]) {
            g.save();
            g.translate(x, 56);
            petal(8, 5, 32, 11, WH);
            disc(0, 0, 8, YL);
            g.restore();
          }
        });
        age('truck_crown', 0.7);
        on('truck_door', () => {
          text('महाराष्ट्र', 160, 32, 290, 50, Bl, WH);
          text('ALL INDIA PERMIT', 160, 72, 300, 34, K7, YL);
          text('U/L 9000 KG', 160, 100, 200, 20, K7, WH);
        });
        age('truck_door', 0.8);
        on('truck_panel', (w, hh) => {
          const C = ['#1a4a94', '#b3201a', '#1c7a3c', '#e08a1a'];
          for (let k = 0; k < 4; k++) {
            const x = k * 176;
            rect(x + 4, 4, 168, hh - 8, C[k]);
            g.strokeStyle = YL;
            g.lineWidth = 6;
            g.strokeRect(x + 10, 10, 156, hh - 20);
            g.save();
            g.translate(x + 88, hh / 2);
            if (k & 1) {
              petal(12, 10, 42, 11, YL);
              petal(12, 8, 28, 8, WH, 0.26);
              disc(0, 0, 9, RD);
            } else {
              poly(
                [
                  [0, -40],
                  [58, 0],
                  [0, 40],
                  [-58, 0],
                ],
                WH,
              );
              poly(
                [
                  [0, -28],
                  [42, 0],
                  [0, 28],
                  [-42, 0],
                ],
                k ? OR : RD,
              );
              petal(6, 4, 20, 8, YL);
            }
            g.restore();
          }
        });
        age('truck_panel', 0.8);
      },
      0.16,
    );
  /* two more painters for the lorry. Each piece is drawn in the proportions it has on the lorry and squeezed into its place on the sheet */
  if (id('decalD') >= 0)
    decal(
      'decalD',
      () => {
        const lv = (n, w0, h0, f, k = 0.7) => {
            on(n, (w, hh) => {
              g.save();
              g.scale(w / w0, hh / h0);
              f(w0, h0);
              g.restore();
            });
            if (k) age(n, k);
          },
          TE = '#0f7a80',
          CO = '#e2562f',
          CR = '#f3e7c6',
          DG = '#1d6b3a',
          SK = '#2f86bf';
        const medal = (a, b, f) => {
          disc(128, 128, 120, a);
          ring(128, 128, 116, 9, b);
          ring(128, 128, 102, 4, WH);
          g.save();
          g.beginPath();
          g.arc(128, 128, 99, 0, TAU);
          g.clip();
          f();
          g.restore();
        };
        const swan = (x, y, k, fl) => {
          g.save();
          g.translate(x, y);
          g.scale(k * fl, k);
          g.fillStyle = '#ffffff';
          g.beginPath();
          g.moveTo(-46, 4);
          g.bezierCurveTo(-50, -26, -8, -30, 20, -10);
          g.bezierCurveTo(34, 0, 36, 20, 10, 24);
          g.bezierCurveTo(-24, 28, -42, 22, -46, 4);
          g.fill();
          g.lineCap = 'round';
          g.strokeStyle = '#ffffff';
          g.lineWidth = 11;
          g.beginPath();
          g.moveTo(22, 0);
          g.bezierCurveTo(48, -22, 14, -46, 34, -66);
          g.stroke();
          disc(36, -67, 9, '#ffffff');
          poly(
            [
              [43, -70],
              [60, -62],
              [43, -61],
            ],
            CO,
          );
          disc(38, -69, 2, BK);
          g.strokeStyle = '#9fb8c6';
          g.lineWidth = 3;
          for (const q of [0, 9]) {
            g.beginPath();
            g.moveTo(-34 + q, -4 + q);
            g.quadraticCurveTo(-8 + q, -14 + q, 10, 4 + q);
            g.stroke();
          }
          g.restore();
        };
        const palm = (x, y, k) => {
          g.lineCap = 'round';
          line(
            [
              [x, y],
              [x + 5 * k, y - 40 * k],
              [x + 3 * k, y - 76 * k],
            ],
            6 * k,
            '#5e3c20',
          );
          for (let j = 0; j < 7; j++) {
            const a = -PI * (0.02 + j * 0.16),
              X = x + 3 * k,
              Y_ = y - 76 * k;
            line(
              [
                [X, Y_],
                [X + Math.cos(a) * 20 * k, Y_ + Math.sin(a) * 16 * k - 5 * k],
                [X + Math.cos(a) * 38 * k, Y_ + Math.sin(a) * 14 * k + 11 * k],
              ],
              6 * k,
              '#16502a',
            );
          }
        };
        /* first painter: he comes from the coast */
        lv('t1_horn', 1024, 160, () => {
          text('HORN', 238, 86, 380, 138, K7, WH, { sh: 'rgba(5,20,50,.8)' });
          text('PLEASE', 790, 86, 430, 138, K7, WH, { sh: 'rgba(5,20,50,.8)' });
          disc(500, 80, 74, YL);
          disc(500, 80, 64, RD);
          text('OK', 500, 88, 104, 92, Y, WH);
        });
        lv('t1_sun', 512, 256, () => {
          const q = g.createLinearGradient(0, 0, 0, 150);
          q.addColorStop(0, '#3a2f78');
          q.addColorStop(0.55, '#e2643a');
          q.addColorStop(1, '#ffcf6a');
          rect(8, 8, 496, 150, q);
          disc(330, 146, 44, '#ffe9a6');
          rect(8, 146, 496, 102, '#15608f');
          for (let k = 0; k < 26; k++) {
            const x = 20 + R() * 470,
              y = 154 + R() * 88,
              w = 10 + R() * 34;
            rect(x, y, w, 3, Math.abs(x + w / 2 - 330) < 50 ? '#ffd98a' : 'rgba(190,225,240,.6)');
          }
          poly(
            [
              [120, 188],
              [262, 188],
              [238, 218],
              [146, 218],
            ],
            CO,
          );
          rect(120, 184, 142, 7, WH);
          line(
            [
              [190, 186],
              [196, 54],
            ],
            5,
            '#4a2e18',
          );
          poly(
            [
              [200, 60],
              [262, 172],
              [200, 176],
            ],
            '#fbf3dc',
          );
          poly(
            [
              [186, 74],
              [134, 170],
              [188, 176],
            ],
            '#f3d9a0',
          );
          poly(
            [
              [196, 54],
              [226, 62],
              [196, 70],
            ],
            RD,
          );
          disc(158, 178, 8, '#5a3a22');
          palm(44, 236, 1.25);
          palm(84, 244, 0.95);
          for (const [x, y] of [
            [388, 52],
            [414, 66],
            [368, 72],
          ])
            line(
              [
                [x - 10, y - 5],
                [x - 4, y - 7],
                [x, y],
                [x + 4, y - 7],
                [x + 10, y - 5],
              ],
              3,
              BK,
            );
          g.strokeStyle = YL;
          g.lineWidth = 10;
          g.strokeRect(7, 7, 498, 242);
        });
        lv('t1_lotus', 256, 256, () =>
          medal(SK, YL, () => {
            rect(0, 156, 256, 100, '#1f5f96');
            for (let k = 0; k < 9; k++) rect(30 + R() * 180, 164 + R() * 60, 30, 3, 'rgba(255,255,255,.5)');
            swan(80, 156, 0.86, 1);
            swan(178, 156, 0.86, -1);
            lotus(128, 196, 0.26);
          }),
        );
        lv('t1_peacock', 256, 256, () =>
          medal(CR, RD, () => {
            g.save();
            g.translate(128, 128);
            petal(8, 30, 96, 26, '#1f7a45', 0.2);
            petal(10, 8, 74, 24, '#b5203c');
            petal(10, 6, 56, 18, '#d8405c', 0.31);
            petal(8, 4, 38, 13, '#ef7d92', 0.1);
            disc(0, 0, 10, YL);
            g.restore();
          }),
        );
        lv(
          't1_name',
          512,
          96,
          () => {
            text('सागर लहर', 134, 50, 246, 70, Y, YL, { st: BL, sw: 0.1 });
            text('SAGAR LAHAR', 388, 52, 232, 50, K7, WH);
          },
          0.5,
        );
        lv('t1_door', 320, 112, () => {
          text('महाराष्ट्र', 160, 32, 290, 50, Bl, WH);
          text('GOODS CARRIAGE', 160, 72, 300, 34, K7, YL);
          text('U/L 9000 KG', 160, 100, 200, 20, K7, WH);
        });
        lv('t1_crown', 1024, 112, (w, hh) => {
          rect(0, 0, w, hh, BL);
          rect(0, 0, w, 8, YL);
          rect(0, hh - 8, w, 8, YL);
          text('रत्नागिरी', 190, 60, 290, 78, Y, WH, { sh: BK });
          text('मुंबई', 512, 60, 270, 82, Y, YL, { sh: BK });
          text('गोवा', 838, 60, 260, 82, Y, WH, { sh: BK });
          for (const x of [356, 676]) {
            g.save();
            g.translate(x, 56);
            petal(5, 0, 32, 13, RD, -PI / 2);
            petal(5, 0, 18, 8, YL, -PI / 2);
            g.restore();
          }
        });
        lv('t1_panel', 1024, 151, (w, hh) => {
          const C = [TE, CR, '#17406e', CO, CR, TE];
          for (let k = 0; k < 6; k++) {
            const x = k * 170.67;
            rect(x + 3, 4, 164.6, hh - 8, C[k]);
            g.strokeStyle = k % 3 === 1 ? RD : YL;
            g.lineWidth = 6;
            g.strokeRect(x + 10, 11, 150, hh - 22);
            g.save();
            g.translate(x + 85, hh / 2);
            if (k % 3 === 0) {
              petal(14, 10, 54, 11, YL);
              petal(14, 8, 38, 8, WH, 0.22);
              petal(7, 4, 22, 9, RD);
              disc(0, 0, 7, YL);
            } else if (k % 3 === 1) {
              g.translate(-128 * 0.47, -128 * 0.47);
              g.scale(0.47, 0.47);
              lotus(128, 118, 0.95);
            } else {
              for (const e of [-1, 1]) {
                g.save();
                g.scale(e, 1);
                g.translate(34, 6);
                g.rotate(-0.5);
                for (const [a, b, c] of [
                  [17, 40, '#1f8f5a'],
                  [12, 26, YL],
                  [8, 17, '#1552a8'],
                  [4, 9, '#0c1c3c'],
                ]) {
                  g.fillStyle = c;
                  g.beginPath();
                  g.ellipse(0, -8 + (40 - b) * 0.3, a, b, 0, 0, TAU);
                  g.fill();
                }
                g.restore();
              }
              disc(0, 30, 9, YL);
            }
            g.restore();
          }
        });
        /* second painter: from the hills */
        lv('t2_horn', 1024, 160, () => {
          for (const e of [1, -1]) {
            g.save();
            g.translate(e > 0 ? 84 : 940, 82);
            g.scale(e, 1);
            disc(-46, 0, 27, BK);
            disc(-52, -8, 8, 'rgba(255,255,255,.35)');
            poly(
              [
                [-22, -8],
                [16, -13],
                [58, -46],
                [58, 46],
                [16, 13],
                [-22, 8],
              ],
              YL,
            );
            g.fillStyle = '#b8860f';
            g.beginPath();
            g.ellipse(58, 0, 12, 46, 0, 0, TAU);
            g.fill();
            g.restore();
          }
          text('BLOW  HORN', 512, 86, 690, 142, Y, RD, { st: WH, sw: 0.15, sh: 'rgba(40,20,0,.6)' });
        });
        lv('t2_sun', 512, 256, () => {
          const q = g.createLinearGradient(0, 0, 0, 150);
          q.addColorStop(0, '#4a94c8');
          q.addColorStop(1, '#dff0f2');
          rect(8, 8, 496, 160, q);
          for (const [x, y, k] of [
            [110, 52, 1],
            [390, 40, 1.2],
          ])
            for (const [a, b, r] of [
              [-24, 4, 15],
              [-6, -4, 20],
              [16, 2, 17],
              [32, 6, 11],
            ])
              disc(x + a * k, y + b * k, r * k, '#ffffff');
          poly(
            [
              [8, 140],
              [70, 74],
              [120, 116],
              [196, 50],
              [262, 124],
              [330, 78],
              [420, 132],
              [504, 86],
              [504, 180],
              [8, 180],
            ],
            '#5d8c7c',
          );
          poly(
            [
              [8, 168],
              [90, 118],
              [170, 156],
              [270, 112],
              [360, 158],
              [504, 126],
              [504, 248],
              [8, 248],
            ],
            '#3a7d3f',
          );
          poly(
            [
              [8, 206],
              [140, 176],
              [300, 204],
              [504, 180],
              [504, 248],
              [8, 248],
            ],
            '#2a6430',
          );
          rect(222, 124, 9, 60, '#e6f4fa');
          rect(232, 130, 4, 50, '#bfe0ee');
          g.strokeStyle = '#54565a';
          g.lineWidth = 26;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(300, 262);
          g.bezierCurveTo(460, 226, 210, 208, 330, 180);
          g.bezierCurveTo(400, 162, 380, 150, 420, 146);
          g.stroke();
          g.strokeStyle = '#f4efe2';
          g.lineWidth = 3;
          g.setLineDash([10, 9]);
          g.beginPath();
          g.moveTo(300, 262);
          g.bezierCurveTo(460, 226, 210, 208, 330, 180);
          g.stroke();
          g.setLineDash([]);
          rect(322, 190, 34, 20, CO);
          rect(356, 196, 15, 14, YL);
          disc(330, 212, 5, BK);
          disc(360, 212, 5, BK);
          for (const [x, y] of [
            [60, 214],
            [96, 226],
            [448, 214],
            [480, 226],
          ]) {
            rect(x - 3, y, 6, 16, '#5a3a22');
            poly(
              [
                [x - 17, y + 2],
                [x, y - 36],
                [x + 17, y + 2],
              ],
              '#16482a',
            );
          }
          g.strokeStyle = RD;
          g.lineWidth = 10;
          g.strokeRect(7, 7, 498, 242);
        });
        lv('t2_lotus', 256, 256, () =>
          medal(RD, YL, () => {
            g.save();
            g.translate(128, 128);
            petal(18, 34, 98, 13, YL);
            petal(18, 34, 82, 9, '#f08a1a', 0.174);
            disc(0, 0, 44, YL);
            disc(0, 0, 37, '#f7cf4a');
            disc(-14, -8, 4.5, BK);
            disc(14, -8, 4.5, BK);
            g.strokeStyle = BK;
            g.lineWidth = 4;
            g.lineCap = 'round';
            g.beginPath();
            g.arc(0, 2, 17, 0.35, PI - 0.35);
            g.stroke();
            g.restore();
          }),
        );
        lv('t2_peacock', 256, 256, () =>
          medal(DG, YL, () => {
            g.save();
            g.translate(128, 128);
            petal(8, 14, 94, 24, WH);
            petal(8, 14, 78, 18, RD);
            petal(8, 20, 66, 13, YL, PI / 8);
            petal(8, 8, 44, 12, '#1a4a94');
            disc(0, 0, 14, WH);
            disc(0, 0, 8, RD);
            g.restore();
          }),
        );
        lv(
          't2_name',
          512,
          96,
          () => {
            text('सह्याद्री', 122, 50, 226, 72, Y, RD, { st: WH, sw: 0.12 });
            text('KING OF THE GHATS', 372, 52, 270, 44, K7, DG);
          },
          0.5,
        );
        lv('t2_door', 320, 112, () => {
          text('माल वाहक', 160, 32, 290, 50, Bl, RD);
          text('NATIONAL PERMIT', 160, 72, 300, 34, K7, BL);
          text('U/L 9000 KG', 160, 100, 200, 20, K7, BK);
        });
        lv('t2_crown', 1024, 112, (w, hh) => {
          rect(0, 0, w, hh, DG);
          rect(0, 0, w, 8, WH);
          rect(0, hh - 8, w, 8, WH);
          text('शुभ यात्रा', 512, 60, 420, 86, Y, YL, { sh: BK });
          text('पुणे', 150, 60, 200, 74, Y, WH, { sh: BK });
          text('सातारा', 868, 60, 220, 74, Y, WH, { sh: BK });
          for (const x of [270, 746]) {
            g.save();
            g.translate(x, 56);
            petal(12, 5, 34, 8, YL);
            disc(0, 0, 8, RD);
            g.restore();
          }
        });
        lv('t2_panel', 1024, 151, (w, hh) => {
          rect(2, 3, w - 4, hh - 6, CR);
          for (const y of [15, hh - 15])
            for (let k = 0; k < 40; k++) {
              const x = 13 + k * 25.6;
              poly(
                [
                  [x - 11, y],
                  [x, y - 9],
                  [x + 11, y],
                  [x, y + 9],
                ],
                k % 2 ? RD : DG,
              );
            }
          for (const [x, c] of [
            [90, RD],
            [250, DG],
            [774, DG],
            [934, RD],
          ]) {
            g.save();
            g.translate(x, hh / 2);
            petal(12, 9, 46, 10, c);
            petal(12, 7, 32, 8, YL, 0.26);
            petal(6, 3, 18, 8, WH);
            disc(0, 0, 6, RD);
            g.restore();
            scroll(x + (x < 512 ? 52 : -52), hh / 2 - 6, 0.52, c, x < 512 ? 1 : -1);
          }
          text('फिर मिलेंगे', 512, 62, 330, 74, Y, RD, { sh: 'rgba(60,30,0,.25)' });
          text('SEE YOU AGAIN', 512, 112, 300, 36, K7, BL);
        });
        /* the city bus sells sandals; the police; the mini carrier */
        on('bus_ad2', (w, hh) => {
          const q = g.createLinearGradient(0, 0, w, 0);
          q.addColorStop(0, '#f2b51f');
          q.addColorStop(1, '#f7d774');
          rect(0, 0, w, hh, q);
          text('चलते रहो', 262, 36, 300, 62, Y, '#a81d18');
          text('CHALTE RAHO CHAPPAL', 262, 80, 310, 40, K7, '#14284e');
          text('Knows every pothole by name  ·  Dadar', 262, 110, 310, 22, K7, '#14284e');
          for (const [x, a, e] of [
            [56, -0.22, 1],
            [462, 0.22, -1],
          ])
            for (const d of [0, 1]) {
              g.save();
              g.translate(x + (d ? 26 * e : -14 * e), 64 + d * 6);
              g.rotate(a);
              g.scale(e, 1);
              g.fillStyle = '#14284e';
              g.beginPath();
              g.ellipse(0, 0, 19, 50, 0, 0, TAU);
              g.fill();
              g.fillStyle = '#2f86bf';
              g.beginPath();
              g.ellipse(0, 0, 15, 45, 0, 0, TAU);
              g.fill();
              line(
                [
                  [-14, 6],
                  [0, -24],
                  [14, 6],
                ],
                6,
                '#fff3d6',
              );
              disc(0, -25, 5, '#fff3d6');
              g.restore();
            }
        });
        age('bus_ad2', 0.4);
        on('police_word', (w, hh) => {
          text('पोलीस', 98, 36, 176, 60, Bl, '#14284e');
          text('POLICE', 280, 37, 186, 66, K7, '#14284e');
        });
        on('mini_side', (w, hh) => {
          rect(2, 2, w - 4, hh - 4, WH);
          g.strokeStyle = RD;
          g.lineWidth = 3;
          g.strokeRect(6, 6, w - 12, hh - 12);
          text('माल वाहक', 70, 34, 112, 32, Bl, RD);
          text('GOODS CARRIER', 188, 35, 118, 30, K7, BL);
        });
        age('mini_side', 0.5);
        on('mini_name', (w, hh) => {
          rect(2, 4, w - 4, hh - 8, YL);
          text('छोटा पॅकेट', w / 2, 34, w - 24, 50, Y, RD);
        });
        age('mini_name', 0.4);
      },
      0.16,
    );
  /* the buses: operators, names and pictures of our own. Boards that glow at night (k = 3 in the models) must be painted right out to their edges */
  if (id('decalE') >= 0)
    decal(
      'decalE',
      () => {
        const NV = '#14284e',
          CR = '#f6ecd2',
          OR = '#e8671c',
          TE = '#0e7c86',
          MG = '#b21f5c',
          wave = (P, c) => {
            g.fillStyle = c;
            g.beginPath();
            g.moveTo(P[0][0], P[0][1]);
            for (let i = 1; i < P.length; i += 3) g.bezierCurveTo(...P[i], ...P[i + 1], ...P[i + 2]);
            g.fill();
          };
        const palm = (x, y, k) => {
          g.lineCap = 'round';
          line(
            [
              [x, y],
              [x + 5 * k, y - 40 * k],
              [x + 3 * k, y - 76 * k],
            ],
            6 * k,
            '#5e3c20',
          );
          for (let j = 0; j < 7; j++) {
            const a = -PI * (0.02 + j * 0.16),
              X = x + 3 * k,
              Y_ = y - 76 * k;
            line(
              [
                [X, Y_],
                [X + Math.cos(a) * 20 * k, Y_ + Math.sin(a) * 16 * k - 5 * k],
                [X + Math.cos(a) * 38 * k, Y_ + Math.sin(a) * 14 * k + 11 * k],
              ],
              6 * k,
              '#16502a',
            );
          }
        };
        const star = (x, y, r, c, n = 5) => {
          g.fillStyle = c;
          g.beginPath();
          for (let i = 0; i < n * 2; i++) {
            const a = (i / n) * PI - PI / 2,
              q = i % 2 ? r * 0.42 : r;
            g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
          }
          g.fill();
        };
        const eye = (x, y, r, a) => {
          /* one eye of a peacock's feather */ g.save();
          g.translate(x, y);
          g.rotate(a);
          for (const [rx, ry, c, dy] of [
            [1, 1.45, '#1c6b3f', 0],
            [0.8, 1.18, '#c9a227', 0.06],
            [0.62, 0.92, '#1f8f9a', 0.12],
            [0.4, 0.58, '#15306e', 0.2],
            [0.18, 0.26, '#0a1230', 0.3],
          ]) {
            g.fillStyle = c;
            g.beginPath();
            g.ellipse(0, dy * r, rx * r, ry * r, 0, 0, TAU);
            g.fill();
          }
          g.restore();
        };
        /* one picture 2048 long over the whole side of the sleeper coach, front half and back half */
        const flank = off => {
          g.save();
          g.translate(-off, 0);
          wave(
            [
              [0, 118],
              [260, 70],
              [520, 130],
              [820, 92],
              [1160, 48],
              [1560, 40],
              [2048, 8],
              [2048, 8],
              [2048, 60],
              [2048, 60],
              [1600, 78],
              [1200, 96],
              [860, 118],
            ],
            MG,
          );
          wave(
            [
              [0, 118],
              [300, 92],
              [560, 140],
              [900, 108],
              [1240, 76],
              [1660, 70],
              [2048, 40],
              [2048, 40],
              [2048, 78],
              [2048, 78],
              [1640, 100],
              [1300, 112],
              [980, 118],
            ],
            OR,
          );
          wave(
            [
              [0, 118],
              [420, 104],
              [760, 130],
              [1100, 116],
              [1420, 100],
              [1760, 92],
              [2048, 74],
              [2048, 74],
              [2048, 118],
              [2048, 118],
              [1700, 118],
              [1500, 118],
              [1300, 118],
            ],
            YL,
          );
          g.strokeStyle = 'rgba(255,240,200,.85)';
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(0, 112);
          g.bezierCurveTo(260, 60, 520, 122, 820, 84);
          g.bezierCurveTo(1160, 40, 1560, 32, 2048, 2);
          g.stroke();
          for (let i = 0; i < 13; i++) {
            const a = -1.25 + (i / 12) * 1.9,
              r = 52 + (i % 3) * 13,
              x = 1990 - Math.cos(a) * r * 1.9,
              y = 66 + Math.sin(a) * r * 0.86;
            line(
              [
                [2012, 78],
                [(x + 2012) / 2, (y + 70) / 2 - 4],
                [x, y],
              ],
              1.6,
              '#1c6b3f',
            );
            eye(x, y, 8.5, a + PI / 2);
          }
          for (let i = 0; i < 9; i++) {
            const a = -1.1 + (i / 8) * 1.6,
              x = 52 + Math.cos(a) * 88,
              y = 70 + Math.sin(a) * 50;
            line(
              [
                [20, 84],
                [x, y],
              ],
              1.6,
              '#1c6b3f',
            );
            eye(x, y, 8, a - PI / 2 + PI);
          }
          text('शाही सवारी', 590, 56, 470, 74, Y, YL, { st: '#4a0d2a', sw: 0.14, sh: 'rgba(0,0,0,.35)' });
          text('SHAHI SAWARI', 1420, 56, 600, 84, K7, '#fff7e0', { st: '#4a0d2a', sw: 0.13, sh: 'rgba(0,0,0,.35)' });
          text('TRAVELS', 1786, 32, 130, 32, K7, NV);
          text('मुंबई · पुणे · नाशिक · गोवा', 272, 30, 200, 26, Bl, NV);
          for (const [x, y, r] of [
            [905, 40, 12],
            [960, 62, 8],
            [1088, 42, 10],
            [1130, 26, 6],
            [1745, 60, 9],
          ])
            star(x, y, r, '#fff3c4');
          g.restore();
        };
        on('sl_a', () => flank(0));
        on('sl_b', () => flank(1024));
        on('sl_rear', (w, hh) => {
          g.save();
          g.translate(w / 2, hh * 0.8);
          for (let k = 2; k >= 0; k--) {
            const n = 13 + k * 3,
              r = 72 + k * 34;
            for (let i = 0; i <= n; i++) {
              const a = PI + (i / n) * PI;
              line(
                [
                  [0, 0],
                  [Math.cos(a) * r * 1.02, Math.sin(a) * r],
                ],
                2.2,
                k % 2 ? '#1f8f6a' : '#1c6b3f',
              );
              eye(Math.cos(a) * r * 1.02, Math.sin(a) * r, 12 + k * 1.5, a + PI / 2);
            }
          }
          g.fillStyle = '#15408e';
          g.beginPath();
          g.moveTo(-20, 22);
          g.bezierCurveTo(-30, -20, -12, -36, -8, -66);
          g.bezierCurveTo(-6, -88, 14, -86, 14, -68);
          g.bezierCurveTo(14, -40, 30, -18, 20, 22);
          g.fill();
          disc(4, -76, 11, '#1a56b8');
          poly(
            [
              [13, -78],
              [28, -72],
              [13, -70],
            ],
            YL,
          );
          disc(7, -78, 3, WH);
          disc(8, -78, 1.6, BK);
          for (const d of [-8, 0, 8]) {
            line(
              [
                [2, -86],
                [2 + d, -104],
              ],
              1.6,
              YL,
            );
            disc(2 + d, -105, 3, '#1f8f9a');
          }
          g.restore();
          text('शाही सवारी', w / 2, 26, 250, 46, Y, YL, { st: '#4a0d2a', sw: 0.15 });
          text('You sleep. He drives.', w / 2, hh - 14, 280, 26, K7, '#fff7e0', { st: '#4a0d2a', sw: 0.16 });
        });
        on('curtain', (w, hh) => {
          for (let x = 0; x < w; x++) {
            const e = Math.min(1, Math.abs(x / w - 0.5) * 9),
              f = 0.55 + 0.45 * Math.sin(x * 0.33 + Math.sin(x * 0.05) * 3),
              k = 0.35 + 0.65 * f;
            if (e < 0.55) continue;
            g.fillStyle = `rgba(${(118 * k) | 0},${(24 * k) | 0},${(40 * k) | 0},.86)`;
            g.fillRect(x, 5, 1, hh);
          }
          rect(0, 2, w, 5, 'rgba(180,170,150,.8)');
          g.fillStyle = 'rgba(255,255,255,.05)';
          poly(
            [
              [w * 0.1, 0],
              [w * 0.34, 0],
              [w * 0.12, hh],
              [-w * 0.12, hh],
            ],
            'rgba(255,255,255,.06)',
          );
        });
        on('st_crest', () => {
          disc(64, 64, 62, RD);
          ring(64, 64, 56, 5, YL);
          g.save();
          g.beginPath();
          g.arc(64, 64, 50, 0, TAU);
          g.clip();
          rect(0, 0, 128, 128, '#f3c64a');
          disc(64, 58, 20, '#e2562f');
          poly(
            [
              [6, 92],
              [38, 44],
              [60, 78],
              [84, 36],
              [124, 92],
            ],
            '#1d6b3a',
          );
          poly(
            [
              [84, 36],
              [74, 52],
              [84, 58],
              [94, 52],
            ],
            WH,
          );
          rect(0, 88, 128, 40, NV);
          g.restore();
          ring(64, 98, 15, 4, WH);
          for (let i = 0; i < 6; i++)
            line(
              [
                [64, 98],
                [64 + Math.cos((i * PI) / 3) * 14, 98 + Math.sin((i * PI) / 3) * 14],
              ],
              2.4,
              WH,
            );
        });
        on('sc_crest', () => {
          g.fillStyle = NV;
          g.beginPath();
          g.moveTo(14, 10);
          g.lineTo(114, 10);
          g.lineTo(114, 66);
          g.quadraticCurveTo(110, 106, 64, 124);
          g.quadraticCurveTo(18, 106, 14, 66);
          g.fill();
          g.fillStyle = WH;
          g.beginPath();
          g.moveTo(21, 17);
          g.lineTo(107, 17);
          g.lineTo(107, 64);
          g.quadraticCurveTo(103, 99, 64, 115);
          g.quadraticCurveTo(25, 99, 21, 64);
          g.fill();
          /* a sunbird at its flower */ g.fillStyle = '#6a2a86';
          g.beginPath();
          g.ellipse(56, 52, 21, 12, -0.35, 0, TAU);
          g.fill();
          disc(76, 40, 9.5, '#1f7f6a');
          poly(
            [
              [84, 38],
              [102, 46],
              [84, 43],
            ],
            BK,
          );
          poly(
            [
              [40, 58],
              [20, 74],
              [44, 66],
            ],
            '#4a1c60',
          );
          disc(78, 38, 2, WH);
          poly(
            [
              [34, 88],
              [62, 80],
              [64, 100],
              [36, 104],
            ],
            RD,
          );
          poly(
            [
              [94, 88],
              [66, 80],
              [64, 100],
              [92, 104],
            ],
            '#1a4a94',
          );
        });
        on('e_leaf', () => {
          disc(64, 64, 60, WH);
          ring(64, 64, 55, 5, '#1f9a4a');
          g.fillStyle = '#1f9a4a';
          g.beginPath();
          g.moveTo(30, 84);
          g.bezierCurveTo(22, 38, 60, 22, 98, 26);
          g.bezierCurveTo(100, 64, 78, 96, 40, 90);
          g.fill();
          line(
            [
              [26, 98],
              [50, 72],
              [82, 42],
            ],
            4,
            WH,
          );
          poly(
            [
              [70, 34],
              [48, 68],
              [63, 68],
              [56, 96],
              [84, 58],
              [67, 58],
            ],
            YL,
          );
        });
        on('air_plane', () => {
          g.save();
          g.translate(64, 62);
          g.rotate(-0.42);
          g.fillStyle = '#14467c';
          g.beginPath();
          g.ellipse(0, 0, 54, 8.5, 0, 0, TAU);
          g.fill();
          poly(
            [
              [8, -2],
              [-22, -44],
              [-34, -44],
              [-14, -2],
            ],
            '#14467c',
          );
          poly(
            [
              [8, 2],
              [-22, 44],
              [-34, 44],
              [-14, 2],
            ],
            '#14467c',
          );
          poly(
            [
              [-38, 0],
              [-52, -18],
              [-60, -18],
              [-52, 0],
              [-60, 18],
              [-52, 18],
            ],
            '#14467c',
          );
          g.restore();
          g.strokeStyle = OR;
          g.lineWidth = 5;
          g.beginPath();
          g.moveTo(8, 112);
          g.quadraticCurveTo(66, 116, 120, 84);
          g.stroke();
        });
        on('sl_name', (w, hh) => {
          const q = g.createLinearGradient(0, 0, w, 0);
          q.addColorStop(0, '#3a0d4a');
          q.addColorStop(0.5, '#7a1450');
          q.addColorStop(1, '#3a0d4a');
          rect(0, 0, w, hh, q);
          g.strokeStyle = YL;
          g.lineWidth = 4;
          g.strokeRect(5, 5, w - 10, hh - 10);
          text('शाही सवारी', w * 0.28, 58, w * 0.45, 62, Y, YL);
          text('SHAHI SAWARI', w * 0.755, 42, w * 0.38, 46, K7, '#fff7e0');
          text('MUMBAI · GOA', w * 0.76, 82, w * 0.38, 32, K7, '#ffd27a');
        });
        on('sl_tags', (w, hh) => {
          for (const [x, y, ww, c, t, k] of [
            [6, 6, 118, RD, 'SLEEPER', WH],
            [132, 6, 118, BL, 'A/C  2 x 1', WH],
            [6, 60, 118, YL, 'आरामात झोपा', RD],
            [132, 60, 118, GR, 'NON STOP', WH],
          ]) {
            rect(x, y, ww, 46, c);
            g.strokeStyle = WH;
            g.lineWidth = 3;
            g.strokeRect(x + 4, y + 4, ww - 8, 38);
            text(t, x + ww / 2, y + 25, ww - 18, 32, t[0] > 'z' ? Bl : K7, k);
          }
        });
        on('st_name', () => {
          text('सह्याद्री परिवहन', 250, 36, 470, 64, Y, '#8f1712', { sh: 'rgba(255,255,255,.35)' });
          text('SAHYADRI TRANSPORT', 760, 39, 490, 60, K7, '#8f1712');
          star(473, 38, 12, '#8f1712');
        });
        age('st_name', 0.8);
        for (const [n, d, e] of [
          ['st_board', 'मुंबई – पुणे', 'MUMBAI – PUNE'],
          ['st_board2', 'मुंबई – नाशिक', 'MUMBAI – NASHIK'],
        ])
          on(n, (w, hh) => {
            rect(0, 0, w, hh, CR);
            g.strokeStyle = RD;
            g.lineWidth = 5;
            g.strokeRect(4, 4, w - 8, hh - 8);
            text(d, w * 0.33, 42, w * 0.56, 56, Y, RD);
            text(e, w * 0.8, 32, w * 0.32, 34, K7, NV);
            text('साधी · ORDINARY', w * 0.8, 58, w * 0.32, 20, Bl, BK);
          });
        on('st_rear', () => {
          text('सुरक्षित अंतर ठेवा', 128, 24, 246, 36, Bl, '#8f1712');
          text('KEEP DISTANCE', 128, 60, 240, 38, K7, '#8f1712');
        });
        age('st_rear', 1);
        on('sc_board', (w, hh) => {
          rect(0, 0, w, hh, '#f7b612');
          g.strokeStyle = BK;
          g.lineWidth = 5;
          g.strokeRect(4, 4, w - 8, hh - 8);
          text('शाळेची बस', w * 0.26, 42, w * 0.42, 46, Bl, BK);
          text('SCHOOL BUS', w * 0.74, 43, w * 0.43, 54, K7, BK);
        });
        on('sc_name', () => {
          rect(0, 4, 640, 72, '#1d4f8f');
          text('शिंजीर विद्यालय', 156, 42, 276, 48, Bl, WH);
          text('SUNBIRD SCHOOL', 440, 32, 246, 44, K7, WH);
          text('Girgaon  ·  drive as if they were yours', 438, 62, 260, 20, K7, '#ffe39a');
          star(598, 40, 20, YL, 8);
        });
        on('e_name', () => {
          text('विद्युत बस', 112, 37, 200, 54, Bl, WH);
          text('ELECTRIC', 302, 39, 134, 50, K7, WH);
          text('ZERO SMOKE', 442, 40, 118, 32, K7, '#8ff0b0');
        });
        on('m_name', () => {
          text('छोटी बस, मोठी सोय', 160, 37, 300, 46, Bl, '#0b6466');
          text('ELECTRIC MIDI  A/C', 410, 38, 188, 40, K7, '#0b6466');
        });
        on('air_name', (w, hh) => {
          rect(0, 0, w, hh, '#14467c');
          poly(
            [
              [0, hh],
              [0, hh - 16],
              [w * 0.55, hh - 8],
              [w, hh - 26],
              [w, hh],
            ],
            OR,
          );
          text('विमानतळ सेवा', w * 0.27, 38, w * 0.48, 50, Bl, WH);
          text('AIRPORT SHUTTLE', w * 0.75, 38, w * 0.45, 50, K7, WH);
        });
        on('e_city', () => {
          text('मुंबई', 58, 22, 104, 38, Bl, WH);
          text('CITY SERVICE', 182, 23, 138, 34, K7, WH);
        });
        on('tour_name', (w, hh) => {
          rect(0, 0, w, hh, TE);
          text('मुंबई दर्शन', 74, 22, 132, 32, Bl, '#fff3c4');
          text('OPEN TOP', 200, 23, 100, 34, K7, YL);
        });
        on('van_name', (w, hh) => {
          wave(
            [
              [0, 74],
              [60, 44],
              [130, 92],
              [256, 50],
              [256, 50],
              [256, 84],
              [256, 84],
              [170, 84],
              [90, 84],
              [0, 84],
            ],
            OR,
          );
          wave(
            [
              [0, 80],
              [80, 62],
              [150, 96],
              [256, 66],
              [256, 66],
              [256, 84],
              [256, 84],
              [170, 84],
              [90, 84],
              [0, 84],
            ],
            '#1a4a94',
          );
          text('फिरते रहो', 70, 28, 124, 40, Y, RD);
          text('PHIRTE RAHO', 196, 19, 100, 26, K7, NV);
          text('TOURS', 196, 42, 90, 24, K7, NV);
        });
        /* Mumbai from the sea, right along the upper deck */
        on('tour_side', (w, hh) => {
          const q = g.createLinearGradient(0, 0, 0, 118);
          q.addColorStop(0, '#2f86bf');
          q.addColorStop(0.55, '#f7b45a');
          q.addColorStop(1, '#ffe2a0');
          rect(0, 0, w, hh, q);
          disc(720, 92, 34, '#fff0c0');
          disc(720, 92, 27, '#ffd95a');
          const S1 = '#8a3f5a',
            S2 = '#4a2748';
          for (let i = 0, x = 0; x < w; i++) {
            const ww = 14 + R() * 30,
              H = 18 + R() * 46;
            rect(x, 118 - H, ww + 1, H, S1);
            if (R() < 0.25) rect(x + ww * 0.45, 118 - H - 10, 2, 10, S1);
            x += ww;
          }
          /* the arch at the water, the clock tower, the domes of the terminus */ g.fillStyle = S2;
          g.fillRect(420, 56, 92, 62);
          g.fillRect(414, 50, 104, 8);
          for (const x of [424, 444, 482, 500]) {
            g.fillRect(x - 5, 36, 10, 16);
            disc(x, 36, 6, S2);
          }
          g.fillStyle = '#f9c56a';
          g.beginPath();
          g.moveTo(448, 118);
          g.lineTo(448, 84);
          g.quadraticCurveTo(466, 58, 484, 84);
          g.lineTo(484, 118);
          g.fill();
          for (const x of [428, 492]) {
            g.beginPath();
            g.moveTo(x, 118);
            g.lineTo(x, 96);
            g.quadraticCurveTo(x + 6, 84, x + 12, 96);
            g.lineTo(x + 12, 118);
            g.fill();
          }
          rect(250, 26, 20, 92, S2);
          poly(
            [
              [246, 28],
              [260, 2],
              [274, 28],
            ],
            S2,
          );
          disc(260, 42, 7, '#ffe9b0');
          rect(120, 78, 86, 40, S2);
          for (const [x, r] of [
            [134, 11],
            [163, 18],
            [192, 11],
          ]) {
            disc(x, 78, r, S2);
            rect(x - 1.5, 78 - r - 10, 3, 12, S2);
          }
          rect(0, 118, w, hh - 118, TE);
          for (let i = 0; i < 90; i++) rect(R() * w, 122 + R() * 34, 12 + R() * 34, 1.6, 'rgba(255,240,190,.45)');
          for (const [x, y, k] of [
            [590, 128, 1],
            [860, 134, 1.25],
            [330, 136, 0.9],
          ]) {
            g.save();
            g.translate(x, y);
            g.scale(k, k);
            poly(
              [
                [-34, 0],
                [34, 0],
                [24, 13],
                [-26, 13],
              ],
              '#7a2a1c',
            );
            poly(
              [
                [-4, -2],
                [-4, -44],
                [30, -6],
              ],
              CR,
            );
            poly(
              [
                [-8, -2],
                [-8, -36],
                [-28, -4],
              ],
              '#f3c64a',
            );
            g.restore();
          }
          palm(940, 122, 1.15);
          palm(975, 124, 0.9);
          palm(40, 122, 1.0);
          g.strokeStyle = WH;
          g.lineWidth = 2.4;
          for (const [x, y] of [
            [560, 24],
            [590, 36],
            [626, 20],
            [820, 30],
            [850, 22],
            [90, 26],
          ]) {
            g.beginPath();
            g.moveTo(x - 9, y - 4);
            g.quadraticCurveTo(x - 3, y - 6, x, y);
            g.quadraticCurveTo(x + 3, y - 6, x + 9, y - 4);
            g.stroke();
          }
          text('मुंबई दर्शन', 335, 40, 240, 52, Y, WH, { st: '#5a1c3a', sw: 0.16 });
          text('MUMBAI BY THE SEA', 800, 44, 300, 56, K7, WH, { st: '#5a1c3a', sw: 0.16 });
        });
      },
      0.1,
    );
  /* INSTRUMENTS: pictures as they are; the bright parts also light up at night */
  {
    const d = draw(q => {
      g = q;
      rect(0, 0, 1024, 1024, '#0c0c0d');
      const dial = (x, y, r, n0, n1, step, lab, val, o = {}) => {
        const c = o.ink || '#f2ead2',
          a0 = 2.35,
          a1 = 7.07,
          an = t => a0 + (a1 - a0) * t,
          q = g.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
        q.addColorStop(0, o.face2 || '#1c1c1f');
        q.addColorStop(1, o.face || '#0a0a0b');
        disc(x, y, r, q);
        ring(x, y, r, r * 0.045, o.rim || '#6b6e70');
        const n = Math.round((n1 - n0) / step);
        for (let k = 0; k <= n * 2; k++) {
          const a = an(k / n / 2),
            m = k % 2 === 0,
            s = m ? 0.74 : 0.81;
          line(
            [
              [x + Math.cos(a) * r * 0.88, y + Math.sin(a) * r * 0.88],
              [x + Math.cos(a) * r * s, y + Math.sin(a) * r * s],
            ],
            m ? r * 0.035 : r * 0.018,
            o.red !== undefined && n0 + (k * step) / 2 >= o.red ? '#d8321e' : c,
          );
          if (m && r > 40)
            text('' + (n0 + (k * step) / 2), x + Math.cos(a) * r * 0.58, y + Math.sin(a) * r * 0.58, r * 0.4, r * 0.2, K7, c);
        }
        text(lab, x, y + r * 0.42, r * 0.9, r * 0.17, K7, c);
        const a = an((val - n0) / (n1 - n0));
        g.lineCap = 'round';
        line(
          [
            [x - Math.cos(a) * r * 0.16, y - Math.sin(a) * r * 0.16],
            [x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72],
          ],
          r * 0.05,
          o.ptr || '#e8401f',
        );
        g.lineCap = 'butt';
        disc(x, y, r * 0.1, '#2a2a2c');
      };
      const tell = (x, y, c, r = 7) => {
          disc(x, y, r + 2, '#1a1a1c');
          disc(x, y, r, c);
        },
        odo = (x, y, t) => {
          rect(x - 34, y - 9, 68, 18, '#000');
          g.strokeStyle = '#555';
          g.lineWidth = 1;
          g.strokeRect(x - 34, y - 9, 68, 18);
          text(t, x, y + 1, 62, 17, K7, '#e8e4d8');
        },
        lcd = (x, y, w, hh, t, c = '#9fe0c0', bg = '#0b1f1a', px) => {
          rect(x, y, w, hh, bg);
          rect(x, y, w, hh * 0.4, 'rgba(255,255,255,.05)');
          text(t, x + w / 2, y + hh / 2 + 1, w * 0.92, px || hh * 0.8, K7, c);
        };
      on('d_taxi', (w, hh) => {
        const q = g.createLinearGradient(0, 0, 0, hh);
        q.addColorStop(0, '#24211d');
        q.addColorStop(1, '#0e0d0c');
        rect(0, 0, w, hh, q);
        g.strokeStyle = '#a9a6a0';
        g.lineWidth = 5;
        g.strokeRect(6, 6, w - 12, hh - 12);
        dial(256, 98, 80, 0, 140, 20, 'km/h', 0);
        odo(256, 152, '487213');
        dial(100, 98, 56, 0, 1, 0.25, 'FUEL', 0.3, { ink: '#e8dcc0' });
        dial(412, 98, 56, 40, 120, 20, 'TEMP °C', 82, { ink: '#e8dcc0', red: 110 });
        tell(182, 34, '#c8321f');
        tell(330, 34, '#2f9a4a');
        tell(182, 160, '#e8a01c');
        tell(330, 160, '#2b62c8');
      });
      on('d_car', (w, hh) => {
        rect(0, 0, w, hh, '#0b0c0e');
        const o = { ink: '#dfe9f2', ptr: '#ff5a2a', rim: '#8c9196' };
        dial(140, 98, 84, 0, 220, 20, 'km/h', 0, o);
        dial(372, 98, 84, 0, 8, 1, 'x1000 rpm', 0.8, Object.assign({ red: 6 }, o));
        lcd(214, 104, 84, 56, '36°C', '#cfe6ff', '#0c1826', 26);
        text('28714 km', 256, 172, 84, 16, K7, '#cfe6ff');
        tell(236, 34, '#2f9a4a', 6);
        tell(276, 34, '#2f9a4a', 6);
        tell(256, 60, '#c8321f', 6);
        tell(236, 82, '#e8a01c', 6);
        tell(276, 82, '#2b62c8', 6);
      });
      on('d_auto', (w, hh) => {
        rect(0, 0, w, hh, '#121212');
        dial(96, 96, 88, 0, 80, 10, 'km/h', 0, { face: '#e6dcc0', face2: '#f4ecd6', ink: '#17130e', ptr: '#c22a18', rim: '#c9cccf' });
        rect(66, 146, 60, 17, '#17130e');
        text('61 048', 96, 156, 56, 16, K7, '#f4ecd6');
        tell(60, 118, '#2f9a4a', 5);
        tell(132, 118, '#2b62c8', 5);
      });
      on('d_bike1', (w, hh) => {
        rect(0, 0, w, hh, '#101011');
        dial(96, 96, 90, 0, 120, 20, 'km/h', 0, { ink: '#f4f4ee', rim: '#b9bec2' });
        odo(96, 160, '034816');
      });
      on('d_bike2', (w, hh) => {
        rect(0, 0, w, hh, '#101011');
        dial(96, 96, 90, 0, 12, 2, 'x1000 rpm', 1.2, { ink: '#f4f4ee', red: 9, rim: '#b9bec2' });
        tell(70, 152, '#2f9a4a', 6);
        tell(96, 160, '#2b62c8', 6);
        tell(122, 152, '#e8a01c', 6);
      });
      on('d_scoot', (w, hh) => {
        rect(0, 0, w, hh, '#15171a');
        dial(64, 60, 54, 0, 100, 20, 'km/h', 0, { ink: '#eef6ff', rim: '#8c9196' });
        lcd(34, 104, 60, 20, '08125', '#bfe9ff', '#0a1a24');
      });
      on('d_bus', (w, hh) => {
        rect(0, 0, w, hh, '#2b2e30');
        rect(6, 6, w - 12, hh - 12, '#121314');
        dial(92, 94, 74, 0, 100, 20, 'km/h', 0);
        dial(222, 70, 50, 0, 10, 2, 'AIR bar', 7.4);
        dial(326, 70, 50, 0, 1, 0.25, 'FUEL', 0.7);
        dial(400, 128, 38, 40, 120, 20, '°C', 78);
        for (let k = 0; k < 6; k++) tell(192 + k * 28, 156, ['#c8321f', '#e8a01c', '#2f9a4a', '#2b62c8', '#c8321f', '#2f9a4a'][k], 8);
      });
      on('d_radio', (w, hh) => {
        rect(0, 0, w, hh, '#17181a');
        g.strokeStyle = '#4a4d50';
        g.lineWidth = 3;
        g.strokeRect(3, 3, w - 6, hh - 6);
        lcd(56, 14, 144, 38, 'FM 101.0', '#ffb84a', '#2a1404');
        for (const x of [28, 228]) {
          disc(x, 34, 18, '#2c2e30');
          ring(x, 34, 18, 3, '#6b6e70');
          line(
            [
              [x, 34],
              [x + 8, 22],
            ],
            3,
            '#d8d8d4',
          );
        }
        for (let k = 0; k < 6; k++) {
          rect(16 + k * 38, 64, 32, 20, '#26282b');
          text('' + (k + 1), 32 + k * 38, 75, 30, 15, K7, '#c9d2d8');
        }
      });
      on('d_meter', (w, hh) => {
        rect(0, 0, w, hh, '#1b1d20');
        g.strokeStyle = '#7b7f83';
        g.lineWidth = 4;
        g.strokeRect(4, 4, w - 8, hh - 8);
        text('भाडे  FARE ₹', 70, 22, 110, 18, Bl, '#e8e4d8');
        text('KM', 214, 22, 60, 18, K7, '#e8e4d8');
        lcd(14, 34, 150, 54, '28.00', '#ff3a20', '#250604', 60);
        lcd(174, 34, 68, 54, '0.0', '#ff3a20', '#250604', 46);
        rect(14, 98, 96, 20, '#c8321f');
        text('FOR HIRE', 62, 109, 90, 17, K7, '#fff');
        for (let k = 0; k < 4; k++) disc(136 + k * 30, 108, 9, '#3a3d41');
      });
      on('d_vent', (w, hh) => {
        rect(0, 0, w, hh, '#17181a');
        for (let k = 0; k < 6; k++) {
          rect(8, 9 + k * 14, w - 16, 9, '#050505');
          rect(8, 17 + k * 14, w - 16, 3, '#2c2e31');
        }
        rect(w / 2 - 5, 34, 10, 26, '#3a3d41');
      });
      on('d_heat', (w, hh) => {
        rect(0, 0, w, hh, '#17181a');
        for (let k = 0; k < 3; k++) {
          const x = 46 + k * 82;
          disc(x, 48, 30, '#26282b');
          ring(x, 48, 30, 3, '#5a5d60');
          disc(x, 48, 17, '#34373a');
          line(
            [
              [x, 48],
              [x + 16 * Math.cos(k * 2 + 3.6), 48 + 16 * Math.sin(k * 2 + 3.6)],
            ],
            4,
            '#f2f2ee',
          );
          for (let j = 0; j < 7; j++) {
            const a = 2.6 + j * 0.68;
            disc(x + Math.cos(a) * 38, 48 + Math.sin(a) * 38, 2.4, k ? '#dfe9f2' : j < 3 ? '#4a9ae0' : '#e0502c');
          }
        }
      });
      on('d_sw', (w, hh) => {
        rect(0, 0, w, hh, '#17181a');
        for (let k = 0; k < 5; k++) {
          rect(8 + k * 50, 10, 40, 44, '#2b2d30');
          rect(8 + k * 50, 10, 40, 18, '#3c3f43');
          rect(20 + k * 50, 36, 16, 6, ['#e8a01c', '#7fd08a', '#e0402c', '#7fd08a', '#8ab8e8'][k]);
        }
      });
      on('d_set', (w, hh) => {
        rect(0, 0, w, hh, '#1d2022');
        lcd(14, 14, 110, 40, 'CH 04', '#9fe0c0');
        for (let k = 0; k < 7; k++) rect(140, 14 + k * 10, 100, 5, '#060606');
        disc(34, 74, 12, '#3a3d41');
        disc(70, 74, 12, '#3a3d41');
        tell(108, 74, '#2f9a4a', 6);
      });
      on('d_phone', (w, hh) => {
        rect(0, 0, w, hh, '#08090b');
        rect(6, 8, w - 12, hh - 16, '#e9ecdf');
        for (const q of [
          [20, 8, 44, 248],
          [6, 90, 122, 70],
          [6, 180, 122, 196],
          [96, 8, 84, 248],
        ])
          line(
            [
              [q[0], q[1]],
              [q[2], q[3]],
            ],
            9,
            '#ffffff',
          );
        line(
          [
            [40, 248],
            [34, 188],
            [88, 184],
            [94, 60],
          ],
          10,
          '#2f7bf0',
        );
        disc(40, 226, 9, '#1a5fd0');
        rect(6, 8, w - 12, 34, '#17603a');
        text('350 m', 64, 26, 100, 24, K7, '#fff');
      });
      on('d_tariff', (w, hh) => {
        rect(0, 0, w, hh, '#f4f0de');
        rect(0, 0, w, 26, '#12467a');
        text('भाडे पत्रक', 64, 14, 116, 20, Bl, '#fff');
        for (let k = 0; k < 10; k++) {
          text(k + 1 + ' km', 8, 38 + k * 15, 60, 14, K7, '#111', { al: 'left' });
          text('₹' + (16 + k * 11), w - 8, 38 + k * 15, 60, 14, K7, '#a3180f', { al: 'right' });
        }
      });
      on('d_photo', (w, hh) => {
        const q = g.createLinearGradient(0, 0, 0, hh);
        q.addColorStop(0, '#f6c35a');
        q.addColorStop(0.55, '#ef8a3a');
        q.addColorStop(0.56, '#2f6f8f');
        q.addColorStop(1, '#123a52');
        rect(0, 0, w, hh, q);
        disc(64, 78, 18, '#fff0c0');
        for (let k = 0; k < 8; k++) rect(56 - k * 3, 92 + k * 8, 16 + k * 6, 2, 'rgba(255,230,160,.6)');
        poly(
          [
            [78, 100],
            [106, 100],
            [100, 108],
            [84, 108],
          ],
          '#1b1410',
        );
        rect(91, 78, 2, 22, '#1b1410');
        poly(
          [
            [93, 78],
            [106, 96],
            [93, 96],
          ],
          '#1b1410',
        );
        g.strokeStyle = '#c9a03a';
        g.lineWidth = 10;
        g.strokeRect(5, 5, w - 10, hh - 10);
      });
      on('d_card', (w, hh) => {
        rect(0, 0, w, hh, '#2b2d30');
        rect(20, 20, w - 40, 110, '#232528');
        for (let j = 0; j < 12; j++)
          for (let i = 0; i < 12; i++) {
            const x = 70 + (i - 5.5) * 8,
              y = 190 + (j - 5.5) * 8;
            if (hyp(x - 70, y - 190) < 48) disc(x, y, 2.4, '#050505');
          }
        g.strokeStyle = '#111';
        g.lineWidth = 4;
        g.strokeRect(150, 160, 330, 70);
      });
      on('d_label', (w, hh) => {
        rect(0, 0, w, hh, '#d9d4c4');
        text('शुभ यात्रा', w / 2, hh / 2 + 2, w * 0.9, 46, Y, '#8a1a12');
      });
    });
    for (let i = 0; i < P; i++) {
      const r = d[i * 4],
        e = d[i * 4 + 1],
        b = d[i * 4 + 2],
        l = Math.max(r, e, b),
        k = 0.9 + 0.14 * n2[i];
      alb[i * 3] = LUT[r] * k;
      alb[i * 3 + 1] = LUT[e] * k;
      alb[i * 3 + 2] = LUT[b] * k;
      h[i] = (l / 255) * 0.12;
      ro[i] = 128;
      me[i] = 0;
      ao[i] = smooth(110, 200, l) * 255;
    }
    packLayer(S, alb, h, ro, me, ao, 1.5 * Z, A, B, id('dash') * P * 4);
  }
  /* GLASS: dust thick along the rubbers, clean sweeps where the wipers run, fingerprints, a painted sun strip. Roughness holds the way to the rim (a broken pane keeps its teeth there), metal the wiped part */
  {
    const WIPE = {
      g_taxi: [
        [330, 334, 60, 300, -PI * 0.97, -PI * 0.12],
        [770, 334, 60, 300, -PI * 0.97, -PI * 0.12],
      ],
      g_car: [
        [300, 340, 60, 330, -PI * 0.98, -PI * 0.1],
        [740, 340, 60, 300, -PI * 0.98, -PI * 0.1],
      ],
      g_auto: [[256, 222, 40, 200, -PI * 0.95, -PI * 0.05]],
      g_bus: [[210, 228, 40, 190, -PI * 0.95, -PI * 0.05]],
    };
    const fan = ([x, y, r0, r1, a0, a1]) => {
      g.beginPath();
      g.arc(x, y, r1, a0, a1);
      g.arc(x, y, r0, a1, a0, true);
      g.fill();
    };
    const d = draw(q => {
      g = q;
      const C = '205,190,165',
        dust = (w, hh, k, e = 26) => {
          for (const [x0, y0, x1, y1] of [
            [0, 0, e, 0],
            [w, 0, w - e, 0],
            [0, 0, 0, e * 0.8],
            [0, hh, 0, hh - e * 1.7],
          ]) {
            const q = g.createLinearGradient(x0, y0, x1, y1);
            q.addColorStop(0, `rgba(${C},${0.75 * k})`);
            q.addColorStop(0.35, `rgba(${C},${0.28 * k})`);
            q.addColorStop(1, `rgba(${C},0)`);
            rect(0, 0, w, hh, q);
          }
          rect(0, 0, w, hh, `rgba(${C},${0.07 * k})`);
          for (let i = 0; i < (w * hh) / 900; i++) disc(R() * w, R() * hh, 0.7 + R() * R() * 3.4, `rgba(${C},${R() * 0.28 * k})`);
          for (let i = 0; i < w / 34; i++) rect(R() * w, 0, 1 + R() * 2.4, hh * (0.2 + R() * 0.6), `rgba(${C},${0.1 * k})`);
        };
      const sweep = L => {
        g.save();
        g.globalCompositeOperation = 'destination-out';
        g.fillStyle = 'rgba(0,0,0,.88)';
        L.forEach(fan);
        g.restore();
        for (const [x, y, r0, r1, a0, a1] of L) {
          g.strokeStyle = `rgba(${C},.42)`;
          g.lineWidth = 2.5;
          g.beginPath();
          g.arc(x, y, r1, a0, a1);
          g.stroke();
          g.lineWidth = 0.8;
          for (let r = r0; r < r1; r += 9 + R() * 14) {
            g.strokeStyle = `rgba(${C},${R() * 0.16})`;
            g.beginPath();
            g.arc(x, y, r, a0, a1);
            g.stroke();
          }
        }
      };
      const strip = (w, hh, bg, t, c) => {
        rect(0, 0, w, hh + 14, bg);
        rect(0, hh + 9, w, 5, '#ffd84a');
        for (const [s, x, f] of t) text(s, x * w, 14 + hh * 0.5, w * 0.4, hh * 0.8, f, c);
      };
      on('g_taxi', (w, hh) => {
        dust(w, hh, 1);
        sweep(WIPE.g_taxi);
        strip(
          w,
          46,
          'rgba(120,14,22,.94)',
          [
            ['शुभ यात्रा', 0.24, Y],
            ['मुंबई', 0.52, Y],
            ['GOOD LUCK', 0.8, K7],
          ],
          '#ffd84a',
        );
      });
      on('g_car', (w, hh) => {
        dust(w, hh, 0.8);
        sweep(WIPE.g_car);
        rect(0, 0, w, 34, 'rgba(8,14,18,.62)');
        const q = g.createLinearGradient(0, 34, 0, 60);
        q.addColorStop(0, 'rgba(8,14,18,.62)');
        q.addColorStop(1, 'rgba(8,14,18,0)');
        rect(0, 34, w, 26, q);
      });
      on('g_auto', (w, hh) => {
        dust(w, hh, 1.1);
        sweep(WIPE.g_auto);
        strip(
          w,
          32,
          'rgba(18,92,58,.94)',
          [
            ['आई-बाबा', 0.24, Y],
            ['शुभ यात्रा', 0.74, Y],
          ],
          '#fff3cf',
        );
      });
      on('g_bus', (w, hh) => {
        dust(w, hh, 1);
        sweep(WIPE.g_bus);
      });
      on('g_side', (w, hh) => dust(w, hh, 0.9));
      on('g_win', (w, hh) => {
        dust(w, hh, 1.25, 34);
      });
      on('g_rear', (w, hh) => {
        dust(w, hh, 1.35, 40);
        for (let k = 0; k < 9; k++) rect(16, 26 + k * 19, w - 32, 1.4, 'rgba(70,40,20,.35)');
      });
    });
    const mk = draw(q => {
      g = q;
      rect(0, 0, 1024, 1024, '#000');
      for (const n in WIPE)
        on(n, () => {
          g.fillStyle = '#fff';
          WIPE[n].forEach(fan);
        });
    });
    ro.fill(255);
    for (const n in T.at) {
      const [L, x, y, w, hh] = T.at[n];
      if (L !== 'glass') continue;
      for (let j = Math.floor(y * Z); j < (y + hh) * Z && j < S; j++)
        for (let i = Math.floor(x * Z); i < (x + w) * Z && i < S; i++)
          ro[j * S + i] = Math.min(255, (Math.min(i - x * Z, (x + w) * Z - i, j - y * Z, (y + hh) * Z - j) / Z) * 2);
    }
    for (let i = 0; i < P; i++) {
      const a = Math.min(1, (d[i * 4 + 3] / 255) * (0.75 + 0.5 * n2[i])),
        s = Math.sqrt(a);
      alb[i * 3] = LUT[d[i * 4]] * s;
      alb[i * 3 + 1] = LUT[d[i * 4 + 1]] * s;
      alb[i * 3 + 2] = LUT[d[i * 4 + 2]] * s;
      h[i] = 0;
      me[i] = mk[i * 4];
      ao[i] = a * 255;
    }
    packLayer(S, alb, h, ro, me, ao, 0, A, B, id('glass') * P * 4);
  }
}
