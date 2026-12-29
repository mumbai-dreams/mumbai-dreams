/* ============================================================
   14l  TRAINS: the timetable, how a train moves, and how it is drawn. A train is a pure function of the railway clock TT.t, so boards, signals, crowds and
        the picture always agree. Rakes come out of the tunnel, call, turn round at the terminus and leave again; nothing appears or vanishes in sight
   ============================================================ */
const RAKEL = NCO * COLEN; /* length of a train, 247 m */
/* ---------- a way through the points as a string of places two metres apart, measured along that very track ---------- */
class RunPath {
  constructor(k, f, s0, s1) {
    const L = (this.L = RAIL.L[k] || RAIL.M),
      P = [],
      q = {};
    this.k = k;
    this.f = f;
    let d = 0,
      px = 0,
      pz = 0;
    for (let s = s0; s <= s1 + 0.01; s += 1) {
      const a = L.at(s, f(s), q);
      if (P.length) d += hyp(a.x - px, a.z - pz);
      P.push([d, a.x, a.z, s]);
      px = a.x;
      pz = a.z;
    }
    const n = (this.n = Math.floor(d / 2) + 1);
    this.len = (n - 1) * 2;
    this.X = new Float64Array(n);
    this.Z = new Float64Array(n);
    this.Y = new Float32Array(n);
    this.S = new Float32Array(n);
    for (let i = 0, j = 0; i < n; i++) {
      const D = i * 2;
      while (j < P.length - 2 && P[j + 1][0] < D) j++;
      const a = P[j],
        b = P[j + 1],
        t = clamp((D - a[0]) / (b[0] - a[0] || 1), 0, 1);
      this.X[i] = lerp(a[1], b[1], t);
      this.Z[i] = lerp(a[2], b[2], t);
      this.S[i] = lerp(a[3], b[3], t);
      this.Y[i] = L.y(this.S[i]);
    }
  }
  at(d, o) {
    const u = clamp(d / 2, 0, this.n - 1.001),
      i = u | 0,
      t = u - i;
    o.x = this.X[i] + (this.X[i + 1] - this.X[i]) * t;
    o.z = this.Z[i] + (this.Z[i + 1] - this.Z[i]) * t;
    o.y = this.Y[i] + (this.Y[i + 1] - this.Y[i]) * t;
    o.s = this.S[i] + (this.S[i + 1] - this.S[i]) * t;
    return o;
  }
  s(d) {
    const u = clamp(d / 2, 0, this.n - 1.001),
      i = u | 0;
    return this.S[i] + (this.S[i + 1] - this.S[i]) * (u - i);
  }
  /* the other way round: metres along the track from the line's own s */ d(s) {
    let a = 0,
      b = this.n - 1;
    if (s <= this.S[0]) return 0;
    if (s >= this.S[b]) return this.len;
    while (b - a > 1) {
      const m = (a + b) >> 1;
      this.S[m] <= s ? (a = m) : (b = m);
    }
    return (a + (s - this.S[a]) / (this.S[b] - this.S[a])) * 2;
  }
}
/* ---------- a journey worked out once: x = place of the end nearest the terminus, every quarter of a second ---------- */
const RDT = 0.25,
  DWELL = 24;
