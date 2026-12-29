/* words_scan.js [files…] : every piece of text in the source that a player might read and that has no Hindi and Marathi yet. Templates are shown with {expression}. Development only.
   node --expose-internals build/words_scan.js 18g_shops.js 18e_panel.js      ALL=1 shows the known ones too
   Known is: a line English|हिन्दी|मराठी in any file of src/, a text with its Hindi right behind it ['English', 'हिन्दी', 'मराठी'], and a part of a known sentence with a gap for a name.
   What it lists is a hint, not a list of mistakes: letters on boards, names and notes for developers are in it as well */
const fs = require('fs'),
  path = require('path'),
  acorn = require('internal/deps/acorn/acorn/dist/acorn'), // comes with Node, hence --expose-internals
  S = path.join(__dirname, '../src'),
  DEV = /[\u0900-\u097f]/;
const dict = new Set(),
  low = new Set(),
  part = new Set(),
  pats = [],
  bare = t => t.replace(/^[ ·,.:;()“”’]+|[ ·,.:;()“”’]+$/g, '');
for (const f of fs.readdirSync(S)) {
  if (!f.endsWith('.js')) continue;
  const src = fs.readFileSync(path.join(S, f), 'utf8');
  for (const m of src.matchAll(/^(?:.*?`)?([^|\n`]+)\|([^|\n]*)\|([^|\n`]*)(?:`.*)?$/gm)) if (DEV.test(m[2]) && DEV.test(m[3])) dict.add(m[1].trim());
  for (const m of src.matchAll(/(['"])((?:\\.|(?!\1)[^\\\n])+)\1:?\s*[,[]\s*\[?\s*['"`](?=[^'"`\n]*[\u0900-\u097f])/g)) dict.add(m[2].replace(/\\(.)/g, '$1'));
}
for (const e of dict) {
  low.add(e.toLowerCase()); // the game does not mind capital letters either
  if (!/\{[a-z]\}/.test(e)) continue;
  pats.push(new RegExp('^' + e.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{[a-z]\}/g, '(.+?)') + '$'));
  for (const q of e.split(/\{[a-z]\}/)) part.add(bare(q));
}
const known = (t, d = 0) => {
  if (dict.has(t) || dict.has(t.replace(/’/g, "'")) || low.has(t.toLowerCase()) || !/[A-Za-z]{2}/.test(t.replace(/\{[^}]*\}/g, ''))) return true;
  if (d > 3) return false;
  if (part.has(bare(t)) || dict.has(t.replace(/ +·$/, ''))) return true;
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
  T.forEach(([l, raw], i) => {
    // the translation stands right beside it
    if (T[i + 1] && !DEV.test(raw) && DEV.test(T[i + 1][1]) && T[i + 1][0] - l < 4 && !process.env.ALL) return;
    for (const t0 of raw.split(/<[^>]*>|\n/)) {
      const t = t0.trim();
      if (t.length < 2 || !/[A-Za-z]{2}/.test(t) || seen.has(t)) continue;
      if (
        DEV.test(t) ||
        /^[a-z0-9_.#-]+$|^\.\w/.test(t) ||
        /^(Key[A-Z]|Digit\d|Arrow\w+|Numpad\w+|(Shift|Control|Alt)(Left|Right)?|Enter|Esc|Escape|Space|Backspace|Backquote|Tab)$/.test(t) ||
        /^[MmLlHhVvCcZz0-9 .,-]+$/.test(t) ||
        (/[{};]\s*$|^#|px|rgba?\(|gradient|^[\w-]+:[\w-]+/.test(t) && !/ ·  | \{/.test(t)) ||
        /gl_|vec[234]|float |uniform|texture2D|void main|[=<>*;]|[a-z]\(|^[a-z]+[A-Z]\w*$/.test(t)
      )
        continue;
      seen.add(t);
      if (!process.env.ALL && known(t)) continue;
      console.log(l + ' ' + t);
    }
  });
}
