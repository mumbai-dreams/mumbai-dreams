/* ============================================================
   13cg  HANDS THAT HOLD: every finger moves by itself, inside the range of a human joint, until its pad lies on the thing.
         GRIP.hold(c, left, 'glass', 0, k)   the usual call: closes that hand round a thing (cards in 13cgb_things.js) and says where the thing stands
         GRIP.fit(sk, left, 'glass', 0)      works one grip out, once for every hand, thing and size, and keeps it: { off, fin, gap, ... }
         GRIP.open / GRIP.close              write its fingers into a pose; GRIP.shape = hands that hold nothing; GRIP.LIM, GRIP.read = what a joint may do and does
         Metres and radians. The hand's own frame: x to the fingers, y out of the palm, z to the little finger in the left hand, to the thumb in the right one.
         Everything is worked out for the left hand; the right one is its mirror image (z turned round)
   ============================================================ */
const GRIP = { on: true, kept: new Map(), hands: {}, card: {}, alias: {} };
{
  const DEG = PI / 180,
    NAME = (GRIP.finger = ['thumb', 'index', 'middle', 'ring', 'little']);

  /* ---------- what a joint may do ---------- */
  /* bend: closing is positive. side: towards the thumb is positive. roll: about the bone's own length. For the four fingers side and roll are counted from the way a finger closes by itself (sideOf, rollOf);
     the thumb's first joint sits in a saddle: bend and side are free, its roll follows from them (opposition) and has only a little play */
  const range = (b0, b1, s = 0, r = 0) => ({ bend: [b0 * DEG, b1 * DEG], side: [-s * DEG, s * DEG], roll: [-r * DEG, r * DEG] });
  GRIP.LIM = {
    thumb: [{ bend: [-12 * DEG, 92 * DEG], side: [-32 * DEG, 56 * DEG], roll: [-34 * DEG, 34 * DEG] }, range(-10, 60), range(-20, 82)],
    index: [range(-25, 90, 22, 14), range(-4, 105), range(-12, 85)],
    middle: [range(-25, 92, 18, 14), range(-4, 108), range(-12, 85)],
    ring: [range(-25, 94, 18, 16), range(-4, 108), range(-12, 85)],
    little: [range(-28, 96, 24, 18), range(-4, 105), range(-12, 88)],
    /* the two outer joints of a finger share one tendon: the end joint follows the middle one by two thirds. Only a pad that presses on something can hold it back or push it on, by so much */
    couple: 0.66,
    slack: [-42 * DEG, 34 * DEG],
    /* no finger closes faster than this (radians a second), see GRIP.close */ speed: 14,
  };
  const LIM = GRIP.LIM,
    LF = NAME.map(n => LIM[n]);
  /* measured in the captured movements: a finger that bends turns towards the thumb, all of them point to the root of the thumb when the fist is closed; and the outer ones lie turned about their own length */
  const SIDE0 = [0, -2, -3, -2, -3].map(v => v * DEG),
    SIDEK = [0, 0.12, 0.2, 0.21, 0.26];
  const sideOf = (f, bend) => SIDE0[f] + SIDEK[f] * bend,
    rollOf = (H, f, bend) => H.roll[f] * (1 - 0.35 * sat(bend / (85 * DEG))),
    thumbRoll = (bend, side) => 110 * DEG + 0.65 * bend - 0.66 * side;
  /* how far to the side a finger can still go when it is bent: straight fingers spread, bent ones hardly */
  const sideRoom = (f, bend) => LF[f][0].side[1] * (1 - 0.7 * sat(bend / (85 * DEG)));
  GRIP.sideOf = sideOf;

  /* ---------- the hand, measured from the skin that is drawn ---------- */
  /* round every finger bone at a few places along it (share of its length) rays go out to the skin: angle 0 = the pad side, negative = towards the thumb */
  const RAY = [-1.9, -1.3, -0.8, -0.4, 0, 0.4, 0.8, 1.3, 1.9, PI],
    ALONG = [
      [0.18, 0.42, 0.62, 0.84],
      [0.22, 0.5, 0.8],
      [0.2, 0.44, 0.66],
    ],
    /* over the finger end: from a point in it, up from the pad over the tip, and to both sides */ CAP = [
      [0.5, 0.87, 0],
      [0.87, 0.5, 0],
      [0.97, 0, -0.25],
      [0.97, 0, 0.25],
      [0.72, 0.5, -0.48],
      [0.72, 0.5, 0.48],
      [0.95, -0.3, 0],
    ];
  const PALM = { x0: -0.01, z0: -0.044, d: 0.008, nx: 16, nz: 12 };
  /* skin of a body part as it lies in the graphics buffers: places in the resting pose, joints (rows), weights, triangles */
  const skinOf = part => {
    const g = part && part.lod && part.lod[0].m && part.lod[0].m.g;
    return g && g.attributes.position4
      ? { p: g.attributes.position4.array, s: 4, k: 6.2564e-5, j: g.attributes.aJ.array, w: g.attributes.aW.array, t: g.index.array }
      : null;
  };
  const skinOfNear = M =>
    M && M.g && M.g.attributes.aP
      ? { p: M.g.attributes.aP.array, s: 4, k: 2.05 / 32767, j: M.g.attributes.aJ.array, w: M.g.attributes.aW.array, t: M.g.index.array }
      : null;
  /* one ray against a list of triangles (nine numbers each): the outermost hit */
  function shoot(T, n, ox, oy, oz, dx, dy, dz, far, out) {
    let best = -1;
    for (let i = 0; i < n; i++) {
      const a = i * 9,
        ax = T[a],
        ay = T[a + 1],
        az = T[a + 2],
        e1x = T[a + 3] - ax,
        e1y = T[a + 4] - ay,
        e1z = T[a + 5] - az,
        e2x = T[a + 6] - ax,
        e2y = T[a + 7] - ay,
        e2z = T[a + 8] - az,
        px = dy * e2z - dz * e2y,
        py = dz * e2x - dx * e2z,
        pz = dx * e2y - dy * e2x,
        det = e1x * px + e1y * py + e1z * pz;
      if (det > -1e-14 && det < 1e-14) continue;
      const inv = 1 / det,
        tx = ox - ax,
        ty = oy - ay,
        tz = oz - az,
        u = (tx * px + ty * py + tz * pz) * inv;
      if (u < -1e-4 || u > 1.0001) continue;
      const qx = ty * e1z - tz * e1y,
        qy = tz * e1x - tx * e1z,
        qz = tx * e1y - ty * e1x,
        v = (dx * qx + dy * qy + dz * qz) * inv;
      if (v < -1e-4 || u + v > 1.0001) continue;
      const t = (e2x * qx + e2y * qy + e2z * qz) * inv;
      if (t > best && t < far) {
        best = t;
        const nx = e1y * e2z - e1z * e2y,
          ny = e1z * e2x - e1x * e2z,
          nz = e1x * e2y - e1y * e2x,
          l = 1 / (Math.hypot(nx, ny, nz) || 1),
          s = nx * dx + ny * dy + nz * dz < 0 ? -l : l;
        out[0] = nx * s;
        out[1] = ny * s;
        out[2] = nz * s;
      }
    }
    return best;
  }
  function measure(key, sk, skins) {
    const H = { key, sk, base: [], len: [], roll: [], S: [], C: [], n: skins.length },
      lt = sk.lt;
    for (let f = 0; f < 5; f++) {
      const b = 25 + f * 3,
        q = sk.rq,
        i = b * 4;
      H.base.push([lt[b * 3], lt[b * 3 + 1], lt[b * 3 + 2]]);
      H.len.push([lt[b * 3 + 3], lt[b * 3 + 6], 0.024]);
      H.roll.push(Math.atan2(2 * (q[i + 1] * q[i + 2] + q[i] * q[i + 3]), 1 - 2 * (q[i] * q[i] + q[i + 1] * q[i + 1])));
      H.S.push([[], [], []]);
      H.C.push([]);
    }
    H.size = Math.hypot(lt[93], lt[94], lt[95]) / 0.0956;
    /* triangles of every finger and of the palm */
    const parts = skins.map(K => {
      const n = K.p.length / K.s,
        own = new Int8Array(n).fill(-1),
        P = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        let hand = 0,
          fing = 0,
          fi = -1,
          fw = 0;
        for (let e = 0; e < 4; e++) {
          const j = K.j[i * 4 + e],
            w = K.w[i * 4 + e];
          if (j === 9) hand += w;
          else if (j >= 30 && j < 45) {
            fing += w;
            if (w > fw) {
              fw = w;
              fi = ((j - 30) / 3) | 0;
            }
          }
        }
        if (hand + fing < 100) continue;
        own[i] = fing >= hand ? fi : 5;
        for (let a = 0; a < 3; a++) P[i * 3 + a] = K.p[i * K.s + a] * K.k;
      }
      const F = [[], [], [], [], [], []];
      for (let i = 0; i < K.t.length; i += 3) {
        const a = own[K.t[i]],
          b = own[K.t[i + 1]],
          c = own[K.t[i + 2]];
        if (a < 0 || b < 0 || c < 0) continue;
        const o = a === b || a === c ? a : b === c ? b : a;
        F[o].push(i);
        /* where a finger leaves the palm the skin belongs to both */ if (o === 5) {
          for (const q of [a, b, c]) if (q < 5) F[q].push(i);
        } else if (a === 5 || b === 5 || c === 5) F[5].push(i);
      }
      return { P, F, t: K.t };
    });
    /* triangles L of one skin in the frame of joint b, those that come near x0..x1 along the bone */
    const inFrame = (Q, L, b, x0, x1) => {
      const R = sk.rest.subarray(b * 12, b * 12 + 12),
        o = [];
      const v = i => {
        const x = Q.P[i * 3] - R[3],
          y = Q.P[i * 3 + 1] - R[7],
          z = Q.P[i * 3 + 2] - R[11];
        return [R[0] * x + R[4] * y + R[8] * z, R[1] * x + R[5] * y + R[9] * z, R[2] * x + R[6] * y + R[10] * z];
      };
      for (const i of L) {
        const a = v(Q.t[i]),
          c = v(Q.t[i + 1]),
          e = v(Q.t[i + 2]);
        if (Math.max(a[0], c[0], e[0]) < x0 || Math.min(a[0], c[0], e[0]) > x1) continue;
        o.push(a[0], a[1], a[2], c[0], c[1], c[2], e[0], e[1], e[2]);
      }
      return Float32Array.from(o);
    };
    const hit = [0, 0, 0];
    for (let f = 0; f < 5; f++) {
      /* two joints know where their bone ends; how far the finger end reaches past the last one is read from the skin */
      let tip = 0;
      for (const Q of parts) {
        const T = inFrame(Q, Q.F[f], 25 + f * 3 + 2, -1, 1);
        let m = 0;
        for (let i = 0; i < T.length; i += 3) m = Math.max(m, T[i]);
        tip += m / parts.length;
      }
      if (tip > 0.01) H.len[f][2] = tip;
      for (let j = 0; j < 3; j++) {
        const L = H.len[f][j],
          TT = parts.map(Q => inFrame(Q, Q.F[f], 25 + f * 3 + j, -0.004, L + 0.012)),
          S = [],
          put = (ox, dx, dy, dz, kind, th, al) => {
            let r = 0,
              m = 0,
              nx = 0,
              ny = 0,
              nz = 0;
            for (const T of TT) {
              const t = shoot(T, T.length / 9, ox, 0, 0, dx, dy, dz, 0.034, hit);
              if (t < 0.0015) continue;
              r += t;
              m++;
              nx += hit[0];
              ny += hit[1];
              nz += hit[2];
            }
            if (!m) return 0;
            r /= m;
            const l = 1 / (Math.hypot(nx, ny, nz) || 1);
            if (th !== PI) S.push({ x: ox + dx * r, y: dy * r, z: dz * r, nx: nx * l, ny: ny * l, nz: nz * l, r, th, al, kind });
            return r;
          },
          C = [];
        for (const al of ALONG[j]) {
          const R = RAY.map(th =>
              put(
                al * L,
                0,
                Math.cos(th),
                Math.sin(th),
                al < 0.2 && !j && f ? -1 : Math.abs(th) < 0.9 ? (Math.abs(th) < 0.5 ? 2 : 1) : 0,
                th,
                al,
              ),
            ),
            pad = R[4] || 0.008,
            back = R[9] || 0.006,
            w = ((R[1] || pad) + (R[7] || pad)) / 2;
          /* a round bone of the same thickness: place, its middle over the joint's axis, radius, half width */ C.push([
            al * L,
            (pad - back) / 2,
            Math.min((pad + back) / 2, w),
            w,
          ]);
        }
        if (j === 2) for (const [x, y, z] of CAP) put(0.62 * L, x, y, z, y > 0.4 ? 1 : 0, Math.atan2(z, y), 1);
        H.S[f][j] = S;
        H.C[f].push(C);
      }
    }
    /* the palm: height of its skin over the plane of the hand joint, on a net. The middle value of all skins: cuffs and sleeves that hang over some of them drop out */
    const G = PALM,
      h = new Float32Array(G.nx * G.nz).fill(-1),
      all = [];
    for (const Q of parts) {
      const T = inFrame(Q, Q.F[5], 9, 0.012, 1),
        one = new Float32Array(h.length).fill(-1);
      all.push(one);
      for (let i = 0; i < T.length; i += 9) {
        const ax = T[i],
          ay = T[i + 1],
          az = T[i + 2],
          bx = T[i + 3],
          by = T[i + 4],
          bz = T[i + 5],
          cx = T[i + 6],
          cy = T[i + 7],
          cz = T[i + 8],
          D = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
        if (Math.abs(D) < 1e-12) continue;
        const i0 = Math.max(0, Math.ceil((Math.min(ax, bx, cx) - G.x0) / G.d)),
          i1 = Math.min(G.nx - 1, Math.floor((Math.max(ax, bx, cx) - G.x0) / G.d)),
          k0 = Math.max(0, Math.ceil((Math.min(az, bz, cz) - G.z0) / G.d)),
          k1 = Math.min(G.nz - 1, Math.floor((Math.max(az, bz, cz) - G.z0) / G.d));
        for (let a = i0; a <= i1; a++)
          for (let k = k0; k <= k1; k++) {
            const x = G.x0 + a * G.d,
              z = G.z0 + k * G.d,
              u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / D,
              v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / D;
            if (u < -1e-3 || v < -1e-3 || u + v > 1.001) continue;
            const y = u * ay + v * by + (1 - u - v) * cy,
              q = a * G.nz + k;
            if (y > one[q]) one[q] = y;
          }
      }
    }
    for (let q = 0; q < h.length; q++) {
      const v = all
        .map(o => o[q])
        .filter(y => y > 0)
        .sort((a, b) => a - b);
      if (v.length * 2 >= all.length) h[q] = v[v.length >> 1];
    }
    H.palm = h;
    /* the same skin as numbers for the search: place, normal, and what kind of skin it is (2 = middle of a pad, 1 = its rim, 0 = side of the finger, -1 = close to the finger's root, which folds into the palm when the finger is bent) */
    H.A = H.S.map(F =>
      F.map(S => {
        const a = new Float32Array(S.length * 7);
        S.forEach((s, i) => a.set([s.x, s.y, s.z, s.nx, s.ny, s.nz, s.kind], i * 7));
        return a;
      }),
    );
    /* a third of them, for the search; the last step of every finger is made with all */ H.B = H.S.map(F =>
      F.map((S, j) => {
        const L = S.filter((s, i) =>
            s.al === 1 ? i % 2 === 0 : [-0.8, 0, 0.8].includes(s.th) || (j === 2 && Math.abs(s.th) === 1.3 && s.al > 0.6),
          ),
          a = new Float32Array(L.length * 7);
        L.forEach((s, i) => a.set([s.x, s.y, s.z, s.nx, s.ny, s.nz, s.kind], i * 7));
        return a;
      }),
    );
    H.pts = [];
    for (let a = 0; a < G.nx; a++)
      for (let k = 0; k < G.nz; k++) if (h[a * G.nz + k] > 0.004) H.pts.push([G.x0 + a * G.d, h[a * G.nz + k], G.z0 + k * G.d]);
    return H;
  }
  /* height of the palm's skin at x, z (hand frame, left hand); far below where there is no palm */
  const palmAt = (H, x, z) => {
    const G = PALM,
      u = (x - G.x0) / G.d,
      v = (z - G.z0) / G.d,
      i = Math.floor(u),
      k = Math.floor(v);
    if (i < 0 || k < 0 || i > G.nx - 2 || k > G.nz - 2) return -1;
    const h = H.palm,
      q = i * G.nz + k,
      a = h[q],
      b = h[q + 1],
      c = h[q + G.nz],
      d = h[q + G.nz + 1];
    if (a < 0 || b < 0 || c < 0 || d < 0) return -1;
    const s = u - i,
      t = v - k;
    return (a * (1 - t) + b * t) * (1 - s) + (c * (1 - t) + d * t) * s;
  };
  /* the hand of a skeleton: 'm' and 'f' = the middle of five bodies that wear it, 'hero' = the finer hand of his close-up body, where there is one */
  GRIP.hand = function (key) {
    const h = this.hands[key];
    if (h) return h;
    const s = key === 'hero' ? 'm' : key,
      sk = HUM.sk[s];
    if (!sk) return null;
    let L = [];
    if (key === 'hero') {
      const M = typeof NEARP !== 'undefined' && NEARP.M && NEARP.M.trunk;
      if (!M) return this.hand('m');
      L = [skinOfNear(M)];
    } else
      L = Object.values(HUM.parts)
        .filter(p => p.k === 'body' && p.s === s)
        .slice(0, 5)
        .map(skinOf);
    L = L.filter(Boolean);
    /* a world without bodies (small tests) has no hands to measure */ if (!L.length) return null;
    return (this.hands[key] = measure(key, sk, L));
  };

  /* ---------- how far a point is from a thing: exact, below zero inside ---------- */
  /* a thing is a list of simple solids in the frame of its own model (metres):
     box  { box: [x, y, z, hx, hy, hz], round, turn: [[x axis], [y axis], [z axis]] }   middle and half sizes
     rod  { rod: [ax, ay, az, bx, by, bz], r, r1 }                                       flat ends, r at a, r1 at b
     tube { tube: [[x, y, z], ...], r, r1 }                                              round all over, through points
     ring { ring: [x, y, z, nx, ny, nz], R, r }                                          middle, axis, radius of the ring and of its wire
     ball { ball: [x, y, z], r } or r: [rx, ry, rz]
     sheet{ sheet: [x, y, z, hx, hy], t, bow: [bx, by] }                                 paper in the plane z, bent by bx (x/hx)^2 + by (y/hy)^2 */
  const BOX = 0,
    ROD = 1,
    CAPS = 2,
    RING = 3,
    BALL = 4,
    SHEET = 5,
    ELL = 6;
  function solids(list) {
    const o = [];
    list.forEach((s, i0) => {
      const from = o.length;
      if (s.box) {
        const T = s.turn;
        o.push([BOX, ...s.box, s.round || 0, T ? 1 : 0, ...(T ? T.flat() : [])]);
      } else if (s.rod) {
        const [a, b, c, d, e, f] = s.rod,
          l = Math.hypot(d - a, e - b, f - c);
        o.push([ROD, a, b, c, (d - a) / l, (e - b) / l, (f - c) / l, l, s.r, s.r1 ?? s.r]);
      } else if (s.tube) {
        const n = s.tube.length - 1,
          r1 = s.r1 ?? s.r;
        for (let i = 0; i < n; i++) {
          const [a, b, c] = s.tube[i],
            [d, e, f] = s.tube[i + 1],
            l = Math.hypot(d - a, e - b, f - c) || 1e-6;
          o.push([CAPS, a, b, c, (d - a) / l, (e - b) / l, (f - c) / l, l, lerp(s.r, r1, i / n), lerp(s.r, r1, (i + 1) / n)]);
        }
      } else if (s.ring) {
        const l = Math.hypot(s.ring[3], s.ring[4], s.ring[5]);
        o.push([RING, s.ring[0], s.ring[1], s.ring[2], s.ring[3] / l, s.ring[4] / l, s.ring[5] / l, s.R, s.r]);
      } else if (s.ball) o.push(Array.isArray(s.r) ? [ELL, ...s.ball, ...s.r] : [BALL, ...s.ball, s.r]);
      else if (s.sheet) o.push([SHEET, ...s.sheet, (s.t || 0.0004) / 2, (s.t || 0.0004) / 2, ...(s.bow || [0, 0])]);
      for (let i = from; i < o.length; i++) o[i].of = i0;
    });
    return o;
  }
  function far(P, x, y, z) {
    let m = 1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i];
      let d;
      switch (p[0]) {
        case BOX: {
          let a = x - p[1],
            b = y - p[2],
            c = z - p[3];
          if (p[8]) {
            const u = a * p[9] + b * p[10] + c * p[11],
              v = a * p[12] + b * p[13] + c * p[14],
              w = a * p[15] + b * p[16] + c * p[17];
            a = u;
            b = v;
            c = w;
          }
          const r = p[7];
          a = (a < 0 ? -a : a) - p[4] + r;
          b = (b < 0 ? -b : b) - p[5] + r;
          c = (c < 0 ? -c : c) - p[6] + r;
          const u = a > 0 ? a : 0,
            v = b > 0 ? b : 0,
            w = c > 0 ? c : 0,
            q = a > b ? (a > c ? a : c) : b > c ? b : c;
          d = Math.sqrt(u * u + v * v + w * w) + (q < 0 ? q : 0) - r;
          break;
        }
        case ROD: {
          const a = x - p[1],
            b = y - p[2],
            c = z - p[3],
            t = a * p[4] + b * p[5] + c * p[6],
            q = Math.sqrt(Math.max(0, a * a + b * b + c * c - t * t)),
            L = p[7],
            r0 = p[8],
            r1 = p[9];
          if (r0 === r1) {
            const u = q - r0,
              v = Math.abs(t - L / 2) - L / 2;
            d = u > 0 && v > 0 ? Math.sqrt(u * u + v * v) : u > v ? u : v;
          } else {
            /* a cone cut off at both ends */ const rm = t < L / 2 ? r0 : r1,
              cx = q - Math.min(q, rm),
              cy = Math.abs(t - L / 2) - L / 2,
              kx = r1 - r0,
              k = clamp(((q - r0) * kx + t * L) / (kx * kx + L * L), 0, 1),
              ex = q - r0 - kx * k,
              ey = t - L * k,
              s = ex < 0 && cy < 0 ? -1 : 1;
            d = s * Math.sqrt(Math.min(cx * cx + cy * cy, ex * ex + ey * ey));
          }
          break;
        }
        case CAPS: {
          const a = x - p[1],
            b = y - p[2],
            c = z - p[3];
          let t = a * p[4] + b * p[5] + c * p[6];
          t = t < 0 ? 0 : t > p[7] ? p[7] : t;
          const u = a - p[4] * t,
            v = b - p[5] * t,
            w = c - p[6] * t;
          d = Math.sqrt(u * u + v * v + w * w) - p[8] - ((p[9] - p[8]) * t) / p[7];
          break;
        }
        case RING: {
          const a = x - p[1],
            b = y - p[2],
            c = z - p[3],
            t = a * p[4] + b * p[5] + c * p[6],
            q = Math.sqrt(Math.max(0, a * a + b * b + c * c - t * t)) - p[7];
          d = Math.sqrt(q * q + t * t) - p[8];
          break;
        }
        case BALL: {
          const a = x - p[1],
            b = y - p[2],
            c = z - p[3];
          d = Math.sqrt(a * a + b * b + c * c) - p[4];
          break;
        }
        case ELL: {
          /* close to the surface good to a few hundredths of a millimetre */ const a = x - p[1],
            b = y - p[2],
            c = z - p[3],
            u = a / p[4],
            v = b / p[5],
            w = c / p[6],
            k0 = Math.sqrt(u * u + v * v + w * w),
            e = u / p[4],
            f = v / p[5],
            g = w / p[6],
            k1 = Math.sqrt(e * e + f * f + g * g);
          d = k1 < 1e-9 ? -Math.min(p[4], p[5], p[6]) : (k0 * (k0 - 1)) / k1;
          break;
        }
        default: {
          const a = x - p[1],
            b = y - p[2],
            u = Math.abs(a) - p[4],
            v = Math.abs(b) - p[5],
            s = clamp(a / p[4], -1, 1),
            t = clamp(b / p[5], -1, 1),
            e = z - p[3] - p[8] * s * s - p[9] * t * t,
            w = Math.max(e - p[6], -e - p[7]);
          if (u <= 0 && v <= 0) d = w;
          else {
            const m1 = u > 0 ? u : 0,
              m2 = v > 0 ? v : 0,
              m3 = w > 0 ? w : 0;
            d = Math.sqrt(m1 * m1 + m2 * m2 + m3 * m3);
          }
        }
      }
      if (d < m) m = d;
    }
    return m;
  }
  /* paper is so thin that a finger could stand on its wrong side unnoticed: seen from one side (way = +1: from above, -1: from below) everything behind it counts as solid */
  const sided = (P, way) =>
    P.map(p => {
      if (p[0] !== SHEET) return p;
      const q = p.slice();
      q[way > 0 ? 7 : 6] = 0.045;
      q.of = p.of;
      return q;
    });
  GRIP.solids = solids;
  GRIP.far = far;

  /* ---------- bones of a finger for given angles ---------- */
  /* u = [bend, side, middle joint, end joint, roll]: for the four fingers side and roll are counted from sideOf and rollOf, for the thumb side is the whole angle and roll the play on top of thumbRoll.
     B gets three frames of twelve numbers: x, y, z axis and origin, in the hand frame */
  function bones(H, f, u, B) {
    const a = u[0],
      s = f ? sideOf(f, a) + u[1] : u[1],
      t = (f ? rollOf(H, f, a) : thumbRoll(a, s)) + (u[4] || 0),
      ca = Math.cos(a),
      sa = Math.sin(a),
      cs = Math.cos(s),
      ss = Math.sin(s),
      ct = Math.cos(t),
      st = Math.sin(t),
      p = H.base[f],
      L = H.len[f];
    B[0] = ca * cs;
    B[1] = sa * cs;
    B[2] = -ss;
    B[3] = ca * ss * st - sa * ct;
    B[4] = sa * ss * st + ca * ct;
    B[5] = cs * st;
    B[6] = ca * ss * ct + sa * st;
    B[7] = sa * ss * ct - ca * st;
    B[8] = cs * ct;
    B[9] = p[0];
    B[10] = p[1];
    B[11] = p[2];
    for (let j = 1; j < 3; j++) {
      const c = Math.cos(u[j + 1]),
        q = Math.sin(u[j + 1]),
        o = j * 12,
        m = o - 12,
        l = L[j - 1];
      for (let i = 0; i < 3; i++) {
        const x = B[m + i],
          y = B[m + 3 + i];
        B[o + i] = x * c + y * q;
        B[o + 3 + i] = y * c - x * q;
        B[o + 6 + i] = B[m + 6 + i];
        B[o + 9 + i] = B[m + 9 + i] + x * l;
      }
    }
    return B;
  }
  /* a point (or with w = 0 a direction) of bone j in the hand frame */
  const onBone = (B, j, x, y, z, w = 1) => {
    const o = j * 12;
    return [0, 1, 2].map(i => B[o + i] * x + B[o + 3 + i] * y + B[o + 6 + i] * z + w * B[o + 9 + i]);
  };
  /* the point of the skin on bone j of finger f at share al of its length, angle th round it: place and normal in the bone's frame, between the measured ones */
  function skinAt(H, f, j, al, th) {
    let best = null,
      m = 1e9;
    const o = [0, 0, 0, 0, 0, 0];
    let W = 0;
    for (const s of H.S[f][j]) {
      const d = Math.hypot((s.al - al) * 1.6, wrapA(s.th - th)),
        w = 1 / (d * d * d + 1e-4);
      if (d < m) {
        m = d;
        best = s;
      }
      if (d > 0.62) continue;
      W += w;
      o[0] += s.x * w;
      o[1] += s.y * w;
      o[2] += s.z * w;
      o[3] += s.nx * w;
      o[4] += s.ny * w;
      o[5] += s.nz * w;
    }
    if (!W) return best ? [best.x, best.y, best.z, best.nx, best.ny, best.nz] : [al * H.len[f][j], 0.007, 0, 0, 1, 0];
    const l = Math.hypot(o[3], o[4], o[5]) || 1;
    return [o[0] / W, o[1] / W, o[2] / W, o[3] / l, o[4] / l, o[5] / l];
  }
  /* turns for the skeleton out of the angles of all five fingers: fifteen quaternions, left or right hand */
  const quat = (o, k, a, s, t, left) => {
    const ca = Math.cos(a / 2),
      sa = Math.sin(a / 2),
      cs = Math.cos(s / 2),
      ss = Math.sin(s / 2),
      ct = Math.cos(t / 2),
      st = Math.sin(t / 2),
      m = left ? 1 : -1;
    /* about z, then y, then x */ o[k] = m * (ca * cs * st - sa * ss * ct);
    o[k + 1] = m * (ca * ss * ct + sa * cs * st);
    o[k + 2] = sa * cs * ct - ca * ss * st;
    o[k + 3] = ca * cs * ct + sa * ss * st;
  };
  function turns(H, U, left, o = new Float32Array(60)) {
    for (let f = 0; f < 5; f++) {
      const u = U[f],
        s = f ? sideOf(f, u[0]) + u[1] : u[1];
      quat(o, f * 12, u[0], s, (f ? rollOf(H, f, u[0]) : thumbRoll(u[0], s)) + (u[4] || 0), left);
      quat(o, f * 12 + 4, u[2], 0, 0, left);
      quat(o, f * 12 + 8, u[3], 0, 0, left);
    }
    return o;
  }
  /* and back again: the angles of fifteen turns as they stand in a pose q at joint first */
  function angles(H, q, first, left) {
    const U = [];
    for (let f = 0; f < 5; f++) {
      const u = [0, 0, 0, 0, 0],
        off = [0, 0];
      for (let j = 0; j < 3; j++) {
        const i = (first + f * 3 + j) * 4,
          m = left ? 1 : -1,
          x = q[i] * m,
          y = q[i + 1] * m,
          z = q[i + 2],
          w = q[i + 3],
          a = Math.atan2(2 * (x * y + z * w), 1 - 2 * (y * y + z * z)),
          s = Math.asin(clamp(2 * (w * y - x * z), -1, 1)),
          t = Math.atan2(2 * (y * z + x * w), 1 - 2 * (x * x + y * y));
        if (!j) {
          u[0] = a;
          u[1] = f ? s - sideOf(f, a) : s;
          u[4] = wrapA(t - (f ? rollOf(H, f, a) : thumbRoll(a, s)));
        } else {
          u[j + 1] = a;
          off[j - 1] = Math.hypot(s, t);
        }
      }
      u.off = off;
      U.push(u);
    }
    return U;
  }

  /* ---------- a thing as the hand feels it ---------- */
  /* X = { P: solids, m: nine numbers that turn a direction of the hand into one of the thing, o: where the thing's origin lies in the hand, k: size of the person } */
  const dist = (X, x, y, z) => {
    const m = X.m,
      a = (x - X.o[0]) * X.k,
      b = (y - X.o[1]) * X.k,
      c = (z - X.o[2]) * X.k;
    return far(X.P, m[0] * a + m[1] * b + m[2] * c, m[3] * a + m[4] * b + m[5] * c, m[6] * a + m[7] * b + m[8] * c) / X.k;
  };
  const slope = (X, x, y, z) => {
    const e = 2e-4,
      a = dist(X, x + e, y, z) - dist(X, x - e, y, z),
      b = dist(X, x, y + e, z) - dist(X, x, y - e, z),
      c = dist(X, x, y, z + e) - dist(X, x, y, z - e),
      l = Math.hypot(a, b, c) || 1;
    return [a / l, b / l, c / l];
  };
  const _B = new Float64Array(36),
    _gap = [0, 0, 0],
    _low = [0, 0, 0];
  /* distance of every bone of finger f to the thing (or to the palm, or to what is in Y = solids in the hand frame). _gap = pads, _low = any skin, below zero = inside; returns how far joint `which` may turn before anything can touch */
  let rough = false;
  function feel(H, f, B, X, which, palm, Y) {
    let turn = 9;
    const j0 = which < 2 ? 0 : which - 1,
      /* straight enough for the skin at its root to count: the way it points out of the palm */ flat = B[1] < 0.62,
      hx = B[j0 * 12 + 9],
      hy = B[j0 * 12 + 10],
      hz = B[j0 * 12 + 11],
      zx = B[j0 * 12 + 6],
      zy = B[j0 * 12 + 7],
      zz = B[j0 * 12 + 8];
    for (let j = 0; j < 3; j++) {
      const A = (rough ? H.B : H.A)[f][j],
        o = j * 12;
      let g = 9,
        l = 9;
      for (let i = 0; i < A.length; i += 7) {
        if (A[i + 6] < 0 && !flat) continue;
        const a = A[i],
          b = A[i + 1],
          c = A[i + 2],
          x = B[o] * a + B[o + 3] * b + B[o + 6] * c + B[o + 9],
          y = B[o + 1] * a + B[o + 4] * b + B[o + 7] * c + B[o + 10],
          z = B[o + 2] * a + B[o + 5] * b + B[o + 8] * c + B[o + 11];
        let d = X ? dist(X, x, y, z) : 9;
        if (A[i + 6] > 0 && d < g) g = d;
        if (Y && Y.length) {
          const e = far(Y, x, y, z);
          if (e < d) d = e;
        }
        if (palm && j) {
          const h = palmAt(H, x, z);
          if (h > 0 && y - h < d) d = y - h;
        }
        if (d < l) l = d;
        if (j >= j0) {
          /* its arm about the joint's axis */ const u = x - hx,
            v = y - hy,
            w = z - hz,
            t = u * zx + v * zy + w * zz,
            r = Math.sqrt(Math.max(1e-6, u * u + v * v + w * w - t * t)),
            s = d / (r * (which ? 1 : 1.12) + 0.002);
          if (s < turn) turn = s;
        }
      }
      _gap[j] = g;
      _low[j] = l;
    }
    return turn;
  }
  /* turn joint `which` of finger f from u[which] on towards `to` until the first skin touches. True when something was touched */
  function until(H, f, u, which, to, X, palm, Y) {
    const eps = rough ? 0.006 : 0.0012;
    for (let n = 0; n < 60; n++) {
      const t = feel(H, f, bones(H, f, u, _B), X, which, palm, Y);
      if (t < eps) return true;
      const next = u[which] + Math.max(t * 0.98, eps * 0.6);
      if (next >= to) {
        u[which] = to;
        return feel(H, f, bones(H, f, u, _B), X, which, palm, Y) < eps;
      }
      u[which] = next;
    }
    return true;
  }
  /* back joint `which` off until the finger is outside again */
  function outside(H, f, u, which, to, X, palm, Y) {
    for (let n = 0; n < 50; n++) {
      feel(H, f, bones(H, f, u, _B), X, which, palm, Y);
      const l = Math.min(_low[0], _low[1], _low[2]);
      if (l > -0.00005) return true;
      if (u[which] <= to) return false;
      u[which] = Math.max(to, u[which] - Math.max(0.004, -l / 0.09));
    }
    return false;
  }

  /* ---------- one finger closes ---------- */
  /* W = how much it matters that root, middle and end pad touch; o.side = turn to the side; o.min, o.max = range of the middle joint. Of all ways to touch the thing the one is taken in which these pads lie closest */
  function closeFinger(H, f, X, W, o) {
    const J = LF[f],
      couple = LIM.couple,
      side = o.side || 0,
      lo = o.min ?? 0.03,
      hi = Math.min(o.max ?? 9, J[1].bend[1]),
      start = o.from ?? J[0].bend[0] * 0.8,
      stop = Math.min(J[0].bend[1], o.bend ?? 9);
    let best = null,
      cost = 1e9;
    rough = true;
    const tryAt = (mid, more) => {
      const u = [
        start,
        clamp(side, -sideRoom(f, start), sideRoom(f, start)),
        mid,
        clamp(mid * couple + more, J[2].bend[0], J[2].bend[1]),
        0,
      ];
      feel(H, f, bones(H, f, u, _B), X, 0, o.palm, o.Y);
      if (Math.min(_low[0], _low[1], _low[2]) < 0) return null;
      const hitIt = until(H, f, u, 0, stop, X, o.palm, o.Y);
      feel(H, f, bones(H, f, u, _B), X, 0, o.palm, o.Y);
      let c = 0;
      for (let j = 0; j < 3; j++) c += W[j] * Math.min(0.03, Math.max(0, _gap[j])) * 1000;
      /* of equal ones the easier one: no joint far more bent than its neighbours, the end joint in step with the middle one */
      c +=
        0.9 * Math.abs(more) +
        0.5 * Math.pow(Math.max(0, mid - u[0] - 0.75), 2) +
        0.7 * Math.pow(Math.max(0, u[0] - mid - 0.6), 2) +
        (o.like ? 1.2 * Math.pow(mid - o.like, 2) : 0);
      if (!hitIt && !X.none) c += 6;
      if (c < cost) {
        cost = c;
        best = u;
      }
      return c;
    };
    const N = 9,
      st = (hi - lo) / (N - 1);
    for (let i = 0; i < N; i++) tryAt(lo + st * i, 0);
    if (!best) {
      rough = false;
      return null;
    }
    for (const more of [-0.45, -0.22, 0.25]) for (const d of [-0.5, 0, 0.5]) tryAt(clamp(best[2] + d * st, lo, hi), more);
    let more = best[3] - best[2] * couple,
      h = st * 0.5;
    for (let n = 0; n < 4; n++) {
      const m = best[2];
      tryAt(clamp(m - h, lo, hi), more);
      tryAt(clamp(m + h, lo, hi), more);
      more = best[3] - best[2] * couple;
      h *= 0.5;
    }
    const u = best;
    rough = false;
    outside(H, f, u, 0, J[0].bend[0], X, o.palm, o.Y);
    until(H, f, u, 0, stop, X, o.palm, o.Y);
    /* what still can close, closes: the end joint, then the middle one, within the play of the tendon */
    for (let n = 0; n < 2; n++) {
      if (W[2] > 0.15) until(H, f, u, 3, Math.min(J[2].bend[1], u[2] * couple + LIM.slack[1]), X, o.palm, o.Y);
      if (W[1] > 0.15) until(H, f, u, 2, Math.min(hi, u[2] + 0.35), X, o.palm, o.Y);
    }
    u.cost = cost;
    return u;
  }

  /* ---------- the thumb ---------- */
  /* the thumb looks for a place where its pad lies flat on the thing, by small steps downhill from several starts: first only the place (soft), then the exact touch.
     o.to = where it should be (hand frame), o.reach = how strictly (metres), o.look = the way its pad must look, o.like = the easy posture it stays close to,
     o.th = which side of its pad, o.Y = fingers it must not go into and (o.on) may rest on */
  const EASY = [40, 14, 14, 18, 0].map(v => v * DEG),
    PLAY = [0.5, 0.4, 0.4, 0.42, 0.28],
    NR = 12;
  function closeThumb(H, X, o) {
    const J = LF[0],
      like = o.like || EASY,
      pad = skinAt(H, 0, 2, o.al ?? 0.5, o.th || 0),
      lean = o.tip ?? 0.3,
      face = [Math.sin(lean), Math.cos(lean) * Math.cos(o.th || 0), Math.cos(lean) * Math.sin(o.th || 0)],
      lim = [J[0].bend, J[0].side, J[1].bend, J[2].bend, J[0].roll],
      B = _B,
      R = new Float64Array(NR),
      s = o.reach || 0.012;
    let stage = 0;
    const rest = u => {
      bones(H, 0, u, B);
      const p = onBone(B, 2, pad[0], pad[1], pad[2]),
        n = onBone(B, 2, face[0], face[1], face[2], 0);
      let d = X ? dist(X, p[0], p[1], p[2]) : 9,
        g = o.look && !stage ? o.look : null,
        on = false;
      if (o.on && o.Y && o.Y.length) {
        const e = far(o.Y, p[0], p[1], p[2]);
        if (e < d) {
          d = e;
          on = true;
        }
      }
      if (!g) {
        if (on) {
          const h = 3e-4;
          g = [
            far(o.Y, p[0] + h, p[1], p[2]) - far(o.Y, p[0] - h, p[1], p[2]),
            far(o.Y, p[0], p[1] + h, p[2]) - far(o.Y, p[0], p[1] - h, p[2]),
            far(o.Y, p[0], p[1], p[2] + h) - far(o.Y, p[0], p[1], p[2] - h),
          ];
          const l = Math.hypot(...g) || 1;
          g = g.map(v => v / l);
        } else g = slope(X, p[0], p[1], p[2]);
      }
      R[1] = (1 + n[0] * g[0] + n[1] * g[1] + n[2] * g[2]) / (o.flat || 0.12);
      for (let i = 0; i < 3; i++) R[2 + i] = o.to ? (p[i] - o.to[i]) / s : 0;
      feel(H, 0, B, X, 0, true, o.Y);
      R[0] = (on ? d : stage ? _low[2] : d) / (stage ? 0.0006 : 0.004);
      /* the ball of the thumb is soft and lies on what is in the palm: only the free part counts */ R[5] =
        Math.min(0, Math.min(_low[1], _low[2]) + 0.0002) / (stage ? 0.0006 : 0.003);
      for (let i = 0; i < 5; i++) R[6 + i] = (u[i] - like[i]) / PLAY[i];
      /* bent joints together, not one alone */ R[11] = (u[3] - u[2] - like[3] + like[2]) / 0.8;
      let c = 0;
      for (let i = 0; i < NR; i++) c += R[i] * R[i];
      return c;
    };
    const seeds = [
      like,
      [like[0] + 0.4, like[1] - 0.35, 0.3, 0.45, 0],
      [like[0] - 0.3, like[1] + 0.25, 0.05, 0.1, 0],
      [like[0] + 0.15, like[1] + 0.2, 0.5, 0.7, 0],
      ...(o.on
        ? [
            [0.95, -0.35, 0.1, 0.5, 0],
            [1.45, -0.5, 0.2, 0.2, 0],
            [1.2, 0.1, 0.7, 0.3, 0],
          ]
        : []),
    ];
    const JJ = Array.from({ length: 5 }, () => new Float64Array(NR)),
      A = new Float64Array(30),
      r0 = new Float64Array(NR);
    const down = (u, steps) => {
      let c = rest(u),
        mu = 0.03;
      for (let it = 0; it < steps; it++) {
        rest(u);
        r0.set(R);
        for (let k = 0; k < 5; k++) {
          const v = u[k],
            h = v + 0.003 > lim[k][1] ? -0.003 : 0.003;
          u[k] = v + h;
          rest(u);
          for (let i = 0; i < NR; i++) JJ[k][i] = (R[i] - r0[i]) / h;
          u[k] = v;
        }
        let gain = 0;
        for (let t = 0; t < 6; t++) {
          /* five equations: (JtJ + mu) x = -Jt r */ for (let a = 0; a < 5; a++) {
            for (let b = 0; b < 5; b++) {
              let q = 0;
              for (let i = 0; i < NR; i++) q += JJ[a][i] * JJ[b][i];
              A[a * 6 + b] = q + (a === b ? mu * (q + 1) : 0);
            }
            let q = 0;
            for (let i = 0; i < NR; i++) q -= JJ[a][i] * r0[i];
            A[a * 6 + 5] = q;
          }
          for (let a = 0; a < 5; a++) {
            const q = A[a * 6 + a] || 1e-9;
            for (let k = a; k < 6; k++) A[a * 6 + k] /= q;
            for (let b = 0; b < 5; b++)
              if (b !== a) {
                const m = A[b * 6 + a];
                if (m) for (let k = a; k < 6; k++) A[b * 6 + k] -= m * A[a * 6 + k];
              }
          }
          const w = u.map((v, i) => clamp(v + clamp(A[i * 6 + 5], -0.4, 0.4), lim[i][0], lim[i][1])),
            e = rest(w);
          if (e < c) {
            gain = c - e;
            for (let i = 0; i < 5; i++) u[i] = w[i];
            c = e;
            mu = Math.max(1e-4, mu * 0.3);
            break;
          }
          mu *= 6;
        }
        if (gain < 2e-3) break;
      }
      return c;
    };
    const tried = [];
    rough = true;
    for (const s0 of seeds) {
      const u = s0.map((v, i) => clamp(v, lim[i][0], lim[i][1]));
      tried.push([down(u, 9), u]);
      if (tried[tried.length - 1][0] < 0.8) break;
    }
    tried.sort((a, b) => a[0] - b[0]);
    rough = false;
    stage = 1;
    let u = null,
      cost = 1e9;
    for (const [, w] of tried.slice(0, o.on ? 3 : 2)) {
      const c = down(w, 12);
      if (c < cost) {
        cost = c;
        u = w;
      }
      if (cost < 4) break;
    }
    u.cost = cost;
    /* the last tenth of a millimetre: out of the thing, or down onto it by the end joint */
    const inn = u.slice(0, 5),
      deepNow = w => {
        feel(H, 0, bones(H, 0, w, _B), X, 0, false, o.Y);
        return Math.min(_low[1], _low[2]);
      };
    if (deepNow(u) < -0.0002) {
      outsideThumb(H, u, X, o.Y);
      /* from there back towards the place it wanted, as far as nothing is in the way */
      const out = u.slice(0, 5);
      let a = 0,
        b = 1;
      for (let n = 0; n < 11; n++) {
        const t = (a + b) / 2;
        if (deepNow(out.map((v, i) => lerp(v, inn[i], t))) > -0.00015) a = t;
        else b = t;
      }
      for (let i = 0; i < 5; i++) u[i] = lerp(out[i], inn[i], a);
    }
    if (dist0(H, 0, u, X, o) > 0.0002) until(H, 0, u, 3, Math.min(J[2].bend[1], u[3] + 0.4), X, true, o.Y);
    return u;
  }
  const dist0 = (H, f, u, X, o) => {
    feel(H, f, bones(H, f, u, _B), X, 0, false, o && o.on ? o.Y : null);
    return Math.min(_low[1], _low[2]);
  };
  /* a thumb that is still in the thing or in a finger takes whichever turn of one joint frees it most, small or large, until it is out */
  const WAY = [0, 1, 2, 3].flatMap(k =>
    [0.015, 0.06, 0.17].flatMap(h => [
      [k, -h],
      [k, h],
    ]),
  );
  function outsideThumb(H, u, X, Y) {
    const lim = [LF[0][0].bend, LF[0][0].side, LF[0][1].bend, LF[0][2].bend],
      low = w => {
        feel(H, 0, bones(H, 0, w, _B), X, 0, false, Y);
        return Math.min(_low[1], _low[2]);
      };
    let l = low(u);
    for (let n = 0; n < 30 && l < -0.0002; n++) {
      let b = null,
        m = l + 0.00002;
      for (const [k, h] of WAY) {
        const w = u.slice();
        w[k] = clamp(w[k] + h, lim[k][0], lim[k][1]);
        const q = low(w) - Math.abs(h) * 0.0004;
        if (q > m) {
          m = q;
          b = w;
        }
      }
      if (!b) return;
      for (let i = 0; i < 4; i++) u[i] = b[i];
      l = low(u);
    }
  }
  /* the fingers as round bones, for the thumb that lies over them and for the neighbour beside them */
  function boneSolids(H, f, u) {
    const B = bones(H, f, u, new Float64Array(36)),
      o = [];
    for (let j = 0; j < 3; j++) {
      const C = H.C[f][j],
        L = H.len[f][j],
        a = C[C.length - 3],
        b = C[C.length - 1],
        p = onBone(B, j, j ? 0 : L * 0.3, a[1], 0),
        e = j === 2 ? L - b[2] : L,
        q = onBone(B, j, e, b[1], 0),
        l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) || 1e-6;
      o.push([CAPS, p[0], p[1], p[2], (q[0] - p[0]) / l, (q[1] - p[1]) / l, (q[2] - p[2]) / l, l, a[2], b[2]]);
    }
    return o;
  }

  /* ---------- the ways to hold ---------- */
  /* seat 'palm': the thing comes to rest in the palm at rest = [x, z] of the hand, turned by tilt about the way the palm looks, gap metres before the skin; then the fingers close round it.
     seat 'finger': the thing comes to rest on the skin of one finger in a given pose (lead = finger, bone, share of its length, angle round it); then thumb and helping fingers close from their sides.
     W = how much the pads of root, middle and end bone should touch; use = fingers that hold, the others hang loose; thumb: 'round' lies over the fingers or on the thing, 'against' stands opposite the fingers, 'press' lies opposite the lead, 'free' */
  const TYPE = (GRIP.type = {
    power: { seat: 'palm', rest: [0.074, 0.007], tilt: 24, W: [1, 1, 1], use: [1, 2, 3, 4], thumb: 'round', like: [80, -16, 22, 30] },
    bar: { seat: 'palm', rest: [0.084, 0.003], tilt: 9, W: [1, 1, 1], use: [1, 2, 3, 4], thumb: 'round', like: [80, -16, 22, 30] },
    /* the curve of the fingers follows from the radius of the thing, see curveOf; it nestles against middle and end bone of the middle finger */
    cylinder: {
      seat: 'finger',
      nest: [1, 2],
      own: true,
      lead: [2, 1, 0.95, 0],
      W: [0.1, 1, 1],
      use: [1, 2, 3, 4],
      tilt: 7,
      thumb: 'against',
      like: [56, 6, 8, 16],
    },
    sphere: {
      seat: 'finger',
      nest: [1, 2],
      own: true,
      lead: [2, 1, 0.95, 0],
      W: [0, 0.4, 1],
      use: [1, 2, 3, 4],
      fan: [0, 8, 2, -5, -12],
      thumb: 'against',
      like: [56, 8, 8, 16],
    },
    hook: {
      seat: 'finger',
      nest: [0, 1],
      own: true,
      lead: [2, 1, 0.1, 0],
      pose: [[26, 0, 80, 50]],
      W: [0.2, 1, 0.5],
      use: [1, 2, 3, 4],
      thumb: 'free',
      like: [46, 6, 14, 20],
    },
    palm: {
      seat: 'palm',
      rest: [0.09, 0],
      tilt: 0,
      W: [0, 0.05, 1],
      use: [1, 2, 3, 4],
      fan: [0, 5, 1, -4, -10],
      max: 40,
      thumb: 'edge',
      like: [18, 40, 6, 6],
    },
    pinch: {
      seat: 'finger',
      lead: [1, 2, 0.5, -0.25],
      pose: [[46, 0, 46, 22]],
      W: [0, 0.05, 1],
      use: [1],
      thumb: 'press',
      like: [44, 12, 12, 16],
      loose: [0, 0, 0.5, 0.55, 0.55],
    },
    precision: {
      seat: 'finger',
      lead: [1, 2, 0.5, -0.15],
      pose: [[46, 0, 42, 18]],
      W: [0, 0.1, 1],
      use: [1, 2, 3],
      thumb: 'press',
      like: [50, 8, 12, 16],
      loose: [0, 0, 0, 0, 0.5],
    },
    tripod: {
      seat: 'finger',
      lead: [1, 2, 0.5, -0.2],
      pose: [[50, 0, 46, 14]],
      W: [0, 0.05, 1],
      use: [1, 2],
      thumb: 'press',
      like: [46, 12, 14, 22],
      loose: [0, 0, 0, 0.62, 0.66],
    },
    lateral: {
      seat: 'finger',
      lead: [1, 1, 0.8, -1.48],
      pose: [[58, 0, 54, 27]],
      W: [0, 0, 0],
      use: [1],
      thumb: 'press',
      like: [24, 14, 10, 8],
      loose: [0, 0, 0.62, 0.66, 0.66],
    },
    paper: {
      seat: 'finger',
      lead: [1, 1, 0.8, -1.12],
      pose: [[56, 0, 50, 24]],
      W: [0, 0, 0],
      use: [1],
      thumb: 'press',
      like: [24, 14, 10, 8],
      loose: [0, 0, 0.5, 0.53, 0.52],
    },
    phone: {
      seat: 'palm',
      rest: [0.088, 0.004],
      tilt: 0,
      gap: 0.011,
      W: [0, 0.35, 1],
      use: [1, 2, 3, 4],
      thumb: 'edge',
      like: [40, 22, 8, 12],
    },
  });
  /* a finger that has nothing to do: curl 0 = nearly straight, 1 = into the palm; every finger a little further than the one before it */
  const LOOSE = [[], [12, 74, 14, 82], [15, 78, 18, 88], [17, 80, 22, 90], [16, 82, 24, 84]];
  const looseAt = (f, c, shift = 0) => {
    const L = LOOSE[f],
      b = lerp(L[0], L[1], c),
      m = lerp(L[2], L[3], c);
    return [b * DEG, shift * DEG, m * DEG, m * LIM.couple * DEG, 0];
  };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    norm3 = a => {
      const l = Math.hypot(a[0], a[1], a[2]) || 1;
      return [a[0] / l, a[1] / l, a[2] / l];
    },
    square = (a, n) => norm3([0, 1, 2].map(i => a[i] - n[i] * dot3(a, n)));
  /* the turn (nine numbers, hand to thing) that brings the hand's directions N, F onto the thing's n, f */
  const matOf = (n, f, N, F) => {
    f = square(f, n);
    F = square(F, N);
    const b = cross(f, n),
      B = cross(F, N),
      m = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) m.push(f[i] * F[j] + n[i] * N[j] + b[i] * B[j]);
    return m;
  };
  const back = (m, v) => [0, 1, 2].map(i => m[i] * v[0] + m[3 + i] * v[1] + m[6 + i] * v[2]);
  /* let the thing sink along -dir from outside until it is gap away from the first of these points of skin. A = where its point `at` stands when it has sunk by nothing */
  function settle(X, at, A, dir, pts, gap) {
    const a = back(X.m, [at[0] / X.k, at[1] / X.k, at[2] / X.k]);
    let s = 0.3;
    for (let n = 0; n < 80; n++) {
      for (let i = 0; i < 3; i++) X.o[i] = A[i] - a[i] + dir[i] * s;
      let d = 1;
      for (const p of pts) d = Math.min(d, dist(X, p[0], p[1], p[2]));
      d -= gap;
      if (Math.abs(d) < 2e-5) break;
      s -= d;
      if (s < -0.12) break;
    }
    return s;
  }
  /* a round thing slides (dir and along span the plane it moves in) until it touches the pads of two bones at once. A = points of one bone, B = of the other */
  function nestle(X, dir, along, A, B) {
    const o = X.o.slice(),
      low = P => {
        let d = 1;
        for (const p of P) d = Math.min(d, dist(X, p[0], p[1], p[2]));
        return d;
      },
      put = (a, b) => {
        for (let i = 0; i < 3; i++) X.o[i] = o[i] + dir[i] * a + along[i] * b;
      };
    let a = 0,
      b = 0;
    for (let n = 0; n < 24; n++) {
      put(a, b);
      const p = low(A),
        q = low(B),
        h = 3e-4;
      if (Math.abs(p) + Math.abs(q) < 3e-5) return true;
      put(a + h, b);
      const pa = (low(A) - p) / h,
        qa = (low(B) - q) / h;
      put(a, b + h);
      const pb = (low(A) - p) / h,
        qb = (low(B) - q) / h,
        D = pa * qb - pb * qa;
      if (Math.abs(D) < 0.02) break;
      const da = clamp((-p * qb + q * pb) / D, -0.01, 0.01),
        db = clamp((-pa * q + qa * p) / D, -0.01, 0.01);
      a += da;
      b += db;
      if (Math.abs(b) > 0.05 || Math.abs(a) > 0.06) break;
    }
    for (let i = 0; i < 3; i++) X.o[i] = o[i];
    return false;
  }
  /* how far root, middle and end joint are bent round something of radius r (degrees) */
  const curveOf = r => {
    const m = (2 * Math.atan(0.0143 / (r + 0.0075))) / DEG;
    return [clamp(58 - r * 520, 26, 54), 0, Math.min(m, 74), Math.min(m, 74) * 0.76];
  };
  const skinPoints = (H, f, u, bonesOf, kind = 1) => {
    const B = bones(H, f, u, new Float64Array(36)),
      o = [];
    for (const j of bonesOf) for (const s of H.S[f][j]) if (s.kind >= kind) o.push(onBone(B, j, s.x, s.y, s.z));
    return o;
  };
  /* two neighbours that touch each other turn apart; deep = how far one was in the other */
  function apart(H, U) {
    let worst = 0;
    for (let f = 1; f < 4; f++) {
      feel(H, f + 1, bones(H, f + 1, U[f + 1], _B), null, 0, false, boneSolids(H, f, U[f]));
      const l = Math.min(...[0, 1, 2].map(j => _low[j]));
      if (l < -0.0004) {
        const a = Math.min(0.12, -l / 0.055);
        U[f][1] += a * 0.5;
        U[f + 1][1] -= a * 0.5;
        worst = Math.max(worst, -l);
      }
    }
    return worst;
  }
  /* ---------- one grip, worked out for the left hand ---------- */
  /* C = card, h = one of its ways to hold, k = size of the person. Cards are written for the right hand: here the hold is always seen in the mirror, and for a right hand (left = false) so is the thing itself */
  function solve(H, C, h, k, left) {
    const T = Object.assign({}, TYPE[h.type], h),
      M = v => v.map((q, i) => (i === (C.mirror ?? 0) ? -q : q)),
      at = M(h.at || [0, 0, 0]),
      n = norm3(M(h.n || [1, 0, 0])),
      f = M(h.f || [0, 0, 1]),
      all = left ? C.P : C.Pm,
      X = { P: T.part ? all.filter((p, i) => T.part.includes(p.of)) : all, m: null, o: [0, 0, 0], k },
      U = [null, null, null, null, null],
      /* the leading finger presses along n: it stands on one side of a sheet, the thumb on the other */ XT = {
        P: sided(X.P, n[2]),
        m: null,
        o: X.o,
        k,
      },
      z = H.size,
      deg = v => v.map(e => e * DEG),
      likeT = deg(T.like).concat([0]).slice(0, 5),
      fan = T.fan || [0, 0, 0, 0, 0],
      use = T.use,
      hands = [0, 1, 2, 3, 4];
    while (likeT.length < 5) likeT.push(0);
    X.P = sided(X.P, -n[2]);
    let dir,
      spot = null;
    if (T.seat === 'palm') {
      const a = T.tilt * DEG,
        F = [Math.cos(a), 0, Math.sin(a)];
      X.m = matOf(n, f, [0, 1, 0], F);
      dir = [0, 1, 0];
      const pts = H.pts.concat(skinPoints(H, 0, likeT, [0]));
      settle(X, at, [T.rest[0] * z, 0, T.rest[1] * z], dir, pts, T.gap || 0);
      for (const q of use)
        U[q] =
          closeFinger(H, q, X, T.W, {
            side: fan[q] * DEG,
            palm: true,
            max: T.max ? T.max * DEG : undefined,
            from: T.type === 'palm' ? -20 * DEG : undefined,
          }) || looseAt(q, 0.2, fan[q]);
    } else {
      /* the leading finger stands in its pose; the thing is laid on its skin */
      const [lf, lj, al, th, tip = 0] = T.lead;
      let P = T.pose || [curveOf(-far(X.P, at[0], at[1], at[2]) / k)];
      const poseOf = q => {
        const p = P[Math.min(P.length - 1, use.indexOf(q))] || P[0];
        return [p[0] * DEG, (p[1] + fan[q]) * DEG, p[2] * DEG, (p[3] ?? p[2] * LIM.couple) * DEG, 0];
      };
      let u;
      for (let turn = 0; turn < 12; turn++) {
        u = poseOf(lf);
        const B = bones(H, lf, u, new Float64Array(36)),
          s = skinAt(H, lf, lj, al, th),
          q0 = onBone(B, lj, s[0], s[1], s[2]),
          /* the way the skin looks there: th round the finger, tip = how far over towards its end */ N = onBone(
            B,
            lj,
            Math.sin(tip),
            Math.cos(tip) * Math.cos(th),
            Math.cos(tip) * Math.sin(th),
            0,
          ),
          a = (T.tilt || 0) * DEG;
        X.m = T.own ? matOf(n, f, [0, 1, 0], [Math.cos(a), 0, Math.sin(a)]) : matOf(n, f, N, [1, 0, 0]);
        dir = N;
        const pts = skinPoints(H, lf, u, [0, 1, 2], 0);
        if (T.nest) {
          /* it comes from between the two bones, half way between the ways their pads look */
          const [j, i] = T.nest,
            c = onBone(B, j, 0, 1, 0, 0),
            e = onBone(B, i, 0, 1, 0, 0);
          dir = norm3([c[0] + e[0], c[1] + e[1], c[2] + e[2]]);
          settle(X, at, q0, dir, pts, 0);
          nestle(X, dir, square(onBone(B, i, 1, 0, 0, 0), dir), skinPoints(H, lf, u, [j]), skinPoints(H, lf, u, [i]));
        } else settle(X, at, q0, dir, pts, 0);
        /* where it really touches */ let m = 1;
        for (const p of pts) {
          const d = dist(X, p[0], p[1], p[2]);
          if (d < m) {
            m = d;
            spot = p;
          }
        }
        if (!T.nest || T.pose || m > -0.0002) break;
        /* the thick root of the finger is in the way: a flatter curve */ const p = P[0];
        P = [[p[0], p[1], p[2] - Math.max(2, -m * 900), p[3] - Math.max(1.5, -m * 700)]];
      }
      U[lf] = u;
      if (T.nest && !T.pose) {
        /* the palm and the roots of all fingers need room: the thing moves out of the hand by what is missing, and the leading finger closes on it again */
        const pts = H.pts.slice();
        for (const q of use) {
          const B = bones(H, q, [u[0] * (q === 4 ? 0.7 : 0.9), fan[q] * DEG, 0.5, 0.3, 0], new Float64Array(36));
          for (const s of H.S[q][0]) if (s.al < 0.5 && s.kind) pts.push(onBone(B, 0, s.x, s.y, s.z));
        }
        let more = 0;
        for (let i = 0; i < 6; i++) {
          let d = 1;
          for (const p of pts) d = Math.min(d, dist(X, p[0], p[1], p[2]));
          if (d > -0.0002) break;
          X.o[1] -= d;
          more -= d;
        }
        if (more > 0.0006) U[lf] = closeFinger(H, lf, X, T.W, { side: fan[lf] * DEG, palm: true, like: u[2] }) || u;
      }
      for (const q of use)
        if (q !== lf)
          U[q] =
            closeFinger(H, q, X, T.W, {
              side: ((P[Math.min(P.length - 1, use.indexOf(q))] || P[0])[1] + fan[q]) * DEG,
              palm: true,
              like: u[2],
            }) || looseAt(q, 0.4);
    }
    /* who cannot reach the thing keeps his neighbour company */
    const held = [true, false, false, false, false];
    for (const q of use) {
      feel(H, q, bones(H, q, U[q], _B), X, 0, false, null);
      let g = 9;
      for (let j = 0; j < 3; j++) if (T.W[j] >= 0.5) g = Math.min(g, _gap[j]);
      held[q] = (g < 0.0035 || g === 9) && !(T.nest && T.nest[0] === 0 && U[q][2] < 0.9);
    }
    for (const q of [2, 1, 3, 4])
      if (use.includes(q) && !held[q]) {
        const o = [q - 1, q + 1, q - 2, q + 2].find(e => e > 0 && e < 5 && held[e]);
        if (!o) continue;
        const a = U[o],
          e = q > o ? 5 * DEG : -3 * DEG,
          m = Math.max(0.1, a[2] + e * 1.4),
          w = [a[0] + e, fan[q] * DEG, m, m * LIM.couple, 0];
        outside(H, q, w, 0, LF[q][0].bend[0], X, true, null);
        U[q] = w;
      }
    /* what has nothing to hold */
    const loose = T.loose || [0, 0.4, 0.45, 0.5, 0.5];
    for (const q of hands)
      if (q && !use.includes(q)) {
        const c0 = loose[q] + (hash((C.id || 1) * 31 + q * 7) - 0.5) * 0.08;
        let good = null;
        for (let i = 0; i < 24 && !good; i++) {
          const c = c0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.05;
          if (c < 0 || c > 1.05) continue;
          const u = looseAt(q, c);
          feel(H, q, bones(H, q, u, _B), X, 0, true, null);
          if (Math.min(_low[0], _low[1], _low[2]) > 0.0008) good = u;
        }
        U[q] = good || looseAt(q, loose[q]);
      }
    for (let i = 0; i < 4; i++) {
      if (apart(H, U) < 0.0004) break;
      if (T.seat === 'palm' || T.own)
        for (const q of use) {
          const w = U[q];
          outside(H, q, w, 0, LF[q][0].bend[0], X, true, null);
          until(H, q, w, 0, Math.min(w[0] + 0.12, LF[q][0].bend[1]), X, true, null);
          until(H, q, w, 3, Math.min(LF[q][2].bend[1], w[2] * LIM.couple + LIM.slack[1]), X, true, null);
        }
    }
    /* the thumb comes last: it knows where the fingers are */
    const Y = [];
    for (const q of [1, 2, 3]) Y.push(...boneSolids(H, q, U[q]));
    const middle = back(
      X.m,
      at.map(v => v / k),
    ).map((v, i) => v + X.o[i]);
    XT.m = X.m;
    /* from far outside back along a line to the skin of the thing */
    const surface = (p, d) => {
      let t = 0.16;
      for (let i = 0; i < 60; i++) {
        const e = dist(XT, p[0] + d[0] * t, p[1] + d[1] * t, p[2] + d[2] * t);
        if (e < 2e-5 || t < -0.1) break;
        t -= e;
      }
      return [0, 1, 2].map(i => p[i] + d[i] * t);
    };
    if (T.thumb === 'press') {
      const p = (T.to || [0, 0]).map(v => v * z),
        ax = square([1, 0, 0], dir),
        ay = cross(dir, ax),
        s0 = spot.map((v, i) => v + ax[i] * p[0] + ay[i] * p[1]);
      U[0] = closeThumb(H, XT, {
        like: likeT,
        to: surface(s0, dir),
        look: dir,
        reach: T.reach || 0.005,
        Y,
        flat: 0.1,
        th: T.pad?.[0],
        tip: T.pad?.[1],
      });
    } else if (T.thumb === 'against') {
      const c = [0, 0, 0];
      let m = 0;
      for (const q of use.slice(0, 3)) {
        const e = onBone(bones(H, q, U[q], _B), 2, H.len[q][2] * 0.45, 0.004, 0);
        for (let i = 0; i < 3; i++) c[i] += e[i];
        m++;
      }
      const d = norm3([0, 1, 2].map(i => middle[i] - c[i] / m));
      d[2] = Math.min(d[2], -0.25);
      U[0] = closeThumb(H, XT, { like: likeT, to: surface(middle, norm3(d)), reach: 0.016, Y, flat: 0.12 });
    } else if (T.thumb === 'round') U[0] = closeThumb(H, XT, { like: likeT, Y, on: true, flat: 0.25 });
    else if (T.thumb === 'edge') U[0] = closeThumb(H, XT, { like: likeT, Y, flat: 0.5 });
    else {
      U[0] = likeT.slice();
      outsideThumb(H, U[0], XT, Y);
    }
    /* the whole thing again, for the final numbers */ X.P = sided(all, -n[2]);
    XT.P = sided(all, n[2]);
    return { U, X, XT, Y, T, held };
  }
  /* the numbers of a finished grip: gap of every pad that should touch, and how deep any skin is in the thing, in the palm or in a neighbour (millimetres) */
  function judge(H, S) {
    const gap = [],
      deep = [],
      touch = [];
    for (let f = 0; f < 5; f++) {
      const B = bones(H, f, S.U[f], _B);
      feel(H, f, B, f ? S.X : S.XT, 0, false, null);
      const W = f ? S.T.W : [0, 0, 1],
        w = f && !(S.T.use.includes(f) && S.held[f]) ? null : W;
      let g = 9;
      for (let j = 0; j < 3; j++) if (w && w[j] >= 0.5) g = Math.min(g, _gap[j]);
      if (f === 0 && S.T.thumb === 'round') {
        const p = skinAt(H, 0, 2, 0.44, 0),
          q = onBone(B, 2, p[0], p[1], p[2]);
        g = Math.min(g, far(S.Y, q[0], q[1], q[2]));
      }
      touch.push(!!w && g < 9 && !(f === 0 && (S.T.thumb === 'free' || S.T.thumb === 'edge')));
      gap.push(g * 1000);
      deep.push(Math.max(0, -Math.min(...(f ? [_low[0], _low[1], _low[2]] : [_low[1], _low[2]]))) * 1000);
    }
    return { gap, deep, touch };
  }

  /* ---------- the calls for everybody ---------- */
  const flipSolids = (list, a) =>
    list.map(s => {
      const o = Object.assign({}, s),
        m = v => v.map((q, i) => (i % 3 === a && i < 6 ? -q : q));
      if (s.box) {
        o.box = s.box.map((q, i) => (i === a ? -q : q));
        if (s.turn) o.turn = s.turn.map(v => v.map((q, i) => (i === a ? -q : q)));
      }
      if (s.rod) o.rod = m(s.rod);
      if (s.ring) o.ring = m(s.ring);
      if (s.ball) o.ball = s.ball.map((q, i) => (i === a ? -q : q));
      if (s.tube) o.tube = s.tube.map(v => v.map((q, i) => (i === a ? -q : q)));
      if (s.sheet) {
        o.sheet = s.sheet.map((q, i) => (i === a ? -q : q));
        if (a === 2 && s.bow) o.bow = s.bow.map(q => -q);
      }
      return o;
    });
  /* a card: { shape, size, kg, com, solid: [...], hold: [{ type, at, n, f, ... }], two, mirror }. at = the point of the thing that is held, n = the way the palm looks (for grips with the finger ends: the way the leading finger presses), f = the way the hand points, from the wrist to the knuckles, all in the frame of the thing's own model and for the RIGHT hand; the left hand takes the mirror image across the plane mirror (0 = x, 1 = y, 2 = z) */
  let cards = 0;
  GRIP.put = function (name, C) {
    C.name = name;
    C.id = ++cards;
    C.P = solids(C.solid);
    C.Pm = solids(flipSolids(C.solid, C.mirror ?? 0));
    this.card[name] = C;
    return C;
  };
  GRIP.thing = function (name) {
    if (name && name.P) return name;
    return this.card[name] || this.card[this.alias[name]] || (typeof name === 'string' && name.includes(':') ? this.make(name) : null);
  };
  /* bars, wheels, balls and round things of any size without a card of their own (metres): 'rod:0.021' along y, the thumb towards +y; 'wheel:0.18,0.012' in the plane z, radius and half thickness of its rim, held at its right (-x);
     'ball:0.036'; 'tube:0.033' held with the finger ends, along y */
  GRIP.make = function (name) {
    const [k, v] = name.split(':'),
      [a, b] = v.split(',').map(Number),
      side = { n: [1, 0, 0], f: [0, 0, 1] };
    if (!(a > 0)) return null;
    if (k === 'rod')
      return this.put(name, {
        shape: 'bar',
        size: [2 * a, 1],
        kg: 0,
        spin: 1,
        solid: [{ rod: [0, -0.5, 0, 0, 0.5, 0], r: a }],
        hold: [Object.assign({ type: 'bar', at: [0, 0, 0] }, side)],
      });
    if (k === 'wheel')
      return this.put(name, {
        shape: 'wheel',
        size: [2 * a, 2 * a, 2 * b],
        kg: 0,
        solid: [{ ring: [0, 0, 0, 0, 0, 1], R: a, r: b }],
        hold: [Object.assign({ type: 'bar', at: [-a, 0, 0], tilt: 14 }, side)],
      });
    if (k === 'ball')
      return this.put(name, {
        shape: 'ball',
        size: [2 * a],
        kg: 0.1,
        solid: [{ ball: [0, 0, 0], r: a }],
        hold: [Object.assign({ type: 'sphere', at: [0, 0, 0] }, side)],
      });
    if (k === 'tube')
      return this.put(name, {
        shape: 'rod',
        size: [2 * a, 0.24],
        kg: 0.3,
        solid: [{ rod: [0, -0.12, 0, 0, 0.12, 0], r: a }],
        hold: [Object.assign({ type: 'cylinder', at: [0, 0, 0] }, side)],
      });
    return null;
  };
  GRIP.sizeStep = 40;
  /* one way to hold a card. i = its number, or 'far': the first one, turned half round the way it is pressed, about the middle of the thing. So whoever stands opposite takes it by its other end */
  const holdOf_ = (C, i) => {
    if (i !== 'far') return C.hold[i];
    if (C.farHold !== undefined) return C.farHold;
    const h = C.hold[0],
      n = norm3(h.n || [1, 0, 0]),
      m = C.mid || [0, 0, 0],
      turn = v => {
        const d = 2 * dot3(v, n);
        return [n[0] * d - v[0], n[1] * d - v[1], n[2] * d - v[2]];
      },
      a = turn((h.at || [0, 0, 0]).map((v, e) => v - m[e]));
    return (C.farHold = Object.assign({}, h, { at: a.map((v, e) => v + m[e]), f: turn(h.f || [0, 0, 1]) }, C.far));
  };
  GRIP.fit = function (sk, l, thing, i = 0, size = RS, key) {
    const C = this.thing(thing);
    if (!C || !holdOf_(C, i)) return null;
    const K = key || (sk ? sk.k : 'm'),
      k = Math.round((C.grows ? 1 : size) * this.sizeStep) / this.sizeStep,
      id = K + (l ? 'L' : 'R') + C.name + '/' + i + '/' + k,
      old = this.kept.get(id);
    if (old) return old;
    const H = this.hand(K);
    if (!H) return null;
    const h = holdOf_(C, i),
      S = solve(H, C, h, k, l),
      J = judge(H, S);
    const F = {
      thing: C,
      i,
      l,
      k,
      key: K,
      type: h.type,
      off: [0, 0, 0, 0, 0, 0, 1],
      fin: turns(H, S.U, l),
      wide: null,
      U: S.U,
      X: S.X,
      XT: S.XT,
      gap: J.gap,
      deep: J.deep,
      touch: J.touch,
    };
    /* the thing in the hand: for the right hand everything is seen in the mirror once more */
    const m = S.X.m,
      a = C.mirror ?? 0,
      R = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) R.push(m[c * 3 + r] * (c === a ? -1 : 1) * (r === 2 ? -1 : 1));
    F.off[0] = S.X.o[0];
    F.off[1] = S.X.o[1];
    F.off[2] = l ? S.X.o[2] : -S.X.o[2];
    if (l) {
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) R[r * 3 + c] = m[c * 3 + r];
    }
    const q = [0, 0, 0, 1];
    qFromM(q, 0, R);
    for (let e = 0; e < 4; e++) F.off[3 + e] = q[e];
    F.wide = turns(H, widen(S), l);
    this.kept.set(id, F);
    return F;
  };
  /* the open hand before the touch: the same shape, every joint a third further open */
  function widen(S) {
    return S.U.map((u, f) =>
      f
        ? [u[0] * 0.55 - 6 * DEG, u[1] * 1.2, u[2] * 0.62, u[3] * 0.55, 0]
        : [u[0] * 0.72, lerp(u[1], 34 * DEG, 0.55), u[2] * 0.4, u[3] * 0.4, u[4]],
    );
  }

  /* ---------- into a pose ---------- */
  const _q = [0, 0, 0, 1],
    /* no two fingers close at the same moment: with the finger ends thumb and index lead, round a handle it runs from the index to the little finger */ LATE =
      { fine: [0, 0.02, 0.1, 0.17, 0.22], full: [0.2, 0, 0.05, 0.1, 0.16] };
  /* whose hand it is: 'hero' for the close-up body, else the skeleton's name */
  const keyOf = c => {
    const T = c && c.o && HUM.by && HUM.by[c.o.ty];
    return T && T.hero && typeof NEARP !== 'undefined' && NEARP.on ? 'hero' : SK ? SK.k : 'm';
  };
  GRIP.keyOf = keyOf;
  /* fifteen turns A into the pose of the person who is being solved, w = how much of them, by finger */
  function write(c, l, A, w) {
    if (NBn !== NB) return;
    const first = l ? 25 : 40;
    for (let i = 0; i < 15; i++) {
      const b = (first + i) * 4,
        k = typeof w === 'number' ? w : w[(i / 3) | 0];
      if (k > 0) qnl(c.q, b, c.q, b, A, i * 4, k);
    }
  }
  const refresh = (c, l) => {
    if (NBn === NB) for (let b = l ? 25 : 40, e = b + 15; b < e; b++) fkBone(b, c.q);
  };
  /* the open hand before the touch, k = 0..1 */
  GRIP.open = function (c, l, F, k = 1) {
    if (!F) return;
    write(c, l, F.wide, smooth(0, 1, k));
    refresh(c, l);
    if (typeof TOUCH !== 'undefined' && TOUCH.hold) TOUCH.hold(c, l, null);
  };
  /* the hand closes round the thing: k = 0 whatever the pose was, about .45 = open round it, 1 = every pad on it. As a mere weight (1 all the time) it is the finished grip */
  GRIP.close = function (c, l, F, k = 1) {
    if (!F || k <= 0) return;
    if (k < 1) {
      const L =
          LATE[
            F.type === 'paper' || F.type === 'lateral' || F.type === 'pinch' || F.type === 'tripod' || F.type === 'precision'
              ? 'fine'
              : 'full'
          ],
        W = [0, 1, 2, 3, 4].map(f => smooth(0.34 + L[f], 0.78 + L[f], k));
      write(c, l, F.wide, smooth(0, 0.5, k));
      write(c, l, F.fin, W);
    } else write(c, l, F.fin, 1);
    refresh(c, l);
    if (typeof TOUCH !== 'undefined' && TOUCH.hold)
      TOUCH.hold(c, l, k > 0.5 ? F.thing : null, F.at || (F.at = F.off.map((v, i) => (i < 3 ? v * F.k : v))));
  };
  /* where the thing's own model stands in the world when that hand holds it: [x, y, z, qx, qy, qz, qw], from the solved hand joint */
  GRIP.place = function (l, F, o = new Array(7)) {
    const h = l ? 9 : 13,
      s = RS;
    qv(o, 0, WQ, h * 4, F.off[0] * s, F.off[1] * s, F.off[2] * s);
    for (let i = 0; i < 3; i++) o[i] += WP[h * 3 + i];
    qm(o, 3, WQ, h * 4, F.off, 3);
    return o;
  };
  /* the other way round: how the hand must stand so that the thing stands at p (world), turned by q. For ARM.put: { P, at, q } = the held point in the world, the same point in the hand's frame, the turn of the hand */
  GRIP.want = function (l, F, p, q) {
    const a = holdOf_(F.thing, F.i).at || [0, 0, 0],
      m = l ? (F.thing.mirror ?? 0) : -1,
      g = a.map((v, i) => (i === m ? -v : v)),
      k = F.thing.grows ? RS : 1,
      P = [0, 0, 0],
      at = [0, 0, 0],
      Q = [0, 0, 0, 1];
    qv(P, 0, q, 0, g[0] * k, g[1] * k, g[2] * k);
    for (let i = 0; i < 3; i++) P[i] += p[i];
    /* the same point seen from the hand, in metres of the skeleton at size 1 */ const e = 1 / F.k;
    qv(at, 0, F.off, 3, g[0] * e, g[1] * e, g[2] * e);
    for (let i = 0; i < 3; i++) at[i] += F.off[i];
    qm(Q, 0, q, 0, [-F.off[3], -F.off[4], -F.off[5], F.off[6]], 0);
    return { P, at, q: Q };
  };
  /* the usual call, while a person is being solved (in a pose's `post`, a hold's `p`): closes the hand round the thing and notes that it is there. Returns the grip; F.at_ = where the thing stands now (GRIP.place).
     Things that hang from the joints 22 and 23 (13b) and things of the films (CINE.prop) take their place and turn from it by themselves */
  GRIP.held = [null, null];
  GRIP.hold = function (c, l, name, i = 0, k = 1) {
    const C = this.thing(name);
    if (!C || !this.on) return null;
    const F = this.fit(SK, l, C, i, RS, keyOf(c));
    if (!F) return null;
    this.close(c, l, F, k);
    this.held[l ? 0 : 1] = k > 0.3 ? F : null;
    return F;
  };
  /* everything in one line: the thing `name` shall stand at p (world), turned by q; the hand goes there (ARM.put where it exists, else the old reach), closes and holds. o.pole = a wish for the elbow, seen by the person; other wishes go on to ARM.put. o.grip = how far the fingers are closed (as k in GRIP.hold), when that is not the weight of the arm.
     Returns { F, miss }: miss = metres that were missing */
  GRIP.bring = function (c, l, name, i, p, q, k = 1, o = {}) {
    const C = this.thing(name),
      F = C && this.fit(SK, l, C, i, RS, keyOf(c));
    if (!F || k < 0.01) return null;
    const T = this.want(l, F, p, q),
      h = l ? 9 : 13;
    let miss = 0;
    if (typeof ARM !== 'undefined' && ARM.put && !o.plain) {
      const r = ARM.put(c, l, Object.assign({ pole: o.pole }, o, T), k);
      miss = (r && r.miss) || 0;
    } else {
      const v = [0, 0, 0],
        e = o.pole || [l ? 0.7 : -0.7, -1, -0.15];
      qv(v, 0, T.q, 0, T.at[0] * RS, T.at[1] * RS, T.at[2] * RS);
      reach(c, l ? 'L' : 'R', T.P[0] - v[0], T.P[1] - v[1], T.P[2] - v[2], e[0], e[1], e[2], k, true);
      qnl(WQ, h * 4, WQ, h * 4, T.q, 0, k);
      miss = Math.hypot(WP[h * 3] + v[0] - T.P[0], WP[h * 3 + 1] + v[1] - T.P[1], WP[h * 3 + 2] + v[2] - T.P[2]);
    }
    this.hold(c, l, C, i, o.grip ?? k);
    return { F, miss };
  };

  /* the thumb alone, while the other fingers hold: its pad on the point at = [x, y] of the face the thing shows (towards +z of its model), or lift metres over it; k = how much.
     A number instead of a point: 0 = where the thumb rests, 1 = as far over the glass as it goes easily, in an arc between them (card.tap). Points are worked out once on a net of 12 mm and mixed between.
     Returns how far the pad stays from the point (metres): not every corner of a telephone can be reached */
  const NET = 0.012;
  function tapAt(H, F, u, v, up) {
    const M = F.taps || (F.taps = new Map()),
      id = u + ',' + v + (up ? 'u' : ''),
      old = M.get(id);
    if (old) return old;
    const b = F.thing.P[0],
      /* the solver sees the thing of a right hand in the mirror */ x = u * NET * (F.l || (F.thing.mirror ?? 0) !== 0 ? 1 : -1),
      z = b[0] === BOX || b[0] === SHEET ? b[3] + b[6] : 0,
      look = norm3(back(F.XT.m, [0, 0, 1])),
      o = F.XT.o.map((q, i) => q + (up ? (look[i] * NET) / F.k : 0)),
      to = back(F.XT.m, [x / F.k, (v * NET) / F.k, z / F.k]).map((q, i) => q + o[i]),
      Y = [];
    for (const q of [1, 2, 3]) Y.push(...boneSolids(H, q, F.U[q]));
    const w = closeThumb(H, { P: F.XT.P, m: F.XT.m, o, k: F.k }, { like: F.U[0], to, look, reach: 0.004, Y, flat: 0.16, tip: 0.35 }),
      s = skinAt(H, 0, 2, 0.5, 0),
      p = onBone(bones(H, 0, w, _B), 2, s[0], s[1], s[2]),
      U = F.U.slice();
    U[0] = w;
    const T = { q: turns(H, U, F.l).slice(0, 12), miss: Math.max(0, Math.hypot(p[0] - to[0], p[1] - to[1], p[2] - to[2]) * F.k - 0.004) };
    M.set(id, T);
    return T;
  }
  const _t1 = new Float64Array(12),
    _t2 = new Float64Array(12);
  GRIP.thumb = function (c, l, F, at, lift = 0, k = 1) {
    if (!F || NBn !== NB || k <= 0) return 0;
    if (typeof at === 'number') {
      const [A, B] = F.thing.tap || [
          [0.024, -0.02, 0.003],
          [0, 0.01, 0],
        ],
        t = sat(at),
        m = l && (F.thing.mirror ?? 0) === 0 ? -1 : 1;
      lift = lerp(A[2], B[2], t) + 0.007 * Math.sin(PI * t);
      at = [lerp(A[0], B[0], t) * m, lerp(A[1], B[1], t)];
    }
    const H = this.hand(F.key),
      u = at[0] / NET,
      v = at[1] / NET,
      u0 = Math.floor(u),
      v0 = Math.floor(v),
      s = u - u0,
      t = v - v0;
    let miss = 0;
    const plane = (up, o) => {
      o.fill(0);
      for (const [a, b, w] of [
        [u0, v0, (1 - s) * (1 - t)],
        [u0 + 1, v0, s * (1 - t)],
        [u0, v0 + 1, (1 - s) * t],
        [u0 + 1, v0 + 1, s * t],
      ]) {
        if (w < 1e-3) continue;
        const T = tapAt(H, F, a, b, up);
        if (!up) miss += T.miss * w;
        for (let i = 0; i < 3; i++) {
          const j = i * 4,
            g = o[j] * T.q[j] + o[j + 1] * T.q[j + 1] + o[j + 2] * T.q[j + 2] + o[j + 3] * T.q[j + 3] < 0 ? -w : w;
          for (let e = 0; e < 4; e++) o[j + e] += T.q[j + e] * g;
        }
      }
      return o;
    };
    const A = plane(false, _t1),
      h = clamp(lift / NET, 0, 1),
      B = h > 0 ? plane(true, _t2) : null,
      f = l ? 25 : 40;
    for (let i = 0; i < 3; i++) {
      qnl(_q, 0, A, i * 4, B || A, i * 4, h);
      qnl(c.q, (f + i) * 4, c.q, (f + i) * 4, _q, 0, k);
      fkBone(f + i, c.q);
    }
    return miss;
  };

  /* ---------- hands that hold nothing ---------- */
  /* rest: hanging or lying loose. flat: laid on something. fist, point, open (a wave, a stop), cup (water, something small received), pray: straight and together */
  const SHAPE = {
    rest: [
      [33, 25, 22, 17],
      [16, 1, 18, 12],
      [23, 0, 24, 16],
      [25, 0, 29, 19],
      [25, -2, 30, 20],
    ],
    soft: [
      [30, 28, 14, 12],
      [8, 3, 12, 8],
      [13, 1, 17, 11],
      [15, -2, 21, 13],
      [16, -6, 22, 14],
    ],
    flat: [
      [14, 40, 6, 6],
      [2, 5, 4, 2],
      [3, 1, 5, 3],
      [3, -3, 5, 3],
      [2, -9, 5, 3],
    ],
    open: [
      [12, 44, 4, 2],
      [-4, 9, 6, 3],
      [-3, 2, 7, 4],
      [-3, -6, 8, 5],
      [-4, -16, 8, 5],
    ],
    pray: [
      [36, 24, 4, 4],
      [3, 0, 4, 2],
      [2, 0, 4, 2],
      [2, 1, 4, 2],
      [3, 3, 4, 2],
    ],
    cup: [
      [40, 20, 10, 12],
      [24, -2, 22, 13],
      [28, 0, 24, 15],
      [30, 2, 26, 16],
      [30, 6, 28, 17],
    ],
    point: [
      [70, -10, 34, 46],
      [4, 0, 6, 3],
      [74, 0, 82, 50],
      [78, 0, 84, 52],
      [78, 0, 80, 50],
    ],
    fist: [
      [78, -14, 30, 44],
      [78, 0, 92, 60],
      [82, 0, 94, 62],
      [84, 0, 94, 62],
      [84, 0, 90, 58],
    ],
  };
  GRIP.shapes = {};
  GRIP.shape = function (name, l, key) {
    const id = key + (l ? 'L' : 'R') + name,
      old = this.shapes[id];
    if (old) return old;
    const H = this.hand(key),
      S = SHAPE[name];
    if (!H || !S) return null;
    const U = S.map(u => [u[0] * DEG, u[1] * DEG, u[2] * DEG, u[3] * DEG, 0]);
    if (name === 'fist' || name === 'point') {
      /* the finger ends lie on the palm, not in it, and the thumb over the fingers */ for (let f = name === 'fist' ? 1 : 2; f < 5; f++) {
        U[f][0] -= 12 * DEG;
        outside(H, f, U[f], 2, 40 * DEG, null, true, null);
        until(H, f, U[f], 0, LF[f][0].bend[1], null, true, null);
      }
      for (let n = 0; n < 5 && apart(H, U) > 0.0004; n++);
      const Y = [];
      for (const q of [1, 2, 3]) Y.push(...boneSolids(H, q, U[q]));
      U[0] = closeThumb(H, null, { like: U[0], Y: name === 'fist' ? Y : Y.slice(3), on: true, flat: 0.25 });
    }
    return (this.shapes[id] = turns(H, U, l));
  };
  /* write one of them, k = how much */
  GRIP.pose = function (c, l, name, k = 1) {
    if (NBn !== NB || k <= 0) return;
    const A = this.shape(name, l, keyOf(c));
    if (!A) return;
    write(c, l, A, k);
    refresh(c, l);
  };

  /* ---------- what the joints of a hand do, and keeping them within their range ---------- */
  const OVER = (v, a, b) => (v < a ? v - a : v > b ? v - b : 0);
  /* the angles of the five fingers of a pose, and by how much any joint is beyond its range: { U, over: degrees, where } */
  GRIP.read = function (c, l) {
    const H = this.hand(keyOf(c)),
      U = angles(H, c.q, l ? 25 : 40, l);
    let over = 0,
      where = '';
    const note = (v, f, n) => {
      const d = Math.abs(v) / DEG;
      if (d > over) {
        over = d;
        where = NAME[f] + ' ' + n;
      }
    };
    U.forEach((u, f) => {
      const J = LF[f];
      note(OVER(u[0], ...J[0].bend), f, 'root bend');
      if (f) {
        const r = sideRoom(f, u[0]);
        note(OVER(u[1], -r, r), f, 'root side');
      } else note(OVER(u[1], ...J[0].side), f, 'root side');
      note(OVER(u[4], ...J[0].roll), f, 'root roll');
      note(OVER(u[2], ...J[1].bend), f, 'middle');
      note(OVER(u[3], ...J[2].bend), f, 'end');
      note(Math.max(0, u.off[0] - 3 * DEG), f, 'middle askew');
      note(Math.max(0, u.off[1] - 3 * DEG), f, 'end askew');
    });
    return { U, over, where };
  };
  /* every joint back into its range. True when something had to be moved */
  GRIP.tidy = function (c, l) {
    if (NBn !== NB) return false;
    const R = this.read(c, l);
    if (R.over < 0.5) return false;
    const H = this.hand(keyOf(c)),
      A = turns(
        H,
        R.U.map((u, f) => {
          const J = LF[f],
            b = clamp(u[0], ...J[0].bend),
            r = f ? sideRoom(f, b) : 0;
          return [
            b,
            f ? clamp(u[1], -r, r) : clamp(u[1], ...J[0].side),
            clamp(u[2], ...J[1].bend),
            clamp(u[3], ...J[2].bend),
            clamp(u[4], ...J[0].roll),
          ];
        }),
        l,
      );
    write(c, l, A, 1);
    refresh(c, l);
    return true;
  };
  /* the points of the skin that touch, for the fingers as they stand in the pose now: hand frame, metres at size 1. { thumb: [x, y, z, nx, ny, nz, thick], index ... little, side (of the index finger, towards the thumb), palm: [[x, y, z], ...] }
     thick = from the bone to the skin */
  GRIP.pads = function (l, c) {
    const H = this.hand(c ? keyOf(c) : SK.k),
      U = c && c.q && NBn === NB ? angles(H, c.q, l ? 25 : 40, l) : SHAPE.rest.map(u => u.map(v => v * DEG).concat(0)),
      z = l ? 1 : -1,
      o = {},
      at = (f, j, al, th) => {
        const B = bones(H, f, U[f], _B),
          s = skinAt(H, f, j, al, th),
          p = onBone(B, j, s[0], s[1], s[2]),
          n = onBone(B, j, s[3], s[4], s[5], 0);
        return [p[0], p[1], p[2] * z, n[0], n[1], n[2] * z, Math.hypot(s[1], s[2])];
      };
    NAME.forEach((n, f) => (o[n] = at(f, 2, 0.46, 0)));
    o.side = at(1, 1, 0.6, -1.3);
    o.palm = H.pts.map(p => [p[0], p[1], p[2] * z]);
    return o;
  };

  /* ---------- the thing stands where the hand holds it ---------- */
  /* the joints 22 (right hand) and 23 (left hand) that street things hang from were kept upright; when a hand really holds something they take its place and turn. Films: the same for CINE.prop */
  const _pl = [new Array(7), new Array(7)];
  HOOK.load.push(() => {
    const root = setRoot,
      rows = rowOut;
    setRoot = function (c) {
      GRIP.held[0] = GRIP.held[1] = null;
      return root(c);
    };
    rowOut = function (B, base, n) {
      rows(B, base, n);
      for (const l of [true, false]) {
        const F = GRIP.held[l ? 0 : 1];
        if (!F || !F.thing.grows) continue;
        const p = GRIP.place(l, F, _pl[l ? 0 : 1]),
          a = base + (l ? 23 : 22) * 12,
          [X, Y, Z, x, y, z, w] = p,
          s = RS;
        B[a] = (1 - 2 * (y * y + z * z)) * s;
        B[a + 1] = 2 * (x * y - z * w) * s;
        B[a + 2] = 2 * (x * z + y * w) * s;
        B[a + 3] = X;
        B[a + 4] = 2 * (x * y + z * w) * s;
        B[a + 5] = (1 - 2 * (x * x + z * z)) * s;
        B[a + 6] = 2 * (y * z - x * w) * s;
        B[a + 7] = Y;
        B[a + 8] = 2 * (x * z - y * w) * s;
        B[a + 9] = 2 * (y * z + x * w) * s;
        B[a + 10] = (1 - 2 * (x * x + y * y)) * s;
        B[a + 11] = Z;
      }
    };
    if (typeof placeProp !== 'function') return;
    const old = placeProp,
      Q = new THREE.Quaternion();
    placeProp = function (a, s, h, c) {
      const F = GRIP.held[s === 'L' ? 0 : 1];
      if (!F || (F.thing !== GRIP.thing('prop:' + h.k) && F.thing !== GRIP.thing(h.k))) return old(a, s, h, c);
      const p = GRIP.place(s === 'L', F, _pl[s === 'L' ? 0 : 1]);
      Q.set(p[3], p[4], p[5], p[6]);
      /* where it is, for a lens that looks at it: a.where('photo') */ const w = [p[0], p[1], p[2]],
        inside = typeof STAGE !== 'undefined' && !!STAGE.F;
      (a.pr || (a.pr = {}))[h.k] = inside ? STAGE.inn(w) : w;
      a.prL = inside;
      CINE.show(h.k, p[0], p[1], p[2], Q);
    };
  });
  GRIP._ = {
    DEG,
    LF,
    sideOf,
    rollOf,
    thumbRoll,
    sideRoom,
    palmAt,
    measure,
    skinOf,
    PALM,
    bones,
    onBone,
    skinAt,
    turns,
    angles,
    dist,
    slope,
    feel,
    until,
    closeFinger,
    closeThumb,
    boneSolids,
    looseAt,
    solve,
    judge,
    _gap,
    _low,
    EASY,
  };
}