function runProfile(P, dir, x0, x1, calls, vlim) {
  const D = Math.abs(x1 - x0),
    n = Math.ceil(D) + 2,
    cap = new Float32Array(n),
    at = i => x0 + dir * i,
    st = calls.map(c => ({ id: c.id, d: Math.abs(c.x - x0) })).sort((a, b) => a.d - b.d);
  for (let i = 0; i < n; i++) cap[i] = vlim(at(Math.min(i, D))) ** 2;
  const stopAt = d => {
    for (let i = 0; i < n; i++) {
      const r = d - i;
      if (r < 0) continue;
      const v2 = r < 6 ? 2 * 0.42 * r : 2 * 0.42 * 6 + 2 * 0.78 * (r - 6);
      if (v2 < cap[i]) cap[i] = v2;
    }
  };
  for (const s of st) stopAt(s.d);
  if (calls.end) stopAt(D);
  for (let i = n - 2; i >= 0; i--) cap[i] = Math.min(cap[i], cap[i + 1] + 2 * 0.78);
  const X = [x0],
    V = [calls.v0 || 0],
    out = [];
  let d = 0,
    v = calls.v0 || 0,
    a = 0,
    k = 0,
    t = 0,
    hold = 0,
    h = RDT / 5;
  for (let j = 0; j < 9e4; j++) {
    if (hold > 0) {
      hold -= h;
      v = a = 0;
      if (hold <= 0) {
        hold = 0;
        out[out.length - 1].dep = t;
      }
    } else {
      const next = k < st.length ? st[k].d : 1e9,
        i = Math.floor(d),
        f = d - i,
        r = Math.min(next, calls.end ? D : 1e9) - d,
        lim = Math.sqrt(Math.max(0, Math.min(i + 1 < n ? lerp(cap[i], cap[i + 1], f) : cap[n - 1], r < 6 ? 2 * 0.42 * r + 0.0004 : 1e9)));
      const am = 0.92 * (1 - (0.5 * v) / 24),
        want = v < lim ? Math.min(am, (lim - v) * 1.6) : -9;
      a = Math.min(want, a + 0.55 * h);
      if (a < -8 || v + a * h > lim) {
        v = lim;
        a = clamp(a, 0, 0.15);
      } else v += a * h;
      d += v * h;
      if (next - d < 0.012) {
        d = next;
        v = 0;
        a = 0;
        k++;
        hold = DWELL;
        out.push({ id: st[k - 1].id, x: x0 + dir * d, arr: t, dep: 0 });
        /* free the metre just behind the mark */ const q = Math.floor(d);
        for (let i2 = Math.max(0, q - 1); i2 <= q + 1 && i2 < n; i2++) cap[i2] = Math.max(cap[i2], i2 >= d - 1 ? 9 : cap[i2]);
      }
      if (d >= D - 0.012) {
        d = D;
        if (calls.end) v = 0;
      }
    }
    t += h;
    if (j % 5 === 4) {
      X.push(x0 + dir * d);
      V.push(v);
    }
    if (d >= D && !hold) break;
  }
  return { T: (X.length - 1) * RDT, X: Float32Array.from(X), V: Float32Array.from(V), calls: out };
}
const profAt = (p, t, o) => {
  const u = clamp(t / RDT, 0, p.X.length - 1.001),
    i = u | 0,
    f = u - i;
  o.x = p.X[i] + (p.X[i + 1] - p.X[i]) * f;
  o.v = p.V[i] + (p.V[i + 1] - p.V[i]) * f;
  return o;
};
/* ---------- services. Slow locals call everywhere, fast ones run through; every pair of platforms is used in turn, so one train can wait while the next comes in ---------- */
const STID = {};
for (const S of STN) STID[S.id] = S;
const RDEST = [
  ['चर्चगेट', 'चर्चगेट', 'CHURCHGATE'],
  ['छ. शि. म. ट.', 'छ. शि. म. ट.', 'CSMT'],
  ['अंधेरी', 'अंधेरी', 'ANDHERI'],
  ['बोरिवली', 'बोरीवली', 'BORIVALI'],
  ['वांद्रे', 'बांद्रा', 'BANDRA'],
  ['विरार', 'विरार', 'VIRAR'],
  ['ठाणे', 'ठाणे', 'THANE'],
  ['कल्याण', 'कल्याण', 'KALYAN'],
];
const SVC = {};
{
  const way = (k, n) => RAIL.ways[k].find(w => w.n === n),
    T = k => RAIL.L[k].T,
    thru = (k, south, x, north) => {
      const a = T(k)[south],
        b = T(k)[north],
        w = way(k, x);
      return s => (s <= w.s0 ? a(s) : s >= w.s1 ? b(s) : w.f(s));
    },
    mk = (k, f) => new RunPath(k, f, RAIL.buf[k], RAIL.L[k].len - 6);
  const add = (id, k, term, pf, up, dn, calls, vmax, mode, dest, home, ph) => {
    const L = RAIL.L[k],
      out = L.end + 74,
      gate = k === 'W' ? 482 : 690,
      o = (SVC[id] = { id, k, term: STID[term], pf, calls, mode, dest, home, ph, hk: k === 'C' ? 1.3 : 1, up: {}, dn: {} });
    pf.forEach((p, i) => {
      const U = up[i],
        N = dn[i],
        halt = STN.filter(S => S.k === k && S.kind !== 'term'),
        lim = P => x => {
          const s = P.s(x),
            e = P.s(x + RAKEL);
          let v = s < gate ? (k === 'C' ? 12.5 : 10.5) : vmax;
          for (const S of halt) if (e > S.s0 - 20 && s < S.s1 + 20) v = Math.min(v, mode === 'F' ? 17.5 : 15);
          return v;
        },
        C = P => calls.map(c => ({ id: c, x: P.d(STID[c].stop) }));
      const a = C(U),
        b = C(N);
      a.end = true;
      a.v0 = 13;
      b.v0 = 0;
      o.up[p] = { P: U, p: runProfile(U, -1, U.d(out), U.d(o.term.stop), a, lim(U)) };
      o.dn[p] = { P: N, p: runProfile(N, 1, N.d(o.term.stop), N.d(out), b, lim(N)) };
    });
  };
  const W = T('W'),
    C = T('C');
  add(
    'slow',
    'W',
    'CG',
    [1, 2],
    [mk('W', thru('W', 'T1', 'X12', 'T2')), mk('W', W.T2)],
    [mk('W', W.T1), mk('W', thru('W', 'T2', 'X21', 'T1'))],
    ['ML', 'CR'],
    18,
    'S',
    [2, 3, 4],
    0,
    0,
  );
  add(
    'fast',
    'W',
    'CG',
    [3, 4],
    [mk('W', thru('W', 'T3', 'X34', 'T4')), mk('W', W.T4)],
    [mk('W', W.T3), mk('W', thru('W', 'T4', 'X43', 'T3'))],
    [],
    21,
    'F',
    [5, 3],
    0,
    0.5,
  );
  add(
    'cen',
    'C',
    'CS',
    [3, 4],
    [mk('C', thru('C', 'T1', 'X12', 'T2')), mk('C', C.T2)],
    [mk('C', C.T1), mk('C', thru('C', 'T2', 'X21', 'T1'))],
    ['MJ'],
    16,
    'S',
    [6, 7],
    1,
    0.25,
  );
}
/* sizes of a kind of train, so that crowd, ride and boards serve both this one and the metro */
const FML = {
  id: 'L',
  NCO,
  COLEN,
  RAKEL,
  DOORZ,
  DW,
  FY,
  BW,
  IW,
  HL,
  CEIL,
  AISLE,
  PIV,
  RAKE,
  RCLS,
  get CSPOT() {
    return CSPOT;
  },
  get RBOX() {
    return RBOX;
  },
  gap: 0,
  late: 2.2,
  wait: 1.5,
  deep: 9,
  seatH: 0.435,
};
for (const k in SVC) SVC[k].fm = FML;
for (const S of STN) S.fm = FML;
/* ---------- the timetable ---------- */
const TT = { t: 0, list: [], last: {}, h: null, seq: 0 };
const ttRate = () => (typeof DAY !== 'undefined' && DAY.rate) || 1 / 120,
  ttHour = t => {
    const h = (typeof DAY !== 'undefined' ? DAY.h : 18.4) + (t - TT.t) * ttRate();
    return ((h % 24) + 24) % 24;
  };
