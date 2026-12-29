/* ============================================================
   10c  STREAMING: ledges, relief and shop fronts are built round the player as he
        moves, a slice of a millisecond or two at a time, so no frame ever waits for a whole block
   ============================================================ */
const STREAM = {
  near: {
    cs: CITY.dcs,
    R: [120, 160, 215, 270],
    ms: 1.4,
    cells: CITY.detail,
    job: null,
    t: 0,
    has: null,
    gen: detailCell,
    /* cells nearer than this are built whole, the others light, with a third of the corners */ whole: [22, 36, 52, 84],
  },
  mid: { cs: 144, R: [230, 380, 560, 800], ms: 1.1, cells: new Map(), job: null, t: 0, has: new Map(), gen: ledgeCell },
};
function indexMid() {
  const S = STREAM.mid;
  for (let i = 0; i < MAP.nb; i++) {
    const k = Math.floor(MAP.bx[i] / S.cs) + ',' + Math.floor(MAP.bz[i] / S.cs);
    let c = S.has.get(k);
    if (!c) S.has.set(k, (c = []));
    c.push(i);
  }
}
function* ledgeCell(ci, cj) {
  const F = new FB();
  for (const i of STREAM.mid.has.get(ci + ',' + cj) || []) {
    ledges(F, bInfo(i));
    yield 0;
  }
  if (!F.v) return [];
  yield 0;
  const m = new THREE.Mesh(F.geo(), MAT.fac);
  m.receiveShadow = true;
  m.matrixAutoUpdate = false;
  m.layers.set(LAYER_NOREF);
  onceOnGPU(m.geometry);
  return [m];
}
/* a cell behind the camera, or so far off that nobody sees a stall being covered */
const cellUnseen = (c, cs) => {
  const e = camera.matrixWorld.elements,
    dx = (c.i + 0.5) * cs - camera.position.x,
    dz = (c.j + 0.5) * cs - camera.position.z;
  return dx * dx + dz * dz > 14400 || dx * -e[8] + dz * -e[10] < -cs * 0.75;
};
const dropCell = c => {
  for (const q of c.m) {
    scene.remove(q);
    q.geometry.dispose();
  }
};
function streamCells(S, x, z, now) {
  /* now: how many whole cells to finish at once (after a jump), 0 = a slice per frame */
  const cs = S.cs,
    D = S.cells,
    R = S.R[Q.level],
    W = S.whole && S.whole[Q.level];
  let left = 0;
  /* the hour has changed what stands in a street: build that cell again when it is out of sight, or at once after a jump of the clock */
  if (S.state && (now || (S.chk = (S.chk || 0) - 1) < 0)) {
    S.chk = 50;
    const h = DAY.h,
      all = now || (Math.abs(h - (S.hour ?? h)) > 0.5 && Math.abs(h - S.hour) < 23);
    S.hour = h;
    for (const c of D.values()) if (!c.old && c.st !== S.state(c.i, c.j) && (all || cellUnseen(c, cs))) c.old = true;
  }
  if (now || --S.t < 0) {
    S.t = 5;
    const want = [];
    const ci = Math.floor(x / cs),
      cj = Math.floor(z / cs),
      n = Math.ceil(R / cs);
    for (let i = ci - n; i <= ci + n; i++)
      for (let j = cj - n; j <= cj + n; j++) {
        const d = hyp(Math.max(0, Math.abs((i + 0.5) * cs - x) - cs / 2), Math.max(0, Math.abs((j + 0.5) * cs - z) - cs / 2));
        if (d >= R) continue;
        const k = i + ',' + j,
          c = D.get(k),
          wh = !W || d < W + (c && c.whole ? 34 : 0);
        if ((c && !c.old && (!W || c.whole === wh)) || (S.has && !S.has.has(k))) continue;
        want.push([c && (!wh || c.old) ? d + 1000 : d, i, j, k, wh]);
      }
    want.sort((a, b) => a[0] - b[0]);
    S.want = want;
    for (const [k, c] of D)
      if (hyp((c.i + 0.5) * cs - x, (c.j + 0.5) * cs - z) > R + cs * 1.6) {
        dropCell(c);
        D.delete(k);
      }
    S.look = true;
  }
  const put = (i, j, k, m, wh, st) => {
      const c = D.get(k);
      if (c) {
        if (!c.old && (!W || c.whole === wh)) {
          dropCell({ m });
          return;
        }
        dropCell(c);
      }
      for (const q of m) scene.add(q);
      D.set(k, { i, j, m, whole: wh, st });
      S.look = true;
    },
    state = (i, j) => (S.state ? S.state(i, j) : 0);
  if (now) {
    for (const w of S.want.slice(0, now)) {
      let r;
      const st = state(w[1], w[2]),
        g = S.gen(w[1], w[2], !w[4]);
      do r = g.next();
      while (!r.done);
      put(w[1], w[2], w[3], r.value, w[4], st);
    }
    S.want = S.want.slice(now);
  } else {
    if (!S.job)
      while (S.want.length) {
        const w = S.want.shift(),
          c = D.get(w[3]);
        if (!c || c.old || (W && c.whole !== w[4])) {
          S.job = { i: w[1], j: w[2], k: w[3], wh: w[4], st: state(w[1], w[2]), g: S.gen(w[1], w[2], !w[4]) };
          break;
        }
      }
    const J = S.job;
    if (J) {
      const t = performance.now(),
        ms = Math.min(3.5, S.ms + S.want.length * 0.12);
      let r;
      do r = J.g.next();
      while (!r.done && performance.now() - t < ms);
      if (r.done) {
        put(J.i, J.j, J.k, r.value, J.wh, J.st);
        S.job = null;
      }
    }
  }
  if (S.look) {
    S.look = false;
    const near = S === STREAM.near,
      fine = [70, 95, 118, 150][Q.level];
    for (const c of D.values()) {
      const d = hyp((c.i + 0.5) * cs - x, (c.j + 0.5) * cs - z);
      for (const q of c.m) {
        if (q.userData.fine) q.visible = d < fine;
        else if (near) {
          if (q.material === MAT.kit) q.castShadow = d < 115;
        } else q.castShadow = d < 150;
      }
    }
  }
  return S.want.length + (S.job ? 1 : 0);
}
function streamDetail(x, z, now = 0) {
  return streamCells(STREAM.near, x, z, now);
}
function streamMid(x, z, now = 0) {
  return streamCells(STREAM.mid, x, z, now);
}
