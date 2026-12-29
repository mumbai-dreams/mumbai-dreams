/* ============================================================
   17a  THE SOUND WORKSHOP. Nothing here is a recording: every loop and every knock is worked out once, from what makes
        the real sound (drops, bubbles, exhaust pulses, throats, bells), while the game loads.
        Plain arithmetic only, so the same code runs in a Worker (loading is not slowed down), in the page when a Worker is
        not allowed, and in Node for measuring (build/sndlab.js).
        WORKS.push(function (T, make) { make.name = () => ({ r: rate, c: [samples, ...], loop: true }); })  adds sounds from any file
   ============================================================ */
const WORKS = [];
function SOUNDTOOLS() {
  const TAU = Math.PI * 2,
    F = n => new Float32Array(n),
    clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t;
  const rng = seed => {
    let s = seed >>> 0;
    const f = () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    f.r = (a, b) => a + (b - a) * f();
    f.lg = (a, b) => a * Math.pow(b / a, f());
    f.p = a => a[(f() * a.length) | 0];
    f.n = () => f() * 2 - 1;
    return f;
  };
  /* one second-order filter over a whole sound. wrap: go round twice, so that the end of a loop runs on into its start */
  function bq(x, type, f, q, r, g = 0, wrap = true) {
    const w = (TAU * Math.min(f, r * 0.49)) / r,
      c = Math.cos(w),
      al = Math.sin(w) / (2 * q),
      A = Math.pow(10, g / 40);
    let b0, b1, b2, a0, a1, a2;
    if (type === 'lp') {
      b1 = 1 - c;
      b0 = b2 = b1 / 2;
    } else if (type === 'hp') {
      b1 = -1 - c;
      b0 = b2 = -b1 / 2;
    } else if (type === 'bp') {
      b0 = al;
      b1 = 0;
      b2 = -al;
    }
    if (type === 'pk') {
      b0 = 1 + al * A;
      b1 = -2 * c;
      b2 = 1 - al * A;
      a0 = 1 + al / A;
      a1 = b1;
      a2 = 1 - al / A;
    } else if (type === 'ls' || type === 'hs') {
      const k = 2 * Math.sqrt(A) * al,
        s = type === 'ls' ? 1 : -1;
      b0 = A * (A + 1 - s * (A - 1) * c + k);
      b1 = s * 2 * A * (A - 1 - s * (A + 1) * c);
      b2 = A * (A + 1 - s * (A - 1) * c - k);
      a0 = A + 1 + s * (A - 1) * c + k;
      a1 = -s * 2 * (A - 1 + s * (A + 1) * c);
      a2 = A + 1 + s * (A - 1) * c - k;
    } else {
      a0 = 1 + al;
      a1 = -2 * c;
      a2 = 1 - al;
    }
    b0 /= a0;
    b1 /= a0;
    b2 /= a0;
    a1 /= a0;
    a2 /= a0;
    let x1 = 0,
      x2 = 0,
      y1 = 0,
      y2 = 0;
    const n = x.length;
    if (wrap)
      for (let i = Math.max(0, n - Math.round(r * 0.5)); i < n; i++) {
        const v = x[i],
          y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
        x2 = x1;
        x1 = v;
        y2 = y1;
        y1 = y;
      }
    for (let i = 0; i < n; i++) {
      const v = x[i],
        y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      x2 = x1;
      x1 = v;
      y2 = y1;
      y1 = y;
      x[i] = y;
    }
    return x;
  }
  /* a struck thing: one decaying tone added at sample i; t60 = seconds to fall by 60 dB. ring: past the end go on at the start */
  function ding(x, i, f, t60, a, r, wrap = true, ph = 0) {
    if (f > r * 0.47) return;
    const n = x.length,
      k = Math.exp(-6.9078 / (t60 * r)),
      w = (TAU * f) / r,
      c = 2 * k * Math.cos(w),
      kk = k * k;
    let L = Math.min(n, (t60 * r * 1.05) | 0),
      s2 = (a * Math.sin(ph - w)) / k,
      s1 = a * Math.sin(ph);
    i |= 0;
    for (let j = 0; j < L; j++, i++) {
      if (i >= n) {
        if (!wrap) return;
        i -= n;
      }
      x[i] += s1;
      const s = c * s1 - kk * s2;
      s2 = s1;
      s1 = s;
    }
  }
  /* a bubble: a tone that climbs a little as it dies */
  function bub(x, i, f, t60, a, r, up = 0.12, wrap = true) {
    const n = x.length,
      L = (t60 * r) | 0,
      k = Math.exp(-6.9078 / (t60 * r));
    let ph = 0,
      e = a;
    i |= 0;
    for (let j = 0; j < L; j++, i++) {
      if (i >= n) {
        if (!wrap) return;
        i -= n;
      }
      ph += (TAU * f * (1 + (up * j) / L)) / r;
      x[i] += Math.sin(ph) * e * Math.min(1, j / 12);
      e *= k;
    }
  }
  /* a short scrap of noise, dull (0) to sharp (1) */
  function puff(x, i, ms, a, tone, r, R, wrap = true, at = 0) {
    const n = x.length,
      L = (ms * 0.001 * r * 3) | 0,
      k = Math.exp(-1 / (ms * 0.001 * r)),
      A = Math.max(1, at * 0.001 * r);
    let e = a,
      l = 0,
      p = 0;
    i |= 0;
    for (let j = 0; j < L; j++, i++) {
      if (i >= n) {
        if (!wrap) return;
        i -= n;
      }
      const w = R() * 2 - 1;
      l += (w - l) * (0.04 + 0.9 * tone * tone);
      const h = l - p * tone;
      p = l;
      x[i] += h * e * Math.min(1, j / A) * (1.6 - 0.6 * tone);
      e *= k;
    }
  }
  function fft(re, im, inv) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let b = n >> 1;
      for (; j & b; b >>= 1) j ^= b;
      j ^= b;
      if (i < j) {
        let t = re[i];
        re[i] = re[j];
        re[j] = t;
        t = im[i];
        im[i] = im[j];
        im[j] = t;
      }
    }
    const h0 = n >> 1,
      C = new Float64Array(h0),
      S = new Float64Array(h0),
      q = (inv ? TAU : -TAU) / n;
    for (let i = 0; i < h0; i++) {
      C[i] = Math.cos(q * i);
      S[i] = Math.sin(q * i);
    }
    for (let len = 2; len <= n; len <<= 1) {
      const h = len >> 1,
        st = n / len;
      for (let i = 0; i < n; i += len)
        for (let k = 0, m = 0; k < h; k++, m += st) {
          const a = i + k,
            b = a + h,
            x = re[b] * C[m] - im[b] * S[m],
            y = re[b] * S[m] + im[b] * C[m];
          re[b] = re[a] - x;
          im[b] = im[a] - y;
          re[a] += x;
          im[a] += y;
        }
    }
    if (inv)
      for (let i = 0; i < n; i++) {
        re[i] /= n;
        im[i] /= n;
      }
  }
  /* steady noise with a given loudness in every octave [[Hz, dB], ...], average strength 1: built from its spectrum, so it has no beginning and no end */
  function wash(n, r, oct, seed, ch = 1, same = 0) {
    const R = rng(seed),
      P = oct.map(([f, d]) => [Math.log2(f), d - 10 * Math.log10(f * 0.7071)]),
      out = [];
    for (let c = 0; c < ch; c++) {
      const re = new Float64Array(n),
        im = new Float64Array(n);
      let k = 0;
      for (let i = 1; i < n / 2; i++) {
        const f = (i * r) / n;
        if (f < 16) continue;
        const l = Math.log2(f);
        while (k < P.length - 2 && P[k + 1][0] < l) k++;
        const [a, A] = P[k],
          [b, B] = P[k + 1],
          d = A + ((B - A) * (l - a)) / (b - a),
          m = Math.pow(10, d / 20),
          p = R() * TAU;
        re[i] = m * Math.cos(p);
        im[i] = m * Math.sin(p);
        re[n - i] = re[i];
        im[n - i] = -im[i];
      }
      fft(re, im, true);
      let e = 0;
      for (let i = 0; i < n; i++) e += re[i] * re[i];
      const x = F(n),
        g = 1 / Math.sqrt(e / n);
      for (let i = 0; i < n; i++) x[i] = re[i] * g;
      out.push(x);
    }
    if (ch > 1 && same) {
      const s = Math.sqrt(1 - same * same);
      for (let i = 0; i < n; i++) out[1][i] = out[0][i] * same + out[1][i] * s;
    }
    return out;
  }
  /* a loop cut to another length: its ends laid over each other */
  const cut = (chs, n, q = 9000) =>
    chs.map(c => {
      const m = c.length,
        y = F(n);
      for (let i = 0; i < n; i++) {
        const k = Math.min(1, i / q);
        y[i] = k < 1 ? c[i % m] * Math.sqrt(k) + c[(n + i) % m] * Math.sqrt(1 - k) : c[i % m];
      }
      return y;
    });
  /* a slow random curve round 0 (about -1..1) that ends where it began */
  function wob(n, cyc, seed, lo = 1) {
    const R = rng(seed),
      H = [];
    for (let k = lo; k <= cyc; k++) H.push([k, R() * TAU, 0.6 + 0.8 * R()]);
    const s = 1.35 / Math.sqrt(H.reduce((a, h) => a + h[2] * h[2], 0)),
      st = 64,
      m = Math.ceil(n / st) + 1,
      g = F(m);
    for (const [k, p, a] of H) for (let i = 0; i < m; i++) g[i] += a * s * Math.sin(p + (TAU * k * i * st) / n);
    return i => {
      const u = i / st,
        j = u | 0;
      return g[j] + (g[Math.min(m - 1, j + 1)] - g[j]) * (u - j);
    };
  }
  /* loudness as the ear weighs it (the K filter of BS.1770) */
  function kload(chs, r, win) {
    let best = 0,
      all = 0;
    const n = chs[0].length,
      e = F(n);
    for (const c of chs) {
      const y = Float32Array.from(c);
      bq(y, 'hs', 1681, 0.707, r, 4, false);
      bq(y, 'hp', 38, 0.5, r, 0, false);
      for (let i = 0; i < n; i++) e[i] += y[i] * y[i] * (chs.length > 1 ? 1 : 2);
    }
    if (!win) {
      for (let i = 0; i < n; i++) all += e[i];
      return -0.691 + 10 * Math.log10(all / n + 1e-12);
    }
    const w = Math.min(n, (win * r) | 0);
    let s = 0;
    for (let i = 0; i < n; i++) {
      s += e[i];
      if (i >= w) s -= e[i - w];
      if (s > best) best = s;
    }
    return -0.691 + 10 * Math.log10(best / (win * r) + 1e-12);
  }
  const scale = (chs, k) => {
      for (const c of chs) for (let i = 0; i < c.length; i++) c[i] *= k;
    },
    top = chs => {
      let m = 0;
      for (const c of chs)
        for (let i = 0; i < c.length; i++) {
          const a = Math.abs(c[i]);
          if (a > m) m = a;
        }
      return m;
    };
  /* every loop leaves the workshop equally loud (-23 LUFS), every single sound with its loudest twentieth of a second at -17: the places decide the rest */
  const loop = (r, c, lu = -23) => {
    scale(c, Math.pow(10, (lu - kload(c, r, 0)) / 20));
    return { r, c, loop: true };
  };
  const hit = (r, c, lu = -17) => {
    for (const x of c) {
      const n = x.length,
        f = Math.min(n, (r * 0.008) | 0);
      for (let i = 0; i < f; i++) x[n - 1 - i] *= i / f;
    }
    scale(c, Math.min(Math.pow(10, (lu - kload(c, r, 0.05)) / 20), 0.98 / (top(c) || 1)));
    return { r, c };
  };
  const pan2 = p => [Math.cos(((p + 1) * Math.PI) / 4), Math.sin(((p + 1) * Math.PI) / 4)];
  /* a voice, a whistle, a horn: a tone whose pitch and strength follow curves. H = strengths of its partials, o.rough = growl, o.air = breath */
  function sing(x, t0, d, fq, am, H, r, R, o = {}) {
    const n = x.length,
      L = (d * r) | 0,
      i0 = (t0 * r) | 0,
      m = H.length;
    let ph = 0,
      rp = 0,
      j1 = 0,
      l = 0;
    for (let i = 0; i < L; i++) {
      const q = i0 + i;
      if (q >= n) break;
      const u = i / L;
      j1 += (R() * 2 - 1 - j1) * 0.02;
      const f = fq(u) * (1 + j1 * (o.jit || 0));
      ph += (TAU * f) / r;
      let s = 0;
      for (let k = 0; k < m; k++) if (H[k] && f * (k + 1) < r * 0.46) s += H[k] * Math.sin(ph * (k + 1));
      let a = am(u);
      if (o.rough) {
        rp += (TAU * o.rough[0] * (1 + j1 * 2)) / r;
        a *= 1 - o.rough[1] * (0.5 + 0.5 * Math.sin(rp));
      }
      if (o.air) {
        l += (R() * 2 - 1 - l) * 0.5;
        s += l * o.air;
      }
      x[q] += s * a;
    }
  }
  /* a room, small and cheap: eight combs and three all-pass filters each side */
  function room(chs, r, t60, wet, damp = 0.35, wrap = true) {
    const D = [0.0297, 0.0371, 0.0411, 0.0437, 0.0313, 0.0389, 0.0467, 0.0503],
      src = F(chs[0].length);
    for (const c of chs) for (let i = 0; i < c.length; i++) src[i] += c[i] / chs.length;
    const n = src.length;
    chs.forEach((c, k) => {
      const y = F(n);
      D.forEach((d, q) => {
        if (q % 2 !== k % 2 && chs.length > 1) return;
        const L = Math.round((d + k * 0.0011) * r),
          b = F(L),
          g = Math.pow(10, (-3 * d) / t60);
        let p = 0,
          l = 0;
        for (let pass = wrap ? 0 : 1; pass < 2; pass++)
          for (let i = pass ? 0 : Math.max(0, n - ((t60 * r) | 0)); i < n; i++) {
            const v = b[p];
            l += (v - l) * (1 - damp);
            b[p] = src[i] + l * g;
            p = p + 1 === L ? 0 : p + 1;
            if (pass) y[i] += v;
          }
      });
      for (const [d, g] of [
        [0.0051, 0.7],
        [0.0017, 0.7],
        [0.0126, 0.6],
      ]) {
        const L = Math.round((d + k * 0.0003) * r),
          b = F(L);
        let p = 0;
        for (let pass = wrap ? 0 : 1; pass < 2; pass++)
          for (let i = pass ? 0 : Math.max(0, (n - r) | 0); i < n; i++) {
            const v = b[p],
              w = y[i] + v * g;
            if (pass) y[i] = v - w * g;
            b[p] = w;
            p = p + 1 === L ? 0 : p + 1;
          }
      }
      for (let i = 0; i < n; i++) c[i] += y[i] * wet * 0.35;
    });
    return chs;
  }
  const sat = (x, k) => {
    for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * k) / k;
    return x;
  };
  return { TAU, F, rng, clamp, lerp, bq, ding, bub, puff, fft, wash, cut, wob, kload, loop, hit, pan2, sing, room, scale, top, sat };
}

