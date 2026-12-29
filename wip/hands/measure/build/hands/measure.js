/* measure.js: plays the interactions of list.js with people of every size at several rates and measures arms, hands and contacts.
   node --expose-internals build/hands/measure.js [src=folder] [out=file.tsv] [only=text or /pattern/] [bodies=m-normal,f-normal] [rates=60] [group=hold,pose,...] [md=summary.md]
   A line of the table: entry, body, rate, measure, value, limit, frame. Kept are all values above half of their limit; what is missing was smaller. Seeds are fixed: the same call gives the same table */
const path = require('path'), fs = require('fs');
const SH = require('./shapes.js'), AN = require('./angles.js');
const { LIMITS } = AN, { Meshes, Body, Thing, segSeg, turn, HAND, FORE, UPPER, F0 } = SH;
const SIDE = ['L', 'R'], DIGIT = ['thumb', 'index', 'middle', 'ring', 'little'], JOINT = ['Base', 'Middle', 'End'];

/* what counts as a fault besides the joints. mm: [films and close-ups, play]; speed of a hand in metres a second: [everyday, blows] */
const LIM = {
  body: [5, 10], forearm: [8, 15], hands: [5, 8], thing: [4, 8], gap: [5, 10], miss: [10, 20], drift: [10, 10], slip: [10, 10], cross: [3, 4], palm: [4, 5], gaze: 40, digits: 2, hand: [7, 14],
};

class Meter {
  constructor(HQ, B, file) { this.HQ = HQ; this.B = B; this.M = new Meshes(file || path.join(__dirname, 'people_geo.json')); this.bodies = new Map(); this.things = new Map(); this.S = {}; }
  body(name, sk) {
    if (this.bodies.has(name)) return this.bodies.get(name);
    sk = sk || this.B.ev(`HUM.sk.${this.HQ.bodies[name].k}`);
    const b = new Body(this.M, sk, this.HQ.parts(name), this.HQ.bodies[name].fat);
    this.bodies.set(name, b);
    return b;
  }
  thing(name) {
    if (this.things.has(name)) return this.things.get(name);
    const g = this.HQ.mesh(name), t = g && !g.bad && g.p.length ? new Thing(g.p, g.ix) : null;
    this.things.set(name, t);
    return t;
  }

