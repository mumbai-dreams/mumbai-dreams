/* ============================================================
   19g  THINGS THAT FLY: the Chimni gulel, sky arrows, tadtad strings, fog pots and Holi colours.
        Aiming over the shoulder, ammunition, what a hit does to people, vehicles, windows and bottles,
        and the boxes lying about the city that refill it all. There are no firearms in this game, on purpose.
        Everything lives in one closure, so only the names handed out below are taken in the shared script
   ============================================================ */
const {
  ARMS,
  WPN,
  AIM,
  HUES,
  ZAP,
  RAY,
  WFX,
  PANE,
  fxCols,
  castRay,
  clearSight,
  inSmoke,
  roofTop,
  fxSparks,
  fxPuffs,
  fxFlash,
  fxBit,
  fxDecal,
  armShot,
  armLob,
  armBoom,
  armStartle,
  armAlarm,
  armSting,
  armPing,
  armHoli,
  armDye,
  armGear,
  armAxes,
  armSay,
  giveArm,
  takeArm,
  loseArm,
  armsOff,
  armsKeep,
  aimLesson,
  armNow,
  slotOf,
  emptyArm,
  tossOut,
  canAim,
  aimTo,
  rollHand,
  closeHand,
  gripAt,
  bestTarget,
} = (() => {
  /* invented festival toys, not models of anything real: slot = place on the wheel, cd = seconds between shots, lob = thrown in an arc. All numbers are for the game only */
  const ARMS = {
    gulel: { slot: 3, n: 'Chimni gulel', dev: 'चिमणी गुलेल', unit: 'steel balls', max: 150, cd: 0.4 },
    rocket: { slot: 4, n: 'Sky arrow', dev: 'आकाश तीर', unit: 'arrows', max: 30, cd: 1.1 },
    ladi: { slot: 5, n: 'Tadtad string', dev: 'तडतड माळ', unit: 'strings', max: 20, cd: 0.5, lob: 1 },
    sutli: { slot: 6, n: 'Dhoom ball', dev: 'धूम गोळा', unit: 'balls', max: 15, cd: 0.6, lob: 1 },
    dhuaan: { slot: 7, n: 'Fog pot', dev: 'धुकं हंडी', unit: 'pots', max: 10, cd: 0.6, lob: 1 },
    balloon: { slot: 8, n: 'Water balloon', dev: 'पाण्याचा फुगा', unit: 'balloons', max: 40, cd: 0.35, lob: 1 },
    gulal: { slot: 8, n: 'Rang powder', dev: 'रंग', unit: 'handfuls', max: 30, cd: 0.35, lob: 1 },
  };
  /* what is left over from Diwali and Holi in the boot of the taxi: enough to try everything on the first evening */
  /* 1 = full flashes, 0 = none; also follows the system's reduced-motion wish */ CONFIG.flashes = CONFIG.flashes || {
    value: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.25 : 1,
    min: 0,
    max: 1,
    step: 0.05,
  };
  const WPN = {
    cur: null,
    last: null,
    ammo: { gulel: 40, rocket: 3, ladi: 3, sutli: 1, dhuaan: 2, balloon: 6, gulal: 4 },
    shots: [],
    hold: [],
    hand: null,
    handT: -9,
    hue: 0,
    decal: [],
    smoke: [],
    alarms: new Set(),
    stained: new Set(),
    quiet: 0,
  };
  const AIM = {
    want: false,
    on: false,
    k: 0,
    z: 0,
    draw: 0,
    cool: 0,
    cd: 1,
    fire: 0,
    hip: 0,
    pt: [0, 0, 0],
    hit: null,
    hitN: [0, 1, 0],
    ref: null,
    lock: null,
    lockT: 0,
    arc: [],
    land: null,
    mark: 0,
    dir: [0, 0, 1],
    since: 9,
  };
  /* on the ground: beaten ('down') or only knocked over ('floor', 15f) */ const lying = p => p.st === 'down' || p.st === 'floor';
  const HUES = [srgb('#e01e74'), srgb('#f2b90c'), srgb('#1f9e48'), srgb('#2b63d6')];

  /* ---------- models: h_ things are held or flying, w_ things are the boxes to pick up. Same store as 19c ---------- */
  {
    const G = ITEMGEO,
      part = (g, k, x, y, z, yaw = 0, rx = 0, rz = 0) => {
        g.push();
        g.mtx(new M4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, yaw, rz, 'YXZ')), new V3(1, 1, 1)));
        G[k](g);
        g.pop();
      };
    /* an offset that also works inside a rotated part */ const loc = (g, x, y, z, yaw = 0) => {
        g.push();
        if (g.m) g.mtx(g.m.clone().multiply(new M4().makeRotationY(yaw).setPosition(x, y, z)));
        else g.sub(x, y, z, yaw);
      },
      spun = (g, m) => {
        g.push();
        g.mtx(g.m ? g.m.clone().multiply(m) : m);
      };
    const orb = (g, r, seg = 12, sq = 1) =>
      g.lathe(
        0,
        0,
        [
          [0.001, -r * sq],
          [r * 0.5, -r * 0.866 * sq],
          [r * 0.866, -r * 0.5 * sq],
          [r, 0],
          [r * 0.866, r * 0.5 * sq],
          [r * 0.5, r * 0.866 * sq],
          [0.001, r * sq],
        ],
        seg,
      );
    const wind = (g, x, R, d, y0, y1, n) => {
      const h = (y1 - y0) / n;
      for (let i = 0; i < n; i++)
        g.lathe(
          x,
          0,
          [
            [R, y0 + h * i],
            [R + d, y0 + h * (i + 0.5)],
            [R, y0 + h * (i + 1)],
          ],
          9,
        );
    };
    G.h_gulel = g => {
      g.mat(K.wood, 0xffdcae, 0.5);
      g.tube(
        [
          [0, -0.085, 0],
          [0.002, -0.03, 0.002],
          [0, 0.026, 0],
        ],
        0.0128,
        10,
        0.012,
      );
      g.disc(0, -0.085, 0, 0.0128, 10, -1);
      for (const s of [-1, 1]) {
        g.tube(
          [
            [0, 0.014, 0],
            [s * 0.015, 0.038, 0],
            [s * 0.033, 0.068, 0],
            [s * 0.041, 0.108, 0],
            [s * 0.0425, 0.124, 0],
          ],
          0.0112,
          9,
          0.008,
        );
        loc(g, s * 0.0425, 0.124, 0);
        g.disc(0, 0, 0, 0.008, 8);
        g.pop();
      }
      g.mat(K.plain, 0xa88652, 0.95);
      wind(g, 0, 0.0126, 0.0022, -0.076, -0.012, 12);
      g.mat(K.plain, 0x2b1a14, 0.8);
      for (const s of [-1, 1]) wind(g, s * 0.0415, 0.0084, 0.0018, 0.098, 0.114, 4);
    };
    G.h_band = g => {
      g.mat(K.plain, 0xb98a5c, 0.55);
      g.tube(
        [
          [0, 0, 0],
          [0, 1, 0],
        ],
        0.003,
        6,
      );
    };
    G.h_pouch = g => {
      g.mat(K.plain, 0x5f3a22, 0.75);
      g.box(-0.02, -0.012, -0.003, 0.02, 0.012, 0.003);
    };
    G.h_ball = g => {
      g.mat(K.metal, 0xdfe3e6, 0.16, 0.95);
      orb(g, 0.0088, 10);
    };
    G.h_rocket = g => {
      g.mat(K.wood, 0xd9b679, 0.7);
      g.tube(
        [
          [0.0165, -0.44, 0],
          [0.0165, 0.03, 0],
        ],
        0.003,
        5,
      );
      g.mat(K.plain, 0xb81f1a, 0.5);
      g.lathe(
        0,
        0,
        [
          [0.001, -0.058],
          [0.0145, -0.058],
          [0.0145, 0.058],
        ],
        12,
      );
      g.mat(K.plain, 0xe6b23a, 0.35, 0.3);
      for (const y of [-0.05, -0.006, 0.04])
        g.lathe(
          0,
          0,
          [
            [0.015, y],
            [0.015, y + 0.01],
          ],
          12,
        );
      g.mat(K.plain, 0x1f4f8f, 0.5);
      g.lathe(
        0,
        0,
        [
          [0.0148, 0.012],
          [0.0148, 0.036],
        ],
        12,
      );
      g.mat(K.plain, 0xe8c23c, 0.45);
      g.lathe(
        0,
        0,
        [
          [0.0185, 0.058],
          [0.0095, 0.086],
          [0.001, 0.108],
        ],
        12,
      );
      g.lathe(
        0,
        0,
        [
          [0.001, 0.0575],
          [0.0185, 0.058],
        ],
        12,
      );
      g.mat(K.plain, 0x33502f, 0.9);
      g.tube(
        [
          [0, -0.058, 0],
          [0.004, -0.076, 0.006],
          [0, -0.096, 0.012],
        ],
        0.0015,
        4,
      );
    };
    G.h_ladi = g => {
      const R = RNG(4);
      g.mat(K.plain, 0xd8c9a0, 0.9);
      g.tube(
        [
          [0, 0.05, 0],
          [0, -0.46, 0],
        ],
        0.0026,
        5,
      );
      for (let i = 0; i < 18; i++)
        for (const s of [-1, 1]) {
          const y = -0.018 - i * 0.0238,
            x = s * 0.036,
            q = R.r(-0.012, 0.012);
          g.mat(K.plain, R.p([0xb51d18, 0xc52a1c, 0xa01715, 0xcf4326]), 0.62);
          g.tube(
            [
              [s * 0.002, y, 0],
              [x, y - 0.017, q],
            ],
            0.0066,
            6,
          );
          g.mat(K.plain, 0x8d8576, 0.9);
          g.tube(
            [
              [x, y - 0.017, q],
              [x + s * 0.0012, y - 0.0176, q],
            ],
            0.0062,
            6,
            0.0005,
          );
        }
      g.mat(K.plain, 0x2f7a3c, 0.6);
      loc(g, 0, -0.485, 0);
      g.lathe(
        0,
        0,
        [
          [0.001, -0.028],
          [0.016, -0.028],
          [0.016, 0.026],
          [0.001, 0.026],
        ],
        9,
      );
      g.pop();
    };
    G.h_sutli = g => {
      const R = RNG(9);
      g.mat(K.plain, 0x48733a, 0.95);
      orb(g, 0.03, 12);
      for (let i = 0; i < 17; i++) {
        g.mat(K.plain, R.p([0x5d8a44, 0x4e7c3a, 0x6d9650]), 0.95);
        const q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), new V3(R.r(-1, 1), R.r(-1, 1), R.r(-1, 1)).normalize());
        spun(g, new M4().makeRotationFromQuaternion(q));
        const y = R.r(-0.011, 0.011),
          r = Math.sqrt(0.0305 * 0.0305 - y * y),
          P = [];
        for (let k = 0; k <= 14; k++) {
          const a = (k / 14) * TAU;
          P.push([Math.sin(a) * r, y, Math.cos(a) * r]);
        }
        g.tube(P, 0.0026, 5);
        g.pop();
      }
      g.mat(K.plain, 0xa6a06a, 0.9);
      g.tube(
        [
          [0, 0.028, 0],
          [0.004, 0.05, 0.004],
          [-0.003, 0.076, 0.012],
        ],
        0.0024,
        5,
      );
    };
    G.h_dhuaan = g => {
      g.mat(K.plaster, 0xc8703f, 0.85);
      g.lathe(
        0,
        0,
        [
          [0.001, -0.078],
          [0.045, -0.073],
          [0.078, -0.03],
          [0.084, 0.008],
          [0.07, 0.044],
          [0.048, 0.06],
          [0.054, 0.074],
          [0.046, 0.077],
          [0.04, 0.058],
        ],
        18,
      );
      g.mat(K.plain, 0xe9dcc0, 0.8);
      g.lathe(
        0,
        0,
        [
          [0.0825, 0.012],
          [0.0845, 0.017],
          [0.0815, 0.022],
        ],
        18,
      );
      g.mat(K.sand, 0x4a3524, 0.95);
      g.dome(0, 0.06, 0, 0.04, 0.016, 10, 3);
      g.mat(K.plain, 0xff6a1e, 0.6, 0, 0.18);
      for (const [x, z] of [
        [0.012, 0.008],
        [-0.016, 0.01],
        [0.002, -0.018],
      ])
        g.dome(x, 0.072, z, 0.006, 0.005, 6, 2);
    };
    const BL = [0xe02a6a, 0xe8b410, 0x2c9a4a, 0x2b63d6],
      GU_ = [0xe01e74, 0xf2b90c, 0x1f9e48, 0x2b63d6];
    for (let i = 0; i < 4; i++) {
      G['h_bl' + i] = g => {
        g.mat(K.plain, BL[i], 0.1);
        g.lathe(
          0,
          0,
          [
            [0.001, -0.064],
            [0.024, -0.059],
            [0.044, -0.042],
            [0.056, -0.014],
            [0.056, 0.01],
            [0.045, 0.034],
            [0.026, 0.054],
            [0.01, 0.067],
            [0.0062, 0.072],
            [0.0092, 0.077],
            [0.001, 0.079],
          ],
          16,
        );
      };
      G['h_gl' + i] = g => {
        const R = RNG(i + 3);
        g.mat(K.plain, GU_[i], 0.95);
        g.dome(0, -0.012, 0, 0.046, 0.04, 12, 5, 0.1);
        for (let k = 0; k < 14; k++) {
          const a = R() * TAU,
            r = R.r(0.018, 0.044);
          g.push();
          g.sub(Math.sin(a) * r, R.r(-0.008, 0.012), Math.cos(a) * r);
          orb(g, R.r(0.005, 0.011), 6);
          g.pop();
        }
      };
      /* a splash of dye or powder on the road */ G['h_splat' + i] = g => {
        const R = RNG(i * 7 + 21),
          P = [];
        for (let k = 0; k < 22; k++) {
          const a = (k / 22) * TAU,
            r = 0.34 + 0.26 * R() + (k % 3 === 0 ? 0.2 * R() : 0);
          P.push([Math.sin(a) * r, Math.cos(a) * r]);
        }
        g.mat(K.plain, GU_[i], 0.9);
        g.prism(P, 0, 0.004, true);
        for (let k = 0; k < 16; k++) {
          const a = R() * TAU,
            r = R.r(0.55, 1.05),
            s = R.r(0.015, 0.055);
          g.push();
          g.sub(Math.sin(a) * r, 0, Math.cos(a) * r);
          g.disc(0, 0.004, 0, s, 7);
          g.pop();
        }
      };
    }
    G.h_scorch = g => {
      const R = RNG(5),
        P = [];
      for (let k = 0; k < 26; k++) {
        const a = (k / 26) * TAU,
          r = 0.42 + 0.3 * R() + (k % 4 === 0 ? 0.3 * R() : 0);
        P.push([Math.sin(a) * r, Math.cos(a) * r]);
      }
      g.mat(K.sand, 0x14110f, 0.98);
      g.prism(P, 0, 0.0035, true);
      g.mat(K.sand, 0x4a433c, 0.98);
      g.push();
      g.disc(0, 0.0045, 0, 0.16, 9);
      g.pop();
      for (let k = 0; k < 22; k++) {
        const a = R() * TAU,
          r = R.r(0.5, 1.2);
        g.push();
        g.sub(Math.sin(a) * r, 0, Math.cos(a) * r, R() * TAU);
        g.mat(K.plain, R.p([0x6e7a4a, 0x8a8458, 0x2a2420]), 0.95);
        g.box(-0.012, 0.001, -0.004, 0.012, 0.005, 0.004);
        g.pop();
      }
    };
    G.h_litter = g => {
      const R = RNG(6);
      for (let k = 0; k < 90; k++) {
        const a = R() * TAU,
          r = Math.sqrt(R()) * 1.15;
        g.push();
        g.sub(Math.sin(a) * r, 0.002, Math.cos(a) * r, R() * TAU);
        g.mat(K.plain, R.p([0xa81a18, 0xc12a1e, 0x8f1614, 0xb86a5a]), 0.9);
        const w = R.r(0.006, 0.016),
          d = R.r(0.004, 0.01),
          h = R.r(0, 0.01);
        g.quad([-w, 0, d], [w, h, d], [w, h, -d], [-w, 0, -d]);
        g.pop();
      }
    };
    /* the boxes: a flap-topped carton with something recognisable standing out of it */
    const tray = (g, w, h, d, c, flap = 0.06) => {
      g.mat(K.plain, c, 0.88);
      const t = 0.003;
      g.box(-w, 0, -d, w, 0.005, d);
      for (const s of [-1, 1]) {
        g.box(-w, 0, s * d - t, w, h, s * d + t);
        g.box(s * w - t, 0, -d, s * w + t, h, d);
        if (flap)
          for (const q of [
            [
              [-w, h, s * d],
              [w, h, s * d],
              [w, h - flap * 0.5, s * (d + flap)],
              [-w, h - flap * 0.5, s * (d + flap)],
            ],
            [
              [s * w, h, -d],
              [s * w, h, d],
              [s * (w + flap), h - flap * 0.4, d],
              [s * (w + flap), h - flap * 0.4, -d],
            ],
          ]) {
            g.quad(...q);
            g.quad(q[3], q[2], q[1], q[0]);
          }
      }
    };
    G.w_gulel = g => {
      const R = RNG(12);
      g.mat(K.plain, 0xddd6c2, 0.92);
      g.box(-0.21, 0, -0.15, 0.21, 0.006, 0.15);
      g.mat(K.plain, 0x57534b, 0.92);
      for (let i = 0; i < 9; i++) {
        g.box(-0.19, 0.0062, -0.125 + i * 0.029, -0.02, 0.0068, -0.118 + i * 0.029);
        if (i > 3) g.box(0.02, 0.0062, -0.125 + i * 0.029, 0.19, 0.0068, -0.118 + i * 0.029);
      }
      g.box(0.02, 0.0062, -0.125, 0.19, 0.0068, -0.03);
      part(g, 'h_gulel', -0.06, 0.02, 0.035, 0.5, PI / 2);
      g.mat(K.metal, 0xdfe3e6, 0.18, 0.95);
      for (let i = 0; i < 30; i++) {
        const a = R() * TAU,
          r = Math.sqrt(R()) * 0.05;
        g.push();
        g.sub(0.11 + Math.sin(a) * r, 0.016 + (i > 21 ? 0.015 : 0), 0.03 + Math.cos(a) * r * (i > 21 ? 0.5 : 1));
        orb(g, 0.0095, 8);
        g.pop();
      }
    };
    G.w_rocket = g => {
      const R = RNG(3);
      tray(g, 0.12, 0.17, 0.08, 0xb8372a);
      g.mat(K.plain, 0xf0c64a, 0.7);
      g.box(-0.1, 0.05, 0.0835, 0.1, 0.12, 0.0845);
      for (let i = 0; i < 8; i++)
        part(
          g,
          'h_rocket',
          -0.085 + (i % 4) * 0.056,
          0.455 + R.r(-0.01, 0.02),
          -0.035 + Math.floor(i / 4) * 0.07,
          R() * 6,
          R.r(-0.07, 0.07),
          R.r(-0.08, 0.08),
        );
    };
    G.w_ladi = g => {
      tray(g, 0.17, 0.07, 0.12, 0xd9a52c);
      for (let i = 0; i < 3; i++) {
        part(g, 'h_ladi', -0.1 + i * 0.1, 0.078 + i * 0.004, 0.26, 0, PI / 2 + 0.02);
        part(g, 'h_ladi', -0.05 + i * 0.09, 0.052, 0.24, 0.08, PI / 2);
      }
    };
    G.w_sutli = g => {
      tray(g, 0.12, 0.055, 0.085, 0x2f6b48);
      for (let i = 0; i < 8; i++)
        part(
          g,
          'h_sutli',
          -0.082 + (i % 4) * 0.054,
          0.04 + (i > 3 ? 0.004 : 0),
          -0.036 + Math.floor(i / 4) * 0.072,
          i * 0.9,
          ((i % 3) - 1) * 0.3,
        );
    };
    G.w_dhuaan = g => {
      g.mat(K.sand, 0xb8954a, 0.95);
      for (const s of [-1, 1]) {
        g.push();
        g.sub(s * 0.11, 0, 0);
        g.lathe(
          0,
          0,
          [
            [0.035, 0.002],
            [0.075, 0.012],
            [0.09, 0.024],
            [0.072, 0.034],
            [0.045, 0.03],
          ],
          12,
        );
        g.pop();
        part(g, 'h_dhuaan', s * 0.11, 0.098, 0, s);
      }
    };
    G.w_balloon = g => {
      const R = RNG(8);
      g.mat(K.plain, 0x2a62b8, 0.35);
      g.lathe(
        0,
        0,
        [
          [0.001, 0.004],
          [0.105, 0.004],
          [0.14, 0.22],
          [0.15, 0.224],
          [0.15, 0.232],
          [0.139, 0.232],
          [0.128, 0.15],
        ],
        20,
      );
      g.mat(K.metal, 0xb9bfc3, 0.4, 0.8);
      {
        const P = [];
        for (let k = 0; k <= 10; k++) {
          const a = (k / 10) * PI;
          P.push([Math.cos(a) * 0.148, 0.215 + Math.sin(a) * 0.05, Math.sin(a) * 0.13]);
        }
        g.tube(P, 0.0035, 5);
      }
      for (let i = 0; i < 15; i++) {
        const a = i * 2.4,
          r = i < 9 ? 0.085 : i < 14 ? 0.045 : 0;
        part(g, 'h_bl' + (i % 4), Math.sin(a) * r, 0.185 + (i < 9 ? 0 : i < 14 ? 0.05 : 0.09), Math.cos(a) * r, a, 1.2 + R.r(-0.3, 0.3));
      }
    };
    G.w_gulal = g => {
      g.mat(K.metal, 0xcfd4d6, 0.25, 0.9);
      g.lathe(
        0,
        0,
        [
          [0.001, 0.004],
          [0.185, 0.004],
          [0.205, 0.026],
          [0.212, 0.026],
          [0.212, 0.029],
          [0.202, 0.03],
          [0.184, 0.01],
          [0.001, 0.01],
        ],
        26,
      );
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU + 0.5;
        g.mat(K.plain, GU_[i], 0.95);
        g.push();
        g.sub(Math.sin(a) * 0.094, 0.008, Math.cos(a) * 0.094);
        g.pyramid(0, 0, 0, 0.08, 0.072, 14, 0.22);
        g.pop();
      }
    };
    G.w_bribe = g => {
      g.mat(K.plain, 0xb78c57, 0.88);
      g.box(-0.115, 0, -0.075, 0.115, 0.016, 0.075);
      g.mat(K.plain, 0x9c7443, 0.88);
      g.quad([-0.115, 0.0165, 0.075], [0.115, 0.0165, 0.075], [0, 0.017, -0.005], [0, 0.017, -0.005]);
      g.mat(K.plain, 0xb98fb0, 0.8);
      for (let i = 0; i < 4; i++)
        g.box(-0.075 + i * 0.004, 0.004 + i * 0.003, -0.105 - i * 0.006, 0.075 + i * 0.004, 0.006 + i * 0.003, -0.05);
      g.mat(K.plain, 0xb5231c, 0.6);
      g.box(-0.02, 0.0165, -0.076, 0.02, 0.019, 0.076);
    };
    Object.assign(IT, {
      w_gulel: { n: 'Steel balls', get: 1, arm: 'gulel', amt: 30 },
      w_rocket: { n: 'Sky arrows', get: 1, arm: 'rocket', amt: 5 },
      w_ladi: { n: 'Tadtad strings', get: 1, arm: 'ladi', amt: 4 },
      w_sutli: { n: 'Dhoom balls', get: 1, arm: 'sutli', amt: 3 },
      w_dhuaan: { n: 'Fog pots', get: 1, arm: 'dhuaan', amt: 2 },
      w_balloon: { n: 'Water balloons', get: 1, arm: 'balloon', amt: 8 },
      w_gulal: { n: 'Rang powder', get: 1, arm: 'gulal', amt: 6 },
      w_bribe: { n: 'Envelope of chai-paani', get: 1, bribe: 1 },
    });
  }

  /* ---------- sound: a second small set of voices on the same clock and volume as 17_audio ---------- */
  const ZAP = (() => {
    const S = {};
    let C = null,
      out = null,
      N = null,
      vol = 0.8;
    const now = () => C.currentTime,
      G = (v, d) => {
        const g = C.createGain();
        g.gain.value = v;
        g.connect(d);
        return g;
      },
      F = (t, f, q, d) => {
        const b = C.createBiquadFilter();
        b.type = t;
        b.frequency.value = f;
        b.Q.value = q;
        b.connect(d);
        return b;
      };
    const O = (t, f, d, a, b) => {
        const o = C.createOscillator();
        o.type = t;
        o.frequency.value = f;
        o.connect(d);
        o.start(a);
        o.stop(b);
        return o;
      },
      Z = (d, a, b, r = 1) => {
        const s = C.createBufferSource();
        s.buffer = N;
        s.loop = true;
        s.playbackRate.value = r;
        s.connect(d);
        s.start(a, fxr() * 1.5);
        s.stop(b);
        return s;
      };
    const env = (g, t, a, pk, d) => {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(pk, t + a);
      g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
    };
    const at = (x, z, r) => {
      const dx = x - camera.position.x,
        dz = z - camera.position.z,
        d = hyp(dx, dz),
        g = Math.max(0, 1 - d / r),
        c = Math.cos(CAM.yaw),
        s = Math.sin(CAM.yaw),
        p = C.createStereoPanner ? C.createStereoPanner() : C.createGain();
      if (p.pan) p.pan.value = clamp(-(dx * c - dz * s) / Math.max(6, d), -1, 1) * 0.8;
      p.connect(out);
      return [G(g * g, p), g, d];
    };
    const { init, vol: sv } = SND;
    SND.init = () => {
      if (!window.GAME_AUDIO) {
        const A = window.AudioContext || window.webkitAudioContext;
        try {
          if (A) window.GAME_AUDIO = new A();
        } catch (e) {}
      }
      init();
      if (!C && window.GAME_AUDIO) {
        C = window.GAME_AUDIO;
        const L = C.createDynamicsCompressor();
        L.threshold.value = -14;
        L.ratio.value = 6;
        out = G(vol * tune.volume, C.destination);
        const m = out;
        L.connect(m);
        out = L;
        S.m = m;
        N = C.createBuffer(1, C.sampleRate * 2, C.sampleRate);
        const d = N.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = fxr() * 2 - 1;
      }
    };
    SND.vol = v => {
      vol = v;
      sv(v);
      if (S.m) S.m.gain.setTargetAtTime(v * tune.volume, now(), 0.05);
    };
    const def = (k, r, f) =>
      (S[k] = (x, z, v = 1) => {
        if (!C) return;
        const [ch, g, d] = at(x, z, r);
        if (g < 0.02) return;
        f(ch, now() + Math.min(0.4, d / 340), v, d);
      });
    def('twang', 40, (c, t, v) => {
      const e = G(0, c);
      env(e, t, 0.002, 0.5 * v, 0.1);
      const o = O('triangle', 330, e, t, t + 0.14);
      o.frequency.exponentialRampToValueAtTime(120, t + 0.1);
      const n = G(0, c);
      env(n, t, 0.002, 0.3 * v, 0.05);
      Z(F('bandpass', 1900, 1.2, n), t, t + 0.08);
    });
    def('stretch', 12, (c, t) => {
      const e = G(0, c);
      env(e, t, 0.08, 0.05, 0.14);
      const o = O('sawtooth', 90, F('bandpass', 700, 3, e), t, t + 0.24);
      o.frequency.linearRampToValueAtTime(210, t + 0.22);
    });
    def('ping', 70, (c, t, v) => {
      for (const f of [2100, 3370, 5210]) {
        const e = G(0, c);
        env(e, t, 0.001, 0.13 * v, 0.1 + fxr() * 0.16);
        O('sine', f * (0.96 + fxr() * 0.08), e, t, t + 0.3);
      }
      const n = G(0, c);
      env(n, t, 0.001, 0.25 * v, 0.03);
      Z(F('highpass', 2500, 0.7, n), t, t + 0.05);
    });
    def('chip', 60, (c, t, v) => {
      const n = G(0, c);
      env(n, t, 0.001, 0.35 * v, 0.05);
      Z(F('bandpass', 1500, 0.8, n), t, t + 0.08);
    });
    def('glass', 80, (c, t, v) => {
      const n = G(0, c);
      env(n, t, 0.001, 0.45 * v, 0.22);
      Z(F('highpass', 3200, 0.6, n), t, t + 0.3);
      for (let i = 0; i < 9; i++) {
        const T = t + fxr() * 0.28,
          e = G(0, c);
        env(e, T, 0.001, 0.09 * v, 0.06 + fxr() * 0.1);
        O('sine', 2600 + fxr() * 4200, e, T, T + 0.2);
      }
    });
    def('pop', 110, (c, t, v) => {
      const n = G(0, c);
      env(n, t, 0.0008, 0.85 * v, 0.035 + fxr() * 0.02);
      Z(F('bandpass', 1100 + fxr() * 1500, 0.5, n), t, t + 0.09);
      const e = G(0, c);
      env(e, t, 0.001, 0.4 * v, 0.04);
      const o = O('sine', 300, e, t, t + 0.07);
      o.frequency.exponentialRampToValueAtTime(80, t + 0.05);
    });
    def('bang', 260, (c, t, v, d) => {
      const far = sat(d / 160),
        e = G(0, c);
      env(e, t, 0.002, 1.7 * v, 0.42);
      const o = O('sine', 130, e, t, t + 0.55);
      o.frequency.exponentialRampToValueAtTime(30, t + 0.35);
      const n = G(0, c);
      env(n, t, 0.001, 1.3 * v, 0.3 + far * 0.5);
      const f = F('lowpass', lerp(5200, 900, far), 0.4, n);
      f.frequency.setTargetAtTime(260, t + 0.03, 0.12);
      Z(f, t, t + 1.1);
      const r = G(0, c);
      env(r, t + 0.12, 0.06, 0.3 * v, 1.3);
      Z(F('lowpass', 420, 0.4, r), t + 0.1, t + 1.7, 0.6);
    });
    def('whistle', 160, (c, t, v) => {
      const e = G(0, c);
      env(e, t, 0.03, 0.16 * v, 1.0);
      const o = O('sine', 1500, e, t, t + 1.1);
      o.frequency.linearRampToValueAtTime(3300, t + 0.8);
      const l = C.createOscillator(),
        lg = G(130, o.frequency);
      l.frequency.value = 31;
      l.connect(lg);
      l.start(t);
      l.stop(t + 1.1);
      const n = G(0, c);
      env(n, t, 0.01, 0.55 * v, 0.9);
      const f = F('bandpass', 900, 0.5, n);
      f.frequency.exponentialRampToValueAtTime(3800, t + 0.7);
      Z(f, t, t + 1.1);
    });
    def('crackle', 200, (c, t, v) => {
      for (let i = 0; i < 16; i++) {
        const T = t + 0.08 + fxr() * fxr() * 1.1,
          n = G(0, c);
        env(n, T, 0.001, 0.22 * v * fxr(), 0.02);
        Z(F('highpass', 2200 + fxr() * 2500, 0.8, n), T, T + 0.05);
      }
    });
    def('fuse', 22, (c, t, v) => {
      const n = G(0, c);
      env(n, t, 0.02, 0.1 * v, 0.26);
      Z(F('highpass', 4200, 0.8, n), t, t + 0.32);
    });
    def('hiss', 60, (c, t, v) => {
      const n = G(0, c);
      env(n, t, 0.2, 0.28 * v, 1.9);
      Z(F('bandpass', 2600, 0.35, n), t, t + 2.3);
    });
    def('splash', 60, (c, t, v) => {
      const n = G(0, c);
      env(n, t, 0.002, 0.5 * v, 0.17);
      const f = F('bandpass', 1500, 0.5, n);
      f.frequency.exponentialRampToValueAtTime(600, t + 0.16);
      Z(f, t, t + 0.25);
      for (let i = 0; i < 4; i++) {
        const T = t + 0.05 + fxr() * 0.16,
          e = G(0, c);
        env(e, T, 0.004, 0.07 * v, 0.05);
        const o = O('sine', 500 + fxr() * 500, e, T, T + 0.08);
        o.frequency.exponentialRampToValueAtTime(1300, T + 0.06);
      }
    });
    def('poof', 45, (c, t, v) => {
      const n = G(0, c);
      env(n, t, 0.006, 0.42 * v, 0.2);
      Z(F('lowpass', 900, 0.5, n), t, t + 0.3);
    });
    def('alarm', 90, (c, t, v) => {
      for (let i = 0; i < 2; i++) {
        const T = t + i * 0.24,
          e = G(0, c);
        env(e, T, 0.01, 0.12 * v, 0.2);
        const o = O('square', i ? 960 : 1280, F('lowpass', 2800, 0.6, e), T, T + 0.24);
        o.frequency.linearRampToValueAtTime(i ? 1280 : 960, T + 0.2);
      }
    });
    def('laugh', 32, (c, t, v) => {
      const f0 = 170 + fxr() * 110;
      for (let i = 0; i < 5; i++) {
        const T = t + i * 0.15,
          e = G(0, c);
        env(e, T, 0.015, 0.3 * v * (1 - i * 0.13), 0.09);
        const o = O('sawtooth', f0 * (1.15 - i * 0.05), F('bandpass', 850, 3, e), T, T + 0.12);
        o.frequency.linearRampToValueAtTime(f0 * 0.85, T + 0.1);
      }
    });
    def('cough', 28, (c, t, v) => {
      for (let i = 0; i < 2; i++) {
        const T = t + i * 0.24,
          e = G(0, c);
        env(e, T, 0.004, 0.32 * v, 0.09);
        Z(F('bandpass', 650, 1.2, e), T, T + 0.12);
        const q = G(0, c);
        env(q, T, 0.004, 0.12 * v, 0.08);
        O('sawtooth', 130, F('lowpass', 700, 1, q), T, T + 0.1);
      }
    });
    def('pock', 50, (c, t, v) => {
      const e = G(0, c);
      env(e, t, 0.001, 0.5 * v, 0.07);
      const o = O('sine', 260, e, t, t + 0.1);
      o.frequency.exponentialRampToValueAtTime(110, t + 0.07);
      const n = G(0, c);
      env(n, t, 0.001, 0.26 * v, 0.04);
      Z(F('lowpass', 1300, 0.7, n), t, t + 0.06);
    });
    def('police', 90, (c, t, v) => {
      for (let i = 0; i < 2; i++) {
        const T = t + i * 0.34,
          e = G(0, c);
        env(e, T, 0.012, 0.15 * v, i ? 0.5 : 0.22);
        const o = O('sine', 2550, e, T, T + (i ? 0.56 : 0.28)),
          l = C.createOscillator(),
          g = G(190, o.frequency);
        l.type = 'square';
        l.frequency.value = 38;
        l.connect(g);
        l.start(T);
        l.stop(T + 0.6);
      }
    });
    def('spray', 30, (c, t, v) => {
      const n = G(0, c);
      env(n, t, 0.05, 0.2 * v, 0.5);
      Z(F('highpass', 3000, 0.5, n), t, t + 0.6);
    });
    S.click = () => {
      if (!C) return;
      const t = now(),
        e = G(0, out);
      env(e, t, 0.001, 0.1, 0.03);
      O('square', 1400, F('bandpass', 1800, 2, e), t, t + 0.05);
    };
    S.on = () => !!C;
    S.ctx = () => C && { C, out, G, F, O, Z, env, now, at };
    return S;
  })();

  /* ---------- sight and flight through the city ---------- */
  /* walls are kept as endless boxes for driving; here their true height matters */
  const TOPS = { h: null },
    topOf = i => (TOPS.h && i < TOPS.h.length ? TOPS.h[i] : SOLID.h[i]);
  HOOK.load.push(async () => {
    const H = (TOPS.h = Float32Array.from(SOLID.h)),
      key = (x, z) => Math.round(x * 40) * 4e5 + Math.round(z * 40),
      M = new Map();
    for (let i = 0; i < H.length; i++) if (H[i] >= 900) M.set(key(SOLID.x[i], SOLID.z[i]), i);
    const set = (x, z, h) => {
      const k = M.get(key(x, z));
      if (k !== undefined) H[k] = h;
    };
    for (let i = 0; i < MAP.nb; i++) set(MAP.bx[i], MAP.bz[i], CURB + bInfo(i).H + 0.9);
    if (typeof DEEP !== 'undefined') for (const a of DEEP.by.values()) for (const q of a) set(q.x, q.z, q.H + 0.9);
  });
  const inSmoke = (x0, z0, x1, z1) => {
    const ex = x1 - x0,
      ez = z1 - z0,
      L = ex * ex + ez * ez || 1e-6;
    for (const s of WPN.smoke) {
      const t = sat(((s.x - x0) * ex + (s.z - z0) * ez) / L),
        d = hyp(x0 + ex * t - s.x, z0 + ez * t - s.z);
      if (d < s.r * 0.72) return true;
    }
    return false;
  };
  /* can one point see another: walls and thick smoke are in the way, posts and people are not */
  function clearSight(x0, y0, z0, x1, y1, z1, smoke = true) {
    const d = hyp(x1 - x0, z1 - z0),
      n = Math.ceil(d / 1.1);
    for (let i = 1; i < n; i++) {
      const t = i / n,
        x = lerp(x0, x1, t),
        y = lerp(y0, y1, t),
        z = lerp(z0, z1, t);
      for (const k of solidsNear(x, z, 0.05))
        if (y < topOf(k) && !(SOLID.r[k] > 0 && SOLID.r[k] < 0.7) && circleSolid(x, z, 0.03, k)) return false;
    }
    return !(smoke && WPN.smoke.length && inSmoke(x0, z0, x1, z1));
  }
  /* the first thing a straight line meets. (dx,dy,dz) must have length 1; the answer sits in RAY */
  const RAY = { t: 0, k: '', o: null, x: 0, y: 0, z: 0, nx: 0, ny: 1, nz: 0, rider: false };
  function castRay(ox, oy, oz, dx, dy, dz, t0, t1, skip, thin) {
    let best = t1,
      k = '',
      o = null,
      nx = -dx,
      ny = 0,
      nz = -dz,
      rider = false;
    const h2 = Math.max(1e-6, dx * dx + dz * dz),
      hl = Math.sqrt(h2);
    for (const p of PEDS) {
      if (p === skip || p.gone) continue;
      const ex = p.x - ox,
        ez = p.z - oz,
        b = (ex * dx + ez * dz) / h2,
        R = thin ? 0.26 : 0.32;
      if (b * hl > best + 1 || b < -1) continue;
      const qx = ex - dx * b,
        qz = ez - dz * b,
        q = qx * qx + qz * qz;
      if (q > R * R) continue;
      const t = Math.max(t0, b - Math.sqrt((R * R - q) / h2)),
        y = oy + dy * t;
      if (
        b + 1 < t0 ||
        t > best ||
        y < p.y - 0.05 ||
        y > p.y + (lying(p) ? 0.32 : p.st === 'sit' ? 1.22 : p.st === 'cower' ? 1.2 : 1.8 * (p.o.size || 1))
      )
        continue;
      best = t;
      k = 'ped';
      o = p;
    }
    for (const v of VEHS) {
      if (v === skip) continue;
      const S = v.S,
        ex = v.x - ox,
        ez = v.z - oz,
        R = S.hl + 1,
        b = ex * dx + ez * dz;
      if (b < -R || b > best * hl + R + 1 || Math.abs(ex * dz - ez * dx) > R * hl + 0.1) continue;
      const c = Math.cos(v.yaw),
        s = Math.sin(v.yaw),
        lx = -(ex * c - ez * s),
        lz = -(ex * s + ez * c),
        ax = dx * c - dz * s,
        az = dx * s + dz * c,
        y0 = v.y0 ?? v.y;
      const slab = (hx, z0, z1, a0, a1, rd) => {
        let lo = t0,
          hi = best,
          ax_ = 0,
          sg = 0;
        for (const [p, d, m, M, w] of [
          [lx, ax, -hx, hx, 0],
          [lz, az, z0, z1, 1],
          [oy, dy, a0, a1, 2],
        ]) {
          if (Math.abs(d) < 1e-7) {
            if (p < m || p > M) return;
            continue;
          }
          let q = (m - p) / d,
            r = (M - p) / d,
            f = -1;
          if (q > r) {
            const u = q;
            q = r;
            r = u;
            f = 1;
          }
          if (q > lo) {
            lo = q;
            ax_ = w + 1;
            sg = f;
          }
          if (r < hi) hi = r;
          if (lo > hi) return;
        }
        if (lo >= best) return;
        best = lo;
        k = 'veh';
        o = v;
        rider = rd;
        if (ax_ === 1) {
          nx = sg * c;
          nz = -sg * s;
          ny = 0;
        } else if (ax_ === 2) {
          nx = sg * s;
          nz = sg * c;
          ny = 0;
        } else if (ax_ === 3) {
          nx = nz = 0;
          ny = sg;
        }
      };
      if (S.hl > 3 || v.type === 'tempo' || v.type === 'auto') slab(S.hw, -S.hl, S.hl, y0 + 0.15, y0 + S.h, false);
      else if (S.two) {
        slab(S.hw * 0.6, -S.hl, S.hl, y0 + 0.1, y0 + 0.95, false);
        if (v.driver) slab(0.27, S.drv[2] - 0.28, S.drv[2] + 0.34, y0 + 0.8, y0 + 1.72, true);
      } else {
        slab(S.hw, -S.hl, S.hl, y0 + 0.15, y0 + S.h * 0.62, false);
        slab(S.hw * 0.86, -S.hl * 0.62, S.hl * 0.42, y0 + S.h * 0.6, y0 + S.h, false);
      }
    }
    if (!thin)
      for (const t of ITEMS.list) {
        if (t.k !== 'bottle' && t.k !== 'coco') continue;
        const ex = t.x - ox,
          ey = t.y + 0.06 - oy,
          ez = t.z - oz,
          b = ex * dx + ey * dy + ez * dz;
        if (b < t0 || b > best) continue;
        const q = ex * ex + ey * ey + ez * ez - b * b;
        if (q > 0.02) continue;
        best = b;
        k = 'item';
        o = t;
      }
    /* walls, street furniture and the ground: walk along, then close in on the last step */
    const solid = t => {
      const x = ox + dx * t,
        y = oy + dy * t,
        z = oz + dz * t;
      if (y < 0.75) {
        const g = groundAt(x, z, y + 0.3);
        if (y <= g) {
          nx = nz = 0;
          ny = 1;
          return 'ground';
        }
      } else {
        const b = bridgeAt(x, z);
        if (b.on && y <= b.y && y > b.y - 1.2) {
          nx = nz = 0;
          ny = 1;
          return 'ground';
        }
      }
      for (const i of solidsNear(x, z, 0.05))
        if (y < topOf(i) && circleSolid(x, z, 0.02, i)) {
          nx = _hit.x;
          nz = _hit.z;
          ny = 0;
          return 'wall';
        }
      if (!thin) {
        const l = propGrid.at(x, z);
        if (l)
          for (const i of l) {
            const p = PROPS[i];
            if (p && !(p.dyn && !p.dyn.rest) && y < p.y + 1.15 && hyp(p.x - x, p.z - z) < p.r * 0.62) {
              o = p;
              return 'prop';
            }
          }
      }
      return '';
    };
    let st = 0.28;
    for (let t = t0; t < best + st; t += st) {
      st = thin ? 0.55 : t - t0 > 30 ? 0.6 : t - t0 > 12 ? 0.42 : 0.28;
      const u = Math.min(t, best),
        r = solid(u);
      if (!r) {
        if (u >= best) break;
        continue;
      }
      let a = Math.max(t0, u - st),
        b = u;
      for (let i = 0; i < 6; i++) {
        const m = (a + b) / 2;
        if (solid(m)) b = m;
        else a = m;
      }
      solid(b);
      best = b;
      k = r;
      if (r !== 'prop') o = null;
      break;
    }
    RAY.t = best;
    RAY.k = k;
    RAY.o = o;
    RAY.x = ox + dx * best;
    RAY.y = oy + dy * best;
    RAY.z = oz + dz * best;
    RAY.nx = nx;
    RAY.ny = ny;
    RAY.nz = nz;
    RAY.rider = rider;
    return RAY;
  }

  /* ---------- light, sparks and smoke: own pools, so a festival never starves the rain and spray ---------- */
  const WFX = {
    soft: null,
    spark: null,
    P: [],
    glow: null,
    pool: [],
    flash: { t: 0, d: 1, x: 0, y: 0, z: 0, c: [1, 0.7, 0.4], I: 0 },
    hs: 0,
  };
  HOOK.load.push(async () => {
    WFX.soft = new SoftSprites(420);
    {
      /* smoke thins out where it meets the road instead of being cut off by it */ const m = WFX.soft.mesh.material;
      m.vertexShader = m.vertexShader
        .replace('varying vec2 vU;', 'varying vec2 vU; varying float vH;')
        .replace('mv.xy+=q*iP.w;', 'mv.xy+=q*iP.w; vH=iP.y+(viewMatrix[1][0]*q.x+viewMatrix[1][1]*q.y)*iP.w;');
      m.fragmentShader = m.fragmentShader
        .replace('varying vec2 vU;', 'varying vec2 vU; varying float vH;')
        .replace('float a=texture2D(uMap,vU).a*vC.a;', 'float a=texture2D(uMap,vU).a*vC.a*smoothstep(-.02,.75,vH);');
    }
    WFX.spark = new Glows(1100, { dynamic: true, min: 0.001 });
    WFX.spark.mesh.layers.set(LAYER_DYN);
    scene.add(WFX.spark.mesh);
    const q = new THREE.PlaneGeometry(2, 2);
    q.rotateX(-PI / 2);
    const m = (WFX.glow = new THREE.InstancedMesh(
      q,
      new THREE.MeshBasicMaterial({
        map: TEX.glow,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -12,
        toneMapped: false,
      }),
      24,
    ));
    m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(72), 3);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.instanceColor.setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled = false;
    m.count = 0;
    m.renderOrder = 17;
    m.layers.set(LAYER_FX);
    scene.add(m);
  });
  /* one bit of smoke, powder or fire. sp = glowing */
  function wbit(o) {
    if (WFX.P.length < 1300) {
      o.t = 0;
      o.g = o.g || 0;
      o.gr = o.gr || 0;
      WFX.P.push(o);
    }
  }
  /* a flash lights the road under it, and on High and Ultra the walls and people round it as well (the taxi's headlamp is free while you walk) */
  function flashAt(x, y, z, c, I, d = 0.25, r = 6) {
    I *= tune.flashes;
    if (I < 0.02) return;
    WFX.pool.push({ x, y: Math.max(0, groundAt(x, z, y + 0.3)) + 0.03, z, c, I, d, t: d, r });
    if (WFX.pool.length > 24) WFX.pool.shift();
    const f = WFX.flash;
    if (I > 0.5 && I * d >= f.I * f.t * 0.5) Object.assign(f, { x, y, z, c, I, d, t: d });
  }
  {
    const hs = headStep;
    headStep = function () {
      if (WFX.hs && headSpot) {
        headSpot.angle = 0.52;
        headSpot.color.set(0xffe6c2);
        headSpot.distance = 70;
        WFX.hs = 0;
      }
      hs();
      const f = WFX.flash;
      if (!headSpot || !headSpot.visible || PL.on || f.t <= 0) return;
      const k = f.t / f.d;
      WFX.hs = 1;
      headSpot.angle = 1.3;
      headSpot.distance = 26;
      headSpot.color.setRGB(f.c[0], f.c[1], f.c[2]);
      headSpot.position.set(f.x, Math.max(f.y + 1.2, 3.4), f.z);
      headSpot.target.position.set(f.x + 0.01, -2, f.z);
      headSpot.intensity = f.I * 60 * k * k;
    };
  }
  const COLS = {
    fire: [2.8, 1.25, 0.35],
    gold: [2.6, 1.7, 0.5],
    red: [2.9, 0.35, 0.22],
    green: [0.4, 2.4, 0.6],
    blue: [0.45, 1.1, 3.0],
    pink: [2.8, 0.5, 1.9],
    white: [2.5, 2.4, 2.2],
  };
  function sparks(x, y, z, n, c, sp, o = {}) {
    for (let i = 0; i < n; i++) {
      const a = fxr() * TAU,
        e = Math.acos(2 * fxr() - 1),
        s = sp * (0.35 + 0.65 * fxr());
      wbit({
        sp: 1,
        x,
        y,
        z,
        vx: Math.sin(e) * Math.cos(a) * s + (o.vx || 0),
        vy: Math.cos(e) * s + (o.vy || 0),
        vz: Math.sin(e) * Math.sin(a) * s + (o.vz || 0),
        life: (o.life || 0.5) * (0.6 + 0.6 * fxr()),
        sz: o.sz || 0.1,
        c,
        g: o.g ?? 6,
        drag: o.drag ?? 1.6,
        tw: o.tw,
      });
    }
  }
  function puffs(x, y, z, n, c, o = {}) {
    for (let i = 0; i < n; i++) {
      const a = fxr() * TAU,
        s = (o.sp ?? 1.2) * Math.sqrt(fxr());
      wbit({
        x: x + Math.sin(a) * (o.r || 0.1),
        y: y + (fxr() - 0.3) * (o.r || 0.1),
        z: z + Math.cos(a) * (o.r || 0.1),
        vx: Math.sin(a) * s + (o.vx || 0),
        vy: (o.up ?? 0.8) * (0.4 + fxr()),
        vz: Math.cos(a) * s + (o.vz || 0),
        life: (o.life || 1.4) * (0.7 + 0.6 * fxr()),
        sz: o.sz || 0.25,
        gr: o.gr ?? 0.9,
        c,
        a: o.a ?? 0.5,
        g: o.g ?? -0.1,
        drag: o.drag ?? 1.8,
      });
    }
  }
  function drawWfx(dt) {
    const S = WFX.soft,
      E = WFX.spark;
    if (!S) return;
    S.clear();
    E.clear();
    const P = WFX.P;
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i];
      p.t += dt;
      if (p.t > p.life) {
        P[i] = P[P.length - 1];
        P.pop();
        continue;
      }
      p.vy -= p.g * dt;
      if (p.drag) {
        const f = Math.exp(-p.drag * dt);
        p.vx *= f;
        p.vy *= f;
        p.vz *= f;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      if (p.y < 0.03 && p.vy < 0) {
        p.y = 0.03;
        p.vy *= -0.25;
      }
      const k = p.t / p.life;
      if (p.sp) {
        const f = (1 - k) * (p.tw ? 0.5 + 0.9 * fxr() : 1);
        E.add(p.x, p.y, p.z, p.sz * (1 - k * 0.4), p.c[0] * f, p.c[1] * f, p.c[2] * f);
      } else S.add(p.x, p.y, p.z, p.sz + p.gr * p.t, p.c[0], p.c[1], p.c[2], p.a * (1 - k) * Math.min(1, k * 7 + 0.25));
    }
    S.commit();
    E.commit();
    S.mesh.visible = S.n > 0;
    E.mesh.visible = E.n > 0;
    WFX.flash.t = Math.max(0, WFX.flash.t - dt);
    const L = WFX.glow;
    let n = 0;
    for (let i = WFX.pool.length - 1; i >= 0; i--) {
      const f = WFX.pool[i];
      f.t -= dt;
      if (f.t <= 0) {
        WFX.pool.splice(i, 1);
        continue;
      }
      if (n >= 24) continue;
      const k = f.t / f.d,
        r = f.r;
      _wm.makeScale(r, 1, r).setPosition(f.x, f.y, f.z);
      L.setMatrixAt(n, _wm);
      L.instanceColor.setXYZ(n++, f.c[0] * f.I * k * k * 0.5, f.c[1] * f.I * k * k * 0.5, f.c[2] * f.I * k * k * 0.5);
    }
    L.count = n;
    L.visible = n > 0;
    if (n) {
      L.instanceMatrix.needsUpdate = L.instanceColor.needsUpdate = true;
    }
  }

  /* ---------- what the street does about it ---------- */
  /* everything with ears: people run, dogs bolt, pigeons go up, drivers put their foot down */
  function startle(x, z, r) {
    scare(x, z, r);
    if (typeof lawNoise === 'function') lawNoise(x, z, Math.min(80, r * 1.7), 'cracker');
    for (const a of ANM.list)
      if (a.st !== 'run' && hyp(a.x - x, a.z - z) < r * 1.2) {
        a.st = 'run';
        a.tm = 2 + rng() * 2;
        a.fy = Math.atan2(a.x - x, a.z - z);
        if (fxr() < 0.4) SND.bark(a, 2);
      }
    for (const b of FX.birds)
      if (!b.kite && b.st === 0 && hyp(b.x - x, b.z - z) < r * 2) {
        b.st = 1;
        b.t = 5 + fxr() * 5;
        const a = Math.atan2(b.x - x, b.z - z) + (fxr() - 0.5);
        b.vx = Math.sin(a) * 5;
        b.vz = Math.cos(a) * 5;
        b.vy = 3.6 + fxr() * 1.5;
      }
    vehiclesNear(x, z, r, v => {
      if (v.ai === 'lane' && v.driver && !v.panic && hyp(v.x - x, v.z - z) < r) {
        v.panic = 5 + rng() * 3;
        v.fac0 = v.fac;
        v.fac = Math.min(1.7, v.fac * 1.5);
        if (fxr() < 0.5) SND.horn3D(v);
      }
    });
  }
  /* the owner is upstairs; the car has its own opinion */
  const ALARMED = { hatch: 1, sedan: 1, suv: 1, luxe: 1 };
  function alarm(v, s = 9) {
    if (!ALARMED[v.type] || v.driver || v === PL.on || v.wrecked) return;
    v.alarm = s;
    if (!WPN.alarms.has(v)) {
      WPN.alarms.add(v);
      v.alT = 0;
      if (typeof lawNoise === 'function') lawNoise(v.x, v.z, 26, 'alarm');
    }
  }
  const alarmsNear = (x, z, r) =>
    vehiclesNear(x, z, r, v => {
      if (hyp(v.x - x, v.z - z) < r) alarm(v, 7 + rng() * 5);
    });
  /* powder and dye stay on the clothes for a couple of minutes, fading in steps */
  function dye(p, c, k) {
    const me = p === PL.person;
    if (!p.dy) p.dy = { o: me ? Object.assign({}, HERO) : p.o, c: c.slice(), k: 0, t: 0, s: -1 };
    const d = p.dy;
    d.c = d.c.map((v, i) => lerp(v, c[i], d.k ? 0.6 : 1));
    d.k = Math.min(0.92, d.k + k);
    d.t = 110;
    d.s = -1;
    WPN.stained.add(p);
    wearDye(p);
  }
  function wearDye(p) {
    const d = p.dy,
      me = p === PL.person,
      s = d.t <= 0 ? 0 : Math.ceil(d.t / 22);
    if (s === d.s) return;
    d.s = s;
    const q = d.k * Math.min(1, s / 4),
      mix = (a, w) => (a && a.length === 3 ? a.map((v, i) => lerp(v, d.c[i], w)) : a),
      O = d.o,
      n = s
        ? { shirt: mix(O.shirt, q), pant: mix(O.pant, q * 0.6), skin: mix(O.skin, q * 0.3) }
        : { shirt: O.shirt, pant: O.pant, skin: O.skin };
    if (O.g) n.g = O.g.map(e => [e[0], mix(e[1], q), mix(e[2], q * 0.8), ...e.slice(3)]);
    if (me) {
      Object.assign(HERO, n);
      p.wear = null;
      if (PL.on && PL.on.hd) PL.on.hd.wear = null;
    } else {
      const now = { umb: p.o.umb, phone: p.o.phone, bag: p.o.bag, prop: p.o.prop };
      p.o = s ? Object.assign({}, O, n, now) : Object.assign(O, now);
    }
    if (!s) {
      p.dy = null;
      WPN.stained.delete(p);
    }
  }
  const HOLISAY = ['Bura na mano, Holi hai!', 'Arre! My good shirt!', 'Oho! Wait, I have some too!', 'Rang barse, bhai!'];
  /* half of them laugh, some come after you with colour of their own, a few just leave */
  function laughBrain(p, dt) {
    p.lt -= dt;
    p.sp = 0;
    p.st = p.lk;
    p.yaw = dampA(p.yaw, Math.atan2(PL.x - p.x, PL.z - p.z), 6, dt);
    if (p.lt < 0) {
      p.brain = p.br0 || null;
      p.st = p.st0 || 'idle';
      if (p.moved) {
        p.mode = 'flee';
        p.fx = p.x - PL.x;
        p.fz = p.z - PL.z;
        p.tm = 0.6;
        p.moved = 0;
      }
    }
  }
  function colourBrain(p, dt) {
    p.lt -= dt;
    const dx = PL.x - p.x,
      dz = PL.z - p.z,
      d = hyp(dx, dz) || 1;
    p.moved = 1;
    p.cross = false;
    p.yaw = dampA(p.yaw, Math.atan2(dx, dz), 9, dt);
    if (d > 1.35) {
      p.st = 'walk';
      p.sp = damp(p.sp, 5.1, 6, dt);
      p.x += Math.sin(p.yaw) * p.sp * dt;
      p.z += Math.cos(p.yaw) * p.sp * dt;
      pushOut(p, 0.32);
      p.y = damp(p.y, Math.max(-0.2, groundAt(p.x, p.z, p.y)), 14, dt);
      p.onWalk = p.y > 0.1;
    } else if (!PL.on) {
      const c = Math.floor(rng() * 4);
      dye(PL.person, HUES[c], 0.5);
      puffs(PL.x, PL.y + 1.4, PL.z, 16, HUES[c], { sp: 1.6, life: 1.1, sz: 0.16, a: 0.75, up: 0.5 });
      ZAP.poof(PL.x, PL.z);
      ZAP.laugh(p.x, p.z);
      sayLoose(p.o.k === 'f' ? 'Neighbour' : 'Passer-by', 'Ha! Now we are even. Holi hai!');
      p.brain = laughBrain;
      p.lt = 3;
      p.lk = 'cheer';
      return;
    }
    if (p.lt < 0 || (PL.on && d > 9)) {
      p.brain = laughBrain;
      p.lt = 2;
      p.lk = 'listen';
    }
  }
  const sayLoose = (w, t) => {
    if (!UI.talking && !(GAME.active && GAME.active.run) && GAME.t > WPN.quiet) {
      WPN.quiet = GAME.t + 7;
      UI.say(w, t, 2.6);
    }
  };
  function holi(p, i, wet) {
    if (p.hold && !p.foe) return;
    dye(p, HUES[i], wet ? 0.38 : 0.66);
    if (p.foe || p.cop) {
      if (lying(p)) return;
      p.st = 'cower';
      p.at = 0;
      p.stun = wet ? 0.9 : 2.6;
      p.wind = p.rec = 0;
      if (p.foe) {
        p.mad = true;
        PL.fightT = 4;
      } else addHeat(0.4, p.cop ? 'colour' : 'shove');
      return;
    }
    if (p.friend || p.st === 'down' || p.brain === colourBrain) return;
    const r = rng();
    if (p.brain !== laughBrain) {
      p.br0 = p.brain;
      p.st0 = p.st;
    }
    if (p.brain && p.brain !== laughBrain) return;
    if (r < 0.52) {
      p.brain = laughBrain;
      p.lt = 3 + rng() * 2;
      p.lk = rng() < 0.5 ? 'cheer' : 'dance';
      ZAP.laugh(p.x, p.z);
      if (r < 0.2) sayLoose('Passer-by', HOLISAY[0]);
    } else if (r < 0.82) {
      if (p.st === 'sit') p.y = CURB;
      p.brain = colourBrain;
      p.lt = 8 + rng() * 4;
      SND.shout(p);
      sayLoose('Passer-by', HOLISAY[2]);
    } else {
      p.mode = 'flee';
      p.fx = p.x - PL.x;
      p.fz = p.z - PL.z;
      p.tm = 5;
      if (p.st === 'sit') p.y = CURB;
      SND.shout(p);
      sayLoose('Passer-by', HOLISAY[1]);
    }
  }
  /* a steel ball stings: crews reel, anyone else drops what they hold and runs */
  function sting(p, y, nx, nz) {
    if (p.st === 'down') {
      ZAP.pock(p.x, p.z, 0.6);
      return;
    }
    /* he has had enough, and he pays only once */ if (p.friend || (p.hold && !p.foe)) {
      if (p.friend) sayLoose('Cabbie', 'Arre Arjun, that was my ear!');
      return;
    }
    const head = y > p.y + 1.46 * (p.o.size || 1);
    ZAP.pock(p.x, p.z, head ? 1.2 : 0.9);
    AIM.mark = head ? 0.3 : 0.18;
    AIM.markH = head;
    if (p.foe || p.cop) {
      hitPed(p, (head ? 25 : 13) * tune.damage_dealt, nx, nz, 1.4, 'sling');
      if (!lying(p)) p.stun = head ? 0.95 : 0.5;
      if (p.cop) addHeat(0.7, 'officer');
      else for (const q of PEDS) if (q.foe && q.turf === p.turf && !q.mad && hyp(q.x - p.x, q.z - p.z) < 18) q.mad = true;
      loopEv('result');
      return;
    }
    if (p.st === 'sit') p.y = CURB;
    hitPed(p, 7, nx, nz, 1, 'sling');
    if (p.st !== 'down') {
      p.mode = 'flee';
      p.fx = nx + (rng() - 0.5);
      p.fz = nz + (rng() - 0.5);
      p.tm = 7;
    }
    if (rng() < 0.45) {
      const it = rng();
      newItem(it < 0.6 ? 'cash' : it < 0.8 ? 'vada' : 'water', p.x, p.y + 0.9, p.z, rng() * TAU, {
        amt: 20 + Math.floor(rng() * 9) * 10,
        fly: true,
        vx: nx * 1.2,
        vy: 1.2,
        vz: nz * 1.2,
      });
    }
    SND.shout(p);
    scare(p.x, p.z, 7);
    addHeat(0.28, 'assault');
    loopEv('result');
  }
  const GLASSY = v => !v.S.two && v.type !== 'auto';
  /* anything small and hard against a vehicle */
  function pingVehicle(v, x, y, z, nx, nz, p) {
    dent(v, x, y, z, nx, nz, p, 'bat');
    v.hp = Math.max(0, v.hp - p * 0.8);
    if (v.hp <= 0) wreck(v);
    burst('spark', x, y, z, 5);
    const pane = GLASSY(v) && y > (v.y0 ?? v.y) + v.S.h * 0.6;
    if (pane) {
      ZAP.glass(x, z, 0.8);
      shards(x, y, z, -nx, -nz, 12);
    } else ZAP.ping(x, z);
    if (v.driver && v.ai !== 'player') {
      v.honk = 1.5;
      SND.horn3D(v);
      v.smash = (v.smash || 0) + 0.5;
      if (v.type === 'police') addHeat(0.6, 'ram');
      else {
        addHeat(0.12, 'damage');
        if (v.smash > 2.4 && (v.ai === 'lane' || v.ai === 'dyn')) driverOut(v);
      }
    } else if (v.ai === 'parked') alarm(v);
  }
  const shards = (x, y, z, nx, nz, n) => {
    for (let i = 0; i < n; i++)
      wbit({
        sp: 1,
        x: x + (fxr() - 0.5) * 0.2,
        y: y + (fxr() - 0.5) * 0.2,
        z: z + (fxr() - 0.5) * 0.2,
        vx: nx * (1 + fxr() * 2) + (fxr() - 0.5) * 2,
        vy: fxr() * 1.6,
        vz: nz * (1 + fxr() * 2) + (fxr() - 0.5) * 2,
        life: 0.5 + fxr() * 0.5,
        sz: 0.045,
        c: [0.55, 0.72, 0.78],
        g: 9,
        drag: 0.3,
        tw: 1,
      });
  };
  const decal = (k, x, z, s = 1, y) => {
    const g = y ?? groundAt(x, z, 1.2);
    if (g < -1) return;
    WPN.decal.push({ k, x, y: Math.max(0, g) + 0.006 + (WPN.decal.length % 9) * 0.0007, z, yaw: fxr() * TAU, s, t: 0 });
    if (WPN.decal.length > 44) WPN.decal.shift();
  };
  /* a real bang: knocks people over and vehicles about. r = reach in metres */
  function boom(x, y, z, o) {
    const r = o.r,
      D = q => Math.hypot(q.x - x, q.z - z),
      cops = PEDS.some(p => p.cop && D(p) < 60);
    let hits = 0;
    for (const p of PEDS) {
      const d = D(p);
      if (d > r || p.st === 'down' || p.friend || (p.hold && !p.foe) || Math.abs(p.y + 1 - y) > r) continue;
      const k = 1 - d / r,
        nx = (p.x - x) / (d || 1),
        nz = (p.z - z) / (d || 1);
      if (p.st === 'sit') p.y = CURB;
      hitPed(p, o.dmg * (0.35 + 0.65 * k) * tune.damage_dealt, nx, nz, o.kb * (0.4 + 0.6 * k), 'fire');
      hits++;
      if (p.cop) addHeat(0.9, 'officer');
      else if (!p.foe) {
        addHeat(0.4, 'assault');
        if (p.st !== 'down') {
          p.mode = 'flee';
          p.fx = nx;
          p.fz = nz;
          p.tm = 8;
        }
      }
    }
    if (!PL.on && !PL.dead) {
      const d = Math.hypot(PL.x - x, PL.y + 1 - y, PL.z - z);
      if (d < r * 0.75) hurtPlayer(o.dmg * 0.35 * (1 - d / r), PL.x - x, PL.z - z, d < r * 0.5);
    }
    vehiclesNear(x, z, r + 3, v => {
      const q = nearestOn(v, x, z),
        d = hyp(q[0] - x, q[1] - z);
      if (d > r) return;
      const k = 1 - d / r,
        l = Math.hypot(v.x - x, v.z - z) || 1,
        nx = (v.x - x) / l,
        nz = (v.z - z) / l;
      struck(v, q[0], q[1], nx, nz, 1.3 + o.pow * k);
      if (!(typeof LAW !== 'undefined' && LAW.mute)) v.harmT = GAME.t;
      const f = (o.pow * 0.32 * k) / v.H.mass;
      v.vx = (v.vx || 0) + nx * f;
      v.vz = (v.vz || 0) + nz * f;
      if (v.ai === 'lane' && k > 0.3) {
        v.ai = 'dyn';
        v.dt = 0;
        v.w = (rng() - 0.5) * 2;
      }
      if (S2(v) && v.driver && v.ai !== 'player' && k > 0.35) throwRider(v, -nx, -nz, 6);
    });
    for (const t of ITEMS.list.slice())
      if (D(t) < r) {
        const d = D(t) || 1;
        if (IT[t.k].brk === 1) smashItem(t);
        else {
          t.fly = true;
          t.vx = ((t.x - x) / d) * 4;
          t.vz = ((t.z - z) / d) * 4;
          t.vy = 3;
          t.w = 6;
        }
      }
    for (const p of PROPS)
      if (Math.abs(p.x - x) < r && Math.abs(p.z - z) < r && D(p) < r) {
        const d = D(p) || 1;
        knock(p, ((p.x - x) / d) * o.pow * 0.7, ((p.z - z) / d) * o.pow * 0.7);
      }
    alarmsNear(x, z, r * 6);
    startle(x, z, r * 6);
    shake(sat(1.2 - hyp(PL.x - x, PL.z - z) / 28) * o.shk);
    if (cops) addHeat(0.6, 'crackers');
    else if (!hits) addHeat(0.1, 'crackers');
    if (hits) loopEv('result');
  }
  const S2 = v => !!v.S.two;

  /* ---------- things in the air ---------- */
  const newShot = (k, x, y, z, vx, vy, vz, o) => {
    const s = Object.assign({ k, x, y, z, vx, vy, vz, t: 0, by: 'player', yaw: fxr() * TAU, spin: 0, hue: 0, lit: 0 }, o);
    WPN.shots.push(s);
    return s;
  };
  const HEAVY = { gulel: 0, ladi: 1, sutli: 1, dhuaan: 1, balloon: 1, gulal: 1 };
  /* speed needed to come down on a point; the arc drawn while aiming uses the same sum */
  function lobTo(h, p, out) {
    const dx = p[0] - h[0],
      dy = p[1] - h[1],
      dz = p[2] - h[2],
      d = hyp(dx, dz) || 0.01,
      t = clamp(d / 12.5, 0.38, 1.75),
      g = 11;
    let vx = dx / t,
      vz = dz / t,
      vy = dy / t + 0.5 * g * t;
    const s = Math.hypot(vx, vy, vz),
      m = 17.5;
    if (s > m) {
      const f = Math.sqrt(m * m * 0.5) / hyp(vx, vz);
      vx *= f;
      vz *= f;
      vy = Math.sqrt(m * m * 0.5);
    }
    out[0] = vx;
    out[1] = vy;
    out[2] = vz;
    return out;
  }
  function stepShot(s, dt) {
    s.t += dt;
    if (s.rest) return restShot(s, dt);
    const ro = s.k === 'rocket';
    if (ro) {
      const a = 1 + 5.5 * dt * sat(1 - s.t / 0.55);
      s.vx *= a;
      s.vy *= a;
      s.vz *= a;
      s.wob = (s.wob || fxr() * 9) + dt * 21;
      const w = 0.9 * Math.sin(s.wob) * sat(s.t * 2);
      s.x += Math.cos(Math.atan2(s.vx, s.vz)) * w * dt;
      s.y += 0.9 * Math.cos(s.wob) * dt * sat(s.t * 2);
      trailRocket(s, dt);
      if (s.t > (s.life || 1.7)) return burstRocket(s);
    } else s.vy -= (s.k === 'gulel' ? 9.8 : 11) * dt;
    if (s.k === 'sutli' && s.t > 2.3) return bang(s);
    const vl = Math.hypot(s.vx, s.vy, s.vz),
      L = vl * dt;
    if (vl < 0.01) return;
    const r = castRay(s.x, s.y, s.z, s.vx / vl, s.vy / vl, s.vz / vl, 0, L, s.by === 'player' ? PL.on : s.from);
    if (s.by !== 'player' && !PL.on && !PL.dead) {
      /* thrown at you */ const q = (L * 0.5) / vl,
        x = s.x + s.vx * q,
        z = s.z + s.vz * q,
        y = s.y + s.vy * q;
      if (hyp(x - PL.x, z - PL.z) < 0.45 && y > PL.y && y < PL.y + 1.9) return s.onYou ? (s.onYou(s), kill(s)) : hitShot(s, 'you', null);
    }
    if (!r.k) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.z += s.vz * dt;
      s.spin += (s.k === 'gulel' ? 0 : 7) * dt;
      if (s.y < SEA_Y) {
        burst('splash', s.x, SEA_Y, s.z, 8);
        SND.splash(0.3);
        kill(s);
      }
      if (s.t > 7) kill(s);
      return;
    }
    s.x = r.x + r.nx * 0.02;
    s.y = r.y + r.ny * 0.02;
    s.z = r.z + r.nz * 0.02;
    hitShot(s, r.k, r.o, r);
  }
  const kill = s => {
    const i = WPN.shots.indexOf(s);
    if (i >= 0) WPN.shots.splice(i, 1);
    s.dead = 1;
  };
  function hitShot(s, k, o, r) {
    const vl = hyp(s.vx, s.vz) || 1,
      nx = s.vx / vl,
      nz = s.vz / vl;
    switch (s.k) {
      case 'gulel':
        if (k === 'ped') {
          sting(o, s.y, nx, nz);
          kill(s);
        } else if (k === 'veh') {
          if (r.rider && o !== PL.on) {
            throwRider(o, -nx, -nz, 5);
            AIM.mark = 0.3;
            addHeat(0.35, 'assault');
          } else pingVehicle(o, s.x, s.y, s.z, nx, nz, 2.6);
          kill(s);
        } else if (k === 'item') {
          if (IT[o.k].brk === 1) {
            ZAP.glass(o.x, o.z);
            shards(o.x, o.y + 0.1, o.z, nx, nz, 16);
            smashItem(o);
            AIM.mark = 0.22;
            WPN.bottles = (WPN.bottles || 0) + 1;
            HOOK.bottle && HOOK.bottle(o);
          } else {
            o.fly = true;
            o.vx = nx * 3;
            o.vz = nz * 3;
            o.vy = 1.5;
            o.w = 5;
          }
          kill(s);
        } else if (k === 'prop') {
          knock(o, nx * 1.6, nz * 1.6);
          ZAP.ping(s.x, s.z);
          kill(s);
        } else {
          const w = k === 'wall' && brokePane(s, r);
          if (!w) {
            ZAP.chip(s.x, s.z);
            puffs(s.x, s.y, s.z, 5, [0.55, 0.5, 0.44], { sp: 0.6, life: 0.5, sz: 0.05, gr: 0.5, a: 0.5 });
          }
          if (!s.b && !w && k !== 'you') {
            s.b = 1;
            const d = s.vx * r.nx + s.vy * r.ny + s.vz * r.nz;
            s.vx = (s.vx - 2 * d * r.nx) * 0.3;
            s.vy = (s.vy - 2 * d * r.ny) * 0.3;
            s.vz = (s.vz - 2 * d * r.nz) * 0.3;
            s.t = 5.8;
          } else kill(s);
        }
        break;
      case 'rocket':
        burstRocket(s, k === 'veh' || k === 'ped' ? o : null);
        break;
      case 'balloon':
        splash(s, k === 'ped' ? o : null);
        break;
      case 'gulal':
        powder(s, k === 'ped' ? o : null);
        break;
      case 'dhuaan':
        kill(s);
        SND.clank(0.3);
        ZAP.chip(s.x, s.z, 1.3);
        ZAP.hiss(s.x, s.z);
        WPN.smoke.push({ x: s.x, y: Math.max(0, groundAt(s.x, s.z, s.y + 0.3)), z: s.z, t: 0, T: 17, r: 1, em: 0 });
        if (k === 'ped') sting(o, 0, nx, nz);
        break;
      default:
        /* crackers bounce, then lie there */ if (k === 'ped' || k === 'veh' || k === 'you') {
          s.vx *= -0.15;
          s.vz *= -0.15;
          s.vy = Math.min(s.vy, 0);
          s.x -= nx * 0.3;
          s.z -= nz * 0.3;
          if (k === 'veh') SND.thud(0.3);
          return;
        }
        const d = s.vx * r.nx + s.vy * r.ny + s.vz * r.nz,
          e = s.k === 'ladi' ? 0.12 : 0.34;
        s.vx = (s.vx - (1 + e) * d * r.nx) * 0.55;
        s.vy -= (1 + e) * d * r.ny;
        s.vz = (s.vz - (1 + e) * d * r.nz) * 0.55;
        SND.thud(0.2);
        if (r.ny > 0.5 && (Math.abs(s.vy) < 1.3 || s.k === 'ladi')) {
          s.rest = 1;
          s.y = groundAt(s.x, s.z, s.y + 0.3) + (s.k === 'sutli' ? 0.031 : 0.012);
          s.vx = s.vy = s.vz = 0;
          s.lit = 0;
          s.t0 = s.t;
        }
    }
  }
  /* on the ground with the fuse running */
  function restShot(s, dt) {
    if (s.k === 'sutli') {
      if (fxr() < dt * 30) sparks(s.x, s.y + 0.07, s.z, 2, COLS.gold, 1.2, { life: 0.18, sz: 0.03, g: 3 });
      s.fz = (s.fz || 0) - dt;
      if (s.fz < 0) {
        s.fz = 0.28;
        ZAP.fuse(s.x, s.z);
      }
      if (s.t > 2.3) bang(s);
      return;
    }
    if (s.k !== 'ladi') return kill(s);
    s.lit += dt;
    if (s.lit < 0.55) {
      if (fxr() < dt * 30) sparks(s.x, s.y + 0.03, s.z, 2, COLS.gold, 1, { life: 0.2, sz: 0.03 });
      return;
    }
    if (s.lit > 4.3) {
      decal('h_litter', s.x, s.z, 1.1);
      decal('h_scorch', s.x, s.z, 0.55);
      kill(s);
      return;
    }
    s.nx = (s.nx || 0) - dt;
    if (!s.go) {
      s.go = 1;
      startle(s.x, s.z, 17);
      alarmsNear(s.x, s.z, 9);
      if (PEDS.some(p => p.cop && hyp(p.x - s.x, p.z - s.z) < 45)) addHeat(0.35, 'crackers');
    }
    if (s.nx > 0) return;
    s.nx = 0.045 + fxr() * 0.07;
    const a = fxr() * TAU,
      q = fxr() * 0.55,
      x = s.x + Math.sin(a) * q,
      z = s.z + Math.cos(a) * q;
    ZAP.pop(x, z, 0.75 + fxr() * 0.4);
    sparks(x, s.y + 0.08, z, 7, fxr() < 0.3 ? COLS.white : COLS.fire, 3.4, { life: 0.16, sz: 0.07, g: 4 });
    wbit({ sp: 1, x, y: s.y + 0.1, z, vx: 0, vy: 0.3, vz: 0, life: 0.07, sz: 0.62, c: [3.2, 2.1, 0.9] });
    flashAt(x, s.y + 0.4, z, [1, 0.72, 0.38], 0.55, 0.09, 3.6);
    if (fxr() < 0.5) puffs(x, s.y + 0.1, z, 1, [0.62, 0.6, 0.57], { life: 1.6, sz: 0.22, a: 0.32, up: 0.9 });
    s.yaw += (fxr() - 0.5) * 0.8;
    s.x += (fxr() - 0.5) * 0.05;
    s.z += (fxr() - 0.5) * 0.05;
    for (const p of PEDS) {
      const d = hyp(p.x - s.x, p.z - s.z);
      if (d > 3.7 || lying(p) || p.friend || (p.hold && !p.foe)) continue;
      if ((p.foe || p.cop) && rng() < 0.42) {
        p.hp -= 1.6;
        p.st = p.hp > 0 && rng() < 0.5 ? 'hit' : 'cower';
        p.at = 0;
        p.stun = 0.5;
        p.wind = p.rec = 0;
        p.vx = ((p.x - s.x) / (d || 1)) * 1.6;
        p.vz = ((p.z - s.z) / (d || 1)) * 1.6;
        if (p.hp <= 0) {
          const h = p.hp;
          p.hp = 1;
          hitPed(p, 2, p.vx, p.vz, 3, 'fire');
        }
        if (p.foe) p.mad = true;
      }
    }
    if (!PL.on && hyp(PL.x - s.x, PL.z - s.z) < 1.1 && rng() < 0.3) hurtPlayer(2, PL.x - s.x, PL.z - s.z, false);
  }
  function bang(s) {
    kill(s);
    const { x, y, z } = s;
    ZAP.bang(x, z, 1);
    sparks(x, y + 0.2, z, 40, COLS.fire, 9, { life: 0.4, sz: 0.12, g: 9 });
    sparks(x, y + 0.2, z, 16, COLS.white, 5, { life: 0.22, sz: 0.2 });
    wbit({ sp: 1, x, y: y + 0.5, z, vx: 0, vy: 0, vz: 0, life: 0.12, sz: 2.6 * (0.35 + 0.65 * tune.flashes), c: [4, 2.7, 1.3] });
    puffs(x, y + 0.3, z, 20, [0.5, 0.48, 0.45], { sp: 3.4, life: 2.2, sz: 0.6, gr: 1.1, a: 0.5, up: 1.6 });
    flashAt(x, y + 0.5, z, [1, 0.74, 0.42], 1.8, 0.3, 9);
    decal('h_scorch', x, z, 1.35);
    boom(x, y + 0.4, z, { r: 5.4, dmg: 62, kb: 8, pow: 11, shk: 1 });
  }
  function trailRocket(s, dt) {
    const n = Math.max(1, Math.round(dt * 130));
    for (let i = 0; i < n; i++) {
      const q = (-i / n) * dt;
      wbit({
        sp: 1,
        x: s.x + s.vx * q,
        y: s.y + s.vy * q,
        z: s.z + s.vz * q,
        vx: -s.vx * 0.1 + (fxr() - 0.5) * 1.4,
        vy: -s.vy * 0.1 + (fxr() - 0.5) * 1.4,
        vz: -s.vz * 0.1 + (fxr() - 0.5) * 1.4,
        life: 0.32 + fxr() * 0.4,
        sz: 0.13,
        c: fxr() < 0.7 ? COLS.gold : COLS.fire,
        g: 2.5,
        drag: 2,
        tw: 1,
      });
    }
    if (fxr() < 0.7) puffs(s.x, s.y, s.z, 1, [0.66, 0.64, 0.62], { sp: 0.3, life: 1.3, sz: 0.1, gr: 0.6, a: 0.32, up: 0.15 });
    wbit({ sp: 1, x: s.x, y: s.y, z: s.z, vx: 0, vy: 0, vz: 0, life: 0.05, sz: 0.75, c: [3, 1.9, 0.8] });
    if (s.y < 5 && fxr() < 0.6) flashAt(s.x, s.y, s.z, [1, 0.7, 0.35], 0.35, 0.1, 4);
  }
  function burstRocket(s, on) {
    kill(s);
    const C = [COLS.red, COLS.green, COLS.blue, COLS.pink, COLS.gold],
      a = C[Math.floor(fxr() * 5)],
      b = C[Math.floor(fxr() * 5)],
      { x, y, z } = s;
    ZAP.bang(x, z, 0.62);
    ZAP.crackle(x, z);
    sparks(x, y, z, 72, a, 11, { life: 0.95, sz: 0.17, g: 3.4, drag: 2.0, tw: 1 });
    sparks(x, y, z, 42, b, 6.5, { life: 1.1, sz: 0.15, g: 3, drag: 1.7 });
    sparks(x, y, z, 20, COLS.white, 4, { life: 0.3, sz: 0.25 });
    wbit({
      sp: 1,
      x,
      y,
      z,
      vx: 0,
      vy: 0,
      vz: 0,
      life: 0.13,
      sz: 2.4 * (0.35 + 0.65 * tune.flashes),
      c: [a[0] * 1.4, a[1] * 1.4, a[2] * 1.4],
    });
    puffs(x, y, z, 10, [0.6, 0.58, 0.57], { sp: 2.2, life: 1.8, sz: 0.4, a: 0.3 });
    const m = Math.max(...a);
    flashAt(
      x,
      y,
      z,
      a.map(v => v / m),
      1.5,
      0.45,
      9,
    );
    if (y < 6) boom(x, y, z, { r: 4.3, dmg: 40, kb: 7, pow: 8, shk: 0.75 });
    else startle(x, z, 14);
    if (y < 1.2) decal('h_scorch', x, z, 0.9);
    if (on && on.foe) AIM.mark = 0.3;
  }
  function splash(s, on) {
    kill(s);
    const c = HUES[s.hue],
      y = s.y;
    ZAP.splash(s.x, s.z);
    for (let i = 0; i < 26; i++) {
      const a = fxr() * TAU,
        q = 1 + fxr() * 3.4;
      wbit({
        x: s.x,
        y,
        z: s.z,
        vx: Math.sin(a) * q,
        vy: 0.6 + fxr() * 2.6,
        vz: Math.cos(a) * q,
        life: 0.45 + fxr() * 0.3,
        sz: 0.05 + fxr() * 0.05,
        gr: 0.28,
        c: c.map(v => v * 1.2 + 0.1),
        a: 0.75,
        g: 10,
        drag: 0.4,
      });
    }
    decal('h_splat' + s.hue, s.x, s.z, 0.75);
    if (s.by !== 'player') {
      if (hyp(PL.x - s.x, PL.z - s.z) < 1.6) dye(PL.person, c, 0.3);
      return;
    }
    for (const p of PEDS)
      if (p === on || (p.st !== 'down' && hyp(p.x - s.x, p.z - s.z) < 1.15 && Math.abs(p.y - s.y) < 2)) holi(p, s.hue, true);
  }
  function powder(s, on) {
    kill(s);
    const c = HUES[s.hue];
    ZAP.poof(s.x, s.z);
    puffs(
      s.x,
      s.y,
      s.z,
      34,
      c.map(v => v * 1.15 + 0.02),
      { sp: 2.3, life: 2.1, sz: 0.22, gr: 0.85, a: 0.8, up: 0.8, drag: 2.4, g: 0.15, r: 0.2 },
    );
    decal('h_splat' + s.hue, s.x, s.z, 1.15);
    for (const p of PEDS)
      if (p === on || (p.st !== 'down' && hyp(p.x - s.x, p.z - s.z) < 2.1 && Math.abs(p.y - s.y) < 2)) holi(p, s.hue, false);
  }
  /* smoke hides you from everybody and makes whoever stands in it cough */
  function stepSmoke(dt) {
    for (let i = WPN.smoke.length - 1; i >= 0; i--) {
      const s = WPN.smoke[i];
      s.t += dt;
      if (s.t > s.T) {
        WPN.smoke.splice(i, 1);
        decal('h_scorch', s.x, s.z, 0.5);
        continue;
      }
      s.r = 6.2 * smooth(0, 3.2, s.t) * (1 - 0.55 * smooth(s.T - 4, s.T, s.t));
      s.em -= dt;
      const near = hyp(s.x - camera.position.x, s.z - camera.position.z) < 120;
      while (s.em < 0) {
        s.em += 0.075;
        if (!near || s.t > s.T - 2.4) continue;
        const a = fxr() * TAU,
          r = Math.sqrt(fxr()) * s.r * 0.62,
          g = 0.46 + fxr() * 0.12;
        wbit({
          x: s.x + Math.sin(a) * r,
          y: s.y + 0.25 + fxr() * 1.1,
          z: s.z + Math.cos(a) * r,
          vx: Math.sin(a) * 0.5 + 0.15,
          vy: 0.3 + fxr() * 0.35,
          vz: Math.cos(a) * 0.5,
          life: 3.4 + fxr() * 1.6,
          sz: 0.9 + fxr() * 0.5,
          gr: 0.62,
          c: [g, g * 0.98, g * 0.95],
          a: 0.6,
          g: -0.02,
          drag: 0.5,
        });
      }
      s.ck = (s.ck || 0) - dt;
      if (s.ck < 0) {
        s.ck = 0.45;
        for (const p of PEDS)
          if (!lying(p) && !p.friend && !(p.hold && !p.foe) && hyp(p.x - s.x, p.z - s.z) < s.r * 0.8) {
            if (p.foe || p.cop) {
              p.st = 'cower';
              p.at = 0;
              p.stun = 0.75;
              p.wind = p.rec = 0;
              if (fxr() < 0.3) ZAP.cough(p.x, p.z);
            } else if (p.mode !== 'flee' && !p.brain) {
              if (p.st === 'sit') p.y = CURB;
              p.mode = 'flee';
              p.fx = p.x - s.x + 0.01;
              p.fz = p.z - s.z;
              p.tm = 4;
              if (fxr() < 0.4) ZAP.cough(p.x, p.z);
            }
          }
      }
    }
  }

  /* ---------- panes that break: every wall the city builder puts up is remembered, so a stone can find the window it went through ---------- */
  const PANE = { w: new Buf(Float32Array, 65536), g: new Grid(20), n: 0, tex: null, hole: [], m: null };
  {
    const keep = (x0, z0, x1, z1, y0, y1, u0, u1, v0, v1, lay, kind) => {
      if (kind > 1.5 || y1 - y0 < 1.8 || hyp(x1 - x0, z1 - z0) < 1.2) return;
      const o = PANE.w;
      o.need(12);
      const a = o.a,
        n = o.n;
      a[n] = x0;
      a[n + 1] = z0;
      a[n + 2] = x1;
      a[n + 3] = z1;
      a[n + 4] = y0;
      a[n + 5] = y1;
      a[n + 6] = u0;
      a[n + 7] = u1;
      a[n + 8] = v0;
      a[n + 9] = v1;
      a[n + 10] = lay;
      a[n + 11] = kind;
      o.n += 12;
      PANE.g.addBox(Math.min(x0, x1) - 0.3, Math.min(z0, z1) - 0.3, Math.max(x0, x1) + 0.3, Math.max(z0, z1) + 0.3, PANE.n++);
    };
    const W = FB.prototype.wall,
      N = FB.prototype.wallN;
    FB.prototype.wall = function (...a) {
      keep(...a);
      return W.apply(this, a);
    };
    if (N)
      FB.prototype.wallN = function (A, B, n0, n1, y0, y1, ...r) {
        keep(A[0], A[1], B[0], B[1], y0, y1, ...r);
        return N.call(this, A, B, n0, n1, y0, y1, ...r);
      };
  }
  HOOK.load.push(async () => {
    const t = GU.uFacA.value,
      d = t && t.image;
    PANE.tex = d && d.data && d.data.length > 1024 ? d : null;
    const g = new THREE.BufferGeometry(),
      R = RNG(31),
      p = [0, 0, 0],
      c = [0.012, 0.013, 0.015],
      ix = [],
      N = 13;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * TAU,
        r = 0.11 + 0.1 * R();
      p.push(Math.cos(a) * r, Math.sin(a) * r, 0);
      c.push(0.012, 0.013, 0.015);
      ix.push(0, 1 + i, 1 + ((i + 1) % N));
    }
    /* cracks running out from the hole */ for (let i = 0; i < 15; i++) {
      const a = (i / 15) * TAU + R.r(-0.15, 0.15),
        l = R.r(0.24, 0.58),
        w = 0.0035,
        b = p.length / 3,
        cx = Math.cos(a),
        sy = Math.sin(a);
      p.push(cx * 0.1 - sy * w, sy * 0.1 + cx * w, 0, cx * 0.1 + sy * w, sy * 0.1 - cx * w, 0, cx * l, sy * l, 0);
      for (let k = 0; k < 3; k++) c.push(0.72, 0.8, 0.82);
      ix.push(b, b + 1, b + 2);
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute(
      'normal',
      new THREE.Float32BufferAttribute(
        p.map((v, i) => (i % 3 === 2 ? 1 : 0)),
        3,
      ),
    );
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    g.setIndex(ix);
    /* the painted window lies up to half a metre behind the wall face it is drawn on, so the hole is pulled forward to show */ const m =
      (PANE.m = new THREE.InstancedMesh(
        g,
        patch(
          std({
            vertexColors: true,
            side: THREE.DoubleSide,
            roughness: 0.35,
            polygonOffset: true,
            polygonOffsetFactor: -2,
            polygonOffsetUnits: -900,
          }),
          'pane',
          {},
        ),
        40,
      ));
    m.count = 0;
    m.visible = false;
    m.frustumCulled = false;
    m.layers.set(LAYER_NOREF);
    scene.add(m);
  });
  function brokePane(s, r) {
    const T = PANE.tex;
    if (!T || s.y < 1) return false;
    const l = PANE.g.at(s.x, s.z);
    if (!l) return false;
    const a = PANE.w.a;
    for (const i of l) {
      const o = i * 12,
        ex = a[o + 2] - a[o],
        ez = a[o + 3] - a[o + 1],
        L = hyp(ex, ez),
        t = ((s.x - a[o]) * ex + (s.z - a[o + 1]) * ez) / (L * L),
        d = Math.abs((s.x - a[o]) * ez - (s.z - a[o + 1]) * ex) / L;
      if (t < 0 || t > 1 || d > 0.45 || s.y < a[o + 4] || s.y > a[o + 5]) continue;
      const u = lerp(a[o + 6], a[o + 7], t),
        v = lerp(a[o + 8], a[o + 9], (s.y - a[o + 4]) / (a[o + 5] - a[o + 4])),
        S = T.width,
        px = Math.floor(((((u * 0.25) % 1) + 1) % 1) * S),
        py = Math.floor(((((v * 0.25) % 1) + 1) % 1) * S),
        al = T.data[(a[o + 10] * S * S + py * S + px) * 4 + 3];
      if (al < 90) return false;
      const nx = -ez / L,
        nz = ex / L,
        y = Math.atan2(nx, nz);
      if (PANE.hole.length > 39) PANE.hole.shift();
      PANE.hole.push([s.x + nx * 0.02, s.y, s.z + nz * 0.02, y, fxr() * TAU, 0.8 + fxr() * 0.5]);
      PANE.dirty = 1;
      ZAP.glass(s.x, s.z, 1.1);
      shards(s.x, s.y, s.z, nx, nz, 22);
      AIM.mark = 0.15;
      if (rng() < 0.35)
        sayLoose(
          'From the window',
          ['Who threw that? I am calling the watchman!', 'Arre! That was a new pane!', 'Go and play in the maidan!'][Math.floor(rng() * 3)],
        );
      addHeat(0.14, 'damage');
      if (typeof lawNoise === 'function') lawNoise(s.x, s.z, 24, 'glass');
      scare(s.x, s.z, 8);
      return true;
    }
    return false;
  }

  /* ---------- ammunition, picking and holstering ---------- */
  const armNow = () => WPN.cur || (PL.weapon === 'bat' ? 'melee' : 'fist'),
    slotOf = a => (a === 'fist' ? 1 : a === 'melee' ? 2 : ARMS[a].slot);
  function stowMelee() {
    if (PL.item && IT[PL.item].w) {
      PL.stow = PL.item;
      PL.stowLife = PL.itemLife;
      PL.item = null;
    } else if (PL.item) letGo();
    PL.weapon = 'fist';
  }
  function takeArm(a, quiet) {
    const was = armNow();
    if (a === was && a !== 'melee') return true;
    if (a === 'fist') {
      stowMelee();
      WPN.cur = null;
    } else if (a === 'melee') {
      if (PL.item && !IT[PL.item].w) letGo();
      if (!PL.item) {
        if (PL.stow) {
          PL.item = PL.stow;
          PL.itemLife = PL.stowLife;
          PL.stow = null;
        } else if (!PL.hasBat) {
          if (!quiet) UI.toast('Nothing to swing yet. Pick up a rod, a stick or a plank');
          return false;
        }
      }
      PL.weapon = 'bat';
      WPN.cur = null;
    } else {
      if (PL.on && !ARMS[a].lob) {
        if (!quiet) UI.toast('Only things you can throw work from a vehicle');
        return false;
      }
      stowMelee();
      WPN.cur = a;
      AIM.draw = 0;
      AIM.cool = 0.25;
      AIM.cd = 1;
      if (a === 'balloon' || a === 'gulal') WPN.hue = Math.floor(fxr() * 4);
    }
    if (was !== armNow()) WPN.last = was;
    UI.weapon();
    if (!quiet) SND.ui && SND.ready() && SND.ui(0);
    return true;
  }
  function giveArm(a, n) {
    const A = ARMS[a],
      h = WPN.ammo[a] || 0;
    WPN.ammo[a] = Math.min(A.max, h + n);
    UI.weapon();
    return WPN.ammo[a] - h;
  }
  function useArm(a) {
    WPN.ammo[a]--;
    UI.weapon();
    if (WPN.ammo[a] > 0) return;
    if (a === 'balloon' && WPN.ammo.gulal > 0) WPN.cur = 'gulal';
    else if (a === 'gulal' && WPN.ammo.balloon > 0) WPN.cur = 'balloon';
    UI.weapon();
  }
  /* for missions and scenes. armsOff(true) puts everything away and switches the wheel, the sight and the keys off until armsOff(false) */
  function armsOff(b) {
    WPN.off = !!b;
    if (b) {
      closeWheel(false);
      AIM.want = AIM.held = AIM.on = false;
      AIM.k = AIM.z = AIM.hip = AIM.fire = 0;
      if (WPN.cur) {
        WPN.offCur = WPN.cur;
        WPN.cur = null;
      }
    } else if (WPN.offCur) {
      if (!PL.on && !WPN.cur && !PL.item) WPN.cur = WPN.offCur;
      WPN.offCur = null;
    }
    UI.weapon();
  }
  function loseArm(a, n = 1e9) {
    WPN.ammo[a] = Math.max(0, (WPN.ammo[a] || 0) - n);
    if (WPN.cur === a && !WPN.ammo[a]) WPN.cur = null;
    UI.weapon();
  }
  /* a mission can lend a fixed kit and give the player's own back afterwards: const k = armsKeep(); ...; armsKeep(k) */
  function armsKeep(k) {
    if (!k) return { a: Object.assign({}, WPN.ammo), c: WPN.cur };
    Object.assign(WPN.ammo, k.a);
    WPN.cur = k.c;
    UI.weapon();
  }
  /* a row of bottles and two short lines of help. Use it as yield aimLesson() in a mission, or on its own; true once enough of them are broken */
  function aimLesson(need = 3, x, z, yaw = CAM.yaw) {
    if (x === undefined) {
      let d = 10;
      while (d > 4 && !clearSight(PL.x, PL.y + 1, PL.z, PL.x + Math.sin(yaw) * d, PL.y + 0.6, PL.z + Math.cos(yaw) * d, false)) d -= 1;
      x = PL.x + Math.sin(yaw) * d;
      z = PL.z + Math.cos(yaw) * d;
    }
    giveArm('gulel', Math.max(0, 25 - WPN.ammo.gulel));
    takeArm('gulel', true);
    const c = Math.cos(yaw),
      s = Math.sin(yaw),
      mine = [];
    for (const q of [-0.75, 0, 0.75]) {
      const X = x + c * q,
        Z = z - s * q,
        y = Math.max(0, groundAt(X, Z, PL.y + 0.4));
      newItem('crate', X, y, Z, yaw, { keep: 1 });
      for (const e of [-0.17, 0.17]) mine.push(newItem('bottle', X + c * e, y + 0.43, Z - s * e, yaw + e, { tilt: 0, keep: 1 }));
    }
    let t = 0,
      last = '';
    const total = mine.length;
    return dt => {
      t += dt;
      const left = mine.filter(b => ITEMS.list.includes(b)).length,
        hit = total - left,
        o =
          hit >= need
            ? ''
            : AIM.z > 0.55
              ? '{fire} to let go  ·  ' + (need - hit) + ' more bottle' + (need - hit > 1 ? 's' : '')
              : 'Hold {aim} and put the cross on a bottle';
      if (o !== last) {
        last = o;
        UI.obj(o);
      }
      if (WPN.ammo.gulel < 3) giveArm('gulel', 10);
      return hit >= need || t > 120;
    };
  }
  HOOK.save.arms = {
    get: () => ({ a: WPN.ammo, c: WPN.cur }),
    set: s => {
      if (!s) return;
      Object.assign(WPN.ammo, s.a);
      WPN.cur = s.c && ARMS[s.c] ? s.c : null;
    },
  };

  /* ---------- aiming ---------- */
  const canAim = () =>
    WPN.cur &&
    !WPN.off &&
    !PL.on &&
    !PL.dead &&
    !PL.sea &&
    !PL.air &&
    PL.person.st !== 'down' &&
    !(GAME.lock > 0) &&
    !(PL.pickT > 0) &&
    !(PL.net > 0) &&
    !PL.mo;
  {
    const ri = readInput;
    readInput = function (dt) {
      ri(dt);
      const w = WPN.cur && !PL.on;
      if (PL.on && WPN.cur && (IN.block || (PAD.on && PAD.b[4] > 0.5))) AIM.vehT = 0.25;
      AIM.held = !!(w && IN.block);
      if (w) IN.block = false;
      AIM.hip = Math.max(0, AIM.hip - dt);
      AIM.fire = Math.max(0, AIM.fire - dt);
      AIM.want = AIM.held || AIM.hip > 0;
      if (AIM.k > 0.3 && AIM.held) {
        IN.run = false;
        const l = hyp(IN.mx, IN.my);
        if (l > 0.1) {
          const f = (Math.min(1, l) * 0.64) / l;
          IN.mx *= f;
          IN.my *= f;
        }
      }
      if (AIM.z > 0.05) {
        const s = lerp(1, PAD.on ? 0.5 : 0.62, AIM.z);
        MOUSE.dx *= s;
        MOUSE.dy *= s;
      }
      aimAssist(dt);
    };
    /* with a pad the sight settles on whoever is nearest to it; push the stick to leave, flick it for the next one */
    function aimAssist(dt) {
      const A = AIM;
      if (!PAD.on || !A.held || !canAim()) {
        A.lock = null;
        A.lockT = 0;
        return;
      }
      const push = Math.max(Math.abs(PAD.rx), Math.abs(PAD.ry));
      A.lockT -= dt;
      if (A.lock && (lying(A.lock) || A.lock.gone || hyp(A.lock.x - PL.x, A.lock.z - PL.z) > 45)) A.lock = null;
      if (push > 0.75 && A.lock) {
        A.skip = A.lock;
        A.lock = null;
        A.lockT = 0.22;
      }
      if (!A.lock && A.lockT <= 0 && push < 0.5) {
        const t = bestTarget(0.42, 42, A.skip);
        if (t) {
          A.lock = t;
          A.skip = null;
          rumble(0, 0.25, 40);
        }
      }
      if (A.lock && push < 0.6) {
        const p = A.lock,
          c = camera.position,
          d = hyp(p.x - c.x, p.z - c.z),
          y = p.y + 1.22;
        CAM.yaw = dampA(CAM.yaw, Math.atan2(p.x - c.x, p.z - c.z), 9, dt);
        CAM.pitch = damp(CAM.pitch, clamp(Math.atan2(y - c.y, d), -1, 0.5), 9, dt);
      }
    }
  }
  /* whoever stands closest to the middle of the picture, crews and police first */
  /* a constable on his round is not a target that offers itself */ const BEAT = {
    beat: 1,
    curious: 1,
    ask: 1,
    giveup: 1,
    board: 1,
    event: 1,
  };
  function bestTarget(cone, far, skip) {
    if (SET.aimh === 0) return null;
    const c = camera.position;
    let b = cone,
      f = null;
    for (const p of PEDS) {
      if (p === skip || lying(p) || p.friend || (p.hold && !p.foe)) continue;
      const dx = p.x - c.x,
        dz = p.z - c.z,
        d = hyp(dx, dz);
      if (d > far || d < 1.5) continue;
      const a = Math.abs(wrapA(Math.atan2(dx, dz) - CAM.yaw)) + (p.foe || (p.cop && !BEAT[p.duty]) ? 0 : p.cop ? 0.3 : 0.16) + d * 0.002;
      if (a < b && clearSight(c.x, c.y, c.z, p.x, p.y + 1.3, p.z)) {
        b = a;
        f = p;
      }
    }
    return f;
  }
  const _ad = new V3(),
    _lv = [0, 0, 0];
  /* where the shot will go: the thing under the cross, as seen by the camera */
  function aimPoint() {
    const A = AIM,
      c = camera.position,
      arm = ARMS[WPN.cur];
    _ad.set(0, 0, -1).applyQuaternion(camera.quaternion);
    const t0 = PL.on ? 3 : Math.max(0.6, CAM.dist + 0.35),
      r = castRay(c.x, c.y, c.z, _ad.x, _ad.y, _ad.z, t0, arm && arm.lob ? 34 : 95, PL.on);
    A.pt[0] = r.x;
    A.pt[1] = r.y;
    A.pt[2] = r.z;
    A.hit = r.k;
    A.ref = r.k === 'ped' || r.k === 'veh' ? r.o : null;
    A.dist = r.t;
    if (!A.held && !(r.k === 'ped' && (r.o.foe || r.o.cop))) {
      /* a snap shot finds its own mark */ const p = bestTarget(0.34, arm.lob ? 18 : 34);
      if (p) {
        A.pt[0] = p.x;
        A.pt[1] = p.y + 1.15;
        A.pt[2] = p.z;
        A.ref = p;
        A.hit = 'ped';
      }
    }
    if (arm && arm.lob && A.ref && A.hit === 'ped') {
      const p = A.ref,
        d = hyp(p.x - PL.x, p.z - PL.z),
        t = clamp(d / 12.5, 0.38, 1.75);
      A.pt[0] += clamp(p.vx || Math.sin(p.yaw) * (p.sp || 0), -4, 4) * t * 0.6;
      A.pt[2] += clamp(p.vz || Math.cos(p.yaw) * (p.sp || 0), -4, 4) * t * 0.6;
    }
  }
  const handPos = () =>
    GAME.t - WPN.handT < 0.4 && WPN.hand ? WPN.hand : [PL.x + Math.sin(CAM.yaw) * 0.4, PL.y + 1.5, PL.z + Math.cos(CAM.yaw) * 0.4];
  function release() {
    const k = WPN.cur,
      A = ARMS[k];
    aimPoint();
    const h = handPos().slice(),
      p = AIM.pt;
    AIM.cd = AIM.cool = A.cd;
    AIM.fire = 0;
    AIM.draw = 0;
    AIM.since = 0;
    if (!GAME.freeAmmo) useArm(k);
    loopEv('act');
    rumble(0.12, 0.35, 70);
    if (k === 'gulel') {
      const dx = p[0] - h[0],
        dy = p[1] - h[1],
        dz = p[2] - h[2],
        d = Math.hypot(dx, dy, dz) || 1,
        v = 52,
        t = d / v,
        e = AIM.held ? 0.0035 : 0.016,
        q = () => (rng() + rng() - 1) * e * d;
      newShot(k, h[0], h[1], h[2], (dx + q()) / t, (dy + q()) / t + 4.9 * t, (dz + q()) / t);
      ZAP.twang(h[0], h[2]);
      AIM.kick = 0.4;
    } else if (k === 'rocket') {
      const dx = p[0] - h[0],
        dy = p[1] - h[1],
        dz = p[2] - h[2],
        d = Math.hypot(dx, dy, dz) || 1,
        v = 13;
      newShot(k, h[0], h[1], h[2], (dx / d) * v, (dy / d) * v, (dz / d) * v, { life: clamp(d / 27 + 0.25, 0.5, 1.9) + (AIM.hit ? 1 : 0) });
      ZAP.whistle(h[0], h[2]);
      sparks(h[0], h[1], h[2], 22, COLS.gold, 3, { life: 0.35, sz: 0.08 });
      puffs(h[0], h[1], h[2], 6, [0.7, 0.68, 0.66], { sp: 1, life: 1.3, sz: 0.14, a: 0.45 });
      flashAt(h[0], h[1], h[2], [1, 0.72, 0.4], 0.9, 0.22, 5);
      AIM.kick = 1;
      shake(0.18);
      startle(PL.x, PL.z, 7);
    } else {
      lobTo(h, p, _lv);
      newShot(k, h[0], h[1], h[2], _lv[0], _lv[1], _lv[2], { hue: WPN.hue });
      SND.whoosh(0.8);
      if (k === 'ladi' || k === 'sutli') sparks(h[0], h[1], h[2], 6, COLS.gold, 1.4, { life: 0.25, sz: 0.04 });
      if (k === 'balloon' || k === 'gulal') WPN.hue = Math.floor(rng() * 4);
    }
  }
  /* hospitals, schools, places of worship: hands stay down there */
  function hushed() {
    if (PL.ride) {
      if (!(WPN.hushT > GAME.t)) {
        WPN.hushT = GAME.t + 4;
        UI.toast('Not in here, among all these people');
        ZAP.click();
      }
      return true;
    }
    const q = typeof LAW !== 'undefined' && LAW.quietAt && LAW.quietAt(PL.x, PL.z);
    if (!q) return false;
    if (!(WPN.hushT > GAME.t)) {
      WPN.hushT = GAME.t + 4;
      UI.toast('Silence zone: ' + q.n + '. Not here');
      ZAP.click();
    }
    return true;
  }
  /* out of the window of whatever you drive */
  function tossOut() {
    const v = PL.on,
      k = WPN.cur;
    if (!v || !k || AIM.cool > 0 || GAME.lock > 0 || PL.dead) return false;
    if (!ARMS[k].lob) {
      UI.toast('Only things you can throw work from a vehicle');
      return false;
    }
    if (!(WPN.ammo[k] > 0)) {
      emptyArm(k);
      return false;
    }
    if (hushed()) return false;
    AIM.held = true;
    const s = wrapA(CAM.yaw - v.yaw) > 0 ? 1 : -1,
      q = toWorld(v, s * (v.S.hw + 0.25), v.S.drv ? v.S.drv[2] : 0);
    WPN.hand = [q[0], v.y0 + Math.min(1.25, v.S.h * 0.72), q[1]];
    WPN.handT = GAME.t;
    aimPoint();
    const h = WPN.hand;
    AIM.cool = AIM.cd = ARMS[k].cd;
    if (!GAME.freeAmmo) useArm(k);
    lobTo(h, AIM.pt, _lv);
    newShot(k, h[0], h[1], h[2], _lv[0] + v.vx * 0.55, _lv[1], _lv[2] + v.vz * 0.55, { hue: WPN.hue });
    WPN.hue = Math.floor(rng() * 4);
    SND.whoosh(0.8);
    loopEv('act');
    return true;
  }
  function emptyArm(k) {
    ZAP.click();
    UI.toast('No ' + ARMS[k].unit + ' left. Look for the boxes on the pavement');
  }
  {
    const at = attack;
    attack = function () {
      if (WPN.off) return;
      const k = WPN.cur;
      if (!k || !GAME.on || GAME.paused || UI.mapOpen) return at();
      if (PL.on) {
        if (!PAD.on) tossOut();
        return;
      }
      if (WHL.on || GAME.lock > 0 || PL.dead || PL.sea || PL.person.st === 'down' || PL.act) return;
      if (!(WPN.ammo[k] > 0)) {
        emptyArm(k);
        return;
      }
      if (hushed()) return;
      AIM.fire = 0.55;
      if (!AIM.held) AIM.hip = Math.max(AIM.hip, 0.95);
    };
  }
  /* the player's side of it, every simulation step */
  {
    const pf = playerFoot;
    playerFoot = function (dt) {
      const A = AIM,
        on = (A.on = canAim() && A.want && WPN.ammo[WPN.cur] !== undefined),
        y0 = PL.yaw,
        p = PL.person;
      pf(dt);
      A.k = damp(A.k, on ? 1 : 0, on ? 13 : 9, dt);
      if (A.k < 0.004) A.k = 0;
      A.z = damp(A.z, on && A.held ? 1 : 0, 11, dt);
      if (A.z < 0.004) A.z = 0;
      A.cool = Math.max(0, A.cool - dt);
      A.since += dt;
      A.kick = Math.max(0, (A.kick || 0) - dt * 5);
      A.mark = Math.max(0, A.mark - dt);
      if (!WPN.cur) {
        if (A.hd) {
          A.hd = 0;
          p.dyaw = 0;
        }
        return;
      }
      if (p.st === 'guard' || p.st === 'batidle') p.st = PL.sp > 0.4 ? 'walk' : 'idle';
      if (!on) {
        if (A.hd) {
          A.hd = Math.abs(A.hd) < 0.02 ? 0 : damp(A.hd, 0, 12, dt);
          p.dyaw = A.hd;
        }
        A.draw = damp(A.draw, 0, 9, dt);
        if (PL.act && PL.act.k === 'lob') {
          PL.yaw = dampA(y0, CAM.yaw, 18, dt);
          syncPerson();
          p.dyaw = A.hd || 0;
        }
        return;
      }
      /* face the sight; the legs go where they are going and the back makes up the difference */ PL.yaw = dampA(y0, CAM.yaw, 20, dt);
      let d = 0,
        sg = 1;
      if (PL.sp > 0.35) {
        const f = wrapA(Math.atan2(PL.vx, PL.vz) - PL.yaw);
        if (Math.abs(f) < 1.9) d = clamp(f, -1.05, 1.05);
        else {
          d = clamp(wrapA(f + PI), -1.05, 1.05);
          sg = -1;
        }
      }
      A.hd = damp(A.hd || 0, d, 9, dt);
      syncPerson();
      p.dyaw = A.hd;
      p.sp = PL.sp * sg;
      const lob = ARMS[WPN.cur].lob,
        ready = A.cool <= 0 && WPN.ammo[WPN.cur] > 0;
      if (!lob) {
        const was = A.draw;
        if (ready) A.draw = Math.min(1, A.draw + dt / (WPN.cur === 'gulel' ? 0.24 : 0.3));
        if (was === 0 && A.draw > 0 && WPN.cur === 'gulel') ZAP.stretch(PL.x, PL.z);
      } else A.draw = 1;
      if (A.fire > 0 && ready && A.k > 0.72 && !PL.act) {
        if (lob) {
          PL.act = { k: 'lob', t: 0, dur: 0.46, hit: 0.17, done: false, rng: 0, arc: 0 };
          p.st = 'lob';
          p.at = 0;
          A.fire = 0;
        } else if (A.draw > 0.96) release();
      }
    };
    const st = strike;
    strike = function (a) {
      if (a.k === 'lob') {
        if (WPN.cur && WPN.ammo[WPN.cur] > 0) release();
        return;
      }
      st(a);
    };
    const tk = take;
    take = function (t) {
      const I = IT[t.k];
      if (I.arm || I.bribe) {
        const q = ITEMS.list.indexOf(t);
        if (q < 0) return;
        if (I.bribe) {
          ITEMS.list.splice(q, 1);
          PL.pickT = 0.42;
          takeBribe();
          return;
        }
        const n = giveArm(I.arm, t.amt || I.amt);
        if (!n) {
          UI.toast('You cannot carry more ' + ARMS[I.arm].unit);
          return;
        }
        ITEMS.list.splice(q, 1);
        if (!PL.act && AIM.k < 0.2) PL.pickT = 0.42;
        SND.jingle('blip');
        UI.toast(ARMS[I.arm].n + '  +' + n + (WPN.seen && WPN.seen[I.arm] ? '' : '   {wheel} weapon wheel'));
        (WPN.seen = WPN.seen || {})[I.arm] = 1;
        return;
      }
      tk(t);
      if (PL.item && WPN.cur) {
        WPN.last = WPN.cur;
        WPN.cur = null;
        UI.weapon();
      }
    };
    const ev = enterVehicle;
    enterVehicle = function (v) {
      ev(v);
      if (PL.on === v) {
        AIM.k = AIM.z = AIM.hd = 0;
        PL.person.dyaw = 0;
        if (WPN.cur && !ARMS[WPN.cur].lob) {
          WPN.back = WPN.cur;
          WPN.cur = null;
          UI.weapon();
        }
      }
    };
    const xv = exitVehicle;
    exitVehicle = function (f) {
      const v = PL.on;
      xv(f);
      if (v && !PL.on && WPN.back && !WPN.cur && PL.weapon === 'fist' && !PL.item) {
        WPN.cur = WPN.back;
        UI.weapon();
      }
      WPN.back = null;
    };
  }
  function takeBribe() {
    if (WANTED.stars < 1) {
      PL.money += 100;
      SND.jingle('money');
      UI.toast('An envelope with ₹100 in it');
      return;
    }
    WANTED.heat = Math.max(0, Math.floor(WANTED.heat) - 1 + 0.02);
    SND.jingle('money');
    UI.toast('Chai-paani for the right constable. One star forgotten');
  }
  /* over the shoulder: the usual camera, moved in and to the side */
  {
    const uc = updateCamera;
    updateCamera = function (dt) {
      const k = PL.on ? 0 : AIM.z;
      if (!k) return uc(dt);
      const z = CAM.zoom,
        x = PL.x,
        q = PL.z,
        y = PL.y,
        md = CAM.mode,
        s = 0.24 * k,
        c = Math.cos(CAM.yaw),
        n = Math.sin(CAM.yaw);
      CAM.zoom = lerp(z * [1, 1.4, 0.75][md], 0.54, k);
      CAM.mode = 0;
      PL.x -= c * s;
      PL.z += n * s;
      PL.y += 0.05 * k;
      uc(dt);
      PL.x = x;
      PL.z = q;
      PL.y = y;
      CAM.zoom = z;
      CAM.mode = md;
      camera.fov = CAM.fov - 15 * smooth(0, 1, k);
      camera.updateProjectionMatrix();
    };
  }

  /* ---------- hands and body ---------- */
  /* every number is in the player's own space, measured from the way he aims rather than the way his feet go */
  /* turn a fist about its forearm until the line from little finger to forefinger runs along a given direction; half of the turn goes into the forearm so the wrist does not wring */
  function rollHand(c, left, d, w = 1) {
    if (NBn < NB) return;
    const h = left ? 9 : 13,
      f = h - 1,
      a0 = left ? 28 : 43,
      b0 = left ? 37 : 52,
      A = nrm([WP[h * 3] - WP[f * 3], WP[h * 3 + 1] - WP[f * 3 + 1], WP[h * 3 + 2] - WP[f * 3 + 2]]),
      K_ = [WP[a0 * 3] - WP[b0 * 3], WP[a0 * 3 + 1] - WP[b0 * 3 + 1], WP[a0 * 3 + 2] - WP[b0 * 3 + 2]],
      flat = v => {
        const k = v[0] * A[0] + v[1] * A[1] + v[2] * A[2];
        return nrm([v[0] - A[0] * k, v[1] - A[1] * k, v[2] - A[2] * k]);
      },
      k = flat(K_),
      e = flat(d),
      x = crs(k, e),
      an = Math.atan2(x[0] * A[0] + x[1] * A[1] + x[2] * A[2], k[0] * e[0] + k[1] * e[1] + k[2] * e[2]) * w;
    for (const [b, q] of [
      [f, 0.5],
      [h, 1],
    ]) {
      const r = qAx([0, 0, 0, 1], A[0], A[1], A[2], an * q),
        o = [0, 0, 0, 1];
      qm(o, 0, r, 0, WQ, b * 4);
      for (let i = 0; i < 4; i++) WQ[b * 4 + i] = o[i];
    }
    redo(c, left ? LFIN : RFIN);
  }
  /* the clips only know a loose hand. A closed fist is worked out once from the skeleton: each finger bends about the line of the knuckles, towards the side the thumb is on; the left hand is the mirror of the right */
  const FIST = { R: null, L: null };
  function makeFist() {
    const q = Float32Array.from(SK.rq),
      G = CLP('umb').g,
      t = { q, rp: [0, 0.9, 0], dip: 0 },
      P = i => [WP[i * 3], WP[i * 3 + 1], WP[i * 3 + 2]],
      sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
      dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    for (let i = 0; i < 60; i++) q[160 + i] = G[60 + i];
    fk(t);
    const K_ = nrm(sub(P(52), P(43))),
      d = nrm(sub(P(48), P(46))),
      n = nrm(crs(K_, d)),
      sd = Math.sign(dot(n, sub(P(42), P(46)))) || 1,
      F_ = (FIST.R = new Float32Array(60)),
      L_ = (FIST.L = new Float32Array(60)),
      td = nrm(sub(P(42), P(40))),
      Q = [0, 1, 2].map(i => P(46)[i] + n[i] * sd * 0.045 + d[i] * 0.012),
      ta = nrm(crs(td, nrm(sub(Q, P(40))))),
      v = [0, 0, 0],
      r = [0, 0, 0, 1];
    for (let j = 0; j < 15; j++) {
      const b = 40 + j,
        th = j < 3,
        a = th ? ta : K_.map(e => e * sd),
        an = th ? [0.16, 0.3, 0.34][j] : [1.02, 1.3, 0.72][j % 3] * [0, 1, 1.03, 1.06, 1.1][(j / 3) | 0],
        w = [-WQ[b * 4], -WQ[b * 4 + 1], -WQ[b * 4 + 2], WQ[b * 4 + 3]];
      qv(v, 0, w, 0, a[0], a[1], a[2]);
      qAx(r, v[0], v[1], v[2], an);
      qm(F_, j * 4, q, b * 4, r, 0);
      for (let e = 0; e < 4; e++) L_[j * 4 + e] = F_[j * 4 + e] * (e < 2 ? -1 : 1);
    }
  }
  /* close a hand by t (0 loose, 1 fist) before the skeleton is solved, and where the middle of the closed hand is afterwards */
  const closeHand = (c, left, t) => {
    const F_ = left ? FIST.L : FIST.R,
      G = CLP('umb').g;
    if (!F_) return;
    for (let j = 0; j < 15; j++) {
      const m = ((left ? 25 : 40) + j) * 4,
        g = 60 + j * 4,
        k = left ? -1 : 1;
      _qa[0] = G[g] * k;
      _qa[1] = G[g + 1] * k;
      _qa[2] = G[g + 2];
      _qa[3] = G[g + 3];
      qnl(c.q, m, _qa, 0, F_, j * 4, t);
    }
  };
  const gripAt = left => {
    const w = left ? 9 : 13,
      k = left ? 31 : 46,
      o = [0, 0, 0];
    for (let i = 0; i < 3; i++) o[i] = (WP[k * 3 + i] * 1.75 + WP[k * 3 + 3 + i] + WP[k * 3 + 6 + i] + WP[w * 3 + i] * 0.25) / 4;
    return o;
  };
  const aimTo = (c, l, x, y, z, px, py, pz, w = 1) => {
      const a = -(c.dyaw || 0),
        C = Math.cos(a),
        S = Math.sin(a);
      reach(c, l, x * C + z * S, y, z * C - x * S, px * C + pz * S, py, pz * C - px * S, w);
    },
    tilt_ = (y, z, p, y0 = 1.46) => [y0 + (y - y0) * Math.cos(p) + z * Math.sin(p), z * Math.cos(p) - (y - y0) * Math.sin(p)];
  const _bx = [0, 0, 0],
    _by = [0, 0, 0],
    _bz = [0, 0, 0],
    putHold = (k, P, X, Y, Z) => {
      const m = new M4(),
        e = m.elements;
      e[0] = X[0];
      e[1] = X[1];
      e[2] = X[2];
      e[4] = Y[0];
      e[5] = Y[1];
      e[6] = Y[2];
      e[8] = Z[0];
      e[9] = Z[1];
      e[10] = Z[2];
      e[12] = P[0];
      e[13] = P[1];
      e[14] = P[2];
      WPN.hold.push([k, m]);
    };
  const nrm = v => {
      const l = Math.hypot(v[0], v[1], v[2]) || 1;
      return [v[0] / l, v[1] / l, v[2] / l];
    },
    crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    along = (P, a, d) => [P[0] + a[0] * d, P[1] + a[1] * d, P[2] + a[2] * d];
  /* axes with y along a and z as near to b as possible */
  const axes = (a, b) => {
    const Y = nrm(a),
      X = nrm(crs(Y, b)),
      Z = crs(X, Y);
    return [X, Y, Z];
  };
  {
    const TIGHT = { gulel: 0.55, rocket: 0.62, ladi: 0.95, sutli: 0.55, dhuaan: 0.2, balloon: 0.25, gulal: 0.5 };
    const pr = procPre;
    procPre = function (c) {
      if (c === PL.person && !FIST.R && HUM.ready) makeFist();
      pr(c);
      if (c !== PL.person || !WPN.cur || c.st === 'down') return;
      const k = AIM.k,
        w = WPN.cur;
      if (w === 'gulel') {
        closeHand(c, true, 0.96);
        if (k > 0.2) closeHand(c, false, 0.55);
      } else {
        closeHand(c, false, TIGHT[w]);
        if (w === 'rocket' && k > 0.2) closeHand(c, true, 0.45);
      }
      if (k > 0.01) {
        const d = -(c.dyaw || 0),
          lob = ARMS[WPN.cur].lob,
          a =
            WPN.cur === 'gulel' ? -0.62 : lob ? (PL.act && PL.act.k === 'lob' ? lerp(-0.75, 0.55, smooth(0.02, 0.24, c.at)) : -0.75) : 0.12;
        twist((d + a) * k);
        adj(4, 0, 1, 0, -a * k * 0.42);
        adj(5, 0, 1, 0, -a * k * 0.5);
        bendF((-CAM.pitch * 0.35 + (WPN.cur === 'rocket' ? -0.05 * (AIM.kick || 0) : 0)) * k);
        if (Math.abs(c.sp) < 0.5) c.dip = -0.045 * k;
      }
    };
    const po = procPost;
    procPost = function (c) {
      po(c);
      if (c !== PL.person) return;
      WPN.hold.length = 0;
      const w = WPN.cur;
      if (!w || c.st === 'down' || PL.sea) return;
      const A = AIM,
        k = A.k,
        yw = c.yaw,
        p = clamp(CAM.pitch, -0.7, 0.6) * k,
        cp = Math.cos(p),
        sp = Math.sin(p),
        sy = Math.sin(yw),
        cy = Math.cos(yw),
        F = [sy * cp, sp, cy * cp],
        U = [-sy * sp, cp, -cy * sp],
        Lf = [cy, 0, -sy],
        still = Math.abs(c.sp) < 0.5,
        H = i => [WP[i * 3], WP[i * 3 + 1], WP[i * 3 + 2]];
      if (k > 0.02 && still) {
        aimTo(c, 'l', 0.12, 0.105, 0.24, 0.15, 0, 1, k);
        aimTo(c, 'r', -0.17, 0.105, -0.24, -0.45, 0, 1, k);
      }
      if (w === 'gulel') {
        const dr = smooth(0, 1, A.draw),
          gone = A.cool > 0 ? 1 - A.cool / A.cd : 1,
          [ly, lz] = tilt_(1.475, 0.6, p),
          front = [-0.015, ...tilt_(1.565, 0.47, p)],
          cheek = [-0.075, ...tilt_(1.545, 0.085, p)];
        let r;
        if (A.cool > 0) {
          const u = smooth(0.18, 0.95, gone),
            q = Math.sin(u * PI) * 0.3;
          r = [lerp(cheek[0], front[0], u) - q * 0.35, lerp(cheek[1], front[1], u) - q, lerp(cheek[2], front[2], u)];
        } else r = [0, 1, 2].map(i => lerp(front[i], cheek[i], dr));
        if (k > 0.02) {
          aimTo(c, 'L', -0.01, ly, lz + 0.012 * Math.sin(c.t * 1.7), 0.75, -1, 0, k);
          aimTo(c, 'R', r[0], r[1], r[2], -0.9, -0.3, -0.55, k);
        }
        if (k > 0.35) rollHand(c, true, U, k);
        else rollHand(c, true, [sy * 0.85, 0.55, cy * 0.85], 0.8);
        const P = gripAt(true);
        let X, Y, Z;
        if (k > 0.35) {
          X = Lf;
          Y = U;
          Z = F;
        } else {
          const f = nrm([WP[27] - WP[24], WP[28] - WP[25], WP[29] - WP[26]]);
          [X, Y, Z] = axes([sy * 0.85 - f[0] * 0.1, 0.55, cy * 0.85 - f[2] * 0.1], f);
        }
        const O = along(P, Y, 0.03);
        putHold('h_gulel', O, X, Y, Z);
        const T = [-1, 1].map(s => along(along(O, X, s * 0.0415), Y, 0.108)),
          mid = along(O, Y, 0.108),
          rh = H(46),
          held = k > 0.35 && (A.cool <= 0 || gone > 0.86 || A.since < 0.02),
          snap = A.since < 0.13 ? Math.cos(A.since * 46) * Math.exp(-A.since * 20) : 0;
        let Q = held ? rh : A.since < 0.13 && k > 0.35 ? along(mid, F, 0.16 * snap) : along(along(mid, Y, -0.13), Z, -0.035);
        if (Math.hypot(Q[0] - mid[0], Q[1] - mid[1], Q[2] - mid[2]) > 0.85) Q = along(mid, Y, -0.12);
        for (let i = 0; i < 2; i++) {
          const e = [Q[0] - T[i][0], Q[1] - T[i][1], Q[2] - T[i][2]],
            l = Math.hypot(...e) || 0.01,
            a = axes(e, Y);
          putHold(
            'h_band',
            T[i],
            a[0],
            a[1].map(v => v * l),
            a[2],
          );
        }
        const a = axes(Y, [Q[0] - mid[0], Q[1] - mid[1], Q[2] - mid[2]]);
        putHold('h_pouch', Q, a[0], a[1], a[2]);
        if (held) putHold('h_ball', along(Q, F, 0.008), Lf, U, F);
        WPN.hand = held ? along(mid, F, 0.03) : mid;
        WPN.handT = GAME.t;
        return;
      }
      if (w === 'rocket') {
        const kk = A.kick || 0,
          [ry, rz] = tilt_(1.4, 0.5 - 0.1 * kk, p),
          lit = A.draw,
          [ly, lz] = tilt_(1.3, 0.42, p);
        if (k > 0.02) {
          aimTo(c, 'R', -0.1, ry + 0.05 * kk, rz, -0.8, -1, -0.1, k);
          if (A.cool > 0) {
            const u = 1 - A.cool / A.cd,
              h = smooth(0.15, 0.5, u) * (1 - smooth(0.55, 0.9, u));
            aimTo(c, 'L', lerp(0.02, 0.24, h), lerp(ly, 0.98, h), lerp(lz, 0.06, h), 0.8, -1, -0.2, k);
          } else aimTo(c, 'L', 0.01, ly + 0.02 * lit, lz, 0.8, -1, 0, k);
        }
        rollHand(c, false, k > 0.35 ? F : [sy * 0.25, 1, cy * 0.25], k > 0.35 ? k : 0.8);
        const P = gripAt(false),
          up = k > 0.35 ? nrm([F[0], F[1] + 0.1, F[2]]) : nrm([sy * 0.25, 1, cy * 0.25]),
          a = axes(up, k > 0.35 ? U : F);
        putHold('bottle', along(P, a[1], -0.02), a[0], a[1], a[2]);
        const tip = along(P, a[1], 0.27);
        WPN.hand = along(tip, a[1], 0.05);
        WPN.handT = GAME.t;
        const in_ = A.cool > 0 ? smooth(0.55, 0.95, 1 - A.cool / A.cd) : 1;
        if (WPN.ammo.rocket > 0 && in_ > 0.05) putHold('h_rocket', along(P, a[1], 0.24 + (1 - in_) * 0.3), a[0], a[1], a[2]);
        if (k > 0.5 && lit > 0.5 && WPN.ammo.rocket > 0 && fxr() < 0.3)
          sparks(...along(P, a[1], 0.15), 1, COLS.gold, 0.5, { life: 0.12, sz: 0.03 });
        return;
      }
      /* throwing: arm back, other hand pointing the way, then through */
      const act = (PL.act && PL.act.k === 'lob') || c.st === 'lob',
        t = act ? c.at : 0,
        u = act ? smooth(0.02, 0.19, t) : 0,
        v = act ? smooth(0.2, 0.44, t) : 0,
        m = Math.max(k, act ? 1 : 0);
      if (m > 0.02) {
        const [by, bz] = tilt_(1.52, -0.16, p * 0.4),
          [fy, fz] = tilt_(1.72, 0.52, p),
          [ey, ez] = tilt_(1.12, 0.5, p),
          [gy, gz] = tilt_(1.42, 0.5, p),
          x = lerp(lerp(-0.4, -0.16, u), 0.1, v);
        aimTo(c, 'R', x, lerp(lerp(by, fy, u) + 0.14 * Math.sin(u * PI), ey, v), lerp(lerp(bz, fz, u), ez, v), -1, -0.35, -0.4, m);
        aimTo(c, 'L', lerp(0.13, 0.3, u), lerp(gy, 1.1, u), lerp(gz, 0.1, u), 0.8, -1, -0.1, m * 0.95);
      }
      const P = gripAt(false),
        f = nrm([WP[39] - WP[36], WP[40] - WP[37], WP[41] - WP[38]]),
        Y0 = [0, 1, 0];
      WPN.hand = along(P, F, 0.05);
      WPN.handT = GAME.t;
      if ((act && PL.act && PL.act.done) || A.cool > 0.22 || !(WPN.ammo[w] > 0)) return;
      if (w === 'ladi') {
        const s = Math.sin(c.t * 3.1) * 0.1 + (PL.sp || 0) * 0.05,
          a = axes([-sy * s, 1, -cy * s], F);
        putHold('h_ladi', along(P, Y0, -0.02), a[0], a[1], a[2]);
      } else {
        const a = axes([f[0] * 0.25, 1, f[2] * 0.25], F),
          d = w === 'dhuaan' ? 0.06 : w === 'balloon' ? 0.03 : 0;
        putHold(
          w === 'balloon' ? 'h_bl' + WPN.hue : w === 'gulal' ? 'h_gl' + WPN.hue : 'h_' + w,
          along(along(P, f, w === 'dhuaan' ? 0.035 : w === 'balloon' ? 0.02 : 0), Y0, d),
          a[0],
          a[1],
          a[2],
        );
        if (w === 'dhuaan' && fxr() < 0.25)
          puffs(P[0], P[1] + 0.16, P[2], 1, [0.6, 0.58, 0.56], { sp: 0.1, life: 1.1, sz: 0.06, gr: 0.25, a: 0.35 });
        if (w === 'gulal' && fxr() < 0.06 + PL.sp * 0.04)
          puffs(P[0], P[1] + 0.03, P[2], 1, HUES[WPN.hue], { sp: 0.15, life: 0.8, sz: 0.04, gr: 0.15, a: 0.5, up: 0.1, g: 0.4 });
      }
    };
  }

  /* ---------- drawing: everything joins the instanced sets that 19c fills just before ---------- */
  const _gm = new M4(),
    _gq = new THREE.Quaternion(),
    _gq2 = new THREE.Quaternion(),
    _gs = new V3(1, 1, 1);
  function gear(k, m) {
    const M = ITEMS.m[k];
    if (!M || M.count >= 47) return;
    M.setMatrixAt(M.count++, m);
    M.visible = true;
    M.instanceMatrix.needsUpdate = true;
  }
  const DRAWN = { gulel: 'h_ball', rocket: 'h_rocket', ladi: 'h_ladi', sutli: 'h_sutli', dhuaan: 'h_dhuaan' };
  function drawArms(dt) {
    if (!ITEMS.ring) return;
    if (!PL.on && GAME.on && PL.person.st !== 'down') for (const [k, m] of WPN.hold) gear(k, m);
    for (const s of WPN.shots) {
      const k = s.model || (s.k === 'balloon' ? 'h_bl' + s.hue : s.k === 'gulal' ? 'h_gl' + s.hue : DRAWN[s.k]);
      if (!k) continue;
      if (s.k === 'rocket') {
        const a = axes([s.vx, s.vy, s.vz], [0, 1, 0.01]);
        _gm.set(a[0][0], a[1][0], a[2][0], s.x, a[0][1], a[1][1], a[2][1], s.y, a[0][2], a[1][2], a[2][2], s.z, 0, 0, 0, 1);
      } else {
        _gq.setFromAxisAngle(_AY, s.yaw);
        _gq2.setFromAxisAngle(_AX, s.k === 'ladi' && s.rest ? PI / 2 : s.spin);
        _gq.multiply(_gq2);
        const q = s.k === 'gulel' ? 1.6 : s.scale || 1;
        _gm.compose(_ip.set(s.x, s.y, s.z), _gq, _gs.set(q, q, q));
      }
      gear(k, _gm);
      if (s.k === 'gulel') wbit({ sp: 1, x: s.x, y: s.y, z: s.z, vx: 0, vy: 0, vz: 0, life: 0.06, sz: 0.035, c: [0.8, 0.8, 0.85] });
      if ((s.k === 'ladi' || s.k === 'sutli') && !s.rest && fxr() < 0.8)
        sparks(s.x, s.y + 0.04, s.z, 1, COLS.gold, 0.8, { life: 0.3, sz: 0.04 });
    }
    for (let i = WPN.decal.length - 1; i >= 0; i--) {
      const d = WPN.decal[i];
      d.t += dt;
      if (d.t > 80 || hyp(d.x - PL.x, d.z - PL.z) > 130) {
        WPN.decal.splice(i, 1);
        continue;
      }
      const s = d.s * Math.min(1, 0.5 + d.t * 6) * (1 - smooth(66, 80, d.t));
      _gq.setFromAxisAngle(_AY, d.yaw);
      _gm.compose(_ip.set(d.x, d.y, d.z), _gq, _gs.set(s, 1, s));
      gear(d.k, _gm);
    }
    if (PANE.dirty && PANE.m) {
      PANE.dirty = 0;
      const M = PANE.m;
      M.count = PANE.hole.length;
      M.visible = M.count > 0;
      PANE.hole.forEach(([x, y, z, yaw, r, s], i) => {
        _gq.setFromAxisAngle(_AY, yaw);
        _gq2.setFromAxisAngle(_v1.set(0, 0, 1), r);
        _gq.multiply(_gq2);
        _gm.compose(_ip.set(x, y, z), _gq, _gs.set(s, s, s));
        M.setMatrixAt(i, _gm);
      });
      M.instanceMatrix.needsUpdate = true;
    }
    crossHair();
    drawArc();
    drawWfx(dt);
  }
  /* the arc a throw will take: beads in the air and a ring where it lands */
  const ARC = { m: null, ring: null };
  HOOK.load.push(async () => {
    const g = new THREE.SphereGeometry(0.046, 8, 6);
    ARC.m = new THREE.InstancedMesh(
      g,
      new THREE.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false }),
      40,
    );
    const r = new THREE.RingGeometry(0.88, 1, 44);
    r.rotateX(-PI / 2);
    ARC.ring = new THREE.Mesh(
      r,
      new THREE.MeshBasicMaterial({
        color: 0xffd23c,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
        toneMapped: false,
        side: THREE.DoubleSide,
      }),
    );
    for (const m of [ARC.m, ARC.ring]) {
      m.frustumCulled = false;
      m.visible = false;
      m.renderOrder = 60;
      m.layers.set(LAYER_FX);
      scene.add(m);
    }
  });
  const REACHR = { ladi: 3.7, sutli: 5.4, dhuaan: 6, balloon: 1.15, gulal: 2.1 };
  function drawArc() {
    const M = ARC.m;
    if (!M) return;
    const w = WPN.cur,
      show = !PL.on && AIM.z > 0.5 && AIM.on && w && ARMS[w].lob && WPN.ammo[w] > 0 && !(PL.act && PL.act.done) && !WPN.off;
    M.visible = ARC.ring.visible = show;
    if (!show) return;
    const h = handPos(),
      p = AIM.pt;
    lobTo(h, p, _lv);
    let [x, y, z] = h,
      vx = _lv[0],
      vy = _lv[1],
      vz = _lv[2],
      n = 0,
      land = null;
    const dt = 1 / 30,
      run = (GU.uTime.value * 1.6) % 1;
    for (let i = 0; i < 90 && n < 39; i++) {
      vy -= 11 * dt;
      const px = x,
        py = y,
        pz = z;
      x += vx * dt;
      y += vy * dt;
      z += vz * dt;
      if (((y < 1.2 || bridgeAt(x, z).on) && y < groundAt(x, z, y + 0.5)) || (i > 4 && i & 1 && distSolidY(x, y, z))) {
        land = [px, Math.max(groundAt(px, pz, py + 0.5), 0), pz];
        break;
      }
      if (i > 4 && i % 2 === 0) {
        const s = 0.55 + 0.5 * sat(1 - Math.abs(((((i / 60 - run) % 1) + 1) % 1) - 0.5) * 4);
        _wm.makeScale(s, s, s).setPosition(x, y, z);
        M.setMatrixAt(n++, _wm);
      }
    }
    M.count = n;
    M.instanceMatrix.needsUpdate = true;
    if (land) {
      const r = REACHR[w] * (w === 'sutli' || w === 'dhuaan' ? 0.5 : w === 'ladi' ? 0.5 : 1);
      ARC.ring.position.set(land[0], land[1] + 0.04, land[2]);
      ARC.ring.scale.set(r, 1, r);
    } else ARC.ring.visible = false;
  }
  const distSolidY = (x, y, z) => {
    for (const i of solidsNear(x, z, 0.1)) if (y < topOf(i) && circleSolid(x, z, 0.08, i)) return true;
    return false;
  };
  /* the sight itself */
  {
    const s = document.createElement('style');
    s.textContent =
      '#xh{left:50%;top:50%;width:0;height:0;opacity:0;transition:opacity .12s}#xh.on{opacity:1}#xh i{position:absolute;background:#fff3d6;box-shadow:0 0 3px #000c,0 0 1px #000}#xh .d{width:4px;height:4px;margin:-2px;border-radius:50%}#xh .t{width:2.5px;height:9px;margin:-4.5px -1.25px}#xh.hot i{background:#ff5a3c}#xh.good i{background:#7fe09a}#xh .m{width:3px;height:13px;margin:-6.5px -1.5px;opacity:0;background:#fff}#xh.mk .m{opacity:1}#xh.hd .m{background:#ffd23c}#xh b{position:absolute;left:26px;top:14px;font:700 17px/1 "Khand",sans-serif;color:#ffe08a;text-shadow:0 1px 2px #000;white-space:nowrap}';
    document.head.appendChild(s);
    const e = document.createElement('div');
    e.id = 'xh';
    e.innerHTML = '<i class="d"></i>' + '<i class="t"></i>'.repeat(4) + '<i class="m"></i>'.repeat(4) + '<b></b>';
    AIM.el = e;
  }
  HOOK.load.push(async () => {
    $('hud').appendChild(AIM.el);
  });
  function crossHair() {
    const e = AIM.el,
      A = AIM,
      w = WPN.cur,
      on = !!w && (A.z > 0.3 || (PL.on && PL.on.ai === 'player' && ARMS[w].lob && A.vehT > 0)) && !WPN.off;
    if (on !== A.elOn) {
      A.elOn = on;
      e.classList.toggle('on', on);
    }
    A.vehT = Math.max(0, (A.vehT || 0) - 1 / 60);
    if (!on) return;
    if (!PL.on) aimPoint();
    const s = ARMS[w].lob ? 15 : lerp(17, 7, smooth(0, 1, A.draw)) + PL.sp * 1.4,
      q = e.children;
    for (let i = 0; i < 4; i++) {
      const a = i * 90;
      q[1 + i].style.transform = `rotate(${a}deg) translateY(${-s}px)`;
      q[5 + i].style.transform = `rotate(${a + 45}deg) translateY(-13px)`;
    }
    const r = A.ref,
      hot = r && (r.foe || r.cop || A.lock === r),
      good = r && r.friend;
    e.className = 'on' + (hot ? ' hot' : good ? ' good' : '') + (A.mark > 0 ? ' mk' : '') + (A.mark > 0 && A.markH ? ' hd' : '');
    const t = String(WPN.ammo[w]);
    if (t !== A.txt) {
      A.txt = t;
      q[9].textContent = t;
    }
  }

  /* ---------- boxes in the street: every few corners, always the same ones, until somebody takes them ---------- */
  const ARMDROP = [
    ['w_gulel', 24],
    ['w_ladi', 16],
    ['w_balloon', 15],
    ['w_gulal', 12],
    ['w_rocket', 13],
    ['w_sutli', 9],
    ['w_dhuaan', 11],
  ];
  {
    const si = stockItems;
    stockItems = function (px, pz) {
      const was = new Set(ITEMS.cells.keys());
      si(px, pz);
      for (const k of ITEMS.cells.keys()) {
        if (was.has(k)) continue;
        const [i, j] = k.split(',').map(Number),
          R = RNG((i * 40503) ^ (j * 91711) ^ 733);
        if (!R.b(0.34)) continue;
        const x = (i + R()) * 52,
          z = (j + R()) * 52,
          e = nearestEdge(x, z, 34, f => f.cls < 6);
        if (!e) continue;
        const o = edgeAt(e.e, e.s, {}),
          s = R.b() ? 1 : -1;
        for (const d of [2.6, 1.9, 1.3]) {
          const X = o.x + o.dz * (e.e.hw + d) * s,
            Z = o.z - o.dx * (e.e.hw + d) * s;
          if (blockAt(X, Z) < 0 || distSolid(X, Z, 0.4)) continue;
          let t = R() * 100,
            q = ARMDROP[0][0];
          for (const [n, w] of ARMDROP) {
            t -= w;
            if (t < 0) {
              q = n;
              break;
            }
          }
          newItem(q, X, CURB, Z, R() * TAU, { cell: k });
          break;
        }
      }
    };
  }

  /* ---------- once a step, once a frame ---------- */
  let armT = 0;
  HOOK.sim.push(dt => {
    for (let i = WPN.shots.length - 1; i >= 0; i--) {
      const s = WPN.shots[i];
      if (!s) continue;
      if (s.by === 'player' || typeof LAW === 'undefined') stepShot(s, dt);
      else {
        /* what crews throw is not on your bill */ const m = LAW.mute;
        LAW.mute = 1;
        stepShot(s, dt);
        LAW.mute = m;
      }
    }
    if (WPN.smoke.length) stepSmoke(dt);
    if (PL.on) AIM.cool = Math.max(0, AIM.cool - dt);
    for (const v of WPN.alarms) {
      v.alarm -= dt;
      if (!(v.alarm > 0) || v === PL.on || v.gone || v.wrecked) {
        WPN.alarms.delete(v);
        if (v !== PL.on) {
          v.lights = 0;
          v.turn = 0;
        }
        continue;
      }
      v.alT -= dt;
      const on = (v.alarm * 2.1) % 1 > 0.5;
      v.lights = on ? 1 : 0;
      v.turn = on ? 1 : 2;
      if (v.alT < 0) {
        v.alT = 0.56;
        ZAP.alarm(v.x, v.z);
      }
    }
    for (const p of WPN.stained) {
      p.dy.t -= dt;
      if (p.gone || (p !== PL.person && p.dy.t < -5)) {
        WPN.stained.delete(p);
        continue;
      }
      wearDye(p);
      if (WX.rain > 0.3 && p.dy) p.dy.t -= dt * 2;
    }
    if ((armT -= dt) < 0) {
      armT = 0.14;
      for (const v of VEHS)
        if (v.panic) {
          v.panic -= 0.14;
          if (v.panic <= 0) {
            v.panic = 0;
            v.fac = v.fac0 || v.fac;
          }
        }
      if (!PL.on && !PL.dead && !PL.act)
        for (const t of ITEMS.list)
          if (
            IT[t.k].arm &&
            !t.fly &&
            hyp(t.x - PL.x, t.z - PL.z) < 0.85 &&
            Math.abs(t.y - PL.y) < 1 &&
            WPN.ammo[IT[t.k].arm] < ARMS[IT[t.k].arm].max
          ) {
            take(t);
            break;
          }
    }
  });
  HOOK.draw.push(drawArms);
  return {
    ARMS,
    WPN,
    AIM,
    HUES,
    ZAP,
    RAY,
    WFX,
    PANE,
    fxCols: COLS,
    castRay,
    clearSight,
    inSmoke,
    roofTop: topOf,
    fxSparks: sparks,
    fxPuffs: puffs,
    fxFlash: flashAt,
    fxBit: wbit,
    fxDecal: decal,
    armShot: newShot,
    armLob: lobTo,
    armBoom: boom,
    armStartle: startle,
    armAlarm: alarm,
    armSting: sting,
    armPing: pingVehicle,
    armHoli: holi,
    armDye: dye,
    armGear: gear,
    armAxes: axes,
    armSay: sayLoose,
    giveArm,
    takeArm,
    loseArm,
    armsOff,
    armsKeep,
    aimLesson,
    armNow,
    slotOf,
    emptyArm,
    tossOut,
    canAim,
    aimTo,
    rollHand,
    closeHand,
    gripAt,
    bestTarget,
  };
})();