/* what the workshop has made so far. BANK.buf(name) gives a sound ready to play, or null while it is still being made */
const BANK = {
  raw: {},
  ab: {},
  irs: {},
  n: 0,
  all: 0,
  how: '',
  t0: 0,
  ms: 0,
  /* works that wait until somebody needs them: the instruments of 17d */ later: [],
  two: 0,
  late: false,
  code(W = WORKS) {
    return (
      'const WORKS=[];' +
      SOUNDTOOLS +
      W.map(f => ';WORKS.push(' + f + ')').join('\n') +
      ';const T=SOUNDTOOLS(),make={};for(const f of WORKS)f(T,make);const N=Object.keys(make).filter(n=>typeof make[n]==="function");postMessage({all:N.length});for(const n of N){try{const o=make[n]();postMessage({n,r:o.r,c:o.c,loop:!!o.loop},o.c.map(a=>a.buffer))}catch(e){postMessage({n,err:String(e)})}}postMessage({end:1});'
    );
  },
  got(m) {
    if (m.all) BANK.all = m.all;
    else if (m.end) {
      BANK.ms = Math.round(performance.now() - BANK.t0);
      BANK.ready = true;
    } else if (m.err) console.warn('sound', m.n, m.err);
    else {
      BANK.raw[m.n] = m;
      BANK.n++;
    }
  },
  shift(W, got, fail) {
    try {
      const u = URL.createObjectURL(new Blob([BANK.code(W)], { type: 'text/javascript' })),
        w = new Worker(u);
      w.onmessage = e => {
        got(e.data);
        if (e.data.end) {
          w.terminate();
          URL.revokeObjectURL(u);
        }
      };
      w.onerror = e => {
        e.preventDefault && e.preventDefault();
        w.terminate();
        fail();
      };
      return true;
    } catch (e) {
      fail();
    }
  },
  start() {
    if (BANK.how) return;
    BANK.t0 = performance.now();
    if (
      BANK.shift(WORKS, BANK.got, () => {
        /* no Worker allowed: then everything is made now, while the city loads, and not in the middle of play */ if (!BANK.ready)
          BANK.page().then(() => BANK.second());
      }) &&
      BANK.how !== 'page'
    )
      BANK.how = 'worker';
  },
  got2(m) {
    if (m.end) BANK.late = true;
    else if (!m.all) BANK.got(m);
  },
  second() {
    if (BANK.two) return;
    BANK.two = 1;
    BANK.shift(BANK.later, BANK.got2, () => {
      if (!BANK.late) BANK.page(false, BANK.later, BANK.got2);
    });
  },
  /* no Worker allowed here: make them in the page, a few milliseconds at a time */ async page(all, W = WORKS, got = BANK.got) {
    if (W === WORKS) BANK.how = 'page';
    const T = SOUNDTOOLS(),
      make = {};
    for (const f of W) f(T, make);
    const N = Object.keys(make).filter(n => typeof make[n] === 'function');
    got({ all: N.length });
    for (const n of N) {
      if (BANK.raw[n] || BANK.ab[n]) continue;
      const o = make[n]();
      got({ n, r: o.r, c: o.c, loop: !!o.loop });
      if (!all) await new Promise(r => setTimeout(r, 4));
    }
    got({ end: 1 });
  },
  buf(n) {
    let b = BANK.ab[n];
    if (b) return b;
    const q = BANK.raw[n],
      C = SND.C;
    if (!q || !C) return null;
    b = C.createBuffer(q.c.length, q.c[0].length, q.r);
    q.c.forEach((c, i) => b.copyToChannel(c, i));
    BANK.ab[n] = b;
    if (!n.startsWith('ir_')) delete BANK.raw[n];
    return b;
  },
  /* echoes must have the speed of the sound card */ ir(k) {
    if (BANK.irs[k]) return BANK.irs[k];
    const q = BANK.raw['ir_' + k],
      C = SND.C;
    if (!q || !C) return null;
    const R = C.sampleRate,
      n = Math.max(128, Math.round((q.c[0].length * R) / q.r)),
      b = C.createBuffer(2, n, R),
      s = q.r / R;
    for (let c = 0; c < 2; c++) {
      const x = q.c[c],
        y = b.getChannelData(c);
      for (let i = 0; i < n; i++) {
        const p = i * s,
          j = p | 0,
          f = p - j;
        y[i] = ((x[j] || 0) * (1 - f) + (x[j + 1] || 0) * f) * s;
      }
    }
    return (BANK.irs[k] = b);
  },
};
/* a check runs without sound unless it asks for it (window.SNDLAB) */
setTimeout(() => {
  if (!window.TESTING || window.SNDLAB) BANK.start();
}, 0);
/* hand the finished ones to the sound card one per picture, so that none of them ever costs a stutter */
HOOK.draw.push(() => {
  if (!SND.C) return;
  for (const n in BANK.raw)
    if (!n.startsWith('ir_')) {
      BANK.buf(n);
      return;
    }
});