const rush = h => ((h >= 7.6 && h < 11) || (h >= 16.8 && h < 21) ? 1 : h >= 6 && h < 22.6 ? 0.5 : 0),
  headway = h => (rush(h) === 1 ? 122 : rush(h) ? 165 : 240),
  asleep = h => h >= 0.9 && h < 4.2;
/* how full a train is, 0..1: into town in the morning, out of it in the evening */
const loadOf = (h, dir) => {
  const m = smooth(6.5, 8.5, h) * (1 - smooth(10.6, 12, h)),
    e = smooth(16.2, 18, h) * (1 - smooth(20.8, 22.4, h)),
    d = 0.3 * smooth(4.5, 7, h) * (1 - smooth(22.5, 24.2, h)) + 0.07;
  return clamp(d + (dir < 0 ? m * 0.72 + e * 0.22 : m * 0.2 + e * 0.72), 0.05, 1);
};
function ttFill(to) {
  for (const id in SVC) {
    const S = SVC[id];
    let l = TT.last[id];
    while (l.A < to) {
      const H = headway(ttHour(l.A)) * S.hk;
      let A = l.A + H,
        g = 0;
      while (asleep(ttHour(A)) && g++ < 90) A += 15;
      const n = l.n + 1,
        p = S.pf[n & 1],
        u = {
          id: ++TT.seq,
          S,
          n,
          pf: p,
          A,
          D: 0,
          up: S.up[p],
          dn: S.dn[p],
          dest: S.dest[n % S.dest.length],
          lu: loadOf(ttHour(A), -1),
          ld: 0,
        };
      if (l.u) {
        l.u.D = A - l.A > 330 ? l.A + 150 : A + 11;
        l.u.ld = loadOf(ttHour(l.u.D), 1);
      }
      TT.list.push(u);
      TT.last[id] = { A, n, u };
      l = TT.last[id];
    }
  }
}
/* rakes stabled at the terminus: dark, empty, always there */
const STABLED = [
  ['P1', 0],
  ['P5', 1],
].map(([t, i]) => {
  const P = new RunPath('C', RAIL.L.C.T[t], RAIL.buf.C, 460);
  return { id: -1 - i, S: SVC.cen, dest: 6 + i, A: 0, D: 0, idle: 1, st: { P, x: P.d(STID.CS.stop + (i ? 0 : 3)), v: 0, dir: 1, st: 3 } };
});
/* start afresh, as if the trains had been running all along */
function ttReset() {
  TT.list = [];
  TT.h = ttHour(TT.t);
  for (const id in SVC) {
    const S = SVC[id],
      H = headway(TT.h) * S.hk;
    TT.last[id] = { A: TT.t - 760 + S.ph * H, n: Math.floor(TT.t / H) + (id === 'fast' ? 1 : 0), u: null };
  }
  ttFill(TT.t + 900);
}
/* where a turn is at time t: { x, v, P, dir, st }  st: 0 coming in, 1 standing at the terminus, 2 on the way out */
function turnAt(u, t, o) {
  if (t < u.A) {
    const q = t - (u.A - u.up.p.T);
    if (q < 0) return null;
    profAt(u.up.p, q, o);
    o.P = u.up.P;
    o.dir = -1;
    o.st = 0;
  } else if (!u.D || t < u.D) {
    o.P = u.dn.P;
    o.x = u.dn.p.X[0];
    o.v = 0;
    o.dir = t < u.A + 26 ? -1 : 1;
    o.st = 1;
  } else {
    const q = t - u.D;
    if (q > u.dn.p.T) return null;
    profAt(u.dn.p, q, o);
    o.P = u.dn.P;
    o.dir = 1;
    o.st = 2;
  }
  return o;
}
/* when a turn stands at (or passes) a platform: { a, d, up, stop } or null */
function callAt(u, S, pf) {
  if (S.k !== u.S.k) return null;
  if (S.kind === 'term') return S === u.S.term && u.pf === pf ? { u, a: u.A, d: u.D || u.A + 130, up: 0, stop: 1 } : null;
  const id = u.S.id,
    up = id === 'slow' ? pf === 2 : id === 'fast' ? pf === 4 : pf === 2,
    dn = id === 'slow' ? pf === 1 : id === 'fast' ? pf === 3 : pf === 1;
  if (!up && !dn) return null;
  const p = up ? u.up.p : u.dn.p,
    t0 = up ? u.A - p.T : u.D;
  if (!up && !u.D) return null;
  const c = p.calls.find(c => c.id === S.id);
  if (c) return { u, a: t0 + c.arr, d: t0 + c.dep, up, stop: 1 };
  /* runs through: when its nose reaches the platform */ const P = (up ? u.up : u.dn).P,
    m = up ? P.d(S.s1) : P.d(S.s0) - RAKEL,
    k = u.S.pass || (u.S.pass = {}),
    key = S.id + pf + u.pf;
  if (k[key] === undefined) {
    let i = 0;
    while (i < p.X.length - 1 && (up ? p.X[i] > m : p.X[i] < m)) i++;
    k[key] = i * RDT;
  }
  return { u, a: t0 + k[key], d: t0 + k[key] + 28, up, stop: 0 };
}
/* the next trains at one platform, soonest first */
function nextTrains(S, pf, n = 2) {
  const o = [];
  for (const u of TT.list) {
    const c = callAt(u, S, pf);
    if (c && c.d > TT.t - 1) o.push(c);
  }
  return o.sort((a, b) => a.a - b.a).slice(0, n);
}
/* ---------- the look: the railway's material plus what the parts of a coach do. iTr = which parts, turn of the wheels, height of the wire, lamps + 8 x destination; iTs = lean of the straps, line (+ shaking), darkness round it ---------- */
const LIVERY = ['#efe5cc', '#47276a', '#e0ae24', '#a6aaa7', '#dba528', '#552a1d', '#ebe2cb', '#9b9e9c'],
  CABL = { value: 1.5 };
