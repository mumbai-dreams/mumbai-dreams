/* WALKING NETWORK: all pavements and all places to cross them in one graph. For others:
     WALKNET.ask(x0, z0, x1, z1, f)  the cheap way: f is called with the answer of way() a picture or a few later; the search never takes more than a millisecond of any picture
     WALKNET.way(x0, z0, x1, z1)  the answer at once. null (no way, or WALKNET.ready is still false: the first ten seconds), or { len, sec, legs, pts }: metres, seconds, the stretches ({ k: 'walk', b, t0, t1, dir, len, road } on the pavement of block b, or
                                  { k: 'zebra' | 'cross', x0, z0, x1, z1, b, t0, to, t1, len } to the next block) and the same way as points
     WALKNET.field(x, z)          f(b, t): metres to that place from any spot on a pavement; asking again for the same place costs nothing
     WALKNET.link(x0, z0, x1, z1, len, kind)  adds a way of its own: stairs, a subway, a gate, a station hall
   A post is a spot on the kerb of a block (b the block, t metres along it, as in ringAt). A zebra costs a few metres extra, a main road without one a great deal.
   A pavement that is blocked is found out when somebody first wants to pass: from then on those metres count as a walk along the edge of the road ('road' of a leg, in metres) */
const WALKNET = { n: 0, cross: 0, ms: 0, ready: false, warm: false, S: { calls: 0, ms: 0, max: 0 } };
{
  const B = [],
    T = [],
    X = [],
    Z = [],
    C = [],
    RI = new Map(),
    SEG = new Map(),
    WAIT = [70, 34, 15, 5, 1, 4, 40];
  let NX_,
    PV_,
    LN_,
    LP_,
    SH_,
    D,
    F,
    H,
    HN,
    STAMP,
    stamp = 0,
    job = null;
  const post = (b, t) => {
      const L = ringInfo(b).L;
      t = ((t % L) + L) % L;
      ringAt(b, t, 0, _wq);
      B.push(b);
      T.push(t);
      X.push(_wq.x);
      Z.push(_wq.z);
      const i = B.length - 1;
      let r = RI.get(b);
      if (!r) RI.set(b, (r = []));
      r.push(i);
      return i;
    },
    _wq = {},
    _wr = {};
  const join = (b0, t0, b1, t1, len, cost, k) => {
    if (b0 < 0 || b1 < 0 || (b0 === b1 && Math.abs(t0 - t1) < 1)) return -1;
    C.push([post(b0, t0), post(b1, t1), len, cost, k]);
    return C.length - 1;
  };
  const paved = (x, z) => {
    const b = blockAt(x, z);
    return b >= 0 && b < medOff && MAP.btype[b] !== 1 ? b : -1;
  };
  /* the nearest place on an outline; long ones have their pieces sorted by place */
  const onRing = (b, x, z) => {
    const r = ringInfo(b),
      p = r.p;
    if (r.n < 80) return ringNearest(b, x, z);
    let g = SEG.get(b);
    if (!g) {
      SEG.set(b, (g = new Grid(20)));
      for (let i = 0; i < r.n; i++) {
        /* a long piece goes into the squares it passes, not into its whole box */ const j = (i + 1) % r.n,
          n = Math.ceil((r.s[i + 1] - r.s[i]) / 20) || 1,
          ex = (p[j * 2] - p[i * 2]) / n,
          ez = (p[j * 2 + 1] - p[i * 2 + 1]) / n;
        for (let q = 0; q < n; q++) {
          const x0 = p[i * 2] + ex * q,
            z0 = p[i * 2 + 1] + ez * q;
          g.addBox(Math.min(x0, x0 + ex), Math.min(z0, z0 + ez), Math.max(x0, x0 + ex), Math.max(z0, z0 + ez), i);
        }
      }
    }
    let bd = 1e9,
      bt = 0;
    const ci = Math.floor(x / 20),
      cj = Math.floor(z / 20);
    for (let a = -1; a < 2; a++)
      for (let c = -1; c < 2; c++) {
        const l = g.cell(ci + a, cj + c);
        if (l)
          for (const i of l) {
            const j = (i + 1) % r.n,
              ax = p[i * 2],
              az = p[i * 2 + 1],
              ex = p[j * 2] - ax,
              ez = p[j * 2 + 1] - az,
              t = sat(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez + 1e-9)),
              d = hyp(ax + ex * t - x, az + ez * t - z);
            if (d < bd) {
              bd = d;
              bt = r.s[i] + hyp(ex, ez) * t;
            }
          }
      }
    return bd < 1e9 ? bt : ringNearest(b, x, z);
  };
  /* built in small pieces while the game runs, see below; whoever asks before it is ready gets no answer yet */
  function* build() {
    B.length = T.length = X.length = Z.length = C.length = 0;
    RI.clear();
    SEG.clear();
    const Zs = typeof RPAINT !== 'undefined' ? RPAINT.zeb : [],
      zg = new Grid(20);
    let k = 0;
    for (const q of Zs) {
      if (++k % 4 === 0) yield;
      const ux = q.dz,
        uz = -q.dx,
        ax = q.x + ux * (q.l + 0.35),
        az = q.z + uz * (q.l + 0.35),
        bx = q.x - ux * (q.r + 0.35),
        bz = q.z - uz * (q.r + 0.35),
        a = paved(ax, az),
        b = paved(bx, bz);
      if (a < 0 || b < 0) continue;
      join(a, onRing(a, ax, az), b, onRing(b, bx, bz), q.l + q.r, q.l + q.r + (q.sig ? 14 : 7), 'zebra');
      zg.addBox(ax, az, ax, az, 1);
      zg.addBox(bx, bz, bx, bz, 1);
    }
    const atZebra = (x, z) => {
      for (let i = -1; i < 2; i++)
        for (let j = -1; j < 2; j++) {
          const l = zg.cell(Math.floor(x / 20) + i, Math.floor(z / 20) + j);
          if (l) return true;
        }
      return false;
    };
    for (let b = 0; b < MAP.blocks.length; b++) {
      yield;
      if (MAP.btype[b] === 1) continue;
      const L = ringInfo(b).L;
      if (L < 14) continue;
      const n = Math.max(1, Math.round(L / 26));
      for (let i = 0; i < n; i++) {
        if (i % 8 === 7) yield;
        const t = ((i + 0.5) * L) / n;
        ringAt(b, t, 0, _wq);
        const x = _wq.x,
          z = _wq.z,
          ox = -_wq.dz,
          oz = _wq.dx;
        let K = 0,
          nb = -1;
        for (let k = 1.5; k < 26; k += 1.1) {
          const c = blockAt(x + ox * k, z + oz * k);
          if (c >= 0 && c < medOff && c !== b) {
            if (MAP.btype[c] !== 1) {
              K = k;
              nb = c;
            }
            break;
          }
          if (c === b) break;
        }
        if (nb < 0 || (nb < b && i % 2)) continue;
        while (K > 0.3 && blockAt(x + ox * (K - 0.25), z + oz * (K - 0.25)) === nb) K -= 0.25;
        const e = nearestEdge(x + (ox * K) / 2, z + (oz * K) / 2, 14, f => f.cls < 6),
          c = e ? e.e.cls : 4;
        if (c < 2 && atZebra(x, z)) continue;
        if (K < 0.6) join(b, t, nb, onRing(nb, x + ox * K, z + oz * K), K, K, 'gate');
        else join(b, t, nb, onRing(nb, x + ox * (K + 0.1), z + oz * (K + 0.1)), K, K * 1.1 + WAIT[c], 'cross');
      }
    }
    /* two blocks that touch: one walks from the one onto the other */ const touch = new Set();
    for (let b = 0; b < MAP.blocks.length; b++) {
      if (MAP.btype[b] === 1) continue;
      if (!(b % 12)) yield;
      const r = ringInfo(b);
      for (let i = 0; i < r.n; i++) {
        const l = r.s[i + 1] - r.s[i];
        if (l < 1.4) continue;
        const t = r.s[i] + l / 2;
        ringAt(b, t, -0.4, _wq);
        const c = paved(_wq.x, _wq.z);
        if (c < 0 || c <= b) continue;
        const k = b + ':' + c + ':' + Math.round(_wq.x / 30) + ':' + Math.round(_wq.z / 30);
        if (touch.has(k)) continue;
        touch.add(k);
        join(b, t, c, onRing(c, _wq.x, _wq.z), 0.5, 0.5, 'gate');
      }
    }
    yield;
    for (const l of LINKS) tie(...l);
    yield* finishing();
    WALKNET.ready = true;
  }
  /* ways that others have added: they may come long before the network is built */
  const LINKS = [],
    tie = (x0, z0, x1, z1, len, kind) => {
      const a = spot(x0, z0),
        b = spot(x1, z1),
        l = len || hyp(x1 - x0, z1 - z0);
      return !!a && !!b && join(a.b, a.t, b.b, b.t, l, l * 1.2, kind) >= 0;
    };
  /* then every pavement is looked at once, from the player outwards: can one get past, and where not. Nobody has to wait for that later */
  function* look() {
    const x = camera.position.x,
      z = camera.position.z,
      L = [...RI.keys()]
        .map(b => [hyp((blockBox[b][0] + blockBox[b][2]) / 2 - x, (blockBox[b][1] + blockBox[b][3]) / 2 - z), b])
        .sort((p, q) => p[0] - q[0]);
    for (const [, b] of L) {
      yield;
      pave(b);
      for (const p of RI.get(b)) {
        yield;
        shut(p);
      }
    }
    WALKNET.warm = true;
  }
  /* rings sorted, neighbours known, crossings hung on their posts */
  function* finishing() {
    const n = B.length;
    let k = 0;
    NX_ = new Int32Array(n).fill(-1);
    PV_ = new Int32Array(n).fill(-1);
    LN_ = new Float32Array(n);
    SH_ = new Uint8Array(n).fill(255);
    LP_ = [];
    while (LP_.length < n) {
      LP_.push([]);
      if (++k % 2000 === 0) yield;
    }
    for (const [b, r] of RI) {
      if (++k % 20 === 0) yield;
      r.sort((p, q) => T[p] - T[q]);
      const L = ringInfo(b).L;
      for (let i = 0; i < r.length; i++) {
        const p = r[i],
          q = r[(i + 1) % r.length];
        NX_[p] = q;
        PV_[q] = p;
        LN_[p] = r.length === 1 ? L : i + 1 < r.length ? T[q] - T[p] : L - T[p] + T[q];
      }
    }
    for (let i = 0; i < C.length; i++) {
      LP_[C[i][0]].push(i);
      LP_[C[i][1]].push(i);
      if (i % 2000 === 1999) yield;
    }
    D = new Float32Array(n + 2);
    F = new Int32Array(n + 2);
    STAMP = new Int32Array(n + 2);
    H = new Float32Array(n * 4 + 64);
    HN = new Int32Array(n * 4 + 64);
    WALKNET.n = n;
    WALKNET.cross = C.length;
  }
  const finish = () => {
    const j = finishing();
    while (!j.next().done);
  };
  /* how many metres between post p and the next one leave no room to walk; looked at once, when somebody wants to pass. 255: nobody has looked yet */
  const shut = p => {
    if (SH_[p] < 255) return SH_[p];
    const w = pave(B[p]),
      n = Math.min(w.n, Math.ceil(LN_[p]));
    let m = 0;
    for (let i = 0; i < n; i += 2) if (!freeBits(w, mod(Math.floor(((T[p] + i) / w.L) * w.n), w.n))) m += 2;
    return (SH_[p] = Math.min(m, 250));
  };
  const cost = p => {
    const m = SH_[p];
    return m && m < 255 ? LN_[p] + 3 + m * 1.6 : LN_[p];
  };
  /* where on a pavement is this place? inside a block, or on the nearest one beside it */
  const spot = (x, z) => {
    let b = paved(x, z);
    if (b < 0) {
      let d = 1e9;
      for (let r = 1; r < 30 && b < 0; r += 1.5)
        for (let a = 0; a < 16; a++) {
          const c = paved(x + Math.sin((a * TAU) / 16) * r, z + Math.cos((a * TAU) / 16) * r);
          if (c >= 0) {
            b = c;
            break;
          }
        }
    }
    if (b < 0) return null;
    const t = onRing(b, x, z);
    ringAt(b, t, 0, _wq);
    return { b, t, off: hyp(_wq.x - x, _wq.z - z) };
  };
  let hn = 0;
  const push = (d, i) => {
      let k = hn++;
      if (hn >= H.length) {
        hn--;
        return;
      }
      while (k) {
        const p = (k - 1) >> 1;
        if (H[p] <= d) break;
        H[k] = H[p];
        HN[k] = HN[p];
        k = p;
      }
      H[k] = d;
      HN[k] = i;
    },
    pop = () => {
      const r = HN[0],
        d = H[--hn],
        i = HN[hn];
      let k = 0;
      for (;;) {
        let c = k * 2 + 1;
        if (c >= hn) break;
        if (c + 1 < hn && H[c + 1] < H[c]) c++;
        if (H[c] >= d) break;
        H[k] = H[c];
        HN[k] = HN[c];
        k = c;
      }
      H[k] = d;
      HN[k] = i;
      return r;
    };
  /* the posts before and after a spot on a ring */
  const hang = s => {
      const r = RI.get(s.b);
      if (!r) return [];
      const L = ringInfo(s.b).L;
      let k = r.findIndex(p => T[p] >= s.t);
      if (k < 0) k = 0;
      const q = r[k],
        p = r[(k + r.length - 1) % r.length];
      return p === q
        ? [
            [q, mod2(T[q] - s.t, L), 1],
            [q, mod2(s.t - T[q], L), -1],
          ]
        : [
            [q, mod2(T[q] - s.t, L), 1],
            [p, mod2(s.t - T[p], L), -1],
          ];
    },
    mod2 = (a, n) => ((a % n) + n) % n;
  function* searching(S0, G, gx, gz) {
    /* best way from the spot S0 to the spot G over the posts; F says where one came from: post, or -2 the start; the way is told backwards. It pauses now and then; if somebody else has searched meanwhile it says so (undefined) */
    const mine = ++stamp;
    let steps = 0;
    hn = 0;
    let best = 1e9,
      end = null;
    const same = S0.b === G.b,
      L = ringInfo(S0.b).L;
    let direct = 0;
    if (same) {
      const f = mod2(G.t - S0.t, L),
        r = L - f;
      best = Math.min(f, r);
      direct = f <= r ? 1 : -1;
      end = -2;
    }
    for (const [p, d] of hang(S0))
      if (!(STAMP[p] === stamp && D[p] <= d)) {
        STAMP[p] = stamp;
        D[p] = d;
        F[p] = -2;
        push(d + hyp(X[p] - gx, Z[p] - gz), p);
      }
    const goal = new Map();
    for (const [p, d] of hang(G)) if (!(goal.get(p) <= d)) goal.set(p, d);
    while (hn) {
      if (++steps % 200 === 0) {
        yield;
        if (stamp !== mine) return undefined;
      }
      const f = H[0],
        p = pop(),
        d = D[p];
      if (f >= best) break;
      if (f > d + hyp(X[p] - gx, Z[p] - gz) + 0.01) continue;
      const g = goal.get(p);
      if (g !== undefined && d + g < best) {
        best = d + g;
        end = p;
      }
      const go = (q, c, from) => {
        const v = d + c;
        if (STAMP[q] === stamp && D[q] <= v) return;
        STAMP[q] = stamp;
        D[q] = v;
        F[q] = from;
        push(v + hyp(X[q] - gx, Z[q] - gz), q);
      };
      go(NX_[p], cost(p), p);
      go(PV_[p], cost(PV_[p]), p);
      for (const i of LP_[p]) go(C[i][0] === p ? C[i][1] : C[i][0], C[i][3], p);
    }
    if (end === null) return null;
    const L_ = [];
    if (end !== -2) for (let p = end; p !== -2; p = F[p]) L_.push(p);
    return { best, posts: L_.reverse(), direct: end === -2 ? direct : 0 };
  }
  const legs = (S0, G, r) => {
    const out = [],
      ring = (b, a, c, dir) => {
        const L = ringInfo(b).L,
          len = dir > 0 ? mod2(c - a, L) : mod2(a - c, L);
        if (len < 0.3) return;
        const l = out[out.length - 1];
        if (l && l.k === 'walk' && l.b === b && l.dir === dir) {
          l.t1 = c;
          l.len += len;
        } else out.push({ k: 'walk', b, t0: a, t1: c, dir, len, road: 0 });
      };
    if (r.direct) {
      ring(S0.b, S0.t, G.t, r.direct);
      return out;
    }
    const P = r.posts;
    {
      const L = ringInfo(S0.b).L,
        f = mod2(T[P[0]] - S0.t, L);
      ring(S0.b, S0.t, T[P[0]], f <= L - f ? 1 : -1);
    }
    for (let i = 1; i < P.length; i++) {
      const p = P[i - 1],
        q = P[i];
      if (NX_[p] === q && B[p] === B[q] && !(PV_[p] === q && cost(q) < cost(p))) {
        ring(B[p], T[p], T[q], 1);
        if (SH_[p] < 255 && out.length) out[out.length - 1].road += SH_[p];
      } else if (PV_[p] === q && B[p] === B[q]) {
        ring(B[p], T[p], T[q], -1);
        if (SH_[q] < 255 && out.length) out[out.length - 1].road += SH_[q];
      } else {
        let c = null;
        for (const i of LP_[p]) if ((C[i][0] === q || C[i][1] === q) && (!c || C[i][3] < c[3])) c = C[i];
        out.push({ k: c[4], x0: X[p], z0: Z[p], x1: X[q], z1: Z[q], b: B[p], t0: T[p], to: B[q], t1: T[q], len: c[2] });
      }
    }
    {
      const p = P[P.length - 1],
        L = ringInfo(G.b).L,
        f = mod2(G.t - T[p], L);
      ring(G.b, T[p], G.t, f <= L - f ? 1 : -1);
    }
    return out;
  };
  /* one whole answer, in pieces */
  function* answer(x0, z0, x1, z1) {
    const A = spot(x0, z0),
      G = spot(x1, z1);
    if (!A || !G) return null;
    ringAt(G.b, G.t, 0, _wr);
    const gx = _wr.x,
      gz = _wr.z;
    let r = null;
    for (let i = 0; i < 9; i++) {
      r = yield* searching(A, G, gx, gz);
      if (r === undefined) continue;
      if (!r) return null;
      /* look at the pavements he would use: shut ones cost more from now on */ let news = 0;
      const P = r.posts;
      for (let k = 1; k < P.length; k++) {
        const p = P[k - 1],
          q = P[k],
          s = NX_[p] === q ? p : PV_[p] === q ? q : -1;
        if (s >= 0 && SH_[s] === 255) {
          yield;
          if (shut(s)) news++;
        }
      }
      if (!news) break;
    }
    if (!r) return null;
    yield;
    const R = legs(A, G, r);
    let len = A.off + G.off,
      sec = 0;
    const pts = [[x0, z0]];
    for (const l of R) {
      len += l.len;
      if (l.k === 'walk') {
        const n = Math.max(1, Math.ceil(l.len / 6)),
          L = ringInfo(l.b).L;
        for (let i = 0; i <= n; i++) {
          ringAt(l.b, mod2(l.t0 + (l.dir * l.len * i) / n, L), 1.5, _wr);
          pts.push([_wr.x, _wr.z]);
        }
      } else {
        pts.push([l.x0, l.z0], [l.x1, l.z1]);
        sec += l.k === 'zebra' ? 6 : 3;
      }
    }
    pts.push([x1, z1]);
    return { len, sec: sec + len / 1.35, legs: R, pts };
  }
  const count = ms => {
    WALKNET.S.calls++;
    WALKNET.S.ms += ms;
    WALKNET.S.max = Math.max(WALKNET.S.max, ms);
  };
  WALKNET.way = function (x0, z0, x1, z1) {
    if (!WALKNET.ready) return null;
    const t0 = performance.now(),
      j = answer(x0, z0, x1, z1);
    let r;
    do r = j.next();
    while (!r.done);
    count(performance.now() - t0);
    return r.value;
  };
  /* questions wait in a row and are answered one after the other */
  const ASKED = [];
  WALKNET.ask = function (x0, z0, x1, z1, f) {
    ASKED.push({ q: [x0, z0, x1, z1], f, j: null, ms: 0 });
  };
  /* metres to one place from everywhere */
  const FL = [];
  /* all of it at once, for tests */
  WALKNET.finish = () => {
    if (!WALKNET.ready) {
      if (typeof RPAINT !== 'undefined' && RPAINT.finish && !RPAINT.zeb.length) RPAINT.finish();
      if (!job) job = build();
      while (!job.next().done);
      job = null;
    }
    const l = look();
    while (!l.next().done);
  };
  WALKNET.field = function (x, z) {
    if (!WALKNET.ready) return null;
    let f = FL.find(q => hyp(q.x - x, q.z - z) < 3);
    if (f) return f.f;
    const G = spot(x, z);
    if (!G) return null;
    const E = new Float32Array(B.length).fill(1e9);
    hn = 0;
    for (const [p, d] of hang(G))
      if (d < E[p]) {
        E[p] = d;
        push(d, p);
      }
    while (hn) {
      const d0 = H[0],
        p = pop(),
        d = E[p];
      if (d0 > d + 0.01) continue;
      const go = (q, c) => {
        if (d + c < E[q]) {
          E[q] = d + c;
          push(d + c, q);
        }
      };
      go(NX_[p], cost(p));
      go(PV_[p], cost(PV_[p]));
      for (const i of LP_[p]) go(C[i][0] === p ? C[i][1] : C[i][0], C[i][3]);
    }
    const g = (b, t) => {
      let m = b === G.b ? Math.min(mod2(G.t - t, ringInfo(b).L), mod2(t - G.t, ringInfo(b).L)) : 1e9;
      for (const [p, d] of hang({ b, t })) m = Math.min(m, d + E[p]);
      return m;
    };
    FL.push({ x, z, f: g });
    if (FL.length > 24) FL.shift();
    return g;
  };
  WALKNET.link = function (x0, z0, x1, z1, len, kind = 'stairs') {
    LINKS.push([x0, z0, x1, z1, len, kind]);
    if (!WALKNET.ready) return true;
    const ok = tie(x0, z0, x1, z1, len, kind);
    FL.length = 0;
    stamp++;
    if (ok) finish();
    return ok;
  };
  WALKNET.build = () => {
    WALKNET.ready = WALKNET.warm = false;
    job = null;
    FL.length = 0;
    WALKNET.finish();
  };
  WALKNET.raw = () => ({ B, T, X, Z, C, NX: NX_, LN: LN_, SH: SH_ });
  /* a millisecond and a half of every picture until it is built, a few seconds after the start; then less than one for looking at the pavements and for what people ask */
  HOOK.draw.push(() => {
    if (!GAME.on || (typeof RPAINT !== 'undefined' && !RPAINT.done)) return;
    const t = performance.now();
    if (!WALKNET.ready) {
      if (!job) job = build();
      do {
        if (job.next().done) {
          job = null;
          break;
        }
      } while (performance.now() - t < 1.5);
      WALKNET.ms += performance.now() - t;
      return;
    }
    const a = ASKED[0];
    if (a) {
      if (!a.j) a.j = answer(...a.q);
      let r;
      do r = a.j.next();
      while (!r.done && performance.now() - t < 1);
      a.ms += performance.now() - t;
      if (r.done) {
        ASKED.shift();
        count(a.ms);
        a.f(r.value);
      }
      return;
    }
    if (WALKNET.warm) return;
    if (!job) job = look();
    do {
      if (job.next().done) {
        job = null;
        break;
      }
    } while (performance.now() - t < 0.8);
    WALKNET.ms += performance.now() - t;
  });
}
