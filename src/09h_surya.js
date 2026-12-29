/* ============================================================
   09h  SURYA CITYWORKS: the builder whose poster is the first thing you read when you come home by train. An invented firm: a sun of five
        bars is its mark, "Tomorrow belongs to everyone." its promise. This file: the plots, the sheet of pictures (posters, signs, what the
        neighbours painted), and the hoardings themselves. 09i: the building site by the railway, 09j: the glass house at the end of Marine
        Drive, 09k: Chandan Lane behind its blue fence, 16k: who works there and what moves
   ============================================================ */
/* two plots, each with its own frame: +z to the street, +x to the right of somebody who looks out on it. B: site between Maharshi Karve Road and the Girgaon lanes, H: headquarters */
const SCW = { B: { x: -204.0, z: -1364.4, yaw: 5.32 }, H: { x: -585.6, z: 1000.2, yaw: 4.024 }, cell: {}, hoard: [], tex: null, light: 1 };
for (const P of [SCW.B, SCW.H]) {
  P.c = Math.cos(P.yaw);
  P.s = Math.sin(P.yaw);
  P.w = (x, z) => [P.x + x * P.c + z * P.s, P.z - x * P.s + z * P.c];
  P.l = (x, z) => {
    const a = x - P.x,
      b = z - P.z;
    return [a * P.c - b * P.s, a * P.s + b * P.c];
  };
}
/* one sheet of pictures for everything that is printed or painted, made by build/surya_art.py from photographs of the game itself: name x y width height */
const SCPLACES =
  'sheet 2048 2304 0 0|big 0 0 2048 896|s0 0 898 682 298|s1 683 898 682 298|s2 1366 898 682 298|f0 0 1198 511 232|f1 512 1198 511 232|f2 1024 1198 511 232|f3 1536 1198 511 232|p0 0 1432 340 340|p1 341 1432 340 340|p2 682 1432 340 340|p3 1023 1432 340 340|yes 1364 1432 340 340|no 1705 1432 340 340|name 0 1774 1024 128|one 1026 1774 680 128|safe 1710 1774 338 212|gate 0 1904 680 96|live 684 1904 1022 118|hq 0 2002 680 120|lift 684 2024 1022 118|mark 1710 1988 156 156|six 1870 1988 178 76|nine 1870 2066 178 76|gate2 0 2146 338 54|office 340 2146 338 54|plate 680 2146 512 150|notice 1194 2146 200 150|lane 1396 2146 512 150|room9 1910 2146 138 140';
{
  const L = SCPLACES.split('|').map(q => q.split(' ')),
    [, S, T] = L[0];
  for (const [n, x, y, w, h] of L.slice(1)) SCW.cell[n] = [x / S, y / T, w / S, h / T];
}
/* the picture itself comes from build/pack/surya.txt; where there is no browser to unpack it the boards stay grey */
async function scPictures() {
  if (!SCW.tex || SCW.has) return;
  SCW.has = 1;
  try {
    const im = await createImageBitmap(new Blob([await assetBytes('surya')], { type: 'image/avif' }), {
        imageOrientation: 'flipY',
        premultiplyAlpha: 'none',
      }),
      t = SCW.tex;
    t.dispose();
    t.isDataTexture = false;
    t.image = im;
    t.needsUpdate = true;
  } catch (e) {
    SCW.has = 2;
  }
}
/* printed sheets: no chips and rust as on the painted shop boards, but the slack of a cloth stretched on a frame, dust that the rain has drawn down, light from the lamps above */
function scSign() {
  if (SCW.tex) return;
  const d = new Uint8Array(16).fill(140),
    t = (SCW.tex = new THREE.Texture({ data: d, width: 2, height: 2 }));
  t.isDataTexture = true;
  t.flipY = false;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  SCW.print = patch(std({ map: t, roughness: 0.46, side: THREE.DoubleSide }), 'scprint', {
    vp: 'attribute float aGlow; varying float vGl;',
    vb: 'vGl=aGlow;',
    fp: 'varying float vGl;' + COTAN,
    map: `#include <map_fragment>
 vec2 pq_=vec2(vWPos.x*.71+vWPos.z*.70,vWPos.y); float du_=texture2D(uNoise,vec2(pq_.x*.21,pq_.y*.012)).r,dv_=texture2D(uNoise,pq_*.05).r; diffuseColor.rgb*=mix(1.,.80+.24*du_,.8)*(.93+.12*dv_);`,
    norm: 'float ra_=texture2D(uNoise,pq_*vec2(.055,.035)).r,rb_=texture2D(uNoise,pq_*vec2(.055,.035)+vec2(.017,0.)).r,rc_=texture2D(uNoise,pq_*vec2(.055,.035)+vec2(0.,.017)).r; normal=bumpN(normal,-vViewPosition,pq_,vec2(ra_-rb_,ra_-rc_)*1.6,1.);',
    rough: 'if(!gl_FrontFacing) diffuseColor.rgb=vec3(.10,.10,.105);',
    emis: 'if(gl_FrontFacing) totalEmissiveRadiance+=diffuseColor.rgb*vGl*uGlow;',
  });
}

