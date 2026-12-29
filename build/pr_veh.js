/* the taxi (and what else is asked for) as bare arrays for the ink painter */
const fs = require('fs'), RAW = __dirname + '/../art/raw/';
module.exports = async ({ ev }) => {
  const r = await ev(async () => { makeMaterials = () => { }; makeVehicleTextures = async () => { }; await loadVehicles(); buildVehicleRenderer(); const o = {}, g = G => { const A = G.attributes, q = {}; for (const n of ['position', 'normal', 'aCol', 'aSrf', 'aTex', 'aTuv']) if (A[n]) q[n] = [A[n].itemSize, Array.from(A[n].array)]; q.ix = Array.from(G.index.array); return q; }; for (const k of ['taxi']) { const T = VR.types[k], S = VEH[k]; o[k] = { S: { hw: S.hw, hl: S.hl, h: S.h, wb: S.wb, tr: S.tr, wr: S.wr, wheel: S.wheel, hinge: S.hinge, drv: S.drv, whl: S.whl, head: S.head, tail: S.tail, sign: S.sign }, body: g(T.near.body.m.geometry), glass: g(T.near.glass.m.geometry), wheelG: g(VR.wheels[S.wheel + '+'].m.geometry), wr0: VR.wheels[S.wheel].r }; } return JSON.stringify(o); });
  fs.writeFileSync(RAW + 'veh.json', r); console.log('vehicles', r.length);
};
