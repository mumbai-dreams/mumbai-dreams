/* ============================================================
   00  CORE HELPERS
   ============================================================ */
'use strict';
const PI = Math.PI,
  TAU = PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sat = v => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => {
  v = sat((v - a) / (b - a));
  return v * v * (3 - 2 * v);
};
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const wrapA = a => {
  a = (a + PI) % TAU;
  return a < 0 ? a + PI : a - PI;
};
const dampA = (a, b, k, dt) => a + wrapA(b - a) * (1 - Math.exp(-k * dt));
const hyp = Math.hypot;
/* small seeded random generator so the city is identical on every load */
function RNG(seed) {
  let s = seed >>> 0;
  const f = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.r = (a, b) => a + (b - a) * f();
  f.i = (a, b) => Math.floor(a + (b - a + 1) * f());
  f.p = a => a[Math.floor(f() * a.length)];
  f.b = p => f() < p;
  return f;
}
const hash = n => {
  n |= 0;
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
const $ = id => document.getElementById(id);

/* growable typed array */
class Buf {
  constructor(T, n = 1024) {
    this.T = T;
    this.a = new T(n);
    this.n = 0;
  }
  need(k) {
    if (this.n + k > this.a.length) {
      const b = new this.T(Math.max(this.a.length * 2, this.n + k));
      b.set(this.a);
      this.a = b;
    }
  }
  push(...v) {
    this.need(v.length);
    for (let i = 0; i < v.length; i++) this.a[this.n++] = v[i];
  }
  p1(a) {
    if (this.n + 1 > this.a.length) this.need(1);
    this.a[this.n++] = a;
  }
  p2(a, b) {
    if (this.n + 2 > this.a.length) this.need(2);
    const A = this.a;
    A[this.n++] = a;
    A[this.n++] = b;
  }
  p3(a, b, c) {
    if (this.n + 3 > this.a.length) this.need(3);
    const A = this.a;
    A[this.n++] = a;
    A[this.n++] = b;
    A[this.n++] = c;
  }
  p4(a, b, c, d) {
    if (this.n + 4 > this.a.length) this.need(4);
    const A = this.a;
    A[this.n++] = a;
    A[this.n++] = b;
    A[this.n++] = c;
    A[this.n++] = d;
  }
  out() {
    return this.a.slice(0, this.n);
  }
}

/* ============================================================
   MAP DATA  (real OpenStreetMap roads + coastline, (x east, z south) in metres)
   ============================================================ */
const MAP = (() => {
  const D = MAPDATA,
    S = D.S;
  const dec = (s, T) => {
    const b = atob(s),
      u = new Uint8Array(b.length);
    for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    return new T(u.buffer);
  };
  /* rings: counts + int16 pairs -> array of Float32Array [x,z,x,z..]; ring order keeps the inside on the left in (east,north) */
  const rings = (cnt, s) => {
    const p = dec(s, Int16Array),
      out = [];
    let k = 0;
    for (const c of cnt) {
      const r = new Float32Array(c * 2);
      for (let i = 0; i < c; i++) {
        r[i * 2] = p[k++] / S;
        r[i * 2 + 1] = -p[k++] / S;
      }
      out.push(r);
    }
    return out;
  };
  const M = {};
  M.land = rings(D.land[0], D.land[1])[0];
  M.tetra = rings(D.tet[0], D.tet[1]);
  M.beach = rings(D.beach[0], D.beach[1]);
  M.blocks = rings(dec(D.blk[0], Uint16Array), D.blk[1]);
  M.btype = dec(D.blk[2], Uint8Array);
  M.medians = rings(dec(D.med[0], Uint16Array), D.med[1]);
  M.infill = rings(dec(D.inf[0], Uint16Array), D.inf[1]);
  M.infF = dec(D.inf[2], Uint8Array);
  const b = D.bld,
    bx = dec(b.x, Int16Array),
    bn = dec(b.n, Int16Array),
    ba = dec(b.a, Uint16Array),
    bw = dec(b.w, Uint8Array),
    bd = dec(b.d, Uint8Array);
  M.nb = bx.length;
  M.bx = Float32Array.from(bx, v => v / S);
  M.bz = Float32Array.from(bn, v => -v / S);
  M.bYaw = Float32Array.from(ba, v => (v / 65536) * TAU + PI / 2);
  M.bw = Float32Array.from(bw, v => v / 4);
  M.bd = Float32Array.from(bd, v => v / 4);
  M.bf = dec(b.f, Uint8Array);
  const sz = dec(b.s, Uint8Array);
  M.bs = Uint8Array.from(sz, v => v & 15);
  M.bzn = Uint8Array.from(sz, v => v >> 4);
  M.bg = dec(b.g, Uint8Array);
  const g = D.gr,
    gx = dec(g.x, Int16Array),
    gn = dec(g.n, Int16Array);
  M.nx = Float32Array.from(gx, v => v / S);
  M.nz = Float32Array.from(gn, v => -v / S);
  const ea = dec(g.a, Uint16Array),
    eb = dec(g.b, Uint16Array),
    ec = dec(g.c, Uint8Array),
    em = dec(g.m, Uint8Array),
    ek = dec(g.k, Uint16Array),
    ep = dec(g.p, Int16Array);
  const HW = [
    [6.4, 7.6],
    [5.4, 6.6],
    [4.6, 5.6],
    [3.5, 3.9],
    [2.9, 3.1],
    [3.6, 4.2],
    [8, 8],
  ];
  M.names = D.names;
  M.edges = [];
  let k = 0;
  for (let i = 0; i < ea.length; i++) {
    const n = ek[i],
      p = new Float32Array((n + 2) * 2);
    p[0] = M.nx[ea[i]];
    p[1] = M.nz[ea[i]];
    for (let j = 0; j < n; j++) {
      p[2 + j * 2] = ep[k++] / S;
      p[3 + j * 2] = -ep[k++] / S;
    }
    p[2 + n * 2] = M.nx[eb[i]];
    p[3 + n * 2] = M.nz[eb[i]];
    const cls = ec[i] & 7,
      two = (ec[i] >> 3) & 1,
      s = new Float32Array(n + 2);
    for (let j = 1; j < n + 2; j++) s[j] = s[j - 1] + hyp(p[j * 2] - p[j * 2 - 2], p[j * 2 + 1] - p[j * 2 - 1]);
    M.edges.push({
      i,
      a: ea[i],
      b: eb[i],
      cls,
      two,
      name: em[i],
      p,
      s,
      len: s[n + 1],
      hw: cls === 0 && D.names[em[i]] === 'Marine Drive' ? 6.1 : HW[cls][two],
    });
  }
  const pts = (o, extra) => {
    const x = dec(o.x, Int16Array),
      n = dec(o.n, Int16Array);
    return { n: x.length, x: Float32Array.from(x, v => v / S), z: Float32Array.from(n, v => -v / S) };
  };
  M.lamps = pts(D.lamp);
  M.lamps.yaw = Float32Array.from(dec(D.lamp.a, Uint8Array), v => (v / 256) * TAU + PI / 2);
  M.lamps.t = dec(D.lamp.t, Uint8Array);
  M.trees = pts(D.tree);
  M.trees.t = dec(D.tree.t, Uint8Array);
  M.trees.s = Float32Array.from(dec(D.tree.s, Uint8Array), v => v / 100);
  M.props = pts(D.prop);
  M.props.yaw = Float32Array.from(dec(D.prop.a, Uint16Array), v => (v / 65536) * TAU + PI / 2);
  M.props.t = dec(D.prop.t, Uint8Array);
  M.props.w = Float32Array.from(dec(D.prop.w, Uint8Array), v => v / 10);
  {
    const p = dec(D.rail[1], Int16Array);
    let j = 0;
    M.rails = D.rail[0].map(c => {
      const r = new Float32Array(c * 2);
      for (let i = 0; i < c; i++) {
        r[i * 2] = p[j++] / S;
        r[i * 2 + 1] = -p[j++] / S;
      }
      return r;
    });
  }
  return M;
})();
/* styles / zones used by the plot data */
const STY = { deco: 0, col: 1, goth: 2, chawl: 3, plain: 4, office: 5, glass: 6, ware: 7 };
const ZN = {
  marine: 0,
  church: 1,
  nariman: 2,
  cuffe: 3,
  colaba: 4,
  fort: 5,
  ballard: 6,
  bazaar: 7,
  opera: 8,
  malabar: 9,
  dock: 10,
  back: 11,
};
const PLACES = [
  /* neighbourhood labels: x, z(south), english, devanagari */ [560, 1760, 'Colaba', 'कुलाबा'],
  [-330, 2080, 'Cuffe Parade', 'कफ परेड'],
  [-240, 920, 'Nariman Point', 'नरिमन पॉइंट'],
  [150, 60, 'Churchgate', 'चर्चगेट'],
  [880, 120, 'Fort', 'फोर्ट'],
  [1060, -560, 'CSMT', 'छ. शि. म. टर्मिनस'],
  [1500, -160, 'Ballard Estate', 'बॅलार्ड इस्टेट'],
  [0, -860, 'Marine Lines', 'मरीन लाईन्स'],
  [420, -1000, 'Dhobi Talao', 'धोबी तलाव'],
  [560, -1650, 'Kalbadevi', 'काळबादेवी'],
  [1010, -1330, 'Crawford Market', 'क्रॉफर्ड मार्केट'],
  [-200, -1850, 'Girgaon', 'गिरगाव'],
  [-640, -1800, 'Charni Road', 'चर्नी रोड'],
  [-1450, -2230, 'Girgaon Chowpatty', 'गिरगाव चौपाटी'],
  [-2250, -2250, 'Malabar Hill', 'मलबार हिल'],
  [-2950, -1500, 'Walkeshwar', 'वाळकेश्वर'],
  [-1050, -2420, 'Opera House', 'ऑपेरा हाऊस'],
  [100, -2380, 'Khetwadi', 'खेतवाडी'],
  [820, -2080, 'Pydhonie', 'पायधुनी'],
  [1400, -2050, 'Masjid Bunder', 'मस्जिद बंदर'],
  [980, 1390, 'Gateway of India', 'गेटवे ऑफ इंडिया'],
  [790, 1010, 'Regal Circle', 'रीगल सर्कल'],
  [420, 560, 'Oval Maidan', 'ओव्हल मैदान'],
  [690, 270, 'Flora Fountain', 'हुतात्मा चौक'],
  [-3230, -900, 'Malabar Point', 'मलबार पॉइंट'],
];
const ROAD_DEV = {
  'Marine Drive': 'मरीन ड्राइव्ह',
  'Veer Nariman Road': 'वीर नरिमन रोड',
  'D N Road': 'डी. एन. रोड',
  'M G Road': 'एम. जी. रोड',
  'Mahatma Gandhi Road': 'महात्मा गांधी रोड',
  'Colaba Causeway': 'कुलाबा कॉजवे',
  'Maharshi Karve Road': 'महर्षी कर्वे रोड',
  'Madame Cama Road': 'मादाम कामा रोड',
  'Princess Street': 'प्रिन्सेस स्ट्रीट',
  'Kalbadevi Road': 'काळबादेवी रोड',
  'S V P Road': 'एस. व्ही. पी. रोड',
  'Walkeshwar Road': 'वाळकेश्वर रोड',
  "P D'Mello Road": 'पी. डिमेलो रोड',
  'Mohammed Ali Road': 'मोहम्मद अली रोड',
  'Sea Link': 'सागरी सेतू',
  'Apollo Bunder': 'अपोलो बंदर',
  'S B Singh Marg': 'शहीद भगतसिंग मार्ग',
  'Mahapalika Marg': 'महापालिका मार्ग',
  'Lokmanya Tilak Marg': 'लोकमान्य टिळक मार्ग',
  'J S S Road': 'जे. एस. एस. रोड',
  'Wodehouse Road': 'वुडहाऊस रोड',
  'Cuffe Parade': 'कफ परेड',
  'Ridge Road': 'रिज रोड',
  'Jamshedji Tata Road': 'जमशेटजी टाटा रोड',
  'Ballard Road': 'बॅलार्ड रोड',
  'Regal Circle': 'रीगल सर्कल',
};

/* point in ring */
function inRing(r, x, z) {
  let c = false;
  const n = r.length;
  for (let i = 0, j = n - 2; i < n; j = i, i += 2) {
    const zi = r[i + 1],
      zj = r[j + 1];
    if (zi > z !== zj > z && x < ((r[j] - r[i]) * (z - zi)) / (zj - zi) + r[i]) c = !c;
  }
  return c;
}
/* generic uniform grid of item ids */
class Grid {
  constructor(cs) {
    this.cs = cs;
    this.m = new Map();
  }
  key(i, j) {
    return (i + 4096) * 8192 + (j + 4096);
  }
  addBox(x0, z0, x1, z1, id) {
    const c = this.cs;
    for (let i = Math.floor(x0 / c); i <= Math.floor(x1 / c); i++)
      for (let j = Math.floor(z0 / c); j <= Math.floor(z1 / c); j++) {
        const k = this.key(i, j);
        let a = this.m.get(k);
        if (!a) this.m.set(k, (a = []));
        a.push(id);
      }
  }
  at(x, z) {
    return this.m.get(this.key(Math.floor(x / this.cs), Math.floor(z / this.cs)));
  }
  cell(i, j) {
    return this.m.get(this.key(i, j));
  }
}
/* land / block lookups */
const blockGrid = new Grid(32),
  blockBox = [];
MAP.blocks.forEach((r, i) => {
  let a = 1e9,
    b = 1e9,
    c = -1e9,
    d = -1e9;
  for (let k = 0; k < r.length; k += 2) {
    a = Math.min(a, r[k]);
    c = Math.max(c, r[k]);
    b = Math.min(b, r[k + 1]);
    d = Math.max(d, r[k + 1]);
  }
  blockBox.push([a, b, c, d]);
  blockGrid.addBox(a, b, c, d, i);
});
const medOff = MAP.blocks.length;
const medBox = [];
MAP.medians.forEach((r, i) => {
  let a = 1e9,
    b = 1e9,
    c = -1e9,
    d = -1e9;
  for (let k = 0; k < r.length; k += 2) {
    a = Math.min(a, r[k]);
    c = Math.max(c, r[k]);
    b = Math.min(b, r[k + 1]);
    d = Math.max(d, r[k + 1]);
  }
  medBox.push([a, b, c, d]);
  blockGrid.addBox(a, b, c, d, medOff + i);
});
function blockAt(x, z) {
  const l = blockGrid.at(x, z);
  if (!l) return -1;
  for (const i of l) {
    const B = i < medOff ? blockBox[i] : medBox[i - medOff];
    if (x < B[0] || x > B[2] || z < B[1] || z > B[3]) continue;
    if (inRing(i < medOff ? MAP.blocks[i] : MAP.medians[i - medOff], x, z)) return i;
  }
  return -1;
}
const CURB = 0.17,
  SEA_Y = -2.7;
/* places where later files plug in without touching the ones before them:
   load() once while loading · sim(dt) every simulation step · draw(dt) every frame, before the picture is drawn ·
   key(code) returns true when it used the key · act() returns { txt, fn } for the E prompt, or nothing · save[name] = { get, set } */
const HOOK = { load: [], sim: [], draw: [], key: [], act: [], save: {} };
