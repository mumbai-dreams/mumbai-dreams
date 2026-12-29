/* ============================================================
   13cgb  WHAT PEOPLE HOLD: one card for every thing, read by 13cg_grip.js. All sizes are those of the models in the game: metres, in the frame of the model itself.
          GRIP.put(name, { shape, size, kg, com, solid: [simple solids], hold: [{ type, at, n, f, ... }], two, mirror, grows, model })
          at = the point that is held, n = the way the palm looks (with finger grips: the way the leading finger presses), f = the way the hand points, from the wrist to the knuckles, all for the RIGHT hand;
          the left one takes the mirror image. Other wishes of a hold: part = which of its solids the hand closes on (a bag by its loop), name = a word to ask for it by, thumbAt = [point, direction the skin of the thing looks there],
          and every setting of GRIP.type.
          shape, size, mid, turn = the same thing as one simple body for collisions: full lengths [x, y, z], or [diameter, length] along y, or [diameter]; mid = its middle, when that is not the origin.
          kg = weight with what is in it. two = the number of the hold for the second hand. grows = it is drawn at the size of the person (things that hang from the joints of 13b); all others keep their real size.
          model = where the drawn thing is made: prop: CINE.prop, part: 13b, item: 19c, arm: 19g; none = the game has no model of it yet, the sizes are those of the real thing
   ============================================================ */
{
  const put = (n, C) => {
      const K = GRIP.put(n, C);
      for (const m of [].concat(C.model || [])) GRIP.alias[m] = n;
      return K;
    },
    /* the thing upright, the hand from the side: palm to his middle, fingers ahead, thumb up */ SIDE = { n: [1, 0, 0], f: [0, 0, 1] },
    /* hanging from the fingers of an arm that hangs down */ DOWN = { n: [1, 0, 0], f: [0, -1, 0] },
    side = o => Object.assign({}, SIDE, o),
    down = o => Object.assign({ type: 'hook' }, DOWN, o),
    paper = o => Object.assign({ type: 'paper', n: [0, 0, 1], f: [-0.12, 0.99, 0] }, o);
  /* a card whose model stands turned in its frame: first about z, then x, then y (radians), then moved, as 13_props tilts its things */
  const turned = (rx, ry, rz, x, y, z, C) => {
    const cx = Math.cos(rx),
      sx = Math.sin(rx),
      cy = Math.cos(ry),
      sy = Math.sin(ry),
      cz = Math.cos(rz),
      sz = Math.sin(rz),
      R = [
        cy * cz + sy * sx * sz,
        sy * sx * cz - cy * sz,
        sy * cx,
        cx * sz,
        cx * cz,
        -sx,
        cy * sx * sz - sy * cz,
        cy * sx * cz + sy * sz,
        cy * cx,
      ],
      d = v => [R[0] * v[0] + R[1] * v[1] + R[2] * v[2], R[3] * v[0] + R[4] * v[1] + R[5] * v[2], R[6] * v[0] + R[7] * v[1] + R[8] * v[2]],
      p = v => {
        const q = d(v);
        return [q[0] + x, q[1] + y, q[2] + z];
      };
    return Object.assign({}, C, {
      mid: p(C.mid || [0, 0, 0]),
      turn: (
        C.turn || [
          [1, 0, 0],
          [0, 1, 0],
          [0, 0, 1],
        ]
      ).map(d),
      solid: C.solid.map(s => {
        const o = Object.assign({}, s);
        if (s.box) {
          o.box = [...p(s.box), ...s.box.slice(3)];
          o.turn = (
            s.turn || [
              [1, 0, 0],
              [0, 1, 0],
              [0, 0, 1],
            ]
          ).map(d);
        }
        if (s.rod) o.rod = [...p(s.rod), ...p(s.rod.slice(3))];
        if (s.tube) o.tube = s.tube.map(p);
        if (s.ring) o.ring = [...p(s.ring), ...d(s.ring.slice(3))];
        if (s.ball) o.ball = p(s.ball);
        return o;
      }),
      hold: C.hold.map(h =>
        Object.assign({}, h, { at: p(h.at), n: d(h.n), f: d(h.f) }, h.thumbAt ? { thumbAt: [p(h.thumbAt[0]), d(h.thumbAt[1])] } : null),
      ),
    });
  };

  /* ---------- paper and other thin things: thumb on the side that is looked at, the bent index finger behind it, the others loose. x right, y up, z to the eyes ---------- */
  put('photo', {
    model: 'prop:photo',
    shape: 'sheet',
    size: [0.1, 0.127, 0.0004],
    kg: 0.004,
    solid: [{ sheet: [0, 0, 0, 0.05, 0.0635], t: 0.0004, bow: [0.005, -0.0045] }],
    hold: [paper({ at: [0.02, -0.044, -0.0022] })],
  });
  put('sheet', {
    shape: 'sheet',
    size: [0.21, 0.297, 0.0003],
    kg: 0.005,
    solid: [{ sheet: [0, 0, 0, 0.105, 0.1485], t: 0.0003 }],
    hold: [paper({ at: [0.07, -0.129, 0] }), paper({ name: 'side', at: [0.086, 0, 0], f: [-0.71, 0.71, 0] })],
  });
  put('newspaper', {
    model: 'prop:paper',
    shape: 'sheet',
    size: [0.28, 0.36, 0.01],
    kg: 0.12,
    solid: [{ sheet: [0, 0, 0, 0.14, 0.18], t: 0.01 }],
    hold: [
      paper({ lead: [1, 1, 0.8, -1.42], at: [0.122, -0.05, 0], f: [-0.75, 0.66, 0] }),
      paper({ name: 'low', lead: [1, 1, 0.8, -1.5], at: [0.07, -0.166, 0] }),
    ],
  });
  put('note', {
    shape: 'sheet',
    size: [0.066, 0.145, 0.0009],
    kg: 0.001,
    mid: [0, 0.0425, 0.0004],
    solid: [{ sheet: [0, 0.0425, 0.0004, 0.033, 0.0725], t: 0.0009 }],
    hold: [paper({ at: [0.002, -0.013, 0], f: [0.57, 0.82, 0] })],
  });
  put('cash', {
    model: 'prop:cash',
    shape: 'sheet',
    size: [0.1, 0.145, 0.0057],
    kg: 0.006,
    mid: [0, 0.0425, 0.0028],
    solid: [-0.32, -0.16, 0, 0.16, 0.32].map((a, i) => ({
      box: [-Math.sin(a) * 0.0425, Math.cos(a) * 0.0425, 0.00045 + i * 0.0012, 0.033, 0.0725, 0.00045],
      turn: [
        [Math.cos(a), Math.sin(a), 0],
        [-Math.sin(a), Math.cos(a), 0],
        [0, 0, 1],
      ],
    })),
    hold: [paper({ at: [0.002, -0.013, 0.0028], f: [0.57, 0.82, 0] })],
  });
  put('ticket', {
    shape: 'card',
    size: [0.057, 0.032, 0.0004],
    kg: 0.001,
    solid: [{ sheet: [0, 0, 0, 0.0285, 0.016], t: 0.0004 }],
    hold: [{ type: 'lateral', at: [0.016, -0.002, 0], n: [0, 0, 1], f: [-0.8, 0.6, 0] }],
  });
  put('key', {
    model: 'prop:key',
    shape: 'card',
    size: [0.028, 0.115, 0.008],
    kg: 0.03,
    mid: [0, 0.018, 0],
    solid: [
      { box: [0, -0.02, 0, 0.012, 0.02, 0.004] },
      { ring: [0, 0.01, 0, 0, 0, 1], R: 0.013, r: 0.003 },
      { rod: [0, 0.02, 0, 0, 0.075, 0], r: 0.0035 },
    ],
    hold: [{ type: 'lateral', at: [0, -0.022, 0], n: [0, 0, 1], f: [0.57, 0.82, 0] }],
  });
  put('envelope', {
    model: 'prop:envelope',
    shape: 'box',
    size: [0.116, 0.23, 0.0155],
    kg: 0.15,
    solid: [{ box: [0, 0, 0.0007, 0.058, 0.115, 0.0077], round: 0.002 }],
    hold: [paper({ lead: [1, 1, 0.8, -1.5], at: [0.022, -0.1, 0] })],
  });
  put('clipboard', {
    model: 'prop:clip',
    shape: 'box',
    size: [0.23, 0.32, 0.008],
    kg: 0.35,
    solid: [{ box: [0, 0, 0, 0.115, 0.16, 0.004] }],
    hold: [{ type: 'plate', at: [0.075, -0.05, 0], n: [0, 0, 1], f: [-0.94, 0.34, 0] }],
  });
  put('ledger', {
    model: 'prop:ledger',
    shape: 'box',
    size: [0.17, 0.224, 0.031],
    kg: 0.9,
    solid: [{ box: [-0.0015, 0, 0, 0.085, 0.112, 0.0155], round: 0.002 }],
    hold: [
      { type: 'plate', at: [0.045, -0.03, 0], n: [0, 0, 1], f: [-0.94, 0.34, 0] },
      { type: 'palm', name: 'read', at: [0, -0.02, -0.0155], n: [0, 0, 1], f: [-0.45, 0.89, 0] },
    ],
  });

  /* ---------- telephones: read with the thumb over the glass, or at the ear: the same edge in the same fingers, the hand more along it. tap = where the thumb rests and how far it goes: [x, y, height over the glass] ---------- */
  const PHONE = {
    shape: 'card',
    size: [0.072, 0.15, 0.0086],
    kg: 0.19,
    solid: [{ box: [0, 0, 0, 0.036, 0.075, 0.0043], round: 0.003 }],
    tap: [
      [0.026, -0.02, 0.003],
      [0.012, 0.004, 0],
    ],
    hold: [
      { type: 'phone', at: [0, -0.012, -0.0043], n: [0, 0, 1], f: [-0.9, 0.44, 0] },
      { type: 'phone', name: 'ear', at: [0, -0.02, -0.0043], n: [0, 0, 1], f: [-0.55, 0.84, 0] },
    ],
  };
  put('phone', Object.assign({ model: ['prop:phone', 'prop:phoneR', 'prop:phoneV'] }, PHONE));
  put(
    'phoneT',
    Object.assign(
      { model: 'part:phoneT' },
      turned(
        0.72,
        -0.42,
        0,
        0.012,
        0.05,
        0.02,
        Object.assign({}, PHONE, { grows: 1, hold: [{ type: 'phone', at: [0, -0.012, 0.0043], n: [0, 0, -1], f: [0.9, 0.44, 0] }] }),
      ),
    ),
  );

  /* ---------- glasses, cups, bottles, round things ---------- */
  put('cutting', {
    model: 'prop:glass',
    shape: 'rod',
    size: [0.057, 0.078],
    kg: 0.17,
    mid: [0, 0.003, 0],
    solid: [
      { rod: [0, -0.036, 0, 0, 0.017, 0], r: 0.0276, r1: 0.0291 },
      { rod: [0, 0.017, 0, 0, 0.0425, 0], r: 0.0272, r1: 0.0288 },
    ],
    hold: [side({ type: 'cylinder', at: [0, 0.006, 0] })],
  });
  put('teaglass', {
    model: 'part:glass',
    shape: 'rod',
    size: [0.052, 0.075],
    kg: 0.14,
    grows: 1,
    mid: [0, 0.0175, 0.02],
    solid: [
      { rod: [0, -0.02, 0.02, 0, 0.038, 0.02], r: 0.021, r1: 0.024 },
      { rod: [0, 0.038, 0.02, 0, 0.055, 0.02], r: 0.024, r1: 0.027 },
    ],
    hold: [side({ type: 'cylinder', at: [0, 0.018, 0.02] })],
  });
  put('juice', {
    model: 'part:juice',
    shape: 'rod',
    size: [0.068, 0.12],
    kg: 0.25,
    grows: 1,
    mid: [0, 0.02, 0.01],
    solid: [
      { rod: [0, -0.041, 0.01, 0, 0.058, 0.01], r: 0.027, r1: 0.033 },
      { rod: [0, 0.058, 0.01, 0, 0.078, 0.01], r: 0.0335, r1: 0.035 },
    ],
    hold: [side({ type: 'cylinder', at: [0, 0.012, 0.01] })],
  });
  put('bottle', {
    model: 'part:water1',
    shape: 'rod',
    size: [0.0722, 0.245],
    kg: 0.52,
    grows: 1,
    mid: [0, -0.007, 0.02],
    solid: [
      { rod: [0, -0.13, 0.02, 0, -0.0065, 0.02], r: 0.0342, r1: 0.0361 },
      { rod: [0, -0.0065, 0.02, 0, 0.0268, 0.02], r: 0.0361, r1: 0.0285 },
      { rod: [0, 0.0268, 0.02, 0, 0.06, 0.02], r: 0.0285, r1: 0.0124 },
      { rod: [0, 0.06, 0.02, 0, 0.115, 0.02], r: 0.0152 },
    ],
    hold: [side({ type: 'cylinder', at: [0, -0.045, 0.02] })],
  });
  put('glassbottle', {
    model: 'item:bottle',
    shape: 'rod',
    size: [0.0732, 0.315],
    kg: 0.6,
    mid: [0, 0.057, 0],
    solid: [
      { rod: [0, -0.1, 0, 0, 0.06, 0], r: 0.0364 },
      { rod: [0, 0.06, 0, 0, 0.1, 0], r: 0.036, r1: 0.03 },
      { rod: [0, 0.1, 0, 0, 0.145, 0], r: 0.03, r1: 0.014 },
      { rod: [0, 0.145, 0, 0, 0.215, 0], r: 0.0145 },
    ],
    hold: [side({ type: 'cylinder', at: [0, 0, 0] }), side({ type: 'power', name: 'neck', at: [0, 0.172, 0], tilt: 16 })],
  });
  put('waterbottle', {
    model: 'item:water',
    shape: 'rod',
    size: [0.072, 0.223],
    kg: 0.52,
    mid: [0, 0.11, 0],
    solid: [
      { rod: [0, 0, 0, 0, 0.15, 0], r: 0.0355 },
      { rod: [0, 0.15, 0, 0, 0.19, 0], r: 0.035, r1: 0.018 },
      { rod: [0, 0.19, 0, 0, 0.222, 0], r: 0.0165 },
    ],
    hold: [side({ type: 'cylinder', at: [0, 0.095, 0] })],
  });
  put('saucer', {
    model: 'prop:d_saucer',
    shape: 'rod',
    size: [0.164, 0.014],
    kg: 0.18,
    mid: [0, 0.007, 0],
    solid: [
      { rod: [0, 0, 0, 0, 0.004, 0], r: 0.05 },
      { rod: [0, 0.004, 0, 0, 0.014, 0], r: 0.052, r1: 0.082 },
    ],
    hold: [
      { type: 'plate', at: [-0.044, 0.004, 0], n: [0, 1, 0], f: [1, 0, 0] },
      { type: 'palm', name: 'palm', at: [0, 0, 0], n: [0, 1, 0], f: [0, 0, 1] },
    ],
  });
  put('thali', {
    model: 'prop:plate',
    shape: 'rod',
    size: [0.31, 0.024],
    kg: 0.8,
    two: 0,
    mid: [0, 0.012, 0],
    solid: [{ rod: [0, 0, 0, 0, 0.022, 0], r: 0.141, r1: 0.155 }],
    hold: [
      { type: 'plate', at: [-0.112, 0.005, 0], n: [0, 1, 0], f: [1, 0, 0] },
      { type: 'palm', name: 'palm', at: [0, 0, 0], n: [0, 1, 0], f: [0, 0, 1] },
    ],
  });
  put('sweets', {
    model: 'prop:laddoo',
    shape: 'rod',
    size: [0.33, 0.11],
    kg: 1.1,
    two: 0,
    mid: [0, 0.055, 0],
    solid: [{ rod: [0, 0, 0, 0, 0.022, 0], r: 0.15, r1: 0.165 }],
    hold: [{ type: 'plate', at: [-0.122, 0.005, 0], n: [0, 1, 0], f: [1, 0, 0] }],
  });
  put('dogbowl', {
    model: ['prop:ahobowl', 'prop:ahobowl0'],
    shape: 'rod',
    size: [0.232, 0.052],
    kg: 0.5,
    two: 0,
    mid: [0, 0.026, 0],
    solid: [{ rod: [0, 0.002, 0, 0, 0.05, 0], r: 0.075, r1: 0.113 }],
    hold: [{ type: 'bowl', at: [-0.093, 0.026, 0], n: [0.55, 0.83, 0], f: [0.83, -0.55, 0] }],
  });
  put('leafbowl', {
    model: 'part:dona',
    shape: 'rod',
    size: [0.116, 0.036],
    kg: 0.12,
    grows: 1,
    mid: [0, 0.029, 0.02],
    solid: [{ rod: [0, 0.012, 0.02, 0, 0.046, 0.02], r: 0.02, r1: 0.058 }],
    hold: [{ type: 'bowl', at: [0, 0.014, 0.02], n: [0, 1, 0], f: [0, 0, 1] }],
  });
  put('ball', {
    shape: 'ball',
    size: [0.072],
    kg: 0.16,
    solid: [{ ball: [0, 0, 0], r: 0.036 }],
    hold: [side({ type: 'sphere', at: [0, 0, 0] })],
  });
  put('vadapav', {
    model: 'part:vadap',
    shape: 'ball',
    size: [0.09],
    kg: 0.15,
    grows: 1,
    mid: [0, 0.012, 0.03],
    solid: [{ ball: [0, 0.012, 0.03], r: [0.049, 0.037, 0.049] }],
    hold: [{ type: 'sphere', at: [0, 0.012, 0.03], n: [1, 0, 0], f: [0, 1, 0] }],
  });
  put('pav', {
    shape: 'ball',
    size: [0.08],
    kg: 0.05,
    solid: [{ ball: [0, 0, 0], r: [0.042, 0.028, 0.038] }],
    hold: [{ type: 'sphere', at: [0, 0, 0], n: [1, 0, 0], f: [0, 1, 0] }],
  });
  put('gola', {
    model: 'part:golaI',
    shape: 'rod',
    size: [0.068, 0.185],
    kg: 0.12,
    grows: 1,
    mid: [0, 0.037, 0.004],
    solid: [
      { rod: [0, -0.055, 0, 0, 0.035, 0.004], r: 0.0035 },
      { rod: [0, 0.03, 0.004, 0, 0.06, 0.004], r: 0.012, r1: 0.033 },
      { ball: [0, 0.08, 0.004], r: [0.034, 0.05, 0.034] },
    ],
    hold: [{ type: 'lateral', at: [0, -0.022, 0], n: [1, 0, 0], f: [0, 0.35, 0.94] }],
  });
  put('brick', {
    model: 'item:brick',
    shape: 'box',
    size: [0.11, 0.068, 0.224],
    kg: 2.8,
    solid: [{ box: [0, 0, 0, 0.055, 0.034, 0.112], round: 0.003 }],
    hold: [{ type: 'span', at: [-0.014, 0, 0], n: [1, 0, 0], f: [0, 1, 0] }],
  });
  put('coconut', {
    model: 'item:coco',
    shape: 'ball',
    size: [0.21],
    kg: 1.4,
    solid: [{ ball: [0, 0.005, 0], r: [0.105, 0.12, 0.105] }],
    hold: [{ type: 'bowl', at: [0, -0.115, 0], n: [0, 1, 0], f: [0, 0, 1] }],
  });

  /* ---------- sticks, handles, tools. A bar of any thickness: 'rod:0.021', a wheel: 'wheel:0.18,0.012' (GRIP.make) ---------- */
  put('umbrella', {
    model: ['prop:umbrella', 'prop:umbrellaB'],
    shape: 'rod',
    size: [0.021, 1.28],
    kg: 0.42,
    com: [0, 0.6, 0],
    mid: [0, 0.52, 0],
    solid: [
      { rod: [0, -0.05, 0, 0, 0.06, 0], r: 0.0105 },
      { rod: [0, 0.06, 0, 0, 1.1, 0], r: 0.0052 },
      {
        tube: [
          [0, -0.05, 0],
          [0, -0.085, 0.006],
          [0, -0.108, 0.022],
          [0, -0.115, 0.044],
          [0, -0.104, 0.064],
          [0, -0.082, 0.074],
        ],
        r: 0.0105,
      },
    ],
    hold: [side({ type: 'power', at: [0, 0.004, 0], tilt: 20 })],
  });
  put('umbrellaC', {
    model: 'prop:umbrellaC',
    shape: 'rod',
    size: [0.06, 0.78],
    kg: 0.42,
    com: [0, -0.3, 0],
    mid: [0, -0.3, 0],
    solid: [
      { rod: [0, -0.05, 0, 0, 0.05, 0], r: 0.0105 },
      {
        tube: [
          [0, 0.05, 0],
          [0, 0.085, 0.006],
          [0, 0.108, 0.022],
          [0, 0.115, 0.044],
          [0, 0.104, 0.064],
          [0, 0.082, 0.074],
        ],
        r: 0.0105,
      },
      { rod: [0, -0.06, 0, 0, -0.62, 0], r: 0.036, r1: 0.012 },
    ],
    hold: [side({ type: 'power', part: [0, 1], at: [0, 0.012, 0], tilt: 20 })],
  });
  put('umb', {
    model: 'part:umb',
    shape: 'rod',
    size: [0.022, 1.2],
    kg: 0.42,
    com: [0, 0.6, 0.02],
    mid: [0, 0.5, 0.02],
    grows: 1,
    solid: [
      { rod: [0, -0.07, 0.02, 0, 0.03, 0.02], r: 0.011 },
      { rod: [0, 0.03, 0.02, 0, 1.1, 0.02], r: 0.006 },
      {
        tube: [
          [0, -0.07, 0.02],
          [0, -0.11, 0.035],
          [0, -0.115, 0.065],
          [0, -0.085, 0.08],
        ],
        r: 0.011,
      },
    ],
    hold: [side({ type: 'power', at: [0, -0.018, 0.02], tilt: 20 })],
  });
  put('stick', {
    model: 'part:lathi',
    shape: 'rod',
    size: [0.029, 0.96],
    kg: 0.5,
    com: [0, 0.31, 0],
    mid: [0, 0.3, 0],
    solid: [
      { rod: [0, -0.18, 0, 0, 0.3, 0], r: 0.0125, r1: 0.0134 },
      { rod: [0, 0.3, 0, 0, 0.78, 0], r: 0.0134, r1: 0.0145 },
    ],
    hold: [side({ type: 'power', at: [0, 0, 0] })],
  });
  put('ironrod', {
    model: 'item:rod',
    shape: 'rod',
    size: [0.031, 0.98],
    kg: 3,
    mid: [0, 0.37, 0],
    solid: [{ rod: [0, -0.12, 0, 0, 0.86, 0], r: 0.0148 }],
    hold: [side({ type: 'power', at: [0, 0, 0] })],
  });
  put('bamboo', {
    model: 'item:lathi2',
    shape: 'rod',
    size: [0.031, 1.5],
    kg: 1.2,
    mid: [0, 0.4, 0],
    solid: [
      { rod: [0, -0.35, 0, 0.006, 0.3, 0.004], r: 0.0155 },
      { rod: [0.006, 0.3, 0.004, 0, 1.12, 0], r: 0.0155 },
    ],
    hold: [side({ type: 'power', at: [0.003, 0, 0.002] })],
  });
  put('hockey', {
    model: 'item:hockey',
    shape: 'rod',
    size: [0.038, 0.98],
    kg: 1,
    mid: [0, 0.38, 0],
    solid: [
      { rod: [0, -0.1, 0, 0, 0.24, 0], r: 0.019 },
      { rod: [0, 0.24, 0, 0, 0.62, 0], r: 0.016 },
      {
        tube: [
          [0, 0.6, 0],
          [0, 0.8, 0.005],
          [0, 0.87, 0.045],
          [0, 0.87, 0.1],
          [0, 0.82, 0.13],
        ],
        r: 0.024,
      },
    ],
    hold: [side({ type: 'power', at: [0, 0, 0] })],
  });
  put('plank', {
    model: 'item:plank',
    shape: 'box',
    size: [0.09, 1.04, 0.028],
    kg: 2,
    mid: [0, 0.4, 0],
    solid: [{ box: [0, 0.31, 0, 0.045, 0.43, 0.014], round: 0.003 }],
    hold: [{ type: 'span', at: [-0.012, 0, 0], n: [1, 0, 0], f: [0, 0, 1] }],
  });
  put('bat', {
    model: 'part:bat',
    shape: 'box',
    size: [0.104, 0.9, 0.05],
    kg: 1.2,
    com: [0, 0.5, 0],
    two: 1,
    mid: [0, 0.35, 0],
    solid: [
      { rod: [0, -0.1, 0, 0, 0.15, 0], r: 0.0165 },
      { rod: [0, 0.15, 0, 0, 0.25, 0], r: 0.0195, r1: 0.03 },
      { box: [0, 0.52, 0.004, 0.052, 0.28, 0.024], round: 0.008 },
    ],
    hold: [side({ type: 'power', at: [0, -0.05, 0] }), side({ type: 'power', name: 'second', at: [0, 0.045, 0] })],
  });
  put(
    'broom',
    Object.assign(
      { model: 'part:broom' },
      turned(-0.42, 0, 0, 0, 0, 0, {
        shape: 'rod',
        size: [0.026, 1.24],
        kg: 0.9,
        two: 1,
        grows: 1,
        mid: [0, -0.16, 0],
        solid: [{ rod: [0, -0.78, 0, 0, 0.46, 0], r: 0.013 }],
        hold: [side({ type: 'power', at: [0, 0.02, 0] }), side({ type: 'power', name: 'low', at: [0, -0.2, 0] })],
      }),
    ),
  );
  put(
    'ladle',
    Object.assign(
      { model: 'part:ladle' },
      turned(-0.5, 0, 0, 0, 0, 0, {
        shape: 'rod',
        size: [0.01, 0.31],
        kg: 0.25,
        grows: 1,
        mid: [0, -0.1, 0],
        solid: [
          { rod: [0, -0.26, 0, 0, 0.05, 0], r: 0.005 },
          { rod: [0, -0.275, 0, 0, -0.255, 0], r: 0.02, r1: 0.05 },
        ],
        hold: [side({ type: 'power', at: [0, 0.004, 0], tilt: 30 })],
      }),
    ),
  );
  put(
    'fan',
    Object.assign(
      { model: 'part:fanR' },
      turned(-0.3, 0, 0, 0, 0, 0, {
        shape: 'box',
        size: [0.22, 0.3, 0.018],
        kg: 0.08,
        grows: 1,
        mid: [0, 0.1, 0],
        solid: [{ rod: [0, -0.05, 0, 0, 0.08, 0], r: 0.009 }, { box: [0, 0.155, 0, 0.11, 0.095, 0.003] }],
        hold: [side({ type: 'power', at: [0, -0.002, 0] })],
      }),
    ),
  );
  put('torch', {
    model: 'prop:torch',
    shape: 'rod',
    size: [0.054, 0.2],
    turn: [
      [1, 0, 0],
      [0, 0, 1],
      [0, -1, 0],
    ],
    kg: 0.35,
    solid: [
      { rod: [0, 0, -0.1, 0, 0, 0.05], r: 0.016 },
      { rod: [0, 0, 0.05, 0, 0, 0.075], r: 0.016, r1: 0.026 },
      { rod: [0, 0, 0.075, 0, 0, 0.1], r: 0.0268 },
    ],
    hold: [{ type: 'power', at: [0, 0, -0.03], n: [1, 0, 0], f: [0, -1, 0], tilt: 40 }],
  });
  put('staff', {
    model: 'part:staff',
    shape: 'rod',
    size: [0.028, 1.54],
    kg: 0.8,
    grows: 1,
    mid: [0, -0.25, 0.01],
    solid: [
      { rod: [0, -1.02, 0.02, 0.01, -0.2, 0], r: 0.014, r1: 0.0125 },
      { rod: [0.01, -0.2, 0, -0.005, 0.52, 0.01], r: 0.0125, r1: 0.011 },
    ],
    hold: [side({ type: 'power', at: [0.006, 0, 0.003] })],
  });
  /* the garage. The handle is held, the working end is up */
  put('spanner', {
    model: 'none',
    shape: 'box',
    size: [0.042, 0.25, 0.009],
    kg: 0.25,
    solid: [
      { box: [0, 0, 0, 0.0105, 0.1, 0.0032], round: 0.003 },
      { box: [0, 0.112, 0, 0.021, 0.018, 0.0045], round: 0.004 },
      { box: [0, -0.112, 0, 0.018, 0.015, 0.0045], round: 0.004 },
    ],
    hold: [side({ type: 'power', at: [0, -0.045, 0] })],
  });
  put('hammer', {
    model: 'none',
    shape: 'rod',
    size: [0.027, 0.32],
    kg: 0.7,
    com: [0, 0.12, 0],
    solid: [
      { rod: [0, -0.16, 0, 0, 0.14, 0], r: 0.0145, r1: 0.0115 },
      { rod: [0, 0.155, -0.05, 0, 0.155, 0.055], r: 0.0145 },
    ],
    hold: [side({ type: 'power', at: [0, -0.09, 0] })],
  });
  put('wrench', {
    model: 'none',
    shape: 'box',
    size: [0.06, 0.3, 0.016],
    kg: 0.9,
    solid: [
      { box: [0, -0.02, 0, 0.0135, 0.13, 0.0075], round: 0.004 },
      { box: [0.008, 0.13, 0, 0.032, 0.035, 0.0095], round: 0.004 },
    ],
    hold: [side({ type: 'power', at: [0, -0.07, 0] })],
  });
  put('screwdriver', {
    model: 'none',
    shape: 'rod',
    size: [0.029, 0.24],
    kg: 0.12,
    solid: [
      { rod: [0, -0.055, 0, 0, 0.05, 0], r: 0.0145 },
      { rod: [0, 0.05, 0, 0, 0.185, 0], r: 0.0032 },
    ],
    hold: [side({ type: 'power', at: [0, 0, 0], tilt: 34 })],
  });
  put('oilcan', {
    model: 'none',
    shape: 'rod',
    size: [0.104, 0.28],
    kg: 0.4,
    mid: [0, 0.1, 0],
    solid: [
      { rod: [0, 0, 0, 0, 0.07, 0], r: 0.051, r1: 0.045 },
      { rod: [0, 0.07, 0, 0, 0.1, 0], r: 0.045, r1: 0.016 },
      {
        tube: [
          [0, 0.11, 0],
          [0.03, 0.2, 0],
          [0.12, 0.27, 0],
        ],
        r: 0.006,
        r1: 0.002,
      },
    ],
    hold: [side({ type: 'cylinder', part: [0, 1], at: [0, 0.042, 0] })],
  });
  put('rag', {
    model: 'none',
    shape: 'ball',
    size: [0.07],
    kg: 0.08,
    solid: [{ ball: [0, 0, 0], r: [0.03, 0.045, 0.034] }],
    hold: [side({ type: 'sphere', at: [0, 0, 0] })],
  });
  put('cloth', {
    model: 'prop:cloth',
    shape: 'sheet',
    size: [0.22, 0.19, 0.02],
    kg: 0.1,
    mid: [0, 0, 0.018],
    solid: [{ sheet: [0, 0, 0.018, 0.1, 0.085], t: 0.016 }],
    hold: [{ type: 'palm', at: [0, 0, 0.01], n: [0, 0, 1], f: [0, 1, 0] }],
  });
  /* the barber, the writer */
  put('comb', {
    model: 'none',
    shape: 'card',
    size: [0.03, 0.17, 0.004],
    kg: 0.02,
    solid: [{ box: [0, 0, 0, 0.015, 0.085, 0.002], round: 0.001 }],
    hold: [{ type: 'paper', at: [0.002, -0.055, 0], n: [0, 0, 1], f: [0.5, 0.86, 0] }],
  });
  put('razor', {
    model: 'none',
    shape: 'rod',
    size: [0.012, 0.15],
    kg: 0.04,
    solid: [{ box: [0, -0.03, 0, 0.006, 0.05, 0.004], round: 0.003 }, { box: [0, 0.05, 0, 0.009, 0.035, 0.0025] }],
    hold: [{ type: 'lateral', at: [0, -0.012, 0], n: [0, 0, 1], f: [0.57, 0.82, 0] }],
  });
  put('pen', {
    model: 'prop:pen',
    shape: 'rod',
    size: [0.0134, 0.142],
    kg: 0.02,
    turn: [
      [0.765, 0.644, 0],
      [-0.644, 0.765, 0],
      [0, 0, 1],
    ],
    solid: [
      { rod: [0.0464, -0.0551, 0, -0.0309, 0.0367, 0], r: 0.0056, r1: 0.0054 },
      { rod: [-0.0309, 0.0367, 0, -0.0451, 0.0535, 0], r: 0.0042, r1: 0.0006 },
    ],
    hold: [{ type: 'tripod', at: [-0.0129, 0.0153, 0], n: [0.765, 0.644, 0], f: [0.597, -0.709, -0.375] }],
  });
  /* the gear lever, any lever with a round knob: the hand from above. y up */
  put('gearknob', {
    model: 'none',
    shape: 'ball',
    size: [0.044],
    kg: 0,
    solid: [
      { ball: [0, 0, 0], r: 0.022 },
      { rod: [0, -0.015, 0, 0, -0.3, 0], r: 0.006 },
    ],
    hold: [{ type: 'knob', at: [0, 0, 0], n: [0, -1, 0], f: [0, 0, 1] }],
  });
  /* the pull handle on the door of a car: x out of the door, y up, z towards the bonnet. Fingers behind the bow from above */
  put('cardoor', {
    model: 'none',
    shape: 'bar',
    size: [0.015, 0.11],
    turn: [
      [1, 0, 0],
      [0, 0, 1],
      [0, -1, 0],
    ],
    kg: 0,
    mid: [0.026, 0.002, 0],
    solid: [
      {
        tube: [
          [0.022, 0.002, 0.045],
          [0.026, 0.002, 0],
          [0.022, 0.002, -0.045],
        ],
        r: 0.0075,
      },
      {
        tube: [
          [-0.004, 0, 0.055],
          [0.022, 0.002, 0.045],
        ],
        r: 0.0075,
      },
      {
        tube: [
          [-0.004, 0, -0.055],
          [0.022, 0.002, -0.045],
        ],
        r: 0.0075,
      },
    ],
    hold: [{ type: 'hook', part: [0], at: [0.026, 0.002, 0], n: [-1, 0, 0], f: [0, 1, 0], mirror: 2 }],
    mirror: 2,
  });

  /* ---------- what hangs from the fingers: held by its loop alone ---------- */
  put('strap', {
    model: 'none',
    shape: 'ring',
    size: [0.13, 0.017],
    kg: 0,
    mid: [0, -0.05, 0],
    turn: [
      [0, 1, 0],
      [1, 0, 0],
      [0, 0, 1],
    ],
    solid: [
      {
        tube: [
          [0, 0.012, 0],
          [0, -0.02, 0.032],
          [0, -0.105, 0.062],
          [0, -0.115, 0.04],
          [0, -0.115, -0.04],
          [0, -0.105, -0.062],
          [0, -0.02, -0.032],
          [0, 0.012, 0],
        ],
        r: 0.0085,
      },
    ],
    hold: [{ type: 'bar', at: [0, -0.115, 0], n: [1, 0, 0], f: [0, 1, 0], tilt: 3 }],
  });
  put('shopbag', {
    model: 'part:shopbag',
    shape: 'bag',
    size: [0.1, 0.38, 0.26],
    kg: 2.5,
    com: [0, -0.36, 0],
    grows: 1,
    mid: [0, -0.31, 0],
    solid: [
      { box: [0, -0.31, 0, 0.05, 0.19, 0.13], round: 0.02 },
      {
        tube: [
          [0, 0, -0.046],
          [0, 0, 0.046],
        ],
        r: 0.0035,
      },
      ...[-0.04, 0.04].flatMap(x =>
        [-1, 1].map(s => ({
          tube: [
            [x, -0.13, 0.055 * s],
            [0, 0, 0.046 * s],
          ],
          r: 0.0035,
        })),
      ),
    ],
    hold: [down({ part: [1], at: [0, 0, 0] })],
  });
  put('tote', {
    model: 'part:tote',
    shape: 'bag',
    size: [0.1, 0.38, 0.34],
    kg: 3,
    com: [0, -0.45, 0],
    grows: 1,
    mid: [0, -0.41, 0],
    solid: [
      { box: [0, -0.41, 0, 0.05, 0.19, 0.17], round: 0.015 },
      {
        tube: [
          [0, 0, -0.044],
          [0, 0, 0.044],
        ],
        r: 0.006,
      },
    ],
    hold: [down({ part: [1], at: [0, 0, 0] })],
  });
  put('suitcase', {
    model: 'part:case',
    shape: 'box',
    size: [0.2, 0.4, 0.52],
    kg: 9,
    com: [0, -0.32, 0],
    grows: 1,
    mid: [0, -0.32, 0],
    solid: [
      { box: [0, -0.32, 0, 0.1, 0.2, 0.26], round: 0.02 },
      {
        tube: [
          [0, -0.01, -0.05],
          [0, -0.01, 0.05],
        ],
        r: 0.01,
      },
      {
        tube: [
          [0, -0.12, -0.08],
          [0, -0.01, -0.05],
        ],
        r: 0.01,
      },
      {
        tube: [
          [0, -0.12, 0.08],
          [0, -0.01, 0.05],
        ],
        r: 0.01,
      },
    ],
    hold: [down({ part: [1], at: [0, -0.01, 0] })],
  });
  put('kettle', {
    model: 'part:kettleL',
    shape: 'bag',
    size: [0.24, 0.31, 0.24],
    kg: 2.4,
    com: [0, -0.22, 0],
    grows: 1,
    mid: [0, -0.18, 0],
    solid: [
      { rod: [0, -0.305, 0, 0, -0.14, 0], r: 0.11, r1: 0.06 },
      {
        tube: [
          [0, -0.019, -0.0375],
          [0, -0.0075, 0],
          [0, -0.019, 0.0375],
        ],
        r: 0.0125,
      },
      {
        tube: [
          [0, -0.1425, -0.0775],
          [0, -0.055, -0.075],
          [0, -0.011, 0],
        ],
        r: 0.0069,
      },
      {
        tube: [
          [0, -0.1425, 0.0775],
          [0, -0.055, 0.075],
          [0, -0.011, 0],
        ],
        r: 0.0069,
      },
    ],
    hold: [down({ part: [1], at: [0, -0.01, 0] })],
  });
  put('kettleF', {
    model: 'prop:kettle',
    shape: 'bag',
    size: [0.2, 0.25, 0.19],
    kg: 1.8,
    com: [0, -0.18, 0],
    mid: [0, -0.12, 0],
    solid: [
      { rod: [0, -0.24, 0, 0, -0.07, 0], r: 0.095, r1: 0.02 },
      {
        tube: [
          [-0.055, -0.02, 0],
          [0, 0.004, 0],
          [0.055, -0.02, 0],
        ],
        r: 0.006,
      },
    ],
    hold: [down({ part: [1], at: [0, 0.004, 0], n: [0, 0, 1] })],
  });
  put('tiffin', {
    model: 'prop:tiffin',
    shape: 'bag',
    size: [0.152, 0.28, 0.141],
    kg: 1.6,
    com: [0, -0.16, 0],
    mid: [0, -0.13, 0],
    solid: [
      { rod: [0, -0.27, 0, 0, -0.05, 0], r: 0.0705 },
      {
        tube: [
          [-0.044, -0.004, 0],
          [0, 0.004, 0],
          [0.044, -0.004, 0],
        ],
        r: 0.006,
      },
    ],
    hold: [down({ part: [1], at: [0, 0.002, 0], n: [0, 0, 1] })],
  });
  put('bucket', {
    model: 'prop:bucket',
    shape: 'bag',
    size: [0.31, 0.4, 0.31],
    kg: 6,
    com: [0, 0.13, 0],
    mid: [0, 0.2, 0],
    solid: [
      { rod: [0, 0.004, 0, 0, 0.283, 0], r: 0.105, r1: 0.156 },
      {
        tube: [
          [-0.05, 0.403, 0],
          [0.05, 0.403, 0],
        ],
        r: 0.01,
      },
    ],
    hold: [down({ part: [1], at: [0, 0.403, 0], n: [0, 0, 1] })],
  });

  /* ---------- both hands: the same hold for both, or a second one (two = its number) ---------- */
  /* boxes: the palm flat against the side, the fingers hooked round the lower edge */ const boxed = (n, model, w, y0, y1, d, kg) =>
    put(n, {
      model,
      shape: 'box',
      size: [2 * w, y1 - y0, 2 * d],
      kg,
      two: 0,
      mid: [0, (y0 + y1) / 2, 0],
      solid: [{ box: [0, (y0 + y1) / 2, 0, w, (y1 - y0) / 2, d], round: 0.004 }],
      hold: [{ type: 'edge', at: [-w, y0 + 0.052, 0], n: [1, 0, 0], f: [0, -1, 0] }],
    });
  boxed('carton', 'item:carton', 0.22, 0, 0.34, 0.17, 4);
  boxed('fruitcrate', 'item:crate', 0.259, 0.005, 0.32, 0.185, 9);
  boxed('milkcan', 'item:can', 0.158, 0, 0.5, 0.158, 9);
  boxed('metalbox', 'prop:box', 0.13, -0.07, 0.066, 0.09, 1.5);
  boxed('cartonF', 'prop:carton', 0.194, -0.13, 0.1, 0.144, 3);
  boxed('bundle', 'prop:bundle', 0.194, -0.094, 0.092, 0.144, 8);
  /* the crate of tiffins on the head: the fingers up its side, the thumb under it */
  put('tiffincrate', {
    model: 'part:crate',
    shape: 'box',
    size: [0.49, 0.1, 1.64],
    kg: 32,
    two: 0,
    grows: 1,
    mid: [0, 0.085, 0],
    solid: [{ box: [0, 0.085, 0, 0.245, 0.05, 0.82], round: 0.003 }],
    hold: [
      {
        type: 'edge',
        at: [-0.245, 0.09, 0.1],
        n: [1, 0, 0],
        f: [0, 1, 0],
        use: [],
        loose: [0, 0.05, 0.05, 0.06, 0.08],
        thumbAt: [
          [-0.222, 0.035, 0.12],
          [0, -1, 0],
        ],
      },
    ],
  });
  /* the enamel sign of the station: both hands at its short edges, fingers behind, thumbs before. Seen by the one who reads it; 'show' = he stands behind it and shows it */
  put('sign', {
    model: 'none',
    shape: 'box',
    size: [0.64, 0.35, 0.007],
    kg: 2.2,
    two: 0,
    solid: [{ box: [0, 0, 0, 0.32, 0.175, 0.0035] }],
    hold: [
      { type: 'plate', at: [0.28, -0.04, 0], n: [0, 0, 1], f: [-0.97, 0.24, 0] },
      { type: 'plate', name: 'show', at: [-0.28, -0.04, 0], n: [0, 0, 1], f: [0.97, 0.24, 0] },
    ],
  });
  /* the clapper board: the right hand under its lower corner, the left one at the free end of the striped stick (written, as always, for a right hand) */
  put('clapper', {
    model: 'prop:clap',
    shape: 'box',
    size: [0.29, 0.215, 0.012],
    kg: 0.6,
    two: 1,
    mid: [0, -0.022, 0],
    solid: [
      { box: [0, -0.0225, 0, 0.145, 0.1075, 0.006] },
      {
        box: [-0.0104, 0.1669, 0, 0.145, 0.013, 0.008],
        turn: [
          [0.9553, 0.2955, 0],
          [-0.2955, 0.9553, 0],
          [0, 0, 1],
        ],
      },
    ],
    hold: [
      { type: 'plate', part: [0], at: [-0.095, -0.095, 0], n: [0, 0, 1], f: [0.34, 0.94, 0] },
      { type: 'paper', name: 'stick', part: [0], at: [-0.1, 0.075, 0], n: [0, 0, 1], f: [0.94, 0.34, 0] },
    ],
  });
  /* a megaphone with a pistol grip: the horn along z, the grip below it */
  put('megaphone', {
    model: 'none',
    shape: 'rod',
    size: [0.2, 0.35],
    turn: [
      [1, 0, 0],
      [0, 0, 1],
      [0, -1, 0],
    ],
    kg: 0.9,
    mid: [0, 0.075, 0.06],
    solid: [
      { rod: [0, -0.06, -0.012, 0, 0.045, 0.004], r: 0.014 },
      { rod: [0, 0.075, -0.1, 0, 0.075, 0.09], r: 0.03, r1: 0.05 },
      { rod: [0, 0.075, 0.09, 0, 0.075, 0.215], r: 0.05, r1: 0.103 },
    ],
    hold: [side({ type: 'power', part: [0], at: [0, -0.012, -0.004], tilt: 10 })],
  });

  /* ---------- the invented weapons. z ahead, y up; the wooden pin is the grip, the second hand takes the pin in front ---------- */
  put('popat', {
    model: 'arm:popat',
    shape: 'box',
    size: [0.05, 0.14, 0.28],
    kg: 0.7,
    mid: [0, 0.01, 0.04],
    solid: [
      {
        tube: [
          [0, -0.066, -0.022],
          [0, -0.048, -0.0145],
          [0, -0.02, -0.005],
          [0, 0.02, 0.001],
        ],
        r: 0.0172,
        r1: 0.015,
      },
      { rod: [0, 0.045, -0.088, 0, 0.045, 0.15], r: 0.0225 },
      {
        tube: [
          [0, 0.022, 0.028],
          [0, 0.008, 0.031],
          [0, 0.002, 0.036],
        ],
        r: 0.0028,
      },
    ],
    hold: [side({ type: 'power', part: [0], at: [0, -0.026, -0.007], tilt: 9 })],
  });
  put('dabba', {
    model: 'arm:dabba',
    shape: 'box',
    size: [0.06, 0.2, 0.75],
    kg: 2.4,
    two: 1,
    mid: [0, 0.03, 0.15],
    solid: [
      {
        tube: [
          [0, -0.086, -0.012],
          [0, -0.07, -0.01],
          [0, -0.04, -0.004],
          [0, 0.03, 0],
        ],
        r: 0.015,
        r1: 0.0162,
      },
      {
        tube: [
          [0, -0.086, 0.223],
          [0, -0.07, 0.225],
          [0, -0.04, 0.231],
          [0, 0.03, 0.235],
        ],
        r: 0.015,
        r1: 0.0162,
      },
      { box: [0, 0.053, 0.0975, 0.0265, 0.0245, 0.2055] },
    ],
    hold: [
      side({ type: 'power', part: [0], at: [0, -0.028, -0.004], tilt: 12 }),
      side({ type: 'power', name: 'second', part: [1], at: [0, -0.028, 0.231], tilt: 12 }),
    ],
  });
  put('dhappa', {
    model: 'arm:dhappa',
    shape: 'rod',
    size: [0.14, 0.52],
    turn: [
      [1, 0, 0],
      [0, 0, 1],
      [0, -1, 0],
    ],
    kg: 2.6,
    two: 1,
    mid: [0, 0.1, 0.18],
    solid: [
      {
        tube: [
          [0, -0.072, -0.01],
          [0, -0.05, -0.006],
          [0, 0.05, 0],
        ],
        r: 0.0158,
        r1: 0.0165,
      },
      {
        tube: [
          [0, -0.072, 0.252],
          [0, -0.05, 0.256],
          [0, 0.064, 0.262],
        ],
        r: 0.0158,
        r1: 0.0165,
      },
      { rod: [0, 0.1, -0.08, 0, 0.1, 0.165], r: 0.062 },
      { rod: [0, 0.1, 0.165, 0, 0.1, 0.44], r: 0.0435 },
    ],
    hold: [
      side({ type: 'power', part: [0], at: [0, -0.018, -0.004], tilt: 12 }),
      side({ type: 'power', name: 'second', part: [1], at: [0, -0.014, 0.259], tilt: 12 }),
    ],
  });
  put('gulel', {
    model: 'arm:gulel',
    shape: 'rod',
    size: [0.026, 0.2],
    kg: 0.12,
    solid: [
      { rod: [0, -0.085, 0, 0, 0.026, 0], r: 0.0142, r1: 0.013 },
      {
        tube: [
          [0, 0.014, 0],
          [0.015, 0.038, 0],
          [0.033, 0.068, 0],
          [0.0425, 0.124, 0],
        ],
        r: 0.0112,
        r1: 0.008,
      },
      {
        tube: [
          [0, 0.014, 0],
          [-0.015, 0.038, 0],
          [-0.033, 0.068, 0],
          [-0.0425, 0.124, 0],
        ],
        r: 0.0112,
        r1: 0.008,
      },
    ],
    hold: [side({ type: 'power', part: [0], at: [0, -0.036, 0] })],
  });
  put('rocket', {
    model: 'arm:rocket',
    shape: 'rod',
    size: [0.037, 0.55],
    kg: 0.06,
    mid: [0, -0.17, 0],
    solid: [
      { rod: [0.0165, -0.44, 0, 0.0165, 0.03, 0], r: 0.003 },
      { rod: [0, -0.058, 0, 0, 0.058, 0], r: 0.0148 },
    ],
    hold: [{ type: 'lateral', part: [0], at: [0.0165, -0.2, 0], n: [1, 0, 0], f: [0, 0.35, 0.94] }],
  });
  put('sutli', {
    model: 'arm:sutli',
    shape: 'ball',
    size: [0.066],
    kg: 0.09,
    solid: [{ ball: [0, 0, 0], r: 0.0325 }],
    hold: [side({ type: 'sphere', at: [0, 0, 0] })],
  });
  put('waterballoon', {
    model: 'arm:balloon',
    shape: 'ball',
    size: [0.112],
    kg: 0.5,
    mid: [0, -0.004, 0],
    solid: [{ ball: [0, -0.004, 0], r: [0.0565, 0.062, 0.0565] }],
    hold: [side({ type: 'sphere', at: [0, -0.004, 0] })],
  });
  put('gulal', {
    model: 'arm:gulal',
    shape: 'ball',
    size: [0.09],
    kg: 0.05,
    solid: [{ ball: [0, -0.004, 0], r: [0.046, 0.034, 0.046] }],
    hold: [{ type: 'bowl', at: [0, -0.03, 0], n: [0, 1, 0], f: [0, 0, 1] }],
  });
  put('smokepot', {
    model: 'arm:dhuaan',
    shape: 'rod',
    size: [0.168, 0.155],
    kg: 0.9,
    solid: [{ ball: [0, -0.012, 0], r: [0.084, 0.067, 0.084] }],
    hold: [{ type: 'bowl', at: [0, -0.078, 0], n: [0, 1, 0], f: [0, 0, 1] }],
  });

  /* ---------- the names the game uses for the same things ---------- */
  Object.assign(GRIP.alias, {
    lathi: 'stick',
    phoneR: 'phone',
    phoneV: 'phone',
    phoneC: 'phone',
    paper: 'newspaper',
    umbrellaB: 'umbrella',
    glass: 'cutting',
    clip: 'clipboard',
    plate: 'thali',
    laddoo: 'sweets',
    clap: 'clapper',
    mega: 'megaphone',
    box: 'metalbox',
  });
}
