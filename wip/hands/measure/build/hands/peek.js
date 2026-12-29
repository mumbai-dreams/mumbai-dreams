/* peek.js: the pose that has just been measured as a plain picture, without a graphics card: the real body and things, no textures.
   peek(meter, HQ, body name, 'x.png', { views: ['front', 'side', 'handR'], w: 460, h: 460 }): the views stand side by side. Skin is brown, clothes grey, things orange, what is under the skin of something else red */
const fs = require('fs'), zlib = require('zlib'), { turn, back, sub, unit, cross, dot } = require('./shapes.js');
function png(file, w, h, px) {
  const raw = Buffer.alloc((w * 3 + 1) * h); for (let y = 0; y < h; y++) px.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3);
  const T = new Int32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; }), crc = b => { let c = -1; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(d.length + 12); o.writeUInt32BE(d.length, 0); b.copy(o, 4); o.writeUInt32BE(crc(b), d.length + 8); return o; }, hd = Buffer.alloc(13);
  hd.writeUInt32BE(w, 0); hd.writeUInt32BE(h, 4); hd[8] = 8; hd[9] = 2;
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hd), chunk('IDAT', zlib.deflateSync(raw, { level: 5 })), chunk('IEND', Buffer.alloc(0))]));
}
/* triangles of a person and of what he holds, in the world: [points, colours] */
function solids(meter, HQ, name) {
  const body = meter.body(name), L = [], P = HQ.P, Q = HQ.Q, s = HQ.s, ib = body.sk.ib, o = [0, 0, 0];
  for (const n of HQ.parts(name)) {
    const m = meter.M.part(n); if (!m) continue;
    const W = new Float64Array(m.v * 3), C = new Uint8Array(m.v), fat = body.fat;
    for (let i = 0; i < m.v; i++) {
      let x = m.p[i * 3], y = m.p[i * 3 + 1], z = m.p[i * 3 + 2]; if (fat) { const g = ((0.064 * m.n[i * 4 + 3]) / 127) * Math.max(-0.1, fat) / 127; x += m.n[i * 4] * g; y += m.n[i * 4 + 1] * g; z += m.n[i * 4 + 2] * g; }
      let sum = 0; for (let e = 0; e < 4; e++) sum += m.w[i * 4 + e];
      let main = 0; for (let e = 0; e < 4; e++) { const w = m.w[i * 4 + e] / sum; if (m.w[i * 4 + e] > m.w[i * 4 + main]) main = e; if (w < 0.004) continue; const j = m.j[i * 4 + e], b = j * 12; turn(Q, j * 4, (ib[b] * x + ib[b + 1] * y + ib[b + 2] * z + ib[b + 3]) * s, (ib[b + 4] * x + ib[b + 5] * y + ib[b + 6] * z + ib[b + 7]) * s, (ib[b + 8] * x + ib[b + 9] * y + ib[b + 10] * z + ib[b + 11]) * s, o); W[i * 3] += w * (o[0] + P[j * 3]); W[i * 3 + 1] += w * (o[1] + P[j * 3 + 1]); W[i * 3 + 2] += w * (o[2] + P[j * 3 + 2]); }
      const j = m.j[i * 4 + main], k = m.k[i]; C[i] = k > 511 && k < 768 ? 3 : (k > 255 && k < 512) || k === 768 ? 1 : j === 9 || j === 13 || j > 24 ? 1 : j === 8 || j === 12 ? 4 : j > 13 ? 2 : 0;
    }
    L.push({ W, t: m.t, C });
  }
  for (const h of HQ.held) { const T = meter.thing(h.n); if (!T) continue; const m = h.m, W = new Float64Array(T.n * 9), t = new Uint32Array(T.n * 3); for (let i = 0; i < T.n * 3; i++) { const x = T.T[i * 3], y = T.T[i * 3 + 1], z = T.T[i * 3 + 2]; for (let a = 0; a < 3; a++) W[i * 3 + a] = m[a] * x + m[4 + a] * y + m[8 + a] * z + m[12 + a]; t[i] = i; } L.push({ W, t, C: null, two: 1 }); }
  return L;
}
const COL = [[150, 156, 168], [166, 108, 74], [70, 74, 92], [40, 34, 32], [160, 104, 72]], THING = [226, 138, 40];
function peek(meter, HQ, name, file, o = {}) {
  const w = o.w || 460, h = o.h || 460, V = o.views || ['front', 'side', 'handR'], S = solids(meter, HQ, name), P = HQ.P, s = HQ.s, px = Buffer.alloc(w * V.length * h * 3), R = HQ.root;
  const yaw = 2 * Math.atan2(R[4], R[6]), fr = [Math.sin(yaw), 0, Math.cos(yaw)], lf = [fr[2], 0, -fr[0]], J = i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], add = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  V.forEach((v, n) => {
    const chest = add(J(2), [0, 1, 0], 0.12 * s), l = /L$/.test(v), hand = J(l ? 31 : 46);
    let at = chest, eye, fov = 26;
    if (v === 'front') eye = add(add(chest, fr, 3.6), [0, 1, 0], 0.1); else if (v === 'side') eye = add(add(chest, lf, -3.6), fr, 0.6); else if (v === 'left') eye = add(add(chest, lf, 3.6), fr, 0.6); else if (v === 'back') eye = add(chest, fr, -3.6); else if (v === 'top') eye = add(add(chest, [0, 1, 0], 3.2), fr, 0.8);
    else if (/^hand/.test(v)) { at = hand; eye = add(add(add(hand, fr, 0.62), lf, l ? 0.3 : -0.3), [0, 1, 0], 0.16); fov = 24; } else if (/^in/.test(v)) { at = hand; eye = add(add(add(hand, fr, 0.25), lf, l ? -0.6 : 0.6), [0, 1, 0], 0.1); fov = 24; } else if (/^top/.test(v)) { at = hand; eye = add(add(hand, [0, 1, 0], 0.66), fr, -0.12); fov = 24; }
    if (v === 'whole') { at = [P[0], s * 0.92 + R[1], P[2]]; eye = add(add(at, fr, 4.8), lf, -1.6); fov = 24; }
    const f = unit(sub(eye, at)), r = unit(cross([0, 1, 0], f)), u = cross(f, r), k = h / 2 / Math.tan((fov * Math.PI) / 360), Z = new Float32Array(w * h).fill(1e9), sun = unit(add(add([0, 0.75, 0], fr, 0.6), lf, -0.35));
    for (let i = 0; i < w * h; i++) { const q = ((i / w) | 0) / h, p = (((i / w) | 0) * w * V.length + n * w + (i % w)) * 3; px[p] = 196 - 40 * q; px[p + 1] = 202 - 40 * q; px[p + 2] = 208 - 40 * q; }
    for (const M of S) {
      const N = M.W.length / 3, X = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const a = M.W[i * 3] - eye[0], b = M.W[i * 3 + 1] - eye[1], c = M.W[i * 3 + 2] - eye[2], d = -(a * f[0] + b * f[1] + c * f[2]); X[i * 3] = w / 2 + ((a * r[0] + b * r[1] + c * r[2]) / d) * k; X[i * 3 + 1] = h / 2 - ((a * u[0] + b * u[1] + c * u[2]) / d) * k; X[i * 3 + 2] = d; }
      for (let t = 0; t < M.t.length; t += 3) {
        const A = M.t[t] * 3, B = M.t[t + 1] * 3, C = M.t[t + 2] * 3; if (X[A + 2] < 0.05 || X[B + 2] < 0.05 || X[C + 2] < 0.05) continue;
        const ar = (X[B] - X[A]) * (X[C + 1] - X[A + 1]) - (X[B + 1] - X[A + 1]) * (X[C] - X[A]); if (!ar || (ar > 0 && !M.two)) continue;
        const e1 = [M.W[B] - M.W[A], M.W[B + 1] - M.W[A + 1], M.W[B + 2] - M.W[A + 2]], e2 = [M.W[C] - M.W[A], M.W[C + 1] - M.W[A + 1], M.W[C + 2] - M.W[A + 2]], nn = unit(cross(e1, e2)); let li = dot(nn, sun); if (ar > 0) li = -li; li = 0.42 + 0.62 * Math.max(0, li) + 0.1 * nn[1];
        const col = M.C ? COL[M.C[M.t[t]]] : THING, x0 = Math.max(0, Math.ceil(Math.min(X[A], X[B], X[C]) - 0.5)), x1 = Math.min(w - 1, Math.floor(Math.max(X[A], X[B], X[C]) + 0.5)), y0 = Math.max(0, Math.ceil(Math.min(X[A + 1], X[B + 1], X[C + 1]) - 0.5)), y1 = Math.min(h - 1, Math.floor(Math.max(X[A + 1], X[B + 1], X[C + 1]) + 0.5));
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const a = x + 0.5, b = y + 0.5, p = ((X[B] - a) * (X[C + 1] - b) - (X[B + 1] - b) * (X[C] - a)) / ar, q = ((X[C] - a) * (X[A + 1] - b) - (X[C + 1] - b) * (X[A] - a)) / ar, g = 1 - p - q; if (p < 0 || q < 0 || g < 0) continue;
          const z = 1 / (p / X[A + 2] + q / X[B + 2] + g / X[C + 2]), i = y * w + x; if (z >= Z[i]) continue; Z[i] = z; const j = (y * w * V.length + n * w + x) * 3; for (let c = 0; c < 3; c++) px[j + c] = Math.min(255, col[c] * li);
        }
      }
    }
    for (let y = 0; y < h; y++) { const j = (y * w * V.length + n * w) * 3; px[j] = px[j + 1] = px[j + 2] = 60; }
  });
  png(file, w * V.length, h, px);
  return file;
}
module.exports = { peek, solids, png };
