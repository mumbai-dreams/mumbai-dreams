/* names used but never declared anywhere in the joined script. node --expose-internals build/undef.js [file filter] */
const ac = require('internal/deps/acorn/acorn/dist/acorn'),
  fs = require('fs');
const src = fs.readFileSync(__dirname + '/_all.js', 'utf8'),
  map = fs
    .readFileSync(__dirname + '/_map.txt', 'utf8')
    .split('\n')
    .map(l => {
      const i = l.indexOf(' ');
      return [+l.slice(0, i), l.slice(i + 1)];
    });
const ast = ac.parse(src, { ecmaVersion: 'latest', locations: true });
const KN = new Set(
  'window document navigator location performance console Math Object Array Map Set WeakMap Promise Number String Boolean JSON Date RegExp Error Symbol Proxy Infinity NaN undefined isFinite isNaN parseInt parseFloat Float32Array Float64Array Uint8Array Int8Array Uint16Array Int16Array Uint32Array Int32Array Uint8ClampedArray ArrayBuffer DataView atob btoa setTimeout clearTimeout setInterval requestAnimationFrame addEventListener dispatchEvent URLSearchParams localStorage matchMedia innerWidth innerHeight devicePixelRatio Blob Response DecompressionStream createImageBitmap MutationObserver Event KeyboardEvent THREE MAPDATA CONFIG globalThis Reflect arguments fetch Image WebGL2RenderingContext structuredClone Intl screen TextDecoder OffscreenCanvas AudioContext eval'.split(
    ' ',
  ),
);
const out = new Map();
const decl = (p, S) => {
  if (!p) return;
  if (p.type === 'Identifier') S.add(p.name);
  else if (p.type === 'ObjectPattern') p.properties.forEach(q => decl(q.type === 'RestElement' ? q.argument : q.value, S));
  else if (p.type === 'ArrayPattern') p.elements.forEach(q => decl(q, S));
  else if (p.type === 'AssignmentPattern') decl(p.left, S);
  else if (p.type === 'RestElement') decl(p.argument, S);
};
const hoist = (n, S, top) => {
  /* var and function names */ if (!n || typeof n.type !== 'string') return;
  if (n.type === 'FunctionDeclaration') {
    S.add(n.id.name);
    return;
  }
  if (/Function|Class/.test(n.type) && !top) return;
  if (n.type === 'VariableDeclaration' && n.kind === 'var') n.declarations.forEach(d => decl(d.id, S));
  for (const k in n) {
    const v = n[k];
    if (k === 'loc') continue;
    if (Array.isArray(v)) v.forEach(x => x && x.type && hoist(x, S));
    else if (v && v.type) hoist(v, S);
  }
};
const block = (body, S) => {
  for (const s of body) {
    if (s.type === 'VariableDeclaration') s.declarations.forEach(d => decl(d.id, S));
    if (s.type === 'FunctionDeclaration') S.add(s.id.name);
    if (s.type === 'ClassDeclaration') S.add(s.id.name);
  }
};
const use = (n, sc) => {
  if (KN.has(n.name)) return;
  for (let s = sc; s; s = s.up) if (s.set.has(n.name)) return;
  const l = n.loc.start.line;
  let f = '';
  let b = 0;
  for (const [a, x] of map)
    if (a <= l) {
      f = x;
      b = a;
    }
  const k = n.name;
  if (!out.has(k)) out.set(k, []);
  out.get(k).push(f.replace('src/', '') + ':' + (l - b + 1) + ':' + n.loc.start.column);
};
const pat = (p, sc) => {
  if (!p) return;
  if (p.type === 'ObjectPattern')
    p.properties.forEach(q => {
      if (q.type === 'RestElement') return;
      if (q.computed) walk(q.key, sc);
      pat(q.value, sc);
    });
  else if (p.type === 'ArrayPattern') p.elements.forEach(q => pat(q, sc));
  else if (p.type === 'AssignmentPattern') {
    pat(p.left, sc);
    walk(p.right, sc);
  } else if (p.type === 'MemberExpression') walk(p, sc);
  else if (p.type === 'Identifier') use(p, sc);
};
function walk(n, sc) {
  if (!n || typeof n.type !== 'string') return;
  switch (n.type) {
    case 'Identifier':
      return use(n, sc);
    case 'MemberExpression':
      walk(n.object, sc);
      if (n.computed) walk(n.property, sc);
      return;
    case 'Property':
      if (n.computed) walk(n.key, sc);
      walk(n.value, sc);
      return;
    case 'PropertyDefinition':
    case 'MethodDefinition':
      if (n.computed) walk(n.key, sc);
      walk(n.value, sc);
      return;
    case 'LabeledStatement':
      return walk(n.body, sc);
    case 'BreakStatement':
    case 'ContinueStatement':
      return;
    case 'FunctionDeclaration':
    case 'FunctionExpression':
    case 'ArrowFunctionExpression': {
      const S = new Set();
      if (n.id && n.type === 'FunctionExpression') S.add(n.id.name);
      n.params.forEach(p => decl(p, S));
      const s = { set: S, up: sc };
      n.params.forEach(p => pat(p, s));
      if (n.body.type === 'BlockStatement') {
        hoist(n.body, S, true);
        block(n.body.body, S);
        n.body.body.forEach(x => walk(x, s));
      } else walk(n.body, s);
      return;
    }
    case 'ClassDeclaration':
    case 'ClassExpression': {
      const s = { set: new Set(n.id ? [n.id.name] : []), up: sc };
      walk(n.superClass, sc);
      n.body.body.forEach(x => walk(x, s));
      return;
    }
    case 'BlockStatement': {
      const S = new Set();
      block(n.body, S);
      const s = { set: S, up: sc };
      n.body.forEach(x => walk(x, s));
      return;
    }
    case 'SwitchStatement': {
      walk(n.discriminant, sc);
      const S = new Set();
      n.cases.forEach(c => block(c.consequent, S));
      const s = { set: S, up: sc };
      n.cases.forEach(c => {
        walk(c.test, s);
        c.consequent.forEach(x => walk(x, s));
      });
      return;
    }
    case 'ForStatement':
    case 'ForInStatement':
    case 'ForOfStatement': {
      const S = new Set();
      const d = n.init || n.left;
      if (d && d.type === 'VariableDeclaration') d.declarations.forEach(q => decl(q.id, S));
      const s = { set: S, up: sc };
      for (const k of ['init', 'left', 'right', 'test', 'update', 'body']) if (n[k]) walk(n[k], s);
      return;
    }
    case 'CatchClause': {
      const S = new Set();
      decl(n.param, S);
      walk(n.body, { set: S, up: sc });
      return;
    }
    case 'VariableDeclarator':
      pat(n.id, sc);
      walk(n.init, sc);
      return;
    case 'AssignmentExpression':
      pat(n.left, sc);
      walk(n.right, sc);
      return;
    default:
      for (const k in n) {
        if (k === 'loc' || k === 'type') continue;
        const v = n[k];
        if (Array.isArray(v)) v.forEach(x => x && x.type && walk(x, sc));
        else if (v && v.type) walk(v, sc);
      }
  }
}
const G = new Set();
block(ast.body, G);
hoist(ast, G, true);
const g = { set: G, up: null };
ast.body.forEach(x => walk(x, g));
for (const [k, v] of out) console.log(k.padEnd(16), v.slice(0, 4).join('  '));
