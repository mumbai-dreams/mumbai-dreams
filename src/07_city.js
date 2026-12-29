/* ============================================================
   07  CITY: roads, kerbs, blocks and every building from the real street plan
   ============================================================ */
const BAY = [3.6, 3.4, 3.7, 2.9, 3.3, 3.6, 3.2, 5.2],
  FHT = [3.25, 3.7, 4.0, 3.1, 3.05, 3.4, 3.5, 4.6],
  GHT = [3.7, 4.2, 4.6, 3.9, 3.6, 4.6, 5, 4.6];
const TINT = [
  ['#fbeecb', '#f8dfa0', '#f6d0ac', '#cfe6cc', '#c0dcec', '#fdf8ee', '#f1bfac', '#dbe5a9', '#eabf7a', '#fdf3dc'] /* deco */,
  ['#f3e0b4', '#e5c284', '#c8dcc0', '#b2cee0', '#e8ad95', '#f4d789', '#e0d9cb', '#b5cf99', '#f8f1e2', '#efc9a0'] /* colonial */,
  ['#ffffff', '#f6ede0', '#efe6d8', '#fff3e0'] /* gothic stone */,
  ['#d9e6de', '#9dd0be', '#a6cbea', '#f2d27e', '#e49f8a', '#c2b7e2', '#eeddb8', '#a5cf91', '#f1c270', '#f5efe0'] /* chawl */,
  [
    '#f8f3e8',
    '#eed6a2',
    '#b2d5e4',
    '#f2b8a4',
    '#c0dfb0',
    '#f7dd8a',
    '#cfc5ea',
    '#f0cfae',
    '#a6c8d8',
    '#f4c6b8',
    '#cdd7a9',
    '#fcf7ee',
    '#e3a272',
    '#9ac9b3',
    '#f8e6c4',
  ] /* flats */,
  ['#efece5', '#dadedd', '#cdd8de', '#ecdfc2', '#c3cbce', '#e6cfb0'],
  ['#ffffff', '#dfeef2', '#efe4d4'],
  ['#ffffff', '#dad1c6', '#cbbaaa'],
].map(a => a.map(srgb));
const BF = { R: 1, L: 2, B: 4, RR: 8, RL: 16, SHOP: 32, ARC: 64, MAR: 128 };
function bInfo(i) {
  const st = MAP.bs[i],
    fl = MAP.bf[i],
    w = MAP.bw[i],
    d = MAP.bd[i],
    sd = Math.floor(hash(i * 7 + 3) * 65535),
    gh = GHT[st] + (st === 0 && MAP.bg[i] & 128 ? 0.5 : 0),
    fh = FHT[st];
  const fg = MAP.bg[i],
    T = TINT[st],
    zn = MAP.bzn[i];
  return {
    i,
    x: MAP.bx[i],
    z: MAP.bz[i],
    yaw: MAP.bYaw[i],
    w,
    d,
    st,
    zn,
    fl,
    fg,
    sd,
    gh,
    fh,
    H: gh + (fl - 1) * fh,
    nb: Math.max(1, Math.round(w / BAY[st])),
    nd: Math.max(1, Math.round(d / BAY[st])),
    tint: T[sd % T.length],
    tile: (st === 3 || st === 1) && fl <= 4 && (sd >> 5) % 100 < (zn === ZN.fort ? 34 : 46),
    marine: !!(fg & 128) && st === 0,
    tower: fl > 9,
  };
}
/* facade builder: walls carry (bay, floor) coordinates so the shader can light each room */
class FB {
  constructor() {
    this.p = new Buf(Float32Array, 12000);
    this.n = new Buf(Int8Array, 16000);
    this.u = new Buf(Float32Array, 8000);
    this.t = new Buf(Uint8Array, 16000);
    this.l = new Buf(Uint8Array, 16000);
    this.e = new Buf(Float32Array, 12000);
    this.top = 1e4;
    this.age = 0;
    this.ix = new Buf(Uint32Array, 9000);
    this.v = 0;
  }
  vx(x, y, z, nx, ny, nz, u, v, lay, kind, tint, sd, lit, asp = 64, cw = 3.5) {
    this.p.p3(x, y, z);
    this.n.p4(nx * 127, ny * 127, nz * 127, 0);
    this.u.p2(u, v);
    this.t.p4(Math.min(255, tint[0] * 255), Math.min(255, tint[1] * 255), Math.min(255, tint[2] * 255), sd & 255);
    this.l.p4(lay, kind, lit * 127, asp);
    this.e.p3(this.top, cw, this.age);
    return this.v++;
  }
  wall(x0, z0, x1, z1, y0, y1, u0, u1, v0, v1, lay, kind, tint, sd, lit = 1) {
    /* asp: how wide a painted cell is against its height, so rooms and shops traced behind it keep straight lines */ const dx = x1 - x0,
      dz = z1 - z0,
      l = hyp(dx, dz) || 1,
      nx = -dz / l,
      nz = dx / l,
      b = this.v,
      asp = clamp(Math.round((64 * (l / (Math.abs(u1 - u0) || 1))) / ((y1 - y0) / (Math.abs(v1 - v0) || 1))), 1, 255),
      cw = l / (Math.abs(u1 - u0) || 1);
    this.vx(x0, y0, z0, nx, 0, nz, u0, v0, lay, kind, tint, sd, lit, asp, cw);
    this.vx(x1, y0, z1, nx, 0, nz, u1, v0, lay, kind, tint, sd, lit, asp, cw);
    this.vx(x1, y1, z1, nx, 0, nz, u1, v1, lay, kind, tint, sd, lit, asp, cw);
    this.vx(x0, y1, z0, nx, 0, nz, u0, v1, lay, kind, tint, sd, lit, asp, cw);
    this.ix.p3(b, b + 1, b + 2);
    this.ix.p3(b, b + 2, b + 3);
  }
  face(P, U, n, lay, kind, tint, sd) {
    const b = this.v;
    for (let k = 0; k < P.length; k++) this.vx(P[k][0], P[k][1], P[k][2], n[0], n[1], n[2], U[k][0], U[k][1], lay, kind, tint, sd, 1);
    for (let k = 1; k < P.length - 1; k++) this.ix.p3(b, b + k, b + k + 1);
  }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.p.out(), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(this.n.out(), 4, true));
    g.setAttribute('aUv', new THREE.BufferAttribute(this.u.out(), 2));
    g.setAttribute('aTint', new THREE.BufferAttribute(this.t.out(), 4, true));
    g.setAttribute('aLay', new THREE.BufferAttribute(this.l.out(), 4, true));
    g.setAttribute('aEx', new THREE.BufferAttribute(this.e.out(), 3));
    g.setIndex(new THREE.BufferAttribute(this.v < 65536 ? Uint16Array.from(this.ix.out()) : this.ix.out(), 1));
    g.computeBoundingSphere();
    return g;
  }
}
const STL = [FL.deco, FL.col, FL.goth, FL.chawl, FL.plain, FL.office, FL.glass, FL.ware],
  WHITE = [1, 1, 1];
