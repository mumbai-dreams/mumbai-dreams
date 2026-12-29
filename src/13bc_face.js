/* ============================================================
   13bc  A FACE THAT ACTS. Every movement is one muscle (after the facial action units of anatomy): how far it pulls which of the 28 joints of the face, in millimetres.
         Moods and sounds of speech are mixtures of muscles. Eyes jump, rest, look at things; lids follow the eyes; a smile begins in the eyes.
         Any file:  FACE.set(person, 'smile' or { joy: .6, doubt: .3 }, seconds, strength)   FACE.say(person, 'text', seconds, 0 English 1 Hindi 2 Marathi)   FACE.look(person, [x, y, z] or null)
   ============================================================ */
const FJ =
    'MJaw MBottomLip MTongue LMouthBottom RMouthBottom LMasseter RMasseter MUpperLip LCaninus RCaninus LEyeBlinkBottom REyeBlinkBottom LUpperlip RUpperlip LMouthCorner RMouthCorner LCheek RCheek LEyeBlinkTop REyeBlinkTop LInnerEyebrow RInnerEyebrow MMiddleEyebrow LOuterEyebrow ROuterEyebrow MNose LEye REye'.split(
      ' ',
    ),
  FJI = Object.fromEntries(FJ.map((n, i) => [n, i]));
/* muscle: joint (L stands for both sides) and its way: outwards, up, forwards */
const MUSCLE = {
  browIn: { LInnerEyebrow: [-0.4, 5.4, 0.5], MMiddleEyebrow: [0, 2.8, 0.3], LOuterEyebrow: [0, 0.8, 0] },
  browOut: { LOuterEyebrow: [0.4, 5.2, 0.3], LInnerEyebrow: [0, 1.4, 0] },
  browDown: { LInnerEyebrow: [-2.7, -3.5, 1.3], MMiddleEyebrow: [0, -3.0, 1.5], LOuterEyebrow: [-0.7, -1.7, 0.4] },
  cheek: { LCheek: [0.9, 4.6, 2.3], LCaninus: [0.6, 1.1, 0.6], LEyeBlinkBottom: [0, 0.5, 0.3] },
  sneer: {
    MNose: [0, 1.4, -0.3],
    LCaninus: [-0.3, 2.6, 0.7],
    LUpperlip: [0.2, 2.0, 0.3],
    MUpperLip: [0, 1.5, 0.2],
    LInnerEyebrow: [-0.8, -1.4, 0.5],
  },
  smile: {
    LMouthCorner: [7.6, 6.8, -5.0],
    LCaninus: [3.0, 3.8, 0],
    LCheek: [1.2, 3.2, 2.2],
    LUpperlip: [2.4, 2.2, -1.4],
    MUpperLip: [0, 1.3, -1.2],
    LMouthBottom: [2.8, 2.0, -1.8],
    MBottomLip: [0, 0.7, -1.3],
  },
  frown: { LMouthCorner: [0.3, -4.0, -0.6], LMouthBottom: [0.3, -1.4, 0], LUpperlip: [0.1, -0.7, 0], LCaninus: [0.2, -0.8, 0] },
  chin: { MBottomLip: [0, 2.0, 1.3], LMouthBottom: [0, 1.6, 0.8], LMouthCorner: [0, -0.5, 0] },
  wide: { LMouthCorner: [4.6, -0.6, -2.6], LMouthBottom: [2.0, -0.4, -0.6], LUpperlip: [1.3, 0, -0.6] },
  round: {
    LMouthCorner: [-6.6, 0.1, 3.0],
    LUpperlip: [-3.0, 0.3, 3.4],
    MUpperLip: [0, 0.5, 3.8],
    LMouthBottom: [-3.0, -0.2, 3.0],
    MBottomLip: [0, -0.4, 3.4],
    LCheek: [-0.8, 0, 0],
  },
  press: {
    MUpperLip: [0, -1.0, -1.5],
    LUpperlip: [0, -0.8, -1.2],
    MBottomLip: [0, 1.2, -1.4],
    LMouthBottom: [0, 1.0, -1.1],
    LMouthCorner: [-0.3, 0, -0.5],
  },
  part: { MUpperLip: [0, 1.5, 0.3], LUpperlip: [0, 1.1, 0.2], MBottomLip: [0, -2.3, 0.2], LMouthBottom: [0, -1.7, 0.1] },
  bite: { MBottomLip: [0, 2.2, -2.2], LMouthBottom: [0, 1.6, -1.6], MUpperLip: [0, 1.2, 0.2], LUpperlip: [0, 0.9, 0.1] },
  clench: { LMasseter: [2.0, 0, 0.3] },
};
const MUS = Object.keys(MUSCLE),
  MUT = MUS.map(m => {
    const L = [];
    for (const [j, [x, y, z]] of Object.entries(MUSCLE[m]))
      if (j[0] === 'L') L.push([FJI[j], x, y, z], [FJI['R' + j.slice(1)], -x, y, z]);
      else L.push([FJI[j], x, y, z]);
    return L;
  }),
  MUI = Object.fromEntries(MUS.map((m, i) => [m, i]));
