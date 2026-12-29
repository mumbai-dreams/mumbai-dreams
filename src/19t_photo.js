/* ============================================================
   19t  PHOTO MODE. The city holds its breath and the eye goes where it likes: from the pause menu, or with K while playing.
        PHO.open(), PHO.close(). Nothing moves: people and vehicles are drawn again where they stand, so another angle costs one picture and no step of the game.
        What is seen is what is saved: the picture of the game, the look laid over it by the browser, cut to the frame, with the lettering of a postcard or a film poster.
        On High and Ultra the blur of the film scenes (18k) is borrowed for what is out of focus
   ============================================================ */
const PHO = {
  on: false,
  p: new V3(),
  yaw: 0,
  pitch: 0,
  f: 50,
  z: 4,
  i: 0,
  dirty: 0,
  bar: true,
  el: null,
  H: new Set(),
  was: null,
  said: 0,
  rep: 0,
  hour: null,
  hourT: 0,
  busy: 0,
  /* the player's choice stays until the page is closed, except for what belongs to one picture */ S: {
    look: 0,
    frame: 0,
    blur: 0,
    foc: 0,
    bri: 1,
    con: 1,
    who: 0,
    face: 0,
    grid: 0,
  },
  roll: 0,
  LOOK: [
    ['Natural', ''],
    ['Warm evening', 'sepia(.24) saturate(1.28) brightness(1.02)'],
    ['After the rain', 'saturate(.74) contrast(1.06) brightness(.97) hue-rotate(-8deg)'],
    ['Black and white', 'grayscale(1) contrast(1.16)'],
    ['Old film', 'sepia(.55) contrast(1.08) brightness(1.04) saturate(.85)'],
    ['Film poster', 'saturate(1.55) contrast(1.14)'],
    ['Faded album', 'contrast(.88) saturate(.7) brightness(1.1) sepia(.2)'],
    ['Neon night', 'saturate(1.5) contrast(1.16) hue-rotate(8deg)'],
  ],
  /* width by height, and what is painted over it */ FRAME: [
    ['Whole screen', 0],
    ['Cinema', 2.39],
    ['Square', 1],
    ['Upright', 0.8],
    ['Postcard', 1.45, 'card'],
    ['Film poster', 2 / 3, 'poster'],
  ],
  FACE: [
    ['As he is', ''],
    ['Friendly', 'friendly'],
    ['Laughing', 'laugh'],
    ['Angry', 'angry'],
    ['Surprised', 'surprised'],
    ['Sly', 'sly'],
    ['Tired', 'tired'],
    ['Sad', 'sad'],
  ],
  hero() {
    return (PL.on && PL.on.hd) || PL.person;
  },
  head() {
    const v = PL.on;
    return [PL.x, v ? v.y0 + Math.min(1.5, v.S.h * 0.75) : PL.y + (['sit', 'busseat', 'down'].includes(PL.person.st) ? 1.1 : 1.6), PL.z];
  },
  /* ---------- in and out ---------- */
  open() {
    if (
      this.on ||
      !GAME.on ||
      GAME.fade ||
      GAME.lock > 0 ||
      (typeof PANEL !== 'undefined' && PANEL.on) ||
      (typeof PCAM !== 'undefined' && PCAM.on) ||
      (typeof CINE !== 'undefined' && CINE.on)
    )
      return false;
    const own = GAME.paused;
    if (!own) pauseGame(true);
    this.build();
    const c = camera;
    camera.getWorldDirection(_v1);
    this.was = { p: c.position.clone(), q: c.quaternion.clone(), f: c.fov, h: DAY.h, own, css: $('c').style.filter };
    this.p.copy(c.position);
    this.yaw = Math.atan2(_v1.x, _v1.z);
    this.pitch = Math.asin(clamp(_v1.y, -1, 1));
    this.f = clamp(c.fov, 12, 90);
    this.roll = 0;
    this.hour = null;
    this.hourT = 0;
    this.z = this.far();
    this.i = 0;
    this.bar = true;
    this.S.who = this.S.face = 0;
    this.H.clear();
    this.on = true;
    this.dirty = 3;
    this.t = this.said = 0;
    this.el.say.textContent = '';
    for (const m of MARK.pool) m.visible = false;
    if (typeof JOBS !== 'undefined' && JOBS.beam) JOBS.beam.visible = false;
    if (typeof ITEMS !== 'undefined' && ITEMS.ring) ITEMS.ring.visible = false;
    document.body.classList.add('pho');
    SCR.open('photo', { nav: this.nav, back: () => this.shut() });
    this.css();
    this.paint();
    fileReady();
    return true;
  },
  close() {
    if (this.on) SCR.close('photo');
  },
  shut() {
    const w = this.was,
      c = camera;
    if (!this.on) return;
    this.on = false;
    document.body.classList.remove('pho');
    $('c').style.filter = w.css;
    if (this.hour !== null) setHour(w.h);
    if (this.S.face) {
      setFace(this.hero(), 'neutral', 0);
      this.S.face = 0;
    }
    if (CINE.dof) CINE.dof.enabled = false;
    c.position.copy(w.p);
    c.quaternion.copy(w.q);
    c.fov = CAM.fov = w.f;
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
    this.draw();
    if (!w.own && GAME.paused) pauseGame(false);
  },
  /* ---------- the eye ---------- */
  far() {
    const h = this.head();
    return clamp(Math.hypot(h[0] - camera.position.x, h[1] - camera.position.y, h[2] - camera.position.z), 0.3, 80);
  },
  aim() {
    const c = camera,
      cp = Math.cos(this.pitch);
    c.position.copy(this.p);
    c.up.set(0, 1, 0);
    c.lookAt(this.p.x + Math.sin(this.yaw) * cp, this.p.y + Math.sin(this.pitch), this.p.z + Math.cos(this.yaw) * cp);
    if (this.roll) c.rotateZ((this.roll * PI) / 180);
    if (Math.abs(c.fov - this.f) > 0.01) {
      c.fov = this.f;
      c.updateProjectionMatrix();
    }
    c.updateMatrixWorld();
  },
  /* not through walls, not into the ground, and not out of sight of him */
  move(dx, dy, dz) {
    const p = this.p,
      h = this.head(),
      R = 16,
      ug = typeof RAIL !== 'undefined' && RAIL.ug,
      bad = (x, y, z) =>
        Math.hypot(x - h[0], z - h[2]) > R || y - h[1] > R || (!ug && typeof ballIn === 'function' && ballIn(x, y, z, 0.18));
    const at = [
      [dx, dy, dz],
      [dx, 0, 0],
      [0, 0, dz],
      [0, dy, 0],
    ];
    for (const [a, b, c] of at) {
      if (!(a || b || c)) continue;
      const x = p.x + a,
        z = p.z + c;
      let y = p.y + b;
      if (!ug) y = Math.max(y, Math.max(groundAt(x, z, p.y + 0.5), SEA_Y) + 0.16);
      else y = clamp(y, h[1] - 1.45, h[1] + 1.6);
      if (bad(x, y, z)) continue;
      p.set(x, y, z);
      this.dirty = 2;
      return true;
    }
    return false;
  },
  look(dx, dy) {
    this.yaw = wrapA(this.yaw - dx);
    this.pitch = clamp(this.pitch - dy, -1.45, 1.45);
    this.dirty = 2;
  },
  zoom(k) {
    this.f = clamp(this.f * k, 8, 95);
    this.dirty = 2;
  },
  toHim() {
    const h = this.head(),
      x = h[0] - this.p.x,
      y = h[1] - 0.15 - this.p.y,
      z = h[2] - this.p.z;
    this.yaw = Math.atan2(x, z);
    this.pitch = Math.atan2(y, Math.hypot(x, z));
    this.dirty = 2;
    SND.ui(0);
  },
  home() {
    this.p.copy(this.was.p);
    this.f = clamp(this.was.f, 12, 90);
    this.roll = 0;
    this.toHim();
  },
  /* called just before the picture is drawn: what is sharp. A little in front of what one looks at, so that the nose is not softer than the ears */
  focus() {
    const D = CINE.dof,
      S = this.S;
    if (!D) return;
    D.enabled = S.blur > 0;
    if (!D.enabled) return;
    if (S.foc === 0) this.z = this.far();
    else if (S.foc === 1) this.z = this.mid();
    D.z = this.z;
    D.u.uZ.value = Math.max(0.25, this.z - 0.06);
    D.u.uK.value = S.blur * 2.6;
  },
  /* how far the thing in the middle of the picture is */
  mid() {
    camera.getWorldDirection(_v1);
    const o = camera.position;
    let b = 80;
    const near = (x, y, z, r) => {
      const a = x - o.x,
        e = y - o.y,
        c = z - o.z,
        t = a * _v1.x + e * _v1.y + c * _v1.z;
      if (t > 0.3 && t < b && Math.hypot(a - _v1.x * t, e - _v1.y * t, c - _v1.z * t) < r) b = t;
    };
    for (const p of PEDS) if (!p.gone) for (const h of [0.5, 1.05, 1.55]) near(p.x, (p.y || 0) + h, p.z, 0.32);
    {
      const h = this.head();
      near(h[0], h[1], h[2], 0.3);
      near(h[0], h[1] - 0.6, h[2], 0.35);
    }
    for (const v of VEHS) if (!v.gone) near(v.x, v.y0 + v.S.h * 0.5, v.z, Math.max(v.S.h * 0.5, v.S.hw));
    if (typeof ballIn === 'function' && !(typeof RAIL !== 'undefined' && RAIL.ug))
      for (let t = 0.4; t < b; t += Math.max(0.15, t * 0.03)) {
        const x = o.x + _v1.x * t,
          y = o.y + _v1.y * t,
          z = o.z + _v1.z * t;
        if (y < groundAt(x, z, y + 0.5) || ballIn(x, y, z, 0.05)) {
          b = t;
          break;
        }
      }
    return Math.max(0.3, b);
  },
  draw() {
    cullCity(camera.position.x, camera.position.z);
    drawWorld(1e-4);
    for (const m of MARK.pool) m.visible = false;
    if (typeof ITEMS !== 'undefined' && ITEMS.ring) ITEMS.ring.visible = false;
    if (RUN.draw) renderFrame(camera.position.x + camF.x * 30, camera.position.z + camF.z * 30);
  },
  css() {
    const S = this.S,
      a = [this.LOOK[S.look][1]];
    if (S.bri !== 1) a.push('brightness(' + S.bri.toFixed(2) + ')');
    if (S.con !== 1) a.push('contrast(' + S.con.toFixed(2) + ')');
    this.flt = a.filter(Boolean).join(' ');
    $('c').style.filter = this.flt || (this.was && this.was.css) || '';
  },
  /* ---------- once per picture on the screen ---------- */
  tick(dt) {
    if (!this.on) return;
    this.t += dt;
    const H = this.H,
      k = c => (H.has(c) ? 1 : 0),
      P = PAD.on,
      D = v => (Math.abs(v) > 0.12 ? v : 0);
    let mx = k('KeyD') - k('KeyA'),
      mz = k('KeyW') - k('KeyS'),
      my = k('Space') - k('ShiftLeft') - k('ShiftRight');
    if (P) {
      const b = PAD.b;
      mx += D(PAD.lx);
      mz -= D(PAD.ly);
      my += (b[5] > 0.5 ? 1 : 0) - (b[4] > 0.5 ? 1 : 0);
      const rx = D(PAD.rx),
        ry = D(PAD.ry),
        s = (1.9 * dt * this.f) / 60;
      if (rx || ry) this.look(rx * s, ry * s * 0.8);
      const z = (b[6] || 0) - (b[7] || 0);
      if (Math.abs(z) > 0.06) this.zoom(Math.exp(z * 0.95 * dt));
    }
    if (mx || mz || my) {
      const v = 2.4 * dt * clamp(this.f / 50, 0.35, 1.3),
        s = Math.sin(this.yaw),
        c = Math.cos(this.yaw);
      this.move((s * mz - c * mx) * v, my * v * 0.8, (c * mz + s * mx) * v);
    }
    if (this.hourT > 0 && (this.hourT -= dt) <= 0) {
      setHour(this.hour);
      this.dirty = 3;
    }
    if (this.said > 0 && (this.said -= dt) <= 0) this.el.say.textContent = '';
    if (this.dirty > 0) {
      this.dirty--;
      this.aim();
      this.draw();
      if (this.S.blur > 0 && this.S.foc < 2) this.note();
    }
  },
  /* ---------- the list at the side ---------- */
  rows() {
    const S = this.S,
      list = (n, k, L, o) =>
        Object.assign(
          {
            n,
            w: () => tr(L[S[k]][0]),
            go: d => {
              S[k] = (S[k] + d + L.length) % L.length;
            },
          },
          o,
        ),
      bar = (n, a, b, s, get, put, w) => ({
        n,
        w: () => w(get()),
        go: d => put(clamp(Math.round((get() + d * s) / s) * s, a, b)),
        k: () => (get() - a) / (b - a),
      }),
      pc = v => Math.round(v * 100) + '%',
      no = !CINE.dof;
    return [
      list('Look', 'look', this.LOOK),
      list('Frame', 'frame', this.FRAME),
      Object.assign(
        bar(
          'Blur behind him',
          0,
          1,
          0.1,
          () => S.blur,
          v => (S.blur = v),
          v => (v < 0.05 ? tr('Off') : pc(v)),
        ),
        { off: no, why: 'The blur needs the setting High or Ultra.' },
      ),
      S.blur > 0 &&
        !no &&
        list('Sharp', 'foc', [
          ['Him', 0],
          ['Middle of the picture', 1],
          ['By hand', 2],
        ]),
      S.blur > 0 &&
        !no && {
          n: 'Distance',
          w: () => this.z.toFixed(this.z < 10 ? 1 : 0) + ' m',
          go: d => {
            S.foc = 2;
            this.z = clamp(this.z * (d > 0 ? 1.08 : 1 / 1.08), 0.3, 80);
          },
        },
      bar(
        'Brightness',
        0.6,
        1.5,
        0.05,
        () => S.bri,
        v => (S.bri = v),
        pc,
      ),
      bar(
        'Contrast',
        0.7,
        1.4,
        0.05,
        () => S.con,
        v => (S.con = v),
        pc,
      ),
      bar(
        'Tilt',
        -45,
        45,
        3,
        () => this.roll,
        v => (this.roll = v),
        v => Math.round(v) + '°',
      ),
      {
        n: 'Hour',
        off: typeof RAIL !== 'undefined' && !!RAIL.ug,
        why: 'Down here it is always the same hour.',
        w: () => {
          const h = this.hour ?? DAY.h,
            m = Math.floor(h * 60 + 0.5) % 1440;
          return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
        },
        go: d => {
          this.hour = (((Math.round((this.hour ?? DAY.h) * 2) / 2 + d * 0.5) % 24) + 24) % 24;
          this.hourT = 0.22;
        },
      },
      list('In the picture', 'who', [['Everybody'], ['Only him'], ['Nobody']]),
      list('His face', 'face', this.FACE, {
        after: () => {
          const p = this.hero();
          setFace(p, this.FACE[S.face][1] || 'neutral', 1e6);
          for (let i = 0; i < 8; i++) animate(p, 0.05);
        },
      }),
      list('Lines', 'grid', [['Off'], ['Thirds']]),
      { n: 'Back to him', b: 1, w: () => glyphP('KeyR', 3), go: () => this.home() },
      { n: 'Take the picture', b: 1, hot: 1, w: () => glyphP('Enter', 0), go: () => this.snap() },
    ].filter(Boolean);
  },
  change(d) {
    const r = this.R[this.i];
    if (!r) return;
    if (r.off) {
      this.tell(tr(r.why));
      return;
    }
    if (r.b && !d) d = 1;
    else if (r.b) return;
    r.go(d || 1);
    if (r.after) r.after();
    SND.ui(0);
    this.css();
    this.dirty = 2;
    this.paint();
  },
  pick(i) {
    const n = this.R.length;
    this.i = (i + n) % n;
    SND.ui(0);
    this.paint();
  },
  tell(t, s = 3.2) {
    if (!this.el) return;
    this.el.say.textContent = t;
    this.said = s;
  },
  /* ---------- the picture ---------- */
  rect(W, H) {
    const [, a, art] = this.FRAME[this.S.frame];
    if (!a) return [0, 0, W, H];
    const m = art ? 0.95 : 1;
    let w = W * m,
      h = w / a;
    if (h > H * m) {
      h = H * m;
      w = h * a;
    }
    return [Math.round((W - w) / 2), Math.round((H - h) / 2), Math.round(w), Math.round(h)];
  },
  /* a postcard has a white edge and the name of the city, a film poster its title. Drawn over the living picture and over the saved one by the same hand */
  art(g, x, y, w, h) {
    const k = this.FRAME[this.S.frame][2];
    if (!k) return;
    const nm = this.place();
    g.save();
    g.textBaseline = 'alphabetic';
    const deva = uiLang() !== 'en',
      z = deva ? 1.2 : 1 /* Teko draws smaller than Barlow */,
      LET = '"Barlow Condensed","Teko","Khand","Baloo 2",sans-serif',
      time = typeof clockText === 'function' ? clockText() : '';
    /* letters with air between them; Devanagari hangs together and is never pulled apart */ const wide = (t, u, v, air, how) => {
      const L = /[\u0900-\u097f]/.test(t) ? [t] : [...t],
        W = L.map(c => g.measureText(c).width),
        T = W.reduce((a, b) => a + b, 0) + air * (L.length - 1);
      let q = how === 'right' ? u - T : how === 'center' ? u - T / 2 : u;
      g.textAlign = 'left';
      L.forEach((c, i) => {
        g.fillText(c, q, v);
        q += W[i] + air;
      });
      return T;
    };
    if (k === 'card') {
      const e = w * 0.026,
        b = h * 0.142,
        base = y + h - b * 0.34;
      g.fillStyle = '#f7f5f0';
      g.fillRect(x, y, w, e);
      g.fillRect(x, y, e, h);
      g.fillRect(x + w - e, y, e, h);
      g.fillRect(x, y + h - b, w, b);
      g.fillStyle = '#12131f';
      g.font = deva ? `700 ${b * 0.64}px "Teko","Khand","Baloo 2",sans-serif` : `400 ${b * 0.54}px "Anton","Khand",sans-serif`;
      wide(deva ? 'मुंबई' : 'MUMBAI', x + e, base, b * 0.02, 'left');
      g.textAlign = 'right';
      g.font = `600 ${b * 0.26 * z}px ${LET}`;
      g.fillText(nm, x + w - e, base - b * 0.2);
      g.fillStyle = '#6d6a72';
      g.font = `500 ${b * 0.19}px ${LET}`;
      g.fillText(time, x + w - e, base + b * 0.045);
    } else {
      const s = w / 600,
        G = g.createLinearGradient(0, y + h * 0.44, 0, y + h),
        T = g.createLinearGradient(0, y, 0, y + h * 0.2);
      G.addColorStop(0, '#07091800');
      G.addColorStop(0.6, '#070918a6');
      G.addColorStop(1, '#070918eb');
      g.fillStyle = G;
      g.fillRect(x, y + h * 0.44, w, h * 0.56);
      T.addColorStop(0, '#07091899');
      T.addColorStop(1, '#07091800');
      g.fillStyle = T;
      g.fillRect(x, y, w, h * 0.2);
      g.fillStyle = '#ffffff';
      g.font = `600 ${(deva ? 36 : 23) * s}px ${LET}`;
      wide(deva ? (uiLang() === 'hi' ? 'अर्जुन राठौड़' : 'अर्जुन राठोड') : 'ARJUN RATHOD', x + w / 2, y + 52 * s, 9 * s, 'center');
      /* the name of the city goes from edge to edge */ g.font = '400 100px "Anton","Khand",sans-serif';
      const wd = g.measureText('MUMBAI').width || 270,
        fs = clamp((100 * (w - 76 * s)) / wd, 60 * s, 236 * s),
        base = y + h - 158 * s,
        A = g.createLinearGradient(0, base - fs * 0.86, 0, base);
      A.addColorStop(0, '#fffdf4');
      A.addColorStop(0.55, '#ffeec9');
      A.addColorStop(1, '#ffc56b');
      g.font = `400 ${fs}px "Anton","Khand",sans-serif`;
      g.fillStyle = A;
      g.textAlign = 'center';
      g.fillText('MUMBAI', x + w / 2, base);
      g.fillStyle = '#ffffff';
      g.font = `400 ${46 * s}px "Anton","Khand",sans-serif`;
      wide('DREAMS', x + w / 2, base + 66 * s, 30 * s, 'center');
      g.font = `600 ${17 * s}px ${LET}`;
      wide('THE PRICE OF TOMORROW', x + w / 2, base + 98 * s, 6.5 * s, 'center');
      g.fillStyle = '#ffcf73';
      g.font = `500 ${19 * z * s}px ${LET}`;
      g.textAlign = 'center';
      g.fillText(nm + '  ·  ' + time, x + w / 2, y + h - 26 * s);
    }
    g.restore();
  },
  /* the street and the part of the city, in the language of the player */
  place() {
    let w = null;
    try {
      w = UI.where(PL.x, PL.z);
    } catch (e) {}
    if (!w) return tr('Mumbai');
    const en = uiLang() === 'en';
    if (!w.n) return en ? w.area : w.dev || tr(w.area);
    return (en ? w.n : w.dev || tr(w.n)) + (w.area && w.area !== w.n ? ', ' + tr(w.area) : '');
  },
  /* cut, coloured and lettered, from the canvas of the game */
  print(c) {
    const [x, y, w, h] = this.rect(c.width, c.height),
      o = cv(w, h),
      g = o.getContext('2d');
    if (this.flt) g.filter = this.flt;
    g.drawImage(c, x, y, w, h, 0, 0, w, h);
    g.filter = 'none';
    this.art(g, 0, 0, w, h);
    return o;
  },
  /* a picture is taken at the full size of the window, whatever the game is drawn at while it moves */
  snap() {
    if (this.busy) return;
    this.busy = 1;
    const s = Q.scale,
      r = SET.rs,
      big = s < 1 || (r !== undefined && r < 1);
    let o = null;
    try {
      if (big) {
        Q.scale = 1;
        SET.rs = undefined;
        resize(true);
      }
      this.aim();
      grab = c => {
        o = this.print(c);
      };
      this.draw();
      if (grab) {
        const f = grab;
        grab = null;
        f(renderer.domElement);
      }
    } catch (e) {
      console.warn('photo', e && e.message);
    }
    if (big) {
      Q.scale = s;
      if (r === undefined) delete SET.rs;
      else SET.rs = r;
      try {
        resize(true);
      } catch (e) {}
      this.dirty = 2;
    }
    if (typeof flash === 'function' && !(SET.flash < 0.5)) flash();
    (SND.shutter || (() => SND.jingle('blip')))();
    if (!o) {
      this.busy = 0;
      this.tell(tr('This window cannot save pictures'));
      return;
    }
    LIFE.pics = (LIFE.pics || 0) + 1;
    try {
      keepPhoto(o);
    } catch (e) {}
    const d = new Date(),
      z = n => String(n).padStart(2, '0'),
      name = `mumbai-dreams-${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}.jpg`;
    this.tell(tr('Saving the picture …'), 9);
    o.toBlob(
      b => {
        if (!b) {
          this.busy = 0;
          this.tell(tr('This window cannot save pictures'));
          return;
        }
        saveFile(name, b).then(q => {
          this.busy = 0;
          this.tell(
            tr(
              {
                saved: 'Picture saved to your downloads',
                link: 'Picture saved to your downloads',
                no: 'Picture not saved. It is in the gallery of the phone',
                wait: 'One file at a time. Try again in a moment',
              }[q] || 'This window cannot save pictures. It is in the gallery of the phone',
            ),
            4.5,
          );
        });
      },
      'image/jpeg',
      0.94,
    );
  },
  /* ---------- what lies over it ---------- */
  build() {
    if (this.el) return;
    const e = document.createElement('div');
    e.id = 'photo';
    e.className = 'scr';
    e.setAttribute('role', 'dialog');
    e.setAttribute('aria-label', 'Photo mode');
    e.innerHTML =
      '<canvas class="ov"></canvas><div class="pn"><h3></h3><div class="ls_" role="list"></div><p class="sy" role="status"></p></div><div class="ft_"></div>';
    document.body.appendChild(e);
    const q = s => e.querySelector(s);
    this.el = { root: e, ov: q('.ov'), pn: q('.pn'), h: q('h3'), ls: q('.ls_'), say: q('.sy'), ft: q('.ft_') };
    const px = t => t.replace(/(-?\d*\.?\d+)u\b/g, 'calc($1*var(--u))'),
      st = document.createElement('style');
    st.textContent = px(
      'body.pho #hud,body.pho #sv{visibility:hidden!important}#photo{z-index:8;background:none;cursor:grab;touch-action:none;color:#fff;font:500 21u/1.2 "Barlow Condensed","Teko","Khand","Baloo 2",sans-serif;letter-spacing:.02em}#photo.dv{font-size:24.5u;letter-spacing:.01em}#photo.dg{cursor:grabbing}#photo *{box-sizing:border-box}#photo .ov{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}#photo .pn{position:absolute;right:34u;top:50%;transform:translateY(-50%);width:372u;background:#090b18d1;padding:20u 0 14u;cursor:default}#photo h3{font:600 19u/1.2 "Barlow Condensed","Teko","Khand","Baloo 2",sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#ffffffd6;margin:0 24u 12u}#photo.dv h3{font-size:26u;letter-spacing:0}#photo .r_{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10u;align-items:center;min-height:40u;padding:4u 24u 3u;position:relative;cursor:pointer;color:#ffffffd1}#photo .r_ b{font-weight:600}#photo .r_ span{font-weight:600;color:#ffcf73;text-align:right;font-variant-numeric:tabular-nums}#photo .r_ i{position:absolute;left:24u;bottom:1u;height:2u;width:calc((100% - 48u)*var(--k));background:#ffb62e}#photo .r_.f{background:linear-gradient(90deg,#ffffff2b,#ffffff0a);color:#fff}#photo .r_.f b{font-weight:700}#photo .r_.f:before{content:"";position:absolute;left:0;top:0;bottom:0;width:6u;background:#ffb62e}#photo .r_.f span{color:#ffdf9e}#photo .r_.no{opacity:.45}#photo .r_.hot{margin-top:10u;color:#fff;font-size:25u;min-height:50u}#photo .r_.hot b{font-weight:700}#photo .sy{min-height:24u;margin:8u 24u 0;font-size:.92em;color:#ffcf73}#photo .sy:empty{display:none}#photo .ft_{position:absolute;left:0;right:0;bottom:0;padding:26u 34u 14u;display:flex;flex-wrap:wrap;gap:8u 26u;font-size:.92em;background:linear-gradient(0deg,#070918d9,#07091800)}#photo .ft_ span{display:inline-flex;align-items:center;gap:7u;white-space:nowrap}#photo.nb .pn,#photo.nb .ft_{display:none}.hc #photo .pn{background:#000}',
    );
    document.head.appendChild(st);
    /* pull the picture to look round, turn the wheel for the lens. A press without pulling on a line of the list changes it */ let dn =
      null;
    e.addEventListener('pointerdown', v => {
      if (v.target.closest && v.target.closest('.pn')) return;
      dn = [v.clientX, v.clientY];
      e.classList.add('dg');
      try {
        e.setPointerCapture(v.pointerId);
      } catch (x) {}
    });
    e.addEventListener('pointermove', v => {
      if (!dn) return;
      const s = (0.0031 * this.f) / 60;
      this.look((v.clientX - dn[0]) * -s, (v.clientY - dn[1]) * -s);
      dn = [v.clientX, v.clientY];
    });
    for (const n of ['pointerup', 'pointercancel'])
      e.addEventListener(n, () => {
        dn = null;
        e.classList.remove('dg');
      });
    e.addEventListener(
      'wheel',
      v => {
        if (v.target.closest && v.target.closest('.pn')) return;
        this.zoom(Math.exp(clamp(v.deltaY, -240, 240) * 0.0011));
      },
      { passive: true },
    );
    this.el.ls.addEventListener('click', v => {
      const r = v.target.closest('.r_');
      if (!r) return;
      const i = +r.dataset.i,
        b = r.getBoundingClientRect();
      this.i = i;
      this.change(this.R[i].b ? 0 : v.clientX < b.left + b.width * 0.5 ? -1 : 1);
    });
    this.el.ls.addEventListener('pointermove', v => {
      const r = v.target.closest('.r_');
      if (r && +r.dataset.i !== this.i) {
        this.i = +r.dataset.i;
        this.paint();
      }
    });
    addEventListener('keyup', v => this.H.delete(v.code));
    addEventListener('blur', () => this.H.clear());
    addEventListener('resize', () => {
      if (this.on) {
        this.dirty = 3;
        this.paint();
      }
    });
  },
  paint() {
    const E = this.el;
    if (!E) return;
    this.R = this.rows();
    this.i = clamp(this.i, 0, this.R.length - 1);
    E.root.classList.toggle('nb', !this.bar);
    E.root.classList.toggle('dv', uiLang() !== 'en');
    E.h.textContent = tr('Photo mode');
    E.ls.innerHTML = this.R.map(
      (r, i) =>
        `<div class="r_${i === this.i ? ' f' : ''}${r.off ? ' no' : ''}${r.hot ? ' hot' : ''}" data-i="${i}" role="listitem"><b>${esc(tr(r.n))}</b><span>${r.b ? r.w() : esc(r.w())}</span>${r.k ? `<i style="--k:${r.k().toFixed(3)}"></i>` : ''}</div>`,
    ).join('');
    const P = PAD.on,
      k = (...a) => a.map(c => `<kbd>${esc(keyName(c))}</kbd>`).join(''),
      h = (g, t) => `<span>${g} ${esc(tr(t))}</span>`;
    E.ft.innerHTML = P
      ? h(btnIcon('L'), 'Move') +
        h(btnIcon('R'), 'Look round') +
        h(btnIcon(4) + btnIcon(5), 'Lower, higher') +
        h(btnIcon(6) + btnIcon(7), 'Lens') +
        h(btnIcon(2), 'Look at him') +
        h(btnIcon(0), 'Take the picture') +
        h(btnIcon(9), 'Hide this') +
        h(btnIcon(1), 'Back')
      : h(k('KeyW', 'KeyA', 'KeyS', 'KeyD'), 'Move') +
        h(esc(tr('Drag')), 'Look round') +
        h(k('ShiftLeft', 'Space'), 'Lower, higher') +
        h(esc(tr('Wheel')), 'Lens') +
        h(k('KeyF'), 'Look at him') +
        h(k('Enter'), 'Take the picture') +
        h(k('Tab'), 'Hide this') +
        h(k('Escape'), 'Back');
    this.over();
  },
  /* only the distance has changed */ note() {
    const i = this.R ? this.R.findIndex(r => r.n === 'Distance') : -1;
    if (i < 0 || !this.el.ls.children[i]) return;
    const e = this.el.ls.children[i].children[1],
      t = this.R[i].w();
    if (e && e.textContent !== t) e.textContent = t;
  },
  over() {
    const c = this.el.ov,
      r = window.devicePixelRatio || 1,
      W = (c.width = Math.max(1, Math.round(innerWidth * r))),
      H = (c.height = Math.max(1, Math.round(innerHeight * r))),
      g = c.getContext('2d'),
      [x, y, w, h] = this.rect(W, H);
    g.clearRect(0, 0, W, H);
    if (this.S.frame) {
      g.fillStyle = '#070918d9';
      g.fillRect(0, 0, W, y);
      g.fillRect(0, y + h, W, H - y - h);
      g.fillRect(0, y, x, h);
      g.fillRect(x + w, y, W - x - w, h);
      this.art(g, x, y, w, h);
    }
    if (this.S.grid) {
      g.strokeStyle = '#ffffff70';
      g.lineWidth = Math.max(1, r);
      g.beginPath();
      for (const k of [1 / 3, 2 / 3]) {
        g.moveTo(x + w * k, y);
        g.lineTo(x + w * k, y + h);
        g.moveTo(x, y + h * k);
        g.lineTo(x + w, y + h * k);
      }
      g.stroke();
    }
  },
};
/* the sign for a key or a button, whichever he holds */ const glyphP = (key, b) =>
  PAD.on ? btnIcon(b) : `<kbd>${esc(keyName(key))}</kbd>`;