const TRV = `{ float cb_=floor(aMv.w/1024.+.0005); int mk_=int(aMv.w-cb_*1024.+.5),bt_=int(iTr.x+.5),kd_=int(mod(aMv.x,16.)+.5),lv_=int(aMv.x/16.+.01); vTr=vec3(iTs.z>=2.?0.:cb_/31.,iTs.w,0.); if(lv_>0) vCol.rgb*=uLiv[int(mod(iTs.z,2.)+.01)*4+lv_-1];
 if(kd_==1){ float c=cos(iTr.y),s=sin(iTr.y); vec2 q=transformed.yz-aMv.yz; transformed.yz=aMv.yz+vec2(q.x*c-q.y*s,q.x*s+q.y*c); }
 else if(kd_==2){ float a=uTime*17.+aMv.z*3.,c=cos(a),s=sin(a); vec2 q=transformed.xz-aMv.yz; transformed.xz=aMv.yz+vec2(q.x*c+q.y*s,-q.x*s+q.y*c); }
 else if(kd_==3){ float d=aMv.y-transformed.y,g=fract(iTs.z)*2.; transformed.x+=d*(iTs.x+.10*g*sin(uTime*2.6+aMv.z)); transformed.z+=d*(iTs.y+.07*g*sin(uTime*2.1+aMv.z*1.7)); }
 else if(kd_>3&&kd_<7){ float h=iTr.z,kz=-sqrt(max(.01,${(PANL * PANL).toFixed(4)}-h*h*.25)); if(kd_==6) transformed.y+=${PANY.toFixed(2)}+h; else { vec2 A=kd_==4?vec2(0.):vec2(kz,h*.5),B=kd_==4?vec2(kz,h*.5):vec2(0.,h),D=(B-A)/${PANL.toFixed(2)}; transformed.y=${PANY.toFixed(2)}+mix(A.y,B.y,aMv.y)-D.x*aMv.z; transformed.z=${PANZ.toFixed(2)}+mix(A.x,B.x,aMv.y)+D.y*aMv.z; } }
 else if(kd_==7){ int l=int(iTr.w+.5); vTr.z=(aMv.y<.5?(l&1):((l>>1)&1))>0?1.:0.; }
 else if(kd_==9){ float b=floor(iTr.w/8.+.01); if(aMv.y<.5) vKuv+=vec2(mod(b,2.)*.5,-floor(b*.5)*${(LEDB.h / 1024).toFixed(5)}); else vKuv.y-=mod(iTs.z,2.)>=1.?${(LEDB.h / 1024).toFixed(5)}:0.; }
 if(mk_!=0&&(mk_&bt_)==0) transformed=vec3(0.,-60.,0.); vCol.a*=1.-.93*iTs.w; }`;
