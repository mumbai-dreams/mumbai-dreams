/* ============================================================
   19m  THE WAY THERE AND THE CITY MAP: a way-finder that knows the one-way signs, the next turn in words,
        streets drawn sharp at every size, places by kind, and a mark of your own
   ============================================================ */
/* ---------- finding the way. Every street counts twice, once in each direction: street number x 2, plus 1 for backwards ---------- */
const WAY = (() => {
  const E = MAP.edges,
    NQ = E.length * 2,
    SPD = [14, 11.5, 9.5, 6.5, 4.5, 8, 17],
    ON_FOOT = 3.6;
  let hin = null,
    hout,
    G,
    P,
    ST,
    stamp = 0,
    HF,
    HQ,
    hn = 0;
  const _a = {},
    _b = {},
    _c = {};
  const endOf = q => (q & 1 ? E[q >> 1].a : E[q >> 1].b),
    legal = q => !(q & 1) || !!E[q >> 1].two;
  const heading = (q, s0, s1) => {
    const e = E[q >> 1],
      r = q & 1;
    edgeAt(e, r ? e.len - s0 : s0, _a);
    edgeAt(e, r ? e.len - s1 : s1, _b);
    return Math.atan2(_b.x - _a.x, _b.z - _a.z);
  };
  function ready() {
    hin = new Float32Array(NQ);
    hout = new Float32Array(NQ);
    for (let q = 0; q < NQ; q++) {
      const l = E[q >> 1].len,
        k = Math.min(l, 11);
      hin[q] = heading(q, 0, k);
      hout[q] = heading(q, l - k, l);
    }
    G = new Float32Array(NQ);
    P = new Int32Array(NQ);
    ST = new Uint32Array(NQ);
    HF = new Float32Array(NQ * 6);
    HQ = new Int32Array(NQ * 6);
  }
  const push = (q, f) => {
      if (hn >= HF.length) return;
      let i = hn++;
      while (i) {
        const p = (i - 1) >> 1;
        if (HF[p] <= f) break;
        HF[i] = HF[p];
        HQ[i] = HQ[p];
        i = p;
      }
      HF[i] = f;
      HQ[i] = q;
    },
    pop = () => {
      const r = HQ[0],
        f = HF[--hn],
        q = HQ[hn];
      let i = 0;
      for (;;) {
        let a = i * 2 + 1;
        if (a >= hn) break;
        if (a + 1 < hn && HF[a + 1] < HF[a]) a++;
        if (HF[a] >= f) break;
        HF[i] = HF[a];
        HQ[i] = HQ[a];
        i = a;
      }
      HF[i] = f;
      HQ[i] = q;
      return r;
    };
  /* what a corner costs in seconds. Traffic keeps left, so a right turn has to wait for the others */
  const corner = da => {
    const a = Math.abs(da);
    return a < 0.45 ? 0 : a < 1.1 ? 1 : a < 2.3 ? (da < 0 ? 4.5 : 2.5) : 9;
  };
  /* the street you are on: the nearest one, but at a crossing the one you are facing along */
  function onStreet(x, z, yaw, foot) {
    if (bridgeAt(x, z).on && (_br.y > 1.2 || !nearestEdge(x, z, 12))) return { e: BR.e, s: _br.s, d: Math.abs(_br.lat) };
    const first = nearestEdge(x, z, 60) || nearestEdge(x, z, 260) || nearestEdge(x, z, 900);
    if (!first || yaw === undefined || first.d > 16) return first;
    let best = first,
      bk = 1e9;
    const seen = new Set(),
      c = edgeGrid.cs,
      ci = Math.floor(x / c),
      cj = Math.floor(z / c);
    for (let i = ci - 1; i <= ci + 1; i++)
      for (let j = cj - 1; j <= cj + 1; j++)
        for (const k of edgeGrid.cell(i, j) || []) {
          if (seen.has(k)) continue;
          seen.add(k);
          const e = E[k],
            p = e.p;
          for (let q = 0; q < p.length - 2; q += 2) {
            const ex = p[q + 2] - p[q],
              ez = p[q + 3] - p[q + 1],
              L2 = ex * ex + ez * ez + 1e-9,
              t = sat(((x - p[q]) * ex + (z - p[q + 1]) * ez) / L2),
              d = hyp(p[q] + ex * t - x, p[q + 1] + ez * t - z);
            if (d > e.hw + 5) continue;
            const cs = Math.abs(ex * Math.sin(yaw) + ez * Math.cos(yaw)) / Math.sqrt(L2),
              w = Math.max(0, d - e.hw * 0.6) + (1 - cs) * 14;
            if (w < bk) {
              bk = w;
              best = { e, s: e.s[q / 2] + Math.sqrt(L2) * t, d };
            }
          }
        }
    return best;
  }
  /* o: { foot, yaw, v }. Returns { pts, cum, len, t, steps, foot, legs } or null. Against a one-way sign only when there is no other way at all */
  function find(x0, z0, x1, z1, o = {}) {
    if (!hin) ready();
    const foot = !!o.foot,
      A = onStreet(x0, z0, o.yaw, foot),
      B = onStreet(x1, z1, undefined, foot);
    if (!A || !B) return null;
    stamp++;
    hn = 0;
    const ai = A.e.i,
      bi = B.e.i,
      tf = foot ? ON_FOOT : 17,
      bx = edgeAt(B.e, B.s, _c).x,
      bz = _c.z;
    const cost = (q, l) => {
        const e = E[q >> 1];
        if (foot) return (l / ON_FOOT) * (e.cls === 6 ? 1.4 : 1);
        return legal(q) ? l / SPD[e.cls] : (l / SPD[e.cls]) * 5 + 900;
      },
      h = q => {
        const n = endOf(q);
        return hyp(MAP.nx[n] - bx, MAP.nz[n] - bz) / tf;
      },
      goal = q => {
        const l = q & 1 ? B.e.len - B.s : B.s;
        return l;
      };
    let best = 1e9,
      bq = -1,
      bp = -1;
    const set = (q, g, p) => {
      if (ST[q] === stamp && g >= G[q]) return;
      ST[q] = stamp;
      G[q] = g;
      P[q] = p;
      push(q, g + h(q));
    };
    for (const d of [0, 1]) {
      const q = ai * 2 + d,
        at = d ? A.e.len - A.s : A.s;
      let g = cost(q, A.e.len - at);
      if (!foot && o.yaw !== undefined) {
        edgeAt(A.e, A.s, _a);
        const c = (_a.dx * Math.sin(o.yaw) + _a.dz * Math.cos(o.yaw)) * (d ? -1 : 1);
        if (c < -0.2) g += (o.v || 0) > 3 ? 16 : 7;
      }
      if (ai === bi) {
        const l = goal(q) - at;
        if (l >= 0) {
          const c = cost(q, l) + (g - cost(q, A.e.len - at));
          if (c < best) {
            best = c;
            bq = q;
            bp = -2;
          }
        }
      }
      set(q, g, -1);
    }
    while (hn) {
      const q = pop();
      if (ST[q] !== stamp) continue;
      const g = G[q];
      if (g + h(q) >= best) break;
      const n = endOf(q),
        L = OUTA[n] || [];
      for (const { e, d } of L) {
        const r = e.i * 2 + (d > 0 ? 0 : 1);
        let c = g;
        if (!foot) {
          if (r === (q ^ 1)) {
            if (L.length > 1 && !(DEG[n] < 2)) c += 15;
            else c += 6;
          } else c += corner(wrapA(hin[r] - hout[q]));
        } else if (r === (q ^ 1)) continue;
        if (e.i === bi) {
          const f = c + cost(r, goal(r));
          if (f < best) {
            best = f;
            bq = r;
            bp = q;
          }
        }
        const w = c + cost(r, e.len);
        if (w < best) set(r, w, q);
      }
    }
    if (bq < 0) return null;
    const legs = [];
    if (bp === -2) {
      const at = bq & 1 ? A.e.len - A.s : A.s;
      legs.push({ q: bq, s0: at, s1: goal(bq) });
    } else {
      legs.push({ q: bq, s0: 0, s1: goal(bq) });
      let q = bp;
      while (q >= 0) {
        legs.push({ q, s0: 0, s1: E[q >> 1].len });
        q = P[q];
      }
      legs.reverse();
      const f = legs[0];
      f.s0 = f.q & 1 ? A.e.len - A.s : A.s;
      if (f.s0 > f.s1) f.s0 = f.s1;
    }
    return finish({ legs, foot, t: best, to: [x1, z1], from: [x0, z0] });
  }
  /* the line to draw: on the left half of two-way streets, corners rounded off */
  function finish(R) {
    const pts = [],
      L = R.legs,
      foot = R.foot,
      off = q => {
        const e = E[q >> 1];
        return foot ? 0 : e.cls === 6 ? 4.2 : e.two ? e.hw * 0.42 : 0;
      },
      put = (q, s) => {
        const e = E[q >> 1],
          r = q & 1;
        edgeAt(e, r ? e.len - s : s, _a);
        const dx = r ? -_a.dx : _a.dx,
          dz = r ? -_a.dz : _a.dz,
          f = off(q);
        return [_a.x + dz * f, _a.z - dx * f];
      },
      add = p => {
        const n = pts.length;
        if (n && hyp(p[0] - pts[n - 2], p[1] - pts[n - 1]) < 0.4) return;
        pts.push(p[0], p[1]);
      };
    const node = [];
    L.forEach((l, i) => {
      const e = E[l.q >> 1],
        n = L[i + 1],
        pr = L[i - 1],
        cut = Math.min(7, (l.s1 - l.s0) * 0.42),
        a = pr ? l.s0 + cut : l.s0,
        b = n ? l.s1 - cut : l.s1;
      add(put(l.q, a));
      const r = l.q & 1,
        S = e.s;
      for (let k = 1; k < S.length - 1; k++) {
        const j = r ? S.length - 1 - k : k,
          s = r ? e.len - S[j] : S[j];
        if (s > a + 1 && s < b - 1) add(put(l.q, s));
      }
      if (b > a + 0.5) add(put(l.q, b));
      if (n) {
        const c2 = Math.min(7, (n.s1 - n.s0) * 0.42),
          p0 = put(l.q, b),
          p2 = put(n.q, n.s0 + c2),
          m0 = put(l.q, l.s1),
          m1 = put(n.q, n.s0),
          cx = (m0[0] + m1[0]) / 2,
          cz = (m0[1] + m1[1]) / 2;
        for (const t of [0.25, 0.5, 0.75]) {
          const u = 1 - t;
          add([u * u * p0[0] + 2 * u * t * cx + t * t * p2[0], u * u * p0[1] + 2 * u * t * cz + t * t * p2[1]]);
          if (t === 0.5) node[i] = pts.length - 2;
        }
      }
    });
    if (pts.length < 4) {
      const p = put(L[0].q, L[0].s1);
      pts.push(p[0] + 0.5, p[1]);
    }
    /* on foot the line starts at your feet and ends at the very place, not in the middle of the road */ if (foot) {
      const a = R.from,
        b = R.to,
        k = pts.length,
        da = hyp(a[0] - pts[0], a[1] - pts[1]),
        db = hyp(b[0] - pts[k - 2], b[1] - pts[k - 1]);
      if (db > 1.5 && db < 260) pts.push(b[0], b[1]);
      if (da > 1.5 && da < 260) {
        pts.unshift(a[0], a[1]);
        for (let i = 0; i < node.length; i++) node[i] += 2;
      }
    }
    const n = pts.length / 2,
      cum = new Float32Array(n);
    for (let i = 1; i < n; i++) cum[i] = cum[i - 1] + hyp(pts[i * 2] - pts[i * 2 - 2], pts[i * 2 + 1] - pts[i * 2 - 1]);
    R.pts = pts;
    R.cum = cum;
    R.len = cum[n - 1];
    R.node = node.map(k => cum[k / 2]);
    R.steps = turns(R);
    return R;
  }
  /* the turns worth saying: a real choice, or a corner that takes you off the obvious line. Crossings made of several short bits count as one */
  function turns(R) {
    const L = R.legs,
      out = [],
      nameOf = q => E[q >> 1].name;
    let i = 0;
    while (i < L.length - 1) {
      /* gather the short pieces of one crossing */ let j = i + 1,
        span = 0;
      while (j < L.length - 1) {
        const l = L[j].s1 - L[j].s0;
        if (l > 26 || span + l > 44 || Math.abs(wrapA(hin[L[j + 1].q] - hout[L[j].q])) < 0.3) break;
        span += l;
        j++;
      }
      const from = L[i].q,
        to = L[j].q,
        net = wrapA(hin[to] - hout[from]),
        a = Math.abs(net);
      let kind = '',
        n = endOf(from);
      const alt = [];
      for (let k = i; k < j; k++)
        for (const { e, d } of (R.foot ? OUTA : OUT)[endOf(L[k].q)] || []) {
          const r = e.i * 2 + (d > 0 ? 0 : 1);
          if (r === L[k + 1].q || r === (L[k].q ^ 1) || (e.len < 9 && DEG[endOf(r)] < 2)) continue;
          if (k > i && Math.abs(wrapA(hin[r] - hout[from])) > 2.6) continue;
          alt.push([wrapA(hin[r] - hout[from]), e.cls]);
        }
      const onto6 = E[to >> 1].cls === 6 && E[from >> 1].cls !== 6,
        turned = to === (from ^ 1) || (a > 2.55 && nameOf(to) === nameOf(from));
      /* on foot nobody turns round at a corner, he goes round it */ if (turned && a > 2.2) kind = !R.foot ? 'U' : net > 0 ? 'SL' : 'SR';
      else if (a >= 0.92) {
        if (alt.length || a > 1.2) kind = a > 2.35 ? (net > 0 ? 'SL' : 'SR') : net > 0 ? 'L' : 'R';
      } else if (a >= 0.44) {
        if (alt.some(b => Math.abs(b[0]) < a - 0.12 || (!R.foot && Math.abs(b[0] - net) < 0.5))) kind = net > 0 ? 'BL' : 'BR';
      } else if (!R.foot) {
        /* a fork: say it only when the other arm is as straight as yours, and not a mere lane beside a main road */ const cl =
            E[to >> 1].cls,
          f = alt.filter(b => Math.abs(b[0]) < a + 0.14 && Math.abs(b[0] - net) > 0.1 && !(b[1] > 2 && cl < b[1]));
        if (f.length) kind = f.some(b => b[0] > net) ? 'BR' : 'BL';
      }
      if (onto6 && !kind && !(out.length && out[out.length - 1].into === nameOf(to) && R.node[i] - out[out.length - 1].end < 220))
        kind = 'S';
      if (kind) {
        let into = 0,
          far = 0,
          tw = 0,
          d = 0;
        for (let k = j; k < L.length; k++) {
          const nm = nameOf(L[k].q);
          if (nm && d < 130) {
            into = nm;
            break;
          }
          if (nm && !tw) tw = nm;
          d += L[k].s1 - L[k].s0;
          if (d > 1500) break;
        }
        const p = L[Math.min(j, L.length - 1)],
          pt = edgeAt(E[p.q >> 1], p.q & 1 ? E[p.q >> 1].len - p.s1 : p.s1, {});
        out.push({ k: kind, at: R.node[i], end: R.node[j - 1], net, into, tw, x: pt.x, z: pt.z, same: into && into === nameOf(from) });
      }
      i = j;
    }
    /* two notes for the same corner within a few metres: the stronger one stays */ for (let k = out.length - 2; k >= 0; k--) {
      const a = out[k],
        b = out[k + 1];
      if (b.at - a.end < 16 && (a.k[0] === 'B' || b.k[0] === 'B') && Math.sign(a.net) === Math.sign(b.net)) {
        b.at = a.at;
        b.net += a.net;
        if (Math.abs(b.net) > 0.92) b.k = b.net > 0 ? 'L' : 'R';
        out.splice(k, 1);
      }
    }
    out.push({ k: 'A', at: R.len, end: R.len, net: 0, into: 0, tw: 0 });
    return out;
  }
  /* how far along it you are and how far beside it; looks a little back and a good way ahead of the last place, so crossings of the line with itself do no harm */
  function follow(R, x, z) {
    const p = R.pts,
      c = R.cum,
      n = c.length;
    let i0 = R.k || 0,
      b = 1e9,
      bk = i0,
      bt = 0;
    /* counted from the last place itself: one straight piece can be longer than all of this */ const here =
        c[i0] + (c[i0 + 1] - c[i0]) * (R.f || 0),
      from = here - 40,
      to = here + 170;
    while (i0 > 0 && c[i0] > from) i0--;
    for (let i = i0; i < n - 1 && c[i] <= to; i++) {
      const ax = p[i * 2],
        az = p[i * 2 + 1],
        ex = p[i * 2 + 2] - ax,
        ez = p[i * 2 + 3] - az,
        l2 = ex * ex + ez * ez + 1e-9,
        t = sat(((x - ax) * ex + (z - az) * ez) / l2),
        d = hyp(ax + ex * t - x, az + ez * t - z);
      if (d < b - 0.01) {
        b = d;
        bk = i;
        bt = t;
      }
    }
    R.k = bk;
    R.f = bt;
    R.at = c[bk] + (c[bk + 1] - c[bk]) * bt;
    R.off = b;
    const ex = p[bk * 2 + 2] - p[bk * 2],
      ez = p[bk * 2 + 3] - p[bk * 2 + 1],
      l = hyp(ex, ez) || 1;
    R.dx = ex / l;
    R.dz = ez / l;
    return R;
  }
  /* seconds from here to the end of it */
  const left = R => (Math.max(0, R.len - (R.at || 0)) / Math.max(1, R.len)) * R.t;
  return {
    find,
    follow,
    left,
    onStreet,
    get hin() {
      if (!hin) ready();
      return hin;
    },
    get hout() {
      if (!hin) ready();
      return hout;
    },
    SPD,
    ON_FOOT,
    legal,
    endOf,
  };
})();

