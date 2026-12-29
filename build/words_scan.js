/* words_scan.js [files…] : every piece of text in the source that a player might read and that the dictionary does not know yet. Templates are shown with {expression}. Development only.
   node --expose-internals build/words_scan.js 18d_wares.js 18e_panel.js      ALL=1 shows the known ones too */
const fs = require('fs'),
  path = require('path'),
  acorn = require('internal/deps/acorn/acorn/dist/acorn'), // comes with Node, hence --expose-internals
  S = path.join(__dirname, '../src');
const dict = new Set(),
  pats = [];
for (const f of ['19p_words.js', '19p_words2.js']) {
  const p = path.join(S, f);
  if (!fs.existsSync(p)) continue;
  for (const m of fs.readFileSync(p, 'utf8').matchAll(/^(?:for \(const l of `)?([^|\n]+)\|([^|\n]+)\|([^|\n]+?)(?:`\.split.*)?$/gm)) {
    dict.add(m[1]);
    if (/\{[a-z]\}/.test(m[1])) pats.push(new RegExp('^' + m[1].replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{[a-z]\}/g, '(.+?)') + '$'));
  }
}
const known = (t, d = 0) => {
  if (dict.has(t) || dict.has(t.replace(/’/g, "'")) || !/[A-Za-z]{2}/.test(t.replace(/\{[^}]*\}/g, ''))) return true;
  if (d > 3) return false;
  if (t.includes('  ·  ')) return t.split('  ·  ').every(q => known(q, d + 1));
  return pats.some(p => {
    const m = p.exec(t.replace(/\{[^}]*\}/g, '7'));
    return m && m.slice(1).every(v => known(v, d + 1));
  });
};
for (const f of process.argv.slice(2)) {
  const src = fs.readFileSync(f[0] === '/' ? f : path.join(S, f), 'utf8'),
    T = [],
    seen = new Set();
  let ast;
  try {
    ast = acorn.parse(src, { ecmaVersion: 2023, sourceType: 'script', locations: true, allowReturnOutsideFunction: true });
  } catch (e) {
    console.log(f, 'does not parse', e.message);
    continue;
  }
  const walk = (n, up, key) => {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) {
      n.forEach(q => walk(q, up, key));
      return;
    }
    if (typeof n.type !== 'string') return;
    if (
      n.type === 'Literal' &&
      typeof n.value === 'string' &&
      !(up && up.type === 'Property' && key === 'key') &&
      !(up && up.type === 'MemberExpression')
    )
      T.push([n.loc.start.line, n.value]);
    if (n.type === 'TemplateLiteral') {
      let t = '';
      n.quasis.forEach((q, i) => {
        t += q.value.cooked;
        if (n.expressions[i]) t += '{' + src.slice(n.expressions[i].start, n.expressions[i].end).slice(0, 46) + '}';
      });
      T.push([n.loc.start.line, t]);
    }
    for (const k in n) if (k !== 'loc' && k !== 'type' && typeof n[k] === 'object') walk(n[k], n, k);
  };
  walk(ast, null, '');
  console.log('=== ' + f);
  for (const [l, raw] of T)
    for (const t0 of raw.split(/<[^>]*>|\n/)) {
      const t = t0.trim();
      if (t.length < 2 || !/[A-Za-z]{2}/.test(t) || seen.has(t)) continue;
      if (
        /[\u0900-\u097f]/.test(t) ||
        /^[a-z0-9_.#-]+$/.test(t) ||
        /^[MmLlHhVvCcZz0-9 .,-]+$/.test(t) ||
        (/[{};]\s*$|^#|px|rgba?\(|gradient|^[\w-]+:[\w-]+/.test(t) && !/ ·  | \{/.test(t)) ||
        /gl_|vec[234]|float |uniform|texture2D|sin\(|void main/.test(t)
      )
        continue;
      seen.add(t);
      if (!process.env.ALL && known(t)) continue;
      console.log(l + ' ' + t);
    }
}
