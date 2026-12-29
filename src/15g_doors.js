/* ============================================================
   15g  DOORS: getting into and out of everything on wheels, for you and for everybody else.
        Walk to the door, hand on the handle, door open, one leg in, duck, sit, pull it shut; a leg over the bike and a kick on the starter.
        The motion is written in the vehicle's own frame (u = outwards on the side he uses, y up, z ahead), so it holds while the vehicle
        still rolls. enterVehicle() and exitVehicle() stay instant for scripts; the F key goes through here
   ============================================================ */
/* where people sit: hip point in the vehicle's frame */
function seatPt(v, seat) {
  const d = v.S.drv,
    two = !!v.S.two;
  if (seat === 'fl') return { x: -d[0], y: d[1] + 0.05, z: d[2] };
  const b = typeof BACKSEAT !== 'undefined' && BACKSEAT[v.type];
  if (seat === 'rl' || seat === 'rr')
    return b ? { x: seat === 'rl' ? b[0] : -b[0], y: d[1] + 0.05 + b[1], z: d[2] + b[2] } : { x: -d[0], y: d[1] + 0.05, z: d[2] };
  return { x: d[0], y: d[1] + (two ? 0.06 : 0.05), z: d[2] };
}
/* the door leaf itself, where the model has one (parts 12 left, 13 right of 12c). a = how far open, in radians */
function doorSet(v, s, a) {
  v.dA = v.dA || [0, 0];
  v.dA[s > 0 ? 0 : 1] = a;
  const h = v.S.hinge && v.S.hinge[s > 0 ? 12 : 13];
  if (!h || typeof dmOf !== 'function') return false;
  const m = dmOf(v),
    k = s > 0 ? 4 : 5,
    r = m.bent || (m.bent = [0, 0, 0, 0, 0, 0, 0]);
  if (!m.held) m.held = {};
  if (!m.held[k]) {
    m.held[k] = 1;
    r[k] = m.want[k] || 0;
  }
  m.piv[k] = h;
  const g = -s * a;
  m.ang[k] = m.want[k] = Math.abs(a) < 0.01 ? r[k] : g;
  m.vel[k] = 0;
  if (Math.abs(a) < 0.01) m.held[k] = 0;
  dmWrite(v);
  return true;
}
/* ---------- the four ways in. Each gives a list of key poses in the vehicle's frame; time runs 0..1 ---------- */
const GETB = {
  dip: 0,
  ry: 0,
  tw: 0,
  bd: 0.06,
  hk: 0.6,
  hp: 0,
  gl: 0,
  gr: 0,
  wL: 0,
  wR: 0,
  wl: 0,
  wr: 0,
  la: 0,
  ra: 0,
  lf: 0,
  rf: 0,
  Lp: [0.6, -1, -0.3],
  Rp: [-0.6, -1, -0.3],
  lp: [0.12, 0.5, 1],
  rp: [-0.12, 0.5, 1],
};
const mixP = (a, b, t) => a.map((q, i) => lerp(q, b[i], t));
function getPlan(v, seat, s, k, g) {
  const S = v.S,
    d = S.drv,
    q = seatPt(v, seat),
    drv = seat === 'drv',
    W = drv ? seatOf(v) : null,
    us = Math.abs(q.x),
    ry = q.y - PELV * k,
    A = s > 0 ? 'L' : 'R',
    B = s > 0 ? 'R' : 'L',
    I = s > 0 ? 'r' : 'l',
    O = s > 0 ? 'l' : 'r',
    key = (o, n, p, w) => {
      o[n] = p;
      if (w !== undefined) o['w' + n] = w;
      return o;
    },
    kind = S.two ? 'bike' : v.type === 'bus' ? (seat === 'rear' ? 'rear' : 'bus') : S.three ? 'open' : 'car',
    far = q.x * s < -0.05 && kind !== 'bus',
    e = n => (n === 'L' || n === 'l' ? s : -s);
  /* hands and feet where a driver has them; a passenger keeps his hands in his lap. o = the seat's own u */ const Hd = (
      n,
      o = q.x * s,
      w = W,
    ) => (w ? [o + e(n) * k * W[6] + k * W[3] * s, ry + k * W[4], q.z + k * W[5]] : [o + e(n) * 0.15, q.y + 0.14, q.z + 0.32]),
    Fd = (n, o = q.x * s, w = W) =>
      w
        ? [o + e(n) * k * W[7], ry + k * W[8], q.z + k * W[9]]
        : [
            o + e(n) * 0.11,
            Math.max(0.2, ry + 0.12) + (kind === 'open' ? 0.22 : 0.1),
            q.z + (seat === 'rl' || seat === 'rr' ? 0.38 : 0.58),
          ],
    wh = drv ? 1 : 0;
  let K,
    D,
    sit,
    H = {},
    P0;
  if (kind === 'car' || kind === 'open') {
    const open = kind === 'open',
      h = S.hinge && S.hinge[s > 0 ? 12 : 13],
      rear = seat === 'rl' || seat === 'rr',
      zd = rear ? q.z + 0.8 : h ? h[2] : d[2] + 0.84,
      hw = S.hw,
      hx = h ? Math.abs(h[0]) : hw - 0.03,
      hy = Math.min(1.08, S.h * 0.59),
      top = Math.min(S.h, q.y + 1) - 0.06,
      sill = open ? 0.52 : Math.max(0.44, ry + 0.42),
      fl = Math.max(g, 0) + 0.102,
      zo = open && rear ? 0.36 : 0 /* the opening of an auto lies in front of the bench, not beside it */,
      dz = open ? q.z + 0.12 + zo : zd - 0.98,
      leaf = !!h && typeof dmOf === 'function',
      at = (b, r, o = 0) => {
        const a = leaf ? b : 0;
        return [hx + Math.sin(a) * r + Math.cos(a) * o, hy, zd - Math.cos(a) * r + Math.sin(a) * o];
      };
    P0 = [hw + (open ? 0.34 : 0.4), g, dz];
    H.rear = rear;
    const near = Math.max(us, 0.2),
      w0 = far ? null : W,
      h0 = n => Hd(n, near, w0),
      f0 = n => Fd(n, near, w0),
      wn = far ? 0 : wh,
      hold = open ? [hw - 0.04, Math.min(1.34, S.h * 0.8), q.z + 0.46] : at(0, 0.84, 0.01),
      op = open ? hold : at(1.08, 0.84, 0.01),
      pull = a => (open ? hold : at(a, 0.46, -0.09)),
      rf = [hw - 0.07, top - (open ? 0.16 : 0), q.z - 0.02],
      OG = [hw + 0.15, fl, q.z + 0.16 + zo];
    K = [
      [0, key({ Q: P0, qa: 1.2 }, A, hold, 0)],
      [0.1, key({ bd: 0.14, hp: 0.25 }, A, hold, 1), 'h'],
      [0.27, key({ Q: [hw + (open ? 0.24 : 0.46), g, dz + 0.02], qa: 1.0, dr: open ? 0 : 1.08, bd: 0.1, hp: 0.1 }, A, op, 1)],
      [
        0.4,
        key(
          key(
            key(
              key({ Q: [hw + 0.2, g, q.z - 0.02 + zo], qa: 0.66, dip: -0.1, bd: 0.4, sb: s * 0.1, hp: 0.15 }, A, mixP(op, rf, 0.6), 0.5),
              B,
              rf,
              1,
            ),
            I,
            [hw - 0.02, sill, q.z + 0.34 + zo * 0.55],
            1,
          ),
          O,
          OG,
          1,
        ),
      ],
      [
        0.54,
        key(
          key(
            { Q: [lerp(near, hw, 0.42), lerp(g, ry, 0.6), q.z + zo * 0.92], qa: 0.34, dip: -0.09, bd: 0.74, sb: s * 0.16 },
            A,
            h0(A),
            0.5 * wn,
          ),
          I,
          mixP(f0(I), [hw, sill, q.z + 0.4], 0.18),
          1,
        ),
      ],
      [
        0.68,
        key(
          key({ Q: [near, ry, q.z + zo * 0.62], qa: 0.14, dip: 0, bd: 0.34, sb: -s * 0.14, dr: open ? 0 : 1.0 }, A, pull(1.0), 0.9),
          B,
          mixP(rf, h0(B), 0.7),
          lerp(0.35, 1, wn),
        ),
      ],
      [
        0.8,
        key(
          key(
            { Q: [near, ry, q.z + zo * 0.25], qa: 0.06, bd: 0.12, sb: -s * 0.16, dr: open ? 0 : 0.6 },
            O,
            [hw - 0.06, sill + 0.02, q.z + 0.38 + zo * 0.45],
            1,
          ),
          A,
          pull(0.6),
          1,
        ),
      ],
      [
        0.9,
        key(
          key({ Q: [near, ry, q.z + zo * 0.06], bd: 0, sb: 0, dr: 0 }, O, mixP(f0(O), [hw, sill, q.z + 0.4], 0.12), 1),
          A,
          pull(0),
          open ? 0.3 : 1,
        ),
        'h',
      ],
      [1, key(key(key(key({ Q: [near, ry, q.z], qa: 0, bd: -0.03 }, A, h0(A), wn), B, h0(B), wn), I, f0(I), 1), O, f0(O), 1)],
    ];
    D = open ? 1.0 : 1.22;
    sit = 0.47;
    if (far) {
      /* in by the other door, then over the gear lever to the wheel */ const f = 0.8,
        o = q.x * s;
      for (const c of K) c[0] *= f;
      K.push(
        [
          0.9,
          {
            Q: [(near + o) / 2, ry + 0.05, q.z + 0.02],
            bd: 0.26,
            L: Hd('L', o),
            R: Hd('R', o),
            wL: 0.7 * wh,
            wR: 0.7 * wh,
            [I]: Fd(I, o),
            [O]: mixP(f0(O), Fd(O, o), 0.45),
          },
        ],
        [1, { Q: [o, ry, q.z], bd: -0.03, wL: wh, wR: wh, [O]: Fd(O, o) }],
      );
      D = open ? 1.2 : 1.5;
      sit *= f;
    }
  } else if (kind === 'bike') {
    /* hand on the bars, a leg over the tail, sit, up on the starter and down */ const G1 = Hd('L'),
      G2 = Hd('R'),
      gy = g + 0.102,
      tail = q.y + 0.24,
      dn = n => [e(n) * 0.25, gy + 0.05, q.z + 0.1];
    P0 = [0.5, g, q.z + 0.1];
    K = [
      [0, { Q: P0, qa: 0.75, L: G1, R: G2 }],
      [0.15, { Q: [0.47, g, q.z + 0.12], qa: 0.42, bd: 0.3, wL: 1, wR: 1 }],
      [
        0.27,
        key(
          key({ Q: [0.44, g, q.z + 0.06], qa: 0.26, bd: 0.42, sb: s * 0.1 }, O, [0.34, gy, q.z + 0.1], 1),
          I,
          [0.4, gy + 0.06, q.z - 0.3],
          1,
        ),
      ],
      [0.4, key({ Q: [0.36, g + 0.03, q.z + 0.02], qa: 0.12, bd: 0.6, sb: s * 0.16 }, I, [0.3, tail - 0.1, q.z - 0.74], 1)],
      [0.51, key({ Q: [0.2, lerp(g, ry, 0.55), q.z], qa: 0.05, bd: 0.58, sb: s * 0.08 }, I, [-0.06, tail + 0.06, q.z - 0.64], 1)],
      [0.62, key({ Q: [0.04, ry + 0.04, q.z], qa: 0, bd: 0.36, sb: 0 }, I, [-0.34, q.y - 0.12, q.z - 0.06], 1)],
      [0.7, key({ Q: [0, ry, q.z], bd: 0.24, L: G1, R: G2 }, I, dn(I), 1)],
      [0.79, { Q: [0, ry + 0.15, q.z + 0.06], bd: 0.4, dip: 0.04, l: dn('l'), r: [-0.24 * s, ry + k * W[8] + 0.3, q.z + 0.22] }],
      [0.87, { Q: [0, ry + 0.01, q.z + 0.02], bd: 0.26, dip: 0, r: [-0.27 * s, gy + 0.03, q.z + 0.06] }, 'x'],
      [1, { Q: [0, ry, q.z], bd: 0.22, l: dn('l'), r: Fd('r') }],
    ];
    for (const c of K)
      if (c[0] >= 0.7) {
        c[1].lf = 0.42;
        c[1].rf = c[0] > 0.8 ? 0 : 0.42;
      }
    D = 1.36;
    sit = 0.44;
    H = { kick: 0.86, stand: [0.52, 0.72] };
  } else {
    /* the bus: two high steps, stooping under the upper deck; then the driver's seat, or a place by the rear door */
    const hw = S.hw,
      rear = kind === 'rear',
      zc = rear ? busAt(v).z : busAt(v).zf,
      fl = busAt(v).fl,
      a1 = fl + 0.102,
      a0 = Math.min(a1, g + 0.66);
    P0 = [hw + 0.42, g, zc];
    K = [
      [0, { Q: P0, qa: 1.57 }],
      [0.12, { Q: [hw + 0.34, g, zc], bd: 0.16, L: [hw - 0.02, 1.42, zc - 0.4], R: [hw - 0.02, 1.5, zc + 0.4], wL: 1, wR: 1 }],
      [0.26, { Q: [hw + 0.14, g + 0.06, zc], bd: 0.34, r: [hw - 0.2, a0, zc + 0.08], wr: 1, l: [hw + 0.3, g + 0.102, zc - 0.1], wl: 1 }],
      [
        0.42,
        {
          Q: [hw - 0.26, lerp(g, fl, 0.86), zc],
          bd: 0.36,
          L: [hw - 0.02, 1.5, zc - 0.4],
          R: [hw - 0.02, 1.62, zc + 0.4],
          l: [hw + 0.02, a1 - 0.1, zc - 0.16],
          lf: 0.6,
        },
      ],
      [0.54, { Q: [hw - 0.52, fl, zc], bd: 0.2, wL: 0.1, wR: 0.6, l: [hw - 0.7, a1, zc - 0.1], lf: 0, r: [hw - 0.24, a1, zc + 0.1] }],
    ];
    H = { inside: 0.5 };
    if (rear) {
      K.push(
        [0.7, { Q: [0.62, fl, zc + 0.22], qa: 1.2, bd: 0.16, wL: 0, wR: 0, wl: 0, wr: 0 }],
        [1, { Q: [0.42, fl, zc + 0.34], qa: 0.5, bd: 0.1 }],
      );
      D = 1.35;
      sit = 2;
    } else {
      K.push(
        [0.7, { Q: [-0.02, fl, zc - 0.02], qa: 1.1, bd: 0.2, wL: 0, wR: 0, wl: 0, wr: 0 }],
        [
          0.84,
          {
            Q: [-0.42, fl - 0.02, q.z + 0.1],
            qa: 0.42,
            bd: 0.34,
            dip: -0.1,
            L: Hd('L'),
            R: Hd('R'),
            wL: 0.6,
            wR: 0.6,
            l: [-0.42, a1, q.z + 0.42],
            r: [-0.74, a1, q.z + 0.4],
            wl: 1,
            wr: 1,
          },
        ],
        [1, { Q: [q.x, ry, q.z], qa: 0, bd: -0.03, L: Hd('L'), R: Hd('R'), wL: 1, wR: 1, l: Fd('l'), r: Fd('r') }],
      );
      D = 1.75;
      sit = 0.76;
    }
  }
  return { M: mkMove(K, { base: GETB }), D, sit, H, P0, s, kind, seat, door: kind === 'car' && !H.rear };
}
/* begin: p gets in (dir 1) or out (-1) of v. For you the body is PL, for the rest the person himself */
function startGet(p, v, seat, s, dir, o = {}) {
  const me = p === PL.person,
    B = me ? PL : p,
    b = bodyOf(p),
    k = p.o.size || 1,
    g = o.g ?? clamp(groundAt(...vPt(v, s * (v.S.hw + 0.5), 0), v.y0 + 0.4) - v.y0, -0.3, 0.4),
    l = vLoc(v, B.x, B.z),
    P = getPlan(v, seat, s, k, g),
    G = (b.G = Object.assign(
      {
        v,
        P,
        M: P.M,
        s,
        dir,
        d: P.D / (o.rate || 1),
        t: 0,
        u: dir > 0 ? o.from || 0 : 1,
        V: new Float32Array(PVN),
        me,
        sit: false,
        fm: 2,
        off: null,
      },
      o,
    ));
  G.t = dir > 0 ? G.u * G.d : 0;
  if (dir > 0) {
    /* what he is still short of the first pose melts away */ const V = moveAt(G.M, G.u, G.V);
    G.off = [l[0] - V[PN.Q] * s, B.y - v.y0 - V[PN.Q + 1], l[1] - V[PN.Q + 2], wrapA(B.yaw - v.yaw + s * V[PN.qa])];
    G.t0 = G.t;
  }
  p.st = 'getin';
  p.at = 0;
  p.sp = 0;
  p.inV = v;
  p.rootQ = null;
  if (dir < 0) {
    p.cl = null;
    p.bl = 1;
    b.last = null;
    b.pst = null;
    b.rel = 0;
    b.ft = null;
    if (v.S.two) v.stand = 0;
  }
  return G;
}
/* one step of it. true when done */
function getStep(p, G, dt) {
  const v = G.v,
    P = G.P,
    s = G.s;
  G.t += dt;
  const f = Math.min(1, G.t / G.d),
    u0 = G.u;
  G.u = G.dir > 0 ? f : 1 - f;
  const u = G.u,
    V = moveAt(G.M, u, G.V),
    B = G.me ? PL : p,
    o = G.off,
    w = o ? 1 - smooth(0, 0.2, G.t - G.t0) : 0,
    c = vPt(v, V[PN.Q] * s + (w ? o[0] * w : 0), V[PN.Q + 2] + (w ? o[2] * w : 0)),
    past = t => (G.dir > 0 ? u0 < t && u >= t : u0 > t && u <= t);
  B.x = c[0];
  B.z = c[1];
  B.y = v.y0 + V[PN.Q + 1] + (w ? o[1] * w : 0);
  B.yaw = wrapA(v.yaw - s * V[PN.qa] + (w ? o[3] * w : 0));
  if (G.me) {
    PL.vx = v.vx || 0;
    PL.vz = v.vz || 0;
    PL.yv = null;
    PL.hip = PL.ln = PL.lp = 0;
    PL.ssp = 0;
  }
  G.sit = u > P.sit;
  const H = P.H;
  G.fm =
    P.kind === 'bus' || P.kind === 'rear'
      ? u < 0.14 || (u > 0.6 && u < 0.8) || (P.kind === 'rear' && u >= 0.6)
        ? 2
        : 0
      : u < 0.24
        ? 2
        : 0;
  if (P.door) {
    doorSet(v, s, V[PN.dr]);
    if (past(0.13)) SND.step(0.7);
    if (G.dir > 0 ? past(0.88) : past(0.86)) SND.door();
    if (G.dir < 0 && past(0.12)) SND.door();
  } else if (P.kind !== 'bike' && past(0.45)) SND.step(0.9);
  if (P.kind === 'car' && !P.door && (G.dir > 0 ? past(0.1) || past(0.9) : past(0.9) || past(0.1))) SND.door();
  if (H.stand && (v.type === 'bike' || v.S.two)) {
    v.stand = -0.16 * (1 - smooth(H.stand[0], H.stand[1], u));
    if (!v.stand) v.roll = damp(v.roll, 0, 20, dt);
  }
  if (H.kick && G.dir > 0 && v.H.eng !== 'none') {
    if (past(0.79)) SND.step(0.5);
    if (past(H.kick)) {
      SND.thud(0.7);
      SND.clank(0.25);
      if (G.seat0 !== 'pass') burst('smoke', ...(q => [q[0], v.y0 + 0.3, q[1]])(vPt(v, -0.2, -v.S.hl * 0.8)), 3);
    }
  }
  /* the body dips as he sits down */ if ((G.dir > 0 && past(P.sit + 0.14)) || (G.dir < 0 && past(P.sit))) {
    v.rv += (P.kind === 'bike' ? 0.1 : 0.22) * s * (v.type === 'bus' ? 0.2 : 1) * (G.dir > 0 ? -1 : 1);
    v.pv += 0.08;
  }
  return f >= 1 || (G.dir < 0 && u <= (G.stopAt || 0));
}
{
  const pt = (G, n, o = 0) => {
    const i = PN[n],
      c = vPt(G.v, G.V[i] * G.s, G.V[i + 2] + o);
    return [c[0], G.v.y0 + G.V[i + 1], c[1]];
  };
  POSES.getin = {
    feet: c => (c.body.G ? c.body.G.fm : 0),
    bl: 0.1,
    rel: 0.16,
    clip: c => (c.body.G && c.body.G.sit ? (c.o.k === 'f' ? 'fsit' : 'sit1') : c.o.k === 'f' ? 'fidle1' : 'idle1'),
    v(c, b, V) {
      const G = b.G;
      if (!G) {
        V.set(poseVec(GETB));
        return;
      }
      V.set(G.V);
      for (const n of ['wL', 'wR', 'wl', 'wr']) V[PN[n]] = 0;
    },
    post(c, b) {
      const G = b.G;
      if (!G) return;
      const V = G.V;
      for (const n of ['L', 'R']) {
        const w = V[PN['w' + n]] * smooth(0, 0.08, b.fk);
        if (w > 0.02) {
          const t = pt(G, n),
            e = n === 'L' ? 1 : -1;
          reach(c, n, t[0], t[1], t[2], 0.6 * e, -1, -0.3, w, true);
          if (NBn === NB && GRIPR) {
            curl(c, n === 'L' ? LFIN : RFIN, n === 'L' ? GRIPL : GRIPR, w * 0.7);
            for (const i of n === 'L' ? LFIN : RFIN) fkBone(i, c.q);
          }
        }
      }
      for (const n of ['l', 'r']) {
        const w = V[PN['w' + n]];
        if (w > 0.02) {
          const t = pt(G, n),
            e = n === 'l' ? 1 : -1,
            i = n === 'l' ? 16 : 20;
          reach(c, n, t[0], t[1], t[2], 0.14 * e, 0.7, 1, w, true);
          const q = flatFoot(c, n === 'l' ? 0 : 1, 0, V[PN[n + 'f']] - 0.12 * (G.sit ? 1 : 0));
          qnl(WQ, i * 4, WQ, i * 4, q, 0, w);
          if (i + 1 < NBn) fkBone(i + 1, c.q);
        }
      }
    },
  };
}
/* ---------- other people: drivers who have had enough, passengers, policemen tumbling out of a jeep ---------- */
function getBrain(p, dt) {
  const G = p.body && p.body.G;
  if (!G || G.v.gone || !VEHS.includes(G.v) || p.st !== 'getin') {
    endGet(p);
    return;
  }
  if (getStep(p, G, dt)) endGet(p, true);
}
function endGet(p, ok) {
  const G = p.body && p.body.G;
  if (p.body) p.body.G = null;
  p.inV = null;
  p.rootQ = null;
  if (p.brain === getBrain) p.brain = (G && G.brain0) || null;
  if (p.st === 'getin') p.st = 'idle';
  if (G && G.P.door) {
    const a = G.V[PN.dr];
    a > 0.03 ? letShut(G.v, G.s, a, G.dir < 0 ? 0.25 + fxr() * 0.5 : 0.1) : doorSet(G.v, G.s, 0);
  }
  if (G && G.done) G.done(p, ok);
}
function npcGet(p, v, seat, s, dir, o = {}) {
  if (p.brain === getBrain) endGet(p);
  const b0 = p.brain;
  startGet(p, v, seat, s, dir, o);
  p.body.G.brain0 = b0;
  p.brain = getBrain;
  if (dir < 0) getStep(p, p.body.G, 0);
  return p.body.G;
}
const seenAt = (x, z, r = 42) => hyp(x - camera.position.x, z - camera.position.z) < r;
/* hauled out by the collar: over the sill, two steps, down on the hands */
function dragBrain(p, dt) {
  const D = p.body.D,
    v = D.v;
  if (!v || !VEHS.includes(v)) {
    p.brain = null;
    p.inV = null;
    return;
  }
  D.t += dt;
  const u = Math.min(1, D.t / D.d),
    e = u * u * (3 - 2 * u),
    q = [lerp(D.a[0], D.b[0], e), lerp(D.a[1], D.b[1], smooth(0.1, 0.75, u)), lerp(D.a[2], D.b[2], e)],
    c = vPt(v, q[0], q[2]);
  p.x = c[0];
  p.z = c[1];
  p.y = v.y0 + q[1];
  p.yaw = wrapA(v.yaw + lerp(0, D.s * PI * 0.5, smooth(0.1, 0.7, u)));
  p.st = 'dragged';
  if (u >= 1) {
    p.inV = null;
    p.brain = p.brain1 || null;
    const sx = D.s * Math.cos(v.yaw),
      sz = -D.s * Math.sin(v.yaw),
      k = D.k || 1.9;
    p.y = groundAt(p.x, p.z, p.y + 0.2);
    if (D.soft) {
      p.st = 'walk';
      p.mode = 'flee';
      p.fx = sx;
      p.fz = sz;
      p.tm = 6;
    } else topple(p, sx * k + (v.vx || 0) * 0.5, sz * k + (v.vz || 0) * 0.5, 1.1 + rng() * 0.8);
  }
}
{
  const M = mkMove(
    [
      [0, { dip: -0.3, bd: 0.2, L: [0.3, 1.0, 0.4], R: [-0.3, 1.0, 0.4], l: [0.12, 0.2, 0.5], r: [-0.12, 0.2, 0.5] }],
      [
        0.35,
        { dip: -0.24, bd: 0.62, tw: 0.4, rz: -0.2, L: [0.5, 1.2, 0.3], R: [-0.4, 0.9, 0.55], l: [0.16, 0.3, 0.3], r: [-0.12, 0.22, 0.1] },
      ],
      [
        0.75,
        {
          dip: -0.2,
          bd: 0.78,
          tw: 0.1,
          rz: 0,
          L: [0.4, 0.8, 0.6],
          R: [-0.4, 0.72, 0.62],
          l: [0.14, 0.14, 0.26],
          r: [-0.14, 0.12, -0.3],
          rf: 0.8,
        },
      ],
      [1, { dip: -0.34, bd: 1.0, L: [0.3, 0.42, 0.7], R: [-0.3, 0.38, 0.72], l: [0.14, 0.12, 0.12], r: [-0.14, 0.16, -0.4], rf: 1 }],
    ],
    { base: Object.assign({}, GETB, { wL: 1, wR: 1, wl: 1, wr: 1, lp: [0.12, 0.1, 1], rp: [-0.12, 0.1, 1] }) },
  );
  POSES.dragged = {
    feet: 0,
    bl: 0.08,
    clip: 'idle1',
    v(c, b, V) {
      moveAt(M, b.D ? b.D.t / b.D.d : 1, V);
    },
  };
}
/* take the driver out of his seat on side s. He is the man who was sitting there, not a stranger */
function pullOut(v, s, o = {}) {
  if (!v.driver) return null;
  const R = RNG(rng() * 1e9),
    p = newPerson(R, v.type === 'police' ? 'police' : 'cabbie', v.x, v.y0, v.z, v.yaw),
    mine = v.ai === 'mine',
    q = seatPt(v, 'drv');
  if (v.hd && v.hd.o !== HERO) p.o = v.hd.o;
  p.o.shirt = v.driver;
  p.o.umb = null;
  p.hp = 30;
  p.mode = 'flee';
  const c = Math.cos(v.yaw),
    n = Math.sin(v.yaw);
  p.fx = c * s;
  p.fz = -n * s;
  p.tm = 6;
  v.driver = null;
  if (v.ai === 'lane' || v.ai === 'dyn') v.ai = 'parked';
  v.keepT = 60;
  if (v.type === 'police') {
    p.o.prop = null;
    Object.assign(p, { cop: true, hp: 70, brain1: copBrain, arm: 'lathi', weapon: 'lathi', keep: true, cd: 1, mode: undefined });
    if (!v.mateOut) {
      const q = newPerson(R, 'police', v.x, v.y0, v.z, v.yaw);
      q.o = Object.assign({}, mateOf(v).o);
      Object.assign(q, { cop: true, hp: 70, arm: 'lathi', keep: true, cd: 0.8, jeep: v, seat: 'fl', wt: 0.25, brain: seatedBrain });
      v.mateOut = true;
      PEDS.push(q);
      seatedBrain(q, 0);
    }
    v.ai = 'parked';
    v.siren = 0;
    const u = WANTED.units.indexOf(v);
    if (u >= 0) WANTED.units.splice(u, 1);
  }
  const k = p.o.size || 1,
    g = clamp(groundAt(...vPt(v, s * (v.S.hw + 0.8), q.z), v.y0 + 0.4) - v.y0, -0.4, 0.4),
    bus = v.type === 'bus';
  bodyOf(p).D = {
    v,
    s,
    t: 0,
    d: o.d || 0.5,
    a: [q.x, q.y - PELV * k, q.z],
    b: [s * (v.S.hw + (v.S.two ? 0.7 : 0.95)), g, bus ? busAt(v).zf + 0.1 : q.z + (v.S.two ? -0.1 : 0.22)],
    soft: o.soft,
    k: o.k,
  };
  p.inV = v;
  p.brain = dragBrain;
  p.st = 'dragged';
  p.at = 0;
  PEDS.push(p);
  dragBrain(p, 0);
  SND.shout(p);
  if (!mine && !o.quiet) addHeat(v.type === 'police' ? 1.3 : PEDS.some(q => q.cop && hyp(q.x - PL.x, q.z - PL.z) < 40) ? 1 : 0.45);
  return p;
}
{
  const dr = driverOut;
  driverOut = function (v, down) {
    const p = dr(v, down);
    if (p && !down && !v.S.two && seenAt(v.x, v.z) && hyp(v.vx || 0, v.vz || 0) < 4 && Math.abs(wrapA(v.roll || 0)) < 0.5) {
      const s = vLoc(v, p.x, p.z)[0] < 0 ? -1 : 1;
      if (v.type !== 'bus' || s > 0) npcGet(p, v, 'drv', v.type === 'bus' ? 1 : s, -1, { rate: 1.35 });
    }
    return p;
  };
}
/* ---------- two officers in every police jeep. You see both in their seats; when it has stopped they open the doors, swing their legs out and run;
   when you are off and away, or the matter is closed, they run back, get in, and only then does the jeep move ---------- */