const TRNS = {
  m: null,
  look: 0,
  near: [],
  cap: { ext: 26, int: 10, pan: 26, mid: 60, far: 150 },
  R: { ext: [24, 40, 56, 76], int: [13, 20, 28, 40], mid: [70, 120, 190, 280], far: [520, 850, 1250, 1700] },
  lens: null,
};
function trainMats() {
  const x = {
    u: { uLiv: { value: LIVERY.map(h => new V3(...srgb(h))) }, uCabL: CABL },
    vp: 'attribute vec4 aMv,iTr,iTs; uniform float uTime; uniform vec3 uLiv[8]; varying vec3 vTr;',
    vb: TRV,
    fp: 'varying vec3 vTr; uniform float uCabL;',
    emis: ' totalEmissiveRadiance+=diffuseColor.rgb*vTr.x*uCabL+vCol.rgb*vTr.z*26.;',
    ao: ' reflectedLight.directDiffuse*=1.-vTr.y; reflectedLight.directSpecular*=1.-vTr.y;',
  };
  MAT.train = railMat('train', {}, x);
  MAT.trainPane = railMat(
    'trainP',
    { transparent: true, depthWrite: false },
    Object.assign({}, x, {
      map: 'diffuseColor.rgb=vec3(.018,.026,.026);',
      emis: '',
      norm: ' diffuseColor.a=mix(.20,.88,pow(max(1.-abs(dot(normalize(vViewPosition),normal)),0.),3.5));',
    }),
  );
}
function makeTrainMeshes() {
  trainMats();
  const M = coachMeshes();
  TRNS.m = {};
  for (const k in M) {
    const g = M[k].geo(),
      n = TRNS.cap[k],
      m = new THREE.InstancedMesh(g, k === 'pan' ? MAT.trainPane : MAT.train, n),
      a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4),
      b = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    for (const q of [m.instanceMatrix, a, b]) q.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('iTr', a);
    g.setAttribute('iTs', b);
    m.frustumCulled = false;
    m.castShadow = k === 'ext' || k === 'mid';
    m.receiveShadow = k !== 'pan';
    m.layers.set(LAYER_NOREF);
    if (k === 'pan') m.renderOrder = 40;
    m.count = 0;
    m.visible = false;
    m.userData = { a, b, n: 0, max: n };
    scene.add(m);
    TRNS.m[k] = m;
  }
  /* one lit lens per signal */ const g = new THREE.CircleGeometry(0.098, 14),
    L = (TRNS.lens = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ toneMapped: false }), 48));
  L.setColorAt(0, new C3(1, 1, 1));
  L.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  L.instanceColor.setUsage(THREE.DynamicDrawUsage);
  L.frustumCulled = false;
  L.layers.set(LAYER_NOREF);
  L.count = 0;
  scene.add(L);
  /* the sound of trains asks here where they are */ if (typeof FX !== 'undefined') {
    FX.trains = TRNS.near;
    FX.railAt = (l, s, o) => l.at(s, o);
  }
}
/* how dark it is round a place s: under street bridges and in the tunnel */
function gloom(L, s) {
  for (const c of L.cover)
    if (s > c[0] - 2 && s < c[1] + 2) {
      const long = c[1] >= L.len - 1,
        d = long ? s - c[0] : Math.min(s - c[0], c[1] - s);
      return smooth(-2, long ? 34 : 12, d) * (long ? 1 : 0.78);
    }
  return 0;
}
/* one coach: its frame from the two bogies, so it cuts the corner as a real one does */
const _ta = {},
  _tb = {},
  _tm = new Float32Array(16);
