/* ============================================================
   00ad  CHANDAN LANE is gone. The dead end off J S S Road has been cleared for a building site (09k_chandan.js), and the pavement runs straight on
         where the lane used to begin. Done here, before anybody asks which block a point is in, so that paving, kerb, walkers and traffic all agree.
         CHANDAN = frame of the plot: +z looks at J S S Road, +x is to the right of somebody who stands on the road; w(x, z) gives the place on the map, l(x, z) the way back
   ============================================================ */
const CHANDAN = { x: 239.96, z: -1231.7, yaw: 2.122, edge: 2323, block: -1 };
{
  const P = CHANDAN,
    c = (P.c = Math.cos(P.yaw)),
    s = (P.s = Math.sin(P.yaw));
  P.w = (x, z) => [P.x + x * c + z * s, P.z - x * s + z * c];
  P.l = (x, z) => {
    const a = x - P.x,
      b = z - P.z;
    return [a * c - b * s, a * s + b * c];
  };
  /* of the street itself only the last steps before the kerb are left: no poles, no wires, no stalls, no parked cars where it used to be */
  {
    const e = MAP.edges[P.edge],
      n = e.p.length,
      ax = e.p[n - 4],
      az = e.p[n - 3],
      bx = e.p[n - 2],
      bz = e.p[n - 1],
      za = P.l(ax, az)[1],
      t = (1.9 - za) / (P.l(bx, bz)[1] - za),
      x = ax + (bx - ax) * t,
      z = az + (bz - az) * t,
      L = Math.hypot(bx - x, bz - z);
    e.p = e.p.constructor.from([x, z, bx, bz]);
    e.s = e.s.constructor.from([0, L]);
    e.len = L;
    if (MAP.nx) {
      MAP.nx[e.a] = x;
      MAP.nz[e.a] = z;
    }
  }
  /* leave out the corners of the notch that the lane cut into its block */
  MAP.blocks.forEach((r, i) => {
    const K = [];
    for (let k = 0; k < r.length; k += 2) {
      const [x, z] = P.l(r[k], r[k + 1]);
      if (Math.abs(x) > 8 || z > 1.5 || z < -90) K.push(r[k], r[k + 1]);
    }
    if (r.length - K.length > 10) {
      MAP.blocks[i] = r.constructor.from(K);
      P.block = i;
    }
  });
}
