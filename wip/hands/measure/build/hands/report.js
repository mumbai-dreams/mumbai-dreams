/* report.js: from the table of measure.js to a page a human reads. node build/hands/report.js OUT.tsv [title] > OUT.md; two tables side by side: node build/hands/report.js BEFORE.tsv AFTER.tsv */
const fs = require('fs');
const FAMILY = [
  [/^wrist\.\w+\.kept/, 'wrist held longer than a moment beyond half its range'], [/^wrist\./, 'wrist beyond its range'], [/^forearm\.roll\.kept/, 'forearm kept twisted'], [/^forearm\.roll/, 'forearm twisted beyond its range'], [/^elbow\.sideways/, 'elbow bends sideways (skin of the arm twists)'], [/^elbow\./, 'elbow beyond its range'], [/^shoulder/, 'shoulder beyond its range'], [/^bone/, 'bone stretched'],
  [/^finger\./, 'finger joint beyond its range'], [/^fingers\.cross/, 'fingers of one hand in each other'], [/^fingers\.in\.palm/, 'finger ends inside the palm'], [/^hands\.cross|other_(hand|forearm|arm)/, 'hands or arms in each other'], [/^hand\.in/, 'hand in the own body or clothes'], [/^forearm\.in/, 'forearm in the own body or clothes'], [/^resting_/, 'arm without a task hangs in the body or clothes (recorded movement)'],
  [/^thing\.depth/, 'fingers or palm in the thing they hold'], [/^thing\.in\./, 'held thing in the own body'], [/^thing\.slides/, 'thing slides in the hand'], [/^thing\.gap/, 'thing floats, no finger touches it'], [/^thing\.digits/, 'thing touched by fewer than two of thumb, fingers, palm'], [/^thing\.on_a_fist/, 'thing stuck to a closed fist'], [/^miss|^outofreach/, 'hand does not reach its target'], [/^contact\.drift/, 'contact slides'], [/^two_hands/, 'two hands on one thing move against each other'],
  [/^floating/, 'hand floats beside the body it should touch'], [/^gaze/, 'eyes elsewhere'], [/^speed\.finger/, 'fingers snap'], [/^speed/, 'arm or hand jumps (faster than a human)'], [/^number|^never/, 'broken numbers'],
];
const family = m => { for (const [r, n] of FAMILY) if (r.test(m)) return n; return m; };
function read(file) {
  const L = fs.readFileSync(file, 'utf8').trim().split('\n').filter(l => l && l[0] !== '#').map(l => { const [entry, body, rate, m, v, l1, frame] = l.split('\t'); return { entry, body, rate: +rate, m, v: +v, l: +l1, frame: +frame }; });
  return L.filter(r => r.m !== 'played').map(r => Object.assign(r, { bad: r.v > r.l, f: family(r.m) })).concat({ played: L.filter(r => r.m === 'played') });
}
/* how far over its limit: ratio for angles and speeds, millimetres count from the limit on */
const worse = r => (r.l > 0 ? r.v / r.l : 1 + r.v);
function sum(rows) {
  const last = rows[rows.length - 1], played = last.played || [], R = rows.slice(0, -1), bad = R.filter(r => r.bad), F = new Map();
  for (const r of bad) { let f = F.get(r.f); if (!f) F.set(r.f, (f = { e: new Set(), n: 0, max: r })); f.e.add(r.entry); f.n++; if (worse(r) > worse(f.max)) f.max = r; }
  return { entries: new Set(played.map(r => r.entry)), plays: played.length, bad, F, clean: [...new Set(played.map(r => r.entry))].filter(e => !bad.some(r => r.entry === e)) };
}
const unit = m => (/^speed\.hand/.test(m) ? ' m/s' : /^speed/.test(m) ? '°/s' : /\.in\.|cross|depth|gap|miss|outofreach|drift|slip|slides|floating|bone/.test(m) ? ' mm' : /digits|fist|number|never/.test(m) ? '' : '°');
const cell = r => `${r.m} ${Math.round(r.v)}${unit(r.m)} (limit ${Math.round(r.l)})`;
function page(file, title) {
  const s = sum(read(file)), o = [];
  o.push(`# ${title || 'Hands: what the measurement found'}`, '', `${s.entries.size} interactions, ${s.plays} plays (body × rate). Without a single fault: ${s.clean.length} interactions. A fault = one measure of one play over its limit.`, '', '| fault | interactions | faults | worst case |', '|---|---|---|---|');
  for (const [n, f] of [...s.F].sort((a, b) => b[1].e.size - a[1].e.size)) o.push(`| ${n} | ${f.e.size} | ${f.n} | ${f.max.entry}, ${f.max.body}: ${cell(f.max)} |`);
  /* who, and how many pictures a second: share of the plays with the fault */
  const plays = new Map(), hit = new Map(), COL = [[/^wrist beyond/, 'wrist'], [/^wrist held/, 'wrist kept'], [/^forearm (kept|twisted)/, 'roll'], [/^elbow bends/, 'elbow sideways'], [/^hand in the/, 'hand in body'], [/^arm without/, 'resting arm'], [/^forearm in/, 'forearm in body'], [/^finger/, 'fingers'], [/^(fingers or palm|thing|held thing)/, 'thing'], [/^hand does not/, 'misses'], [/^(arm or hand jumps|fingers snap)/, 'jumps']];
  const rowsOf = R => R[R.length - 1].played; const all = read(file);
  for (const r of rowsOf(all)) { const k = r.body + ' ' + r.rate; plays.set(k, (plays.get(k) || new Set()).add(r.entry)); }
  for (const r of s.bad) { const c = COL.findIndex(q => q[0].test(r.f)); if (c < 0) continue; const k = r.body + ' ' + r.rate + ' ' + c; hit.set(k, (hit.get(k) || new Set()).add(r.entry)); }
  o.push('', '## By body and by pictures a second (share of the interactions with that fault, in per cent)', '', `| body, rate | plays | ${COL.map(c => c[1]).join(' | ')} |`, `|---|---|${COL.map(() => '---|').join('')}`);
  for (const [k, p] of plays) o.push(`| ${k.replace(' ', ', ')} | ${p.size} | ${COL.map((c, i) => (/ (20|120)$/.test(k) && [4, 5, 6, 8].includes(i) ? '-' : Math.round((100 * (hit.get(k + ' ' + i) || new Set()).size) / p.size))).join(' | ')} |`);
  /* the worst: one line per interaction, by how far its worst measure is over the limit; snaps and digits are counted above and left out here, or they would fill the list */
  const W = new Map(); for (const r of s.bad) if (!/^speed|digits|fist|thing\.gap/.test(r.m)) { const q = W.get(r.entry); if (!q || worse(r) > worse(q)) W.set(r.entry, r); }
  o.push('', '## The thirty worst (one line per interaction)', '', '| interaction | body | measure |', '|---|---|---|');
  for (const r of [...W.values()].sort((a, b) => worse(b) - worse(a)).slice(0, 30)) o.push(`| ${r.entry} | ${r.body}, ${r.rate} a second | ${cell(r)} |`);
  return o.join('\n') + '\n';
}
function compare(a, b) {
  const A = sum(read(a)), B = sum(read(b)), o = ['| fault | interactions before | after | faults before | after |', '|---|---|---|---|---|'];
  for (const n of new Set([...A.F.keys(), ...B.F.keys()])) { const x = A.F.get(n), y = B.F.get(n); o.push(`| ${n} | ${x ? x.e.size : 0} | ${y ? y.e.size : 0} | ${x ? x.n : 0} | ${y ? y.n : 0} |`); }
  return `${A.entries.size} and ${B.entries.size} interactions, ${A.plays} and ${B.plays} plays; without a fault ${A.clean.length} and ${B.clean.length}\n\n` + o.join('\n') + '\n';
}
module.exports = { read, sum, page, compare, family, cell };
if (require.main === module) { const [a, b] = process.argv.slice(2); process.stdout.write(b && /\.tsv$/.test(b) ? compare(a, b) : page(a, b)); }