const seatRoot = (p, v, seat) => {
  const q = seatPt(v, seat),
    k = p.o.size || 1;
  _re.set(v.pitch || 0, v.yaw, v.roll || 0, 'YXZ');
  _rq.setFromEuler(_re);
  _rv.set(q.x, q.y - PELV * k, q.z).applyQuaternion(_rq);
  p.x = v.x + _rv.x;
  p.y = v.y + _rv.y;
  p.z = v.z + _rv.z;
  p.yaw = v.yaw;
  p.rootQ = (p.rootQ || new THREE.Quaternion()).copy(_rq);
  p.inV = v;
  p.sp = 0;
};
function mateOf(v) {
  if (v.mate) return v.mate;
  const c = (v.mate = newPerson(RNG(v.id * 7013 + 17), 'police', 0, 0, 0, 0)),
    o = c.o;
  o.umb = o.bag = o.prop = o.hold = null;
  o.phone = 0;
  c.st = 'ridesit';
  c.rootQ = new THREE.Quaternion();
  return c;
}
{
  const dd = drawDriver;
  drawDriver = function (v, q) {
    dd(v, q);
    if (v.type !== 'police' || v.mateOut || v === PL.on || v.ai === 'parked') return;
    const c = mateOf(v),
      s = seatPt(v, 'fl');
    c.rootQ.copy(q);
    _dp.set(s.x, s.y - PELV * (c.o.size || 1), s.z).applyMatrix4(_vm);
    c.x = _dp.x;
    c.y = _dp.y;
    c.z = _dp.z;
    c.yaw = v.yaw;
    animate(c, FDT);
    drawPerson(c, 0);
  };
}
/* in his seat, waiting for the jeep to stand still */
function seatedBrain(p, dt) {
  const v = p.jeep;
  if (!v || v.gone || !VEHS.includes(v)) {
    p.gone = true;
    p.keep = false;
    return;
  }
  seatRoot(p, v, p.seat);
  if (p.slx) {
    p.slx = Math.abs(p.slx) < 0.02 ? 0 : damp(p.slx, 0, 5, dt);
    p.x += p.slx * Math.cos(v.yaw);
    p.z -= p.slx * Math.sin(v.yaw);
  }
  p.st = p.seat === 'drv' && v.hd && v.hd.wheel ? 'drive' : 'ridesit';
  p.wheel = v.hd && v.hd.wheel;
  if (p.aboard) return;
  if (hyp(v.vx || 0, v.vz || 0) > 0.4) return;
  if ((p.wt -= dt) > 0) return;
  const s = p.seat === 'drv' ? -1 : 1,
    q = seatPt(v, p.seat),
    w = vPt(v, s * (v.S.hw + 0.5), q.z),
    free = !bodyHit(w[0], w[1], 0.22, v.y0 + 0.3);
  p.brain = copBrain;
  npcGet(p, v, p.seat, free ? s : -s, -1, {
    rate: 1.18,
    stopAt: 0.22,
    done: p => {
      p.weapon = p.arm || 'lathi';
      p.cd = Math.max(p.cd || 0, 0.5);
      p.onFoot = true;
    },
  });
}
function crewOut(v, men) {
  const d = v.hd && v.hd.o !== HERO ? v.hd.o : null,
    m = mateOf(v).o;
  v.men = men;
  v.drv0 = v.driver || KHAKI;
  v.recall = false;
  v.rcT = 0;
  v.away = 0;
  men.forEach((p, i) => {
    const drv = vLoc(v, p.x, p.z)[0] < 0;
    p.seat = drv ? 'drv' : 'fl';
    const o = drv ? d : m;
    if (o) p.o = Object.assign({}, o);
    p.o.prop = null;
    p.jeep = v;
    p.arm = p.weapon || 'lathi';
    p.weapon = null;
    p.wt = drv ? 0.32 : 0.16;
    p.aboard = p.onFoot = false;
    p.brain = seatedBrain;
    seatedBrain(p, 0);
  });
  v.driver = null;
  v.mateOut = true;
}
{
  const ch = chaseAI;
  chaseAI = function (v, dt) {
    if (v.men) {
      crewStep(v, dt);
      return;
    }
    const c0 = v.crew;
    ch(v, dt);
    if (v.crew && v.crew !== c0) crewOut(v, v.crew);
  };
}
/* the jeep while its men are out */
function crewStep(v, dt) {
  const sp = Math.max(0, hyp(v.vx || 0, v.vz || 0) - 7.5 * dt),
    s = Math.sin(v.yaw),
    c = Math.cos(v.yaw),
    g = Math.sign(v.v || 1);
  v.vx = s * sp * g;
  v.vz = c * sp * g;
  v.v = sp * g;
  v.x += v.vx * dt;
  v.z += v.vz * dt;
  v.spin += (v.v / v.S.wr) * dt;
  v.brake = 1;
  bodyMotion(v, sp > 0.2 ? -5 : 0, 0, dt);
  settle(v, dt);
  const d = hyp(PL.x - v.x, PL.z - v.z),
    mv = PL.on ? Math.abs(PL.on.v) : PL.ride ? Math.abs(PL.ride.v.v) : 0,
    calm = WANTED.stars < 1 || v.ai !== 'chase',
    far = d > (v.dd || 34) || (mv > 7 && d > 9);
  v.siren = calm ? 0 : 1;
  v.recall = calm || far || (v.recall && d > 17);
  const M = v.men.filter(p => p.jeep === v && !p.gone && PEDS.includes(p) && p.st !== 'down' && p.st !== 'floor'),
    dn = v.men.some(p => p.jeep === v && !p.gone && PEDS.includes(p) && p.st === 'down' && p.hp > 0);
  if (v === PL.on) {
    emptyJeep(v);
    return;
  }
  if (M.length && !M.some(p => p.seat === 'drv')) {
    const p = M.find(p => !p.aboard) || M[0];
    p.seat = 'drv';
    p.way = null;
    p.aboard = false;
  }
  if (!M.length && !dn) {
    /* nobody left to drive it */ v.men = v.crew = null;
    v.deployed = false;
    v.siren = 0;
    v.keep = false;
    v.ai = 'parked';
    v.keepT = 90;
    const i = WANTED.units.indexOf(v);
    if (i >= 0) WANTED.units.splice(i, 1);
    return;
  }
  if (!v.recall) {
    v.rcT = 0;
    for (const p of M)
      if (p.aboard) {
        p.aboard = false;
        p.wt = 0.1;
      }
    return;
  }
  v.rcT += dt;
  const n = M.filter(p => p.aboard).length;
  if ((n && n === M.length && !dn) || (v.rcT > 11 && n)) {
    for (const p of v.men)
      if (p.aboard) {
        p.gone = true;
        p.keep = false;
        p.jeep = null;
      } else if (p.jeep === v) p.jeep = null;
    v.men = v.crew = null;
    v.deployed = false;
    v.bd = 1e9;
    v.bt = 0;
    v.driver = v.drv0;
    v.mateOut = n < 2;
    v.hold_ = 0;
    v.route = null;
  }
}
function emptyJeep(v) {
  for (const p of v.men || [])
    if (p.jeep === v) {
      p.jeep = null;
      if (p.aboard || p.brain === seatedBrain) {
        p.gone = true;
        p.keep = false;
      }
    }
  v.men = v.crew = null;
  v.deployed = false;
  v.mateOut = true;
  v.siren = 0;
  const i = WANTED.units.indexOf(v);
  if (i >= 0) WANTED.units.splice(i, 1);
}
/* back to the jeep, round it if need be, and in */
{
  const cb = copBrain;
  copBrain = function (p, dt) {
    const v = p.jeep;
    if (v && v.men && v.recall && p.st !== 'down' && !(p.stun > 0)) {
      toJeep(p, v, dt);
      return;
    }
    if (v && v.men && WANTED.stars < 1) {
      v.recall = true;
      return;
    }
    p.way = null;
    cb(p, dt);
  };
}
/* which door: his own, unless there is no room at it. If he can't get to the wheel but the mate already sits inside, the mate slides over and drives */
function jeepWay(p, v) {
  let B = null;
  const l = vLoc(v, p.x, p.z),
    k = p.o.size || 1,
    s0 = p.seat === 'drv' ? -1 : 1;
  for (const s of [s0, -s0]) {
    const P = getPlan(v, p.seat, s, k, 0),
      w = wayRound(v, l[0], l[1], s * P.P0[0], P.P0[2]),
      c = w.l + (s === s0 ? 0 : 4) + (spotFree(v, s * P.P0[0], P.P0[2], v.y0 + 0.3) ? 0 : 60) + (p.no === s ? 25 : 0);
    if (!B || c < B.c) B = { s, c, P: w.P };
  }
  if (p.seat === 'drv' && B.s > 0) {
    const q = (v.men || []).find(q => q !== p && q.seat === 'fl' && q.aboard);
    if (q) {
      q.seat = 'drv';
      q.slx = seatPt(v, 'fl').x - seatPt(v, 'drv').x;
      p.seat = 'fl';
    }
  }
  p.way = B.P;
  p.sd = B.s;
  p.wi = 0;
  p.wb = 1e9;
  p.stk = 0;
  p.wind = p.rec = 0;
}
function toJeep(p, v, dt) {
  if (!p.way) jeepWay(p, v);
  const s = p.sd,
    last = p.wi >= p.way.length - 1,
    e = p.way[Math.min(p.wi, p.way.length - 1)],
    q = vPt(v, e[0], e[1]),
    dx = q[0] - p.x,
    dz = q[1] - p.z,
    l = hyp(dx, dz) || 1e-3,
    top = WANTED.stars > 0 ? 5.2 : 1.9;
  if (!last && l < 0.4) {
    p.wi++;
    p.wb = 1e9;
    return;
  }
  /* getting nowhere: another way, another door, and in the end he just climbs in from where he stands */ if (l < p.wb - 0.04) {
    p.wb = l;
    p.stk = 0;
  } else if ((p.stk += dt) > 0.8) {
    p.nTry = (p.nTry || 0) + 1;
    p.no = s;
    if (p.nTry < 4) {
      p.way = null;
      return;
    }
  }
  if ((last && l < 0.24) || (p.nTry > 3 && hyp(...vLoc(v, p.x, p.z)) < 5)) {
    p.weapon = null;
    p.way = null;
    p.no = p.nTry = 0;
    p.brain = seatedBrain;
    npcGet(p, v, p.seat, s, 1, {
      rate: WANTED.stars > 0 ? 1.3 : 1,
      done: (p, ok) => {
        if (ok) {
          p.aboard = true;
          p.brain = seatedBrain;
        } else p.brain = copBrain;
      },
    });
    return;
  }
  p.st = 'walk';
  p.sp = damp(p.sp || 0, last ? Math.min(top, l * 5 + 0.4) : top, 6, dt);
  p.yaw = dampA(p.yaw, Math.atan2(dx, dz), 10, dt);
  const m = Math.min(l, p.sp * dt);
  p.x += (dx / l) * m;
  p.z += (dz / l) * m;
  if (l > 0.7) pushOut(p, 0.24);
  p.y = damp(p.y, Math.max(-0.2, groundAt(p.x, p.z, p.y)), 14, dt);
}
HOOK.sim.push(dt => {
  for (const v of VEHS)
    if (v.men && v.ai !== 'chase') {
      if (v === PL.on) {
        emptyJeep(v);
        continue;
      }
      v.hold_ = 0.3;
      crewStep(v, dt);
    }
});
/* your fare walks up, opens the back door and sits down; and gets out the same way */
boardBrain = function (p, dt) {
  const v = FARE.cab;
  p.bt = (p.bt || 0) + dt;
  if (!v || v !== PL.on || FARE.st !== 1) {
    p.brain = null;
    return;
  }
  const [lx] = vLoc(v, p.x, p.z),
    s = p.bs || (p.bs = lx < 0 ? -1 : 1),
    seat = s > 0 ? 'rl' : 'rr',
    q = seatPt(v, seat),
    auto = v.S.three,
    tx = s * (v.S.hw + (auto ? 0.34 : 0.4)),
    tz = auto ? q.z + 0.48 : q.z - 0.18,
    d = vPt(v, tx, tz),
    dx = d[0] - p.x,
    dz = d[1] - p.z,
    l = hyp(dx, dz),
    end = () => {
      p.gone = true;
      p.keep = false;
      FARE.board = 2;
      v.rider = p.o;
      p.o.umb = null;
      v.rd = null;
    };
  if (l < 0.22) {
    npcGet(p, v, seat, s, 1, {
      done: (p, ok) => {
        p.brain = null;
        end();
      },
    });
    p.o.umb = null;
    p.body.G.brain0 = null;
    return;
  }
  if (p.bt > 9) {
    p.brain = null;
    end();
    SND.door();
    return;
  }
  /* round the car, not through it */ let ax = d[0],
    az = d[1];
  const [px, pz] = vLoc(v, p.x, p.z);
  if (px * s < v.S.hw + 0.12) {
    const e = pz > q.z ? 1 : -1,
      w = vPt(v, s * (v.S.hw + 0.55), e * (v.S.hl + 0.5));
    if (px * s < v.S.hw - 0.1 || Math.abs(pz) > v.S.hl - 0.1) {
      ax = w[0];
      az = w[1];
    }
  }
  const ex = ax - p.x,
    ez = az - p.z,
    m = hyp(ex, ez) || 1;
  p.st = 'walk';
  p.sp = damp(p.sp || 0, Math.min(1.75, l * 4 + 0.3), 6, dt);
  p.yaw = dampA(p.yaw, Math.atan2(ex, ez), 9, dt);
  p.x += (ex / m) * p.sp * dt;
  p.z += (ez / m) * p.sp * dt;
  pushOut(p, 0.24);
  p.y = damp(p.y, groundAt(p.x, p.z, p.y + 0.4), 14, dt);
};
{
  const uf = updateFare;
  updateFare = function (dt) {
    const s0 = FARE.st,
      n = PEDS.length,
      v = PL.on;
    uf(dt);
    if (s0 === 2 && FARE.st !== 2 && v && PEDS.length > n) {
      const p = PEDS[PEDS.length - 1];
      let s = 1;
      const f = e => {
        const q = seatPt(v, 'rl'),
          w = vPt(v, e * (v.S.hw + 0.6), q.z);
        return !bodyHit(w[0], w[1], 0.25, v.y0 + 0.3);
      };
      if (!f(1) && f(-1)) s = -1;
      npcGet(p, v, s > 0 ? 'rl' : 'rr', s, -1, {
        done: p => {
          p.fx = s * Math.cos(v.yaw);
          p.fz = -s * Math.sin(v.yaw);
        },
      });
    }
  };
}
/* ============================================================
   YOU, ON THE WAY IN
   ============================================================ */