/* ---------- rain, water, thunder ---------- */
WORKS.push(function (T, make) {
  const { TAU, F, rng, bq, ding, bub, puff, wash, cut, wob, kload, loop, hit, pan2, clamp, lerp, room } = T;
  /* drops lie all round you: the nearer, the louder and the rarer (their number grows with the square of the distance) */
  const drops = (n, R, amin, cap, f) => {
    for (let i = 0; i < n; i++) {
      const a = Math.min(cap, amin / Math.sqrt(R() + 1e-4));
      f(R(), a, pan2(R.n() * 0.9));
    }
  };
  /* open road: the far hiss, and near drops with the tiny bubble they catch in standing water */
  make.rain_road = () => {
    const r = 32000,
      n = 1 << 18,
      x = wash(
        n,
        r,
        [
          [63, -34],
          [125, -25],
          [250, -18],
          [500, -12],
          [1000, -8],
          [2000, -5],
          [4000, -3],
          [8000, -3],
          [16000, -7],
        ],
        11,
        2,
        0.25,
      ),
      g = wob(n, 9, 5),
      g2 = wob(n, 9, 6);
    for (let i = 0; i < n; i++) {
      x[0][i] *= 1 + 0.1 * g(i);
      x[1][i] *= 1 + 0.1 * g2(i);
    }
    return loop(r, x);
  };
  make.rain_drops = () => {
    const r = 32000,
      S = 7,
      n = r * S,
      R = rng(23),
      x = [F(n), F(n)];
    drops(120 * S, R, 0.1, 0.55, (u, a, p) => {
      const i = u * n,
        t = 0.55 + 0.4 * R(),
        ms = R.r(1.1, 3.4);
      for (let k = 0; k < 2; k++) puff(x[k], i, ms, a * p[k], t, r, R);
      if (R() < 0.34) {
        const f = R.lg(1500, 6200),
          d = R.r(0.012, 0.03),
          j = i + r * R.r(0.004, 0.016);
        for (let k = 0; k < 2; k++) bub(x[k], j % n, f, d, a * p[k] * 0.55, r, 0.1);
      }
    });
    for (const c of x) bq(c, 'hp', 260, 0.7, r);
    return loop(r, x, -26);
  };
  /* corrugated sheet: a handful of ringing modes per sheet, each drop strikes a few of them */
  make.rain_tin = () => {
    const r = 32000,
      S = 6,
      n = r * S,
      R = rng(31),
      x = [F(n), F(n)],
      M = Array.from({ length: 16 }, (_, i) => {
        const f = 240 * Math.pow(2, i * 0.29) * R.r(0.94, 1.06);
        return [f, clamp(0.15 * Math.pow(500 / f, 0.35), 0.035, 0.19), pan2(R.n() * 0.8)];
      });
    drops(150 * S, R, 0.11, 1, (u, a, p) => {
      const i = u * n;
      for (let q = 0; q < 3; q++) {
        const m = M[Math.min(15, (R() * R() * 20) | 0)],
          k = a * R.r(0.3, 1);
        ding(x[0], i, m[0], m[1], k * (m[2][0] + p[0]) * 0.5, r);
        ding(x[1], i, m[0], m[1], k * (m[2][1] + p[1]) * 0.5, r);
      }
      puff(x[0], i, 1.2, a * p[0] * 0.7, 0.8, r, R);
      puff(x[1], i, 1.2, a * p[1] * 0.7, 0.8, r, R);
    });
    for (const c of x) {
      bq(c, 'hp', 170, 0.7, r);
      bq(c, 'pk', 2300, 0.8, r, 4);
    }
    return loop(r, x);
  };
  /* stretched cloth, umbrella, tarpaulin, the hood of a rickshaw: soft pats with a drum under them */
  make.rain_cloth = () => {
    const r = 24000,
      S = 6,
      n = r * S,
      R = rng(37),
      x = [F(n), F(n)];
    drops(130 * S, R, 0.11, 0.7, (u, a, p) => {
      const i = u * n,
        f = R.lg(150, 480),
        d = R.r(0.02, 0.045);
      for (let k = 0; k < 2; k++) {
        ding(x[k], i, f, d, a * p[k] * 0.8, r);
        puff(x[k], i, R.r(2, 5), a * p[k] * 0.9, 0.42, r, R, true, 0.4);
      }
    });
    for (const c of x) {
      bq(c, 'hp', 110, 0.7, r);
      bq(c, 'pk', 800, 0.8, r, 5);
    }
    return loop(r, x);
  };
  /* leaves: light ticks high up, now and then a gathered drop falling from leaf to leaf */
  make.rain_leaf = () => {
    const r = 32000,
      S = 7,
      n = r * S,
      R = rng(41),
      x = [F(n), F(n)];
    drops(330 * S, R, 0.1, 0.6, (u, a, p) => {
      const i = u * n;
      for (let k = 0; k < 2; k++) puff(x[k], i, R.r(1.6, 6), a * p[k], R.r(0.35, 0.62), r, R, true, 0.3);
    });
    drops(7 * S, R, 0.16, 0.4, (u, a, p) => {
      const i = u * n,
        f = R.lg(420, 1100);
      for (let k = 0; k < 2; k++) {
        ding(x[k], i, f, 0.022, a * p[k] * 1.5, r);
        puff(x[k], i, 3, a * p[k], 0.5, r, R);
      }
    });
    for (const c of x) {
      bq(c, 'hp', 380, 0.7, r);
      bq(c, 'pk', 3000, 0.6, r, 3);
    }
    return loop(r, x);
  };
  /* from inside a car: the roof is a drum with a soft lining, the windscreen ticks */
  make.rain_car = () => {
    const r = 24000,
      S = 6,
      n = r * S,
      R = rng(43),
      x = [F(n), F(n)],
      M = [
        [92, 0.075],
        [139, 0.07],
        [203, 0.06],
        [287, 0.055],
        [402, 0.05],
        [561, 0.042],
        [760, 0.035],
      ];
    drops(210 * S, R, 0.12, 1, (u, a, p) => {
      const i = u * n;
      for (let q = 0; q < 2; q++) {
        const m = R.p(M),
          f = m[0] * R.r(0.96, 1.04),
          k = a * R.r(0.4, 1);
        ding(x[0], i, f, m[1], k * p[0], r);
        ding(x[1], i, f, m[1], k * p[1], r);
      }
      if (R() < 0.3)
        for (let k = 0; k < 2; k++) {
          ding(x[k], i, R.r(1250, 2500), 0.009, a * p[k] * 0.35, r);
          puff(x[k], i, 1.5, a * p[k] * 0.3, 0.7, r, R);
        }
    });
    for (const c of x) bq(c, 'lp', 3200, 0.7, r);
    return loop(r, x);
  };
  /* water running out of a pipe or off an awning: nothing but bubbles, hundreds a second */
  make.gutter = () => {
    const r = 24000,
      S = 6,
      n = r * S,
      R = rng(47),
      x = [F(n), F(n)],
      g = wob(n, 26, 8);
    for (let i = 0; i < 430 * S; i++) {
      const u = R(),
        q = clamp(0.55 + 0.45 * g(u * n), 0.1, 1),
        f = R.lg(330, 3600),
        p = pan2(R.n() * 0.5),
        a = q * R() * Math.pow(600 / f, 0.25),
        d = clamp(16 / f, 0.006, 0.045);
      for (let k = 0; k < 2; k++) bub(x[k], u * n, f, d, a * p[k], r, 0.2);
    }
    const h = cut(
      wash(
        1 << 17,
        r,
        [
          [250, -20],
          [500, -12],
          [1000, -7],
          [2000, -5],
          [4000, -7],
          [8000, -12],
        ],
        48,
        2,
      ),
      n,
    );
    for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) x[k][i] += h[k][i] * 0.045;
    return loop(r, x);
  };
  for (let v = 0; v < 4; v++)
    make['drip' + v] = () => {
      const r = 32000,
        x = F(r * 0.22),
        R = rng(60 + v),
        f = [980, 1420, 1830, 2350][v];
      puff(x, 0, 1.2, 0.5, 0.7, r, R, false);
      bub(x, r * 0.011, f, 0.055, 1, r, 0.28, false);
      if (v % 2) bub(x, r * 0.046, f * 1.32, 0.035, 0.45, r, 0.2, false);
      return hit(r, [x], -24);
    };

  /* one wave against the sea wall: the swell thuds into the hollows, white water rushes up, then it all gurgles back down between the concrete legs */
  function breaker(x, r, t0, s, p0, R, o) {
    const n = x[0].length,
      at = t => ((((t0 + t) * r) % n) + n) % n,
      W = (t, d, f0, f1, q, a, up, side, lo) => {
        /* rushing water: noise through a band that moves */ const L = (d * r) | 0,
          e0 = at(t) | 0,
          P = [pan2(clamp(p0 - side, -1, 1)), pan2(clamp(p0 + side, -1, 1))];
        const st = [0, 0, 0, 0];
        for (let i = 0; i < L; i++) {
          const u = i / L,
            e = u < up ? Math.pow(Math.sin(((u / up) * Math.PI) / 2), 2) : Math.pow(1 - (u - up) / (1 - up), 2.2),
            f = f0 * Math.pow(f1 / f0, u),
            g = 2 * Math.sin(Math.PI * Math.min(0.24, f / r));
          const k = (e0 + i) % n;
          for (let c = 0; c < 2; c++) {
            const w = R() * 2 - 1,
              l = c * 2;
            st[l] += g * st[l + 1];
            const h = w - st[l] - q * st[l + 1];
            st[l + 1] += g * h;
            x[c][k] += (st[l] * lo + st[l + 1] * (1 - lo)) * e * a * (P[0][c] + P[1][c]) * 0.6;
          }
        }
      };
    if (o.thud) {
      const P = pan2(p0 * 0.4);
      for (const [f, d, a] of [
        [43, 0.42, 1],
        [71, 0.3, 0.7],
        [118, 0.18, 0.35],
      ])
        for (let c = 0; c < 2; c++) ding(x[c], at(0.3), f * R.r(0.93, 1.07), d, a * s * o.thud * P[c], r, true, 0);
    }
    W(-o.swell, o.swell + 1.2, 170, 420, 0.9, s * 1.3, 0.8, 0.5, 1);
    W(0.05, o.wash, 1150, 420, 1.2, s * 1.5, o.up, 0.35, 0.9);
    W(0.1, o.wash * 0.72, 2700, 1300, 1.5, s * o.white * 0.55, o.up * 0.8, 0.45, 0.45);
    const N = (o.bub * s) | 0;
    for (let i = 0; i < N; i++) {
      const t = 0.15 - Math.log(R() + 1e-3) * o.run,
        f = R.lg(o.f[0], o.f[1]) * (1 + t * 0.12),
        P = pan2(clamp(p0 + R.n() * 0.7, -1, 1)),
        a = s * R() * R() * o.ba * Math.exp(-t * 0.5),
        d = clamp(17 / f, 0.005, 0.07);
      for (let c = 0; c < 2; c++) bub(x[c], at(t), f, d, a * P[c], r, 0.15);
    }
  }
  const lowsea = (n, r, oct, seed, cyc) => {
    const m = 1 << 18,
      b = wash(m, r, oct, seed, 2, 0.35),
      g = wob(m, cyc, seed + 1),
      h = wob(m, cyc, seed + 2);
    for (let i = 0; i < m; i++) {
      b[0][i] *= 1 + 0.38 * g(i);
      b[1][i] *= 1 + 0.38 * h(i);
    }
    return b;
  };
  const ROCK = { thud: 0.9, swell: 2.4, wash: 2.6, up: 0.1, white: 0.75, bub: 900, run: 0.95, f: [210, 1900], ba: 0.34 },
    SAND = { thud: 0, swell: 2.2, wash: 4.6, up: 0.34, white: 0.95, bub: 1700, run: 1.6, f: [1300, 6800], ba: 0.16 };
  /* the steady sound under the single ones, so many dB below their average */ const blend = (x, b, r, dB) => {
    const m = b[0].length,
      k = Math.pow(10, (kload(x, r, 0) - kload(b, r, 0) - dB) / 20);
    for (let c = 0; c < 2; c++) for (let i = 0; i < x[c].length; i++) x[c][i] += b[c][i % m] * k;
  };
  make.sea_rock = () => {
    const r = 24000,
      n = 1 << 19,
      S = n / r,
      R = rng(71),
      x = [F(n), F(n)];
    let t = 1;
    for (const [dt, s, p] of [
      [4.6, 0.8, -0.4],
      [5.4, 1, 0.3],
      [3.7, 0.55, -0.1],
      [5.2, 0.9, 0.55],
    ]) {
      breaker(x, r, t, s, p, R, ROCK);
      if (R() < 0.8) breaker(x, r, t + R.r(1.3, 2.2), s * 0.4, -p * 0.8, R, ROCK);
      t += dt;
    }
    blend(
      x,
      lowsea(
        n,
        r,
        [
          [31, -3],
          [63, 0],
          [125, -3],
          [250, -7],
          [500, -11],
          [1000, -16],
          [2000, -23],
          [4000, -31],
        ],
        72,
        4,
      ),
      r,
      5,
    );
    return loop(r, x);
  };
  make.sea_sand = () => {
    const r = 24000,
      n = 1 << 19,
      R = rng(81),
      x = [F(n), F(n)];
    let t = 2;
    for (const [dt, s, p] of [
      [5.6, 0.7, 0.3],
      [6.4, 1, -0.3],
      [5.0, 0.6, 0.1],
      [4.8, 0.85, -0.5],
    ]) {
      breaker(x, r, t, s, p, R, SAND);
      t += dt;
    }
    blend(
      x,
      lowsea(
        n,
        r,
        [
          [31, -8],
          [63, -3],
          [125, -2],
          [250, -5],
          [500, -9],
          [1000, -14],
          [2000, -20],
          [4000, -27],
        ],
        82,
        4,
      ),
      r,
      8,
    );
    return loop(r, x);
  };
  /* the harbour: small slaps against stone and hulls, a mooring rope, wood on wood */
  make.sea_quay = () => {
    const r = 24000,
      S = 16,
      n = r * S,
      R = rng(91),
      x = [F(n), F(n)];
    for (let t = 0.3; t < S - 0.2; t += R.r(0.35, 1.25)) {
      const i = t * r,
        s = R.r(0.25, 1),
        P = pan2(R.n() * 0.8);
      for (let c = 0; c < 2; c++) {
        puff(x[c], i, R.r(22, 60), s * P[c] * 1.4, 0.22, r, R, true, 12);
        ding(x[c], i, R.r(95, 190), 0.1, s * P[c] * 0.35, r);
      }
      const m = (5 + s * 26) | 0;
      for (let k = 0; k < m; k++) {
        const f = R.lg(240, 1500),
          a = s * R() * 0.42,
          j = (i + r * (0.03 - Math.log(R() + 0.01) * 0.11)) % n;
        for (let c = 0; c < 2; c++) bub(x[c], j, f, clamp(20 / f, 0.012, 0.08), a * P[c], r, 0.25);
      }
    }
    for (const [t, f] of [
      [2.7, 180],
      [7.9, 205],
      [8.15, 190],
      [13.1, 172],
    ])
      for (const [q, d, a] of [
        [1, 0.09, 0.5],
        [2.7, 0.05, 0.3],
        [5.1, 0.03, 0.16],
      ]) {
        ding(x[0], t * r, f * q, d, a * 0.7, r);
        ding(x[1], t * r, f * q, d, a, r);
      }
    blend(
      x,
      cut(
        lowsea(
          n,
          r,
          [
            [31, -10],
            [63, -4],
            [125, -3],
            [250, -5],
            [500, -9],
            [1000, -15],
            [2000, -23],
            [4000, -31],
          ],
          92,
          5,
        ),
        n,
      ),
      r,
      5,
    );
    return loop(r, x);
  };
  for (let v = 0; v < 3; v++)
    make['wave' + v] = () => {
      const r = 24000,
        n = (r * 4.6) | 0,
        R = rng(101 + v),
        x = [F(n), F(n)];
      breaker(x, r, 0.45, 1, 0, R, Object.assign({}, ROCK, { swell: 0.4, thud: [0.9, 1.2, 0.6][v], white: [0.8, 1.1, 0.6][v] }));
      const m = F(n);
      for (let i = 0; i < n; i++) m[i] = (x[0][i] + x[1][i]) * Math.min(1, i / 1500) * Math.min(1, (n - i) / 9000);
      return hit(r, [m], -19);
    };

  /* thunder: the stroke is kilometres long and crooked, every metre of it cracks at the same moment, and you hear the near end first.
     A stretch that runs across your line of hearing arrives all at once: that is a clap. One that runs away from you is drawn out: that is a roll */
  function thunder(dist, seed, S) {
    const r = 22050,
      n = (r * S) | 0,
      R = rng(seed),
      x = [F(n), F(n)],
      c = 340,
      st = 5;
    const path = (X, Y, Z, dir, len, a0, k) => {
      let left = 0,
        dx = 0,
        dy = 0,
        dz = 1;
      for (let s = 0; s < len && Z > 1; s += st) {
        if ((left -= st) < 0) {
          left = R.r(90, 420);
          const a = R() * TAU,
            t = R.r(0.15, 1.25);
          dx = Math.cos(a) * Math.sin(t);
          dy = Math.sin(a) * Math.sin(t);
          dz = Math.cos(t) * dir;
          if (k && R() < 0.4) path(X, Y, Z, dir * R.p([1, 0.2]), R.r(200, 1100), a0 * 0.45, 0);
        }
        const w1 = R.n() * 0.45,
          w2 = R.n() * 0.45;
        X += (dx + w1) * st;
        Y += (dy + w2) * st;
        Z += dz * st;
        const d = Math.hypot(X, Y, Z),
          i = ((d / c - dist / c + 0.05) * r) | 0;
        if (i < 0 || i > n - 1200) continue;
        const cs = Math.abs((X * dy - Y * dx) / d) + Math.abs(Z * dx - X * dz) / d,
          a = a0 * (0.05 + cs * cs) * Math.pow(dist / d, 1.15) * R.r(0.35, 1.4),
          w = Math.max(8, (r * lerp(0.003, 0.015, clamp(d / 5000, 0, 1)) * R.r(0.6, 1.6)) | 0),
          P = pan2(clamp((Y / d) * 1.5, -0.9, 0.9));
        /* an N-shaped jolt */ for (let q = 0; q < w; q++) {
          const v = a * (1 - (2 * q) / w);
          x[0][i + q] += v * P[0];
          x[1][i + q] += v * P[1];
        }
      }
      return [X, Y, Z];
    };
    const top = path(dist, 0, 2, 1, 5200, 1, 1),
      far = dist > 2500;
    path(top[0], top[1], top[2], 0.15, 3500, 0.8, 1);
    path(top[0], top[1], top[2], -0.1, 2500, 0.6, 0);
    if (far) for (let k = 0; k < 5; k++) path(top[0] * R.r(0.8, 1.3), R.n() * 2500, top[2], R.p([0.2, -0.2]), 2200, 0.7, 0);
    x.forEach((y, k) => {
      /* air swallows the crack, more and more the farther it comes; streets and clouds throw the rest about */ const f0 = clamp(
        2.4e6 / dist,
        240,
        7500,
      );
      let l = 0,
        l2 = 0;
      for (let i = 0; i < n; i++) {
        const f = f0 / (1 + ((3.2 * i) / r) * Math.min(1, dist / 900)) + 90,
          g = 1 - Math.exp((-TAU * f) / r);
        l += (y[i] - l) * g;
        l2 += (l - l2) * g;
        y[i] = l2 * 0.8 + l * 0.2;
      }
      bq(y, 'ls', 85, 0.7, r, 4, false);
      bq(y, 'hp', 24, 0.7, r, 0, false);
    });
    room(x, r, 3.4, 0.5, 0.82, false);
    for (const y of x) for (let i = 0; i < n; i++) y[i] *= Math.exp(-i / r / 5.5) * Math.min(1, (n - i) / (r * 2));
    return { r, c: x };
  }
  [
    [420, 4, 8.5],
    [950, 9, 9.5],
    [2100, 15, 10],
    [4200, 27, 10],
  ].forEach(([d, s, S], i) => {
    make['thunder' + i] = () => {
      const o = thunder(d, s, S);
      return hit(o.r, o.c, -15);
    };
  });
});

