/* all city-life tests in one load of the game: node build/sim.js build/s99_all.js   (T=90,91,93,96 chooses) */
module.exports = async api => {
  const T = (process.env.T || '90,91,93,96').split(','),
    N = { 90: 's90_money', 91: 's91_garage', 93: 's93_jobs', 94: 's94_cost', 95: 's95_fly', 96: 's96_events' };
  for (const t of T) {
    const t0 = Date.now();
    console.log('--- ' + N[t]);
    try {
      await require('./' + N[t] + '.js')(api);
    } catch (e) {
      console.log('BROKE OFF ' + e.message);
    }
    console.log('    ' + (((Date.now() - t0) / 1000) | 0) + ' s');
  }
};