const rawNearest = nearestVehicle;
nearestVehicle = function (r) {
  return PL.mo || PL.ride ? null : rawNearest(Math.max(r, 3.2));
};
const inBox = (v, x, z, m = 0) => {
    const l = vLoc(v, x, z);
    return Math.abs(l[0]) < v.S.hw + m && Math.abs(l[1]) < v.S.hl + m;
  },
  spotFree = (v, u, z, y) => {
    const w = vPt(v, u, z);
    if (bodyHit(w[0], w[1], 0.2, y)) return false;
    let ok = true;
    vehiclesNear(w[0], w[1], 6, q => {
      if (q !== v && Math.abs(q.y0 - y) < 1.5 && inBox(q, w[0], w[1], 0.1)) ok = false;
    });
    return ok;
  };
/* the way round a vehicle to a spot beside it: straight if nothing is between, else by the corners */
function wayRound(v, lx, lz, gx, gz) {
  const hw = v.S.hw + 0.1,
    hl = v.S.hl + 0.1,
    cu = v.S.hw + 0.42,
    cl = v.S.hl + 0.42,
    cuts = (a, b) => {
      let t0 = 0,
        t1 = 1;
      for (const [p, d, h] of [
        [a[0], b[0] - a[0], hw],
        [a[1], b[1] - a[1], hl],
      ]) {
        if (Math.abs(d) < 1e-6) {
          if (Math.abs(p) >= h) return false;
          continue;
        }
        let x = (-h - p) / d,
          y = (h - p) / d;
        if (x > y) [x, y] = [y, x];
        t0 = Math.max(t0, x);
        t1 = Math.min(t1, y);
      }
      return t1 - t0 > 0.02;
    },
    S = [lx, lz],
    G = [gx, gz],
    C = [
      [cu, cl],
      [cu, -cl],
      [-cu, -cl],
      [-cu, cl],
    ];
  let best = null,
    bl = 1e9;
  /* something solid on the way makes it a long way */ const shut = (a, b, d) => {
      const n = Math.ceil(d / 0.45);
      for (let i = 1; i <= n; i++) {
        const w = vPt(v, lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n));
        if (bodyHit(w[0], w[1], 0.2, v.y0 + 0.2)) return 30;
      }
      return 0;
    },
    tryP = P => {
      let l = 0;
      for (let i = 1; i < P.length; i++) {
        if (cuts(P[i - 1], P[i])) return;
        const d = hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
        l += d + shut(P[i - 1], P[i], d);
      }
      if (l < bl) {
        bl = l;
        best = P.slice(1);
      }
    };
  if (Math.abs(lx) < hw && Math.abs(lz) < hl) {
    best = [G];
    bl = hyp(gx - lx, gz - lz);
  } else {
    tryP([S, G]);
    if (!best || bl > 30)
      for (let i = 0; i < 4; i++) {
        tryP([S, C[i], G]);
        tryP([S, C[i], C[(i + 1) % 4], G]);
        tryP([S, C[i], C[(i + 3) % 4], G]);
      }
    if (!best) {
      best = [G];
      bl = 9;
    }
  }
  return { P: best, l: bl };
}
/* choose the door: the near one, unless something stands in front of it */
function pickDoor(v, seat) {
  const [lx, lz] = vLoc(v, PL.x, PL.z),
    g = clamp(PL.y - v.y0, -0.3, 0.4),
    sides = seat === 'rear' || v.type === 'bus' ? [1] : [-1, 1];
  let B = null;
  for (const s of sides) {
    const P = getPlan(v, seat, s, 1, g),
      w = wayRound(v, lx, lz, s * P.P0[0], P.P0[2]),
      far = seatPt(v, seat).x * s < -0.05 && !v.S.two,
      c = w.l + (far ? 0.9 : 0) + (spotFree(v, s * P.P0[0], P.P0[2], PL.y) ? 0 : 60);
    if (!B || c < B.c) B = { s, c, path: w.P, l: w.l, z: P.P0[2], u: P.P0[0], far };
  }
  return B;
}
const hunted = () =>
  WANTED.stars > 0 || PEDS.some(p => p.foe && p.mad && p.st !== 'down' && Math.abs(p.x - PL.x) + Math.abs(p.z - PL.z) < 14);
