/* ============================================================
   19j  WHAT THE POLICE BRING ALONG: climbing out of jeeps and back in, nets, roadblocks, spike strips and burst tyres,
        a helicopter with a searchlight, nakabandi, police posts where fines are paid.
        On quiet days a jeep stops somebody who drives too fast, and an ambulance comes when a person lies in the road.
        roadblockAt(x, z, { gap: 1, spikes: 1, jeeps: 1, men: 2 }) puts one across the street there and returns { gone() }
        burstTyre(v, 0..3) · mendTyres(v)
   ============================================================ */
const { LAWGEAR, roadblockAt, burstTyre, mendTyres } = (() => {
  const G = LAW,
    D = { nets: [], rb: [], free: [], spikes: [], heli: null, heT: 0, rbT: 0, nkT: 0, booths: [], sos: null, stop: null, evT: 60, m: {} };

  /* ---------- out of a jeep and back in. The MOVES file does it better: his doors are used as soon as they are there ---------- */
  const TOUT = 1.45;
  G.doorOf = (v, s) => toWorld(v, s * (v.S.hw + 0.55), (v.S.drv ? v.S.drv[2] : 0) - 0.05);
  /* the leaf of the door, where the model has one: number 12 on the left, 13 on the right */
  function leaf(v, s, a) {
    if (typeof doorSet === 'function') return void doorSet(v, s, a);
    const h = v.S.hinge && v.S.hinge[s > 0 ? 12 : 13];
    if (!h || typeof dmOf !== 'function' || typeof dmWrite !== 'function') return;
    const m = dmOf(v),
      k = s > 0 ? 4 : 5;
    m.piv[k] = h;
    m.ang[k] = m.want[k] = -s * a;
    m.vel[k] = 0;
    dmWrite(v);
  }
  const inside = (p, v) => {
    p.gone = true;
    p.keep = false;
    p.step = null;
    v.aboard = (v.aboard || 0) + 1;
    SND.door();
  };
  const seatFor = (v, s, seat) => (v.S.two || v.type === 'bus' ? 'drv' : seat || (s < 0 ? 'drv' : 'fl'));
  G.getOut = (p, v, s, seat) => {
    const q = G.doorOf(v, s);
    if (v.type === 'bus') s = p.sd = 1;
    else if (distSolid(q[0], q[1], 0.3)) s = p.sd = -s;
    if (typeof npcGet === 'function') {
      npcGet(p, v, seatFor(v, s, seat), s, -1, { rate: 1.2, stopAt: 0.22 });
      return;
    }
    p.step = { v, s, d: 1, t: s < 0 ? 0 : -0.25 };
    p.y = v.y0;
    stepping(p, 0);
    SND.door();
  };
  G.getIn = (p, v, s) => {
    if (typeof npcGet === 'function') {
      p.duty = 'in';
      npcGet(p, v, seatFor(v, s), v.type === 'bus' ? 1 : s, 1, {
        rate: 1.3,
        done: (q, ok) => {
          if (ok) inside(p, v);
          else p.duty = 'chase';
        },
      });
      return;
    }
    p.step = { v, s, d: -1, t: TOUT };
  };
  /* sitting, the outer leg out, the other one after it, up and clear of the door. Backwards for getting in */
  function stepping(p, dt) {
    const S = p.step,
      v = S.v;
    if (!v || v.gone || !VEHS.includes(v) || v === PL.on || hyp(v.vx || 0, v.vz || 0) > 3) {
      p.step = null;
      p.st = 'idle';
      return;
    }
    S.t += dt * S.d;
    if (S.t >= TOUT && S.d > 0) {
      p.step = null;
      leaf(v, S.s, 0);
      SND.door();
      p.st = 'idle';
      return;
    }
    if (S.t <= 0 && S.d < 0) {
      leaf(v, S.s, 0);
      inside(p, v);
      return;
    }
    const k = sat(S.t / TOUT),
      dr = v.S.drv,
      u = lerp(Math.abs(dr[0]) || 0.3, v.S.hw + 0.22, smooth(0.3, 0.72, k)) + 0.33 * smooth(0.76, 1, k),
      w = toWorld(v, S.s * u, dr[2] - 0.05 * smooth(0.3, 0.7, k));
    p.x = w[0];
    p.z = w[1];
    p.y = v.y0;
    p.yaw = v.yaw + ((S.s * PI) / 2) * smooth(0.08, 0.48, k);
    p.sp = 0;
    p.st = 'stepout';
    p.onWalk = false;
    leaf(v, S.s, 1.05 * smooth(0, 0.15, k) * (1 - smooth(0.9, 1, k)));
  }
  G.stepping = stepping;

  /* ---------- poses the motion library has no clip for ---------- */
  {
    if (typeof ONCPU !== 'undefined' && ONCPU.add) for (const s of ['hold', 'netup', 'handsup', 'stepout', 'kneel', 'point']) ONCPU.add(s);
    const pr = procPre;
    procPre = function (c) {
      pr(c);
      switch (c.st) {
        case 'stepout': {
          const S = c.step;
          if (!S) break;
          const k = sat(S.t / TOUT),
            h = S.v.S.drv[1] + 0.06;
          c.dip = lerp(h - 0.93, 0, smooth(0.62, 0.92, k)) - 0.1 * Math.sin(PI * smooth(0.4, 0.85, k));
          bendF(0.1 + 0.52 * Math.sin(PI * smooth(0.18, 0.8, k)));
          break;
        }
        case 'netup': {
          const k = sat(c.at / 0.8),
            r = smooth(0.82, 0.95, c.at);
          c.dip = -0.05;
          twist(-0.75 * k + 1.1 * r);
          bendF(-0.1 * k + 0.3 * r);
          break;
        }
        case 'hold':
          c.dip = -0.04;
          bendF(0.16);
          break;
        case 'kneel':
          c.dip = -0.47;
          bendF(0.42 + 0.05 * Math.sin(c.t * 3.1));
          break;
      }
      if (c.radio && c.st === 'idle') {
        adj(5, 0, 0, 1, 0.16);
        adj(5, 0, 1, 0, 0.22);
      }
    };
    const po = procPost;
    procPost = function (c) {
      po(c);
      const stance = () => {
        reach(c, 'l', 0.13, 0.105, 0.2, 0.15, 0, 1);
        reach(c, 'r', -0.17, 0.105, -0.22, -0.35, 0, 1);
      };
      switch (c.st) {
        case 'stepout': {
          const S = c.step;
          if (!S) break;
          const v = S.v,
            k = sat(S.t / TOUT),
            s = S.s,
            dr = v.S.drv,
            w = 1 - smooth(0.86, 1, k),
            at = (l, x, y, z, a, b, q, m) => {
              const P = toWorld(v, x, z);
              reach(c, l, P[0], v.y0 + y, P[1], a, b, q, m, true);
            };
          if (w > 0.01)
            for (const [l, e] of [
              ['l', 1],
              ['r', -1],
            ]) {
              const a = e === s ? smooth(0.18, 0.48, k) : smooth(0.42, 0.72, k);
              at(
                l,
                lerp(dr[0] * -s * s + e * 0.11, s * (v.S.hw + 0.3), a),
                lerp(0.42, 0.105, a) + Math.sin(a * PI) * 0.15,
                lerp(dr[2] + 0.46, dr[2] - 0.04 - e * s * 0.13, a),
                0.1 * e,
                0.5,
                1,
                w,
              );
            }
          /* one hand on the frame, the other on the seat edge */ const g = Math.sin(PI * smooth(0.04, 0.74, k));
          if (g > 0.02) {
            at(s > 0 ? 'R' : 'L', s * (v.S.hw - 0.02), 1.36, dr[2] + 0.42, -s * 0.6, -0.6, -0.2, g);
            at(s > 0 ? 'L' : 'R', s * (v.S.hw - 0.12), Math.max(0.62, dr[1] - 0.02), dr[2] - 0.16, s * 0.7, -0.1, -0.6, g);
          }
          break;
        }
        case 'handsup': {
          const o = Math.sin(c.t * 1.7) * 0.012;
          reach(c, 'L', 0.3, 1.79 + o, 0.16, 0.9, -0.5, -0.1);
          reach(c, 'R', -0.3, 1.79 - o, 0.16, -0.9, -0.5, -0.1);
          break;
        }
        case 'hold': {
          /* one hand closes on his upper arm, the other keeps the lathi down */ stance();
          if (PL.on) {
            reach(c, 'L', 0.1, 1.18, 0.55, 0.7, -0.7, -0.1);
            reach(c, 'R', -0.3, 0.98, 0.16, -0.6, -0.6, -0.5);
            break;
          }
          const dx = PL.x - c.x,
            dz = PL.z - c.z,
            d = hyp(dx, dz) || 1,
            sd = dx * Math.cos(PL.yaw) - dz * Math.sin(PL.yaw) > 0 ? -1 : 1,
            ax = PL.x + Math.cos(PL.yaw) * 0.21 * sd - (dx / d) * 0.04,
            az = PL.z - Math.sin(PL.yaw) * 0.21 * sd - (dz / d) * 0.04;
          reach(c, 'L', ax, PL.y + 1.22 + 0.012 * Math.sin(c.t * 5), az, 0.7, -0.8, -0.1, 1, true);
          reach(c, 'R', -0.3, 0.98, 0.16, -0.6, -0.6, -0.5);
          break;
        }
        case 'netup': {
          stance();
          const k = sat(c.at / 0.75),
            r = smooth(0.8, 0.93, c.at);
          reach(c, 'R', lerp(-0.3, -0.44, k) + 0.3 * r, lerp(1.0, 1.7, k) - 0.22 * r, lerp(0.14, -0.26, k) + 0.86 * r, -0.9, -0.2, -0.3);
          reach(c, 'L', lerp(0.1, 0.02, k) + 0.08 * r, lerp(1.02, 1.52, k) - 0.2 * r, lerp(0.3, 0.06, k) + 0.56 * r, 0.6, -0.7, 0);
          c.nh = [WP[39], WP[40], WP[41]];
          break;
        }
        case 'kneel':
          reach(c, 'l', 0.13, 0.105, 0.3, 0.2, 0.6, 1);
          reach(c, 'r', -0.13, 0.09, -0.34, -0.1, -0.4, 1);
          reach(c, 'L', 0.12, 0.3 + 0.03 * Math.sin(c.t * 3.1), 0.5, 0.7, 0.2, -0.4);
          reach(c, 'R', -0.1, 0.3 + 0.03 * Math.sin(c.t * 3.1), 0.5, -0.7, 0.2, -0.4);
          break;
        default:
          if (c.radio && c.st === 'idle') reach(c, 'L', 0.13, 1.43, 0.15, 0.85, -0.7, 0.1);
      }
      if (c.point !== undefined) {
        const a = c.point - c.yaw - (c.dyaw || 0),
          k = sat((c.at || 0) / 0.3);
        reach(c, 'R', -0.15 + Math.sin(a) * 0.62, 1.4, Math.cos(a) * 0.62, -0.5, -0.8, -0.2, k);
      }
    };
  }

  /* ---------- models ---------- */
  /* a throwing net: cords crossing each other, knots where they meet, little weights on the rim. shape(r, a) gives a point of it, r from the middle out */
  function netGeo(shape, R = 8) {
    const g = new GB(5200);
    g.at(0, 0, 0, 0);
    g.mat(K.plain, 0xd2c49a, 0.92);
    const N = 16,
      w = 0.0068;
    for (let i = 0; i < N; i++)
      for (const s of [1, -1]) {
        const P = [];
        for (let r = 0; r <= R; r++) P.push(shape(r / R, ((i + s * r * 0.5) / N) * TAU));
        g.tube(P, w, 3);
      }
    g.mat(K.plain, 0xb4322a, 0.7);
    {
      const P = [];
      for (let i = 0; i <= N * 2; i++) P.push(shape(1, (i / (N * 2)) * TAU));
      g.tube(P, w * 1.7, 3);
    }
    g.mat(K.metal, 0x8d9398, 0.4, 0.7);
    for (let i = 0; i < N; i++) {
      const p = shape(1, ((i + 0.5) / N) * TAU);
      g.dome(p[0], p[1] - 0.03, p[2], 0.028, 0.055, 5, 2);
    }
    return g.geo();
  }
  /* how it hangs on somebody: over the cap, out to the shoulders, nearly straight down, spread on the ground */
  const HANG = [
      [0, 0.02, 1.815],
      [0.1, 0.115, 1.785],
      [0.19, 0.15, 1.66],
      [0.3, 0.27, 1.49],
      [0.38, 0.335, 1.36],
      [0.55, 0.335, 0.98],
      [0.72, 0.36, 0.6],
      [0.88, 0.45, 0.22],
      [1, 0.66, 0.035],
    ],
    hang = r => {
      let i = 0;
      while (i < HANG.length - 2 && HANG[i + 1][0] < r) i++;
      const a = HANG[i],
        b = HANG[i + 1],
        k = sat((r - a[0]) / (b[0] - a[0]));
      return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
    };
  const fold = a => 0.06 * Math.sin(a * 5 + 1) + 0.05 * Math.sin(a * 3),
    NETS = {
      fly: (r, a) => [Math.cos(a) * r * 1.35, -0.42 * r * r + 0.03 * Math.sin(a * 6) * r, Math.sin(a) * r * 1.35],
      on: (r, a) => {
        const [d, y] = hang(r),
          q = d * (1 + (0.9 * fold(a) + 0.1 * Math.sin(a * 8 + r * 5)) * smooth(0.25, 0.7, r));
        return [Math.cos(a) * q, y, Math.sin(a) * q * (r > 0.25 && r < 0.9 ? 0.8 : 0.92)];
      },
      flat: (r, a) => [
        Math.cos(a) * r * 1.25 * (1 + fold(a)),
        0.03 + 0.05 * Math.abs(Math.sin(a * 4 + r * 7)) * r,
        Math.sin(a) * r * 1.25 * (1 + fold(a + 1)),
      ],
    };
  /* a strip of blunt brass teeth on a folding lattice, with a red block at each end */
  function spikeGeo() {
    const g = new GB(2600),
      L = 3.5;
    g.at(0, 0, 0, 0);
    g.mat(K.metal, 0x1f2226, 0.55, 0.5);
    for (const z of [-0.15, 0.15]) g.box(-L / 2, 0.018, z - 0.014, L / 2, 0.034, z + 0.014);
    const n = 14;
    g.mat(K.metal, 0x3a3e44, 0.5, 0.6);
    for (let i = 0; i < n; i++) {
      const x = -L / 2 + (i * L) / n,
        y = 0.04;
      for (const s of [1, -1])
        g.tube(
          [
            [x, y, -0.15 * s],
            [x + L / n, y, 0.15 * s],
          ],
          0.012,
          4,
        );
    }
    g.mat(K.metal, 0xd0a040, 0.3, 0.8);
    for (let i = 0; i <= n * 2; i++)
      for (const z of [-0.15, 0, 0.15]) {
        const x = -L / 2 + ((i + (z ? 0 : 0.5)) * L) / n / 2;
        if (x < L / 2) g.pyramid(x, 0.035, z, 0.02, 0.085, 4);
      }
    for (const s of [-1, 1]) {
      g.mat(K.metal, 0xc02a1c, 0.4);
      g.box((s * L) / 2 - 0.09, 0, -0.24, (s * L) / 2 + 0.09, 0.13, 0.24);
      g.mat(K.plain, 0xf6f2e6, 0.4, 0, 0.12);
      g.box((s * L) / 2 - 0.091, 0.05, -0.241, (s * L) / 2 + 0.091, 0.08, 0.241);
    }
    return g.geo();
  }
  /* text of our own: name boards of the posts, the notice, the silence boards */
  function boards() {
    const c = cv(1024, 512),
      g = c.getContext('2d');
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const T = (t, x, y, w, s, f, col, wt = 700) => {
      g.font = `${wt} ${s}px "${f}", "Nirmala UI", sans-serif`;
      const m = g.measureText(t).width;
      if (m > w) g.font = `${wt} ${(s * w) / m}px "${f}", "Nirmala UI", sans-serif`;
      g.fillStyle = col;
      g.fillText(t, x, y);
    };
    G.STATIONS.forEach((s, i) => {
      const y = i * 96;
      g.fillStyle = '#17386f';
      g.fillRect(0, y, 640, 96);
      g.fillStyle = '#c8202a';
      g.fillRect(0, y, 640, 9);
      g.fillRect(0, y + 87, 640, 9);
      T(s.dev, 200, y + 50, 350, 50, 'Baloo 2', '#fff');
      T(s.n.toUpperCase().replace('CHOWKY', 'POLICE POST'), 505, y + 50, 240, 34, 'Khand', '#ffe08a');
    });
    /* silence zone */ g.fillStyle = '#f4f5f2';
    g.fillRect(640, 0, 384, 288);
    g.strokeStyle = '#1a4fa0';
    g.lineWidth = 12;
    g.strokeRect(650, 10, 364, 268);
    T('शांतता क्षेत्र', 832, 190, 330, 62, 'Baloo 2', '#1a4fa0');
    T('SILENCE ZONE', 832, 242, 330, 44, 'Khand', '#1a4fa0');
    g.save();
    g.translate(832, 88);
    g.fillStyle = '#111';
    g.fillRect(-34, -15, 20, 30);
    g.beginPath();
    g.moveTo(-14, -15);
    g.lineTo(22, -36);
    g.lineTo(22, 36);
    g.lineTo(-14, 15);
    g.fill();
    g.strokeStyle = '#111';
    g.lineWidth = 6;
    for (const r of [36, 52]) {
      g.beginPath();
      g.arc(8, 0, r, -0.55, 0.55);
      g.stroke();
    }
    g.strokeStyle = '#d2201c';
    g.lineWidth = 11;
    g.beginPath();
    g.arc(4, 0, 60, 0, TAU);
    g.moveTo(-38, -42);
    g.lineTo(46, 42);
    g.stroke();
    g.restore();
    /* the notice board */ g.fillStyle = '#6d4a2c';
    g.fillRect(0, 288, 640, 224);
    g.fillStyle = '#c39a62';
    g.fillRect(10, 298, 620, 204);
    for (let i = 0; i < 260; i++) {
      g.fillStyle = `rgba(70,40,15,${0.05 + 0.1 * Math.random()})`;
      g.fillRect(10 + Math.random() * 620, 298 + Math.random() * 204, 3, 2);
    }
    [
      ['सूचना', 'NOTICE', 26, 312, 130, 170],
      ['हरवले / LOST', 'One umbrella, black, sentimental value', 176, 310, 150, 96],
      ['वाहतूक', 'Drive slowly. The sea is not going anywhere.', 344, 312, 126, 176],
      ['दंड भरा', 'Pay fines here. Receipts are free.', 490, 310, 126, 110],
      ['', 'Do not feed the station cat', 180, 420, 140, 70],
    ].forEach(([a, b, x, y, w, h], i) => {
      g.save();
      g.translate(x + w / 2, y + h / 2);
      g.rotate(((i % 3) - 1) * 0.03);
      g.fillStyle = ['#f4efdf', '#eae2c8', '#f7f4ea', '#f2d98a', '#f4efdf'][i];
      g.fillRect(-w / 2, -h / 2, w, h);
      T(a, 0, -h / 2 + 22, w - 14, 24, 'Baloo 2', '#8e1c14');
      const W = b.split(' ');
      let l = '',
        q = -h / 2 + 50;
      g.font = '600 17px "Khand"';
      g.fillStyle = '#222';
      for (const o of W) {
        if (g.measureText(l + o).width > w - 16) {
          g.fillText(l, 0, q);
          q += 18;
          l = '';
        }
        l += o + ' ';
      }
      g.fillText(l, 0, q);
      g.fillStyle = '#c22';
      g.beginPath();
      g.arc(0, -h / 2 + 5, 4, 0, TAU);
      g.fill();
      g.restore();
    });
    /* a painted strip in the colours of the police, and the side of the ambulance */ g.fillStyle = '#1b49a0';
    g.fillRect(640, 288, 384, 60);
    g.fillStyle = '#c8202a';
    g.fillRect(640, 348, 384, 30);
    T('पोलीस  POLICE', 832, 320, 360, 46, 'Khand', '#fff');
    g.fillStyle = '#f7f8f8';
    g.fillRect(640, 378, 384, 134);
    g.fillStyle = '#c4202a';
    g.fillRect(640, 496, 384, 16);
    g.fillRect(640, 378, 384, 12);
    T('रुग्णवाहिका', 832, 418, 350, 50, 'Baloo 2', '#c4202a');
    T('AMBULANCE', 832, 468, 350, 46, 'Khand', '#17386f');
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }
  const BUV = {
    post: i => [0, (i * 96) / 512, 640 / 1024, 96 / 512],
    quiet: [640 / 1024, 0, 384 / 1024, 288 / 512],
    note: [0, 288 / 512, 640 / 1024, 224 / 512],
    strip: [640 / 1024, 288 / 512, 384 / 1024, 90 / 512],
    amb: [640 / 1024, 378 / 512, 384 / 1024, 134 / 512],
  };
  HOOK.load.push(async () => {
    const tex = boards();
    D.m.board = patch(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5, side: THREE.DoubleSide, envMapIntensity: 1 }), 'sign', {
      vp: 'attribute float aGlow; varying float vGl;',
      vb: 'vGl=aGlow;',
      fp: 'varying float vGl;',
      rough: 'if(!gl_FrontFacing) diffuseColor.rgb=vec3(.05,.048,.045);',
      emis: 'if(gl_FrontFacing) totalEmissiveRadiance+=diffuseColor.rgb*vGl*uGlow;',
    });
    /* barricades that can be put anywhere */ const P = propGeo('barr'),
      inst = (g, m, n, sh) => {
        const q = new THREE.InstancedMesh(g, m, n);
        q.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        q.frustumCulled = false;
        q.count = n;
        q.visible = false;
        q.castShadow = !!sh;
        q.receiveShadow = true;
        scene.add(q);
        return q;
      },
      n = (D.max = [36, 48, 64, 80][Q.level]),
      Z = new M4().makeScale(0, 0, 0);
    D.bg = inst(P.g, MAT.kit, n, true);
    D.bs = inst(P.s, MAT.sign, n);
    D.set = {
      setMat(i, m) {
        D.bg.setMatrixAt(i, m);
        D.bs.setMatrixAt(i, m);
        D.dirty = true;
      },
    };
    for (let i = 0; i < n; i++) {
      D.set.setMat(i, Z);
      const o = {
        set: D.set,
        i,
        x: 1e6,
        y: 0,
        z: 1e6,
        yaw: 0,
        r: 0.9,
        kind: 'barr',
        m: 2.2,
        dyn: null,
        law: 1,
        id: PROPS.length,
        on: false,
      };
      PROPS.push(o);
      D.free.push(o);
    }
    D.sp = inst(spikeGeo(), MAT.kit, 8, false);
    for (let i = 0; i < 8; i++) {
      D.sp.setMatrixAt(i, Z);
      D.spikes.push({ i, on: false });
    }
    for (const k in NETS) {
      const m = (D.m[k] = new THREE.InstancedMesh(netGeo(NETS[k], k === 'on' ? 14 : 7), MAT.kit2 || MAT.kit, k === 'on' ? 1 : 4));
      m.frustumCulled = false;
      m.count = 0;
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.castShadow = true;
      scene.add(m);
    }
  });

  /* ---------- nets: a second of warning, then a second in the air. Whoever steps aside sees it land on the road ---------- */
  G.throwNet = p => {
    const s = Math.sin(p.yaw),
      c = Math.cos(p.yaw),
      d = hyp(PL.x - p.x, PL.z - p.z),
      T = clamp(d / 12.5, 0.38, 0.85);
    D.nets.push({
      k: 'fly',
      x0: p.x + s * 0.5,
      y0: p.y + 1.55,
      z0: p.z + c * 0.5,
      x1: PL.x + PL.vx * T * 0.55,
      z1: PL.z + PL.vz * T * 0.55,
      t: 0,
      T,
      a: rng() * 6,
      y1: PL.y,
    });
    if (D.nets.length > 4) D.nets.shift();
    SND.whoosh(1);
  };
  function netsStep(dt) {
    for (let i = D.nets.length - 1; i >= 0; i--) {
      const n = D.nets[i];
      n.t += dt;
      if (n.k === 'fly') {
        if (n.t < n.T) continue;
        n.k = 'flat';
        n.t = 0;
        const hit = !PL.on && !PL.dead && !PL.mo && PL.y < n.y1 + 0.9 && hyp(PL.x - n.x1, PL.z - n.z1) < 1.15 && !(PL.net > 0);
        SND.thud(0.4);
        if (hit) {
          D.nets.splice(i, 1);
          PL.net = 3.6;
          if (WPN.cur) takeArm('fist', true);
          shake(0.25);
          UI.hint('A net! Tap {jump} to tear it off');
        }
      } else if (n.t > 14) D.nets.splice(i, 1);
    }
    if (PL.net > 0) {
      PL.net -= dt;
      if (PL.on || PL.dead || PL.sea) PL.net = 0;
      if (PL.net <= 0) {
        PL.net = 0;
        if (!PL.dead && !PL.on) {
          D.nets.push({ k: 'flat', x1: PL.x - Math.sin(PL.yaw) * 0.6, z1: PL.z - Math.cos(PL.yaw) * 0.6, y1: PL.y, t: 4, a: PL.yaw });
          SND.whoosh(0.5);
        }
      }
    }
  }
  {
    /* under a net you only stumble along */ const pf = playerFoot;
    playerFoot = function (dt) {
      if (!(PL.net > 0)) return pf(dt);
      const a = IN.mx,
        b = IN.my,
        r = IN.run;
      IN.mx *= 0.32;
      IN.my *= 0.32;
      IN.run = false;
      PL.act = null;
      pf(dt);
      IN.mx = a;
      IN.my = b;
      IN.run = r;
    };
    const ok = onKey;
    onKey = function (c) {
      if (PL.net > 0 && c === 'Space' && !GAME.paused) return void G.shakeFree();
      ok(c);
    };
  }

  /* ---------- roadblocks ---------- */
  const cellDrop = o => {
    for (const dx of [-1.2, 1.2])
      for (const dz of [-1.2, 1.2]) {
        const l = propGrid.at(o.gx + dx, o.gz + dz),
          i = l ? l.indexOf(o.id) : -1;
        if (i >= 0) l.splice(i, 1);
      }
  };
  const _bm = new M4(),
    _bq = new THREE.Quaternion(),
    _bp = new V3(),
    _b1 = new V3(1, 1, 1),
    _bu = new V3(0, 1, 0),
    poseAt = (x, y, z, yaw, s = 1) => _bm.compose(_bp.set(x, y, z), _bq.setFromAxisAngle(_bu, yaw), _b1.set(s, s, s));
  function barOn(x, y, z, yaw) {
    const o = D.free.pop();
    if (!o) return null;
    Object.assign(o, { x, y, z, yaw, dyn: null, on: true, gx: x, gz: z });
    propGrid.addBox(x - 1.2, z - 1.2, x + 1.2, z + 1.2, o.id);
    D.set.setMat(o.i, poseAt(x, y, z, yaw));
    return o;
  }
  function barOff(o) {
    if (!o || !o.on) return;
    const k = DYN.indexOf(o);
    if (k >= 0) DYN.splice(k, 1);
    cellDrop(o);
    o.on = false;
    o.dyn = null;
    o.x = o.z = 1e6;
    D.set.setMat(o.i, poseAt(0, -50, 0, 0, 0));
    D.free.push(o);
  }
  /* across street e at s, meeting traffic that runs in direction d. gap: the way through, with a spike strip lying in it */
  function block(e, s, d, o = {}) {
    const a = edgeAt(e, s, {}),
      fx = a.dx * d,
      fz = a.dz * d,
      yaw = Math.atan2(fx, fz),
      lx = Math.cos(yaw),
      lz = -Math.sin(yaw),
      hw = e.hw + (e.cls === 6 ? 0 : 0.5),
      y = e.cls === 6 ? bridgeY(s) : groundAt(a.x, a.z, 30),
      R = { x: a.x, z: a.z, y, yaw, e, s, d, hw, bars: [], men: [], jeeps: [], sp: null, t: 0, k: o.k || '' },
      at = (u, w) => [a.x + lx * u + fx * w, a.z + lz * u + fz * w];
    /* u runs to the left of the traffic; the gap is one lane wide */ const gw = o.gap === 0 ? 0 : 1.9,
      gu = gw ? clamp((o.side ?? (rng() < 0.5 ? -1 : 1)) * hw * 0.45, -hw + 2, hw - 2) : 99;
    for (let u = -hw + 0.95; u < hw - 0.4; u += 2.08) {
      if (Math.abs(u - gu) < gw + 0.6) continue;
      const p = at(u, (rng() - 0.5) * 0.5);
      if (distSolid(p[0], p[1], 0.3) && e.cls !== 6) continue;
      const b = barOn(p[0], y, p[1], yaw + PI + (rng() - 0.5) * 0.14);
      if (b) R.bars.push(b);
    }
    if (o.spikes !== 0 && gw) {
      const q = D.spikes.find(q => !q.on);
      if (q) {
        const p = at(gu, 4.5);
        Object.assign(q, { on: true, x: p[0], z: p[1], y, yaw, c: Math.cos(yaw), s: Math.sin(yaw), hw: 1.75 });
        D.sp.setMatrixAt(q.i, poseAt(p[0], y + 0.005, p[1], yaw));
        D.dirty = true;
        R.sp = q;
      }
    }
    for (let i = 0; i < (o.jeeps ?? 1); i++) {
      const u = gw ? (gu > 0 ? -1 : 1) * hw * (i ? -0.15 : 0.42) : (i ? -1 : 1) * hw * 0.45,
        p = at(u, 5.4 + i * 0.8);
      let free = true;
      vehiclesNear(p[0], p[1], 5, v => {
        free = false;
        if (!v.keep && v !== PL.on && unseenCar(v)) {
          v.gone = true;
          free = true;
        }
      });
      if (!free) continue;
      const v = newVeh('police', p[0], p[1], yaw + PI / 2 + (rng() - 0.5) * 0.5, {
        ai: 'parked',
        keep: true,
        driver: null,
        siren: 1,
        lights: 1,
        paint: srgb('#f4f6f8'),
      });
      v.rbk = 1;
      v.y0 = v.y = e.cls === 6 ? y : groundAt(p[0], p[1], 30);
      VEHS.push(v);
      R.jeeps.push(v);
    }
    for (let i = 0; i < (o.men ?? 2); i++) {
      const u = i % 2 ? hw - 0.5 : -hw + 0.5,
        p = at(u, 1.6 + i);
      if (distSolid(p[0], p[1], 0.35) && e.cls !== 6) continue;
      const m = G.newOfficer(p[0], p[1], yaw + PI, 'post', { py: yaw + PI, nets: i === 0 ? 1 : 0 });
      m.y = y;
      R.men.push(m);
    }
    D.rb.push(R);
    return R;
  }
  const unseenCar = v => G.unseen(v.x, v.z);
  function unblock(R, hard) {
    for (const b of R.bars) barOff(b);
    if (R.sp) {
      R.sp.on = false;
      D.sp.setMatrixAt(R.sp.i, poseAt(0, -50, 0, 0, 0));
      D.dirty = true;
    }
    for (const v of R.jeeps)
      if (v !== PL.on && VEHS.includes(v)) {
        v.siren = 0;
        v.keep = false;
        if (hard || unseenCar(v)) v.gone = true;
        else v.left = 0;
      }
    for (const m of R.men)
      if (hard) {
        m.gone = true;
        m.keep = false;
      } else if (m.duty === 'post') {
        m.stay = 0;
        m.duty = 'giveup';
        m.guT = 0;
      }
    const i = D.rb.indexOf(R);
    if (i >= 0) D.rb.splice(i, 1);
  }
  function roadblockAt(x, z, o = {}) {
    const br = bridgeAt(x, z),
      q = br.on && !o.under ? { e: BR.e, s: br.s } : nearestEdge(x, z, 60, e => e.cls < 5);
    if (!q) return null;
    const a = edgeAt(q.e, q.s, {}),
      d =
        o.yaw !== undefined
          ? a.dx * Math.sin(o.yaw) + a.dz * Math.cos(o.yaw) >= 0
            ? 1
            : -1
          : a.dx * (x - PL.x) + a.dz * (z - PL.z) >= 0
            ? 1
            : -1,
      R = block(q.e, clamp(q.s, 6, q.e.len - 6), d, Object.assign({ k: 'mission' }, o));
    R.stay = true;
    for (const m of R.men) m.stay = 1;
    return { R, gone: () => unblock(R), x: R.x, z: R.z };
  }

  /* ---------- spikes and what they do to a tyre ---------- */
  const wheelsOf = v => {
    const S = v.S;
    return S.two
      ? [
          [0, S.wb[0]],
          [0, S.wb[1]],
        ]
      : S.three
        ? [
            [0, S.wb[0]],
            [S.tr, S.wb[1]],
            [-S.tr, S.wb[1]],
          ]
        : [
            [S.tr, S.wb[0]],
            [-S.tr, S.wb[0]],
            [S.tr, S.wb[1]],
            [-S.tr, S.wb[1]],
          ];
  };
  function burstTyre(v, i = 0) {
    const W = wheelsOf(v);
    if (!v || v.S.craft || !W[i]) return false;
    v.tyre = v.tyre || W.map(() => 0);
    if (v.tyre[i]) return false;
    v.tyre[i] = 1;
    v.flat = 1;
    v.hp = Math.min(v.hp, 97);
    const p = toWorld(v, W[i][0], W[i][1]);
    fxPuffs(p[0], v.y0 + 0.3, p[1], 7, [0.55, 0.53, 0.5], {});
    ZAP.pop ? ZAP.pop(p[0], p[1]) : SND.thud(1);
    setTimeout(() => ZAP.hiss && ZAP.hiss(p[0], p[1]), 60);
    if (v === PL.on) {
      shake(0.7);
      UI.toast(v.tyre.reduce((a, b) => a + b) > 1 ? 'Another tyre gone' : 'Tyre burst! A garage can mend it');
    }
    return true;
  }
  function mendTyres(v) {
    if (v) {
      v.tyre = null;
      v.flat = 0;
    }
  }
  function spikesStep() {
    for (const q of D.spikes) {
      if (!q.on) continue;
      vehiclesNear(q.x, q.z, 9, v => {
        if (v.rbk || Math.abs((v.y0 ?? 0) - q.y) > 1.2 || hyp(v.vx || 0, v.vz || 0) < 1) return;
        const W = wheelsOf(v);
        v.spk = v.spk && v.spk.q === q ? v.spk : { q, a: [] };
        W.forEach(([wx, wz], i) => {
          const p = toWorld(v, wx, wz),
            dx = p[0] - q.x,
            dz = p[1] - q.z,
            u = dx * q.c - dz * q.s,
            w = dx * q.s + dz * q.c,
            o = v.spk.a[i];
          v.spk.a[i] = w;
          if (Math.abs(u) < q.hw + 0.1 && (Math.abs(w) < 0.3 || (o !== undefined && o * w < 0 && Math.abs(o - w) < 4))) burstTyre(v, i);
        });
      });
    }
  }
  {
    /* on a flat tyre the wheel pulls to that side, it will not go fast, and the rim strikes sparks */ const dv = driveVeh;
    driveVeh = function (v, thr, brk, st, hb, dt) {
      const T = v.tyre;
      if (!T) return dv(v, thr, brk, st, hb, dt);
      if (v.hp >= 99) {
        mendTyres(v);
        return dv(v, thr, brk, st, hb, dt);
      }
      const W = wheelsOf(v),
        sp = Math.abs(v.v);
      let n = 0,
        pull = 0;
      T.forEach((f, i) => {
        if (!f) return;
        n++;
        pull += Math.sign(W[i][0]) * (W[i][1] > 0 ? 1 : 0.45);
        if (sp > 5 && fxr() < sp * dt * 1.1) {
          const p = toWorld(v, W[i][0], W[i][1]);
          fxSparks(p[0], v.y0 + 0.06, p[1], 2, [2.2, 1.3, 0.5], 2.2);
        }
      });
      if (v === PL.on && n && sp > 3 && (v.rimT = (v.rimT || 0) - dt * sp) < 0) {
        v.rimT = 2.2;
        SND.clank(0.22 + 0.2 * sat(sp / 20));
      }
      const lim = v.S.two ? 11 : Math.max(8, 19 - 3.4 * n);
      if (sp > lim) {
        thr = 0;
        brk = Math.max(brk, v.v > 0 ? sat((sp - lim) / 14) : 0);
      }
      return dv(
        v,
        thr * (1 - 0.1 * n),
        brk,
        clamp(st + sat(sp / 9) * (pull * 0.16 + (n ? 0.07 * Math.sin(GAME.t * 11) : 0)), -1, 1),
        hb,
        dt,
      );
    };
  }

  /* ---------- the helicopter. The real one flies as soon as the AIR file is there; until then this small one does ---------- */
  function heliMesh() {
    const g = new GB(3000),
      q = new THREE.Group();
    g.at(0, 0, 0, 0);
    g.mat(K.metal, 0x1c3f86, 0.35, 0.2);
    const ring = (z, w, h, y) => {
        const P = [];
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * TAU;
          P.push([Math.cos(a) * w, y + Math.sin(a) * h, z]);
        }
        return P;
      },
      L = [
        ring(2.5, 0.12, 0.12, 1.25),
        ring(2.2, 0.55, 0.5, 1.3),
        ring(1.5, 0.84, 0.8, 1.45),
        ring(0.3, 0.92, 0.92, 1.55),
        ring(-0.9, 0.82, 0.8, 1.62),
        ring(-1.8, 0.4, 0.42, 1.8),
        ring(-3.4, 0.2, 0.22, 1.98),
        ring(-5.6, 0.11, 0.13, 2.15),
      ];
    for (let i = 0; i < L.length - 1; i++) {
      g.mat(K.metal, i === 1 || i === 2 ? 0x10161d : i % 2 ? 0xf1f3f5 : 0x1c3f86, i === 1 || i === 2 ? 0.08 : 0.35, 0.2);
      for (let k = 0; k < 12; k++) {
        const m = (k + 1) % 12;
        g.quad(L[i][k], L[i][m], L[i + 1][m], L[i + 1][k]);
      }
    }
    g.mat(K.metal, 0x2a2e33, 0.5, 0.5);
    g.cyl(0, 2.35, 0.1, 0.1, 2.95, 0.07, 8);
    g.box(-0.35, 2.2, -0.8, 0.35, 2.5, 0.7);
    g.mat(K.metal, 0x1c3f86, 0.4);
    g.box(-0.05, 1.9, -6.0, 0.05, 3.1, -5.2);
    g.box(-0.8, 2.0, -5.0, 0.8, 2.06, -4.6);
    g.mat(K.metal, 0x3a3f45, 0.45, 0.5);
    for (const s of [-1, 1]) {
      g.tube(
        [
          [s * 0.95, 0.12, 1.7],
          [s * 0.95, 0.03, 1.3],
          [s * 0.95, 0.03, -1.4],
        ],
        0.045,
        6,
      );
      for (const z of [0.9, -0.8])
        g.tube(
          [
            [s * 0.55, 0.85, z],
            [s * 0.95, 0.03, z],
          ],
          0.035,
          5,
        );
    }
    g.mat(K.plain, 0xff2a1a, 0.3, 0, 1);
    g.dome(0, 2.55, -0.4, 0.09, 0.1, 6, 3);
    g.mat(K.plain, 0x2a6bff, 0.3, 0, 1);
    g.dome(0.0, 0.55, -0.3, 0.08, 0.08, 6, 3);
    const b = new THREE.Mesh(g.geo(), MAT.kit);
    b.castShadow = true;
    q.add(b);
    const r = new GB(200);
    r.at(0, 0, 0, 0);
    r.mat(K.metal, 0x22262b, 0.5, 0.3);
    r.box(-4.6, -0.02, -0.13, 4.6, 0.02, 0.13);
    r.box(-0.13, -0.02, -4.6, 0.13, 0.02, 4.6);
    D.rot = new THREE.Mesh(r.geo(), MAT.kit);
    D.rot.position.y = 2.95;
    q.add(D.rot);
    const t = new GB(100);
    t.at(0, 0, 0, 0);
    t.mat(K.metal, 0x22262b, 0.5, 0.3);
    t.box(-0.02, -0.85, -0.07, 0.02, 0.85, 0.07);
    D.tro = new THREE.Mesh(t.geo(), MAT.kit);
    D.tro.position.set(0.16, 2.35, -5.6);
    q.add(D.tro);
    const cg = new THREE.CylinderGeometry(0.35, 1, 1, 26, 1, true);
    cg.translate(0, -0.5, 0);
    D.cone = new THREE.Mesh(
      cg,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: { uA: { value: 1 } },
        vertexShader:
          'varying float vY; varying vec3 vN,vV; void main(){ vY=-position.y; vec4 m=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-m.xyz); gl_Position=projectionMatrix*m; }',
        fragmentShader:
          'varying float vY; varying vec3 vN,vV; uniform float uA; void main(){ float e=pow(abs(dot(vN,vV)),1.6); gl_FragColor=vec4(vec3(.80,.90,1.)*e*uA*(1.-.75*vY)*.16,1.); }',
      }),
    );
    D.cone.frustumCulled = false;
    D.cone.visible = false;
    D.cone.renderOrder = 40;
    D.cone.layers.set(LAYER_FX);
    scene.add(D.cone);
    const pg = new THREE.PlaneGeometry(2, 2);
    pg.rotateX(-PI / 2);
    D.pool = new THREE.Mesh(
      pg,
      new THREE.MeshBasicMaterial({
        map: TEX.glow,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
        color: 0xaebfe0,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -12,
      }),
    );
    D.pool.visible = false;
    D.pool.renderOrder = 18;
    D.pool.layers.set(LAYER_FX);
    scene.add(D.pool);
    scene.add(q);
    return q;
  }
  /* rotor sound: a low thump, louder overhead */
  const thump = v => {
    let A = D.au;
    if (!A) {
      const c = v > 0 && ZAP.ctx && ZAP.ctx();
      if (!c) return;
      const g = c.G(0, c.out),
        f = c.F('lowpass', 230, 0.7, g),
        m = c.G(0.5, f),
        o = c.C.createOscillator(),
        l = c.C.createOscillator(),
        w = c.C.createOscillator(),
        wg = c.G(0.06, f),
        lg = c.G(0.5, m.gain);
      o.type = 'sawtooth';
      o.frequency.value = 47;
      w.type = 'triangle';
      w.frequency.value = 188;
      l.frequency.value = 11.2;
      o.connect(m);
      w.connect(wg);
      l.connect(lg);
      o.start();
      w.start();
      l.start();
      A = D.au = { g, c };
    }
    A.g.gain.setTargetAtTime(v * 0.34, A.c.now(), 0.25);
  };
  function heliStep_(dt, want) {
    let h = D.heli;
    if (!h) {
      if (!want) return;
      const a = Math.atan2(PL.x, PL.z) + PI + (rng() - 0.5),
        x = PL.x + Math.sin(a) * 300,
        z = PL.z + Math.cos(a) * 300;
      h = D.heli =
        typeof newHeli === 'function'
          ? Object.assign(newHeli('police', x, 95, z, a + PI), { crew: 1, real: 1, keep: true })
          : { x, y: 95, z, yaw: a + PI, vx: 0, vz: 0, roll: 0, pitch: 0 };
      h.sx = x;
      h.sz = z;
      h.see = 0;
      h.t = 0;
      h.aw = rng() * 6;
      if (!h.real) {
        D.hm = D.hm || heliMesh();
        D.hm.visible = true;
      }
    }
    h.t += dt;
    const S = G.search,
      gone = !want,
      tx = gone ? h.x + Math.sin(h.yaw) * 200 : S ? S.x : PL.x,
      tz = gone ? h.z + Math.cos(h.yaw) * 200 : S ? S.z : PL.z;
    h.aw += dt * 0.16;
    const gx = gone ? tx : tx + Math.sin(h.aw) * 34,
      gz = gone ? tz : tz + Math.cos(h.aw) * 34,
      gy = gone ? 130 : 58;
    if (h.real) flyTo(h, gx, gy, gz, null, dt);
    else {
      const dx = gx - h.x,
        dz = gz - h.z,
        d = hyp(dx, dz) || 1,
        sp = Math.min(40, d * 0.5);
      h.vx = damp(h.vx, (dx / d) * sp, 0.9, dt);
      h.vz = damp(h.vz, (dz / d) * sp, 0.9, dt);
      h.x += h.vx * dt;
      h.z += h.vz * dt;
      h.y = damp(h.y, gy, 0.5, dt);
      if (sp > 3) {
        const y0 = h.yaw;
        h.yaw = dampA(h.yaw, Math.atan2(dx, dz), 1.1, dt);
        h.roll = damp(h.roll, clamp((wrapA(h.yaw - y0) / dt) * 0.3, -0.35, 0.35), 2, dt);
      }
      h.pitch = damp(h.pitch, hyp(h.vx, h.vz) * 0.008, 2, dt);
    }
    if (gone && (hyp(h.x - PL.x, h.z - PL.z) > 420 || h.t > 900)) return heliOff();
    if (gone) h.t = Math.max(h.t, 880);
    /* the light: on you while it has you, sweeping the ring when it has not */ const have = G.seen < 1.5 && !gone,
      ax = have ? PL.x : S ? S.x + Math.sin(h.t * 0.55) * S.r * 0.7 : G.lx,
      az = have ? PL.z : S ? S.z + Math.cos(h.t * 0.37) * S.r * 0.7 : G.lz;
    h.sx = damp(h.sx, ax, 1.9, dt);
    h.sz = damp(h.sz, az, 1.9, dt);
    h.lightOn = !gone && G.light < 0.97;
    h.aimX = h.sx;
    h.aimZ = h.sz;
    if ((h.ck = (h.ck || 0) - dt) < 0 && !gone && !(PL.sea > 0) && !PL.dead) {
      h.ck = 0.25;
      const d = hyp(PL.x - h.sx, PL.z - h.sz),
        r = h.lightOn ? 8 : 15;
      if (d < r && hyp(h.x - PL.x, h.z - PL.z) < 110 && clearSight(h.x, h.y, h.z, PL.x, PL.y + 1.6, PL.z)) {
        const k = G.likeness(20);
        if ((G.seen < 2 && k > 0.1) || k > 0.3) h.see += 0.25 * (G.seen < 2 ? 6 : 0.5 + k);
        if (h.see > 1) {
          h.see = 1;
          G.spotted(h);
        }
      } else h.see = Math.max(0, h.see - 0.1);
    }
    if (!h.real || typeof CSND === 'undefined')
      thump(sat(1.15 - hyp(h.x - camera.position.x, h.z - camera.position.z) / 190)); /* AIR's own machine is heard through 17b */
  }
  function heliOff() {
    const h = D.heli;
    if (!h) return;
    if (h.real) h.gone = 1;
    D.heli = null;
    thump(0);
    if (D.hm) D.hm.visible = false;
    if (D.cone) D.cone.visible = D.pool.visible = false;
  }

  /* ---------- what each level brings ---------- */
  const far = R => hyp(R.x - PL.x, R.z - PL.z),
    behind = R => {
      const v = PL.on;
      if (!v) return far(R) > 60;
      const f = (R.x - PL.x) * Math.sin(v.yaw) + (R.z - PL.z) * Math.cos(v.yaw);
      return f * Math.sign(v.v || 1) < -25;
    };
  /* nakabandi: the junctions round you, big streets first, the same ones each time */
  let NODES = null;
  const nodes = () => {
    if (NODES) return NODES;
    NODES = [];
    for (const k in OUTA) {
      const L = OUTA[k];
      if (L.length < 3) continue;
      const c = Math.min(...L.map(q => q.e.cls)),
        big = L.filter(q => q.e.cls < 3).length;
      if (c > 2 || big < 2) continue;
      const a = edgeAt(L[0].e, L[0].d > 0 ? 0 : L[0].e.len, {});
      if (!NODES.some(n => hyp(n.x - a.x, n.z - a.z) < 45)) NODES.push({ x: a.x, z: a.z, L, w: big });
    }
    return NODES;
  };
  G.heavy = (dt, s) => {
    netsStep(dt);
    spikesStep();
    ambient(dt, s);
    if (D.heli || (s > 3 && !G.give)) heliStep_(dt, s > 3);
    for (const R of D.rb.slice()) {
      R.t += dt;
      if (R.stay) continue;
      const d = far(R),
        out = R.k === 'naka' ? s < 6 || d > 620 : R.k === 'sea' ? s < 5 : s < 4 && R.k !== 'ev';
      if (out ? (d > 90 && G.unseen(R.x, R.z)) || d > 150 || R.t > 240 : R.k === 'road' && ((behind(R) && d > 95) || d > 330)) unblock(R);
      else if (out && R.men.length) {
        for (const m of R.men)
          if (m.duty === 'post') {
            m.duty = 'giveup';
            m.guT = 0;
          }
        R.men.length = 0;
      }
    }
    if (s < 4 || (G.frozen && !WANTED.units.length) || G.give) return;
    const v = PL.on,
      sp = v && !v.S.craft ? Math.abs(v.v) : 0,
      seen = G.seen < 4;
    /* ahead on your way */ if ((D.rbT -= dt) < 0) {
      D.rbT = 1.2;
      const n = D.rb.filter(R => R.k === 'road').length;
      if (sp > 6 && seen && n < (s > 4 ? 2 : 1)) {
        const c = G.aheadOf(clamp(130 + sp * 4.2, 150, 290) + n * 160);
        if (
          c &&
          c.e.cls < 5 &&
          c.s > 9 &&
          c.s < c.e.len - 9 &&
          hyp(c.x - PL.x, c.z - PL.z) > 105 &&
          (G.unseen(c.x, c.z) || hyp(c.x - PL.x, c.z - PL.z) > 165) &&
          !D.rb.some(R => hyp(R.x - c.x, R.z - c.z) < 110)
        ) {
          const S = c.d > 0 ? c.s : c.e.len - c.s;
          block(c.e, S, c.d, { k: 'road', jeeps: Q.level > 0 ? 2 : 1, men: Q.level > 0 ? 3 : 2 });
          D.rbT = 11;
          if (!D.told) {
            D.told = 1;
            UI.toast('Roadblock ahead. Mind the spikes in the gap');
          }
        }
      }
    }
    /* the Sea Link */ if (s > 4 && (D.seaT = (D.seaT || 0) - dt) < 0) {
      D.seaT = 2;
      const b = bridgeAt(PL.x, PL.z),
        L = BR.e.len,
        W = b.on && PL.y > 3 ? [b.s + 190, b.s - 190].filter(q => q > 60 && q < L - 60) : [34, L - 34];
      if (D.rb.filter(R => R.k === 'sea').length < 2)
        for (const q of W) {
          const a = edgeAt(BR.e, q, {});
          if (
            D.rb.some(R => R.k === 'sea' && hyp(R.x - a.x, R.z - a.z) < 60) ||
            hyp(a.x - PL.x, a.z - PL.z) < 100 ||
            hyp(a.x - PL.x, a.z - PL.z) > 900
          )
            continue;
          const g = b.on ? Math.sign(q - b.s) || 1 : q < L / 2 ? 1 : -1;
          block(BR.e, q, g, { k: 'sea', gap: s > 5 ? 0 : 1, jeeps: 1, men: 2 });
          break;
        }
    }
    /* the junctions */ if (s > 5 && (D.nkT -= dt) < 0) {
      D.nkT = 1.6;
      const N = D.rb.filter(R => R.k === 'naka');
      if (N.length < [2, 3, 4, 5][Q.level]) {
        const c = nodes()
          .map(n => [hyp(n.x - PL.x, n.z - PL.z), n])
          .filter(q => q[0] > 90 && q[0] < 480 && !D.rb.some(R => hyp(R.x - q[1].x, R.z - q[1].z) < 70))
          .sort((a, b) => a[0] - b[0] || a[1].w - b[1].w);
        for (const [, n] of c.slice(0, 4)) {
          /* the arm that leads away from you */ let b = -9,
            e = null;
          for (const q of n.L) {
            if (q.e.cls > 3 || q.e.len < 26) continue;
            const m = edgeAt(q.e, q.d > 0 ? 16 : q.e.len - 16, {}),
              k = ((m.x - n.x) * (n.x - PL.x) + (m.z - n.z) * (n.z - PL.z)) / (hyp(n.x - PL.x, n.z - PL.z) || 1);
            if (k > b) {
              b = k;
              e = q;
            }
          }
          if (!e) continue;
          const S = e.d > 0 ? 15 : e.e.len - 15,
            a = edgeAt(e.e, S, {});
          if (!G.unseen(a.x, a.z) && hyp(a.x - PL.x, a.z - PL.z) < 170) continue;
          block(e.e, S, e.d, { k: 'naka', jeeps: 1, men: 2 });
          if (!D.nkS) {
            D.nkS = 1;
            UI.banner('नाकाबंदी!', 'Every main junction is being closed');
          }
          break;
        }
      }
    }
  };
  G.clear = hard => {
    D.told = D.nkS = 0;
    D.rbT = 0;
    if (hard) {
      for (const R of D.rb.slice()) unblock(R, true);
      D.nets.length = 0;
      PL.net = 0;
      heliOff();
      eventsOff();
    }
  };

  /* ---------- drawing what is not a person or a vehicle ---------- */
  HOOK.draw.push(dt => {
    if (!D.bg) return;
    if (D.dirty) {
      D.dirty = false;
      D.bg.instanceMatrix.needsUpdate = D.bs.instanceMatrix.needsUpdate = D.sp.instanceMatrix.needsUpdate = true;
    }
    D.bg.visible = D.bs.visible = D.free.length < D.max;
    D.sp.visible = D.spikes.some(q => q.on);
    const C = { fly: 0, flat: 0 };
    /* gathered in his hand before he throws */ for (const p of PEDS)
      if (p.net_ > 0 && p.nh && C.fly < 4)
        D.m.fly.setMatrixAt(
          C.fly++,
          _bm.compose(_bp.set(p.nh[0], p.nh[1] - 0.02, p.nh[2]), _bq.setFromAxisAngle(_bu, p.id), _b1.set(0.17, 0.75, 0.17)),
        );
    for (const n of D.nets) {
      const m = D.m[n.k],
        i = C[n.k]++;
      if (i > 3) continue;
      if (n.k === 'fly') {
        const k = sat(n.t / n.T),
          s = lerp(0.22, 1, smooth(0, 0.7, k));
        m.setMatrixAt(
          i,
          _bm.compose(
            _bp.set(lerp(n.x0, n.x1, k), lerp(n.y0, n.y1 + 0.5, k) + Math.sin(k * PI) * 0.9, lerp(n.z0, n.z1, k)),
            _bq.setFromAxisAngle(_bu, n.a + k * 3),
            _b1.set(s, s, s),
          ),
        );
      } else m.setMatrixAt(i, poseAt(n.x1, n.y1 + 0.01, n.z1, n.a));
    }
    for (const k in C) {
      const m = D.m[k];
      m.count = Math.min(4, C[k]);
      if (m.count) m.instanceMatrix.needsUpdate = true;
    }
    const o = D.m.on;
    o.count = PL.net > 0 && !PL.on ? 1 : 0;
    if (o.count) {
      const w = Math.sin(GU.uTime.value * 17) * 0.03,
        low = PL.person.st === 'down' ? 0.35 : 1;
      o.setMatrixAt(0, _bm.compose(_bp.set(PL.x, PL.y, PL.z), _bq.setFromAxisAngle(_bu, PL.yaw + w), _b1.set(1 + w, low, 1 - w)));
      o.instanceMatrix.needsUpdate = true;
    }
    const h = D.heli;
    if (h && !h.real && D.hm) {
      D.hm.position.set(h.x, h.y, h.z);
      D.hm.rotation.set(h.pitch, h.yaw, h.roll, 'YXZ');
      D.rot.rotation.y += dt * 38;
      D.tro.rotation.x += dt * 60;
      const on = h.lightOn;
      D.cone.visible = D.pool.visible = on;
      if (on) {
        const g = Math.max(0, groundAt(h.sx, h.sz, 30)),
          dx = h.sx - h.x,
          dy = g - h.y - 0.6,
          dz = h.sz - h.z,
          l = Math.hypot(dx, dy, dz);
        D.cone.position.set(h.x, h.y + 0.6, h.z);
        D.cone.quaternion.setFromUnitVectors(_bp.set(0, -1, 0), new V3(dx / l, dy / l, dz / l));
        D.cone.scale.set(6.2, l, 6.2);
        D.pool.position.set(h.sx, g + 0.05, h.sz);
        D.pool.scale.set(8.5, 1, 8.5);
      }
    }
  });
  /* ---------- quiet days: somebody is stopped for driving too fast, somebody lies in the road and is helped ---------- */
  const toLane = v => {
    if (v.driver) return G.joinLane(v, 0.8);
    v.brain = null;
    v.keep = false;
    v.ai = 'parked';
    v.left = 0;
    return false;
  };
  /* the traffic stop */
  const PULL = [
      'Licence. Papers. And an explanation, if you have one.',
      'Sixty in a forty. Even my scooter is ashamed.',
      'You crossed that signal like it was a suggestion.',
    ],
    SORRY = [
      'Sorry, saheb. My wife’s cousin is getting married. Right now.',
      'The brake is new, saheb. It is still shy.',
      'I was only following the bus, saheb.',
    ];
  const evSay = (p, who, t) => {
    if (hyp(p.x - PL.x, p.z - PL.z) < 13 && !UI.talking && !GAME.active) UI.say(who, t, 3);
  };
  function stopStart() {
    let J = null,
      C = null;
    for (const j of VEHS)
      if (j.patrol && j.ai === 'lane' && j.driver && hyp(j.x - PL.x, j.z - PL.z) < 130) {
        for (const c of VEHS)
          if (
            c !== j &&
            c.ai === 'lane' &&
            c.driver &&
            c.e === j.e &&
            c.d === j.d &&
            c.type !== 'bus' &&
            c.type !== 'police' &&
            !c.rider &&
            c.s - j.s > 7 &&
            c.s - j.s < 48 &&
            c.e.len - c.s > 34
          ) {
            J = j;
            C = c;
          }
      }
    if (!C) return false;
    const e = C.e,
      S = (D.stop = { car: C, jeep: J, man: null, k: 'pull', t: 0, e, d: C.d, s: C.s + 24 }),
      spot = (v, s) => {
        const o = laneAt(e, S.d, clamp(s, 2, e.len - 2), e.hw - v.S.hw - 0.35, {});
        return [o.x, o.z];
      };
    S.a = spot(C, S.s);
    S.b = spot(J, S.s - 9.5);
    for (const v of [C, J]) {
      v.ai = 'chase';
      v.keep = true;
      v.route = null;
    }
    J.siren = 0.6;
    C.turn = 1;
    const go = (v, w, dt) => {
      const f = (w[0] - v.x) * Math.sin(v.yaw) + (w[1] - v.z) * Math.cos(v.yaw),
        d = hyp(w[0] - v.x, w[1] - v.z);
      if (v.there || d < 1.8 || f < 0.4 || S.t > 13) {
        v.there = 1;
        G.stopJeep(v, dt);
        return Math.abs(v.v) < 0.3;
      }
      pathDrive(v, dt, w[0] + Math.sin(v.yaw) * 1.5, w[1] + Math.cos(v.yaw) * 1.5, Math.min(9, 2 + d * 0.5), false);
      return false;
    };
    C.there = J.there = 0;
    C.brain = (v, dt) => {
      S.ca = go(v, S.a, dt);
    };
    J.brain = (v, dt) => {
      S.jb = go(v, S.b, dt);
    };
    return true;
  }
  function stopEnd(hard) {
    const S = D.stop;
    if (!S) return;
    D.stop = null;
    const { car, jeep, man } = S;
    if (VEHS.includes(car) && car !== PL.on && car.ai === 'chase') {
      if (hard) {
        car.brain = null;
        car.keep = false;
        car.gone = true;
      } else toLane(car);
    }
    if (VEHS.includes(jeep) && jeep !== PL.on && !WANTED.units.includes(jeep)) {
      if (hard) {
        jeep.keep = false;
        jeep.gone = true;
      } else if (man && !man.gone && PEDS.includes(man) && man.st !== 'down' && WANTED.stars < 1) {
        jeep.deployed = true;
        jeep.crew = [man];
        jeep.kh = jeep.driver || KHAKI;
        jeep.outT = jeep.recall = jeep.aboard = 0;
        jeep.brain = G.waitCrew;
        jeep.siren = 0;
        man.duty = 'board';
        man.bT = 0;
      } else {
        jeep.brain = null;
        G.toPatrol(jeep);
      }
    }
    if (man && man.duty === 'event') {
      man.jeep = null;
      if (WANTED.stars > 0) {
        man.duty = 'chase';
        man.keep = true;
      } else G.settleBeat(man);
    }
  }
  function stopStep(dt) {
    const S = D.stop,
      { car, jeep } = S;
    S.t += dt;
    if (
      !VEHS.includes(car) ||
      !VEHS.includes(jeep) ||
      car === PL.on ||
      jeep === PL.on ||
      WANTED.stars > 0 ||
      car.hp < 20 ||
      S.t > 75 ||
      hyp(car.x - PL.x, car.z - PL.z) > 230
    )
      return stopEnd();
    if (S.k === 'pull' && S.ca && S.jb) {
      S.k = 'walk';
      S.t = 14;
      const w = G.doorOf(jeep, 1),
        p = (S.man = G.newOfficer(w[0], w[1], jeep.yaw, 'event', Object.assign({ jeep, sd: 1 }, G.seatLook(jeep, 1))));
      jeep.mateOut = true;
      p.y = groundAt(w[0], w[1], jeep.y0 + 0.5);
      G.getOut(p, jeep, 1);
      p.ev = (p, dt) => {
        const w = toWorld(car, -(car.S.hw + 0.55), (car.S.drv ? car.S.drv[2] : 0) + 0.15),
          m = toWorld(car, -(car.S.hw + 0.9), -car.S.hl - 0.8);
        if (!p.rnd) {
          if (G.footTo(p, m[0], m[1], 1.7, dt, 0.5) < 0.8) p.rnd = 1;
          return;
        }
        if (!p.arr && G.footTo(p, w[0], w[1], 1.6, dt, 0.3) > 0.55) return;
        p.arr = (p.arr || 0) + dt;
        p.sp = 0;
        p.yaw = dampA(p.yaw, car.yaw + PI / 2, 7, dt);
        p.st = p.arr % 3.4 < 2 ? 'talk' : 'listen';
        if (!p.s1 && p.arr > 0.5) {
          p.s1 = 1;
          evSay(p, 'Constable', G.pickR(PULL));
        }
        if (!p.s2 && p.arr > 4) {
          p.s2 = 1;
          evSay(p, 'Driver', G.pickR(SORRY));
        }
        if (p.arr > 8) stopEnd();
      };
    }
  }

  /* the ambulance: two people with a bag, a few minutes of attention, and the patient walks to the door on somebody's arm */
  const medic = (R, x, z, y, yaw) => {
    const p = newPerson(R, 0, x, y, z, yaw),
      o = p.o;
    Object.assign(o, {
      shirt: srgb('#eef1f2'),
      pant: srgb('#1d3a5f'),
      umb: null,
      bag: null,
      prop: null,
      hold: null,
      phone: 0,
      scarf: null,
      g: o.g ? [] : o.g,
    });
    for (const t of ['shirt', 'uncle', 'youth'])
      if (HUM.by && HUM.by[t]) {
        o.ty = t;
        o.k = 'm';
        break;
      }
    p.hp = 60;
    p.keep = true;
    p.med = 1;
    PEDS.push(p);
    return p;
  };
  function sosStart(p) {
    const q = G.lawRoad(105, 190);
    if (!q) return false;
    const own = !!VEH.ambulance,
      v = newVeh(own ? 'ambulance' : 'suv', q.x, q.z, q.yaw, {
        ai: 'chase',
        keep: true,
        driver: srgb('#e8ecee'),
        paint: srgb('#f6f7f8'),
        siren: 1,
      });
    v.y0 = v.y = groundAt(q.x, q.z, 30);
    v.lights = 1;
    VEHS.push(v);
    const S = (D.sos = { p, v, men: [], k: 'come', t: 0, tt: 0, own, by: p.hitBy === PL.on || (p.hitBy && p.hitBy.took) });
    p.sos = 1;
    p.keep = true;
    p.ko = 1e4;
    v.brain = sosDrive;
    return S;
  }
  function sosDrive(v, dt) {
    const S = D.sos;
    if (!S || S.v !== v) {
      v.keep = false;
      toLane(v);
      return;
    }
    const p = S.p,
      d = hyp(p.x - v.x, p.z - v.z);
    if (S.k === 'come') {
      v.siren = 1;
      if (d < 11 || (d < 34 && Math.abs(v.v) < 1 && (S.near = (S.near || 0) + dt) > 3.5)) {
        G.stopJeep(v, dt);
        if (Math.abs(v.v) < 0.5) {
          S.k = 'treat';
          S.t = 0;
          for (const s of [-1, 1]) {
            const w = G.doorOf(v, s),
              m = medic(RNG(rng() * 1e9), w[0], w[1], groundAt(w[0], w[1], v.y0 + 0.5), v.yaw);
            m.sd = s;
            m.brain = medBrain;
            G.getOut(m, v, s);
            S.men.push(m);
          }
          v.driver = null;
        }
        return;
      }
      if (d > 150) rejoin(v, d, dt);
      if (d > 26) followRoute(v, dt, p.x, p.z, 17);
      else pathDrive(v, dt, p.x, p.z, 7, d < 12);
      return;
    }
    if (S.k === 'go') {
      v.siren = 0;
      v.driver = v.driver || srgb('#e8ecee');
      D.sos = null;
      D.evT = 110 + rng() * 90;
      toLane(v);
      return;
    }
    G.stopJeep(v, dt);
    v.siren = 0.6;
  }
  function medBrain(p, dt) {
    const S = D.sos;
    if (p.st === 'down') {
      pedAI(p, dt);
      return;
    }
    if (p.step) return stepping(p, dt);
    if (p.stun > 0) {
      p.stun -= dt;
      p.sp = 0;
      return;
    }
    if (!S || !S.men.includes(p)) {
      p.brain = null;
      p.keep = false;
      p.mode = 'flee';
      p.fx = 1;
      p.fz = 0;
      p.tm = 1;
      return;
    }
    const q = S.p,
      a = q.rd ? [q.rd.P[0], q.rd.P[2]] : [q.x, q.z],
      e = p.sd,
      yaw = (q.yaw || 0) + PI / 2;
    if (S.k === 'treat') {
      const tx = a[0] + Math.sin(yaw) * 0.62 * e,
        tz = a[1] + Math.cos(yaw) * 0.62 * e;
      if (!p.kn) {
        if (G.footTo(p, tx, tz, 3.6, dt, 0.25) < 0.6) p.kn = 1;
        return;
      }
      p.sp = 0;
      p.st = 'kneel';
      p.yaw = dampA(p.yaw, Math.atan2(a[0] - p.x, a[1] - p.z), 8, dt);
      return;
    }
    if (S.k === 'walk') {
      /* one on each side of him */ const w = [q.x + Math.cos(q.yaw) * 0.62 * e, q.z - Math.sin(q.yaw) * 0.62 * e];
      G.footTo(p, w[0], w[1], 1.9, dt, 0.15);
      if (p.st === 'idle') p.yaw = dampA(p.yaw, q.yaw, 5, dt);
      return;
    }
    if (S.k === 'load') {
      const w = G.doorOf(S.v, e);
      p.bT = (p.bT || 0) + dt;
      if (G.footTo(p, w[0], w[1], 2.4, dt, 0.4) < 0.65 || (p.bT > 8 && G.unseen(p.x, p.z)) || p.bT > 20) G.getIn(p, S.v, e);
      return;
    }
    p.sp = 0;
    p.st = 'idle';
  }
  function patBrain(p, dt) {
    const S = D.sos;
    if (!S || S.p !== p) {
      p.brain = null;
      p.keep = false;
      return;
    }
    if (p.st === 'down') {
      p.up = (p.up ?? 0) + dt * 0.8;
      if (p.up > 0.95) {
        p.up = undefined;
        p.rd = null;
        p.st = 'idle';
        p.at = 0;
        S.k = 'walk';
        S.t = 0;
      }
      return;
    }
    const v = S.v,
      w = toWorld(v, 0, -v.S.hl - 0.7);
    p.lean = 0.16;
    if (G.footTo(p, w[0], w[1], 1.15, dt, 0.5) < 0.8 || S.t > 26) {
      p.gone = true;
      p.keep = false;
      p.lean = 0;
      S.k = 'load';
      S.t = 0;
      SND.door();
    }
  }
  function sosStep(dt) {
    const S = D.sos,
      p = S.p,
      v = S.v;
    S.t += dt;
    S.tt += dt;
    if (!VEHS.includes(v) || v === PL.on || v.hp < 10 || (S.k !== 'load' && (!PEDS.includes(p) || p.gone)) || S.tt > 130) return sosEnd();
    for (const m of S.men) if (m.st === 'down' && !m.gone && S.t > 20) return sosEnd();
    if (S.k === 'treat' && S.men.every(m => m.kn)) {
      S.w = (S.w || 0) + dt;
      if (S.w > 1.2 && !S.s1) {
        S.s1 = 1;
        evSay(p, 'Paramedic', S.by ? 'He will be fine. You, drive slowly. Please.' : 'Breathing, talking, complaining. He will be fine.');
      }
      if (S.w > 6 && p.brain !== patBrain) {
        p.ko = 6;
        p.up = 0;
        p.brain = patBrain;
      }
    }
    if (S.k === 'load' && (v.aboard || 0) >= S.men.filter(m => m.st !== 'down').length) {
      v.aboard = 0;
      S.k = 'go';
    }
  }
  function sosEnd(hard) {
    const S = D.sos;
    if (!S) return;
    D.sos = null;
    D.evT = 60;
    const p = S.p;
    if (PEDS.includes(p)) {
      p.keep = false;
      p.sos = 0;
      p.lean = 0;
      if (p.brain === patBrain) p.brain = null;
      if (p.st === 'down') p.ko = Math.min(p.ko, (p.at || 0) + 2);
    }
    for (const m of S.men)
      if (PEDS.includes(m)) {
        m.keep = false;
        if (hard) m.gone = true;
      }
    if (VEHS.includes(S.v) && S.v !== PL.on) {
      S.v.brain = null;
      S.v.keep = false;
      S.v.siren = 0;
      if (hard) S.v.gone = true;
      else if (S.v.driver) toLane(S.v);
      else {
        S.v.ai = 'parked';
        S.v.left = 0;
      }
    }
  }
  /* who hit him can pay for the treatment: that is remembered too */
  HOOK.act.push(() => {
    const S = D.sos;
    if (!S || !S.by || S.paid || PL.on || !S.men.length || !S.men.some(m => !m.gone && hyp(m.x - PL.x, m.z - PL.z) < 2.6)) return null;
    return {
      txt: 'Say sorry and pay for the treatment  ·  ₹200',
      fn: () => {
        if (PL.money < 200) {
          UI.toast('Not enough money');
          return;
        }
        S.paid = 1;
        PL.money -= 200;
        const P = PROFILE;
        if (P.crimes.runover) {
          P.crimes.runover--;
          if (!P.crimes.runover) delete P.crimes.runover;
          P.fines = Math.max(0, P.fines - 700);
        }
        SND.jingle('money');
        UI.say('Paramedic', 'That is decent of you. I will tell the control room it was an accident.', 3);
        if (WANTED.stars > 0 && WANTED.stars < 3) setWanted(0);
      },
    };
  });
  function ambient(dt, s) {
    if (D.stop) stopStep(dt);
    if (D.sos) sosStep(dt);
    if (!GAME.on || PL.dead || GAME.lock > 0 || tune.crowd <= 0) return;
    if ((D.vt = (D.vt || 0) - dt) < 0) {
      D.vt = 1;
      if (!D.sos && (D.sosT = (D.sosT || 0) - 1) < 0 && s < 3)
        for (const p of PEDS)
          if (
            p.st === 'down' &&
            p.hitBy &&
            (p.hurtK || 0) > 0.3 &&
            p.at > 1.2 &&
            !p.cop &&
            !p.foe &&
            !p.friend &&
            !p.hold &&
            !p.brain &&
            p.up === undefined &&
            hyp(p.x - PL.x, p.z - PL.z) < 90
          ) {
            if (sosStart(p)) D.sosT = 90;
            break;
          }
    }
    if (!D.stop && s < 1 && !GAME.active && !GAME.war && !(typeof EVT !== 'undefined' && EVT.on) && (D.evT -= dt) < 0) {
      D.evT = stopStart() ? 100 + rng() * 80 : 4;
    }
  }
  function eventsOff() {
    stopEnd(true);
    sosEnd(true);
  }
  Object.assign(D, { stopStart, stopEnd, sosStart, sosEnd, nodes });
  G.toLane = toLane;
  /* ---------- police posts, and the boards round places that want quiet ---------- */
  /* hospitals, schools and places of worship, all alike and without names: inside the ring nothing is thrown or fired */
  const ZONES = [
      [1010, -700, 62, 'hospital'],
      [356, -640, 55, 'hospital'],
      [300, 1700, 50, 'hospital'],
      [935, 320, 46, 'worship'],
      [820, 790, 40, 'worship'],
      [690, 1216, 42, 'worship'],
      [500, -1730, 48, 'worship'],
      [788, -1517, 48, 'worship'],
      [870, 60, 38, 'worship'],
      [-2640, -2080, 50, 'worship'],
      [-3150, -1180, 60, 'worship'],
      [-160, -1800, 42, 'worship'],
      [725, 130, 42, 'school'],
      [660, -880, 50, 'school'],
      [530, 590, 55, 'school'],
      [904, -1040, 45, 'school'],
      [420, 1480, 45, 'school'],
    ],
    ZNAME = { hospital: 'hospital', worship: 'place of worship', school: 'school' };
  /* the railway stations too, hall, forecourt and platforms, and everything under the street: nothing is thrown into a crowd that waits for its train */ const STQ =
      { k: 'station', n: 'railway station' },
    _hq = { L: null, s: 0, o: 0 },
    inStation = (x, z) => {
      if (typeof STN === 'undefined') return false;
      if (RAIL.ug || inHall(x, z, 24)) return true;
      const q = railAt(x, z, 14, _hq);
      if (q.L) for (const S of STN) if (S.L === q.L && q.s > S.conc0 - 32 && q.s < S.s1 + 12) return true;
      return false;
    };
  if (typeof STN !== 'undefined') for (const S of STN) S.conc0 = Math.min(S.s0, S.conc ? S.conc[0] : S.s0);
  G.quiet = ZONES.map(([x, z, r, k]) => ({ x, z, r, k, n: ZNAME[k] }));
  G.quietAt = (x, z) => {
    for (const q of G.quiet) if (Math.abs(q.x - x) < q.r && Math.abs(q.z - z) < q.r && hyp(q.x - x, q.z - z) < q.r) return q;
    return inStation(x, z) ? STQ : null;
  };
  const free4 = (x, z, yaw, hw, hd) => {
    const c = Math.cos(yaw),
      s = Math.sin(yaw);
    for (let u = -hw; u <= hw + 0.01; u += hw / 2)
      for (let w = -hd; w <= hd + 1.1; w += (hd * 2 + 1.1) / 4) {
        const X = x + u * c + w * s,
          Z = z - u * s + w * c;
        if (distSolid(X, Z, 0.16) || blockAt(X, Z) < 0) return false;
      }
    return true;
  };
  const flatB = (S, x, y, z, nx, nz, hw, hh, r, gl) => S.add(x, y, z, nz, -nx, hw, hh, r, gl);
  function boothGeo(i) {
    const g = new GB(2600),
      S = new SB();
    g.at(0, 0, 0, 0);
    g.mat(K.concrete, 0xbdb6a8, 0.7);
    g.box(-1.3, 0, -0.85, 1.3, 0.14, 0.85);
    /* lower walls blue, a white band, glass above */ g.mat(K.metal, 0x1b49a0, 0.45, 0.1);
    const W = 1.2,
      B = -0.75,
      F = 0.62,
      wall = (x0, z0, x1, z1, y0, y1) => g.box(Math.min(x0, x1), y0, Math.min(z0, z1), Math.max(x0, x1), y1, Math.max(z0, z1));
    wall(-W, F - 0.05, W, F, 0.14, 1.0);
    wall(-W, B, -W + 0.05, F, 0.14, 1.0);
    wall(W - 0.05, B, W, F, 0.14, 1.0);
    wall(-W, B, W, B + 0.05, 0.14, 2.45);
    g.mat(K.metal, 0xf2f3f2, 0.45);
    wall(-W - 0.005, F - 0.045, W + 0.005, F + 0.008, 0.82, 0.94);
    wall(-W - 0.008, B, -W + 0.045, F, 0.82, 0.94);
    wall(W - 0.045, B, W + 0.008, F, 0.82, 0.94);
    g.mat(K.metal, 0xd9dcdc, 0.4, 0.3);
    for (const [x, z] of [
      [-W, F],
      [W, F],
      [-W, B],
      [W, B],
      [0, F],
    ])
      if (x || z) g.box(x - 0.035, 1.0, z - 0.035, x + 0.035, 2.45, z + 0.035);
    g.mat(K.metal, 0xb9bfc2, 0.3, 0.6);
    g.box(-W - 0.04, 1.0, F - 0.1, W + 0.04, 1.045, F + 0.3);
    /* side panes */ g.mat(K.plain, 0x8fb0b6, 0.08, 0.1);
    for (const s of [-1, 1]) g.box(s * (W - 0.02) - 0.006, 1.05, B + 0.06, s * (W - 0.02) + 0.006, 2.35, F - 0.06);
    /* roof, tube light, lamps */ g.mat(K.corrugated, 0x9fb4c4, 0.5);
    g.box(-W - 0.28, 2.45, B - 0.16, W + 0.28, 2.52, F + 0.46);
    g.mat(K.metal, 0x17386f, 0.4);
    g.box(-W - 0.3, 2.4, F + 0.4, W + 0.3, 2.54, F + 0.47);
    g.mat(K.plain, 0xf4fbff, 0.3, 0, 0.9);
    g.box(-0.55, 2.36, -0.1, 0.55, 2.4, -0.04);
    g.mat(K.plain, 0xff2a1a, 0.3, 0, 0.8);
    g.dome(-0.35, 2.95, 0.1, 0.09, 0.15, 8, 3);
    g.mat(K.plain, 0x2a6bff, 0.3, 0, 0.8);
    g.dome(0.35, 2.95, 0.1, 0.09, 0.15, 8, 3);
    g.mat(K.metal, 0x23262b, 0.5, 0.4);
    g.box(-0.55, 2.52, 0, 0.55, 2.95, 0.06);
    /* inside: desk with registers, a wall fan, a calendar. Outside: bench and a water pot */ g.mat(K.wood, 0x7a5636, 0.6);
    g.box(-0.95, 0.14, -0.05, 0.15, 0.92, 0.45, 'd');
    g.mat(K.plain, 0xb23a2a, 0.7);
    g.box(-0.8, 0.92, 0.06, -0.42, 0.98, 0.36);
    g.mat(K.plain, 0x2f5b3f, 0.7);
    g.box(-0.78, 0.98, 0.08, -0.46, 1.03, 0.34);
    g.mat(K.plain, 0xf1ead6, 0.8);
    g.box(-0.3, 0.92, 0.06, 0.02, 0.935, 0.34);
    g.mat(K.metal, 0x2e3338, 0.4, 0.5);
    g.cyl(0.75, 1.9, B + 0.12, 0.19, 1.94, 0.19, 12);
    g.mat(K.plain, 0xefe6cc, 0.8);
    g.box(-0.25, 1.45, B + 0.05, 0.15, 1.95, B + 0.06);
    g.mat(K.wood, 0x8a6a48, 0.7);
    g.box(W + 0.12, 0.4, -0.62, W + 0.52, 0.45, 0.52);
    g.mat(K.metal, 0x31363c, 0.5, 0.4);
    for (const z of [-0.5, 0.4]) for (const x of [W + 0.16, W + 0.48]) g.box(x - 0.02, 0, z - 0.02, x + 0.02, 0.4, z + 0.02);
    g.mat(K.brick, 0xb0603a, 0.8);
    g.lathe(
      -W - 0.32,
      -0.35,
      [
        [0.05, 0],
        [0.17, 0.08],
        [0.2, 0.24],
        [0.12, 0.38],
        [0.13, 0.42],
      ],
      12,
    );
    flatB(S, 0, 2.74, F + 0.48, 0, 1, 1.18, 0.19, BUV.post(i), 0.55);
    flatB(S, 0, 2.74, B - 0.17, 0, -1, 1.18, 0.19, BUV.post(i), 0.4);
    flatB(S, -W - 0.012, 0.6, -0.06, -1, 0, 0.6, 0.2, BUV.strip, 0.08);
    flatB(S, W + 0.012, 0.6, -0.06, 1, 0, 0.6, 0.2, BUV.strip, 0.08);
    flatB(S, 0, 0.58, F + 0.006, 0, 1, 0.8, 0.2, BUV.strip, 0.1);
    flatB(S, 0.62, 1.58, B + 0.052, 0, 1, 0.5, 0.34, BUV.note, 0.2);
    return [g.geo(), S.geo()];
  }
  HOOK.load.push(async () => {
    G.STATIONS.forEach((st, i) => {
      const s0 = sidewalkNear(st.x, st.z);
      let f = null;
      for (let r = 0; r < 80 && !f; r += 4)
        for (const e of [1, -1]) {
          const w = sidewalkNear(s0[0] + Math.cos(s0[2]) * r * e, s0[1] - Math.sin(s0[2]) * r * e, 40);
          for (let b = 2.3; b > 0.5; b -= 0.3) {
            const x = w[0] - Math.sin(w[2]) * b,
              z = w[1] - Math.cos(w[2]) * b;
            if (free4(x, z, w[2], 1.55, 0.8)) {
              f = [x, z, w[2]];
              break;
            }
          }
          if (f) break;
        }
      if (!f) f = [s0[0], s0[1], s0[2]];
      const [x, z, yaw] = f,
        y = groundAt(x, z, 1),
        [g, b] = boothGeo(i),
        q = new THREE.Group(),
        m = new THREE.Mesh(g, MAT.kit),
        n = new THREE.Mesh(b, D.m.board);
      m.castShadow = m.receiveShadow = true;
      q.add(m, n);
      q.position.set(x, y, z);
      q.rotation.y = yaw;
      q.visible = false;
      scene.add(q);
      addSolid(x, z, 1.25, 0.78, yaw, 2.6);
      const c = Math.cos(yaw),
        s = Math.sin(yaw);
      st.x = x;
      st.z = z;
      st.yaw = yaw;
      st.y = y;
      st.q = q;
      st.desk = [x - 0.1 * c - 0.28 * s, z + 0.1 * s - 0.28 * c];
      st.at = [x + s * 1.35, z + c * 1.35];
      st.gate = [x + s * 1.9, z + c * 1.9, yaw + PI];
      st.m = marker(st.at[0], st.at[1], { r: 1.2, icon: 'P', label: st.n, col: [0.35, 0.6, 1.8], hide: true });
      D.booths.push(st);
      if (typeof EXTRA_LIGHTS !== 'undefined') EXTRA_LIGHTS.push([x + s * 0.9, z + c * 0.9, 0.5, 7, 0]);
    });
    /* four boards round every quiet place, on the pavement, facing whoever comes */ const g = new GB(4000),
      S = new SB();
    for (const Z of G.quiet) {
      let n = 0;
      for (let k = 0; k < 8 && n < 4; k++) {
        const a = (k / 8) * TAU + 0.3,
          w = sidewalkNear(Z.x + Math.sin(a) * Z.r * 0.92, Z.z + Math.cos(a) * Z.r * 0.92, 24),
          d = hyp(w[0] - Z.x, w[1] - Z.z);
        if (blockAt(w[0], w[1]) < 0 || d > Z.r + 14 || d < Z.r * 0.5 || (Z.b || (Z.b = [])).some(q => hyp(q[0] - w[0], q[1] - w[1]) < 22))
          continue;
        const x = w[0] + Math.sin(w[2]) * 0.85,
          z = w[1] + Math.cos(w[2]) * 0.85;
        if (distSolid(x, z, 0.3)) continue;
        Z.b.push([x, z]);
        n++;
        const y = groundAt(x, z, 1),
          yw = w[2] + PI / 2;
        g.at(x, y, z, yw);
        g.mat(K.metal, 0x8f979c, 0.45, 0.5);
        g.tube(
          [
            [0, 0, 0],
            [0, 2.55, 0],
          ],
          0.032,
          7,
        );
        g.mat(K.metal, 0xd8dcdc, 0.5, 0.3);
        g.box(-0.36, 1.98, 0.034, 0.36, 2.52, 0.05);
        const nx = Math.sin(yw),
          nz = Math.cos(yw);
        S.add(x + nx * 0.054, y + 2.25, z + nz * 0.054, nz, -nx, 0.35, 0.262, BUV.quiet, 0.05);
        S.add(x - nx * 0.036, y + 2.25, z - nz * 0.036, -nz, nx, 0.35, 0.262, BUV.quiet, 0.05);
        addPost(x, z, 0.06, 2.6);
      }
    }
    if (S.v) {
      const m = new THREE.Mesh(g.geo(), MAT.kit),
        n = new THREE.Mesh(S.geo(), D.m.board);
      m.castShadow = true;
      m.frustumCulled = n.frustumCulled = false;
      D.qm = [m, n];
      scene.add(m, n);
    }
    /* the roof bar and side boards that make an ambulance of a white car, until there is a real one */ {
      const g = new GB(200),
        S = new SB();
      g.at(0, 0, 0, 0);
      g.mat(K.plain, 0x2a6bff, 0.3, 0, 0.7);
      g.box(-0.42, 0, -0.09, -0.05, 0.1, 0.09);
      g.mat(K.plain, 0xff3a22, 0.3, 0, 0.7);
      g.box(0.05, 0, -0.09, 0.42, 0.1, 0.09);
      g.mat(K.metal, 0xe8eaea, 0.4, 0.2);
      g.box(-0.05, 0, -0.1, 0.05, 0.09, 0.1);
      for (const s of [-1, 1]) S.add(s * 1.0, -0.92, -0.35, 0, -s, 0.78, 0.2, BUV.amb, 0.1);
      D.ab = new THREE.Group();
      D.ab.add(new THREE.Mesh(g.geo(), MAT.kit), new THREE.Mesh(S.geo(), D.m.board));
      D.ab.visible = false;
      scene.add(D.ab);
    }
  });
  /* the man at the window */
  function deskBrain(p, dt) {
    const st = p.post_,
      d = hyp(PL.x - p.x, PL.z - p.z);
    p.sp = 0;
    p.y = st.y + 0.14;
    p.x = st.desk[0];
    p.z = st.desk[1];
    const near = d < 4;
    p.yaw = dampA(p.yaw, near ? Math.atan2(PL.x - p.x, PL.z - p.z) : st.yaw + Math.sin(GAME.t * 0.3) * 0.35, 4, dt);
    p.st = near && Math.sin(GAME.t * 0.8) > 0.1 ? 'talk' : 'idle';
  }
  HOOK.sim.push(dt => {
    if ((D.bT = (D.bT || 0) - dt) > 0) return;
    D.bT = 0.5;
    for (const st of D.booths) {
      const d = hyp(st.x - PL.x, st.z - PL.z);
      st.q.visible = d < [170, 230, 300, 380][Q.level];
      if (!MARK.list.includes(st.m)) MARK.list.push(st.m);
      st.m.hide = !(PROFILE.fines > 0);
      if (d < 60 && (!st.man || !PEDS.includes(st.man))) {
        const p = (st.man = newPerson(RNG((4001 + st.x) | 0), 'police', st.desk[0], st.y + 0.14, st.desk[1], st.yaw));
        p.o.prop = null;
        p.weapon = null;
        Object.assign(p, { hold: true, keep: true, desk: 1, brain: deskBrain, post_: st, hp: 90, mode: 'keep' });
        PEDS.push(p);
      } else if (d > 100 && st.man) {
        st.man.gone = true;
        st.man.keep = false;
        st.man = null;
      }
    }
  });
  HOOK.act.push(() => {
    if (PL.on || PL.dead || GAME.active) return null;
    for (const st of D.booths)
      if (hyp(st.at[0] - PL.x, st.at[1] - PL.z) < 1.7) {
        const f = PROFILE.fines;
        return {
          txt: f > 0 ? st.n + '  ·  fines ₹' + f : st.n + '  ·  see your file',
          fn: () => {
            if (typeof policeFile === 'function') policeFile(st);
            else payFines();
          },
        };
      }
    return null;
  });
  /* the ambulance's board rides along */
  HOOK.draw.push(() => {
    const S = D.sos,
      v = S && !S.own ? S.v : null;
    if (!D.ab) return;
    D.ab.visible = !!v;
    if (v) {
      D.ab.position.set(v.x, v.y + v.S.h + 0.01, v.z);
      D.ab.rotation.set(v.pitch || 0, v.yaw, v.roll || 0, 'YXZ');
      D.ab.children[1].scale.x = v.S.hw / 0.98;
    }
  });
  (HOOK.reset = HOOK.reset || []).push(() => {
    G.clear(true);
    D.evT = 60;
    D.sosT = 0;
  });
  return { LAWGEAR: D, roadblockAt, burstTyre, mendTyres };
})();
