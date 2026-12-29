/* ============================================================
   14j  THE CABIN: a steering wheel that turns with the hands on it, gear changes, the look over the shoulder,
        and an inside to the bodywork when you sit in the driver's seat
   ============================================================ */
const CABIN = { sw: {}, inner: null };
/* a merged mesh taken apart again into the pieces it was built from: [{ t: first index of each triangle, a: low corner, b: high corner }] */
function meshPieces(g) {
  const P = g.attributes.position.array,
    I = g.index.array,
    N = P.length / 3,
    key = new Map(),
    id = new Int32Array(N),
    up = new Int32Array(N),
    top = i => {
      while (up[i] !== i) i = up[i] = up[up[i]];
      return i;
    };
  for (let i = 0; i < N; i++) {
    const k =
        (Math.round(P[i * 3] * 2000) + 16384) * 1073741824 +
        (Math.round(P[i * 3 + 1] * 2000) + 4096) * 32768 +
        Math.round(P[i * 3 + 2] * 2000) +
        16384,
      q = key.get(k);
    if (q === undefined) key.set(k, i);
    id[i] = q === undefined ? i : q;
    up[i] = i;
  }
  for (let i = 0; i < I.length; i += 3) {
    const a = top(id[I[i]]);
    up[top(id[I[i + 1]])] = a;
    up[top(id[I[i + 2]])] = a;
  }
  const M = new Map();
  for (let i = 0; i < I.length; i += 3) {
    const r = top(id[I[i]]);
    let o = M.get(r);
    if (!o) M.set(r, (o = { t: [], a: [9, 9, 9], b: [-9, -9, -9] }));
    o.t.push(i);
    for (let j = 0; j < 3; j++)
      for (let c = 0; c < 3; c++) {
        const v = P[I[i + j] * 3 + c];
        if (v < o.a[c]) o.a[c] = v;
        if (v > o.b[c]) o.b[c] = v;
      }
  }
  return [...M.values()];
}
/* lift the steering wheel out of the near model and make it an instanced piece of its own */
function cutCabin(type) {
  const S = VEH[type],
    T = VR.types[type];
  if (!S || S.craft || S.two || S.three || !S.whl || !T || !T.near.body) return;
  const g = T.near.body.m.geometry,
    P = g.attributes.position.array,
    I = g.index.array,
    gone = new Uint8Array(I.length / 3),
    [wx, wy, wz, wr] = S.whl,
    rim = [];
  for (const o of meshPieces(g)) {
    const c = o.a.map((v, i) => (v + o.b[i]) / 2);
    if (
      o.t.length > 2 &&
      Math.hypot(c[0] - wx, c[1] - wy, c[2] - wz) < 0.13 &&
      Math.max(o.b[0] - o.a[0], o.b[1] - o.a[1], o.b[2] - o.a[2]) < wr * 2.5
    )
      rim.push([o, c]);
  }
  const ring = rim.find(q => q[0].b[0] - q[0].a[0] > wr * 1.7);
  if (ring && rim.reduce((n, q) => n + q[0].t.length, 0) > 60) {
    /* its slope, and which way the top leans */ const o = ring[0],
      ex = [o.b[1] - o.a[1], o.b[2] - o.a[2]],
      sp = rim.find(q => q !== ring && q[1][1] - wy > 0.04),
      sg = sp ? Math.sign(sp[1][2] - wz) || 1 : 1,
      tau = Math.atan2(Math.max(0, ex[1] - 0.03), Math.max(0.05, ex[0] - 0.03)) * sg,
      ct = Math.cos(-tau),
      st = Math.sin(-tau),
      ids = new Map(),
      ix = [];
    for (const [q] of rim)
      for (const t of q.t) {
        gone[t / 3] = 1;
        for (let j = 0; j < 3; j++) {
          const v = I[t + j];
          let k = ids.get(v);
          if (k === undefined) ids.set(v, (k = ids.size));
          ix.push(k);
        }
      }
    const V = [...ids.keys()],
      G = new THREE.BufferGeometry();
    for (const n in g.attributes) {
      const A = g.attributes[n];
      if (A.isInstancedBufferAttribute) continue;
      const B = new A.array.constructor(V.length * A.itemSize);
      V.forEach((v, k) => {
        for (let c = 0; c < A.itemSize; c++) B[k * A.itemSize + c] = A.array[v * A.itemSize + c];
      });
      G.setAttribute(n, new THREE.BufferAttribute(B, A.itemSize, A.normalized));
    }
    /* lay it flat in its own frame: x left, y to the top spoke, z towards the windscreen */ const q = G.attributes.position.array,
      nr = G.attributes.normal,
      nk = nr.itemSize;
    for (let k = 0; k < V.length; k++) {
      const y = q[k * 3 + 1] - wy,
        z = q[k * 3 + 2] - wz;
      q[k * 3] -= wx;
      q[k * 3 + 1] = y * ct - z * st;
      q[k * 3 + 2] = y * st + z * ct;
      const a = nr.array[k * nk + 1],
        b = nr.array[k * nk + 2];
      nr.array[k * nk + 1] = a * ct - b * st;
      nr.array[k * nk + 2] = a * st + b * ct;
    }
    G.setIndex(ix);
    G.computeBoundingSphere();
    const mx = T.near.max,
      m = new THREE.InstancedMesh(G, MAT.veh, mx),
      s2 = instGeo(G, mx);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(mx * 3).fill(1), 3);
    m.count = 0;
    m.frustumCulled = false;
    m.castShadow = false;
    m.receiveShadow = true;
    m.layers.set(LAYER_DYN);
    scene.add(m);
    CABIN.sw[type] = { m, st: s2, n: 0, c: [wx, wy, wz], r: wr, tau: Math.max(0.35, Math.abs(tau)) };
  }
  let n = 0;
  for (let i = 0; i < gone.length; i++) n += 1 - gone[i];
  const J = new I.constructor(n * 3);
  let k = 0;
  for (let i = 0; i < gone.length; i++)
    if (!gone[i]) {
      J[k++] = I[i * 3];
      J[k++] = I[i * 3 + 1];
      J[k++] = I[i * 3 + 2];
    }
  g.setIndex(new THREE.BufferAttribute(J, 1));
}
HOOK.load.push(() => {
  for (const k in VEH)
    try {
      cutCabin(k);
    } catch (e) {
      console.warn('cabin', k, e.message);
    }
  const m = (CABIN.inner = new THREE.Mesh(
    new THREE.BufferGeometry(),
    patch(std({ color: 0x57524a, roughness: 0.95, side: THREE.BackSide }), 'inner', {}),
  ));
  m.visible = false;
  m.frustumCulled = false;
  m.matrixAutoUpdate = false;
  m.receiveShadow = true;
  m.layers.set(LAYER_FX);
  scene.add(m);
});
/* the wheel turns two and a half times as far as the road wheels do */
const wheelTurn = v => clamp((v.steer || 0) * -2.6, -2.4, 2.4);
const _sw1 = new M4(),
  _sw2 = new M4();