/* ---------- room for it. Eleven old houses between road and lane are gone; one in the middle of the row still stands, its people have not signed ---------- */
const SCB = {
  x0: -53.4,
  x1: 53.4,
  z0: -92,
  own: [-10.5, 1.7],
  way: [23.2, 29.4, -112],
  hoard: { x: -38, z: -13.4, y0: 16, h: 10.5, hw: 12, r: 7.35, leg: 10.2 },
};
/* a ring minus a convex plot Q: the pieces that stay (checked against a geometry library: same area to 0.004 square metres) */
function ringCut(r, Q) {
  const n = r.length / 2,
    area = P => {
      let a = 0;
      for (let i = 0; i < P.length; i++) {
        const p = P[i],
          q = P[(i + 1) % P.length];
        a += p[0] * q[1] - q[0] * p[1];
      }
      return a / 2;
    },
    R = Array.from({ length: n }, (_, i) => [r[i * 2], r[i * 2 + 1]]),
    flip = area(R) < 0;
  if (flip) R.reverse();
  if (area(Q) < 0) Q = Q.slice().reverse();
  const m = Q.length,
    E = [];
  /* where the ring crosses the plot, in the order of the ring; w = how far round the plot, out = the ring leaves the plot here */ for (
    let i = 0;
    i < n;
    i++
  ) {
    const p = R[i],
      q = R[(i + 1) % n],
      C = [];
    for (let j = 0; j < m; j++) {
      const a = Q[j],
        b = Q[(j + 1) % m],
        dx = q[0] - p[0],
        dz = q[1] - p[1],
        ex = b[0] - a[0],
        ez = b[1] - a[1],
        D = dx * ez - dz * ex;
      if (Math.abs(D) < 1e-9) continue;
      const t = ((a[0] - p[0]) * ez - (a[1] - p[1]) * ex) / D,
        u = ((a[0] - p[0]) * dz - (a[1] - p[1]) * dx) / D;
      if (t > 0 && t <= 1 && u >= 0 && u < 1) C.push({ i, t, w: j + u, p: [p[0] + dx * t, p[1] + dz * t], out: D > 0 });
    }
    C.sort((a, b) => a.t - b.t);
    E.push(...C);
  }
  if (E.length < 2) return [r];
  const S = E.filter(e => e.out),
    T = [];
  for (const s0 of S) {
    if (s0.used) continue;
    const P = [];
    let s = s0;
    do {
      s.used = true;
      P.push(s.p);
      const e = E[(E.indexOf(s) + 1) % E.length];
      for (let i = (s.i + 1) % n, g = 0; g++ <= n; i = (i + 1) % n) {
        if (e.i === (i + n - 1) % n && (e.i !== s.i || e.t > s.t || g > 1)) break;
        P.push(R[i]);
      }
      P.push(e.p);
      /* back along the edge of the plot, against its sense, to the next place where the ring leaves it */ let b = null,
        bd = 1e9;
      for (const q of S) {
        const d = (((e.w - q.w) % m) + m) % m;
        if (d < bd) {
          bd = d;
          b = q;
        }
      }
      for (let c = Math.ceil(e.w) - 1, g = 0; g < m; c--, g++) {
        const d = e.w - c;
        if (d >= bd) break;
        if (d > 0) P.push(Q[((c % m) + m) % m]);
      }
      s = b;
    } while (s !== s0);
    T.push(P);
  }
  return T.filter(P => Math.abs(area(P)) > 4).map(P => {
    if (flip) P.reverse();
    return Float32Array.from(P.flat());
  });
}
{
  const P = SCW.B,
    B = SCB;
  clearPlot(P.x, P.z, P.yaw, B.x0, B.z0, B.own[0], 0.4, -0.6);
  clearPlot(P.x, P.z, P.yaw, B.own[1], B.z0, B.x1, 0.4, -0.6);
  /* the solid middle of the block gets a hole, and a way through to the end of the lane behind */ const rect = (a, b, c, d) => [
      P.w(a, d),
      P.w(c, d),
      P.w(c, b),
      P.w(a, b),
    ],
    I = [],
    F = [];
  MAP.infill.forEach((r, q) => {
    let L = [r];
    let x = r[0] - P.x,
      z = r[1] - P.z;
    if (x * x + z * z < 4e5)
      for (const Q of [rect(B.x0, B.z0, B.x1, 2), rect(B.way[0], B.way[2], B.way[1], B.z0 + 1)]) L = L.flatMap(k => ringCut(k, Q));
    for (const k of L) {
      I.push(k);
      F.push(MAP.infF[q]);
    }
  });
  MAP.infill = I;
  MAP.infF = Uint8Array.from(F);
  const [x, z] = P.w(0, -46);
  LMK.suryaone = { x, z, r: 66 };
}
/* the bare sides of the three neighbours are party walls that nobody was meant to see: no windows, no balconies. 09i shows the marks of the rooms that hung there */
{
  const f = streetFrontage;
  streetFrontage = function () {
    f();
    const P = SCW.B;
    for (let i = 0; i < MAP.nb; i++) {
      if (Math.abs(MAP.bx[i] - P.x) > 70 || Math.abs(MAP.bz[i] - P.z) > 70) continue;
      const [x, z] = P.l(MAP.bx[i], MAP.bz[i]);
      if (z < -9 || z > 0) continue;
      const l = Math.abs(x + 59.2) < 2,
        m = Math.abs(x + 4.4) < 2,
        r = Math.abs(x - 59.4) < 2.5;
      if (l || m) {
        MAP.bg[i] &= ~BF.RR;
      }
      if (r || m) {
        MAP.bg[i] &= ~BF.RL;
      }
      if (m) {
        if (FRONT.back) FRONT.back[i] = 0;
        SCB.last = i;
      }
    }
  };
}

