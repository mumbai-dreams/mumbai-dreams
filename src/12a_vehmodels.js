/* ============================================================
   12a  VEHICLE MESHES: modelled in Blender (veh/*.py), packed by veh/pack_veh.py
   each item: near + far detail, body + glass. Colour, roughness, metal, lamp id, texture sheet and loose-part number come from a material table;
   every vertex adds its place on the sheet, baked shade, road dirt and how readily it rusts (or, on glass, which pane it belongs to)
   ============================================================ */
let VMOD = null;
const vehHead = () => VMOD || (VMOD = JSON.parse(assetText('veh-data')));
async function loadVehicles() {
  vehHead();
  const s = atob(VMOD.bin),
    u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  VMOD.bin = null;
  VMOD.buf = new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  const lin = c => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)),
    b = v => Math.round(v * 255);
  VMOD.col = VMOD.mats.map(m => m.slice(0, 3).map(c => b(Math.sqrt(lin(c)))));
  /* material row: r g b, lamp, roughness, metal, paint, sheet, decal sheet, wear, part, mapping */ VMOD.srf = VMOD.mats.map(m => [
    m[3],
    b(m[4]),
    b(m[5]),
    b(m[6]),
  ]);
  VMOD.tx = VMOD.mats.map(m => [m[7], m[11] + 8 * m[8], 0, Math.round(m[9] * 15) * 16 + m[10]]);
  const q = VMOD.at.digits;
  VDIG.value.set(q[1] / 1024, 1 - (q[2] + q[4]) / 1024, q[3] / 1024, q[4] / 1024);
  if (!VTX.a.value) await makeVehicleTextures([512, 512, 1024, 1024][Q.level], VMOD, () => new Promise(r => setTimeout(r, 0)));
}
/* triangles were stored by walking over shared edges: a byte names one of the last fifteen edges, the far corner is new or an old number.
   A new corner is guessed from the triangle across the edge, only the difference is kept (veh/pack_veh.py) */
function vmGeo(h) {
  const B = VMOD.buf,
    n = h.nv,
    m = h.ni,
    T = m / 3,
    X = h.nx,
    ex = h.o + T,
    p = new Float32Array(n * 3),
    nr = new Int8Array(n * 4),
    c = new Uint8Array(n * 4),
    f = new Uint8Array(n * 4),
    t = new Uint8Array(n * 4),
    w = new Int16Array(n * 2),
    ix = n < 65536 ? new Uint16Array(m) : new Uint32Array(m),
    A = new Int32Array(n * 3),
    E = new Int32Array(48);
  let o = ex + X * 3,
    nv = 0,
    xi = 0,
    e = 0;
  const edge = (a, b, c) => {
      const k = (e++ & 15) * 3;
      E[k] = a;
      E[k + 1] = b;
      E[k + 2] = c;
    },
    old = () => {
      const v = nv - 1 - (B[ex + xi] | (B[ex + X + xi] << 8) | (B[ex + 2 * X + xi] << 16));
      xi++;
      return v;
    };
  for (let i = 0; i < T; i++) {
    const q = B[h.o + i],
      j = i * 3;
    let a, b, v;
    if (q < 240) {
      const k = ((e - 1 - (q >> 4)) & 15) * 3;
      b = E[k];
      a = E[k + 1];
      if (q & 1) v = old();
      else {
        v = nv++;
        A[v * 3] = b;
        A[v * 3 + 1] = a;
        A[v * 3 + 2] = E[k + 2];
      }
      edge(b, v, a);
      edge(v, a, b);
    } else {
      const one = s => {
        if (!(q & s)) return old();
        A[nv * 3] = -1;
        return nv++;
      };
      a = one(1);
      b = one(2);
      v = one(4);
      edge(a, b, v);
      edge(b, v, a);
      edge(v, a, b);
    }
    ix[j] = a;
    ix[j + 1] = b;
    ix[j + 2] = v;
  }
  /* place and uv: across the edge */ const D = new Int16Array(n),
    run = (out, k, st, sc) => {
      for (let i = 0; i < n; i++) {
        const z = B[o + i] | (B[o + n + i] << 8),
          a = A[i * 3];
        D[i] = (a < 0 ? (i ? D[i - 1] : 0) : D[a] + D[A[i * 3 + 1]] - D[A[i * 3 + 2]]) + ((z >>> 1) ^ -(z & 1));
        out[i * st + k] = D[i] * sc;
      }
      o += n * 2;
    };
  for (let k = 0; k < 3; k++) run(p, k, 3, h.s);
  const N = new Int8Array(n * 2);
  for (let i = 0; i < n; i++) {
    const a = A[i * 3] < 0 ? i - 1 : A[i * 3];
    if (i) {
      N[i * 2] = N[a * 2] + B[o + i];
      N[i * 2 + 1] = N[a * 2 + 1] + B[o + n + i];
    } else {
      N[0] = B[o];
      N[1] = B[o + n];
    }
    let x = N[i * 2] / 127,
      y = N[i * 2 + 1] / 127,
      z = 1 - Math.abs(x) - Math.abs(y);
    if (z < 0) {
      const t = x;
      x = (1 - Math.abs(y)) * (x >= 0 ? 1 : -1);
      y = (1 - Math.abs(t)) * (y >= 0 ? 1 : -1);
    }
    const l = 127 / (Math.hypot(x, y, z) || 1);
    nr[i * 4] = x * l;
    nr[i * 4 + 1] = y * l;
    nr[i * 4 + 2] = z * l;
    const m = B[o + 2 * n + i] | (B[o + 3 * n + i] << 8),
      C = VMOD.col[m],
      S = VMOD.srf[m],
      T = VMOD.tx[m];
    c[i * 4] = C[0];
    c[i * 4 + 1] = C[1];
    c[i * 4 + 2] = C[2];
    c[i * 4 + 3] = B[o + 4 * n + i];
    f.set(S, i * 4);
    t.set(T, i * 4);
  }
  o += n * 5;
  run(w, 0, 2, 1);
  run(w, 1, 2, 1);
  for (let i = 0; i < n; i++) t[i * 4 + 2] = B[o + i];
  const g = new THREE.BufferGeometry(),
    at = (k, a, s, norm) => g.setAttribute(k, new THREE.BufferAttribute(a, s, norm));
  at('position', p, 3, false);
  at('normal', nr, 4, true);
  at('aCol', c, 4, true);
  at('aSrf', f, 4, true);
  at('aTex', t, 4, false);
  at('aTuv', w, 2, false);
  g.setIndex(new THREE.BufferAttribute(ix, 1));
  g.computeBoundingSphere();
  return g;
}
