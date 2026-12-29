/* ============================================================
   18m1h  M08, THE MACHINE BEFORE THE HOUSE: 18m1d builds it, here it goes to work. Boom and bucket stand over the pavement of the garage and come down where the mission wants somebody to stand,
          the driver turns with his cab, and two lamps on the roof of the cab burn as long as the diesel runs.
          M8.over(k) = how boom, stick and bucket stand when the bucket is k of the way down (0: high above the pavement, 1: at knee height); M8.lamp(i) = where a lamp is now, [x, y, z]
   ============================================================ */
{
  const L = {
    k: 0,
    at: [
      [0.36, 2.585, 0.84],
      [0.98, 2.585, 0.84],
    ],
    box: null,
    glass: null,
  };
  M8.over = k => ({ boom: lerp(-0.35, 0.27, k), stick: lerp(-0.62, -0.4, k), bucket: 0.2 });
  M8.lamp = i => {
    const P = M8.parts,
      m = P && P.house.matrix.elements,
      [x, y, z] = L.at[i];
    return m
      ? [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]]
      : null;
  };
  /* "a quarter turn to the left" means: towards the house, to the place under the bucket. The mission counts its way down in the angle of the stick, .95 high to .30 low */
  let was = null;
  const side = v => {
    const [x, z] = m8At(1.2, 2.6);
    return wrapA(Math.atan2(x - v.x, z - v.z) - v.yaw);
  };
  HOOK.draw.unshift(() => {
    const v = M8.at,
      D = v && !v.gone && v.dg;
    was = null;
    if (!D) return;
    const T = D.T;
    if (T.turn < -1.5) {
      D.house = side(v);
      if (D.turn < -1.5) {
        D.turn = D.house;
        Object.assign(D, M8.over(clamp((0.95 - T.stick) / 0.65, 0, 1)));
      }
      T.turn = D.house;
    }
    if (D.house === undefined || Math.abs(T.turn - D.house) > 0.01) return;
    was = { boom: T.boom, stick: T.stick, bucket: T.bucket };
    Object.assign(T, M8.over(clamp((0.95 - T.stick) / 0.65, 0, 1)));
  });
  HOOK.load.push(() => {
    const mesh = f => {
      const g = new GB(900);
      g.at(0, 0, 0, 0);
      f(g);
      const m = new THREE.Mesh(g.geo(), MAT.kit);
      m.matrixAutoUpdate = false;
      m.visible = false;
      m.layers.set(LAYER_DYN);
      scene.add(m);
      return m;
    };
    L.box = mesh(g => {
      g.mat(K.plain, 0x17181a, 0.5);
      for (const [x, y, z] of L.at) {
        g.box(x - 0.095, y - 0.065, z - 0.08, x + 0.095, y + 0.065, z + 0.05);
        g.box(x - 0.014, y - 0.1, z - 0.03, x + 0.014, y - 0.05, z);
      }
    });
    L.glass = mesh(g => {
      g.mat(K.ceramic, 0xfff0cc, 0.3, 0, 1);
      for (const [x, y, z] of L.at) g.box(x - 0.078, y - 0.05, z + 0.05, x + 0.078, y + 0.05, z + 0.056);
    });
  });
  HOOK.draw.push(dt => {
    const v = M8.at,
      D = v && v.dg,
      P = M8.parts;
    if (D && was) Object.assign(D.T, was);
    if (!P || !L.box) return;
    const on = P.house.visible;
    L.k = damp(L.k, D && D.on && !v.gone ? 1 : 0, D && D.on ? 4 : 2.6, dt);
    L.box.visible = on;
    L.glass.visible = on && L.k > 0.3;
    if (!on) return;
    for (const m of [L.box, L.glass]) {
      m.matrix.copy(P.house.matrix);
      m.matrixWorldNeedsUpdate = true;
    }
    /* the driver sits in the cab, and the cab turns */ const a = M8.c && M8.c.A && M8.c.A.dagdu;
    if (a && a.bed && a.bed.v === v) {
      const c = Math.cos(D.turn),
        s = Math.sin(D.turn);
      a.bed.x = 0.67 * c + 0.1 * s;
      a.bed.z = -0.67 * s + 0.1 * c;
      a.bed.yaw = D.turn;
    }
  });
  {
    const f = vrEnd;
    vrEnd = function () {
      if (L.box && L.box.visible && L.k > 0.02 && VR.glow) {
        const m = M8.parts.house.matrix.elements,
          C = camera.position,
          fl = TODCUR.flare ?? 1;
        for (let i = 0; i < 2; i++) {
          const p = M8.lamp(i),
            dx = C.x - p[0],
            dy = C.y - p[1],
            dz = C.z - p[2],
            d = Math.hypot(dx, dy, dz) || 1,
            q = (dx * m[8] + dy * m[9] + dz * m[10]) / d;
          if (q < 0.05) continue;
          const k = q * Math.sqrt(q) * L.k * L.k * Math.max(0.35, fl) * (0.45 + 0.55 * smooth(4, 40, d));
          VR.glow.add(p[0], p[1], p[2], 0.8, 2.7 * k, 2.15 * k, 1.35 * k);
        }
      }
      return f.apply(this, arguments);
    };
  }
}
