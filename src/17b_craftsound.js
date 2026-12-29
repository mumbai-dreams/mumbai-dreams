/* ============================================================
   17b  SOUND OF THE CRAFT: rotor slap and turbine, outboard, water along the hull, wind in a canopy.
        The loops are built once from single pulses, then only their speed, loudness and dullness change
   ============================================================ */
const CSND = { ok: false, vol: 0.8, C: null, heli: [], boat: [], cam: [0, 0, 0], cv: [0, 0, 0] };
{
  const init = SND.init,
    vol = SND.vol;
  SND.init = () => {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!window.GAME_AUDIO && AC)
      try {
        window.GAME_AUDIO = new AC();
      } catch (e) {
        return;
      }
    init();
    if (window.GAME_AUDIO && !CSND.ok)
      try {
        craftVoices(window.GAME_AUDIO);
      } catch (e) {
        console.warn('craft sound', e);
      }
  };
  SND.vol = v => {
    vol(v);
    CSND.vol = v;
    if (CSND.ok) CSND.master.gain.setTargetAtTime(v * tune.volume, CSND.C.currentTime, 0.05);
  };
  SND.wade = v => SND.splash(0.08 + 0.12 * v);
  SND.canopy = on => {
    if (!CSND.ok) return;
    const t = CSND.C.currentTime;
    CSND.can.gain.setTargetAtTime(on ? 0.2 : 0, t, on ? 0.25 : 0.12);
  };
}
function craftVoices(C) {
  const R = C.sampleRate,
    rnd = RNG(771),
    gain = (v, dst) => {
      const g = C.createGain();
      g.gain.value = v;
      g.connect(dst);
      return g;
    },
    filt = (type, f, q, dst) => {
      const b = C.createBiquadFilter();
      b.type = type;
      b.frequency.value = f;
      b.Q.value = q;
      b.connect(dst);
      return b;
    },
    loop = (b, dst) => {
      const s = C.createBufferSource();
      s.buffer = b;
      s.loop = true;
      s.connect(dst);
      s.start();
      return s;
    };
  const buf = (len, fn) => {
    const b = C.createBuffer(1, Math.round(R * len), R),
      d = b.getChannelData(0);
    fn(d);
    let m = 1e-6;
    for (let i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i]));
    for (let i = 0; i < d.length; i++) d[i] /= m;
    return b;
  };
  /* a pulse that runs over the end of the loop goes on at its start: no seam */ const pulse = (d, t0, len, f) => {
    const n = d.length,
      a = Math.round(t0 * R),
      L = Math.round(len * R);
    for (let i = 0; i < L; i++) d[(a + i) % n] += f(i / R);
  };
  const rotor = buf(24 / 19.575, d => {
    let a = 0,
      b = 0;
    for (let k = 0; k < 24; k++) {
      const g = 1 + [0.11, -0.03, -0.08][k % 3] + (rnd() - 0.5) * 0.08;
      pulse(d, k / 19.575 + (k ? (rnd() - 0.5) * 0.0009 : 0), 0.09, t => {
        const n = rnd() * 2 - 1;
        a += (n - a) * 0.14;
        b += (n - b) * 0.5;
        return (
          g *
          Math.min(1, t / 0.003) *
          (Math.sin(TAU * 46 * t) * Math.exp(-t * 28) * 0.95 +
            Math.sin(TAU * 94 * t + 0.6) * Math.exp(-t * 44) * 0.5 +
            a * Math.exp(-t * 40) * 1.7 +
            b * Math.exp(-t * 120) * 0.3)
        );
      });
    }
  });
  const turb = buf(2, d => {
    const F = [
      [2870, 0.3],
      [4410, 0.16],
      [5890, 0.1],
      [1180, 0.16],
      [588, 0.12],
    ];
    let a = 0,
      b = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / R,
        n = rnd() * 2 - 1;
      a += (n - a) * 0.55;
      b += (a - b) * 0.2;
      let s = (a - b) * 0.55;
      for (const [f, g] of F) s += g * Math.sin(TAU * f * t + 1.2 * Math.sin(TAU * 1.5 * t + f));
      d[i] = s;
    }
  });
  const outb = buf(24 / 90, d => {
    const A = [1, 0.8, 0.95, 0.74, 1.05, 0.86];
    let a = 0;
    for (let k = 0; k < 24; k++)
      pulse(d, k / 90 + (k ? (rnd() - 0.5) * 0.0005 : 0), 0.035, t => {
        a += (rnd() * 2 - 1 - a) * 0.4;
        return (
          A[k % 6] *
          Math.min(1, t / 0.0006) *
          (Math.sin(TAU * 205 * t) * Math.exp(-t * 170) + 0.75 * Math.sin(TAU * 98 * t) * Math.exp(-t * 88) + a * Math.exp(-t * 210) * 0.7)
        );
      });
  });
  const slow = buf(8 / 9, d => {
    /* the old launches: one big cylinder, exhaust under the stern */ let a = 0;
    for (let k = 0; k < 8; k++) {
      const g = 0.85 + rnd() * 0.3;
      pulse(d, k / 9 + (k ? (rnd() - 0.5) * 0.006 : 0), 0.11, t => {
        a += (rnd() * 2 - 1 - a) * 0.2;
        return (
          g *
          Math.min(1, t / 0.002) *
          (Math.sin(TAU * 72 * t) * Math.exp(-t * 34) +
            0.5 * Math.sin(TAU * 151 * t + 0.4) * Math.exp(-t * 60) +
            a * Math.exp(-t * 46) * 1.1)
        );
      });
      pulse(d, (k + 0.45) / 9, 0.02, t => 0.1 * (rnd() * 2 - 1) * Math.exp(-t * 300));
    }
  });
  const hiss = buf(3, d => {
    let a = 0;
    for (let i = 0; i < d.length; i++) {
      a += (rnd() * 2 - 1 - a) * 0.7;
      d[i] = a * Math.min(1, Math.min(i, d.length - i) / 900 + 0.75);
    }
  });
  const cp = C.createDynamicsCompressor();
  cp.threshold.value = -14;
  cp.ratio.value = 4;
  const out = gain(0.9, cp);
  CSND.master = gain(CSND.vol * tune.volume, C.destination);
  cp.connect(CSND.master);
  const chan = () => {
    const p = C.createStereoPanner ? C.createStereoPanner() : C.createGain();
    p.connect(out);
    const lp = filt('lowpass', 6000, 0.3, p);
    return { lp, pan: p.pan || { setTargetAtTime() {} } };
  };
  for (let i = 0; i < 2; i++) {
    const c = chan();
    c.a = gain(0, c.lp);
    c.b = gain(0, c.lp);
    c.sa = loop(rotor, c.a);
    c.sb = loop(turb, c.b);
    c.v = null;
    CSND.heli.push(c);
  }
  for (let i = 0; i < 2; i++) {
    const c = chan();
    c.a = gain(0, c.lp);
    c.d = gain(0, c.lp);
    c.b = gain(0, c.lp);
    c.sa = loop(outb, c.a);
    c.sd = loop(slow, c.d);
    c.bp = filt('bandpass', 900, 0.5, c.b);
    c.sb = loop(hiss, c.bp);
    c.v = null;
    c.r = 0.4;
    CSND.boat.push(c);
  }
  {
    CSND.can = gain(0, out);
    const g = gain(0.6, CSND.can),
      f = filt('bandpass', 620, 0.5, g);
    loop(hiss, f);
    for (const [q, a] of [
      [7.3, 0.22],
      [2.1, 0.18],
      [11.9, 0.1],
    ]) {
      const o = C.createOscillator();
      o.frequency.value = q;
      o.connect(gain(a, g.gain));
      o.start();
    }
  }
  CSND.C = C;
  CSND.ok = true;
}
/* the two nearest of each kind are heard, each keeping its voice while it stays near */
function craftSoundTick(dt) {
  if (!CSND.ok || !(dt > 0)) return;
  const t = CSND.C.currentTime,
    P = camera.position,
    E = camera.matrixWorld.elements,
    S = CSND;
  {
    const q = [P.x, P.y, P.z];
    for (let i = 0; i < 3; i++) {
      const v = (q[i] - S.cam[i]) / dt;
      S.cv[i] = Math.abs(v) < 90 ? S.cv[i] + (v - S.cv[i]) * 0.2 : 0;
      S.cam[i] = q[i];
    }
  }
  const set = (p, v, k = 0.07) => p.setTargetAtTime(v, t, k),
    hear = (v, y, R) => {
      const dx = v.x - P.x,
        dy = y - P.y,
        dz = v.z - P.z,
        d = Math.max(1, Math.hypot(dx, dy, dz)),
        vr = ((v.ux - S.cv[0]) * dx + (v.uy - S.cv[1]) * dy + (v.uz - S.cv[2]) * dz) / d;
      return {
        d,
        g: Math.max(0, 1 / (1 + Math.pow(d / R, 1.35)) - 0.012),
        pan: clamp((dx * E[0] + dy * E[1] + dz * E[2]) / Math.max(9, d), -1, 1) * 0.75,
        dop: clamp(1 / (1 + vr / 340), 0.8, 1.25),
        lp: 500 + 9000 * Math.exp(-d / 210),
      };
    };
  const pick = (voices, L) => {
    L.sort((a, b) => a[0] - b[0]);
    const W = L.slice(0, voices.length).map(q => q[1]);
    for (const c of voices) if (c.v && !W.includes(c.v)) c.v = null;
    for (const v of W)
      if (!voices.some(c => c.v === v)) {
        const c = voices.find(c => !c.v);
        if (c) c.v = v;
      }
  };
  const A = [],
    B = [];
  for (const v of CRAFTS) {
    const d = Math.abs(v.x - P.x) + Math.abs(v.y - P.y) + Math.abs(v.z - P.z);
    if (v.S.craft === 'air') {
      if (v.rpm > 0.02 && d < 1300) A.push([d, v]);
    } else if (d < 420 && v.hp > 0 && (v === PL.on || v.route || Math.abs(v.v) > 1.5)) B.push([d, v]);
  }
  pick(S.heli, A);
  pick(S.boat, B);
  const seat = PL.on && CAM.mode === 2;
  for (const c of S.heli) {
    const v = c.v;
    if (!v) {
      set(c.a.gain, 0, 0.2);
      set(c.b.gain, 0, 0.2);
      continue;
    }
    const h = hear(v, v.y + 2.5, 26),
      own = v === PL.on,
      r = v.rpm,
      load = own ? Math.max(0, _hu.l) * 0.25 : 0.1,
      slap = sat((Math.abs(v.v) - 22) / 26) * 0.45 + sat(-v.uy / 8) * 0.35 + Math.abs(v.wy || 0) * 0.12;
    c.sa.playbackRate.setTargetAtTime(Math.max(0.06, r) * h.dop, t, 0.05);
    c.sb.playbackRate.setTargetAtTime((0.25 + 0.75 * r) * h.dop, t, 0.05);
    set(c.a.gain, h.g * smooth(0.02, 0.5, r) * (0.42 + load + slap) * 1.25);
    set(c.b.gain, h.g * Math.pow(r, 0.6) * (0.085 + load * 0.06) * (seat ? 1.4 : 1));
    set(c.lp.frequency, seat && own ? 1500 : h.lp);
    set(c.pan, h.pan);
  }
  for (const c of S.boat) {
    const v = c.v;
    if (!v) {
      set(c.a.gain, 0, 0.2);
      set(c.b.gain, 0, 0.2);
      set(c.d.gain, 0, 0.2);
      continue;
    }
    const h = hear(v, v.y + 0.6, 13),
      sp = Math.abs(v.v),
      k = sat(sp / v.H.vmax),
      old = v.type === 'launch',
      wet = !(v.fly > 0.12),
      on = v === PL.on || v.route,
      th = Math.abs(v.thr || 0);
    c.r = damp(c.r, wet ? 0.3 + 0.42 * k + 0.28 * th : 1.12, wet ? 3.2 : 9, dt);
    if (old) c.sd.playbackRate.setTargetAtTime(lerp(0.42, 1.05, sat(c.r)) * h.dop, t, 0.08);
    else c.sa.playbackRate.setTargetAtTime(lerp(0.24, 2.05, sat(c.r)) * h.dop, t, 0.04);
    set(c.a.gain, on && !old ? h.g * (0.17 + 0.22 * th + 0.1 * k) : 0);
    set(c.d.gain, on && old ? h.g * (0.34 + 0.3 * th) : 0);
    set(c.b.gain, wet ? h.g * Math.pow(k, 1.3) * 0.62 : 0, 0.05);
    set(c.bp.frequency, 500 + 1500 * k);
    set(c.lp.frequency, h.lp);
    set(c.pan, h.pan);
  }
}
HOOK.draw.push(craftSoundTick);