function coachFrame(P, x, c, v, o, fm = FML) {
  const { COLEN, RAKE, PIV } = fm,
    m = x + (c + 0.5) * COLEN,
    flip = c === 0 && RAKE[0] === 'C' ? -1 : 1;
  P.at(m - PIV, _ta);
  P.at(m + PIV, _tb);
  let zx = _tb.x - _ta.x,
    zy = _tb.y - _ta.y,
    zz = _tb.z - _ta.z;
  const l = Math.sqrt(zx * zx + zy * zy + zz * zz) || 1;
  zx /= l;
  zy /= l;
  zz /= l;
  const h = Math.sqrt(zx * zx + zz * zz) || 1;
  /* left of travel */ let xx = zz / h,
    xz = -zx / h;
  const k = Math.min(1, v / 9),
    r = (Math.sin(m * 0.113 + c * 1.7) + 0.6 * Math.sin(m * 0.271 + c)) * 0.0034 * k,
    bn = (Math.sin(m * 0.9 + c * 2) + Math.sin(m * 0.37 + c)) * 0.0022 * k,
    cr = Math.cos(r),
    sr = Math.sin(r);
  const yx = zy * xz,
    yy = zz * xx - zx * xz,
    yz = -zy * xx;
  /* y = z x x */ const X = [xx * cr + yx * sr, yy * sr, xz * cr + yz * sr],
    Y = [yx * cr - xx * sr, yy * cr, yz * cr - xz * sr];
  o[0] = X[0] * flip;
  o[1] = X[1] * flip;
  o[2] = X[2] * flip;
  o[3] = 0;
  o[4] = Y[0];
  o[5] = Y[1];
  o[6] = Y[2];
  o[7] = 0;
  o[8] = zx * flip;
  o[9] = zy * flip;
  o[10] = zz * flip;
  o[11] = 0;
  o[12] = (_ta.x + _tb.x) / 2;
  o[13] = (_ta.y + _tb.y) / 2 + bn;
  o[14] = (_ta.z + _tb.z) / 2;
  o[15] = 1;
  o.s = (_ta.s + _tb.s) / 2;
  o.yaw = Math.atan2(zx, zz);
  o.flip = flip;
  return o;
}
const trainEnd = (u, st) => (st.dir < 0 ? 0 : u.S.fm.NCO - 1); /* the coach that leads */
/* ---------- every frame: where is what, and how finely is it drawn ---------- */
function drawTrains(dt) {
  if (!TRNS.m) return;
  if (RAIL.ug) {
    TRNS.near.length = 0;
    TRNS.beam = [];
    for (const k in TRNS.m) TRNS.m[k].visible = false;
    TRNS.lens.visible = false;
    for (const u of TT.list) if (u.S.k !== 'M') u.shown = false;
    return;
  }
  const M = TRNS.m,
    q = Q.level,
    C = camera.position,
    cx = C.x,
    cz = C.z,
    fx = Math.tan((camera.fov * PI) / 360) * camera.aspect * 1.06,
    RX = TRNS.R.ext[q],
    RI = TRNS.R.int[q],
    RM = TRNS.R.mid[q],
    RF = TRNS.R.far[q];
  for (const k in M) M[k].userData.n = 0;
  TRNS.near.length = 0;
  TRNS.beam = [];
  const put = (k, m, a, b) => {
      const U = M[k].userData;
      if (U.n >= U.max) return false;
      const i = U.n++;
      M[k].instanceMatrix.array.set(m, i * 16);
      U.a.array.set(a, i * 4);
      U.b.array.set(b, i * 4);
      return true;
    },
    A = [0, 0, 0, 0],
    B = [0, 0, 0, 0];
  for (const u of STABLED.concat(TT.list)) {
    if (u.S.k === 'M') {
      u.shown = false;
      continue;
    }
    const st = u.idle ? u.st : turnAt(u, TT.t, u.st || (u.st = {}));
    u.on = !!st;
    if (!st) continue;
    const P = st.P,
      mid = P.at(st.x + RAKEL / 2, _ta),
      dm = hyp(mid.x - cx, mid.z - cz);
    u.dc = dm;
    if (dm > RF + 130) {
      u.shown = false;
      continue;
    }
    u.shown = true;
    if (!u.idle) {
      const q = u.fx || (u.fx = { l: P, s: 0, n: 12, v: 0 });
      q.l = P;
      q.s = st.x + RAKEL;
      q.v = st.v;
      TRNS.near.push(q);
    }
    const lead = trainEnd(u, st),
      v = st.v,
      acc = v - (u.v0 ?? v);
    u.v0 = v;
    u.acc = damp(u.acc || 0, dt > 0 ? clamp(acc / dt, -1.2, 1.2) : 0, 4, dt);
    if (!u.fr) u.fr = Array.from({ length: NCO }, () => new Float32Array(16));
    let py = null;
    for (let c = 0; c < NCO; c++) {
      const F = coachFrame(P, st.x, c, v, u.fr[c]),
        d = hyp(F[12] - cx, F[14] - cz);
      F.d = d;
      const yw = F.yaw,
        dy = py === null ? 0 : wrapA(yw - py);
      py = yw;
      if (F.s > P.L.end + 62) {
        F.d = 9e3;
        continue;
      }
      const f = (F[12] - cx) * camF.x + (F[14] - cz) * camF.z,
        sd = Math.abs((F[12] - cx) * camF.z - (F[14] - cz) * camF.x),
        seen = f > -12 && sd < Math.max(0, f + 12) * fx + 13;
      F.seen = seen;
      if (!seen && d > 46) continue;
      const dk = gloom(P.L, F.s),
        t = RAKE[c],
        cab = t === 'C';
      A[0] = coachBits(t, RCLS[c]);
      A[1] = ((st.x * F.flip) / WR) % TAU;
      A[2] = t === 'M' ? P.L.y(F.s) + wireAt(P.L, F.s)[0] - F[13] - PANY : 0.8;
      A[3] = (cab && !u.idle ? (c === lead ? 1 : 2) : 0) + 8 * (st.dir < 0 ? u.S.home : u.dest);
      B[0] = clamp((((dy / COLEN) * v * v) / 9.8) * F.flip * 1.6, -0.4, 0.4);
      B[1] = clamp((-(u.acc || 0) / 9.8) * F.flip * 1.5, -0.2, 0.2);
      B[2] = (u.S.k === 'C' ? 1 : 0) + Math.min(0.49, v / 30);
      B[3] = dk;
      if (u.idle) B[2] += 2;
      if (d < RX) {
        put('ext', F, A, B) || put('mid', F, A, B);
        if (d < RI && seen) put('int', F, A, B);
        if (seen) put('pan', F, A, B);
      } else if (d < RM) put('mid', F, A, B) || put('far', F, A, B);
      else if (d < RF) put('far', F, A, B);
      if (cab && d < 700 && dk < 0.97 && !u.idle) TRNS.beam.push(F, c === lead ? 1 : 0, dk);
    }
  }
  for (const k in M) {
    const m = M[k],
      U = m.userData;
    m.count = U.n;
    m.visible = U.n > 0;
    if (!U.n) continue;
    for (const [a, w] of [
      [m.instanceMatrix, 16],
      [U.a, 4],
      [U.b, 4],
    ]) {
      a.clearUpdateRanges();
      a.addUpdateRange(0, U.n * w);
      a.needsUpdate = true;
    }
  }
  if (M.ext) M.ext.castShadow = q > 0;
  drawSignals(cx, cz);
}
/* ---------- colour light signals: red behind a train, then yellow, then green; at the terminus red until it is time to go ---------- */
const ASPECT = [
    [3.2, 0.1, 0.05],
    [3.0, 1.35, 0.1],
    [0.08, 2.5, 1.0],
  ],
  _so = {};
