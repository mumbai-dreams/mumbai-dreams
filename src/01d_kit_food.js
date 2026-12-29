/* ============================================================
   01d  FOOD AND SMALL WARES: two more picture sheets for the kit array, 4 x 4 cells each. What stalls cook and what hawkers lay out.
        Cells are taken with FOOD.name and WCELL(i) as [u, v, width, height].
   ============================================================ */
const FOOD = [
  'pav',
  'slices',
  'puri',
  'corn',
  'cornhot',
  'husk',
  'green',
  'red',
  'tomato',
  'cucumber',
  'onionmix',
  'sev',
  'leaf',
  'slice',
  'fibre',
  'coal',
].reduce((o, k, i) => ((o[k] = [(i & 3) * 0.25 + 0.003, 1 - ((i >> 2) + 1) * 0.25 + 0.003, 0.244, 0.244]), o), {});
const WCELL = i => [(i & 3) * 0.25 + 0.004, 1 - ((i >> 2) + 1) * 0.25 + 0.004, 0.242, 0.242];
function kitFood({ S, layer, setc, own }) {
  const Q = S >> 2,
    fr = x => x - Math.floor(x),
    q_ = (x, y) => (y % Q) * Q + (x % Q),
    a_ = fbm(Q, 3, 3, 4, 1201),
    b_ = fbm(Q, 11, 11, 3, 1207, 0.6),
    lx = fbm(Q, 26, 2, 3, 1213, 0.6),
    ly = fbm(Q, 2, 26, 3, 1217, 0.6),
    big = voro(Q, 6, 6, 1223),
    bit = voro(Q, 18, 18, 1229),
    disc = voro(Q, 4, 5, 1231, 0.5);
  /* heart shaped leaves laid over each other, midrib and veins */
  const lf = stamps(
    Q,
    190,
    1237,
    38,
    54,
    0.84,
    (p, t) => {
      const w = 0.92 * Math.sqrt(sat(1 - p * p)) * (p < -0.55 ? 1.05 : 1 - 0.42 * sat((p + 0.55) / 1.55)),
        e = Math.abs(t);
      return e < w
        ? 0.3 + 0.5 * (1 - e / w) * 0.5 + (e < 0.05 ? 0.16 : 0) + (Math.abs(fr((p * 1.4 - e) * 3.2) - 0.5) > 0.44 ? 0.07 : 0)
        : 0;
    },
    { lift: 1.2 },
  );
  layer(K.food, 5, (u, v, i, o) => {
    const x = Math.floor(u * S),
      y = Math.floor(v * S),
      j = q_(x, y),
      c = Math.floor(u * 4) + Math.floor(v * 4) * 4,
      fu = fr(u * 4),
      fv = 1 - fr(v * 4),
      a = a_[j],
      b = b_[j];
    o[5] = 1; /* rows count from the top, fv runs up inside a cell */
    if (c === 0) {
      /* bun: shiny brown crown, pale flank */ const t = smooth(0.5, 0.74, fv + (a - 0.5) * 0.12);
      setc(o, lerp(0.9, 0.6, t), lerp(0.72, 0.29, t), lerp(0.43, 0.085, t), 0.9 + 0.16 * a);
      o[3] = b * 0.05 + a * 0.1;
      o[4] = lerp(0.8, 0.3, t);
    } else if (c === 1) {
      /* the flank of a sliced loaf: brown crust, a pale line where slice meets slice */ const s = fr(fu * 11),
        g = smooth(0, 0.16, Math.min(s, 1 - s)),
        k = 0.84 + 0.22 * a + 0.06 * b;
      setc(o, lerp(0.9, 0.7, g), lerp(0.8, 0.42, g), lerp(0.6, 0.16, g), k * (0.86 + 0.14 * smooth(0, 0.06, Math.min(s, 1 - s))));
      o[3] = g * 0.35 + b * 0.08;
      o[4] = 0.75;
    } else if (c === 2) {
      /* puri: blown up, blistered, one side browner */ const f = big.f[j],
        bl = 1 - smooth(0.1, 0.75, f),
        d = smooth(0.45, 0.85, a);
      setc(o, lerp(0.88, 0.7, d), lerp(0.66, 0.4, d), lerp(0.32, 0.13, d), 0.8 + 0.22 * bl + 0.06 * b);
      o[3] = bl * 0.3 + b * 0.08;
      o[4] = 0.42;
    } else if (c === 3 || c === 4) {
      /* cob: rows of grain, the second one off the coals */ const cu = fu * 12,
        r = Math.floor(cu),
        kx = fr(cu) - 0.5,
        kyv = fv * 17 + (r & 1) * 0.5,
        ky = fr(kyv) - 0.5,
        h = Math.sqrt(sat(1 - kx * kx * 3.6)) * Math.sqrt(sat(1 - ky * ky * 3.4)),
        id = hash(r * 31 + Math.floor(kyv) * 7 + c),
        t = smooth(0, 0.06, fv) * smooth(1, 0.94, fv);
      setc(o, 0.95, lerp(0.76, 0.84, id), lerp(0.28, 0.46, id), (0.42 + 0.6 * h) * (0.85 + 0.2 * a));
      if (c === 4) {
        const ch = smooth(0.56, 0.74, a * 0.75 + id * 0.3) * 0.88,
          br = smooth(0.25, 0.6, a * 0.6 + id * 0.5);
        o[0] = lerp(o[0], 0.62 * (0.4 + 0.6 * h), br * 0.6);
        o[1] = lerp(o[1], 0.34 * (0.4 + 0.6 * h), br * 0.6);
        o[2] = lerp(o[2], 0.09, br * 0.6);
        own(o, 0.055, 0.04, 0.032, ch);
        o[5] = 1;
      }
      if (t < 0.5) setc(o, 0.8, 0.76, 0.52, 0.8 + 0.2 * a);
      o[3] = h * 0.8;
      o[4] = c === 4 ? 0.55 : 0.32;
      o[6] = 0.4 + 0.6 * h;
    } else if (c === 5) {
      const f = lx[j];
      setc(o, lerp(0.5, 0.78, f), lerp(0.62, 0.78, f), lerp(0.24, 0.46, f), 0.72 + 0.34 * a);
      o[3] = f * 0.6;
      o[4] = 0.7;
    } else if (c === 6) {
      const s = bit.id[j] > 0.72 && bit.f[j] < 0.35 ? 1 : 0;
      setc(o, 0.17, 0.31, 0.065, 0.72 + 0.5 * a);
      if (s) setc(o, 0.36, 0.48, 0.15, 1);
      o[3] = a * 0.3 + b * 0.15 + s * 0.08;
      o[4] = 0.2 + 0.2 * b;
    } else if (c === 7) {
      const f = bit.f[j],
        id = bit.id[j];
      setc(o, lerp(0.62, 0.74, id), lerp(0.15, 0.28, id), lerp(0.035, 0.1, id), 0.62 + 0.5 * (1 - f));
      if (id > 0.86) setc(o, 0.78, 0.62, 0.36, 0.7 + 0.4 * (1 - f));
      o[3] = (1 - f) * 0.5;
      o[4] = 0.8;
    } else if (c === 8 || c === 9) {
      /* slices, one half over the next */ const f = disc.f[j] * 1.5,
        id = disc.id[j],
        rim = smooth(0.78, 0.88, f),
        seed = smooth(0.3, 0.4, f) * smooth(0.66, 0.56, f) * smooth(0.45, 0.6, b);
      if (c === 8) {
        setc(o, lerp(0.82, 0.66, rim), lerp(0.22, 0.075, rim), lerp(0.12, 0.04, rim), 0.82 + 0.2 * id + 0.1 * a);
        if (seed > 0.5) setc(o, 0.88, 0.66, 0.28, 0.95);
      } else {
        setc(o, lerp(0.8, 0.22, rim), lerp(0.86, 0.38, rim), lerp(0.6, 0.12, rim), 0.86 + 0.12 * id);
        if (seed > 0.5) setc(o, 0.9, 0.9, 0.72, 1);
      }
      o[3] = id * 0.8 + (1 - rim) * 0.05;
      o[4] = 0.22;
      o[6] = 0.72 + 0.28 * smooth(0, 0.12, disc.g[j]);
    } else if (c === 10) {
      const id = bit.id[j],
        f = 1 - bit.f[j],
        q = id < 0.46 ? [0.93, 0.89, 0.87] : id < 0.7 ? [0.7, 0.34, 0.45] : [0.24, 0.44, 0.12];
      setc(o, q[0], q[1], q[2], 0.55 + 0.5 * f);
      o[3] = f * 0.6;
      o[4] = 0.45;
    } else if (c === 11) {
      const l = Math.max(1 - smooth(0, 0.16, Math.abs(lx[j] - 0.5)), 1 - smooth(0, 0.14, Math.abs(ly[j] - 0.5)));
      setc(o, 0.9, lerp(0.52, 0.7, a), 0.16, 0.45 + 0.6 * l);
      o[3] = l * 0.8;
      o[4] = 0.55;
      o[6] = 0.5 + 0.5 * l;
    } else if (c === 12) {
      const h = lf.h[j],
        id = lf.id[j];
      setc(o, lerp(0.13, 0.24, id), lerp(0.33, 0.46, id), lerp(0.075, 0.13, id), h > 0 ? 0.55 + 0.55 * sat(h * 0.6) : 0.25);
      o[3] = h * 0.5;
      o[4] = 0.26 + 0.15 * b;
      o[6] = h > 0 ? 0.6 + 0.4 * sat(h * 0.7) : 0.35;
    } else if (c === 13) {
      /* one slice of bread, face on */ const X = Math.abs(fu - 0.5) * 2,
        Y = (fv - 0.47) * 2,
        d = Math.max(X * (Y > 0.55 ? 0.9 : 1.02), Math.abs(Y) * 0.98),
        cr = smooth(0.86, 0.92, d + (a - 0.5) * 0.05),
        p = bit.f[j] < 0.28 && bit.id[j] > 0.5 ? 1 : 0;
      setc(o, lerp(0.94, 0.6, cr), lerp(0.9, 0.34, cr), lerp(0.79, 0.13, cr), (0.95 + 0.08 * a) * (1 - p * 0.12 * (1 - cr)));
      o[3] = b * 0.1 - p * 0.1;
      o[4] = 0.92;
    } else if (c === 14) {
      const l = Math.max(lx[j], ly[j] * 0.9);
      setc(o, 0.84, 0.78, 0.56, 0.4 + 0.72 * l);
      o[3] = l * 0.9;
      o[4] = 0.92;
      o[6] = 0.4 + 0.6 * l;
    } else {
      /* charcoal: black lumps, white ash on their backs, fire in the gaps */ const g = big.g[j],
        cr = 1 - smooth(0.02, 0.16, g),
        ash = smooth(0.5, 0.72, a) * (1 - cr);
      setc(o, 0.06, 0.052, 0.048, 0.8 + 0.5 * b);
      o[0] = lerp(o[0], 0.56, ash * 0.8);
      o[1] = lerp(o[1], 0.54, ash * 0.8);
      o[2] = lerp(o[2], 0.51, ash * 0.8);
      const f = cr * smooth(0.42, 0.7, b * 0.8 + a * 0.35);
      o[0] = lerp(o[0], 1, f);
      o[1] = lerp(o[1], 0.44, f);
      o[2] = lerp(o[2], 0.07, f);
      o[3] = (1 - cr) * 0.7 + b * 0.1;
      o[4] = 0.95;
      o[6] = 0.6 + 0.4 * (1 - cr);
    }
  });
  /* small wares. White in cells 6 and 7 takes the tint: folded shirts and kurtis */
  const P = inkOf(S, g => {
    const k = S / 512;
    g.save();
    g.scale(k, k);
    const R = RNG(1301),
      at = (i, bg, f) => {
        const x = (i & 3) * 128,
          y = (i >> 2) * 128;
        g.save();
        g.beginPath();
        g.rect(x, y, 128, 128);
        g.clip();
        g.translate(x, y);
        g.fillStyle = bg;
        g.fillRect(0, 0, 128, 128);
        f();
        g.restore();
      },
      dot = (x, y, r, c) => {
        g.fillStyle = c;
        g.beginPath();
        g.arc(x, y, r, 0, TAU);
        g.fill();
      };
    [
      ['मुंबईच्या', 'गोष्टी', '#12467a', '#ffd84a', 'KATHA'],
      ['इंग्रजी', 'शिका', '#b3261e', '#ffffff', 'LEARN ENGLISH'],
      ['समुद्र', 'कादंबरी', '#0c7a86', '#fff6d8', 'NOVEL'],
      ['सामान्य', 'ज्ञान', '#e8a21e', '#2a1408', 'GENERAL KNOWLEDGE'],
    ].forEach((b, i) =>
      at(i, b[2], () => {
        g.fillStyle = 'rgba(0,0,0,.25)';
        g.fillRect(0, 0, 9, 128);
        g.fillStyle = b[3];
        g.fillRect(18, 10, 100, 3);
        g.fillRect(18, 115, 100, 3);
        fitText(g, b[0], 68, 38, 98, 36, 400, 'Yatra One', b[3]);
        fitText(g, b[1], 68, 70, 98, 32, 700, 'Baloo 2', b[3]);
        fitText(g, b[4], 68, 102, 94, 15, 700, 'Khand', b[3]);
        if (i === 2) {
          g.strokeStyle = '#ffffff88';
          g.lineWidth = 3;
          for (let q = 0; q < 3; q++) {
            g.beginPath();
            for (let x = 0; x <= 128; x += 8) g.lineTo(x, 84 + q * 6 + Math.sin(x * 0.1 + q) * 3);
            g.stroke();
          }
        }
      }),
    );
    at(4, '#d9cbb0', () => {
      for (const [x, c, d] of [
        [4, '#1c2a44', '#e8c23a'],
        [68, '#7a1f4a', '#f2b8c8'],
      ]) {
        g.fillStyle = c;
        g.beginPath();
        g.roundRect(x, 4, 56, 120, 9);
        g.fill();
        for (let q = 0; q < 26; q++) dot(x + 6 + R() * 44, 30 + R() * 88, R.r(1.5, 5), q % 3 ? d : '#ffffff');
        g.fillStyle = '#0c0c0e';
        g.beginPath();
        g.roundRect(x + 5, 9, 20, 24, 5);
        g.fill();
        dot(x + 15, 16, 4, '#2a3a52');
        dot(x + 15, 26, 4, '#2a3a52');
      }
    });
    at(5, '#cfd6da', () => {
      for (const [x, c] of [
        [4, '#2f7a5c'],
        [68, '#c9c2b4'],
      ]) {
        g.fillStyle = c;
        g.beginPath();
        g.roundRect(x, 4, 56, 120, 9);
        g.fill();
        g.strokeStyle = '#ffffff66';
        g.lineWidth = 4;
        for (let q = -6; q < 12; q++) {
          g.beginPath();
          g.moveTo(x + q * 12, 128);
          g.lineTo(x + q * 12 + 60, 30);
          g.stroke();
        }
        g.fillStyle = '#0c0c0e';
        g.beginPath();
        g.roundRect(x + 5, 9, 20, 24, 5);
        g.fill();
        dot(x + 15, 16, 4, '#2a3a52');
        dot(x + 15, 26, 4, '#2a3a52');
      }
      g.fillStyle = '#cfd6da';
      g.fillRect(60, 0, 8, 128);
    });
    at(6, '#ffffff', () => {
      g.strokeStyle = '#4a4a4a';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(64, 26);
      g.lineTo(64, 128);
      g.stroke();
      g.fillStyle = '#e4e4e4';
      g.strokeStyle = '#6a6a6a';
      for (const s of [-1, 1]) {
        g.beginPath();
        g.moveTo(64, 28);
        g.lineTo(64 + s * 30, 4);
        g.lineTo(64 + s * 36, 24);
        g.lineTo(64 + s * 14, 44);
        g.closePath();
        g.fill();
        g.stroke();
      }
      for (let q = 0; q < 4; q++) dot(64, 52 + q * 22, 2.6, '#8a8a8a');
      g.strokeStyle = '#9a9a9a';
      g.strokeRect(78, 58, 32, 36);
      g.fillStyle = 'rgba(0,0,0,.10)';
      g.fillRect(0, 0, 10, 128);
      g.fillRect(118, 0, 10, 128);
    });
    at(7, '#ffffff', () => {
      g.fillStyle = '#b08a3a';
      for (let q = 0; q < 9; q++) {
        dot(64, 14 + q * 10, 3, '#a8782a');
        dot(52 - q * 1.5, 14 + q * 9, 2, '#a8782a');
        dot(76 + q * 1.5, 14 + q * 9, 2, '#a8782a');
      }
      g.strokeStyle = '#8a5a1a';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(40, 0);
      g.quadraticCurveTo(64, 34, 88, 0);
      g.stroke();
      for (let y = 108; y < 128; y += 8) {
        g.fillStyle = '#a8782a';
        g.fillRect(0, y, 128, 3);
      }
      for (let q = 0; q < 22; q++) dot(8 + R() * 112, 40 + R() * 62, 1.8, '#a8782a');
    });
    at(8, '#f2dfe6', () => {
      fitText(g, 'क्लिप', 64, 14, 70, 20, 700, 'Baloo 2', '#a02a5a');
      for (let q = 0; q < 12; q++) {
        const x = 18 + (q % 4) * 30,
          y = 38 + (q >> 2) * 32,
          c = R.p(['#c2255c', '#1f6fb0', '#e0a21e', '#2f8a5c', '#7a3a9a', '#1c1c1c']);
        g.fillStyle = c;
        g.beginPath();
        g.ellipse(x - 5, y, 8, 5, 0.5, 0, TAU);
        g.ellipse(x + 5, y, 8, 5, -0.5, 0, TAU);
        g.fill();
        dot(x, y, 2.6, '#f2e6b0');
      }
    });
    at(9, '#20304a', () => {
      for (let q = 0; q < 3; q++) {
        g.fillStyle = ['#d8d4c8', '#5a6a7a', '#a83a32'][q];
        g.fillRect(8 + q * 40, 10, 32, 96);
        g.fillStyle = 'rgba(0,0,0,.22)';
        for (let y = 14; y < 40; y += 5) g.fillRect(8 + q * 40, y, 32, 2);
        g.fillStyle = 'rgba(255,255,255,.5)';
        g.fillRect(8 + q * 40, 52, 32, 4);
      }
      fitText(g, 'मोजे  3 PAIR', 64, 117, 116, 18, 700, 'Baloo 2', '#ffd84a');
    });
    at(10, '#e2571e', () => {
      g.fillStyle = '#ffd84a';
      g.beginPath();
      g.moveTo(0, 90);
      g.lineTo(128, 60);
      g.lineTo(128, 128);
      g.lineTo(0, 128);
      g.fill();
      g.fillStyle = '#12467a';
      g.beginPath();
      g.roundRect(24, 56, 80, 24, 8);
      g.fill();
      g.beginPath();
      g.moveTo(40, 58);
      g.lineTo(52, 40);
      g.lineTo(80, 40);
      g.lineTo(92, 58);
      g.fill();
      g.fillStyle = '#cfe6f2';
      g.fillRect(54, 44, 10, 12);
      g.fillRect(68, 44, 11, 12);
      dot(42, 82, 10, '#151515');
      dot(86, 82, 10, '#151515');
      dot(42, 82, 4, '#c8c8c8');
      dot(86, 82, 4, '#c8c8c8');
      fitText(g, 'खेळणी', 64, 22, 104, 32, 400, 'Yatra One', '#fff6d8');
      fitText(g, 'SUPER TOY CAR', 64, 112, 112, 20, 700, 'Khand', '#8e1c14');
    });
    at(11, '#5a1b4e', () => {
      g.strokeStyle = '#e8b84a';
      g.lineWidth = 3;
      g.strokeRect(6, 6, 116, 116);
      fitText(g, 'मोगरा', 64, 40, 96, 36, 400, 'Yatra One', '#ffe38a');
      fitText(g, 'अगरबत्ती', 64, 70, 96, 24, 700, 'Baloo 2', '#ffffff');
      for (let q = 0; q < 5; q++) {
        const a = (q / 5) * TAU;
        g.fillStyle = '#fff6e8';
        g.beginPath();
        g.ellipse(64 + Math.cos(a) * 9, 98 + Math.sin(a) * 9, 8, 5, a, 0, TAU);
        g.fill();
      }
      dot(64, 98, 4, '#e8b84a');
    });
    at(12, '#e9e4d4', () => {
      for (let q = 0; q < 3; q++) {
        const x = 22 + q * 42;
        g.fillStyle = ['#2a1a12', '#1c1c20', '#7a4a28'][q];
        g.fillRect(x - 7, 4, 14, 120);
        dot(x, 62, 17, ['#d8b04a', '#c8ccd0', '#d8b04a'][q]);
        dot(x, 62, 13.5, ['#f6f2e4', '#1c2a3a', '#f2ead0'][q]);
        g.strokeStyle = q === 1 ? '#fff' : '#111';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(x, 62);
        g.lineTo(x, 52);
        g.moveTo(x, 62);
        g.lineTo(x + 7, 65);
        g.stroke();
      }
    });
    at(13, '#3a1030', () => {
      for (let q = 0; q < 9; q++) {
        const x = 22 + (q % 3) * 42,
          y = 22 + ((q / 3) | 0) * 40,
          c = ['#e8c24a', '#e8e4da', '#e8c24a'][q % 3];
        for (const d of [-8, 8]) {
          dot(x + d, y - 8, 3, c);
          g.strokeStyle = c;
          g.lineWidth = 2.5;
          g.beginPath();
          g.arc(x + d, y + 4, 6.5, 0, TAU);
          g.stroke();
          dot(x + d, y + 12, 3, ['#c22a3a', '#2f8a5c', '#2a63a8'][q % 3]);
        }
      }
    });
    at(14, '#1a1a1e', () => {
      fitText(g, 'CHARGER', 64, 18, 110, 24, 700, 'Khand', '#ffd84a');
      g.fillStyle = '#f2f2f0';
      g.beginPath();
      g.roundRect(38, 38, 52, 44, 7);
      g.fill();
      g.fillStyle = '#3a3a3a';
      g.fillRect(56, 82, 4, 10);
      g.fillRect(68, 82, 4, 10);
      g.strokeStyle = '#f2f2f0';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(40, 60);
      g.bezierCurveTo(6, 60, 10, 112, 64, 108);
      g.bezierCurveTo(110, 106, 120, 118, 116, 96);
      g.stroke();
      fitText(g, '₹99', 106, 40, 40, 26, 700, 'Baloo 2', '#ff7a4a');
    });
    at(15, '#f4e6ea', () => {
      g.fillStyle = '#c92a5a';
      g.fillRect(0, 0, 128, 30);
      fitText(g, 'सिने वार्ता', 64, 16, 118, 28, 400, 'Yatra One', '#ffffff');
      dot(64, 74, 22, '#c88a5a');
      g.fillStyle = '#1c1210';
      g.beginPath();
      g.arc(64, 68, 24, PI, 0);
      g.lineTo(90, 92);
      g.lineTo(82, 70);
      g.lineTo(46, 70);
      g.lineTo(38, 92);
      g.fill();
      g.fillStyle = '#2a63a8';
      g.beginPath();
      g.moveTo(22, 128);
      g.quadraticCurveTo(64, 84, 106, 128);
      g.fill();
      fitText(g, 'DIWALI SPECIAL', 64, 118, 116, 16, 700, 'Khand', '#ffe38a');
    });
    g.restore();
  });
  layer(K.wares, 2.5, (u, v, i, o) => {
    const x = Math.floor(u * S),
      y = Math.floor(v * S),
      j = q_(x, y),
      p = i * 4,
      c = Math.floor(u * 4) + Math.floor(v * 4) * 4,
      r = P[p] / 255,
      g = P[p + 1] / 255,
      b = P[p + 2] / 255,
      a = a_[j],
      cloth = c === 6 || c === 7;
    setc(o, r, g, b, 0.93 + 0.1 * a);
    const w = Math.min(r, g, b);
    o[5] = cloth ? 1 - smooth(0.7, 0.95, w) : 1;
    if (cloth) {
      const t = 0.5 + 0.25 * (Math.sin(u * TAU * 256) + Math.sin(v * TAU * 256)) * 0.5;
      o[0] *= 0.94 + 0.08 * t;
      o[1] *= 0.94 + 0.08 * t;
      o[2] *= 0.94 + 0.08 * t;
      o[3] = t * 0.06 + a * 0.4 + (w > 0.8 ? 0.05 : 0);
      o[4] = 0.88;
    } else {
      o[3] = a * 0.15;
      o[4] = c === 12 || c === 13 ? 0.3 : 0.34 + 0.2 * b_[j];
    }
  });
  /* wall tiles, four by four to the repeat: each its own shade of the same glaze, dirt in the joints, one cracked, one patched */
  layer(K.wtile, 5, (u, v, i, o) => {
    const x = Math.floor(u * S),
      y = Math.floor(v * S),
      j = q_(x, y),
      tu = fr(u * 4),
      tv = fr(v * 4),
      t = Math.floor(u * 4) + Math.floor(v * 4) * 4,
      id = hash(t * 13 + 71),
      e = Math.min(tu, 1 - tu, tv, 1 - tv),
      n = a_[j],
      m = b_[j],
      gr = 1 - smooth(0.01, 0.024, e + (m - 0.5) * 0.01),
      lip = smooth(0.018, 0.06, e);
    setc(o, 1, 1, 0.985, 0.84 + 0.1 * id + 0.04 * n);
    if (t === 6) {
      const c = Math.abs(tu - 0.3 - tv * 0.45 + (n - 0.5) * 0.22);
      own(o, 0.3, 0.27, 0.22, (1 - smooth(0.004, 0.014, c)) * 0.8);
    }
    if (t === 13) own(o, 0.6, 0.55, 0.48, 0.55);
    own(o, 0.47, 0.37, 0.24, smooth(0.6, 0.92, n) * 0.22 + smooth(0.45, 0, tv) * 0.06);
    own(o, 0.36, 0.33, 0.28, gr * 0.92);
    o[3] = lip * 0.5 - gr * 0.25 + n * 0.03;
    o[4] = lerp(0.15 + 0.07 * m, 0.85, gr);
    o[6] = 1 - gr * 0.35;
  });
}
