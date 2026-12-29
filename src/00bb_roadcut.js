/* STREET PLAN beside the railway: there the pavements are stored with the cutting already taken out (RAILDATA.cut, in 1/16 m), so the new outlines are put in here once more */
if (ROADNET.on) {
  const old = Object.assign({}, RAILDATA.cut),
    C = ROADFIX.C;
  for (const i in C)
    RAILDATA.cut[i] = C[i][1].map(([k, R]) =>
      R.map(o => {
        const r = [];
        for (let j = 0; j < o.length; j += 4) {
          const s = old[C[i][0]][k][o[j]];
          r.push(...ROADNET.ring(s, [o[j + 1], o[j + 2], o[j + 3]], 1));
        }
        return r;
      }),
    );
}