/* ---------- a printed face: brighter under every lamp of the row above it. (x, z) middle, a = where it looks, y0 = lower edge, hw = half its width ---------- */
function scFace(S, x, y0, z, a, hw, h, cell, o = {}) {
  const nx = Math.sin(a),
    nz = Math.cos(a),
    rx = nz,
    rz = -nx,
    r = uvOf(SCW.cell[cell]),
    nl = o.lamps ?? 6,
    nu = nl ? nl * 3 : 1,
    nv = nl ? 6 : 1,
    b = S.v,
    e = o.glow ?? 0.85;
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const u = i / nu,
        v = j / nv,
        d = (1 - v) * h,
        c = nl ? 0.5 + 0.5 * Math.cos((u * nl - 0.5) * TAU) : 1,
        k = nl ? e * (0.4 + 0.6 * Math.exp(-d / 5.5) * (0.62 + 0.38 * c * Math.exp(-d / 3))) : e;
      S.p.p3(x + rx * (u * 2 - 1) * hw, y0 + v * h, z + rz * (u * 2 - 1) * hw);
      S.n.p3(nx, 0, nz);
      S.u.p2(lerp(r[0], r[2], u), lerp(r[1], r[3], v));
      S.g.p1(k);
    }
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const q = b + j * (nu + 1) + i;
      S.ix.p3(q, q + 1, q + nu + 2);
      S.ix.p3(q, q + nu + 2, q + nu + 1);
    }
  S.v += (nu + 1) * (nv + 1);
}
/* the mark in the round, standing on an edge: a sun of five bars over a line, thick enough to be seen from the side. r = height of the middle bar; in the current frame, looking along +z */
function scCrest(g, r, em = 0.5) {
  const t = r * 0.07,
    bar = (x, y0, y1, w, z) => {
      const c = Math.min(w, (y1 - y0) / 2) * 0.45,
        P = [
          [x - w, y0 + c],
          [x - w + c * 0.3, y0 + c * 0.3],
          [x - w + c, y0],
          [x + w - c, y0],
          [x + w - c * 0.3, y0 + c * 0.3],
          [x + w, y0 + c],
          [x + w, y1 - c],
          [x + w - c * 0.3, y1 - c * 0.3],
          [x + w - c, y1],
          [x - w + c, y1],
          [x - w + c * 0.3, y1 - c * 0.3],
          [x - w, y1 - c],
        ];
      g.extrude(P, [], -z, z, true);
    };
  g.mat(K.ceramic, [1, 0.62, 0.18], 0.35, 0, em);
  for (let q = -2; q <= 2; q++) bar(q * r * 0.27, r * 0.22, r * 0.22 + r * Math.sqrt(1 - (q / 2.6) ** 2), r * 0.095, t);
  g.mat(K.ceramic, [0.95, 0.94, 0.9], 0.35, 0, em * 0.8);
  bar(0, 0, r * 0.1, r * 0.67, t);
}
const scBlue = g => g.mat(K.plain, 0x17324c, 0.42, 0.2),
  scZinc = (g, k = 1) => g.mat(K.galv, [0.58 * k, 0.6 * k, 0.61 * k], 0.5, 0.5);
