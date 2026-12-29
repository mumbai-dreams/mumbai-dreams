/* ============================================================
   19h  MISSIONS IN PLAIN SIGHT: the next one is always on screen with a route to it,
        its light can be seen over the rooftops, and the pause menu lists them all
   ============================================================ */
{
  const B = {
    Bohni: 'First fare of the evening: take Meera from Churchgate to the Gateway.',
    Hafta: "The Causeway Boys want protection money from Kaka's tea stall. Send them home.",
    'Dabba Express': 'Four tiffins, four offices, before the food goes cold.',
    Adda: "Take the Causeway Boys' corner with two friends from the union.",
    "Queen's Necklace": "Chase Rocky's black SUV round the bay and ram it off the road.",
  };
  for (const m of STORY) m.brief = m.brief || B[m.title] || '';
}
const JOBS = { done: new Set(), armed: false, beam: null, t: 0, el: null, was: '' };
HOOK.save.jobs = {
  get: () => [...JOBS.done],
  set: a => {
    JOBS.done = new Set(a);
  },
};
HOOK.load.push(() => {
  const css = document.createElement('style');
  css.textContent = `#next{left:20px;top:18px;background:#14110de0;border-left:6px solid var(--y);padding:8px 16px 7px 13px;max-width:min(430px,62vw);opacity:0;transform:translateX(-12px);transition:.25s}#next.on{opacity:1;transform:none}#next b{display:block;font-size:18px;color:var(--y)}#next span{font-size:15px;color:#efe2c2}#next i{font-style:normal;color:#fff3d6;font-weight:700}
#mlist{margin-top:18px;display:grid;gap:6px}#mlist h3{font:700 19px/1.2 "Baloo 2",sans-serif;color:var(--y);margin:0}#mlist .m{display:grid;grid-template-columns:30px minmax(0,1fr) auto;gap:12px;align-items:center;background:#14110dd9;border-radius:4px;padding:7px 10px 6px 12px}#mlist .m b{font-size:17px}#mlist .m em{font:400 17px/1 "Yatra One",serif;color:#ffd66b;margin-left:9px}#mlist .m p{margin:0;font-size:14px;color:#e4d8b8;line-height:1.3}#mlist .k{width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font:700 15px/1 "Khand",sans-serif;box-shadow:inset 0 0 0 2px #fff3d666;color:#fff3d6}#mlist .ok .k{background:#4fa866;box-shadow:none}#mlist .now .k{background:var(--y);color:var(--k);box-shadow:none}#mlist .now{box-shadow:inset 0 0 0 2px var(--y)}#mlist button{font-size:15px;padding:8px 16px 6px;min-width:92px}`;
  document.head.appendChild(css);
  const n = document.createElement('div');
  n.id = 'next';
  n.setAttribute('role', 'status');
  document.getElementById('hud').appendChild(n);
  JOBS.el = n;
  const l = document.createElement('div');
  l.id = 'mlist';
  const p = document.querySelector('#pause .in .row');
  p.parentNode.insertBefore(l, p.nextSibling);
  /* a tall thin light over the next start, visible from streets away */ const q = MARK.pool[0],
    m = new THREE.Mesh(
      q.geometry,
      new THREE.ShaderMaterial({
        uniforms: { uC: { value: new C3(1.5, 0.95, 0.12) }, uTime: GU.uTime, uA: { value: 1 } },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
        vertexShader:
          'varying float vH; varying vec3 vN; varying vec3 vV; void main(){ vH=position.y; vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*vec3(position.x,0.,position.z)); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }',
        fragmentShader:
          'uniform vec3 uC; uniform float uTime,uA; varying float vH; varying vec3 vN; varying vec3 vV; void main(){ float e=abs(dot(normalize(vN),normalize(vV))); gl_FragColor=vec4(uC*uA*.42*pow(e,1.5)*(1.-smoothstep(.35,1.,vH))*(.85+.15*sin(uTime*2.2-vH*14.)),1.); }',
      }),
    );
  m.frustumCulled = false;
  m.renderOrder = 81;
  m.visible = false;
  m.layers.set(LAYER_FX);
  scene.add(m);
  JOBS.beam = m;
});
const idle = () => GAME.on && !GAME.active && !GAME.war && !GAME.raid && !RACE.on && !FARE.st && !PL.dead && !GAME.fade;
const nextJob = () => {
  const m = STORY[GAME.mission];
  if (m) return m.mk && !m.mk.hide ? { m: m.mk, title: m.title, i: GAME.mission } : null;
  if (cornerNow()) return CAMP.mk && !CAMP.mk.hide ? { m: CAMP.mk, title: CAMP.mk.label, i: CAMP.mk.key } : null;
  let b = 1e9,
    f = null;
  for (const t of TURF)
    if (!t.own) {
      const d = hyp(t.ax - PL.x, t.az - PL.z);
      if (d < b) {
        b = d;
        f = t;
      }
    }
  return f ? { m: f.m || { x: f.ax, z: f.az }, title: 'Win back ' + (f.name || 'the corner') + ' from the ' + f.crew, i: -1 } : null;
};
const metres = d => (d > 950 ? (d / 1000).toFixed(1) + ' km' : Math.round(d / 10) * 10 + ' m');
HOOK.sim.push(dt => {
  const j = idle() ? nextJob() : null,
    B = JOBS.beam;
  if (B) {
    const d = j ? hyp(j.m.x - camera.position.x, j.m.z - camera.position.z) : 0;
    B.visible = !!j && d > 14;
    if (B.visible) {
      const r = 0.7 + d * 0.0035;
      B.position.set(j.m.x, Math.max(0, j.m.gy || 0), j.m.z);
      B.scale.set(r, 70 + d * 0.1, r);
      B.material.uniforms.uA.value = sat((d - 14) / 30) * (0.55 + 0.45 * GU.uGlow.value);
    }
  }
  if ((JOBS.t -= dt) > 0) return;
  JOBS.t = 0.25;
  const e = JOBS.el;
  if (!e) return;
  const d = j ? hyp(j.m.x - PL.x, j.m.z - PL.z) : 0,
    txt = j && !UI.ot ? (j.i < 0 ? '' : 'Next mission: ') + j.title + '|' + metres(d) : '';
  if (txt !== JOBS.was) {
    JOBS.was = txt;
    e.classList.toggle('on', !!txt);
    if (txt) {
      const [a, b] = txt.split('|');
      e.innerHTML = `<b>${esc(a)}</b><span><i>${b}</i>  ·  follow the yellow line on the map to the light</span>`;
    }
  }
  if (j && !UI.routeFor && !UI.way && j.m.icon) UI.setRoute(j.m);
  /* reaching the light is enough, on foot or at the wheel */ if (!j || j.i < 0) {
    JOBS.armed = false;
    return;
  }
  if (d > 9) JOBS.armed = true;
  else if (JOBS.armed && d < (PL.on ? 5.5 : 2.6) && (!PL.on || Math.abs(PL.on.v) < 6) && !UI.talking && GAME.lock <= 0) {
    JOBS.armed = false;
    startMission(j.i);
  }
});
HOOK.act.push(() => {
  const j = idle() && PL.on ? nextJob() : null;
  return j && j.i >= 0 && hyp(j.m.x - PL.x, j.m.z - PL.z) < 9 ? { txt: 'Start: ' + j.title, fn: () => startMission(j.i) } : null;
});
/* replays never move the story on; only the mission that is due does */
{
  const sm = startMission;
  startMission = function (i) {
    if (GAME.active) return;
    JOBS.i = i;
    JOBS.from = GAME.mission;
    UI.way && UI.setWay(UI.way.x, UI.way.z);
    sm(i);
    const m = STORY[i];
    if (GAME.active === m && m.brief) UI.banner(m.title, m.brief);
  };
  const ss = stepStory;
  stepStory = function (dt, kick) {
    const a = GAME.active;
    ss(dt, kick);
    if (a && a.run && !GAME.active && GAME.mission === JOBS.from + 1) {
      JOBS.done.add(a.title);
      if (JOBS.i !== JOBS.from) {
        GAME.mission = JOBS.from;
        missionMarker();
      }
      saveGame();
    }
  };
}
function startMissionAt(i) {
  const m = STORY[i];
  if (!m) return;
  pauseGame(false);
  if (GAME.active) {
    if (GAME.active.run) failMission('Off to another job');
    else GAME.onFail('');
  }
  if (FARE.st) cancelFare('');
  GAME.lock = 0;
  fadeTo(
    () => {
      if (PL.on) exitVehicle(true);
      const t = ensureTaxi();
      const [x, z] = m.at(),
        s = sidewalkNear(x + 6, z + 6, 160);
      placePlayer(s[0], s[1], s[2]);
      const r = roadSpot(s[0], s[1], 80, 5);
      if (t !== PL.on && hyp(t.x - s[0], t.z - s[1]) > 30) {
        t.x = r.x;
        t.z = r.z;
        t.yaw = r.yaw;
        t.vx = t.vz = t.v = 0;
        t.ai = 'mine';
      }
      WANTED.heat = 0;
      clearCops();
      PL.hp = 100;
      PL.st = 100;
      JOBS.go = i;
    },
    m.title,
    m.brief,
  );
}
HOOK.sim.push(() => {
  if (JOBS.go !== undefined && !GAME.fade && !GAME.active) {
    const i = JOBS.go;
    JOBS.go = undefined;
    startMission(i);
  }
});
function missionList() {
  const l = document.getElementById('mlist');
  if (!l) return;
  l.innerHTML = '<h3>Missions</h3>';
  STORY.forEach((m, i) => {
    const ok = JOBS.done.has(m.title) || i < GAME.mission,
      now = i === GAME.mission,
      d = document.createElement('div');
    d.className = 'm' + (ok ? ' ok' : now ? ' now' : '');
    d.innerHTML = `<span class="k">${ok ? '<svg viewBox="0 0 12 12" width="13" height="13"><path d="M2 6.4l2.7 2.8L10 3.2" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' : i + 1}</span><div><b>${esc(m.title)}</b><em>${esc(m.dev || '')}</em><p>${esc(m.brief || '')}</p></div>`;
    const b = document.createElement('button');
    b.className = 'go' + (now ? '' : ' alt');
    b.textContent = ok ? 'Replay' : 'Start';
    b.addEventListener('click', () => startMissionAt(i));
    d.appendChild(b);
    l.appendChild(d);
  });
}
{
  const pg = pauseGame;
  pauseGame = function (b) {
    if (b && GAME.on) missionList();
    pg(b);
  };
}