function baseBuilding(F, b) {
  {
    /* some are freshly painted, some have not been touched for thirty monsoons */ const h = hash(b.sd * 3 + 11);
    F.age = b.st === 6 ? 0.05 : h < 0.24 ? h * 0.5 : h < 0.74 ? 0.22 + (h - 0.24) * 0.8 : 0.66 + (h - 0.74) * 1.3;
    F.top = CURB - 0.05 + b.H;
  }
  const { x, z, w, d, fg, sd, gh, fh, fl, nb, nd, tint, st } = b,
    c = Math.cos(b.yaw),
    s = Math.sin(b.yaw),
    P = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c],
    hw = w / 2,
    hd = d / 2,
    y0 = CURB - 0.05,
    yg = y0 + gh,
    yt = yg + (fl - 1) * fh;
  const lay = st === 4 && sd & 64 ? FL.plain2 : STL[st],
    uo = sd & 3,
    vo = (sd >> 2) & 3,
    FLp = P(-hw, hd),
    FR = P(hw, hd),
    BR = P(hw, -hd),
    BL = P(-hw, -hd),
    sideLay = b.tower || st === 7 ? lay : FL.side;
  /* front, street level */
  if (fg & BF.SHOP) {
    const n = Math.max(1, Math.round(w / 3.5));
    for (let k = 0; k < n; k++) {
      const a = P(-hw + (w * k) / n, hd),
        e = P(-hw + (w * (k + 1)) / n, hd),
        cc = Math.floor(hash(sd + k * 17) * 16),
        cx = cc & 3,
        cy = cc >> 2;
      F.wall(a[0], a[1], e[0], e[1], y0, yg, cx, cx + 1, cy, cy + 1, FL.shop, 1, WHITE, sd + k * 5);
    }
  } else if (st === 7) F.wall(FLp[0], FLp[1], FR[0], FR[1], y0, yg, uo, uo + nb, 0, 1, lay, 0, tint, sd, 0.3);
  else F.wall(FLp[0], FLp[1], FR[0], FR[1], y0, yg, uo, uo + nb, (sd >> 4) & 3, ((sd >> 4) & 3) + 1, FL.ground, 0, tint, sd, 0.8);
  if (fg & BF.ARC) {
    const o = 2.45,
      a = P(-hw, hd + o),
      e = P(hw, hd + o);
    F.wall(a[0], a[1], e[0], e[1], yg, yt, uo, uo + nb, vo, vo + fl - 1, lay, 0, tint, sd);
    F.wall(e[0], e[1], FR[0], FR[1], yg, yt, 0, 1, 0, fl - 1, FL.side, 0, tint, sd, 0.2);
    F.wall(FLp[0], FLp[1], a[0], a[1], yg, yt, 0, 1, 0, fl - 1, FL.side, 0, tint, sd, 0.2);
    F.face(
      [
        [a[0], yt + 0.03, a[1]],
        [e[0], yt + 0.03, e[1]],
        [FR[0], yt + 0.03, FR[1]],
        [FLp[0], yt + 0.03, FLp[1]],
      ],
      [
        [0, 0],
        [w / 5, 0],
        [w / 5, 0.5],
        [0, 0.5],
      ],
      [0, 1, 0],
      FL.roof,
      2,
      WHITE,
      sd,
    );
  } else if (fl > 1) F.wall(FLp[0], FLp[1], FR[0], FR[1], yg, yt, uo, uo + nb, vo, vo + fl - 1, lay, 0, tint, sd);
  const side = (A, B, n, on, road) => {
    if (!on && !b.tower) {
      /* party wall: still close it, cheap */ F.wall(A[0], A[1], B[0], B[1], y0, yt, 0, n, 0, fl, FL.side, 0, tint, sd + 9, 0.5);
      return;
    }
    const L = road ? lay : sideLay;
    if (road) {
      F.wall(A[0], A[1], B[0], B[1], y0, yg, uo, uo + n, 1, 2, FL.ground, 0, tint, sd + 3, 0.8);
      F.wall(A[0], A[1], B[0], B[1], yg, yt, uo, uo + n, vo, vo + fl - 1, L, 0, tint, sd + 3);
    } else F.wall(A[0], A[1], B[0], B[1], y0, yt, uo, uo + n, vo, vo + fl, L, 0, tint, sd + 3, 0.8);
  };
  side(FR, BR, nd, fg & BF.R, fg & BF.RR);
  side(BR, BL, nb, fg & BF.B, FRONT.back && FRONT.back[b.i]);
  side(BL, FLp, nd, fg & BF.L, fg & BF.RL);
  const rt = [tint[0] * 0.8, tint[1] * 0.8, tint[2] * 0.8];
  if (b.tile) {
    /* pitched clay-tile roof */ const h = Math.min(w, d) * 0.3,
      ov = 0.5,
      along = w >= d,
      q = (a, e) => P(a, e),
      y = yt;
    if (along) {
      const A = q(-hw - ov, hd + ov),
        B = q(hw + ov, hd + ov),
        C = q(hw + ov, -hd - ov),
        D = q(-hw - ov, -hd - ov),
        E = q(-hw - ov, 0),
        G = q(hw + ov, 0),
        L = w / 6.4,
        k = hyp(hd, h) / 6.4;
      const n1 = [s * h, hd, c * h].map(v => v / hyp(h, hd)),
        n2 = [-n1[0], n1[1], -n1[2]];
      F.face(
        [
          [A[0], y - 0.15, A[1]],
          [B[0], y - 0.15, B[1]],
          [G[0], y + h, G[1]],
          [E[0], y + h, E[1]],
        ],
        [
          [0, 0],
          [L, 0],
          [L, k],
          [0, k],
        ].map(p => [p[0] * 4, p[1] * 4]),
        n1,
        FL.tile,
        2,
        WHITE,
        sd,
      );
      F.face(
        [
          [C[0], y - 0.15, C[1]],
          [D[0], y - 0.15, D[1]],
          [E[0], y + h, E[1]],
          [G[0], y + h, G[1]],
        ],
        [
          [0, 0],
          [L, 0],
          [L, k],
          [0, k],
        ].map(p => [p[0] * 4, p[1] * 4]),
        n2,
        FL.tile,
        2,
        WHITE,
        sd,
      );
      const E1 = q(-hw, 0),
        G1 = q(hw, 0);
      F.face(
        [
          [BL[0], y, BL[1]],
          [FLp[0], y, FLp[1]],
          [E1[0], y + h * 0.97, E1[1]],
        ],
        [
          [0, 0.1],
          [1, 0.1],
          [0.5, 0.3],
        ],
        [-c, 0, s],
        FL.roof,
        2,
        rt,
        sd,
      );
      F.face(
        [
          [FR[0], y, FR[1]],
          [BR[0], y, BR[1]],
          [G1[0], y + h * 0.97, G1[1]],
        ],
        [
          [0, 0.1],
          [1, 0.1],
          [0.5, 0.3],
        ],
        [c, 0, -s],
        FL.roof,
        2,
        rt,
        sd,
      );
    } else {
      const A = q(hw + ov, hd + ov),
        B = q(hw + ov, -hd - ov),
        C = q(-hw - ov, -hd - ov),
        D = q(-hw - ov, hd + ov),
        E = q(0, hd + ov),
        G = q(0, -hd - ov),
        L = d / 6.4,
        k = hyp(hw, h) / 6.4,
        n1 = [c * h, hw, -s * h].map(v => v / hyp(h, hw)),
        n2 = [-n1[0], n1[1], -n1[2]];
      F.face(
        [
          [A[0], y - 0.15, A[1]],
          [B[0], y - 0.15, B[1]],
          [G[0], y + h, G[1]],
          [E[0], y + h, E[1]],
        ],
        [
          [0, 0],
          [L, 0],
          [L, k],
          [0, k],
        ].map(p => [p[0] * 4, p[1] * 4]),
        n1,
        FL.tile,
        2,
        WHITE,
        sd,
      );
      F.face(
        [
          [C[0], y - 0.15, C[1]],
          [D[0], y - 0.15, D[1]],
          [E[0], y + h, E[1]],
          [G[0], y + h, G[1]],
        ],
        [
          [0, 0],
          [L, 0],
          [L, k],
          [0, k],
        ].map(p => [p[0] * 4, p[1] * 4]),
        n2,
        FL.tile,
        2,
        WHITE,
        sd,
      );
      const E1 = q(0, hd),
        G1 = q(0, -hd);
      F.face(
        [
          [FLp[0], y, FLp[1]],
          [FR[0], y, FR[1]],
          [E1[0], y + h * 0.97, E1[1]],
        ],
        [
          [0, 0.1],
          [1, 0.1],
          [0.5, 0.3],
        ],
        [s, 0, c],
        FL.roof,
        2,
        rt,
        sd,
      );
      F.face(
        [
          [BR[0], y, BR[1]],
          [BL[0], y, BL[1]],
          [G1[0], y + h * 0.97, G1[1]],
        ],
        [
          [0, 0.1],
          [1, 0.1],
          [0.5, 0.3],
        ],
        [-s, 0, -c],
        FL.roof,
        2,
        rt,
        sd,
      );
    }
  } else {
    const yp = yt + (b.marine ? 1.15 : 0.85),
      tk = 0.22,
      Fi = P(-hw + tk, hd - tk),
      Gi = P(hw - tk, hd - tk);
    for (const [A, B, l] of [
      [FLp, FR, w],
      [FR, BR, d],
      [BR, BL, w],
      [BL, FLp, d],
    ])
      F.wall(A[0], A[1], B[0], B[1], yt, yp, 0.1, 0.1 + l / 12, 0.1, 0.2, FL.roof, 2, tint, sd);
    F.face(
      [
        [FLp[0], yt + 0.02, FLp[1]],
        [FR[0], yt + 0.02, FR[1]],
        [BR[0], yt + 0.02, BR[1]],
        [BL[0], yt + 0.02, BL[1]],
      ],
      [
        [uo, vo],
        [uo + w / 5, vo],
        [uo + w / 5, vo + d / 5],
        [uo, vo + d / 5],
      ],
      [0, 1, 0],
      FL.roof,
      2,
      WHITE,
      sd,
    );
    F.wall(FR[0], FR[1], FLp[0], FLp[1], yt, yp, 0.1, 0.1 + w / 12, 0.1, 0.2, FL.roof, 2, rt, sd); /* inner face of the front parapet */
    if (fl > 5 || (sd >> 3) % 3 === 0) {
      /* stair head */ const ex = (hash(sd) - 0.5) * w * 0.4,
        a = Math.min(4.4, w * 0.4) / 2,
        e = Math.min(4, d * 0.35) / 2,
        hh = b.tower ? 4.5 : 2.6,
        q = [P(ex - a, -hd * 0.3 + e), P(ex + a, -hd * 0.3 + e), P(ex + a, -hd * 0.3 - e), P(ex - a, -hd * 0.3 - e)];
      for (let k = 0; k < 4; k++) {
        const A = q[k],
          B = q[(k + 1) % 4];
        F.wall(A[0], A[1], B[0], B[1], yt, yt + hh, 0.1, 0.5, 0.1, 0.4, FL.roof, 2, tint, sd);
      }
      F.face(
        q.map(p => [p[0], yt + hh, p[1]]),
        [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ],
        [0, 1, 0],
        FL.roof,
        2,
        WHITE,
        sd,
      );
    }
  }
}
/* the city's walls never change: once they are on the graphics card the copy in memory can go */
const onceOnGPU = g => {
  const f = function () {
    this.array = new this.array.constructor(0);
  };
  for (const k in g.attributes) g.attributes[k].onUpload(f);
  g.index.onUpload(f);
};
/* ----- merged base city, split in cells for culling ----- */
const CITY = { cells: [], detail: new Map(), dcs: 72 };
const bGrid = new Grid(24),
  bObb = []; /* collision boxes */