/* ---------- throats: a crowd is many people each saying something you cannot make out ---------- */
WORKS.push(function (T, make) {
  const { TAU, F, rng, bq, ding, puff, wash, wob, loop, hit, pan2, clamp, lerp, room, sing } = T;
  /* mouth shapes of Hindi and Marathi vowels: F1 F2 F3 */
  const V = [
      [560, 1300, 2500],
      [720, 1230, 2550],
      [390, 1980, 2620],
      [300, 2260, 2960],
      [420, 1040, 2380],
      [330, 860, 2320],
      [430, 2060, 2660],
      [460, 900, 2450],
      [620, 980, 2500],
    ],
    VW = [5, 7, 3, 3, 2, 2, 4, 3, 1],
    VT = VW.reduce((a, b) => a + b);
  const vowel = R => {
    let q = R() * VT;
    for (let i = 0; i < 9; i++) if ((q -= VW[i]) < 0) return V[i];
    return V[0];
  };
  /* one speaker for d seconds. S = list of syllables [silence, breath-noise, nasal, voiced length, pitch factor, vowel, strength]; far = dulled by distance */
  function speak(x, r, i0, S, o, R, P, wrap = true) {
    const n = x[0].length;
    let ph = 0,
      lp = 0,
      pre = 0,
      i = i0 | 0,
      f1 = 500,
      f2 = 1400,
      f3 = 2500,
      d1 = 0,
      d2 = 0,
      d3 = 0,
      pit = S[0] ? S[0][4] : 1,
      amp = 0,
      z = 0,
      z2 = 0;
    const st = new Float64Array(8),
      k = o.k,
      a0 = 1 - Math.exp((-TAU * (o.lp || 5000)) / r),
      rs = (f, bw) => {
        const q = Math.exp((-Math.PI * bw) / r),
          b = 2 * q * Math.cos((TAU * Math.min(f, r * 0.46)) / r);
        return [1 - b + q * q, b, q * q];
      };
    let A,
      B,
      C,
      D = rs(3500 * k, 260),
      hz = 0;
    for (const [gap, hs, nas, vl, pf, vw, str] of S) {
      const G = (gap * r) | 0,
        H = (hs * r) | 0,
        L = (vl * r) | 0,
        tot = G + H + L;
      for (let j = 0; j < tot; j++, i++) {
        if (i >= n) {
          if (!wrap) return i;
          i -= n;
        }
        if (j % 80 === 0) {
          const g = 80 / (r * 0.022);
          f1 += (vw[0] * k - f1) * g;
          f2 += (vw[1] * k - f2) * g;
          f3 += (vw[2] * k - f3) * g;
          pit += (pf - pit) * 0.22;
          A = rs(f1, 75 + 40 * (nas ? 1 : 0));
          B = rs(f2, 100);
          C = rs(f3, 150);
          if (o.vib) {
            o.vp = (o.vp || 0) + (80 / r) * o.vib[0] * TAU;
          }
        }
        const u = j - G - H,
          on = u >= 0 ? Math.min(1, u / (r * 0.018)) * Math.min(1, (L - u) / (r * 0.035)) : 0,
          want = on * str;
        amp += (want - amp) * 0.012;
        ph +=
          ((o.f0 *
            pit *
            (o.vib ? 1 + o.vib[1] * Math.sin(o.vp) : 1) *
            (o.arc && u > 0 ? 1 + o.arc * Math.sin(Math.PI * Math.min(1, (u / L) * 1.15)) - (o.arc * 0.35 * u) / L : 1)) /
            r) *
          (1 + z * 0.012);
        if (ph >= 1) {
          ph -= 1;
          z = R() * 2 - 1;
        }
        const q = ph / (o.oq || 0.62),
          g = q < 1 ? q * q * (1 - q) * 6.75 : 0,
          w = R() * 2 - 1;
        lp += (g - lp) * o.br;
        let y = (lp - pre) * 7 * amp + w * amp * o.air * (q < 1 ? 1 : 0.4);
        pre = lp;
        const fr = j >= G && j < G + H ? w * 0.2 * str : 0;
        y = A[0] * y + A[1] * st[0] - A[2] * st[1];
        st[1] = st[0];
        st[0] = y;
        y = B[0] * y + B[1] * st[2] - B[2] * st[3];
        st[3] = st[2];
        st[2] = y;
        y = C[0] * y + C[1] * st[4] - C[2] * st[5];
        st[5] = st[4];
        st[4] = y;
        y = D[0] * y + D[1] * st[6] - D[2] * st[7];
        st[7] = st[6];
        st[6] = y;
        hz += (fr - hz) * 0.5;
        y += (fr - hz) * 0.9;
        z2 += (y - z2) * a0;
        x[0][i] += z2 * P[0];
        if (x[1]) x[1][i] += z2 * P[1];
      }
    }
    return i;
  }
  const talk = (R, o, sy) => {
    const L = [],
      q = R() < 0.25;
    for (let s = 0; s < sy; s++) {
      const u = s / sy,
        c = R();
      L.push([
        c < 0.45 ? R.r(0.025, 0.06) : 0,
        c > 0.45 && c < 0.72 ? R.r(0.04, 0.09) : 0,
        c > 0.85,
        (R.r(0.075, 0.15) * (s === sy - 1 ? 1.6 : 1)) / o.rate,
        (1.14 - 0.24 * u + R.n() * 0.1) * (q && s > sy - 3 ? 1.22 : 1) * (R() < 0.18 ? 1.18 : 1),
        vowel(R),
        R.r(0.65, 1),
      ]);
    }
    return L;
  };
  const who = (R, f) =>
    f
      ? { f0: R.r(185, 245), k: R.r(1.12, 1.2), rate: R.r(0.95, 1.25), br: 0.8, air: 0.1, arc: R.r(0.02, 0.1) }
      : { f0: R.r(98, 150), k: R.r(0.95, 1.05), rate: R.r(0.9, 1.25), br: 0.85, air: 0.05, arc: R.r(0.02, 0.1) };
  const haha = (R, f) => {
    const m = R.p([4, 5, 6, 7]),
      L = [];
    for (let i = 0; i < m; i++)
      L.push([0.03, 0.055, 0, R.r(0.07, 0.1), (1.75 - 0.11 * i) * R.r(0.95, 1.05), i % 2 ? V[1] : V[0], 1 - 0.11 * i]);
    return L;
  };
  function crowd(S, np, fem, busy, near, laughs, seed) {
    const r = 16000,
      n = r * S,
      R = rng(seed),
      x = [F(n), F(n)];
    for (let p = 0; p < np; p++) {
      const f = R() < fem,
        o = who(R, f),
        d = near * Math.sqrt(R.r(0.15, 1.6)),
        g = 1.6 / (1 + d),
        P = pan2(R.n() * 0.95).map(v => v * g);
      o.lp = clamp(9500 / (1 + d * 0.1), 2200, 7000);
      let t = R() * S,
        end = t + S;
      while (t < end - 1) {
        const sy = (3 + R() * 9) | 0,
          L = talk(R, o, sy);
        let len = 0;
        for (const s of L) len += s[0] + s[1] + s[3];
        if (t + len > end - 0.1) break;
        speak(x, r, (t % S) * r, L, o, R, P);
        t += len + R.r(0.15, 0.5) + (R() < 1 - busy ? R.r(0.6, 3.2) : 0);
      }
    }
    for (let q = 0; q < laughs; q++) {
      const f = R() < 0.5,
        o = who(R, f);
      o.air *= 2.2;
      o.lp = 4200;
      o.f0 *= 1.1;
      speak(
        x,
        r,
        R() * n,
        haha(R, f),
        o,
        R,
        pan2(R.n() * 0.8).map(v => v * 0.34),
      );
    }
    return { r, n, x, R };
  }
  /* market: packed, everybody at once, stallholders above the rest; promenade: groups with air between them, now and then a laugh */
  make.crowd_market = () => {
    const { r, n, x, R } = crowd(15, 34, 0.36, 0.8, 7, 1, 201);
    for (let q = 0; q < 5; q++) {
      const o = who(R, 0);
      o.f0 = R.r(190, 250);
      o.air = 0.08;
      o.br = 0.6;
      o.lp = 3800;
      const L = [];
      for (let s = 0, m = (3 + R() * 3) | 0; s < m; s++)
        L.push([0.03, 0.02, 0, s === m - 1 ? R.r(0.45, 0.8) : R.r(0.12, 0.24), [1, 1.12, 1.26, 1.12, 1][s % 5], vowel(R), 1]);
      let i = R() * n;
      for (let k = 0; k < 2; k++)
        i = speak(
          x,
          r,
          (i + k * r * 0.5) % n,
          L,
          o,
          R,
          pan2(R.n() * 0.9).map(v => v * 0.3),
        );
    }
    room(x, r, 1.1, 0.3);
    for (const c of x) {
      bq(c, 'hp', 130, 0.7, r);
      bq(c, 'hs', 1500, 0.7, r, 8);
    }
    return loop(r, x);
  };
  make.crowd_walk = () => {
    const { r, x } = crowd(16, 15, 0.45, 0.42, 8, 4, 211);
    room(x, r, 0.8, 0.15);
    for (const c of x) {
      bq(c, 'hp', 130, 0.7, r);
      bq(c, 'hs', 1500, 0.7, r, 7);
    }
    return loop(r, x);
  };
  /* single voices without words: a shout, a gasp, a laugh, a grunt, a call across the street */
  const one = (S, r, seed, fn) => () => {
    const n = (r * S) | 0,
      x = [F(n)],
      R = rng(seed);
    fn(x, r, R);
    bq(x[0], 'hp', 110, 0.7, r, 0, false);
    bq(x[0], 'hs', 1600, 0.7, r, 7, false);
    return hit(r, x);
  };
  for (let v = 0; v < 6; v++) {
    const f = v % 2;
    make['shout' + v] = one(0.75, 16000, 230 + v, (x, r, R) => {
      const o = who(R, f);
      o.f0 *= f ? 1.45 : 1.7;
      o.br = 0.95;
      o.air = 0.1;
      o.lp = 7000;
      o.oq = 0.5;
      o.arc = R.r(0.18, 0.38);
      const Q = [
        [[0, 0.02, 0, 0.3, 1.25, V[1], 1]],
        [
          [0, 0.02, 0, 0.12, 1, V[0], 0.9],
          [0.03, 0.02, 0, 0.3, 1.3, V[6], 1],
        ],
        [
          [0, 0.05, 0, 0.16, 1.1, V[6], 1],
          [0.04, 0, 0, 0.22, 1.35, V[7], 1],
        ],
      ][v >> 1];
      speak(x, r, r * 0.01, Q, o, R, [1], false);
    });
    make['laugh' + v] = one(1.4, 16000, 250 + v, (x, r, R) => {
      const o = who(R, f);
      o.air *= 2.4;
      o.lp = 6000;
      speak(x, r, r * 0.01, haha(R, f), o, R, [1], false);
    });
    if (v < 4)
      make['grunt' + v] = one(0.4, 16000, 270 + v, (x, r, R) => {
        const o = who(R, f);
        o.f0 *= R.r(0.95, 1.25);
        o.air = 0.22;
        o.br = 0.3;
        o.lp = 4500;
        speak(
          x,
          r,
          r * 0.005,
          [
            [0, 0.03, 0, R.r(0.1, 0.19), 1.1, V[0], 1],
            [0, 0, 0, 0.07, 0.8, V[4], 0.5],
          ],
          o,
          R,
          [1],
          false,
        );
      });
  }
  /* a call to prayer as it reaches you over the roofs from streets away: a held, wandering voice with no words left in it, only the shape */
  make.far_call = () => {
    const r = 16000,
      S = 34,
      n = r * S,
      x = [F(n), F(n)],
      R = rng(281),
      o = { f0: 196, k: 0.97, br: 0.7, air: 0.04, lp: 1500, vib: [5.4, 0.012] },
      st = s => Math.pow(2, s / 12);
    let i = r * 0.6;
    for (const ph of [
      [
        [0, 0.5],
        [5, 1.5],
        [7, 0.4],
        [5, 1.6],
      ],
      [
        [5, 0.4],
        [7, 1.0],
        [8, 0.4],
        [7, 0.5],
        [5, 0.3],
        [7, 2.0],
      ],
      [
        [7, 0.5],
        [8, 0.5],
        [10, 1.3],
        [8, 0.3],
        [7, 0.5],
        [5, 1.8],
      ],
      [
        [7, 0.4],
        [5, 0.5],
        [4, 0.5],
        [1, 0.4],
        [0, 2.4],
      ],
    ]) {
      const L = ph.map(([s, d], j) => [0, j ? 0 : 0.04, 0, d, st(s), j % 2 ? V[1] : V[8], 0.95]);
      i = speak(x, r, i, L, o, R, [0.7, 0.7], false);
      i += r * R.r(2.2, 3.0);
    }
    room(x, r, 3.6, 1.5, 0.6, false);
    for (const c of x) {
      bq(c, 'lp', 1500, 0.7, r);
      bq(c, 'hp', 180, 0.7, r);
      for (let q = 0; q < n; q++) c[q] *= Math.min(1, (n - q) / (r * 3));
    }
    return hit(r, x, -20);
  };
});