RAIL.sigT = 0;
function setSignals() {
  for (const q of RAIL.sig) {
    const L = RAIL.L[q.k],
      term = q.d > 0 && q.s < 300;
    let gap = 9e3,
      go = false;
    for (const u of TT.list) {
      if (!u.on || u.S.k !== q.k) continue;
      const st = u.st,
        P = st.P,
        a = P.s(st.x),
        b = P.s(st.x + RAKEL),
        near = clamp(q.s, a, b);
      if (term && st.st === 1) {
        if (Math.abs(P.f(q.s - 40) - L.T[q.t](q.s - 40)) < 1 && u.D && TT.t > u.D - 9) go = true;
        continue;
      }
      if (st.dir !== q.d && !(term && st.st !== 1)) continue;
      const ahead = q.d > 0 ? a - q.s : q.s - b,
        run = q.d > 0 ? b - q.s : q.s - a;
      if (run <= 0) continue;
      if (Math.abs(P.f(near) - L.T[q.t](near)) > 1.2 && Math.abs(P.f(q.d > 0 ? a : b) - L.T[q.t](q.d > 0 ? a : b)) > 1.2) continue;
      gap = Math.min(gap, Math.max(0, ahead));
    }
    q.a = term ? (go && gap > 380 ? (gap > 900 ? 2 : 1) : 0) : gap < 420 ? 0 : gap < 900 ? 1 : 2;
  }
}
function drawSignals(cx, cz) {
  if (TT.t > RAIL.sigT || TT.t < RAIL.sigT - 2) {
    RAIL.sigT = TT.t + 0.5;
    setSignals();
  }
  const L = TRNS.lens;
  let n = 0;
  for (const q of RAIL.sig) {
    const Li = RAIL.L[q.k];
    if (Li.covered(q.s)) continue;
    const p = sigLamp(q, q.a, _so),
      d = hyp(p.x - cx, p.z - cz);
    if (d > 620) continue;
    const yaw = Math.atan2(-p.dx * q.d, -p.dz * q.d);
    if ((cx - p.x) * Math.sin(yaw) + (cz - p.z) * Math.cos(yaw) < 0) continue;
    _wm.makeRotationY(yaw).setPosition(p.x + Math.sin(yaw) * 0.015, p.y, p.z + Math.cos(yaw) * 0.015);
    L.instanceMatrix.array.set(_wm.elements, n * 16);
    const c = ASPECT[q.a];
    L.instanceColor.setXYZ(n, c[0], c[1], c[2]);
    n++;
    VR.glow.add(p.x + Math.sin(yaw) * 0.2, p.y, p.z + Math.cos(yaw) * 0.2, 0.42, c[0] * 0.34, c[1] * 0.34, c[2] * 0.34);
    if (n >= 48) break;
  }
  L.count = n;
  L.visible = n > 0;
  if (n) {
    L.instanceMatrix.needsUpdate = L.instanceColor.needsUpdate = true;
  }
}
/* glare of the headlamps and the glow of the tail lamps; a pool of light on the track ahead */
function trainGlows() {
  const G = VR.glow,
    C = camera.position,
    bm = VR.beam,
    fl = TODCUR.flare ?? 1;
  for (let i = 0; i < (TRNS.beam || []).length; i += 3) {
    const F = TRNS.beam[i],
      on = TRNS.beam[i + 1],
      P = (x, y, z) => {
        _v1.set(F[0] * x + F[4] * y + F[8] * z + F[12], F[1] * x + F[5] * y + F[9] * z + F[13], F[2] * x + F[6] * y + F[10] * z + F[14]);
        return _v1;
      },
      dx = C.x - F[12],
      dz = C.z - F[14],
      dl = hyp(dx, dz) || 1,
      f = (dx * F[8] + dz * F[10]) / dl;
    if (f < 0.05) continue;
    for (const s of [-1, 1]) {
      if (on) {
        const p = P(s * 1.02, 1.4, 10.02),
          k = Math.pow(f, 1.5) * fl * (0.35 + 0.65 * smooth(8, 60, dl));
        G.add(p.x, p.y, p.z, 0.85, 2.3 * k, 2.2 * k, 1.9 * k);
      } else {
        const p = P(s * 0.74, 1.4, 10.02);
        G.add(p.x, p.y, p.z, 0.4, 1.1 * f, 0.06 * f, 0.03 * f);
      }
    }
    if (on) {
      const p = P(0, 3.42, 9.62);
      G.add(p.x, p.y, p.z, 0.55, 1.2 * fl, 1.15 * fl, 1.0 * fl);
      if (bm && bm.n < bm.max && dl < 170) {
        _wm.set(
          F[0] * 6,
          0,
          F[8] * 30,
          F[12] + F[8] * 9.6,
          0,
          1,
          0,
          F[13] - 0.1 + F[9] * 9.6,
          F[2] * 6,
          0,
          F[10] * 30,
          F[14] + F[10] * 9.6,
          0,
          0,
          0,
          1,
        );
        bm.m.instanceMatrix.array.set(_wm.elements, bm.n++ * 16);
      }
    }
  }
}
/* ---------- the boards show the real next trains of the station the player is nearest to ---------- */
const NEXTT = ['पुढील स्थानक', 'अगला स्टेशन', 'NEXT STATION'],
  STOPT = ['स्थानक', 'स्टेशन', 'STATION'],
  THRU = ['न थांबणारी जलद गाडी', 'तेज़ गाड़ी नहीं रुकेगी', 'FAST TRAIN, NOT STOPPING'],
  TICK = {
    0: ['पिवळ्या रेषेच्या मागे उभे राहा', 'कृपया पीली रेखा के पीछे खड़े रहें', 'STAND BEHIND THE YELLOW LINE'],
    1: ['रूळ ओलांडू नका, पुलाचा वापर करा', 'पटरी पार न करें, पुल का प्रयोग करें', 'NEVER CROSS THE TRACKS, USE THE BRIDGE'],
  };