/* moods. lidU, lidL: upper lid down (below 0 torn open), lower lid up, both 0..1; jaw in degrees; head movements belong to 13c */
const MOODF = {
  neutral: {},
  smile: { cheek: 0.7, lidL: 0.6, lidU: 0.12, smile: 0.62, part: 0.12, browOut: 0.1 },
  friendly: { cheek: 0.38, lidL: 0.32, smile: 0.36, browOut: 0.16 },
  joy: { cheek: 1, lidL: 0.95, lidU: 0.2, smile: 1.0, part: 0.55, jaw: 1.8, browOut: 0.15 },
  laugh: { cheek: 1.1, lidL: 1, lidU: 0.34, smile: 1.1, part: 0.8, jaw: 7, browOut: 0.2 },
  anger: { browDown: 1, lidU: -0.08, lidL: 0.38, press: 0.55, sneer: 0.22, clench: 0.8, frown: 0.15 },
  fear: { browIn: 0.95, browOut: 0.75, browDown: 0.35, lidU: -0.38, wide: 0.55, part: 0.5, jaw: 2.5 },
  sad: { browIn: 0.95, browDown: 0.22, lidU: 0.26, frown: 0.62, chin: 0.42, cheek: 0.1 },
  doubt: { browOut: 0.55, browDown: 0.25, lidL: 0.22, press: 0.3, frown: 0.28 },
  pain: { browDown: 0.95, browIn: 0.55, lidU: 0.52, lidL: 0.85, cheek: 0.85, sneer: 0.62, wide: 0.65, part: 0.8, jaw: 2, clench: 1 },
  effort: { browDown: 0.8, lidU: 0.22, lidL: 0.65, cheek: 0.55, sneer: 0.35, wide: 0.5, part: 0.55, clench: 1, press: 0.1 },
  worry: { browIn: 0.7, browDown: 0.3, frown: 0.22, press: 0.16, lidU: -0.02 },
  tired: { lidU: 0.42, browIn: 0.12, frown: 0.16, lidL: 0.05 },
  surprise: { browIn: 0.9, browOut: 1, lidU: -0.32, jaw: 7, part: 0.3 },
  squint: { browDown: 0.42, lidU: 0.22, lidL: 0.6, cheek: 0.35 },
  sly: { smile: 0.38, cheek: 0.25, browOut: 0.25, lidU: 0.16, lidL: 0.3 },
};
MOODF.angry = MOODF.anger;
MOODF.worried = MOODF.worry;
MOODF.afraid = MOODF.fear;
MOODF.surprised = MOODF.surprise;
MOODF.curious = { browOut: 0.5, browIn: 0.3, part: 0.1, lidU: -0.08 };
/* sounds: what the mouth does for each group */
const VISEME = {
  a: { jaw: 9.5, part: 0.75, wide: 0.12 },
  e: { jaw: 5, part: 0.7, wide: 0.6, smile: 0.1 },
  i: { jaw: 2.6, part: 0.65, wide: 0.85, smile: 0.15 },
  o: { jaw: 5.5, part: 0.55, round: 0.62 },
  u: { jaw: 2.4, part: 0.3, round: 0.95 },
  m: { jaw: 0, press: 0.85 },
  f: { jaw: 1.4, bite: 0.85 },
  l: { jaw: 4, part: 0.7, wide: 0.15 },
  s: { jaw: 1.2, part: 0.62, wide: 0.42 },
  c: { jaw: 1.6, part: 0.55, round: 0.42 },
  k: { jaw: 3.4, part: 0.55, wide: 0.1 },
  _: { jaw: 0.4 },
};
/* a text as a row of sounds [kind, length]. Devanagari says it by itself: every sign is a sound; English is guessed letter by letter */
function visText(t) {
  const O = [],
    put = (k, d) => {
      const l = O[O.length - 1];
      if (l && l[0] === k) l[1] += d * 0.5;
      else O.push([k, d]);
    };
  if (/[\u0900-\u097F]/.test(t)) {
    const M = { 'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u', 'े': 'e', 'ै': 'e', 'ो': 'o', 'ौ': 'o', 'ृ': 'i', 'ॉ': 'o', 'ॅ': 'e' },
      W = { अ: 'a', आ: 'a', इ: 'i', ई: 'i', उ: 'u', ऊ: 'u', ए: 'e', ऐ: 'e', ओ: 'o', औ: 'o', ऑ: 'o', ॲ: 'e' },
      C = c =>
        'पफबभम'.includes(c)
          ? 'm'
          : 'व'.includes(c)
            ? 'f'
            : 'चछजझशष'.includes(c)
              ? 'c'
              : 'सज़'.includes(c)
                ? 's'
                : 'तथदधनलळरटठडढण'.includes(c)
                  ? 'l'
                  : 'k',
      S = [...t];
    for (let i = 0; i < S.length; i++) {
      const c = S[i],
        n = S[i + 1];
      if (W[c]) put(W[c], 1);
      else if ((c >= 'क' && c <= 'ह') || c === 'ळ') {
        put(C(c), 0.55);
        if (M[n]) {
          put(M[n], 'ािुेो'.includes(n) ? 1 : 1.15);
          i++;
        } else if (n === '्') i++;
        else if ((n && n >= 'क' && n <= 'ह') || n === 'ं') put('a', 0.6);
      } else if (/[\s,.।?!-]/.test(c)) put('_', /[,.।?!-]/.test(c) ? 2.6 : 0.35);
    }
  } else {
    const s = t.toLowerCase();
    for (let i = 0; i < s.length; i++) {
      const c = s[i],
        d = s.slice(i, i + 2);
      if (d === 'th' || d === 'ch' || d === 'sh' || d === 'ph' || d === 'gh') {
        put({ th: 'l', ch: 'c', sh: 'c', ph: 'f', gh: 'k' }[d], 0.7);
        i++;
      } else if (d === 'oo' || d === 'ou' || d === 'ow') {
        put('u', 1.2);
        i++;
      } else if (d === 'ee' || d === 'ea' || d === 'ie') {
        put('i', 1.2);
        i++;
      } else if (d === 'ai' || d === 'ay' || d === 'ei') {
        put('e', 1.2);
        i++;
      } else if ('a'.includes(c)) put('a', 1);
      else if (c === 'e') {
        if (/[a-z]/.test(s[i + 1] || '') || i < 2) put('e', 0.8);
      } else if ('iy'.includes(c)) put('i', 0.85);
      else if (c === 'o') put('o', 1);
      else if ('uw'.includes(c)) put('u', 0.9);
      else if ('mbp'.includes(c)) put('m', 0.7);
      else if ('fv'.includes(c)) put('f', 0.7);
      else if ('ldnrt'.includes(c)) put('l', 0.5);
      else if ('szxc'.includes(c)) put('s', 0.6);
      else if ('jq'.includes(c)) put('c', 0.7);
      else if ('kgh'.includes(c)) put('k', 0.5);
      else if (' '.includes(c)) put('_', 0.3);
      else if (/[,.;:?!]/.test(c)) put('_', 2.6);
    }
  }
  return O;
}
/* what each face remembers. Rolls its own dice, so that two people never blink together */
const newFace = id => ({
  m: new Float32Array(MUS.length),
  lidU: 0,
  lidL: 0,
  jaw: 0,
  ex: 0,
  ey: 0,
  tx: 0,
  ty: 0,
  tn: 0,
  bl: 0,
  bn: 1.5,
  pup: 0.4,
  wet: 0,
  set: null,
  k: 1,
  until: 0,
  say: null,
  t0: 0,
  dur: 0,
  sum: 0,
  at: null,
  id: id || 1,
  r: (((id || 1) * 7919) % 65521) + 1,
  t: -1,
  live: hash((id || 1) * 17),
});
const faceRnd = f => ((f.r = (f.r * 16807) % 2147483647), f.r / 2147483647);
const nearFace_ = c => c.nf || (c.nf = newFace(c.id));
{
  const F = FACE_ => {
    FACE_.set = (p, m, secs = 4, k = 1) => {
      if (!p) return;
      const f = nearFace_(p);
      f.set = typeof m === 'string' ? MOODF[m] || MOODF.neutral : m || MOODF.neutral;
      f.mix = typeof m === 'object' && m;
      f.k = k;
      f.until = GU.uTime.value + secs;
    };
    FACE_.say = (p, text, secs, lang) => {
      if (!p) return;
      const f = nearFace_(p),
        L = visText(String(text || ''));
      let s = 0;
      for (const q of L) s += q[1];
      f.say = L.length ? L : null;
      f.sum = s || 1;
      f.t0 = GU.uTime.value;
      f.dur = secs || s * 0.075;
    };
    FACE_.look = (p, at) => {
      if (p) nearFace_(p).at = at || null;
    };
    FACE_.hush = p => {
      if (p && p.nf) p.nf.say = null;
    };
  };
  NEARP.lendFace = F;
}
/* FACE is a word of 18l (which head to take); the three calls hang on it */ if (typeof HOOK !== 'undefined')
  HOOK.load.unshift(() => {
    if (typeof FACE === 'function') NEARP.lendFace(FACE);
  });