/* ---------- wings, throats and legs: birds, frogs, crickets ---------- */
WORKS.push(function (T, make) {
  const { TAU, F, rng, bq, ding, puff, wash, wob, loop, hit, pan2, clamp, lerp, room, sing } = T,
    S1 = Math.sin,
    PI = Math.PI;
  const one = (S, r, seed, fn, lu) => () => {
      const x = F((r * S) | 0),
        R = rng(seed);
      fn(x, r, R);
      return hit(r, [x], lu);
    },
    arch = p => u => Math.pow(S1(PI * Math.pow(u, p)), 0.7);
  /* house crow: a stack of partials with its strength near 1.4 kHz, torn by a growl */
  for (let v = 0; v < 4; v++)
    make['crow' + v] = one(0.42 + 0.05 * v, 24000, 301 + v, (x, r, R) => {
      const f = R.r(440, 540),
        d = R.r(0.26, 0.4);
      sing(
        x,
        0.01,
        d,
        u => f * (0.88 + 0.24 * S1(PI * Math.pow(u, 0.6)) - 0.14 * u),
        u => Math.min(1, u * 14) * Math.pow(1 - u, 0.45),
        [0.22, 0.55, 1, 0.85, 0.6, 0.42, 0.28, 0.18, 0.12, 0.07],
        r,
        R,
        { rough: [R.r(70, 105), R.r(0.45, 0.7)], jit: 0.9, air: 0.55 },
      );
      bq(x, 'pk', 1500, 1.2, r, 7, false);
      bq(x, 'hp', 420, 0.7, r, 0, false);
    });
  /* koel: ko-EL, ko-EL, each a little higher and louder than the last, then silence */
  make.koel = one(8.2, 16000, 311, (x, r, R) => {
    let t = 0.05;
    for (let i = 0; i < 7; i++) {
      const k = 1 + 0.045 * i,
        a = 0.35 + 0.11 * i;
      sing(
        x,
        t,
        0.13,
        u => 760 * k * (1 + 0.12 * u),
        u => a * 0.7 * S1(PI * u),
        [1, 0.1, 0.05],
        r,
        R,
        { jit: 0.1 },
      );
      sing(
        x,
        t + 0.15,
        0.36,
        u => k * (1040 + 480 * S1(PI * 0.62 * Math.pow(u, 0.8))),
        u => a * Math.min(1, u * 9) * Math.pow(1 - u, 0.5),
        [1, 0.14, 0.05],
        r,
        R,
        { jit: 0.1 },
      );
      t += 1.12 - 0.035 * i;
    }
  });
  for (let v = 0; v < 3; v++) {
    make['parakeet' + v] = one(
      0.5,
      24000,
      321 + v,
      (x, r, R) => {
        let t = 0.01;
        for (let i = 0; i < 1 + v; i++) {
          const f = R.r(2500, 3100);
          sing(x, t, 0.12, u => f * (1 + 0.32 * S1(PI * u)), arch(0.6), [1, 0.55, 0.3, 0.12], r, R, { rough: [170, 0.35], jit: 0.4 });
          t += 0.15;
        }
      },
      -20,
    );
    make['sparrow' + v] = one(
      0.16,
      32000,
      331 + v,
      (x, r, R) => {
        const f = R.r(3500, 4600);
        sing(
          x,
          0.005,
          R.r(0.05, 0.09),
          v === 1 ? u => f * (1.35 - 0.6 * u) : u => f * (1 + 0.38 * S1(PI * u)),
          arch(0.7),
          [1, 0.22, 0.07],
          r,
          R,
          { jit: 0.1 },
        );
        if (v === 2) sing(x, 0.1, 0.045, u => f * (1.25 - 0.4 * u), arch(0.7), [0.6, 0.1], r, R);
      },
      -22,
    );
    make['coo' + v] = one(
      1.9,
      12000,
      341 + v,
      (x, r, R) => {
        const f = R.r(270, 340),
          P = [
            [0.02, 0.28, 0.55],
            [0.36, 0.62, 1],
            [1.1, 0.3, 0.7],
            [1.45, 0.32, 0.55],
          ];
        for (const [t, d, a] of P.slice(0, 2 + (v % 3)))
          sing(
            x,
            t,
            d,
            u => f * (1 + 0.22 * S1(PI * u)),
            u => a * S1(PI * Math.pow(u, 0.7)) * (1 - 0.45 * (0.5 + 0.5 * S1(TAU * 17 * d * u))),
            [1, 0.16, 0.05],
            r,
            R,
            { air: 0.05 },
          );
        bq(x, 'lp', 1400, 0.7, r, 0, false);
      },
      -21,
    );
  }
  /* black kite, high up: a thin note that shivers downward */
  make.kite = one(
    2.4,
    16000,
    351,
    (x, r, R) => {
      sing(
        x,
        0.02,
        0.35,
        u => 2650 + 350 * u,
        u => u * 0.8,
        [1, 0.12],
        r,
        R,
      );
      sing(
        x,
        0.37,
        1.75,
        u => 3000 - 700 * u + 260 * S1(TAU * (15 * u)),
        u => (1 - u * 0.8) * Math.min(1, (1 - u) * 6),
        [1, 0.16, 0.04],
        r,
        R,
        { jit: 0.2 },
      );
    },
    -21,
  );
  make.barbet = one(
    0.12,
    12000,
    361,
    (x, r, R) =>
      sing(
        x,
        0.004,
        0.075,
        () => 800,
        u => S1(PI * Math.pow(u, 0.5)),
        [1, 0.12, 0.03],
        r,
        R,
      ),
    -22,
  );
  make.gull = one(
    1.3,
    16000,
    365,
    (x, r, R) => {
      for (const [t, f, d] of [
        [0.02, 1150, 0.36],
        [0.45, 1080, 0.3],
        [0.8, 1010, 0.28],
      ])
        sing(x, t, d, u => f * (1.25 - 0.35 * u + 0.1 * S1(PI * u)), arch(0.5), [1, 0.7, 0.4, 0.22, 0.1], r, R, {
          rough: [120, 0.25],
          jit: 0.3,
        });
    },
    -21,
  );
  /* pigeons clapping up */ make.wings = one(
    1.3,
    24000,
    371,
    (x, r, R) => {
      let t = 0.01;
      for (let i = 0; i < 11; i++) {
        puff(x, t * r, 7, 1 - i * 0.07, 0.5, r, R, false, 0.6);
        puff(x, (t + 0.018) * r, 16, 0.35 - i * 0.025, 0.3, r, R, false, 4);
        t += 0.075 + i * 0.004;
      }
    },
    -21,
  );
  /* dogs */ for (let v = 0; v < 4; v++)
    make['bark' + v] = one(0.3, 16000, 381 + v, (x, r, R) => {
      const f = [430, 330, 560, 260][v];
      sing(
        x,
        0.008,
        0.15,
        u => f * (0.75 + 0.65 * S1(PI * Math.pow(u, 0.55))),
        u => Math.min(1, u * 25) * Math.pow(1 - u, 0.8),
        [0.6, 1, 0.8, 0.55, 0.35, 0.22, 0.14, 0.08],
        r,
        R,
        { rough: [95, 0.25], jit: 0.9, air: 0.7 },
      );
      puff(x, r * 0.008, 9, 0.5, 0.55, r, R, false);
      bq(x, 'pk', f * 2.6, 1, r, 5, false);
    });
  make.howl = one(3.4, 16000, 389, (x, r, R) => {
    sing(
      x,
      0.02,
      3.2,
      u => 420 * (1 + 0.55 * S1(PI * Math.min(1, u * 1.15) * 0.72)) * (1 + 0.01 * S1(u * 90)),
      u => Math.pow(S1(PI * Math.pow(u, 0.7)), 0.8),
      [1, 0.5, 0.25, 0.12, 0.05],
      r,
      R,
      { jit: 0.4, air: 0.06 },
    );
  });
  make.moo = one(2.0, 12000, 391, (x, r, R) => {
    sing(
      x,
      0.03,
      1.8,
      u => 118 * (1 + 0.22 * S1(PI * Math.pow(u, 0.8))),
      u => Math.pow(S1(PI * Math.pow(u, 0.75)), 0.8),
      [0.8, 1, 0.9, 0.7, 0.5, 0.42, 0.34, 0.25, 0.2, 0.15, 0.1, 0.08],
      r,
      R,
      { jit: 0.5, air: 0.1 },
    );
    bq(x, 'pk', 330, 1.4, r, 7, false);
    bq(x, 'pk', 850, 1.6, r, 4, false);
    bq(x, 'lp', 1700, 0.7, r, 0, false);
  });
  make.bleat = one(1.0, 16000, 393, (x, r, R) => {
    sing(
      x,
      0.02,
      0.85,
      u => 330 * (1.05 - 0.15 * u),
      u => Math.min(1, u * 12) * Math.pow(1 - u, 0.5) * (0.45 + 0.55 * Math.pow(0.5 + 0.5 * S1(TAU * 8.6 * 0.85 * u), 0.6)),
      [0.5, 0.8, 1, 0.9, 0.6, 0.45, 0.3, 0.2, 0.12],
      r,
      R,
      { rough: [60, 0.2], jit: 0.5, air: 0.14 },
    );
    bq(x, 'pk', 1300, 1.3, r, 5, false);
  });
  /* night: field crickets chirp three or four strokes at a time, a tree cricket never stops */
  make.crickets = () => {
    const r = 24000,
      S = 9,
      n = r * S,
      x = [F(n), F(n)],
      R = rng(401);
    for (let c = 0; c < 9; c++) {
      const f = R.r(4150, 5300),
        k = Math.round(R.r(2.0, 3.4) * S),
        m = R.p([3, 3, 4]),
        g = 0.9 / (1 + R() * 9),
        P = pan2(R.n() * 0.95),
        o = R() * S;
      for (let i = 0; i < k; i++) {
        if (R() < 0.08) continue;
        const t = o + (i * S) / k + R.n() * 0.012;
        for (let q = 0; q < m; q++) {
          const i0 = (((((t + q * 0.031) % S) + S) % S) * r) | 0,
            L = (r * 0.019) | 0;
          for (let j = 0; j < L; j++) {
            const v = Math.sin((TAU * f * (1 - (0.02 * j) / L) * j) / r) * Math.sin((PI * j) / L) * g * (0.7 + 0.1 * q),
              h = (i0 + j) % n;
            x[0][h] += v * P[0];
            x[1][h] += v * P[1];
          }
        }
      }
    }
    const am = wob(n, 5, 402),
      f2 = Math.round(3150 * S) / S;
    for (let i = 0; i < n; i++) {
      const v = Math.sin((TAU * f2 * i) / r) * Math.max(0, Math.sin((TAU * 46 * i) / r)) * 0.035 * (1 + 0.4 * am(i));
      x[0][i] += v * 0.9;
      x[1][i] += v * 0.5;
    }
    return loop(r, x);
  };
  /* after rain: small frogs tick in rows, a bullfrog answers another across the puddle, a toad trills */
  make.frogs = () => {
    const r = 16000,
      S = 11,
      n = r * S,
      x = [F(n), F(n)],
      R = rng(411),
      put = (t, d, f, a, P, H, o) => {
        const y = F((d * r) | 0);
        sing(y, 0, d, f, a, H, r, R, o || {});
        const i0 = (t * r) | 0;
        for (let i = 0; i < y.length; i++) {
          const h = (i0 + i) % n;
          x[0][h] += y[i] * P[0];
          x[1][h] += y[i] * P[1];
        }
      };
    for (let c = 0; c < 5; c++) {
      const f = R.r(1700, 2700),
        P = pan2(R.n()).map(v => v * R.r(0.25, 0.6)),
        rate = R.r(8, 12.5);
      for (let t = R() * 2; t < S - 0.2;) {
        const m = (6 + R() * 9) | 0;
        for (let q = 0; q < m && t < S; q++, t += 1 / rate)
          put(
            t,
            0.035,
            () => f,
            u => S1(PI * Math.pow(u, 0.4)),
            P,
            [1, 0.35, 0.15],
          );
        t += R.r(0.5, 1.9);
      }
    }
    for (const [p, f, o] of [
      [-0.6, 178, 0.3],
      [0.55, 152, 1.15],
    ]) {
      const P = pan2(p).map(v => v * 0.75);
      for (let t = o; t < S - 0.6; t += 1.78)
        put(
          t,
          0.42,
          u => f * (1 + 0.28 * u),
          u => S1(PI * Math.pow(u, 0.7)) * (0.35 + 0.65 * (Math.sin(TAU * 30 * 0.42 * u) > -0.2 ? 1 : 0)),
          P,
          [0.5, 1, 0.8, 0.6, 0.5, 0.35, 0.25],
          { air: 0.08 },
        );
    }
    put(
      3.2,
      3.4,
      () => 1380,
      u => S1(PI * u) * Math.max(0, Math.sin(TAU * 19 * 3.4 * u)),
      pan2(0.2).map(v => v * 0.3),
      [1, 0.15],
    );
    return loop(r, x);
  };
  /* cicadas in the big trees on a hot afternoon */ make.cicadas = () => {
    const r = 24000,
      n = 1 << 17,
      w = wash(
        n,
        r,
        [
          [2000, -30],
          [3400, -12],
          [4600, 0],
          [5600, -1],
          [7000, -10],
          [9000, -24],
        ],
        421,
        2,
        0.3,
      ),
      S = n / r,
      a = Math.round(23 * S) / S,
      g = wob(n, 4, 422);
    for (let i = 0; i < n; i++) {
      const k = (0.55 + 0.45 * Math.sin((TAU * a * i) / r)) * (0.75 + 0.3 * g(i));
      w[0][i] *= k;
      w[1][i] *= k;
    }
    return loop(r, w);
  };
});