/* F, or E as a passenger: walk to the door; everything after that follows by itself */
function goTo(v, seat, done) {
  const D = pickDoor(v, seat);
  if (!D) return false;
  const p = PL.person,
    fast = hunted(),
    k = fast ? 1.4 : 1;
  letLoose();
  PL.low = false;
  if (PL.item && !IT[PL.item].w) dropItem();
  PL.ghost = 0.3;
  const sp = clamp(D.l / 0.75, 2.6, fast ? 6.2 : 5.2);
  setSt('walk');
  if (v.driver) v.hold_ = 4;
  PL.mo = {
    k: 'todoor',
    t: 0,
    v,
    seat,
    D,
    i: 0,
    done,
    step(dt, m, w) {
      if (v.gone || v.blown || !VEHS.includes(v) || m.t > 4.5 || hyp(v.x - PL.x, v.z - PL.z) > 14) {
        PL.mo = null;
        return;
      }
      if (v.driver) v.hold_ = Math.max(v.hold_ || 0, 1.5);
      const P = D.path,
        e = P[Math.min(m.i, P.length - 1)],
        last = m.i >= P.length - 1,
        q = vPt(v, e[0], e[1]),
        dx = q[0] - PL.x,
        dz = q[1] - PL.z,
        l = hyp(dx, dz) || 1e-3;
      if (m.t > 0.25 && w.l > 0.5 && (w.x * dx + w.z * dz) / l < -0.35) {
        PL.mo = null;
        return;
      }
      if (!last && l < 0.34) {
        m.i++;
        return;
      }
      if (last && (l < 0.09 || (m.near && l < 0.2))) {
        m.arrive(m);
        return;
      }
      m.near = last && l < 0.35 ? (m.near || 0) + dt : 0;
      let s = last ? Math.min(sp, Math.sqrt(16 * l) + 0.25) : sp;
      const f = 1 - Math.exp(-14 * dt);
      PL.vx += ((dx / l) * s - PL.vx) * f;
      PL.vz += ((dz / l) * s - PL.vz) * f;
      const mv = Math.min(l, hyp(PL.vx, PL.vz) * dt),
        ml = hyp(PL.vx, PL.vz) || 1;
      PL.x += (PL.vx / ml) * mv + (v.vx || 0) * dt;
      PL.z += (PL.vz / ml) * mv + (v.vz || 0) * dt;
      if (!last || l > 0.5) pushOut(PL, 0.24);
      PL.sp = hyp(PL.vx, PL.vz);
      PL.ssp = PL.sp;
      PL.hip = 0;
      PL.ln = damp(PL.ln, 0, 8, dt);
      PL.lp = damp(PL.lp, 0, 8, dt);
      const ty = last && l < 0.55 ? wrapA(v.yaw - D.s * (v.S.two ? 0.7 : 1.15)) : Math.atan2(dx, dz);
      PL.yaw = dampA(PL.yaw, ty, 13, dt);
      const g = floorAt(PL.x, PL.z, PL.y);
      if (g > -1) PL.y = damp(PL.y, g, 20, dt);
      p.st = PL.sp > 0.3 ? 'walk' : 'idle';
      bodyOf(p).fm = PL.sp > 0.3 ? 1 : 2;
      if ((PL.stepT = (PL.stepT || 0) - dt * PL.sp) < 0) {
        PL.stepT = PL.sp > 4.5 ? 1.5 : 0.85;
        SND.step(0.5);
      }
    },
    arrive(m) {
      if (seat === 'drv' && v.driver && v.ai !== 'mine') haulOut(v, D.s, k);
      else getAboard(v, seat, D.s, k, done);
    },
  };
  return true;
}
/* sitting down. PL.on is only set when he sits, so until then he is a man standing beside a car: he can be hit, grabbed, arrested */
function getAboard(v, seat, s, rate, done, from = 0) {
  const p = PL.person,
    G = startGet(p, v, seat, s, 1, { rate, from });
  PL.ghost = 9;
  PL.mo = {
    k: 'getin',
    t: 0,
    v,
    G,
    step(dt, m, w) {
      if (v.gone || v.blown) {
        quitGet(true);
        return;
      }
      if (v.driver) v.hold_ = Math.max(v.hold_ || 0, 1);
      /* second thoughts */ const o = vPt(v, s, 0),
        ox = o[0] - v.x,
        oz = o[1] - v.z;
      if (G.u < 0.45 && G.t > 0.15 && w.l > 0.6 && w.x * ox + w.z * oz > 0.55) {
        quitGet();
        return;
      }
      if (getStep(p, G, dt)) {
        bodyOf(p).G = null;
        p.inV = null;
        PL.mo = null;
        PL.ghost = 0;
        p.st = 'idle';
        if (G.P.door) doorSet(v, s, 0);
        if (done) done(v);
        else sitDown(v);
      }
    },
  };
  bodyOf(p).fm = 2;
}
function sitDown(v) {
  const d = SND.door;
  SND.door = () => {};
  try {
    if (v.ai === 'mine') v.ai = 'parked';
    enterVehicle(v);
  } finally {
    SND.door = d;
  }
}
/* let go half way: stand beside it again */
function quitGet(thrown) {
  const p = PL.person,
    G = bodyOf(p).G;
  PL.mo = null;
  PL.ghost = 0;
  if (!G) return;
  const v = G.v,
    s = G.s,
    q = vPt(v, s * Math.max(G.P.P0[0], v.S.hw + 0.36), G.P.P0[2]);
  bodyOf(p).G = null;
  p.inV = null;
  PL.x = q[0];
  PL.z = q[1];
  PL.y = groundAt(q[0], q[1], v.y0 + 0.4);
  PL.vx = PL.vz = 0;
  p.st = 'idle';
  if (v.S.two) v.stand = v.driver ? 0 : -0.16;
  if (thrown) putOv(p, 'stagger', 0.5, s, 1);
  if (G.P.door) letShut(v, s, G.V[PN.dr], 1.2);
  pushOut(PL, 0.3);
  syncPerson();
}
/* a door left open falls shut */
const letShut = (v, s, a, wait = 0.3) => {
  (v.dShut = v.dShut || []).push([s, a, wait]);
};
function doorsShut(dt) {
  for (const v of VEHS) {
    const L = v.dShut;
    if (!L) continue;
    for (let i = L.length - 1; i >= 0; i--) {
      const q = L[i];
      if ((q[2] -= dt) >= 0) continue;
      q[1] = Math.max(0, q[1] - dt * 4);
      doorSet(v, q[0], q[1]);
      if (!q[1]) {
        L.splice(i, 1);
        if (seenAt(v.x, v.z, 25)) SND.door();
      }
    }
    if (!L.length) v.dShut = null;
  }
}
/* door open, hands on his collar, out he comes; then the seat is free */
function haulOut(v, s, rate) {
  const p = PL.person,
    b = bodyOf(p),
    two = !!v.S.two,
    bus = v.type === 'bus',
    D = (two ? 0.5 : bus ? 0.62 : 0.66) / rate,
    q = seatPt(v, 'drv'),
    G = startGet(p, v, 'drv', s, 1, { rate, d: 9 }),
    P = G.P;
  let out = null,
    pr = P.door ? 0 : 1;
  b.G = null;
  const x0 = vLoc(v, PL.x, PL.z),
    g = PL.y - v.y0;
  setSt('haul');
  PL.ghost = 9;
  b.H = { v, s, t: 0, d: D, q, hd: P.M.K[1], op: P.M.K[2], A: s > 0 ? 'L' : 'R', two, bus };
  p.inV = v;
  v.hold_ = 3;
  PL.mo = {
    k: 'haul',
    t: 0,
    v,
    step(dt, m, w) {
      const H = b.H,
        u = (H.u = Math.min(1, m.t / D));
      H.t = m.t;
      if (v.gone || v.blown) {
        PL.mo = null;
        b.H = null;
        p.inV = null;
        return;
      }
      if (P.door) doorSet(v, s, 1.08 * smooth(0.14, 0.4, u));
      if (!m.a && u > 0.12) {
        m.a = 1;
        SND.door();
      }
      const go = two ? 0.34 : 0.44;
      if (!out && u > go) {
        out = m.out = pullOut(v, s, { d: bus ? 0.8 : (1 - go) * D * 1.15, k: two ? 1.5 : 1.9 });
        if (out) {
          v.hold_ = 0;
          shake(0.2);
        }
      }
      /* he steps back to let the man past */ const e = smooth(go - 0.05, 1, u),
        c = vPt(v, x0[0] + s * 0.16 * e, x0[1] - (bus ? 0.55 : 0.34) * Math.sin(e * PI));
      PL.x = c[0];
      PL.z = c[1];
      PL.y = v.y0 + g;
      PL.yaw = dampA(PL.yaw, wrapA(v.yaw - s * (1.05 + 0.5 * e)), 12, dt);
      PL.vx = v.vx || 0;
      PL.vz = v.vz || 0;
      PL.ssp = 0;
      PL.hip = 0;
      if (u >= 1) {
        b.H = null;
        getAboard(v, 'drv', s, rate, null, P.door ? 0.3 : 0.12);
      }
    },
  };
}
{
  const L0 = [0.3, 1.12, 0.34],
    R0 = [-0.3, 1.12, 0.34],
    M = mkMove(
      [
        [0, { bd: 0.12, L: L0, R: R0 }],
        [0.3, { bd: 0.2 }],
        [0.46, { bd: 0.46, dip: -0.08, L: [0.16, 1.12, 0.62], R: [-0.16, 1.12, 0.62], l: [0.14, 0.102, 0.24], r: [-0.15, 0.102, -0.16] }],
        [0.66, { bd: -0.1, dip: -0.12, tw: 0.35, L: [0.24, 1.18, 0.34], R: [-0.3, 1.16, 0.28] }, 'h'],
        [
          1,
          { bd: 0.05, dip: -0.02, tw: 0.1, L: [0.34, 1.0, 0.22], R: [-0.34, 1.0, 0.2], l: [0.12, 0.102, 0.08], r: [-0.12, 0.102, -0.08] },
        ],
      ],
      { base: Object.assign({}, GETB, { wL: 1, wR: 1, wl: 1, wr: 1, gl: 0.7, gr: 0.7, lp: [0.12, 0, 1], rp: [-0.2, 0, 1], ra: -0.3 }) },
    );
  POSES.haul = {
    feet: 2,
    bl: 0.09,
    clip: 'idle1',
    v(c, b, V) {
      const H = b.H;
      moveAt(M, H ? H.u || 0 : 1, V);
      if (H && H.s > 0) V[PN.tw] *= -1;
    },
    post(c, b) {
      const H = b.H;
      if (!H || H.two) return;
      /* first the handle */ const u = H.u || 0,
        w = smooth(0, 0.12, u) * (1 - smooth(0.34, 0.42, u));
      if (w < 0.02) return;
      const i = PN[H.A],
        k = smooth(0.14, 0.34, u),
        t = vPt(H.v, H.s * lerp(H.hd[i], H.op[i], k), lerp(H.hd[i + 2], H.op[i + 2], k));
      reach(c, H.A, t[0], H.v.y0 + H.hd[i + 1], t[1], H.s * 0.6, -1, -0.3, w, true);
    },
  };
}
/* ---------- and out again ---------- */
function outSide(v, seat) {
  const g = 0.1,
    sides = v.type === 'bus' ? [1] : seatPt(v, seat).x > 0.05 || v.S.two ? [1, -1] : [-1, 1];
  for (const s of sides) {
    const P = getPlan(v, seat, s, 1, g);
    if (spotFree(v, s * P.P0[0], P.P0[2], v.y0 + 0.3) && groundAt(...vPt(v, s * P.P0[0], P.P0[2]), v.y0 + 0.5) > -1) return s;
  }
  return 0;
}
function getDown(v, seat = 'drv', quick) {
  const s = outSide(v, seat);
  if (!s) {
    if (PL.on) exitVehicle(true);
    return;
  }
  if (PL.on) {
    const d = SND.door;
    SND.door = () => {};
    try {
      exitVehicle(true);
    } finally {
      SND.door = d;
    }
  }
  const p = PL.person;
  PL.yv = null;
  const g = groundAt(...vPt(v, s * (v.S.hw + 0.5), seatPt(v, seat).z), v.y0 + 0.5) - v.y0,
    G = startGet(p, v, seat, s, -1, { rate: hunted() || quick ? 1.45 : 1.12, g: clamp(g, -0.4, 0.4) });
  PL.ghost = 9;
  PL.air = false;
  PL.vy = 0;
  PL.mo = {
    k: 'getout',
    t: 0,
    v,
    G,
    step(dt, m, w) {
      v.vx = (v.vx || 0) * Math.exp(-2 * dt);
      v.vz = (v.vz || 0) * Math.exp(-2 * dt);
      const done = getStep(p, G, dt);
      if (done || (G.u < 0.2 && w.l > 0.3)) {
        bodyOf(p).G = null;
        p.inV = null;
        PL.mo = null;
        PL.ghost = 0;
        if (G.P.door && G.V[PN.dr] > 0.02) letShut(v, s, G.V[PN.dr], 0);
        else if (G.P.door) doorSet(v, s, 0);
        if (v.S.two) v.stand = -0.16;
        p.st = 'idle';
        PL.vx = PL.vz = 0;
        PL.topY = PL.y;
        pushOut(PL, 0.28);
      }
    },
  };
  getStep(p, G, 0);
  syncPerson();
}
/* out of a moving vehicle: shoulder first */
function bailOut(v) {
  const sp = hyp(v.vx, v.vz),
    vx = v.vx,
    vz = v.vz,
    [cx, cz] = [Math.cos(v.yaw), -Math.sin(v.yaw)];
  let s = v.S.drv[0] < 0 ? -1 : 1;
  if (!spotFree(v, s * (v.S.hw + 0.6), 0, v.y0 + 0.3)) s = -s;
  exitVehicle(true);
  const q = vPt(v, s * (v.S.hw + 0.55), v.S.drv[2]);
  PL.x = q[0];
  PL.z = q[1];
  PL.y = groundAt(q[0], q[1], v.y0 + 0.5) + 0.25;
  PL.yv = null;
  pushOut(PL, 0.3);
  v.vx = vx;
  v.vz = vz;
  v.v = sp * Math.sign(v.v || 1);
  v.ai = 'dyn';
  v.dt = 0;
  const X = vx * 0.78 + cx * s * 2.4,
    Z = vz * 0.78 + cz * s * 2.4,
    dm = Math.max(0, sp - 4.5) * 1.5;
  SND.door();
  if (v.S.two) {
    v.stand = 0;
    v.rv += s * 3;
  }
  if (sp < 13) {
    rollMo(Math.atan2(X, Z), clamp(hyp(X, Z) * 0.8, 3.6, 8.5), 0.72);
    if (dm) {
      hurtPlayer(dm, 0, 0, false);
    }
  } else heroFall(X, Z, dm * 1.3);
  if (sp > 9 && typeof bloodHit === 'function') bloodHit(PL.x, PL.y + 0.3, PL.z, X / (sp || 1), Z / (sp || 1), sat(sp / 28));
  shake(0.4);
}
/* being hit breaks it off, as long as he is not yet inside */
{
  const hp = hurtPlayer;
  hurtPlayer = function (d, vx, vz, down) {
    const m = PL.mo;
    if (m && !PL.dead && !GAME.god && d > 0) {
      if ((m.k === 'getin' && m.G.u < 0.72) || m.k === 'haul' || m.k === 'todoor') {
        if (m.k === 'getin') quitGet(true);
        else {
          if (m.k === 'haul' && bodyOf(PL.person).H) letShut(m.v, bodyOf(PL.person).H.s, 1.08, 0.8);
          bodyOf(PL.person).H = null;
          PL.person.inV = null;
          PL.mo = null;
          PL.ghost = 0;
          PL.person.st = 'idle';
        }
      } else if (down && m.k !== 'getin') {
        letLoose();
        PL.air = false;
      }
    }
    hp(d, vx, vz, down);
    if (PL.mo && PL.person.st === 'hit') PL.person.st = PL.mo.k;
  };
}
/* a driver stops when somebody stands at his door */
{
  const la = laneAI;
  laneAI = function (v, dt) {
    if (v.hold_ > 0 && typeof TR === 'undefined') {
      /* 14h brakes for hold_ by itself */ v.hold_ -= dt;
      const s = Math.sin(v.yaw),
        c = Math.cos(v.yaw);
      v.v = Math.max(0, v.v - 8.5 * dt);
      v.x += s * v.v * dt;
      v.z += c * v.v * dt;
      v.vx = s * v.v;
      v.vz = c * v.v;
      v.s += v.v * dt;
      v.spin += (v.v / v.S.wr) * dt;
      v.brake = 1;
      v.steer = damp(v.steer, 0, 5, dt);
      bodyMotion(v, v.v > 0.2 ? -4 : 0, 0, dt);
      v.y = v.y0;
      return;
    }
    la(v, dt);
  };
}
/* keys. F: out, or in. The seat is reached on foot, never by a jump cut */
const canGet = () => !(GAME.lock > 0) && !PL.dead && !PL.sea && PL.person.st !== 'down' && !PL.air;
/* boats and helicopters: a step over the side or up on the skid, down into the seat; and back the same way. The way is kept in the craft's own frame, so a boat may drift meanwhile */
function craftStep(v, out, wet) {
  const q = seatPt(v, 'drv'),
    S = [q.x, q.y - PELV * (HERO.size || 1), q.z],
    base = () => (v.S.craft === 'sea' ? v.y : (v.y0 ?? v.y));
  if (out) {
    exitVehicle();
    if (PL.on || PL.air || PL.sea > 0) return;
  }
  const l = vLoc(v, PL.x, PL.z),
    G = [l[0], PL.y - base(), l[1]],
    A = out ? S : G,
    B = out ? G : S,
    d = clamp(0.55 + hyp(A[0] - B[0], A[2] - B[2]) * 0.16, wet ? 1.15 : 0.8, 1.4),
    y0 = out ? v.yaw : PL.yaw,
    y1 = out ? Math.atan2(PL.x - v.x, PL.z - v.z) : v.yaw;
  letLoose();
  PL.act = null;
  PL.air = false;
  setSt(out ? 'ridesit' : 'hop');
  SND.step(0.8);
  PL.mo = {
    k: 'board',
    t: 0,
    v,
    d,
    rate: 1 / d,
    step(dt, m) {
      const u = Math.min(1, m.t / d),
        f = ease(u),
        w = vPt(v, lerp(A[0], B[0], f), lerp(A[2], B[2], f)),
        k = out ? smooth(0.2, 0.9, u) : smooth(0.1, 0.75, u);
      if (v.gone || PL.dead) {
        PL.mo = null;
        setSt('idle');
        return;
      }
      PL.x = w[0];
      PL.z = w[1];
      PL.y = base() + lerp(A[1], B[1], k) + Math.sin(u * PI) * (wet ? 0.55 : 0.12);
      PL.vx = v.ux || 0;
      PL.vz = v.uz || 0;
      PL.yaw = wrapA(y0 + wrapA(y1 - y0) * smooth(out ? 0.1 : 0.45, out ? 0.7 : 1, u));
      const st = (out ? u < 0.3 : u > 0.62) ? 'ridesit' : 'hop';
      if (PL.person.st !== st) setSt(st);
      if (u >= 1) {
        PL.mo = null;
        PL.topY = PL.y;
        setSt('idle');
        if (!out) enterVehicle(v);
        else {
          PL.vx = PL.vz = 0;
          SND.step(0.8);
        }
      }
    },
  };
}
/* out of the water: over the side, not all at once. 14e has the prompt and the key; both come here first */
function fromWater() {
  const v = nearBoat(2.4);
  if (!v || PL.on || PL.dead || GAME.lock > 0) return false;
  PL.sea = 0;
  SND.splash(0.4);
  burst('drip', PL.x, PL.y + 0.9, PL.z, 10);
  craftStep(v, false, true);
  return true;
}
HOOK.key.unshift(c => c === 'KeyF' && !PL.on && PL.sea > 0 && typeof nearBoat === 'function' && fromWater());
HOOK.load.push(async () => {
  if (typeof nearBoat !== 'function') return;
  const i = HOOK.act.findIndex(f => /Climb aboard/.test(String(f)));
  if (i < 0) return;
  const f = HOOK.act[i];
  HOOK.act[i] = () => {
    const a = f();
    if (a) a.fn = fromWater;
    return a;
  };
  HOOK.act[i].first = f.first;
});
HOOK.key.push(c => {
  if (c !== 'KeyF') return false;
  if (GAME.lock > 0 || PL.dead || PL.sea) return true;
  if (PL.on && PL.on.S.craft) {
    craftStep(PL.on, true);
    return true;
  }
  if (PL.on) {
    const v = PL.on;
    if (typeof v.S.drv === 'undefined' || !HANDLE[v.type]) return false;
    hyp(v.vx, v.vz) > 3.4 ? bailOut(v) : getDown(v);
    return true;
  }
  if (PL.ride) {
    rideOff();
    return true;
  }
  const m = PL.mo;
  if (m) {
    if (m.k === 'todoor') {
      PL.mo = null;
      PL.person.st = 'idle';
    } else if (m.k === 'getin' && m.G.u < 0.45) quitGet();
    return true;
  }
  if (!canGet()) return true;
  if (PL.held) letGoOf();
  const v = rawNearest(3.6);
  if (!v) return hailCab();
  if (v.S.craft && v.S.drv) {
    craftStep(v);
    return true;
  }
  if (!HANDLE[v.type] || !v.S.drv) return false;
  if (hyp(v.vx || 0, v.vz || 0) > 6.5) {
    UI.toast('Too fast to catch');
    return true;
  }
  goTo(v, 'drv', null);
  return true;
});
/* scripts, tests and missions that seat you directly end whatever you were doing first */
{
  const ev = enterVehicle;
  enterVehicle = function (v) {
    letLoose();
    bodyOf(PL.person).G = null;
    bodyOf(PL.person).H = null;
    PL.person.inV = null;
    PL.air = false;
    PL.low = false;
    PL.deck = null;
    PL.yv = null;
    PL.hip = PL.ln = PL.lp = 0;
    PL.ssp = null;
    if (PL.ride) endRide(true);
    if (v.dShut) {
      for (const q of v.dShut) doorSet(v, q[0], 0);
      v.dShut = null;
    }
    if (v.type === 'police') emptyJeep(v);
    ev(v);
  };
  const ex = exitVehicle;
  exitVehicle = function (force) {
    ex(force);
    if (!PL.on) {
      PL.yv = null;
      PL.topY = PL.y;
      PL.air = false;
      PL.deck = null;
      PL.ssp = null;
    }
  };
  const pp = placePlayer;
  placePlayer = function (x, z, yaw) {
    if (PL.ride) endRide(true);
    letLoose();
    bodyOf(PL.person).G = null;
    bodyOf(PL.person).H = null;
    PL.person.inV = null;
    PL.air = false;
    PL.low = false;
    PL.deck = null;
    PL.yv = null;
    PL.hip = PL.ln = PL.lp = 0;
    PL.ssp = null;
    PL.topY = 0;
    pp(x, z, yaw);
    PL.topY = PL.y;
  };
}
HOOK.sim.push(doorsShut);
/* a bike at rest leans on the rider's left leg */
{
  const bm = bodyMotion;
  bodyMotion = function (v, ax, ay, dt) {
    bm(v, ax, ay, dt);
    if (v.S.two && v.driver && !v.stand) {
      const k = 1 - sat(Math.abs(v.v) / 1.6);
      if (k > 0) {
        v.roll += (-0.085 - v.roll) * Math.min(1, dt * 7) * k;
        v.rv *= 1 - k * 0.5;
      }
    }
  };
}
/* a rider at rest has one foot on the road; it comes up as he pulls away */
{
  const po = procPost;
  procPost = function (c) {
    po(c);
    if (c.st !== 'ride' || !c.wheel) return;
    const v = c.of;
    if (!v) return;
    const w = (c.fd = damp(c.fd ?? 1, Math.abs(v.v) < 0.9 && !(v === PL.on && IN.thr > 0.1) ? 1 : 0, 7, FDT));
    if (w < 0.02) return;
    const y = (v.y0 - c.y) / RS + 0.102;
    reach(c, 'l', 0.25, y + 0.05, 0.1, 0.5, 0.3, 1, w);
    const q = flatFoot(c, 0, 0.15, 0.42);
    qnl(WQ, 64, WQ, 64, q, 0, w);
    if (17 < NBn) fkBone(17, c.q);
  };
  const dd = drawDriver;
  drawDriver = function (v, q) {
    if (v.hd) v.hd.of = v;
    dd(v, q);
  };
}