/* a frame round a face with purlins on its back; the current frame looks along +z, x to the right, y = 0 at the lower edge */
function scFrame(g, hw, h, fine) {
  scBlue(g);
  const t = 0.16;
  g.box(-hw - t, -t, -0.22, hw + t, 0, 0.06);
  g.box(-hw - t, h, -0.22, hw + t, h + t, 0.06);
  g.box(-hw - t, 0, -0.22, -hw, h, 0.06, 'td');
  g.box(hw, 0, -0.22, hw + t, h, 0.06, 'td');
  if (!fine) return;
  scZinc(g, 0.8);
  for (let i = 1; i < 8; i++) g.box(-hw, (h * i) / 8 - 0.04, -0.2, hw, (h * i) / 8 + 0.04, -0.06, 'lr');
  for (let i = 0; i <= 8; i++) {
    const x = lerp(-hw + 0.1, hw - 0.1, i / 8);
    g.box(x - 0.06, 0, -0.4, x + 0.06, h, -0.2, 'td');
  }
}
/* lamps on goose necks along the upper edge, a walkway with a rail along the lower one */
function scLamps(g, hw, h, n) {
  for (let i = 0; i < n; i++) {
    const x = (((i + 0.5) / n) * 2 - 1) * hw;
    scZinc(g, 0.5);
    g.tube(
      [
        [x, h + 0.1, -0.1],
        [x, h + 0.75, 0.5],
        [x, h + 0.85, 1.7],
        [x, h + 0.62, 2.15],
      ],
      0.035,
      5,
    );
    g.mat(K.metal, 0x23282c, 0.5, 0.4);
    g.box(x - 0.34, h + 0.46, 1.98, x + 0.34, h + 0.66, 2.34);
    g.mat(K.ceramic, 0xfff2d8, 0.3, 0, 0.9);
    g.quad([x - 0.28, h + 0.455, 2.02], [x + 0.28, h + 0.455, 2.02], [x + 0.28, h + 0.455, 2.3], [x - 0.28, h + 0.455, 2.3]);
  }
}
function scWalk(g, hw, n) {
  g.mat(K.galv, [0.42, 0.43, 0.44], 0.6, 0.45);
  g.box(-hw - 0.3, -0.42, 0.1, hw + 0.3, -0.36, 1.05);
  scZinc(g, 0.7);
  for (let i = 0; i <= n; i++) {
    const x = lerp(-hw - 0.25, hw + 0.25, i / n);
    g.tube(
      [
        [x, -0.36, 1.02],
        [x, 0.72, 1.02],
      ],
      0.024,
      4,
    );
    g.tube(
      [
        [x, -0.4, 1.0],
        [x, -1.35, -0.1],
      ],
      0.035,
      4,
    );
  }
  for (const y of [0.18, 0.72])
    g.tube(
      [
        [-hw - 0.28, y, 1.02],
        [hw + 0.28, y, 1.02],
      ],
      0.024,
      4,
    );
}
const scRung = (g, x, z, y0, y1, a = 0) => {
  g.push();
  g.sub(x, 0, z, a);
  scZinc(g, 0.75);
  for (const s of [-1, 1])
    g.tube(
      [
        [s * 0.22, y0, 0],
        [s * 0.22, y1, 0],
      ],
      0.026,
      4,
    );
  for (let y = y0 + 0.3; y < y1; y += 0.34)
    g.tube(
      [
        [-0.22, y, 0],
        [0.22, y, 0],
      ],
      0.014,
      3,
    );
  for (let y = y0 + 2.6; y < y1; y += 1.1)
    g.tube(
      Array.from({ length: 7 }, (_, i) => [Math.sin((i / 6) * PI - PI / 2) * 0.36, y, Math.cos((i / 6) * PI - PI / 2) * 0.6]),
      0.014,
      3,
    );
  for (let i = 1; i < 4; i++)
    g.tube(
      [
        [Math.sin((i / 4) * PI - PI / 2) * 0.36, y0 + 2.6, Math.cos((i / 4) * PI - PI / 2) * 0.6],
        [Math.sin((i / 4) * PI - PI / 2) * 0.36, y1 - 0.6, Math.cos((i / 4) * PI - PI / 2) * 0.6],
      ],
      0.012,
      3,
    );
  g.pop();
};

