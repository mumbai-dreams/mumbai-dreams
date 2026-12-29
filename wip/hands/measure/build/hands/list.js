/* list.js: every interaction in which a hand holds, touches or gestures, found in the running game and in its source.
   list(B) gives entries { id, kind, name, how, d, hand, things, thing, touch, look, fight, file, line, who, what }; all of them can be played with HQ.play (ingame.js).
   By itself: node --expose-internals build/hands/list.js [src=folder] [out=CATALOGUE.md] [found=OUT.tsv] [top=text.md] writes the page, one line each, with the places in the source that no entry covers at the end */
const fs = require('fs'), path = require('path'), scan = require('./scan.js');

/* what cannot be read off the code: name -> what the hand is on. '=' in front: a part of a body or a surface it has to touch (then a gap counts as floating) */
const ON = {
  'hold:hips': '=own hips', 'hold:fold': '=own arms', 'hold:lean': '=own arms', 'hold:back': '=own back, other hand', 'hold:backO': '=own back, other hand', 'hold:xleg': '=own knees', 'hold:namas': '=other palm', 'hold:clapF': 'other palm', 'hold:garbaP': 'other palm', 'hold:strap': '=strap on the chest',
  'hold:grip': 'handle under the roof of the train', 'hold:gripL': 'handle under the roof of the train', 'hold:post': 'pole at the train door', 'hold:push': 'bar of a handcart', 'hold:pull': 'bars of a handcart', 'hold:signal': 'nothing', 'hold:hawk': 'own mouth', 'hold:nach': 'nothing', 'hold:nach2': 'nothing', 'hold:gale': 'the other person', 'hold:head0': 'nothing',
  'hold:chatL': 'talk on a bench', 'hold:chatR': 'talk on a bench', 'hold:hearL': 'listening on a bench', 'hold:hearR': 'listening on a bench', 'hold:serve': 'counter and goods', 'hold:offer': 'small ware', 'hold:photo': 'telephone', 'hold:text': 'telephone', 'hold:call': 'telephone at the ear', 'hold:crate': 'load on the head', 'hold:head1': 'load on the head', 'hold:head2': 'load on the head',
  'pose:hips': '=own hips', 'pose:fold': '=own arms', 'pose:clasp': '=other hand', 'pose:elbow': '=own left elbow', 'pose:namaste': '=other palm', 'pose:heart': '=own chest', 'pose:pocket': 'trouser pockets', 'pose:breast': 'breast pocket', 'pose:chin': '=own chin', 'pose:neck': '=own neck', 'pose:thigh': '=own thigh', 'pose:lap': '=own thigh', 'pose:watch': 'own watch', 'pose:hug': 'the other person', 'pose:meet': 'thing that changes hands', 'pose:give': 'what he gives', 'pose:take': 'what he takes',
  'pose:touch': 'wall, door, window', 'pose:strap': 'rail or handle overhead', 'pose:down': 'table, counter, sill', 'pose:window': 'sill of a car window', 'pose:wipe': 'cloth', 'pose:slap': 'table', 'pose:pat': 'shoulder, table', 'pose:tray': 'tray, box', 'pose:lift': 'crate overhead', 'pose:throw_': 'crate', 'pose:tug': 'strap of a bag', 'pose:crank': 'crank', 'pose:drum': 'drum', 'pose:work': 'tool', 'pose:torch': 'torch', 'pose:eat': 'plate and mouth', 'pose:meter': 'taxi meter', 'pose:toss': 'thing thrown',
  'habit:wipe': '=own trousers', 'habit:pendant': '=own chain', 'habit:hair': '=own hair', 'habit:knuckles': '=other hand',
  'street:ears': '=own ears', 'street:namaste': '=other palm', 'street:heart': '=own chest', 'street:brush': '=own clothes', 'street:face': '=own face', 'street:watch': 'own watch', 'street:shake': 'hand of the other one', 'street:hug': 'the other person', 'street:give': 'money, thing', 'street:take': 'money, thing', 'street:roof': 'over the own head', 'street:duck': '=own head', 'street:clap': 'other palm', 'street:bang': 'bonnet, table', 'street:help': 'somebody on the ground',
  'move:strap': 'rail in the bus', 'move:busseat': '=own thighs', 'move:ridesit': '=own thighs', 'move:yield': 'nothing, hands up', 'move:stir': 'pot and spoon', 'move:wash': 'own face', 'move:touch': 'switch', 'move:lie': 'own belly, pillow', 'move:draw': 'sheet and pencil', 'move:fixlow': 'wheel, engine', 'move:grip': 'collar of the other one', 'move:gripd': 'hands at his collar', 'move:limp': 'own ribs', 'move:sitdown': 'ground',
};
/* the gaze belongs to the hands: whoever reads, writes, counts or hands something over looks there */
/* (in films the script says where an actor looks, so there it is measured in the films themselves) */
const LOOKS = new Set(['hold:paper', 'hold:text', 'hold:textS', 'hold:garland', 'hold:shine', 'hold:fry', 'hold:photo', 'street:watch', 'street:give', 'street:take', 'move:stir', 'move:draw', 'move:fixlow']);
/* movements that touch nothing: a stretched arm there misses no target */
const FREE_ = /^(street:(point|up|wag|stop|hail|shrug|calm|thumb|roof|help)|pose:(point|jab|stop|cheer|toss|beat|shrug|throw_|lift|drum)|hold:(signal|nach|nach2|sparkP|throwP|garba|offer)|move:(f_|reel|yield|sneak|tired|air|crouchjump|landhard|hit|guard|roll|spun|limp|gun)|state:(punch|swing|batidle|jump|swim|netup|point|handsup|toss|sling|wave|dance)|item:.*throw|item:.*swing|gym:(baithak|salute|gada|mudgar))/;
/* a place that does not move: the hand must not slide on it */
const FIXED = new Set(['hold:grip', 'hold:gripL', 'hold:post', 'pose:strap', 'pose:touch', 'pose:down', 'pose:window', 'move:strap']);
/* seconds of a round, where the movement of a hold is longer than three */
const ROUND = { glass: 6.5, sipS: 6.5, eatP: 5.5, eatV: 5.5, hawk: 7.5, signal: 9.5, throwP: 4, pichP: 3.5, serve: 3.8, grip: 6, gripL: 6, post: 6, aartiP: 3.5 };
const SITS = new Set(['textS', 'sipS', 'chatL', 'chatR', 'hearL', 'hearR']), WALKS = new Set(['umb', 'text', 'call', 'lathi', 'ball', 'bagR', 'bagL', 'bags', 'crate', 'head1', 'case2', 'strap', 'bookL', 'tray', 'cane', 'staff', 'backO', 'back', 'push', 'pull', 'broom', 'sellA', 'sellC', 'sellP', 'shoulder', 'papers']);
/* what goes with a hold where no role of the wardrobe tells it */
const WITH = { text: ['phoneT'], call: ['phoneC'], photo: ['phoneP'], umb: ['umb'], lathi: ['lathiH'], ball: ['ball'], textS: ['phoneT'], glass: ['glass'], sipS: ['glass'], paper: ['paper'], fan: ['fanR'], fanS: ['fanR'], eatV: ['vadap'], eatP: ['dona'], dholP: ['dhol', 'dholR', 'dholL'], tashaP: ['tasha', 'tashaR', 'tashaL'], zanjP: ['zanjR', 'zanjL'], flagP: ['bhagwa'], aartiP: ['aarti'], garbaD: ['danR', 'danL'], sparkP: ['sparkS'], throwP: ['gulalP'], pichP: ['pich'] };
const SEAT = { car: 'drive', bike: 'ride' };
const WHO = { hold: 'people of the street', pose: 'actors in films, the hero too', habit: 'the hero waiting, films', street: 'passers-by, talks', gym: 'the hero and men in the gym', move: 'the hero, some for others', state: 'crews, police, the hero', arm: 'crews (the hero uses the same code)', ride: 'drivers, riders, passengers', item: 'the hero', food: 'the hero', clip: 'everybody' };