/* ---------- bronze, steam, motors: temples, kitchens, workshops, stations ---------- */
WORKS.push(function (T, make) {
  const { TAU, F, rng, bq, ding, bub, puff, wash, cut, wob, kload, loop, hit, pan2, clamp, lerp, room, sing, sat } = T,
    S1 = Math.sin,
    PI = Math.PI;
  const one = (S, r, seed, fn, lu) => () => {
    const x = F((r * S) | 0),
      R = rng(seed);
    fn(x, r, R);
    return hit(r, [x], lu);
  };
  /* struck bronze: [partial, seconds to die, strength], each a close pair, so it beats like a real casting */
  const bell = (x, r, t, f, P, a, R, k = 1) => {
    for (const [q, d, g] of P) {
      const c = 1 + R.n() * 0.0016;
      ding(x, t * r, f * q * c, d * k, a * g * 0.6, r, false, R() * 6);
      ding(x, t * r, f * q * (c + 0.0022 * R.r(0.5, 1.5)), d * k * 0.93, a * g * 0.45, r, false, R() * 6);
    }
  };
  const GHANTA = [
      [0.5, 5, 0.35],
      [1, 4.2, 1],
      [1.19, 3.1, 0.6],
      [1.71, 2.2, 0.45],
      [2.02, 2.0, 0.8],
      [2.74, 1.3, 0.5],
      [3.0, 1.1, 0.35],
      [3.76, 0.8, 0.35],
      [4.07, 0.7, 0.25],
      [5.4, 0.45, 0.2],
    ],
    CHURCH = [
      [0.5, 9, 0.7],
      [1, 6, 0.8],
      [1.2, 5, 0.75],
      [1.5, 3.4, 0.35],
      [2, 3.2, 1],
      [2.5, 1.9, 0.3],
      [2.67, 1.7, 0.3],
      [3, 1.4, 0.4],
      [4, 1, 0.3],
      [5.3, 0.6, 0.15],
    ],
    GONG = [
      [1, 2.4, 1],
      [2.31, 1.5, 0.8],
      [3.9, 0.9, 0.55],
      [5.2, 0.6, 0.4],
      [6.8, 0.4, 0.25],
    ];
  make.bell_temple = one(
    5,
    24000,
    501,
    (x, r, R) => {
      bell(x, r, 0.005, 610, GHANTA, 1, R);
      puff(x, r * 0.005, 2, 0.35, 0.6, r, R, false);
    },
    -20,
  );
  make.bell_temple2 = one(
    4.4,
    24000,
    502,
    (x, r, R) => {
      bell(x, r, 0.005, 742, GHANTA, 1, R, 0.85);
      puff(x, r * 0.005, 2, 0.3, 0.6, r, R, false);
    },
    -20,
  );
  make.bell_hand = one(
    5.5,
    24000,
    503,
    (x, r, R) => {
      let t = 0.01;
      while (t < 3.9) {
        bell(x, r, t, 1420 * R.r(0.997, 1.003), GHANTA, R.r(0.5, 1) * Math.min(1, 4.2 - t), R, 0.16);
        t += R.r(0.085, 0.125);
      }
    },
    -21,
  );
  make.bell_church = one(
    8.5,
    16000,
    504,
    (x, r, R) => {
      bell(x, r, 0.01, 349, CHURCH, 1, R);
      puff(x, r * 0.01, 3, 0.3, 0.4, r, R, false);
    },
    -20,
  );
  /* the school peon and his brass plate */ make.bell_school = one(
    6,
    24000,
    505,
    (x, r, R) => {
      let t = 0.01;
      for (let i = 0; i < 17; i++) {
        bell(x, r, t, 505 * R.r(0.998, 1.002), GONG, R.r(0.7, 1), R, 0.7);
        puff(x, t * r, 2.5, 0.4, 0.55, r, R, false);
        t += i < 13 ? 0.3 - 0.012 * i : 0.16;
      }
    },
    -19,
  );
  make.bell_cycle = one(
    1.0,
    32000,
    506,
    (x, r, R) => {
      for (const t0 of [0.005, 0.34])
        for (let i = 0; i < 6; i++)
          for (const [f, d, a] of [
            [2480, 0.3, 1],
            [2760, 0.26, 0.7],
            [5900, 0.1, 0.35],
            [7350, 0.07, 0.2],
          ])
            ding(x, (t0 + i * 0.031) * r, f, d, a * (1 - i * 0.09) * 0.5, r, false, R() * 6);
    },
    -21,
  );
  /* anklet bells tied to the wheel of a sugarcane press */ make.ghungroo = () => {
    const r = 32000,
      S = 4.5,
      n = (r * S) | 0,
      x = [F(n), F(n)],
      R = rng(507);
    for (let i = 0; i < 9; i++) {
      const t0 = (i * S) / 9;
      for (let k = 0; k < 22; k++) {
        const t = (t0 + Math.pow(R(), 1.6) * 0.34 + S) % S,
          P = pan2(R.n() * 0.4),
          a = R.r(0.15, 1) * (i % 2 ? 0.7 : 1);
        for (const f of [R.r(3900, 4600), R.r(5400, 6800), R.r(8200, 9800)]) {
          ding(x[0], t * r, f, 0.05, a * P[0], r);
          ding(x[1], t * r, f, 0.05, a * P[1], r);
        }
      }
    }
    return loop(r, x);
  };
  make.shankh = one(
    4.2,
    16000,
    508,
    (x, r, R) => {
      sing(
        x,
        0.05,
        3.6,
        u => 318 * (u < 0.06 ? 0.82 + 3 * u : 1) * (1 + 0.004 * S1(u * 70)),
        u => Math.pow(S1(PI * Math.pow(u, 0.55)), 0.7),
        [1, 0.75, 0.5, 0.42, 0.25, 0.16, 0.1, 0.06],
        r,
        R,
        { air: 0.16, jit: 0.25 },
      );
      room([x], r, 1.8, 0.5, 0.5, false);
    },
    -20,
  );
  /* pressure cooker: steam finds its voice, screams, gives up */ make.cooker = one(
    3.1,
    24000,
    511,
    (x, r, R) => {
      const y = F(x.length),
        am = u => (u < 0.16 ? Math.pow(u / 0.16, 2) : u < 0.78 ? 1 : Math.pow((1 - u) / 0.22, 1.6));
      sing(y, 0.02, 2.9, u => 2350 * (1 + 0.05 * Math.min(1, u * 5) + 0.012 * S1(TAU * 31 * u)), am, [1, 0.28, 0.12], r, R, {
        jit: 1.2,
        rough: [27, 0.28],
      });
      for (let i = 0; i < x.length; i++) x[i] = R.n() * 0.9 * am(Math.min(1, i / x.length));
      bq(x, 'bp', 3600, 0.7, r, 0, false);
      for (let i = 0; i < x.length; i++) x[i] = x[i] * 0.8 + y[i] * 0.55;
    },
    -21,
  );
  /* onions in hot oil: thousands of tiny explosions */ make.sizzle = () => {
    const r = 32000,
      S = 5,
      n = r * S,
      x = [F(n), F(n)],
      R = rng(512),
      g = wob(n, 14, 513);
    for (let i = 0; i < 1500 * S; i++) {
      const u = R(),
        a = Math.min(0.8, 0.05 / Math.sqrt(R() + 1e-3)) * clamp(0.7 + 0.5 * g(u * n), 0.15, 1.4),
        P = pan2(R.n() * 0.3);
      puff(x[0], u * n, R.r(0.3, 1.4), a * P[0], R.r(0.6, 0.97), r, R);
      puff(x[1], u * n, R.r(0.3, 1.4), a * P[1], R.r(0.6, 0.97), r, R);
    }
    for (const c of x) bq(c, 'hp', 1500, 0.7, r);
    return loop(r, x);
  };
  for (let v = 0; v < 4; v++)
    make['steel' + v] = one(
      0.9,
      32000,
      520 + v,
      (x, r, R) => {
        let t = 0.004;
        for (let i = 0, m = [2, 1, 4, 3][v]; i < m; i++) {
          const f = R.r(900, 1500);
          for (const [q, d, a] of [
            [1, 0.28, 0.5],
            [2.36, 0.34, 1],
            [3.94, 0.26, 0.8],
            [5.6, 0.18, 0.5],
            [7.8, 0.11, 0.3],
          ])
            ding(x, t * r, f * q * R.r(0.98, 1.02), d * R.r(0.7, 1.2), a * (1 - i * 0.15), r, false, R() * 6);
          puff(x, t * r, 1, 0.4, 0.8, r, R, false);
          t += R.r(0.05, 0.16);
        }
      },
      -21,
    );
  for (let v = 0; v < 3; v++)
    make['clink' + v] = one(
      0.5,
      32000,
      530 + v,
      (x, r, R) => {
        for (let i = 0; i <= v; i++) {
          const t = 0.004 + i * R.r(0.07, 0.13),
            f = R.r(2300, 3300);
          for (const [q, d, a] of [
            [1, 0.13, 1],
            [2.32, 0.08, 0.55],
            [4.05, 0.05, 0.3],
          ])
            ding(x, t * r, f * q, d, a * (1 - i * 0.25), r, false, R() * 6);
        }
      },
      -22,
    );
  /* tea stall: burner and a rolling boil */ make.stove = () => {
    const r = 24000,
      S = 1 << 17,
      x = wash(
        S,
        r,
        [
          [63, -14],
          [125, -7],
          [250, -2],
          [500, 0],
          [1000, -4],
          [2000, -9],
          [4000, -13],
          [8000, -18],
        ],
        541,
        2,
        0.5,
      ),
      n = x[0].length,
      R = rng(542),
      g = wob(n, 12, 543);
    for (let i = 0; i < n; i++) {
      x[0][i] *= 0.05 * (1 + 0.15 * g(i));
      x[1][i] *= 0.05 * (1 + 0.15 * g(i));
    }
    for (let i = 0; i < (90 * n) / r; i++) {
      const f = R.lg(260, 1300),
        a = R() * R() * 0.16,
        P = pan2(R.n() * 0.3),
        j = R() * n;
      bub(x[0], j, f, 0.035, a * P[0], r, 0.4);
      bub(x[1], j, f, 0.035, a * P[1], r, 0.4);
    }
    return loop(r, x);
  };
  /* ceiling fan: three blades, a hum, and the tick nobody ever fixes */ make.fan = () => {
    const r = 16000,
      rev = 4.5,
      S = 8,
      n = r * S,
      w = cut(
        wash(
          1 << 17,
          r,
          [
            [63, -8],
            [125, -3],
            [250, 0],
            [500, -3],
            [1000, -9],
            [2000, -16],
            [4000, -25],
          ],
          551,
          2,
          0.5,
        ),
        n,
      ),
      x = [F(n), F(n)],
      R = rng(552);
    for (let i = 0; i < n; i++) {
      const p = ((i / r) * rev) % 1,
        k = 0.7 + 0.3 * S1(TAU * 3 * p),
        h = 0.01 * S1((TAU * 100 * i) / r) + 0.007 * S1((TAU * 50 * i) / r) + 0.003 * S1((TAU * 200 * i) / r);
      for (let c = 0; c < 2; c++) x[c][i] = w[c][i] * 0.034 * k + h;
    }
    for (let t = 0; t < S * rev; t++) {
      ding(x[0], (t / rev) * r, 1150, 0.012, 0.03 * R.r(0.6, 1.2), r);
      ding(x[1], (t / rev) * r, 1150, 0.012, 0.026, r);
    }
    return loop(r, x);
  };
  /* air conditioner in a window */ make.aircon = () => {
    const r = 16000,
      n = 1 << 17,
      x = wash(
        n,
        r,
        [
          [63, -4],
          [125, -3],
          [250, -2],
          [500, -4],
          [1000, -8],
          [2000, -14],
          [4000, -22],
        ],
        561,
        2,
        0.5,
      ),
      S = n / r,
      q = f => Math.round(f * S) / S;
    for (let i = 0; i < n; i++) {
      const t = i / r,
        h =
          S1(TAU * q(48.5) * t) * 0.9 +
          S1(TAU * q(97) * t) * 0.7 +
          S1(TAU * q(145.5) * t + 1) * 0.3 +
          S1(TAU * q(291) * t) * 0.14 +
          S1(TAU * q(582) * t) * 0.05,
        a = 1 + 0.12 * S1(TAU * q(1.6) * t);
      x[0][i] = x[0][i] * 0.034 + h * 0.016 * a;
      x[1][i] = x[1][i] * 0.034 + h * 0.016 * a;
    }
    return loop(r, x);
  };
  /* mains hum of a transformer or a tired tube light */ make.mains = () => {
    const r = 16000,
      n = r * 2,
      x = F(n),
      R = rng(571);
    for (let k = 1; k <= 24; k++) {
      const a = Math.pow(k, -0.8) * R.r(0.4, 1.2),
        p = R() * 6;
      for (let i = 0; i < n; i++) x[i] += a * S1((TAU * 100 * k * i) / r + p);
    }
    return loop(r, [x]);
  };
  /* road works: a breaker, a compressor behind it, a shovel, a hammer on steel */
  make.works = () => {
    const r = 24000,
      S = 17,
      n = r * S,
      x = [F(n), F(n)],
      R = rng(581),
      c = pan2(-0.15),
      d = pan2(0.35);
    for (const [t0, len] of [
      [0.8, 3.6],
      [6.1, 2.4],
      [10.2, 4.1],
    ])
      for (let t = t0; t < t0 + len; t += (1 / 21.5) * R.r(0.98, 1.02)) {
        const i = t * r,
          a = R.r(0.7, 1);
        for (let k = 0; k < 2; k++) {
          ding(x[k], i, 78, 0.045, a * 1.1 * c[k], r);
          ding(x[k], i, 1240 * R.r(0.99, 1.01), 0.035, a * 0.55 * c[k], r);
          ding(x[k], i, 2870, 0.022, a * 0.45 * c[k], r);
          ding(x[k], i, 4630, 0.012, a * 0.3 * c[k], r);
          puff(x[k], i, 7, a * 0.8 * c[k], 0.55, r, R);
        }
      }
    for (let t = 0; t < S - 0.01; t += 1 / 34) {
      const i = t * r,
        a = 0.13 * R.r(0.8, 1.2);
      for (let k = 0; k < 2; k++) {
        ding(x[k], i, 61, 0.05, a * d[k], r);
        ding(x[k], i, 187, 0.03, a * 0.6 * d[k], r);
        puff(x[k], i, 4, a * 0.5 * d[k], 0.35, r, R);
      }
    }
    for (const t of [5.0, 9.0, 14.8, 15.7])
      for (let k = 0; k < 2; k++) {
        puff(x[k], t * r, 90, 0.3, 0.55, r, R, true, 60);
        puff(x[k], (t + 0.42) * r, 50, 0.26, 0.3, r, R, true, 8);
      }
    for (const t of [5.4, 5.95, 9.35, 9.9, 15.2, 15.75, 16.3])
      for (const [f, l, a] of [
        [690, 0.5, 0.5],
        [1810, 0.42, 0.55],
        [3350, 0.28, 0.4],
        [5120, 0.16, 0.25],
      ]) {
        ding(x[0], t * r, f, l, a * 0.3, r);
        ding(x[1], t * r, f, l, a * 0.42, r);
      }
    room(x, r, 1.2, 0.18);
    return loop(r, x);
  };
  /* a train on jointed track: four axles per pair of coach ends, then the length of a coach. 14 m/s when played at normal speed */
  make.train_roll = () => {
    const r = 24000,
      S = (20.6 / 14) * 4,
      n = (r * S) | 0,
      x = [F(n), F(n)],
      R = rng(591),
      w = cut(
        wash(
          1 << 17,
          r,
          [
            [31, -8],
            [63, -4],
            [125, -4],
            [250, -5],
            [500, -2],
            [1000, 0],
            [2000, -3],
            [4000, -10],
            [8000, -20],
          ],
          592,
          2,
          0.4,
        ),
        n,
      );
    for (let c = 0; c < 2; c++) for (let i = 0; i < n; i++) x[c][i] = w[c][i] * 0.055;
    for (let k = 0; k < 4; k++)
      for (const o of [0.6, 3.5, 6.3, 9.2]) {
        const t = (k * 20.6 + o) / 14,
          a = R.r(0.7, 1),
          i = t * r,
          P = pan2(R.n() * 0.3);
        for (let c = 0; c < 2; c++) {
          ding(x[c], i, 92, 0.09, a * 0.55 * P[c], r);
          ding(x[c], i, 412, 0.05, a * 0.38 * P[c], r);
          ding(x[c], i, 1530, 0.035, a * 0.22 * P[c], r);
          puff(x[c], i, 6, a * 0.42 * P[c], 0.5, r, R);
        }
      }
    return loop(r, x);
  };
  make.train_horn = one(
    2.6,
    24000,
    595,
    (x, r, R) => {
      for (const f of [311, 370])
        sing(
          x,
          0.02,
          1.9,
          u => f * (u < 0.04 ? 0.94 + 1.5 * u : 1),
          u => Math.min(1, u * 22) * Math.min(1, (1 - u) * 14),
          [0.7, 0.9, 1, 0.8, 0.7, 0.5, 0.42, 0.3, 0.22, 0.15, 0.1],
          r,
          R,
          { jit: 0.06, air: 0.05 },
        );
      room([x], r, 1.5, 0.45, 0.4, false);
    },
    -17,
  );
  make.ship_horn = one(
    6.5,
    12000,
    596,
    (x, r, R) => {
      for (const [f, a] of [
        [104, 1],
        [131, 0.6],
      ])
        sing(
          x,
          0.05,
          4.2,
          u => f * (u < 0.05 ? 0.9 + 2 * u : 1),
          u => Math.min(1, u * 9) * Math.min(1, (1 - u) * 8) * a,
          [1, 0.8, 0.75, 0.5, 0.4, 0.28, 0.2, 0.12, 0.08],
          r,
          R,
          { jit: 0.05 },
        );
      room([x], r, 3.4, 1, 0.6, false);
      bq(x, 'lp', 900, 0.7, r, 0, false);
    },
    -19,
  );
});

