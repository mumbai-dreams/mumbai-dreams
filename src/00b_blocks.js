/* ============================================================
   00b  "WHICH BLOCK IS THIS POINT IN?" asked thousands of times a frame by wheels, feet and cameras.
        Same answer as blockAt() in 00_core.js, but each outline is filed in bands four metres deep,
        so only the handful of edges at the point's own height are looked at instead of all of them
   ============================================================ */
{
  const BD = 4,
    file = r => {
      const n = r.length;
      let z0 = 1e9;
      for (let i = 1; i < n; i += 2) if (r[i] < z0) z0 = r[i];
      const B = [];
      for (let i = 0, j = n - 2; i < n; j = i, i += 2) {
        const a = r[i + 1],
          b = r[j + 1];
        if (a === b) continue;
        for (let k = Math.floor((Math.min(a, b) - z0) / BD), e = Math.floor((Math.max(a, b) - z0) / BD); k <= e; k++)
          (B[k] || (B[k] = [])).push(r[i], a, r[j], b);
      }
      return { z0, B: B.map(l => l && Float32Array.from(l)) };
    };
  const F = new Array(MAP.blocks.length + MAP.medians.length),
    slow = blockAt;
  blockAt = function (x, z) {
    const l = blockGrid.at(x, z);
    if (!l) return -1;
    for (let q = 0; q < l.length; q++) {
      const i = l[q],
        b = i < medOff ? blockBox[i] : medBox[i - medOff];
      if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue;
      const f = F[i] || (F[i] = file(i < medOff ? MAP.blocks[i] : MAP.medians[i - medOff])),
        e = f.B[Math.floor((z - f.z0) / BD)];
      if (!e) continue;
      let c = false;
      for (let k = 0; k < e.length; k += 4) {
        const zi = e[k + 1],
          zj = e[k + 3];
        if (zi > z !== zj > z && x < ((e[k + 2] - e[k]) * (z - zi)) / (zj - zi) + e[k]) c = !c;
      }
      if (c) return i;
    }
    return -1;
  };
  blockAt.slow = slow;
}
