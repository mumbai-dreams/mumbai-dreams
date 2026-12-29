/* ============================================================
   15l  GETTING UP, the way he lies: from his back he draws up the knees, sits and pushes himself up over one hand and one foot; from his face over a press-up, hands
        and knees and one foot forward; beside a wall or a car he takes its help; the old and the hurt are slow about it, and now and then somebody gives him a hand.
        c.gu = the plan { k, t, D ... }. It runs while the person counts as 'down' and c.up is a number; whoever asks c.up > .9 (14_sim, 15e, 15f, 19j) hears yes when he stands.
   ============================================================ */
const GUP = {};
{
  /* dip = height of the hips above the ground; hips, hands and feet from the place where he will stand, z = the way he will look */
  const B0 = {
    dip: 0.12,
    px: 0,
    pz: 0,
    ry: 0,
    rx: 0,
    rz: 0,
    tw: 0,
    bd: 0,
    sb: 0,
    hp: 0,
    hy: 0,
    hk: 0,
    gl: 0,
    gr: 0,
    wL: 1,
    wR: 1,
    wl: 1,
    wr: 1,
    lf: 0,
    rf: 0,
    la: 0.15,
    ra: -0.15,
    ww: 0,
    Lp: [1, 0.2, -0.6],
    Rp: [-1, 0.2, -0.6],
    lp: [0.25, 1, 0.4],
    rp: [-0.25, 1, 0.4],
  };
  GUP.back = {
    z0: -0.4,
    M: mkMove(
      [
        [
          0,
          {
            dip: 0.125,
            pz: -0.4,
            rx: -1.5,
            bd: 0.06,
            hp: 0.1,
            L: [0.36, 0.05, -0.42],
            R: [-0.36, 0.05, -0.42],
            l: [0.14, 0.1, 0.42],
            r: [-0.13, 0.1, 0.4],
            lf: -1.0,
            rf: -1.0,
          },
        ],
        [
          0.24,
          {
            dip: 0.125,
            pz: -0.4,
            rx: -1.3,
            bd: 0.46,
            hp: 0.42,
            L: [0.34, 0.05, -0.6],
            R: [-0.36, 0.05, -0.62],
            l: [0.13, 0.09, 0.1],
            r: [-0.14, 0.09, 0.2],
            lf: -0.25,
            rf: -0.35,
          },
        ],
        [
          0.44,
          {
            dip: 0.13,
            pz: -0.4,
            rx: -0.62,
            bd: 0.62,
            hp: 0.1,
            tw: -0.16,
            L: [0.24, 0.44, -0.06],
            R: [-0.4, 0.06, -0.62],
            Lp: [1, -0.3, -0.4],
            l: [0.13, 0.09, 0.02],
            r: [-0.15, 0.09, 0.12],
            lf: 0,
            rf: -0.1,
          },
        ],
        [
          0.6,
          {
            dip: 0.3,
            px: -0.05,
            pz: -0.3,
            rx: 0.18,
            bd: 0.7,
            rz: -0.1,
            hp: -0.15,
            tw: -0.26,
            L: [0.2, 0.54, 0.1],
            R: [-0.36, 0.06, -0.42],
            l: [0.12, 0.102, 0.03],
            r: [-0.17, 0.13, -0.44],
            rp: [-0.35, 0.1, 1],
            rf: 1.0,
            lf: 0,
          },
        ],
        [
          0.76,
          {
            dip: 0.52,
            px: -0.01,
            pz: -0.12,
            rx: 0.3,
            bd: 0.62,
            rz: -0.03,
            hp: -0.28,
            tw: -0.1,
            L: [0.18, 0.62, 0.16],
            R: [-0.3, 0.52, 0.1],
            Rp: [-1, -0.3, -0.4],
            l: [0.12, 0.102, 0.05],
            r: [-0.15, 0.13, -0.4],
            rf: 1.05,
          },
        ],
        [
          0.9,
          {
            dip: 0.77,
            px: 0,
            pz: -0.02,
            rx: 0.2,
            bd: 0.44,
            rz: 0,
            hp: -0.22,
            tw: 0,
            L: [0.22, 0.74, 0.2],
            R: [-0.25, 0.76, 0.18],
            Lp: [1, -0.6, -0.6],
            Rp: [-1, -0.6, -0.6],
            l: [0.12, 0.102, 0.05],
            r: [-0.13, 0.13, -0.22],
            rp: [-0.15, 0.4, 1],
            lp: [0.15, 0.4, 1],
            rf: 0.55,
          },
        ],
        [
          1,
          {
            dip: 0.885,
            pz: 0,
            rx: 0,
            bd: 0.05,
            hp: 0,
            L: [0.25, 0.92, 0.08],
            R: [-0.25, 0.92, 0.08],
            l: [0.12, 0.102, 0.04],
            r: [-0.12, 0.102, -0.06],
            rf: 0,
          },
        ],
      ],
      { base: B0 },
    ),
  };
  GUP.face = {
    z0: -0.2,
    M: mkMove(
      [
        [
          0,
          {
            dip: 0.115,
            pz: -0.2,
            rx: 1.5,
            bd: -0.02,
            hp: -0.2,
            L: [0.33, 0.05, 0.26],
            R: [-0.33, 0.05, 0.26],
            Lp: [1, 0.5, -0.8],
            Rp: [-1, 0.5, -0.8],
            l: [0.13, 0.1, -1.02],
            r: [-0.13, 0.1, -1.0],
            lp: [0.2, -1, 0.3],
            rp: [-0.2, -1, 0.3],
            lf: 2.0,
            rf: 2.0,
          },
        ],
        [
          0.22,
          {
            dip: 0.15,
            pz: -0.2,
            rx: 1.34,
            bd: -0.34,
            hp: -0.55,
            L: [0.29, 0.05, 0.3],
            R: [-0.29, 0.05, 0.3],
            l: [0.14, 0.1, -0.96],
            r: [-0.13, 0.1, -0.94],
          },
        ],
        [
          0.44,
          {
            dip: 0.46,
            pz: -0.24,
            rx: 1.36,
            bd: 0.1,
            hp: -0.6,
            L: [0.21, 0.05, 0.32],
            R: [-0.22, 0.05, 0.3],
            Lp: [1, 0.1, -0.5],
            Rp: [-1, 0.1, -0.5],
            l: [0.12, 0.08, -0.66],
            r: [-0.12, 0.08, -0.64],
            lp: [0.1, -0.6, 1],
            rp: [-0.1, -0.6, 1],
            lf: 1.75,
            rf: 1.75,
          },
        ],
        [
          0.6,
          {
            dip: 0.5,
            px: -0.02,
            pz: -0.2,
            rx: 1.1,
            bd: 0.34,
            hp: -0.62,
            tw: 0.1,
            L: [0.25, 0.1, 0.3],
            R: [-0.21, 0.05, 0.32],
            l: [0.13, 0.115, -0.02],
            lp: [0.2, 0.7, 1],
            r: [-0.14, 0.1, -0.6],
            rp: [-0.1, -0.2, 1],
            lf: 0.1,
            rf: 1.35,
          },
        ],
        [
          0.76,
          {
            dip: 0.54,
            px: 0,
            pz: -0.1,
            rx: 0.48,
            bd: 0.52,
            hp: -0.42,
            tw: 0,
            L: [0.17, 0.62, 0.14],
            R: [-0.27, 0.46, 0.2],
            Lp: [1, -0.3, -0.4],
            Rp: [-1, -0.3, -0.4],
            l: [0.12, 0.102, 0.05],
            r: [-0.14, 0.125, -0.42],
            rp: [-0.15, 0.2, 1],
            lf: 0,
            rf: 1.0,
          },
        ],
        [
          0.9,
          {
            dip: 0.77,
            pz: -0.02,
            rx: 0.2,
            bd: 0.42,
            hp: -0.24,
            L: [0.21, 0.74, 0.2],
            R: [-0.25, 0.76, 0.18],
            Lp: [1, -0.6, -0.6],
            Rp: [-1, -0.6, -0.6],
            l: [0.12, 0.102, 0.05],
            r: [-0.13, 0.13, -0.22],
            lp: [0.15, 0.4, 1],
            rf: 0.55,
          },
        ],
        [
          1,
          {
            dip: 0.885,
            pz: 0,
            rx: 0,
            bd: 0.05,
            hp: 0,
            L: [0.25, 0.92, 0.08],
            R: [-0.25, 0.92, 0.08],
            l: [0.12, 0.102, 0.04],
            r: [-0.12, 0.102, -0.06],
            rf: 0,
          },
        ],
      ],
      { base: B0 },
    ),
  };
}
/* how long it takes him */
function upTime(c, k) {
  const me = c === PL.person,
    old = Math.max(0, ((c.o.age || 0) % 1.001) - 0.5) * 1.6,
    fat = Math.max(0, c.o.fat || 0) * 0.5;
  let d = me
    ? PL.hp < 30
      ? 2.1
      : hunted() || PL.fightT > 0
        ? 1.15
        : 1.45
    : c.foe || c.cop || c.st === 'floor'
      ? 1.25
      : 1.75 + (c.id % 7) * 0.07;
  if (c.ro) d *= me ? 1.25 : 1.35 + sat((c.ro.sp - 6) / 14) * 0.5;
  return d * (1 + (me ? 0 : old + fat)) * (k === 'face' ? 1.08 : 1);
}
function upPlan(c) {
  const r = c.rd,
    me = c === PL.person,
    T = HUM.by[c.o.ty];
  SK = HUM.sk[T.s];
  NBn = NB;
  lendPose(c);
  setRoot(c);
  ragFk(c);
  const q = new Float32Array(WQ),
    p = [WP[0], WP[1], WP[2]],
    B = r.B;
  qv(_va, 0, B.q, 4, 0, 0, 1);
  const up = _va[1],
    dx = WP[9] + WP[12] - WP[0] * 2,
    dz = WP[11] + WP[14] - WP[2] * 2,
    l = hyp(dx, dz);
  /* lying on a side: over whichever is nearer */ const k = up > -0.12 ? 'back' : 'face',
    s = k === 'back' ? -1 : 1,
    yaw = l > 0.1 ? Math.atan2(dx * s, dz * s) : c.yaw,
    G = GUP[k],
    z = G.z0 * (c.o.size || 1),
    F = { x: p[0] - Math.sin(yaw) * z, z: p[2] - Math.cos(yaw) * z, y: 0, shopper: c.shopper, rk: c.rk };
  const g = r.g > -90 ? groundAt(F.x, F.z, Math.max(r.g, p[1] - 0.3) + 0.3) : c.y;
  F.y = ragDry(F.x, p[1], F.z, g) && Math.abs(g - r.g) < 0.5 ? g : r.g;
  const fx = F.x,
    fz = F.z;
  for (let i = 0; i < 3; i++) if (!pushOut(F, 0.26)) break;
  vehiclesNear(F.x, F.z, 6, v => {
    if (Math.abs((v.y0 || 0) - F.y) > 1.2) return;
    const a = vLoc(v, F.x, F.z),
      ex = v.S.hw + 0.26 - Math.abs(a[0]),
      ez = v.S.hl + 0.26 - Math.abs(a[1]);
    if (ex <= 0 || ez <= 0) return;
    const w = ex < ez ? vPt(v, (Math.sign(a[0]) || 1) * (v.S.hw + 0.26), a[1]) : vPt(v, a[0], (Math.sign(a[1]) || 1) * (v.S.hl + 0.26));
    F.x = w[0];
    F.z = w[1];
  });
  c.gu = {
    k,
    G,
    t: 0,
    D: upTime(c, k),
    q,
    p,
    ox: fx - F.x,
    oz: fz - F.z,
    V: null,
    hurt: c.ro ? sat((c.ro.sp - 4) / 10) : 0,
    side: c.id & 1 ? 1 : -1,
  };
  c.yaw = yaw;
  c.x = F.x;
  c.z = F.z;
  c.y = F.y;
  if (me) {
    PL.x = F.x;
    PL.z = F.z;
    PL.y = F.y;
    PL.yaw = yaw;
    PL.yv = null;
    PL.vx = PL.vz = 0;
    PL.topY = F.y;
  } else {
    c.vx = c.vz = 0;
  }
  ragFree(r);
  c.rd = null;
  c.cl = null;
  c.bl = 1;
  c.b0 = false;
  if (c.body) {
    c.body.ft = null;
    c.body.pst = null;
    c.body.last = null;
    c.body.rel = 0;
  }
  upHelp(c);
  return c.gu;
}
const upHelp = () => {};
/* he gets up: called from animate with the time that has passed */
function upStep(c, dt) {
  const G = c.gu || upPlan(c);
  G.t += dt;
  if (c.up === undefined) return;
  if (G.t >= G.D) {
    if (c.up < 0.97) c.up = 0.97;
  } else if (c.up > 0.5) c.up = 0.5;
}
POSES.getup = {
  feet: 0,
  bl: 0.001,
  rel: 0.28,
  clip: c => (c.o.k === 'f' ? 'fidle1' : 'idle1'),
  v(c, b, V) {
    const G = c.gu;
    if (!G) return;
    const u = sat(G.t / G.D);
    moveAt(G.G.M, u, V);
    if (G.side < 0) mirrorPose(V);
    const w = 1 - smooth(0.55, 0.85, u);
    if (w > 0) {
      V[PN.px] += (G.ox * Math.cos(c.yaw) - G.oz * Math.sin(c.yaw)) * w;
      V[PN.pz] += (G.ox * Math.sin(c.yaw) + G.oz * Math.cos(c.yaw)) * w;
      for (const k of ['L', 'R', 'l', 'r']) {
        V[PN[k]] += (G.ox * Math.cos(c.yaw) - G.oz * Math.sin(c.yaw)) * w;
        V[PN[k] + 2] += (G.ox * Math.sin(c.yaw) + G.oz * Math.cos(c.yaw)) * w;
      }
    }
    if (G.hurt > 0.2) {
      /* a hand on the ribs, the head low */ const h = smooth(0.62, 0.8, u) * G.hurt,
        i = PN[G.side > 0 ? 'R' : 'L'],
        s = G.side > 0 ? -1 : 1;
      V[i] = lerp(V[i], 0.1 * s, h);
      V[i + 1] = lerp(V[i + 1], 1.02, h * smooth(0.8, 0.95, u));
      V[i + 2] = lerp(V[i + 2], 0.16, h);
      V[PN.hp] += 0.25 * h;
      V[PN.bd] += 0.12 * h;
    }
    V[PN.dip] -= c.rp[1];
  },
  post(c, b) {
    const G = c.gu;
    if (!G) return;
    const k = smooth(0, 1, G.t / Math.min(0.55, G.D * 0.32));
    if (k >= 1) return;
    /* out of the very pose he lay in */ const Q = G.q,
      L = SK.lt;
    for (let i = 0; i < NBn; i++) qnl(WQ, i * 4, Q, i * 4, WQ, i * 4, k);
    for (let a = 0; a < 3; a++) WP[a] = lerp(G.p[a], WP[a], k);
    for (let i = 1; i < NBn; i++) {
      const p = SK.par[i],
        m = i * 3;
      qv(WP, m, WQ, p * 4, L[m] * RS, L[m + 1] * RS, L[m + 2] * RS);
      WP[m] += WP[p * 3];
      WP[m + 1] += WP[p * 3 + 1];
      WP[m + 2] += WP[p * 3 + 2];
    }
  },
};
/* while he gets up he is drawn with that pose; the moment he counts as standing the plan is gone */
{
  const an = animate;
  animate = function (c, dt) {
    if (c.up !== undefined && (c.st === 'down' || c.st === 'floor') && !c.vst && HUM.ready && (c.gu || c.rd)) upStep(c, dt);
    else if (c.gu) c.gu = null;
    an(c, dt);
  };
}