/* ---------- words for the way, in three languages. Each: alone, into a street, towards a street, staying on a street ---------- */
const SAYWAY = {
  en: {
    L: ['Left', 'Left into %', 'Left, towards %', 'Left, stay on %'],
    R: ['Right', 'Right into %', 'Right, towards %', 'Right, stay on %'],
    BL: ['Keep left', 'Keep left into %', 'Keep left, towards %', 'Keep left, stay on %'],
    BR: ['Keep right', 'Keep right into %', 'Keep right, towards %', 'Keep right, stay on %'],
    SL: ['Sharp left', 'Sharp left into %', 'Sharp left, towards %', 'Sharp left, stay on %'],
    SR: ['Sharp right', 'Sharp right into %', 'Sharp right, towards %', 'Sharp right, stay on %'],
    U: ['Turn round', 'Turn round into %', 'Turn round, towards %', 'Turn round, stay on %'],
    S: ['Straight on', 'Straight on to %', 'Straight on, towards %', 'Straight on, stay on %'],
    A: 'Your place is straight ahead',
    AL: 'Your place is on the left',
    AR: 'Your place is on the right',
    go: 'Straight on',
    on: 'Along %',
    min: '% min',
    now: 'now',
    by: 'there at %',
    air: 'Fly this way',
    walk: 'on foot',
    car: 'by car',
    none: 'No road leads there',
  },
  hi: {
    L: ['बाएँ मुड़ें', '% पर बाएँ मुड़ें', '% की ओर बाएँ मुड़ें', 'बाएँ, % पर ही रहें'],
    R: ['दाएँ मुड़ें', '% पर दाएँ मुड़ें', '% की ओर दाएँ मुड़ें', 'दाएँ, % पर ही रहें'],
    BL: ['बाईं ओर रहें', 'बाईं ओर % लें', 'बाईं ओर, % की तरफ', 'बाईं ओर, % पर ही रहें'],
    BR: ['दाईं ओर रहें', 'दाईं ओर % लें', 'दाईं ओर, % की तरफ', 'दाईं ओर, % पर ही रहें'],
    SL: ['तीखा बायाँ मोड़', '% पर तीखा बायाँ मोड़', 'तीखा बायाँ मोड़, % की ओर', 'तीखा बायाँ मोड़, % पर ही'],
    SR: ['तीखा दायाँ मोड़', '% पर तीखा दायाँ मोड़', 'तीखा दायाँ मोड़, % की ओर', 'तीखा दायाँ मोड़, % पर ही'],
    U: ['वापस मुड़ें', 'वापस मुड़कर % लें', 'वापस मुड़ें, % की ओर', 'वापस मुड़ें, % पर ही रहें'],
    S: ['सीधे चलें', 'सीधे % पर चलें', 'सीधे % की ओर', 'सीधे, % पर ही रहें'],
    A: 'आपकी जगह सामने है',
    AL: 'आपकी जगह बाईं ओर है',
    AR: 'आपकी जगह दाईं ओर है',
    go: 'सीधे चलें',
    on: '% पर चलते रहें',
    min: '% मिनट',
    now: 'अभी',
    by: '% बजे पहुँचेंगे',
    air: 'इस ओर उड़ें',
    walk: 'पैदल',
    car: 'गाड़ी से',
    none: 'वहाँ कोई सड़क नहीं जाती',
  },
  mr: {
    L: ['डावीकडे वळा', 'डावीकडे %वर वळा', 'डावीकडे वळा, %च्या दिशेने', 'डावीकडे, %वरच राहा'],
    R: ['उजवीकडे वळा', 'उजवीकडे %वर वळा', 'उजवीकडे वळा, %च्या दिशेने', 'उजवीकडे, %वरच राहा'],
    BL: ['डाव्या बाजूला राहा', 'डाव्या बाजूने %वर जा', 'डाव्या बाजूला, %च्या दिशेने', 'डाव्या बाजूला, %वरच राहा'],
    BR: ['उजव्या बाजूला राहा', 'उजव्या बाजूने %वर जा', 'उजव्या बाजूला, %च्या दिशेने', 'उजव्या बाजूला, %वरच राहा'],
    SL: ['डावीकडे तीव्र वळण', 'डावीकडे तीव्र वळण, %वर', 'डावीकडे तीव्र वळण, %च्या दिशेने', 'डावीकडे तीव्र वळण, %वरच'],
    SR: ['उजवीकडे तीव्र वळण', 'उजवीकडे तीव्र वळण, %वर', 'उजवीकडे तीव्र वळण, %च्या दिशेने', 'उजवीकडे तीव्र वळण, %वरच'],
    U: ['मागे वळा', 'मागे वळून %वर जा', 'मागे वळा, %च्या दिशेने', 'मागे वळा, %वरच राहा'],
    S: ['सरळ जा', 'सरळ %वर जा', 'सरळ %च्या दिशेने', 'सरळ, %वरच राहा'],
    A: 'तुमचं ठिकाण समोर आहे',
    AL: 'तुमचं ठिकाण डावीकडे आहे',
    AR: 'तुमचं ठिकाण उजवीकडे आहे',
    go: 'सरळ जा',
    on: '%वर चालत राहा',
    min: '% मिनिटं',
    now: 'आता',
    by: '% वाजता पोचाल',
    air: 'या दिशेने उडा',
    walk: 'चालत',
    car: 'गाडीने',
    none: 'तिकडे रस्ता जात नाही',
  },
};
Object.assign(ROAD_DEV, {
  'Walchand Hirachand Marg': 'वालचंद हिराचंद मार्ग',
  'A Road': 'ए रोड',
  'B Road': 'बी रोड',
  'C Road': 'सी रोड',
  'D Road': 'डी रोड',
  'Dinshaw Vachha Road': 'दिनशॉ वाच्छा रोड',
  'Babulnath Marg': 'बाबुलनाथ मार्ग',
  'Ebrahim Rehmatullah Road': 'इब्राहिम रहिमतुल्ला रोड',
  'Hazarimal Somani Road': 'हजारीमल सोमाणी मार्ग',
  "A D'Mello Road": 'ए. डिमेलो रोड',
  'Barrack Road': 'बॅरेक रोड',
  'K B Patil Marg': 'के. बी. पाटील मार्ग',
  'Esplanade Avenue': 'एस्प्लनेड अव्हेन्यू',
  'Hughes Road': 'ह्यूजेस रोड',
  'Roychand Avenue': 'रॉयचंद अव्हेन्यू',
  'Oxford Road': 'ऑक्सफर्ड रोड',
});
/* what a marker is called: other files write it in English, missions have a name of their own in Devanagari */ const markName = t =>
  !t || uiLang() === 'en' ? t || '' : (STORY.find(s => s.title === t) || {}).dev || tr(t);
const uiLang = () => (SET.ui === 'hi' || SET.ui === 'mr' ? SET.ui : 'en'),
  roadName = i => {
    const n = MAP.names[i] || '';
    return uiLang() === 'en' ? n : ROAD_DEV[n] || n;
  };
const wayText = s => {
  const L = SAYWAY[uiLang()];
  if (s.k === 'A') return L['A' + (s.side || '')];
  const q = L[s.k];
  return s.into ? q[s.same ? 3 : 1].replace('%', roadName(s.into)) : s.tw ? q[2].replace('%', roadName(s.tw)) : q[0];
};
const wayDist = d =>
  tr(d >= 950 ? (d / 1000).toFixed(1) + ' km' : (d > 300 ? Math.round(d / 50) * 50 : Math.max(10, Math.round(d / 10) * 10)) + ' m');
/* the clock at the end of the road, by the game's own time */
const wayClock = s => {
  const h = clockH(),
    r =
      typeof DAY !== 'undefined' && DAY.run
        ? DAY.rate * (h > 17.3 && h < 19.3 ? 0.3 : h > 5.4 && h < 7 ? 0.6 : h > 22 || h < 4.4 ? 1.8 : 1) * tune.day_speed
        : 0,
    m = Math.round(((h + s * r) % 24) * 60);
  return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
};
/* arrows for the turns, drawn on a 48 by 48 field */
const TURNARROW = {
  S: 'M24 42V10M13 20L24 9l11 11',
  L: 'M34 42V24a7 7 0 00-7-7H10M20 6.500L9.500 17 20 27.500',
  R: 'M14 42V24a7 7 0 017-7h17M28 6.500L38.500 17 28 27.500',
  BL: 'M30 42V29L16.500 14.500M15 27.500V13h14.500',
  BR: 'M18 42V29l13.500-14.500M33 27.500V13H18.500',
  SL: 'M36 42V17a7 7 0 00-12-5L12.500 29M10.500 15.500L11 30.500l14.500-3',
  SR: 'M12 42V17a7 7 0 0112-5l11.500 17M37.500 15.500L37 30.500l-14.500-3',
  U: 'M12 42V18a10.500 10.500 0 0121 0v16M22.500 24.500L33 35.500l10.500-11',
  A: 'M24 43S10 28 10 18.500a14 14 0 0128 0C38 28 24 43 24 43zM24 13a5.500 5.500 0 100 11 5.500 5.500 0 000-11z',
};
const turnSvg = (k, s) =>
  `<svg viewBox="0 0 48 48" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="${k === 'A' ? 3.4 : 4.6}" aria-hidden="true"><path d="${TURNARROW[k] || TURNARROW.S}"/></svg>`;

/* ---------- drawing the streets. One painter for the big picture, for the tiles under the small map and for the sharp close view ---------- */
const MS = 0.42;
let mapBase = null,
  mapTurf = null;
const PathC =
  typeof Path2D === 'undefined'
    ? class {
        moveTo() {}
        lineTo() {}
        closePath() {}
        arc() {}
        rect() {}
        bezierCurveTo() {}
      }
    : Path2D;
/* night blue, one family of colours for both maps, the same as in the pause menu: streets are lighter the larger they are, and only the way has a colour of its own */
const COLR = {
  sea: '#0c192b',
  shoal: '#102036',
  land: '#141a2b',
  block: '#1d2438',
  house: '#283049',
  park: '#1a2e35',
  beach: '#2a3044',
  r: ['#8390b3', '#707d9f', '#5c688a', '#47536f', '#3d4763', '#4a5673', '#8d9ac0'],
  edge: '#0f1423',
  rail: '#56617f',
  one: 'rgba(9,11,24,.6)',
  way: '#ffb62e',
  ink: '#0b0f1e',
};
const mX = x => (x - LM.x0) * MS,
  mZ = z => (z - LM.z0) * MS,
  HOUSES = { g: null };
