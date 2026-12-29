/* full regression with the simulated player. ONLY=s1,m1,foot picks parts:
     s1            the first mission of the campaign (M01): "New game", closed and continued on the platform, up the stairs on his own feet, home by road, the garage, won
     s2 to s5      the next four (M02 fares, M03 the garage, M04 four crates, M05 the night of the meters), each from its star to its end. s1,s2,s3,s4,s5 plays them in a row
                   as one game; one of them alone begins in a game in which the earlier ones are done
     m1 to m5      the first five of the old missions, today "The Corners" (STORY.c1 to c12, counted by CANON.corners()), reached the way somebody meets them who comes with an old save
     m6 raid       the war for the sixth corner, a crew that comes back
     fare race lap cars foot police save sea pad tod     a fare, the race, a whole lap, every vehicle, running and jumping, police, saving (also a save from before the campaign), swimming, controller, day times */
module.exports = async ({ ev, shot, p }) => {
  const A = require('./auto.js');
  await ev(A);
  const R = [];
  const ok = async (n, v, d = '') => {
    const fx = await ev(() =>
      JSON.stringify([+finalPass.uniforms.uFade.value.toFixed(2), !!GAME.fade, GAME.paused, PL.dead, +EYE.a.toFixed(2)]),
    );
    R.push([n, !!v, d]);
    console.log((v ? 'PASS' : 'FAIL') + '  ' + n + '  ' + d + (process.env.FX ? '   ' + fx : ''));
  };
  const only = (process.env.ONLY || '').split(',').filter(Boolean),
    want = n => !only.length || only.includes(n),
    J = async () => Object.assign(JSON.parse(await ev(() => info())), { why: await ev(() => (window.WHYS || []).slice(-3)) });
  const heal = () =>
    ev(() => {
      if (PL.on) PL.on.hp = Math.max(PL.on.hp, 70);
      PL.hp = Math.max(PL.hp, 70);
      WANTED.heat = 0;
    });
  const drive = async (n, cond) => {
    let last = '',
      same = 0;
    for (let i = 0; i < n; i++) {
      await heal();
      const r = await ev(() => {
        const m = (FARE.st ? FARE.m : null) || MARK.list.find(q => q.icon === 'M' && !q.hide);
        if (m && PL.on && (!AUTO || AUTO.x !== m.x || AUTO.z !== m.z)) AUTO = { x: m.x, z: m.z, top: 15 };
        if (!m) AUTO = null;
        const x = PL.x,
          z = PL.z;
        step(4);
        /* stuck in a jam: do what a player does, use another street */ if (
          PL.on &&
          AUTO &&
          hyp(PL.x - x, PL.z - z) < 1.5 &&
          hyp(AUTO.x - PL.x, AUTO.z - PL.z) > 12
        ) {
          window.JAM = (window.JAM || 0) + 1;
          if (JAM > 2) {
            const v = PL.on,
              s = roadSpot(v.x + (rng() - 0.5) * 60, v.z + (rng() - 0.5) * 60, 70, 3);
            v.x = s.x;
            v.z = s.z;
            v.yaw = s.yaw;
            v.vx = v.vz = v.v = 0;
            AUTO.r = null;
            JAM = 0;
          }
        } else window.JAM = 0;
        return info();
      });
      const j = JSON.parse(r);
      if (process.env.TRACE) console.log('  ', r);
      if (cond(j)) return j;
      if (j.obj !== last) {
        last = j.obj;
      }
    }
    return null;
  };
  /* rgOld(n): the campaign is behind him and n of the old missions are done. rgFree(): everything is open */
  await ev(() => {
    window.NOPROLOGUE = 1;
    window.rgOld = n => {
      if (PL.on) exitVehicle(true);
      if (FARE.st) cancelFare('');
      AUTO = null;
      if (GAME.active) failMission('x');
      MIS.again = null;
      MIS.from = 0;
      CAMP.run = null;
      CANON.load({ v: 1, cor: n });
      JOBS.done.clear();
      GAME.mission = STORY.length;
      missionMarker();
    };
    window.rgFree = () => {
      GAME.mission = 99;
      CANON.corners(12);
      missionMarker();
    };
    const f = info;
    info = () => {
      const j = JSON.parse(f());
      j.mis = CANON.corners();
      return JSON.stringify(j);
    };
  });
  /* the camera belongs to him: whoever sees it further than 14 m away while he walks has found a fault */
  await ev(() => {
    window.CAMBAD = null;
    const uc = updateCamera;
    updateCamera = dt => {
      uc(dt);
      if (
        !GAME.on ||
        GAME.fade ||
        PL.on ||
        PL.ride ||
        PL.dead ||
        PL.chute ||
        (CINE && (CINE.on || CINE.S || CINE.solo)) ||
        (typeof PANEL !== 'undefined' && PANEL.on)
      )
        return;
      const c = camera.position,
        d = Math.hypot(c.x - PL.x, c.y - PL.y, c.z - PL.z);
      if (d > 14 && !CAMBAD) CAMBAD = [d, PL.x, PL.y, PL.z, c.x, c.y, c.z].map(v => +v.toFixed(1));
    };
  });
  await ev(() => {
    startGame(false);
    step(1);
  });
  /* ---------- s1: M01 "Last Stop, Home" as a player does it. What he cannot do is not done for him, so the first FAIL is the one to look at ---------- */
  const story = ['s1', 's2', 's3', 's4', 's5'].filter(want);
  if (story.length) {
    await ev(() => {
      window.s1at = () => [PL.x, PL.y, PL.z].map(v => +v.toFixed(1)).join(' ') + ' "' + (UI.ot || '') + '"';
      window.s1wait = (re, s) => {
        let n = 0;
        while (n++ < s * 10 && !re.test(UI.ot || '')) step(0.1);
        return re.test(UI.ot || '');
      };
      /* on his own feet along points [x, z, how near]. Where something stands in the way he steps aside, four times at most. '' or where he is stuck */
      window.s1walk = P => {
        for (const [i, p] of P.entries()) {
          let n = 0,
            a = 0,
            x = PL.x,
            z = PL.z;
          while (hyp(p[0] - PL.x, p[1] - PL.z) > (p[2] || 0.6)) {
            CAM.yaw = Math.atan2(p[0] - PL.x, p[1] - PL.z);
            KEY.KeyW = true;
            PL.hp = 100;
            WANTED.heat = 0;
            step(1 / 30);
            if (++n % 60 === 0) {
              const still = hyp(x - PL.x, z - PL.z) < 0.5;
              if (still && a++ < 4) {
                KEY.KeyW = false;
                const k = a & 1 ? 'KeyD' : 'KeyA';
                KEY[k] = true;
                step(a > 2 ? 1.3 : 0.7);
                KEY[k] = false;
              } else if (still) {
                KEY.KeyW = false;
                return ' STUCK before point ' + i + ' (' + p[0].toFixed(1) + ', ' + p[1].toFixed(1) + ') at ' + s1at();
              }
              x = PL.x;
              z = PL.z;
            }
            if (n > 3000 || CINE.S || !GAME.active) break;
          }
        }
        KEY.KeyW = false;
        step(0.3);
        return '';
      };
      /* the prompt in front of him, if it is the right one */
      window.s1key = (re, k) => {
        if (k) {
          /* he looks at the thing itself, from where he stands */ const q = GRJ.at(k);
          PL.yaw = CAM.yaw = Math.atan2(q[0] + Math.sin(q[3]) - PL.x, q[2] + Math.cos(q[3]) - PL.z);
        }
        step(0.2);
        findAction();
        let a = GAME.act;
        if (!a) for (const f of HOOK.act) if ((a = f())) break;
        if (!a || !re.test(a.txt)) return ' no prompt ' + re + ' but ' + (a ? a.txt : 'none') + ' at ' + s1at();
        a.fn();
        return '';
      };
      window.s1in = (...P) => P.map(([u, v, r]) => [...GRJ.w(u, v), r || 0.5]);
    });
  }
  if (want('s1')) {
    let r = await ev(() => {
      const new_ = s1wait(/Find Imran/, 30);
      step(1);
      const a = [PL.x, PL.z];
      if (!new_) return ' ' + s1at();
      if (GAME.active) failMission('x');
      MIS.again = null;
      MIS.from = 0;
      step(0.5);
      startGame(true);
      if (!s1wait(/Find Imran/, 8)) return ' did not go on ' + s1at();
      step(1.5);
      return MIS.k === 1 && PL.y < -3 && hyp(PL.x - a[0], PL.z - a[1]) < 6 /* the platform is crowded, he gets pushed */
        ? ''
        : ' continued at another place ' + s1at();
    });
    await ok('Campaign M01: "New game" stands on platform two of Marine Lines, closed there and continued there', !r, r);
    r = await ev(() => {
      const S = STID.ML,
        L = S.L,
        [a, b] = S.conc,
        F = ML1.foot,
        q = {},
        at = (s, o, n) => {
          L.at(s, o, q);
          return [q.x, q.z, n];
        };
      let best = 1e9,
        fs = 0,
        fo = 0;
      for (let s = b - 7; s < b + 58; s += 0.5)
        for (let o = -8; o < 8; o += 0.5) {
          const p = at(s, o),
            d = hyp(p[0] - F[0], p[1] - F[1]);
          if (d < best) {
            best = d;
            fs = s;
            fo = o;
          }
        }
      const P = [];
      for (let s = S.stop + 6.5 * COLEN - 10; s > fs + 5; s -= 10) P.push(at(s, -2.6, 1));
      P.push([...F, 1], at(b - 1, fo, 0.8));
      let w = s1walk(P);
      if (w || PL.y < -0.6) return ' on the platform or the stairs' + w + ' ' + s1at();
      /* round the ticket counter, out to the street, over to the car that coughs */ const l = L.L(b),
        e = L.E(b),
        o = (l + e) / 2 + 4.5,
        m = MARK.list.find(k => k.label === 'Imran');
      if (!m) return ' no mark on Imran';
      w = s1walk([at(b - 7, o, 0.8), at(a - 1.1, o, 0.8), [m.x + 0.5, m.z + 0.5, 2.5]]);
      if (w) return ' in the hall' + w;
      return s1wait(/Get in on/, 30) && hyp(PL.x - GAME.taxi.x, PL.z - GAME.taxi.z) < 3 ? '' : ' he does not stand at the car ' + s1at();
    });
    await ok(
      'Campaign M01: on foot along the platform, up the stairs, through the hall, to Imran',
      !r,
      r || (await ev(() => Math.round(MIS.t) + ' s')),
    );
    r = await ev(() => {
      onKey('KeyF');
      let n = 0;
      while (n++ < 60 && PL.on !== GAME.taxi) step(0.1);
      if (PL.on !== GAME.taxi) return ' F does not take his car ' + s1at();
      step(0.3);
      let jam = 0,
        t = 0;
      const h = GRJ.at('kerb'),
        t0 = MIS.t;
      n = 0;
      while (n++ < 12600 && MIS.k < 3 && GAME.active) {
        const V = MARK.list.find(q => q.label === 'J S S Road'),
          R = UI.routeFor,
          to = R && R === V && hyp(PL.x - V.x, PL.z - V.z) > 30 ? V : { x: h[0], z: h[2] };
        if (!CINE.S && PL.on) {
          if (!AUTO || AUTO.x !== to.x) AUTO = { x: to.x, z: to.z, top: 11 };
          if (to !== V && hyp(PL.x - to.x, PL.z - to.z) < 6) {
            AUTO = null;
            PL.on.vx *= 0.8;
            PL.on.vz *= 0.8;
            PL.on.v *= 0.8;
          }
          if (PL.on.v < 0.6) {
            if ((t += 1 / 30) > 9) {
              t = 0;
              jam++;
              const s = roadSpot(PL.x + (rng() - 0.5) * 26, PL.z + (rng() - 0.5) * 26, 70, 3);
              Object.assign(PL.on, { x: s.x, z: s.z, yaw: s.yaw });
              AUTO = null;
            }
          } else t = 0;
        }
        PL.hp = 100;
        WANTED.heat = 0;
        step(1 / 30);
      }
      AUTO = null;
      return MIS.k >= 3
        ? Math.round(MIS.t - t0) + ' s, moved out of a jam ' + jam + ' times, ' + MIS.bumps + ' bumps'
        : ' did not get home ' + s1at();
    });
    await ok('Campaign M01: home by road, past the blue fence, Imran beside him', !/^ /.test(r), r);
    r = await ev(() => {
      if (!s1wait(/lift the shutter/, 30)) return ' no key ' + s1at();
      step(2);
      let n = 0;
      while (!RG.ready && n++ < 200) step(0.1);
      const W = (w, k, re, s) => {
        const x = s1walk(s1in(...w)) || s1key(re, k);
        step(s);
        return x;
      };
      let x =
        W(
          [
            [-3, 0.9],
            [-1.25, 1.1, 0.4],
          ],
          'bay',
          /Lift the shutter/,
          4,
        ) ||
        (RATHOD.sh[0].k > 0.9 ? '' : ' the shutter is still down') ||
        W(
          [
            [-1.25, -1.3, 0.4],
            [-2.3, -1, 0.45],
          ],
          'switch',
          /Main switch/,
          6,
        ) ||
        (LIFE.torch ? '' : ' the phone gives no light');
      if (x) return x;
      x =
        W(
          [
            [-0.6, -2.4],
            [2.75, -2.2],
          ],
          'rani',
          /sheet/,
          4.5,
        ) ||
        W(
          [
            [4.6, -3.9],
            [6.9, -4.6],
            [7.05, -4.9],
          ],
          'stool',
          /stool/,
          4.5,
        ) ||
        W(
          [
            [7, -6.6],
            [7.75, -7.5],
          ],
          'board',
          /board/,
          4.5,
        );
      if (x) return x;
      /* the calendar and the photograph hang side by side: whichever he gets first, then the other one */ let near = [
        [7, -4.3],
        [5.05, -2.7],
        [6.3, -2.2],
      ];
      for (const k of ['calendar', 'photo', 'calendar', 'photo']) {
        if (GRJ.seen()[k === 'photo' ? 'ph' : 'cal']) continue;
        x = W([...near, k === 'photo' ? [8.45, -1.55, 0.3] : [8.35, -0.9, 0.3]], k, /calendar|Baba|small lamp/, 4.5);
        if (x) return x;
        near = [];
      }
      if (leftSeen() < 5) return ' has seen only ' + leftSeen() + ' of the five things';
      n = 0;
      while (n++ < 600 && MIS.k < 5) step(0.1);
      step(3);
      if (MIS.k < 5) return ' the first customer did not come ' + s1at();
      x = W(
        [
          [-1.25, 1.2],
          [2.75, 1],
        ],
        'notice',
        /Read the notice/,
        1,
      );
      if (x) return x;
      if (!PANEL.on) return ' the notice does not open';
      closePanel();
      step(4);
      x = W(
        [
          [-1.25, 1.2],
          [-1, -1.6],
          [4.4, -3.9],
          [5.05, -2.7],
          [6.3, -2.2],
        ],
        'ledger',
        /ledger/,
        1,
      );
      if (x) return x;
      if (!PANEL.on) return ' the ledger does not open';
      for (let i = 0; PANEL.on && i < (PANEL.o.tabs || [0]).length && !CINE.S; i++) {
        if (PANEL.o.tabs) panelGoTab(i);
        for (let j = 0; PANEL.on && j < PANEL.L.length && !CINE.S; j++) {
          panelPick(j);
          step(1.2);
        }
      }
      return '';
    });
    await ok('Campaign M01: the garage in the dark. Shutter, switch, five things, first customer, notice, ledger', !r, r);
    r = await ev(() => {
      let n = 0;
      while (n++ < 400 && GAME.active) step(0.1);
      step(3);
      return [GAME.mission, PL.money, CANON.knows('address'), CINE.all.size, GAME.lock > 0, !!ACTI.white, !!LIFE.torch, WX.auto === true];
    });
    await ok(
      'Campaign M01: won, paid once, nothing left behind',
      r[0] === 1 && r[1] === 2700 && r[2] >= 2 && !r[3] && !r[4] && !r[5] && !r[6] && r[7],
      JSON.stringify(r),
    );
  }
  /* ---------- s2 to s5: the next four missions. He walks to things and people, holds the key while his hands work, gets in and out by the door, drives along the road, answers with the
    second answer. Where he sticks he is put there, and it is counted ---------- */
  if (story.some(k => k !== 's1')) {
    await ev(() => {
      const P = (window.regP = {
        t: 0,
        F: 0,
        still: 0,
        jam: 0,
        put: 0,
        w: null,
        hands: 0,
        out: false,
        /* the prompt in front of him, if it is the right one */
        act(re) {
          if (P.t > 0) return false;
          P.t = 0.8;
          findAction();
          let a = GAME.act;
          if (!a) for (const f of HOOK.act) if ((a = f())) break;
          if (!a || !a.fn || (re && !re.test(a.txt))) return false;
          a.fn();
          return true;
        },
        /* one step towards x, z on foot; true = he is there */
        walk(x, z, r) {
          const d = hyp(x - PL.x, z - PL.z);
          if (d < r) {
            KEY.KeyW = KEY.KeyA = KEY.KeyD = false;
            P.w = null;
            return true;
          }
          if (!P.w || P.w.x !== x || P.w.z !== z) P.w = { x, z, n: 0, c: 0, side: 0, px: PL.x, pz: PL.z };
          const w = P.w;
          CAM.yaw = Math.atan2(x - PL.x, z - PL.z);
          if (w.side > 0) {
            KEY.KeyW = false;
            KEY[w.c & 1 ? 'KeyD' : 'KeyA'] = --w.side > 0;
            return false;
          }
          KEY.KeyA = KEY.KeyD = false;
          KEY.KeyW = true;
          if (++w.n % 45) return false;
          if (hyp(w.px - PL.x, w.pz - PL.z) < 0.4) {
            if (++w.c > 6) {
              KEY.KeyW = false;
              P.put++;
              PL.x = x;
              PL.z = z;
              PL.y = Math.max(0, groundAt(x, z, 0.5));
              syncPerson();
              return true;
            }
            w.side = w.c > 2 ? 34 : 20;
          }
          w.px = PL.x;
          w.pz = PL.z;
          return false;
        },
        /* to a thing of the garage, look at it, press */
        use(k, re) {
          const q = GRJ.at(k);
          if (P.walk(q[0], q[2], 0.45)) {
            PL.yaw = CAM.yaw = q[3];
            P.act(re);
          }
        },
        door(v) {
          const q = toWorld(v, -(v.S.hw + 0.7), v.S.drv ? v.S.drv[2] : 0);
          if (P.walk(q[0], q[1], 0.8) && P.F-- <= 0) {
            P.F = 90;
            onKey('KeyF');
          }
        },
        leave() {
          const v = PL.on;
          AUTO = null;
          v.vx = v.vz = v.v = 0;
          if (P.F-- <= 0) {
            P.F = 60;
            onKey('KeyF');
          }
        },
        /* along the road to m; r = how near he stops. After nine seconds of standing he takes another street, as a player would */
        drive(m, top, r = 6) {
          const v = PL.on;
          if (!v) return;
          if (hyp(m.x - PL.x, m.z - PL.z) < r) {
            AUTO = null;
            v.vx = v.vz = v.v = 0;
            return;
          }
          if (!AUTO || AUTO.x !== m.x || AUTO.z !== m.z) AUTO = { x: m.x, z: m.z, top };
          if (Math.abs(v.v) > 0.6) P.still = 0;
          else if ((P.still += 1 / 30) > 9) {
            P.still = 0;
            P.jam++;
            const s = roadSpot(PL.x + (rng() - 0.5) * 26, PL.z + (rng() - 0.5) * 26, 70, 3);
            Object.assign(v, { x: s.x, z: s.z, yaw: s.yaw });
            AUTO = null;
          }
        },
        mark: () => MARK.list.filter(q => q.icon === 'M' && !q.hide && !STORY.some(k => k.mk === q)).pop(),
      });
      P.play = {
        M02(o) {
          const m = P.mark();
          if (!PL.on) {
            AUTO = null;
            if (/Back to the cab/.test(o) && M02.c) P.door(M02.c.cab);
          } else if (m) P.drive(m, /gently/.test(o) ? 7 : 12);
          else AUTO = null;
        },
        M03(o) {
          const v = GAME.taxi,
            k = Object.keys(RATHOD.use).find(q => q !== 'case');
          if (RG.work) {
            KEY.KeyE = ++P.hands % 8 < 5;
            return;
          }
          KEY.KeyE = false;
          if (k && !PL.on) return P.use(k);
          if (/Get in|Back to Rani/.test(o)) return P.door(v);
          if (!PL.on) return;
          /* out of the bay by the pedal, then by the road */ if (!P.out) {
            const q = GRJ.w(2.75, 5.4),
              b = GRJ.xz('bay2');
            KEY.KeyW = true;
            if (hyp(PL.x - q[0], PL.z - q[1]) < 1.8 || hyp(PL.x - b[0], PL.z - b[1]) > 9.5) {
              KEY.KeyW = false;
              P.out = true;
            }
            return;
          }
          const m = P.mark();
          if (m) P.drive(m, 12);
        },
        M04(o) {
          const v = GAME.taxi;
          if (/crates/.test(o)) {
            const s = M04.spot(M04.ids.find(q => !MIS.x.got.includes(q))),
              f = spotAt(s[0], s[1], s[2])(0, 1.2),
              d = hyp(PL.x - f[0], PL.z - f[1]);
            if (PL.on) {
              const k = kerbAt(f);
              if (hyp(PL.x - k.x, PL.z - k.z) < 7 || d < 9) P.leave();
              else P.drive(k, 11, 5);
            } else if (d > 70 && hyp(PL.x - v.x, PL.z - v.z) < 60) P.door(v);
            else if (P.walk(f[0], f[1], 0.5)) {
              PL.yaw = CAM.yaw = s[2] + PI;
              P.act(/Talk/);
            }
          } else if (/^(Put|Carry) the crate/.test(o)) {
            const cart = /Carry/.test(o),
              c = GRJ.w(...M04.at),
              y = GRJ.yaw,
              q = cart ? [c[0] + Math.sin(y) * 1.4, c[1] + Math.cos(y) * 1.4] : toWorld(v, v.S.hw + 0.75, -0.2);
            if (P.walk(q[0], q[1], 0.6)) P.act(cart ? /cart/ : /roof/);
          } else if (/Back to Rani/.test(o)) P.door(v);
          else if (/Back to the garage/.test(o) && PL.on) P.drive(P.mark(), 11, 7);
          else if (/Pull the second/.test(o)) P.use('front', /Pull/);
          else if (/paper of her own/.test(o)) P.use('notice', /Hold/);
        },
        M05(o) {
          const m = P.mark(),
            R = UI.routeFor;
          if (/Back to Rani/.test(o)) P.door(GAME.taxi);
          else if (PL.on && m) P.drive(R && R.label === 'Shorter' ? R : m, 15);
        },
      };
      /* some seconds of play. true = the mission is over */
      window.regPlay = (id, s) => {
        for (let n = 0; n < s * 30 && GAME.active; n++) {
          PL.hp = 100;
          WANTED.heat = 0;
          if (PL.on) PL.on.hp = Math.max(PL.on.hp, 70);
          P.t -= 1 / 30;
          if (!CINE.S && !GAME.fade) P.play[id](UI.ot || '');
          else KEY.KeyW = KEY.KeyE = false;
          step(1 / 30);
        }
        return !GAME.active;
      };
      window.ANS = 1;
    });
    const WHAT = {
      M02: 'three fares and what they pay',
      M03: 'light, shutter, compressor, Rani, once round the block',
      M04: 'four crates, four neighbours, stall 22',
      M05: 'to the sea, to CSMT, back to the stone by the meter',
    };
    for (const k of story.filter(k => k !== 's1')) {
      const i = +k[1] - 1,
        id = 'M0' + k[1];
      const t = await ev(
        ([i, id]) => {
          if (!STORY[i] || STORY[i].id !== id) return null;
          if (PL.on) exitVehicle(true);
          if (GAME.active) failMission('x');
          AUTO = null;
          MIS.again = null;
          MIS.from = 0;
          step(0.5);
          /* the earlier ones are done, unless they have just been played */ if (GAME.mission !== i) {
            CANON.load(null);
            CAMP.run = null;
            JOBS.done.clear();
            for (let q = 0; q < i; q++) JOBS.done.add(STORY[q].title);
            GAME.mission = i;
            PL.money = 2700;
          }
          missionMarker();
          step(1);
          const m = STORY[i].mk;
          Object.assign(regP, { t: 0, F: 0, still: 0, jam: 0, put: 0, w: null, out: false, money: PL.money, at: MIS.bumps });
          if (!m) return ' has no star';
          tp(m.x, m.z, 0);
          step(1);
          let n = 0;
          while (!GAME.active && n++ < 8) {
            interact();
            step(0.4);
          }
          return GAME.active === STORY[i]
            ? ''
            : ' does not begin at its star but ' + (GAME.active ? GAME.active.title : GAME.act && GAME.act.txt) + ' ' + s1at();
        },
        [i, id],
      );
      if (t === null) {
        console.log('left out: ' + id + ' is not in this copy');
        continue;
      }
      let over = false;
      if (!t) for (let n = 0; n < 75 && !over; n++) over = await ev(id => regPlay(id, 20), id);
      const r = JSON.parse(
        await ev(id => {
          AUTO = null;
          for (const q of ['KeyW', 'KeyA', 'KeyD', 'KeyE']) KEY[q] = false;
          const s = s1at(),
            T = MIS.t,
            d = PL.money - regP.money;
          if (GAME.active) failMission('x');
          step(3);
          const x = MIS.x,
            fair = {
              M02: () => Math.max(0, x.purse - 3000),
              M03: () => 700,
              M04: () => 250,
              M05: () => (x.mine <= M05.round().father + 0.001 ? 900 : 500),
            }[id](),
            w = { M02: 'address', M03: 'jack', M04: 'market', M05: 'gate2' }[id];
          return JSON.stringify({
            mission: GAME.mission,
            paid: d,
            fair,
            knows: CANON.knows(w),
            left: [...CINE.all]
              .filter(a => !a.known)
              .map(a => a.id)
              .join(),
            lock: GAME.lock > 0,
            weather: WX.auto === true,
            acts: !!MIS.acts,
            at: s,
            s: Math.round(T),
            jam: regP.jam,
            put: regP.put,
            bumps: MIS.bumps - regP.at,
          });
        }, id),
      );
      const good =
        !t &&
        over &&
        r.mission === i + 1 &&
        r.paid === r.fair &&
        r.knows >= (id === 'M02' ? 1 : 2) &&
        !r.left &&
        !r.lock &&
        r.weather &&
        !r.acts;
      await ok(
        'Campaign ' + id + ': ' + WHAT[id] + ', won, paid once, nothing left behind',
        good,
        t ||
          (good
            ? r.s + ' s, ₹' + r.paid + ', ' + r.jam + ' jams, ' + r.put + ' times put there, ' + r.bumps + ' bumps'
            : JSON.stringify(r)),
      );
    }
    await ev(() => {
      delete window.ANS;
    });
  }
  await ev(() => {
    if (GAME.active) failMission('test');
    UI.skip();
    UI.skip();
    rgOld(0);
    step(1);
  });
  await ev(() => {
    window.WHYS = [];
    if (!window.WHY_ON) {
      window.WHY_ON = 1;
      const f = failMission;
      failMission = function (w) {
        if (w !== 'x' && w !== 'test')
          WHYS.push(
            String(w) +
              ' @' +
              (GAME.t | 0) +
              ' s, at ' +
              (PL.x | 0) +
              ',' +
              (PL.z | 0) +
              ' ' +
              (PL.on ? PL.on.type : 'on foot') +
              ', stars ' +
              WANTED.stars,
          );
        return f.apply(this, arguments);
      };
    }
  });
  /* to the blue star of old mission k (0 = the first), and the key */
  const go = async k =>
    ev(k => {
      rgOld(k);
      let n = 0;
      while (n++ < 30 && !(CAMP.mk && CAMP.mk.key === 'c' + (k + 1) && !CAMP.mk.hide)) step(0.2);
      const m = CAMP.mk;
      if (!m) return '';
      tp(m.x, m.z, 0);
      step(1.4);
      n = 0;
      while (!GAME.active && n++ < 8) {
        interact();
        step(0.4);
      }
      return GAME.active ? GAME.active.title : '';
    }, k);
  if (want('m1')) {
    const t = await go(0);
    await ev(() => {
      PL.money = 340;
      const t = ensureTaxi();
      if (PL.on !== t) {
        PL.x = t.x;
        PL.z = t.z;
        enterVehicle(t);
      }
      t.ai = 'player';
      step(1);
    });
    const r = await drive(130, j => j.mis === 1);
    await ok(
      'Mission 1 Bohni, driven from Marine Drive to Churchgate to the Gateway',
      r && r.rs > 340,
      r ? 'money ₹' + r.rs : 'did not finish: ' + t + ' ' + JSON.stringify(await J()),
    );
  }
  if (want('m2')) {
    await go(1);
    await ev(() => {
      step(9);
      FIGHT = true;
    });
    let r = null;
    for (let i = 0; i < 30 && !r; i++) {
      await ev(() => {
        PL.hp = Math.max(PL.hp, 60);
        step(2);
      });
      const j = await J();
      if (j.mis === 2) r = j;
    }
    await ev(() => {
      FIGHT = false;
    });
    await ok('Mission 2 Hafta, three crew men beaten, bat unlocked', r && (await ev(() => PL.hasBat)), r ? '' : JSON.stringify(await J()));
  }
  if (want('m3')) {
    await go(2);
    await ev(() => {
      step(6);
      const s = roadSpot(PL.x, PL.z, 120, 4);
      getcar('taxi', s.x, s.z, s.yaw);
      step(0.5);
    });
    const r = await drive(120, j => j.mis === 3 || !j.act);
    await ok('Mission 3 Dabba Express, four tiffins on the clock', r && r.mis === 3, r ? r.ban : JSON.stringify(await J()));
  }
  if (want('m4')) {
    await go(3);
    await ev(() => {
      step(6);
      PL.hasBat = true;
      PL.weapon = 'bat';
      FIGHT = true;
    });
    let r = null;
    for (let i = 0; i < 70 && !r; i++) {
      await ev(() => {
        PL.hp = 100;
        step(2);
      });
      const j = await J();
      if (j.mis === 4) r = j;
    }
    await ev(() => {
      FIGHT = false;
    });
    await ok(
      'Mission 4 Adda, corner taken from the Causeway Boys',
      r && (await ev(() => TURF[0].own)),
      r ? 'turfs ' + (await ev(() => TURF.filter(t => t.own).length)) : JSON.stringify(await J()),
    );
  }
  if (want('m5')) {
    await go(4);
    await ev(() => {
      step(2);
      const s = roadSpot(PL.x, PL.z, 120, 3);
      getcar('sedan', s.x, s.z, s.yaw);
      step(4);
    });
    let r = null;
    for (let i = 0; i < 300 && !r; i++) {
      await ev(() => {
        const v = VEHS.find(v => v.ai === 'rocky');
        if (v && PL.on) {
          if (!TRAIL || TRAIL.v !== v) TRAIL = { v, p: [[v.x, v.z]], i: 0 };
          if (hyp(v.x - PL.x, v.z - PL.z) > 55) {
            const q = PL.on,
              P = TRAIL.p,
              k = P[Math.max(0, P.length - 6)];
            q.x = k[0];
            q.z = k[1];
            q.yaw = Math.atan2(v.x - k[0], v.z - k[1]);
            q.vx = v.vx;
            q.vz = v.vz;
          }
        } else {
          TRAIL = null;
          if (PEDS.some(p => p.foe && p.st !== 'down')) {
            if (PL.on) {
              PL.on.vx = PL.on.vz = PL.on.v = 0;
              exitVehicle(true);
            }
            FIGHT = true;
          }
        }
        PL.hp = 100;
        if (PL.on) PL.on.hp = 100;
        WANTED.heat = 0;
        step(2);
      });
      const j = await J();
      if (j.mis === 5) r = j;
    }
    await ev(() => {
      TRAIL = null;
      FIGHT = false;
    });
    await ok("Mission 5 Queen's Necklace, Rocky caught", r, r ? r.ban : JSON.stringify(await J()));
  }
  if (want('m6')) {
    let r = null;
    await ev(() => {
      if (PL.on) exitVehicle(true);
      if (GAME.active) failMission('x');
      rgFree();
      TURF.forEach((t, i) => (t.own = i !== 4));
      GAME.stats.turfs = 5;
      GAME.done = false;
      PL.hasBat = true;
      PL.weapon = 'bat';
      const t = TURF[4];
      tp(t.ax + 5, t.az + 5, 0);
      step(1.5);
      let n = 0;
      while (!GAME.war && n++ < 8) {
        interact();
        step(0.4);
      }
      if (!GAME.war) startWar(t);
      FIGHT = true;
    });
    for (let i = 0; i < 90 && !r; i++) {
      await ev(() => {
        PL.hp = 100;
        WANTED.heat = 0;
        step(2);
      });
      const q = await ev(() => [GAME.done, TURF.filter(t => t.own).length, !!GAME.war]);
      if (q[0]) r = q;
      else if (!q[2])
        await ev(() => {
          startWar(TURF[4]);
        });
    }
    await ev(() => {
      FIGHT = false;
    });
    await ok('Ending: the sixth corner is won and the city celebrates', r && r[1] === 6, JSON.stringify(r || (await J())));
    await ev(() => {
      step(3);
    });
  }
  if (want('raid')) {
    let r = null;
    await ev(() => {
      if (PL.on) exitVehicle(true);
      if (GAME.active) failMission('x');
      rgFree();
      const t = TURF[0];
      t.own = true;
      PL.hasBat = true;
      PL.weapon = 'bat';
      window.CASH0 = PL.money;
      tp(t.ax + 3, t.az + 3, 0);
      step(1);
      startWar(t, true);
      FIGHT = true;
    });
    for (let i = 0; i < 60 && !r; i++) {
      await ev(() => {
        PL.hp = 100;
        WANTED.heat = 0;
        step(2);
      });
      if (!(await ev(() => !!GAME.war))) r = await ev(() => [TURF[0].own, PL.money - CASH0]);
    }
    await ev(() => {
      FIGHT = false;
      step(2);
    });
    await ok('A crew comes back for its corner and is beaten off', r && r[0] && r[1] >= 300, JSON.stringify(r));
  }
  if (want('fare')) {
    await ev(() => {
      if (PL.on) exitVehicle(true);
      if (GAME.active) failMission('x');
      rgFree();
      const s = roadSpot(-90, -300, 80, 1);
      getcar('taxi', s.x, s.z, s.yaw);
      step(3);
    });
    const f0 = await ev(() => GAME.stats.fares);
    const r = (await drive(150, j => false === true)) || null;
    const f1 = await ev(() => GAME.stats.fares);
    await ok('Taxi fares picked up and paid', f1 > f0, 'fares ' + (f1 - f0) + ', money ₹' + (await ev(() => PL.money)));
    await ev(() => {
      AUTO = null;
      if (PL.on) exitVehicle(true);
      step(0.5);
    });
  }
  if (want('race')) {
    const r = await ev(() => {
      if (FARE.st) cancelFare('');
      const s = RACE.m;
      getcar('sedan', s.x, s.z, 0);
      step(0.5);
      interact();
      step(1);
      return RACE.on + ' ' + RACE.cp.length + ' ' + UI.ot;
    });
    await ok('Necklace Night Race starts', /^true/.test(r), r);
    await ev(() => {
      if (RACE.on) {
        RACE.t = RACE.limit + 1;
        step(1);
      }
    });
    await ok('Race ends when the clock runs out', !(await ev(() => RACE.on)));
  }
  if (want('lap')) {
    const r = await ev(() => {
      if (PL.on) exitVehicle(true);
      if (FARE.st) cancelFare('');
      if (GAME.active) failMission('x');
      rgFree();
      CONFIG.crash_damage.value = 0;
      CONFIG.mission_time.value = 2;
      /* the simulated driver is no racer: double time */ const s = RACE.m;
      getcar('sedan', s.x, s.z, 0);
      step(0.5);
      interact();
      step(1);
      window.LAPJ = 0;
      return RACE.on;
    });
    let q = [0, 0, true];
    for (let i = 0; i < 460 && q[2]; i++) {
      await heal();
      q = await ev(() => {
        const c = RACE.cp[RACE.i];
        if (c && (!AUTO || AUTO.x !== c[0] || AUTO.z !== c[1])) AUTO = { x: c[0], z: c[1], top: RACE.i > 28 ? 14 : 24, nostop: 1 };
        const x = PL.x,
          z = PL.z;
        step(2);
        if (RACE.on && PL.on && hyp(PL.x - x, PL.z - z) < 1.2) {
          window.JAM = (window.JAM || 0) + 1;
          if (JAM > 3) {
            const v = PL.on,
              s = roadSpot(v.x + (rng() - 0.5) * 60, v.z + (rng() - 0.5) * 60, 70, 3);
            v.x = s.x;
            v.z = s.z;
            v.yaw = s.yaw;
            v.vx = v.vz = v.v = 0;
            AUTO.r = null;
            JAM = 0;
            LAPJ++;
          }
        } else window.JAM = 0;
        return [RACE.i, Math.round(RACE.t), RACE.on];
      });
    }
    await ev(() => {
      AUTO = null;
      CONFIG.crash_damage.value = 1;
      CONFIG.mission_time.value = 1;
    });
    await ok(
      'Night race: a whole lap over the Sea Link can be won',
      r && q[0] >= (await ev(() => RACE.cp.length)) && (await ev(() => !!RACE.best)),
      'checkpoints ' +
        q[0] +
        ' of ' +
        (await ev(() => RACE.cp.length)) +
        ' in ' +
        q[1] +
        ' s, moved out of a jam ' +
        (await ev(() => LAPJ)) +
        ' times',
    );
  }
  if (want('cars')) {
    const r = await ev(() => {
      if (PL.on) exitVehicle(true);
      if (GAME.active) failMission('x');
      rgFree();
      const out = [];
      for (const t of Object.keys(VEH).filter(t => !VEH[t].push)) {
        const s = roadSpot(-92, -620, 120, 1);
        for (let i = VEHS.length - 1; i >= 0; i--) if (hyp(VEHS[i].x - s.x, VEHS[i].z - s.z) < 140) VEHS.splice(i, 1);
        const v = newVeh(t, s.x, s.z, s.yaw);
        v.y0 = v.y = groundAt(s.x, s.z, 30);
        VEHS.push(v);
        tp(s.x + Math.cos(s.yaw) * (v.S.hw + 0.8), s.z - Math.sin(s.yaw) * (v.S.hw + 0.8), 0);
        step(0.2);
        game.press('KeyF');
        for (let i = 0; i < 60 && !PL.on; i++) step(0.1);
        const inn = !!PL.on;
        game.hold('KeyW', 1);
        let top = 0;
        for (let i = 0; i < 16; i++) {
          step(0.25);
          if (PL.on) top = Math.max(top, PL.on.v);
        }
        game.hold('KeyW', 0);
        game.hold('KeyS', 1);
        for (let i = 0; i < 40 && PL.on && PL.on.v > 0.6; i++) step(0.1);
        game.hold('KeyS', 0);
        step(0.2);
        game.press('KeyF');
        step(1);
        out.push([t, inn, +top.toFixed(1), !PL.on]);
      }
      return out;
    });
    await ok(
      'Every vehicle: get in with F, drive, stop, get out',
      r.length >= 9 && r.every(q => q[1] && q[2] > 4 && q[3]),
      r.map(q => q[0] + ' ' + Math.round(q[2] * 3.6) + ' km/h' + (q[1] && q[3] ? '' : ' STUCK')).join(', '),
    );
  }
  if (want('foot')) {
    const r = await ev(() => {
      if (PL.on) exitVehicle(true);
      if (GAME.active) failMission('x');
      rgFree();
      tp(...sidewalkNear(-118, -520, 200));
      step(3.5);
      const y = PL.y;
      game.press('Space');
      let h = 0;
      for (let i = 0; i < 24; i++) {
        step(1 / 30);
        h = Math.max(h, PL.y - y);
      }
      step(0.5);
      for (let i = PEDS.length - 1; i >= 0; i--) if (hyp(PEDS[i].x - PL.x, PEDS[i].z - PL.z) < 45) PEDS.splice(i, 1);
      {
        const e = nearestEdge(PL.x, PL.z, 60),
          o = edgeAt(e.e, e.s, {});
        PL.yaw = Math.atan2(o.dx, o.dz);
      }
      CAM.yaw = PL.yaw;
      game.hold('KeyW', 1);
      game.hold('ShiftLeft', 1);
      let run = 0;
      for (let i = 0; i < 10; i++) {
        const x = PL.x,
          z = PL.z;
        step(0.25);
        run = Math.max(run, hyp(PL.x - x, PL.z - z) / 0.25);
      }
      game.hold('KeyW', 0);
      game.hold('ShiftLeft', 0);
      step(0.5);
      return [h, run, GAME.lock, PL.st];
    });
    await ok('On foot: jump and run', r[0] > 0.6 && r[1] > 3, 'jump ' + r[0].toFixed(2) + ' m, run ' + r[1].toFixed(1) + ' m/s');
    const c = await ev(() => {
      const t = TAPRIS[0];
      tp(t.x + 1.6, t.z, 0);
      PL.hp = 40;
      PL.money = 100;
      step(0.4);
      game.press('KeyE');
      step(1);
      return [PL.hp, PL.money, TAPRIS.length];
    });
    await ok('Chai at a stall costs 10 rupees and restores health', c[0] >= 79 && c[1] === 90, JSON.stringify(c));
  }
  if (want('police')) {
    const r = await ev(() => {
      if (PL.on) exitVehicle(true);
      const s = roadSpot(700, 1300, 120, 3);
      getcar('hatch', s.x, s.z, s.yaw);
      WANTED.cool = 0;
      WANTED.heat = 2.95;
      step(9);
      return [WANTED.stars, WANTED.units.length];
    });
    await ok('Police respond with jeeps', r[0] >= 2 && r[1] > 0, JSON.stringify(r));
    await ev(() => {
      PL.on.vx = PL.on.vz = PL.on.v = 0;
      exitVehicle(true);
      step(2);
    });
    await ev(() => {
      PL.money = 900;
    });
    let m = await ev(() => PL.money),
      b = false;
    for (let i = 0; i < 30 && !b; i++) {
      await ev(() => {
        PL.hp = 100;
        WANTED.heat = Math.max(WANTED.heat, 2.2);
        step(2);
      });
      b = (await ev(() => PL.money)) < m;
    }
    await ok('Standing still gets you arrested and fined', b);
    await ev(() => {
      WANTED.heat = 0;
      step(4);
    });
  }
  if (want('save')) {
    const r = await ev(() => {
      rgOld(3);
      GAME.mission = 1;
      PL.money = 1234;
      TURF[1].own = true;
      saveGame();
      const s = loadGame(),
        c = s && s.x && s.x.canon;
      /* the same save as somebody has it who last played before the campaign: his fifth mission was due */ let o = null;
      try {
        o = SV.clean(
          JSON.parse(
            JSON.stringify(
              Object.assign({}, s, { m: 4, mt: CAMP.C[4].title, x: Object.assign({}, s.x, { canon: undefined, camp: undefined }) }),
            ),
          ),
        );
      } catch (e) {
        o = { m: e.message };
      }
      return [s && s.m, s && s.money, s && s.own[1], c && c.cor, o.m, o.money, o.x && o.x.canon && o.x.canon.cor];
    });
    await ok('Progress is saved and read back', r[0] === 1 && r[1] === 1234 && r[2] === 1 && r[3] === 3, JSON.stringify(r.slice(0, 4)));
    await ok(
      'A save from before the campaign keeps money and old missions, and M01 is due',
      r[4] === 0 && r[5] === 1234 && r[6] === 4,
      JSON.stringify(r.slice(4)),
    );
  }
  if (want('sea')) {
    /* over the wall into the sea: swim out and back, out over the stones and up on the promenade, without anybody's help */ const r =
      await ev(() => {
        if (PL.on) exitVehicle(true);
        if (GAME.active) failMission('x');
        rgFree();
        PL.hp = PL.st = 100;
        const s = SEAWALL.filter(s => s.z > -400 && s.z < 0)[5];
        let q = 1;
        if (LAND(s.x + Math.sin(s.yaw) * 24, s.z + Math.cos(s.yaw) * 24)) q = -1;
        const nx = Math.sin(s.yaw) * q,
          nz = Math.cos(s.yaw) * q;
        PL.x = s.x + nx * 24;
        PL.z = s.z + nz * 24;
        PL.y = 0.5;
        PL.air = true;
        let sw = false,
          fade = false;
        for (let i = 0; i < 30; i++) {
          step(0.1);
          if (PL.sea > 0) sw = true;
        }
        let far = 0,
          lx = PL.x,
          lz = PL.z;
        const x0 = lx,
          z0 = lz,
          tick = () => {
            if (PL.sea > 0) far += hyp(PL.x - lx, PL.z - lz);
            lx = PL.x;
            lz = PL.z;
            fade = fade || !!GAME.fade;
          };
        KEY.KeyW = true;
        for (let i = 0; i < 600 && hyp(PL.x - x0, PL.z - z0) < 34 && PL.sea > 0; i++) {
          CAM.yaw = Math.atan2(nx, nz);
          step(0.1);
          tick();
        }
        let n = 0,
          w = null,
          on = 0;
        for (; n < 600 && on < 8; n++) {
          if (PL.sea > 0 && !(PL.swim && PL.swim.out)) {
            const o = wayOut(PL.x, PL.z);
            CAM.yaw = Math.atan2(o[1] - PL.x, o[2] - PL.z);
          } else {
            w = null;
            let b = 1e9;
            for (const k of SEAWALL) {
              const d = hyp(k.x - PL.x, k.z - PL.z);
              if (d < b) {
                b = d;
                w = k;
              }
            }
            CAM.yaw = Math.atan2(-Math.sin(w.yaw) * q, -Math.cos(w.yaw) * q);
            if (n % 6 === 0) game.press('Space');
          }
          step(0.1);
          tick();
          on = PL.sea === 0 && PL.y > 0.1 && blockAt(PL.x, PL.z) >= 0 ? on + 1 : 0;
        }
        KEY.KeyW = false;
        step(0.5);
        return [sw, +far.toFixed(1), PL.sea, +PL.y.toFixed(2), fade, PL.hp | 0, +(n / 10).toFixed(1), blockAt(PL.x, PL.z) >= 0];
      });
    await ok(
      'In the sea: swim 60 m and climb out again',
      r[0] && r[1] >= 59 && !r[2] && r[3] > 0.1 && !r[4] && r[5] > 60 && r[7],
      JSON.stringify(r),
    );
    const t = await ev(() => {
      const s = SEAWALL.filter(s => s.z > -400 && s.z < 0)[5];
      let q = 1;
      if (LAND(s.x + Math.sin(s.yaw) * 24, s.z + Math.cos(s.yaw) * 24)) q = -1;
      PL.x = s.x + Math.sin(s.yaw) * q * 420;
      PL.z = s.z + Math.cos(s.yaw) * q * 420;
      PL.y = -2;
      PL.air = true;
      PL.st = 14;
      PL.hp = 16;
      KEY.KeyW = KEY.ShiftLeft = true;
      let i = 0,
        sw = 0;
      for (; i < 900 && !GAME.fade; i++) {
        step(0.1);
        if (PL.sea > 0) sw += 0.1;
      }
      KEY.KeyW = KEY.ShiftLeft = false;
      const f = !!GAME.fade;
      step(4);
      return [f, +sw.toFixed(1), PL.sea, +PL.y.toFixed(2), PL.hp | 0, GAME.lock];
    });
    await ok(
      'Exhausted in the sea: a boat brings you back',
      t[0] && t[1] > 8 && !t[2] && t[3] > -0.5 && t[4] >= 30 && !(t[5] > 0),
      JSON.stringify(t),
    );
  }
  if (want('pad')) {
    const r = await ev(() => {
      const b = new Array(18).fill(0);
      window.FAKEPAD = {
        id: 'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)',
        mapping: 'standard',
        buttons: b.map(v => ({ value: v, pressed: !!v })),
        axes: [0, -1, 0, 0],
      };
      const x = PL.x,
        z = PL.z;
      step(2);
      const d = hyp(PL.x - x, PL.z - z);
      window.FAKEPAD.axes = [0, 0, 0, 0];
      step(0.3);
      return [PAD.on, +d.toFixed(1)];
    });
    await ok('A PlayStation controller drives the player', r[0] && r[1] > 2, JSON.stringify(r));
    await ev(() => {
      window.FAKEPAD = null;
      step(0.3);
    });
    await ok('Unplugging the controller pauses the game', await ev(() => GAME.paused));
    await ev(() => {
      if (GAME.paused) pauseGame(false);
      step(0.3);
    });
  }
  if (want('tod') && !/sim\.js$/.test(process.argv[1] || '')) {
    for (const i of [0, 1, 2]) {
      const r = await ev(i => {
        setTOD(i);
        frame(1 / 60);
        const c = document.createElement('canvas');
        c.width = 64;
        c.height = 36;
        const x = c.getContext('2d');
        x.drawImage(document.getElementById('c'), 0, 0, 64, 36);
        const p = x.getImageData(0, 0, 64, 36).data;
        let s = 0,
          v = 0;
        for (let k = 0; k < p.length; k += 4) s += p[k] + p[k + 1] + p[k + 2];
        return Math.round(s / (64 * 36 * 3));
      }, i);
      await ok('Time of day ' + ['golden hour', 'blue hour', 'night'][i] + ' draws a picture', r > 3 && r < 245, 'mean ' + r);
    }
  }
  {
    const b = await ev(() => CAMBAD);
    await ok('On foot the camera never leaves him', !b, b ? JSON.stringify(b) : '');
  }
  const f = R.filter(r => !r[1]).length;
  console.log('SUMMARY ' + (R.length - f) + ' of ' + R.length + ' passed');
  require('fs').writeFileSync(__dirname + '/reg.json', JSON.stringify(R));
};
