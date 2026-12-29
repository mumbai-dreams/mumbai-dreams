/* ============================================================
   17f  THE MIX: speech clears a space for itself, the small mixers of other files are led through the desk, faders and a calm city
        in the pause menu, words on screen for sounds that matter.
        SND.setBus(id, 0..1) · SND.lv[id] · SND.list = [[id, name], ...] · SND.setCalm(0|1) · SND.setCues(0|1) · SND.mixSave()
   ============================================================ */
{
  const S = SND,
    KEY_ = 'kaali-peeli.snd',
    G = [];
  S.cues = 0;
  {
    let s = null;
    try {
      s = JSON.parse(localStorage.getItem(KEY_));
    } catch (e) {}
    if (s && typeof s === 'object') {
      for (const [id] of S.list) if (Number.isFinite(s[id])) S.lv[id] = sat(s[id]);
      S.calm = s.calm ? 1 : 0;
      S.cues = s.cues ? 1 : 0;
      if (s.words === 0) S.words = 0;
    }
  }
  S.mixSave = () => {
    try {
      localStorage.setItem(KEY_, JSON.stringify(Object.assign({ calm: S.calm, cues: S.cues, words: S.words }, S.lv)));
    } catch (e) {}
  };
  S.setCalm = v => {
    S.calm = v ? 1 : 0;
    S.mixSave();
  };
  S.setCues = v => {
    S.cues = v ? 1 : 0;
    S.mixSave();
  };
  S.boot.push(() => {
    for (const [id] of S.list) S.setBus(id, S.lv[id]);
  });
  /* ---------- other files have small mixers of their own (voices, craft, throwing things, film music). They are taken off the
       speakers and plugged into the right bus, once each; the master fader is then moved in one place only ---------- */
  const known = () => [
    ['speech', typeof VOICE !== 'undefined' && VOICE.gain],
    ['veh', typeof CSND !== 'undefined' && CSND.master],
    ['fx', typeof ZAP !== 'undefined' && ZAP.m],
    ['speech', typeof AUD !== 'undefined' && AUD.out],
    ['music', typeof AUD !== 'undefined' && AUD.mus, 1],
    /* a band in the street is out there: walls dull it */ ['amb', typeof TUNES !== 'undefined' && TUNES.out, 0, 1],
  ];
  const adopt = () => {
      if (!S.ok) return;
      for (const [bus, g, keep, far] of known()) {
        if (!g || !g.gain || G.some(q => q.g === g)) continue;
        try {
          g.disconnect();
          g.connect(far ? S.bus[bus].out : S.bus[bus].in);
        } catch (e) {
          continue;
        }
        G.push({ g, bus, keep });
        one(g, keep);
      }
    },
    one = (g, keep) => {
      if (keep) return;
      const t = S.C.currentTime;
      g.gain.cancelScheduledValues(t);
      g.gain.setTargetAtTime(1, t, 0.02);
    };
  S.adopt = adopt;
  S.guests = G;
  HOOK.load.push(async () => {
    const v0 = S.vol;
    S.vol = v => {
      v0(v);
      for (const q of G) one(q.g, q.keep);
    };
  });
  /* ---------- ducking: whenever something is really heard on the speech bus, or the computer's own voice is speaking ---------- */
  const W = new Float32Array(512);
  let hold = 0,
    ta = 0,
    k = 0;
  S.hush = 0; /* others may ask for quiet: SND.hush = seconds */
  HOOK.draw.push(dt => {
    if (!S.ok || !GAME.on || GAME.paused) return;
    if ((ta -= dt) < 0) {
      ta = 1;
      adopt();
    }
    S.N.ear.getFloatTimeDomainData(W);
    let e = 0;
    for (let i = 0; i < 512; i += 2) e += W[i] * W[i];
    e = Math.sqrt(e / 256);
    S.speechLevel = e;
    const ss = window.speechSynthesis,
      talk = ss && ss.speaking && !ss.paused;
    if (e > 0.012 || talk) hold = 0.55;
    else hold -= dt;
    if (S.hush > 0) S.hush -= dt;
    const want = hold > 0 ? (talk ? 1 : sat(0.55 + (e - 0.012) * 12)) : S.hush > 0 ? 0.8 : 0;
    k = want > k ? damp(k, want, 14, dt) : damp(k, want, 2.4, dt);
    S.duck(k < 0.02 ? 0 : k);
  });
  /* ---------- rows in the pause menu, unless a settings page already has them (then it uses the calls above) ---------- */
  S.menu = () => {
    const box = document.querySelector('#pause .opts');
    if (!box || document.querySelector('[data-bus]') || document.querySelector('[data-snd]')) return false;
    const add = (name, html, cls) => {
      const l = document.createElement('label');
      l.className = cls || '';
      l.innerHTML = '<span>' + name + '</span>' + html;
      box.appendChild(l);
      return l;
    };
    const css = document.createElement('style');
    css.textContent =
      '.mixr[hidden]{display:none!important}#sndcap{position:absolute;left:50%;bottom:96px;transform:translateX(-50%);font-size:16px;font-weight:600;color:#fff3d6;background:#0b0a08a8;padding:2px 10px;border-radius:3px;opacity:0;transition:opacity .25s;white-space:nowrap}#sndcap.on{opacity:1}';
    document.head.appendChild(css);
    const seg = (id, a, b) =>
      '<div class="seg" role="group"><button data-snd="' +
      id +
      ':0">' +
      a +
      '</button><button data-snd="' +
      id +
      ':1">' +
      b +
      '</button></div>';
    add('Mixer', seg('open', 'Closed', 'Open'));
    add('City noise', seg('calm', 'As it is', 'Calm'));
    const rows = S.list.map(([id, n]) =>
      add(n, '<input type="range" min="0" max="1" step=".05" data-bus="' + id + '" value="' + S.lv[id] + '">', 'mixr'),
    );
    rows.push(add('Sound captions', seg('cues', 'Off', 'On'), 'mixr'), add('Radio words on screen', seg('words', 'Off', 'On'), 'mixr'));
    rows.forEach(r => (r.hidden = true));
    let open = 0;
    const show = () =>
      box.querySelectorAll('[data-snd]').forEach(b => {
        const [a, v] = b.dataset.snd.split(':');
        b.setAttribute('aria-pressed', String({ open, calm: S.calm, cues: S.cues, words: S.words }[a] === +v));
      });
    box.querySelectorAll('[data-snd]').forEach(b =>
      b.addEventListener('click', e => {
        e.preventDefault && e.preventDefault();
        const [a, v] = b.dataset.snd.split(':');
        if (a === 'open') {
          open = +v;
          rows.forEach(r => (r.hidden = !open));
        } else if (a === 'calm') S.setCalm(+v);
        else if (a === 'words') S.setWords(+v);
        else S.setCues(+v);
        show();
      }),
    );
    box.querySelectorAll('[data-bus]').forEach(i =>
      i.addEventListener('input', e => {
        S.setBus(i.dataset.bus, +i.value);
        S.mixSave();
      }),
    );
    show();
    return true;
  };
  HOOK.load.push(async () => {
    try {
      S.menu();
    } catch (e) {
      console.warn('sound menu', e);
    }
  });
  /* ---------- captions: [English, Hindi, Marathi], with the side it comes from ---------- */
  const CUES = {
      siren: ['police siren', 'पुलिस सायरन', 'पोलीस सायरन'],
      horn: ['horn', 'हॉर्न', 'हॉर्न'],
      thunder: ['thunder', 'गरज', 'गडगडाट'],
      train: ['train coming', 'ट्रेन आ रही है', 'गाडी येतेय'],
      amb: ['ambulance siren', 'एम्बुलेंस सायरन', 'रुग्णवाहिकेचा सायरन'],
      shout: ['a shout', 'किसी ने आवाज़ दी', 'कुणीतरी हाक मारली'],
    },
    last = {};
  let ct = 0;
  S.cue = (id, x, z, gap = 6) => {
    if (!S.cues || !CUES[id] || !S.ok) return;
    const t = GAME.t;
    if (t - (last[id] ?? -99) < gap) return;
    last[id] = t;
    const li = typeof SUBS !== 'undefined' ? SUBS.li : 0;
    let side = '';
    if (x !== undefined) {
      const h = S.hear(x, z, 6, 1e4),
        dx = x - S.ear.x,
        dz = z - S.ear.z,
        f = (dx * S.ear.fx + dz * S.ear.fz) / Math.max(1, h.d);
      side = h.d < 5 ? '' : h.pan < -0.34 ? ' ◂' : h.pan > 0.34 ? ' ▸' : f < 0 ? ' ▾' : ' ▴';
    }
    if (typeof SUBS !== 'undefined' && SUBS.cap) {
      if (SUBS.capT <= 0.3)
        SUBS.cap(
          CUES[id].map(t => t + side),
          2.6,
        );
      return;
    }
    const txt = '[' + CUES[id][li] + ']' + side;
    let e = $('sndcap');
    if (!e) {
      const hud = $('hud');
      if (!hud) return;
      e = document.createElement('div');
      e.id = 'sndcap';
      hud.appendChild(e);
    }
    e.textContent = txt;
    e.classList.add('on');
    ct = 2.6;
  };
  HOOK.sim.push(dt => {
    if (ct > 0 && (ct -= dt) <= 0) {
      const e = $('sndcap');
      e && e.classList.remove('on');
    }
    if (!S.cues) return;
    for (const v of VEHS)
      if (v.siren && !v.gone) {
        const d = hyp(v.x - PL.x, v.z - PL.z);
        if (d < 140) {
          S.cue(v.type === 'ambulance' ? 'amb' : 'siren', v.x, v.z, 9);
          break;
        }
      }
    const t = NEARBY_SND.train;
    if (t && t[2] < 90 && t[3] > 2) S.cue('train', t[0], t[1], 20);
  });
}