const ringPath = (P, r) => {
  P.moveTo(r[0], r[1]);
  for (let i = 2; i < r.length; i += 2) P.lineTo(r[i], r[i + 1]);
  P.closePath();
};
function paintMap(g, x0, z0, x1, z1, k, D = 1) {
  /* metres on the paper: the caller has set the scale. px: one screen dot in metres */ const px = 1 / k,
    fine = k >= 0.7,
    whole = x1 - x0 > 4000;
  g.fillStyle = COLR.sea;
  g.fillRect(x0, z0, x1 - x0, z1 - z0);
  g.lineJoin = g.lineCap = 'round';
  if (!MAP.pLand) {
    MAP.pLand = new PathC();
    ringPath(MAP.pLand, MAP.land);
  }
  g.strokeStyle = COLR.shoal;
  g.lineWidth = Math.max(26, 5 * px);
  g.stroke(MAP.pLand);
  g.fillStyle = COLR.land;
  g.fill(MAP.pLand);
  g.fillStyle = COLR.beach;
  for (const r of MAP.beach) {
    const P = new PathC();
    ringPath(P, r);
    g.fill(P);
  }
  const A = new PathC(),
    B = new PathC();
  for (let i = 0; i < MAP.blocks.length; i++) {
    const b = blockBox[i];
    if (b[2] < x0 || b[0] > x1 || b[3] < z0 || b[1] > z1) continue;
    ringPath(PARKLAY[MAP.btype[i]] ? B : A, MAP.blocks[i]);
  }
  g.fillStyle = COLR.block;
  g.fill(A);
  g.fillStyle = COLR.park;
  g.fill(B);
  if (fine) {
    if (!HOUSES.g) {
      HOUSES.g = new Grid(80);
      for (let i = 0; i < MAP.nb; i++) HOUSES.g.addBox(MAP.bx[i], MAP.bz[i], MAP.bx[i], MAP.bz[i], i);
    }
    const H = new PathC();
    for (let i = Math.floor((x0 - 40) / 80); i <= Math.floor((x1 + 40) / 80); i++)
      for (let j = Math.floor((z0 - 40) / 80); j <= Math.floor((z1 + 40) / 80); j++)
        for (const q of HOUSES.g.cell(i, j) || []) {
          const c = Math.cos(MAP.bYaw[q]),
            s = Math.sin(MAP.bYaw[q]),
            w = MAP.bw[q] / 2 - 0.25,
            d = MAP.bd[q] / 2 - 0.25,
            x = MAP.bx[q],
            z = MAP.bz[q];
          H.moveTo(x - w * c - d * s, z + w * s - d * c);
          H.lineTo(x + w * c - d * s, z - w * s - d * c);
          H.lineTo(x + w * c + d * s, z - w * s + d * c);
          H.lineTo(x - w * c + d * s, z + w * s + d * c);
          H.closePath();
        }
    g.fillStyle = COLR.house;
    g.fill(H);
  }
  {
    const P = new PathC();
    for (const r of MAP.rails) {
      P.moveTo(r[0], r[1]);
      for (let i = 2; i < r.length; i += 2) P.lineTo(r[i], r[i + 1]);
    }
    g.strokeStyle = COLR.edge;
    g.lineWidth = Math.max(4.2, 3 * px);
    g.stroke(P);
    g.strokeStyle = COLR.rail;
    g.lineWidth = Math.max(2.4, 1.5 * px);
    g.setLineDash(fine ? [7, 5] : [12, 7]);
    g.lineCap = 'butt';
    g.stroke(P);
    g.setLineDash([]);
    g.lineCap = 'round';
  }
  let ids = MAP.edges;
  if (!whole) {
    const S = new Set();
    for (let i = Math.floor((x0 - 24) / 48); i <= Math.floor((x1 + 24) / 48); i++)
      for (let j = Math.floor((z0 - 24) / 48); j <= Math.floor((z1 + 24) / 48); j++) for (const q of edgeGrid.cell(i, j) || []) S.add(q);
    if (BR.e) S.add(BR.e.i);
    ids = [...S].map(q => MAP.edges[q]);
  }
  const G = {};
  for (const e of ids) {
    const q = e.cls + (e.two ? 't' : 'o'),
      P = (G[q] = G[q] || { P: new PathC(), w: e.hw, c: e.cls }).P,
      p = e.p;
    P.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) P.lineTo(p[i], p[i + 1]);
  }
  const MINW = [2.6, 2.1, 1.7, 1.05, 0.8, 1.3, 3];
  for (const pass of [0, 1])
    for (const c of [4, 3, 5, 2, 1, 0, 6])
      for (const t of ['o', 't']) {
        const q = G[c + t];
        if (!q || (!pass && !fine && c > 2 && c < 6)) continue;
        const w = Math.max(q.w * 2 * (fine ? 0.92 : 0.86), MINW[c] * px);
        g.strokeStyle = pass ? COLR.r[c] : COLR.edge;
        g.lineWidth = pass ? w : w + Math.max(1.6, 1.4 * px);
        g.stroke(q.P);
      }
  /* one-way streets carry small arrows */ if (k >= 0.62) {
    const P = new PathC(),
      o = {},
      gap = Math.max(46, 74 * px);
    for (const e of ids) {
      if (e.two || e.len < Math.min(26, gap * 0.5)) continue;
      const n = Math.max(1, Math.round(e.len / gap));
      for (let i = 0; i < n; i++) {
        edgeAt(e, ((i + 0.5) / n) * e.len, o);
        if (o.x < x0 - 6 || o.x > x1 + 6 || o.z < z0 - 6 || o.z > z1 + 6) continue;
        const r = Math.min(2.7, e.hw * 0.55),
          a = o.dx * r,
          b = o.dz * r;
        P.moveTo(o.x - a * 0.7 - b, o.z - b * 0.7 + a);
        P.lineTo(o.x + a * 0.75, o.z + b * 0.75);
        P.lineTo(o.x - a * 0.7 + b, o.z - b * 0.7 - a);
      }
    }
    g.strokeStyle = COLR.one;
    g.lineWidth = Math.max(1.15, 1.3 * px);
    g.stroke(P);
  }
}
function buildMapCanvas() {
  const c = cv(Math.ceil(LM.w * MS), Math.ceil(LM.h * MS)),
    g = c.getContext('2d');
  g.setTransform(MS, 0, 0, MS, -LM.x0 * MS, -LM.z0 * MS);
  paintMap(g, LM.x0, LM.z0, LM.x0 + LM.w, LM.z0 + LM.h, MS);
  mapBase = c;
  UI.paintTurf();
}
/* sharp squares of street map, painted when first needed, a couple a frame at most, the longest unused thrown away */
const TILE = {
  L: [
    [640, 0.8],
    [320, 1.6],
  ],
  m: new Map(),
  use: 0,
  left: 0,
  max: 44,
};
function mapTile(l, i, j) {
  const k = l + ':' + i + ':' + j;
  let t = TILE.m.get(k);
  if (t) {
    t.u = ++TILE.use;
    return t.c;
  }
  if (TILE.left <= 0) return null;
  TILE.left--;
  const [m, r] = TILE.L[l],
    n = Math.round(m * r);
  let c = null;
  if (TILE.m.size >= TILE.max) {
    let b = null;
    for (const q of TILE.m) if (!b || q[1].u < b[1].u) b = q;
    TILE.m.delete(b[0]);
    c = b[1].c;
  }
  if (!c || c.width !== n) c = cv(n, n);
  const g = c.getContext('2d');
  g.setTransform(r, 0, 0, r, -i * m * r, -j * m * r);
  paintMap(g, i * m, j * m, (i + 1) * m, (j + 1) * m, r);
  TILE.m.set(k, { c, u: ++TILE.use });
  return c;
}
/* streets under a window of the world, in metres; the caller's scale is k dots a metre */
function drawStreets(g, x0, z0, x1, z1, k) {
  const l = k < 0.5 ? -1 : k < 1.05 ? 0 : 1;
  g.imageSmoothingEnabled = true;
  if (l < 0) {
    g.drawImage(mapBase, LM.x0, LM.z0, mapBase.width / MS, mapBase.height / MS);
    return;
  }
  const m = TILE.L[l][0],
    T = [];
  let miss = false;
  for (let i = Math.floor(x0 / m); i <= Math.floor(x1 / m); i++)
    for (let j = Math.floor(z0 / m); j <= Math.floor(z1 / m); j++) {
      if ((i + 1) * m < LM.x0 || i * m > LM.x0 + LM.w || (j + 1) * m < LM.z0 || j * m > LM.z0 + LM.h) continue;
      const c = mapTile(l, i, j);
      if (c) T.push([c, i, j]);
      else miss = true;
    }
  if (miss) g.drawImage(mapBase, LM.x0, LM.z0, mapBase.width / MS, mapBase.height / MS);
  /* a hair of overlap hides the seams */ const s = 0.35 / k;
  for (const [c, i, j] of T) g.drawImage(c, i * m - s, j * m - s, m + s * 2, m + s * 2);
  return miss;
}

/* ---------- signs: a small picture on a plate. The plate's shape tells the family, so colour is never the only clue ---------- */
const PICT = {
  story: 'M12 3l2.700 5.800 6.300.8-4.700 4.300 1.300 6.300L12 17l-5.600 3.200 1.300-6.300L3 9.600l6.300-.8z',
  work: 'M7 3.500h10v2.200h-3.300c.6.6 1 1.300 1.200 2.100H17V10h-2.100c-.5 2-2.200 3.300-4.600 3.400L16 20h-3.200l-5.600-6.700v-2h2.700c1.400 0 2.400-.4 2.900-1.300H7V7.800h5.800c-.5-.9-1.500-1.500-3-1.500H7z',
  crew: 'M5.500 3h2.200v18H5.500zM8.500 4H19l-3 4.200 3 4.300H8.500z',
  race: 'M5 3h2v18H5zM8 4h3.700v3.500H8zM15.400 4H19v3.500h-3.600zM11.700 7.500h3.700V11h-3.700zM8 11h3.700v3.500H8zM15.400 11H19v3.500h-3.600z',
  tea: 'M6 8h12l-1.600 12.500H7.600zM8.300 2.500h1.600c.9 1.400-.6 2.300 0 4H8.300c-.6-1.700.8-2.600 0-4zM13 2.500h1.600c.9 1.400-.6 2.300 0 4H13c-.6-1.700.8-2.600 0-4z',
  food: 'M6 3h1.500v6h1.300V3h1.500v6h1.300V3h1.500v7.300a3.400 3.400 0 01-2.700 3.300V21H8.700v-7.400A3.400 3.400 0 016 10.300zM15.300 3c2.300 0 3.700 3 3.700 6.200 0 2.700-.9 4.400-2 4.900V21h-1.700z',
  wear: 'M8.700 3.500L3.200 6.700 5 11l2.200-1v10.500h9.600V10L19 11l1.800-4.300-5.500-3.200c-1 1.700-5.600 1.700-6.600 0z',
  med: 'M9.700 4h4.600v5.700H20v4.600h-5.700V20H9.700v-5.700H4V9.700h5.700z',
  shop: 'M8 8c0-6 8-6 8 0h3l1 12.500H4L5 8zM9.700 8h4.600c0-3.500-4.600-3.500-4.600 0z',
  garage:
    'M20.500 6.700a5.200 5.200 0 01-6.900 6l-6.300 6.500a2.300 2.300 0 01-3.300-3.300l6.500-6.300a5.200 5.200 0 016-6.900l-2.900 3 .5 2.900 2.900.5z',
  rail: 'M7 3h10a2.500 2.500 0 012.500 2.500V15a2.500 2.500 0 01-2.300 2.500L19 21h-2.500l-1.400-2.500H8.900L7.500 21H5l1.800-3.500A2.500 2.500 0 014.500 15V5.500A2.500 2.500 0 017 3zM7 6v5h10V6zM8.300 12.800a1.400 1.400 0 100 2.800 1.400 1.400 0 000-2.800zM15.700 12.800a1.400 1.400 0 100 2.800 1.400 1.400 0 000-2.800z',
  bus: 'M6 3h12a2 2 0 012 2v13h-1.500v2.500h-3V18h-7v2.500h-3V18H4V5a2 2 0 012-2zM6 5.500V12h12V5.500zM7.300 13.800a1.300 1.300 0 100 2.600 1.300 1.300 0 000-2.600zM16.700 13.800a1.300 1.300 0 100 2.600 1.300 1.300 0 000-2.600z',
  air: 'M6 4h3.200v6.300h5.600V4H18v16h-3.200v-6.500H9.200V20H6z',
  sea: 'M12 2.500a2.700 2.700 0 011.200 5.100V9.500H16v2.200h-2.800v6.600c2.300-.4 4-2 4.300-4.600l-1.400.9V11.500l2.700-2 2.200 2.600v2.700l-1.200-.8C19.200 18.400 16 21 12 21s-7.200-2.600-7.800-7l-1.200.8v-2.700l2.200-2.600 2.700 2v3.100l-1.400-.9c.3 2.600 2 4.200 4.300 4.600v-6.600H8V9.500h2.800V7.600A2.700 2.700 0 0112 2.500z',
  see: 'M3 20.500V9.500h3V6h2V4h8v2h2v3.500h3v11h-5V16a4 4 0 00-8 0v4.500z',
  find: 'M8 6c0-4.500 8-4.500 8 0h1v3H7V6zM9.700 6h4.600c0-2-4.600-2-4.600 0zM6.500 10h11v3.200h-11zM6.500 14.200h11v3h-11zM6.500 18.200h11V21h-11z',
  law: 'M12 2.500l7.500 2.800v6c0 4.900-3.200 8.300-7.500 10-4.300-1.700-7.500-5.100-7.500-10v-6zM10.800 7v3.300H7.500v2.400h3.300V16h2.400v-3.300h3.300v-2.400h-3.300V7z',
  car: 'M4 15.500l1.500-5L8 6h8l2.500 4.500 1.500 5V19h-3v-1.500H7V19H4zM7.600 10.500h8.800L15 8H9z',
  mark: 'M12 2.500a7 7 0 017 7c0 5-7 12-7 12s-7-7-7-12a7 7 0 017-7zM12 6.800a2.700 2.700 0 100 5.400 2.700 2.700 0 000-5.400z',
  stop: 'M10.300 3h3.400l-.6 11h-2.200zM12 16a2.100 2.100 0 110 4.200A2.100 2.100 0 0112 16z',
  home: 'M12 3l9 8h-2.500v9.500h-4.800V14.500h-3.400v6H5.500V11H3z',
};
/* family: d = diamond, o = disc, s = square with round corners, h = six sides. n: English, Hindi, Marathi */
const KINDS = {
  story: { c: '#ffb62e', p: 'd', n: ['Story', 'कहानी', 'कथा'] },
  work: { c: '#4fe08a', p: 'o', n: ['Fares and work', 'सवारी और काम', 'भाडी आणि कामं'] },
  race: { c: '#e98bff', p: 'o', n: ['Races', 'रेस', 'शर्यती'] },
  crew: { c: '#ff9a4d', p: 'o', n: ['Crew corners', 'टोलियों के अड्डे', 'टोळ्यांचे अड्डे'] },
  tea: { c: '#f2a65a', p: 's', n: ['Tea stalls: rest and save', 'चाय की टपरी: आराम और सेव', 'चहाची टपरी: विसावा आणि जतन'] },
  food: { c: '#ff937a', p: 's', n: ['Food and drink', 'खाना-पीना', 'खाणं-पिणं'] },
  wear: { c: '#f0a0e0', p: 's', n: ['Clothes, shoes, barbers', 'कपड़े, जूते, नाई', 'कपडे, चपला, न्हावी'] },
  med: { c: '#ff7f86', p: 's', n: ['Chemists and doctors', 'दवा और डॉक्टर', 'औषधं आणि डॉक्टर'] },
  shop: { c: '#d6c194', p: 's', n: ['Other shops', 'बाकी दुकानें', 'बाकीची दुकानं'] },
  garage: { c: '#a9c0d6', p: 's', n: ['Garages', 'गैराज', 'गॅरेज'] },
  rail: { c: '#bda4ff', p: 'h', n: ['Railway stations', 'रेलवे स्टेशन', 'रेल्वे स्टेशन'] },
  bus: { c: '#ff6f5a', p: 'h', n: ['Bus stops', 'बस स्टॉप', 'बस थांबे'] },
  air: { c: '#8fdcff', p: 'h', n: ['Helipads', 'हेलिपैड', 'हेलिपॅड'] },
  sea: { c: '#58c6e6', p: 'h', n: ['Jetties and boats', 'जेटी और नावें', 'जेट्टी आणि बोटी'] },
  see: { c: '#ffe9b0', p: 's', n: ['Sights', 'देखने की जगहें', 'बघण्यासारखं'] },
  find: { c: '#ffcf40', p: 'd', n: ['Discoveries', 'खोज', 'शोध'] },
  law: { c: '#86a9ff', p: 's', n: ['Police and hospital', 'पुलिस और अस्पताल', 'पोलीस आणि रुग्णालय'] },
};
/* the same signs in colours that do not depend on telling green from red (Settings, Accessibility) */ const CBC = {
    '#4fe08a': '#5ab4ff',
    '#ff6f5a': '#ffab2e',
    '#ff937a': '#ffd9a0',
    '#ff7f86': '#ffffff',
    '#ff6a55': '#ff9d2e',
    '#63d683': '#5ab4ff',
    '#ff5a45': '#ffb04a',
    '#c22a14': '#c26a00',
    '#1fa6a0': '#56b4e9',
    '#8a5bd6': '#cc79a7',
    '#6bb03a': '#009e73',
    '#e0632a': '#d55e00',
    '#d23550': '#d8dde2',
    '#3f7de0': '#0072b2',
  },
  cc = c => (SET.cb && CBC[c]) || c;