function buildCityBase(progress) {
  const cs = 300,
    cells = new Map();
  for (let i = 0; i < MAP.nb; i++) {
    const k = Math.floor(MAP.bx[i] / cs) + ',' + Math.floor(MAP.bz[i] / cs);
    let c = cells.get(k);
    if (!c) cells.set(k, (c = []));
    c.push(i);
  }
  fillBlocks(cs);
  for (const k of DEEP.by.keys()) if (!cells.has(k)) cells.set(k, []);
  for (const [k, ids] of cells) {
    const F = new FB();
    let H = 0;
    for (const i of ids) {
      const b = bInfo(i);
      if (b.marine) baseBuilding(F, b);
      else massBuilding(F, b);
      H = Math.max(H, b.H);
    }
    for (const q of DEEP.by.get(k) || []) {
      deepHouse(F, q);
      H = Math.max(H, q.H);
      if (q.solid) addSolid(q.x, q.z, q.w / 2, q.d / 2, Math.atan2(-q.az, q.ax), 1e3);
    }
    F.top = 1e4;
    const m = new THREE.Mesh(F.geo(), MAT.fac);
    m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    onceOnGPU(m.geometry);
    scene.add(m);
    CITY.cells.push({ m, H, c: m.geometry.boundingSphere.center.clone(), r: m.geometry.boundingSphere.radius });
  }
  /* solid roofscape inside the deep blocks */
  {
    const F = new FB();
    MAP.infill.forEach((r, q) => {
      const f = MAP.infF[q],
        H = Math.max(2, 4 + f * 3.1 - DEEP.drop),
        n = r.length / 2,
        sd = q * 37,
        t = TINT[4][q % TINT[4].length];
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n,
          x0 = r[i * 2],
          z0 = r[i * 2 + 1],
          x1 = r[j * 2],
          z1 = r[j * 2 + 1],
          L = hyp(x1 - x0, z1 - z0);
        F.wall(x0, z0, x1, z1, 0, H, 0, Math.max(1, Math.round(L / 3.3)), 0, Math.max(1, Math.round(H / 3.1)), FL.side, 0, t, sd + i, 0.7);
      }
      const S = [];
      for (let i = 0; i < n; i++) S.push(new THREE.Vector2(r[i * 2], -r[i * 2 + 1]));
      const T = THREE.ShapeUtils.triangulateShape(S, []),
        b = F.v;
      for (const p of S) F.vx(p.x, H, -p.y, 0, 1, 0, p.x / 5, p.y / 5, FL.roof, 2, WHITE, 1, 1);
      for (const a of T) F.ix.p3(b + a[0], b + a[1], b + a[2]);
    });
    const m = new THREE.Mesh(F.geo(), MAT.fac);
    m.receiveShadow = true;
    scene.add(m);
  }
  for (const r of MAP.infill)
    for (let i = 0, n = r.length / 2; i < n; i++) {
      const j = (i + 1) % n,
        dx = r[j * 2] - r[i * 2],
        dz = r[j * 2 + 1] - r[i * 2 + 1],
        L = hyp(dx, dz);
      if (L < 0.5) continue;
      const nx = -dz / L,
        nz = dx / L;
      addSolid((r[i * 2] + r[j * 2]) / 2 - nx * 0.4, (r[i * 2 + 1] + r[j * 2 + 1]) / 2 - nz * 0.4, L / 2, 0.4, Math.atan2(nx, nz));
    }
  for (let i = 0; i < MAP.nb; i++) {
    const hw = MAP.bw[i] / 2,
      hd = MAP.bd[i] / 2,
      c = Math.cos(MAP.bYaw[i]),
      s = Math.sin(MAP.bYaw[i]),
      ex = Math.abs(hw * c) + Math.abs(hd * s),
      ez = Math.abs(hw * s) + Math.abs(hd * c);
    addSolid(MAP.bx[i], MAP.bz[i], hw, hd, MAP.bYaw[i], 1e3);
  }
}
/* static collision: oriented boxes and posts */
const SOLID = { x: [], z: [], hw: [], hd: [], c: [], s: [], h: [], r: [] };
function addSolid(x, z, hw, hd, yaw, h = 1e3) {
  const i = SOLID.x.length,
    c = Math.cos(yaw),
    s = Math.sin(yaw);
  SOLID.x.push(x);
  SOLID.z.push(z);
  SOLID.hw.push(hw);
  SOLID.hd.push(hd);
  SOLID.c.push(c);
  SOLID.s.push(s);
  SOLID.h.push(h);
  SOLID.r.push(0);
  const ex = Math.abs(hw * c) + Math.abs(hd * s),
    ez = Math.abs(hw * s) + Math.abs(hd * c);
  bGrid.addBox(x - ex, z - ez, x + ex, z + ez, i);
  return i;
}
function addPost(x, z, r, h = 9) {
  const i = SOLID.x.length;
  SOLID.x.push(x);
  SOLID.z.push(z);
  SOLID.hw.push(r);
  SOLID.hd.push(r);
  SOLID.c.push(1);
  SOLID.s.push(0);
  SOLID.h.push(h);
  SOLID.r.push(r);
  bGrid.addBox(x - r, z - r, x + r, z + r, i);
  return i;
}

