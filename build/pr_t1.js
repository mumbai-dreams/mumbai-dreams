const X = require('./pr_export.js');
module.exports = async ({ ev }) => { await ev(X.ready); const go = async (n, L, m) => { X.save(n, await ev(L => PRX.shot(L), L), m); };
  await go('t_raghu', [{ cast: 'raghu', clip: 'idle1', t: 2 }, { cast: 'tai', x: .9, clip: 'fidle1', t: 1 }, { cast: 'rocky', x: -.9, clip: 'idle2', t: 3, face: ['angry', 1] }, { cast: 'kaka', x: 1.8, clip: 'wait', t: 2 }, { cast: 'guard', x: -1.8, clip: 'idle1', t: 4 }]);
};
