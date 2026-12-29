/* ============================================================
   17h  MUSIC WITHOUT ASKING FOR IT: the radio comes on when you sit down in a cab, car, bus or lorry (until you switch it off once),
        and soft music of the city plays while you walk. The sound settings have a switch for each.
        MUSIC.auto, MUSIC.score 0|1 · MUSIC.st = the station he likes · MUSIC.off = he has switched the radio off himself
   ============================================================ */
const MUSIC = { auto: 1, score: 1, st: 1, off: 0, told: 0 };
{
  const S = SND,
    M = MUSIC,
    KEY_ = 'mumbai-dreams.music',
    SILENT = /bike|scooter|cycle|cart|boat|launch|kayak|heli|police|ambulance/,
    EVEN = { film: 4.3, folk: 3.8, lofi: 5.4 };
  try {
    const s = JSON.parse(localStorage.getItem(KEY_));
    if (s) for (const k in M) if (Number.isFinite(s[k])) M[k] = s[k];
  } catch (e) {}
  const save = () => {
    try {
      localStorage.setItem(KEY_, JSON.stringify({ auto: M.auto, score: M.score, st: M.st, off: M.off, told: M.told }));
    } catch (e) {}
  };
  /* what he chooses himself is remembered, also "off" */ let self = 0;
  const tune0 = S.tuneTo;
  S.tuneTo = n => {
    const r = tune0(n),
      c = S.radioOn();
    if (!self) {
      M.off = c ? 0 : 1;
      if (c) M.st = c;
      save();
    }
    return r;
  };
  const film = () => (typeof CINE !== 'undefined' && CINE.on) || UI.talking || (typeof TALK !== 'undefined' && TALK.on);
  let was = null,
    wait = 0;
  const sit = dt => {
    const v = PL.on;
    if (v !== was) {
      was = v;
      wait = v && !SILENT.test(v.type) && !(v.S && (v.S.boat || v.S.heli)) ? 1.7 : 0;
    }
    if (!(wait > 0) || film() || (wait -= dt) > 0) return;
    if (!M.auto || M.off || S.radioOn() || !v) return;
    self = 1;
    const n = S.tuneTo(M.st || 1);
    self = 0;
    if (M.told < 4) {
      M.told++;
      save();
      UI.toast(n + '  ·  ' + (typeof BIND !== 'undefined' && BIND.radio ? BIND.radio[0].replace(/^Key/, '') : 'N') + ' ▸');
    } else UI.toast(n);
  };
  /* ---------- while he walks and no radio plays: one song after another, with a pause for the city in between ---------- */
  const C_ = { v: null, q: null, b: 0, t: 0, n: 3 + ((fxr() * 60) | 0), g: 0 },
    style = () => {
      const h = typeof clockH === 'function' ? clockH() : 12,
        k = C_.n % 5;
      return h < 6 || h > 21 ? 'lofi' : k === 1 ? 'film' : k === 3 ? 'folk' : 'lofi';
    };
  const walk = () => {
    if (!S.ok) return;
    const near = (S.RADIO && S.RADIO.SHOPR.g > 0.06) || (typeof TUNES !== 'undefined' && TUNES.on),
      want = !M.score || PL.on || PL.ride || S.radioOn() || film() || (typeof RAIL !== 'undefined' && RAIL.ug) ? 0 : near ? 0.035 : 0.15;
    if (!want && !C_.v) return;
    if (!BANK.late) {
      BANK.second();
      return;
    }
    const t = S.C.currentTime;
    if (!C_.v) {
      C_.v = S.C.createGain();
      C_.v.gain.value = 0;
      C_.v.connect(S.bus.music.in);
      C_.q = RMUSIC.song(C_.n * 37 + 5, style());
      C_.t = t + 2.5;
      C_.b = 0;
    }
    if (Math.abs(want - C_.g) > 0.004) {
      C_.g = want;
      C_.v.gain.cancelScheduledValues(t);
      C_.v.gain.setTargetAtTime(want * EVEN[C_.q.style], t, want ? 1.6 : 0.5);
    }
    if (!want) {
      C_.idle = (C_.idle || 0) + 1;
      return;
    }
    C_.idle = 0;
    if (C_.t < t - 0.3) C_.t = t + 0.15;
    while (C_.t < t + 0.5) {
      if (C_.b >= C_.q.bars) {
        C_.n++;
        C_.q = RMUSIC.song(C_.n * 37 + 5, style());
        C_.b = 0;
        C_.t += 9 + fxr() * 16;
        C_.g = 0;
        return;
      }
      RMUSIC.bar(C_.q, C_.b++, C_.t, C_.v);
      C_.t += C_.q.blen;
    }
  };
  M.C = C_;
  HOOK.draw.push(dt => {
    if (!GAME.on || GAME.paused) return;
    sit(dt);
    try {
      walk();
    } catch (e) {
      if (!M.err) {
        M.err = 1;
        console.warn('music', e);
      }
    }
  });
  /* ---------- two switches for the sound settings ---------- */
  HOOK.load.push(async () => {
    const box = document.querySelector('#pause .opts');
    if (!box || !document.querySelector('[data-snd]')) return;
    for (const [k, n] of [
      ['auto', 'Radio starts with the ride'],
      ['score', 'Music while you walk'],
    ]) {
      const l = document.createElement('label');
      l.innerHTML =
        '<span>' +
        n +
        '</span><div class="seg" role="group"><button data-snd="' +
        k +
        'M:0">Off</button><button data-snd="' +
        k +
        'M:1">On</button></div>';
      box.appendChild(l);
      const B = [...l.querySelectorAll('button')],
        show = () => B.forEach((b, i) => b.setAttribute('aria-pressed', String(M[k] === i)));
      B.forEach((b, i) =>
        b.addEventListener('click', e => {
          e.preventDefault && e.preventDefault();
          M[k] = i;
          if (k === 'auto' && i) M.off = 0;
          save();
          show();
        }),
      );
      show();
    }
  });
}