/* ----- ground: one asphalt sheet, raised kerbed blocks, paint ----- */
const PARKLAY = { 3: K.grass, 4: K.grass };
function triPoly(r) {
  const S = [];
  for (let i = 0; i < r.length; i += 2) S.push(new THREE.Vector2(r[i], -r[i + 1]));
  return [S, THREE.ShapeUtils.triangulateShape(S, [])];
}
function insetRing(r, d) {
  /* simple mitred inset, inside on the left in (x,-z) */ const n = r.length / 2,
    o = new Float32Array(r.length);
  for (let i = 0; i < n; i++) {
    const a = (i + n - 1) % n,
      b = (i + 1) % n;
    let ux = r[i * 2] - r[a * 2],
      uz = r[i * 2 + 1] - r[a * 2 + 1],
      vx = r[b * 2] - r[i * 2],
      vz = r[b * 2 + 1] - r[i * 2 + 1];
    const lu = hyp(ux, uz) || 1,
      lv = hyp(vx, vz) || 1;
    ux /= lu;
    uz /= lu;
    vx /= lv;
    vz /= lv;
    /* left normal in (x,-z) = (uz, -ux) */ let nx = uz + vz,
      nz = -ux - vx;
    const l = hyp(nx, nz) || 1;
    nx /= l;
    nz /= l;
    const k = Math.min(1.8, 1 / Math.max(0.3, nx * uz + nz * -ux));
    o[i * 2] = r[i * 2] + nx * d * k;
    o[i * 2 + 1] = r[i * 2 + 1] + nz * d * k;
  }
  return o;
}
/* paved forecourt of the Gateway, following the real quay line (ring runs counter-clockwise in east/north) */
const PLAZA = new Float32Array([
  884, 1300, 884, 1478, 890, 1478, 906, 1460, 921, 1450, 960, 1443, 971, 1446, 996, 1475, 1001, 1475, 1014, 1461, 1027, 1452, 1041, 1443,
  1017.5, 1405, 1044, 1341, 1002, 1339, 986, 1335, 967, 1313, 975, 1307, 950, 1284, 938, 1284, 908, 1312,
]);
/* one or two streets at the water's edge reach past the coastline: mark them, so they get ground and a quay wall */
function markQuays() {
  let n = 0;
  for (const e of MAP.edges) {
    if (e.cls === 6) continue;
    for (let s = 0; s <= e.len && !e.quay; s += 3) {
      const a = edgeAt(e, s, {});
      for (const k of [-1, 0, 1]) {
        const x = a.x + a.dz * k * e.hw,
          z = a.z - a.dx * k * e.hw;
        if (blockAt(x, z) < 0 && !LAND(x, z) && !MAP.beach.some(r => inRing(r, x, z))) {
          e.quay = true;
          n++;
          break;
        }
      }
    }
  }
  return n;
}
function buildGround() {
  markQuays();
  {
    const p = [],
      ix = [],
      m = [];
    for (const e of MAP.edges)
      if (e.quay) {
        const n = Math.max(1, Math.ceil(e.len / 3)),
          w = e.hw + 1.5,
          b = p.length / 3;
        for (let i = 0; i <= n; i++) {
          const a = edgeAt(e, (e.len * i) / n, {});
          p.push(a.x + a.dz * w, -0.012, a.z - a.dx * w, a.x - a.dz * w, -0.012, a.z + a.dx * w);
          m.push(0, 0, 0, 0, 0, 0);
          if (i) {
            const k = b + i * 2;
            ix.push(k - 2, k - 1, k, k - 1, k + 1, k);
          }
        }
      }
    if (ix.length) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      g.setAttribute(
        'normal',
        new THREE.Float32BufferAttribute(
          p.map((v, i) => (i % 3 === 1 ? 1 : 0)),
          3,
        ),
      );
      g.setAttribute('aMark', new THREE.Float32BufferAttribute(m, 3));
      g.setIndex(ix);
      g.computeBoundingSphere();
      const q = new THREE.Mesh(g, MAT.road);
      q.receiveShadow = true;
      q.layers.set(LAYER_NOREF);
      q.renderOrder = 10;
      scene.add(q);
    }
  }
  /* asphalt */
  {
    const [S, T] = triPoly(MAP.land),
      p = [],
      ix = [];
    for (const v of S) p.push(v.x, 0, -v.y);
    for (const t of T) ix.push(...t);
    const n = S.length,
      g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute(
      'normal',
      new THREE.Float32BufferAttribute(
        new Float32Array(n * 3).map((v, i) => (i % 3 === 1 ? 1 : 0)),
        3,
      ),
    );
    g.setAttribute('aMark', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
    g.setIndex(ix);
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, MAT.road);
    m.receiveShadow = true;
    m.layers.set(LAYER_NOREF);
    m.renderOrder = 10;
    scene.add(m);
  }
  /* blocks, medians, parks, promenade */
  const P = new Buf(Float32Array, 200000),
    N = new Buf(Float32Array, 200000),
    G = new Buf(Uint8Array, 200000),
    I = new Buf(Uint32Array, 200000);
  let v = 0;
  const vert = (x, y, z, nx, ny, nz, lay, br, sc) => {
    P.p3(x, y, z);
    N.p3(nx, ny, nz);
    G.p4(lay, Math.min(255, ((sc || KIT_M[lay]) / 8) * 255), (br * 255) / 1.6, 0);
    return v++;
  };
  const top = (r, y, lay, br, sc) => {
    const [S, T] = triPoly(r),
      b = v;
    for (const p of S) vert(p.x, y, -p.y, 0, 1, 0, lay, br, sc);
    for (const t of T) I.p3(b + t[0], b + t[1], b + t[2]);
  };
  const curbGB = new GB(60000);
  curbGB.ro = 0.55;
  curbGB.mat(K.concrete, 0xa9a397, 0.6);
  for (const e of MAP.edges)
    if (e.quay) {
      const n = Math.max(1, Math.ceil(e.len / 6)),
        w = e.hw + 1.5;
      for (let i = 0; i < n; i++) {
        const a = edgeAt(e, (e.len * i) / n, {}),
          b = edgeAt(e, (e.len * (i + 1)) / n, {});
        for (const s of [1, -1]) {
          const A = [a.x + a.dz * w * s, a.z - a.dx * w * s],
            B = [b.x + b.dz * w * s, b.z - b.dx * w * s],
            [P, Q] = s > 0 ? [A, B] : [B, A];
          curbGB.quad([Q[0], -4, Q[1]], [P[0], -4, P[1]], [P[0], -0.01, P[1]], [Q[0], -0.01, Q[1]]);
          curbGB.quad([P[0], -4, P[1]], [Q[0], -4, Q[1]], [Q[0], -0.01, Q[1]], [P[0], -0.01, P[1]]);
        }
      }
      /* and a low wall towards the water */ const m = Math.max(1, Math.round(e.len / 3)),
        h = e.len / m / 2 + 0.04;
      for (let i = 0; i < m; i++) {
        const a = edgeAt(e, ((i + 0.5) * e.len) / m, {}),
          yaw = Math.atan2(a.dx, a.dz);
        for (const s of [1, -1]) {
          const at = d => [a.x + a.dz * d * s, a.z - a.dx * d * s],
            [ox, oz] = at(w + 1.4),
            [px, pz] = at(w - 0.2);
          if (blockAt(ox, oz) >= 0 || LAND(ox, oz)) continue;
          curbGB.at(px, 0, pz, yaw);
          curbGB.box(-0.2, -0.02, -h, 0.2, 0.62, h);
          curbGB.box(-0.26, 0.62, -h, 0.26, 0.74, h);
          addSolid(px, pz, 0.22, h, yaw, 0.74);
        }
      }
      curbGB.at(0, 0, 0, 0);
    }
  const side = (r, y0, y1, stripe) => {
    const n = r.length / 2;
    let acc = 0;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        x0 = r[i * 2],
        z0 = r[i * 2 + 1],
        x1 = r[j * 2],
        z1 = r[j * 2 + 1],
        L = hyp(x1 - x0, z1 - z0);
      if (L < 0.02) continue;
      if (!stripe) {
        curbGB.mat(K.concrete, 0xb9b4a8, 0.5);
        curbGB.quad([x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0]);
        continue;
      }
      let s = 0;
      while (s < L - 0.01) {
        const k = Math.floor(acc / 0.9 + 1e-6),
          e = Math.min(L, s + (k + 1) * 0.9 - acc);
        const a = s / L,
          b = e / L;
        curbGB.mat(K.metal, k & 1 ? 0x171615 : 0xe2b21c, 0.6);
        curbGB.quad(
          [lerp(x0, x1, a), y0, lerp(z0, z1, a)],
          [lerp(x0, x1, b), y0, lerp(z0, z1, b)],
          [lerp(x0, x1, b), y1, lerp(z0, z1, b)],
          [lerp(x0, x1, a), y1, lerp(z0, z1, a)],
        );
        acc += e - s;
        s = e;
      }
    }
  };
  MAP.blocks.forEach((r, i) => {
    const t = MAP.btype[i],
      B = blockBox[i],
      cx = (B[0] + B[2]) / 2,
      cz = (B[1] + B[3]) / 2,
      near = blockIsProm(r);
    const lay = near ? K.promen : K.paver;
    side(r, -0.02, CURB, t === 1);
    top(r, CURB, lay, near ? 0.92 : 0.8 + 0.3 * hash(i), 0);
    if (PARKLAY[t]) {
      const q = insetRing(r, 3.2);
      top(q, CURB + 0.02, K.grass, 0.95, 0);
    }
  });
  MAP.medians.forEach(r => {
    side(r, -0.02, 0.32, true);
    top(r, 0.32, K.concrete, 0.8, 0);
  });
  MAP.beach.forEach(r => top(r, 0.06, K.sand, 1.05, 0));
  top(PLAZA, CURB + 0.02, K.stone, 1.35, 0);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P.out(), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(N.out(), 3));
  g.setAttribute('aGr', new THREE.BufferAttribute(G.out(), 4, true));
  g.setIndex(new THREE.BufferAttribute(I.out(), 1));
  g.computeBoundingSphere();
  const m = new THREE.Mesh(g, MAT.ground);
  m.receiveShadow = true;
  m.layers.set(LAYER_NOREF);
  m.renderOrder = 9;
  scene.add(m);
  const cm = new THREE.Mesh(curbGB.geo(), MAT.kit);
  cm.receiveShadow = true;
  cm.layers.set(LAYER_NOREF);
  cm.renderOrder = 8;
  scene.add(cm);
}
function blockIsProm(r) {
  let k = 0;
  const n = r.length / 2;
  for (let i = 0; i < n; i += Math.max(1, n >> 4)) {
    const x = r[i * 2],
      z = r[i * 2 + 1];
    if (x < -60 && x > -1100 && z < 1000 && z > -2100 && distToDrive(x, z) < 26 && seaSide(x, z)) k++;
  }
  return k > 5;
}
/* Marine Drive centreline helpers */
const DRIVE = MAP.edges.filter(e => MAP.names[e.name] === 'Marine Drive' && e.cls === 0 && e.p[0] < 0);
function distToDrive(x, z) {
  let b = 1e9;
  for (const e of DRIVE)
    for (let j = 0; j < e.p.length - 2; j += 2) {
      const ax = e.p[j],
        az = e.p[j + 1],
        dx = e.p[j + 2] - ax,
        dz = e.p[j + 3] - az,
        t = sat(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz + 1e-9)),
        d = hyp(ax + dx * t - x, az + dz * t - z);
      if (d < b) b = d;
    }
  return b;
}
function seaSide(x, z) {
  /* bay centre lies to the west of the drive */ let b = 1e9,
    bx = 0,
    bz = 0;
  for (const e of DRIVE)
    for (let j = 0; j < e.p.length; j += 2) {
      const d = hyp(e.p[j] - x, e.p[j + 1] - z);
      if (d < b) {
        b = d;
        bx = e.p[j];
        bz = e.p[j + 1];
      }
    }
  return hyp(x + 1000, z + 600) < hyp(bx + 1000, bz + 600) + 2;
}
/* ----- road paint: lane dashes, edge lines, zebra crossings ----- */
function buildPaint() {
  const P = new Buf(Float32Array, 200000),
    M = new Buf(Float32Array, 200000),
    I = new Buf(Uint32Array, 100000);
  let v = 0;
  const W = [0.62, 0.62, 0.6],
    Y = [0.7, 0.47, 0.06],
    y = 0.012;
  const strip = (x0, z0, x1, z1, w, c) => {
    const dx = x1 - x0,
      dz = z1 - z0,
      l = hyp(dx, dz);
    if (l < 0.05) return;
    const nx = ((dz / l) * w) / 2,
      nz = ((-dx / l) * w) / 2;
    P.p3(x0 + nx, y, z0 + nz);
    P.p3(x0 - nx, y, z0 - nz);
    P.p3(x1 - nx, y, z1 - nz);
    P.p3(x1 + nx, y, z1 + nz);
    for (let k = 0; k < 4; k++) M.p3(c[0], c[1], c[2]);
    I.p3(v, v + 1, v + 2);
    I.p3(v, v + 2, v + 3);
    v += 4;
  };
  const deg = new Map();
  for (const e of MAP.edges) {
    deg.set(e.a, (deg.get(e.a) || 0) + 1);
    deg.set(e.b, (deg.get(e.b) || 0) + 1);
  }
  for (const e of MAP.edges) {
    if (e.cls > 2) continue;
    const lanes = e.cls === 6 ? 0 : e.two ? 1 : e.cls === 0 ? 3 : 2;
    const trimA = deg.get(e.a) > 2 ? 9 : 0,
      trimB = deg.get(e.b) > 2 ? 9 : 0;
    const off = [];
    if (e.two) off.push([0, Y, e.cls < 2]);
    else {
      const w = e.hw * 2;
      for (let k = 1; k < lanes; k++) off.push([-e.hw + (w * k) / lanes, W, false]);
    }
    for (const [o, c, solid] of off)
      for (let s = trimA; s < e.len - trimB;) {
        const l = solid ? 6 : 2.6,
          a = edgeAt(e, s),
          b = edgeAt(e, Math.min(e.len - trimB, s + l));
        strip(a.x + a.dz * o, a.z - a.dx * o, b.x + b.dz * o, b.z - b.dx * o, 0.13, c);
        s += solid ? 6 : 7.2;
      }
    if (e.cls === 0)
      for (const o of [-e.hw + 0.35, e.hw - 0.35])
        for (let s = trimA; s < e.len - trimB; s += 7) {
          const a = edgeAt(e, s),
            b = edgeAt(e, Math.min(e.len - trimB, s + 7.05));
          strip(a.x + a.dz * o, a.z - a.dx * o, b.x + b.dz * o, b.z - b.dx * o, 0.1, o < 0 ? Y : W);
        }
    /* zebra at busy junctions */
    if (e.cls <= 1 && e.len > 34 && deg.get(e.b) > 2 && hash(e.i * 13) < 0.75) {
      const a = edgeAt(e, e.len - 10.5),
        n = Math.floor((e.hw * 2) / 0.95);
      for (let k = 0; k < n; k++) {
        const o = -e.hw + 0.55 + k * 0.95;
        const px = a.x + a.dz * o,
          pz = a.z - a.dx * o;
        strip(px - a.dx * 1.6, pz - a.dz * 1.6, px + a.dx * 1.6, pz + a.dz * 1.6, 0.48, W);
      }
      const s = edgeAt(e, e.len - 13.6);
      strip(
        s.x + s.dz * e.hw * 0.95,
        s.z - s.dx * e.hw * 0.95,
        s.x - s.dz * (e.two ? 0 : e.hw * 0.95),
        s.z + s.dx * (e.two ? 0 : e.hw * 0.95),
        0.3,
        W,
      );
    }
  }
  const n = v,
    g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P.out(), 3));
  g.setAttribute('aMark', new THREE.BufferAttribute(M.out(), 3));
  const nn = new Int8Array(n * 4);
  for (let i = 0; i < n; i++) nn[i * 4 + 1] = 127;
  g.setAttribute('normal', new THREE.BufferAttribute(nn, 4, true));
  g.setIndex(new THREE.BufferAttribute(I.out(), 1));
  g.computeBoundingSphere();
  const m = new THREE.Mesh(g, MAT.paint);
  m.receiveShadow = true;
  m.layers.set(LAYER_NOREF);
  m.renderOrder = 7;
  scene.add(m);
}
/* position + unit direction at distance s along an edge */
const _ea = { x: 0, z: 0, dx: 0, dz: 1 };
function edgeAt(e, s, o) {
  const S = e.s,
    p = e.p;
  let j = 1;
  s = clamp(s, 0, e.len);
  while (j < S.length - 1 && S[j] < s) j++;
  const l = S[j] - S[j - 1] || 1e-6,
    t = (s - S[j - 1]) / l,
    x0 = p[j * 2 - 2],
    z0 = p[j * 2 - 1],
    x1 = p[j * 2],
    z1 = p[j * 2 + 1];
  o = o || {};
  o.x = x0 + (x1 - x0) * t;
  o.z = z0 + (z1 - z0) * t;
  o.dx = (x1 - x0) / l;
  o.dz = (z1 - z0) / l;
  return o;
}