const _facM = new Float64Array(28 * 3),
  _facG = {};
/* one step in time for one face: fills f with where every muscle stands now */
function faceStep(c, f, dt, S) {
  /* S: his head: { B, b } where its three rows lie, o what is taken off, ey ez height and depth of the eyes */
  const now = GU.uTime.value,
    T = _facG,
    W = f.w || (f.w = new Float32Array(MUS.length));
  W.fill(0);
  let lu = 0,
    ll = 0,
    jw = 0;
  const add = (m, k) => {
    for (const q in m) {
      const v = m[q] * k;
      if (q === 'lidU') lu += v;
      else if (q === 'lidL') ll += v;
      else if (q === 'jaw') jw += v;
      else if (MUI[q] !== undefined) W[MUI[q]] += v;
      else if (MOODF[q]) add(MOODF[q], v);
    }
  };
  /* the older calls (13c: corners of the mouth, brows, inner brows, mouth open, lids) */ const V = c && c.fcV;
  if (f.set && now < f.until) {
    const e = Math.min(1, (f.until - now) / 0.6);
    add(f.set, f.k * e);
  } else if (V) {
    const [sm, br, wo, op, li] = V;
    if (sm > 0) {
      W[MUI.smile] += sm * 0.7;
      W[MUI.cheek] += sm * 0.65;
      ll += sm * 0.45;
    } else W[MUI.frown] -= sm * 0.8;
    if (br > 0) {
      W[MUI.browOut] += br * 0.9;
      W[MUI.browIn] += br * 0.5;
    } else W[MUI.browDown] -= br * 0.7;
    if (wo > 0) W[MUI.browIn] += wo * 0.9;
    else W[MUI.browDown] -= wo * 0.9;
    if (op > 0) {
      jw += op * 7;
      W[MUI.part] += op * 0.5;
    }
    if (li > 0) {
      lu += li * 0.5;
      ll += li * 0.3;
    } else lu += li * 0.4;
  }
  /* a face never stands quite still */ const lv = f.live * 40;
  W[MUI.browIn] += 0.05 * Math.sin(now * 0.31 + lv) + 0.03;
  W[MUI.press] += Math.max(0, 0.1 * Math.sin(now * 0.23 + lv * 2.1));
  W[MUI.browOut] += 0.04 * Math.sin(now * 0.41 + lv * 1.3);
  /* speech: the sound of now and the coming one, lips close in time */ if (f.say) {
    const u = ((now - f.t0) / f.dur) * f.sum;
    if (u >= f.sum || now < f.t0 - 1) f.say = null;
    else {
      let a = 0;
      const L = f.say,
        K = (f.sum / f.dur) * 0.045;
      for (let i = 0; i < L.length; i++) {
        const l = L[i][1],
          m = a + l * 0.5,
          w = Math.max(0, 1 - Math.abs(u - m) / (l * 0.5 + K));
        if (w > 0) {
          const v = VISEME[L[i][0]],
            z = L[i][0] === 'm' || L[i][0] === 'f' ? 1.25 : 0.92;
          add(v, w * z);
        }
        a += l;
        if (a - 3 > u) break;
      }
      if (hash(Math.floor(now * 0.7 + lv) * 31 + f.id) > 0.72)
        W[MUI.browOut] += 0.35 * Math.sin(Math.min(1, ((now * 0.7 + lv) % 1) * 2) * PI);
    }
  }
  /* muscles follow with their own quickness */ const q = 1 - Math.exp(-dt * (f.say ? 17 : 8)),
    q2 = 1 - Math.exp(-dt * 6);
  for (let i = 0; i < W.length; i++) f.m[i] += (clamp(W[i], -0.2, 1.3) - f.m[i]) * (i < 3 ? q2 : q);
  f.jaw += (jw - f.jaw) * (1 - Math.exp(-dt * 20));
  f.lidU += (clamp(lu, -0.45, 0.9) - f.lidU) * q2 * 1.2;
  f.lidL += (clamp(ll, 0, 1) - f.lidL) * q2 * 1.2;
  /* where to look: at what he was told, at who talks to him, else ahead; from there in small jumps */ f.tn -= dt;
  let gx = 0,
    gy = 0,
    held = false;
  if (f.at && S) {
    const B = S.B,
      o = S.b,
      dx = f.at[0] - S.o[0],
      dy = f.at[1] - S.o[1],
      dz = f.at[2] - S.o[2];
    /* the point in the space of the resting head */ const px = dx - B[o + 3],
      py = dy - B[o + 7],
      pz = dz - B[o + 11],
      s2 = B[o] ** 2 + B[o + 4] ** 2 + B[o + 8] ** 2 || 1,
      x = (B[o] * px + B[o + 4] * py + B[o + 8] * pz) / s2,
      y = (B[o + 1] * px + B[o + 5] * py + B[o + 9] * pz) / s2 - S.ey,
      z = (B[o + 2] * px + B[o + 6] * py + B[o + 10] * pz) / s2 - S.ez;
    gx = clamp(Math.atan2(x, Math.max(0.05, z)), -0.62, 0.62);
    gy = clamp(Math.atan2(y, Math.hypot(x, z)), -0.45, 0.24);
    held = true;
    f.vd = Math.hypot(x, y, z);
  }
  if (f.tn <= 0) {
    const a = faceRnd(f),
      b = faceRnd(f),
      big = !held && faceRnd(f) < 0.22;
    f.sx = (a - 0.5) * (held ? 0.055 : big ? 0.55 : 0.12);
    f.sy = (b - 0.55) * (held ? 0.04 : big ? 0.22 : 0.08);
    f.tn = held ? 0.35 + faceRnd(f) * 1.3 : 0.6 + faceRnd(f) * 2.2;
    if (big && faceRnd(f) < 0.5) f.bn = 0;
  }
  const tx = gx + (f.sx || 0),
    ty = gy + (f.sy || 0),
    far = Math.hypot(tx - f.ex, ty - f.ey),
    e = 1 - Math.exp(-dt * (far > 0.02 ? 38 : 12));
  f.ex += (tx - f.ex) * e;
  f.ey += (ty - f.ey) * e;
  /* blinking: shut in 80, open in 170 thousandths of a second, sometimes twice */ f.bn -= dt;
  if (f.bn <= 0) {
    f.bt = now;
    f.bn = faceRnd(f) < 0.14 ? 0.32 : 2 + faceRnd(f) * 4.6 * (held ? 1.2 : 1);
  }
  const bt = now - (f.bt ?? -9),
    own = bt < 0 ? 0 : bt < 0.08 ? bt / 0.08 : bt < 0.25 ? 1 - (bt - 0.08) / 0.17 : 0;
  f.bl = window.BLINK ?? own * own * (3 - 2 * own);
  const wx = c && typeof WX !== 'undefined' && WX.rain > 0.2 && (WX.open ?? 1) > 0.5 && !(c.o && c.o.umb && !c.noUmb);
  f.wet += ((c && c.wetK !== undefined ? c.wetK : wx ? 1 : 0) - f.wet) * (1 - Math.exp(-dt * (wx ? 0.12 : 0.02)));
  f.pup += ((sunLight.intensity > 1 ? 0.22 : 0.62) - f.pup) * (1 - Math.exp(-dt * 1.4));
}
const _facR = (O, o, c, ax, ay, tx, ty, tz) => {
  /* turned by ax about x (down is more) and ay about y, round the point c, then moved */ const cx = Math.cos(ax),
    sx = Math.sin(ax),
    cy = Math.cos(ay),
    sy = Math.sin(ay),
    m = [cy, sy * sx, sy * cx, 0, cx, -sx, -sy, cy * sx, cy * cx];
  for (let r = 0; r < 3; r++) {
    const a = m[r * 3],
      b = m[r * 3 + 1],
      d = m[r * 3 + 2];
    O[o + r * 4] = a;
    O[o + r * 4 + 1] = b;
    O[o + r * 4 + 2] = d;
    O[o + r * 4 + 3] = c[r] - (a * c[0] + b * c[1] + d * c[2]) + (r === 0 ? tx : r === 1 ? ty : tz);
  }
};
const _facX = (O, o, A, a, B, b) => {
  const t = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 4; c++)
      t[r * 4 + c] =
        A[a + r * 4] * B[b + c] + A[a + r * 4 + 1] * B[b + 4 + c] + A[a + r * 4 + 2] * B[b + 8 + c] + (c === 3 ? A[a + r * 4 + 3] : 0);
  for (let i = 0; i < 12; i++) O[o + i] = t[i];
};
/* muscles -> the 28 joints, as matrices in the space of the resting pose. J = his jaw as the skeleton has it (row 27), against the head (row 5). R = resting places */
function facePose(f, R, eye, O, o, J, size = 1) {
  const D = _facM;
  D.fill(0);
  for (let i = 0; i < f.m.length; i++) {
    const k = f.m[i];
    if (Math.abs(k) < 0.003) continue;
    for (const [j, x, y, z] of MUT[i]) {
      D[j * 3] += x * k * size;
      D[j * 3 + 1] += y * k * size;
      D[j * 3 + 2] += z * k * size;
    }
  }
  for (let j = 0; j < 28; j++) {
    const a = o + j * 12;
    O.fill(0, a, a + 12);
    O[a] = O[a + 5] = O[a + 10] = 1;
    O[a + 3] = D[j * 3] * 0.001;
    O[a + 7] = D[j * 3 + 1] * 0.001;
    O[a + 11] = D[j * 3 + 2] * 0.001;
  }
  /* the jaw hangs in its hinge and slides a little forward when it opens far */ const jw = (Math.max(0, f.jaw) * PI) / 180;
  _facR(O, o, R[0], jw, 0, 0, 0, 0.0006 * Math.max(0, f.jaw - 4) * 0.25);
  if (J) _facX(O, o, J, 0, O, o);
  for (const n of [1, 2, 3, 4]) _facX(O, o + n * 12, O, o, O, o + n * 12);
  /* corners and cheeks go down with it, half the way */ for (const [n, k] of [
    [14, 0.52],
    [15, 0.52],
    [16, 0.1],
    [17, 0.1],
    [12, 0.1],
    [13, 0.1],
    [7, 0.06],
  ]) {
    const p = R[n],
      a = o + n * 12,
      y = O[o + 4] * p[0] + O[o + 5] * p[1] + O[o + 6] * p[2] + O[o + 7] - p[1],
      z = O[o + 8] * p[0] + O[o + 9] * p[1] + O[o + 10] * p[2] + O[o + 11] - p[2];
    O[a + 7] += y * k;
    O[a + 11] += z * k;
  }
  /* eyes and lids turn about the middle of the eyeball */ for (const s of [1, -1]) {
    const C = [eye[0] * s, eye[1], eye[2]],
      v = f.ex * 1 + (f.vd ? -s * Math.atan2(0.032, Math.max(0.35, f.vd)) : -s * 0.012),
      up = f.ey;
    _facR(O, o + (s > 0 ? 26 : 27) * 12, C, -up, v, 0, 0, 0);
    const open = -0.55 * up,
      cl = Math.min(1, Math.max(f.bl, 0) + Math.max(0, f.lidU) * 0.62 * (1 - f.bl)),
      low = Math.max(f.lidL * 0.115, f.bl * 0.022) + Math.min(0, up) * -0.1;
    _facR(O, o + (s > 0 ? 18 : 19) * 12, C, cl * 0.415 + (1 - cl) * (open * 0.62 + Math.min(0, f.lidU) * 0.2), 0, 0, 0, 0.0003 * cl);
    _facR(O, o + (s > 0 ? 10 : 11) * 12, C, -low, 0, 0, 0, 0);
    f.shut = cl;
    f.low = low;
    f.open = open;
  }
}
/* people of the older kind: only blinking and looking (their mouths and brows are moved by 13b). Who has nothing to do looks at the player now and then when he comes near */
const _gzS = { B: null, b: 0, o: [0, 0, 0], ey: 0, ez: 0 },
  _gzA = [0, 0, 0];