function boardRows(S) {
  const R = [];
  for (const T of S.plat)
    for (const p of [T.nl, T.nr])
      if (p) {
        const c = nextTrains(S, p, 1)[0];
        if (!c) {
          R[p - 1] = null;
          continue;
        }
        const w = (S.kind === 'term' ? c.d : c.a) - TT.t,
          in_ = c.a <= TT.t,
          m = Math.ceil(w / 60);
        R[p - 1] = {
          dest: c.stop ? RDEST[c.up ? c.u.S.home : c.u.dest] : THRU,
          mode: c.u.S.mode,
          cars: NCO,
          min: !c.stop
            ? w < 25
              ? 'PASSING'
              : m + ' min'
            : S.kind !== 'term' && in_
              ? 'AT PLATFORM'
              : w < 18
                ? S.kind === 'term'
                  ? 'DEPARTING'
                  : 'ARRIVING'
                : m + ' min',
        };
      }
  return R;
}
/* the station whose name a train shows inside: where it stands, or the next one */
function trainNext(u) {
  const st = u.st,
    t = TT.t;
  if (!st) return null;
  if (st.st === 1) return [u.S.term, 1];
  const p = st.st ? u.dn.p : u.up.p,
    q = st.st ? t - u.D : t - (u.A - p.T);
  for (const c of p.calls) {
    if (q < c.arr) return [STID[c.id], 0];
    if (q < c.dep) return [STID[c.id], 1];
  }
  return st.st ? null : [u.S.term, 0];
}
function boardsTick(dt) {
  if (!LED.g) return;
  LED.t += dt;
  if ((LED.w = (LED.w || 0) - dt) > 0) return;
  LED.w = 0.5;
  let S = null,
    b = 420;
  for (const s of STN) {
    const p = s.L.at(clamp(railAt(PL.x, PL.z, 260, _g3).L === s.L ? _g3.s : (s.s0 + s.s1) / 2, s.s0, s.s1), 0, _so),
      d = hyp(p.x - PL.x, p.z - PL.z);
    if (d < b) {
      b = d;
      S = s;
    }
  }
  if (!S) return;
  LED.S = S;
  let tr = [null, null];
  for (const u of TT.list)
    if (u.on && u.shown && u.S.k !== 'M') {
      const i = u.S.k === 'C' ? 1 : 0;
      if (!tr[i] || u.dc < tr[i].dc) tr[i] = u;
    }
  const l = Math.floor(LED.t / 3) % 3,
    rows = boardRows(S),
    h = typeof DAY !== 'undefined' ? DAY.h : 18.4,
    clock = String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.floor(((h % 1) * 60) / 5) * 5).padStart(2, '0'),
    run = tr.map(u => {
      if (!u) return '';
      const n = trainNext(u);
      return n
        ? (n[1] ? '' : NEXTT[l] + ':  ') + [n[0].mr, n[0].hi, n[0].short || n[0].en][l]
        : [u.S.mode === 'F' ? 'जलद' : 'धीमी', u.S.mode === 'F' ? 'तेज़' : 'धीमी', u.S.mode === 'F' ? 'FAST' : 'SLOW'][l] +
            '  ·  ' +
            RDEST[u.dest][l];
    }),
    key = l + clock + JSON.stringify(rows) + run;
  if (key === LED.key) return;
  LED.key = key;
  paintLed(rows, clock, TICK[Math.floor(LED.t / 9) % 2][l], run);
}
/* ---------- the clock of the railway, and the day's jumps ---------- */
function ttStep(dt) {
  TT.t += dt;
  const h = ttHour(TT.t);
  if (TT.h === null || (Math.abs(wrapA(((h - TT.h) / 12) * PI)) > 0.12 && !TT.ride)) ttReset();
  TT.h = h;
  if (TT.last.slow.A < TT.t + 700) {
    ttFill(TT.t + 900);
  }
  if (TT.list.length > 60 || (TT.sweep = (TT.sweep || 0) - dt) < 0) {
    TT.sweep = 5;
    TT.list = TT.list.filter(u => !u.D || TT.t < u.D + u.dn.p.T + 2);
  }
}
HOOK.load.push(async () => {
  await new Promise(r => setTimeout(r, 0));
  makeTrainMeshes();
  ttReset();
});
HOOK.sim.push(dt => ttStep(dt));
updateTrains = function (dt) {
  if (!GAME.on) ttStep(dt);
  boardsTick(dt);
};
{
  const f = vrEnd;
  vrEnd = function () {
    drawTrains(FDT);
    trainGlows();
    f();
  };
}
