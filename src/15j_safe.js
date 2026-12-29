/* ============================================================
   15j  SAFETY NETS: small repairs that keep one bad value from spoiling the game
   ============================================================ */
/* everybody can walk: drivers pulled out of cars and other people made on the spot had no pace, side or direction, so their first step went nowhere */
{
  const f = pedAI;
  pedAI = function (p, dt) {
    if (p.mode === 'walk' && !(p.wsp > 0 && p.ins > 0 && p.dir)) {
      p.wsp = p.wsp || 1.25;
      p.ins = p.ins || 1.3;
      p.dir = p.dir || (rng() < 0.5 ? 1 : -1);
    }
    /* told to walk on, but on no pavement (a driver on the bridge, somebody left on the road): find the nearest one, or leave when nobody looks */
    if (p.mode === 'walk' && !p.cross && !p.hold && p.st !== 'down' && !MAP.blocks[p.b]) {
      const b = blockAt(p.x, p.z);
      if (b >= 0 && b < medOff) {
        p.b = b;
        p.rt = ringNearest(b, p.x, p.z);
      } else {
        p.mode = 'flee';
        p.tm = 2;
        const s = sidewalkNear(p.x, p.z, 200);
        p.fx = s ? s[0] - p.x : 1;
        p.fz = s ? s[1] - p.z : 0;
        p.lost = (p.lost || 0) + 1;
        if (p.lost > 6) p.gone = true;
      }
    }
    f(p, dt);
  };
}
/* safety net: a position that is not a number any more must never reach the player or the camera */
const SAFE = { x: 0, y: 0, z: 0 };
function soundness() {
  if (Number.isFinite(PL.x + PL.y + PL.z)) {
    SAFE.x = PL.x;
    SAFE.y = PL.y;
    SAFE.z = PL.z;
  } else {
    PL.x = SAFE.x;
    PL.y = SAFE.y;
    PL.z = SAFE.z;
    PL.vx = PL.vz = PL.vy = 0;
  }
  for (let i = PEDS.length - 1; i >= 0; i--) {
    const p = PEDS[i];
    if (Number.isFinite(p.x + p.z)) continue;
    if (p.foe || p.friend || p.hold) {
      p.x = PL.x + 6;
      p.z = PL.z;
      p.vx = p.vz = 0;
    } else PEDS.splice(i, 1);
  }
}
HOOK.sim.unshift(soundness);
