/* ============================================================
   07b  MASSING: the shape of every building, so none of them is a plain box.
        One plan feeds three levels of detail: walls and roofs for the whole city,
        ledges, parapets and roof clutter within a few hundred metres, relief close by
   ============================================================ */
const PLANS = new Map();
/* walk round an outline, left to right as seen from outside. Every edge knows its face, its bays and its two end normals */
function ringEdges(o) {
  const E = [],
    { x0, x1, zf, zb, on, road, cor, bays, bay } = o,
    add = (a, b, f, n, na, nb, x = {}) => {
      const l = hyp(b[0] - a[0], b[1] - a[1]);
      if (l < 0.02) return;
      const q = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
      E.push(Object.assign({ a, b, l, f, n, on: on[f], fr: o.fr ? o.fr[f] : on[f] ? 0 : 255, road: road[f], na: na || q, nb: nb || q }, x));
    };
  const R = k => (cor[k] ? cor[k][1] : 0),
    nOf = l => Math.max(1, Math.round(l / bay));
  const turn = (k, cx, cz, t0, fa, fb) => {
    /* the corner itself: round, cut, or stepped back */ const c = cor[k];
    if (!c) return;
    const [ty, r] = c,
      P = t => [cx + r * Math.sin(t), cz + r * Math.cos(t)],
      N = t => [Math.sin(t), Math.cos(t)],
      f = (on[fa] && road[fa]) || !on[fb] ? fa : fb;
    if (ty === 'round') {
      const m = 6,
        n = nOf((r * PI) / 2);
      for (let i = 0; i < m; i++) {
        const t = t0 + ((PI / 2) * i) / m,
          e = t0 + ((PI / 2) * (i + 1)) / m;
        add(P(t), P(e), f, n / m, N(t), N(e), { arc: true, part: i, of: m });
      }
    } else if (ty === 'cut') add(P(t0), P(t0 + PI / 2), f, 1, null, null, { cut: true });
    else {
      const a = P(t0),
        b = P(t0 + PI / 2),
        q = [
          a[0] + b[0] - (cx + r * (Math.sin(t0) + Math.sin(t0 + PI / 2))),
          a[1] + b[1] - (cz + r * (Math.cos(t0) + Math.cos(t0 + PI / 2))),
        ];
      add(a, q, fa, Math.max(1, Math.round(r / bay)), null, null, { step: true });
      add(q, b, fb, Math.max(1, Math.round(r / bay)), null, null, { step: true });
    }
  };
  /* front, with whatever sticks out of it */ {
    const a = x0 + R('FL'),
      e = x1 - R('FR'),
      n = nOf(e - a),
      w = (e - a) / n;
    let i = 0;
    while (i < n) {
      const p = bays && bays(i, n);
      let j = i + 1;
      while (j < n && !!(bays && bays(j, n)) === !!p) j++;
      const xa = a + i * w,
        xb = a + j * w;
      if (p) {
        add([xa, zf], [xa, zf + p], 0, 0.3, null, null, { cheek: true });
        add([xa, zf + p], [xb, zf + p], 0, j - i, null, null, { out: p });
        add([xb, zf + p], [xb, zf], 0, 0.3, null, null, { cheek: true });
      } else add([xa, zf], [xb, zf], 0, j - i);
      i = j;
    }
  }
  turn('FR', x1 - R('FR'), zf - R('FR'), 0, 0, 1);
  {
    const a = zf - R('FR'),
      e = zb + R('BR');
    add([x1, a], [x1, e], 1, nOf(a - e));
  }
  turn('BR', x1 - R('BR'), zb + R('BR'), PI / 2, 1, 2);
  {
    const a = x1 - R('BR'),
      e = x0 + R('BL');
    add([a, zb], [e, zb], 2, nOf(a - e));
  }
  turn('BL', x0 + R('BL'), zb + R('BL'), PI, 2, 3);
  {
    const a = zb + R('BL'),
      e = zf - R('FL');
    add([x0, a], [x0, e], 3, nOf(e - a));
  }
  turn('FL', x0 + R('FL'), zf - R('FL'), PI * 1.5, 3, 0);
  let u = o.u || 0;
  for (const e of E) {
    e.u = e.cheek ? 0 : u;
    if (!e.cheek) {
      u += e.n;
      if (Math.abs(u - Math.round(u)) < 1e-6) u = Math.round(u);
    }
  }
  return E;
}
/* the plan of one building: storeys grouped in tiers, each with its own outline */
function planOf(b) {
  let p = PLANS.get(b.i);
  if (p) return p;
  const { w, d, st, fl, fg, sd } = b,
    hw = w / 2,
    hd = d / 2,
    h = k => hash(sd * 1.37 + k * 41.3 + b.i * 0.11),
    fr = [0, 1, 2, 3].map(f => (FRONT.from ? FRONT.from[b.i * 4 + f] : 0)),
    on = fr.map(v => v === 0),
    road = [true, !!(fg & BF.RR), !!(FRONT.back && FRONT.back[b.i]), !!(fg & BF.RL)],
    bay = BAY[st],
    uo = sd & 3,
    arc = fg & BF.ARC ? 2.45 : 0;
  const base = { x0: -hw, x1: hw, zf: hd, zb: -hd, on, fr, road, cor: {}, bay, u: uo },
    T = [{ k0: 0, k1: 1, E: ringEdges(base) }],
    out = (p = { b, T, roofs: [], extra: [], arc });
  if (fl > 1) {
    const small = Math.min(w, d),
      cor = {}; /* corners: only where two open faces meet */
    if (!b.tile)
      for (const [k, i, j] of [
        ['FR', 0, 1],
        ['BR', 1, 2],
        ['BL', 2, 3],
        ['FL', 3, 0],
      ])
        if (on[i] && on[j]) {
          const q = h(3 + i),
            r = clamp(small * 0.24, 1.4, st === 0 ? 4.2 : 3.2);
          if (b.tower) {
            if (q < 0.62) cor[k] = ['step', clamp(small * 0.16, 1.6, 4)];
            else if (q < 0.82) cor[k] = ['round', r * 1.3];
          } else if (st === 0) cor[k] = q < 0.86 ? ['round', r] : null;
          else if (st === 1 || st === 4) cor[k] = q < 0.34 ? ['round', r * 0.9] : q < 0.74 ? ['cut', r * 0.8] : null;
          else if (st === 5 || st === 6) cor[k] = q < 0.5 ? ['round', r * 1.2] : q < 0.75 ? ['step', r * 0.8] : null;
          if (!cor[k]) delete cor[k];
        }
    /* bays that stick out over the pavement */ let bays = null;
    const o = st === 4 ? 0.95 + h(7) * 0.3 : 0.75 + h(7) * 0.3,
      q = h(8);
    if (!arc && !b.tile && w > 6.5) {
      if (st === 4 && !b.tower)
        bays =
          q < 0.3
            ? (i, n) => (i % 3 === 1 ? o : 0)
            : q < 0.56
              ? (i, n) => (n > 2 && (i === 0 || i === n - 1) ? 0 : i % 2 ? o : 0)
              : q < 0.8
                ? (i, n) => (n > 3 && (i === Math.floor(n / 4) || i === n - 1 - Math.floor(n / 4)) ? o : 0)
                : null;
      else if (st === 0)
        bays = q < 0.55 ? (i, n) => (n > 2 && i >= Math.floor((n - 1) / 2) && i <= Math.ceil((n - 1) / 2) ? o * 1.1 : 0) : null;
      else if (st === 1) bays = q < 0.42 ? (i, n) => (n > 2 && i === Math.floor(n / 2) ? o : 0) : null;
      else if (b.tower && st === 4) bays = (i, n) => (i % 3 === 1 ? 1.25 : 0);
    }
    const up = Object.assign({}, base, { zf: hd + arc, cor, bays });
    if (b.tower) {
      /* a broad foot, then the tower set back from it, sometimes with a lower wing beside it */
      const pk = fl > 14 ? 4 : 3,
        i1 = small > 13 ? 1.6 + h(11) * 2.2 : 0.9,
        tall = Object.assign({}, up, {
          x0: -hw + (on[3] ? i1 : 0),
          x1: hw - (on[1] ? i1 : 0),
          zf: hd - i1 * 0.8,
          zb: -hd + (on[2] ? i1 : 0),
        });
      T.push({ k0: 1, k1: pk, E: ringEdges(Object.assign({}, base, { zf: hd, cor: {} })), deck: true });
      const split = w > 19 && h(12) < 0.62,
        top = fl - (h(13) < 0.5 ? 1 : 0);
      if (split) {
        const m = lerp(tall.x0, tall.x1, h(14) < 0.5 ? 0.4 : 0.6),
          lo = Math.max(pk + 2, fl - 2 - Math.floor(h(15) * 5)),
          left = h(16) < 0.5;
        const A = Object.assign({}, tall, {
            x1: m,
            on: [on[0], true, on[2], on[3]],
            fr: [0, 0, fr[2], fr[3]],
            road: [true, true, road[2], road[3]],
            cor: { BL: cor.BL, FL: cor.FL },
          }),
          B = Object.assign({}, tall, {
            x0: m,
            on: [on[0], on[1], on[2], true],
            fr: [0, fr[1], fr[2], 0],
            road: [true, road[1], road[2], true],
            cor: { FR: cor.FR, BR: cor.BR },
          });
        T.push({ k0: pk, k1: left ? fl : lo, E: ringEdges(A), roof: 1 }, { k0: pk, k1: left ? lo : fl, E: ringEdges(B), roof: 1 });
      } else {
        T.push({ k0: pk, k1: top, E: ringEdges(tall), roof: top === fl ? 1 : 0, deck: top < fl });
        if (top < fl)
          T.push({
            k0: top,
            k1: fl,
            E: ringEdges(
              Object.assign({}, tall, {
                x0: tall.x0 + 1.8,
                x1: tall.x1 - 1.8,
                zf: tall.zf - 1.8,
                zb: tall.zb + 1.8,
                cor: {},
                bays: null,
                on: [true, true, true, true],
                fr: null,
                road: [true, true, true, true],
              }),
            ),
            roof: 1,
          });
      }
    } else {
      const back = !b.tile && !arc && fl >= 4 && d > 8 && (st === 0 || st === 1 || st === 4 || st === 5) && h(20) < (st === 4 ? 0.42 : 0.3);
      if (back) {
        /* top storey stepped back behind a terrace */ T.push({ k0: 1, k1: fl - 1, E: ringEdges(up), deck: true });
        T.push({
          k0: fl - 1,
          k1: fl,
          E: ringEdges(
            Object.assign({}, base, {
              zf: hd - 1.9 - h(21) * 1.2,
              x0: -hw + (on[3] ? 1.3 : 0),
              x1: hw - (on[1] ? 1.3 : 0),
              cor: {},
              bays: null,
            }),
          ),
          roof: 1,
        });
      } else T.push({ k0: 1, k1: fl, E: ringEdges(up), roof: 1 });
      /* a stair tower that carries on above the roof */ if (!b.tile && fl >= 3 && w > 7 && h(23) < (st === 0 ? 0.7 : 0.45)) {
        const side = on[1] && !cor.FR ? 1 : on[3] && !cor.FL ? -1 : 0,
          cw = 2.7,
          cx = side ? side * (hw - cw / 2 - 0.1) : (h(24) - 0.5) * (w - 5),
          z1 = hd + arc + (st === 0 ? 0.55 : 0.38);
        if (!(bays && !side))
          out.extra.push({ kind: 'stair', x0: cx - cw / 2, x1: cx + cw / 2, zf: z1, zb: hd - 2.6, k0: 1, up: 1.9 + h(25) * 1.6 });
      }
      /* a room, tank house or tin shed on the terrace */ if (!b.tile && !back && fl >= 2 && w > 6 && d > 7) {
        const q2 = h(26);
        if (q2 < 0.72) {
          const rw = w * (0.28 + h(27) * 0.3),
            rd = d * (0.26 + h(28) * 0.24),
            cx = (h(29) - 0.5) * (w - rw - 1.4),
            cz = -hd + rd / 2 + 0.7 + h(30) * (d * 0.4 - 0.6);
          out.extra.push({
            kind: q2 < 0.34 ? 'room' : 'shed',
            x0: cx - rw / 2,
            x1: cx + rw / 2,
            zf: cz + rd / 2,
            zb: cz - rd / 2,
            k0: fl,
            up: 2.5 + h(31) * 0.5,
          });
        }
      }
    }
  } else T[0].roof = 1;
  PLANS.set(b.i, p);
  if (PLANS.size > 4000) PLANS.delete(PLANS.keys().next().value);
  return p;
}
/* helpers in the building's own frame */
const frameOf = b => {
  const c = Math.cos(b.yaw),
    s = Math.sin(b.yaw);
  return { P: q => [b.x + q[0] * c + q[1] * s, b.z - q[0] * s + q[1] * c], N: n => [n[0] * c + n[1] * s, -n[0] * s + n[1] * c] };
};
const yOf = (b, k) => CURB - 0.05 + (k ? b.gh + (k - 1) * b.fh : 0);
FB.prototype.wallN = function (A, B, n0, n1, y0, y1, u0, u1, v0, v1, lay, kind, tint, sd, lit = 1) {
  const l = hyp(B[0] - A[0], B[1] - A[1]) || 1,
    cw = l / (Math.abs(u1 - u0) || 1),
    asp = clamp(Math.round((64 * cw) / ((y1 - y0) / (Math.abs(v1 - v0) || 1))), 1, 255),
    b = this.v;
  this.vx(A[0], y0, A[1], n0[0], 0, n0[1], u0, v0, lay, kind, tint, sd, lit, asp, cw);
  this.vx(B[0], y0, B[1], n1[0], 0, n1[1], u1, v0, lay, kind, tint, sd, lit, asp, cw);
  this.vx(B[0], y1, B[1], n1[0], 0, n1[1], u1, v1, lay, kind, tint, sd, lit, asp, cw);
  this.vx(A[0], y1, A[1], n0[0], 0, n0[1], u0, v1, lay, kind, tint, sd, lit, asp, cw);
  this.ix.p3(b, b + 1, b + 2);
  this.ix.p3(b, b + 2, b + 3);
};
/* a strip of plain plaster in the wall's own colour */
FB.prototype.strip = function (A, B, n0, n1, y0, y1, tint, sd) {
  this.wallN(A, B, n0, n1, y0, y1, 0.012, 0.05, 0.36, 0.46, FL.plain, 0, tint, sd, 0);
};
FB.prototype.quad3 = function (P, n, lay, kind, tint, sd) {
  const b = this.v,
    U = [
      [0.12, 0.12],
      [0.2, 0.12],
      [0.2, 0.2],
      [0.12, 0.2],
    ];
  for (let k = 0; k < 4; k++) this.vx(P[k][0], P[k][1], P[k][2], n[0], n[1], n[2], U[k][0], U[k][1], lay, kind, tint, sd, 1);
  this.ix.p3(b, b + 1, b + 2);
  this.ix.p3(b, b + 2, b + 3);
};
FB.prototype.poly = function (R, y, up, lay, kind, tint, sd) {
  const S = R.map(p => new THREE.Vector2(p[0], -p[1])),
    T = THREE.ShapeUtils.triangulateShape(S, []),
    b = this.v;
  for (const p of R) this.vx(p[0], y, p[1], 0, up ? 1 : -1, 0, p[0] / 5, p[1] / 5, lay, kind, tint, sd, 1);
  const ccw = !THREE.ShapeUtils.isClockWise(S);
  for (const t of T) ccw === up ? this.ix.p3(b + t[0], b + t[1], b + t[2]) : this.ix.p3(b + t[0], b + t[2], b + t[1]);
};
/* corner points pushed out (or in) by o, a number or one per edge; closed faces stay put unless all is set */
function offsetRing(E, o, all, k = 0) {
  const n = E.length,
    O = typeof o === 'function' ? o : () => o;
  return E.map((e, i) => {
    const p = E[(i + n - 1) % n],
      a = p.nb,
      c = e.na,
      oa = all || p.fr <= k ? O(p) : 0,
      oc = all || e.fr <= k ? O(e) : 0,
      x = a[0] * c[1] - a[1] * c[0];
    if (Math.abs(x) < 0.3) {
      const q = Math.abs(oa) > Math.abs(oc) ? oa : oc;
      return [e.a[0] + c[0] * q, e.a[1] + c[1] * q];
    }
    return [e.a[0] + (oa * c[1] - oc * a[1]) / x, e.a[1] + (oc * a[0] - oa * c[0]) / x];
  });
}
const groundLay = b => (b.st === 5 || b.st === 6 || b.tower ? FL.lobby : FL.ground);
const layOf = b => (b.st === 4 && b.sd & 64 ? FL.plain2 : STL[b.st]);
const wears = b => {
  const h = hash(b.sd * 3 + 11);
  return b.st === 6 ? 0.05 : h < 0.24 ? h * 0.5 : h < 0.74 ? 0.22 + (h - 0.24) * 0.8 : 0.66 + (h - 0.74) * 1.3;
};
/* ---- level 1: walls and roofs, for the whole city ---- */
function massBuilding(F, b) {
  const p = planOf(b),
    { P, N } = frameOf(b),
    { st, sd, tint, fg, fl } = b,
    lay = layOf(b),
    vo = (sd >> 2) & 3;
  F.age = wears(b);
  for (const t of p.T) {
    const y0 = yOf(b, t.k0),
      y1 = yOf(b, t.k1);
    F.top = y1 + (t.k0 || fl === 1 ? 0.8 : 0);
    F.age = wears(b);
    if (!t.k0 && fl > 1) {
      F.top = 1e4;
      F.age *= 0.55;
    }
    for (const e of t.E) {
      const A = P(e.a),
        B = P(e.b),
        n0 = N(e.na),
        n1 = N(e.nb);
      if (!t.k0) {
        /* street level */ if ((e.f === 0 && fg & BF.SHOP) || (e.road && fg & BF.SHOP && shopSide(b, e.f))) {
          const n = Math.max(1, Math.round(e.l / 3.5));
          for (let k = 0; k < n; k++) {
            const a = [lerp(A[0], B[0], k / n), lerp(A[1], B[1], k / n)],
              c = [lerp(A[0], B[0], (k + 1) / n), lerp(A[1], B[1], (k + 1) / n)],
              cc = shopCell(sd + e.f * 101, k),
              cx = cc & 3,
              cy = cc >> 2;
            F.wallN(a, c, n0, n1, y0, y1, cx, cx + 1, cy, cy + 1, FL.shop, 1, WHITE, sd + e.f * 101 + k * 5);
          }
        } else if (st === 7) F.wallN(A, B, n0, n1, y0, y1, e.u, e.u + e.n, 0, 1, e.on ? lay : FL.side, 0, tint, sd, 0.3);
        else {
          const r = e.f ? (1 + e.f) & 3 : (sd >> 4) & 3;
          F.wallN(
            A,
            B,
            n0,
            n1,
            y0,
            y1,
            e.u,
            e.u + e.n,
            r,
            r + 1,
            e.road || (e.on && groundLay(b) === FL.lobby) ? groundLay(b) : FL.side,
            0,
            groundLay(b) === FL.lobby && e.on ? WHITE : tint,
            sd + e.f * 3,
            e.on && groundLay(b) === FL.lobby ? (e.road ? 1.7 : 0.7) : e.road ? 0.8 : 0.4,
          );
        }
        continue;
      }
      if (e.cheek) {
        F.strip(A, B, n0, n1, y0, y1, tint, sd);
        continue;
      }
      const L = e.road || b.tower || st === 7 || st === 6 ? lay : FL.side;
      F.wallN(A, B, n0, n1, y0, y1, e.u, e.u + e.n, vo + t.k0 - 1, vo + t.k1 - 1, L, 0, tint, sd + e.f * 3, e.road ? 1 : e.on ? 0.8 : 0.5);
    }
    const R = t.E.map(e => P(e.a));
    F.top = 1e4;
    if (t.k0 === 1 && (p.arc || t.E.some(e => e.out)))
      F.poly(R, y0, false, FL.roof, 2, tint, sd); /* underside of what hangs over the street */
    if (t.k0 === 0 ? fl === 1 || t.roof : true) {
      if (b.tile && t.roof) {
        tileRoof(F, b, y1);
        continue;
      }
      F.poly(R, y1 + 0.02, true, FL.roof, 2, WHITE, sd);
      for (const e of t.E) F.strip(P(e.a), P(e.b), N(e.na), N(e.nb), y1, y1 + (t.deck ? 1.0 : 0.85), tint, sd);
    } else F.poly(R, y1 + 0.015, true, FL.roof, 2, tint, sd);
  }
  F.top = 1e4;
  for (const t of p.T) {
    const cr = crestOf(b, t);
    if (cr)
      for (const [w, a, c] of cr.S) {
        const y = yOf(b, t.k1) + 0.91,
          A = P([cr.x - w, cr.z + 0.045]),
          B = P([cr.x + w, cr.z + 0.045]),
          n = N([0, 1]),
          m = [-n[0], -n[1]],
          A2 = P([cr.x - w, cr.z - 0.23]),
          B2 = P([cr.x + w, cr.z - 0.23]);
        F.strip(A, B, n, n, y + a, y + c, tint, sd);
        F.strip(B2, A2, m, m, y + a, y + c, tint, sd);
      }
  }
  for (const q of p.extra) {
    const y0 = yOf(b, q.k0),
      y1 = yOf(b, fl) + q.up,
      r = [
        [q.x0, q.zf],
        [q.x1, q.zf],
        [q.x1, q.zb],
        [q.x0, q.zb],
      ].map(P),
      S = q.kind === 'stair';
    F.top = y1;
    for (let i = 0; i < 4; i++) {
      const A = r[i],
        B = r[(i + 1) % 4],
        l = hyp(B[0] - A[0], B[1] - A[1]),
        n = [-(B[1] - A[1]) / l, (B[0] - A[0]) / l];
      if (S && i === 0) F.wallN(A, B, n, n, y0, y1, 1, 2, 0, Math.max(1, Math.round((y1 - y0) / b.fh)), FL.deco2, 0, tint, sd + 5, 1.2);
      else if (S) F.strip(A, B, n, n, y0, y1, tint, sd);
      else
        F.wallN(
          A,
          B,
          n,
          n,
          y0,
          y1,
          i,
          i + Math.max(1, Math.round(l / 3.4)),
          (sd >> 3) & 3,
          ((sd >> 3) & 3) + 1,
          q.kind === 'room' && i === 0 ? FL.plain : FL.side,
          0,
          tint,
          sd + 7,
          0.8,
        );
    }
    F.top = 1e4;
    if (q.kind === 'shed') {
      /* tin roof, sloping */ const k = 0.75,
        a = [r[0][0], y1 - k, r[0][1]],
        c = [r[1][0], y1 - k, r[1][1]],
        d2 = [r[2][0], y1 + 0.25, r[2][1]],
        e = [r[3][0], y1 + 0.25, r[3][1]],
        n = N([0, 1]);
      F.quad3([a, c, d2, e], [n[0] * 0.25, 0.96, n[1] * 0.25], FL.roof, 2, [0.62, 0.7, 0.78], sd);
    } else F.poly(r, y1, true, FL.roof, 2, WHITE, sd);
  }
}
const shopCell = (sd, k) => Math.floor(hash(sd + k * 17) * 16);
const shopSide = (b, f) => hash(b.sd * 5 + f * 77) < 0.72;
/* clay tiles: a hipped roof on free-standing houses, a gable in a row; the eaves reach out over the galleries */
function tileRoof(F, b, y) {
  const { P, N } = frameOf(b),
    p = planOf(b),
    hw = b.w / 2,
    zf = b.d / 2 + p.arc,
    zb = -b.d / 2,
    ov = b.st === 3 ? 1.38 : 0.7,
    T = p.T[p.T.length - 1].E,
    open = f => T.some(e => e.f === f && e.fr < b.fl),
    oR = open(1),
    oL = open(3),
    oB = open(2),
    x0 = -hw - (oL ? ov : 0),
    x1 = hw + (oR ? ov : 0),
    z0 = zb - (oB ? ov : 0),
    z1 = zf + ov,
    W = x1 - x0,
    D = z1 - z0,
    along = W >= D,
    h = Math.min(W, D) * 0.27,
    ye = y - 0.1,
    r = (Math.min(W, D) / 2) * 0.92,
    V = (x, z, yy) => {
      const q = P([x, z]);
      return [q[0], yy, q[1]];
    },
    wood = [
      [0.1, 0.055, 0.03],
      [0.05, 0.12, 0.1],
      [0.16, 0.15, 0.13],
      [0.07, 0.1, 0.16],
    ][b.sd % 4];
  const tri = (L, nx, nz) => {
    const n = N([nx, nz]),
      run = (along && nz) || (!along && nx) ? Math.min(W, D) / 2 : r,
      l = hyp(h, run),
      k = [(n[0] * h) / l, run / l, (n[1] * h) / l],
      b0 = F.v,
      o = L[0],
      ax = [L[1][0] - o[0], L[1][2] - o[2]],
      al = hyp(ax[0], ax[1]) || 1;
    for (const v of L) {
      const dx = v[0] - o[0],
        dz = v[2] - o[2],
        u = (dx * ax[0] + dz * ax[1]) / al;
      F.vx(v[0], v[1], v[2], k[0], k[1], k[2], u / 1.6, (((v[1] - ye) / h) * l) / 1.6, FL.tile, 2, WHITE, b.sd, 1);
    }
    for (let i = 1; i < L.length - 1; i++) F.ix.p3(b0, b0 + i, b0 + i + 1);
  };
  const gab = (L, nx, nz) => {
    const n = N([nx, nz]),
      b0 = F.v;
    L.forEach((q, i) => {
      const v = P(q);
      F.vx(v[0], i === 2 ? y + h * 0.96 : y - 0.1, v[1], n[0], 0, n[1], 0.012 + i * 0.01, 0.4, FL.plain, 0, b.tint, b.sd, 0);
    });
    F.ix.p3(b0, b0 + 1, b0 + 2);
  };
  if (along) {
    const zm = (z0 + z1) / 2,
      a = x0 + (oL ? r : 0),
      c = x1 - (oR ? r : 0);
    tri([V(x0, z1, ye), V(x1, z1, ye), V(c, zm, y + h), V(a, zm, y + h)], 0, 1);
    tri([V(x1, z0, ye), V(x0, z0, ye), V(a, zm, y + h), V(c, zm, y + h)], 0, -1);
    if (oR) tri([V(x1, z1, ye), V(x1, z0, ye), V(c, zm, y + h)], 1, 0);
    else
      gab(
        [
          [x1, z1],
          [x1, z0],
          [x1, zm],
        ],
        1,
        0,
      );
    if (oL) tri([V(x0, z0, ye), V(x0, z1, ye), V(a, zm, y + h)], -1, 0);
    else
      gab(
        [
          [x0, z0],
          [x0, z1],
          [x0, zm],
        ],
        -1,
        0,
      );
  } else {
    const xm = (x0 + x1) / 2,
      a = z1 - r,
      c = z0 + (oB ? r : 0);
    tri([V(x1, z1, ye), V(x1, z0, ye), V(xm, c, y + h), V(xm, a, y + h)], 1, 0);
    tri([V(x0, z0, ye), V(x0, z1, ye), V(xm, a, y + h), V(xm, c, y + h)], -1, 0);
    tri([V(x0, z1, ye), V(x1, z1, ye), V(xm, a, y + h)], 0, 1);
    if (oB) tri([V(x1, z0, ye), V(x0, z0, ye), V(xm, c, y + h)], 0, -1);
    else
      gab(
        [
          [x1, z0],
          [x0, z0],
          [xm, z0],
        ],
        0,
        -1,
      );
  }
  /* boarded underside and a fascia, so the eaves are solid from below */ const C = [
      [x0, z1],
      [x1, z1],
      [x1, z0],
      [x0, z0],
    ],
    Q = C.map(P);
  F.poly(
    Q,
    ye - 0.13,
    false,
    FL.plain,
    0,
    wood.map(v => v * 2.4),
    b.sd,
  );
  for (let i = 0; i < 4; i++) {
    const n = N(
      [
        [0, 1],
        [1, 0],
        [0, -1],
        [-1, 0],
      ][i],
    );
    F.strip(Q[i], Q[(i + 1) % 4], n, n, ye - 0.14, ye + 0.03, wood, b.sd);
  }
}
/* ---- level 2: ledges, parapets, roof clutter. Streamed in 144 m cells ---- */
function ledge(F, P, N, E, y0, y1, o, tint, sd, fk = 0) {
  const C = offsetRing(E, o, false, fk),
    n = E.length;
  for (let i = 0; i < n; i++) {
    const e = E[i];
    if (e.fr > fk) continue;
    const j = (i + 1) % n,
      A = P(C[i]),
      B = P(C[j]),
      a = P(e.a),
      c = P(E[j].a),
      n0 = N(e.na),
      n1 = N(e.nb);
    F.strip(A, B, n0, n1, y0, y1, tint, sd);
    F.quad3(
      [
        [A[0], y1, A[1]],
        [B[0], y1, B[1]],
        [c[0], y1, c[1]],
        [a[0], y1, a[1]],
      ],
      [0, 1, 0],
      FL.roof,
      2,
      tint,
      sd,
    );
    F.quad3(
      [
        [a[0], y0, a[1]],
        [c[0], y0, c[1]],
        [B[0], y0, B[1]],
        [A[0], y0, A[1]],
      ],
      [0, -1, 0],
      FL.plain,
      0,
      tint.map(v => v * 0.8),
      sd,
    );
    /* close the open end against a neighbour */ if (E[(i + n - 1) % n].fr > fk) {
      const q = N([-(e.b[0] - e.a[0]) / e.l, -(e.b[1] - e.a[1]) / e.l]);
      F.quad3(
        [
          [a[0], y0, a[1]],
          [A[0], y0, A[1]],
          [A[0], y1, A[1]],
          [a[0], y1, a[1]],
        ],
        [q[0], 0, q[1]],
        FL.plain,
        0,
        tint,
        sd,
      );
    }
    if (E[j].fr > fk) {
      const q = N([(e.b[0] - e.a[0]) / e.l, (e.b[1] - e.a[1]) / e.l]);
      F.quad3(
        [
          [B[0], y0, B[1]],
          [c[0], y0, c[1]],
          [c[0], y1, c[1]],
          [B[0], y1, B[1]],
        ],
        [q[0], 0, q[1]],
        FL.plain,
        0,
        tint,
        sd,
      );
    }
  }
}
const LEDGE = {
  0: [0.8, 0.885, 0.5],
  1: [-0.05, 0.02, 0.16],
  2: [-0.05, 0.02, 0.14],
  3: [-0.035, 0.015, 0.98],
  4: [-0.055, 0.005, 0.09],
  5: [0.745, 0.8, 0.55],
  6: [-0.02, 0.02, 0.12],
};
/* mouldings are picked out in white, in the wall's own colour or in something darker */
const TRIMS = ['#fbf7ee', '#f3ead8', '#fbf7ee', null, null, '#b98a5c', '#a5563f', '#6f8f86', '#d9c7a4', null].map(v => v && srgb(v));
const trimOf = b => {
  const t = b.st === 2 ? srgb('#e9dcc6') : b.st === 5 || b.st === 6 || b.tower ? TRIMS[(b.sd >> 3) % 5] : TRIMS[(b.sd >> 3) % 10];
  return t || b.tint.map(v => Math.min(1, v * 1.02));
};
/* the raised middle of a parapet, stepped or arched. Returned as slices [half width, y0, y1] so walls near and far agree */
const crestOf = (b, t) => {
  if (!t.roof || b.tower || b.tile || ![0, 1, 3].includes(b.st) || hash(b.sd * 2.3 + 27.3) >= 0.62) return null;
  const f = t.E.filter(e => e.f === 0 && !e.arc && !e.cheek && !e.cut).sort((q, r) => r.l - q.l)[0];
  if (!f || f.l < 3.2) return null;
  const w = Math.min(f.l * 0.42, 4.2),
    n = b.st === 1 ? 5 : 3,
    h = b.st === 1 ? 0.32 : 0.36,
    S = [];
  for (let q = 0; q < n; q++) S.push([(w / 2) * (b.st === 1 ? Math.cos((q / n) * 1.45) : 1 - (q / n) * 0.75), q * h, (q + 1) * h]);
  return { x: (f.a[0] + f.b[0]) / 2, z: f.a[1], S };
};
function boxAt(F, P, N, x0, x1, z0, z1, y0, y1, tint, sd, bottom) {
  /* x along, z towards the front */ const r = [
      [x0, z1],
      [x1, z1],
      [x1, z0],
      [x0, z0],
    ].map(P),
    n = [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
    ].map(N);
  for (let i = 0; i < 4; i++) F.strip(r[i], r[(i + 1) % 4], n[i], n[i], y0, y1, tint, sd);
  F.quad3(
    r.map(p => [p[0], y1, p[1]]),
    [0, 1, 0],
    FL.roof,
    2,
    tint,
    sd,
  );
  if (bottom)
    F.quad3(
      [r[3], r[2], r[1], r[0]].map(p => [p[0], y0, p[1]]),
      [0, -1, 0],
      FL.plain,
      0,
      tint.map(v => v * 0.8),
      sd,
    );
}
function ledges(F, b) {
  if (b.marine) return;
  const p = planOf(b),
    { P, N } = frameOf(b),
    { st, sd, fl, fh } = b,
    L = LEDGE[st],
    t1 = trimOf(b),
    H = k => hash(sd * 2.3 + k * 9.1),
    slab = b.tint.map(v => v * 0.9);
  F.age = 0;
  F.top = 1e4;
  for (const t of p.T) {
    const yt = yOf(b, t.k1),
      out = st === 3 ? e => (e.road ? 0.98 : 0.1) : L ? L[2] : 0;
    if (t.k0 && L)
      for (let k = t.k0; k < t.k1; k++) {
        const y = yOf(b, k);
        ledge(F, P, N, t.E, y + L[0] * fh, y + L[1] * fh, out, st === 3 ? slab : t1, sd, k);
      }
    if (t.k0 === 0 && fl > 1) {
      /* a canopy line over the shops and doors */ if (!p.arc) ledge(F, P, N, t.E, yt - 0.16, yt + 0.05, 0.22, t1, sd);
      continue;
    }
    if (b.tile && t.roof) continue;
    /* top: cornice, parapet with a coping, inside face */ if (st !== 7)
      ledge(
        F,
        P,
        N,
        t.E,
        yt - (st === 1 || st === 2 ? 0.34 : 0.16),
        yt + 0.04,
        st === 1 || st === 2 ? 0.46 : st === 0 ? 0.42 : st === 3 ? e => (e.road ? 1.02 : 0.2) : 0.26,
        t1,
        sd,
        t.k1 - 1,
      );
    const h = t.deck ? 1.0 : 0.85,
      I = offsetRing(t.E, -0.2, true),
      O = offsetRing(t.E, 0.07, false, t.k1 - 1),
      n = t.E.length,
      in_ = b.tint.map(v => v * 0.85);
    for (let i = 0; i < n; i++) {
      const e = t.E[i],
        j = (i + 1) % n,
        a = P(I[i]),
        c = P(I[j]),
        A = P(O[i]),
        B = P(O[j]),
        m = N([-e.na[0], -e.na[1]]),
        y = yt + h;
      F.strip(c, a, m, m, yt, y + 0.06, in_, sd);
      F.quad3(
        [
          [A[0], y + 0.06, A[1]],
          [B[0], y + 0.06, B[1]],
          [c[0], y + 0.06, c[1]],
          [a[0], y + 0.06, a[1]],
        ],
        [0, 1, 0],
        FL.roof,
        2,
        t1,
        sd,
      );
      if (e.fr < t.k1) F.strip(A, B, N(e.na), N(e.nb), y - 0.05, y + 0.06, t1, sd);
    }
    const cr = crestOf(b, t);
    if (cr)
      for (const [w, a, c] of cr.S)
        boxAt(F, P, N, cr.x - w, cr.x + w, cr.z - 0.24, cr.z + 0.05, yt + h + 0.06 + a, yt + h + 0.06 + c, t1, sd);
  }
  for (const q of p.extra) {
    const y1 = yOf(b, fl) + q.up;
    if (q.kind === 'shed') continue;
    const E = ringEdges({ x0: q.x0, x1: q.x1, zf: q.zf, zb: q.zb, on: [1, 1, 1, 1], road: [1, 1, 1, 1], cor: {}, bay: 3 });
    ledge(F, P, N, E, y1 - 0.02, y1 + 0.16, 0.26, t1, sd);
  }
  /* water tanks: round black plastic, or a concrete box on stubby legs */ if (!b.tile && st !== 7 && b.w > 5.5) {
    const n = b.tower ? 2 : 1 + (H(8) < 0.5 ? 1 : 0),
      yr = yOf(b, fl) + 0.02;
    for (let k = 0; k < n; k++) {
      const x = (H(10 + k) - 0.5) * b.w * 0.5,
        z = -b.d * (0.1 + H(14 + k) * 0.22);
      if (H(18 + k) < 0.6) {
        const r = 0.62 + H(20 + k) * 0.25,
          h = 1.35 + H(22 + k) * 0.4,
          m = 9,
          c = [0.055, 0.058, 0.062];
        let a = P([x, z + r]),
          na = N([0, 1]);
        const ring = [];
        for (let i = 1; i <= m; i++) {
          const w = (i / m) * TAU,
            e = P([x + Math.sin(w) * r, z + Math.cos(w) * r]),
            ne = N([Math.sin(w), Math.cos(w)]);
          F.wallN(a, e, na, ne, yr + 0.25, yr + 0.25 + h, 0.15, 0.18, 0.15, 0.18, FL.roof, 2, c, sd, 0);
          ring.push(e);
          a = e;
          na = ne;
        }
        F.poly(ring, yr + 0.25 + h, true, FL.roof, 2, [0.075, 0.078, 0.082], sd);
      } else {
        const hx = 1.3 + H(24 + k) * 0.9,
          hz = 1.1,
          y0 = yr + 1.1;
        boxAt(F, P, N, x - hx, x + hx, z - hz, z + hz, y0, y0 + 1.5, t1, sd, true);
        for (const [i, j] of [
          [-1, 1],
          [1, 1],
          [1, -1],
          [-1, -1],
        ]) {
          const cx = x + i * (hx - 0.25),
            cz = z + j * (hz - 0.22);
          boxAt(F, P, N, cx - 0.16, cx + 0.16, cz - 0.16, cz + 0.16, yr, y0, t1, sd);
        }
      }
    }
  }
}
