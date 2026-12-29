/* ============================================================
   02  FACADE ARRAY : one texture layer per building style.
   Every layer is a 4x4 sheet, one cell = one bay wide x one floor high.
   albedo.a = glass mask (drives lit rooms + reflections), normal.b = roughness
   ============================================================ */
const FL = {
  deco: 0,
  deco2: 1,
  col: 2,
  goth: 3,
  chawl: 4,
  plain: 5,
  plain2: 6,
  office: 7,
  glass: 8,
  ware: 9,
  side: 10,
  taj: 11,
  shop: 12,
  ground: 13,
  roof: 14,
  tile: 15,
  lobby: 16,
};
class FC {
  constructor(S) {
    this.S = S;
    this.A = cv(S);
    this.H = cv(S);
    this.a = this.A.getContext('2d', { willReadFrequently: true });
    this.h = this.H.getContext('2d', { willReadFrequently: true });
    this.both(c => {
      c.fillStyle = '#fff';
      c.fillRect(0, 0, S, S);
    });
    this.h.fillStyle = 'rgb(128,205,0)';
    this.h.fillRect(0, 0, S, S);
  }
  both(f) {
    f(this.a);
    f(this.h);
  }
  cell(i, j) {
    const k = this.S / 4;
    this.both(c => {
      c.setTransform(k, 0, 0, k, i * k, j * k);
      c.beginPath();
    });
  }
  clip() {
    this.both(c => {
      c.save();
      c.beginPath();
      c.rect(0, 0, 1, 1);
      c.clip();
    });
  }
  unclip() {
    this.both(c => c.restore());
  }
  r(x, y, w, h, col, ht, ro, m = 0) {
    if (col) {
      this.a.fillStyle = col;
      this.a.fillRect(x, y, w, h);
    }
    if (ht != null) {
      this.h.fillStyle = `rgb(${ht},${ro},${m})`;
      this.h.fillRect(x, y, w, h);
    }
  }
  p(f, col, ht, ro, m = 0) {
    if (col) {
      this.a.fillStyle = col;
      this.a.beginPath();
      f(this.a);
      this.a.fill();
    }
    if (ht != null) {
      this.h.fillStyle = `rgb(${ht},${ro},${m})`;
      this.h.beginPath();
      f(this.h);
      this.h.fill();
    }
  }
  s(f, lw, col, ht, ro, m = 0) {
    this.a.lineWidth = this.h.lineWidth = lw;
    this.a.strokeStyle = col;
    this.a.beginPath();
    f(this.a);
    this.a.stroke();
    if (ht != null) {
      this.h.strokeStyle = `rgb(${ht},${ro},${m})`;
      this.h.beginPath();
      f(this.h);
      this.h.stroke();
    }
  }
  g(x, y, w, h, a0, a1, horiz, rgb = '0,0,0') {
    const q = horiz ? this.a.createLinearGradient(x, 0, x + w, 0) : this.a.createLinearGradient(0, y, 0, y + h);
    q.addColorStop(0, `rgba(${rgb},${a0})`);
    q.addColorStop(1, `rgba(${rgb},${a1})`);
    this.a.fillStyle = q;
    this.a.fillRect(x, y, w, h);
  }
}
const GLASS = 'rgb(22,28,34)';
const CELLS = {}; /* layer -> 16 cell notes (balcony? air-con? laundry?) so near geometry lines up with the texture */
function makeFacades(S) {
  const N = 17,
    SN = S / 2,
    A = new Uint8Array(S * S * 4 * N),
    B = new Uint8Array(SN * SN * 4 * N),
    R = RNG(4242);
  const n1 = fbm(S, 5, 5, 6, 701),
    st = fbm(S, 40, 3, 5, 711),
    n3 = fbm(S, 64, 64, 3, 721, 0.7),
    n4 = fbm(S, 8, 8, 5, 733);
  /* pointed / round arch path helper: opening from x0..x1, bottom yb, springing ys, apex ya */
  const parch = (x0, x1, yb, ys, ya) => c => {
    const m = (x0 + x1) / 2;
    c.moveTo(x0, yb);
    c.lineTo(x0, ys);
    c.quadraticCurveTo(x0, (ys + ya) / 2 - 0.01, m, ya);
    c.quadraticCurveTo(x1, (ys + ya) / 2 - 0.01, x1, ys);
    c.lineTo(x1, yb);
    c.closePath();
  };
  const rarch = (x0, x1, yb, ys) => c => {
    const m = (x0 + x1) / 2,
      r = (x1 - x0) / 2;
    c.moveTo(x0, yb);
    c.lineTo(x0, ys);
    c.arc(m, ys, r, PI, 0);
    c.lineTo(x1, yb);
    c.closePath();
  };
  const lites = (f, x, y, w, h, nx, ny, fr, t = 0.014, ht = 118) => {
    /* framed glazing */ f.r(x, y, w, h, GLASS, 70, 18, 255);
    for (let i = 0; i <= nx; i++) f.r(x + (w * i) / nx - t / 2, y, t, h, fr, ht, 120);
    for (let j = 0; j <= ny; j++) f.r(x, y + (h * j) / ny - t / 2, w, t, fr, ht, 120);
  };
  const ac = (f, x, y) => {
    f.note.ac = [x + 0.1, y + 0.075];
    f.r(x, y, 0.2, 0.15, '#c9c9c4', 220, 120);
    f.g(x, y + 0.15, 0.2, 0.09, 0.45, 0);
    f.p(
      c => {
        c.arc(x + 0.075, y + 0.075, 0.058, 0, TAU);
      },
      '#5a5c5c',
      150,
      160,
    );
    f.p(
      c => {
        c.arc(x + 0.075, y + 0.075, 0.02, 0, TAU);
      },
      '#8b8d8d',
      170,
      160,
    );
    for (let i = 0; i < 4; i++) f.r(x + 0.15, y + 0.025 + i * 0.028, 0.04, 0.01, '#85878a', 180, 150);
    f.g(x + 0.02, y + 0.24, 0.16, 0.3, 0.22, 0);
  };
  const louvre = (f, x, y, w, h, col) => {
    f.r(x, y, w, h, col, 165, 170);
    const n = Math.round(h / 0.03);
    for (let i = 1; i < n; i++) f.g(x + 0.012, y + (h * i) / n - 0.012, w - 0.024, 0.014, 0, 0.5);
    f.s(c => c.rect(x, y, w, h), 0.012, 'rgba(0,0,0,.35)', null);
  };
  const drip = (f, x, w, y, k = 1, n = 5) => {
    for (let q = 0; q < n; q++) {
      const ww = R.r(0.008, 0.03),
        hh = R.r(0.05, 0.24) * (R.b(0.25) ? 1.6 : 1);
      f.g(x + R() * (w - ww), y, ww, Math.min(hh, 1 - y), R.r(0.16, 0.42) * k, 0, false, '34,33,27');
    }
  };
  const drape = (f, x, y, w, h) => {
    const c = R.p(['#8b2f2a', '#25517a', '#c28a2b', '#3c6e4a', '#7a3b66', '#d8d2c0', '#c8552f', '#3a8a93']);
    f.p(
      q => {
        q.moveTo(x, y);
        q.lineTo(x + w, y);
        q.lineTo(x + w * 0.96, y + h * R.r(0.8, 1));
        q.lineTo(x + w * 0.5, y + h);
        q.lineTo(x + w * 0.03, y + h * R.r(0.8, 1));
        q.closePath();
      },
      c,
      190,
      215,
    );
    f.g(x, y, w, h, 0.0, 0.35);
  };

  /* what each shop sells, painted on its shelves; the boards outside are picked to match (SHOPKIND in 03_signs.js) */
  const shelf = (f, x0, w, y, col = '#3a2c1e') => {
      f.r(x0 + 0.03, y, w - 0.06, 0.008, col, 60, 180, 90);
      f.g(x0 + 0.03, y + 0.008, w - 0.06, 0.026, 0.4, 0);
    },
    shine = (f, x, y, w, h) => {
      f.a.fillStyle = 'rgba(255,255,255,.28)';
      f.a.fillRect(x + w * 0.15, y + h * 0.2, w * 0.35, h * 0.22);
      f.a.fillStyle = 'rgba(0,0,0,.25)';
      f.a.fillRect(x + w * 0.74, y, w * 0.26, h);
    };
  const G = {
    packets(f, x0, y0, w, h, k) {
      const cols = [
          ['#8f2f28', '#b98a3a', '#3b6076', '#5c7446', '#cdbf9f', '#6b4560', '#7a4a2a'],
          ['#d8d8cc', '#a9c2c4', '#5b8797', '#c9bfa2', '#a8584a', '#8a9a7a'],
        ][k & 1],
        rows = 9;
      for (let r = 0; r < rows; r++) {
        const y = y0 + 0.105 + r * 0.081,
          tins = R.b(0.3);
        let x = x0 + 0.035;
        while (x < x0 + w - 0.06) {
          const run = R.i(2, 6),
            ww = R.r(0.012, 0.032),
            hh = R.r(0.03, 0.064),
            cc = R.p(cols),
            c2 = R.p(['#efe6cf', '#d9c27a', '#1d1a17', '#e8e8e2']);
          for (let q = 0; q < run && x < x0 + w - 0.05; q++) {
            f.r(x, y - hh, ww * 0.92, hh, cc, 55, 150, 150);
            if (tins) {
              f.r(x, y - hh, ww * 0.92, hh * 0.1, '#c9c9c2', 60, 120, 150);
              f.r(x, y - hh * 0.1, ww * 0.92, hh * 0.1, '#a9a9a2', 60, 120, 150);
            }
            f.r(x + ww * 0.08, y - hh * 0.72, ww * 0.74, hh * R.r(0.22, 0.4), c2, null);
            shine(f, x, y - hh, ww * 0.92, hh);
            x += ww;
          }
          x += R.r(0.003, 0.02);
        }
        shelf(f, x0, w, y);
      }
    },
    cloth(f, x0, y0, w, h) {
      const C = [
        '#b8223a',
        '#1f7a5c',
        '#d9772a',
        '#5a2f86',
        '#1f5fa0',
        '#d13f7d',
        '#e0b52e',
        '#2a8f96',
        '#7d1f2c',
        '#e7d9bd',
        '#3b7a3b',
        '#c94f8f',
      ];
      for (let q = 0; q < 8; q++) {
        const x = x0 + 0.05 + q * 0.102,
          c = R.p(C),
          b = R.p(['#e6b93c', '#e8d9a0', '#d8d8d0']),
          l = R.r(0.27, 0.36);
        f.r(x, y0 + 0.02, 0.09, l, c, 70, 200, 140);
        for (let i = 0; i < 4; i++) f.g(x + i * 0.0225, y0 + 0.02, 0.0225, l, 0.0, 0.34, true);
        f.r(x, y0 + 0.02 + l - 0.045, 0.09, 0.028, b, 72, 150, 150);
        f.r(x + 0.004, y0 + 0.02, 0.006, l, b, 72, 150, 150);
      }
      for (let r = 0; r < 4; r++) {
        const y = y0 + 0.49 + r * 0.1;
        let x = x0 + 0.04;
        while (x < x0 + w - 0.1) {
          const ww = R.r(0.07, 0.1),
            n = R.i(5, 8);
          for (let i = 0; i < n; i++) {
            const c = R.p(C);
            f.r(x + R.r(0, 0.004), y - (i + 1) * 0.0115, ww, 0.0105, c, 55, 200, 150);
            f.r(x, y - (i + 1) * 0.0115 + 0.0085, ww, 0.0025, 'rgba(0,0,0,.35)', null);
          }
          x += ww + 0.012;
        }
        shelf(f, x0, w, y);
      }
    },
    sweets(f, x0, y0, w, h, k) {
      const T = [
        ['#e58a1f', '#f0b43a'],
        ['#f3ecd8', '#d8cfb4'],
        ['#d9a13a', '#8a5a1c'],
        ['#7fae4a', '#4f7a2a'],
        ['#e8c9a0', '#b98a52'],
        ['#c9663a', '#8c3a1c'],
        ['#f2d7c8', '#d58a8a'],
      ];
      for (let q = 0; q < 26; q++)
        f.p(
          c => c.arc(x0 + 0.04 + q * 0.0328, y0 + 0.045 + Math.sin(q * 0.9) * 0.012, 0.0165, 0, TAU),
          q % 5 === 2 ? '#f0e6c8' : '#e8851c',
          100,
          200,
          140,
        );
      for (let r = 0; r < 5; r++) {
        const y = y0 + 0.21 + r * 0.145;
        let x = x0 + 0.045;
        while (x < x0 + w - 0.15) {
          const ww = R.r(0.1, 0.17),
            t = R.p(T),
            dia = R.b(0.5);
          f.r(x - 0.004, y - 0.012, ww + 0.008, 0.014, '#c3c6c6', 80, 70, 150);
          for (let j = 0; j < 3; j++)
            for (let i = 0; i < 6 - j; i++) {
              const cx = x + (ww * (i + 0.5 + j * 0.5)) / 6,
                cy = y - 0.024 - j * 0.021;
              f.p(
                c => {
                  if (dia) {
                    c.moveTo(cx, cy - 0.014);
                    c.lineTo(cx + ww * 0.085, cy);
                    c.lineTo(cx, cy + 0.014);
                    c.lineTo(cx - ww * 0.085, cy);
                    c.closePath();
                  } else c.arc(cx, cy, Math.min(0.0145, ww * 0.09), 0, TAU);
                },
                (i + j) % 4 ? t[0] : t[1],
                78,
                150,
                150,
              );
              f.p(c => c.arc(cx - 0.004, cy - 0.004, 0.004, 0, TAU), 'rgba(255,255,255,.35)', null);
            }
          x += ww + 0.02;
        }
        shelf(f, x0, w, y, '#8d9294');
        f.r(x0 + 0.03, y - 0.115, w - 0.06, 0.003, 'rgba(255,255,255,.5)', null);
      }
    },
    medical(f, x0, y0, w, h) {
      for (let r = 0; r < 11; r++) {
        const y = y0 + 0.085 + r * 0.067;
        let x = x0 + 0.035;
        while (x < x0 + w - 0.05) {
          const ww = R.r(0.016, 0.034),
            n = R.i(3, 7),
            c = R.p(['#2c6fa8', '#c23b36', '#2f8f63', '#e08a2c', '#6a4f9a', '#3b9aa8']);
          for (let q = 0; q < n && x < x0 + w - 0.045; q++) {
            const hh = 0.042;
            f.r(x, y - hh, ww * 0.94, hh, '#eceee9', 55, 170, 160);
            f.r(x, y - hh * 0.55, ww * 0.94, hh * 0.22, c, null);
            f.r(x + ww * 0.8, y - hh, ww * 0.14, hh, 'rgba(0,0,0,.16)', null);
            x += ww;
          }
          x += 0.006;
        }
        shelf(f, x0, w, y, '#c9ccc8');
      }
      f.r(0.43, y0 + 0.04, 0.14, 0.14, '#f4f6f4', 120, 150, 200);
      f.r(0.48, y0 + 0.055, 0.04, 0.11, '#1f8f4d', 125, 150, 220);
      f.r(0.445, y0 + 0.09, 0.11, 0.04, '#1f8f4d', 125, 150, 220);
    },
    shoes(f, x0, y0, w, h) {
      for (let r = 0; r < 8; r++) {
        const y = y0 + 0.11 + r * 0.088,
          box = r > 5;
        let x = x0 + 0.04;
        while (x < x0 + w - 0.08) {
          if (box) {
            const ww = R.r(0.06, 0.085),
              c = R.p(['#b8432e', '#2d5a86', '#d8c9a4', '#3a3a3c', '#5c7a4a']);
            f.r(x, y - 0.06, ww, 0.058, c, 60, 180, 150);
            f.r(x, y - 0.06, ww, 0.014, 'rgba(0,0,0,.22)', null);
            f.r(x + ww * 0.25, y - 0.036, ww * 0.5, 0.018, 'rgba(255,255,255,.7)', null);
            x += ww + 0.006;
          } else {
            const c = R.p(['#1b1917', '#5a3420', '#8a5a34', '#d8d4ca', '#27405e', '#a03a2c', '#c9a77a']),
              g = R.b(0.4);
            for (let q = 0; q < 2; q++) {
              const a = x + q * 0.032;
              f.p(
                p => {
                  p.moveTo(a, y);
                  p.lineTo(a, y - 0.04);
                  p.quadraticCurveTo(a + 0.01, y - 0.048, a + 0.018, y - 0.036);
                  p.quadraticCurveTo(a + 0.04, y - 0.03, a + 0.048, y - 0.012);
                  p.lineTo(a + 0.048, y);
                  p.closePath();
                },
                c,
                66,
                120,
                150,
              );
              f.r(a, y - 0.007, 0.048, 0.007, g ? '#e8e4da' : '#14110f', null);
              f.p(p => p.arc(a + 0.034, y - 0.021, 0.005, 0, TAU), 'rgba(255,255,255,.4)', null);
            }
            x += 0.092;
          }
        }
        shelf(f, x0, w, y);
      }
    },
    electric(f, x0, y0, w, h) {
      const tv = (x, y, a, b) => {
        f.r(x, y, a, b, '#17181a', 70, 90, 170);
        const c = R.p([
            ['#2f8fd8', '#0c2c58'],
            ['#e8743a', '#4a1030'],
            ['#4ab56a', '#0c3a30'],
            ['#e8d24a', '#7a3a10'],
            ['#8a5ad8', '#1a1040'],
          ]),
          q = f.a.createLinearGradient(x, y, x + a, y + b);
        q.addColorStop(0, c[0]);
        q.addColorStop(1, c[1]);
        f.a.fillStyle = q;
        f.a.fillRect(x + 0.006, y + 0.006, a - 0.012, b - 0.016);
        f.a.fillStyle = 'rgba(255,255,255,.55)';
        f.a.beginPath();
        f.a.arc(x + a * R.r(0.3, 0.7), y + b * R.r(0.3, 0.6), b * 0.13, 0, TAU);
        f.a.fill();
        f.r(x + a * 0.42, y + b, a * 0.16, 0.012, '#222427', 60, 120, 120);
      };
      for (let r = 0; r < 3; r++) {
        const y = y0 + 0.22 + r * 0.165;
        let x = x0 + 0.045;
        while (x < x0 + w - 0.16) {
          const a = R.r(0.12, 0.21),
            b = a * 0.62;
          tv(x, y - b - 0.012, a, b);
          x += a + 0.018;
        }
        shelf(f, x0, w, y);
      }
      let x = x0 + 0.04;
      while (x < x0 + w - 0.1) {
        const a = R.r(0.05, 0.09),
          b = R.r(0.1, 0.17),
          y = y0 + h - 0.06,
          c = R.b(0.5);
        f.r(x, y - b, a, b, c ? '#1d1d1f' : '#4a3626', 70, 140, 140);
        f.p(q => q.arc(x + a / 2, y - b * 0.33, a * 0.33, 0, TAU), '#3a3b3e', 85, 120, 150);
        f.p(q => q.arc(x + a / 2, y - b * 0.33, a * 0.14, 0, TAU), '#8b8d90', 95, 100, 160);
        f.p(q => q.arc(x + a / 2, y - b * 0.74, a * 0.17, 0, TAU), '#55575a', 85, 120, 150);
        x += a + 0.02;
      }
      shelf(f, x0, w, y0 + h - 0.06);
    },
    books(f, x0, y0, w, h) {
      const C = ['#7a2a24', '#24476b', '#2f5a3c', '#c9a45a', '#e6dcc4', '#5a3a6a', '#1f1d1b', '#a85a2c', '#3f7a86', '#d8d4c8'];
      for (let r = 0; r < 9; r++) {
        const y = y0 + 0.098 + r * 0.082;
        let x = x0 + 0.034;
        while (x < x0 + w - 0.045) {
          if (R.b(0.16)) {
            const ww = R.r(0.05, 0.08),
              n = R.i(3, 6);
            for (let i = 0; i < n; i++) f.r(x + R.r(0, 0.006), y - (i + 1) * 0.0095, ww, 0.0088, R.p(C), 56, 190, 150);
            x += ww + 0.01;
          } else {
            const run = R.i(3, 9),
              c = R.p(C),
              hh = R.r(0.046, 0.066);
            for (let q = 0; q < run && x < x0 + w - 0.04; q++) {
              const ww = R.r(0.006, 0.0125),
                hq = hh * R.r(0.92, 1),
                cc = R.b(0.6) ? c : R.p(C);
              f.r(x, y - hq, ww, hq, cc, 56, 185, 150);
              f.r(x + ww * 0.15, y - hq * 0.82, ww * 0.7, hq * 0.1, 'rgba(240,225,170,.75)', null);
              f.r(x + ww * 0.86, y - hq, ww * 0.14, hq, 'rgba(0,0,0,.4)', null);
              x += ww;
            }
            x += R.r(0, 0.008);
          }
        }
        shelf(f, x0, w, y);
      }
    },
    jars(f, x0, y0, w, h) {
      const C = ['#c9572a', '#e0b23a', '#8a3a1c', '#d8c79a', '#5a6a2c', '#b5432f', '#efe6d0', '#7a4a24'];
      for (let r = 0; r < 5; r++) {
        const y = y0 + 0.125 + r * 0.108;
        for (let x = x0 + 0.04; x < x0 + w - 0.07; x += 0.062) {
          const c = R.p(C),
            fl = R.r(0.55, 0.92),
            hh = 0.082;
          f.r(x, y - hh, 0.052, hh, 'rgba(225,235,235,.75)', 58, 40, 170);
          f.r(x + 0.003, y - hh * fl + 0.004, 0.046, hh * fl - 0.006, c, 56, 170, 160);
          f.r(x + 0.006, y - hh * 0.95, 0.007, hh * 0.85, 'rgba(255,255,255,.5)', null);
          f.r(x - 0.002, y - hh - 0.012, 0.056, 0.014, R.p(['#b3261e', '#d8a92c', '#2c5a8a', '#c9c9c4']), 66, 130, 160);
        }
        shelf(f, x0, w, y);
      }
      for (let q = 0; q < 6; q++) {
        const x = x0 + 0.055 + q * 0.135,
          y = y0 + h - 0.015,
          c = R.p(C);
        f.p(
          p => {
            p.moveTo(x, y);
            p.lineTo(x - 0.006, y - 0.1);
            p.quadraticCurveTo(x + 0.055, y - 0.125, x + 0.116, y - 0.1);
            p.lineTo(x + 0.11, y);
            p.closePath();
          },
          '#cbb98e',
          90,
          215,
          140,
        );
        f.p(p => p.ellipse(x + 0.055, y - 0.108, 0.056, 0.022, 0, 0, TAU), c, 100, 210, 150);
        f.p(p => p.ellipse(x + 0.055, y - 0.118, 0.034, 0.016, 0, 0, TAU), 'rgba(255,240,200,.25)', null);
      }
    },
    bangles(f, x0, y0, w, h) {
      const C = ['#d81f4a', '#e8b52a', '#1f9a6a', '#2a6ad8', '#8a2ac8', '#e8662a', '#e83a9a', '#1fb5c8', '#c9c9d0'];
      for (let r = 0; r < 7; r++) {
        const y = y0 + 0.045 + r * 0.102;
        f.r(x0 + 0.04, y + 0.034, w - 0.08, 0.01, '#d8d4c8', 60, 120, 160);
        let x = x0 + 0.05;
        while (x < x0 + w - 0.06) {
          const n = R.i(6, 14),
            c = R.p(C),
            c2 = R.p(C);
          for (let i = 0; i < n && x < x0 + w - 0.05; i++) {
            f.p(p => p.ellipse(x, y + 0.039, 0.0034, 0.036, 0, 0, TAU), i % 3 ? c : c2, 66, 60, 170);
            f.r(x - 0.001, y + 0.008, 0.002, 0.012, 'rgba(255,255,255,.7)', null);
            x += 0.0072;
          }
          x += 0.012;
        }
      }
      f.r(x0 + 0.06, y0 + h - 0.075, 0.3, 0.06, '#eef2f2', 60, 20, 200);
      f.r(x0 + 0.45, y0 + h - 0.075, 0.38, 0.06, '#7a2a4a', 60, 160, 150);
    },
    cafe(f, x0, y0, w, h) {
      f.r(x0, y0, w, h * 0.55, '#efe2bf', 45, 190, 210);
      f.r(x0, y0 + h * 0.55, w, h * 0.45, '#d8e6df', 45, 60, 190);
      for (let j = 0; j < 7; j++)
        for (let i = 0; i < 18; i++)
          f.s(c => c.rect(x0 + i * 0.05, y0 + h * 0.55 + j * 0.052, 0.05, 0.052), 0.0028, 'rgba(70,100,90,.45)', null);
      f.r(x0, y0 + h * 0.545, w, 0.016, '#5b2f1c', 60, 140, 140);
      f.r(x0 + 0.06, y0 + 0.05, 0.3, 0.25, '#1f2a24', 70, 190, 90);
      f.s(c => c.rect(x0 + 0.06, y0 + 0.05, 0.3, 0.25), 0.012, '#6d4a2c', 80, 150, 120);
      for (let q = 0; q < 8; q++) {
        f.r(x0 + 0.085, y0 + 0.078 + q * 0.026, R.r(0.1, 0.17), 0.008, q ? 'rgba(245,240,225,.8)' : '#ffd84a', null);
        f.r(x0 + 0.305, y0 + 0.078 + q * 0.026, 0.03, 0.008, 'rgba(245,240,225,.8)', null);
      }
      f.p(c => c.arc(0.5, y0 + 0.11, 0.048, 0, TAU), '#f7f4ea', 80, 100, 230);
      f.s(c => c.arc(0.5, y0 + 0.11, 0.048, 0, TAU), 0.008, '#4a2a18', 85, 120, 150);
      f.s(
        c => {
          c.moveTo(0.5, y0 + 0.11);
          c.lineTo(0.5, y0 + 0.078);
          c.moveTo(0.5, y0 + 0.11);
          c.lineTo(0.526, y0 + 0.118);
        },
        0.005,
        '#1b1917',
        null,
      );
      f.r(0.6, y0 + 0.05, 0.27, 0.17, '#6d4a2c', 80, 150, 140);
      {
        const q = f.a.createLinearGradient(0, y0 + 0.06, 0, y0 + 0.21);
        q.addColorStop(0, '#f2a65a');
        q.addColorStop(0.6, '#7a5a86');
        q.addColorStop(0.61, '#2a4a6a');
        q.addColorStop(1, '#16304a');
        f.a.fillStyle = q;
        f.a.fillRect(0.612, y0 + 0.062, 0.246, 0.146);
      }
      f.r(0.58, y0 + 0.335, 0.3, 0.008, '#3a2c1e', 70, 160, 90);
      for (let q = 0; q < 11; q++) {
        const c = R.p(['#2f6a3c', '#7a3a1c', '#c9a23a', '#e8e4d8']);
        f.r(0.59 + q * 0.026, y0 + 0.275, 0.016, 0.06, c, 66, 40, 170);
        f.r(0.594 + q * 0.026, y0 + 0.258, 0.008, 0.02, c, 66, 40, 170);
      }
      for (let q = 0; q < 3; q++) {
        const x = x0 + 0.06 + q * 0.29;
        f.r(x, y0 + h - 0.2, 0.2, 0.014, '#e9e6dc', 110, 60, 170);
        f.r(x + 0.092, y0 + h - 0.19, 0.016, 0.17, '#2a2320', 100, 140, 60);
        for (const e of [-0.028, 0.2]) {
          f.s(c => c.arc(x + e + 0.014, y0 + h - 0.235, 0.032, PI, 0), 0.008, '#4a2a18', 105, 130, 60);
          f.r(x + e - 0.018, y0 + h - 0.235, 0.007, 0.21, '#4a2a18', 105, 130, 60);
          f.r(x + e + 0.042, y0 + h - 0.235, 0.007, 0.21, '#4a2a18', 105, 130, 60);
          f.r(x + e - 0.02, y0 + h - 0.13, 0.07, 0.012, '#6d4022', 108, 130, 70);
        }
      }
    },
    tailor(f, x0, y0, w, h) {
      f.r(x0 + 0.03, y0 + 0.05, w - 0.06, 0.01, '#8d9294', 80, 70, 150);
      for (let q = 0; q < 9; q++) {
        const x = x0 + 0.045 + q * 0.092,
          c = R.p(['#e9e6de', '#9bb7d1', '#c9a26a', '#4a5560', '#6b8f5a', '#7a4a6e', '#23262c', '#d8c25a']);
        f.p(
          p => {
            p.moveTo(x + 0.03, y0 + 0.075);
            p.lineTo(x + 0.052, y0 + 0.075);
            p.lineTo(x + 0.084, y0 + 0.115);
            p.lineTo(x + 0.072, y0 + 0.165);
            p.lineTo(x + 0.066, y0 + 0.15);
            p.lineTo(x + 0.068, y0 + 0.33);
            p.lineTo(x + 0.014, y0 + 0.33);
            p.lineTo(x + 0.016, y0 + 0.15);
            p.lineTo(x + 0.01, y0 + 0.165);
            p.lineTo(x - 0.002, y0 + 0.115);
            p.closePath();
          },
          c,
          90,
          200,
          150,
        );
        f.g(x + 0.014, y0 + 0.08, 0.054, 0.25, 0.0, 0.32, true);
        f.r(x + 0.0405, y0 + 0.085, 0.002, 0.24, 'rgba(0,0,0,.35)', null);
      }
      for (let r = 0; r < 2; r++) {
        const y = y0 + 0.57 + r * 0.215;
        for (let x = x0 + 0.04; x < x0 + w - 0.05; x += 0.042) {
          const c = R.p(['#3a3f4a', '#5b5a54', '#7a2a2c', '#c9bfa2', '#2f4a6a', '#4a5a3c', '#8a6a4a', '#1f1d1f']),
            hh = R.r(0.15, 0.185);
          f.r(x, y - hh, 0.038, hh, c, 70, 205, 150);
          f.g(x, y - hh, 0.012, hh, 0.4, 0, true);
          f.g(x + 0.024, y - hh, 0.014, hh, 0, 0.45, true);
          f.p(p => p.ellipse(x + 0.019, y - hh, 0.019, 0.008, 0, 0, TAU), '#d8cdb4', 75, 205, 150);
        }
        shelf(f, x0, w, y);
      }
    },
    fruit(f, x0, y0, w, h) {
      const F = [
        ['#e8851c', '#f0a53a'],
        ['#c22a22', '#e05a3a'],
        ['#8ab53a', '#b5d86a'],
        ['#e8c22a', '#f5de6a'],
        ['#e0662a', '#f0944a'],
        ['#7a2a4a', '#a84a6a'],
      ];
      for (let q = 0; q < 9; q++) {
        const x = x0 + 0.07 + q * 0.095,
          t = R.p(F);
        for (let i = 0; i < 6; i++)
          f.p(p => p.arc(x + (i & 1 ? 0.01 : -0.01), y0 + 0.03 + i * 0.026, 0.0165, 0, TAU), t[i % 2], 100, 130, 150);
      }
      for (let r = 0; r < 2; r++) {
        const y = y0 + 0.33 + r * 0.115;
        for (let x = x0 + 0.04; x < x0 + w - 0.04; x += 0.029) {
          const c = R.p(['#e8662a', '#3a8a3a', '#b8222a', '#e8d8a0', '#7a3a1c', '#4a86c8']);
          f.r(x, y - 0.062, 0.021, 0.062, c, 60, 40, 170);
          f.r(x + 0.006, y - 0.085, 0.009, 0.026, c, 60, 40, 170);
          f.r(x + 0.005, y - 0.092, 0.011, 0.009, '#d8d4c8', 62, 90, 170);
          f.r(x + 0.003, y - 0.055, 0.004, 0.045, 'rgba(255,255,255,.45)', null);
        }
        shelf(f, x0, w, y);
      }
      for (let r = 0; r < 3; r++) {
        const y = y0 + 0.6 + r * 0.1;
        for (let b = 0; b < 4; b++) {
          const t = R.p(F),
            x = x0 + 0.045 + b * 0.205;
          for (let j = 0; j < 2; j++)
            for (let i = 0; i < 7 - j; i++) {
              const cx = x + 0.015 + (i + j * 0.5) * 0.0265,
                cy = y - 0.018 - j * 0.021;
              f.p(p => p.arc(cx, cy, 0.0142, 0, TAU), t[(i + j) % 2], 85, 120, 150);
              f.p(p => p.arc(cx - 0.004, cy - 0.005, 0.0038, 0, TAU), 'rgba(255,255,255,.45)', null);
            }
          f.r(x - 0.004, y - 0.008, 0.194, 0.014, '#8a6a42', 92, 200, 120);
        }
      }
    },
    frames(f, x0, y0, w, h) {
      f.r(x0 + 0.03, y0 + 0.03, w - 0.06, h * 0.8, '#e9e4d6', 48, 150, 220);
      for (let j = 0; j < 6; j++)
        for (let i = 0; i < 8; i++) {
          const x = x0 + 0.085 + i * 0.104,
            y = y0 + 0.095 + j * 0.108,
            t = (i * 3 + j * 5) % 7,
            c = R.p(['#1b1917', '#7a5a2c', '#b8b8b4', '#5a1f1c', '#24405f']);
          if (t < 3) {
            f.p(p => p.arc(x, y, 0.037, 0, TAU), c, 70, 110, 170);
            f.p(p => p.arc(x, y, 0.03, 0, TAU), '#f7f5ec', 66, 60, 230);
            const a = R() * TAU,
              b = R() * TAU;
            f.s(
              p => {
                p.moveTo(x, y);
                p.lineTo(x + Math.cos(a) * 0.022, y + Math.sin(a) * 0.022);
                p.moveTo(x, y);
                p.lineTo(x + Math.cos(b) * 0.015, y + Math.sin(b) * 0.015);
              },
              0.004,
              '#1b1917',
              null,
            );
          } else if (t < 5) {
            f.s(
              p => {
                p.rect(x - 0.036, y - 0.011, 0.029, 0.022);
                p.rect(x + 0.007, y - 0.011, 0.029, 0.022);
                p.moveTo(x - 0.007, y - 0.004);
                p.lineTo(x + 0.007, y - 0.004);
              },
              0.005,
              c,
              70,
              90,
              170,
            );
            f.r(x - 0.034, y - 0.009, 0.025, 0.018, 'rgba(120,150,170,.35)', null);
            f.r(x + 0.009, y - 0.009, 0.025, 0.018, 'rgba(120,150,170,.35)', null);
          } else {
            f.r(x - 0.033, y - 0.04, 0.066, 0.08, c, 70, 120, 170);
            const q = f.a.createLinearGradient(x, y - 0.034, x, y + 0.034),
              p2 = R.p([
                ['#f0b45a', '#3a4a7a'],
                ['#a8d0e8', '#3a7a4a'],
                ['#e8c8d0', '#7a3a5a'],
              ]);
            q.addColorStop(0, p2[0]);
            q.addColorStop(1, p2[1]);
            f.a.fillStyle = q;
            f.a.fillRect(x - 0.027, y - 0.034, 0.054, 0.068);
          }
        }
      f.r(x0 + 0.03, y0 + h * 0.84, w - 0.06, h * 0.14, '#5a3420', 60, 120, 120);
      f.r(x0 + 0.05, y0 + h * 0.86, w - 0.1, h * 0.05, '#cfe0e6', 62, 20, 210);
    },
  };
  const GOODSBY = [
    G.packets,
    G.cloth,
    G.sweets,
    G.medical,
    null,
    G.shoes,
    G.electric,
    G.books,
    G.jars,
    null,
    G.bangles,
    G.cafe,
    G.tailor,
    G.fruit,
    null,
    G.frames,
  ];

  const DRAW = {
    deco(f, i, j) {
      const v = (i * 3 + j * 5) % 4;
      f.r(0, 0, 1, 1, '#f4efe2', 128, 190);
      for (const y of [0.8, 0.86, 0.92]) {
        f.r(0, y, 1, 0.012, '#c5bda8', 84, 215);
        f.r(0, y + 0.012, 1, 0.006, '#fffdf4', 140, 200);
      }
      f.r(0, 0, 1, 0.035, '#e6decb', 170, 190);
      f.g(0, 0.035, 1, 0.05, 0.28, 0);
      const x0 = 0.13,
        w = 0.74,
        y0 = 0.2,
        h = v === 1 ? 0.72 : 0.5;
      if (v === 1) f.note.bal = 1;
      else f.note.win = [[x0, y0, w, h]];
      f.r(x0 - 0.06, y0 - 0.055, w + 0.12, 0.05, '#fbf6ea', 235, 180);
      f.g(x0 - 0.06, y0 - 0.005, w + 0.12, 0.15, 0.62, 0); /* chajja + its shadow */
      lites(f, x0, y0, w, h, v === 1 ? 4 : 5, v === 1 ? 4 : 3, ['#5a3a28', '#e9e6dc', '#33493f', '#e9e6dc'][(i + j) % 4], 0.017);
      f.g(x0, y0, w, 0.16, 0.5, 0);
      if (v === 1) {
        f.r(0.04, 0.68, 0.92, 0.05, '#efe7d6', 225, 190);
        for (let k = 0; k < 4; k++) f.r(0.04, 0.75 + k * 0.05, 0.92, 0.018, '#3a3f42', 215, 110);
        f.r(0.04, 0.955, 0.92, 0.035, '#f3ecdc', 225, 190);
      } else {
        f.r(x0 - 0.03, y0 + h, w + 0.06, 0.03, '#fbf6ea', 200, 185);
        f.g(x0, y0 + h + 0.03, w, 0.06, 0.3, 0);
        drip(f, x0 - 0.03, w + 0.06, y0 + h + 0.03, 0.8);
      }
      if (v === 2) ac(f, 0.62, 0.74);
      if (v === 3 && R.b(0.6)) f.g(x0 + 0.02, y0 + 0.02, w * 0.3, h - 0.04, 0.0, 0.0);
    },
    deco2(f, i, j) {
      f.r(0, 0, 1, 1, '#f1eadb', 128, 190);
      f.r(0.0, 0, 0.06, 1, '#fffaf0', 215, 180);
      f.r(0.94, 0, 0.06, 1, '#fffaf0', 215, 180);
      f.g(0.06, 0, 0.05, 1, 0.4, 0, true);
      f.g(0.86, 0, 0.08, 1, 0, 0.25, true);
      if (i % 2) {
        for (const x of [0.2, 0.4, 0.6, 0.8]) (f.r(x - 0.02, 0, 0.04, 1, '#fdf7ea', 230, 180), f.g(x + 0.02, 0, 0.04, 1, 0.4, 0, true));
        lites(f, 0.24, 0.1, 0.12, 0.8, 1, 5, '#4a4f50');
        lites(f, 0.44, 0.1, 0.12, 0.8, 1, 5, '#4a4f50');
        lites(f, 0.64, 0.1, 0.12, 0.8, 1, 5, '#4a4f50');
      } else {
        f.p(c => c.arc(0.5, 0.46, 0.235, 0, TAU), '#fffaf0', 225, 180);
        f.p(c => c.arc(0.5, 0.46, 0.185, 0, TAU), GLASS, 60, 18, 255);
        f.s(
          c => {
            c.moveTo(0.315, 0.46);
            c.lineTo(0.685, 0.46);
            c.moveTo(0.5, 0.275);
            c.lineTo(0.5, 0.645);
          },
          0.018,
          '#4a4f50',
          110,
          120,
        );
        f.r(0, 0.86, 1, 0.015, '#c8bfa9', 90, 210);
        f.r(0, 0.92, 1, 0.015, '#c8bfa9', 90, 210);
      }
    },
    col(f, i, j) {
      const sh = R.p(['#3d5b46', '#5b4632', '#5a6a6e', '#4c3b30', '#6d5236']);
      f.r(0, 0, 1, 1, '#ece2cd', 128, 200);
      f.r(0, 0, 0.09, 1, '#f7eedb', 180, 195);
      f.r(0.91, 0, 0.09, 1, '#f7eedb', 180, 195);
      f.g(0.09, 0, 0.05, 1, 0.3, 0, true);
      f.r(0, 0.0, 1, 0.05, '#f7eedb', 215, 190);
      f.r(0, 0.05, 1, 0.02, '#d9ccb2', 170, 200);
      f.g(0, 0.07, 1, 0.06, 0.4, 0);
      const op = R();
      f.p(rarch(0.24, 0.76, 0.86, 0.34), '#fbf4e4', 190, 190);
      f.p(rarch(0.29, 0.71, 0.86, 0.355), GLASS, 58, 18, 255);
      f.s(
        c => {
          for (let k = 1; k < 5; k++) {
            const a = PI + (k * PI) / 5;
            c.moveTo(0.5, 0.355);
            c.lineTo(0.5 + Math.cos(a) * 0.21, 0.355 + Math.sin(a) * 0.21);
          }
        },
        0.014,
        '#e8ddc8',
        110,
        140,
      );
      f.r(0.28, 0.348, 0.44, 0.02, '#e8ddc8', 130, 140);
      if (op < 0.4) {
        louvre(f, 0.29, 0.37, 0.21, 0.49, sh);
        louvre(f, 0.5, 0.37, 0.21, 0.49, sh);
      } else if (op < 0.75) {
        louvre(f, 0.155, 0.37, 0.13, 0.49, sh);
        louvre(f, 0.715, 0.37, 0.13, 0.49, sh);
        f.r(0.49, 0.37, 0.02, 0.49, sh, 130, 140);
        f.r(0.29, 0.6, 0.42, 0.016, sh, 130, 140);
      } else {
        louvre(f, 0.29, 0.37, 0.21, 0.49, sh);
        f.r(0.5, 0.6, 0.21, 0.016, sh, 130, 140);
      }
      f.r(0.22, 0.86, 0.56, 0.035, '#fbf4e4', 220, 190);
      f.g(0.24, 0.895, 0.52, 0.07, 0.35, 0);
      drip(f, 0.22, 0.56, 0.895, 0.9);
      if (R.b(0.22)) ac(f, 0.7, 0.72);
    },
    goth(f, i, j) {
      /* sandstone wall is multiplied in later; draw only the carved trim */
      f.r(0, 0, 1, 1, '#c9a878', 128, 215);
      f.r(0, 0, 1, 0.035, '#e3cda3', 210, 200);
      f.r(0, 0.035, 1, 0.02, '#8f6f49', 90, 215);
      f.g(0, 0.055, 1, 0.05, 0.35, 0);
      for (let k = 0; k < 8; k++) f.r(k / 8 + 0.03, 0.055, 0.05, 0.025, '#d9bf92', 190, 205);
      const two = (i + j) % 3 !== 0,
        W = two
          ? [
              [0.13, 0.47],
              [0.53, 0.87],
            ]
          : [[0.24, 0.76]];
      for (const [a, b] of W) {
        const m = (a + b) / 2,
          hw = (b - a) / 2;
        f.p(parch(a - 0.045, b + 0.045, 0.84, 0.42, 0.14), '#8c3d28', 175, 205);
        for (let k = 0; k < 9; k++) {
          const t = PI + ((k + 0.5) * PI) / 9;
          if (k % 2)
            f.s(
              c => {
                c.moveTo(m + Math.cos(t) * hw * 0.98, 0.42 + Math.sin(t) * 0.22);
                c.lineTo(m + Math.cos(t) * (hw + 0.045), 0.42 + Math.sin(t) * 0.28);
              },
              0.03,
              '#e8d4ab',
              178,
              205,
            );
        }
        f.p(parch(a, b, 0.84, 0.43, 0.19), '#e8d4ab', 160, 200);
        f.p(parch(a + 0.022, b - 0.022, 0.84, 0.44, 0.215), GLASS, 40, 20, 255);
        f.g(a + 0.02, 0.2, b - a - 0.04, 0.2, 0.5, 0);
        f.r(m - 0.009, 0.3, 0.018, 0.54, '#5b4330', 100, 160);
        for (const y of [0.44, 0.57, 0.7]) f.r(a + 0.02, y, b - a - 0.04, 0.014, '#5b4330', 100, 160);
        f.r(a - 0.045, 0.4, 0.035, 0.44, '#dcc497', 205, 200);
        f.r(b + 0.01, 0.4, 0.035, 0.44, '#dcc497', 205, 200);
        f.r(a - 0.06, 0.385, 0.065, 0.03, '#efdfb9', 222, 200);
        f.r(b - 0.005, 0.385, 0.065, 0.03, '#efdfb9', 222, 200);
      }
      f.r(0.08, 0.84, 0.84, 0.035, '#e6d0a6', 215, 200);
      f.g(0.08, 0.875, 0.84, 0.08, 0.4, 0);
      f.r(0, 0.955, 1, 0.02, '#a27f55', 100, 215);
    },
    chawl(f, i, j) {
      const wood = R.p(['#4d6e5e', '#6d4a30', '#3e6078', '#7a5a35', '#4d6e5e']);
      f.r(0, 0, 1, 1, '#c6bda9', 60, 215);
      f.r(0, 0.5, 1, 0.5, '#8fa097', 60, 190);
      f.g(0, 0, 1, 0.5, 0.6, 0.1);
      /* recessed gallery: doors + windows glow behind */
      const d = R() < 0.5;
      f.r(d ? 0.12 : 0.56, 0.24, 0.3, 0.5, R.p(['#4f6b58', '#7c4b34', '#41617c', '#8a7446']), 74, 170);
      f.r(d ? 0.26 : 0.7, 0.24, 0.012, 0.5, '#1d1a17', 60, 200);
      lites(f, d ? 0.56 : 0.1, 0.3, 0.32, 0.26, 3, 2, wood, 0.016, 80);
      if (R.b(0.35)) f.r(d ? 0.125 : 0.565, 0.25, 0.29, 0.48, GLASS, 62, 60, 255);
      f.r(0, 0, 1, 0.06, '#8a7a62', 225, 200);
      for (let k = 0; k < 10; k++) f.r(k / 10 + 0.03, 0.06, 0.04, 0.03, '#59493a', 205, 200);
      f.g(0, 0.09, 1, 0.1, 0.5, 0);
      if (R.b(0.62)) {
        f.s(
          c => {
            c.moveTo(0, 0.2);
            c.quadraticCurveTo(0.5, 0.235, 1, 0.2);
          },
          0.006,
          '#2b2b2b',
          null,
        );
        let x = 0.05;
        while (x < 0.9) {
          const w = R.r(0.08, 0.17);
          if (R.b(0.72)) drape(f, x, 0.215, w, R.r(0.16, 0.34));
          x += w + 0.02;
        }
      }
      /* balustrade */ f.r(0, 0.66, 1, 0.035, wood, 220, 170);
      const iron = R.b(0.5);
      for (let k = 0; k < 14; k++) f.r(k / 14 + 0.02, 0.695, 0.022, 0.24, iron ? '#2f3533' : wood, 212, 150);
      if (iron)
        f.s(
          c => {
            for (let k = 0; k < 7; k++) {
              c.moveTo(k / 7 + 0.14, 0.81);
              c.arc(k / 7 + 0.071, 0.81, 0.055, 0, TAU);
            }
          },
          0.012,
          '#2f3533',
          214,
          150,
        );
      f.r(0, 0.925, 1, 0.075, '#8f7f67', 226, 205);
      f.g(0, 0.97, 1, 0.03, 0, 0.4);
      /* posts + brackets */ for (const x of [-0.03, 0.97]) f.r(x, 0, 0.06, 0.95, wood, 230, 170);
      f.p(
        c => {
          c.moveTo(0.03, 0.06);
          c.lineTo(0.17, 0.06);
          c.quadraticCurveTo(0.05, 0.08, 0.03, 0.2);
        },
        wood,
        222,
        170,
      );
      f.p(
        c => {
          c.moveTo(0.97, 0.06);
          c.lineTo(0.83, 0.06);
          c.quadraticCurveTo(0.95, 0.08, 0.97, 0.2);
        },
        wood,
        222,
        170,
      );
    },
    plain(f, i, j) {
      f.r(0, 0, 1, 1, '#e9e4da', 128, 205);
      f.r(0, 0.96, 1, 0.04, '#d8d2c6', 150, 205);
      const v = R();
      if (v < 0.7) {
        const w = R.r(0.46, 0.6),
          x = 0.5 - w / 2;
        f.r(x - 0.07, 0.17, w + 0.14, 0.04, '#dcd6ca', 230, 200);
        f.g(x - 0.07, 0.21, w + 0.14, 0.13, 0.6, 0);
        f.note.win = [[x, 0.22, w, 0.45]];
        lites(f, x, 0.22, w, 0.45, 3, 1, R.p(['#8c8f90', '#3d4a50', '#7b5a3c']), 0.018);
        if (R.b(0.62)) {
          /* window box grill */ f.note.grill = 1;
          for (let k = 0; k <= 9; k++) f.r(x - 0.02 + ((w + 0.04) * k) / 9 - 0.004, 0.22, 0.008, 0.5, '#4a4741', 215, 170);
          for (let k = 0; k <= 4; k++) f.r(x - 0.02, 0.24 + 0.12 * k, w + 0.04, 0.008, '#4a4741', 215, 170);
          f.r(x - 0.03, 0.71, w + 0.06, 0.03, '#5a554c', 225, 180);
          if (R.b(0.6))
            for (let k = 0; k < 4; k++)
              f.p(c => c.arc(x + 0.06 + (k * w) / 4, 0.685, 0.035, 0, TAU), R.p(['#2f5a2c', '#3e6b2f', '#254a2a']), 222, 200);
          drip(f, x - 0.02, w + 0.04, 0.74);
        } else {
          f.r(x - 0.03, 0.67, w + 0.06, 0.025, '#dcd6ca', 200, 200);
          drip(f, x - 0.03, w + 0.06, 0.695);
        }
        if (R.b(0.4)) ac(f, x + w - 0.1, 0.75);
      } else {
        /* balcony */ f.note.bal = 1;
        f.r(0.08, 0.1, 0.84, 0.84, '#4e4a44', 50, 200);
        f.g(0.08, 0.1, 0.84, 0.4, 0.5, 0);
        lites(f, 0.3, 0.2, 0.4, 0.62, 2, 1, '#8c8f90', 0.02, 70);
        f.r(0.06, 0.62, 0.88, 0.3, R.p(['#d9d2c4', '#cbb898', '#b9c0bd']), 220, 200);
        for (let k = 0; k < 8; k++) f.r(0.1 + k * 0.102, 0.66, 0.05, 0.2, '#3f3d3a', 180, 200);
        if (R.b(0.6)) {
          let x = 0.1;
          while (x < 0.8) {
            const w = R.r(0.08, 0.15);
            drape(f, x, 0.52, w, R.r(0.16, 0.28));
            x += w + 0.03;
          }
        }
      }
      if (i % 2) {
        f.r(0.955, 0, 0.02, 1, '#8c877c', 210, 180);
        f.g(0.975, 0, 0.02, 1, 0.35, 0, true);
      }
    },
    plain2(f, i, j) {
      DRAW.plain(f, i + 1, j);
    },
    office(f, i, j) {
      f.r(0, 0, 1, 1, '#ddd8cd', 150, 190);
      lites(f, 0, 0.26, 1, 0.5, 3, 1, '#50565a', 0.016, 95);
      f.g(0, 0.26, 1, 0.14, 0.55, 0);
      f.r(0, 0.2, 1, 0.06, '#eeeae0', 235, 185);
      f.r(0, 0.76, 1, 0.03, '#eeeae0', 200, 185);
      drip(f, 0, 1, 0.79, 0.6, 7);
      for (const x of [0, 0.5]) f.r(x - 0.025, 0, 0.05, 1, '#eeeae0', 225, 185);
      f.g(0.025, 0, 0.03, 1, 0.3, 0, true);
      f.g(0.525, 0, 0.03, 1, 0.3, 0, true);
      if (R.b(0.15)) f.r(0.08, 0.26, 0.38, 0.28, '#b9b5a8', 72, 200);
    },
    glass(f, i, j) {
      f.r(0, 0, 1, 1, '#26343d', 90, 22, 255);
      f.r(0, 0.8, 1, 0.2, '#33434b', 92, 40, 0);
      for (const x of [0, 0.333, 0.667, 1]) f.r(x - 0.008, 0, 0.016, 1, '#8f989c', 170, 80);
      for (const y of [0, 0.8]) f.r(0, y - 0.008, 1, 0.018, '#8f989c', 175, 80);
    },
    ware(f, i, j) {
      f.r(0, 0, 1, 1, '#a9654a', 128, 215);
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 6; x++) {
          const k = 120 + R.i(-24, 24);
          f.r((x + (y & 1) * 0.5) / 6 + 0.006, y / 16 + 0.006, 0.153, 0.05, `rgb(${k + 30},${(k * 0.62) | 0},${(k * 0.46) | 0})`, 140, 215);
        }
      f.r(0.0, 0, 0.08, 1, '#b8ab97', 200, 205);
      if (j % 2) {
        lites(f, 0.24, 0.12, 0.6, 0.3, 5, 2, '#3a4448', 0.014);
      } else if (i % 2) {
        f.r(0.2, 0.2, 0.66, 0.8, '#59686b', 90, 130);
        for (let k = 0; k < 22; k++) f.r(0.2, 0.2 + k * 0.036, 0.66, 0.012, '#465356', 70, 130);
      }
      f.r(0, 0, 1, 0.04, '#b8ab97', 205, 205);
    },
    side(f, i, j) {
      const k = (i + j * 5) % 8;
      f.r(0, 0, 1, 1, '#e4ded2', 128, 208);
      f.r(0, 0.955, 1, 0.012, '#c9c2b4', 118, 212);
      if (R.b(0.55)) {
        /* plaster made good in another mix */ const x = R.r(0, 0.5),
          y = R.r(0.05, 0.5),
          w = R.r(0.25, 0.5),
          h = R.r(0.2, 0.45),
          c = R.p(['#d3ccbe', '#efeae0', '#cfc9c0', '#dcd2bd']);
        f.p(
          p => {
            p.moveTo(x, y + 0.04);
            p.lineTo(x + w * 0.3, y);
            p.lineTo(x + w * 0.8, y + 0.03);
            p.lineTo(x + w, y + h * 0.4);
            p.lineTo(x + w * 0.92, y + h);
            p.lineTo(x + w * 0.4, y + h * 0.93);
            p.lineTo(x + 0.02, y + h * 0.8);
            p.closePath();
          },
          c,
          131,
          214,
        );
      }
      if (k === 3 || k === 6) {
        /* plaster gone, brick showing */ const x = R.r(0.05, 0.55),
          y = R.r(0.5, 0.72);
        f.a.save();
        f.h.save();
        for (const c of [f.a, f.h]) {
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + 0.12, y - 0.05);
          c.lineTo(x + 0.3, y);
          c.lineTo(x + 0.34, y + 0.12);
          c.lineTo(x + 0.2, y + 0.2);
          c.lineTo(x + 0.03, y + 0.16);
          c.closePath();
          c.clip();
        }
        f.r(x - 0.05, y - 0.1, 0.5, 0.4, '#b9a489', 104, 215);
        for (let r = 0; r < 9; r++)
          for (let q = 0; q < 6; q++)
            f.r(
              x - 0.04 + q * 0.07 + (r & 1) * 0.035,
              y - 0.06 + r * 0.032,
              0.062,
              0.026,
              R.p(['#a4553a', '#8f4630', '#b3644a', '#9c5a40']),
              114,
              215,
            );
        f.a.restore();
        f.h.restore();
      }
      const win = (x, y, w, h, nx, ny, fr) => {
          (f.note.win = f.note.win || []).push([x, y, w, h]);
          f.r(x - 0.045, y - 0.05, w + 0.09, 0.035, '#d6cfc1', 226, 200);
          f.g(x - 0.045, y - 0.015, w + 0.09, 0.1, 0.55, 0);
          lites(f, x, y, w, h, nx, ny, fr, 0.017);
          f.r(x - 0.025, y + h, w + 0.05, 0.024, '#d6cfc1', 200, 200);
          drip(f, x - 0.025, w + 0.05, y + h + 0.024);
        },
        fr = R.p(['#8c8f90', '#3d4a50', '#e6e2d8', '#7b5a3c']),
        pipe = (x, r, c) => {
          (f.note.pipe = f.note.pipe || []).push([x + r / 2, r / 2]);
          f.r(x, 0, r, 1, c, 216, 165);
          f.g(x + r, 0, 0.035, 1, 0.34, 0, true);
          for (const y of [0.18, 0.62]) f.r(x - 0.008, y, r + 0.016, 0.02, '#5a564e', 224, 170);
        };
      if (k === 0 || k === 4 || k === 7) {
        win(0.27, 0.24, 0.46, 0.4, 3, 1, fr);
        if (R.b(0.5)) {
          for (let q = 0; q <= 7; q++) f.r(0.26 + (0.48 * q) / 7 - 0.004, 0.24, 0.008, 0.43, '#4a4741', 214, 170);
          for (let q = 0; q <= 3; q++) f.r(0.25, 0.27 + 0.12 * q, 0.5, 0.008, '#4a4741', 214, 170);
        }
      } else if (k === 1) {
        win(0.12, 0.26, 0.24, 0.34, 2, 1, fr);
        win(0.6, 0.22, 0.15, 0.15, 1, 1, fr);
        pipe(0.86, 0.03, '#7d7a72');
        f.r(0.68, 0.4, 0.19, 0.022, '#7d7a72', 212, 165);
      } else if (k === 2) {
        pipe(0.1, 0.034, '#6f6b63');
        pipe(0.17, 0.02, '#8a867c');
        f.r(0.1, 0.52, 0.24, 0.022, '#6f6b63', 212, 165);
        win(0.44, 0.25, 0.3, 0.36, 2, 1, fr);
      } else if (k === 3) {
        win(0.56, 0.2, 0.28, 0.26, 2, 1, fr);
        ac(f, 0.16, 0.3);
      } else if (k === 5) {
        /* stair landing: a tall slot of open concrete blocks */ f.r(0.36, 0.06, 0.28, 0.86, '#b8b1a2', 150, 205);
        for (let y = 0; y < 9; y++) for (let x = 0; x < 3; x++) f.r(0.375 + x * 0.088, 0.08 + y * 0.094, 0.072, 0.074, '#24221f', 58, 210);
        pipe(0.82, 0.03, '#77736a');
      } else {
        win(0.3, 0.22, 0.38, 0.4, 2, 2, fr);
        pipe(0.9, 0.026, '#77736a');
        if (R.b(0.6)) ac(f, 0.7, 0.44);
      }
    },
    taj(f, i, j) {
      f.r(0, 0, 1, 1, '#a99c8b', 128, 210);
      f.r(0, 0, 1, 0.04, '#efe6d4', 215, 190);
      f.g(0, 0.04, 1, 0.05, 0.4, 0);
      f.r(0, 0.5, 1, 0.012, '#8b7e6d', 95, 215);
      f.p(parch(0.14, 0.86, 0.86, 0.42, 0.1), '#f4ecdc', 190, 185);
      f.p(parch(0.19, 0.81, 0.86, 0.43, 0.15), GLASS, 48, 18, 255);
      for (const x of [0.385, 0.615]) f.r(x - 0.016, 0.2, 0.032, 0.66, '#f4ecdc', 170, 180);
      f.r(0.19, 0.4, 0.62, 0.025, '#f4ecdc', 165, 180);
      for (const m of [0.28, 0.5, 0.72])
        f.s(
          c => {
            c.arc(m, 0.4, 0.085, PI, 0);
          },
          0.016,
          '#f4ecdc',
          160,
          180,
        );
      f.g(0.19, 0.15, 0.62, 0.2, 0.45, 0);
      if (j % 2) {
        f.r(0.06, 0.72, 0.88, 0.035, '#f7f0e2', 235, 185);
        for (let k = 0; k < 11; k++) f.r(0.09 + k * 0.078, 0.755, 0.03, 0.15, '#efe6d6', 220, 185);
        f.r(0.06, 0.9, 0.88, 0.05, '#f7f0e2', 238, 185);
        f.g(0.06, 0.95, 0.88, 0.05, 0.5, 0.1);
      } else {
        f.r(0.1, 0.86, 0.8, 0.035, '#f4ecdc', 215, 185);
        f.g(0.1, 0.895, 0.8, 0.08, 0.35, 0);
      }
    },
    shop(f, i, j) {
      const k = i + j * 4,
        warm = R.b(0.55);
      f.r(0, 0, 1, 1, '#8d8271', 128, 205);
      f.r(0, 0, 1, 0.16, '#6b6155', 140, 200);
      const x0 = 0.05,
        w = 0.9,
        y0 = 0.17,
        h = 0.81;
      if (k % 5 === 4) {
        /* rolled shutter, painted */ const c = R.p(['#5d7f8e', '#7d8a5a', '#9a5b45', '#8b8f92', '#b08a3c']);
        f.r(x0, y0, w, h, c, 90, 110);
        for (let q = 0; q < 26; q++) {
          f.r(x0, y0 + (h * q) / 26, w, 0.009, 'rgba(0,0,0,.28)', 70, 110);
        }
        f.a.fillStyle = 'rgba(255,255,255,.8)';
        f.a.font = '700 .11px "Baloo 2"';
        f.a.textAlign = 'center';
        f.a.fillText(R.p(['NO PARKING', 'दुकान बंद', 'TO LET', 'CLOSED']), 0.5, 0.62);
        f.r(x0, 0.95, w, 0.03, '#3a3a3a', 120, 150);
        return;
      }
      /* open shop: glowing interior with stacked goods */
      const base = warm ? [255, 206, 138] : [214, 234, 240];
      f.r(x0, y0, w, h, `rgb(${base})`, 40, 150, 255);
      const gg = f.a.createLinearGradient(0, y0, 0, 1);
      gg.addColorStop(0, 'rgba(0,0,0,0)');
      gg.addColorStop(0.35, 'rgba(0,0,0,.12)');
      gg.addColorStop(1, 'rgba(0,0,0,.50)');
      f.a.fillStyle = gg;
      f.a.fillRect(x0, y0, w, h);
      GOODSBY[k](f, x0, y0, w, h, k);
      f.g(x0, y0, 0.1, h * 0.75, 0.55, 0, true);
      f.g(x0 + w - 0.1, y0, 0.1, h * 0.75, 0, 0.55, true);
      f.a.fillStyle = warm ? 'rgba(255,170,80,.16)' : 'rgba(170,215,235,.12)';
      f.a.fillRect(x0, y0, w, h);
      f.r(0, 0, 0.05, 1, '#968a78', 190, 200);
      f.r(0.95, 0, 0.05, 1, '#968a78', 190, 200);
      f.r(x0, 0.975, w, 0.025, '#5a5248', 190, 200);
    },
    ground(f, i, j) {
      if (typeof houseCell === 'function' && houseCell(f, i, j, { lites, louvre, drip, R })) return;
      const k = i + j * 4;
      f.r(0, 0, 1, 1, '#d8cfbf', 128, 205);
      f.r(0, 0.9, 1, 0.1, '#8f877a', 170, 205);
      f.r(0, 0, 1, 0.05, '#e9e1d1', 200, 200);
      f.g(0, 0.05, 1, 0.06, 0.35, 0);
      if (k % 4 === 0) {
        f.p(rarch(0.22, 0.78, 1, 0.42), '#efe7d7', 180, 190);
        f.p(rarch(0.28, 0.72, 1, 0.44), '#3a2c22', 50, 170);
        f.r(0.28, 0.52, 0.215, 0.48, '#5b3b24', 90, 150);
        f.r(0.505, 0.52, 0.215, 0.48, '#5b3b24', 90, 150);
        f.p(rarch(0.3, 0.7, 0.5, 0.44), GLASS, 45, 20, 255);
      } else if (k % 4 === 1) {
        f.r(0.14, 0.28, 0.72, 0.04, '#efe7d7', 215, 190);
        lites(f, 0.18, 0.33, 0.64, 0.38, 4, 1, '#5a5f60', 0.016);
        for (let q = 0; q <= 12; q++) f.r(0.18 + (0.64 * q) / 12 - 0.004, 0.33, 0.008, 0.38, '#383a3a', 190, 170);
        f.r(0.14, 0.71, 0.72, 0.03, '#efe7d7', 210, 190);
      } else if (k % 4 === 2) {
        f.r(0.08, 0.22, 0.84, 0.78, '#4a4f50', 80, 140);
        for (let q = 0; q < 15; q++) f.r(0.1 + q * 0.055, 0.24, 0.014, 0.76, '#2c3031', 130, 130);
        f.r(0.08, 0.55, 0.84, 0.03, '#2c3031', 140, 130);
        f.r(0.08, 0.22, 0.84, 0.03, '#2c3031', 140, 130);
        f.r(0.1, 0.26, 0.8, 0.26, 'rgba(255,190,110,.10)', null);
      } else {
        /* pasted posters, half torn, under a painted notice */
        f.a.save();
        f.a.fillStyle = 'rgba(120,34,26,.72)';
        f.a.font = '700 .062px "Khand"';
        f.a.textAlign = 'center';
        f.a.textBaseline = 'middle';
        f.a.fillText(['STICK NO BILLS', 'NO PARKING', 'TO LET', 'DO NOT SPIT'][(k >> 2) & 3], 0.5, 0.24);
        f.a.restore();
        for (let q = 0; q < 4; q++) {
          const x = 0.07 + q * 0.222 + R.r(-0.006, 0.006),
            y = 0.33 + R.r(-0.025, 0.025),
            a = 0.195,
            b = 0.285,
            P = R.p([
              ['#e8b23a', '#a3261c', '#1d1230'],
              ['#c8462e', '#f3e2bd', '#2a1410'],
              ['#2f7a8a', '#f0e6cf', '#0e2a38'],
              ['#e9e0ca', '#1f4a7a', '#a3281c'],
              ['#6a2f5a', '#f0b8c8', '#1c0c20'],
              ['#3f7a4a', '#f4e8b0', '#12301c'],
            ]);
          f.r(x, y, a, b, P[0], 134, 165);
          const t = R.i(0, 2);
          if (t === 0) {
            f.p(c => c.arc(x + a * 0.62, y + b * 0.34, a * 0.26, 0, TAU), P[1], null);
            f.p(
              c => {
                c.moveTo(x, y + b * 0.8);
                c.lineTo(x, y + b * 0.62);
                for (let i = 0; i <= 6; i++) c.lineTo(x + (a * i) / 6, y + b * (0.62 - ((i * 7 + q) % 3) * 0.07));
                c.lineTo(x + a, y + b * 0.8);
                c.closePath();
              },
              P[2],
              null,
            );
            f.r(x + a * 0.08, y + b * 0.83, a * 0.84, b * 0.075, P[1], null);
            f.r(x + a * 0.2, y + b * 0.925, a * 0.6, b * 0.028, P[1], null);
          } else if (t === 1) {
            f.r(x, y, a, b * 0.18, P[2], null);
            f.r(x + a * 0.1, y + b * 0.055, a * 0.8, b * 0.07, P[1], null);
            for (let i = 0; i < 7; i++) f.r(x + a * 0.1, y + b * (0.26 + i * 0.085), a * R.r(0.45, 0.8), b * 0.03, P[2], null);
            f.r(x + a * 0.1, y + b * 0.87, a * 0.5, b * 0.07, P[1], null);
          } else {
            f.p(
              c => {
                c.moveTo(x + a * 0.5, y + b * 0.12);
                c.quadraticCurveTo(x + a * 0.74, y + b * 0.14, x + a * 0.7, y + b * 0.36);
                c.quadraticCurveTo(x + a * 0.97, y + b * 0.5, x + a * 0.95, y + b * 0.74);
                c.lineTo(x + a * 0.05, y + b * 0.74);
                c.quadraticCurveTo(x + a * 0.03, y + b * 0.5, x + a * 0.3, y + b * 0.36);
                c.quadraticCurveTo(x + a * 0.26, y + b * 0.14, x + a * 0.5, y + b * 0.12);
              },
              P[2],
              null,
            );
            f.r(x + a * 0.06, y + b * 0.78, a * 0.88, b * 0.09, P[1], null);
            f.r(x + a * 0.16, y + b * 0.905, a * 0.68, b * 0.04, P[1], null);
          }
          f.g(x, y, a, b, 0.02, 0.28);
          if (R.b(0.55)) {
            const e = R.r(0.1, 0.3);
            f.p(
              c => {
                c.moveTo(x + a, y);
                c.lineTo(x + a, y + b * e * 1.8);
                c.lineTo(x + a * 0.86, y + b * e * 1.2);
                c.lineTo(x + a * 0.78, y + b * e * 0.7);
                c.lineTo(x + a * (1 - e * 1.7), y);
                c.closePath();
              },
              '#d8cfbf',
              128,
              205,
            );
          }
          f.s(c => c.rect(x, y, a, b), 0.003, 'rgba(0,0,0,.35)', null);
        }
      }
    },
    lobby(f, i, j) {
      /* foot of an office or a tower: granite, steel and glass */
      const k = i,
        gr = ['#8f8a84', '#75706b', '#a39a8c', '#6a6764'][j];
      f.r(0, 0, 1, 1, gr, 128, 95);
      for (let y = 0; y < 6; y++)
        for (let x = 0; x < 4; x++) {
          f.r(x / 4 + 0.004, y / 6 + 0.004, 0.242, 0.158, `rgba(${R.b() ? '255,255,255' : '0,0,0'},${R.r(0.01, 0.07)})`, 129, 80);
        }
      f.s(
        c => {
          for (let y = 1; y < 6; y++) {
            c.moveTo(0, y / 6);
            c.lineTo(1, y / 6);
          }
          for (let x = 0; x < 4; x++) {
            c.moveTo(x / 4, 0);
            c.lineTo(x / 4, 1);
          }
        },
        0.005,
        'rgba(0,0,0,.45)',
        112,
        190,
      );
      f.r(0, 0.0, 1, 0.085, '#c9c7c0', 190, 120);
      f.g(0, 0.085, 1, 0.07, 0.45, 0);
      f.r(0, 0.95, 1, 0.05, '#3d3a37', 160, 110);
      const st = '#b9bec2';
      if (k === 0) {
        /* entrance: glass doors between steel posts, light above */ f.r(0.06, 0.13, 0.88, 0.82, st, 118, 90);
        f.r(0.085, 0.155, 0.83, 0.15, GLASS, 72, 18, 255);
        for (const [x, w] of [
          [0.085, 0.185],
          [0.285, 0.205],
          [0.505, 0.205],
          [0.725, 0.19],
        ])
          f.r(x, 0.33, w, 0.615, GLASS, 62, 18, 255);
        f.r(0.468, 0.56, 0.012, 0.17, '#e4e6e8', 170, 60);
        f.r(0.514, 0.56, 0.012, 0.17, '#e4e6e8', 170, 60);
      } else if (k < 3) {
        f.r(0.05, 0.16, 0.9, 0.72, st, 118, 90);
        for (let q = 0; q < 3; q++) f.r(0.068 + q * 0.294, 0.178, 0.276, 0.684, GLASS, 62, 18, 255);
        f.r(0.05, 0.72, 0.9, 0.012, st, 110, 90);
        if (k === 2) {
          f.r(0.068, 0.178, 0.276, 0.684, 'rgba(210,215,218,.35)', null);
        }
      } else {
        /* service bay: louvres, shutter, a cash machine */ if (j % 2) {
          f.r(0.1, 0.2, 0.8, 0.75, '#8d9294', 96, 110);
          for (let q = 0; q < 24; q++) f.r(0.1, 0.205 + q * 0.031, 0.8, 0.01, '#6b7072', 80, 120);
        } else {
          f.r(0.16, 0.28, 0.68, 0.16, '#1f4f9a', 150, 120, 220);
          f.a.save();
          f.a.fillStyle = '#ffffff';
          f.a.font = '700 .13px "Khand"';
          f.a.textAlign = 'center';
          f.a.textBaseline = 'middle';
          f.a.fillText('ATM', 0.5, 0.365);
          f.a.restore();
          f.r(0.2, 0.46, 0.6, 0.49, GLASS, 70, 18, 255);
          f.r(0.2, 0.46, 0.6, 0.02, st, 118, 90);
          f.r(0.49, 0.46, 0.02, 0.49, st, 118, 90);
        }
      }
    },
    roof(f, i, j) {
      /* terrace: cement or white-washed tiles, cracks sealed with tar, tarpaulin weighed down for the rains */
      f.r(0, 0, 1, 1, ['#8b857b', '#938d82', '#7f7a72', '#9a948a'][(i + j * 3) & 3], 128, 215);
      for (let y = 0; y < 3; y++)
        for (let x = 0; x < 3; x++)
          f.r(x / 3 + 0.004, y / 3 + 0.004, 0.325, 0.325, `rgba(${R.b() ? '255,250,240' : '20,18,16'},${R.r(0.0, 0.1)})`, 128, 215);
      f.s(
        c => {
          for (let q = 0; q <= 3; q++) {
            c.moveTo(q / 3, 0);
            c.lineTo(q / 3, 1);
            c.moveTo(0, q / 3);
            c.lineTo(1, q / 3);
          }
        },
        0.007,
        'rgba(40,36,32,.55)',
        108,
        220,
      );
      for (let q = 0; q < 3; q++) {
        let x = R(),
          y = R();
        f.s(
          c => {
            c.moveTo(x, y);
            for (let k = 0; k < 6; k++) {
              x += R.r(-0.09, 0.12);
              y += R.r(-0.06, 0.12);
              c.lineTo(x, y);
            }
          },
          R.r(0.006, 0.016),
          'rgba(28,26,25,.6)',
          132,
          150,
        );
      }
      if ((i * 5 + j * 3) % 7 === 0) {
        const col = R.p(['#2c5f9c', '#2f6a94', '#27558a', '#c9c4b4']),
          x = R.r(0.1, 0.22),
          y = R.r(0.12, 0.24),
          w = R.r(0.5, 0.66),
          h = R.r(0.4, 0.55),
          J = () => R.r(-0.035, 0.035);
        f.p(
          c => {
            c.moveTo(x + J(), y + J());
            c.lineTo(x + w * 0.5, y + J());
            c.lineTo(x + w + J(), y + J());
            c.lineTo(x + w + J(), y + h * 0.55);
            c.lineTo(x + w + J(), y + h + J());
            c.lineTo(x + w * 0.45, y + h + J());
            c.lineTo(x + J(), y + h + J());
            c.closePath();
          },
          col,
          140,
          120,
        );
        for (let q = 0; q < 7; q++) {
          const a = x + R() * w * 0.8,
            b = y + R() * h * 0.7;
          f.p(
            c => {
              c.moveTo(a, b);
              c.lineTo(a + R.r(0.08, 0.22), b + R.r(-0.05, 0.12));
              c.lineTo(a + R.r(0.03, 0.1), b + R.r(0.08, 0.2));
              c.closePath();
            },
            R.b() ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.16)',
            null,
          );
        }
        for (const [a, b] of [
          [0, 0],
          [1, 0],
          [0, 1],
          [1, 1],
          [0.5, 0.5],
        ])
          f.r(x + a * w - 0.02, y + b * h - 0.012, 0.045, 0.026, '#a08a78', 170, 210);
      } else if (R.b(0.4)) {
        f.r(R.r(0.1, 0.6), R.r(0.1, 0.6), R.r(0.12, 0.3), R.r(0.12, 0.3), 'rgba(50,58,44,.28)', null);
      }
    },
    tile() {},
  };
  const alb = new Float32Array(S * S * 3),
    hg = new Float32Array(S * S),
    ro = new Float32Array(S * S),
    ex = new Float32Array(S * S),
    ao = new Float32Array(S * S);
  const wall = KITRAW; /* masonry comes from the kit so sandstone matches the modelled parts */
  for (const [name, L] of Object.entries(FL)) {
    const f = new FC(S);
    if (name !== 'tile')
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 4; i++) {
          f.note = {};
          f.cell(i, j);
          f.clip();
          DRAW[name](f, i, j);
          f.unclip();
          (CELLS[L] = CELLS[L] || [])[j * 4 + i] = f.note;
        }
    const a = f.a.getImageData(0, 0, S, S).data,
      h = f.h.getImageData(0, 0, S, S).data,
      off = L * S * S * 4;
    const stone = name === 'goth' || name === 'taj',
      KS = wall.S,
      kl = name === 'goth' ? K.sandstone : name === 'taj' ? K.basalt : name === 'tile' ? K.tile : -1;
    const grime = {
      deco: 0.5,
      deco2: 0.5,
      col: 0.75,
      goth: 0.7,
      chawl: 0.7,
      plain: 1,
      plain2: 1,
      office: 0.75,
      glass: 0.1,
      ware: 0.6,
      side: 1.25,
      taj: 0.4,
      shop: 0.25,
      ground: 0.8,
      roof: 1,
      tile: 0.2,
      lobby: 0.35,
    }[name];
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const i = y * S + x,
          m = h[i * 4 + 2];
        let r = a[i * 4],
          g = a[i * 4 + 1],
          b = a[i * 4 + 2],
          H = h[i * 4],
          Q = h[i * 4 + 1];
        if (kl >= 0 && (name === 'tile' || (m < 8 && H > 120 && H < 136))) {
          const sx = (((x * (name === 'tile' ? 2 : 2) * KS) / S) | 0) % KS,
            sy = KS - 1 - ((((y * 2 * KS) / S) | 0) % KS),
            q = (kl * KS * KS + sy * KS + sx) * 4,
            W = wall.raw;
          if (name === 'taj') {
            r = W[q] * 0.82;
            g = W[q + 1] * 0.86;
            b = W[q + 2] * 0.98;
          } else {
            r = W[q];
            g = W[q + 1];
            b = W[q + 2];
          }
          H += (W[q + 3] - 200) * 0.16;
          Q = 205;
        }
        const fy = ((y * 4) / S) % 1,
          dm = m > 100 ? 0.15 : 1,
          gk =
            1 -
            dm * grime * (0.1 * smooth(0.45, 0.95, st[i]) * (0.3 + 0.7 * fy) + 0.15 * smooth(0.5, 0.9, n1[i]) + 0.08 * n4[i]) -
            0.05 * n3[i] * dm;
        const gr = dm * grime * 0.14 * smooth(0.62, 0.9, n4[i]);
        alb[i * 3] = r * gk * (1 - gr * 0.5);
        alb[i * 3 + 1] = g * gk * (1 - gr * 0.35);
        alb[i * 3 + 2] = b * gk * (1 - gr * 0.6);
        hg[i] = H / 255 + (m > 100 ? 0 : n3[i] * 0.03);
        ro[i] = clamp(Q + (n1[i] - 0.5) * 26, 6, 255);
        ex[i] = 255;
        ao[i] = m;
      }
    /* albedo at full size, normal/roughness at half size */
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const i = y * S + x,
          k = off + (S - 1 - y) * S * 4 + x * 4;
        A[k] = clamp(alb[i * 3], 0, 255);
        A[k + 1] = clamp(alb[i * 3 + 1], 0, 255);
        A[k + 2] = clamp(alb[i * 3 + 2], 0, 255);
        A[k + 3] = ao[i];
      }
    const o2 = L * SN * SN * 4;
    for (let y = 0; y < SN; y++)
      for (let x = 0; x < SN; x++) {
        const i = y * 2 * S + x * 2,
          l = hg[y * 2 * S + ((x * 2 + S - 2) % S)],
          rr = hg[y * 2 * S + ((x * 2 + 2) % S)],
          u = hg[((y * 2 + S - 2) % S) * S + x * 2],
          d = hg[((y * 2 + 2) % S) * S + x * 2],
          nx = (l - rr) * 2.6,
          ny = (d - u) * 2.6,
          il = 1 / Math.sqrt(nx * nx + ny * ny + 1),
          k = o2 + (SN - 1 - y) * SN * 4 + x * 4;
        B[k] = 127.5 + 127.5 * nx * il;
        B[k + 1] = 127.5 + 127.5 * ny * il;
        B[k + 2] = ro[i];
        B[k + 3] = h[i * 4];
      }
  }
  const tex = (d, s, srgb) => {
    const t = new THREE.DataArrayTexture(d, s, s, N);
    t.format = THREE.RGBAFormat;
    t.type = THREE.UnsignedByteType;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 8;
    t.needsUpdate = true;
    return t;
  };
  return { a: tex(A, S, true), n: tex(B, SN, false), raw: A, S };
}
let KITRAW = null;