/* the letters other files give their markers, and what they mean on a map */
const ICONK = {
    M: 'story',
    X: 'story',
    T: 'crew',
    '₹': 'work',
    J: 'work',
    R: 'race',
    V: 'work',
    H: 'air',
    B: 'sea',
    E: 'sea',
    '+': 'law',
    P: 'law',
    D: 'find',
  },
  ICONP = {
    P: 'law',
    M: 'story',
    X: 'stop',
    T: 'crew',
    '₹': 'work',
    J: 'work',
    R: 'race',
    V: 'car',
    H: 'air',
    B: 'sea',
    E: 'sea',
    '+': 'med',
    W: 'mark',
    D: 'find',
  };
const kindName = k => KINDS[k].n[{ en: 0, hi: 1, mr: 2 }[uiLang()]],
  PLATE = {
    d: 'M12 .6L23.400 12 12 23.400.6 12z',
    o: 'M12 .8a11.200 11.200 0 100 22.400A11.200 11.200 0 0012 .8z',
    s: 'M5 1.500h14A3.500 3.500 0 0122.500 5v14a3.500 3.500 0 01-3.500 3.500H5A3.500 3.500 0 011.500 19V5A3.500 3.500 0 015 1.500z',
    h: 'M6.300 1.500h11.400L23.400 12l-5.700 10.500H6.300L.6 12z',
  };
const pictSvg = (p, c, f, s = 24) =>
  `<svg viewBox="-1 -1 26 26" width="${s}" height="${s}" aria-hidden="true"><path d="${PLATE[f]}" fill="${c}" stroke="#0b0f1e" stroke-width="1.6"/><path d="${PICT[p]}" fill="#0b0f1e" fill-rule="evenodd" transform="translate(12 12) scale(${f === 'd' ? 0.56 : 0.7}) translate(-12 -12)"/></svg>`;
const _pc = {},
  pathOf = d => _pc[d] || (_pc[d] = typeof Path2D === 'undefined' ? {} : new Path2D(d));
/* s: size of the plate in dots. On the small map (UI.pale) every plate is pale, only the goal of the way is amber */
const PALE = '#ccd4e8';
const paleOf = c => (!UI.pale ? c : UI.goal ? COLR.way : PALE);
function drawSign(g, x, y, p, c, f, s) {
  c = paleOf(c);
  g.save();
  g.translate(x, y);
  const k = s / 24;
  g.scale(k, k);
  g.translate(-12, -12);
  g.fillStyle = c;
  g.strokeStyle = COLR.ink;
  g.lineWidth = 2.4;
  g.stroke(pathOf(PLATE[f]));
  g.fill(pathOf(PLATE[f]));
  g.translate(12, 12);
  const q = f === 'd' ? 0.56 : 0.7;
  g.scale(q, q);
  g.translate(-12, -12);
  g.fillStyle = COLR.ink;
  g.fill(pathOf(PICT[p] || PICT.mark), 'evenodd');
  g.restore();
}

/* ---------- the shape of the small map: a plain sheet with a thin line round it. OUTLN gives the outline of a sheet w x h, m inside its edge ---------- */
const ARCH = { w: 220, h: 152, foot: 10, kind: 'wide' };
const OUTLN = {
  wide: (w, h, m) => [
    [m, h - m],
    [m, m],
    [w - m, m],
    [w - m, h - m],
  ],
  round: (w, h, m) => {
    const r = w / 2 - m,
      P = [];
    for (let i = 0; i < 64; i++) P.push([w / 2 + Math.cos((i / 64) * TAU) * r, h / 2 + Math.sin((i / 64) * TAU) * r]);
    return P;
  },
};
OUTLN.square = OUTLN.wide;
function archShape(kind) {
  const A = ARCH,
    f = OUTLN[kind] || OUTLN.wide;
  A.kind = OUTLN[kind] ? kind : 'wide';
  [A.w, A.h] = { wide: [220, 152], square: [178, 178], round: [186, 186] }[A.kind];
  /* under the map there is room for two thin lines, health and breath */ const e = $('mini');
  if (e) {
    e.style.width = A.w + 'px';
    e.style.height = A.h + A.foot + 'px';
  }
  /* whatever stands above the small map asks how high it reaches */ document.documentElement.style.setProperty(
    '--map',
    A.h + A.foot + 14 + 'px',
  );
  A.clip = f(A.w, A.h, 0);
  A.out = f(A.w, A.h, 0.5);
  A.rim = f(A.w, A.h, 13);
}
archShape('wide');
/* where a line from (cx, cy) along (dx, dy) leaves the sheet */
function archExit(cx, cy, dx, dy) {
  const P = ARCH.rim;
  let b = 1e9;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const ax = P[j][0],
      ay = P[j][1],
      ex = P[i][0] - ax,
      ey = P[i][1] - ay,
      det = dx * ey - dy * ex;
    if (Math.abs(det) < 1e-6) continue;
    const t = ((ax - cx) * ey - (ay - cy) * ex) / det,
      u = ((ax - cx) * dy - (ay - cy) * dx) / det;
    /* a hair more at both ends: a line through a corner finds one of the two sides */ if (t > 0 && u >= -1e-6 && u <= 1.000001 && t < b)
      b = t;
  }
  return b;
}
const sheetPath = (g, P) => {
  g.beginPath();
  P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
  g.closePath();
};

/* ---------- places by kind. The fixed ones are collected once, shops as they become known, markers of other files as they come and go ---------- */
/* there are hundreds or thousands of these: they never cover the map. Off until you look for one, then only the nearest five, with name and distance */
const MANY = ['tea', 'food', 'wear', 'med', 'shop', 'bus'],
  POI = { fix: null, shops: [], nf: -1, off: new Set(MANY), t: 0, five: {}, at: null };
/* the nearest five of a kind; an open shop goes before a shut one of about the same distance */
function poiFive(k) {
  const F = POI.five;
  if (F[k]) return F[k];
  const L = [];
  for (const p of k === 'tea' || k === 'bus' ? POI.fix : POI.shops)
    if (p.k === k) L.push([hyp(p.x - PL.x, p.z - PL.z) * (p.shop && !bzOpen(p.shop) ? 1.6 : 1), p]);
  L.sort((a, b) => a[0] - b[0]);
  const O = [];
  for (const [, p] of L) {
    /* not five doors in one row */ if (O.length < 5 && !O.some(o => hyp(o.x - p.x, o.z - p.z) < 26)) O.push(p);
    if (O.length > 4) break;
  }
  return (F[k] = O);
}
const SIGHTL = [
  ['gateway', 'Gateway of India', 'गेटवे ऑफ इंडिया'],
  ['csmt', 'CSMT', 'छ. शि. म. टर्मिनस'],
  ['bmc', 'City Hall', 'महापालिका'],
  ['rajabai', 'Clock tower', 'राजाबाई टॉवर'],
  ['court', 'High Court', 'उच्च न्यायालय'],
  ['museum', 'Museum', 'वस्तुसंग्रहालय'],
  ['townhall', 'Town Hall', 'टाऊन हॉल'],
  ['crawford', 'Crawford Market', 'क्रॉफर्ड मार्केट'],
  ['taj', 'Palace hotel', 'राजवाडा हॉटेल'],
  ['wankhede', 'Cricket ground', 'क्रिकेट मैदान'],
  ['flora', 'Flora Fountain', 'हुतात्मा चौक'],
  ['sealink', 'Sea Link', 'सागरी सेतू'],
];
const RAILST = [
  [258, 150, 'Churchgate', 'चर्चगेट'],
  [1062, -470, 'CSMT', 'छ. शि. म. टर्मिनस'],
  [0, -900, 'Marine Lines', 'मरीन लाईन्स'],
  [-640, -1800, 'Charni Road', 'चर्नी रोड'],
  [1400, -2050, 'Masjid Bunder', 'मस्जिद बंदर'],
];
/* what a board sells, by the numbers of 03_signs.js or by the trade names of the planned shops */
const SHOPK = {
  food: [
    0,
    1,
    4,
    6,
    7,
    10,
    13,
    16,
    22,
    23,
    31,
    'veg',
    'tea',
    'vada',
    'irani',
    'sweets',
    'paan',
    'juice',
    'bakery',
    'malvani',
    'coffee',
    'fruit',
    'dairy',
    'lodge',
    'kirana',
    'dryfruit',
  ],
  med: [3, 27, 'medical', 'clinic', 'dental', 'optical'],
  wear: [5, 11, 12, 15, 17, 19, 26, 'tailor', 'saree', 'watch', 'shoes', 'bangles', 'salon', 'jewel', 'cloth', 'garments', 'bags'],
};
const shopKind = b => (SHOPK.food.includes(b) ? 'food' : SHOPK.med.includes(b) ? 'med' : SHOPK.wear.includes(b) ? 'wear' : 'shop');
function poiFixed() {
  const L = (POI.fix = []),
    add = (k, x, z, n, dv, o) => L.push(Object.assign({ k, x, z, n, dv }, o));
  for (const [id, n, d] of SIGHTL) {
    const p = LMK[id];
    if (p) add('see', p.x, p.z, n, d, { big: 1 });
  }
  for (const [x, z, n, d] of RAILST) {
    let b = 1e9,
      q = null;
    for (const r of MAP.rails)
      for (let i = 0; i < r.length; i += 2) {
        const e = hyp(r[i] - x, r[i + 1] - z);
        if (e < b) {
          b = e;
          q = [r[i], r[i + 1]];
        }
      }
    if (q && b < 420) add('rail', q[0], q[1], n, d, { big: 1 });
  }
  for (const t of TAPRIS) add('tea', t.x, t.z, 'Tea stall', 'चहाची टपरी');
  if (typeof GPLACE !== 'undefined' && typeof SPOTS === 'undefined')
    for (const p of GPLACE) add('garage', p.x, p.z, p.n || 'Garage', 'काकांचं गॅरेज', { big: 1 });
  add('law', 700, 1330, 'Police station', 'पोलीस ठाणे', { big: 1 });
  add('law', 1010, -700, 'Hospital', 'रुग्णालय', { big: 1, p: 'med' });
  if (typeof BUSN !== 'undefined' && BUSN.stops.length) for (const s of BUSN.stops) add('bus', s.x, s.z, 'Bus stop', 'बस थांबा');
  else {
    const P = MAP.props;
    for (let i = 0; i < P.n; i++) if (P.t[i] === 6) add('bus', P.x[i], P.z[i], 'Bus stop', 'बस थांबा');
  }
}
/* shops: the whole plan of the city when there is one, else every shop front built so far, which means everywhere you have been */
function poiShops() {
  const plan = typeof PLAN !== 'undefined' && PLAN.n > 0 && typeof TRADES !== 'undefined',
    n = plan ? PLAN.n : BZ.face.size;
  if (n === POI.nf) return;
  POI.nf = n;
  const L = (POI.shops = []);
  if (plan) {
    for (let i = 0; i < n; i++) {
      if (PLAN.fl[i] & 3) continue;
      const t = TRADES[PLAN.t[i]];
      L.push({ k: shopKind(t.k), x: PLAN.x[i], z: PLAN.z[i], plan: i });
    }
    return;
  }
  for (const f of BZ.face.values())
    for (let k = 0; k < f.n; k++) {
      const s = bzShop(f, k);
      if (s.painted) continue;
      const p = bzP(s, 0, 1.4);
      L.push({ k: shopKind(s.board), x: p[0], z: p[1], n: s.name, dv: s.dev, shop: s });
    }
}
/* places that 19p_places.js looks after: garages, work, races, ramps, finds, your own vehicles */ const spots_ = () =>
  typeof SPOTS === 'undefined' ? [] : SPOTS.filter(s => KINDS[s.k] && !(s.hide && s.hide()));