/* ---------- rooms: what a wall, an arch, a bridge deck gives back. Energy 1, so the send decides how much ---------- */
WORKS.push(function (T, make) {
  const { F, rng, bq } = T,
    r = 48000;
  const ir = (S, seed, taps, late, pre, bands) => () => {
    const n = (r * S) | 0,
      R = rng(seed),
      c = [F(n), F(n)];
    for (const [f, t60, g] of bands)
      for (const x of c) {
        const y = F(n);
        for (let i = (pre * r) | 0; i < n; i++)
          y[i] = R.n() * Math.exp((-6.9078 * (i / r - pre)) / t60) * (late < 1 ? Math.min(1, (i / r - pre) / 0.06 + late) : 1);
        bq(y, 'bp', f, 0.7, r, 0, false);
        for (let i = 0; i < n; i++) x[i] += y[i] * g;
      }
    let e = 0;
    for (const x of c) for (const v of x) e += v * v;
    const k = 1 / Math.sqrt(e / 2 + 1e-9);
    let tw = 0;
    for (const t of taps) tw += t[1] * t[1];
    for (const x of c) for (let i = 0; i < n; i++) x[i] *= k * Math.sqrt(Math.max(0.05, 1 - Math.min(0.9, tw)));
    for (const [t, a, p, lp] of taps)
      for (let s = 0; s < 2; s++) {
        const g = a * (s ? 0.5 + p * 0.5 : 0.5 - p * 0.5) * 1.3,
          i0 = ((t + s * p * 0.0004) * r) | 0,
          w = Math.max(1, ((r / (lp || 6000)) * 0.4) | 0);
        for (let i = 0; i < w * 5 && i0 + i < n; i++) c[s][i0 + i] += ((g * Math.exp(-i / w)) / w) * Math.sqrt(w) * (R() < 0.5 ? 0.8 : 1.2);
      }
    for (const x of c) for (let i = 0; i < n; i++) x[i] *= Math.min(1, (n - i) / (n * 0.15));
    return { r, c };
  };
  /* a street between houses: the far wall answers first, then the length of the street */ make.ir_street = ir(
    1.5,
    701,
    [
      [0.034, 0.42, -0.8, 5000],
      [0.041, 0.38, 0.8, 5000],
      [0.078, 0.28, 0.6, 3500],
      [0.088, 0.26, -0.6, 3500],
      [0.131, 0.2, -0.2, 2500],
      [0.176, 0.16, 0.4, 2000],
      [0.245, 0.12, -0.5, 1800],
    ],
    0.3,
    0.05,
    [
      [180, 1.3, 1],
      [500, 1.25, 0.9],
      [1400, 1.0, 0.7],
      [3800, 0.55, 0.45],
    ],
  );
  /* arches of stone beside you: close, bright, a quick flutter */ make.ir_arcade = ir(
    1.3,
    702,
    [
      [0.006, 0.4, -0.9, 8000],
      [0.011, 0.4, 0.7, 8000],
      [0.017, 0.34, -0.5, 7000],
      [0.023, 0.3, 0.6, 6000],
      [0.031, 0.25, -0.3, 5000],
      [0.044, 0.2, 0.3, 4500],
    ],
    1,
    0.008,
    [
      [200, 1.1, 1],
      [600, 1.15, 1],
      [1700, 0.95, 0.85],
      [4500, 0.6, 0.6],
    ],
  );
  /* under a bridge: deck and road throw the sound up and down */ make.ir_deck = ir(
    1.9,
    703,
    [
      [0.032, 0.5, 0, 5000],
      [0.064, 0.4, 0.1, 4000],
      [0.096, 0.32, -0.1, 3200],
      [0.128, 0.25, 0.1, 2600],
      [0.16, 0.2, -0.1, 2200],
    ],
    0.7,
    0.02,
    [
      [150, 1.9, 1.1],
      [450, 1.7, 1],
      [1300, 1.2, 0.7],
      [3600, 0.7, 0.4],
    ],
  );
  make.ir_hall = ir(
    3.2,
    704,
    [
      [0.021, 0.25, -0.7, 6000],
      [0.036, 0.25, 0.8, 5000],
      [0.058, 0.2, -0.4, 4000],
    ],
    0.5,
    0.02,
    [
      [180, 3.0, 1],
      [550, 2.9, 1],
      [1500, 2.2, 0.8],
      [4000, 1.1, 0.5],
    ],
  );
  make.ir_room = ir(
    0.45,
    705,
    [
      [0.0035, 0.5, -0.6, 9000],
      [0.006, 0.45, 0.6, 8000],
      [0.0095, 0.35, -0.3, 7000],
      [0.014, 0.28, 0.4, 6000],
    ],
    1,
    0.004,
    [
      [220, 0.42, 1],
      [650, 0.36, 0.9],
      [1800, 0.3, 0.8],
      [5000, 0.2, 0.6],
    ],
  );
  make.ir_car = ir(
    0.12,
    706,
    [
      [0.0012, 0.6, -0.4, 7000],
      [0.0021, 0.5, 0.5, 6000],
      [0.0034, 0.4, -0.2, 5000],
    ],
    1,
    0.001,
    [
      [160, 0.11, 1.2],
      [500, 0.07, 0.8],
      [1500, 0.05, 0.5],
    ],
  );
});
