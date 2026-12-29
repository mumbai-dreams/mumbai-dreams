/* ============================================================
   19sc  WHAT STANDS BESIDE A SETTING. Pictures come out of the running game: the same view once without and once with the value, the player's own
         screen in small, a plan of real streets with people and cars on it, a controller and a keyboard that light up, and the test drive.
         PV.show({ y: kind, ... }) chooses, PV.tick(dt) keeps it going. Kinds: live ab hud test plan behind corner bend stars cbc sign save home snd pad kbd trial
   ============================================================ */
const PV = {
  spec: null,
  key: '',
  W: 1040,
  H: 584,
  t: 0,
  w: 0,
  n: 0,
  need: false,
  again: 0,
  shake: 0,
  lit: {},
  C: {},
  x: 0.5,
  mx: -1,
  err: '',
};
{
  const P = PV,
    W = P.W,
    H = P.H,
    still = () => GAME.on && GAME.paused,
    calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches,
    two = n => P.C[n] || (P.C[n] = Object.assign(cv(W, H), { ok: false }));
  {
    const st = document.createElement('style');
    st.textContent = `#setm .hc_{position:absolute;left:0;top:0;width:100vw;height:100vh;transform-origin:0 0;pointer-events:none}#setm .hc_ #hud{opacity:1!important;visibility:visible!important;position:absolute!important;transition:none}#setm .hc_ #subs{visibility:visible!important;position:absolute!important;opacity:1}#setm .hc_ *{animation:none!important}#setm .hc_ .hl_{outline:5px solid #ffb62e;outline-offset:7px;border-radius:4px}#setm .hc_ .ed_{position:absolute;inset:var(--safe);border:4px dashed #ffb62e}#setm .ov_{position:absolute;inset:0}#setm .ov_ svg{position:absolute;inset:0;width:100%;height:100%}#setm .ov_ text{font-family:"Barlow Condensed","Baloo 2",sans-serif;font-weight:600}#setm .ov_ .q{fill:#1a1f36;stroke:#ffffff80;stroke-width:1.4}#setm .ov_ .q.u{stroke:#ffb62e;fill:#2a3050}#setm .ov_ .q.c{fill:#ffb62e;stroke:#fff}#setm .ov_ .q.l{fill:#ffffff;stroke:#fff}#setm .ov_ .q+text{fill:#a9b0c6}#setm .ov_ .q.u+text{fill:#ffcf73}#setm .ov_ .q.c+text,#setm .ov_ .q.l+text{fill:#0a0c1a}`;
    document.head.appendChild(st);
  }
  P.mount = () => {
    const e = MENU.el.side && MENU.el.side.querySelector('.pv');
    if (!e) return false;
    if (P.el === e) return true;
    P.el = e;
    e.innerHTML =
      '<div class="no"></div><canvas class="m"></canvas><div class="hc_"></div><div class="ov_"></div><div class="lb a"></div><div class="lb b"></div>';
    const q = s => e.querySelector(s);
    P.no = q('.no');
    P.cv = q('canvas');
    P.cv.width = W;
    P.cv.height = H;
    P.g = P.cv.getContext('2d');
    P.hud = q('.hc_');
    P.ov = q('.ov_');
    P.la = q('.lb.a');
    P.lb = q('.lb.b');
    P.hud.style.display = 'none';
    e.addEventListener('pointermove', ev => {
      const r = e.getBoundingClientRect();
      P.mx = sat((ev.clientX - r.left) / (r.width || 1));
    });
    e.addEventListener('pointerleave', () => {
      P.mx = -1;
    });
    return true;
  };
  P.open = () => {
    P.key = '';
    P.need = true;
    P.t = 0;
    P.live = 0;
    P.hudOk = false;
    P.lit = {};
    two('L').ok = false;
  };
  P.close = () => {
    P.spec = null;
    P.key = '';
    if (P.hud) {
      P.hud.innerHTML = '';
      P.hudOk = false;
    }
  };
  P.dirty = () => {
    P.need = P.redo = true;
  };
  P.show = (s, r) => {
    if (!P.mount()) return;
    const k = s ? JSON.stringify(s) : '';
    if (k === P.key) return;
    const old = P.spec;
    P.spec = s;
    P.key = k;
    P.fresh = 1;
    P.painted = '';
    P.g.setTransform(1, 0, 0, 1, 0, 0);
    P.no.innerHTML = micon(MPAGES[MENU.p].ic);
    if (!s) return;
    P.la.textContent = s.la ? tr(s.la) : '';
    P.lb.textContent = s.lb ? tr(s.lb) : '';
    if (!old || old.y !== s.y) P.g.clearRect(0, 0, W, H);
    P.t = old && old.y === s.y && (s.gx || s.set) === (old.gx || old.set) ? 0.12 : 0.38;
    P.done = false;
    P.hud.style.display = s.y === 'hud' ? '' : 'none';
    const ov = { pad: 1, kbd: 1 }[s.y];
    if (!ov || !old || old.y !== s.y) P.ov.innerHTML = '';
    if (s.y === 'pad') padDraw(s);
    if (s.y === 'kbd') kbdDraw(s);
    if (s.y === 'hud') hudShow(s);
    if (s.y === 'ab' && !(old && old.y === 'ab' && (s.gx || s.set) === (old.gx || old.set))) two('A').ok = false;
    paint(0);
  };
  /* ---------- the city itself ---------- */
  /* one more picture of the same moment, with the light and shade it has in play */
  /* window.PVT: the bench has no graphics card, but the way there and back is tested */ const shoot = pre => {
    if ((NOGL && !window.PVT) || !finalPass) return false;
    const a = ATTRACT.on,
      u = finalPass.uniforms,
      s = u.uSpeed.value,
      r = u.uRainL.value,
      h = u.uHurt.value;
    if (pre) pre(u);
    renderFrame(a ? camera.position.x + camF.x * 45 : PL.x + camF.x * 38, a ? camera.position.z + camF.z * 45 : PL.z + camF.z * 38);
    u.uSpeed.value = s;
    u.uRainL.value = r;
    u.uHurt.value = h;
    P.n++;
    return true;
  };
  /* z: how large a part of the picture, cx cy: its middle */
  const grab = (n, z = 1, cy = 0.5, cx = 0.5) => {
    const c = renderer.domElement,
      o = two(n),
      k = Math.min(c.width / W, c.height / H) * z,
      w = W * k,
      h = H * k,
      g = o.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(c, clamp(c.width * cx - w / 2, 0, c.width - w), clamp(c.height * cy - h / 2, 0, c.height - h), w, h, 0, 0, W, H);
    o.ok = true;
  };
  const compare = s => {
    /* the other value, then his own again: what is drawn last is what stays on the screen */
    const own = s.gx ? gxOf(s.gx) : SET[s.set],
      put = v => {
        if (s.gx) GXDO[s.gx](GXT[s.gx].v[v]);
        else {
          SET[s.set] = v;
          if (SETDO[s.set]) SETDO[s.set](v);
        }
      };
    let ok = true;
    P.busy = 1;
    try {
      put(s.a);
      ok = shoot(s.pre);
      if (ok) grab('A', s.z, s.cy, s.cx);
      put(s.b);
      if (ok) {
        shoot(s.pre);
        grab('B', s.z, s.cy, s.cx);
      }
    } finally {
      P.busy = 0;
      put(own);
      if (s.set && own === undefined) delete SET[s.set];
    }
    if (ok && (s.pre || !mSame(own, s.b))) shoot();
    return ok;
  };
  P.compare = compare;
  P.tick = (dt, raw) => {
    const s = P.spec;
    if (TRIAL.on) {
      TRIAL.tick(dt, raw ?? dt);
      return;
    }
    if (!P.el || !s) return;
    P.t -= dt;
    P.w += dt;
    /* a value has changed: what is drawn with it follows */ if (P.redo) {
      P.redo = false;
      if (s.y === 'hud') hudShow(s);
      else if (s.y === 'pad') padDraw(s);
      else if (s.y === 'kbd') kbdDraw(s);
    }
    try {
      if (P.need && still()) {
        P.need = false;
        if (P.again) {
          P.again = 0;
        }
        if (shoot()) {
          grab('L');
          P.fresh = 1;
          if (s.y === 'ab') P.done = false;
        }
      } else if (!still()) {
        P.need = false;
        if ((P.live -= dt) <= 0) {
          P.live = 0.05;
          if ((!NOGL || window.PVT) && finalPass && /^(live|hud|ab|home|save)$/.test(s.y)) {
            grab('L');
            P.fresh = 1;
          }
        }
      }
      if (s.y === 'ab' && !P.done && P.t <= 0 && !MENU.hold) {
        P.done = true;
        compare(s);
      }
    } catch (e) {
      if (P.err !== e.message) {
        P.err = e.message;
        console.warn('preview', e.message);
      }
      P.done = true;
    }
    paint(dt);
    for (const c in P.lit)
      if ((P.lit[c] -= dt) <= 0) {
        delete P.lit[c];
        if (s.y === 'kbd') kbdLit();
      }
  };
  P.flash = c => {
    P.lit[c] = 0.3;
    if (P.spec && P.spec.y === 'kbd') kbdLit();
  };
  /* ---------- painting ---------- */
  const font = (g, px, f = '"Barlow Condensed"', w = 600) => {
      g.font = `${w} ${px}px ${f},"Baloo 2",sans-serif`;
    },
    night = g => {
      const q = g.createLinearGradient(0, 0, 0, H);
      if (q && q.addColorStop) {
        q.addColorStop(0, '#1d1a16');
        q.addColorStop(1, '#0a0d1a');
      }
      g.fillStyle = q || '#0a0c1a';
      g.fillRect(0, 0, W, H);
    },
    text = (g, t, x, y, px, c = '#ffffff', a = 'center', f) => {
      font(g, px, f);
      g.fillStyle = c;
      g.textAlign = a;
      g.textBaseline = 'middle';
      g.fillText(t, x, y);
    };
  const cabSide = (g, x, y, k, body, roof, glass, line) => {
    g.save();
    g.translate(x, y);
    g.scale(k, k);
    g.lineJoin = 'round';
    g.fillStyle = body;
    g.beginPath();
    g.moveTo(3, 18.5);
    g.lineTo(3, 12);
    g.quadraticCurveTo(3, 10.3, 5, 10);
    g.lineTo(12, 9);
    g.lineTo(38, 9);
    g.lineTo(43.5, 10.2);
    g.quadraticCurveTo(45.5, 10.7, 45.5, 12.4);
    g.lineTo(45.5, 18.5);
    g.closePath();
    g.fill();
    if (line) {
      g.strokeStyle = line;
      g.lineWidth = 0.9;
      g.stroke();
    }
    g.fillStyle = roof;
    g.beginPath();
    g.moveTo(11.5, 9.4);
    g.lineTo(16.2, 3.3);
    g.quadraticCurveTo(17, 2.4, 18.2, 2.4);
    g.lineTo(29.5, 2.4);
    g.quadraticCurveTo(30.8, 2.4, 31.6, 3.4);
    g.lineTo(36.9, 9.4);
    g.closePath();
    g.fill();
    g.fillStyle = glass;
    g.fillRect(17.8, 4.4, 5.4, 4.3);
    g.fillRect(25, 4.4, 5.2, 4.3);
    for (const X of [12.5, 35.5]) {
      g.fillStyle = body;
      g.beginPath();
      g.arc(X, 18.8, 4.1, 0, TAU);
      g.fill();
      g.strokeStyle = line || glass;
      g.lineWidth = 1.1;
      g.stroke();
    }
    g.restore();
  };
  const cabTop = (g, x, y, a, k = 1, col = '#ffb62e') => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(k, k);
    g.fillStyle = '#0008';
    g.beginPath();
    g.roundRect ? g.roundRect(-10, -21, 22, 44, 5) : g.rect(-10, -21, 22, 44);
    g.fill();
    g.fillStyle = '#0a0c1a';
    g.strokeStyle = '#ffffff';
    g.lineWidth = 1;
    g.beginPath();
    g.roundRect ? g.roundRect(-10, -22, 20, 44, 5) : g.rect(-10, -22, 20, 44);
    g.fill();
    g.stroke();
    g.fillStyle = col;
    g.beginPath();
    g.roundRect ? g.roundRect(-8, -9, 16, 22, 3) : g.rect(-8, -9, 16, 22);
    g.fill();
    g.fillStyle = '#bfe0ea';
    g.fillRect(-7, -13, 14, 4);
    g.fillRect(-7, 14, 14, 3);
    g.restore();
  };
  function paint(dt) {
    const s = P.spec,
      g = P.g;
    if (!s || !g) return;
    const L = P.C.L,
      K = PAINT[s.y];
    if (s.y === 'ab') {
      const A = P.C.A,
        B = P.C.B;
      if (!A || !A.ok || !B) {
        if (L && L.ok) g.drawImage(L, 0, 0);
        return;
      }
      const x = P.mx >= 0 ? P.mx : calm() ? 0.5 : 0.5 + 0.17 * Math.sin(P.w * 0.9);
      P.x += (x - P.x) * Math.min(1, dt * 9 || 1);
      const X = Math.round(P.x * W);
      g.drawImage(A, 0, 0);
      if (X < W) {
        g.drawImage(B, X, 0, W - X, H, X, 0, W - X, H);
        g.fillStyle = '#0a0c1a';
        g.fillRect(X - 4, 0, 8, H);
        g.fillStyle = '#ffb62e';
        g.fillRect(X - 2, 0, 4, H);
        g.beginPath();
        g.arc(X, H * 0.5, 17, 0, TAU);
        g.fill();
        g.fillStyle = '#0a0c1a';
        for (const d of [-1, 1]) {
          g.beginPath();
          g.moveTo(X + d * 12, H * 0.5);
          g.lineTo(X + d * 4, H * 0.5 - 7);
          g.lineTo(X + d * 4, H * 0.5 + 7);
          g.closePath();
          g.fill();
        }
      }
      return;
    }
    if (s.y === 'live' || s.y === 'hud') {
      if (!P.fresh && P.painted === s.y) return;
      P.painted = s.y;
      P.fresh = 0;
      if (!L || !L.ok) return;
      if (s.y === 'hud' && s.near) {
        const z = NEAR;
        g.drawImage(L, 0, H - H / z, W / z, H / z, 0, 0, W, H);
      } else if (s.sub || s.cap) g.drawImage(L, W * 0.15, H * 0.3, W * 0.7, H * 0.7, 0, 0, W, H);
      else g.drawImage(L, 0, 0);
      return;
    }
    P.painted = s.y;
    if (s.y === 'pad') {
      padLit();
      return;
    }
    if (K) K(g, s, dt);
  }
  /* people and cars on real streets round Flora Fountain, as many as the value brings */
  let plan = null;
  const planMake = () => {
    const c = LMK.flora || { x: 690, z: 270 },
      R = 78,
      F = [],
      V = [];
    for (const e of MAP.edges) {
      if (e.cls > 5) continue;
      for (let s = 3; s < e.len - 2; s += 4.5) {
        const a = edgeAt(e, s, {});
        if (Math.abs(a.x - c.x) > R || Math.abs(a.z - c.z) > R * 0.6) continue;
        const h = hash(e.i * 37 + s * 11);
        for (const d of [-1, 1])
          F.push({
            e,
            d,
            s,
            o: e.hw + 0.9 + hash(e.i + s * 3 + d) * 1.9,
            v: (0.7 + h * 0.8) * (hash(s * 7 + d) < 0.5 ? -1 : 1),
            r: hash(e.i * 13 + s * 17 + d * 5),
            c: Math.floor(hash(s + e.i * 3 + d) * 6),
          });
        if (e.hw > 2.4 && Math.round(s / 4.5) % 2 === 0)
          for (const d of e.two ? [-1, 1] : [1])
            V.push({
              e,
              d,
              s,
              o: e.two ? e.hw * 0.5 : (hash(s * 3 + e.i) - 0.5) * e.hw,
              v: 5 + h * 4,
              r: hash(e.i * 19 + s * 23 + d * 7),
              k: hash(s * 5 + e.i),
            });
      }
    }
    const by = (a, b) => a.r - b.r;
    return { c, F: F.sort(by).slice(0, 260), V: V.sort(by).slice(0, 64) };
  };
  const FOLK = ['#ffcf73', '#ff9d84', '#8fd0ff', '#b8f0c4', '#f3c4ff', '#ffffff'],
    PAINT = {
      plan(g, s, dt) {
        if (!plan) plan = planMake();
        const k = W / 150,
          c = plan.c;
        if (!P.planBg || P.planL !== uiLang() || P.planMiss) {
          /* squares of the map that are still missing are painted two at a time */ P.planL = uiLang();
          TILE.left = 2;
          const o = (P.planBg = cv(W, H)),
            q = o.getContext('2d');
          q.save();
          q.fillStyle = '#143646';
          q.fillRect(0, 0, W, H);
          q.translate(W / 2, H / 2);
          q.scale(k, k);
          q.translate(-c.x, -c.z);
          P.planMiss = false;
          try {
            P.planMiss = drawStreets(q, c.x - 76, c.z - 43, c.x + 76, c.z + 43, k);
          } catch (e) {}
          q.restore();
          q.fillStyle = '#07091855';
          q.fillRect(0, 0, W, H);
        }
        g.drawImage(P.planBg, 0, 0);
        const t = calm() ? 0 : P.w,
          put = o => {
            const l = o.e.len,
              a = (s2 => ((s2 % l) + l) % l)(o.s + o.v * t),
              p = laneAt(o.e, o.d, a, o.o, {});
            return [W / 2 + (p.x - c.x) * k, H / 2 + (p.z - c.z) * k, Math.atan2(p.dx, -p.dz)];
          };
        const nF = Math.round((plan.F.length * 0.62 * (s.what === 'crowd' ? s.v : (SET.crowd ?? 1))) / 1.0),
          nV = Math.round((plan.V.length * 0.6 * (s.what === 'traffic' ? s.v : (SET.traffic ?? 1))) / 1.0);
        g.globalAlpha = s.what === 'crowd' ? 0.45 : 1;
        for (const o of plan.V.slice(0, nV)) {
          const [x, y, a] = put(o);
          cabTop(
            g,
            x,
            y,
            a,
            o.k < 0.1 ? 1.25 : 0.72,
            o.k < 0.1 ? '#c22a14' : o.k < 0.55 ? '#ffb62e' : ['#cfd4d8', '#7c98b8', '#a9b7a0'][Math.floor(o.k * 30) % 3],
          );
        }
        g.globalAlpha = s.what === 'crowd' ? 1 : 0.4;
        for (const o of plan.F.slice(0, nF)) {
          const [x, y] = put(o);
          g.fillStyle = '#0009';
          g.beginPath();
          g.arc(x + 1.5, y + 2, 5.2, 0, TAU);
          g.fill();
          g.fillStyle = FOLK[o.c];
          g.beginPath();
          g.arc(x, y, 5, 0, TAU);
          g.fill();
        }
        g.globalAlpha = 1;
      },
      /* three cabs in the dark: what the first pass does to a colour, done here to each of them */
      test(g) {
        const b = SET.bright ?? 1,
          c = SET.con ?? 0,
          f = v => {
            let o = (v * b) / (1 + (b - 1) * v);
            o += (o * o * (3 - 2 * o) - o) * c;
            return Math.round(sat(o) * 255);
          },
          col = (r, q, u) => `rgb(${f(r)},${f(q)},${f(u)})`;
        g.fillStyle = col(0.012, 0.012, 0.012);
        g.fillRect(0, 0, W, H);
        [0.052, 0.125, 0.9].forEach((v, i) =>
          cabSide(
            g,
            52 + i * 326,
            120,
            6.2,
            col(v * 0.55, v * 0.55, v * 0.5),
            col(v, v * 0.74, v * 0.08),
            col(v * 0.9, v, v),
            v > 0.5 ? col(0.7, 0.68, 0.6) : col(v, v * 0.92, v * 0.8),
          ),
        );
        const t = [tr('only just'), tr('clearly'), tr('bright')];
        t.forEach((q, i) => text(g, q, 200 + i * 326, 318, 30, ['#8d94ad', '#a9b0c6', '#ffffff'][i]));
        for (let i = 0; i < 17; i++) {
          g.fillStyle = col(i / 16, i / 16, i / 16);
          g.fillRect(52 + i * 55.06, 390, 55.6, 120);
        }
      },
      behind(g, s) {
        night(g);
        g.fillStyle = '#2c2822';
        g.fillRect(0, 190, W, 210);
        g.fillStyle = '#ffffff66';
        const off = calm() ? 0 : (P.w * 160) % 80;
        for (let x = -80; x < W; x += 80) g.fillRect(x + 80 - off, 292, 42, 5);
        const walk = s.shl !== undefined,
          cx = 660,
          cy = 295,
          d = 120 + 210 * s.v * (walk ? 0.8 : 1),
          sway = s.lag === undefined || walk ? 0 : Math.sin(P.w * 1.6) * [62, 30, 8][s.lag] * (calm() ? 0 : 1),
          px = cx - d,
          py = cy + (walk ? s.shl * 62 : -sway);
        g.fillStyle = '#ffb62e2e';
        g.beginPath();
        g.moveTo(px, py);
        g.lineTo(W, py - (W - px) * 0.42);
        g.lineTo(W, py + (W - px) * 0.42);
        g.closePath();
        g.fill();
        if (walk) {
          g.fillStyle = '#ffb62e';
          g.beginPath();
          g.ellipse(cx, cy, 24, 42, 0, 0, TAU);
          g.fill();
          g.fillStyle = '#3a2a1c';
          g.beginPath();
          g.arc(cx, cy, 21, 0, TAU);
          g.fill();
          g.fillStyle = '#c98f63';
          g.beginPath();
          g.arc(cx + 14, cy, 9, 0, TAU);
          g.fill();
        } else cabTop(g, cx, cy + sway * 0.5, PI / 2 + Math.cos(P.w * 1.6) * (s.lag === undefined || calm() ? 0 : 0.12), 2.7);
        g.save();
        g.translate(px, py);
        g.fillStyle = '#ffffff';
        g.fillRect(-46, -20, 42, 40);
        g.beginPath();
        g.moveTo(-6, -9);
        g.lineTo(14, -20);
        g.lineTo(14, 20);
        g.lineTo(-6, 9);
        g.closePath();
        g.fill();
        g.restore();
        if (!walk) {
          g.strokeStyle = '#ffffff';
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(px, 440);
          g.lineTo(cx, 440);
          g.moveTo(px, 426);
          g.lineTo(px, 454);
          g.moveTo(cx, 426);
          g.lineTo(cx, 454);
          g.stroke();
          text(g, s.v.toFixed(2).replace(/0$/, '') + ' ×', (px + cx) / 2, 482, 40, '#ffcf73', 'center', '"Barlow Condensed"');
        }
      },
      /* he walks round a corner: the camera comes round behind him, or stays the way it was left */
      corner(g, s) {
        night(g);
        g.fillStyle = '#2c2822';
        g.fillRect(0, 330, 720, 140);
        g.fillRect(580, 0, 140, 470);
        const u = calm() ? 0.84 : (P.w * 0.15) % 1.12,
          a = Math.min(u, 0.42) / 0.42,
          b = clamp((u - 0.42) / 0.58, 0, 1),
          x = 250 + 400 * a,
          y = 400 - 330 * b,
          A = (smooth(0.37, 0.47, u) * PI) / 2,
          C = s.v ? (smooth(0.46, 0.74, u) * PI) / 2 : 0,
          px = x - Math.cos(C) * 185,
          py = y + Math.sin(C) * 185;
        g.save();
        g.translate(px, py);
        g.rotate(-C);
        g.fillStyle = '#ffb62e2e';
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(1300, -500);
        g.lineTo(1300, 500);
        g.closePath();
        g.fill();
        g.fillStyle = '#ffffff';
        g.fillRect(-46, -20, 42, 40);
        g.beginPath();
        g.moveTo(-6, -9);
        g.lineTo(14, -20);
        g.lineTo(14, 20);
        g.lineTo(-6, 9);
        g.closePath();
        g.fill();
        g.restore();
        g.save();
        g.translate(x, y);
        g.rotate(-A);
        g.fillStyle = '#ffb62e';
        g.beginPath();
        g.ellipse(0, 0, 24, 42, 0, 0, TAU);
        g.fill();
        g.fillStyle = '#3a2a1c';
        g.beginPath();
        g.arc(0, 0, 21, 0, TAU);
        g.fill();
        g.fillStyle = '#c98f63';
        g.beginPath();
        g.arc(14, 0, 9, 0, TAU);
        g.fill();
        g.restore();
      },
      /* the same bend three times: how wide the car runs */
      bend(g, s) {
        night(g);
        const road = (o, w, c, dash) => {
          g.strokeStyle = c;
          g.lineWidth = w;
          g.setLineDash(dash || []);
          g.beginPath();
          g.moveTo(330 - o, H + 40);
          g.lineTo(330 - o, 390);
          g.bezierCurveTo(330 - o, 210 - o, 430, 150 - o, 620, 150 - o);
          g.lineTo(W + 40, 150 - o);
          g.stroke();
          g.setLineDash([]);
        };
        g.lineCap = 'butt';
        road(0, 190, '#6d6454');
        road(0, 172, '#2c2822');
        road(0, 5, '#ffffff80', [38, 34]);
        const way = u => {
          const O = [0, 26, 74][s.v],
            o = 43 - O * Math.sin(sat((u - 0.25) / 0.7) * PI) * 1;
          let x, y, a;
          if (u < 0.3) {
            x = 330;
            y = H + 30 - ((H + 30 - 390) * u) / 0.3;
            a = 0;
          } else if (u < 0.7) {
            const t = (u - 0.3) / 0.4,
              q = 1 - t;
            x = q * q * q * 330 + 3 * q * q * t * 330 + 3 * q * t * t * 430 + t * t * t * 620;
            y = q * q * q * 390 + 3 * q * q * t * 210 + 3 * q * t * t * 150 + t * t * t * 150;
            const dx = 3 * t * q * 2 * 100 + 3 * t * t * 190,
              dy = -3 * q * q * 180 - 6 * q * t * 60;
            a = Math.atan2(dx, -dy);
          } else {
            x = 620 + ((W + 60 - 620) * (u - 0.7)) / 0.3;
            y = 150;
            a = PI / 2;
          }
          return [x - Math.cos(a) * -o, y - Math.sin(a) * -o, a];
        };
        if (s.v === 2) {
          g.strokeStyle = '#0a0907';
          g.lineWidth = 8;
          for (const k of [-11, 11]) {
            g.beginPath();
            for (let u = 0.38; u < 0.78; u += 0.02) {
              const [x, y, a] = way(u);
              u === 0.38 ? g.moveTo(x + Math.cos(a) * k, y + Math.sin(a) * k) : g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
            }
            g.stroke();
          }
        }
        const u = calm() ? 0.52 : (P.w * [0.3, 0.27, 0.25][s.v]) % 1.08,
          [x, y, a] = way(u);
        cabTop(g, x, y, a - [0, 0.1, 0.42][s.v] * Math.sin(sat((u - 0.25) / 0.6) * PI) * -1, 2.1);
      },
      /* the true numbers behind it */
      stars(g, s) {
        night(g);
        const a = [0.55, 1, 1.6][s.v],
          b = [1.7, 1, 0.65][s.v],
          bar = (y, t, v, c) => {
            text(g, t, 90, y, 34, '#ffffff', 'left');
            g.fillStyle = '#ffffff26';
            g.fillRect(90, y + 32, 700, 34);
            g.fillStyle = c;
            g.fillRect(90, y + 32, (700 * v) / 1.8, 34);
            g.fillStyle = '#ffffff';
            g.fillRect(90 + 700 / 1.8 - 2, y + 24, 4, 50);
            text(g, Math.round(v * 100) + '%', 950, y + 51, 52, '#ffcf73', 'right', '"Barlow Condensed"');
          };
        for (let i = 0; i < 5; i++) {
          const on = i < [1, 2, 4][s.v],
            X = 150 + i * 96,
            Y = 110;
          g.fillStyle = on ? '#fff' : '#ffffff2e';
          g.beginPath();
          for (let k = 0; k < 10; k++) {
            const r = k % 2 ? 17 : 40,
              q = -PI / 2 + (k * PI) / 5;
            k ? g.lineTo(X + Math.cos(q) * r, Y + Math.sin(q) * r) : g.moveTo(X + Math.cos(q) * r, Y + Math.sin(q) * r);
          }
          g.closePath();
          g.fill();
        }
        bar(225, tr('Stars come'), a, '#ff7a5c');
        bar(385, tr('Stars are forgotten'), b, '#8fe0a4');
      },
      cbc(g) {
        night(g);
        const on = !!SET.cb;
        [
          [0, tr('As it is')],
          [1, tr('Easy to tell apart')],
        ].forEach(([i, t]) => {
          const x = i ? 540 : 30,
            me = i === +on;
          g.fillStyle = me ? '#ffffff1f' : '#ffffff0a';
          g.fillRect(x, 26, 470, H - 52);
          if (me) {
            g.strokeStyle = '#ffb62e';
            g.lineWidth = 6;
            g.strokeRect(x, 26, 470, H - 52);
          }
          text(g, t, x + 235, 70, 31, me ? '#ffb62e' : '#a9b0c6');
          TURF.forEach((q, k) => {
            const c0 = q.col0 || q.col,
              c = i ? CBC[c0] || c0 : c0;
            g.fillStyle = typeof c === 'string' ? c : '#fff';
            g.fillRect(x + 34, 118 + k * 56, 60, 42);
            text(g, crewN(q), x + 112, 141 + k * 56, 27, '#ffffff', 'left');
          });
          const hp = i ? CBC['#63d683'] : '#63d683',
            bad = i ? CBC['#ff5a45'] : '#ff5a45';
          g.fillStyle = hp || '#63d683';
          g.fillRect(x + 34, 470, 200, 26);
          g.fillStyle = bad || '#ff5a45';
          g.fillRect(x + 236, 470, 200, 26);
        });
      },
      /* a street sign as they hang in the city: enamel, both scripts */
      sign(g) {
        night(g);
        const l = uiLang(),
          T = l === 'en' ? ['Marine Drive', 'मरीन ड्राइव्ह'] : ['Marine Drive', l === 'hi' ? 'मरीन ड्राइव' : 'मरीन ड्राइव्ह'].reverse();
        g.fillStyle = '#8f8a80';
        g.fillRect(506, 120, 28, H);
        g.fillStyle = '#0d3f7a';
        g.strokeStyle = '#f4f6f8';
        g.lineWidth = 9;
        g.beginPath();
        g.roundRect ? g.roundRect(110, 70, 820, 250, 18) : g.rect(110, 70, 820, 250);
        g.fill();
        g.stroke();
        text(g, T[0], W / 2, 165, 96, '#fff');
        text(g, T[1], W / 2, 266, 54, '#dbe7f5');
        const q = ['Map', 'Missions', 'Taxi fares'].map(t => tr(t));
        q.forEach((t, i) => {
          g.fillStyle = i ? '#0a0c1a' : '#ffb62e';
          g.strokeStyle = '#ffb62e';
          g.lineWidth = 4;
          g.beginPath();
          g.roundRect ? g.roundRect(110 + i * 280, 420, 260, 84, 8) : g.rect(110 + i * 280, 420, 260, 84);
          g.fill();
          g.stroke();
          text(g, t, 240 + i * 280, 465, 36, i ? '#ffb62e' : '#0a0c1a');
        });
      },
      save(g) {
        if (P.saveK === undefined) {
          P.saveK = 0;
          P.saveI = null;
          try {
            const r = SV.newest(),
              k = r && ['m', 'a'].map(q => BOX.base + r.slot + '.p' + q).find(q => localStorage.getItem(q));
            P.saveT = r ? SV.line(r) : '';
            if (k && typeof Image !== 'undefined') {
              const i = new Image();
              i.onload = () => {
                P.saveI = i;
              };
              i.src = localStorage.getItem(k);
            }
          } catch (e) {}
        }
        const L = P.C.L;
        if (P.saveI) g.drawImage(P.saveI, 0, 0, W, H);
        else if (L && L.ok) g.drawImage(L, 0, 0);
        else night(g);
        g.fillStyle = '#0a0c1ad9';
        g.fillRect(0, H - 96, W, 96);
        text(g, P.saveT || tr('Nothing saved yet'), 28, H - 46, 27, '#ffcf73', 'left');
      },
      home(g) {
        night(g);
        const L = P.C.L;
        g.fillStyle = '#3a352c';
        g.beginPath();
        g.roundRect ? g.roundRect(230, 70, 580, 350, 18) : g.rect(230, 70, 580, 350);
        g.fill();
        g.fillRect(480, 420, 80, 50);
        g.fillRect(390, 466, 260, 18);
        if (L && L.ok) g.drawImage(L, 250, 90, 540, 310);
        else {
          g.fillStyle = '#143646';
          g.fillRect(250, 90, 540, 310);
        }
        for (const d of [-1, 1]) {
          const x = W / 2 + d * 410;
          g.strokeStyle = '#a9b0c6';
          g.lineWidth = 9;
          g.lineCap = 'round';
          for (const r of [26, 52, 78]) {
            g.beginPath();
            g.arc(x - d * 40, 300, r, d > 0 ? -0.8 : PI - 0.8, d > 0 ? 0.8 : PI + 0.8);
            g.stroke();
          }
          g.strokeStyle = '#ff7a5c';
          g.lineWidth = 12;
          g.beginPath();
          g.moveTo(x - 52, 380);
          g.lineTo(x + 52, 220);
          g.stroke();
        }
      },
      /* an old transistor set; its cone moves with what is really heard */
      snd(g, s, dt) {
        night(g);
        const on = TRYS.now && (TRYS.now === s.id || s.id === 'all' || TRYS.now === 'all'),
          v = on ? Math.min(1, TRYS.level() * 5) : 0;
        P.lv = (P.lv || 0) + (v - (P.lv || 0)) * Math.min(1, dt * 16);
        const l = P.lv,
          x = 330,
          y = 318;
        for (let i = 3; i > 0; i--) {
          g.strokeStyle = `rgba(245,180,0,${sat(l * 1.6 - i * 0.22) * 0.8})`;
          g.lineWidth = 7;
          g.beginPath();
          g.arc(x, y, 118 + i * 34 + l * 14, 0, TAU);
          g.stroke();
        }
        g.strokeStyle = '#a9b0c6';
        g.lineWidth = 7;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(770, 170);
        g.lineTo(890, 44);
        g.stroke();
        g.fillStyle = '#7d2212';
        g.beginPath();
        g.roundRect ? g.roundRect(170, 160, 700, 316, 34) : g.rect(170, 160, 700, 316);
        g.fill();
        g.strokeStyle = '#ffffff';
        g.lineWidth = 5;
        g.stroke();
        g.fillStyle = '#0a0c1a';
        g.beginPath();
        g.arc(x, y, 112, 0, TAU);
        g.fill();
        for (let r = 14; r < 106; r += 17)
          for (let i = 0, n = Math.round(r * 0.42); i < n; i++) {
            const a = (i / n) * TAU + r,
              k = 1 + l * 0.06 * Math.sin(P.w * 40 + r);
            g.fillStyle = '#a9b0c6';
            g.beginPath();
            g.arc(x + Math.cos(a) * r * k, y + Math.sin(a) * r * k, 3.4, 0, TAU);
            g.fill();
          }
        g.fillStyle = '#ffffff';
        g.fillRect(486, 206, 340, 84);
        g.fillStyle = '#0a0c1a';
        for (let i = 0; i <= 20; i++) g.fillRect(500 + i * 15.6, i % 5 ? 262 : 246, 3, i % 5 ? 20 : 36);
        g.fillStyle = '#d5381f';
        g.fillRect(500 + 312 * (s.id === 'all' ? (SET.vol ?? 0.8) : (SND.lv[s.id] ?? 1)), 210, 6, 76);
        text(
          g,
          String(Math.round(100 * (s.id === 'all' ? (SET.vol ?? 0.8) : (SND.lv[s.id] ?? 1)))),
          656,
          226,
          34,
          '#0a0c1a',
          'center',
          '"Barlow Condensed"',
        );
        for (const X of [540, 656, 772]) {
          g.fillStyle = '#dde1ee';
          g.beginPath();
          g.arc(X, 382, 40, 0, TAU);
          g.fill();
          g.fillStyle = '#0a0c1a';
          g.fillRect(X - 3, 346, 6, 24);
        }
      },
      trial(g) {
        night(g);
        const R = TRIAL.res;
        if (!R) return;
        text(g, tr('Pictures a second'), 60, 56, 30, '#a9b0c6', 'left');
        const m = Math.max(60, ...R.L.filter(Boolean).map(q => q.fps));
        for (let i = 0; i < 4; i++) {
          const q = R.L[i],
            y = 120 + i * 112,
            best = i === R.best;
          text(g, tr(Q.names[i]), 60, y + 22, 36, best ? '#ffb62e' : '#ffffff', 'left');
          g.fillStyle = '#ffffff1f';
          g.fillRect(290, y, 560, 46);
          if (q) {
            g.fillStyle = TRIAL.smooth.call(TRIAL, q) ? '#8fe0a4' : q.fps > 30 ? '#ffb62e' : '#ff7a5c';
            g.fillRect(290, y, (560 * q.fps) / m, 46);
            text(g, String(Math.round(q.fps)), 980, y + 25, 56, best ? '#ffb62e' : '#ffffff', 'right', '"Barlow Condensed"');
            text(g, trf('slowest: {n}', { n: Math.round(1000 / q.p99) }), 300, y + 68, 22, '#a9b0c6', 'left');
          } else text(g, tr('not tried'), 300, y + 24, 26, '#a9b0c6', 'left');
        }
      },
    };
  /* ---------- his own screen in small. A copy of the real thing, so size, colours and every switch are true ---------- */
  const NEAR = 2.3,
    SAY = [
      ['Sunanda Tai', 'Take Marine Drive, child. The sea is at its best after the rain.'],
      ['सुनंदा ताई', 'मरीन ड्राइव से जाना, बेटा। बारिश के बाद समुंदर सबसे अच्छा लगता है।'],
      ['सुनंदा ताई', 'मरीन ड्राइव्हने जा, बाळा. पावसानंतर समुद्र सगळ्यात छान दिसतो.'],
    ];
  function hudMake() {
    const h = $('hud');
    if (!h || !h.cloneNode) return false;
    P.hud.innerHTML = '';
    const c = h.cloneNode(true),
      q = id => c.querySelector('#' + id),
      fill = (id, t, html) => {
        const e = q(id);
        if (!e) return;
        if (!GAME.on || !e.textContent.trim()) {
          if (html) e.innerHTML = t;
          else e.textContent = t;
        }
        e.classList.add('on');
      };
    c.classList.add('on');
    P.hud.appendChild(c);
    const [a, b] = nameN('Marine Drive', ROAD_DEV['Marine Drive'] || '');
    fill('street', a);
    fill('sdev', b);
    fill('area', areaN('Churchgate'));
    if (!GAME.on) {
      q('cash').textContent = '₹2,450';
      q('clock').textContent = '18:40';
    }
    fill('weap', tr('Cricket bat'));
    fill('spn', '42');
    fill('vname', tr('Taxi'));
    q('speed').classList.add('on');
    fill('atxt', tr('Cutting chai  ₹10').replace(/\s+/g, ' '));
    q('akey').innerHTML = glyph('act');
    q('act').classList.add('on');
    fill('obj', rich(tr('Take the fare to the Gateway')), 1);
    fill('toast', tr('Game saved'));
    q('toast').style.top = '118px';
    const T = q('turn');
    if (T) {
      if (!T.innerHTML.trim()) {
        T.innerHTML = `<i>${turnSvg('L', 30)}</i><div><b>120 m</b><span></span></div>`;
        T.querySelector('span').textContent = a;
      }
      T.classList.add('on');
      T.classList.remove('lost');
    }
    const m = q('mini'),
      hint = q('hint');
    if (m) {
      m.width = 1;
      m.height = 1;
    }
    if (hint) {
      hint.innerHTML = rich(tr('{act} pick up   {enter} drive   {map} map')).replace(/ {3,}/g, '<i class="gp"></i>');
    }
    const sb = document.createElement('div');
    sb.id = 'subs';
    sb.innerHTML = '<div id="sub"><span id="who"></span><span id="line"></span></div><div id="cap"></div>';
    P.hud.appendChild(sb);
    const ed = document.createElement('div');
    ed.className = 'ed_';
    P.hud.appendChild(ed);
    P.hudEl = c;
    P.hudOk = uiLang() + PAD.on;
    return true;
  }
  function hudShow(s) {
    try {
      if (P.hudOk !== uiLang() + PAD.on && !hudMake()) return;
      const c = P.hudEl,
        k = (P.el.clientWidth || 520) / innerWidth,
        H1 = P.el.clientHeight || 292,
        z = s.near ? k * NEAR : s.sub || s.cap ? k / 0.7 : k,
        li = (SUBS && SUBS.li) || 0;
      P.hud.style.transform = s.near
        ? `translate(0px,${(H1 - innerHeight * z).toFixed(1)}px) scale(${z.toFixed(4)})`
        : s.sub || s.cap
          ? `translate(${(-innerWidth * 0.15 * z).toFixed(1)}px,${(H1 - innerHeight * z).toFixed(1)}px) scale(${z.toFixed(4)})`
          : `translate(0px,${((H1 - innerHeight * k) / 2).toFixed(1)}px) scale(${k.toFixed(4)})`;
      const q = id => P.hud.querySelector('#' + id),
        S = q('subs'),
        on = !!(s.sub || s.cap);
      S.style.display = on ? '' : 'none';
      if (on) {
        q('sub').classList.toggle('on', !!s.sub);
        q('sub').classList.toggle('dev', li > 0);
        q('who').textContent = SAY[li][0];
        q('line').textContent = SAY[li][1];
        q('cap').textContent = s.cap ? '[' + ['police siren', 'पुलिस सायरन', 'पोलीस सायरन'][li] + '] ▸' : '';
        q('cap').classList.toggle('on', !!s.cap);
      }
      P.hud.querySelector('.ed_').style.display = s.edge ? '' : 'none';
      q('hint').classList.toggle('on', s.hi === 'hint');
      q('low').style.visibility = on ? 'hidden' : '';
      for (const e of [...P.hud.querySelectorAll('.hl_')]) e.classList.remove('hl_');
      const p = s.hi && HUDP.find(h => h[0] === s.hi);
      if (p && !s.near) {
        const e = P.hud.querySelector(p[2]);
        if (e) e.classList.add('hl_');
      }
      /* the small map is drawn anew by the game's own hand */ UI.zm = 0;
      UI.drawMini();
      const m = q('mini'),
        o = UI.el.mini;
      if (m && o.width) {
        m.width = o.width;
        m.height = o.height;
        m.style.cssText = o.style.cssText;
        m.getContext('2d').drawImage(o, 0, 0);
      }
    } catch (e) {
      if (P.err !== e.message) {
        P.err = e.message;
        console.warn('preview of the screen', e.message);
      }
    }
  }
  P.hudShow = hudShow;
  /* ---------- a controller of our own: buttons light up, sticks move, the ring is the dead zone ---------- */
  const BTN = { 0: [388, 168, 13], 1: [414, 142, 13], 2: [362, 142, 13], 3: [388, 116, 13] },
    BAR = {
      4: [104, 78, 78, 15, 'L1', 'LB'],
      6: [112, 46, 62, 25, 'L2', 'LT'],
      5: [338, 78, 78, 15, 'R1', 'RB'],
      7: [346, 46, 62, 25, 'R2', 'RT'],
      8: [184, 112, 14, 24, '', ''],
      9: [322, 112, 14, 24, '', ''],
      17: [206, 104, 108, 50, '', ''],
    },
    STK = { L: [204, 196], R: [316, 196] };
  function padDraw(s) {
    if (!P.ov.querySelector || P.padIn !== PAD.ps + uiLang() || !P.ov.querySelector('.body_')) {
      P.padIn = PAD.ps + uiLang();
      const t = (x, y, q, z = 13) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${z}">${q}</text>`,
        sh = i =>
          PAD.ps
            ? `<g transform="translate(${BTN[i][0] - 12} ${BTN[i][1] - 12})" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="sg">${PADSHAPE[i]}</g>`
            : t(BTN[i][0], BTN[i][1] + 5, PADXB[i][0], 15);
      let h = '<svg viewBox="0 0 520 292" aria-hidden="true"><rect width="520" height="292" fill="#0a0c1a"/>';
      h +=
        '<path class="body_" d="M146 96C116 94 96 106 84 138C66 184 50 232 62 256C74 280 106 272 126 246C140 228 152 220 172 220L348 220C368 220 380 228 394 246C414 272 446 280 458 256C470 232 454 184 436 138C424 106 404 94 374 96L330 100L190 100Z" fill="#1f1b15" stroke="#ffb62e" stroke-width="3"/><path d="M92 232C80 250 70 256 64 250M428 232C440 250 450 256 456 250" stroke="#ffb62e66" stroke-width="3" fill="none"/>';
      h +=
        '<g class="mo" opacity="0"><circle cx="96" cy="222" r="20" fill="none" stroke="#ff7a5c" stroke-width="4"/><circle cx="424" cy="222" r="14" fill="none" stroke="#ff7a5c" stroke-width="4"/></g>';
      for (const i in BAR) {
        const [x, y, w, k, a, b] = BAR[i];
        h += `<rect class="q" data-b="${i}" x="${x}" y="${y}" width="${w}" height="${k}" rx="${Math.min(7, k / 2)}"/>${a ? t(x + w / 2, y + k / 2 + 5, PAD.ps ? a : b, 14) : '<text></text>'}`;
      }
      h +=
        '<path d="M226 130c0-4 2-6 6-7l8-10c2-2 4-3 7-3h26c3 0 5 1 7 3l8 10c4 1 6 3 6 7v9h-68z" fill="#ffb62e" opacity=".85" pointer-events="none"/><circle cx="239" cy="140" r="6" fill="#0a0c1a" stroke="#ffffff"/><circle cx="281" cy="140" r="6" fill="#0a0c1a" stroke="#ffffff"/>';
      for (let i = 0; i < 4; i++) h += `<circle class="q" data-b="${i}" cx="${BTN[i][0]}" cy="${BTN[i][1]}" r="${BTN[i][2]}"/>${sh(i)}`;
      [
        [12, 'M125 112h18v17l-9 8-9-8z'],
        [13, 'M125 172h18v-17l-9-8-9 8z'],
        [14, 'M104 133h17l8 9-8 9h-17z'],
        [15, 'M164 133h-17l-8 9 8 9h17z'],
      ].forEach(([i, d]) => {
        h += `<path class="q" data-b="${i}" d="${d}"/><text></text>`;
      });
      for (const k of ['L', 'R']) {
        const [x, y] = STK[k];
        h += `<circle cx="${x}" cy="${y}" r="31" fill="#0a0d1a" stroke="#ffffff66" stroke-width="1.500"/><circle class="dz" cx="${x}" cy="${y}" r="4" fill="#ffb62e44" stroke="#ffb62e" stroke-width="1.600"/><g class="sk" data-k="${k}"><circle class="q" data-b="${k === 'L' ? 10 : 11}" cx="${x}" cy="${y}" r="18"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="15">${k}</text></g>`;
      }
      h +=
        '<text class="nm" x="260" y="30" text-anchor="middle" font-size="20" fill="#ffcf73"></text><text class="n2" x="260" y="276" text-anchor="middle" font-size="15" fill="#a9b0c6"></text></svg>';
      P.ov.innerHTML = h;
      P.pb = [...P.ov.querySelectorAll('[data-b]')];
      P.pd = [...P.ov.querySelectorAll('.dz')];
      P.ps = [...P.ov.querySelectorAll('.sk')];
      P.pm = P.ov.querySelector('.mo');
      P.pn = P.ov.querySelector('.nm');
      P.p2 = P.ov.querySelector('.n2');
    }
    P.used = new Set(
      s.sit && MENU.sitList
        ? MENU.sitList(s.sit)
            .map(r => btnOf(r[1]))
            .filter(b => typeof b === 'number')
            .map(padOut)
        : [],
    );
    const r = mRows()[MENU.i];
    P.pn.textContent = s.b !== undefined && r && r.y === 'key' ? tr(r.n) : '';
    padLit();
  }
  /* what the hardware says, before swapping, dead zone or exchanged buttons */
  const rawPad = () => {
    const gp = PAD.gp;
    if (!gp) return [[], [0, 0, 0, 0]];
    const B = gp.buttons.map(q => (typeof q === 'object' ? q.value || (q.pressed ? 1 : 0) : q)),
      A = gp.axes;
    if (gp.mapping === 'standard' || !SONY.test(gp.id)) return [B, [A[0] || 0, A[1] || 0, A[2] || 0, A[3] || 0]];
    const h = A.length > 9 ? A[9] : 2,
      d = h > 1.2 ? -1 : Math.round((h + 1) * 3.5),
      D = (...k) => (k.includes(d) ? 1 : 0);
    return [
      [
        B[1],
        B[2],
        B[0],
        B[3],
        B[4],
        B[5],
        B[6],
        B[7],
        B[8],
        B[9],
        B[10],
        B[11],
        D(7, 0, 1),
        D(3, 4, 5),
        D(5, 6, 7),
        D(1, 2, 3),
        B[12],
        B[13],
      ],
      [A[0] || 0, A[1] || 0, A[2] || 0, A[5] || 0],
    ];
  };
  function padLit() {
    const s = P.spec;
    if (!s || s.y !== 'pad' || !P.pb) return;
    const [B, A] = rawPad(),
      dz = SET.dead ?? 0.13;
    for (const e of P.pb) {
      const i = +e.dataset.b;
      e.setAttribute('class', 'q' + (B[i] > 0.3 ? ' l' : s.b === i ? ' c' : P.used.has(i) ? ' u' : ''));
    }
    P.ps.forEach((e, i) => {
      const x = A[i * 2] || 0,
        y = A[i * 2 + 1] || 0,
        hot = s.part === 'S' || s.part === 'D' || s.part === (i ? 'R' : 'L');
      e.setAttribute('transform', `translate(${(x * 13).toFixed(1)} ${(y * 13).toFixed(1)})`);
      if (hot && hyp(x, y) > dz) e.children[0].setAttribute('class', 'q l');
      else if (hot && !(B[10 + i] > 0.3)) e.children[0].setAttribute('class', 'q c');
    });
    P.pd.forEach(e => e.setAttribute('r', (31 * dz).toFixed(1)));
    P.shake = Math.max(0, P.shake - 1 / 60);
    const v = s.part === 'V';
    P.pm.setAttribute('opacity', v ? (P.shake > 0 ? '1' : '.55') : '0');
    P.pm.setAttribute('transform', P.shake > 0 ? `translate(${(Math.sin(P.w * 90) * 3).toFixed(1)} 0)` : '');
    P.p2.textContent = PAD.gp ? '' : tr(PAD.barred ? 'Not possible in this window' : 'Connect a controller and press any button');
  }
  /* ---------- a keyboard with the keys of the situation ---------- */
  const KB = [
      [
        'Backquote',
        'Digit1',
        'Digit2',
        'Digit3',
        'Digit4',
        'Digit5',
        'Digit6',
        'Digit7',
        'Digit8',
        'Digit9',
        'Digit0',
        'Minus',
        'Equal',
        ['Backspace', 2],
      ],
      [
        ['Tab', 1.5],
        'KeyQ',
        'KeyW',
        'KeyE',
        'KeyR',
        'KeyT',
        'KeyY',
        'KeyU',
        'KeyI',
        'KeyO',
        'KeyP',
        'BracketLeft',
        'BracketRight',
        ['Backslash', 1.5],
      ],
      [['CapsLock', 1.75], 'KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Quote', ['Enter', 2.25]],
      [['ShiftLeft', 2.25], 'KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM', 'Comma', 'Period', 'Slash', ['ShiftRight', 2.75]],
      [
        ['ControlLeft', 1.6],
        ['AltLeft', 1.4],
        ['Space', 6],
        ['AltRight', 1.4],
        ['ControlRight', 1.6],
      ],
    ],
    SHORT = {
      Backspace: '⌫',
      Tab: 'Tab',
      CapsLock: 'Caps',
      Enter: 'Enter',
      ShiftLeft: 'Shift',
      ShiftRight: 'Shift',
      ControlLeft: 'Ctrl',
      ControlRight: 'Ctrl',
      AltLeft: 'Alt',
      AltRight: 'Alt',
      Space: '',
    };
  function kbdDraw(s) {
    const u = 26.4,
      h = 34,
      x0 = 14,
      y0 = 74;
    if (P.kbL !== (KEYS_.lay ? 1 : 0) || !P.ov.querySelector('.kb_')) {
      P.kbL = KEYS_.lay ? 1 : 0;
      let t =
        '<svg class="kb_" viewBox="0 0 520 292" aria-hidden="true"><rect width="520" height="292" fill="#0a0c1a"/><text class="nm" x="260" y="42" text-anchor="middle" font-size="22" fill="#ffcf73"></text>';
      KB.forEach((R, j) => {
        let x = x0;
        for (const k of R) {
          const [c, w] = Array.isArray(k) ? k : [k, 1],
            n = SHORT[c] ?? keyName(c);
          t += `<rect class="q" data-c="${c}" x="${(x + 1.5).toFixed(1)}" y="${y0 + j * (h + 3)}" width="${(w * u - 3).toFixed(1)}" height="${h}" rx="4"/><text x="${(x + (w * u) / 2).toFixed(1)}" y="${y0 + j * (h + 3) + 23}" text-anchor="middle" font-size="${n.length > 2 ? 12.5 : 17}">${esc(n)}</text>`;
          x += w * u;
        }
      });
      const ax = x0 + 12 * u + 1.5,
        ay = y0 + 4 * (h + 3);
      [
        ['ArrowLeft', ax, ay + 18, '←'],
        ['ArrowUp', ax + 26, ay, '↑'],
        ['ArrowDown', ax + 26, ay + 18, '↓'],
        ['ArrowRight', ax + 52, ay + 18, '→'],
      ].forEach(([c, x, y, n]) => {
        t += `<rect class="q" data-c="${c}" x="${x}" y="${y}" width="24" height="16" rx="3"/><text x="${x + 12}" y="${y + 13}" text-anchor="middle" font-size="13">${n}</text>`;
      });
      /* the mouse */ t +=
        '<path class="q" data-c="M0" d="M424 162v-34c0-22 13-36 33-37v71z"/><text></text><path class="q" data-c="M2" d="M494 162v-34c0-22-13-36-33-37v71z"/><text></text><rect class="q" data-c="M1" x="452" y="106" width="14" height="32" rx="7"/><text></text><path class="q" data-c="MM" d="M424 166h70v42c0 26-14 42-35 42s-35-16-35-42z"/><text></text></svg>';
      P.ov.innerHTML = t;
      P.kb = [...P.ov.querySelectorAll('[data-c]')];
    }
    const K = s.sit && MENU.keysOf ? MENU.keysOf(s.sit) : [],
      ML = { 'Left click': 'M0', 'Hold left click': 'M0', 'Right click': 'M2', Mouse: 'MM', Wheel: 'M1' };
    P.ku = new Set();
    for (const [, c, base] of K) {
      if (c) P.ku.add(keyOut(c));
      else if (ML[base]) P.ku.add(ML[base]);
      else if (base === '1 to 8') for (let i = 1; i < 9; i++) P.ku.add('Digit' + i);
    }
    const r = mRows()[MENU.i];
    P.kc = s.c || (r && r.y === 'key' ? ML[(K.find(q => q[0] === r.n) || [])[2]] : null);
    const nm = P.ov.querySelector('.nm');
    if (nm) nm.textContent = r && r.y === 'key' ? tr(r.n) : '';
    kbdLit();
  }
  function kbdLit() {
    if (P.kb)
      for (const e of P.kb) {
        const c = e.dataset.c;
        e.setAttribute('class', 'q' + (P.lit[c] ? ' l' : c === P.kc ? ' c' : P.ku && P.ku.has(c) ? ' u' : ''));
      }
  }
  {
    const f = MENU.nav.key;
    MENU.nav.key = function (c) {
      PV.flash(c);
      return f.call(this, c);
    };
  }
}
/* ---------- the test drive: a few seconds with the preset he has, then the next one up while it runs smoothly, or down until it does. Along the sea front from the title, once round the player in a running game ---------- */
const TRIAL = {
  on: false,
  res: null,
  i: 0,
  t: 0,
  L: [],
  F: [],
  sec: 6,
  x: [-124, 2.0, -70, -112, 2.4, -345, -60, 6, -430, -92, 5, -640],
  start() {
    const T = TRIAL;
    if (T.on) return;
    if ((NOGL && !window.PVT) || !finalPass) {
      menuSay(tr('This needs the picture of the game.'));
      return;
    }
    menuRest();
    T.on = true;
    T.L = [];
    T.res = null;
    T.dir = 0;
    T.was = {
      l: Q.level,
      gx: SET.gx,
      rs: SET.rs,
      cap: SET.cap,
      fov: camera.fov,
      p: camera.position.clone(),
      q: camera.quaternion.clone(),
      y: CAM.yaw,
    };
    SET.gx = undefined;
    SET.rs = undefined;
    SET.cap = 0;
    gxPreset();
    MENU.el.root.classList.add('dr_');
    T.go(Q.level);
  },
  go(i) {
    const T = TRIAL;
    T.i = i;
    T.t = 0;
    T.run = false;
    T.F = [];
    Q.scale = 1;
    setQuality(i, true);
    GXDO.rooms(gxVal('rooms'));
    T.paint();
  },
  /* where the camera is, u 0..1 */ cam(u) {
    const T = TRIAL,
      p = T.x;
    camera.fov = 58;
    if (GAME.on) {
      const a = T.was.y + u * TAU,
        r = 5.2;
      camera.position.set(PL.x - Math.sin(a) * r, PL.y + 2.3, PL.z - Math.cos(a) * r);
      camera.lookAt(PL.x + Math.sin(a) * 20, PL.y + 1.2, PL.z + Math.cos(a) * 20);
    } else {
      camera.position.set(lerp(p[0], p[3], u), lerp(p[1], p[4], u), lerp(p[2], p[5], u));
      camera.lookAt(lerp(p[6], p[9], u), lerp(p[7], p[10], u), lerp(p[8], p[11], u));
      finalPass.uniforms.uFade.value = 0;
    }
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  },
  /* the rhythm to reach: 60 a second, or what the screen allows when it holds everything at a steady, slower beat */ goal() {
    const T = TRIAL,
      B = T.L.filter(Boolean).sort((a, b) => b.fps - a.fps)[0];
    return B && B.fps < 55 && B.fps > 28 && B.p95 < B.mid * 1.12 ? B.fps : 60;
  },
  smooth(q) {
    const g = TRIAL.goal();
    return !!q && q.fps >= g * 0.93 && q.p95 < (1000 / g) * 1.7;
  },
  tick(dt, raw) {
    const T = TRIAL,
      F = T.F;
    T.t += dt;
    if (GAME.on) {
      T.cam(T.run ? sat(T.t / T.sec) : 0);
      try {
        drawWorld(0.001);
        renderFrame(PL.x + camF.x * 38, PL.z + camF.z * 38);
      } catch (e) {
        console.warn('test drive', e && e.message);
        T.stop(true);
        return;
      }
    }
    if ((T.pt = (T.pt || 0) - dt) < 0) {
      T.pt = 0.25;
      T.paint();
    }
    /* a new preset builds its shaders and shadows first: that is not counted. The ride begins when the pictures come evenly */ if (
      !T.run
    ) {
      F.push(raw);
      if (F.length > 14) F.shift();
      const S = [...F].sort((a, b) => a - b);
      if ((T.t > 1 && F.length > 13 && S[13] < S[7] * 2.2) || T.t > 9) {
        T.run = true;
        T.t = 0;
        T.F = [];
      }
      return;
    }
    F.push(raw * 1000);
    if (T.t < T.sec) return;
    const S = [...F].sort((a, b) => a - b),
      n = S.length,
      sum = S.reduce((a, b) => a + b, 0) || 1,
      at = q => S[Math.min(n - 1, Math.floor(n * q))];
    T.L[T.i] = { fps: (1000 * n) / sum, p99: at(0.99), p95: at(0.95), mid: at(0.5) };
    if (T.smooth(T.L[T.i])) {
      if (T.i < 3 && T.dir >= 0) {
        T.dir = 1;
        T.go(T.i + 1);
      } else T.stop();
    } else if (T.i > 0 && T.dir <= 0) {
      T.dir = -1;
      T.go(T.i - 1);
    } else T.stop();
  },
  stop(broke) {
    const T = TRIAL,
      w = T.was;
    if (!T.on) return;
    T.on = false;
    for (const k of ['gx', 'rs', 'cap'])
      if (w[k] === undefined) delete SET[k];
      else SET[k] = w[k];
    gxPreset();
    Q.scale = 1;
    setQuality(w.l, true);
    GXDO.rooms(gxVal('rooms'));
    if (gxOwn('tex')) GXDO.tex(gxVal('tex'));
    camera.fov = w.fov;
    camera.position.copy(w.p);
    camera.quaternion.copy(w.q);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    if (!GAME.on) ATTRACT.need = 1;
    MENU.el.root.classList.remove('dr_');
    PV.need = true;
    PV.key = '';
    if (broke) {
      menuSay(tr('The test drive was stopped. Nothing has been changed.'));
      return;
    }
    let best = -1;
    T.L.forEach((q, i) => {
      if (T.smooth(q)) best = i;
    });
    const slow = best < 0;
    if (slow) best = T.L.findIndex(Boolean);
    T.res = { L: T.L, best, slow, goal: T.goal(), at: Date.now() };
    menuPage(MENU.p, true);
    menuPick(mRows().findIndex(r => r.n === 'Take the suggestion'));
    menuSay(trf(slow ? 'Suggested: {a}, with a render scale of 75%.' : 'Suggested: {a}.', { a: tr(Q.names[best]) }));
  },
  paint() {
    const T = TRIAL,
      e = MENU.el.td,
      l = T.run ? T.F.length : 0,
      f = l > 5 ? (1000 * l) / T.F.reduce((a, b) => a + b, 0) : 0;
    if (e)
      e.innerHTML = `<h4>${esc(tr('Test drive'))}</h4><div class="q">${Q.names.map((n, i) => `<div class="${i === T.i ? 'o' : ''}">${esc(tr(n))}<b>${T.L[i] ? Math.round(T.L[i].fps) : i === T.i && f ? Math.round(f) : i === T.i ? '…' : '–'}</b></div>`).join('')}</div><p>${esc(tr('Pictures a second'))}  ·  ${PAD.on ? btnIcon(1) : '<kbd>Esc</kbd>'} ${esc(tr('Stop'))}</p>`;
  },
  use() {
    const R = TRIAL.res;
    if (!R) return;
    gxLevel(R.best);
    if (R.slow) setPut('rs', 0.75);
    TRIAL.res = null;
    menuPage(MENU.p, true);
    menuNav();
    menuSay(trf('{a} is set.', { a: tr(Q.names[R.best]) }));
  },
};
{
  const f = attractCam;
  attractCam = function (dt) {
    if (TRIAL.on) {
      TRIAL.cam(TRIAL.run ? sat(TRIAL.t / TRIAL.sec) : 0);
      CAM.yaw = Math.atan2(-12 - camera.position.x, -500 - camera.position.z);
      return;
    }
    /* while somebody compares two pictures the camera of the title stands still, away from its fades. The street goes on living */ if (
      MENU.on
    ) {
      const d = 13,
        u = (ATTRACT.t % d) / d;
      if (u < 0.08 || u > 0.93) ATTRACT.t += (clamp(u, 0.08, 0.93) - u) * d;
      f(0);
      return;
    }
    f(dt);
  };
}