PHO.nav = {
  key(c) {
    const P = PHO;
    if (c === 'Escape' || c === 'Backspace' || c === 'KeyK') {
      if (!P.bar) {
        P.bar = true;
        P.paint();
        return true;
      }
      return SCR.back();
    }
    if (c === 'Tab') {
      P.bar = !P.bar;
      P.paint();
      return true;
    }
    if (/^(Key[WASD]|Space|Shift(Left|Right))$/.test(c)) {
      P.H.add(c);
      return true;
    }
    if (c === 'ArrowUp') P.pick(P.i - 1);
    else if (c === 'ArrowDown') P.pick(P.i + 1);
    else if (c === 'ArrowLeft') P.change(-1);
    else if (c === 'ArrowRight') P.change(1);
    else if (c === 'Enter' || c === 'NumpadEnter') {
      const r = P.R[P.i];
      if (r && r.b && !r.hot) P.change(0);
      else P.snap();
    } else if (c === 'KeyF') P.toHim();
    else if (c === 'KeyR') {
      P.home();
      P.paint();
    } else return false;
    return true;
  },
  pad(dt) {
    const P = PHO,
      h = PAD.hit,
      b = PAD.b;
    if (h[1]) {
      if (!P.bar) {
        P.bar = true;
        P.paint();
      } else SCR.back();
      return;
    }
    if (h[9] || h[8]) {
      P.bar = !P.bar;
      P.paint();
      return;
    }
    if (h[0]) {
      const r = P.R[P.i];
      if (r && r.b && !r.hot) P.change(0);
      else P.snap();
      return;
    }
    if (h[2]) {
      P.toHim();
      return;
    }
    if (h[3]) {
      P.home();
      P.paint();
      return;
    }
    const dy = b[13] > 0.5 ? 1 : b[12] > 0.5 ? -1 : 0,
      dx = b[15] > 0.5 ? 1 : b[14] > 0.5 ? -1 : 0;
    if (!dx && !dy) {
      P.rep = 0;
      P.rn = 0;
    } else if ((P.rep -= dt) <= 0) {
      P.rep = P.rn ? 0.1 : 0.34;
      P.rn = 1;
      if (dy) P.pick(P.i + dy);
      else P.change(dx);
    }
  },
};
{
  const f = frame;
  frame = function (dt, raw = dt) {
    f(dt, raw);
    if (PHO.on) PHO.tick(Math.min(0.1, raw));
  };
}
{
  const f = renderFrame;
  renderFrame = function (a, b) {
    if (PHO.on) PHO.focus();
    f(a, b);
  };
}
/* only him, or nobody; and nobody stands with his shirt in the lens */ HOOK.load.push(async () => {
  const f = drawPerson;
  drawPerson = function (c, l) {
    if (
      (PHO.on &&
        c !== PHO.hero() &&
        (PHO.S.who || (Math.hypot(c.x - PHO.p.x, c.z - PHO.p.z) < 0.7 && Math.abs((c.y || 0) + 0.9 - PHO.p.y) < 1.3))) ||
      (PHO.on && PHO.S.who === 2)
    )
      return;
    f(c, l);
  };
});
/* the way in: a button in the pause menu, and K while playing */
HOOK.load.push(async () => {
  const b = document.createElement('button'),
    a = document.querySelector('#pause [data-open="howto"]');
  b.className = 'go alt';
  b.id = 'photob';
  b.dataset.t = '';
  b.dataset.en = 'Photo mode';
  b.textContent = tr('Photo mode');
  b.addEventListener('click', () => PHO.open());
  if (a && a.parentNode) a.parentNode.insertBefore(b, a);
});
HOOK.key.push(c => {
  if (c !== 'KeyK' || !GAME.on || GAME.paused) return false;
  return PHO.open();
});
Object.assign(BIND, { photo: ['K', null] });
CTRL.more.push(['Photo mode', 'photo']);
