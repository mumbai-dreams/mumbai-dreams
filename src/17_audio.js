/* ============================================================
   17  SOUND: the desk. Seven faders, a limiter nothing gets past, ducking under speech, rooms, places in space, a cap on voices.
       Every sound is made by us: 17a works them out while loading, 17c places the city, 17g the vehicles, 17e hands and feet.
       Buses: music · amb (the city) · speech · veh · fx · ui, all into master. Each has a near side (you, your own car) and a far
       side that is dulled when you are indoors or behind closed windows
   ============================================================ */
const SND = (() => {
  let C = null,
    noise = null,
    vol = 0.8;
  const S = {
      ok: false,
      C: null,
      calm: 0,
      list: [
        ['music', 'Music'],
        ['amb', 'City around you'],
        ['speech', 'Voices'],
        ['veh', 'Vehicles'],
        ['fx', 'Hits, steps, things'],
        ['ui', 'Phone and buttons'],
      ],
      lv: { music: 1, amb: 1, speech: 1, veh: 1, fx: 1, ui: 1 },
    },
    N = {},
    B = {},
    now = () => C.currentTime,
    fin = v => (Number.isFinite(v) ? v : 0);
  const to = (p, v, k = 0.08) => {
    p.setTargetAtTime(fin(v), C.currentTime, k);
  };
  const gain = (v, dst) => {
      const g = C.createGain();
      g.gain.value = v;
      if (dst) g.connect(dst);
      return g;
    },
    filt = (type, f, q, dst) => {
      const b = C.createBiquadFilter();
      b.type = type;
      b.frequency.value = f;
      b.Q.value = q;
      if (dst) b.connect(dst);
      return b;
    };
  const osc = (type, f, dst, t0, t1) => {
      const o = C.createOscillator();
      o.type = type;
      o.frequency.value = f;
      o.connect(dst);
      o.start(t0);
      if (t1) o.stop(t1);
      return o;
    },
    nz = (dst, t0, t1, rate = 1) => {
      const s = C.createBufferSource();
      s.buffer = noise;
      s.loop = true;
      s.playbackRate.value = rate;
      s.connect(dst);
      s.start(t0, fxr() * 2);
      if (t1) s.stop(t1);
      return s;
    };
  const env = (g, t, a, pk, d, end = 0.0001) => {
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, pk), t + a);
    g.gain.exponentialRampToValueAtTime(end, t + a + d);
  };
  const comp = (T, R, kn, a, r) => {
    const c = C.createDynamicsCompressor();
    c.threshold.value = T;
    c.ratio.value = R;
    c.knee.value = kn;
    c.attack.value = a;
    c.release.value = r;
    /* browsers add make-up gain of their own: take it off again */ const g = gain(Math.pow(10, (-(-(T - T / R)) * 0.6) / 20));
    c.connect(g);
    c.out = g;
    return c;
  };
  S.init = () => {
    if (C) {
      C.resume && C.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC && !window.GAME_AUDIO) return;
    try {
      C = window.GAME_AUDIO || new AC({ latencyHint: 'interactive' });
    } catch (e) {
      C = null;
      return;
    }
    window.GAME_AUDIO = C;
    S.C = C;
    const real = C.destination;
    /* the end of the line: limiter, then a curve that can bend but not break */ N.clip = C.createWaveShaper();
    {
      const n = 2049,
        c = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const x = ((i / (n - 1)) * 2 - 1) * 2,
          a = Math.abs(x);
        c[i] = Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.27 * Math.tanh((a - 0.7) / 0.27));
      }
      N.clip.curve = c;
    }
    N.clip.connect(real);
    N.pre = gain(0.5, N.clip);
    N.lim = comp(-7, 20, 3, 0.002, 0.11);
    N.lim.out.connect(N.pre);
    N.guest = gain(1, N.lim);
    /* what other files send straight to the speakers comes in here */ N.master = gain(vol * tune.volume, N.lim);
    N.sum = gain(1, N.master);
    /* rooms: two of them, so one can fade into the other */ N.wet = gain(0, N.sum);
    N.rev = gain(1);
    N.room = [0, 1].map(() => {
      const c = C.createConvolver(),
        g = gain(0, N.wet);
      c.normalize = false;
      N.rev.connect(c);
      c.connect(g);
      return { c, g, k: '' };
    });
    N.ri = 0;
    for (const [id] of S.list) {
      const b = (B[id] = {});
      b.user = gain(S.lv[id], N.sum);
      b.duck = gain(1, b.user);
      b.mid = gain(1, b.duck);
      b.in = gain(1, b.mid);
      b.og = gain(1, b.mid);
      b.lp = filt('lowpass', 20000, -3, b.og);
      b.out = b.lp;
      b.send = gain({ music: 0, amb: 0.1, speech: 0.3, veh: 0.55, fx: 0.8, ui: 0 }[id], N.rev);
      b.user.connect(b.send);
    }
    N.sfx = B.fx.in;
    S.bus = B;
    S.N = N;
    N.ear = C.createAnalyser();
    N.ear.fftSize = 512;
    B.speech.user.connect(N.ear);
    noise = C.createBuffer(2, C.sampleRate * 3, C.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = noise.getChannelData(c);
      for (let i = 0; i < d.length; i++) d[i] = fxr() * 2 - 1;
    }
    const t = now();
    /* wind past the ears */ N.wind = gain(0, B.amb.in);
    N.windF = filt('bandpass', 500, 0.6, N.wind);
    nz(N.windF, t);
    N.sir = gain(0, B.veh.out);
    N.sirO = osc('sawtooth', 700, filt('lowpass', 1900, 1, N.sir), t);
    makeVoices();
    S.ok = true;
    for (const f of S.boot) f(C);
    /* anything that asks for the speakers from now on gets the guest entrance, so nobody can go round the limiter */ try {
      Object.defineProperty(C, 'destination', { get: () => N.guest, configurable: true });
    } catch (e) {}
  };
  S.boot = [];
  S.tools = {
    gain,
    filt,
    osc,
    nz,
    env,
    to,
    get C() {
      return C;
    },
    get noise() {
      return noise;
    },
    N,
    B,
  };
  S.vol = v => {
    vol = v;
    if (C) to(N.master.gain, v * tune.volume, 0.05);
  };
  addEventListener('tune', () => S.vol(vol));
  S.volume = () => vol;
  S.suspend = b => {
    if (C) b ? C.suspend() : C.resume();
  };
  S.setBus = (id, v) => {
    if (!(id in S.lv)) return;
    S.lv[id] = sat(v);
    if (C) to(B[id].user.gain, S.lv[id] * S.lv[id], 0.05);
  };
  /* speech comes first: music steps far back, the city a little. k 0..1 */ let dk = 0,
    da = 0;
  /* over: the same for street and vehicles only, while somebody talks on the radio */ S.over = 0;
  S.duck = k => {
    const o = Math.max(k, S.over);
    if (!S.ok || (Math.abs(k - dk) < 0.02 && Math.abs(o - da) < 0.02)) return;
    const up = o > da || k > dk;
    dk = k;
    da = o;
    const f = up ? 0.07 : 0.45;
    to(B.music.duck.gain, 1 - 0.8 * k, f);
    to(B.amb.duck.gain, 1 - 0.66 * o, f);
    to(B.veh.duck.gain, 1 - 0.74 * o, f);
    to(B.fx.duck.gain, 1 - 0.45 * k, f);
  };
  S.ducked = () => dk;
  /* the room you are in, by name of its echo, and how much of it you hear */ S.space = (k, wet) => {
    if (!S.ok) return;
    to(N.wet.gain, wet, 0.35);
    const a = N.room[N.ri];
    if (a.k === k) return;
    const b = N.room[1 - N.ri];
    if (now() < (N.rt || 0)) return;
    const ir = BANK.ir(k);
    if (!ir) return;
    N.rt = now() + 1.1;
    b.c.buffer = ir;
    b.k = k;
    to(b.g.gain, 1, 0.22);
    to(a.g.gain, 0, 0.22);
    N.ri = 1 - N.ri;
  };
  /* how closed you are against the street: 0 open air .. 1 indoors with the door shut. Set by SND.room(k) and by the car you sit in */ S.seal =
    (k, tau = 0.22) => {
      if (!S.ok) return;
      for (const id of ['amb', 'veh', 'fx', 'speech', 'music']) {
        const b = B[id];
        to(b.lp.frequency, 20000 * Math.pow(id === 'amb' ? 0.03 : 0.04, k), tau);
        to(b.og.gain, 1 - k * (id === 'amb' ? 0.76 : 0.66), tau);
      }
    };

  /* ---------- where a sound comes from. ref = metres at which it has its own loudness, max = where it is gone ---------- */
  const H = { g: 0, pan: 0, lp: 0, d: 0 },
    ear = { x: 0, y: 0, z: 0, rx: 1, rz: 0, fx: 0, fz: 1 };
  S.listen = () => {
    const e = camera.matrixWorld.elements,
      l = hyp(e[0], e[2]) || 1;
    ear.x = camera.position.x;
    ear.y = camera.position.y;
    ear.z = camera.position.z;
    ear.rx = e[0] / l;
    ear.rz = e[2] / l;
    ear.fx = e[2] / l;
    ear.fz = -e[0] / l;
    return ear;
  };
  S.ear = ear;
  S.hear = (x, z, ref = 6, max = 90, y) => {
    const dx = x - ear.x,
      dz = z - ear.z,
      dy = y === undefined ? 0 : y - ear.y,
      d = Math.sqrt(dx * dx + dz * dz + dy * dy),
      r = (dx * ear.rx + dz * ear.rz) / Math.max(ref * 0.8, d),
      back = dx * ear.fx + dz * ear.fz < 0 ? 0.72 : 1,
      w = Math.max(0, 1 - d / max);
    H.d = d;
    H.g = (ref / Math.max(ref, d)) * Math.min(1, w * w * 2.2);
    H.pan = clamp(r, -1, 1) * 0.82;
    H.lp = Math.max(500, 19000 * Math.exp(-d / 95) * back);
    return H;
  };
  /* walls in between: two or three samples along the line at head height. 0 clear .. 1 shut off */ S.blocked = (x, z) => {
    const dx = x - ear.x,
      dz = z - ear.z,
      d = hyp(dx, dz);
    if (d < 5) return 0;
    const n = Math.min(9, Math.ceil(d / 6));
    let h = 0;
    for (let i = 1; i < n; i++) {
      const X = ear.x + (dx * i) / n,
        Z = ear.z + (dz * i) / n;
      for (const k of solidsNear(X, Z, 0.1))
        if (!SOLID.r[k] && SOLID.h[k] > 5 && circleSolid(X, Z, 0.1, k)) {
          h++;
          break;
        }
      if (h > 1) break;
    }
    return h > 1 ? 1 : h ? 0.7 : 0;
  };

  /* ---------- voices: a fixed number, the least important gives way ---------- */
  const CAP = { all: 46, horn: 4, bird: 5, step: 7, hit: 10, voice: 6, door: 5, amb: 9, far: 5, water: 6, ui: 5 },
    LIVE = [];
  S.live = LIVE;
  S.CAP = CAP;
  S.lost = 0;
  S.may = (cat, pri, lv, len) => {
    const t = now();
    let n = 0;
    for (let i = LIVE.length - 1; i >= 0; i--) {
      if (LIVE[i].t < t) LIVE.splice(i, 1);
      else if (LIVE[i].cat === cat) n++;
    }
    const q = pri * 12 + 20 * Math.log10(lv + 1e-5),
      full = LIVE.length >= CAP.all;
    if (n >= (CAP[cat] || 6) || full) {
      let w = null;
      for (const v of LIVE) if (((full && n < (CAP[cat] || 6)) || v.cat === cat) && (!w || v.q < w.q)) w = v;
      if (!w || w.q >= q) {
        S.lost++;
        return null;
      }
      w.stop && w.stop();
      LIVE.splice(LIVE.indexOf(w), 1);
    }
    const v = { cat, q, t: t + len, stop: null };
    LIVE.push(v);
    return v;
  };
  /* one sound from the workshop. o: g loudness, rate, x z y (else it is at your ear) with ref max, bus, near, lp, at (seconds from now), pri, cat, pan, off, len, shut (0..1 behind a wall) */
  S.shot = (name, o = {}) => {
    if (!S.ok) return null;
    const b = typeof name === 'string' ? BANK.buf(name) : name;
    if (!b) return null;
    let g = o.g ?? 1,
      pan = o.pan || 0,
      lp = o.lp || 0,
      late = o.at || 0;
    if (o.x !== undefined) {
      const h = S.hear(o.x, o.z, o.ref, o.max, o.y);
      if (h.g < 0.004) return null;
      const w = o.shut ?? (o.see ? 0 : S.blocked(o.x, o.z));
      g *= h.g * (1 - 0.62 * w);
      pan = h.pan * (1 - 0.4 * w);
      lp = Math.min(lp || 2e4, h.lp * (1 - 0.86 * w));
      late += h.d / 340;
    }
    if (g < 0.0025) return null;
    const rate = o.rate || 1,
      len = (o.len || b.duration) / rate,
      v = S.may(o.cat || 'hit', o.pri || 1, g, len + late);
    if (!v) return null;
    const t = now() + late + 0.002,
      s = C.createBufferSource(),
      a = C.createGain();
    s.buffer = b;
    s.playbackRate.value = rate;
    a.gain.value = g;
    let out = a;
    if (lp && lp < 15000) {
      const f = filt('lowpass', lp, -3);
      a.connect(f);
      out = f;
    }
    if (pan) {
      const p = C.createStereoPanner ? C.createStereoPanner() : C.createGain();
      if (p.pan) p.pan.value = pan;
      out.connect(p);
      out = p;
    }
    const bus = B[o.bus || 'fx'];
    out.connect(o.near ? bus.in : bus.out);
    s.connect(a);
    s.start(t, o.off || 0);
    if (o.len) {
      a.gain.setValueAtTime(g, t + len - 0.04);
      a.gain.linearRampToValueAtTime(0, t + len);
      s.stop(t + len + 0.01);
    }
    s.onended = () => out.disconnect();
    v.stop = () => {
      try {
        to(a.gain, 0, 0.012);
        s.stop(now() + 0.06);
      } catch (e) {}
    };
    v.g = a.gain;
    return v;
  };
  /* a loop that is only running while it can be heard. set(loudness, pan, dullness Hz, how fast, speed) */
  S.bed = (name, o = {}) => {
    const b = { name, g: 0, src: null, quiet: 0, rate: 1 };
    b.set = (g, pan = 0, lp = 20000, tau = 0.5, rate = 1) => {
      g = fin(g);
      b.g = g;
      b.pan = pan;
      b.lp = lp;
      b.tau = tau;
      b.rate = rate;
      if (!S.ok) return;
      if (!b.src) {
        if (g < 0.002) return;
        const f = BANK.buf(name);
        if (!f) return;
        b.a = gain(0);
        let out = b.a;
        if (o.lp !== 0) {
          b.f = filt('lowpass', Math.min(20000, lp), -3);
          b.a.connect(b.f);
          out = b.f;
        }
        if (o.pan !== 0 && C.createStereoPanner) {
          b.p = C.createStereoPanner();
          b.p.pan.value = pan;
          out.connect(b.p);
          out = b.p;
        }
        out.connect(o.near ? B[o.bus || 'amb'].in : B[o.bus || 'amb'].out);
        b.end = out;
        const s = (b.src = C.createBufferSource());
        s.buffer = f;
        s.loop = true;
        s.playbackRate.value = rate;
        s.connect(b.a);
        s.start(now(), fxr() * f.duration * 0.95);
      }
      to(b.a.gain, g, tau);
      if (b.f) to(b.f.frequency, Math.min(20000, lp), tau);
      if (b.p) to(b.p.pan, pan, tau);
      to(b.src.playbackRate, rate, Math.min(tau, 0.2));
      if (g < 0.002) {
        if ((b.quiet += 1) > 10) {
          const s = b.src,
            e = b.end;
          s.stop(now() + 0.3);
          s.onended = () => e.disconnect();
          b.src = b.f = b.p = null;
          b.quiet = 0;
        }
      } else b.quiet = 0;
    };
    return b;
  };

  S.rain = v => {
    S.rainK = v;
  };
  S.beds = (sea, city, wind) => {
    S.driveWind = wind;
  };
  /* wind: speed of your own, and the breeze on open ground */ S.wind = (v, f) => {
    if (!S.ok) return;
    to(N.wind.gain, v, 0.3);
    to(N.windF.frequency, f, 0.3);
  };
  S.siren = (v, near) => {
    if (!S.ok || S.sirens) return;
    const t = now();
    N.sir.gain.setTargetAtTime(v * 0.1, t, 0.15);
    const w = performance.now() / 1000;
    N.sirO.frequency.setTargetAtTime(near ? ((w * 3.2) % 1 < 0.5 ? 760 : 1040) : 640 + 520 * (0.5 - 0.5 * Math.cos(w * 2.4)), t, 0.03);
  };
  /* quick knocks made on the spot, for when the workshop has nothing better */
  const hitN = (g, f, q, d, type = 'bandpass', rate = 1, dst = B.fx.in) => {
      const t = now(),
        e = gain(0, dst);
      env(e, t, 0.003, g, d);
      nz(filt(type, f, q, e), t, t + d + 0.05, rate);
    },
    tone = (type, f0, f1, g, d, dst = B.fx.in, dl = 0) => {
      const t = now() + dl,
        e = gain(0, dst);
      env(e, t, 0.004, g, d);
      const o = osc(type, f0, e, t, t + d + 0.05);
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d);
    };
  S.tools.hitN = hitN;
  S.tools.tone = tone;
  const guard =
    f =>
    (...a) => {
      if (S.ok) return f(...a);
    };
  S.guard = guard;
  S.step = guard(v => {
    hitN(0.1 * v, 300 + fxr() * 200, 0.8, 0.06, 'lowpass');
    hitN(0.05 * v, 2400 + fxr() * 1500, 0.8, 0.05);
  });
  S.whoosh = guard(v => {
    const t = now(),
      e = gain(0, B.fx.in);
    env(e, t, 0.05, 0.16 * v, 0.14);
    const f = filt('bandpass', 700, 1.2, e);
    f.frequency.exponentialRampToValueAtTime(2200, t + 0.12);
    nz(f, t, t + 0.25);
  });
  S.punch = guard(v => {
    tone('sine', 170, 55, 0.55 * v, 0.12);
    hitN(0.35 * v, 900, 0.7, 0.07, 'lowpass');
    if (v > 0.9) tone('triangle', 520, 300, 0.18, 0.07);
  });
  S.thud = guard(v => {
    tone('sine', 110, 42, 0.5 * v, 0.2);
    hitN(0.22 * v, 420, 0.6, 0.12, 'lowpass');
  });
  S.clank = guard(v => {
    for (const f of [523, 1130, 1877, 2690]) tone('square', f * (0.95 + fxr() * 0.1), f * 0.97, 0.05 * v, 0.22 + fxr() * 0.2);
    hitN(0.22 * v, 1900, 1.5, 0.12);
  });
  S.crash = guard(v => {
    tone('sine', 95, 34, 0.7 * v, 0.28);
    hitN(0.55 * v, 1100, 0.5, 0.26 + v * 0.25, 'lowpass');
    hitN(0.24 * v, 4200, 0.7, 0.3);
    for (const f of [410, 890, 1410]) tone('triangle', f * (0.9 + fxr() * 0.2), f * 0.8, 0.09 * v, 0.3);
  });
  S.splash = guard(v => {
    hitN(0.42 * v, 900, 0.4, 0.7, 'lowpass');
    hitN(0.2 * v, 3000, 0.5, 0.5);
  });
  S.door = guard(() => {
    hitN(0.3, 500, 0.8, 0.07, 'lowpass');
  });
  S.flap = guard(() => {
    S.shot('wings', { g: 0.5, pan: fxr() - 0.5, bus: 'amb', cat: 'bird' });
  });
  S.wave = guard((x, z, v) => {
    S.shot('wave' + ((fxr() * 3) | 0), {
      x,
      z,
      ref: 14,
      max: 120,
      g: 0.62 * v,
      rate: 0.85 + fxr() * 0.3,
      bus: 'amb',
      cat: 'water',
      see: 1,
      pri: 0.8,
    });
  });
  /* d = seconds after the flash: 340 metres for each */ S.thunder = guard(d => {
    const i = d < 1.7 ? 0 : d < 3.6 ? 1 : d < 8 ? 2 : 3;
    S.shot('thunder' + i, { at: d, g: [1.25, 1.0, 0.72, 0.5][i], rate: 0.9 + fxr() * 0.2, bus: 'amb', cat: 'far', pri: 3 });
  });
  S.train = guard(() => {
    S.shot('train_horn', { g: 0.3, lp: 2600, bus: 'amb', cat: 'far', pan: fxr() * 1.2 - 0.6 });
  });
  S.shout = guard(p => {
    const f = p.o && (p.o.k === 's' || p.o.k === 'f') ? 1 : 0,
      v = ((fxr() * 3) | 0) * 2 + f;
    S.shot('shout' + v, { x: p.x, z: p.z, ref: 3.2, max: 60, g: 0.62, rate: 0.92 + fxr() * 0.18, bus: 'speech', cat: 'voice', pri: 2 });
  });
  /* street animals */ S.bark = guard((a, n = 2) => {
    const v = Math.abs(Math.round((a.sc || 0.9) * 97)) % 4;
    for (let i = 0; i < n; i++)
      S.shot('bark' + v, {
        x: a.x,
        z: a.z,
        ref: 4,
        max: 85,
        g: 0.62 * (0.8 + fxr() * 0.3),
        rate: 0.94 + fxr() * 0.1,
        at: i * (0.26 + fxr() * 0.12),
        cat: 'bird',
        bus: 'amb',
        pri: 1.4,
      });
  });
  S.moo = guard((a, goat) => {
    S.shot(goat ? 'bleat' : 'moo', { x: a.x, z: a.z, ref: 4, max: 60, g: 0.55, rate: 0.9 + fxr() * 0.2, cat: 'bird', bus: 'amb' });
  });
  S.crow = () => {};
  /* ---- plucked and struck voices rendered once, reused by jingles ---- */ const V = {};
  function buf(len, fn) {
    const b = C.createBuffer(1, (C.sampleRate * len) | 0, C.sampleRate),
      d = b.getChannelData(0);
    fn(d, C.sampleRate);
    return b;
  }
  function makeVoices() {
    V.pl = buf(1.7, (d, r) => {
      const n = Math.round(r / 220),
        k = new Float32Array(n);
      for (let i = 0; i < n; i++) k[i] = fxr() * 2 - 1;
      for (let i = 0, p = 0; i < d.length; i++) {
        const q = (p + 1) % n,
          v = k[p];
        k[p] = (k[p] * 0.5 + k[q] * 0.5) * 0.9965;
        p = q;
        d[i] = Math.tanh(v * 1.6) * Math.min(1, i / 60) * (1 - i / d.length);
      }
    });
    const tb = (f0, f1, dec, nzv, len) =>
      buf(len, (d, r) => {
        let ph = 0;
        for (let i = 0; i < d.length; i++) {
          const t = i / r,
            f = f1 + (f0 - f1) * Math.exp(-t * 34);
          ph += (f / r) * TAU;
          d[i] =
            (Math.sin(ph) + 0.35 * Math.sin(ph * 2.01) + 0.18 * Math.sin(ph * 3.02)) * Math.exp(-t * dec) * 0.7 +
            (fxr() * 2 - 1) * nzv * Math.exp(-t * 90);
        }
      });
    V.dha = tb(190, 82, 7, 0.35, 0.7);
    V.na = tb(520, 415, 13, 0.3, 0.4);
  }
  const play = (b, t, g, rate = 1, dst = B.music.in, pan = 0) => {
      const s = C.createBufferSource();
      s.buffer = b;
      s.playbackRate.value = rate;
      const v = gain(g, dst);
      s.connect(v);
      s.start(t);
    },
    semi = n => Math.pow(2, n / 12);
  S.V = V;
  S.play = play;
  S.jingle = guard(k => {
    const t = now() + 0.03,
      seq = { win: [0, 4, 6, 7, 11, 12, 16], money: [12, 16, 19], fail: [7, 6, 3, 1], start: [0, 7, 12], blip: [12] }[k] || [0];
    seq.forEach((n, i) => play(V.pl, t + i * (k === 'win' ? 0.13 : 0.09), k === 'blip' ? 0.13 : 0.34, semi(n), B.ui.in));
    if (k === 'win') {
      play(V.dha, t, 0.55, 1, B.ui.in);
      play(V.na, t + 0.26, 0.4, 1, B.ui.in);
      play(V.dha, t + 0.78, 0.6, 1, B.ui.in);
    }
  });
  /* the radio lives in 17d */ S.radio = () => 'Radio off';
  S.radioOn = () => 0;
  S.radioTick = () => {};
  S.ui = guard(k => play(V.pl, now() + 0.005, 0.09, semi(k ? 12 : 7), B.ui.in));
  S.ready = () => !!S.ok;
  /* the phone rings: two rising plucks, twice */ S.ring = guard(() => {
    const t = now() + 0.02;
    for (let k = 0; k < 2; k++) [0, 4, 7, 12, 7, 12].forEach((n, i) => play(V.pl, t + k * 1.3 + i * 0.13, 0.26, semi(n + 5), B.ui.in));
  });
  return S;
})();