/* ---------- the great one: three posters round a steel tower. One looks up the line at the trains that come in, one at the station and the road, one over the site into the lanes ---------- */
const SCA = [-PI / 3, PI / 3, PI];
function scBigFar(g, S) {
  const H = SCB.hoard,
    P = SCW.B;
  for (const a of SCA) {
    const x = H.x + Math.sin(a) * H.r,
      z = H.z + Math.cos(a) * H.r,
      [X, Z] = P.w(x, z);
    scFace(S, X, H.y0 + CURB, Z, a + P.yaw, H.hw, H.h, 'big', { glow: 0.95 });
    g.push();
    g.sub(x, H.y0, z, a);
    scFrame(g, H.hw, H.h, false);
    g.push();
    g.sub(0, H.h + 0.1, -0.1);
    scCrest(g, 3.3, 0.08);
    g.pop();
    g.pop();
  }
  /* three legs, rings, crosses */ const V = [0, TAU / 3, -TAU / 3].map(a => [H.x + Math.sin(a) * H.leg, H.z + Math.cos(a) * H.leg]);
  scBlue(g);
  for (const [x, z] of V) {
    g.lathe(
      x,
      z,
      [
        [0.62, 0],
        [0.62, 0.5],
        [0.34, 0.62],
        [0.34, H.y0 + H.h - 0.4],
      ],
      10,
    );
  }
  const Y = [0.6, 5.6, 10.6, 15.6];
  for (let i = 0; i < 3; i++) {
    const p = V[i],
      q = V[(i + 1) % 3];
    for (let k = 0; k < 4; k++) {
      if (k)
        g.tube(
          [
            [p[0], Y[k], p[1]],
            [q[0], Y[k], q[1]],
          ],
          0.13,
          5,
        );
      if (k < 3) {
        g.tube(
          [
            [p[0], Y[k], p[1]],
            [q[0], Y[k + 1], q[1]],
          ],
          0.085,
          4,
        );
        g.tube(
          [
            [q[0], Y[k], q[1]],
            [p[0], Y[k + 1], p[1]],
          ],
          0.085,
          4,
        );
      }
    }
  }
}
function scBigFine(g) {
  const H = SCB.hoard;
  for (const a of SCA) {
    g.push();
    g.sub(H.x + Math.sin(a) * H.r, H.y0, H.z + Math.cos(a) * H.r, a);
    scZinc(g, 0.8);
    for (let i = 1; i < 8; i++) g.box(-H.hw, (H.h * i) / 8 - 0.04, -0.2, H.hw, (H.h * i) / 8 + 0.04, -0.06, 'lr');
    for (let i = 0; i <= 8; i++) {
      const x = lerp(-H.hw + 0.1, H.hw - 0.1, i / 8);
      g.box(x - 0.06, 0, -0.4, x + 0.06, H.h, -0.2, 'td');
    }
    scLamps(g, H.hw, H.h, 6);
    scWalk(g, H.hw, 12);
    g.pop();
  }
  const [lx, lz] = [H.x + Math.sin(TAU / 3) * H.leg, H.z + Math.cos(TAU / 3) * H.leg];
  scRung(g, lx + 0.1, lz - 0.72, 0.2, H.y0 - 0.3, PI);
  /* concrete feet, a switch box, the number of the board */ g.mat(K.concrete, 0xcfc8ba, 0.6);
  for (const a of [0, TAU / 3, -TAU / 3]) g.bx(H.x + Math.sin(a) * H.leg, 0, H.z + Math.cos(a) * H.leg, 2.1, 0.34, 2.1, 'd');
  g.mat(K.plain, 0x7f8a8c, 0.5, 0.3);
  g.bx(H.x + 0.1, 0.9, H.z + H.leg - 0.55, 0.6, 1.0, 0.3);
}
/* ---------- three smaller ones on single poles: where the road leaves the sea, at the foot of the flyover, and high above the crossing at the end of the lane where Rathod Motors stands.
   [x, z, where it looks, height of the lower edge, picture in front, picture behind, how far the board sits beside its pole] ---------- */
