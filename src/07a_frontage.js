/* ============================================================
   07a  STREET FRONTAGE: no blind walls along a street.
        Side and rear walls that face a road become proper fronts, and the solid
        middle of a deep block gets real buildings wherever it can be seen
   ============================================================ */
const FRONT = { sides: 0, backs: 0, added: 0, cleared: 0, back: null };
/* the Sea Link was moved into the bay, so its ramps land where plots were drawn: nothing may stand on them */
function clearRamps() {
  const hit = i => {
    const r = hyp(MAP.bw[i], MAP.bd[i]) / 2 + BR.hw + 4,
      c = Math.cos(MAP.bYaw[i]),
      s = Math.sin(MAP.bYaw[i]);
    for (const p of BR.P) {
      if (Math.abs(p.x - MAP.bx[i]) > r || Math.abs(p.z - MAP.bz[i]) > r) continue;
      for (const f of [-5, 0])
        for (const o of [-1, -0.5, 0, 0.5, 1]) {
          const q = o * (BR.hw + 2.2),
            dx = p.x + p.dz * q + p.dx * f - MAP.bx[i],
            dz = p.z - p.dx * q + p.dz * f - MAP.bz[i];
          if (Math.abs(dx * c - dz * s) < MAP.bw[i] / 2 + 0.6 && Math.abs(dx * s + dz * c) < MAP.bd[i] / 2 + 0.6) return true;
        }
    }
    return false;
  };
  const keep = [];
  for (let i = 0; i < MAP.nb; i++) if (!hit(i)) keep.push(i);
  FRONT.cleared = MAP.nb - keep.length;
  if (FRONT.cleared) {
    for (const k of ['bx', 'bz', 'bYaw', 'bw', 'bd', 'bf', 'bs', 'bzn', 'bg']) {
      const A = MAP[k];
      MAP[k] = A.constructor.from(keep, i => A[i]);
    }
    MAP.nb = keep.length;
  }
}
function streetFrontage() {
  clearRamps();
  const N = MAP.nb,
    bg = new Grid(24),
    ig = new Grid(24);
  for (let i = 0; i < N; i++) {
    const hw = MAP.bw[i] / 2,
      hd = MAP.bd[i] / 2,
      c = Math.cos(MAP.bYaw[i]),
      s = Math.sin(MAP.bYaw[i]),
      ex = Math.abs(hw * c) + Math.abs(hd * s),
      ez = Math.abs(hw * s) + Math.abs(hd * c);
    bg.addBox(MAP.bx[i] - ex, MAP.bz[i] - ez, MAP.bx[i] + ex, MAP.bz[i] + ez, i);
  }
  MAP.infill.forEach((r, q) => {
    let a = 1e9,
      b = 1e9,
      c = -1e9,
      d = -1e9;
    for (let i = 0; i < r.length; i += 2) {
      a = Math.min(a, r[i]);
      c = Math.max(c, r[i]);
      b = Math.min(b, r[i + 1]);
      d = Math.max(d, r[i + 1]);
    }
    ig.addBox(a, b, c, d, q);
  });
  const inB = (x, z, skip) => {
    const l = bg.at(x, z);
    if (l)
      for (const i of l) {
        if (i === skip) continue;
        const dx = x - MAP.bx[i],
          dz = z - MAP.bz[i],
          c = Math.cos(MAP.bYaw[i]),
          s = Math.sin(MAP.bYaw[i]);
        if (Math.abs(dx * c - dz * s) < MAP.bw[i] / 2 && Math.abs(dx * s + dz * c) < MAP.bd[i] / 2) return true;
      }
    return false;
  };
  const inR = (r, x, z) => {
    let o = false;
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2)
      if (r[i + 1] > z !== r[j + 1] > z && x < ((r[j] - r[i]) * (z - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) o = !o;
    return o;
  };
  const inP = (x, z, skip) => {
    const l = ig.at(x, z);
    if (l) for (const q of l) if (q !== skip && inR(MAP.infill[q], x, z)) return true;
    return false;
  };
  /* on show: the ground in front is open and a road begins close by, at two points of three */
  const shows = (x0, z0, x1, z1, nx, nz, sb, sp) => {
    let c = 0;
    for (const t of [0.18, 0.5, 0.82]) {
      const x = lerp(x0, x1, t),
        z = lerp(z0, z1, t);
      let ok = true;
      for (const d of [1, 3.5, 7])
        if (inB(x + nx * d, z + nz * d, sb) || inP(x + nx * d, z + nz * d, sp)) {
          ok = false;
          break;
        }
      if (!ok) continue;
      const q = nearestEdge(x + nx * 6, z + nz * 6, 26, e => e.cls < 6);
      if (q && q.d < q.e.hw + 7) c++;
    }
    return c > 1;
  };
  const back = [];
  for (let i = 0; i < N; i++) {
    back[i] = 0;
    const f = MAP.bg[i];
    if (f & BF.MAR && MAP.bs[i] === 0) continue;
    const hw = MAP.bw[i] / 2,
      hd = MAP.bd[i] / 2,
      c = Math.cos(MAP.bYaw[i]),
      s = Math.sin(MAP.bYaw[i]),
      P = (lx, lz) => [MAP.bx[i] + lx * c + lz * s, MAP.bz[i] - lx * s + lz * c],
      FL_ = P(-hw, hd),
      FR_ = P(hw, hd),
      BR_ = P(hw, -hd),
      BL_ = P(-hw, -hd);
    if (!(f & BF.RR) && hd > 1.6 && shows(...FR_, ...BR_, c, -s, i, -1)) {
      MAP.bg[i] |= BF.RR | BF.R;
      FRONT.sides++;
    }
    if (!(f & BF.RL) && hd > 1.6 && shows(...BL_, ...FL_, -c, s, i, -1)) {
      MAP.bg[i] |= BF.RL | BF.L;
      FRONT.sides++;
    }
    if (shows(...BR_, ...BL_, -s, -c, i, -1)) {
      back[i] = 1;
      MAP.bg[i] |= BF.B;
      FRONT.backs++;
    }
  }
  const add = [];
  MAP.infill.forEach((r, q) => {
    const H = 4 + MAP.infF[q] * 3.1,
      n = r.length / 2;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        X0 = r[i * 2],
        Z0 = r[i * 2 + 1],
        dx = r[j * 2] - X0,
        dz = r[j * 2 + 1] - Z0,
        L = hyp(dx, dz);
      if (L < 5) continue;
      const nx = -dz / L,
        nz = dx / L,
        m = Math.max(1, Math.round(L / 12.5)),
        w = L / m;
      for (let k = 0; k < m; k++) {
        const a = k / m,
          e = (k + 1) / m,
          x0 = X0 + dx * a,
          z0 = Z0 + dz * a,
          x1 = X0 + dx * e,
          z1 = Z0 + dz * e,
          mx = (x0 + x1) / 2,
          mz = (z0 + z1) / 2;
        if (!shows(x0, z0, x1, z1, nx, nz, -1, q)) continue;
        /* take after the nearest neighbour, one storey up or down */ let b = 60,
          o = -1;
        for (let u = -2; u <= 2; u++)
          for (let v = -2; v <= 2; v++) {
            const l = bg.at(mx + u * 24, mz + v * 24);
            if (l)
              for (const t of l) {
                const d = hyp(MAP.bx[t] - mx, MAP.bz[t] - mz);
                if (d < b) {
                  b = d;
                  o = t;
                }
              }
          }
        const h = hash(q * 31 + i * 7 + k * 3);
        let st = o < 0 ? 4 : MAP.bs[o];
        if (st > 4 || h < 0.22) st = 4;
        const fl = Math.max(2, Math.ceil((H - GHT[st]) / FHT[st]) + 1 + ((h * 7) % 1 < 0.35 ? 1 : 0)),
          d = inR(r, mx - nx * 5.2, mz - nz * 5.2) ? 5 : 3;
        add.push({
          x: mx + nx * (0.25 - d / 2),
          z: mz + nz * (0.25 - d / 2),
          yaw: Math.atan2(nx, nz),
          w: w - 0.04,
          d,
          st,
          fl,
          zn: o < 0 ? 0 : MAP.bzn[o],
          g: o >= 0 && st < 5 ? MAP.bg[o] & BF.SHOP : 0,
        });
      }
    }
  });
  openLand(add, inB, inP);
  const T = N + add.length,
    grow = (k, f) => {
      const A = MAP[k],
        O = new A.constructor(T);
      O.set(A);
      add.forEach((b, i) => {
        O[N + i] = f(b);
      });
      MAP[k] = O;
    };
  grow('bx', b => b.x);
  grow('bz', b => b.z);
  grow('bYaw', b => b.yaw);
  grow('bw', b => b.w);
  grow('bd', b => b.d);
  grow('bf', b => b.fl);
  grow('bs', b => b.st);
  grow('bzn', b => b.zn);
  grow('bg', b => b.g);
  MAP.nb = T;
  FRONT.added = add.length;
  FRONT.back = Uint8Array.from({ length: T }, (_, i) => back[i] || 0);
  exposeFaces();
}
/* which walls can be seen at all, and from which floor up: a tall house beside a low one shows its side above the neighbour's roof.
   A wall over open ground beside a road becomes a street front in its own right */
