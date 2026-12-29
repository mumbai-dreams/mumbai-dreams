/* ============================================================
   02b  GROUND FLOORS WITHOUT A SHOP, painted: the sheet "ground" of 02_facades has four kinds side by side (door, window, gate, bare wall) and room for four make-ups
        of each. Called from there for every cell; false = the old picture stays. The parts that stand out are built in 10ea_housefront.js, with the same measures
   ============================================================ */
/* measures shared with 10ea: share of the bay's width and of the storey's height, from the left and from the TOP */
const HCELL = {
  flat: { x0: 0.23, x1: 0.7, y0: 0.235 },
  office: { x0: 0.22, x1: 0.72, y0: 0.21 },
  stair: { x0: 0.25, x1: 0.75, y0: 0.22 },
  shut: { x0: 0.16, x1: 0.84, y0: 0.3, y1: 0.74 },
  pane: { x0: 0.09, x1: 0.91, y0: 0.25, y1: 0.74 },
  jaali: { x0: 0.13, x1: 0.87, y0: 0.3, y1: 0.72 },
  godown: { x0: 0.06, x1: 0.94, y0: 0.17 },
  park: { x0: 0.05, x1: 0.95, y0: 0.14 },
  gate: { x0: 0.13, x1: 0.87, y0: 0.42 },
};
function houseCell(f, i, j, T) {
  const { lites, louvre, drip, R } = T,
    a = f.a;
  if (!j || (i === 3 && j === 1)) return false;
  const wall = (dado, line) => {
    f.r(0, 0, 1, 1, '#d8cfbf', 128, 205);
    for (let q = 0; q < 9; q++) {
      const x = R.r(0, 0.9),
        y = R.r(0.1, 0.8);
      f.r(x, y, R.r(0.05, 0.22), R.r(0.03, 0.12), `rgba(${R.b() ? '255,250,238' : '60,52,42'},${R.r(0.03, 0.09)})`, null);
    }
    f.r(0, 0, 1, 0.05, '#e9e1d1', 200, 200);
    f.g(0, 0.05, 1, 0.06, 0.35, 0);
    if (dado) {
      /* oil paint to shoulder height, a line above it */ f.r(0, 0.6, 1, 0.4, dado, 129, 120);
      f.r(0, 0.592, 1, 0.012, line || '#5a4a3a', 130, 140);
      drip(f, 0, 1, 0.6, 0.5, 7);
    }
    f.r(0, 0.925, 1, 0.075, '#8f877a', 165, 210);
    f.g(0, 0.86, 1, 0.07, 0, 0.28);
  };
  const text = (s, x, y, h, w, col, font = 'Khand', wt = 700) => {
    a.save();
    a.fillStyle = col;
    a.font = `${wt} ${h}px "${font}"`;
    a.textAlign = 'center';
    a.textBaseline = 'middle';
    a.fillText(s, x, y, w);
    a.restore();
  };
  /* a room behind an opening, falling away into the dark */
  const deep = (x0, y0, x1, top, mid, floor, k = 0.3) => {
    const w = x1 - x0,
      ix = w * k * 0.5,
      iy = (1 - y0) * k,
      a0 = x0 + ix,
      a1 = x1 - ix,
      b0 = y0 + iy * 0.45,
      b1 = 1 - iy * 0.62;
    f.r(x0, y0, w, 1 - y0, mid, 30, 200, 60);
    f.p(
      c => {
        c.moveTo(x0, y0);
        c.lineTo(x1, y0);
        c.lineTo(a1, b0);
        c.lineTo(a0, b0);
        c.closePath();
      },
      top,
      30,
      200,
      60,
    );
    f.p(
      c => {
        c.moveTo(x0, 1);
        c.lineTo(x1, 1);
        c.lineTo(a1, b1);
        c.lineTo(a0, b1);
        c.closePath();
      },
      floor,
      30,
      160,
      60,
    );
    f.p(
      c => {
        c.moveTo(x0, y0);
        c.lineTo(a0, b0);
        c.lineTo(a0, b1);
        c.lineTo(x0, 1);
        c.closePath();
      },
      'rgba(0,0,0,.30)',
      null,
    );
    f.p(
      c => {
        c.moveTo(x1, y0);
        c.lineTo(a1, b0);
        c.lineTo(a1, b1);
        c.lineTo(x1, 1);
        c.closePath();
      },
      'rgba(0,0,0,.12)',
      null,
    );
    return [a0, b0, a1, b1];
  };
  if (i === 0) {
    if (j === 1) {
      /* flats: a hall with letter boxes, one leaf of the gate open */ const q = HCELL.flat;
      wall();
      f.r(q.x0 - 0.05, q.y0 - 0.045, q.x1 - q.x0 + 0.1, 1 - q.y0 + 0.045, '#c9bba2', 190, 120);
      const [u0, v0, u1, v1] = deep(q.x0, q.y0, q.x1, '#8f8a7c', '#c9c0a6', '#7d766a');
      f.r(u0, v0, u1 - u0, v1 - v0, '#a99f86', 28, 200, 60);
      /* stairs at the back */ for (let s = 0; s < 7; s++) {
        const y = v1 - 0.028 * (s + 1);
        f.r(lerp(u0, u1, 0.34) + s * 0.004, y, (u1 - u0) * 0.62 - s * 0.008, 0.028, s & 1 ? '#8d8472' : '#a59b86', null);
        f.r(lerp(u0, u1, 0.34) + s * 0.004, y, (u1 - u0) * 0.62 - s * 0.008, 0.005, '#d8d0ba', null);
      }
      f.r(lerp(u0, u1, 0.1), v0 + 0.035, (u1 - u0) * 0.34, 0.012, '#f6f2d8', 30, 80, 255);
      f.g(u0, v0 + 0.045, u1 - u0, 0.1, 0.22, 0, false, '255,250,220');
      /* the leaf that is shut: flat bars */ for (let s = 0; s < 7; s++)
        f.r(q.x0 + 0.012 + s * 0.034, q.y0 + 0.1, 0.01, 1 - q.y0 - 0.1, '#2e4a40', 120, 120);
      for (const y of [0.11, 0.36, 0.62]) f.r(q.x0, q.y0 + y, 0.235, 0.014, '#2e4a40', 125, 120);
      f.r(q.x0, q.y0 + 0.085, q.x1 - q.x0, 0.016, '#d8d0bc', 150, 150);
      for (let s = 0; s < 14; s++)
        f.s(
          c => {
            c.moveTo(q.x0 + 0.01 + s * 0.034, q.y0 + 0.082);
            c.lineTo(q.x0 + 0.027 + s * 0.034, q.y0 + 0.012);
          },
          0.006,
          '#2e4a40',
          90,
          120,
        );
      f.g(q.x0, q.y0, q.x1 - q.x0, 0.14, 0.45, 0);
      f.r(0.77, 0.42, 0.17, 0.19, 'rgba(40,34,26,.22)', null);
    } else if (j === 2) {
      /* an office: teak, frosted glass, brass plates beside the door */ const q = HCELL.office,
        w = q.x1 - q.x0;
      wall();
      f.r(q.x0 - 0.06, q.y0 - 0.05, w + 0.12, 1 - q.y0 + 0.05, '#9b948a', 175, 90);
      f.r(q.x0, q.y0, w, 1 - q.y0, '#4c2f1c', 70, 110);
      f.r(q.x0 + 0.02, q.y0 + 0.02, w - 0.04, 0.135, '#c9d2cf', 62, 40, 190);
      f.r(q.x0 + w / 2 - 0.006, q.y0 + 0.02, 0.012, 0.135, '#4c2f1c', 80, 110);
      for (const s of [0, 1]) {
        const x = q.x0 + 0.015 + (s * w) / 2,
          ww = w / 2 - 0.03;
        f.r(x, q.y0 + 0.175, ww, 1 - q.y0 - 0.175, '#6a4226', 84, 100);
        f.r(x + 0.03, q.y0 + 0.21, ww - 0.06, 0.3, '#cfd8d4', 66, 45, 170);
        f.g(x + 0.03, q.y0 + 0.21, ww - 0.06, 0.3, 0.02, 0.16);
        f.r(x + 0.03, q.y0 + 0.55, ww - 0.06, 0.16, '#5a371f', 76, 110);
        f.r(x + 0.038, q.y0 + 0.558, ww - 0.076, 0.144, '#744a2b', 88, 100);
        f.g(x, q.y0 + 0.175, ww, 0.5, 0.0, 0.12);
      }
      for (const s of [-1, 1]) f.r(q.x0 + w / 2 + s * 0.024 - 0.005, q.y0 + 0.4, 0.01, 0.13, '#c9a24a', 130, 60);
      f.r(q.x0, 0.945, w, 0.055, '#b08a3c', 90, 70);
      f.g(q.x0, q.y0, w, 0.1, 0.4, 0);
    } else {
      /* a chawl: an open mouth, wooden stairs, meters on the wall */ const q = HCELL.stair,
        w = q.x1 - q.x0;
      wall('#7d93a0', '#3f4f58');
      f.r(q.x0 - 0.035, q.y0 - 0.035, w + 0.07, 1 - q.y0 + 0.035, '#6b4a30', 170, 150);
      const [u0, v0, u1, v1] = deep(q.x0, q.y0, q.x1, '#54483a', '#8da0a8', '#5f574c', 0.26);
      f.r(u0, v0, u1 - u0, v1 - v0, '#6f7f86', 28, 200, 50);
      for (let s = 0; s < 10; s++) {
        const y = v1 - 0.036 * (s + 1),
          x = u0 + s * 0.012;
        if (y < v0) break;
        f.r(x, y, (u1 - u0) * 0.74 - s * 0.01, 0.036, s & 1 ? '#4a3320' : '#5b4029', null);
        f.r(x, y, (u1 - u0) * 0.74 - s * 0.01, 0.006, '#8a6540', null);
      }
      f.s(
        c => {
          c.moveTo(lerp(u0, u1, 0.8), v1);
          c.lineTo(lerp(u0, u1, 0.8) + 0.02, v0 + 0.16);
        },
        0.01,
        '#7a5432',
        null,
      );
      f.p(c => c.arc(lerp(u0, u1, 0.5), v0 + 0.05, 0.012, 0, TAU), '#ffe9a8', 30, 80, 255);
      f.g(q.x0, q.y0, w, 0.16, 0.5, 0);
      f.r(0.8, 0.36, 0.15, 0.15, 'rgba(40,34,26,.25)', null);
    }
  } else if (i === 1) {
    if (j === 1) {
      /* wooden shutters, half open, a curtain behind */ const q = HCELL.shut,
        w = q.x1 - q.x0,
        h = q.y1 - q.y0,
        c = R.p(['#4f7a6a', '#5c7f9a', '#7a5a3c']);
      wall();
      f.r(q.x0 - 0.03, q.y0 - 0.13, w + 0.06, 0.11, '#c9bba2', 170, 180);
      for (let s = 0; s < 3; s++)
        f.r(q.x0 + 0.02 + (s * w) / 3, q.y0 - 0.115, w / 3 - 0.04, 0.08, ['#8a3a30', '#3a6a52', '#b9852c'][s], 60, 40, 150);
      f.r(q.x0, q.y0, w, h, '#14110e', 40, 200, 40);
      const cx = q.x0 + w * 0.24,
        cw = w * 0.52;
      f.r(cx, q.y0 + 0.01, cw, h * 0.62, '#c9a679', 45, 215, 40);
      for (let s = 0; s < 6; s++) f.g(cx + (cw * s) / 6, q.y0 + 0.01, cw / 6, h * 0.62, 0.0, 0.3, true);
      f.s(
        p => {
          p.moveTo(cx, q.y0 + 0.012);
          p.lineTo(cx + cw, q.y0 + 0.012);
        },
        0.006,
        '#8a7a5a',
        null,
      );
      louvre(f, q.x0, q.y0, w * 0.24, h, c);
      louvre(f, q.x1 - w * 0.24, q.y0, w * 0.24, h, c);
      f.r(q.x0 - 0.04, q.y1, w + 0.08, 0.032, '#e6dcc8', 200, 185);
      f.g(q.x0, q.y1 + 0.032, w, 0.07, 0.3, 0);
      f.g(q.x0, q.y0, w, 0.08, 0.5, 0);
      drip(f, q.x0 - 0.04, w + 0.08, q.y1 + 0.03, 0.8);
    } else if (j === 2) {
      /* office panes, frosted to above eye level */ const q = HCELL.pane,
        w = q.x1 - q.x0,
        h = q.y1 - q.y0;
      wall();
      f.r(q.x0 - 0.02, q.y0 - 0.03, w + 0.04, h + 0.06, '#7f7a72', 180, 110);
      f.r(q.x0, q.y0, w, h, GLASS, 70, 18, 255);
      f.r(q.x0, q.y0 + h * 0.2, w, h * 0.8, '#c4cfcc', 72, 60, 120);
      for (let s = 0; s < 9; s++) f.r(q.x0, q.y0 + 0.008 + s * h * 0.022, w, h * 0.01, '#d8d4c4', 74, 160, 60);
      for (let s = 0; s < 4; s++) f.g(q.x0 + (w * s) / 4, q.y0 + h * 0.2, w / 4, h * 0.8, 0.02, 0.13, s & 1);
      for (let s = 0; s <= 4; s++) f.r(q.x0 + (w * s) / 4 - 0.009, q.y0, 0.018, h, '#5b5148', 120, 110);
      for (const y of [0, 0.2, 1]) f.r(q.x0, q.y0 + h * y - 0.008, w, 0.016, '#5b5148', 122, 110);
      f.g(q.x0, q.y0, w, 0.07, 0.42, 0);
      f.r(q.x0 - 0.03, q.y1 + 0.03, w + 0.06, 0.022, '#b9b0a2', 195, 170);
    } else {
      /* a lattice of concrete that lets the air in */ const q = HCELL.jaali,
        w = q.x1 - q.x0,
        h = q.y1 - q.y0;
      wall();
      f.r(q.x0 - 0.03, q.y0 - 0.03, w + 0.06, h + 0.06, '#cdbfa8', 170, 190);
      f.r(q.x0, q.y0, w, h, '#1c1814', 40, 210, 30);
      const nx = 9,
        ny = 5,
        cw = w / nx,
        ch = h / ny;
      for (let y = 0; y < ny; y++)
        for (let x = 0; x < nx; x++) {
          const X = q.x0 + x * cw,
            Y = q.y0 + y * ch;
          f.s(
            p => {
              p.moveTo(X, Y + ch / 2);
              p.lineTo(X + cw / 2, Y);
              p.lineTo(X + cw, Y + ch / 2);
              p.lineTo(X + cw / 2, Y + ch);
              p.closePath();
            },
            0.013,
            '#d9cdb8',
            135,
            200,
          );
        }
      for (let x = 0; x <= nx; x += 3) f.r(q.x0 + x * cw - 0.008, q.y0, 0.016, h, '#d9cdb8', 140, 200);
      f.r(q.x0, q.y0 + h / 2 - 0.007, w, 0.014, '#d9cdb8', 140, 200);
      f.g(q.x0, q.y0, w, 0.06, 0.45, 0);
      drip(f, q.x0, w, q.y1 + 0.03, 0.9);
    }
  } else if (i === 2) {
    if (j === 1) {
      /* a godown: roller shutter with a wicket in it */ const q = HCELL.godown,
        w = q.x1 - q.x0;
      wall('#8c8578', '#5c564c');
      f.r(q.x0 - 0.03, q.y0 - 0.05, w + 0.06, 1 - q.y0 + 0.05, '#6d675e', 165, 170);
      f.r(q.x0, q.y0, w, 0.06, '#4c524f', 185, 130);
      f.r(q.x0, q.y0 + 0.06, w, 1 - q.y0 - 0.06, '#77817c', 92, 120);
      for (let s = 0; s < 27; s++) {
        const y = q.y0 + 0.065 + s * 0.0285;
        f.r(q.x0, y, w, 0.009, '#56605b', 74, 130);
        f.r(q.x0, y + 0.012, w, 0.006, '#929c96', 104, 110);
      }
      text('GODOWN', 0.5, 0.42, 0.095, 0.6, 'rgba(238,232,214,.88)');
      text('गोदाम', 0.5, 0.53, 0.075, 0.5, 'rgba(238,232,214,.80)', 'Baloo 2');
      text('NO SMOKING', 0.5, 0.615, 0.042, 0.5, 'rgba(178,44,30,.80)');
      f.s(c => c.rect(0.6, 0.665, 0.2, 0.335), 0.008, '#39413d', 80, 130);
      f.r(0.765, 0.82, 0.018, 0.03, '#b9a25a', 130, 80);
      for (let s = 0; s < 6; s++)
        f.r(q.x0 + R.r(0, w - 0.1), R.r(0.35, 0.95), R.r(0.02, 0.1), R.r(0.006, 0.03), `rgba(112,62,30,${R.r(0.12, 0.34)})`, null);
      f.g(q.x0, q.y0 + 0.06, w, 0.08, 0.45, 0);
      f.r(q.x0, 0.975, w, 0.025, '#3b3f3d', 120, 130);
    } else if (j === 2) {
      /* pillars, and under the house the scooters of the people who live there */ const q = HCELL.park,
        w = q.x1 - q.x0;
      wall();
      const [u0, v0, u1, v1] = deep(q.x0, q.y0, q.x1, '#5a564e', '#6b675e', '#4d4a45', 0.34);
      f.r(u0, v0, u1 - u0, v1 - v0, '#3a3833', 26, 210, 30);
      f.r(lerp(u0, u1, 0.3), v0 + 0.03, (u1 - u0) * 0.22, 0.01, '#f4f3e4', 30, 80, 255);
      f.g(u0, v0 + 0.04, u1 - u0, 0.13, 0.2, 0, false, '240,244,232');
      for (const x of [0.36, 0.63]) {
        f.r(x, v0 - 0.02, 0.045, v1 - v0 + 0.05, '#7d786c', 40, 200, 40);
        f.r(x, v1 - 0.13, 0.045, 0.15, '#c2a02c', 42, 190, 40);
        f.r(x, v1 - 0.1, 0.045, 0.025, '#26231e', null);
        f.r(x, v1 - 0.05, 0.045, 0.025, '#26231e', null);
      }
      for (let s = 0; s < 6; s++) {
        const x = u0 + 0.02 + (s * (u1 - u0 - 0.04)) / 6,
          y = v1 + 0.015,
          c = ['#7a2a24', '#2f4f6a', '#8a8d8c', '#2b2c2e', '#4a6a52', '#a07a2c'][s];
        f.p(p => p.arc(x + 0.012, y - 0.012, 0.013, 0, TAU), '#141414', null);
        f.p(p => p.arc(x + 0.066, y - 0.012, 0.013, 0, TAU), '#141414', null);
        f.p(
          p => {
            p.moveTo(x + 0.002, y - 0.022);
            p.quadraticCurveTo(x + 0.02, y - 0.052, x + 0.046, y - 0.047);
            p.lineTo(x + 0.06, y - 0.08);
            p.lineTo(x + 0.07, y - 0.078);
            p.lineTo(x + 0.076, y - 0.018);
            p.lineTo(x + 0.034, y - 0.012);
            p.closePath();
          },
          c,
          null,
        );
        f.r(x + 0.004, y - 0.056, 0.038, 0.009, '#1b1917', null);
      }
      for (const x of [q.x0 - 0.05, q.x1 - 0.045]) {
        f.r(x, q.y0 - 0.02, 0.095, 1 - q.y0 + 0.02, '#cfc5b2', 175, 200);
        for (let s = 0; s < 4; s++) f.r(x, 0.74 + s * 0.06, 0.095, 0.03, s & 1 ? '#c9a83a' : '#2a2722', 177, 190);
      }
      f.g(q.x0, q.y0, w, 0.12, 0.5, 0);
    } else {
      /* the wall of a compound: a gate, green behind it, the house further back */ const q = HCELL.gate,
        w = q.x1 - q.x0;
      f.r(0, 0, 1, 1, '#d8cfbf', 60, 205);
      f.r(0, 0, 1, 0.05, '#e9e1d1', 190, 200);
      f.r(0, 0.05, 1, 0.4, '#b3aa98', 56, 210);
      f.g(0, 0.05, 1, 0.38, 0.55, 0.05);
      for (const x of [0.12, 0.55]) {
        f.r(x, 0.13, 0.3, 0.22, '#3d3a34', 48, 60, 90);
        for (let s = 0; s < 4; s++) f.r(x + s * 0.1, 0.13, 0.008, 0.22, '#cbbfa8', 60, 160);
      }
      /* leaves */ for (let s = 0; s < 70; s++) {
        const x = R.r(0, 1),
          y = 0.44 + R.r(-0.1, 0.06) + Math.abs(x - 0.5) * 0.05,
          r = R.r(0.018, 0.046);
        f.p(c => c.arc(x, y, r, 0, TAU), R.p(['#4b6b34', '#5d7f3c', '#3b5a2c', '#6f8f48']), 60 + R() * 30, 220);
      }
      f.r(0, 0.5, 1, 0.5, '#c9bda6', 128, 205);
      f.r(0, 0.485, 1, 0.03, '#e2d8c4', 160, 190);
      f.r(0, 0.925, 1, 0.075, '#8f877a', 165, 210);
      f.r(q.x0, q.y0 + 0.06, w, 0.94 - q.y0, '#33322c', 40, 210, 20);
      f.p(
        c => {
          c.moveTo(q.x0 + 0.06, 0.62);
          c.lineTo(q.x1 - 0.06, 0.62);
          c.lineTo(q.x1, 1);
          c.lineTo(q.x0, 1);
          c.closePath();
        },
        '#8d8576',
        42,
        200,
        20,
      );
      for (let s = 0; s < 26; s++)
        f.p(c => c.arc(q.x0 + R.r(0, w), 0.57 + R.r(-0.05, 0.05), R.r(0.014, 0.034), 0, TAU), R.p(['#3f5c2c', '#54753a', '#2f4a24']), null);
      for (let s = 0; s < 19; s++) f.r(q.x0 + 0.006 + (s * w) / 19, q.y0 + 0.06, 0.01, 0.94 - q.y0, '#26352f', 112, 120);
      for (const y of [0.1, 0.33, 0.54]) f.r(q.x0, q.y0 + y, w, 0.014, '#26352f', 116, 120);
      f.r(q.x0 + w / 2 - 0.008, q.y0 + 0.05, 0.016, 0.95 - q.y0, '#1b2622', 120, 120);
      for (const x of [q.x0 - 0.1, q.x1]) {
        f.r(x, q.y0 - 0.02, 0.1, 1 - q.y0 + 0.02, '#d8ccb4', 190, 195);
        f.r(x - 0.008, q.y0 - 0.045, 0.116, 0.03, '#efe6d2', 215, 185);
        f.r(x + 0.02, 0.6, 0.06, 0.045, '#23303a', 195, 80);
      }
    }
  } else if (j === 2) {
    /* oil paint to the shoulder, pipes, a tap */ wall(R.p(['#7a4a40', '#6f8791', '#8a7a58']), '#4a3a30');
    for (const x of [0.13, 0.8]) {
      f.r(x, 0.04, 0.024, 0.9, '#7b776e', 165, 150);
      for (const y of [0.2, 0.5, 0.8]) f.r(x - 0.006, y, 0.036, 0.018, '#55514a', 175, 150);
      f.g(x + 0.024, 0.04, 0.02, 0.9, 0.3, 0, true);
    }
    f.r(0.36, 0.3, 0.26, 0.17, '#8e948f', 150, 120);
    f.s(c => c.rect(0.36, 0.3, 0.26, 0.17), 0.006, '#5d635e', 155, 120);
    for (let s = 0; s < 3; s++) f.p(c => c.arc(0.41 + s * 0.08, 0.37, 0.026, 0, TAU), '#2b2d2c', 158, 40, 90);
    f.r(0.38, 0.425, 0.22, 0.012, '#b32c1e', null);
    text('सूचना', 0.5, 0.53, 0.04, 0.3, 'rgba(120,34,26,.75)', 'Baloo 2');
    for (let s = 0; s < 5; s++) f.r(R.r(0.2, 0.75), R.r(0.64, 0.88), R.r(0.02, 0.06), R.r(0.01, 0.03), 'rgba(216,207,191,.55)', 126, 205);
  } else {
    /* old plaster, patched; ventilators under the ceiling */ wall();
    for (const x of [0.16, 0.43, 0.7]) {
      f.r(x - 0.012, 0.148, 0.164, 0.144, '#cdbfa8', 165, 190);
      f.r(x, 0.16, 0.14, 0.12, '#171410', 40, 210, 30);
      for (let s = 0; s < 4; s++) f.r(x, 0.172 + s * 0.028, 0.14, 0.012, '#b9ab94', 120, 200);
    }
    f.p(
      c => {
        c.moveTo(0.1, 0.56);
        c.lineTo(0.24, 0.5);
        c.lineTo(0.33, 0.58);
        c.lineTo(0.3, 0.74);
        c.lineTo(0.14, 0.77);
        c.closePath();
      },
      '#a89c88',
      118,
      220,
    );
    f.p(
      c => {
        c.moveTo(0.13, 0.6);
        c.lineTo(0.22, 0.56);
        c.lineTo(0.27, 0.63);
        c.lineTo(0.17, 0.7);
        c.closePath();
      },
      '#9a6a4c',
      108,
      225,
    );
    for (let s = 0; s < 3; s++) f.r(0.15 + s * 0.035, 0.612 + s * 0.022, 0.05, 0.003, '#c9b8a0', null);
    f.r(0.6, 0.52, 0.28, 0.24, '#e6ddc8', 131, 190);
    f.s(c => c.rect(0.6, 0.52, 0.28, 0.24), 0.006, 'rgba(120,34,26,.8)', null);
    text('थुंकू नये', 0.74, 0.6, 0.062, 0.24, 'rgba(120,34,26,.9)', 'Baloo 2');
    text('DO NOT SPIT', 0.74, 0.69, 0.046, 0.24, 'rgba(120,34,26,.9)');
    drip(f, 0.1, 0.8, 0.3, 0.9, 8);
  }
  return true;
}
