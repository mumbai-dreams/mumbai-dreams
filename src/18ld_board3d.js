/* ============================================================
   18ld  THE CASE BOARD AS A THING: planks, paper that curls, tape, nails, clips, red wire and its shadows, under one warm lamp. 18lc knows what hangs there and what one can do with it;
         this file only shows it, with the renderer of the game and a small scene of its own that exists while the board is open. Without a graphics card (tests) 18lc paints it flat instead
         CASEBOARD.r3 = { open(), close(), draw(dt), at(px, py) -> millimetres on the board }
   ============================================================ */
CASEBOARD.r3 = (() => {
  const C = CASEBOARD,
    I = C.parts,
    { V, W, H, shown, cx, cy, knot, face, wood, boards } = I,
    mm = 0.001,
    X = x => (x - W / 2) * mm,
    Y = y => (H / 2 - y) * mm,
    S = { sc: null, cam: null, cards: new Map(), wires: new Map(), t: 0, yaw: 0, pit: 0 };
  const can = () => typeof renderer !== 'undefined' && !!renderer && !window.NANO && typeof THREE !== 'undefined';
  const canvas = (w, h, f) => {
      const c = document.createElement('canvas');
      c.width = Math.ceil(w);
      c.height = Math.ceil(h);
      f(c.getContext('2d'), c.width, c.height);
      return c;
    },
    tex = (c, srgb = true) => {
      const t = new THREE.CanvasTexture(c);
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      return t;
    };
  const std3 = o => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.86, metalness: 0 }, o)),
    mesh = (g, m, o = {}) => {
      const q = new THREE.Mesh(g, m);
      q.castShadow = o.cast !== false;
      q.receiveShadow = true;
      return q;
    };
  const kill = o =>
    o &&
    o.traverse(q => {
      if (q.geometry && !q.geometry.keep) q.geometry.dispose();
      const L = Array.isArray(q.material) ? q.material : q.material ? [q.material] : [];
      for (const m of L)
        if (!m.keep) {
          for (const k of ['map', 'bumpMap']) if (m[k] && !m[k].keep) m[k].dispose();
          m.dispose();
        }
    });
  /* ---------- what is there once: materials, nails, clips, pegs, a stand ---------- */
  let M = null,
    G = null;
  const keep = o => {
    for (const k in o) o[k].keep = true;
    return o;
  };
  function once() {
    if (M) return;
    M = keep({
      iron: std3({ color: 0x77736a, roughness: 0.42, metalness: 0.55 }),
      black: std3({ color: 0x17181a, roughness: 0.34, metalness: 0.3 }),
      wire: std3({ color: 0xb9b8b0, roughness: 0.3, metalness: 0.7 }),
      peg: std3({ color: 0xb98a52, roughness: 0.8 }),
      red: std3({ color: 0xa81d14, roughness: 0.36 }),
      dead: std3({ color: 0x5f2a20, roughness: 0.6 }),
      copper: std3({ color: 0xd98a4a, roughness: 0.28, metalness: 0.6, emissive: 0x4a1f08, emissiveIntensity: 0.5 }),
      paint: std3({ color: 0xa92a18, roughness: 0.38, metalness: 0.15 }),
      string: std3({ color: 0xd8cda8, roughness: 0.95 }),
      dark: std3({ color: 0x0b0f0f, roughness: 1 }),
      focus: new THREE.MeshBasicMaterial({ color: 0xffd689, transparent: true, opacity: 0, toneMapped: false }),
    });
    const sh = new THREE.Shape();
    [
      [-10, 0],
      [10, 0],
      [10, 6],
      [4, 6],
      [5, 20],
      [9, 28],
      [18, 54],
      [11, 54],
      [4, 36],
      [-4, 36],
      [-11, 54],
      [-18, 54],
      [-9, 28],
      [-5, 20],
      [-4, 6],
      [-10, 6],
    ].forEach(([x, y], i) => (i ? sh.lineTo(x * 0.62 * mm, -y * 0.62 * mm) : sh.moveTo(x * 0.62 * mm, -y * 0.62 * mm)));
    G = keep({
      nail: new THREE.SphereGeometry(0.0056, 16, 8, 0, 6.2832, 0, 1.5708),
      stand: new THREE.ExtrudeGeometry(sh, {
        depth: 0.0035,
        bevelEnabled: true,
        bevelThickness: 0.0008,
        bevelSize: 0.0007,
        bevelSegments: 2,
        steps: 1,
      }),
      curl: new THREE.TorusGeometry(0.0072, 0.0011, 6, 20, 5.3),
      clip: (() => {
        const s = new THREE.Shape();
        s.moveTo(-0.021, -0.013);
        s.lineTo(0.021, -0.013);
        s.lineTo(0.017, 0.009);
        s.lineTo(-0.017, 0.009);
        s.closePath();
        return new THREE.ExtrudeGeometry(s, {
          depth: 0.009,
          bevelEnabled: true,
          bevelThickness: 0.001,
          bevelSize: 0.001,
          bevelSegments: 2,
          steps: 1,
        });
      })(),
      loop: new THREE.TorusGeometry(0.0085, 0.0011, 6, 18),
      pegS: new THREE.BoxGeometry(0.0062, 0.046, 0.009),
      spring: new THREE.TorusGeometry(0.0068, 0.001, 6, 14),
      quad: new THREE.PlaneGeometry(1, 1),
    });
    G.nail.rotateX(1.5708);
    /* cloth tape with torn ends; three colours of it lie in every workshop */ M.tape = {};
    for (const c of ['#191817', '#a92318', '#c99a14']) {
      const m = (M.tape[c] = std3({
        map: tex(
          canvas(160, 48, (g, w, h) => {
            const R = RNG(c.length * 7 + c.charCodeAt(2));
            g.fillStyle = c;
            g.beginPath();
            g.moveTo(3, 0);
            for (let i = 0; i <= 12; i++) g.lineTo(R() * 6, (i / 12) * h);
            g.lineTo(w - 3, h);
            for (let i = 12; i >= 0; i--) g.lineTo(w - R() * 6, (i / 12) * h);
            g.closePath();
            g.fill();
            g.globalCompositeOperation = 'source-atop';
            for (let y = 0; y < h; y += 2) {
              g.fillStyle = y % 4 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.12)';
              g.fillRect(0, y, w, 1);
            }
            for (let x = 0; x < w; x += 3) {
              g.fillStyle = 'rgba(0,0,0,.05)';
              g.fillRect(x, 0, 1, h);
            }
            for (let i = 0; i < 5; i++) {
              g.fillStyle = 'rgba(255,255,255,.08)';
              g.fillRect(R() * w, 0, 1 + R() * 3, h);
            }
          }),
        ),
        alphaTest: 0.4,
        roughness: 0.62,
      }));
      m.keep = m.map.keep = true;
    }
    M.chalk = std3({
      map: tex(
        canvas(96, 150, g => {
          g.scale(2.1, 2.1);
          g.translate(23, 4);
          g.strokeStyle = 'rgba(240,236,220,.85)';
          g.lineWidth = 2.4;
          g.setLineDash([5, 4]);
          g.lineJoin = 'round';
          g.beginPath();
          [
            [-10, 0],
            [10, 0],
            [10, 6],
            [4, 6],
            [5, 20],
            [9, 28],
            [18, 54],
            [11, 54],
            [4, 36],
            [-4, 36],
            [-11, 54],
            [-18, 54],
            [-9, 28],
            [-5, 20],
            [-4, 6],
            [-10, 6],
            [-10, 0],
          ].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
          g.stroke();
        }),
      ),
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    M.chalk.keep = M.chalk.map.keep = true;
    M.tick = std3({
      map: tex(
        canvas(120, 110, g => {
          g.lineCap = 'round';
          g.lineJoin = 'round';
          const R = RNG(3);
          for (let i = 0; i < 9; i++) {
            g.strokeStyle = `rgba(255,${(206 + R() * 30) | 0},${(70 + R() * 40) | 0},.34)`;
            g.lineWidth = 5 + R() * 8;
            g.beginPath();
            g.moveTo(14 + R() * 4, 56 + R() * 4);
            g.lineTo(42 + R() * 4, 90 + R() * 3);
            g.lineTo(104 + R() * 4, 14 + R() * 4);
            g.stroke();
          }
        }),
      ),
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      emissive: 0x6a4a08,
      emissiveIntensity: 0.4,
    });
    M.tick.keep = M.tick.map.keep = true;
  }
  /* ---------- wall, planks, frame, lamp ---------- */
  function room(B) {
    const w = tex(
        canvas(1024, 768, (g, w, h) => {
          const R = RNG(77);
          g.fillStyle = '#6f6350';
          g.fillRect(0, 0, w, h);
          for (let i = 0; i < 900; i++) {
            const a = R() * w,
              b = R() * h,
              r = 6 + R() * 60,
              q = g.createRadialGradient(a, b, 0, a, b, r),
              c = R() < 0.5 ? '40,30,18' : '170,156,126';
            q.addColorStop(0, `rgba(${c},.07)`);
            q.addColorStop(1, `rgba(${c},0)`);
            g.fillStyle = q;
            g.fillRect(a - r, b - r, r * 2, r * 2);
          }
          for (let i = 0; i < 1600; i++) {
            g.fillStyle = R() < 0.5 ? 'rgba(20,14,8,.10)' : 'rgba(255,244,214,.07)';
            g.fillRect(R() * w, R() * h, 1 + R() * 2, 1 + R() * 2);
          }
          g.strokeStyle = 'rgba(30,20,10,.5)';
          g.lineWidth = 1.4;
          for (let k = 0; k < 4; k++) {
            let x = R() * w,
              y = R() * h * 0.4;
            g.beginPath();
            g.moveTo(x, y);
            for (let i = 0; i < 14; i++) {
              x += (R() - 0.5) * 26;
              y += R() * 34;
              g.lineTo(x, y);
            }
            g.stroke();
          }
        }),
      ),
      wall = mesh(new THREE.PlaneGeometry(5.6 + (B - 1) * 1.7, 3.6), std3({ map: w, bumpMap: w, bumpScale: 1.2, roughness: 0.95 }), {
        cast: false,
      });
    wall.position.set((B - 1) * 0.85, 0, -0.03);
    S.sc.add(wall);
    const T = tex(
        canvas(1024, 128, (g, w, h) => {
          const R = RNG(21);
          g.fillStyle = '#4d3420';
          g.fillRect(0, 0, w, h);
          for (let i = 0; i < 420; i++) {
            g.fillStyle = R() < 0.5 ? 'rgba(20,10,4,.16)' : 'rgba(150,104,62,.13)';
            g.fillRect(R() * w, R() * h, 60 + R() * 320, 0.8 + R() * 2.2);
          }
          for (let i = 0; i < 9; i++) {
            const x = R() * w,
              y = R() * h;
            g.strokeStyle = 'rgba(18,8,2,.35)';
            for (let k = 1; k < 5; k++) {
              g.beginPath();
              g.ellipse(x, y, k * 7, k * 2.6, 0, 0, 6.29);
              g.stroke();
            }
          }
        }),
      ),
      wd = std3({ map: T, bumpMap: T, bumpScale: 1, roughness: 0.52 });
    for (let b = 1; b <= B; b++) {
      const ox = (b - 1) * W * mm,
        k = Math.min(1.5, (renderer.capabilities.maxTextureSize || 4096) / W),
        t = tex(
          canvas(W * k, H * k, g => {
            g.scale(k, k);
            wood(g, b);
          }),
        ),
        m = std3({ map: t, bumpMap: t, bumpScale: 1.1, roughness: 0.6 }),
        back = mesh(new THREE.PlaneGeometry(W * mm, H * mm), M.dark, { cast: false });
      back.position.set(ox, 0, -0.022);
      S.sc.add(back);
      const R = RNG(b * 11);
      for (let i = 0; i < 3; i++) {
        const g = new THREE.BoxGeometry(W * mm - 0.002, (H * mm) / 3 - 0.0022, 0.018),
          u = g.attributes.uv;
        for (let q = 0; q < 24; q++) {
          const side = q >> 2;
          if (side === 4) u.setXY(q, u.getX(q), 1 - (i + 1 - u.getY(q)) / 3);
          else u.setXY(q, 0.01, 1 - (i + 0.5) / 3);
        }
        const p = mesh(g, m);
        p.position.set(ox, (H * mm) / 2 - ((H * mm) / 3) * (i + 0.5), -0.0095 + (R() - 0.5) * 0.0016);
        p.rotation.z = (R() - 0.5) * 0.0012;
        S.sc.add(p);
      }
      const w2 = (W * mm) / 2 + 0.028,
        h2 = (H * mm) / 2 + 0.028;
      for (const [x, y, a, l] of [
        [0, h2, 0, 2 * w2 + 0.056],
        [0, -h2, 0, 2 * w2 + 0.056],
        [-w2, 0, 1, 2 * h2 - 0.056],
        [w2, 0, 1, 2 * h2 - 0.056],
      ]) {
        const p = mesh(new THREE.BoxGeometry(l, 0.056, 0.046), wd);
        p.position.set(ox + x, y, 0.0);
        p.rotation.z = a * 1.5708;
        S.sc.add(p);
      }
      for (const [x, y] of [
        [-w2, h2],
        [w2, h2],
        [-w2, -h2],
        [w2, -h2],
      ]) {
        const n = mesh(G.nail, M.iron);
        n.position.set(ox + x, y, 0.023);
        S.sc.add(n);
      }
    }
    S.key = new THREE.SpotLight(0xffdfae, 17, 7, 0.66, 0.95, 1.7);
    S.key.position.set(-0.85, 1.35, 1.75);
    S.key.target.position.set(0.05, -0.05, 0);
    S.key.castShadow = true;
    S.key.shadow.mapSize.set(2048, 2048);
    S.key.shadow.camera.near = 0.6;
    S.key.shadow.camera.far = 4.5;
    S.key.shadow.bias = -0.00035;
    S.key.shadow.normalBias = 0.0012;
    S.key.shadow.radius = 3;
    S.sc.add(S.key, S.key.target);
    S.sc.add(new THREE.HemisphereLight(0xa9bccb, 0x5a4430, 1.15));
    const f = new THREE.PointLight(0xa9c4d8, 0.9, 5, 1.6);
    f.position.set(1.5 + (B - 1) * 1.7, -0.4, 1.5);
    S.sc.add(f);
    /* the second lamp is his own look: a little more light wherever he reads */ S.spot = new THREE.SpotLight(
      0xfff0d2,
      0,
      3.4,
      0.17,
      0.9,
      1.6,
    );
    S.sc.add(S.spot, S.spot.target);
  }
  /* ---------- a paper: hangs by its upper edge, the rest does what paper does ---------- */
  const bent = (w, h, seed, k = 1) => {
    const g = new THREE.PlaneGeometry(w * mm, h * mm, 12, 14),
      p = g.attributes.position,
      R = RNG(seed),
      a = (0.003 + R() * 0.006) * k,
      s = (R() - 0.5) * 1.4,
      e = (0.0015 + R() * 0.004) * k,
      c = R() < 0.5 ? -1 : 1;
    for (let i = 0; i < p.count; i++) {
      const u = (p.getX(i) / (w * mm)) * 2,
        t = 0.5 - p.getY(i) / (h * mm);
      p.setZ(
        i,
        0.001 +
          a * t * t * (1 + s * u * 0.5) +
          e * Math.pow(Math.abs(u), 3) * t +
          (c * u > 0.7 && t > 0.8 ? (c * u - 0.7) * (t - 0.8) * 0.16 * k : 0),
      );
    }
    g.computeVertexNormals();
    return g;
  };
  const matOf = (c, k) => {
    const o = c.bare ? { alphaTest: 0.45 } : {};
    return std3(Object.assign({ map: tex(face(c, k)), roughness: /still|baba/.test(c.id) ? 0.34 : 0.88, side: THREE.DoubleSide }, o));
  };
  function addCard(c, i) {
    const [w, h] = c.s,
      g = new THREE.Group(),
      seed = c.id.length * 131 + c.id.charCodeAt(0) + i,
      m = mesh(bent(w, h, seed, c.fix === 'tape' ? 0.7 : 1), matOf(c, I.RES)),
      o = { c, g, m, k: I.RES, key: I.keyOf(c), z: 0.0012 + i * 0.00085 };
    g.add(m);
    const R = RNG(seed);
    if (c.fix === 'nail') {
      const n = mesh(G.nail, M.iron);
      n.position.set(0, (h / 2 - 9) * mm, 0.0022);
      g.add(n);
    } else if (c.fix === 'clip') {
      const b = mesh(G.clip, M.black);
      b.position.set(0, (h / 2 - 1) * mm, 0.0012);
      g.add(b);
      const l = mesh(G.loop, M.wire);
      l.scale.set(1, 1.5, 1);
      l.position.set(0, (h / 2 + 17) * mm, 0.006);
      g.add(l);
      const n = mesh(G.nail, M.iron);
      n.position.set(0, (h / 2 + 26) * mm, 0.001);
      g.add(n);
    } else if (c.fix === 'peg') {
      for (const s of [-1, 1]) {
        const b = mesh(G.pegS, M.peg);
        b.position.set(s * 0.0034, (h / 2 + 1) * mm, 0.0072);
        b.rotation.z = -s * 0.03;
        g.add(b);
      }
      const s = mesh(G.spring, M.wire);
      s.position.set(0, (h / 2 - 1) * mm, 0.0118);
      g.add(s);
    } else {
      const t = M.tape[c.tape || ['#191817', '#a92318', '#c99a14'][(R() * 3) | 0]] || M.tape['#191817'];
      for (const s of [-1, 1]) {
        const b = mesh(G.quad, t);
        b.scale.set(0.048, 0.0145, 1);
        b.position.set(s * w * 0.44 * mm, (h / 2 - 5) * mm, 0.0046);
        b.rotation.set(0.05, s * 0.1, s * (-0.72 + R() * 0.16));
        g.add(b);
      }
    }
    if (I.lead(c)) {
      const n = Math.min(2, CANON.sources(c.ev).length);
      [w / 2 - 40, w / 2 - 14].forEach((x, q) => {
        const s = q < n ? mesh(G.stand, M.paint) : mesh(G.quad, M.chalk, { cast: false });
        if (q < n) s.position.set(x * mm, (-h / 2 - 3) * mm, -o.z + 0.0006);
        else {
          s.scale.set(0.0283, 0.0442, 1);
          s.position.set(x * mm, (-h / 2 - 21) * mm, -o.z + 0.001);
        }
        g.add(s);
      });
      o.n = n;
    }
    const f = (o.f = mesh(G.quad, M.focus.clone(), { cast: false }));
    f.material.keep = false;
    f.receiveShadow = false;
    f.scale.set((w + 7) * mm, (h + 7) * mm, 1);
    f.position.z = -0.0003;
    g.add(f);
    const t = (o.t = mesh(G.quad, M.tick, { cast: false }));
    t.scale.set(0.034, 0.031, 1);
    t.position.set((w / 2 - 3) * mm, (h / 2 + 4) * mm, 0.012);
    g.add(t);
    g.position.set(X(cx(c)), Y(cy(c)), o.z);
    g.rotation.z = -(c.r || 0) / 57.3;
    S.sc.add(g);
    S.cards.set(c.id, o);
    return o;
  }
  /* ---------- red wire. It hangs through and comes forward a little; copper shows where it goes round the nail ---------- */
  function line(a, b, sag, t = 1, o = {}) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      q = [(a[0] + b[0]) / 2 + (o.side || 0), (a[1] + b[1]) / 2 + sag * Math.min(1, l / 420)],
      P = [],
      n = 24,
      e = Math.max(2, Math.round(n * t));
    for (let i = 0; i <= e; i++) {
      const u = (i / e) * t,
        v = 1 - u;
      P.push(
        new THREE.Vector3(
          X(v * v * a[0] + 2 * u * v * q[0] + u * u * b[0]),
          Y(v * v * a[1] + 2 * u * v * q[1] + u * u * b[1]),
          0.0125 + (0.012 + 0.01 * Math.min(1, l / 700)) * Math.sin(3.1416 * u) + (o.free ? 0.02 * u : 0),
        ),
      );
    }
    return P;
  }
  function wireMesh(P, o = {}) {
    const g = new THREE.Group(),
      t = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), Math.max(6, P.length * 2), 0.0019, 7, false), o.dead ? M.dead : M.red);
    g.add(t);
    const c = (p, r) => {
      const k = mesh(G.curl, M.copper);
      k.position.set(p.x, p.y, 0.0082);
      k.rotation.z = r;
      g.add(k);
      /* it is wound round a nail, also where the paper hangs by tape */ const n = mesh(G.nail, M.iron);
      n.position.set(p.x, p.y, 0.0072);
      n.scale.setScalar(0.72);
      g.add(n);
    };
    c(P[0], 0.4);
    if (!o.free && !o.part) c(P[P.length - 1], 2.4);
    return g;
  }
  /* what he understood, on an old spare part label that hangs from the wire */
  function label(w) {
    const { write, INK, F, tx, dev } = I,
      t = tx(w.note || w.say),
      f = dev() ? 18.5 : 19.5,
      mw = w.lw || 196,
      k = 3,
      m = document.createElement('canvas').getContext('2d');
    m.font = F.hand(f);
    let rows = 1,
      cur = '';
    for (const x of t.split(' ')) {
      if (cur && m.measureText(cur + ' ' + x).width > mw - 26) {
        rows++;
        cur = x;
      } else cur = cur ? cur + ' ' + x : x;
    }
    const h = 30 + rows * 22;
    const c = canvas(mw * k, h * k, g => {
      g.scale(k, k);
      g.fillStyle = '#e8cf86';
      g.beginPath();
      g.moveTo(14, 0);
      g.lineTo(mw - 14, 0);
      g.lineTo(mw, 12);
      g.lineTo(mw, h);
      g.lineTo(0, h);
      g.lineTo(0, 12);
      g.closePath();
      g.fill();
      g.globalCompositeOperation = 'source-atop';
      const R = RNG(w.id.length * 5);
      for (let i = 0; i < 260; i++) {
        g.fillStyle = R() < 0.5 ? 'rgba(90,56,14,.07)' : 'rgba(255,250,220,.10)';
        g.fillRect(R() * mw, R() * h, 1 + R() * 3, 0.5 + R());
      }
      g.strokeStyle = '#a5562a';
      g.lineWidth = 2.8;
      g.beginPath();
      g.arc(mw / 2, 11, 4.6, 0, 6.29);
      g.stroke();
      g.globalCompositeOperation = 'destination-out';
      g.beginPath();
      g.arc(mw / 2, 11, 3, 0, 6.29);
      g.fill();
      g.globalCompositeOperation = 'source-over';
      write(g, t, 14, 35, mw - 26, 22, F.hand(f), INK.arjun, { seed: w.id.length });
    });
    const o = mesh(bent(mw, h, w.id.length * 17, 0.8), std3({ map: tex(c), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.9 })),
      g = new THREE.Group();
    o.position.y = (-h / 2) * mm;
    g.add(o);
    const lx = w.lab ? w.lab[0] + ((w.act || 1) - 1) * W : 0,
      ly = w.lab ? w.lab[1] : 0;
    g.position.set(X(lx), Y(ly), 0.0155);
    g.rotation.z = -(w.r ?? -2) / 57.3;
    return g;
  }
  const twine = (P, w) => {
    const x = X(w.lab ? w.lab[0] + ((w.act || 1) - 1) * W : 0),
      y = Y((w.lab ? w.lab[1] : 0) + 11);
    let q = P[0],
      b = 9;
    for (const p of P) {
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < b) {
        b = d;
        q = p;
      }
    }
    const e = new THREE.Vector3(x, y, 0.0185);
    return mesh(
      new THREE.TubeGeometry(
        new THREE.QuadraticBezierCurve3(q, new THREE.Vector3((q.x + x) / 2, Math.min(q.y, y) - 0.008, 0.024), e),
        12,
        0.0007,
        5,
        false,
      ),
      M.string,
    );
  };
  const byId = id => C.cards.find(c => c.id === id),
    tied = w => I.tied(w);
  /* ---------- everything that has come, gone or changed since the last picture ---------- */
  function sync() {
    const L = C.cards.filter(shown);
    for (const [id, o] of S.cards)
      if (!L.includes(o.c) || o.key !== I.keyOf(o.c) || (o.n !== undefined && o.n !== Math.min(2, CANON.sources(o.c.ev).length))) {
        S.sc.remove(o.g);
        kill(o.g);
        S.cards.delete(id);
      }
    L.forEach((c, i) => {
      if (!S.cards.has(c.id)) addCard(c, i);
    });
    for (const w of C.wires) {
      const a = byId(w.a),
        b = byId(w.b),
        on = a && b && shown(a) && shown(b) && !(w.say && !tied(w)) && !(V.lay && V.lay.w === w),
        o = S.wires.get(w.id),
        key = I.li() + '';
      if (o && (!on || o.key !== key)) {
        S.sc.remove(o.g);
        kill(o.g);
        S.wires.delete(w.id);
      }
      if (on && !S.wires.has(w.id)) {
        const P = line(knot(a), knot(b), w.sag ?? 46, 1, w),
          g = wireMesh(P);
        if (w.say) {
          g.add(label(w));
          g.add(twine(P, w));
        }
        S.sc.add(g);
        S.wires.set(w.id, { g, key });
      }
    }
  }
  /* wires that move: one in his hand, one that is being laid, one that falls */
  function live() {
    if (S.lv) {
      S.sc.remove(S.lv);
      kill(S.lv);
      S.lv = null;
    }
    const g = new THREE.Group();
    let n = 0;
    if (V.lay) {
      const l = V.lay,
        t = Math.min(1, l.t / 0.55);
      g.add(wireMesh(line(l.a, l.b, l.w.sag ?? 46, Math.max(0.08, t), l.w), { part: t < 1 }));
      n++;
    }
    if (V.from) {
      g.add(wireMesh(line(knot(V.from), V.end || knot(V.from), 70, 1, { free: 1 }), { free: 1 }));
      n++;
    }
    if (V.fall) {
      const f = V.fall,
        y = 900 * f.t * f.t;
      g.add(wireMesh(line([f.a[0], f.a[1] + y * 0.7], [f.b[0], f.b[1] + y], 80, 1, { free: 1 }), { free: 1, dead: 1 }));
      n++;
    }
    /* bare copper where a wire is still missing */ const L = new Set();
    if (!V.from)
      for (const w of C.loose()) {
        L.add(w.a);
        L.add(w.b);
      }
    for (const id of L) {
      const c = byId(id),
        k = knot(c),
        x = X(k[0]),
        y = Y(k[1]),
        s = I.calm() ? 0 : Math.sin(S.t * 2.2 + id.length) * 0.002;
      g.add(
        mesh(
          new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3([
              new THREE.Vector3(x, y, 0.013),
              new THREE.Vector3(x + 0.012, y + 0.009, 0.0165),
              new THREE.Vector3(x + 0.022, y - 0.003, 0.02),
              new THREE.Vector3(x + 0.032, y + 0.005 + s, 0.023),
            ]),
            12,
            0.0019,
            7,
            false,
          ),
          M.red,
        ),
      );
      for (const d of [-1, 0, 1])
        g.add(
          mesh(
            new THREE.TubeGeometry(
              new THREE.LineCurve3(
                new THREE.Vector3(x + 0.032, y + 0.005 + s, 0.023),
                new THREE.Vector3(x + 0.043, y + 0.008 + s + d * 0.0032, 0.0245 + d * 0.001),
              ),
              1,
              0.0006,
              4,
              false,
            ),
            M.copper,
          ),
        );
      const q = mesh(G.curl, M.copper);
      q.position.set(x, y, 0.0062);
      g.add(q);
      n++;
    }
    if (n) {
      S.lv = g;
      S.sc.add(g);
    }
  }
  function look(dt) {
    const c = S.cam,
      calm = I.calm(),
      z = Math.max(0.02, V.z),
      D = V.h / (2000 * z * Math.tan(c.fov / 2 / 57.2958));
    c.aspect = V.w / V.h;
    c.setViewOffset(V.w, V.h, V.w / 2 - I.ox(), V.h / 2 - I.oy(), V.w, V.h);
    const mx = V.mouse && V.px !== undefined ? V.px / V.w - 0.5 : V.sel ? (((cx(V.sel) / W) % 1) - 0.5) * 0.8 : 0,
      my = V.mouse && V.py !== undefined ? V.py / V.h - 0.5 : V.sel ? (cy(V.sel) / H - 0.5) * 0.6 : 0,
      e = 1 - Math.exp(-3.2 * dt);
    let ay = calm ? 0 : -mx * 0.13,
      ap = calm ? 0 : my * 0.085,
      far = 1;
    const u = calm ? 1 : 1 - Math.pow(1 - Math.min(1, S.t / 1.15), 3);
    ay += (1 - u) * 0.52;
    ap += (1 - u) * -0.1;
    far = 1 + (1 - u) * 0.38;
    const was = S.yaw + S.pit;
    S.yaw += (ay - S.yaw) * (S.t < 1.2 ? 1 : e);
    S.pit += (ap - S.pit) * (S.t < 1.2 ? 1 : e);
    S.move = Math.abs(was - S.yaw - S.pit) > 1e-5 || S.t < 1.2;
    const x = X(V.x),
      y = Y(V.y),
      d = D * far;
    c.position.set(x + d * Math.sin(S.yaw) * Math.cos(S.pit), y + d * Math.sin(S.pit), d * Math.cos(S.yaw) * Math.cos(S.pit));
    c.up.set(0, 1, 0);
    c.lookAt(x, y, 0);
    c.near = Math.max(0.04, d * 0.2);
    c.far = d + 3;
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
  }
  function pose() {
    for (const [id, o] of S.cards) {
      const c = o.c,
        u = V.lift.get(id) || 0,
        s = 1 + u * 0.045;
      o.g.position.z = o.z + u * 0.03;
      o.g.scale.set(s, s, 1);
      o.g.rotation.z = (-(c.r || 0) / 57.3) * (1 - u * 0.8);
      o.g.rotation.x = -u * 0.035;
      o.f.visible = u > 0.02;
      o.f.material.opacity = Math.min(1, u * 1.1);
      o.t.visible = !C.read.has(id);
      /* the one he reads is painted again, finer */ const k =
        u > 0.5 && V.z * V.dpr > I.RES * 1.1 ? Math.max(2.8, Math.min(5, Math.ceil(V.tz * V.dpr * 1.05))) : I.RES;
      if (k !== o.k) {
        o.k = k;
        const m = o.m.material;
        if (m.map) m.map.dispose();
        m.map = tex(face(c, k));
        m.needsUpdate = true;
      }
    }
    const c = V.sel,
      s = S.spot;
    if (s) {
      s.intensity = c ? 5.5 : 0;
      if (c) {
        const x = X(cx(c)),
          y = Y(cy(c));
        s.target.position.set(x, y, 0);
        s.position.set(x - 0.25, y + 0.35, 1.35);
        s.angle = Math.min(0.42, (Math.max(c.s[0], c.s[1]) * mm * 0.72) / 1.35);
      }
    }
  }
  /* thin wires and small letters want smooth edges: drawn four times finer, then laid onto the screen. (three.js finishes the colours only for the screen or for a target that calls itself an XR one) */
  function target() {
    const v = renderer.getDrawingBufferSize(new THREE.Vector2()),
      w = Math.max(1, v.x | 0),
      h = Math.max(1, v.y | 0);
    if (S.rt && S.rt.width === w && S.rt.height === h) return S.rt;
    if (S.rt) S.rt.dispose();
    const t = (S.rt = new THREE.WebGLRenderTarget(w, h, { samples: 4, generateMipmaps: false }));
    t.texture.colorSpace = THREE.SRGBColorSpace;
    t.isXRRenderTarget = true;
    return t;
  }
  function paste(r, t) {
    if (!S.q) {
      S.qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      S.qm = new THREE.ShaderMaterial({
        uniforms: { t: { value: null } },
        vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',
        fragmentShader: 'varying vec2 v; uniform sampler2D t; void main(){ gl_FragColor=vec4(texture2D(t,v).rgb,1.); }',
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
      });
      S.q = new THREE.Scene();
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), S.qm);
      m.frustumCulled = false;
      S.q.add(m);
    }
    S.qm.uniforms.t.value = t.texture;
    r.setRenderTarget(null);
    r.render(S.q, S.qc);
  }
  return {
    S,
    can,
    open() {
      if (!can()) return false;
      try {
        once();
        S.sc = new THREE.Scene();
        S.sc.background = new THREE.Color(0x0d0a07);
        S.cam = new THREE.PerspectiveCamera(25, 1, 0.05, 12);
        S.t = 0;
        S.yaw = 0.5;
        S.pit = 0;
        S.B = boards();
        room(S.B);
        return true;
      } catch (e) {
        console.warn('case board', e.message);
        this.close();
        return false;
      }
    },
    close() {
      if (S.sc) kill(S.sc);
      S.sc = S.cam = S.lv = null;
      S.cards.clear();
      S.wires.clear();
      if (S.rt) {
        S.rt.dispose();
        S.rt = null;
      }
      if (S.q) {
        kill(S.q);
        S.q = null;
      }
    },
    draw(dt) {
      if (!S.sc) return;
      S.t += dt;
      if (S.B !== boards()) {
        const t = S.t;
        this.close();
        this.open();
        S.t = t;
      }
      sync();
      live();
      pose();
      look(dt);
      const r = renderer,
        a = r.toneMappingExposure,
        b = r.getRenderTarget(),
        s = r.shadowMap,
        e = s.enabled,
        u = s.autoUpdate,
        n = s.needsUpdate,
        c = r.autoClear;
      r.toneMappingExposure = 1;
      s.enabled = true;
      s.autoUpdate = true;
      s.needsUpdate = true;
      r.autoClear = true;
      r.setScissorTest(false);
      try {
        const t = target();
        r.setRenderTarget(t);
        r.render(S.sc, S.cam);
        s.needsUpdate = s.autoUpdate = false;
        paste(r, t);
      } finally {
        r.toneMappingExposure = a;
        s.enabled = e;
        s.autoUpdate = u;
        s.needsUpdate = n || u;
        r.autoClear = c;
        r.setRenderTarget(b);
      }
    },
    get moving() {
      return !!S.move;
    },
    at(px, py) {
      const c = S.cam;
      if (!c) return null;
      const p = new THREE.Vector3((px / V.w) * 2 - 1, 1 - (py / V.h) * 2, 0.5).unproject(c).sub(c.position),
        t = -c.position.z / (p.z || -1e-6);
      return [(c.position.x + p.x * t) / mm + W / 2, H / 2 - (c.position.y + p.y * t) / mm];
    },
  };
})();