const SCH = [
  [-624, -1654, 2.5, 8.6, 's0', 's2'],
  [-247.2, -1058.8, 0.52, 8.6, 's1', 's0'],
  [199.5, -1085.5, -1.422, 14.2, 'big', 's2', -3.8],
];
/* a palm would hide the second board */ clearPlot(-245.9, -1053.4, 0, -0.5, -0.5, 0.5, 0.5, 0);
/* the third one stands in the middle of a crossing: a round island with a painted kerb round its foot */
function scIsle(g, x, z, r = 1.5) {
  g.at(x, 0, z, 0);
  const n = 16,
    P = (i, k, y) => {
      const a = (i / n) * TAU;
      return [Math.sin(a) * k, y, Math.cos(a) * k];
    };
  for (let i = 0; i < n; i++) {
    g.mat(K.concrete, i & 1 ? 0x2b2a28 : 0xf0c030, 0.6);
    g.quad(P(i, r, -0.02), P(i + 1, r, -0.02), P(i + 1, r, 0.19), P(i, r, 0.19));
    g.quad(P(i, r, 0.19), P(i + 1, r, 0.19), P(i + 1, r - 0.16, 0.19), P(i, r - 0.16, 0.19));
  }
  g.mat(K.sand, [0.46, 0.36, 0.27], 0.95);
  g.disc(0, 0.165, 0, r - 0.15, n);
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9 + 0.3;
    g.mat(K.grass, [0.75, 1, 0.6], 0.9);
    g.ball(Math.sin(a) * 1.18, 0.12, Math.cos(a) * 1.18, 0.24, 0.3, 7, 3, null, 0);
  }
}
function scPole(g, S, q) {
  const [x, z, a, y0, f, b, off = 0] = q,
    hw = 6,
    h = 5.25,
    X = x + Math.cos(a) * off,
    Z = z - Math.sin(a) * off;
  g.at(x, CURB, z, a);
  scBlue(g);
  g.lathe(
    0,
    0,
    [
      [0.95, 0],
      [0.95, 0.28],
      [0.56, 0.42],
      [0.5, y0 - 0.2],
      [0.46, y0 + h * 0.8],
    ],
    14,
  );
  scRung(g, 0.1, -0.62, 2.6, y0 - 0.3, PI);
  g.push();
  g.sub(off, 0, 0);
  scBlue(g);
  g.box(-hw * 0.84, y0 - 0.52, -0.34, hw * 0.84, y0 - 0.06, 0.34);
  for (const s of [0, 1]) {
    g.push();
    g.sub(0, y0, 0, s * PI);
    g.push();
    g.sub(0, 0, 0.62);
    scFrame(g, hw, h, false);
    scLamps(g, hw, h, 4);
    scWalk(g, hw, 7);
    g.pop();
    g.pop();
    const n = a + s * PI;
    scFace(S, X + Math.sin(n) * 0.64, y0 + CURB, Z + Math.cos(n) * 0.64, n, hw, h, s ? b : f, { lamps: 4, glow: 0.9 });
  }
  scBlue(g);
  g.box(-hw - 0.16, y0 - 0.16, -0.42, -hw, y0 + h + 0.16, 0.42);
  g.box(hw, y0 - 0.16, -0.42, hw + 0.16, y0 + h + 0.16, 0.42);
  g.box(-hw, y0 + h, -0.42, hw, y0 + h + 0.16, 0.42);
  g.pop();
}
