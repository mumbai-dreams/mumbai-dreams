/* scan.js: finds in the source every place where hands are posed, without running the game.
   require('./scan.js')(folder) gives { def, code, things }: def['pose:read'] = where a named pose is written (the last one counts), code = every other place that moves a hand,
   things = models people carry and the joint each hangs on. Needs node --expose-internals (it borrows Node's own parser) */
const fs = require('fs'), path = require('path');
const { parse } = require('internal/deps/acorn/acorn/dist/acorn');

/* functions that bring a hand somewhere: name -> which hand, or where in the arguments the hand is told */
const MOVES = {
  reach: 1, handAt: 1, palmOn: 1, palmTo: 1, fistTo: 1, turnHand: 1, aimTo: 1, turnTo: 1, setHand: 1, R3: 1, X: 1, straightWrist: 1,
  Rh: 'R', Lh: 'L', rh: 'R', lh: 'L', onPole: 'L', hangArm: 1, R: 'R', L: 'L', wallHands: 'both', rollHand: 1, clipHold: 'clip', overlay: 'clip',
};
/* tables whose entries have names; the way each is written in the source */
const TABLES = { HOLD: 'hold', POSES: 'move', GESTURES: 'gesture', 'CINE.pose': 'pose', 'CINE.prop': 'prop', X: 'exercise', FLYPOSE: 'craft', HELM: 'craft' };

const text = n => (n.type === 'Identifier' ? n.name : n.type === 'MemberExpression' && !n.computed ? text(n.object) + '.' + n.property.name : n.type === 'MemberExpression' && n.property.type === 'Literal' ? text(n.object) + '.' + n.property.value : '');
const lit = n => (n && n.type === 'Literal' ? n.value : undefined);
const sideOf = (call, name) => {
  const m = MOVES[name];
  if (m !== 1) return m;
  const s = new Set();
  for (const a of call.arguments) {
    const v = lit(a);
    if (v === 'L' || v === 'R') s.add(v);
    if (v === true) s.add('L');
    if (v === false) s.add('R');
    if (v === 'l' || v === 'r') s.add('foot');
    if (a.type === 'ConditionalExpression') for (const q of [lit(a.consequent), lit(a.alternate)]) s.add(q === 'l' || q === 'r' ? 'foot' : 'either');
    if (a.type === 'Identifier' && /^(l|side|n|h|left)$/.test(a.name)) s.add('either');
    if (name === 'hangArm' && a.type === 'UnaryExpression') s.add('R');
    if (name === 'hangArm' && v === 1) s.add('L');
  }
  if (s.has('foot') && s.size === 1) return null;
  s.delete('foot');
  if ((s.has('L') && s.has('R')) || s.has('either')) return 'both';
  return s.has('L') ? 'L' : s.has('R') ? 'R' : 'both';
};

module.exports = function (dir) {
  const def = {}, code = [], things = {};
  for (const f of fs.readdirSync(dir).filter(f => /^[0-9][0-9].*_.*\.js$/.test(f)).sort()) {
    const src = fs.readFileSync(path.join(dir, f), 'utf8');
    if (!/reach\(|handAt\(|palmOn\(|HOLD|POSES|GESTURES|CINE\.p|clipHold|thing\(|blowDef|turnHand|aimTo\(|FLYPOSE|HELM/.test(src)) continue;
    const notes = [];
    const ast = parse(src, { ecmaVersion: 'latest', locations: true, allowReturnOutsideFunction: true, onComment: (b, t, s, e, l) => notes.push([l.line, t.replace(/\s+/g, ' ').trim()]) });
    const lines = l => { let b = ''; for (const [n, t] of notes) { if (n > l) break; if (l - n < 14) b = t; } return b.slice(0, 150); };
    const seen = new Map(), alias = { C: 'CINE.pose', P: null };
    const put = (kind, name, line) => { def[kind + ':' + name] = { file: f, line }; };
    const table = (t, o) => { if (o && o.type === 'ObjectExpression') for (const p of o.properties) if (p.key) put(TABLES[t], p.key.name ?? p.key.value, p.loc.start.line); };
    const walk = (n, up) => {
      if (!n || typeof n.type !== 'string') return;
      let label = null;
      if (n.type === 'VariableDeclarator' && n.id.type === 'Identifier') {
        const t = n.init && text(n.init);
        if (t === 'CINE.pose' || t === 'CINE.prop') alias[n.id.name] = t;
        if (TABLES[n.id.name] && n.init && n.init.type === 'ObjectExpression') table(n.id.name, n.init);
        label = n.id.name;
      }
      if (n.type === 'AssignmentExpression') {
        const t = text(n.left);
        if (TABLES[t]) table(t, n.right);
        const i = t.lastIndexOf('.'), a = t.slice(0, i), b = alias[a] || a;
        if (i > 0 && TABLES[b]) put(TABLES[b], t.slice(i + 1), n.loc.start.line);
        label = t || null;
      }
      if (n.type === 'FunctionDeclaration') label = n.id && n.id.name;
      if (n.type === 'Property' && n.key && (n.key.name || n.key.value)) label = String(n.key.name ?? n.key.value);
      if (n.type === 'MethodDefinition') label = n.key.name;
      if (n.type === 'SwitchCase' && n.test) label = "'" + (lit(n.test) ?? '') + "'";
      if (n.type === 'CallExpression') {
        const c = text(n.callee), name = c.split('.').pop();
        if (c === 'Object.assign' && n.arguments[0]) { const t = text(n.arguments[0]), b = alias[t] || t; if (TABLES[b]) for (const a of n.arguments.slice(1)) table(b, a); }
        if (name === 'thing' && typeof lit(n.arguments[0]) === 'string') things[lit(n.arguments[0])] = { file: f, line: n.loc.start.line, at: n.arguments[1] ? src.slice(n.arguments[1].start, n.arguments[1].end).slice(0, 60) : '' };
        if (name === 'blowDef') put('move', 'f_' + lit(n.arguments[0]), n.loc.start.line);
        if (n.callee.type === 'Identifier' && MOVES[name]) {
          const hand = sideOf(n, name);
          if (hand) {
            const L = up.filter(Boolean), key = L.join(' > '), old = seen.get(key);
            if (old) { if (hand !== old.hand) old.hand = old.hand === 'clip' ? hand : hand === 'clip' ? old.hand : 'both'; old.n++; old.calls.add(name); }
            else seen.set(key, { file: f, line: n.loc.start.line, path: L, hand, n: 1, calls: new Set([name]), note: lines(n.loc.start.line) });
          }
        }
      }
      const next = label ? [...up, label] : up;
      for (const k in n) {
        if (k === 'loc' || k === 'type') continue;
        const v = n[k];
        if (Array.isArray(v)) for (const q of v) walk(q, next); else if (v && typeof v.type === 'string') walk(v, next);
      }
    };
    walk(ast, []);
    for (const q of seen.values()) { q.calls = [...q.calls]; code.push(q); }
  }
  return { def, code, things };
};

if (require.main === module) {
  const R = module.exports(path.resolve(process.argv[2] || path.join(__dirname, '../../src')));
  const by = {};
  for (const k in R.def) by[k.split(':')[0]] = (by[k.split(':')[0]] || 0) + 1;
  console.log('named', JSON.stringify(by), 'places in code', R.code.length, 'things', Object.keys(R.things).length);
  if (process.argv[3]) for (const q of R.code) console.log(q.file + ':' + q.line, q.hand, q.path.join(' > ').slice(0, 110), '|', q.calls.join(','), q.n);
}