  /* one entry with one body at one rate */
  run(entry, bodyName, rate, o = {}) {
    const HQ = this.HQ, T = this.take(entry, this.body(bodyName, this.B.ev(`HUM.sk.${HQ.bodies[bodyName].k}`)), rate, o);
    HQ.play(entry, bodyName);
    let n = 0;
    for (; n < 20000; n++) { if (HQ.next(1 / rate) < 0) break; T.frame(HQ, n); }
    if (n >= 20000) T.note('never_ends', 1, 0, n);
    return { R: T.end(), frames: n };
  }
  /* what is measured while one person does one thing: frame(H, n) once for every picture, end() gives all measures. H as ingame.js keeps it: P, Q, s, t, ph (1 = the interaction runs), t0, t1, got, held, goal, frame */
  take(entry, body, rate, o = {}) {
    const sk = body.sk, prep = this.S[sk.k] || (this.S[sk.k] = AN.prepare(sk, body.dir));
    const film = entry.kind === 'pose' || entry.kind === 'film', whole = entry.kind === 'film', fast = !!entry.fight, lim = k => (Array.isArray(LIM[k]) ? LIM[k][film ? 0 : 1] : LIM[k]), R = new Map(), keep = { L: {}, R: {} };
    const note = (m, v, l, n) => { if (!(v > -1e9)) return; let r = R.get(m); if (!r) R.set(m, (r = { v: -1e9, l, n: 0, over: 0, all: 0 })); r.all++; if (v > l) r.over++; if (v > r.v) { r.v = v; r.n = n; r.l = l; } };
    const A = [{}, {}], Q0 = new Float64Array(220), P0 = new Float64Array(165), la = new Float64Array(8);
    let had = false, nextBody = 0, nextThing = 0, nextSelf = 0;
    const slip = [1e9, -1e9], fix = [[], []], stick = new Map(), used = [0, 0], gaze = [], digits = [], fists = [], gaps = [], touch = [];
    const frame = (HQ, n) => {
      if (!HQ.got) { had = false; return; }
      const P = HQ.P, Q = HQ.Q, s = HQ.s, t = HQ.t, on = HQ.ph >= 1, hold = HQ.ph === 1 && t > HQ.t0 + 0.8 && t < HQ.t1 - (entry.out || 0), see = HQ.see || SEEN;
      for (let i = 0; i < 42; i++) if (!(P[i] === P[i])) { note('number', 1, 0, n); break; }
      for (const e of [0, 1]) {
        const a = AN.read(prep, P, Q, s, e, A[e], true), k = SIDE[e];
        if (!on || !see[e]) { if (whole) for (const m in keep[k]) keep[k][m].n = 0; continue; }
        note('wrist.bend.' + k, a.bend, LIMITS.bend[0], n); note('wrist.stretch.' + k, -a.bend, LIMITS.stretch[0], n); note('wrist.thumbwards.' + k, a.side, LIMITS.thumbwards[0], n); note('wrist.littlewards.' + k, -a.side, LIMITS.littlewards[0], n);
        note('forearm.roll.' + k, Math.abs(a.roll), LIMITS.roll[0], n); note('elbow.' + k, a.elbow, LIMITS.elbowMax[0], n); if (a.elbow > 30) note('elbow.sideways.' + k, a.hinge, LIMITS.hinge[0], n);
        note('shoulder.back.' + k, a.back, LIMITS.back[0], n); note('shoulder.across.' + k, a.across, LIMITS.across[0], n); note('shoulder.turn.' + k, a.spin > 0 ? a.spin : -a.spin, a.spin > 0 ? LIMITS.spinIn[0] : LIMITS.spinOut[0], n);
        note('bone.longer.' + k, a.stretch, LIMITS.stretchMm[0], n);
        if (whole) {
          /* films: whatever stays beyond half its range for a second, with its smallest value in that second */
          for (const [m, v, l] of [['wrist.bend', a.bend, LIMITS.bend[1]], ['wrist.stretch', -a.bend, LIMITS.stretch[1]], ['wrist.thumbwards', a.side, LIMITS.thumbwards[1]], ['wrist.littlewards', -a.side, LIMITS.littlewards[1]], ['forearm.roll', Math.abs(a.roll), LIMITS.roll[1]]]) { const q = keep[k][m] || (keep[k][m] = { n: 0, v: 0 }); if (v > l) { q.v = q.n ? Math.min(q.v, v) : v; if (++q.n >= rate) { note(`${m}.kept.${k}`, q.v, l, n); q.n = 0; } } else q.n = 0; }
        } else if (hold) for (const [m, v] of [['bend', a.bend], ['side', a.side], ['roll', a.roll]]) (keep[k][m] || (keep[k][m] = [])).push(v);
        for (let f = 0; f < 5; f++) for (let j = 0; j < 3; j++) {
          const v = a.f[f * 3 + j], L = !f ? [LIMITS.thumbBase, LIMITS.thumbMiddle, LIMITS.thumbEnd][j] : [LIMITS.fingerBase, LIMITS.fingerMiddle, LIMITS.fingerEnd][j], nm = `finger.${DIGIT[f]}${JOINT[j]}.${k}`;
          if (!f && !j) { note(nm, v, L[0], n); continue; }
          /* five degrees of play for soft tissue */ note(nm + '.closed', v, L[1] + 5, n); if (v < L[0] - 5) note(nm + '.backwards', -v, -L[0] + 5, n);
        }
        for (let f = 1; f < 5; f++) note(`finger.${DIGIT[f]}Side.${k}`, Math.abs(a.f[15 + f]), LIMITS.fingerSide[0], n);
        /* the hand got where it was sent */ const g = HQ.goal[k]; if (g && hold) used[e]++;
        if (g && g.w > 0.98 && hold && !entry.free) { const h = HAND[e] * 3; note('miss.' + k, Math.hypot(P[h] - g.x, P[h + 1] - g.y, P[h + 2] - g.z) * 1000, lim('miss'), n); note('outofreach.' + k, g.far * 1000, lim('miss'), n); }
      }
      /* speed of every joint of arm and hand; a cut to another lens in a film is no movement */
      if (had && t > HQ.t0 - 0.1 && !HQ.cut) for (const e of [0, 1]) {
        if (!see[e]) continue;
        const k = SIDE[e], sp = (i, p) => { AN.local(Q, i, p, la, 0); AN.local(Q0, i, p, la, 4); return AN.between(la, 0, la, 4) * rate; }, L = LIMITS.speed, c = fast ? 1 : 0, up = UPPER[e], f = FORE[e], h = HAND[e], F = F0[e];
        note('speed.shoulder.' + k, sp(up, 3), L.shoulder[c], n); note('speed.elbow.' + k, sp(f, up), L.elbow[c], n); note('speed.wrist.' + k, sp(h, f), L.wrist[c], n);
        let m = 0; for (let j = 0; j < 15; j++) m = Math.max(m, sp(F + j, j % 3 ? F + j - 1 : h)); note('speed.finger.' + k, m, L.finger[c], n);
        const root = [0, 1, 2].map(i => (P[h * 3 + i] - P0[h * 3 + i] - (P[i] - P0[i])) * rate); note('speed.hand.' + k, Math.hypot(...root), LIM.hand[c], n);
      }
      Q0.set(Q); P0.set(P); had = true;
      if (!on || !(see[0] || see[1])) return;
      /* inside the own body, ten times a second */
      if (t >= nextBody && !o.quick) {
        nextBody = t + (o.bodyEvery || 0.1);
        body.pose(P, Q, s);
        /* an arm nobody has a task for hangs as the recorded movement wants it: counted by itself */ const idle = SIDE.map(k => !HQ.goal[k] && entry.kind !== 'clip' && entry.hand !== k && entry.hand !== 'both');
        const out = { d: 0, what: '' }, best = {};
        const near = [-9, -9];
        for (let i = 0; i < body.pt.length; i++) {
          const q = body.pt[i], w = body.w; if (!see[q.s]) continue;
          body.inside(w[i * 3], w[i * 3 + 1], w[i * 3 + 2], q.s, q.fore, out);
          if (!q.fore && out.d > near[q.s]) near[q.s] = out.d;
          if (out.d > 0.001) { const key = `${idle[q.s] ? 'resting_' : ''}${q.fore ? 'forearm' : 'hand'}.in.${out.what.replace(' ', '_')}.${SIDE[q.s]}`; const b = best[key]; if (!b) best[key] = Object.assign({}, out); else if (out.d > b.d) Object.assign(b, out); }
        }
        /* the hands that have a task: the one further off its place counts */ if (hold) touch.push(Math.min(200, -Math.min(used[0] || !used[1] ? near[0] : 9, used[1] || !used[0] ? near[1] : 9) * 1000));
        if (hold && entry.fixed) for (const e of [0, 1]) if (HQ.goal[SIDE[e]]) { const i = e * 90 + 36, W = body.cw, p = [W[i], W[i + 1], W[i + 2]], m = HQ.frame; if (m) { const x = p[0] - m[12], y = p[1] - m[13], z = p[2] - m[14]; for (let a = 0; a < 3; a++) p[a] = x * m[a * 4] + y * m[a * 4 + 1] + z * m[a * 4 + 2]; } fix[e].push(p); }
        for (const k in best) note(k, Math.min(best[k].d, body.wayOut(best[k])) * 1000, /^(resting_)?forearm/.test(k) ? lim('forearm') : /other_(hand|forearm)/.test(k) ? lim('hands') : lim('body'), n);
        /* fingers against fingers: of one hand, and of both */
        const C = body.cap, W = body.cw; let self = 0, both = 0;
        for (let i = 0; i < 30; i++) for (let j = i + 1; j < 30; j++) {
          const a = C[i], b = C[j]; if (!see[a.s] || (a.s === b.s && (a.f === b.f || (!a.j && !b.j) || (a.f === 0 && a.j < 2)))) continue;
          const d = (a.r + b.r) * s - segSeg(W, i * 6, W, j * 6); if (a.s === b.s) { if (d > self) self = d; } else if (d > both) both = d;
        }
        note('fingers.cross', self * 1000, lim('cross'), n); note('hands.cross', both * 1000, lim('hands'), n);
        /* ends of the fingers under the skin of the palm */
        for (const e of [0, 1]) { if (!see[e]) continue; let m = -9; for (let f = 1; f < 5; f++) { const i = e * 15 + f * 3 + 2, x = W[i * 6 + 3], y = W[i * 6 + 4], z = W[i * 6 + 5]; body.rest(HAND[e], x, y, z, _p); const d = body.S.palm[e].depth(_p[0], _p[1], _p[2]); if (d > -1 && d + C[i].r > m) m = d + C[i].r; } if (m > 0) note('fingers.in.palm.' + SIDE[e], m * s * 1000, lim('palm'), n); }
      }
      /* the thing in the hand */
      if (hold && HQ.held.length && t >= nextThing && !o.nothing) {
        nextThing = t + (o.thingEvery || 0.6);
        body.pose(P, Q, s);
        if (whole) { for (const h of HQ.held) { const e = h.side === 'L' ? 0 : 1; if (!see[e]) continue; const c = this.contact(body, [h], entry, s); if (c) { note('thing.depth', c.pen * 1000, lim('thing'), n); note('thing.gap', c.gap * 1000, lim('gap'), n); note('thing.digits_missing', Math.max(0, LIM.digits - c.digits), 0, n); note('thing.on_a_fist', c.fist, 0, n); } } }
        else { const c = this.contact(body, HQ.held, entry, s); if (c) { note('thing.depth', c.pen * 1000, lim('thing'), n); gaps.push(c.gap * 1000); digits.push(c.digits); fists.push(c.fist); if (c.two !== undefined && entry.one) { slip[0] = Math.min(slip[0], c.two); slip[1] = Math.max(slip[1], c.two); } if (c.center && entry.look) gaze.push(this.gaze(sk, P, Q, s, c.center)); } }
      }
      /* the thing against the own body, and whether it stays where it lies in the hand */
      if (hold && HQ.held.length && entry.kind !== 'ride' && !o.nothing && t >= nextSelf) {
        nextSelf = t + 0.25;
        body.pose(P, Q, s);
        this.self(body, HQ.held, entry, (m, v, l) => note(m, v, l, n), lim, stick);
      }
      if (whole && !HQ.held.length) stick.clear();
      if (hold && entry.look && !entry.thing && !(entry.things || []).length && HQ.goal.R && (n & 7) === 0) gaze.push(this.gaze(sk, P, Q, s, [HQ.goal.R.x, HQ.goal.R.y, HQ.goal.R.z]));
    };
    const mid = L => { const a = L.slice().sort((x, y) => x - y); return a[a.length >> 1]; };
    const end = () => {
      if (!whole) for (const k of SIDE) for (const [m, l1, l2, a, b] of [['bend', LIMITS.bend[1], LIMITS.stretch[1], 'wrist.bend', 'wrist.stretch'], ['side', LIMITS.thumbwards[1], LIMITS.littlewards[1], 'wrist.thumbwards', 'wrist.littlewards'], ['roll', LIMITS.roll[1], LIMITS.roll[1], 'forearm.roll', 'forearm.roll']]) { const L = keep[k][m]; if (!L || L.length < 5 || entry.d < 1.8) continue; const v = mid(L); if (v >= 0) note(`${a}.kept.${k}`, v, l1, -1); else note(`${b}.kept.${k}`, -v, l2, -1); }
      if (gaps.length) { note('thing.gap', mid(gaps), lim('gap'), -1); const d = mid(digits); note('thing.digits_missing', Math.max(0, LIM.digits - d), 0, -1); note('thing.on_a_fist', mid(fists), 0, -1); }
      if (slip[1] > slip[0]) note('two_hands.slip', (slip[1] - slip[0]) * 1000, lim('slip'), -1);
      for (const e of [0, 1]) if (fix[e].length > 8) { let m = 0; const L = fix[e]; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) m = Math.max(m, Math.hypot(L[i][0] - L[j][0], L[i][1] - L[j][1], L[i][2] - L[j][2])); note('contact.drift.' + SIDE[e], m * 1000, lim('drift'), -1); }
      if (gaze.length) note('gaze', mid(gaze), LIM.gaze, -1);
      if (entry.touch && touch.length) note('floating', mid(touch), lim('gap'), -1);
      return R;
    };
    return { frame, end, note, R };
  }
  /* how deep the held things are in the own trunk, head or legs (a load on the head may press on it, food goes into the mouth), and how far they slide in the palm */
  self(body, held, entry, note, lim, stick) {
    const out = { d: 0, what: '' };
    for (let i = 0; i < held.length; i++) {
      const h = held[i], T = this.thing(h.n); if (!T) continue;
      if (!T.some) { const n = T.n * 3, k = Math.max(1, Math.floor(n / 220)); T.some = []; for (let v = 0; v < n; v += k) T.some.push(T.T[v * 3], T.T[v * 3 + 1], T.T[v * 3 + 2]); }
      const m = h.m, V = T.some, W = body.cw, pl = e => { const k = (e * 90 + 36) | 0; return [W[k], W[k + 1], W[k + 2]]; }, c = [(T.lo[0] + T.hi[0]) / 2, (T.lo[1] + T.hi[1]) / 2, (T.lo[2] + T.hi[2]) / 2], w = [0, 1, 2].map(a => c[0] * m[a] + c[1] * m[4 + a] + c[2] * m[8 + a] + m[12 + a]);
      const key = i + h.n, was = stick.get(key), e = was ? was.e : entry.hand === 'L' ? 0 : entry.hand === 'R' ? 1 : Math.hypot(...pl(0).map((v, a) => v - w[a])) < Math.hypot(...pl(1).map((v, a) => v - w[a])) ? 0 : 1, best = {};
      for (let v = 0; v < V.length; v += 3) {
        body.inside(V[v] * m[0] + V[v + 1] * m[4] + V[v + 2] * m[8] + m[12], V[v] * m[1] + V[v + 1] * m[5] + V[v + 2] * m[9] + m[13], V[v] * m[2] + V[v + 1] * m[6] + V[v + 2] * m[10] + m[14], e, true, out);
        if (out.d < 0.003 || /^other/.test(out.what) || (out.what === 'head' && (entry.sip || entry.kind === 'food' || /^(crate|head\d)/.test(entry.name)))) continue;
        const b = best[out.what]; if (!b) best[out.what] = Object.assign({}, out); else if (out.d > b.d) Object.assign(b, out);
      }
      for (const k in best) note('thing.in.' + k, Math.min(best[k].d, body.wayOut(best[k])) * 1000, lim('forearm'));
      /* the place of the thing that lay in the palm at the beginning: where is it now? Only while a hand is on it */
      const q = pl(e), r = 1 / (m[0] * m[0] + m[1] * m[1] + m[2] * m[2] || 1), a = q[0] - m[12], b = q[1] - m[13], z = q[2] - m[14], p = [(a * m[0] + b * m[1] + z * m[2]) * r, (a * m[4] + b * m[5] + z * m[6]) * r, (a * m[8] + b * m[9] + z * m[10]) * r];
      T.near(p[0], p[1], p[2], _o1, 0.1);
      if (_o1.t >= 0 && !entry.moves) { if (!was) stick.set(key, { e, p }); else note('thing.slides', (Math.hypot(p[0] - was.p[0], p[1] - was.p[1], p[2] - was.p[2]) * 1000) / Math.sqrt(r), lim('drift')); }
    }
  }
  /* what thumb, fingers and palm do with the things that are held */
  contact(body, held, entry, s) {
    let pen = -1, gap = 9, digits = 0, center = null, fist = 0, hit = false; const at = [null, null];
    for (const h of held) {
      const T = this.thing(h.n); if (!T) continue;
      const m = h.m, k = Math.hypot(m[0], m[1], m[2]) || 1, inv = (x, y, z, o) => { const a = x - m[12], b = y - m[13], c = z - m[14], q = 1 / (k * k); o[0] = (a * m[0] + b * m[1] + c * m[2]) * q; o[1] = (a * m[4] + b * m[5] + c * m[6]) * q; o[2] = (a * m[8] + b * m[9] + c * m[10]) * q; return o; };
      const cx = (T.lo[0] + T.hi[0]) / 2, cy = (T.lo[1] + T.hi[1]) / 2, cz = (T.lo[2] + T.hi[2]) / 2;
      for (const e of [0, 1]) {
        if (entry.hand !== 'both' && entry.hand && entry.hand !== SIDE[e]) { /* the other hand only counts when it is in the way */ }
        const W = body.cw, C = body.cap, o = { d: 0, side: 1 };
        /* is this hand near it at all? */ let q = null; for (let i = 0; i < body.pt.length; i++) if (body.pt[i].s === e && body.pt[i].part === 'palm') { q = i; break; }
        inv(body.w[q * 3], body.w[q * 3 + 1], body.w[q * 3 + 2], _p); T.near(_p[0], _p[1], _p[2], o, 0.35 / k); if (o.t < 0 || o.d * k > 0.24) continue;
        let dg = 0, g0 = 9, g1 = 9;
        for (let f = 0; f < 5; f++) {
          let g = 9;
          /* the ball of the thumb is no tube: there the skin of the palm is measured instead */
          for (let j = f ? 0 : 1; j < 3; j++) { const i = e * 15 + f * 3 + j, r = C[i].r * s, n = 4; for (let u = 0; u <= n; u++) { const t = u / n; inv(W[i * 6] * (1 - t) + W[i * 6 + 3] * t, W[i * 6 + 1] * (1 - t) + W[i * 6 + 4] * t, W[i * 6 + 2] * (1 - t) + W[i * 6 + 5] * t, _p); T.near(_p[0], _p[1], _p[2], o, 0.12 / k); const d = o.t < 0 ? 0.12 : o.d * k * o.side - r; if (d < g) g = d; } }
          if (g < 0.004) dg++; if (!f) g0 = g; else if (g < g1) g1 = g; if (g < gap) gap = g; if (-g > pen) pen = -g;
        }
        let gp = 9; for (let i = 0; i < body.pt.length; i++) { const t = body.pt[i]; if (t.s !== e || t.part !== 'palm') continue; inv(body.w[i * 3], body.w[i * 3 + 1], body.w[i * 3 + 2], _p); T.near(_p[0], _p[1], _p[2], o, 0.12 / k); const d = o.t < 0 ? 0.12 : o.d * k * o.side; if (d < gp) gp = d; }
        if (gp < gap) gap = gp; if (-gp > pen) pen = -gp; if (gp < 0.004) dg++;
        if (dg > digits) digits = dg; hit = true;
        /* a closed hand beside which the thing sticks: neither thumb and finger hold it, nor does it fill the hand */
        const w = Math.min(T.hi[0] - T.lo[0], T.hi[1] - T.lo[1], T.hi[2] - T.lo[2]) * k; if (dg < 2 && g0 > 0.006 && this.closed(body, e) > 200) fist = 1; if (w < 0.016 && this.closed(body, e) > 215 && (g0 > 0.004 || g1 > 0.004)) fist = 1;
        at[e] = [cx * m[0] + cy * m[4] + cz * m[8] + m[12], cx * m[1] + cy * m[5] + cz * m[9] + m[13], cx * m[2] + cy * m[6] + cz * m[10] + m[14]]; center = center || at[e];
      }
    }
    if (!hit) return held.some(h => this.thing(h.n)) ? { pen: -1, gap: 0.24, digits: 0, fist: 0, center: null } : null;
    const P = body.P, two = at[0] && at[1] ? Math.hypot(P[27] - P[39], P[28] - P[40], P[29] - P[41]) : undefined;
    return { pen, gap, digits, fist, center, two };
  }
  /* sum of the bends of a finger, mean of four, degrees */
  closed(body, e) { const a = AN.read(this.S[body.sk.k], body.P, body.Q, body.s, e, {}, true).f; let m = 0; for (let i = 3; i < 15; i++) m += a[i]; return m / 4; }
  gaze(sk, P, Q, s, c) {
    const r = sk.rest, b = 60, into = v => [r[b] * v[0] + r[b + 4] * v[1] + r[b + 8] * v[2], r[b + 1] * v[0] + r[b + 5] * v[1] + r[b + 9] * v[2], r[b + 2] * v[0] + r[b + 6] * v[1] + r[b + 10] * v[2]], f = [0, 0, 0], e = [0, 0, 0];
    turn(Q, 20, ...into([0, 0, 1]), f); turn(Q, 20, ...into([0, 0.078 * s, 0.095 * s]), e);
    const d = SH.unit([c[0] - P[15] - e[0], c[1] - P[16] - e[1], c[2] - P[17] - e[2]]);
    return (Math.acos(Math.max(-1, Math.min(1, SH.dot(d, f)))) * 180) / Math.PI;
  }
}
const _p = [0, 0, 0], _o1 = { d: 0, side: 1 }, SEEN = [true, true];
const keepRow = r => r.v > r.l || (r.l > 0 && r.v > r.l * 0.5);
/* rows of one run as text */
const lines = (e, b, rate, R) => [...R.R].filter(([, r]) => keepRow(r)).map(([m, r]) => [e.id, b, rate, m, +r.v.toFixed(1), +(+r.l).toFixed(1), r.n].join('\t'));
/* many runs into one table. o: { list, bodies, rates, only (RegExp on the id), kinds, quick (angles and speeds only), out (file, lines are added), say } */
const HERO_KINDS = new Set(['item', 'food']);
function batch(B, HQ, o) {
  const M = o.meter || new Meter(HQ, B), out = [], errors = [], t0 = Date.now();
  const flush = () => { if (o.out && out.length) { fs.appendFileSync(o.out, out.join('\n') + '\n'); out.length = 0; } };
  let plays = 0, frames = 0;
  for (const b of o.bodies) for (const rate of o.rates) {
    for (const e of o.list) {
      if (e.only || (o.only && !o.only.test(e.id)) || (o.kinds && !o.kinds.includes(e.kind)) || (e.sex && HQ.bodies[b].k !== e.sex)) continue;
      if (e.hero !== undefined && e.hero ? b !== 'hero' : b === 'hero' && ['clip', 'hold', 'arm', 'state', 'ride'].includes(e.kind)) continue;
      if (e.head && o.quick) continue;
      try { const R = M.run(e, b, rate, o); out.push(...lines(e, b, rate, R), [e.id, b, rate, 'played', R.frames, 0, 0].join('\t')); plays++; frames += R.frames; } catch (er) { errors.push(`${e.id} ${b} ${rate}: ${B.where(er.stack).split('\n').slice(0, 4).join(' ')}`.slice(0, 420)); }
      if (out.length > 4000) flush();
    }
    flush();
    if (o.say) o.say(`${b} at ${rate}: ${plays} plays, ${frames} pictures, ${((Date.now() - t0) / 1000).toFixed(0)} s, faults of the test ${errors.length}`);
  }
  flush();
  return { plays, frames, errors, rows: out };
}
module.exports = { Meter, lines, LIM, SIDE, batch };