vrBegin = (old =>
  function () {
    old();
    for (const k in CABIN.sw) CABIN.sw[k].n = 0;
    if (CABIN.inner) CABIN.inner.visible = false;
  })(vrBegin);
vrDraw = (old =>
  function (v) {
    const T = VR.types[v.type];
    if (!T || !T.near) return old(v);
    const n0 = T.near.n;
    old(v);
    if (T.near.n <= n0) return;
    const i = n0 * 16,
      B = T.near.body.m.instanceMatrix.array,
      W = CABIN.sw[v.type];
    if (W && W.n < W.m.instanceMatrix.count) {
      const c = Math.cos(W.tau),
        s = Math.sin(W.tau),
        a = wheelTurn(v),
        ca = Math.cos(a),
        sa = Math.sin(a),
        j = W.n++;
      /* place, slope, turn */ _sw1.fromArray(B, i);
      _sw2.set(ca, -sa, 0, W.c[0], c * sa, c * ca, -s, W.c[1], s * sa, s * ca, c, W.c[2], 0, 0, 0, 1);
      _sw1.multiply(_sw2);
      W.m.instanceMatrix.array.set(_sw1.elements, j * 16);
      const st = T.near.body.st.array;
      W.st.setXYZW(j, st[n0 * 4], st[n0 * 4 + 1], st[n0 * 4 + 2], st[n0 * 4 + 3]);
    }
    if (cockpit(v) && CABIN.inner && !v.S.two) {
      const m = CABIN.inner;
      if (m.userData.t !== v.type) {
        m.userData.t = v.type;
        const g = T.near.body.m.geometry,
          q = new THREE.BufferGeometry();
        for (const k of ['position', 'normal', 'uv']) if (g.attributes[k]) q.setAttribute(k, g.attributes[k]);
        q.setIndex(g.index);
        m.geometry = q;
      }
      m.matrix.fromArray(B, i);
      m.matrixWorld.copy(m.matrix);
      m.visible = true;
    }
  })(vrDraw);
vrEnd = (old =>
  function () {
    old();
    for (const k in CABIN.sw) {
      const W = CABIN.sw[k];
      W.m.count = W.n;
      W.m.visible = W.n > 0;
      if (W.n) {
        W.m.instanceMatrix.clearUpdateRanges();
        W.m.instanceMatrix.addUpdateRange(0, W.n * 16);
        W.m.instanceMatrix.needsUpdate = true;
        W.st.needsUpdate = true;
      }
    }
  })(vrEnd);

