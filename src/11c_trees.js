/* ============================================================
   11c  TREES UP CLOSE: fluted trunks, root flare, real branching, more and smaller leaves.
        Same crown as the far version, so the change of detail is hard to see.
   ============================================================ */
/* push the bark in and out so trunks are never round pipes, then rebuild the normals from the new shape */
function gnarl(g, b, amp, fr, flare = 0, fh = 1) {
  const P = g.p.a,
    N = g.nr.a,
    n3 = (x, y, z) =>
      Math.sin(x * fr + 1.3 * Math.sin(z * fr * 0.7)) * Math.cos(z * fr * 1.1 + y * fr * 0.22) +
      0.5 * Math.sin(x * fr * 2.3 + z * fr * 1.9 + y * fr * 0.5);
  for (let i = b; i < g.v; i++) {
    const x = P[i * 3],
      y = P[i * 3 + 1],
      z = P[i * 3 + 2],
      d = amp * n3(x, y, z) + (flare ? flare * Math.exp(-Math.max(0, y) / fh) * (0.7 + 0.5 * Math.sin(Math.atan2(z, x) * 5 + 1)) : 0);
    P[i * 3] += (N[i * 4] / 127) * d;
    P[i * 3 + 1] += (N[i * 4 + 1] / 127) * d * 0.3;
    P[i * 3 + 2] += (N[i * 4 + 2] / 127) * d;
  }
}
function regrow(g, b, i0) {
  const P = g.p.a,
    N = g.nr.a,
    I = g.ix.a,
    acc = new Map(),
    key = i => Math.round(P[i * 3] * 900) + ',' + Math.round(P[i * 3 + 1] * 900) + ',' + Math.round(P[i * 3 + 2] * 900),
    ks = new Array(g.v - b);
  for (let i = b; i < g.v; i++) {
    const k = key(i);
    ks[i - b] = k;
    if (!acc.has(k)) acc.set(k, [0, 0, 0]);
  }
  for (let t = i0; t < g.ix.n; t += 3) {
    const a = I[t],
      q = I[t + 1],
      c = I[t + 2],
      ux = P[q * 3] - P[a * 3],
      uy = P[q * 3 + 1] - P[a * 3 + 1],
      uz = P[q * 3 + 2] - P[a * 3 + 2],
      vx = P[c * 3] - P[a * 3],
      vy = P[c * 3 + 1] - P[a * 3 + 1],
      vz = P[c * 3 + 2] - P[a * 3 + 2],
      n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    for (const i of [a, q, c]) {
      const s = acc.get(ks[i - b]);
      s[0] += n[0];
      s[1] += n[1];
      s[2] += n[2];
    }
  }
  for (let i = b; i < g.v; i++) {
    const s = acc.get(ks[i - b]),
      l = Math.hypot(...s) || 1;
    N[i * 4] = (s[0] / l) * 127;
    N[i * 4 + 1] = (s[1] / l) * 127;
    N[i * 4 + 2] = (s[2] / l) * 127;
  }
}
const curveP = (P, n) => {
  const v = new THREE.CatmullRomCurve3(P.map(p => new V3(...p)));
  return v.getPoints(n).map(p => [p.x, p.y, p.z]);
};
function treeNear(t, L, R, canopy) {
  const g = new GB(24000),
    b0 = g.v,
    i0 = g.ix.n;
  /* grow a limb, then let it fork until the twigs are thin */
  const limb = (p, az, el, len, r, dep, seg) => {
    const N = dep > 1 ? 6 : 4,
      Q = [p];
    let x = p[0],
      y = p[1],
      z = p[2],
      a = az,
      e = el;
    for (let k = 0; k < N; k++) {
      a += R.r(-0.22, 0.22);
      e += R.r(-0.12, 0.16);
      const s = len / N;
      x += Math.cos(e) * Math.cos(a) * s;
      y += Math.sin(e) * s;
      z += Math.cos(e) * Math.sin(a) * s;
      Q.push([x, y, z]);
    }
    g.tube(Q, r, seg, r * 0.52);
    if (dep < 1) return;
    const n = 2 + (R.b(0.45) ? 1 : 0);
    for (let i = 0; i < n; i++)
      limb(
        [x, y, z],
        a + (i - (n - 1) / 2) * R.r(0.6, 0.95) + R.r(-0.2, 0.2),
        clamp(e + R.r(-0.35, 0.28), 0.05, 1.3),
        len * R.r(0.58, 0.78),
        r * 0.55,
        dep - 1,
        Math.max(4, seg - 3),
      );
    if (dep > 1 && R.b(0.7)) {
      const m = Q[3];
      limb(m, a + (R.b(0.5) ? 1 : -1) * R.r(0.7, 1.2), e + 0.15, len * 0.55, r * 0.42, dep - 2, 5);
    }
  };
  if (t === 0 || t === 4) {
    const k = t === 0 ? 1 : 0.8,
      h = 2.9 * k,
      bk = () => g.mat(K.bark, 0xe2d3c0, 0.8);
    bk();
    g.tube(
      curveP(
        [
          [0, -0.15, 0],
          [0.05, 0.8, 0.02],
          [0.08, 1.7, 0.04],
          [0, h + 0.1, 0],
        ],
        12,
      ),
      0.3 * k,
      16,
      0.235 * k,
    );
    gnarl(g, b0, 0.022, 9, 0.16 * k, 0.42);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU + R();
      limb([Math.cos(a) * 0.05, h - 0.15, Math.sin(a) * 0.05], a, R.r(0.62, 0.98), R.r(2.0, 2.7) * k, 0.155 * k, 2, 9);
    }
    regrow(g, b0, i0);
    canopy(h + 3.4 * k, 4.8 * k, 2.2 * k, t === 0 ? 300 : 230, 0.62 * k);
  } else if (t === 1) {
    /* banyan: dozens of roots fused round a hollow core, buttresses at the foot, prop roots dropping from the limbs */
    g.mat(K.bark, 0xf2e6d6, 0.8);
    g.tube(
      curveP(
        [
          [0, -0.2, 0],
          [0.04, 1.4, 0.03],
          [-0.03, 3.0, 0.02],
          [0, 4.4, 0],
        ],
        10,
      ),
      0.72,
      18,
      0.42,
    );
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * TAU + R.r(-0.1, 0.1),
        r = R.r(0.62, 0.82),
        tw = R.r(-0.55, 0.55),
        f = R.r(1.3, 2.1),
        top = R.r(2.8, 4.6);
      g.tube(
        curveP(
          [
            [Math.cos(a) * r * f, -0.12, Math.sin(a) * r * f],
            [Math.cos(a + tw * 0.2) * r * 1.16, 0.45, Math.sin(a + tw * 0.2) * r * 1.16],
            [Math.cos(a + tw * 0.5) * r, 1.4, Math.sin(a + tw * 0.5) * r],
            [Math.cos(a + tw * 0.8) * r * 0.86, 2.4, Math.sin(a + tw * 0.8) * r * 0.86],
            [Math.cos(a + tw) * r * 0.62, top, Math.sin(a + tw) * r * 0.62],
          ],
          9,
        ),
        R.r(0.09, 0.19),
        7,
        R.r(0.05, 0.1),
      );
    }
    gnarl(g, b0, 0.035, 6.5);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + R.r(-0.15, 0.15);
      limb([Math.cos(a) * 0.35, 3.6 + R.r(-0.4, 0.5), Math.sin(a) * 0.35], a, R.r(0.42, 0.8), R.r(2.7, 3.7), R.r(0.2, 0.27), 2, 9);
    }
    for (let i = 0; i < 17; i++) {
      const [x, z] = rootSpot(R),
        w = R.r(0.035, 0.125),
        s = () => R.r(-0.14, 0.14);
      g.tube(
        curveP(
          [
            [x + s() * 2, -0.12, z + s() * 2],
            [x + s(), 0.5, z + s()],
            [x + s(), 2.2, z + s()],
            [x + s(), 4.2, z + s()],
            [x + s(), 6.7, z + s()],
          ],
          9,
        ),
        w * 1.35,
        7,
        w * 0.55,
      );
      if (w > 0.07)
        for (let q = 0; q < 3; q++) {
          const b = R() * TAU,
            u = R.r(0.6, 1.9);
          g.tube(
            curveP(
              [
                [x + Math.cos(b) * 0.3, -0.1, z + Math.sin(b) * 0.3],
                [x + Math.cos(b) * 0.16, u * 0.5, z + Math.sin(b) * 0.16],
                [x + Math.cos(b) * 0.03, u, z + Math.sin(b) * 0.03],
              ],
              4,
            ),
            w * 0.42,
            5,
            w * 0.3,
          );
        }
    }
    regrow(g, b0, i0);
    /* hair-thin hanging roots: grey-brown strands in loose bunches, never quite straight, ends frayed */ for (let i = 0; i < 26; i++) {
      const a = R() * TAU,
        r = R.r(0.9, 5.4),
        X = Math.cos(a) * r,
        Z = Math.sin(a) * r,
        Y = R.r(5.4, 7.2),
        H = Z > 0.7 ? R.r(0.8, 1.7) : R.r(1.2, 4.2),
        n = R.i(3, 5);
      for (let q = 0; q < n; q++) {
        const x = X + R.r(-0.16, 0.16),
          z = Z + R.r(-0.16, 0.16),
          l = H * R.r(0.55, 1),
          w = () => R.r(-0.045, 0.045),
          k = R.r(0.62, 0.95),
          P = [[x, Y, z]];
        for (let e = 1; e <= 4; e++) P.push([lerp(x, X, e * 0.16) + w() * e * 0.5, Y - (l * e) / 4, lerp(z, Z, e * 0.16) + w() * e * 0.5]);
        g.mat(K.bark, [k, k * 0.9, k * 0.78], 0.85);
        g.tube(P, R.r(0.007, 0.013), 3, 0.003);
      }
    }
    canopy(8.2, 6.9, 2.6, 420, 0.74, true);
  } else if (t === 2) {
    const bend = 1.3,
      h = 8.6,
      pt = [];
    for (let i = 0; i <= 26; i++) {
      const k = i / 26;
      pt.push([bend * k * k, h * k - 0.1 * (1 - k), 0.25 * Math.sin(k * 3)]);
    }
    g.mat(K.palm, 0xe8dccb, 0.8);
    g.tube(pt, 0.205, 16, 0.112);
    {
      const P = g.p.a,
        N = g.nr.a;
      for (let i = b0; i < g.v; i++) {
        const y = P[i * 3 + 1],
          d =
            0.009 * Math.sin(y * 34) +
            0.1 * Math.exp(-Math.max(0, y) / 0.28) * (0.8 + 0.3 * Math.sin(Math.atan2(P[i * 3 + 2], P[i * 3]) * 9));
        P[i * 3] += (N[i * 4] / 127) * d;
        P[i * 3 + 2] += (N[i * 4 + 2] / 127) * d;
      }
    }
    regrow(g, b0, i0);
    const top = pt[26];
    g.mat(K.bark, 0xc9a06a, 0.85);
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4;
      g.tube(
        [
          [top[0] + Math.cos(a) * 0.1, top[1] - 0.35 + i * 0.02, top[2] + Math.sin(a) * 0.1],
          [top[0] + Math.cos(a) * 0.22, top[1] + 0.02 + i * 0.015, top[2] + Math.sin(a) * 0.22],
          [top[0] + Math.cos(a) * 0.55, top[1] + 0.3, top[2] + Math.sin(a) * 0.55],
        ],
        0.055,
        5,
        0.03,
      );
    }
    for (let i = 0; i < 11; i++) {
      const a = i * 1.9,
        r = 0.2 + 0.07 * (i % 3);
      const k = 0.8 + 0.06 * (i % 5);
      g.mat(i % 3 ? K.leather : K.veg, i % 3 ? [0.24 * k, 0.33 * k, 0.08 * k] : 0xffffff, 0.5);
      g.ball(
        top[0] + Math.cos(a) * r,
        top[1] - 0.3 - 0.07 * (i % 2),
        top[2] + Math.sin(a) * r,
        0.118,
        0.15,
        10,
        6,
        i % 3 ? null : VEG.husk,
        -0.96,
        i,
      );
    }
    L.p.length = L.n.length = L.u.length = L.s.length = L.ix.length = 0;
    L.v = 0;
    for (let i = 0; i < 27; i++) {
      const a = i * 2.39996,
        lv = i / 27,
        el = lerp(-0.62, 1.15, lv) + R.r(-0.1, 0.1),
        len = R.r(2.7, 3.5),
        n = 8,
        P = [];
      let y = top[1] + 0.1,
        r = 0.06,
        e = el;
      P.push([r, y]);
      for (let k = 0; k < n; k++) {
        r += (Math.cos(e) * len) / n;
        y += (Math.sin(e) * len) / n;
        e -= R.r(0.16, 0.27) * (e > -1.3 ? 1 : 0.2);
        P.push([r, y]);
      }
      const ca = Math.cos(a),
        sa = Math.sin(a),
        W = 0.62;
      for (let k = 0; k < n; k++)
        for (const s of [-1, 1]) {
          const [r0, y0] = P[k],
            [r1, y1] = P[k + 1],
            dr = -0.2 - 0.1 * Math.sin(k * 1.7 + i),
            q = [
              [top[0] + ca * r0, y0, top[2] + sa * r0],
              [top[0] + ca * r1, y1, top[2] + sa * r1],
              [top[0] + ca * r1 - sa * W * s, y1 + dr, top[2] + sa * r1 + ca * W * s],
              [top[0] + ca * r0 - sa * W * s, y0 + dr, top[2] + sa * r0 + ca * W * s],
            ],
            N = [ca * 0.15 - sa * s * 0.35, 0.9, sa * 0.15 + ca * s * 0.35],
            u0 = 0.005 + (0.49 * k) / n,
            u1 = 0.005 + (0.49 * (k + 1)) / n,
            v0 = 0.75,
            v1 = 0.75 + s * 0.175,
            w = (k / n) * 2;
          L.quad(
            q,
            [N, N, N, N],
            [
              [u0, v0],
              [u1, v0],
              [u1, v1],
              [u0, v1],
            ],
            [w, w + 0.25, w + 0.6, w + 0.3],
          );
        }
    }
  }
  return [g.geo(), L.geo()];
}