if (require.main === module)
  (async () => {
    const A = Object.fromEntries(process.argv.slice(2).map(a => { const i = a.indexOf('='); return i < 0 ? [a, 1] : [a.slice(0, i), a.slice(i + 1)]; }));
    const B = await require('./bench.js')({ src: A.src || 'src' });
    B.ev(fs.readFileSync(path.join(__dirname, 'ingame.js'), 'utf8'), 'ingame.js');
    const list = require('./list.js')(B), out = path.resolve(A.out || path.join(__dirname, 'OUT.tsv')), pat = A.only && (/^\/.*\/$/.test(A.only) ? new RegExp(A.only.slice(1, -1)) : new RegExp(A.only.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    fs.writeFileSync(out, '# entry\tbody\trate\tmeasure\tvalue\tlimit\tframe\n');
    const r = batch(B, globalThis.HQ, { list, out, only: pat, kinds: A.group && A.group.split(','), bodies: (A.bodies || 'm-normal,f-normal,hero').split(','), rates: (A.rates || '60').split(',').map(Number), quick: !!A.quick, say: s => console.log(s) });
    for (const e of r.errors.slice(0, 20)) console.log('not played: ' + e);
    const md = require('./report.js').page(out, A.title); fs.writeFileSync(A.md || out.replace(/tsv$/, 'md'), md); console.log(md);
    process.exit(0);
  })().catch(e => { console.log('FAIL', String(e.stack || e).slice(0, 1500)); process.exit(1); });