/* ---------- hands and head. c.dv is the vehicle a seated person is driving ---------- */
drawDriver = (old =>
  function (v, q) {
    if (v.hd) {
      v.hd.dv = v;
      const D = v.D,
        k = v.hd,
        dt = FDT;
      k.back = damp(k.back || 0, v.v < -0.4 || (D && D.g < 0 && D.brk > 0.1) ? 1 : 0, 5, dt);
      k.gear = Math.max(0, (k.gear || 0) - dt * 2.6);
      if (D && D.g !== k.g0) {
        if (k.g0 !== undefined && D.g > 0) k.gear = 1;
        k.g0 = D.g;
      }
      k.toot = damp(k.toot || 0, v === PL.on ? (IN.horn ? 1 : 0) : v.honk > 1.5 ? 1 : 0, 16, dt);
      k.look = damp(k.look || 0, clamp((v.steer || 0) * 1.3, -0.6, 0.6), 5, dt);
    }
    old(v, q);
  })(drawDriver);
/* the running clips have both hands closed: that is the grip */ const fistOf = () =>
  CABIN.fist || (CABIN.fist = (HUM.clip.frun || HUM.clip.sprint || HUM.clip.sit1).g);
procPre = (old =>
  function (c) {
    old(c);
    const v = c.dv;
    if (!v || (c.st !== 'drive' && c.st !== 'ride')) return;
    const b = c.back || 0,
      l = c.look || 0;
    if (c.st === 'drive') {
      /* half turned in the seat, one arm behind the next seat, eyes out of the back window */ twist(0.62 * b);
      adj(4, 0, 1, 0, 0.45 * b + l * 0.3);
      adj(5, 0, 1, 0, 0.95 * b + l * 0.55);
    } else adj(5, 0, 1, 0, 0.8 * b + l * 0.4);
    if (NBn === NB) {
      const g = fistOf();
      for (let k = 25; k < 55; k++) qnl(c.q, k * 4, c.q, k * 4, g, (k - 25) * 4, 0.85);
    }
  })(procPre);
procPost = (old =>
  function (c) {
    const v = c.dv,
      W = c.wheel;
    if (!v || c.st !== 'drive' || !W) return old(c);
    const K = CABIN.sw[v.type],
      three = v.S.three,
      tau = K ? K.tau : three ? 1.25 : 0.5,
      a = wheelTurn(v),
      h = clamp(a, -1.2, 1.2),
      r = W.r,
      ct = Math.cos(tau),
      st = Math.sin(tau),
      g = Math.sin(sat(c.gear || 0) * PI),
      b = c.back || 0,
      n = c.toot || 0;
    if (three) return old(c);
    /* wrists sit just behind the rim */ const at = (t, o) => [
      W.x + (r + 0.012) * Math.cos(t),
      W.y + r * Math.sin(t) * ct + 0.045 * st,
      W.z + r * Math.sin(t) * st - 0.05 * ct + (o || 0),
    ];
    let L = at(0.28 + h),
      R = at(PI - 0.28 + h);
    if (g > 0.01) {
      const q = [W.x + 0.24, W.y - 0.2, W.z - 0.06];
      L = L.map((x, i) => lerp(x, q[i], g));
    }
    if (b > 0.01) {
      /* left arm goes round the back of the other seat */ const q = [W.x + 0.52, W.y + 0.06, W.z - 0.62];
      L = L.map((x, i) => lerp(x, q[i], b));
    }
    if (n > 0.01) {
      const q = [W.x + 0.01, W.y + 0.05 * st, W.z - 0.045 * ct];
      R = R.map((x, i) => lerp(x, q[i], n * 0.9));
    }
    reach(c, 'L', L[0], L[1], L[2], 0.7, -1, -0.1);
    reach(c, 'R', R[0], R[1], R[2], -0.7, -1, -0.1);
    const D = v.D,
      br = D ? D.brk > 0.1 || v.brake : v.brake,
      th = D ? D.thr : 0;
    reach(c, 'l', W.fx, W.fy, W.fz, 0.15, 1, 0.5);
    reach(c, 'r', -W.fx + (br ? 0.06 : 0), W.fy - 0.01 * th, W.fz + (br ? 0.02 : 0.03 * th), -0.15, 1, 0.5);
  })(procPost);
/* ---------- the gear, beside the speed ---------- */
{
  let el = null,
    was = '';
  HOOK.load.push(() => {
    const s = document.createElement('style');
    s.textContent =
      '#gear{display:inline-block;min-width:1.1em;margin-right:10px;font:700 30px/1 "Khand",sans-serif;color:#ffd23c;text-align:center;vertical-align:14px;opacity:.95}#gear.lim{color:#ff7a4a}';
    document.head.appendChild(s);
    el = document.createElement('span');
    el.id = 'gear';
    const p = document.getElementById('speed');
    p.insertBefore(el, p.firstChild);
  });
  HOOK.draw.push(() => {
    const v = PL.on,
      D = v && v.D;
    if (!el) return;
    const t = !D || v.S.craft ? '' : D.stall > 0 ? '–' : D.g < 0 ? 'R' : String(D.g + 1),
      k = t + (D && D.rpm > 0.93 ? '!' : '');
    if (k === was) return;
    was = k;
    el.textContent = t;
    el.classList.toggle('lim', !!(D && D.rpm > 0.93));
  });
}
