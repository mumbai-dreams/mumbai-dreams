/* ROAD MARKINGS, all in one mesh: lines where the lanes really are, stop and give-way lines, arrows for the turns a lane allows, zebras from pavement to pavement, yellow boxes, bays, words.
   For others: RPAINT.zeb, the zebras: x, z the middle, dx, dz across the walker's way, l and r metres to either pavement, sig the light that guards it (or null) */
// prettier-ignore
const ROADWORDS = { "SLOW": [2.651,[279,152,239,166,238,41,279,47,244,23,259,8,323,3,302,38,309,0,307,40,339,12,313,47,348,23,354,36,313,152,355,159,349,176,304,162,333,192,306,200,284,159,280,199,256,190,246,180,288,38,293,162,282,0,44,153,5,174,0,157,43,136,0,129,5,113,18,97,30,40,3,47,3,7,92,10,64,42,70,2,107,24,107,87,70,64,112,75,95,100,74,160,101,154,100,194,52,159,17,188,50,125,65,71,38,1,51,39,113,46,75,198,38,197,71,52,225,2,225,37,173,38,173,197,131,197,131,3,481,88,467,3,504,2,530,197,495,197,449,128,467,196,432,197,417,85,403,197,367,197,392,2,432,4],[0,1,2,3,4,5,2,3,0,6,7,8,9,6,10,11,12,13,14,15,16,17,18,19,20,21,22,0,23,1,4,3,2,24,3,5,6,9,7,11,13,15,25,19,21,20,23,0,26,24,5,23,20,22,24,26,7,21,20,25,8,7,26,19,25,17,11,9,10,14,18,17,12,11,10,18,14,16,15,14,11,27,28,29,30,29,31,30,32,33,34,35,36,37,38,39,38,37,40,41,42,43,42,41,44,45,46,47,48,49,27,28,27,49,50,33,51,52,34,36,53,39,38,43,42,54,55,45,47,49,48,56,34,52,53,51,44,50,45,55,48,39,53,52,33,50,30,56,48,55,57,38,40,29,30,27,54,57,40,32,30,31,57,54,42,44,51,42,58,59,60,60,61,62,63,58,60,60,62,63,64,65,66,64,67,68,69,70,71,72,73,74,72,75,76,67,64,66,75,72,74,65,64,69,69,72,76,70,69,64,72,69,71]], "सावकाश": [4.258,[706,158,663,154,704,139,665,139,704,107,703,120,663,119,705,51,663,55,667,34,714,41,682,13,700,4,735,39,734,2,763,8,763,46,752,77,725,107,741,72,761,87,766,173,728,154,768,161,752,191,722,162,739,198,704,200,690,197,676,189,667,175,704,70,727,70,728,114,713,163,715,105,768,106,828,164,852,166,852,198,787,2,827,2,789,199,62,106,62,134,22,134,62,52,24,37,30,24,68,42,38,14,59,2,101,37,89,0,125,7,125,43,78,103,96,69,113,79,83,161,124,114,123,165,148,77,148,2,188,2,213,164,214,2,254,3,317,107,291,141,284,132,278,114,293,25,317,60,284,34,326,52,315,17,344,19,346,2,386,2,452,114,461,116,461,149,425,143,415,134,447,107,408,113,420,25,447,57,412,36,434,19,454,50,470,19,472,2,511,2,533,57,525,57,525,20,569,34,560,25,574,47,560,143,537,107,570,132,530,115,547,148,639,164,598,2,639,3,662,166,661,199,80,165,0,198,1,165,80,37,84,111,189,165,255,165,307,148,278,52,348,54,387,165,441,149,450,16,470,52,513,114,544,20,513,148,597,165,64,68,146,113,537,64,69,102,326,116,343,52,575,111,511,164,148,163,344,148,408,52,337,116,348,113,472,164,345,164],[0,1,2,1,3,2,4,5,6,7,8,9,10,11,12,13,14,15,15,16,13,17,18,19,18,17,20,21,22,23,22,21,24,25,26,27,0,28,29,1,0,30,31,6,8,10,12,14,14,13,10,19,18,32,33,23,22,34,28,0,30,0,29,6,31,4,7,11,10,28,34,27,4,31,35,11,7,9,25,27,34,8,7,31,26,25,24,32,35,31,24,25,22,35,32,18,23,33,36,33,18,20,36,33,20,37,38,39,37,40,41,37,39,42,40,37,42,43,44,45,46,47,48,49,50,51,52,53,54,54,55,52,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,68,70,71,72,73,74,75,72,76,71,73,68,77,78,79,80,81,82,80,83,84,85,84,86,87,88,89,88,87,90,88,90,91,92,93,94,95,96,97,98,95,99,95,98,100,101,102,103,104,101,105,106,107,108,106,109,110,111,112,113,47,43,45,114,51,53,53,52,114,115,58,60,62,60,58,62,64,116,65,67,117,69,68,118,74,73,119,72,75,73,120,79,121,122,80,82,83,80,122,91,90,123,124,94,125,126,95,97,99,95,126,104,105,127,107,106,128,61,112,111,129,43,47,51,114,49,60,62,130,116,65,117,119,73,71,77,75,76,84,85,80,91,123,92,95,100,131,101,104,102,128,106,110,43,129,132,50,49,48,116,130,62,133,118,68,75,77,134,88,85,86,135,131,100,136,128,110,132,129,56,48,49,46,130,116,137,118,133,138,134,77,120,139,88,86,131,135,102,47,46,129,61,137,116,138,133,140,79,120,77,89,88,139,103,102,135,57,56,129,138,140,141,141,120,121,124,91,92,125,104,127,56,58,115,121,138,141,94,124,92,142,125,127,60,59,115,138,121,143,125,142,124,111,59,61,110,143,121,142,127,136,116,112,61,110,142,136,117,112,116,142,110,121,143,112,117,112,143,110]], "BUS": [1.933,[0,198,42,122,43,164,0,4,43,83,42,39,112,24,69,39,98,9,76,50,117,42,73,79,111,91,97,102,73,128,109,113,114,125,72,159,115,158,109,180,101,190,83,198,65,83,76,3,76,72,115,83,64,164,69,122,317,154,278,176,273,158,317,137,273,131,278,114,291,98,303,41,276,48,276,8,365,11,337,43,343,3,380,25,381,88,343,65,386,76,369,102,347,161,375,155,373,195,325,161,291,190,324,127,339,72,311,2,324,40,387,47,349,200,311,198,344,53,187,40,152,14,172,3,202,39,200,0,228,6,211,44,246,20,254,39,213,50,255,198,213,198,180,52,180,198,139,198,181,46,138,48,142,29],[0,1,2,3,4,1,4,3,5,6,7,8,9,6,10,11,12,13,14,15,16,17,18,19,17,20,21,1,0,3,22,1,4,23,5,3,8,7,23,12,24,25,14,16,18,2,21,0,21,2,26,1,22,27,5,23,7,17,21,26,13,22,11,6,9,7,20,17,19,22,13,27,24,9,10,14,18,17,12,11,24,25,24,10,15,14,13,27,13,14,28,29,30,31,30,32,31,33,34,35,36,37,38,39,40,39,38,41,42,43,44,43,42,45,46,47,48,49,50,28,29,28,50,51,34,52,53,35,37,54,40,39,44,43,55,56,46,48,50,49,57,35,53,54,52,45,51,46,56,49,40,54,53,34,51,31,57,49,56,58,39,41,30,31,28,55,58,41,33,31,32,58,55,43,45,52,43,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,59,61,63,69,68,67,75,71,73,65,67,68,71,75,74,66,65,64,60,74,76,64,65,62,60,59,74,63,62,59]], "बस": [1.764,[0,199,1,165,99,164,66,114,85,150,50,148,35,140,98,80,60,87,24,126,21,112,27,36,60,63,21,56,65,54,40,24,81,50,98,18,97,52,100,1,138,1,202,106,202,134,162,134,204,46,162,45,169,23,214,38,184,8,207,0,241,36,240,0,264,5,266,43,220,104,236,69,254,79,224,158,264,114,264,165,287,79,288,1,329,2,329,164,353,166,352,200,138,164,84,117,99,113,224,111,98,148,202,66,287,113,209,102,69,17,288,164,221,165],[0,1,2,3,4,5,6,3,5,7,3,8,9,3,6,10,3,9,11,12,13,14,11,15,16,17,18,17,19,20,21,22,23,24,25,26,27,28,29,30,31,32,32,33,30,34,35,36,37,38,39,40,41,42,43,44,45,46,0,2,47,4,3,7,8,18,3,10,8,8,13,12,7,46,48,25,21,23,27,29,31,31,30,27,49,36,38,40,38,36,40,42,43,4,47,50,13,8,10,51,21,25,24,28,27,38,40,52,50,47,48,11,14,12,21,51,53,28,24,26,43,52,40,46,50,48,54,14,15,53,51,34,25,24,51,52,43,55,14,54,16,35,34,51,45,55,43,17,16,54,34,36,49,55,45,39,20,18,17,38,37,49,18,20,7,56,37,39,46,7,20,56,39,45,50,46,2,0,56,45,56,0,46]], "TAXI": [2.262,[36,162,36,0,79,0,80,162,115,164,116,198,0,200,0,164,119,1,174,84,159,200,200,82,168,45,209,44,217,0,256,0,160,0,206,47,202,86,219,198,188,158,262,0,307,0,327,53,347,0,393,0,328,147,393,200,347,200,307,200,262,200,304,100,350,99,409,1,452,200,409,200,452,0],[0,1,2,3,4,5,0,6,7,0,2,3,6,3,5,6,0,3,8,9,10,11,9,12,13,14,15,12,8,16,11,12,17,18,15,19,9,8,12,13,11,17,15,18,13,10,9,20,11,13,18,19,10,20,20,18,19,21,22,23,23,24,25,26,27,28,26,29,30,31,21,23,23,25,32,27,26,32,26,30,31,31,23,32,32,26,31,33,34,35,34,33,36]], "टॅक्सी": [1.969,[59,194,37,173,46,167,104,169,84,191,89,164,114,179,89,200,119,193,119,200,29,184,57,200,27,199,67,189,67,163,343,171,371,185,360,195,343,200,328,170,306,191,298,179,325,160,296,161,58,122,0,149,0,123,24,97,48,76,32,104,18,88,18,24,46,38,16,32,48,33,23,15,52,29,42,2,59,28,91,30,69,0,91,3,57,109,88,81,89,123,139,85,146,86,146,111,113,102,122,109,135,80,109,95,109,27,135,43,106,39,116,19,141,37,153,14,153,39,154,1,183,1,154,123,183,84,184,111,199,85,222,105,205,111,194,86,183,122,233,37,204,26,210,15,240,29,219,7,241,0,261,28,265,1,280,5,280,32,247,80,257,51,270,59,248,118,278,86,278,123,295,59,296,1,326,1,376,122,346,2,376,1,394,124,394,148,346,167,322,199,338,173,46,108,46,71,29,9,57,81,136,112,106,84,202,80,230,94,202,35,230,2,326,122,345,123,376,149,16,78,295,84,345,149,376,172,234,77,233,50,296,122,131,13,242,76,246,123],[0,1,2,3,4,5,4,3,6,7,8,9,6,7,4,10,11,12,0,2,13,5,4,14,7,6,8,11,10,0,13,14,4,1,0,10,14,13,2,15,16,17,15,17,18,19,20,21,22,21,23,21,22,19,24,25,26,27,28,29,28,27,30,31,32,33,34,31,35,36,37,38,39,40,41,40,39,38,42,43,44,45,46,47,48,45,49,50,48,51,52,53,54,53,52,55,56,57,58,57,59,60,61,62,63,64,65,66,67,66,63,61,63,68,69,70,71,72,71,73,72,74,75,75,76,77,77,78,75,79,80,81,82,83,84,85,86,87,88,89,90,88,91,92,16,15,93,20,19,94,94,19,95,44,25,24,29,28,96,97,33,32,38,37,40,34,98,36,43,42,99,100,45,47,49,45,100,54,53,101,58,60,62,65,102,103,63,62,67,70,69,104,75,74,76,105,72,73,79,81,83,85,83,81,85,87,106,89,88,107,88,92,108,94,95,18,28,109,97,37,36,98,48,50,45,64,66,67,74,72,105,83,85,110,107,88,108,18,95,15,98,34,35,101,50,51,65,64,102,71,72,69,106,110,85,111,107,108,16,93,112,31,34,32,50,101,53,103,102,113,114,104,69,110,106,115,112,93,108,33,97,109,56,53,55,104,114,102,107,111,106,108,93,111,109,28,30,116,56,55,113,102,114,106,111,115,61,25,44,99,96,28,57,56,116,117,113,114,96,99,42,60,58,57,80,117,114,24,42,44,62,61,58,80,79,117,25,61,111,84,111,118,83,82,79,68,111,61,118,82,84,118,111,68,115,111,84]] };
const RPAINT = { zeb: [], box: [], sig: [], n: {}, ms: 0, done: false };
{
  const WH = [158, 158, 153],
    YE = [179, 120, 15],
    Y0 = 0.012,
    o = {},
    a = {},
    b = {},
    N = RPAINT.n,
    cnt = (k, n = 1) => {
      N[k] = (N[k] || 0) + n;
    };
  let P,
    M,
    I,
    v = 0;
  const road = (x, z) => blockAt(x, z) < 0;
  const tri = (x0, z0, x1, z1, x2, z2, c) => {
    if ((z1 - z0) * (x2 - x0) - (x1 - x0) * (z2 - z0) < 0) {
      let t = x1;
      x1 = x2;
      x2 = t;
      t = z1;
      z1 = z2;
      z2 = t;
    }
    P.p3(x0, Y0, z0);
    P.p3(x1, Y0, z1);
    P.p3(x2, Y0, z2);
    for (let k = 0; k < 3; k++) M.p4(c[0], c[1], c[2], 0);
    I.p3(v, v + 1, v + 2);
    v += 3;
  };
  const strip = (x0, z0, x1, z1, w, c) => {
    const dx = x1 - x0,
      dz = z1 - z0,
      l = hyp(dx, dz);
    if (l < 0.05) return;
    const nx = ((dz / l) * w) / 2,
      nz = ((-dx / l) * w) / 2;
    P.p3(x0 + nx, Y0, z0 + nz);
    P.p3(x0 - nx, Y0, z0 - nz);
    P.p3(x1 - nx, Y0, z1 - nz);
    P.p3(x1 + nx, Y0, z1 + nz);
    for (let k = 0; k < 4; k++) M.p4(c[0], c[1], c[2], 0);
    I.p3(v, v + 1, v + 2);
    I.p3(v, v + 2, v + 3);
    v += 4;
  };
  /* a word or an arrow: u to the reader's right, w away from him; (x, z) the middle of its foot, (dx, dz) his way */
  const place = (x, z, dx, dz, u, w) => [x - dz * u + dx * w, z + dx * u + dz * w];
  const word = (t, x, z, dx, dz, W, H, c) => {
    const [r, V, T] = ROADWORDS[t],
      k = W / (r * 200),
      Q = [];
    for (let i = 0; i < V.length; i += 2) {
      const p = place(x, z, dx, dz, V[i] * k - W / 2, (V[i + 1] / 200) * H);
      Q.push(p);
      P.p3(p[0], Y0, p[1]);
      M.p4(c[0], c[1], c[2], 0);
    }
    for (let i = 0; i < T.length; i += 3) {
      const p = Q[T[i]],
        q = Q[T[i + 1]],
        w = Q[T[i + 2]],
        up = (q[1] - p[1]) * (w[0] - p[0]) - (q[0] - p[0]) * (w[1] - p[1]) > 0;
      I.p3(v + T[i], v + T[i + (up ? 1 : 2)], v + T[i + (up ? 2 : 1)]);
    }
    v += Q.length;
  };
  const ARR = {
    s: [
      [-0.08, 0, 0.08, 0, 0.08, 2.5],
      [-0.08, 0, 0.08, 2.5, -0.08, 2.5],
      [-0.4, 2.45, 0.4, 2.45, 0, 3.7],
    ],
    l: [
      [-0.08, 0, 0.08, 0, 0.08, 1.75],
      [-0.08, 0, 0.08, 1.75, -0.08, 1.55],
      [0.08, 1.75, -0.08, 1.55, -0.62, 2.35],
      [-0.08, 1.55, -0.62, 2.02, -0.62, 2.35],
      [-0.58, 1.72, -0.58, 2.72, -1.22, 2.45],
    ],
  };
  ARR.r = ARR.l.map(t => t.map((q, i) => (i % 2 ? q : -q)));
  const arrow = (kinds, x, z, dx, dz, k = 1) => {
    for (let w = 0; w < 4; w += 1.8) if (!free(x + dx * w * k, z + dz * w * k)) return;
    for (const q of kinds)
      for (const t of ARR[q])
        tri(
          ...place(x, z, dx, dz, t[0] * k, t[1] * k),
          ...place(x, z, dx, dz, t[2] * k, t[3] * k),
          ...place(x, z, dx, dz, t[4] * k, t[5] * k),
          WH,
        );
    cnt('arrows');
  };
  /* room to both sides, measured without the parked cars and road works; the number of lanes is the one traffic uses */
  const CLEAN = new Map(),
    NOCARS = new Grid(16),
    clean = e => {
      let g = CLEAN.get(e.i);
      if (g) return g;
      if (!esGrid) edgeSamples();
      const k = LG[e.i],
        kp = pvGrid,
        rd = typeof rdGrid !== 'undefined' ? rdGrid : null;
      pvGrid = NOCARS;
      if (rd) rdGrid = null;
      LG[e.i] = undefined;
      g = laneGeo(e);
      LG[e.i] = k;
      pvGrid = kp;
      if (rd) rdGrid = rd;
      CLEAN.set(e.i, g);
      return g;
    };
  const side = (e, d, s, left) => {
      if (e.cls > 2 || CL.inn[e.i]) return e.hw - 0.15;
      const g = clean(e),
        u = clamp((d > 0 ? s : e.len - s) * g.k, 0, g.n - 1e-4),
        i = u | 0,
        A = d > 0 === left ? g.L : g.R;
      return A[i] + (A[i + 1] - A[i]) * (u - i);
    },
    wl = (e, d, s) => side(e, d, s, true),
    wr = (e, d, s) => side(e, d, s, false);
  /* zebras by place: no line and no arrow runs on through one */
  const ZG = new Grid(24),
    onZebra = (x, z) => {
      const l = ZG.at(x, z);
      if (l)
        for (const q of l) {
          const m = (x - q.x) * q.dx + (z - q.z) * q.dz;
          if (m > -2.3 && m < 2.3) {
            const u = (x - q.x) * q.dz - (z - q.z) * q.dx;
            if (u < q.l + 0.3 && u > -q.r - 0.3) return true;
          }
        }
      return false;
    },
    free = (x, z) => blockAt(x, z) < 0 && !onZebra(x, z);
  /* a line along a street at a distance off(s) from its middle, + = left of the way the street is drawn */
  const line = (e, s0, s1, off, w, c, dash = 0, gap = 0) => {
    const bent = e.p.length > 4;
    for (let s = s0; s < s1 - 0.4;) {
      const end = dash ? Math.min(s1, s + dash) : s1;
      let q = s,
        f = off(q);
      edgeAt(e, q, a);
      let x = a.x + a.dz * f,
        z = a.z - a.dx * f,
        ok = free(x, z);
      while (q < end - 0.05) {
        const st = Math.min(end - q, bent || ZG.at(x, z) ? 3.5 : 8);
        q += st;
        const F = off(q);
        edgeAt(e, q, b);
        const X = b.x + b.dz * F,
          Z = b.z - b.dx * F,
          k = free(X, Z);
        /* where the road suddenly widens the line leaves off */ if (
          ok &&
          k &&
          Math.abs(F - f) < 0.15 + st * 0.12 &&
          free((x + X) / 2, (z + Z) / 2)
        )
          strip(x, z, X, Z, w, c);
        x = X;
        z = Z;
        f = F;
        ok = k;
      }
      s = end + gap;
      if (!dash) break;
    }
  };
  const crossing = n => CL.ext.get(CL.of[n]) > 2,
    back = (e, d) => (crossing(d > 0 ? e.b : e.a) ? stopLine(e, d) : 0);
  function* lanes() {
    for (const e of MAP.edges) {
      if (!(e.i & 7)) yield;
      if (e.cls > 2 || CL.inn[e.i] || e.quay) continue;
      const s0 = back(e, -1) + (crossing(e.a) ? 0.4 : 0),
        s1 = e.len - back(e, 1) - (crossing(e.b) ? 0.1 : 0);
      if (s1 - s0 < 4) continue;
      const near = 20;
      if (e.two) {
        if (e.cls < 2) for (const q of [-0.11, 0.11]) line(e, s0, s1, () => q, 0.1, YE);
        else {
          const m0 = crossing(e.a) ? Math.min(s0 + 14, (s0 + s1) / 2) : s0,
            m1 = crossing(e.b) ? Math.max(s1 - 14, (s0 + s1) / 2) : s1;
          if (m0 > s0) line(e, s0, m0, () => 0, 0.12, YE);
          if (m1 < s1) line(e, m1, s1, () => 0, 0.12, YE);
          line(e, m0, m1, () => 0, 0.12, WH, 3, 4.5);
        }
        for (const d of [1, -1]) {
          const n = lanesOf(e, d);
          for (let k = 1; k < n; k++) line(e, s0, s1, s => (d * wl(e, d, d > 0 ? s : e.len - s) * k) / n, 0.11, WH, 3, 4.5);
        }
      } else {
        const n = lanesOf(e, 1),
          solid = crossing(e.b) ? Math.max(s0, s1 - near) : s1;
        for (let k = 1; k < n; k++) {
          const f = s => {
            const r = wr(e, 1, s);
            return -r + ((wl(e, 1, s) + r) * k) / n;
          };
          line(e, s0, solid, f, 0.11, WH, 3, 4.5);
          if (solid < s1) line(e, solid, s1, f, 0.11, WH);
        }
      }
      if (e.cls === 0 && e.len > 30)
        for (const sd of [1, -1]) {
          const f = s => (sd > 0 ? wl(e, 1, s) - 0.26 : 0.26 - wr(e, 1, s)),
            m = (s0 + s1) / 2,
            w = f(m);
          edgeAt(e, m, o);
          const at = blockAt(o.x + o.dz * (w + sd * 0.75), o.z - o.dx * (w + sd * 0.75));
          if (at < 0) continue;
          line(e, s0, s1, f, 0.1, at >= medOff || (sd < 0 && !e.two) ? YE : WH);
        }
      cnt('km', e.len / 1000);
    }
  }
  /* where the streets of a crossing lead, seen by somebody who arrives: left, straight on, right */
  function exits(e, d) {
    const r = { l: 0, s: 0, r: 0 },
      seen = new Set();
    laneAt(e, d, e.len, 0, o);
    const hx = o.dx,
      hz = o.dz,
      go = (f, k, n) => {
        for (const q of OUT[k > 0 ? f.b : f.a]) {
          if (q.e === f || q.e === e || TR.closed.has(q.e.i)) continue;
          const id = dirId(q.e, q.d);
          if (seen.has(id)) continue;
          seen.add(id);
          if (CL.inn[q.e.i] && n < 4) {
            go(q.e, q.d, n + 1);
            continue;
          }
          laneAt(q.e, q.d, Math.min(6, q.e.len / 2), 0, o);
          const dt = hx * o.dx + hz * o.dz,
            cr = hx * o.dz - hz * o.dx;
          if (dt > -0.8) r[dt > 0.8 ? 's' : cr < 0 ? 'l' : 'r']++;
        }
      };
    go(e, d, 0);
    return r;
  }
  function* arrows() {
    for (const e of MAP.edges) {
      if (!(e.i & 15)) yield;
      if (e.cls > 3 || CL.inn[e.i] || e.quay) continue;
      for (const d of e.two ? [1, -1] : [1]) {
        const nd = d > 0 ? e.b : e.a,
          n = lanesOf(e, d),
          sg = SIG.at.has(dirId(e, d)),
          bk = back(e, d),
          free = e.len - bk - back(e, -d);
        if (crossing(nd) && ((sg && e.cls < 3) || (e.cls < 2 && n > 1)) && free > 16) {
          const x = exits(e, d),
            all = ['l', 's', 'r'].filter(k => x[k]);
          if (all.length)
            for (const q of e.cls === 0 && free > 62 ? [6, 24, 44] : free > 40 ? [6, 24] : [6])
              for (let k = 0; k < n; k++) {
                /* k counts from the right */ let K;
                if (n === 1) K = all;
                else if (k === 0) K = x.r ? (n === 2 && x.s ? ['s', 'r'] : ['r']) : x.s ? ['s'] : ['l'];
                else if (k === n - 1) K = x.l ? (n === 2 && x.s ? ['l', 's'] : ['l']) : x.s ? ['s'] : ['r'];
                else K = x.s ? ['s'] : (k < n / 2 && x.r) || !x.l ? ['r'] : ['l'];
                const s = e.len - bk - q - 3.7;
                const l = wl(e, d, s),
                  r = wr(e, d, s),
                  u = e.two ? (n > 1 ? ((k + 0.5) * l) / n : l * 0.5) : -r + ((k + 0.5) * (l + r)) / n;
                laneAt(e, d, s, u, o);
                arrow(K, o.x, o.z, o.dx, o.dz, e.cls < 2 ? 1 : 0.85);
              }
        }
        /* a one-way street says so where one enters it */ else if (!e.two && e.cls > 1 && d > 0 && crossing(e.a) && e.len > 26)
          for (let s = back(e, -1) + 5; s < e.len - bk - 10; s += 110) {
            laneAt(e, 1, s, (wl(e, 1, s) - wr(e, 1, s)) / 2, o);
            arrow(['s'], o.x, o.z, o.dx, o.dz, e.cls === 2 ? 1 : 0.8);
          }
      }
    }
  }
  /* ---------- zebras ---------- */
  /* from (x, z) in the direction (ux, uz) to the pavement: how far it is, over dividers if need be */
  const reach = (x, z, ux, uz) => {
    for (let t = 0; t < 24; t += 0.3) {
      const k = blockAt(x + ux * t, z + uz * t);
      if (k >= 0 && k < medOff && MAP.btype[k] !== 1) {
        while (t > 0.05 && blockAt(x + ux * (t - 0.1), z + uz * (t - 0.1)) === k) t -= 0.1;
        return t;
      }
      if (!(t % 3) && !LAND(x + ux * t, z + uz * t)) return NaN;
    }
    return NaN;
  };
  /* a car parked right where one steps down */ const carAt = (x, z, ux, uz) =>
    typeof blockedAt === 'function' && blockedAt(x - ux * 1.1, z - uz * 1.1, 0.5) ? 1.6 : 0;
  const land = (x, z, ux, uz) => {
    const f = q => {
      const X = x + ux * 0.7 - uz * q,
        Z = z + uz * 0.7 + ux * q,
        k = blockAt(X, Z);
      return (
        k >= 0 &&
        k < medOff &&
        blockAt(X + ux * 0.6, Z + uz * 0.6) >= 0 &&
        !distSolid(X, Z, 0.32) &&
        !distSolid(X - ux * 0.25, Z - uz * 0.25, 0.32)
      );
    };
    return f(0) ? 2 + (f(0.9) ? 1 : 0) + (f(-0.9) ? 1 : 0) : 0;
  };
  function fit(x, z, dx, dz) {
    let best = null;
    for (const t of [0, 0.7, -0.7, 1.4, -1.4, 2.1, -2.1, 2.9])
      for (const q of [0, 0.09, -0.09, 0.18, -0.18, 0.28, -0.28]) {
        const c = Math.abs(t) * 0.8 + Math.abs(q) * 9;
        if (best && c >= best.c) continue;
        const X = x + dx * t,
          Z = z + dz * t,
          cs = Math.cos(q),
          sn = Math.sin(q),
          ux = dz * cs + dx * sn,
          uz = -dx * cs + dz * sn;
        if (blockAt(X, Z) >= 0 && blockAt(X, Z) < medOff) continue;
        const l = reach(X, Z, ux, uz);
        if (!(l > 0)) continue;
        const r = reach(X, Z, -ux, -uz);
        if (!(r > 0) || l + r > 34 || l + r < 3.4) continue;
        const A = land(X + ux * l, Z + uz * l, ux, uz),
          B = land(X - ux * r, Z - uz * r, -ux, -uz);
        if (A < 2 || B < 2) continue;
        const k =
          c +
          (A < 4 ? 0.6 : 0) +
          (B < 4 ? 0.6 : 0) +
          Math.max(0, l + r - 24) * 0.3 +
          carAt(X + ux * l, Z + uz * l, ux, uz) +
          carAt(X - ux * r, Z - uz * r, -ux, -uz);
        if (!best || k < best.c) best = { c: k, x: X, z: Z, dx: -uz, dz: ux, l, r };
      }
    return best;
  }
  /* The plan has settled where the zebras lie (ROADFIX.Z, by street): the dropped kerbs and the signs belong to those places. So the one planned here comes first, as long as one can step down at both ends */
  const PLANNED = new Map();
  for (const [x, z, a, l, r, , e] of (typeof ROADFIX !== 'undefined' && ROADNET.on && ROADFIX.Z) || []) {
    const q = { x: x / 8, z: z / 8, dx: Math.cos(a / 1000), dz: Math.sin(a / 1000), l: l / 10, r: r / 10 };
    if (PLANNED.has(e)) PLANNED.get(e).push(q);
    else PLANNED.set(e, [q]);
  }
  /* 0: the plan wants none here, it would lie across another one; null: nothing planned, or something new stands in the way */
  function planned(e, x, z, dx, dz) {
    for (const p of PLANNED.get(e.i) || [])
      if (hyp(p.x - x, p.z - z) < 5 && p.dx * dx + p.dz * dz > 0.9) {
        if (!(p.l + p.r)) return 0;
        const free = land(p.x + p.dz * p.l, p.z - p.dx * p.l, p.dz, -p.dx) && land(p.x - p.dz * p.r, p.z + p.dx * p.r, -p.dz, p.dx);
        return free ? Object.assign({}, p) : null;
      }
    return null;
  }
  /* would these bars lie across those of another zebra? */
  const crossesOne = q =>
    RPAINT.zeb.some(p => {
      if (hyp(p.x - q.x, p.z - q.z) > 45) return false;
      let n = 0;
      for (let u = -q.r; u < q.l; u++) {
        const X = q.x + q.dz * u - p.x,
          Z = q.z - q.dx * u - p.z,
          k = X * p.dz - Z * p.dx;
        if (Math.abs(X * p.dx + Z * p.dz) < 2.6 && k < p.l && k > -p.r) n++;
      }
      return n > 1;
    });
  const same = (x, z, dx, dz) =>
    RPAINT.zeb.find(q => {
      const u = (x - q.x) * -q.dz + (z - q.z) * q.dx,
        w = Math.abs((x - q.x) * q.dx + (z - q.z) * q.dz);
      return (w < 6 && Math.abs(q.dx * dx + q.dz * dz) > 0.8 && -u < q.l + 1 && u < q.r + 1) || hyp(x - q.x, z - q.z) < 5;
    });
  function* zebras() {
    const Z = (RPAINT.sig = []),
      T = [];
    for (const J of SIG.J)
      for (const q of J.A) {
        yield;
        const bk = q.e.len - q.line;
        if (bk > 5.4 && q.e.cls < 5 && !CL.inn[q.e.i]) T.push([q.e, q.d, q.line + 2.7, { J, ph: q.ph, a: q }]);
      }
    for (const e of MAP.edges) {
      if (e.cls > 1 || CL.inn[e.i] || e.len < 34) continue;
      yield;
      for (const d of e.two ? [1, -1] : [1]) {
        const nd = d > 0 ? e.b : e.a;
        if (SIG.at.has(dirId(e, d)) || !crossing(nd) || hash(e.i * 13 + d) > 0.62) continue;
        const bk = stopLine(e, d);
        if (bk > 5.2) T.push([e, d, e.len - bk + 2.7, null]);
      }
    }
    /* a long main road gets one in between */ for (const e of MAP.edges)
      if (e.cls < 2 && !CL.inn[e.i] && !e.quay && e.len > 90) {
        const n = Math.max(1, Math.floor(e.len / 160));
        for (let i = 1; i <= n; i++) T.push([e, 1, (e.len * i) / (n + 1), null, 80]);
      }
    for (const [e, d, s, sig, far] of T) {
      yield;
      laneAt(e, d, s, 0, o);
      const w = widthAt(e, d, s),
        had = same(o.x, o.z, o.dx, o.dz);
      if (far && RPAINT.zeb.some(q => hyp(q.x - o.x, q.z - o.z) < far)) continue;
      if (had) {
        if (sig) {
          had.sig = had.sig || sig;
          Z.push(Object.assign({}, sig, { x: had.x, z: had.z, dx: had.dx, dz: had.dz, l: had.l, r: had.r }));
        }
        continue;
      }
      const mid = (w.l - w.r) / 2,
        mx = o.x + o.dz * mid,
        mz = o.z - o.dx * mid;
      let q = planned(e, mx, mz, o.dx, o.dz);
      if (q === null) {
        q = fit(mx, mz, o.dx, o.dz);
        if (q && crossesOne(q)) q = 0;
      }
      if (q === 0) {
        cnt('no zebra across another');
        continue;
      }
      if (!q) {
        cnt('no room for a zebra');
        continue;
      }
      q.sig = sig;
      q.e = e.i;
      q.d = d;
      RPAINT.zeb.push(q);
      {
        const ex = q.dz * q.l,
          ez = -q.dx * q.l,
          fx = -q.dz * q.r,
          fz = q.dx * q.r;
        ZG.addBox(q.x + Math.min(ex, fx) - 3, q.z + Math.min(ez, fz) - 3, q.x + Math.max(ex, fx) + 3, q.z + Math.max(ez, fz) + 3, q);
      }
      if (sig) Z.push(Object.assign({}, sig, { x: q.x, z: q.z, dx: q.dx, dz: q.dz, l: q.l, r: q.r }));
      const ux = q.dz,
        uz = -q.dx,
        L = e.cls < 2 ? 1.5 : 1.25,
        n = Math.floor((q.l + q.r - 0.5) / 1.0),
        u0 = -q.r + (q.l + q.r - (n - 1)) / 2;
      for (let k = 0; k < n; k++) {
        const u = u0 + k,
          x = q.x + ux * u,
          z = q.z + uz * u;
        if (!road(x, z) || !road(x + ux * 0.3, z + uz * 0.3) || !road(x - ux * 0.3, z - uz * 0.3)) continue;
        let A = L,
          B = L;
        while (A > 0.3 && !road(x + q.dx * A, z + q.dz * A)) A -= 0.3;
        while (B > 0.3 && !road(x - q.dx * B, z - q.dz * B)) B -= 0.3;
        if (A + B > 1) strip(x - q.dx * B, z - q.dz * B, x + q.dx * A, z + q.dz * A, 0.5, WH);
      }
      cnt(sig ? 'zebras at lights' : far ? 'zebras in between' : 'zebras without lights');
      /* without lights the drivers are told in time */ if (!sig && e.len - (e.len - s) > 40) {
        const S = s - 26,
          r = wr(e, d, S),
          nl = lanesOf(e, d),
          lw = (e.two ? wl(e, d, S) : wl(e, d, S) + r) / nl;
        if (lw > 2.3) {
          const k = nl - 1;
          const t = e.two ? (k + 0.5) * lw : -r + (k + 0.5) * lw,
            z_ = Math.min(2.1, lw - 0.7);
          laneAt(e, d, S, t, a);
          word('SLOW', a.x, a.z, a.dx, a.dz, z_, 2.3, WH);
          laneAt(e, d, S - 3.2, t, a);
          word('सावकाश', a.x, a.z, a.dx, a.dz, Math.min(2.5, lw - 0.5), 1.9, WH);
          cnt('SLOW');
        }
      }
    }
  }
  /* ---------- lines across ---------- */
  function* across() {
    for (const J of SIG.J)
      for (const q of J.A) {
        yield;
        const l = wl(q.e, q.d, q.line) - 0.15,
          r = q.e.two ? -0.12 : wr(q.e, q.d, q.line) - 0.15;
        laneAt(q.e, q.d, q.line, 0, o);
        strip(o.x + o.dz * l, o.z - o.dx * l, o.x - o.dz * r, o.z + o.dx * r, 0.32, WH);
        cnt('stop lines');
      }
    for (const e of MAP.edges) {
      if (!(e.i & 7)) yield;
      if (e.cls > 3 || CL.inn[e.i] || e.len < 16 || e.quay) continue;
      for (const d of e.two ? [1, -1] : [1]) {
        const nd = d > 0 ? e.b : e.a;
        if (SIG.at.has(dirId(e, d)) || !crossing(nd)) continue;
        const bk = stopLine(e, d);
        let top = 9;
        for (const q of OUT[nd]) if (q.e !== e && !CL.inn[q.e.i]) top = Math.min(top, q.e.cls);
        if (top >= e.cls || top > 2) continue;
        const s = e.len - bk + 0.15,
          l = wl(e, d, s) - 0.2,
          r = e.two ? -0.15 : wr(e, d, s) - 0.2;
        laneAt(e, d, s, 0, o);
        for (const f of [0, 0.34])
          for (let u = -r; u < l - 0.35; u += 0.95) {
            const x = o.x + o.dz * u - o.dx * f,
              z = o.z - o.dx * u - o.dz * f,
              X = x + o.dz * Math.min(0.6, l - u),
              Z = z - o.dx * Math.min(0.6, l - u);
            if (road(x, z) && road(X, Z)) strip(x, z, X, Z, 0.18, WH);
          }
        if (e.cls === 2 && e.len - bk > 14) {
          const m = (l - r) / 2 + 0,
            x = o.x + o.dz * m - o.dx * 5.2,
            z = o.z - o.dx * m - o.dz * 5.2,
            A = place(x, z, o.dx, o.dz, 0, 0),
            B = place(x, z, o.dx, o.dz, -0.55, 2.6),
            C = place(x, z, o.dx, o.dz, 0.55, 2.6);
          if (road(...A) && road(...B) && road(...C)) {
            strip(...A, ...B, 0.2, WH);
            strip(...B, ...C, 0.28, WH);
            strip(...C, ...A, 0.2, WH);
          }
        }
        cnt('give-way lines');
      }
    }
  }
  /* ---------- yellow boxes on the big crossings: nobody may stand there ---------- */
  function* boxes() {
    const hull = Q => {
        Q.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
        const h = L => {
          const r = [];
          for (const p of L) {
            while (
              r.length > 1 &&
              (r[r.length - 1][0] - r[r.length - 2][0]) * (p[1] - r[r.length - 2][1]) -
                (r[r.length - 1][1] - r[r.length - 2][1]) * (p[0] - r[r.length - 2][0]) <=
                0
            )
              r.pop();
            r.push(p);
          }
          r.pop();
          return r;
        };
        return h(Q).concat(h(Q.slice().reverse()));
      },
      L = [];
    for (const J of SIG.J) {
      yield;
      const big = J.A.filter(q => q.e.cls < 2);
      if (big.length < 2) continue;
      let turn = 0;
      const D = big.map(q => {
        laneAt(q.e, q.d, q.e.len, 0, o);
        return [o.dx, o.dz];
      });
      for (const p of D) for (const q of D) turn = Math.max(turn, Math.abs(p[0] * q[1] - p[1] * q[0]));
      if (turn < 0.7) continue;
      const Q = [];
      for (const q of J.A) {
        const s = q.line + 5.2;
        laneAt(q.e, q.d, Math.min(s, q.e.len), 0, o);
        const m = s - Math.min(s, q.e.len);
        for (const u of [wl(q.e, q.d, q.line) - 0.5, 0.5 - wr(q.e, q.d, q.line)])
          Q.push([o.x + o.dz * u + o.dx * m, o.z - o.dx * u + o.dz * m]);
      }
      if (Q.length < 4) continue;
      const H = hull(Q);
      let A = 0;
      for (let i = 0; i < H.length; i++) {
        const p = H[i],
          q = H[(i + 1) % H.length];
        A += p[0] * q[1] - q[0] * p[1];
      }
      A = Math.abs(A) / 2;
      if (A < 70 || A > 460) continue;
      L.push([big.length * 40 + A * 0.1, H, D[0]]);
    }
    L.sort((p, q) => q[0] - p[0]);
    for (const [, H, D] of L.slice(0, 16)) {
      yield;
      let cx = 0,
        cz = 0;
      for (const p of H) {
        cx += p[0] / H.length;
        cz += p[1] / H.length;
      }
      const Q = H.map(p => {
          const l = hyp(p[0] - cx, p[1] - cz);
          return [cx + ((p[0] - cx) * (l - 0.4)) / l, cz + ((p[1] - cz) * (l - 0.4)) / l];
        }),
        seg = (x0, z0, x1, z1, w) => {
          const n = Math.max(1, Math.ceil(hyp(x1 - x0, z1 - z0) / 1.2));
          let k0 = -1;
          for (let k = 0; k <= n; k++) {
            const ok = k < n && road(lerp(x0, x1, (k + 0.5) / n), lerp(z0, z1, (k + 0.5) / n));
            if (ok && k0 < 0) k0 = k;
            if (!ok && k0 >= 0) {
              strip(lerp(x0, x1, k0 / n), lerp(z0, z1, k0 / n), lerp(x0, x1, k / n), lerp(z0, z1, k / n), w, YE);
              k0 = -1;
            }
          }
        };
      Q.forEach((p, i) => {
        const q = Q[(i + 1) % Q.length];
        seg(p[0], p[1], q[0], q[1], 0.18);
      });
      for (const t of [1, -1]) {
        const ux = (D[0] - D[1] * t) * 0.7071,
          uz = (D[1] + D[0] * t) * 0.7071;
        for (let c = -40; c <= 40; c += 2.1) {
          /* one slanted line, cut off at the border */ const px = cx - uz * c,
            pz = cz + ux * c,
            X = [];
          for (let i = 0; i < Q.length; i++) {
            const p = Q[i],
              q = Q[(i + 1) % Q.length],
              ex = q[0] - p[0],
              ez = q[1] - p[1],
              den = ux * ez - uz * ex;
            if (Math.abs(den) < 1e-6) continue;
            const s = ((p[0] - px) * ez - (p[1] - pz) * ex) / den,
              m = ((p[0] - px) * uz - (p[1] - pz) * ux) / den;
            if (m >= 0 && m < 1) X.push(s);
          }
          if (X.length < 2) continue;
          X.sort((p, q) => p - q);
          seg(px + ux * X[0], pz + uz * X[0], px + ux * X[X.length - 1], pz + uz * X[X.length - 1], 0.13);
        }
      }
      RPAINT.box.push([cx, cz]);
      cnt('yellow boxes');
    }
  }
  /* ---------- places at the kerb ---------- */
  function* bays() {
    for (const q of BUSN.stops) {
      yield;
      const e = MAP.edges[q.e.i ?? q.e],
        d = q.d;
      if (!e || e.cls > 3) continue;
      const s1 = Math.min(e.len - back(e, d) - 1, q.s + 2.5),
        s0 = Math.max(back(e, -d) + 1, s1 - 14.5);
      if (s1 - s0 < 9) continue;
      if (wl(e, d, (s0 + s1) / 2) < 3.4) continue;
      const at = (s, u) => {
          const c = laneAt(e, d, s, u, {});
          return [c.x, c.z];
        },
        A = at(s0, wl(e, d, s0) - 0.12),
        B = at(s0, wl(e, d, s0) - 2.95),
        C = at(s1, wl(e, d, s1) - 2.95),
        D = at(s1, wl(e, d, s1) - 0.12);
      if (![A, B, C, D].every(p => road(...p))) continue;
      strip(...A, ...B, 0.12, YE);
      strip(...B, ...C, 0.12, YE);
      strip(...C, ...D, 0.12, YE);
      for (const [t, s, W, H] of [
        ['बस', s0 + 1.6, 1.7, 2.1],
        ['BUS', s0 + 4.6, 1.8, 2.4],
      ])
        if (s + H < s1) {
          const c = laneAt(e, d, s, wl(e, d, s) - 1.55, {});
          word(t, c.x, c.z, c.dx, c.dz, W, H, YE);
        }
      cnt('bus bays');
    }
    const T = new Map();
    let n = 0;
    for (const p of PARKED) {
      if (!(n++ & 7)) yield;
      const S = VEH[p.type];
      if (!S || S.hl > 2.6 || S.hl < 1.2 || p.type === 'handcart') continue;
      const q = nearestEdge(p.x, p.z, 9, e => e.cls < 5);
      if (!q || q.e.cls > 3 || (p.type !== 'taxi' && hash(p.i * 7) > 0.7)) continue;
      const sx = Math.sin(p.yaw),
        sz = Math.cos(p.yaw);
      edgeAt(q.e, q.s, o);
      if (Math.abs(sx * o.dx + sz * o.dz) < 0.94) continue;
      let sd = 0;
      for (const k of [1, -1]) for (const u of [1.1, 1.5, 1.9]) if (!sd && !road(p.x + sz * u * k, p.z - sx * u * k)) sd = k;
      if (!sd) continue;
      const c = p.type === 'taxi' ? YE : WH;
      for (const f of [-1, 1]) {
        const x = p.x + sx * f * (S.hl + 0.42),
          z = p.z + sz * f * (S.hl + 0.42),
          x0 = x + sz * sd * (S.hw + 0.15),
          z0 = z - sx * sd * (S.hw + 0.15),
          x1 = x - sz * sd * (S.hw + 0.28),
          z1 = z + sx * sd * (S.hw + 0.28);
        if (road(x0, z0) && road(x1, z1)) {
          strip(x0, z0, x1, z1, 0.1, c);
          strip(x1, z1, x1 - sx * f * 1.1, z1 - sz * f * 1.1, 0.1, c);
        }
      }
      cnt(p.type === 'taxi' ? 'taxi places' : 'parking places');
      if (p.type === 'taxi') {
        const k = Math.round(p.x / 18) + ',' + Math.round(p.z / 18),
          l = T.get(k);
        if (l) l.push([p, sd]);
        else T.set(k, [[p, sd]]);
      }
    }
    for (const l of T.values()) {
      if (l.length < 2) continue;
      /* behind the last cab of the row */ let [p, sd] = l[0];
      const sx = Math.sin(p.yaw),
        sz = Math.cos(p.yaw);
      for (const [q, s] of l)
        if ((q.x - p.x) * sx + (q.z - p.z) * sz < 0) {
          p = q;
          sd = s;
        }
      const x = p.x - sx * 5.6,
        z = p.z - sz * 5.6;
      if (
        ![0, 1.2, 2.4].every(
          k => road(x + sx * k + sz * 0.85, z + sz * k - sx * 0.85) && road(x + sx * k - sz * 0.85, z + sz * k + sx * 0.85),
        ) ||
        (pkGrid && l.some(([q]) => q !== p && hyp(q.x - x - sx, q.z - z - sz) < 2.6))
      )
        continue;
      word('TAXI', x, z, sx, sz, 1.6, 2.2, YE);
      cnt('TAXI');
    }
  }
  function* job() {
    P = new Buf(Float32Array, 400000);
    M = new Buf(Uint8Array, 500000);
    I = new Buf(Uint32Array, 300000);
    v = 0;
    RPAINT.zeb.length = RPAINT.box.length = 0;
    ZG.m.clear();
    CLEAN.clear();
    for (const k in N) delete N[k];
    yield* zebras();
    yield* lanes();
    yield* across();
    yield* arrows();
    yield* boxes();
    yield* bays();
    CLEAN.clear();
  }
  const geometry = () => {
    const g = new THREE.BufferGeometry(),
      nn = new Int8Array(v * 4);
    for (let i = 0; i < v; i++) nn[i * 4 + 1] = 127;
    g.setAttribute('position', new THREE.BufferAttribute(P.out(), 3));
    g.setAttribute('aMark', new THREE.BufferAttribute(M.out(), 4, true));
    g.setAttribute('normal', new THREE.BufferAttribute(nn, 4, true));
    g.setIndex(new THREE.BufferAttribute(I.out(), 1));
    {
      const L = MAP.land;
      let x0 = 1e9,
        z0 = 1e9,
        x1 = -1e9,
        z1 = -1e9;
      for (let i = 0; i < L.length; i += 2) {
        x0 = Math.min(x0, L[i]);
        x1 = Math.max(x1, L[i]);
        z0 = Math.min(z0, L[i + 1]);
        z1 = Math.max(z1, L[i + 1]);
      }
      g.boundingSphere = new THREE.Sphere(new THREE.Vector3((x0 + x1) / 2, 0, (z0 + z1) / 2), hyp(x1 - x0, z1 - z0) / 2);
    }
    P = M = I = null;
    RPAINT.v = v;
    return g;
  };
  /* all of it at once, for tests */
  RPAINT.make = () => {
    const j = job();
    while (!j.next().done);
    return geometry();
  };
  /* In play it is done in slices of a millisecond and a half from the first picture on, which costs the loading nothing. Until it is complete the plain lines of 07_city.js and 14m_lights.js are seen, then all changes in one go */
  let work = null;
  const swap = () => {
    const m = new THREE.Mesh(geometry(), MAT.paint),
      old = scene.children.filter(q => q.material === MAT.paint);
    m.receiveShadow = true;
    m.layers.set(LAYER_NOREF);
    m.renderOrder = 7;
    scene.add(m);
    for (const q of old) {
      scene.remove(q);
      q.geometry.dispose();
    }
    if (RPAINT.sig.length) {
      SIG.zeb.length = 0;
      SIG.zeb.push(...RPAINT.sig);
    }
    RPAINT.mesh = m;
    RPAINT.done = true;
    work = null;
  };
  RPAINT.finish = () => {
    if (RPAINT.done) return;
    if (!work) work = job();
    while (!work.next().done);
    swap();
  };
  HOOK.draw.push(() => {
    if (RPAINT.done || !SIG.J || !SIG.J.length) return;
    if (!work) work = job();
    const t = performance.now();
    let end = false;
    do end = work.next().done;
    while (!end && performance.now() - t < 1.5);
    RPAINT.ms += performance.now() - t;
    if (end) swap();
  });
}