NEARP.gaze = function (c, d, B, b, x, y, z, ey, ez) {
  const f = nearFace_(c),
    now = GU.uTime.value,
    dt = f.t < 0 ? 1 / 60 : clamp(now - f.t, 0, 0.1);
  f.t = now;
  _gzS.B = B;
  _gzS.b = b;
  _gzS.o[0] = x;
  _gzS.o[1] = y;
  _gzS.o[2] = z;
  _gzS.ey = ey;
  _gzS.ez = ez;
  const own = f.at;
  if (!own && d < 4.5 && c !== PL.person && hash(Math.floor(now * 0.45 + f.live * 9) * 13 + f.id) > 0.38) {
    _gzA[0] = PL.x;
    _gzA[1] = (PL.y || 0) + 1.66;
    _gzA[2] = PL.z;
    const fx = B[b + 2],
      fz = B[b + 10],
      e = 1 / (Math.hypot(fx, fz) || 1),
      ax = PL.x - c.x,
      az = PL.z - c.z,
      l = Math.hypot(ax, az);
    if (l > 0.6 && (fx * ax + fz * az) * e > 0.7 * l) f.at = _gzA;
  }
  faceStep(c, f, dt, _gzS);
  f.at = own;
};
/* called by 13bb for everybody seen from close up; B = near table, o = first number of his row */
function faceRows(S, B, o) {
  const c = S.c,
    f = c ? nearFace_(c) : S.f || (S.f = newFace(S.i + 1)),
    now = GU.uTime.value,
    dt = f.t < 0 ? 1 / 60 : clamp(now - f.t, 0, 0.1);
  f.t = now;
  const G = S.g || (S.g = { B: null, b: 0, o: S.o, ey: 0, ez: 0 });
  G.B = B;
  G.b = o + 60;
  G.ey = S.k.H.eye[1];
  G.ez = S.k.H.eye[2];
  faceStep(c, f, dt, G);
  let J = null;
  const h = o + 60,
    j = o + 27 * 12,
    s2 = B[h] ** 2 + B[h + 4] ** 2 + B[h + 8] ** 2;
  if (s2 > 0.01) {
    J = _facG.J || (_facG.J = new Float64Array(12));
    const dx = B[j + 3] - B[h + 3],
      dy = B[j + 7] - B[h + 7],
      dz = B[j + 11] - B[h + 11];
    for (let r = 0; r < 3; r++) {
      for (let k = 0; k < 3; k++) J[r * 4 + k] = (B[h + r] * B[j + k] + B[h + 4 + r] * B[j + 4 + k] + B[h + 8 + r] * B[j + 8 + k]) / s2;
      J[r * 4 + 3] = (B[h + r] * dx + B[h + 4 + r] * dy + B[h + 8 + r] * dz) / s2;
    }
  }
  const H = S.k.H;
  facePose(f, H.face, H.eye, B, o + 68 * 12, J, H.sex === 'f' ? 0.92 : 1);
  const q = NU.uNQ.value[S.i],
    w = NU.uNW.value[S.i],
    u = f.shut + (1 - f.shut) * (f.open * 0.62 + Math.min(0, f.lidU) * 0.2) * 2.4;
  q.y = f.wet;
  q.z = q.w = clamp(u, -0.4, 1);
  w.set(f.pup, 0.32, f.low * 18, f.low * 18);
}
