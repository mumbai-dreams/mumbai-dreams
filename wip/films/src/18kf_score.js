/* ============================================================
   18kf  FILM MUSIC, and there is little of it. Three pieces, made of the melody of the title (TM_AIR in 19t) with the instruments of 17d:
          home    the melody itself, a bamboo flute over a drone: somebody comes home, or stays
          loss    the same melody slower and with its third lowered, on a reed organ: somebody is missing
          shadow  no melody: a low note that swells and a second one that does not fit it: somebody was here before us
          S.score('home', { in: 2, vol: 1, from: 0 }) begins a piece (in = seconds until it is there, from = line of the melody), S.score(null, 3) lets it go. The end of a film lets it go by itself, a skipped film at once.
          In the notes for a line (18m1i): 'music loss @.6'. Music steps back under speech by itself (17f). FILMU.on = 0 switches it off
   ============================================================ */
const FILMU = { on: 1, c: null, room: null };
{
  const PIECE = {
      home: {
        beat: 1.06,
        drone: 0.8,
        inst: 'flute',
        g: 0.5,
        wait: 2.6,
        lines: [0, 1, 3],
        pad: [
          [-12, 0.11],
          [-5, 0.085],
          [4, 0.045],
        ],
      },
      loss: {
        beat: 1.34,
        drone: 0.7,
        inst: 'harm',
        g: 0.42,
        wait: 3.4,
        lines: [0, 3],
        minor: 1,
        down: 12,
        pad: [
          [-12, 0.12],
          [-5, 0.08],
          [3, 0.05],
        ],
      },
      shadow: {
        beat: 1,
        drone: 0,
        inst: null,
        pad: [
          [-24, 0.26],
          [-12, 0.15],
          [-11, 0.052],
        ],
        pulse: 5.2,
      },
    },
    FLAT = { 4: 3, 6: 5, 9: 8, 11: 10, '-1': -2 },
    T = () => SND.tools;
  const room = v => {
    /* a large place with a tail of three seconds that grows darker */ const C = SND.C,
      R = C.sampleRate,
      n = Math.round(R * 3.0);
    if (!FILMU.ir) {
      const ir = (FILMU.ir = C.createBuffer(2, n, R));
      for (let c = 0; c < 2; c++) {
        const x = ir.getChannelData(c);
        let y = 0;
        for (let i = 0; i < n; i++) {
          const u = i / n;
          y += (0.75 * Math.exp(-3.2 * u) + 0.05) * (fxr() * 2 - 1 - y);
          x[i] = y * Math.exp(-5.2 * u) * Math.min(1, i / 700);
        }
      }
    }
    const q = C.createConvolver();
    q.buffer = FILMU.ir;
    q.connect(T().gain(0.55, v));
    return q;
  };
  FILMU.stop = function (sec = 3) {
    const c = this.c;
    if (!c) return;
    this.c = null;
    if (!c.v) return;
    try {
      c.v.gain.cancelScheduledValues(0);
      c.v.gain.setTargetAtTime(0, SND.C.currentTime, sec / 3);
      setTimeout(() => c.v.disconnect(), sec * 2400 + 600);
    } catch (e) {}
  };
  FILMU.play = function (name, o = {}) {
    const P = PIECE[name];
    if (!P || !this.on) return;
    if (this.c && this.c.name === name) {
      if (o.vol) this.c.vol = o.vol;
      return;
    }
    this.stop(2.4);
    this.c = { name, P, o, vol: o.vol ?? 1, v: null, line: o.from || 0, note: 0, last: null, d: 0, pad: 0, t: 0, p: 0 };
  };
  Film.prototype.score = function (name, o) {
    if (name) FILMU.play(name, o || {});
    else FILMU.stop(typeof o === 'number' ? o : 3);
    return this;
  };
  FILMU.tick = function () {
    const c = this.c;
    if (
      !c ||
      typeof SND === 'undefined' ||
      !SND.ok ||
      !SND.C ||
      SND.C.state !== 'running' ||
      typeof RMUSIC === 'undefined' ||
      typeof BANK === 'undefined'
    )
      return;
    if (!BANK.late) {
      BANK.second && BANK.second();
      return;
    }
    const C = SND.C,
      t = C.currentTime,
      P = c.P;
    if (!c.v) {
      c.v = T().gain(0, SND.bus.music.in);
      c.dry = T().gain(0.8, c.v);
      c.dry.connect(room(c.v));
      c.v.gain.setTargetAtTime(1.25 * c.vol, t, (c.o.in ?? 2) / 2.2);
      c.d = c.pad = t + 0.1;
      c.t = t + (c.o.wait ?? P.wait ?? 0);
      c.p = t + 0.4;
      c.was = c.vol;
    }
    if (c.was !== c.vol) {
      c.was = c.vol;
      c.v.gain.setTargetAtTime(1.25 * c.vol, t, 0.8);
    }
    if (P.drone) {
      if (c.d < t - 1) c.d = t + 0.1;
      while (c.d < t + 0.8) {
        [
          ['tanp_p', 0.42, 1],
          ['tanp_s', 0.36, 1],
          ['tanp_s', 0.36, 1.002],
          ['tanp_S', 0.55, 1],
        ].forEach(([n, g, r], i) => RMUSIC.hit(c.dry, n, c.d + i * 1.3 + fxr() * 0.03, g * P.drone, r));
        c.d += 5.4;
      }
    }
    if (c.pad < t - 1) c.pad = t + 0.1;
    while (c.pad < t + 0.8) {
      for (const [n, g] of P.pad) RMUSIC.hold(c.dry, 'str', n, c.pad, 9, g, { a: 4, r: 4.5, swell: 0.5 });
      c.pad += 11.5;
    }
    if (P.pulse) {
      if (c.p < t - 1) c.p = t + 0.2;
      while (c.p < t + 0.8) {
        RMUSIC.pluck(c.dry, 'bass', -24, c.p, 0.5);
        c.p += P.pulse + fxr() * 0.4;
      }
    }
    if (!P.inst || typeof TM_AIR === 'undefined') return;
    if (c.t < t - 1) c.t = t + 0.5;
    while (c.t < t + 0.8) {
      const L = TM_AIR[P.lines[c.line % P.lines.length]],
        [, n0, len, g] = L[c.note],
        n = (P.minor && FLAT[n0] !== undefined ? FLAT[n0] : n0) - (P.down || 0),
        near = c.last !== null && Math.abs(c.last - n) < 5;
      RMUSIC.hold(
        c.dry,
        P.inst,
        n,
        c.t + fxr() * 0.03,
        len * P.beat * 0.97,
        P.g * g,
        Object.assign({ a: near ? 0.08 : 0.18, r: 0.28, swell: len > 2 ? -0.25 : 0 }, near && P.inst === 'flute' ? { from: c.last } : {}),
      );
      c.last = n;
      if (++c.note >= L.length) {
        c.note = 0;
        c.last = null;
        c.line++;
        c.t += (P.lines.length > 1 ? 3.6 : 6) * P.beat;
      } else c.t += L[c.note][0] * P.beat || 0.01;
    }
  };
  HOOK.draw.push(() => {
    if (!FILMU.c || !GAME.on || GAME.paused || FILMU.err) return;
    try {
      FILMU.tick();
    } catch (e) {
      FILMU.err = 1;
      console.warn('film music', e && e.message);
    }
  });
  /* the older scenes ask SCORE (19i) for warm, sad, tense and theme: they get these pieces too, instead of bare oscillators */
  HOOK.load.push(() => {
    if (typeof SCORE === 'undefined') return;
    const M = { warm: 'home', theme: 'home', sad: 'loss', tense: 'shadow' };
    SCORE.play = k => {
      SCORE.m = null;
      if (M[k]) FILMU.play(M[k], { in: 1.5, wait: k === 'theme' ? 0.4 : 1.6, vol: k === 'theme' ? 1.15 : 0.9 });
      else FILMU.stop(2);
    };
    SCORE.stop = () => {
      SCORE.m = null;
      FILMU.stop(2.5);
    };
  });
  {
    const c = CINE.close;
    CINE.close = function (S) {
      const r = c.call(this, S);
      FILMU.stop(S && S.skipped ? 0.6 : 4.5);
      return r;
    };
  }
}