function exposeFaces() {
  const N = MAP.nb,
    C = new Float32Array(N),
    S = new Float32Array(N),
    H = new Float32Array(N),
    bg = new Grid(24),
    ig = new Grid(24),
    IH = MAP.infill.map((r, q) => 4 + MAP.infF[q] * 3.1),
    from = (FRONT.from = new Uint8Array(N * 4).fill(255));
  FRONT.promoted = FRONT.high = 0;
  for (let i = 0; i < N; i++) {
    const hw = MAP.bw[i] / 2,
      hd = MAP.bd[i] / 2,
      c = (C[i] = Math.cos(MAP.bYaw[i])),
      s = (S[i] = Math.sin(MAP.bYaw[i])),
      ex = Math.abs(hw * c) + Math.abs(hd * s),
      ez = Math.abs(hw * s) + Math.abs(hd * c),
      st = MAP.bs[i];
    H[i] = GHT[st] + (MAP.bf[i] - 1) * FHT[st];
    bg.addBox(MAP.bx[i] - ex, MAP.bz[i] - ez, MAP.bx[i] + ex, MAP.bz[i] + ez, i);
  }
  MAP.infill.forEach((r, q) => {
    let a = 1e9,
      b = 1e9,
      c = -1e9,
      d = -1e9;
    for (let i = 0; i < r.length; i += 2) {
      a = Math.min(a, r[i]);
      c = Math.max(c, r[i]);
      b = Math.min(b, r[i + 1]);
      d = Math.max(d, r[i + 1]);
    }
    ig.addBox(a, b, c, d, q);
  });
  const inR = (r, x, z) => {
    let o = false;
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2)
      if (r[i + 1] > z !== r[j + 1] > z && x < ((r[j] - r[i]) * (z - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) o = !o;
    return o;
  };
  const tall = (x, z, skip) => {
    let h = 0;
    const l = bg.at(x, z);
    if (l)
      for (const i of l) {
        if (i === skip || H[i] <= h) continue;
        const dx = x - MAP.bx[i],
          dz = z - MAP.bz[i];
        if (Math.abs(dx * C[i] - dz * S[i]) < MAP.bw[i] / 2 && Math.abs(dx * S[i] + dz * C[i]) < MAP.bd[i] / 2) h = H[i];
      }
    const k = ig.at(x, z);
    if (k) for (const q of k) if (IH[q] > h && inR(MAP.infill[q], x, z)) h = IH[q];
    return h;
  };
  const hh = new Float32Array(5),
    TT = [0.1, 0.3, 0.5, 0.7, 0.9];
  for (let i = 0; i < N; i++) {
    const hw = MAP.bw[i] / 2,
      hd = MAP.bd[i] / 2,
      c = C[i],
      s = S[i],
      bx = MAP.bx[i],
      bz = MAP.bz[i],
      st = MAP.bs[i],
      fl = MAP.bf[i];
    from[i * 4] = 0;
    for (let f = 1; f < 4; f++) {
      const nx = f === 1 ? 1 : f === 3 ? -1 : 0,
        nz = f === 2 ? -1 : 0,
        half = f === 2 ? hw : hd;
      let open = 0,
        wide = 0;
      for (let q = 0; q < 5; q++) {
        const o = (TT[q] - 0.5) * 2 * half,
          lx = nx * hw + (f === 2 ? o : 0),
          lz = nz * hd + (f === 2 ? 0 : o),
          at = d => {
            const ax = lx + nx * d,
              az = lz + nz * d;
            return tall(bx + ax * c + az * s, bz - ax * s + az * c, i);
          };
        let h = Math.max(at(0.35), at(1.1));
        if (h < 1) {
          open++;
          if (at(2.6) < 1 && at(4.4) < 1) wide++;
        }
        hh[q] = h;
      }
      if (open >= 2) {
        from[i * 4 + f] = 0;
        MAP.bg[i] |= f === 1 ? BF.R : f === 3 ? BF.L : BF.B;
        const has = f === 1 ? MAP.bg[i] & BF.RR : f === 3 ? MAP.bg[i] & BF.RL : FRONT.back[i];
        if (!has && wide >= 2 && half > 1.6) {
          const ax = nx * (hw + 4),
            az = nz * (hd + 4),
            q = nearestEdge(bx + ax * c + az * s, bz - ax * s + az * c, 30, e => e.cls < 6);
          if (q && q.d < q.e.hw + 9) {
            FRONT.promoted++;
            if (f === 1) MAP.bg[i] |= BF.RR;
            else if (f === 3) MAP.bg[i] |= BF.RL;
            else FRONT.back[i] = 1;
          }
        }
      } else {
        const a = Array.from(hh).sort((x, y) => x - y)[1],
          k = Math.max(1, Math.ceil((a - 0.4 - GHT[st]) / FHT[st]) + 1);
        if (k < fl) {
          from[i * 4 + f] = k;
          FRONT.high++;
        }
      }
    }
  }
}