function list(B, o = {}) {
  const S = o.scan || scan(B.dir), L = [], ev = s => JSON.parse(B.ev('JSON.stringify(' + s + ')'));
  const add = (kind, name, x = {}) => {
    const key = kind + ':' + name, def = S.def[(kind === 'gym' ? 'exercise' : kind === 'habit' ? 'gesture' : kind) + ':' + name] || {}, on = ON[key] || '';
    const e = Object.assign({ id: key + (x.tag ? '+' + x.tag : ''), kind, name, d: 3, hand: null, file: def.file || '', line: def.line || 0, who: WHO[kind], what: on.replace(/^=/, ''), look: LOOKS.has(key), fixed: FIXED.has(key) ? 1 : 0, free: FREE_.test(key + (x.act || '')) ? 1 : 0 }, on[0] === '=' ? { touch: 1 } : null, x);
    delete e.tag;
    L.push(e);
    return e;
  };
  /* recorded movements, as they are */
  for (const [n, d, v] of ev('Object.values(HUM.clip).map(c => [c.n, c.d, c.v || 0])')) add('clip', n, { sex: /^f/.test(n) || ['hair', 'idle3', 'idle4', 'chuckle', 'sitL'].includes(n) ? 'f' : 'm', d: Math.min(4, Math.max(2.4, d)), what: 'recorded arms, one finger pose', file: 'people.json' });
  /* the street: which things go with which hold is asked of the wardrobe */
  const things = ev(`(() => { const M = {}; for (const k in ROLE) for (let s = 1; s < 26; s++) { let o; try { o = roleOf(RNG(s * 31), k); } catch (e) { continue; } const h = o.hold || o.hs; if (!h || !HOLD[h]) continue; const T = (o.g || []).filter(q => TH[q[0]] && typeof TH[q[0]].at === 'number' && TH[q[0]].at > 21 && TH[q[0]].at < 26 && q[4]).map(q => q[0]).join(' '); (M[h] || (M[h] = {}))[T] = 1; } if (typeof HGOODS !== 'undefined') for (const k in HGOODS) { const G = HGOODS[k]; for (const h of [G.w, G.a]) (M[h] || (M[h] = {}))[G.g.join(' ')] = 1; } const R = {}; for (const h in M) R[h] = Object.keys(M[h]).filter(Boolean); return R; })()`);
  const holds = ev('Object.keys(HOLD).filter(Boolean).map(k => [k, HOLD[k].fr || 0, HOLD[k].fl || 0])');
  for (const [n, r, l] of holds) {
    const T = (things[n] || []).map(s => s.split(' '));
    if (!T.length) T.push(WITH[n] || []);
    for (const g of T) {
      const x = { seated: /^(grip|gripL|post)$/.test(n) ? 1 : 0, things: g, tag: g.join('+'), d: ROUND[n] || 3, hand: r && l ? 'both' : r ? 'R' : l ? 'L' : null, how: SITS.has(n) ? 'sit' : n === 'fanS' ? 'squat' : 'idle', what: g.join(', ') || (ON['hold:' + n] || '').replace(/^=/, '') };
      add('hold', n, x);
      if (WALKS.has(n) && g === T[0]) { const w = add('hold', n, Object.assign({}, x, { how: 'walk', d: 3.4 })); w.id += '/walk'; }
    }
  }
  /* films: every gesture, and everything that is carried in the pose made for it, in either hand, standing and sitting */
  const poses = ev('Object.keys(CINE.pose).map(k => [k, CINE.pose[k].d || 0, !!CINE.pose[k].both])'), props = ev('Object.keys(CINE.prop).map(k => [k, CINE.prop[k].pose || "", CINE.prop[k].two || 0, CINE.prop[k].sip || 0])');
  const HEAD = new Set(['nod', 'no', 'wobble', 'doze', 'leanBack', 'leanto', 'shoulder']), CARRY = new Set(props.map(p => p[1])), SITP = new Set(['ear', 'read', 'glass', 'print', 'chest', 'notes', 'give', 'take', 'fold', 'clasp', 'beat', 'heart', 'jab', 'watch', 'down', 'lap', 'shrug', 'eat']);
  for (const [n, d, both] of poses) {
    if (CARRY.has(n) && !d) continue;
    const x = { d: d && d < 900 ? d : 3.4, hand: both ? 'both' : null, head: HEAD.has(n) ? 1 : 0 };
    if (n === 'wash') continue;
    add('pose', n, x);
    if (SITP.has(n)) add('pose', n, Object.assign({}, x, { how: 'sit', id: 'pose:' + n + '/sit' }));
  }
  for (const [k, p, two, sip] of props) {
    if (!p) continue;
    const x = { thing: k, things: [], tag: k, hand: two || p === 'tray' || p === 'lift' ? 'both' : 'R', d: sip ? 5.5 : 3.4, sip, what: k };
    const e = add('pose', p, x); e.propfile = S.def['prop:' + k];
    if (SITP.has(p)) { const q = add('pose', p, Object.assign({}, x, { how: 'sit' })); q.id += '/sit'; }
    if (x.hand === 'R' && p !== 'ear') { const q = add('pose', p, Object.assign({}, x, { side: 'L', hand: 'L' })); q.id += '/left'; }
  }
  for (const [n, d] of ev('Object.keys(GESTURES).map(k => [k, GESTURES[k].d])')) add('habit', n, { d });
  /* the table of the street gestures is private to its file: names and seconds are read from the source */
  { const f = path.join(B.dir, '14f_minds.js'), t = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '', m = t.match(/const GES = \{([^}]*)\}/); if (m) for (const q of m[1].matchAll(/(\w+):\s*([\d.e]+)/g)) if (!['nod', 'no', 'wob', 'bow'].includes(q[1])) add('street', q[1], { d: Math.min(3.5, +q[2]), file: '14f_minds.js', line: t.slice(0, t.indexOf(`case '${q[1]}'`, t.indexOf('procPost = function'))).split('\n').length }); }
  const GRIPS = { gada: 'mace', mudgar: 'two clubs', bench: 'bar', pull: 'bar overhead', rope: 'rope, both ends', dand: 'floor', baithak: 'nothing', malkhamb: 'pole', bag: 'boxing bag' };
  for (const n of ev('Object.keys(EX.X)')) add('gym', n, { d: 5.2, what: GRIPS[n] || '', fight: /bag|punch/.test(n) ? 1 : 0, touch: 0 });
  /* key poses; those that need a door, a wall or another person are played by the whole game only */
  const NEEDS = new Set(['getin', 'haul', 'dragged', 'vault', 'hop', 'scale', 'dangle', 'getup', 'surf']);
  const blows = ev('Object.fromEntries(Object.keys(BLOWS).map(k => ["f_" + k, BLOWS[k].dur]))'), STATIC = { gunstand: 1, gunkneel: 1 };
  for (const n of ev('Object.keys(POSES)')) { const x = NEEDS.has(n) ? { only: 'whole game: needs a door, a wall or another person' } : {}; if (blows[n]) Object.assign(x, { d: blows[n] + 0.1, fight: 1, what: 'fists' }); if (n === 'guard' || n === 'hit') Object.assign(x, { fight: 1, d: n === 'hit' ? 0.6 : 2.5, what: 'fists' }); if (n === 'yield') x.vt = 1; if (n === 'reel') x.d = 0.62; if (STATIC[n]) x.head = 1; if (n === 'strap' || n === 'busseat') x.d = 6; add('move', n, x); }
  /* states without a table: 13c, police, crews */
  const C = '13c_motion.js', P = '19j_lawgear.js', K = '19k_crews.js';
  for (const [st, x] of [['punchR', { file: C, line: 1022, fight: 1, d: 0.4, what: 'fist' }], ['punchL', { file: C, line: 1039, fight: 1, d: 0.4, what: 'fist' }], ['swing', { file: C, line: 1063, fight: 1, d: 0.6, weapon: 'bat', what: 'bat' }], ['batidle', { file: C, line: 1072, weapon: 'bat', what: 'bat' }], ['cower', { file: C, line: 1076, what: 'own head', touch: 1 }], ['jump', { file: C, line: 1083, d: 0.8, what: 'air' }], ['swim', { file: C, line: 1089, what: 'water' }], ['photo', { file: C, line: 128, what: 'telephone (clip)' }], ['wave', { file: C, line: 130, what: 'nothing (clip)' }], ['drink', { file: C, line: 133, what: 'drink (clip)' }], ['dance', { file: C, line: 135, what: 'nothing (clip)' }], ['squat', { file: C, line: 119, what: 'clip' }], ['sit', { file: C, line: 117, what: 'clip', d: 6 }],
    ['handsup', { file: P, line: 207, what: 'nothing' }], ['hold', { file: P, line: 215, what: 'arm of the arrested man, stick', near: 0.62 }], ['netup', { file: P, line: 236, what: 'net', d: 1.1 }], ['kneel', { file: P, line: 247, what: 'somebody on the ground' }], ['sling', { file: K, line: 401, on: { kit: 'gulel' }, what: 'sling', d: 1.3 }], ['toss', { file: K, line: 418, on: { kit: 'balloon' }, what: 'thing thrown', d: 1.0, fight: 1 }]]) add('state', st, Object.assign({ st }, x));
  add('state', 'radio', { st: 'idle', on: { radio: 1 }, file: P, line: 254, what: 'radio at the shoulder' }); add('state', 'point', { st: 'point', on: { point: 0.4 }, file: P, line: 256, what: 'nothing' });
  /* the hero's bat and whatever else he swings, crews' weapons in every state of their machine */
  for (const [n, eq, un, rel, cd] of ev('Object.keys(ARMS).map(k => [k, ARMS[k].eq || .4, ARMS[k].un || .3, ARMS[k].rel || 0, ARMS[k].cd || .4])')) for (const [st, T, d, k] of [['Idle', 9, 2.4, 0], ['Aiming', 9, 2.4, 1], ['Firing', Math.max(0.3, cd), Math.max(0.5, cd), 1], ['Reloading', rel || 1, rel || 1, 0], ['Equipping', eq, eq, 0], ['Unequipping', un, un, 0]]) if (st !== 'Reloading' || rel) add('arm', n, { st, T, d, k, id: `arm:${n}/${st}`, hand: 'both', what: n, file: '19gc_hands.js', line: 412, fight: st === 'Firing' ? 1 : 0, moves: /Equip|Unequip|Reload/.test(st) ? 1 : 0 });
  for (const [n, two, w, get] of ev('Object.keys(IT).map(k => [k, IT[k].two || 0, IT[k].w || 0, IT[k].get || 0])')) if (!get) { const x = { hand: two ? 'both' : 'R', what: n, file: '19c_pickup.js', line: 881, hero: 1 }; add('item', n, Object.assign({ d: 2.6 }, x)); add('item', n, Object.assign({ act: w ? 'swing' : 'throw', d: 0.55, fight: 1, id: `item:${n}/${w ? 'swing' : 'throw'}` }, x)); }
  add('item', 'bottle', { pick: 1, d: 0.5, id: 'item:pick up', hand: 'R', what: 'anything on the ground', file: '19c_pickup.js', line: 885, hero: 1 });
  { const seen = new Set(); for (const [n, w, g, c] of ev('Object.keys(EATS).map(k => { const E = eatWay(k); return [k, E.w || "bite", E.g || "", E.n]; })')) { const k = w + g; if (seen.has(k) && w !== 'dish') continue; if (w === 'dish' && seen.has(k)) continue; seen.add(k); add('food', n, { d: Math.min(5, 0.4 + c * 1.4), hand: w === 'dish' ? 'both' : 'R', what: `${n} (${w})`, file: '18r_food.js', line: 797, hero: 1 }); } }
  /* vehicles */
  for (const [k, type, pose, two, three, cycle] of ev('Object.keys(VEH).map(k => [k, k, VEH[k].pose || "", VEH[k].two || 0, VEH[k].three || 0, VEH[k].cycle || 0])')) {
    if (!SEAT[pose] && pose !== 'pull') continue;
    const bus = /bus|^edd$|^emidi$|^tour$/.test(k) && k !== 'bus', x = { type: bus ? 'bus' : type, key: bus ? k : null, seated: pose === 'pull' ? 0 : 1, hand: 'both', d: 4, file: pose === 'bike' ? C : pose === 'pull' ? '14l_fleet.js' : '14j_cabin.js', line: pose === 'bike' ? 1095 : pose === 'pull' ? 567 : 263, what: pose === 'pull' ? 'crossbar' : pose === 'bike' ? 'handlebar' : 'steering wheel' };
    for (const act of pose === 'pull' ? ['pull'] : pose === 'bike' ? (k === 'bike' ? ['steer', 'bump'] : ['steer']) : ['taxi', 'truck', 'bus'].includes(k) ? ['steer', 'bump', 'gear', 'back', 'horn'] : ['steer']) add('ride', k, Object.assign({}, x, { act, id: `ride:${k}/${act}`, fixed: act === 'bump' ? 1 : 0 }));
  }
  for (const t of ev('Object.keys(BACKSEAT)')) add('ride', t, { type: t, seat: 'back', id: `ride:${t}/passenger`, seated: 1, what: 'own lap', touch: 1, file: '19d_passengers.js', line: 14, d: 4 });
  add('ride', 'bus', { type: 'bus', seat: 'pax', id: 'ride:bus/passenger', seated: 1, what: 'own thighs', touch: 1, file: '15h_rides.js', line: 896, d: 4 }); add('ride', 'bus', { type: 'bus', seat: 'cond', id: 'ride:bus/conductor', seated: 1, fixed: 1, what: 'rail', hand: 'R', file: '15h_rides.js', line: 924, d: 6 });
  /* one thing in both hands: they must keep their distance */
  const ONE = /^(hold:(tray|paper|push|pull|broom|crate|flagP|pichP|aartiP|sellT)|pose:(tray|lift)|gym:(gada|bench|pull)|arm:(dabba|dhappa)\/(Idle|Aiming)|arm:popat\/Aiming|ride:\w+\/(steer|bump|pull))/;
  for (const e of L) e.one = ONE.test(e.id) || (e.kind === 'item' && e.hand === 'both' && !e.act) ? 1 : 0;
  /* what must not slide is watched for five seconds */
  for (const e of L) if (e.fixed && e.kind !== 'ride') e.d = Math.max(e.d, 6);
  /* gestures of films, of the street and habits go back by themselves before their time is over */
  for (const e of L) if (e.kind === 'pose' && !e.thing) e.out = 0.6; else if (e.kind === 'street') e.out = 0.36; else if (e.kind === 'habit') e.out = 0.46;
  /* the same id twice: numbered */
  const seen = new Map(); for (const e of L) { const n = (seen.get(e.id) || 0) + 1; seen.set(e.id, n); if (n > 1) e.id += '#' + n; }
  L.scan = S;
  return L;
}
/* places in the source that move a hand and belong to no entry */
function rest(L) {
  const S = L.scan, named = new Set(L.map(e => e.file + ':' + e.line)), out = [];
  for (const q of S.code) {
    const p = q.path.join(' > ');
    if (/^(HOLD|CINE\.pose|GESTURES|POSES)\b|^EX > (put|along)|^(Rh|Lh|hangArm|onPole|fistTo|clipHold|palmOn|turnTo|handAt|R3|R|L|X|rh|lh|aimTo|palmTo|rollHand|closeHand)$/.test(p) || /^1[38][a-z0-9]*_(roles|acting|scenes)/.test(q.file) && /C\.|HOLD|pose/.test(p)) continue;
    if (!q.calls.some(c => ['reach', 'handAt', 'palmOn', 'turnHand', 'aimTo', 'palmTo', 'overlay', 'fistTo', 'onPole'].includes(c))) continue;
    out.push(q);
  }
  return out;
}
/* which hands the code really sends somewhere, seen in the game itself */
function hands(HQ, L, body = 'm-normal') {
  for (const e of L) {
    if (e.only) continue;
    const u = { L: 0, R: 0 }; let n = 0;
    try { HQ.play(e, e.hero ? 'hero' : e.sex === 'f' ? 'f-normal' : body); for (let r = 0; r >= 0 && n < 400; n++) { r = HQ.next(1 / 15); if (HQ.ph === 1) for (const k of ['L', 'R']) if (HQ.goal[k] && HQ.goal[k].w > 0.3) u[k]++; } } catch (er) { e.fail = String(er.message); continue; }
    e.sent = (u.L > 2 ? 'L' : '') + (u.R > 2 ? 'R' : '');
  }
}
const GROUP = { hold: 'People of the street: what they hold and how they stand', pose: 'Films: gestures and things in the hand', street: 'Gestures of passers-by and in talks', habit: 'Habits while waiting', move: 'Movements from key poses: blows, seats, chores', state: 'States of police, crews and play', arm: 'Toy weapons', item: 'Things picked up, swung and thrown', food: 'Eating and drinking', ride: 'Vehicles: wheel, handlebar, seats', gym: 'Exercises', clip: 'Recorded movements (one pose of the fingers for all)' };
/* the page. found: the table of measure.js, if there is one; top: text kept at the beginning */
function page(L, o = {}) {
  const out = ['# Every hand in the game', '', `${L.length} interactions in which a hand holds, touches or gestures, found by build/hands/list.js in the running game (its tables of holds, gestures, movements, props, weapons, food and vehicles) and in the source.`, 'One line each: name | thing or surface | hand (L, R; "clip" = no hand is sent anywhere, the arm plays as recorded) | who | where it is written' + (o.found ? ' | measured faults, worst first' : ''), '', "Play one: `node --expose-internals build/hands/measure.js only='pose:print+photo' bodies=m-normal rates=60`", ''];
  if (o.top) out.push(o.top.trim(), '');
  const rp = o.found && require('./report.js'), F = new Map();
  if (rp) { const R = rp.read(o.found); for (const r of R.slice(0, -1)) if (r.bad) { const m = r.m.replace(/\.[LR]$/, ''), f = F.get(r.entry) || new Map(), q = f.get(m); if (!q || r.v > q.v) f.set(m, r); F.set(r.entry, f); } for (const r of R[R.length - 1].played) if (!F.has(r.entry)) F.set(r.entry, new Map()); }
  const over = r => (r.l > 0 ? r.v / r.l : 1 + r.v), show = id => { const f = F.get(id); if (!f) return 'not played'; const W = [...f.values()].filter(r => !/^speed|digits|fist/.test(r.m)).sort((a, b) => over(b) - over(a)); return f.size ? `${f.size}: ` + W.slice(0, 3).map(r => rp.cell(r).replace(/ \(limit.*/, '')).join(', ') + ([...f.keys()].some(m => /^speed/.test(m)) ? (W.length ? ', ' : '') + 'jumps' : '') : 'none'; };
  for (const g in GROUP) {
    const M = L.filter(e => e.kind === g); if (!M.length) continue;
    out.push(`## ${GROUP[g]} (${M.length})`, '', `| name | thing or surface | hand | who | where |${o.found ? ' faults |' : ''}`, `|---|---|---|---|---|${o.found ? '---|' : ''}`);
    for (const e of M) out.push(`| ${e.id} | ${e.what || '-'} | ${e.only ? '-' : e.sent === undefined ? e.hand || '-' : e.sent || 'clip'} | ${e.who || ''} | ${e.file}${e.line ? ':' + e.line : ''} |${o.found ? ` ${e.only ? e.only : show(e.id)} |` : ''}`);
    out.push('');
  }
  if (L.scan) { const R = rest(L); out.push(`## Places in the source that move a hand and belong to no line above (${R.length})`, '', 'They need a certain spot, vehicle or person and are played by the whole game only.', ''); for (const q of R) out.push(`- ${q.file}:${q.line} ${q.path.join(' > ')} (${q.calls.join(', ')})`); }
  return out.join('\n') + '\n';
}
module.exports = Object.assign(list, { rest, hands, page });

if (require.main === module)
  (async () => {
    const A = Object.fromEntries(process.argv.slice(2).map(a => { const i = a.indexOf('='); return i < 0 ? [a, 1] : [a.slice(0, i), a.slice(i + 1)]; }));
    const B = await require('./bench.js')({ src: A.src || 'src' });
    B.ev(fs.readFileSync(path.join(__dirname, 'ingame.js'), 'utf8'), 'ingame.js');
    const L = list(B); hands(globalThis.HQ, L);
    fs.writeFileSync(A.out || 'CATALOGUE.md', page(L, { found: A.found, top: A.top && fs.readFileSync(A.top, 'utf8') }));
    console.log(L.length, 'interactions,', rest(L).length, 'places without one');
    process.exit(0);
  })().catch(e => { console.log('FAIL', String(e.stack || e).slice(0, 1500)); process.exit(1); });
