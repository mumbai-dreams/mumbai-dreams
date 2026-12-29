/* ============================================================
   15n  THE BODIES MADE VISIBLE, for looking after them. Off unless BODYDEBUG is set (console: BODYDEBUG = 1, or the switch in the tweak panel).
        green rings = the room somebody takes, white bones = the skeleton that blows and falls are measured against, crosses = where a foot stands (green) or is going to stand (yellow),
        red rays = ways that are blocked for you, orange boxes = vehicles as people meet them, blue balls = the parts of a falling body
   ============================================================ */
window.BODYDEBUG = window.BODYDEBUG || 0;
{
  const MAX = 24000;
  let L = null,
    P = null,
    C = null,
    n = 0;
  const seg = (ax, ay, az, bx, by, bz, c) => {
    if (n > MAX - 2) return;
    P[n * 3] = ax;
    P[n * 3 + 1] = ay;
    P[n * 3 + 2] = az;
    P[n * 3 + 3] = bx;
    P[n * 3 + 4] = by;
    P[n * 3 + 5] = bz;
    for (let i = 0; i < 6; i++) C[n * 3 + i] = c[i % 3];
    n += 2;
  };
  const oval = (x, y, z, ax, az, a, b, c, m = 20) => {
    let u = x + ax * a,
      v = z + az * a;
    for (let i = 1; i <= m; i++) {
      const t = (i / m) * TAU,
        s = Math.sin(t) * b,
        k = Math.cos(t) * a,
        X = x + ax * k - az * s,
        Z = z + az * k + ax * s;
      seg(u, y, v, X, y, Z, c);
      u = X;
      v = Z;
    }
  };
  const G = [0.1, 1, 0.2],
    W = [1, 1, 1],
    Y = [1, 0.85, 0],
    R = [1, 0.1, 0.05],
    O = [1, 0.5, 0],
    B = [0.2, 0.6, 1],
    BONES = [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [3, 7],
      [7, 8],
      [8, 9],
      [3, 11],
      [11, 12],
      [12, 13],
      [0, 14],
      [14, 15],
      [15, 16],
      [16, 17],
      [0, 18],
      [18, 19],
      [19, 20],
      [20, 21],
    ];
  function one(p) {
    const b = p.body,
      me = p === PL.person,
      y = p.y + 0.03;
    if (p.st !== 'down') {
      const r = me ? (PL.sq ? GAPR : 0.3) : BR_;
      oval(p.x, y, p.z, 1, 0, r, r, G);
    }
    if (b && b.sk && b.skn >= FN - 1) {
      const s = b.sk;
      for (const [i, j] of BONES) seg(s[i * 3], s[i * 3 + 1], s[i * 3 + 2], s[j * 3], s[j * 3 + 1], s[j * 3 + 2], W);
    }
    if (b && b.ft && b.near)
      for (const f of b.ft) {
        const on = f.on,
          c = on ? G : Y,
          X = on ? f.hx : p.x + 0,
          Z = on ? f.hz : p.z + 0,
          H = (on ? f.gy : f.ly) + 0.01;
        if (!on) continue;
        seg(X - 0.07, H, Z, X + 0.07, H, Z, c);
        seg(X, H, Z - 0.07, X, H, Z + 0.07, c);
      }
    const r = p.rd;
    if (r && r.P)
      for (let i = 0; i < r.P.length; i += 3) {
        oval(r.P[i], r.P[i + 1], r.P[i + 2], 1, 0, 0.06, 0.06, B, 8);
      }
  }
  HOOK.draw.push(function bodyDebug() {
    if ((!BODYDEBUG && !(CONFIG.body_debug && tune.body_debug > 0)) || !GAME.on || !HUM.ready) {
      if (L) L.visible = false;
      return;
    }
    if (!L) {
      const g = new THREE.BufferGeometry();
      P = new Float32Array(MAX * 3);
      C = new Float32Array(MAX * 3);
      g.setAttribute('position', new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage));
      g.setAttribute('color', new THREE.BufferAttribute(C, 3).setUsage(THREE.DynamicDrawUsage));
      L = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ vertexColors: true, depthTest: false, transparent: true, fog: false }));
      L.frustumCulled = false;
      L.renderOrder = 999;
      scene.add(L);
    }
    n = 0;
    one(PL.person);
    for (let i = 0; i < BP.n; i++) {
      const p = BP.p[i];
      if (Math.abs(p.x - PL.x) + Math.abs(p.z - PL.z) < 18) one(p);
    }
    for (const p of BP.down) if (Math.abs(p.x - PL.x) + Math.abs(p.z - PL.z) < 24) one(p);
    if (!PL.on)
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * TAU,
          s = Math.sin(a),
          c = Math.cos(a);
        if (wallHit(PL.x + s * 0.3, PL.z + c * 0.3, 0.28))
          seg(PL.x + s * 0.3, PL.y + 1, PL.z + c * 0.3, PL.x + s * 0.75, PL.y + 1, PL.z + c * 0.75, R);
      }
    for (const v of VEHS) {
      if (Math.abs(v.x - PL.x) + Math.abs(v.z - PL.z) > 24) continue;
      const c = Math.cos(v.yaw),
        s = Math.sin(v.yaw),
        w = v.S.hw + 0.2,
        l = v.S.hl + 0.27,
        q = (x, z) => [v.x + x * c + z * s, v.y0 + 0.4, v.z - x * s + z * c],
        K = [q(-w, -l), q(w, -l), q(w, l), q(-w, l)];
      for (let i = 0; i < 4; i++) {
        const a = K[i],
          b = K[(i + 1) % 4];
        seg(a[0], a[1], a[2], b[0], b[1], b[2], O);
      }
    }
    const g = L.geometry;
    g.setDrawRange(0, n);
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true;
    L.visible = true;
  });
}
