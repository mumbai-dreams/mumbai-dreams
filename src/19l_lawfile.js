/* ============================================================
   19l  THE POLICE FILE: a charge sheet about you, from the phone, the pause screen or the window of a police post.
        What they know (face, clothes, vehicle, the corners you like), what you did, what you owe, and two ways to end it: pay, or give yourself up.
        policeFile(post) opens it (post: at the window, where fines are paid); closePoliceFile() closes it.
        Also here: ammunition on the shelves of six kinds of shop, and envelopes of chai-paani lying in quiet lanes
   ============================================================ */
const { policeFile, closePoliceFile, PFILE } = (() => {
  const F = { on: false, i: 0, rows: [], post: null, was: false, el: {}, photo: null, pt: 0 };
  {
    const st = document.createElement('style');
    st.textContent = `
#pf{z-index:9;background:radial-gradient(90% 90% at 50% 40%,#2a2318e8,#0d0a06f7)}#pf .fit{position:absolute;inset:0;zoom:var(--ui);display:grid;place-items:center}
#pf .pfcov{position:relative;width:920px;height:600px;background:linear-gradient(100deg,#a97b43,#c39455 12%,#b98a4c 60%,#a5773f);border-radius:5px 12px 12px 5px;box-shadow:0 26px 70px #000c,inset 0 0 60px #5a38124d;padding:22px 24px 0 34px;transform:rotate(-.5deg);color:#1d1a15}
#pf .pfcov::before{content:"";position:absolute;left:12px;top:34px;bottom:34px;width:7px;border-radius:4px;background:repeating-linear-gradient(0deg,#8e1c14 0 14px,#6e130d 14px 16px)}#pf .pftab{position:absolute;right:46px;top:-23px;height:25px;padding:4px 20px 0;background:#b98a4c;border-radius:9px 9px 0 0;font:700 15px/1.3 "Khand",sans-serif;letter-spacing:.06em;color:#3a2408}
#pf .pfpg{position:relative;width:auto;height:500px;background:linear-gradient(#f6efda,#efe5c8);box-shadow:0 2px 10px #0006,0 0 0 1px #0000001a;display:grid;grid-template-columns:304px 1fr;overflow:hidden}#pf .pfpg::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(60px 60px at 88% 90%,#7a4a1a2e 60%,#7a4a1a55 63%,#7a4a1a00 68%),linear-gradient(90deg,#0000 49.8%,#0000000d 50%,#0000 50.2%)}
#pf .pfl{padding:16px 16px 0 22px;border-right:1px dashed #b7a578}#pf .pfr{padding:16px 24px 0 20px;display:flex;flex-direction:column}#pf h2{font:400 27px/1 "Yatra One",serif;color:#7c1a12;margin:0}#pf h3{font:700 13px/1 "Khand",sans-serif;letter-spacing:.12em;margin:3px 0 9px;color:#4a4132}#pf .pfno{position:absolute;right:22px;top:18px;font:700 15px/1.25 "Khand",sans-serif;text-align:right;color:#4a4132}
#pf .pfph{position:relative;width:150px;height:186px;background:#cfc7b2;box-shadow:0 1px 5px #0007;border:6px solid #fbf8ee;transform:rotate(-1.6deg);margin:2px 0 8px 2px}#pf .pfph canvas{width:100%;height:100%;display:block}#pf .pfph i{position:absolute;left:50%;top:-13px;width:12px;height:26px;margin-left:-6px;border:2.500px solid #8d9398;border-radius:7px}
#pf .pftwo{display:flex;gap:12px}#pf .pftwo small{font:600 13px/1.35 "Baloo 2",sans-serif;color:#4a4132;padding-top:4px}#pf .pftwo small b{display:block;font:400 21px/1.1 "Yatra One",serif;color:#1b1712;margin-bottom:4px}
#pf dl{margin:0;font:600 14.500px/1.25 "Baloo 2",sans-serif}#pf dt{font:700 11.500px/1 "Khand",sans-serif;letter-spacing:.1em;color:#7a6a48;margin-top:9px}#pf dd{margin:2px 0 0;display:flex;align-items:center;gap:7px;color:#1c2b4d}#pf dd i{width:15px;height:15px;border-radius:3px;box-shadow:inset 0 0 0 1px #0005;flex:none}#pf dd em{margin-left:auto;font:700 12px/1 "Khand",sans-serif;font-style:normal;padding:4px 7px 2px;border-radius:3px;white-space:nowrap}#pf em.pfy{background:#b3261e;color:#fff}#pf em.pfx{background:#2f7a45;color:#fff}
#pf table{border-collapse:collapse;width:100%;font:600 14.500px/1.2 "Baloo 2",sans-serif}#pf th{font:700 11.500px/1 "Khand",sans-serif;letter-spacing:.1em;text-align:left;color:#7a6a48;padding:0 0 5px;border-bottom:1.500px solid #4a4132}#pf td{padding:4px 0 3px;border-bottom:1px solid #c9b98c;color:#1c2b4d}#pf td:nth-child(2),#pf th:nth-child(2){text-align:center;width:52px}#pf td:nth-child(3),#pf th:nth-child(3){text-align:right;width:84px}
#pf .pfsum{display:flex;justify-content:space-between;align-items:flex-end;margin-top:auto;padding-bottom:12px}#pf .pfsum b{font:700 34px/1 "Khand",sans-serif;color:#7c1a12;display:block}#pf .pfsum span{font:700 11.500px/1 "Khand",sans-serif;letter-spacing:.1em;color:#7a6a48}#pf .pfst{font:700 27px/1 "Khand",sans-serif;letter-spacing:.05em;border:3.500px solid;border-radius:6px;padding:8px 13px 5px;transform:rotate(-7deg);opacity:.86;text-align:center}#pf .pfst small{display:block;font-size:13px;letter-spacing:.08em;margin-top:2px}#pf .pfst.pfw{color:#b3261e}#pf .pfst.pfc{color:#2f7a45}
#pf .pfnt{font:600 13.500px/1.35 "Baloo 2",sans-serif;color:#33497a;margin:9px 0 0;font-style:italic}
#pf .pfbt{display:flex;gap:10px;height:78px;align-items:center;justify-content:flex-end}#pf .pfbt button{font:700 17px/1 "Baloo 2",sans-serif;padding:13px 19px 11px;border-radius:5px;background:#2a2013;color:#f6ecd2;border:0;cursor:pointer;display:flex;gap:9px;align-items:center}#pf .pfbt button.hot{background:#ffd23c;color:#14110d;box-shadow:0 0 0 3px #14110d55}#pf .pfbt button:disabled{opacity:.45}#pf .pfbt p{margin:0 auto 0 2px;font:600 14px/1.3 "Baloo 2",sans-serif;color:#2c1d08;max-width:400px}`;
    document.head.appendChild(st);
    const d = document.createElement('div');
    d.id = 'pf';
    d.className = 'scr';
    d.innerHTML =
      '<div class="fit"><div class="pfcov" role="dialog" aria-label="Police file"><div class="pftab"></div><div class="pfpg"><div class="pfl"><h2>आरोपपत्र</h2><h3>CHARGE SHEET</h3><div class="pftwo"><div class="pfph"><i></i><canvas width="276" height="348"></canvas></div><small></small></div><dl></dl></div><div class="pfr"><div class="pfno"></div><h2 class="pfofh">गुन्हे</h2><h3>OFFENCES</h3><table><thead><tr><th>WHAT</th><th>TIMES</th><th>FINE</th></tr></thead><tbody></tbody></table><p class="pfnt"></p><div class="pfsum"><div><span>TO PAY</span><b></b></div><div class="pfst"></div></div></div></div><div class="pfbt"><p></p></div></div></div>';
    document.body.appendChild(d);
    const q = s => d.querySelector(s);
    Object.assign(F.el, {
      root: d,
      tab: q('.pftab'),
      cv: q('canvas'),
      who: q('.pftwo small'),
      dl: q('dl'),
      no: q('.pfno'),
      tb: q('tbody'),
      nt: q('.pfnt'),
      sum: q('.pfsum b'),
      st: q('.pfst'),
      bt: q('.pfbt'),
    });
  }
  /* what is written on a plate: the same random run as in 03_signs, so the sheet shows what the vehicle shows */
  const PLT = (() => {
    const R = RNG(505),
      L = 'ABCDEFGHJKLMNPRSTUVWXYZ',
      D = () => 1 + Math.floor(R() * 9),
      num = () => '' + D() + Math.floor(R() * 10) + Math.floor(R() * 10) + Math.floor(R() * 10),
      out = [];
    for (let i = 0; i < 128; i++) {
      const a =
          i < 32
            ? 'MH 01'
            : i < 48
              ? R.p(['MH 01', 'MH 02', 'MH 03'])
              : R.p(['MH 01', 'MH 01', 'MH 02', 'MH 03', 'MH 04', 'MH 12', 'MH 43']),
        b =
          (i < 32
            ? R.p(['TX', 'TA', 'TC', 'CJ'])
            : i < 48
              ? R.p(['AR', 'AX', 'BR'])
              : i < 64
                ? R.p(['BX', 'CV', 'AP'])
                : L[R.i(0, 21)] + L[R.i(0, 21)]) +
          ' ' +
          num();
      R.r(0.02, 0.16);
      out.push(a + ' ' + b);
    }
    return out;
  })();
  /* ---------- the picture: a photograph of him as he is now if they know his face, else what a witness remembers ---------- */
  function shoot() {
    const p = PL.person;
    if (PL.on || !p || !GAME.on || p.st === 'down' || typeof renderer === 'undefined') return null;
    const W = 276,
      H = 348;
    try {
      const rt = F.rt || (F.rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 })),
        cam = F.cam || (F.cam = new THREE.PerspectiveCamera(24, W / H, 0.25, 1.9)),
        s = p.o.size || 1,
        a = p.yaw + (p.dyaw || 0) + 0.1,
        hy = p.y + 1.53 * s;
      cam.position.set(p.x + Math.sin(a) * 1.35, hy + 0.03, p.z + Math.cos(a) * 1.35);
      cam.lookAt(p.x, hy - 0.02, p.z);
      cam.layers.enableAll();
      cam.updateMatrixWorld();
      const sky = skyMesh.visible,
        bg = scene.background,
        old = renderer.getRenderTarget(),
        cc = new THREE.Color(),
        ca = renderer.getClearAlpha(),
        tm = renderer.toneMapping,
        sh = renderer.shadowMap.autoUpdate;
      renderer.getClearColor(cc);
      skyMesh.visible = false;
      scene.background = null;
      renderer.shadowMap.autoUpdate = false;
      renderer.toneMapping = THREE.NoToneMapping;
      renderer.setClearColor(0, 0);
      renderer.setRenderTarget(rt);
      renderer.clear();
      renderer.render(scene, cam);
      const px = new Uint16Array(W * H * 4);
      renderer.readRenderTargetPixels(rt, 0, 0, W, H, px);
      renderer.setRenderTarget(old);
      renderer.setClearColor(cc, ca);
      renderer.toneMapping = tm;
      renderer.shadowMap.autoUpdate = sh;
      scene.background = bg;
      skyMesh.visible = sky;
      /* like a photocopy of a photograph: levelled, a little blue, grain */ const hf = THREE.DataUtils.fromHalfFloat,
        L = new Float32Array(W * H),
        A = new Float32Array(W * H),
        S = [];
      for (let i = 0; i < W * H; i++) {
        A[i] = Math.min(1, hf(px[i * 4 + 3]));
        L[i] = 0.3 * hf(px[i * 4]) + 0.59 * hf(px[i * 4 + 1]) + 0.11 * hf(px[i * 4 + 2]);
        if (A[i] > 0.5 && i % 7 === 0) S.push(L[i]);
      }
      if (S.length < 400) return null;
      S.sort((a, b) => a - b);
      const lo = S[(S.length * 0.02) | 0],
        hi = S[(S.length * 0.97) | 0],
        c = cv(W, H),
        g = c.getContext('2d'),
        im = g.createImageData(W, H);
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const i = (H - 1 - y) * W + x,
            k = (y * W + x) * 4,
            n = (Math.random() - 0.5) * 13,
            v = 24 + 212 * Math.pow(sat((L[i] - lo) / (hi - lo + 1e-5)), 0.52) + n;
          im.data[k] = v * 0.97;
          im.data[k + 1] = v * 0.985;
          im.data[k + 2] = v;
          im.data[k + 3] = 255 * A[i];
        }
      g.putImageData(im, 0, 0);
      return c;
    } catch (e) {
      console.error('portrait: ' + (e && e.message));
      return null;
    }
  }
  function portrait(known) {
    const c = F.el.cv,
      g = c.getContext('2d'),
      W = 276,
      H = 348,
      hex = a => `rgb(${a.map(v => Math.round(255 * Math.pow(sat(v), 0.4545))).join(',')})`;
    g.clearRect(0, 0, W, H);
    const q = g.createLinearGradient(0, 0, 0, H);
    q.addColorStop(0, '#d9dadb');
    q.addColorStop(1, '#a9adb0');
    g.fillStyle = q;
    g.fillRect(0, 0, W, H);
    g.strokeStyle = '#5b6064';
    g.fillStyle = '#4b5054';
    g.lineWidth = 1.5;
    g.font = '700 15px "Khand"';
    for (let i = 0; i < 7; i++) {
      const y = 22 + i * 46;
      g.globalAlpha = 0.5;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(W, y);
      g.stroke();
      g.globalAlpha = 0.8;
      g.fillText(185 - i * 5, 5, y - 4);
    }
    g.globalAlpha = 1;
    if (known && F.photo) {
      g.drawImage(F.photo, 0, 0);
      return;
    }
    /* a witness's memory in charcoal: cap, moustache, collar, and a great deal of doubt */ const w = PROFILE.wear,
      sh = (w && w.shirt) || HERO.shirt;
    g.save();
    g.translate(W / 2, 156);
    g.fillStyle = hex(sh);
    g.filter = 'grayscale(1) contrast(.8)';
    g.beginPath();
    g.moveTo(-122, 192);
    g.quadraticCurveTo(-116, 104, -44, 84);
    g.lineTo(44, 84);
    g.quadraticCurveTo(116, 104, 122, 192);
    g.fill();
    g.filter = 'none';
    g.fillStyle = '#6d625a';
    g.fillRect(-25, 44, 50, 52);
    g.beginPath();
    g.ellipse(0, 0, 53, 68, 0, 0, TAU);
    g.fill();
    if (!w || w.cap) {
      g.fillStyle = '#2b2a28';
      g.beginPath();
      g.ellipse(0, -44, 60, 36, 0, PI, TAU);
      g.fill();
      g.fillRect(-66, -46, 132, 12);
    } else {
      g.fillStyle = '#26211d';
      g.beginPath();
      g.ellipse(0, -36, 56, 42, 0, PI, TAU);
      g.fill();
    }
    g.fillStyle = '#1f1b18';
    g.beginPath();
    g.ellipse(0, 28, 26, 7, 0, 0, TAU);
    g.fill();
    g.globalAlpha = 0.5;
    g.strokeStyle = '#25211d';
    for (let i = 0; i < 130; i++) {
      const x = (Math.random() - 0.5) * 190,
        y = -80 + Math.random() * 260;
      g.lineWidth = 0.6 + Math.random() * 1.3;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + 13, y - 19);
      g.stroke();
    }
    g.globalAlpha = 1;
    g.fillStyle = '#f4f0e4';
    g.font = '700 78px "Yatra One"';
    g.textAlign = 'center';
    g.fillText('?', 0, 14);
    g.restore();
    g.textAlign = 'left';
  }
  /* ---------- the pages ---------- */
  const sw = a =>
      `<i style="background:rgb(${(a || [0.5, 0.5, 0.5]).map(v => Math.round(255 * Math.pow(sat(v), 0.4545))).join(',')})"></i>`,
    chip = (b, y, n) => `<em class="${b ? 'pfy' : 'pfx'}">${b ? y : n}</em>`,
    close3 = (a, b) => a && b && Math.hypot(...a.map((v, i) => Math.sqrt(v) - Math.sqrt(b[i]))) < 0.16;
  const NOTES = [
    [P => P.arrests > 4, 'He knows the lock-up better than the man with the key.'],
    [P => (P.crimes.officer || 0) > 2, 'Approach with a second constable. And a third.'],
    [P => (P.crimes.crackers || 0) + (P.crimes.fire || 0) > 3, 'Believes every day is Diwali.'],
    [P => (P.crimes.theft || 0) + (P.crimes.pull || 0) > 4, 'Returns no vehicles, but always leaves them parked straight.'],
    [P => (P.crimes.runover || 0) > 2, 'Suggest a driving school. Suggest it from a distance.'],
    [P => (P.crimes.colour || 0) > 1, 'Head constable’s uniform is still pink.'],
    [P => (P.crimes.shove || 0) > 3, 'Walks as if the footpath were his.'],
    [P => P.crimes.quiet, 'Was shown the Silence Zone board. Read it aloud.'],
    [P => P.arrests > 0, 'Polite when sitting. Quick when standing.'],
    [P => P.fines > 0, 'Neighbours say: good boy, bad timing.'],
    [() => true, 'Nothing against him. Keep an eye on him anyway.'],
  ];
  function paint() {
    const P = PROFILE,
      e = F.el,
      st = F.post || G_near(),
      k = P.face > 0.55,
      N = Object.entries(P.crimes).filter(q => q[1] > 0),
      w = P.wear,
      v = P.veh,
      co = Object.entries(P.corners)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3),
      now = LAW.wearNow(),
      fit = w && close3(w.shirt, now.shirt) && close3(w.pant, now.pant);
    e.tab.textContent = st.n.toUpperCase() + '  ·  FILE ' + (214 + P.arrests * 7) + ' / 26';
    e.no.innerHTML = `${esc(st.dev)}<br>${esc(st.n)}`;
    portrait(k);
    e.who.innerHTML = `<b>${k ? 'Arjun' : P.face > 0.2 ? 'Arjun?' : 'Unknown'}</b>${k ? 'Taxi driver. Moustache. Opinions.' : P.face > 0.2 ? 'Seen from some way off. Possibly a taxi driver.' : 'No face on file. A man, probably.'}`;
    let h = '';
    h += `<dt>WEARING WHEN LAST SEEN</dt><dd>${w ? sw(w.shirt) + LAW.shirtName(w.shirt) + ' shirt ' + sw(w.pant) + LAW.shirtName(w.pant) + ' trousers' + chip(fit, 'STILL FITS', 'CHANGED') : 'Nobody could say'}</dd>`;
    h += `<dt>VEHICLE</dt><dd>${v ? sw(v.paint) + esc(v.name) + ' ' + (PLT[v.plate] || '') + chip(PL.on && LAW.plateOf(PL.on) === v.plate, 'YOU ARE IN IT', 'NOT NOW') : 'None known'}</dd>`;
    if (LAW.hot.length)
      h += `<dt>PLATES THEY LOOK FOR</dt><dd>${LAW.hot
        .slice(-2)
        .map(q => PLT[q.p] || 'jeep')
        .join(' · ')}</dd>`;
    h += `<dt>USUALLY AROUND</dt><dd>${co.length ? co.map(q => esc(q[0])).join(', ') : 'Nowhere in particular'}</dd>`;
    e.dl.innerHTML = h;
    e.tb.innerHTML = N.length
      ? N.sort((a, b) => (CRIMES[b[0]] || { lv: 0 }).lv - (CRIMES[a[0]] || { lv: 0 }).lv)
          .slice(0, 8)
          .map(([k, n]) => {
            const C = CRIMES[k] || CRIMES.trouble;
            return `<tr><td>${esc(C.n)}</td><td>${n}</td><td>₹${(C.fine * n).toLocaleString('en-IN')}</td></tr>`;
          })
          .join('') + (N.length > 8 ? `<tr><td>and ${N.length - 8} more</td><td></td><td></td></tr>` : '')
      : '<tr><td>None</td><td></td><td></td></tr>';
    e.nt.textContent =
      'Remarks: ' + NOTES.find(n => n[0](P))[1] + (P.arrests ? ' Arrested ' + (P.arrests > 1 ? P.arrests + ' times.' : 'once.') : '');
    e.sum.textContent = '₹' + P.fines.toLocaleString('en-IN');
    const s = WANTED.stars;
    e.st.className = 'pfst ' + (s || P.fines ? 'pfw' : 'pfc');
    e.st.innerHTML = s
      ? `WANTED<small>LEVEL ${s}: ${esc((LAW.why || '').toUpperCase())}</small>`
      : P.fines
        ? 'FINES DUE<small>NOT WANTED TODAY</small>'
        : 'CLEAN<small>NOTHING OWED</small>';
    const R = (F.rows = []);
    if (F.post)
      R.push({
        t: P.fines || N.length ? 'Pay ₹' + P.fines + ' and close the file' : 'Nothing to pay',
        off: !(P.fines || N.length) || PL.money < P.fines,
        go: () => {
          closePoliceFile();
          payFines();
        },
      });
    if (s && !GAME.fade)
      R.push({
        t: 'Give myself up',
        go: () => {
          closePoliceFile();
          giveUp();
        },
      });
    R.push({ t: 'Close', k: 1, go: closePoliceFile });
    F.i = clamp(F.i, 0, R.length - 1);
    if (R[F.i].off) F.i = R.length - 1;
    e.bt.innerHTML = '<p></p>';
    e.bt.firstChild.textContent = F.post
      ? PL.money < P.fines
        ? 'You have ₹' + Math.floor(PL.money) + '. Come back with the rest.'
        : 'The receipt is free. The advice too.'
      : s
        ? 'Get out of sight, change your shirt or your paint, pay at a police post, or give yourself up for half.'
        : P.fines
          ? 'Pay at any police post: Colaba, Azad Maidan or Marine Drive. They are on the map now.'
          : 'New clothes and new paint make old descriptions useless.';
    R.forEach((r, i) => {
      const b = document.createElement('button');
      b.textContent = r.t;
      b.disabled = !!r.off;
      b.tabIndex = -1;
      b.className = i === F.i ? 'hot' : '';
      b.addEventListener('click', () => {
        if (!r.off) {
          SND.ui(1);
          r.go();
        }
      });
      b.addEventListener('pointerenter', () => {
        if (!r.off) {
          F.i = i;
          hot();
        }
      });
      e.bt.appendChild(b);
    });
  }
  const G_near = () => LAW.STATIONS.reduce((a, b) => (hyp(b.x - PL.x, b.z - PL.z) < hyp(a.x - PL.x, a.z - PL.z) ? b : a)),
    hot = () => [...F.el.bt.querySelectorAll('button')].forEach((b, i) => b.classList.toggle('hot', i === F.i));
  function policeFile(post) {
    if (F.on || !GAME.on || GAME.fade || PL.dead) return;
    if (typeof PHONE !== 'undefined' && PHONE.on) phoneOff();
    F.post = post && post.desk ? post : null;
    F.i = 0;
    if (PROFILE.face > 0.55 || !F.photo) F.photo = shoot() || F.photo;
    F.on = true;
    F.was = GAME.paused;
    if (F.was) UI.el.pause.classList.remove('on');
    else SND.suspend(true);
    GAME.paused = true;
    paint();
    F.el.root.classList.add('on');
    document.body.classList.add('over');
    document.exitPointerLock && document.exitPointerLock();
    for (const k in KEY) KEY[k] = false;
    MOUSE.l = MOUSE.r = false;
  }
  function closePoliceFile() {
    if (!F.on) return;
    F.on = false;
    F.el.root.classList.remove('on');
    if (F.was) {
      UI.el.pause.classList.add('on');
      if (PAD.on) selectEl($('resume'));
      return;
    }
    GAME.paused = false;
    document.body.classList.remove('over');
    SND.suspend(false);
    lockMouse();
    last = performance.now();
  }
  const step_ = d => {
    const n = F.rows.length;
    for (let i = 1; i <= n; i++) {
      const j = (F.i + d * i + n * 4) % n;
      if (!F.rows[j].off) {
        F.i = j;
        break;
      }
    }
    SND.ui(0);
    hot();
  };
  addEventListener(
    'keydown',
    e => {
      if (!F.on) return;
      const c = e.code;
      if (c === 'Escape' || c === 'Backspace') closePoliceFile();
      else if (c === 'ArrowLeft' || c === 'KeyA' || c === 'ArrowUp') step_(-1);
      else if (c === 'ArrowRight' || c === 'KeyD' || c === 'ArrowDown' || c === 'Tab') step_(1);
      else if (c === 'Enter' || c === 'KeyE' || c === 'Space') {
        const r = F.rows[F.i];
        if (r && !r.off) {
          SND.ui(1);
          r.go();
        }
      } else return;
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    true,
  );
  {
    const pm = padMenu;
    padMenu = function (dt) {
      if (!F.on) return pm(dt);
      const h = PAD.hit;
      if (h[1] || h[9]) closePoliceFile();
      else if (h[14] || h[12] || h[4]) step_(-1);
      else if (h[15] || h[13] || h[5]) step_(1);
      else if (h[0]) {
        const r = F.rows[F.i];
        if (r && !r.off) r.go();
      }
    };
  }
  /* in the phone, and on the pause screen */
  PIC.file = [
    '#7a4a1a',
    '<path d="M5 3h9l5 5v13H5z"/><path d="M8 11h8M8 14h8M8 17h5" stroke="#7a4a1a" stroke-width="1.500"/><circle cx="16.500" cy="17.500" r="3" fill="#b3261e"/>',
  ];
  {
    const a = { k: 'file', n: 'Police file', b: () => WANTED.stars || (PROFILE.fines > 0 ? '₹' : 0), go: () => policeFile() },
      i = APPS.findIndex(q => q.k === 'stats');
    APPS.splice(i < 0 ? APPS.length : i + 1, 0, a);
  }
  HOOK.load.push(async () => {
    const r = document.querySelector('#pause .row');
    if (!r) return;
    const b = document.createElement('button');
    b.className = 'go alt';
    b.id = 'pfile';
    b.textContent = 'Police file';
    b.addEventListener('click', () => policeFile());
    r.insertBefore(b, r.querySelector('[data-full]'));
  });

  /* ---------- on the shelves ---------- */
  {
    const buy = (k, n) => ({
        t: 'do',
        f: () => {
          const g = giveArm(k, n);
          return g ? 'Pleasure doing business. Not near the hospital, boss.' : 'Your pockets are full of these already.';
        },
        s: '+' + n + ' ' + ARMS[k].unit,
      }),
      it = (k, n, name, price, d) => [name, price, 'it_w_' + k, Object.assign(do_(buy(k, n).f, buy(k, n).s)), d];
    Object.assign(GOODX, {
      a_gulel: it(
        'gulel',
        30,
        'Steel balls, thirty',
        60,
        'From an honest bicycle bearing. For the gulel, or for a very small game of marbles.',
      ),
      a_rocket: it('rocket', 5, 'Sky arrows, five', 160, 'Light one end, hold the other end, know which is which.'),
      a_ladi: it('ladi', 4, 'Tadtad strings, four', 90, 'A hundred small arguments on one string.'),
      a_sutli: it('sutli', 3, 'Dhoom balls, three', 130, 'Green string, big opinion.'),
      a_dhuaan: it('dhuaan', 2, 'Fog pots, two', 180, 'Makes its own weather. Lasts half a minute.'),
      a_balloon: it('balloon', 8, 'Water balloons, eight', 30, 'Filled at the back tap. Handle like eggs.'),
      a_gulal: it('gulal', 6, 'Rang powder, six packets', 40, 'Washes out. Eventually.'),
    });
    for (const k of ['gulel', 'rocket', 'ladi', 'sutli', 'dhuaan', 'balloon', 'gulal']) WARE['it_w_' + k] = g => ITEMGEO['w_' + k](g);
    const put = (b, i, ...g) => STOCKX[b] && STOCKX[b].splice(i, 0, ...g);
    /* cycle mart, gifts, stationery, general stores, spices, ship chandler */ put(25, 1, 'a_gulel');
    put(30, 1, 'a_rocket', 'a_ladi', 'a_balloon');
    STOCKX[30].push('a_sutli', 'a_dhuaan');
    put(28, 2, 'a_balloon', 'a_gulal');
    put(2, 3, 'a_ladi');
    put(18, 3, 'a_gulal');
    put(29, 2, 'a_gulal');
    put(33, 2, 'a_dhuaan', 'a_sutli');
  }
  /* envelopes of chai-paani: always in the same quiet lanes, back again after five minutes */
  {
    const BR_ = [],
      T = 300;
    HOOK.load.push(async () => {
      const R = RNG(9127);
      for (const [cx, cz] of [
        [560, 1700],
        [800, 1100],
        [300, 700],
        [700, 200],
        [1100, -80],
        [1450, -300],
        [520, -950],
        [980, -1300],
        [420, -1650],
        [-250, -1850],
        [120, 60],
        [-150, 900],
        [-900, -2300],
        [-2350, -2150],
        [-2900, -1450],
      ])
        for (let i = 0; i < 90; i++) {
          const x = cx + (R() - 0.5) * 320,
            z = cz + (R() - 0.5) * 320,
            e = nearestEdge(x, z, 40, q => q.cls > (i < 60 ? 3 : 2) && q.cls < 6);
          if (!e) continue;
          const o = edgeAt(e.e, e.s, {}),
            s = R.b() ? 1 : -1,
            X = o.x + o.dz * (e.e.hw + 1.1) * s,
            Z = o.z - o.dx * (e.e.hw + 1.1) * s;
          if (blockAt(X, Z) < 0 || distSolid(X, Z, 0.3)) continue;
          BR_.push({ x: X, z: Z, t: 0, it: null, a: R() * TAU });
          break;
        }
      F.envs = BR_;
    });
    let t = 0;
    HOOK.sim.push(dt => {
      if ((t -= dt) > 0) return;
      t = 1;
      for (const b of BR_) {
        const d = hyp(b.x - PL.x, b.z - PL.z);
        if (b.it) {
          if (!ITEMS.list.includes(b.it)) {
            b.it = null;
            b.t = GAME.t + (d < 5 ? T : 0);
          }
        } else if (d < 45 && b.t <= GAME.t) b.it = newItem('w_bribe', b.x, groundAt(b.x, b.z, 1), b.z, b.a);
      }
    });
  }
  (HOOK.reset = HOOK.reset || []).push(() => closePoliceFile());
  return { policeFile, closePoliceFile, PFILE: F };
})();