const poiName = p => {
  if (p.plan !== undefined && !p.n) {
    try {
      const q = bayName(bayOf(p.plan));
      /* boards shout in capitals, a map does not */ p.n = String(q.en || 'Shop')
        .toLowerCase()
        .replace(/(^|[\s.&(-])([a-z])/g, (m, a, b) => a + b.toUpperCase());
      p.dv = q.dv || '';
    } catch (e) {
      p.n = 'Shop';
    }
  }
  const t = uiLang() === 'en' ? p.n : p.dv || p.n;
  return p.shop && !bzOpen(p.shop) ? t + (uiLang() === 'en' ? ' (closed now)' : ' (बंद)') : t;
};

/* ---------- guidance, the small map and the big one ---------- */
/* files that come before this one (the police) may already have hung their own drawing on the maps: it is kept and called at the right place */
const BEFORE_ = { blips: UI.blips, drawMini: UI.drawMini, drawMap: UI.drawMap };
Object.assign(UI, {
  gT: 0,
  offT: 0,
  backT: 0,
  step: null,
  cur: null,
  mapT: 0,
  mapDirty: true,
  mapKind: 0,
  setRoute(m, quiet) {
    const was = this.routeFor;
    this.routeFor = m || null;
    if (!m) {
      this.route = null;
      this.step = null;
      this.gT = 0;
      return;
    }
    if (m === was && this.route && quiet) return;
    this.reroute();
  },
  reroute() {
    const m = this.routeFor;
    if (!m) return;
    const v = PL.on,
      sky = v && v.S && v.S.craft;
    this.rT = 1.2;
    this.offT = this.backT = 0;
    this.gT = 0;
    let R = null;
    if (!sky) R = WAY.find(PL.x, PL.z, m.x, m.z, { foot: !v, yaw: v ? v.yaw : undefined, v: v ? Math.abs(v.v) : 0 });
    if (!R) {
      const l = hyp(m.x - PL.x, m.z - PL.z);
      R = {
        pts: [PL.x, PL.z, m.x, m.z],
        cum: [0, l],
        len: l,
        t: l / (v ? 25 : WAY.ON_FOOT),
        steps: [],
        to: [m.x, m.z],
        legs: [],
        foot: !v,
        sky: true,
      };
    } else {
      const s = R.steps[R.steps.length - 1],
        n = R.pts.length,
        dx = R.pts[n - 2] - R.pts[n - 4],
        dz = R.pts[n - 1] - R.pts[n - 3],
        ex = m.x - R.pts[n - 2],
        ez = m.z - R.pts[n - 1],
        c = ex * dz - ez * dx;
      s.side = Math.abs(c) / (hyp(dx, dz) || 1) > 3 ? (c > 0 ? 'L' : 'R') : '';
    }
    WAY.follow(R, PL.x, PL.z);
    R.off0 = R.off;
    R.car = v;
    this.route = R;
    this.mapDirty = true;
  },
  /* ten times a second: where on the line, is it still the right line, what comes next */
  guide(dt) {
    if ((this.gT -= dt) > 0) return;
    const lap = 0.1 - Math.min(0, this.gT);
    this.gT = 0.1;
    const m = this.routeFor,
      T = this.el.turn,
      W = this.el.gate;
    let R = this.route;
    if (!m || (!R && !m)) {
      if (this.step !== false) {
        this.step = false;
        T.classList.remove('on');
        W.classList.remove('on');
      }
      return;
    }
    this.rT = (this.rT || 0) - lap;
    if (!R) {
      this.reroute();
      return;
    }
    const v = PL.on;
    if (R.car !== v && this.rT < 1) {
      this.reroute();
      return;
    }
    if (hyp(m.x - R.to[0], m.z - R.to[1]) > (R.sky ? 1 : 24) && this.rT < 0) {
      if (R.sky) {
        R.pts[2] = R.to[0] = m.x;
        R.pts[3] = R.to[1] = m.z;
      } else {
        this.reroute();
        return;
      }
    }
    if (R.sky) {
      R.pts[0] = PL.x;
      R.pts[1] = PL.z;
      R.len = R.cum[1] = hyp(m.x - PL.x, m.z - PL.z);
      R.at = 0;
      if (!(v && v.S && v.S.craft) && this.rT < -2.5) {
        this.reroute();
        return;
      }
    } else {
      WAY.follow(R, PL.x, PL.z);
      const lim = Math.max(R.foot ? 18 : 24, R.off0 + 14);
      this.offT = R.off > lim ? this.offT + lap : 0;
      const back = v && Math.abs(v.v) > 3.5 && R.off < 14 && (v.vx * R.dx + v.vz * R.dz) / (hyp(v.vx, v.vz) || 1) < -0.6;
      this.backT = back ? this.backT + lap : 0;
      if ((this.offT > 0.8 || R.off > lim * 2.6 || this.backT > 1.7) && this.rT < 0) {
        this.reroute();
        this.lost = 1.4;
        return;
      }
    }
    /* your own mark goes away when you get there */ if (this.way && m === this.way) {
      const d = hyp(m.x - PL.x, m.z - PL.z);
      if (v ? (d < 13 && Math.abs(v.v) < 9) || d < 6 : d < Math.max(3.4, (m.r || 0) + 0.8)) {
        this.arrive();
        return;
      }
    }
    const at = R.at || 0;
    let s = null;
    for (const q of R.steps)
      if (q.end + 3 > at) {
        s = q;
        break;
      }
    this.paintTurn(R, s, at);
  },
  arrive() {
    const w = this.way;
    this.dropWay();
    if (w && w.label && w.label !== 'Waypoint') this.toast(w.label);
    SND.jingle('blip');
  },
  dropWay() {
    const w = this.way,
      b = this.backTo;
    this.way = null;
    this.backTo = null;
    if (w) unmark(w);
    this.mapDirty = true;
    const next = b && MARK.list.includes(b) ? b : GAME.active ? null : (STORY[GAME.mission] || {}).mk || null;
    this.setRoute(next);
  },
  /* on foot: which way the line goes from where he stands, seen through the camera. '' = ahead of him, L, R, or U = behind him.
     Who gets on along the line needs no word, wherever he looks. d = how far the next corner is: the line is looked at up to there, not round it */
  heading(R, at, d) {
    const p = R.pts,
      c = R.cum;
    let w = this.hw,
      a = '';
    const first = !w || w.R !== R;
    if (first) {
      this.hd = '';
      w = this.hw = { R, at, v: w ? w.v : 0, a: '', n: 0 };
    }
    /* metres a second along the line, a little smoothed */ w.v += (clamp((at - w.at) / 0.1, -5, 5) - w.v) * 0.2;
    w.at = at;
    if (d >= 4 && w.v < 0.5) {
      const to = at + clamp(d - 1, 3, 14);
      let i = (R.k || 0) + 1;
      while (i < c.length - 1 && c[i] < to) i++;
      const t = sat((to - c[i - 1]) / (c[i] - c[i - 1] || 1)),
        x = p[i * 2 - 2] + (p[i * 2] - p[i * 2 - 2]) * t - PL.x,
        z = p[i * 2 - 1] + (p[i * 2 + 1] - p[i * 2 - 1]) * t - PL.z,
        q = wrapA(Math.atan2(x, z) - CAM.yaw),
        far = Math.abs(q),
        was = this.hd;
      if (hyp(x, z) > 1.5 && far > (was ? 0.6 : 0.95)) a = far > (was === 'U' ? 2.1 : 2.45) ? 'U' : q > 0 ? 'L' : 'R';
    }
    /* a new answer has to hold for half a second before it is given; ten looks a second */
    w.n = a === w.a ? w.n + 1 : 0;
    w.a = a;
    if (first || !a || w.n > 4) this.hd = a;
    return this.hd;
  },
  /* the street the way runs along from here, or the next one with a name */
  street(R, at) {
    let a = 0;
    for (const l of R.legs) {
      a += l.s1 - l.s0;
      const n = MAP.edges[l.q >> 1].name;
      if (a > at + 4 && n) return n;
      if (a > at + 160) break;
    }
    return 0;
  },
  /* the plate beside the small map: far off it only shows an arrow and a distance, near the turn it speaks, at the turn it is loud */
  paintTurn(R, s, at) {
    const T = this.el.turn,
      W = this.el.gate,
      L = SAYWAY[uiLang()],
      mode = SET.guide === undefined ? 2 : SET.guide;
    this.step = s;
    const lost = this.lost > 0;
    if (lost) this.lost -= 0.1;
    const d = R.sky ? R.len : s ? Math.max(0, s.at - at) : 0,
      left = R.sky ? R.len : Math.max(0, R.len - at),
      secs = R.sky ? (R.t * left) / Math.max(1, R.len) : WAY.left(R),
      sp = PL.on ? Math.abs(PL.on.v) : PL.sp,
      nearD = PL.on ? Math.max(110, sp * 9) : 42,
      nowD = PL.on ? Math.max(34, sp * 2.6) : 13;
    let st = R.sky ? 'far' : d < nowD ? 'now' : d < nearD ? 'near' : 'far';
    const show = mode > 0 && left > (PL.on ? 16 : 5) && !(R.off > 60 && R.foot);
    /* what to say. The place itself only when it is close; on foot first of all which way to go, when he looks elsewhere */
    const goal = s && s.k === 'A',
      close = goal && d < (R.foot ? 60 : 150),
      hd = R.foot && !R.sky ? this.heading(R, at, goal ? 99 : d) : '',
      n = R.foot && !R.sky ? this.street(R, at) : 0;
    let k = s ? s.k : 'S',
      txt = s ? wayText(s) : L.go,
      dist = d;
    if (R.sky) {
      k = 'S';
      txt = L.air;
    } else if (close && R.foot) {
      if (hd === 'U') k = 'U';
      txt = hd === 'U' ? L.U[0] : L['A' + hd];
    } else if (hd) {
      st = 'far';
      dist = left;
      k = hd;
      txt = n ? L[k][MAP.names[n] === this.ls ? 3 : 2].replace('%', roadName(n)) : L[k][0];
    } else if ((goal && !close) || (st === 'far' && d > 420)) {
      k = 'S';
      txt = !R.foot ? L.go : n ? L.on.replace('%', roadName(n)) : '';
    }
    const key = show + k + st + txt + wayDist(dist) + Math.round(secs / 60) + wayDist(left) + mode + lost;
    if (key === this.tk) return;
    this.tk = key;
    T.classList.toggle('on', show && mode > 1);
    T.className = (show && mode > 1 ? 'on ' : '') + st + (lost ? ' lost' : '');
    const mins = L.min.replace('%', Math.max(1, Math.round(secs / 60))),
      /* the same distance is not said twice */ foot =
        st !== 'now' && wayDist(dist) === wayDist(left) ? mins : `${wayDist(left)}  ·  ${mins}`;
    if (show && mode > 1)
      ((T.innerHTML = `<i>${turnSvg(k, st === 'far' ? 26 : 36)}</i><div><b>${st === 'now' ? L.now : wayDist(dist)}</b><span></span><small></small></div>`),
        (T.querySelector('span').textContent = txt),
        (T.querySelector('small').textContent = foot));
    const big = show && mode > 2 && st !== 'far' && s && s.k !== 'A';
    W.classList.toggle('on', !!big);
    document.body.classList.toggle('gate', !!big);
    if (big) {
      W.innerHTML = `<i>${turnSvg(k, 58)}</i><div><span></span><b>${st === 'now' ? L.now : wayDist(d)}</b></div>${this.lanes(R, s)}`;
      W.querySelector('span').textContent = txt;
      W.classList.toggle('now', st === 'now');
    }
  },
  /* which lane to be in for the turn, when the street has more than one */
  lanes(R, s) {
    let a = 0,
      e = null;
    for (const l of R.legs) {
      a += l.s1 - l.s0;
      e = MAP.edges[l.q >> 1];
      if (a >= s.at - 6) break;
    }
    const n = e ? nLanes(e) : 1;
    if (n < 2 || R.foot) return '';
    const left = s.net > 0,
      want = i => (Math.abs(s.net) < 0.3 ? true : left ? i === 0 : i === n - 1);
    return `<div class="ln">${Array.from({ length: n }, (_, i) => `<u class="${want(i) ? 'ok' : ''}">${turnSvg(want(i) ? s.k : 'S', 20)}</u>`).join('')}</div>`;
  },
  paintTurf() {
    const s = 4,
      W = Math.ceil((LM.w * MS) / s),
      H = Math.ceil((LM.h * MS) / s),
      c = cv(W, H),
      g = c.getContext('2d'),
      d = g.createImageData(W, H),
      P = TURF.map(t => {
        const q = new C3(crewColor(t));
        return [q.r, q.g, q.b].map(v => Math.pow(v, 1 / 2.2) * 255);
      });
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        const x = LM.x0 + ((i + 0.5) * s) / MS,
          z = LM.z0 + ((j + 0.5) * s) / MS;
        if (!LAND(x, z)) continue;
        const t = turfAt(x, z);
        if (!t) continue;
        const k = (j * W + i) * 4,
          a = P[t.i];
        d.data[k] = a[0];
        d.data[k + 1] = a[1];
        d.data[k + 2] = a[2];
        d.data[k + 3] = t.own ? 38 : 24;
      }
    g.putImageData(d, 0, 0);
    mapTurf = c;
    this.mapDirty = true;
  },
  blips(fn) {
    for (const m of MARK.list)
      if (!m.hide)
        fn(
          m.x,
          m.z,
          m.icon,
          m.turf
            ? crewColor(m.turf)
            : m.icon === '₹'
              ? cc('#4fe08a')
              : m.icon === 'R'
                ? '#e98bff'
                : m.icon === 'X'
                  ? cc('#ff6a55')
                  : m.icon === 'W'
                    ? '#7fd3ff'
                    : ICONK[m.icon]
                      ? KINDS[ICONK[m.icon]].c
                      : '#ffd23c',
          m,
        );
    for (const v of WANTED.units) fn(v.x, v.z, 'pol', (GU.uTime.value * 3) % 1 < 0.5 ? '#ff3b2a' : '#4a86ff');
    for (const p of PEDS)
      if (p.foe && p.st !== 'down') fn(p.x, p.z, 'dot', p.mad ? '#ff3b2a' : crewColor(p.turf));
      else if (p.friend && p.st !== 'down') fn(p.x, p.z, 'dot', '#ffd23c');
    if (BEFORE_.blips !== none_) BEFORE_.blips.call(this, fn);
    if (GAME.taxi && GAME.taxi !== PL.on && VEHS.includes(GAME.taxi)) fn(GAME.taxi.x, GAME.taxi.z, 'cab', '#ffd23c');
  },
  /* k is a letter from a marker, or dot, pol, cab. Foes are drawn with a point, friends round, so the two are told apart without colour */
  icon(g, x, y, k, c, s) {
    if (k === 'dot') {
      if (c === '#ff5a3c' || c === '#ffc233' || c === '#4a86ff') {
        /* an officer */ g.fillStyle = '#fff';
        g.fillRect(x - 4.4 * s, y - 4.4 * s, 8.8 * s, 8.8 * s);
        g.fillStyle = c;
        g.fillRect(x - 3.2 * s, y - 3.2 * s, 6.4 * s, 6.4 * s);
        return;
      }
      const ro = c === '#ffd23c' || c === '#7fd3ff' || c === '#fff';
      if (this.pale) c = ro ? '#fff' : cc('#ff6a55');
      g.fillStyle = COLR.ink;
      g.beginPath();
      if (ro) g.arc(x, y, 4.6 * s, 0, TAU);
      else {
        g.moveTo(x, y - 6 * s);
        g.lineTo(x + 5.6 * s, y + 4.6 * s);
        g.lineTo(x - 5.6 * s, y + 4.6 * s);
        g.closePath();
      }
      g.fill();
      g.fillStyle = c;
      g.beginPath();
      if (ro) g.arc(x, y, 3.3 * s, 0, TAU);
      else {
        g.moveTo(x, y - 3.7 * s);
        g.lineTo(x + 3.5 * s, y + 3.2 * s);
        g.lineTo(x - 3.5 * s, y + 3.2 * s);
        g.closePath();
      }
      g.fill();
      return;
    }
    if (k === 'pol') {
      g.fillStyle = '#fff';
      g.beginPath();
      g.rect(x - 6.4 * s, y - 6.4 * s, 12.8 * s, 12.8 * s);
      g.fill();
      g.fillStyle = c;
      g.fillRect(x - 4.8 * s, y - 4.8 * s, 9.6 * s, 9.6 * s);
      return;
    }
    if (k === 'cab') {
      drawSign(g, x, y, 'car', c, 'o', 19 * s);
      return;
    }
    if (k === 'W') {
      g.save();
      g.translate(x, y - 7 * s);
      g.scale(s * 1.05, s * 1.05);
      g.translate(-12, -12);
      g.lineWidth = 3;
      g.strokeStyle = COLR.ink;
      g.stroke(pathOf(PICT.mark));
      g.fillStyle = paleOf(c);
      g.fill(pathOf(PICT.mark), 'evenodd');
      g.restore();
      return;
    }
    if (KINDS[k]) {
      drawSign(g, x, y, PICT[k] ? k : 'mark', KINDS[k].c, KINDS[k].p, 21 * s);
      return;
    }
    const p = ICONP[k];
    if (p) {
      drawSign(g, x, y, p, c, k === 'X' ? 'd' : (KINDS[ICONK[k]] || KINDS.story).p, 21 * s);
      return;
    }
    g.fillStyle = COLR.ink;
    g.beginPath();
    g.arc(x, y, 9.4 * s, 0, TAU);
    g.fill();
    g.fillStyle = paleOf(c);
    g.beginPath();
    g.arc(x, y, 7.8 * s, 0, TAU);
    g.fill();
    g.fillStyle = COLR.ink;
    g.font = `700 ${12.5 * s}px "Barlow Condensed","Baloo 2",sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(k, x, y + 0.8 * s);
  },
  /* the line to follow, from where you are to the end; the part up to the next turn is the bright one */
  routeLine(g, w, ahead) {
    const R = this.route;
    if (!R || !R.pts) return;
    const p = R.pts,
      c = R.cum,
      n = c.length,
      k0 = R.k || 0,
      s = this.step,
      stop = s && ahead ? s.at : 1e9;
    let sx, sz;
    if (R.off > 40) {
      sx = p[k0 * 2];
      sz = p[k0 * 2 + 1];
    } else {
      const f = R.f || 0;
      sx = p[k0 * 2] + (p[k0 * 2 + 2] - p[k0 * 2]) * f;
      sz = p[k0 * 2 + 1] + (p[k0 * 2 + 3] - p[k0 * 2 + 1]) * f;
    }
    const run = (a, b) => {
      g.beginPath();
      let on = false;
      if (a <= (R.at || 0)) {
        g.moveTo(sx, sz);
        on = true;
      }
      for (let i = k0 + 1; i < n; i++) {
        if (c[i] < a) continue;
        if (!on) {
          g.moveTo(p[i * 2], p[i * 2 + 1]);
          on = true;
        } else g.lineTo(p[i * 2], p[i * 2 + 1]);
        if (c[i] > b) break;
      }
      g.stroke();
    };
    g.lineJoin = g.lineCap = 'round';
    g.strokeStyle = 'rgba(9,11,24,.7)';
    g.lineWidth = w * 1.85;
    run(0, 1e9);
    g.strokeStyle = COLR.way;
    g.lineWidth = w;
    if (stop < 1e8) {
      g.globalAlpha = 0.55;
      run(stop, 1e9);
      g.globalAlpha = 1;
      run(0, stop);
    } else run(0, 1e9);
  },
  drawMini() {
    const A = ARCH,
      c = this.el.mini,
      D = Math.min(4, (devicePixelRatio || 1) * uiScale),
      W = A.w,
      H = A.h,
      F = H + A.foot;
    if (c.width !== Math.round(W * D) || c.height !== Math.round(F * D)) {
      c.width = Math.round(W * D);
      c.height = Math.round(F * D);
    }
    const g = this.mc,
      R = this.route,
      v = PL.on;
    g.setTransform(D, 0, 0, D, 0, 0);
    g.clearRect(0, 0, W, F);
    g.save();
    sheetPath(g, A.clip);
    g.clip();
    g.fillStyle = COLR.sea;
    g.fillRect(0, 0, W, H);
    /* the faster you go the more you see; on foot it comes close enough to tell the houses apart */ const sp = v ? Math.abs(v.v) : 0;
    let want = v ? lerp(0.66, 0.34, sat(sp / 25)) : 0.84;
    const s = this.step;
    if (v && s && s.at !== undefined && R && s.at - (R.at || 0) < 90 && sp < 16) want = Math.max(want, 0.62);
    want *= SET.mzoom || 1;
    this.zm = damp(this.zm || want, want, 2, 0.03);
    this.oy = damp(this.oy ?? 0, v ? H * 0.2 : H * 0.07, 3, 0.03);
    const z = this.zm,
      turn = SET.north ? PI : CAM.yaw,
      cx = W / 2,
      cy = H / 2 + this.oy;
    TILE.left = 1;
    g.translate(cx, cy);
    g.rotate(turn + PI);
    g.scale(z, z);
    g.translate(-PL.x, -PL.z);
    const r = hyp(W / 2, H / 2 + this.oy) / z;
    drawStreets(g, PL.x - r, PL.z - r, PL.x + r, PL.z + r, Math.max(0.51, z * D));
    this.routeLine(g, 4.2 / z, true);
    if (s && s.x !== undefined && R) {
      /* an arrow lies where you turn */ const q = R.legs,
        i = R.steps.indexOf(s);
      g.save();
      let a = 0,
        l = null;
      for (const e of q) {
        a += e.s1 - e.s0;
        l = e;
        if (a > s.end + 9) break;
      }
      if (l && i >= 0) {
        const h = WAY.hin[l.q];
        g.translate(s.x, s.z);
        g.rotate(-h);
        const k = 1 / z;
        g.fillStyle = COLR.way;
        g.strokeStyle = COLR.ink;
        g.lineWidth = 2 * k;
        g.beginPath();
        g.moveTo(0, 12 * k);
        g.lineTo(6.5 * k, 2 * k);
        g.lineTo(-6.5 * k, 2 * k);
        g.closePath();
        g.stroke();
        g.fill();
      }
      g.restore();
    }
    g.restore();
    /* signs stay upright and wait at the edge */ const co = Math.cos(turn + PI),
      si = Math.sin(turn + PI),
      put = (x, zz, far, fn) => {
        const dx = (x - PL.x) * z,
          dz = (zz - PL.z) * z;
        let u = dx * co - dz * si,
          w = dx * si + dz * co;
        const d = hyp(u, w),
          e = d > 26 ? archExit(cx, cy, u / d, w / d) : 1e9;
        if (d > e) {
          if (!far) return;
          u *= e / d;
          w *= e / d;
        }
        fn(cx + u, cy + w);
      };
    if ((this.pT = (this.pT || 0) - 1) < 0) {
      this.pT = 22;
      if (!POI.fix) poiFixed();
      const N = (POI.near = []);
      for (const k of ['tea', 'garage', 'rail', 'law']) {
        if (POI.off.has(k) && k !== 'tea') continue;
        const L = POI.fix
          .filter(p => p.k === k)
          .map(p => [hyp(p.x - PL.x, p.z - PL.z), p])
          .filter(q => q[0] < 260)
          .sort((a, b) => a[0] - b[0]);
        N.push(...L.slice(0, 1).map(q => q[1]));
      }
      /* and the five of whatever you look for on the big map */ {
        const q = POI.at;
        if (!q || hyp(q[0] - PL.x, q[1] - PL.z) > 60) {
          POI.at = [PL.x, PL.z];
          POI.five = {};
        }
        for (const k of MANY)
          if (!POI.off.has(k)) {
            poiShops();
            for (const p of poiFive(k)) if (!N.includes(p) && hyp(p.x - PL.x, p.z - PL.z) < 420) N.push(p);
          }
      }
    }
    /* all signs are pale here: only the goal of the way is amber, and who is after him is red */ this.pale = true;
    for (const p of POI.near || []) put(p.x, p.z, false, (x, y) => drawSign(g, x, y, p.p || p.k, PALE, KINDS[p.k].p, 13));
    this.blips((x, zz, k, col, m) => {
      const spot = !!KINDS[k];
      if (spot && POI.off.has(k)) return;
      const big = m && (m === this.routeFor || m === this.way);
      if (m && m.icon === 'R' && m.label !== 'Checkpoint' && !big && hyp(x - PL.x, zz - PL.z) > 400) return;
      if (m && (m.icon === 'H' || m.icon === 'B' || m.turf) && !big && hyp(x - PL.x, zz - PL.z) * z > 130) return;
      put(x, zz, !(spot || k === 'dot' || (k === 'cab' && hyp(x - PL.x, zz - PL.z) > 900)), (X, Y) => {
        this.goal = big;
        this.icon(g, X, Y, k, col, big ? 0.9 : spot ? 0.64 : 0.74);
      });
    });
    this.pale = this.goal = false;
    /* the police draw what they can see for a round map that turned with the camera: their pen is moved to where this one has its middle */ if (
      BEFORE_.drawMini !== none_
    ) {
      const S = c.clientWidth || W;
      g.save();
      sheetPath(g, A.clip);
      g.clip();
      g.translate(cx, cy);
      g.rotate(turn - CAM.yaw);
      g.translate(-S / 2, -(S / 2 + (v ? (S / 2 - 9) * 0.28 : 0)));
      try {
        BEFORE_.drawMini.call(this);
      } finally {
        g.restore();
      }
    }
    /* you */ g.fillStyle = 'rgba(255,255,255,.16)';
    g.beginPath();
    g.arc(cx, cy, 12.5, 0, TAU);
    g.fill();
    g.save();
    g.translate(cx, cy);
    g.rotate(turn - (v ? v.yaw : PL.yaw));
    g.fillStyle = '#fff';
    g.beginPath();
    g.moveTo(0, -9.4);
    g.lineTo(6.9, 7.6);
    g.lineTo(0, 3.9);
    g.lineTo(-6.9, 7.6);
    g.closePath();
    g.fill();
    g.restore();
    /* north, a letter at the edge */ {
      const a = turn + PI,
        dx = Math.sin(a),
        dy = -Math.cos(a),
        e = archExit(cx, cy, dx, dy) + 3;
      g.fillStyle = 'rgba(255,255,255,.74)';
      g.font = '600 12.5px "Barlow Condensed","Baloo 2",sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText({ en: 'N', hi: 'उ', mr: 'उ' }[uiLang()], cx + dx * e, cy + dy * e + 0.6);
    }
    /* a thin line round it */ g.strokeStyle = 'rgba(255,255,255,.3)';
    g.lineWidth = 1;
    sheetPath(g, A.out);
    g.stroke();
    /* health and breath: two thin lines under the map, there as long as one of them is not full */ {
      const hp = sat(PL.hp / 100),
        st = sat(PL.st / 100),
        low = PL.hp < 30,
        w = (W - 8) / 2;
      this.bars = damp(this.bars || 0, hp < 0.995 || st < 0.97 ? 1 : 0, 3, 0.032);
      if (this.bars > 0.02) {
        g.globalAlpha = Math.min(1, this.bars * 1.2);
        const bar = (x, k, c) => {
          g.fillStyle = 'rgba(7,9,24,.62)';
          g.fillRect(x - 1, H + 4, w + 2, 6);
          g.fillStyle = 'rgba(255,255,255,.22)';
          g.fillRect(x, H + 5, w, 4);
          g.fillStyle = c;
          g.fillRect(x, H + 5, w * k, 4);
        };
        bar(1, hp, low ? ((GU.uTime.value * 2.4) % 1 < 0.5 && !TM.calm() ? '#ffb3a2' : '#ff6a4d') : '#fff');
        bar(W - w - 1, st, '#ffcf73');
        g.globalAlpha = 1;
      }
    }
    /* in the calmest size the next turn is only a word at the foot of the map */ if ((SET.guide ?? 2) === 1 && R && (s || R.sky)) {
      const t = wayDist(R.sky ? R.len : Math.max(0, s.at - (R.at || 0)));
      g.font = '700 17px "Barlow Condensed","Baloo 2",sans-serif';
      const w = g.measureText(t).width + 36;
      g.fillStyle = 'rgba(9,11,24,.84)';
      g.fillRect(cx - w / 2, H - 30, w, 23);
      g.fillStyle = '#fff';
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.fillText(t, cx - w / 2 + 28, H - 17.6);
      g.save();
      g.translate(cx - w / 2 + 5, H - 28);
      g.scale(0.4, 0.4);
      g.strokeStyle = COLR.way;
      g.lineWidth = 6.5;
      g.lineCap = g.lineJoin = 'round';
      g.stroke(pathOf(TURNARROW[R.sky ? 'S' : s.k] || TURNARROW.S));
      g.restore();
    }
  },
  /* your own mark. On a place it goes to its door, elsewhere to the nearest street. The same spot again takes it away */
  setWay(x, z, o) {
    if (this.way) {
      const w = this.way;
      if (hyp(w.x - x, w.z - z) < Math.max(3, 14 / this.mapv.k)) {
        this.dropWay();
        return null;
      }
      this.way = null;
      unmark(w);
    }
    if (this.routeFor && this.routeFor !== this.way && this.routeFor.icon !== 'W') this.backTo = this.routeFor;
    let p = { x, z };
    if (!(o && o.exact)) {
      const q = nearestEdge(x, z, 400),
        v = PL.on,
        craft = v && v.S && v.S.craft;
      if (q && !(craft && q.d > 60)) {
        const foot = !v && q.d < 60 && groundAt(x, z, 2) > -1 && !distSolid(x, z, 0.4);
        if (!foot) p = edgeAt(q.e, q.s, {});
      }
    }
    this.way = marker(p.x, p.z, { icon: 'W', r: o && o.exact ? 1.6 : 3.4, col: [0.4, 1, 1.6], label: (o && o.label) || 'Waypoint' });
    this.setRoute(this.way);
    this.mapDirty = true;
    return this.way;
  },
  map(open) {
    this.mapOpen = open;
    document.body.classList.toggle('over', open);
    this.el.map.classList.toggle('on', open);
    if (open) {
      document.exitPointerLock && document.exitPointerLock();
      if (!POI.fix) poiFixed();
      poiShops();
      POI.five = {};
      const V = this.mapv;
      V.x = V.tx = PL.x;
      V.z = V.tz = PL.z;
      V.k = V.tk = 0.34 * uiScale;
      V.key = false;
      V.sel = null;
      this.mapDirty = true;
      this.mapList();
      mapHelp();
      this.drawMap(0);
    } else if (!PAD.on && !MOUSE.free && !GAME.paused) {
      try {
        const p = $('c').requestPointerLock();
        p && p.catch && p.catch(() => {});
      } catch (e) {}
    }
  },
});

/* ---------- the big map: drag, wheel, arrows or stick; a click or the cross sets your mark, on a place or on any street ---------- */
const MAPK = [0.12, 5];
Object.assign(UI, {
  bindMap() {
    const c = this.el.mapc,
      V = this.mapv;
    let drag = null;
    const at = e => {
      const r = c.getBoundingClientRect(),
        z = r.width / (c.clientWidth || r.width || 1);
      return [(e.clientX - r.left) / z - c.clientWidth / 2, (e.clientY - r.top) / z - c.clientHeight / 2];
    };
    c.addEventListener('pointerdown', e => {
      const p = at(e);
      drag = { p, x: V.x, z: V.z, mv: 0 };
      V.an = null;
      c.setPointerCapture(e.pointerId);
    });
    c.addEventListener('pointermove', e => {
      const p = at(e);
      V.key = false;
      V.m = p;
      if (!drag) {
        this.mapDirty = true;
        return;
      }
      drag.mv = Math.max(drag.mv, hyp(p[0] - drag.p[0], p[1] - drag.p[1]));
      if (drag.mv > 4) {
        V.x = V.tx = drag.x - (p[0] - drag.p[0]) / V.k;
        V.z = V.tz = drag.z - (p[1] - drag.p[1]) / V.k;
        this.mapDirty = true;
      }
    });
    c.addEventListener('pointerup', e => {
      if (drag && drag.mv < 6) {
        V.m = at(e);
        this.mapMark(V.m[0], V.m[1]);
      }
      drag = null;
    });
    c.addEventListener('pointerleave', () => {
      V.m = null;
      this.mapDirty = true;
    });
    c.addEventListener(
      'wheel',
      e => {
        e.preventDefault();
        const p = at(e);
        this.mapZoom(Math.exp(-e.deltaY * 0.0016), p[0], p[1]);
      },
      { passive: false },
    );
    c.addEventListener('contextmenu', e => {
      e.preventDefault();
      if (this.way) this.dropWay();
    });
    $('mapx').addEventListener('click', () => this.map(false));
    $('mapin').addEventListener('click', () => this.mapZoom(1.5, 0, 0));
    $('mapout').addEventListener('click', () => this.mapZoom(1 / 1.5, 0, 0));
    $('mapme').addEventListener('click', () => this.mapMe());
  },
  mapMe() {
    const V = this.mapv;
    V.an = null;
    V.tx = PL.x;
    V.tz = PL.z;
    V.tk = Math.max(V.tk, 0.8 * uiScale);
    this.mapDirty = true;
  },
  /* the point under the pointer stays where it is while the scale changes */
  mapZoom(f, sx, sy) {
    const V = this.mapv;
    if (!V.an || V.an.sx !== sx || V.an.sy !== sy) V.an = { sx, sy, x: V.x + sx / V.k, z: V.z + sy / V.k };
    V.tk = clamp((V.tk || V.k) * f, ...MAPK);
    this.mapDirty = true;
  },
  /* what lies under a point of the picture, counted from its middle */
  mapPick(X, Y, r = 17) {
    const c = this.el.mapc,
      u = uiScale;
    X += c.clientWidth / 2;
    Y += c.clientHeight / 2;
    let b = r * u,
      q = null;
    for (const p of this.mapSeen || []) {
      if (p.way && !this.way) continue;
      const d = hyp(p.X - X, p.Y - (p.way ? 10 * u : 0) - Y);
      if (d < b) {
        b = d;
        q = p;
      }
    }
    return q;
  },
  mapMark(X, Y) {
    const V = this.mapv,
      q = this.mapPick(X, Y);
    if (q && q.way) {
      this.dropWay();
      SND.ui(0);
      return;
    }
    if (q) {
      if (q.m && q.m === this.routeFor && !this.way) return;
      if (q.m && (q.m.icon === 'M' || q.m.icon === 'T' || q.m.icon === 'R' || q.m.icon === '₹' || q.m.icon === 'J')) {
        if (this.way) this.dropWay();
        this.setRoute(q.m);
        this.mapDirty = true;
        SND.ui(1);
        return;
      }
      this.setWay(q.x, q.z, { exact: 1, label: q.n });
    } else this.setWay(V.x + X / V.k, V.z + Y / V.k);
    SND.ui(1);
  },
  /* the list on the left: every kind of place, how many, shown or not */
  mapList() {
    const box = $('mapf'),
      L = Object.keys(KINDS),
      n = {};
    for (const p of POI.fix) n[p.k] = (n[p.k] || 0) + 1;
    for (const p of POI.shops) n[p.k] = (n[p.k] || 0) + 1;
    for (const m of MARK.list) if (!m.hide && ICONK[m.icon]) n[ICONK[m.icon]] = (n[ICONK[m.icon]] || 0) + 1;
    for (const s of spots_()) n[s.k] = (n[s.k] || 0) + 1;
    this.mapKinds = [...L.filter(k => !MANY.includes(k) && (n[k] || k === 'story' || k === 'work')), ...MANY.filter(k => n[k])];
    this.mapKind = clamp(this.mapKind, 0, this.mapKinds.length - 1);
    box.innerHTML = '';
    this.mapKinds.forEach((k, i) => {
      const K = KINDS[k],
        many = MANY.includes(k);
      if (many && !MANY.includes(this.mapKinds[i - 1])) {
        const h = document.createElement('div');
        h.className = 'mkh';
        h.textContent = tr('Find the nearest');
        box.appendChild(h);
      }
      const b = document.createElement('button');
      b.className = 'mk';
      b.dataset.k = k;
      b.tabIndex = -1;
      b.setAttribute('aria-pressed', String(!POI.off.has(k)));
      b.innerHTML = `${pictSvg(k, K.c, K.p, 24)}<span></span><em>${many ? '' : n[k] || 0}</em>`;
      b.querySelector('span').textContent = kindName(k);
      b.addEventListener('click', () => {
        this.mapKind = i;
        this.mapToggle(k);
      });
      box.appendChild(b);
    });
    this.mapHot();
  },
  mapHot() {
    const E = $('mapf').querySelectorAll('.mk');
    for (let i = 0; i < E.length; i++) E[i].classList.toggle('hot', PAD.on && i === this.mapKind);
    if (PAD.on && E[this.mapKind]) E[this.mapKind].scrollIntoView({ block: 'nearest' });
  },
  mapToggle(k) {
    const on = POI.off.has(k),
      many = MANY.includes(k);
    if (many) for (const q of MANY) POI.off.add(q);
    if (on) POI.off.delete(k);
    else POI.off.add(k);
    SET.mapoff = [...POI.off];
    saveSet();
    if (many) {
      const E = $('mapf').querySelectorAll('.mk');
      for (const e of E) if (MANY.includes(e.dataset.k)) e.setAttribute('aria-pressed', String(!POI.off.has(e.dataset.k)));
      if (on) this.mapFit(poiFive(k));
    }
    SND.ui(1);
    this.mapDirty = true;
    const b = [...$('mapf').querySelectorAll('.mk')].find(e => e.dataset.k === k);
    if (b) b.setAttribute('aria-pressed', String(!POI.off.has(k)));
  },
  /* you and these places, all on one picture */
  mapFit(L) {
    if (!L.length) return;
    const V = this.mapv,
      c = this.el.mapc,
      u = uiScale;
    let a = PL.x,
      b = PL.x,
      d = PL.z,
      e = PL.z;
    for (const p of L) {
      a = Math.min(a, p.x);
      b = Math.max(b, p.x);
      d = Math.min(d, p.z);
      e = Math.max(e, p.z);
    }
    const W = Math.max(200, c.clientWidth - 360 * u),
      H = Math.max(200, c.clientHeight - 190 * u);
    V.an = null;
    V.tk = clamp(Math.min(W / Math.max(60, b - a), H / Math.max(60, e - d)), 0.34 * u, 1.7 * u);
    V.tx = (a + b) / 2 - (150 * u) / V.tk;
    V.tz = (d + e) / 2;
    this.mapDirty = true;
  },
  /* on to the next nearest place of the chosen kind */
  mapNext(d) {
    const k = this.mapKinds[this.mapKind],
      V = this.mapv;
    if (POI.off.has(k)) this.mapToggle(k);
    const L = (MANY.includes(k) ? poiFive(k) : [...POI.fix, ...spots_()])
      .filter(p => p.k === k)
      .concat(MARK.list.filter(m => !m.hide && ICONK[m.icon] === k))
      .map(p => [hyp(p.x - PL.x, p.z - PL.z), p])
      .sort((a, b) => a[0] - b[0])
      .map(q => q[1]);
    if (!L.length) {
      SND.ui(0);
      return;
    }
    const same = this.mapNk === k;
    this.mapNk = k;
    this.mapNi = same ? (this.mapNi + d + L.length) % L.length : 0;
    const p = L[this.mapNi];
    V.an = null;
    V.tx = p.x;
    V.tz = p.z;
    V.tk = Math.max(V.tk, 1 * uiScale);
    V.key = true;
    this.mapDirty = true;
    SND.ui(0);
  },
  /* name, distance and both times for what the pointer or the cross is on, or for your mark */
  mapCard(q, dt) {
    const e = $('mapi');
    if (q !== this.mapQ) {
      this.mapQ = q;
      this.mapQt = 0.1;
      this.mapQi = null;
    }
    if (!q) {
      if (this.mapQh !== '') {
        this.mapQh = '';
        e.classList.remove('on');
      }
      return;
    }
    if (this.mapQt > 0 && (this.mapQt -= dt || 0.02) > 0) return;
    const L = SAYWAY[uiLang()];
    if (!this.mapQi) {
      const v = PL.on,
        car = WAY.find(PL.x, PL.z, q.x, q.z, { yaw: v ? v.yaw : undefined }),
        foot = WAY.find(PL.x, PL.z, q.x, q.z, { foot: true }),
        R = v ? car : foot;
      this.mapQi = { car, foot, R };
      const secs = R ? R.t : 0,
        min = t => L.min.replace('%', Math.max(1, Math.round(t / 60)));
      e.innerHTML = `${pictSvg(q.sp || 'mark', q.c || COLR.way, q.f || 'o', 34)}<div><b></b><span></span></div>`;
      e.querySelector('b').textContent = q.n || '';
      e.querySelector('span').textContent = R
        ? [wayDist(R.len), car && min(car.t) + ' ' + L.car, foot && min(foot.t) + ' ' + L.walk, L.by.replace('%', wayClock(secs))]
            .filter(Boolean)
            .join('  ·  ')
        : L.none;
      this.mapQh = q.n;
      e.classList.add('on');
    }
  },
  drawMap(dt = 0) {
    const c = this.el.mapc,
      D = Math.min(2, devicePixelRatio || 1),
      W = c.clientWidth,
      H = c.clientHeight,
      V = this.mapv,
      u = uiScale;
    if (c.width !== Math.round(W * D) || c.height !== Math.round(H * D)) {
      c.width = Math.round(W * D);
      c.height = Math.round(H * D);
      this.mapDirty = true;
    }
    /* arrows and W A S D slide the map, + and - change the scale */ const kx =
        (KEY.KeyD || KEY.ArrowRight ? 1 : 0) - (KEY.KeyA || KEY.ArrowLeft ? 1 : 0),
      ky = (KEY.KeyS || KEY.ArrowDown ? 1 : 0) - (KEY.KeyW || KEY.ArrowUp ? 1 : 0),
      kz = (KEY.Equal || KEY.NumpadAdd ? 1 : 0) - (KEY.Minus || KEY.NumpadSubtract ? 1 : 0);
    if (kx || ky) {
      V.key = true;
      V.an = null;
      V.tx += ((kx * 640 * u) / V.k) * dt;
      V.tz += ((ky * 640 * u) / V.k) * dt;
    }
    if (kz) this.mapZoom(Math.exp(kz * 1.8 * dt), 0, 0);
    V.tk = clamp(V.tk || V.k, ...MAPK);
    V.tx = clamp(V.tx ?? V.x, LM.x0, LM.x0 + LM.w);
    V.tz = clamp(V.tz ?? V.z, LM.z0, LM.z0 + LM.h);
    const k0 = V.k,
      x0 = V.x,
      z0 = V.z;
    V.k = Math.abs(V.k / V.tk - 1) < 0.004 || !dt ? V.tk : damp(V.k, V.tk, 16, dt);
    if (V.an) {
      V.x = V.tx = V.an.x - V.an.sx / V.k;
      V.z = V.tz = V.an.z - V.an.sy / V.k;
      if (V.k === V.tk) V.an = null;
    } else {
      V.x = dt ? damp(V.x, V.tx, 16, dt) : V.tx;
      V.z = dt ? damp(V.z, V.tz, 16, dt) : V.tz;
      if (hyp(V.x - V.tx, V.z - V.tz) * V.k < 0.3) {
        V.x = V.tx;
        V.z = V.tz;
      }
    }
    if (V.k !== k0 || V.x !== x0 || V.z !== z0) this.mapDirty = true;
    this.mapT -= dt;
    if (!this.mapDirty && this.mapT > 0) return;
    this.mapT = 0.25;
    this.mapDirty = false;
    const g = c.getContext('2d'),
      k = V.k,
      X = x => W / 2 + (x - V.x) * k,
      Y = z => H / 2 + (z - V.z) * k;
    TILE.left = 3;
    const rx = W / 2 / k,
      rz = H / 2 / k,
      ax = V.x - rx,
      bx = V.x + rx,
      az = V.z - rz,
      bz = V.z + rz;
    g.setTransform(D, 0, 0, D, 0, 0);
    g.fillStyle = COLR.sea;
    g.fillRect(0, 0, W, H);
    g.setTransform(D * k, 0, 0, D * k, D * (W / 2 - V.x * k), D * (H / 2 - V.z * k));
    if (k * D > 1.55) paintMap(g, ax, az, bx, bz, k);
    else if (drawStreets(g, ax, az, bx, bz, k * D)) this.mapDirty = true;
    g.drawImage(mapTurf, LM.x0, LM.z0, (mapTurf.width * 4) / MS, (mapTurf.height * 4) / MS);
    this.routeLine(g, (5.4 * u) / k, false);
    g.setTransform(D, 0, 0, D, 0, 0);
    /* names: the more important first, and never one on top of another */ const box = [],
      free = (x, y, w, h) => {
        for (const b of box) if (Math.abs(b[0] - x) < (b[2] + w) / 2 && Math.abs(b[1] - y) < (b[3] + h) / 2) return false;
        return true;
      },
      lang = uiLang();
    /* f: 'b' = Barlow Condensed, 't' = Teko for Devanagari names */
    const face = (sz, f, w) =>
        `${w} ${f === 't' ? sz * 1.2 : sz * 1.1}px ${f === 't' ? '"Teko","Baloo 2"' : '"Barlow Condensed","Baloo 2"'},sans-serif`,
      txt = (t, x, y, sz, col, f = 'b', w = 600) => {
        g.font = face(sz, f, w);
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.lineJoin = 'round';
        g.lineWidth = sz * 0.3;
        g.strokeStyle = 'rgba(11,15,30,.82)';
        g.strokeText(t, x, y);
        g.fillStyle = col;
        g.fillText(t, x, y);
      },
      wide = (t, sz, f = 'b', w = 600) => {
        g.font = face(sz, f, w);
        return g.measureText(t).width;
      };
    /* signs: markers first, then places; crowded ones wait until you come closer */ const seen = (this.mapSeen = []),
      big = (k > 0.2 ? 1 : 0.82) * u,
      taken = new Set(),
      late = [];
    const put = (p, s) => {
      p.X = X(p.x);
      p.Y = Y(p.z);
      if (p.X < -20 || p.Y < -20 || p.X > W + 20 || p.Y > H + 20) return false;
      seen.push(p);
      box.push([p.X, p.Y, s, s]);
      return true;
    };
    this.blips((x, z, i, col, m) => {
      if (!m) {
        late.push([x, z, i, col]);
        return;
      }
      const kd = ICONK[m.icon] || (KINDS[i] ? i : '');
      if (kd && POI.off.has(kd) && m !== this.routeFor) return;
      const q = {
        x,
        z,
        m,
        n:
          m === this.way
            ? m.label === 'Waypoint'
              ? { en: 'Your mark', hi: 'आपका निशान', mr: 'तुमची खूण' }[lang]
              : markName(m.label)
            : markName(m.label || m.n) || (kd ? kindName(kd) : ''),
        way: m === this.way,
        sp: ICONP[m.icon] || (PICT[i] ? i : 'mark'),
        c: KINDS[i] ? KINDS[i].c : col,
        f: (KINDS[kd] || KINDS.work).p,
        i: m.icon || i,
      };
      if (put(q, 22 * big)) late.push([x, z, m.icon || i, col, q]);
    });
    const sign = (p, s, five) => {
        const K = KINDS[p.k],
          q = {
            x: p.x,
            z: p.z,
            get n() {
              return poiName(p);
            },
            sp: p.p || p.k,
            c: K.c,
            f: K.p,
            src: p,
            five,
          };
        if (put(q, s)) {
          drawSign(g, q.X, q.Y, q.sp, K.c, K.p, s);
          return q;
        }
      },
      fives = [];
    for (const kd of MANY)
      if (!POI.off.has(kd))
        for (const p of poiFive(kd)) {
          const q = sign(p, 25 * big, 1);
          if (q) fives.push(q);
        }
    for (const p of POI.fix) {
      if (POI.off.has(p.k) || MANY.includes(p.k) || p.x < ax || p.x > bx || p.z < az || p.z > bz) continue;
      const x = X(p.x),
        y = Y(p.z);
      if (!free(x, y, 9 * u, 9 * u)) continue;
      sign(p, 21 * big);
    }
    /* so close that you could count the doors: what else there is of the kind you look for, one sign to a stretch of pavement */ if (
      k >
      1.9 * u
    )
      for (const p of [...POI.fix, ...POI.shops]) {
        if (POI.off.has(p.k) || !MANY.includes(p.k) || p.x < ax || p.x > bx || p.z < az || p.z > bz) continue;
        const x = X(p.x),
          y = Y(p.z),
          cs = 46 * u,
          key = Math.floor(x / cs) + ':' + Math.floor(y / cs);
        if (taken.has(key) || !free(x, y, 24 * u, 24 * u)) continue;
        taken.add(key);
        sign(p, 16 * big);
      }
    const lab = (q, s = 13) => {
      const t = q.n;
      if (!t) return;
      const w = wide(t, s * u) + 6,
        y = q.Y + 19 * big;
      if (free(q.X, y, w, s * u)) {
        box.push([q.X, y, w, s * u]);
        txt(t, q.X, y, s * u, '#fff');
      }
    };
    for (const q of seen) if (q.m && (q.m === this.routeFor || q.way || q.i === 'M')) lab(q, 14);
    for (const q of fives) {
      const t = q.n + '  ' + wayDist(hyp(q.x - PL.x, q.z - PL.z)),
        w = wide(t, 13 * u) + 6;
      for (const y of [q.Y + 21 * big, q.Y - 21 * big])
        if (free(q.X, y, w, 13 * u)) {
          box.push([q.X, y, w, 13 * u]);
          txt(t, q.X, y, 13 * u, '#ffffff');
          break;
        }
    }
    if (k > 0.26 * u) for (const q of seen) if ((q.src && q.src.big) || (q.m && k > 0.5 * u && q.i !== 'W')) lab(q);
    for (const p of PLACES) {
      const x = X(p[0]),
        y = Y(p[1]),
        s = (k > 0.2 ? 16 : 13) * u,
        a = lang === 'en' ? p[2] : p[3],
        w = wide(lang === 'en' ? a.toUpperCase() : a, s, lang === 'en' ? 'b' : 't', 700) + 10;
      if (x < -60 || y < -30 || x > W + 60 || y > H + 30 || k > 2.4 * u) continue;
      let yy = y;
      if (!free(x, yy, w, s * 1.9)) {
        yy = y - 26 * u;
        if (!free(x, yy, w, s * 1.9)) continue;
      }
      box.push([x, yy + (k > 0.2 ? 7 * u : 0), w, s * (k > 0.2 ? 2.1 : 1.1)]);
      if (lang === 'en') {
        txt(a.toUpperCase(), x, yy, s, '#fff', 'b', 700);
        if (k > 0.2 * u) txt(p[3], x, yy + 17.5 * u, 12.5 * u, '#a9b4d2', 't', 500);
      } else {
        txt(a, x, yy, s, '#fff', 't', 700);
        if (k > 0.2 * u) txt(p[2], x, yy + 16 * u, 12.5 * u, '#a9b4d2', 'b', 500);
      }
    }
    if (k > 0.4 * u) {
      const got = {};
      for (const e of MAP.edges) {
        if (!e.name || e.len < (34 * u) / k) continue;
        const a = edgeAt(e, e.len / 2, {}),
          x = X(a.x),
          y = Y(a.z);
        if (x < 0 || y < 0 || x > W || y > H) continue;
        const n = roadName(e.name),
          q = (got[n] = got[n] || []);
        if (q.some(o => hyp(o[0] - x, o[1] - y) < 330 * u)) continue;
        let r = Math.atan2(a.dz, a.dx);
        if (r > PI / 2) r -= PI;
        if (r < -PI / 2) r += PI;
        const s = (k > 1.2 * u ? 14 : 12.5) * u,
          w = wide(n, s, 'b', 500),
          bw = Math.abs(Math.cos(r)) * w + 10,
          bh = Math.abs(Math.sin(r)) * w + 10;
        if (!free(x, y, bw, bh)) continue;
        q.push([x, y]);
        box.push([x, y, bw, bh]);
        g.save();
        g.translate(x, y);
        g.rotate(r);
        txt(n, 0, 0, s, '#e4e9f6', 'b', 500);
        g.restore();
      }
    }
    for (const [x, z, i, col, q] of late) if (!q) this.icon(g, X(x), Y(z), i, col, 1.05 * big);
    for (const [x, z, i, col, q] of late) if (q && !q.way) this.icon(g, q.X, q.Y, i, col, (q.m === this.routeFor ? 1.3 : 1.05) * big);
    for (const [x, z, i, col, q] of late) if (q && q.way) this.icon(g, q.X, q.Y, i, col, 1.5 * big);
    g.save();
    g.translate(X(PL.x), Y(PL.z));
    g.rotate(PI - (PL.on ? PL.on.yaw : PL.yaw));
    g.scale(u, u);
    g.fillStyle = 'rgba(255,255,255,.16)';
    g.beginPath();
    g.arc(0, 0, 18, 0, TAU);
    g.fill();
    g.fillStyle = '#fff';
    g.strokeStyle = COLR.ink;
    g.lineWidth = 2;
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(0, -13);
    g.lineTo(9.5, 10);
    g.lineTo(0, 5);
    g.lineTo(-9.5, 10);
    g.closePath();
    g.stroke();
    g.fill();
    g.restore();
    const cross = PAD.on || V.key;
    if (cross) {
      g.save();
      g.translate(W / 2, H / 2);
      g.scale(u, u);
      g.beginPath();
      g.arc(0, 0, 14, 0, TAU);
      for (const [a, b] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        g.moveTo(a * 7, b * 7);
        g.lineTo(a * 24, b * 24);
      }
      g.lineCap = 'round';
      g.strokeStyle = 'rgba(11,15,30,.8)';
      g.lineWidth = 6;
      g.stroke();
      g.strokeStyle = '#fff';
      g.lineWidth = 2.6;
      g.stroke();
      g.restore();
    }
    if (BEFORE_.drawMap !== none_) {
      g.save();
      BEFORE_.drawMap.call(this);
      g.restore();
    }
    const h = cross ? this.mapPick(0, 0, 20) : V.m ? this.mapPick(V.m[0], V.m[1]) : null;
    c.style.cursor = h ? 'pointer' : 'grab';
    if (h) {
      g.strokeStyle = '#fff';
      g.lineWidth = 2.6 * u;
      g.beginPath();
      g.arc(h.X, h.Y - (h.way ? 10 * u : 0), 16 * u, 0, TAU);
      g.stroke();
    }
    const w = (this.way && seen.find(q => q.way)) || null,
      qn = h || w,
      key = qn ? qn.n + '|' + (qn.x | 0) + '|' + (qn.z | 0) : '';
    if (key !== this.mapHk) {
      this.mapHk = key;
      this.mapHq = qn;
    }
    this.mapCard(this.mapHq && key ? this.mapHq : null, dt);
    if (this.mapQt > 0) this.mapT = 0.03;
  },
});
/* keys while the map is open; true when used */
function mapKey_(c) {
  const V = UI.mapv;
  if (c === 'KeyE' || c === 'Enter' || c === 'NumpadEnter' || c === 'Space') {
    V.key = true;
    UI.mapMark(0, 0);
  } else if (c === 'KeyX' || c === 'Backspace') {
    if (UI.way) {
      UI.dropWay();
      SND.ui(0);
    }
  } else if (c === 'KeyC') UI.mapMe();
  else if (c === 'KeyQ') UI.mapZoom(1 / 1.35, 0, 0);
  else if (c === 'KeyF') UI.mapZoom(1.35, 0, 0);
  else if (/^Digit[1-9]$/.test(c)) {
    const k = (UI.mapKinds || [])[+c[5] - 1];
    if (k) UI.mapToggle(k);
  } else return false;
  UI.mapDirty = true;
  return true;
}
for (const k of ['Equal', 'Minus', 'NumpadAdd', 'NumpadSubtract']) GAMEKEYS.add(k);
{
  const ok = onKey;
  onKey = function (c) {
    if (UI.mapOpen && !GAME.paused && mapKey_(c)) return;
    ok(c);
  };
}
padMap = function (dt) {
  const V = UI.mapv,
    h = PAD.hit,
    u = uiScale,
    c = q => Math.sign(q) * Math.pow(Math.abs(q), 1.3);
  if (PAD.lx || PAD.ly) {
    V.an = null;
    V.tx += ((c(PAD.lx) * 760 * u) / V.k) * dt;
    V.tz += ((c(PAD.ly) * 760 * u) / V.k) * dt;
    V.x = V.tx;
    V.z = V.tz;
    UI.mapDirty = true;
  }
  if (PAD.b[7] > 0.05 || PAD.b[6] > 0.05) UI.mapZoom(Math.exp((PAD.b[7] - PAD.b[6]) * 1.9 * dt), 0, 0);
  if (Math.abs(PAD.ry) > 0.2) UI.mapZoom(Math.exp(-c(PAD.ry) * 1.9 * dt), 0, 0);
  /* the cross is drawn to a sign close by, so it is easy to hit */ if (!PAD.lx && !PAD.ly && !V.an) {
    const q = UI.mapPick(0, 0, 22);
    if (q && hyp(q.X - UI.el.mapc.clientWidth / 2, q.Y - UI.el.mapc.clientHeight / 2) > 1 && !q.dyn) {
      V.tx = q.x;
      V.tz = q.z;
    }
  }
  if (h[0]) UI.mapMark(0, 0);
  if (h[2] && UI.way) {
    UI.dropWay();
    SND.ui(0);
  }
  if (h[12] || h[13]) {
    UI.mapKind = (UI.mapKind + (h[13] ? 1 : -1) + UI.mapKinds.length) % UI.mapKinds.length;
    UI.mapNk = null;
    UI.mapHot();
    SND.ui(0);
  }
  if (h[14] || h[15] || h[3]) UI.mapToggle(UI.mapKinds[UI.mapKind]);
  if (h[5]) UI.mapNext(1);
  if (h[4]) UI.mapNext(-1);
  if (h[11]) UI.mapMe();
  if (h[1] || h[btnOf('map')] || h[btnOf('pause')]) UI.map(false);
};
UI.own_ = { icon: UI.icon, setWay: UI.setWay, drawMap: UI.drawMap };
const padMapOwn = padMap;
/* what the keys do here, under the map */
function mapHelp() {
  const e = $('mapkeys');
  if (!e) return;
  const T = {
    en: [
      'Move',
      'Zoom',
      'Set or take away your mark',
      'Kind of place',
      'Show or hide',
      'Next one',
      'Close',
      'Drag to move, wheel to zoom, click a place or a street to set your mark, right click takes it away',
      'Me',
    ],
    hi: [
      'खिसकाएँ',
      'ज़ूम',
      'निशान लगाएँ या हटाएँ',
      'जगह की किस्म',
      'दिखाएँ या छिपाएँ',
      'अगली',
      'बंद करें',
      'खींचकर खिसकाएँ, पहिये से ज़ूम, जगह या सड़क पर क्लिक से निशान, दायाँ क्लिक निशान हटाता है',
      'मैं',
    ],
    mr: [
      'सरकवा',
      'झूम',
      'खूण लावा किंवा काढा',
      'जागेचा प्रकार',
      'दाखवा किंवा लपवा',
      'पुढची',
      'बंद करा',
      'ओढून सरकवा, चाकाने झूम, जागेवर किंवा रस्त्यावर क्लिक करून खूण लावा, उजव्या क्लिकने खूण जाते',
      'मी',
    ],
  }[uiLang()];
  e.innerHTML = PAD.on
    ? `<span>${btnIcon('L')} ${T[0]}</span><span>${btnIcon('Z')} ${T[1]}</span><span>${btnIcon(0)} ${T[2]}</span><span>${btnIcon(12)} ${T[3]}</span><span>${btnIcon(3)} ${T[4]}</span><span>${btnIcon(5)} ${T[5]}</span><span>${btnIcon(1)} ${T[6]}</span>`
    : `<span>${T[7]}</span><span><kbd>C</kbd> ${T[8]}</span><span><kbd>M</kbd> ${T[6]}</span>`;
}
{
  const pc = paintControls;
  paintControls = function () {
    pc();
    mapHelp();
    if (UI.mapOpen) UI.mapHot();
  };
}
/* settings kept by this file: which kinds are hidden. saveSet is shared with 19n and 19p */
function saveSet() {
  try {
    localStorage.setItem('kaali-peeli.set', JSON.stringify(SET));
  } catch (e) {}
}
HOOK.load.push(() => {
  Object.assign(WORDS_, { 'Find the nearest': ['सबसे पास वाला ढूँढें', 'सगळ्यात जवळचं शोधा'] });
  if (Array.isArray(SET.mapoff)) POI.off = new Set(SET.mapoff.filter(k => KINDS[k]));
  /* a map kept from before the shops went off it */ if (SET.mapn !== 2) {
    SET.mapn = 2;
    for (const k of MANY) POI.off.add(k);
    SET.mapoff = [...POI.off];
    saveSet();
  }
});
{
  const st = document.createElement('style');
  st.textContent =
    '.mkh{font:600 15px/1.3 var(--ft);letter-spacing:.14em;text-transform:uppercase;color:#ffcf73;padding:13px 9px 5px 8px;margin-top:7px;border-top:1px solid rgba(255,255,255,.18)}.dvn .mkh{letter-spacing:.02em;font-size:18px}';
  document.head.appendChild(st);
}
