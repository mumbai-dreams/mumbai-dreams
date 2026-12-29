/* ============================================================
   03c  SIGN-WRITING: every shop's own board, painted when you come near it. Fourteen makes (painted tin, plaster wall, peeling tin,
        lit acrylic, printed flex, carved wood, neon, enamel, brass on stone, cloth, gold leaf on glass, cut-out letters, blackboard, LED),
        ten layouts, nine typefaces. Two pictures each: the paint, and a mask (r = how far it stands out, g = gives light, b = gloss)
   ============================================================ */
const BFONT = {
  yat: ['400', 'Yatra One'],
  bal: ['700', 'Baloo 2'],
  kha: ['700', 'Khand'],
  pop: ['700', 'Poppins'],
  ant: ['400', 'Anton'],
  bit: ['800', 'Bitter'],
  lor: ['italic 700', 'Board Italic'],
  com: ['700', 'Comic Relief'],
  arc: ['400', 'Archivo Black'],
};
const bFont = (k, s) => `${BFONT[k][0]} ${s}px "${BFONT[k][1]}", "Baloo 2", "Nirmala UI", "Kohinoor Devanagari", sans-serif`,
  BCAP = {};
const isDev = s => /[\u0900-\u097f]/.test(s);
/* height of a capital (or of a Devanagari letter up to its head line) at 100 px */
function capOf(g, k, dv) {
  const id = k + (dv ? 'd' : 'l');
  let c = BCAP[id];
  if (!c) {
    g.font = bFont(k, 100);
    const m = g.measureText(dv ? 'क' : 'H');
    c = m.actualBoundingBoxAscent / 100 || 0.68;
    if (signFonts.ok) BCAP[id] = c;
  }
  return c;
}
/* ---------- pictures: flat shapes in a box of -50..50, drawn like a sign painter would ---------- */
const ICOL = {
  s: '#c9ced2',
  S: '#8f979d',
  y: '#f4c430',
  Y: '#c9952c',
  u: '#f2a51c',
  r: '#c8321e',
  g: '#2f7d38',
  G: '#8fbf4a',
  w: '#fdf9ee',
  n: '#7a431c',
  N: '#c98a42',
  d: '#4a2812',
  o: '#e8801c',
  k: '#1c1714',
  b: '#1f5fa8',
  B: '#a4cdea',
  p: '#d6457a',
  q: '#f6cdd8',
  t: '#1f8f8a',
  l: '#f0d9a8',
  j: '#c8a878',
  h: '#12934a',
};
const ICON = {
  thali: 'c0 0 48s|c0 0 42S|c0 0 40s|c-19 -18 13y|c13 -23 12r|c27 4 11g|e-10 17 23 15w|c18 26 10N',
  cup: 'e0 34 40 9w|pM-28 -14Q-28 30 0 30Q28 30 28 -14Zw|e0 -14 28 8n|sM27 -4Q46 -6 40 10Q35 20 22 16w6|sM-10 -26q-8 -8 0 -14q8 -6 0 -12w3|sM10 -26q-8 -8 0 -14q8 -6 0 -12w3',
  tins: 'pM-46 -4h30v44h-30zr|pM-46 10h30v14h-30zy|pM-13 -30h26v70h-26zb|pM-13 -10h26v20h-26zw|pM16 4h30v36h-30zg|c31 22 9y|pM-40 -26h18v20h-18zo',
  cross: 'c0 0 47w|pM-14 -38h28v24h24v28h-24v24h-28v-24h-24v-28h24zh',
  vada: 'pM-44 10h88q0 24 -20 24h-48q-20 0 -20 -24zl|c0 0 27o|pM-44 -4Q-42 -40 0 -40Q42 -40 44 -4zN|sM-26 -22q12 -10 30 -10l3|pM28 32q24 -2 20 -30q8 32 -14 38zg',
  shears: 'sM-30 -44L16 16s8|sM30 -44L-16 16s8|c0 -4 4k|sM22 20a12 12 0 1 0 .1 0r6|sM-22 20a12 12 0 1 0 .1 0r6',
  ladoo: 'e0 38 48 8s|c-24 18 17o|c24 18 17o|c0 19 17u|c-12 -8 17u|c13 -8 17o|c0 -31 16u|c-5 -35 2w|c-17 -12 2w|c20 13 2w',
  bulb: 'c0 -12 28y|pM-15 12h30l-5 14h-20zy|pM-11 27h22v15h-22zS|sM-9 4l5 -16l4 11l4 -11l5 16o3|sM0 -52v8M-46 -12h8M46 -12h-8M-33 -44l6 6M33 -44l-6 6y4',
  book: 'pM-46 -28Q-22 -38 0 -26Q22 -38 46 -28V30Q22 20 0 32Q-22 20 -46 30Zw|sM-38 -16q16 -6 30 0M-38 -4q16 -6 30 0M-38 8q16 -6 30 0M8 -16q16 -6 30 0M8 -4q16 -6 30 0M8 8q16 -6 30 0S2.5|sM0 -26V32k3|sM-46 -28V34Q-22 24 0 36Q22 24 46 34V-28r5',
  leaf: 'pM0 46C-62 8 -42 -44 -8 -36C-3 -35 0 -30 0 -26C0 -30 3 -35 8 -36C42 -44 62 8 0 46Zg|sM0 -24V40M0 -6l-22 -14M0 -6l22 -14M0 12l-20 -13M0 12l20 -13G2.5|c0 2 7r',
  saree: 'pM-36 -44h46l22 88h-52zp|pM-36 -44h11l17 88h-12zY|pM10 -44h9l22 88h-9zY|c-10 -20 4Y|c-4 4 4Y|c4 28 4Y|c6 -14 3Y|c14 14 3Y',
  specs:
    'c-26 0 17B|c26 0 17B|sM-45 0a19 19 0 1 0 38 0a19 19 0 1 0 -38 0M7 0a19 19 0 1 0 38 0a19 19 0 1 0 -38 0M-8 -4q8 -8 16 0k6|sM-38 -6l8 -6M14 -6l8 -6w3',
  bed: 'pM-46 -22h7v30h78v-14h7v36h-7v-10h-78v10h-7zn|pM-37 -8h28v15h-28zw|pM-8 -7q40 -6 46 14h-46zr|c20 -34 9y',
  umb: 'pM-46 2A46 44 0 0 1 46 2Q36 -8 24 2Q12 -8 0 2Q-12 -8 -24 2Q-36 -8 -46 2Zk|pM-24 2Q-20 -36 0 -42Q20 -36 24 2Q12 -8 0 2Q-12 -8 -24 2Zr|sM0 0V34q0 10 9 10t9 -9n5',
  clock: 'c0 0 46n|c0 0 38w|sM0 0V-26M0 0L18 10k5|sM0 -35v7M0 35v-7M-35 0h7M35 0h-7k4|c0 0 4r',
  glass: 'pM-22 -30h44l-8 74h-28zo|pM-22 -30h44l-1.5 12h-41zw|sM2 20L20 -50r5|c-22 -30 15y|sM-22 -44v28M-36 -30h28u3',
  shoe: 'pM-46 10L-44 -24Q-30 -12 -14 -24L12 0Q44 4 46 22L-46 22Zn|pM-48 22h96v9h-96zk|sM-10 -13l10 -7M-2 -6l10 -7M6 1l10 -7w3.5',
  sack: 'pM-30 -18Q-46 14 -33 44H33Q46 14 30 -18Q0 -10 -30 -18Zj|pM-28 -18Q0 -52 28 -18Q0 -8 -28 -18Zy|sM-16 12h32M-12 22h24n4',
  bangle:
    'sM-40 22a40 14 0 1 0 80 0a40 14 0 1 0 -80 0r7|sM-40 10a40 14 0 1 0 80 0a40 14 0 1 0 -80 0Y7|sM-40 -2a40 14 0 1 0 80 0a40 14 0 1 0 -80 0h7|sM-40 -14a40 14 0 1 0 80 0a40 14 0 1 0 -80 0p7|sM-40 -26a40 14 0 1 0 80 0a40 14 0 1 0 -80 0Y6',
  camera: 'pM-46 -20h22l8 -13h32l8 13h22v52h-92zk|c0 5 21S|c0 5 16b|c-5 -1 5w|pM28 -14h12v8h-12zw',
  tabla:
    'pM-48 -8q-4 44 23 44q25 0 21 -44zn|e-26 -8 22 8w|e-26 -8 10 4k|pM6 -20h34l6 56h-46zn|e23 -20 17 7w|e23 -20 8 3k|sM12 -12l-4 44M22 -12v46M34 -12l4 44l3',
  loaf: 'pM-47 28V2Q-47 -16 -31 -16Q-16 -16 -15 -3Q-14 -16 0 -16Q14 -16 15 -3Q16 -16 31 -16Q47 -16 47 2V28ZN|pM-47 14h94v14h-94zl|sM-38 -6q6 -6 12 -4M-8 -8q6 -4 12 -2M22 -6q6 -6 12 -4l3',
  fish: 'pM-48 0Q-14 -32 22 -5L48 -24L41 0L48 24L22 5Q-14 32 -48 0Zt|pM-48 0Q-14 16 22 5Q-14 32 -48 0Zs|c-31 -5 5w|c-31 -5 2.5k|sM-18 -12q6 12 0 24M-6 -14q6 14 0 28s2.5',
  press: 'pM-42 -30h84v24h-84zk|pM-32 -6h64v44h-64zw|pM-24 2h48v8h-48zr|sM-24 18h48M-24 26h36S4|c32 -18 4y',
  wheel: 'sM-42 0a42 42 0 1 0 84 0a42 42 0 1 0 -84 0k7|sM0 -38V38M-38 0H38M-27 -27L27 27M-27 27L27 -27S3|c0 0 7r',
  comb: 'pM-46 6h92v11h-92zk|sM-42 16v22M-34 16v22M-26 16v22M-18 16v22M-10 16v22M-2 16v22M6 16v22M14 16v22M22 16v22M30 16v22M38 16v22M44 16v22k4|sM-22 -44L18 -12M22 -44L-18 -12s6|sM26 -9a8 8 0 1 0 .1 0M-26 -9a8 8 0 1 0 .1 0r5',
  tooth:
    'pM-30 -32Q-14 -44 0 -34Q14 -44 30 -32Q44 -12 29 14Q25 46 14 44Q8 41 6 19Q0 10 -6 19Q-8 41 -14 44Q-25 46 -29 14Q-44 -12 -30 -32Zw|sM-24 -20q-6 12 0 22B5',
  pencil:
    'pM-38 26L14 -42L32 -28L-20 40L-44 46Zy|pM-38 26L-20 40L-44 46Zl|pM-42 38l8 6l-10 2zk|pM14 -42l6 -7l18 14l-6 7zp|sM-29 33L23 -35o2.5',
  chilli: 'pM-32 -26Q-6 -36 4 -10Q14 30 46 38Q-2 46 -20 12Q-30 -8 -32 -26Zr|sM-28 -28q-4 -12 -14 -16g8|sM-18 -20q12 2 16 20q4 16 16 26q3',
  gift: 'pM-37 -8h74v48h-74zp|pM-42 -22h84v15h-84zr|pM-7 -22h14v62h-14zy|sM0 -22q-32 -26 -20 -5q7 7 20 5q32 -26 20 -5q-7 7 -20 5y5',
  tv: 'pM-48 -34h96v62h-96zk|pM-42 -28h84v50h-84zb|c14 -10 11y|pM-42 22L-14 -6L8 14L22 2L42 22Zg|pM-18 28h36v8h-36zS',
  anchor:
    'sM0 -26V40M-20 -14h40M-37 12Q-32 40 0 40Q32 40 37 12s8|sM-37 10l-9 11M-37 10l12 8M37 10l9 11M37 10l-12 8s7|sM0 -46a9 9 0 1 0 .1 0s6',
  phone:
    'pM-24 -42q0 -6 6 -6h36q6 0 6 6v84q0 6 -6 6h-36q-6 0 -6 -6zk|pM-20 -38h40v70h-40zB|pM-14 -30h12v12h-12zr|pM2 -30h12v12h-12zu|pM-14 -14h12v12h-12zh|pM2 -14h12v12h-12zb|c0 40 3.5s',
  spanner: 'sM-32 32L16 -16S13|sM36 -34a16 16 0 1 0 6 24S10|c-32 32 9S|c-32 32 4k',
  copy: 'pM-36 -42h46v60h-46zw|sM-28 -30h30M-28 -20h30M-28 -10h20S4|pM-12 -20h48v62h-48zB|sM-4 -8h32M-4 4h32M-4 16h32M-4 28h20b4',
  bus: 'pM-49 -24q0 -8 8 -8h80q8 0 10 10v42h-98zr|pM-43 -25h82v19h-82zB|sM-22 -25v19M-1 -25v19M20 -25v19r3.5|pM-49 4h98v5h-98zw|c-27 22 11k|c27 22 11k|c-27 22 4s|c27 22 4s',
  ring: 'sM-25 18a25 25 0 1 0 50 0a25 25 0 1 0 -50 0Y9|pM-18 -24L-9 -40H9L18 -24L0 -4ZB|sM-18 -24H18M-9 -40L-4 -24L0 -4L4 -24L9 -40w2.5',
  pot: 'pM-20 -30h40l-6 11q32 10 27 35q-6 26 -41 26t-41 -26q-5 -25 27 -35zY|e0 -31 25 6y|sM-38 8q38 12 76 0n4|sM-34 -2q34 10 68 0y2.5',
  teddy:
    'c-20 -34 11N|c20 -34 11N|c0 -20 23N|c0 22 27N|c0 24 15l|c-8 -24 3k|c8 -24 3k|e0 -13 8 6l|c0 -15 3k|c-28 12 9N|c28 12 9N|c-17 45 10N|c17 45 10N',
  bat: 'pM-38 30L6 -22L22 -8L-20 44Zl|sM14 -15L36 -42k8|c30 24 14r|sM20 15q10 8 21 17w2.5|sM-28 32L12 -12N3',
  iron: 'pM-48 26Q-36 -14 14 -14H40L46 26ZS|sM-14 -14Q-10 -36 14 -36Q36 -36 36 -14k9|pM-49 26h97v9h-97zs|c20 4 5r',
  steth: 'sM-28 -42V-10Q-28 14 -8 14Q12 14 12 -10V-42M-8 14V26Q-8 44 13 44Q32 44 32 22k6|c32 14 11S|c32 14 6w|c-28 -43 5S|c12 -43 5S',
  dumb: 'pM-48 -18h13v36h-13zM-35 -28h13v56h-13zM22 -28h13v56h-13zM35 -18h13v36h-13zk|pM-22 -6h44v12h-44zS',
  screen: 'pM-44 -36h88v58h-88zk|pM-38 -30h76v46h-76zb|pM-10 22h20v10h-20zM-26 32h52v7h-52zS|pM-10 -20l24 16l-11 2l6 11l-6 3l-6 -11l-7 7zw',
  coin: 'c0 0 45Y|c0 0 37y|t₹0 2 54n',
  mango:
    'pM-6 -34Q38 -38 42 2Q42 42 0 44Q-42 42 -38 4Q-36 -22 -6 -34Zu|pM-38 4Q-36 -22 -6 -34Q10 -36 20 -32Q-18 -20 -20 30Q-38 26 -38 4Zo|pM-4 -34Q10 -60 38 -46Q22 -30 -4 -34Zg',
  milk: 'pM-10 -46h20v14q15 10 15 26v44q0 6 -6 6h-38q-6 0 -6 -6v-44q0 -16 15 -26zw|pM-13 -47h26v9h-26zb|pM-25 4h50v20h-50zB|sM-16 14h32b4',
  rolls:
    'pM-44 18h88v18h-88zp|e44 27 5 9l|pM-44 -2h88v18h-88zb|e44 7 5 9l|pM-44 -22h88v18h-88zu|e44 -13 5 9l|pM-44 -42h88v18h-88zh|e44 -33 5 9l',
  shirt:
    'pM-16 -38L0 -26L16 -38L46 -20L35 4L27 -3V44H-27V-3L-35 4L-46 -20Zb|pM-16 -38L0 -26L16 -38L8 -42H-8Zw|sM0 -26V44w2.5|c0 -10 2w|c0 6 2w|c0 22 2w',
  bag: 'pM-38 -14h76v54h-76zn|sM-16 -14V-28Q-16 -36 -8 -36H8Q16 -36 16 -28V-14d6|sM-21 -14v54M21 -14v54d5|pM-7 6h14v9h-14zY',
  flower:
    'c0 -26 14o|c18 -18 14u|c26 0 14o|c18 18 14u|c0 26 14o|c-18 18 14u|c-26 0 14o|c-18 -18 14u|c0 0 17y|pM22 30q18 -4 24 14q-18 4 -24 -14zg',
  attar:
    'pM-20 -10Q-36 12 -20 42H20Q36 12 20 -10ZY|pM-15 4Q-24 18 -14 34H14Q24 18 15 4Zu|pM-8 -22h16v12h-16zY|pM0 -50L13 -31L0 -22L-13 -31ZB',
  chair: 'sM-24 -44V44M-24 2H26V44n8|pM-28 -4h58v9h-58zr|pM-28 -42h9v36h-9zr|sM-24 26H26n4',
  gear: 'sM0 -42V42M-42 0H42M-30 -30L30 30M-30 30L30 -30S15|c0 0 33S|c0 0 24k|c0 0 11s',
  nuts: 'pM-42 -6Q-36 -38 2 -32Q30 -28 26 2Q24 14 12 8Q6 -12 -14 -6Q-34 8 -42 -6Zl|pM-20 30Q-12 4 18 10Q42 16 38 38Q34 48 24 42Q18 26 2 32Q-14 42 -20 30Zl|e-26 22 9 14n|e34 -16 8 13n',
  key: 'sM-22 -34a17 17 0 1 0 .1 0Y9|sM-9 -4L36 40M24 28l11 -11M13 17l9 -9Y9',
};
const ICP = {};
function icon(g, k, x, y, r, mono, lw, dark = 'rgba(20,14,8,.55)') {
  /* mono: one colour (gold, cut-outs), details in the darker one; lw: only outlines, that thick (neon) */
  let L = ICP[k];
  if (!L)
    L = ICP[k] = (ICON[k] || ICON.cup).split('|').map(s => {
      const t = s[0],
        m = /^([\s\S]*?)([a-zA-Z])([\d.]*)$/.exec(s.slice(1));
      if (t === 'c' || t === 'e') {
        const n = m[1].trim().split(/[ ]+/).map(Number),
          p = new Path2D();
        t === 'c' ? p.arc(n[0], n[1], n[2], 0, TAU) : p.ellipse(n[0], n[1], n[2], n[3], 0, 0, TAU);
        return ['f', p, m[2], 0, t === 'c' ? n[2] : n[2]];
      }
      if (t === 't') {
        const q = /^(\D)(-?\d+) (-?\d+) (\d+)$/.exec(m[1].trim());
        return ['t', q, m[2]];
      }
      return [t === 's' ? 's' : 'f', new Path2D(m[1]), m[2], +m[3] || 0];
    });
  g.save();
  g.translate(x, y);
  g.scale(r / 50, r / 50);
  g.lineJoin = g.lineCap = 'round';
  let big = null,
    n = 0;
  for (const [t, p, c, w] of L) {
    const col = mono || ICOL[c];
    if (t === 't') {
      g.fillStyle = col;
      g.font = bFont('bal', +p[4]);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(p[1], +p[2], +p[3]);
      continue;
    }
    if (lw) {
      g.strokeStyle = mono;
      g.lineWidth = (lw * 50) / r;
      g.stroke(p);
      continue;
    }
    if (t === 'f') {
      g.fillStyle = mono && big ? (n++ & 1 ? mono : dark) : col;
      g.fill(p);
      big = 1;
    } else {
      g.strokeStyle = mono && big ? dark : col;
      g.lineWidth = w || 4;
      g.stroke(p);
    }
  }
  g.restore();
}
/* ---------- the painter's hand ---------- */
/* P: { g paint, m mask, W, H, R chance, q the shop, T its trade }. Text is centred on (x, y); size = height of a capital */
function bText(P, s, x, y, w, size, f, fill, o = {}) {
  if (!s) return 0;
  const g = P.g,
    m = P.m,
    dv = isDev(s),
    c = capOf(g, f, dv),
    al = o.al || 'center';
  let px = size / c;
  const set = q => {
    for (const G of [g, m])
      if (G) {
        G.font = bFont(f, q);
        G.textAlign = al;
        G.textBaseline = 'alphabetic';
        G.lineJoin = 'round';
      }
  };
  set(px);
  let l = g.measureText(s).width * (o.tr ? 1 + o.tr : 1),
    sq = 1;
  if (l > w) {
    sq = Math.max(o.sq || 0.8, w / l);
    if (l * sq > w) {
      px *= w / (l * sq);
      set(px);
      l = g.measureText(s).width * (o.tr ? 1 + o.tr : 1);
      size = px * c;
    }
  }
  const by = size / 2,
    put = (G, dx, dy, st) => {
      if (o.tr) {
        /* spaced capitals */ let X = al === 'center' ? -l / 2 : 0;
        G.textAlign = 'left';
        for (const ch of s) {
          const a = G.measureText(ch).width;
          st ? G.strokeText(ch, X + dx, by + dy) : G.fillText(ch, X + dx, by + dy);
          X += a * (1 + o.tr);
        }
        G.textAlign = al;
      } else st ? G.strokeText(s, dx, by + dy) : G.fillText(s, dx, by + dy);
    },
    at = (G, fn) => {
      G.save();
      G.translate(x, y);
      if (o.rot) G.rotate(o.rot);
      if (o.slant) G.transform(1, 0, -o.slant, 1, 0, 0);
      G.scale(sq, 1);
      fn(G);
      G.restore();
    };
  at(g, G => {
    if (o.ex) {
      /* thick painted letters: the side runs down to the right */ G.fillStyle = o.exc || 'rgba(0,0,0,.55)';
      const n = Math.max(1, Math.round(o.ex / 1.6));
      for (let i = n; i > 0; i--) put(G, ((o.ex * i) / n) * 0.8, (o.ex * i) / n);
    }
    if (o.out) {
      G.strokeStyle = o.out;
      G.lineWidth = size * (o.ow || 0.16);
      if (o.out2) {
        G.strokeStyle = o.out2;
        G.lineWidth = size * (o.ow || 0.16) * 2;
        put(G, 0, 0, 1);
        G.strokeStyle = o.out;
        G.lineWidth = size * (o.ow || 0.16);
      }
      put(G, 0, 0, 1);
    }
    if (o.line) {
      G.strokeStyle = fill;
      G.lineWidth = o.line;
      put(G, 0, 0, 1);
    } else {
      if (o.g2) {
        const q = G.createLinearGradient(0, by - size * 1.25, 0, by + size * 0.3);
        q.addColorStop(0, fill);
        q.addColorStop(o.gm || 0.55, fill);
        q.addColorStop(o.gm ? o.gm + 0.02 : 1, o.g2);
        q.addColorStop(1, o.g2);
        G.fillStyle = q;
      } else G.fillStyle = fill;
      put(G, 0, 0);
      if (o.hi) {
        G.strokeStyle = o.hi;
        G.lineWidth = Math.max(1, size * 0.035);
        G.globalAlpha = 0.7;
        put(G, -size * 0.03, -size * 0.035, 1);
        G.globalAlpha = 1;
      }
    }
  });
  if (m && o.mk !== undefined)
    at(m, G => {
      G.fillStyle = G.strokeStyle = o.mk;
      if (o.line) {
        G.lineWidth = o.line * 1.15;
        put(G, 0, 0, 1);
      } else put(G, 0, 0);
    });
  return Math.min(w, l * sq);
}
/* how wide a line will come out */
function bWide(P, s, w, size, f) {
  const g = P.g;
  g.font = bFont(f, size / capOf(g, f, isDev(s)));
  return Math.min(w, g.measureText(s).width);
}
/* what weather and hands do to it. k 0..1 */
function bWear(P, k, rust) {
  const { g, W, H, R } = P;
  g.save();
  let q = g.createLinearGradient(0, 0, 0, H);
  q.addColorStop(0, `rgba(60,46,30,${0.1 + 0.22 * k})`);
  q.addColorStop(0.18, 'rgba(60,46,30,0)');
  q.addColorStop(0.7, 'rgba(48,36,24,0)');
  q.addColorStop(1, `rgba(48,36,24,${0.1 + 0.3 * k})`);
  g.fillStyle = q;
  g.fillRect(0, 0, W, H);
  for (let i = 0, n = 5 + k * 16; i < n; i++) {
    const x = R() * W,
      l = R.r(0.25, 1) * H,
      w = R.r(2, 13);
    q = g.createLinearGradient(0, 0, 0, l);
    q.addColorStop(0, `rgba(44,34,24,${R.r(0.05, 0.1 + 0.22 * k)})`);
    q.addColorStop(1, 'rgba(44,34,24,0)');
    g.fillStyle = q;
    g.fillRect(x, 0, w, l);
  }
  if (rust)
    for (let i = 0, n = 3 + k * 9; i < n; i++) {
      const e = R(),
        x = e < 0.5 ? R() * W : e < 0.75 ? R.r(0, 10) : W - R.r(0, 10),
        y = e < 0.5 ? (R.b(0.35) ? R.r(0, 8) : H - R.r(0, 10)) : R() * H,
        r = R.r(5, 12 + 26 * k);
      g.fillStyle = `rgba(${R.i(92, 128)},${R.i(44, 62)},${R.i(16, 28)},.85)`;
      blot(g, R, x, y, r);
      g.fillStyle = 'rgba(52,26,14,.7)';
      blot(g, R, x, y, r * 0.5);
      q = g.createLinearGradient(0, y, 0, y + r * 5);
      q.addColorStop(0, 'rgba(120,58,22,.42)');
      q.addColorStop(1, 'rgba(120,58,22,0)');
      g.fillStyle = q;
      g.fillRect(x - r * 0.5, y, r, r * 5);
    }
  g.restore();
}
function blot(g, R, x, y, r) {
  const n = 10,
    P = [];
  let d = 1;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    d = d * 0.45 + R.r(0.45, 1.25) * 0.55;
    P.push([x + Math.cos(a) * d * r * 1.12, y + Math.sin(a) * d * r * 0.85]);
  }
  g.beginPath();
  g.moveTo((P[n - 1][0] + P[0][0]) / 2, (P[n - 1][1] + P[0][1]) / 2);
  for (let i = 0; i < n; i++) {
    const q = P[(i + 1) % n];
    g.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + q[0]) / 2, (P[i][1] + q[1]) / 2);
  }
  g.closePath();
  g.fill();
}
const rrect = (g, x, y, w, h, r) => {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
};
const shadeC = (h, k) => {
    const n = parseInt(h.slice(1), 16),
      f = v => clamp(Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)), 0, 255);
    return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
  },
  lumC = h => {
    const n = parseInt(h.slice(1), 16);
    return ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255;
  };
/* [ground, name, second name, small print, strip] by the colour a trade leans to */
const BPAL = {
  r: [
    ['#b3221a', '#ffe04a', '#ffffff', '#ffe9c0', '#7a120d'],
    ['#c8281c', '#ffffff', '#ffd84a', '#ffffff', '#1a3f8a'],
    ['#9c1c14', '#fff0c8', '#ffcf3a', '#fff0c8', '#d9a514'],
  ],
  y: [
    ['#f4c21a', '#b01a10', '#14110d', '#7a120d', '#b01a10'],
    ['#f7cf2e', '#123f8a', '#b01a10', '#14110d', '#123f8a'],
    ['#ecb512', '#14110d', '#a3180f', '#4a1a08', '#14110d'],
  ],
  g: [
    ['#0f6b3e', '#ffffff', '#ffd84a', '#e9ffe0', '#ffd84a'],
    ['#1c7a3a', '#fff3a4', '#ffffff', '#ffffff', '#0a4a26'],
    ['#0b5a48', '#ffd98a', '#ffffff', '#e0f0e8', '#d9a514'],
  ],
  b: [
    ['#12408a', '#ffffff', '#ffd84a', '#dfeaff', '#ffd84a'],
    ['#0d5ea8', '#fff06a', '#ffffff', '#ffffff', '#c8281c'],
    ['#1a2f6a', '#ffffff', '#ff9a3a', '#d8e0f4', '#ff9a3a'],
    ['#0c7a96', '#ffffff', '#ffe38a', '#ffffff', '#0a4a5c'],
  ],
  o: [
    ['#e8641a', '#ffffff', '#fff06a', '#ffffff', '#7a240c'],
    ['#f08a1c', '#7a140c', '#ffffff', '#4a1408', '#7a140c'],
  ],
  p: [
    ['#5a2480', '#ffe04a', '#ffffff', '#f0e0ff', '#ffe04a'],
    ['#7a2a8a', '#ffffff', '#ffd84a', '#ffffff', '#3a1050'],
  ],
  m: [
    ['#7a1236', '#ffd98a', '#ffffff', '#ffe6d0', '#d9a514'],
    ['#c2185b', '#ffffff', '#ffe04a', '#ffffff', '#6a0a34'],
  ],
  n: [
    ['#4a2412', '#f0c46a', '#fff3d6', '#f0d8b0', '#c98a42'],
    ['#6b3a1c', '#fff0d0', '#ffd36a', '#ffe8c8', '#2c1609'],
  ],
  k: [
    ['#15130f', '#f2c21a', '#ffffff', '#e8dcc0', '#c8281c'],
    ['#17181c', '#ffffff', '#ff5a3a', '#d8d8d8', '#ff5a3a'],
  ],
  w: [
    ['#f5f1e6', '#b3221a', '#12408a', '#14110d', '#b3221a'],
    ['#fbfaf4', '#0f6b3e', '#b3221a', '#14110d', '#0f6b3e'],
    ['#f2efe4', '#14110d', '#b3221a', '#4a4640', '#14110d'],
    ['#f6f3ea', '#12408a', '#c8281c', '#14110d', '#12408a'],
  ],
};
/* brands that paint shop fronts for free if their name may stand at the ends. All invented */
const BBRAND = [
  ['BARSAAT', 'काला खट्टा', '#5a1a6e', '#ffffff', 'glass'],
  ['SWAD', 'मसाला चहा', '#c8501c', '#fff0c8', 'cup'],
  ['TITLI', 'सोप', '#e8e0f0', '#c2185b', 'flower'],
  ['ZAP', 'मोबाईल', '#e02a2a', '#ffffff', 'phone'],
  ['RANGOLI', 'पेंट्स', '#1a5aa8', '#ffe04a', 'pot'],
  ['CHAKRI', 'बिस्किटे', '#f2c21a', '#b01a10', 'gear'],
  ['TARA', 'बॅटरी', '#14110d', '#f2c21a', 'bulb'],
  ['HAPUS UP', 'मँगो ड्रिंक', '#f08a1c', '#1c5a2a', 'mango'],
];
/* ---------- ten ways to set the same words. tx(role, text, x, y, w, size) is the hand of each make: role 1 name, 2 second name, 3 small print ---------- */
function bLayout(P, n, tx_, ic_, pad = 26, vi = 1) {
  const { W, H, q } = P,
    tx = vi === 1 ? tx_ : (r, s, x, y, w, z, al) => tx_(r, s, x, H * 0.5 + (y - H * 0.5) * vi, w, z * vi, al),
    ic = vi === 1 ? ic_ : (x, y, r) => ic_(x, y, r * vi),
    X = W / 2,
    w = W - pad * 2,
    r = H * 0.36,
    wide = W / H,
    iw = r * 2 + pad * 0.8,
    sub = P.sub;
  switch (n) {
    case 0:
      tx(1, q.dv, X, sub ? H * 0.35 : H * 0.37, w, H * (sub ? 0.27 : 0.3));
      tx(2, q.en, X, sub ? H * 0.69 : H * 0.77, w * 0.94, H * (sub ? 0.145 : 0.18));
      if (sub) tx(3, sub, X, H * 0.885, w * 0.86, H * 0.075);
      break;
    case 1:
      tx(1, q.en, X, sub ? H * 0.3 : H * 0.33, w, H * (sub ? 0.3 : 0.33));
      tx(2, q.dv, X, sub ? H * 0.66 : H * 0.74, w * 0.92, H * (sub ? 0.17 : 0.19));
      if (sub) tx(3, sub, X, H * 0.885, w * 0.86, H * 0.075);
      break;
    case 2:
      tx(1, q.dv, X, H * 0.45, w, H * 0.36);
      tx(3, (sub ? sub + '  ·  ' : '') + q.en, X, H * 0.87, w * 0.9, H * 0.085);
      break;
    case 3:
      tx(3, q.dv, X, H * 0.14, w * 0.8, H * 0.095);
      tx(1, q.a[0], X, H * 0.46, w, H * 0.36);
      tx(2, q.b[0], X, H * 0.82, w * 0.7, H * 0.15);
      break;
    case 4: {
      const s = wide > 3.2 ? 0.5 : 0.54;
      tx(1, q.dv, pad + (W * s - pad * 1.6) / 2, H * (sub ? 0.43 : 0.52), W * s - pad * 1.6, H * 0.27);
      tx(0, '|', W * s, H / 2, 6, H * 0.62);
      tx(2, q.en, W * s + (W * (1 - s) - pad) / 2 + 4, H * (sub ? 0.4 : 0.5), W * (1 - s) - pad * 1.7, H * 0.22);
      if (sub) tx(3, sub, X, H * 0.87, w * 0.9, H * 0.075);
      break;
    }
    case 5:
      ic(pad + r, H * 0.5, r);
      tx(1, q.dv, iw + pad + (W - iw - pad * 2) / 2, H * 0.35, W - iw - pad * 2, H * 0.27);
      tx(2, q.en, iw + pad + (W - iw - pad * 2) / 2, H * 0.7, W - iw - pad * 2, H * 0.16);
      if (sub) tx(3, sub, iw + pad + (W - iw - pad * 2) / 2, H * 0.89, W - iw - pad * 3, H * 0.07);
      break;
    case 6: {
      const e = r * 0.86;
      ic(pad + e, H * 0.5, e);
      ic(W - pad - e, H * 0.5, e);
      const c = W - (pad + e * 2) * 2 - pad;
      tx(1, q.en, X, H * 0.33, c, H * 0.27);
      tx(2, q.dv, X, H * 0.69, c, H * 0.17);
      if (sub) tx(3, sub, X, H * 0.89, c * 0.94, H * 0.07);
      break;
    }
    case 7:
      tx(3, q.en, X, H * 0.13, w * 0.8, H * 0.085);
      tx(1, q.a[1], X, H * 0.45, w, H * 0.32);
      tx(4, q.b[1], X, H * 0.825, w * 0.62, H * 0.125);
      break;
    case 8:
      tx(5, q.x || sub || P.T.s[0], X, H * 0.11, w * 0.9, H * 0.075);
      tx(1, q.dv, X, H * 0.46, w, H * 0.28);
      tx(4, q.en, X, H * 0.85, w * 0.9, H * 0.115);
      break;
    case 9:
      tx(1, q.a[0], pad, H * 0.5, w * 0.54, H * 0.38, 'left');
      tx(2, q.b[0], pad + w * 0.79, H * 0.33, w * 0.4, H * 0.16);
      tx(3, q.dv, pad + w * 0.79, H * 0.68, w * 0.4, H * 0.12);
      break;
  }
}
/* a picture in a roundel, as on hand-painted boards */
const roundel = (P, bg, rim) => (x, y, r) => {
  const g = P.g;
  g.fillStyle = rim;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
  g.fillStyle = bg;
  g.beginPath();
  g.arc(x, y, r * 0.92, 0, TAU);
  g.fill();
  icon(g, P.T.ic, x, y, r * 0.74);
};
const PAINT = {
  /* enamel paint on sheet iron, by hand */
  tin(P, c) {
    const { g, m, W, H, R } = P,
      lay = R.p([0, 0, 1, 1, 2, 3, 4, 5, 5, 6, 6, 7, 8]),
      v = [0, 1].includes(lay) ? R.i(0, 4) : R.p([0, 2, 3, 4]),
      dk = shadeC(c[0], -0.55);
    g.fillStyle = c[0];
    g.fillRect(0, 0, W, H);
    if (v === 1) {
      g.fillStyle = c[4];
      g.fillRect(0, H * 0.6, W, H * 0.4);
      P.low = 1;
    } else if (v === 2) {
      g.fillStyle = shadeC(c[0], -0.25);
      g.beginPath();
      g.moveTo(0, H);
      g.lineTo(0, H * 0.3);
      g.lineTo(W * 0.28, H);
      g.moveTo(W, H);
      g.lineTo(W, H * 0.3);
      g.lineTo(W * 0.72, H);
      g.fill();
    } else if (v === 3)
      for (let i = 0; i < 30; i++) {
        g.fillStyle = 'rgba(255,255,255,.045)';
        g.beginPath();
        g.moveTo(W / 2, H * 1.1);
        const a = (-PI * i) / 30,
          b = (-PI * (i + 0.5)) / 30;
        g.lineTo(W / 2 + Math.cos(a) * W, H * 1.1 + Math.sin(a) * W);
        g.lineTo(W / 2 + Math.cos(b) * W, H * 1.1 + Math.sin(b) * W);
        g.fill();
      }
    for (let i = 0; i < 60; i++) {
      g.fillStyle = `rgba(${R.b() ? '255,255,255' : '0,0,0'},${R.r(0.008, 0.035)})`;
      g.fillRect(R.r(-60, W), R() * H, R.r(100, 420), R.r(1, 5));
    }
    const bd = R.i(0, 3);
    g.strokeStyle = c[1];
    if (bd !== 3) {
      g.lineWidth = 6;
      g.strokeRect(11, 11, W - 22, H - 22);
    }
    if (bd === 1) {
      g.lineWidth = 2.5;
      g.strokeStyle = c[2];
      g.strokeRect(20, 20, W - 40, H - 40);
    }
    if (bd === 2)
      for (const [x, y, a] of [
        [12, 12, 0],
        [W - 12, 12, 1],
        [W - 12, H - 12, 2],
        [12, H - 12, 3],
      ]) {
        g.save();
        g.translate(x, y);
        g.rotate((a * PI) / 2);
        g.fillStyle = c[1];
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(38, 0);
        g.quadraticCurveTo(12, 12, 0, 38);
        g.fill();
        g.fillStyle = c[2];
        g.beginPath();
        g.arc(26, 26, 5, 0, TAU);
        g.fill();
        g.restore();
      }
    const f1 = R.p(['yat', 'bal', 'com', 'ant', 'bit', 'kha']),
      f2 = R.p(['bal', 'kha', 'com', 'yat']),
      fd = R.p(['yat', 'yat', 'bal', 'kha']),
      ex = R.b(0.62),
      sl = R.b(0.22) ? 0.16 : 0,
      two = R.b(0.35);
    const tx = (r, s, x, y, w, z, al) => {
      if (r === 0) {
        g.fillStyle = c[1];
        g.fillRect(x - 2, y - z / 2, 4, z);
        return;
      }
      const dv = isDev(s),
        low = P.low && y > H * 0.6,
        c1 = low ? (lumC(c[4]) > 0.5 ? '#14110d' : '#ffffff') : null;
      if (r === 1)
        bText(P, s, x, y, w, z, dv ? fd : f1, c[1], {
          al,
          slant: sl,
          ex: ex ? z * 0.13 : 0,
          exc: dk,
          out: ex && R.b(0.4) ? shadeC(c[0], -0.7) : null,
          ow: 0.07,
          g2: two ? c[2] : null,
          gm: two ? 0.56 : 0,
          hi: R.b(0.3) ? '#ffffff' : null,
        });
      else if (r === 4) {
        g.fillStyle = c[1];
        const l = bWide(P, s, w, z, dv ? fd : f2) / 2 + z * 1.1;
        rrect(g, x - l, y - z * 0.95, l * 2, z * 1.9, z * 0.4);
        g.fill();
        bText(P, s, x, y, w, z, dv ? fd : f2, c[0], {});
      } else bText(P, s, x, y, w, z, dv ? fd : f2, c1 || (r === 2 ? c[2] : c[3]), { al, ex: r === 2 && ex ? z * 0.1 : 0, exc: dk });
    };
    bLayout(P, lay, tx, roundel(P, R.b() ? '#fdf9ee' : c[2], c[1]), bd === 3 ? 26 : 36, bd === 3 ? 1 : 0.88);
    for (const x of [16, W / 2, W - 16])
      for (const y of [15, H - 15]) {
        g.fillStyle = 'rgba(30,24,20,.75)';
        g.beginPath();
        g.arc(x, y, 4, 0, TAU);
        g.fill();
      }
    bWear(P, P.age * 0.7, 1);
    mFill(P, 0, 0, 70 - P.age * 40);
  },
  /* letters straight on the plaster */
  wall(P, c) {
    const { g, W, H, R } = P;
    g.fillStyle = R.p(['#d9ccb0', '#cfc7b4', '#c9b99a', '#bfc4bb']);
    g.fillRect(0, 0, W, H);
    if (R.b(0.7)) {
      g.fillStyle = c[0];
      g.globalAlpha = 0.86;
      g.beginPath();
      g.moveTo(8, 14);
      for (let x = 0; x <= W; x += 40) g.lineTo(x, 10 + R.r(-3, 3));
      g.lineTo(W - 8, H - 12);
      for (let x = W; x >= 0; x -= 40) g.lineTo(x, H - 12 + R.r(-4, 4));
      g.closePath();
      g.fill();
      g.globalAlpha = 1;
    } else c = ['#d9ccb0', R.p(['#a3180f', '#123f8a', '#14110d', '#0f5b3a']), '#123f8a', '#3a2a1c', '#a3180f'];
    const f = R.p(['yat', 'com', 'bal']),
      tx = (r, s, x, y, w, z, al) => {
        if (!r) return;
        const dv = isDev(s);
        bText(P, s, x, y, w, z, dv ? 'yat' : r === 1 ? f : 'com', r === 1 ? c[1] : r === 2 ? c[2] : c[3], {
          al,
          ex: r === 1 ? z * 0.08 : 0,
          exc: 'rgba(30,20,12,.5)',
        });
      };
    bLayout(P, R.p([0, 1, 2, 5, 3]), tx, roundel(P, '#f0e8d4', c[1]));
    g.strokeStyle = 'rgba(70,56,40,.5)';
    for (let i = 0; i < 4; i++) {
      let x = R() * W,
        y = 0;
      g.lineWidth = R.r(1, 2.4);
      g.beginPath();
      g.moveTo(x, y);
      while (y < H) {
        x += R.r(-16, 16);
        y += R.r(8, 34);
        g.lineTo(x, y);
      }
      g.stroke();
    }
    for (let i = 0; i < 26; i++) {
      g.fillStyle = `rgba(${R.i(196, 220)},${R.i(186, 206)},${R.i(164, 184)},${R.r(0.35, 0.85)})`;
      blot(g, R, R() * W, R() * H, R.r(2, 13));
    }
    bWear(P, 0.5 + P.age * 0.5, 0);
    mFill(P, 0, 0, 0);
  },
  /* the same tin after forty monsoons: older lettering shows through */
  peel(P, c) {
    const { g, W, H, R } = P,
      old = BPAL[R.p('rgbynk')][0],
      a = P.age;
    P.age = 0.2;
    PAINT.tin(P, c);
    P.age = a;
    g.fillStyle = `rgba(196,184,160,${R.r(0.2, 0.42)})`;
    g.fillRect(0, 0, W, H); /* flakes: under them the last owner's colour, then primer, then rust */
    const n = 34 + 60 * a,
      S = [];
    for (let i = 0; i < n; i++) {
      const k = R();
      S.push([R() * W, R.b(0.35) ? H - R() * 46 : R.b(0.2) ? R() * 26 : R() * H, 3 + k * k * k * (26 + 40 * a)]);
    }
    for (const [x, y, r] of S) {
      g.fillStyle = 'rgba(40,26,16,.45)';
      blot(g, R, x + 1.5, y + 2, r * 1.06);
      g.fillStyle = shadeC(old[0], R.r(-0.35, 0.05));
      blot(g, R, x, y, r);
    }
    for (const [x, y, r] of S)
      if (r > 7) {
        g.fillStyle = R.p(['#8a5a3a', '#7a3a1c', '#8f8a80', '#6a2e14', '#9a4a22', '#a39c8e']);
        blot(g, R, x + R.r(-2, 2), y + R.r(-1, 3), r * R.r(0.72, 0.92));
        if (R.b(0.4)) {
          g.fillStyle = 'rgba(64,30,14,.6)';
          blot(g, R, x + R.r(-4, 4), y + r * 0.2, r * 0.5);
        }
      }
    bWear(P, 1, 1);
    mFill(P, 0, 0, 10);
  },
  /* a lit box with a plastic face: flat colours, vinyl letters, a sponsor at the ends */
  acr(P, c) {
    const { g, m, W, H, R } = P;
    const light = R.b(0.55);
    if (light) c = R.p(P.lean.map(k => BPAL.w[{ r: 0, g: 1, k: 2, b: 3 }[k] ?? R.i(0, 3)]));
    g.fillStyle = c[0];
    g.fillRect(0, 0, W, H);
    let x0 = 0,
      x1 = W;
    if (P.brand) {
      const b = P.brand,
        s = Math.min(H * 0.95, W * 0.2);
      for (const x of R.b(0.7) ? [0, W - s] : [0]) {
        g.fillStyle = b[2];
        g.fillRect(x, 0, s, H);
        icon(g, b[4], x + s / 2, H * 0.36, H * 0.23);
        bText(P, b[0], x + s / 2, H * 0.72, s * 0.86, H * 0.13, 'arc', b[3], {});
        bText(P, b[1], x + s / 2, H * 0.89, s * 0.8, H * 0.065, 'bal', b[3], {});
        if (!x) x0 = s;
        else x1 = x;
      }
    }
    const v = R.i(0, 3);
    if (v === 1) {
      g.fillStyle = c[4];
      g.fillRect(x0, H * 0.84, x1 - x0, H * 0.16);
      P.strip = 1;
    } else if (v === 2) {
      g.fillStyle = c[4];
      g.beginPath();
      g.moveTo(x0, H);
      g.lineTo(x0, H * 0.55);
      g.quadraticCurveTo((x0 + x1) / 2, H * 1.12, x1, H * 0.72);
      g.lineTo(x1, H);
      g.fill();
    } else if (v === 3) {
      g.fillStyle = c[4];
      g.fillRect(x0, 0, x1 - x0, H * 0.07);
      g.fillRect(x0, H * 0.93, x1 - x0, H * 0.07);
    }
    const f1 = R.p(['pop', 'arc', 'bal', 'bit', 'ant']),
      fd = R.p(['pop', 'bal', 'pop', 'kha']),
      Q = Object.assign({}, P, { W: x1 - x0 });
    g.save();
    g.translate(x0, 0);
    if (m) {
      m.save();
      m.translate(x0, 0);
    }
    const tx = (r, s, x, y, w, z, al) => {
      if (!r) {
        g.fillStyle = c[2];
        g.fillRect(x - 2, y - z / 2, 4, z);
        return;
      }
      const dv = isDev(s),
        on = P.strip && y > H * 0.8,
        col = on
          ? lumC(c[4]) > 0.5
            ? '#14110d'
            : '#ffffff'
          : v === 2 && y > H * 0.8 && Math.abs(x - Q.W / 2) > Q.W * 0.3
            ? c[1]
            : r === 1
              ? c[1]
              : r === 2
                ? c[2]
                : c[3];
      if (r === 4) {
        g.fillStyle = c[2];
        const l = bWide(Q, s, w * 0.9, z, dv ? fd : f1) / 2 + z * 1.3;
        rrect(g, x - l, y - z * 0.95, l * 2, z * 1.9, z * 0.95);
        g.fill();
        bText(Q, s, x, y, w * 0.9, z, dv ? fd : f1, c[0], {});
      } else bText(Q, s, x, y, w, z, dv ? fd : r === 1 ? f1 : 'pop', col, { al });
    };
    bLayout(Q, R.p([0, 0, 1, 1, 2, 3, 4, 5, 5, 6, 7, 9]), tx, (x, y, r) => icon(g, P.T.ic, x, y, r * 0.92));
    g.restore();
    if (m) m.restore();
    bWear(P, P.age * 0.35, 0);
    mFill(P, 0, 255, 190);
  },
  /* printed vinyl: colour runs, sun rays, pictures of the goods, telephone numbers */
  flex(P, c) {
    const { g, W, H, R } = P,
      C2 = BPAL[R.p(P.lean)][R.i(0, 1)] || c,
      v = R.i(0, 3),
      q = g.createLinearGradient(0, 0, R.b() ? W : W * 0.3, R.b() ? H : 0);
    q.addColorStop(0, shadeC(c[0], 0.12));
    q.addColorStop(0.5, c[0]);
    q.addColorStop(1, v === 1 ? C2[0] : shadeC(c[0], -0.45));
    g.fillStyle = q;
    g.fillRect(0, 0, W, H);
    if (v === 0 || v === 3) {
      const cx = W * R.r(0.3, 0.7),
        cy = H * R.r(0.2, 0.8);
      for (let i = 0; i < 22; i++) {
        g.fillStyle = `rgba(255,255,255,${i & 1 ? 0.11 : 0.0})`;
        g.beginPath();
        g.moveTo(cx, cy);
        g.lineTo(cx + Math.cos((i / 22) * TAU) * W, cy + Math.sin((i / 22) * TAU) * W);
        g.lineTo(cx + Math.cos(((i + 1) / 22) * TAU) * W, cy + Math.sin(((i + 1) / 22) * TAU) * W);
        g.fill();
      }
    } else
      for (let i = 0; i < 3; i++) {
        g.fillStyle = `rgba(255,255,255,${0.07 + i * 0.04})`;
        g.beginPath();
        g.moveTo(0, H * (0.55 + i * 0.16));
        g.bezierCurveTo(W * 0.3, H * (0.1 + i * 0.2), W * 0.6, H * (1.1 + i * 0.1), W, H * (0.35 + i * 0.2));
        g.lineTo(W, H);
        g.lineTo(0, H);
        g.fill();
      }
    const L = P.pics || [],
      np = L.length ? (R.b(0.55) ? 2 : 1) : 0,
      pw = H * 0.98;
    let x0 = 14,
      x1 = W - 14;
    const pic = (x, k) => {
      const im = L[k % L.length],
        big = R.b(0.5);
      g.save();
      if (big) {
        g.fillStyle = 'rgba(255,255,255,.92)';
        g.beginPath();
        g.arc(x + pw / 2, H * 0.46, H * 0.41, 0, TAU);
        g.fill();
      }
      g.shadowColor = 'rgba(0,0,0,.45)';
      g.shadowBlur = 10;
      g.shadowOffsetY = 5;
      if (big || L.length < 2) g.drawImage(im, x + pw * 0.1, H * 0.06, pw * 0.8, pw * 0.8);
      else
        for (let i = 0; i < Math.min(3, L.length); i++)
          g.drawImage(L[(k + i) % L.length], x + pw * (0.02 + [0, 0.42, 0.2][i]), H * [0.02, 0.06, 0.34][i], pw * 0.56, pw * 0.56);
      g.restore();
    };
    if (np) {
      pic(6, 0);
      x0 = pw + 12;
    } else {
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(pw * 0.47, H * 0.47, H * 0.38, 0, TAU);
      g.fill();
      icon(g, P.T.ic, pw * 0.47, H * 0.47, H * 0.3);
      x0 = pw * 0.93;
    }
    if (np > 1) {
      pic(W - pw - 6, 1);
      x1 = W - pw - 12;
    }
    const X = (x0 + x1) / 2,
      w = x1 - x0,
      q0 = P.q,
      strip = R.b(0.72),
      f1 = R.p(['ant', 'arc', 'pop', 'bal', 'yat']),
      fd = R.p(['bal', 'pop', 'yat', 'kha']),
      o1 = lumC(c[1]) > 0.5 ? shadeC(c[0], -0.75) : '#ffffff',
      t = (s, y, z, col, o) => bText(P, s, X, H * y, w, H * z, isDev(s) ? fd : f1, col, o),
      G = { out: o1, ow: 0.15, g2: R.b(0.6) ? c[2] : null, ex: H * 0.012, exc: 'rgba(0,0,0,.45)', out2: R.b(0.35) ? c[2] : null };
    if (strip) {
      g.fillStyle = c[4];
      g.fillRect(0, H * 0.84, W, H * 0.16);
      bText(
        P,
        (R.b(0.6) ? P.T.d[0] : P.T.s[0]) + '   ·   ' + (R.b() ? 'Tel. ' : '') + q0.tel,
        W / 2,
        H * 0.92,
        W * 0.94,
        H * 0.085,
        'pop',
        lumC(c[4]) > 0.5 ? '#14110d' : '#ffffff',
        {},
      );
    }
    const e = strip ? 0.9 : 1;
    if (R.b(0.55)) {
      t(q0.dv, 0.3 * e, 0.25, c[1], G);
      t(q0.en, 0.66 * e, 0.145, c[2], { out: o1, ow: 0.1 });
    } else if (R.b(0.6)) {
      t(q0.a[0], 0.3 * e, 0.28, c[1], G);
      t(q0.dv, 0.67 * e, 0.145, '#ffffff', { out: o1, ow: 0.1 });
    } else {
      t(q0.a[1], 0.27 * e, 0.22, c[1], G);
      t(q0.b[1], 0.57 * e, 0.13, '#ffffff', { out: o1, ow: 0.1 });
      t(q0.en, 0.8 * e, 0.075, c[3], {});
    }
    if (R.b(0.3)) {
      /* a star that shouts */ const x = R.b() ? x0 + 34 : x1 - 34,
        y = H * 0.7,
        r = H * 0.17;
      g.save();
      g.translate(x, y);
      g.rotate(-0.2);
      g.fillStyle = '#e8281c';
      g.beginPath();
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * TAU,
          d = i & 1 ? r * 0.78 : r;
        g.lineTo(Math.cos(a) * d, Math.sin(a) * d);
      }
      g.fill();
      g.restore();
      bText(P, R.p(['SALE', 'NEW', '50%', 'सेल']), x, y, r * 1.35, H * 0.085, 'bal', '#ffffff', { rot: -0.2 });
    }
    bWear(P, P.age * 0.5, 0);
    mFill(P, 0, 0, 120);
  },
  /* carved teak, letters picked out in gold or cream */
  wood(P, c) {
    const { g, m, W, H, R } = P,
      b = R.p([
        [62, 32, 16],
        [84, 46, 22],
        [44, 24, 14],
        [96, 58, 30],
      ]),
      gold = R.p(['#e8bc58', '#f2e2ba', '#d9a53a', '#f6efe0']);
    g.fillStyle = `rgb(${b})`;
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 130; i++) {
      const y = R() * H,
        k = R.r(0.6, 1.35);
      g.strokeStyle = `rgba(${b.map(v => (v * k) | 0)},.42)`;
      g.lineWidth = R.r(0.7, 3.4);
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(W * 0.3, y + R.r(-9, 9), W * 0.6, y + R.r(-9, 9), W, y + R.r(-5, 5));
      g.stroke();
    }
    mFill(P, 0, 0, 90);
    const ln = (x, y, w, h) => {
      g.strokeStyle = 'rgba(16,8,4,.75)';
      g.lineWidth = 5;
      g.strokeRect(x, y, w, h);
      g.strokeStyle = 'rgba(255,220,160,.22)';
      g.lineWidth = 1.5;
      g.strokeRect(x + 3, y + 3, w, h);
      if (m) {
        m.strokeStyle = 'rgb(255,0,90)';
        m.lineWidth = 5;
        m.strokeRect(x, y, w, h);
      }
    };
    ln(14, 14, W - 28, H - 28);
    if (R.b()) ln(26, 26, W - 52, H - 52);
    const f1 = R.p(['bit', 'lor', 'yat']),
      tx = (r, s, x, y, w, z, al) => {
        if (!r) return;
        bText(P, s, x, y, w, z, isDev(s) ? 'yat' : r === 1 ? f1 : r === 3 ? 'bit' : 'lor', r === 1 ? gold : shadeC(gold, -0.12), {
          al,
          ex: 2.5,
          exc: 'rgba(8,4,2,.8)',
          mk: 'rgb(255,0,150)',
        });
      };
    bLayout(
      P,
      R.p([0, 1, 1, 3, 6, 5]),
      tx,
      (x, y, r) => {
        icon(g, P.T.ic, x, y, r * 0.82, gold);
        if (m) icon(m, P.T.ic, x, y, r * 0.82, 'rgb(255,0,150)', 0, 'rgb(255,0,150)');
      },
      46,
      0.84,
    );
    bWear(P, P.age * 0.5, 0);
  },
  /* glass tubes on a black sheet. The painted glow is what the tube throws on the panel */
  neon(P) {
    const { g, m, W, H, R } = P;
    g.fillStyle = R.p(['#0c0b10', '#10131c', '#160a10', '#0b1512']);
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 18; i++) {
      g.fillStyle = 'rgba(255,255,255,.018)';
      g.fillRect(R() * W, 0, R.r(2, 30), H);
    }
    mFill(P, 0, 0, 130);
    const [n1, n2, n3] = R.p([
        ['#ff3b6a', '#4ad8ff', '#ffd23c'],
        ['#ff7a2a', '#ffe04a', '#4ad8ff'],
        ['#3affb0', '#ff5ab4', '#ffffff'],
        ['#ffc23c', '#ff3b3b', '#6af0ff'],
        ['#5aa8ff', '#ff7ad0', '#fff0a0'],
      ]),
      z0 = H / 256;
    const tube = (fn, col, lw) => {
        g.save();
        g.shadowColor = col;
        g.shadowBlur = 26 * z0;
        g.strokeStyle = col;
        g.lineWidth = lw * 1.5;
        g.globalAlpha = 0.55;
        fn(g);
        g.globalAlpha = 1;
        g.shadowBlur = 9 * z0;
        g.lineWidth = lw;
        fn(g);
        g.shadowBlur = 0;
        g.strokeStyle = '#ffffff';
        g.globalAlpha = 0.55;
        g.lineWidth = lw * 0.34;
        fn(g);
        g.restore();
        if (m) {
          m.save();
          m.strokeStyle = 'rgb(255,255,255)';
          m.lineWidth = lw * 1.1;
          fn(m);
          m.restore();
        }
      },
      txt = (s, x, y, w, size, f, col, lw) => {
        const c = capOf(g, f, isDev(s));
        let px = size / c;
        g.font = bFont(f, px);
        const l = g.measureText(s).width;
        if (l > w) {
          px *= w / l;
          size *= w / l;
        }
        tube(
          G => {
            G.font = bFont(f, px);
            G.textAlign = 'center';
            G.textBaseline = 'alphabetic';
            G.lineJoin = 'round';
            G.strokeText(s, x, y + size / 2);
          },
          col,
          lw,
        );
      };
    const q = P.q,
      L = R.i(0, 2),
      r = H * 0.3,
      X = L === 1 ? W / 2 + r : W / 2,
      w = W - 90 - (L === 1 ? r * 2.2 : 0);
    if (R.b(0.6))
      tube(
        G => {
          rrect(G, 18, 18, W - 36, H - 36, 26);
          G.stroke();
        },
        n2,
        5,
      );
    if (L === 1) {
      icon(g, P.T.ic, 40 + r, H / 2, r, n3, 5);
      if (m) icon(m, P.T.ic, 40 + r, H / 2, r, 'rgb(255,255,255)', 5.5);
    }
    const dv = R.b(0.4),
      a = dv ? q.dv : q.a[0],
      b = dv ? q.en : q.b[0];
    txt(a, X, H * 0.41, w, H * 0.3, dv ? 'yat' : R.p(['lor', 'yat', 'bal']), n1, 5.5);
    txt(b, X, H * 0.775, w * 0.86, H * 0.15, isDev(b) ? 'bal' : 'kha', n3, 2.7);
  },
  /* porcelain enamel plate, fired glossy, chipped at the screws */
  enam(P, c) {
    const { g, m, W, H, R } = P;
    c = R.p([
      ['#f4f2ea', '#12408a', '#b3221a'],
      ['#12408a', '#ffffff', '#f4d23a'],
      ['#f2c21a', '#14110d', '#b3221a'],
      ['#f4f2ea', '#14110d', '#0f6b3e'],
      ['#0f5b3a', '#ffffff', '#f4d23a'],
      ['#a81c14', '#ffffff', '#ffffff'],
    ]);
    g.fillStyle = '#3a3430';
    g.fillRect(0, 0, W, H);
    g.fillStyle = c[0];
    rrect(g, 4, 4, W - 8, H - 8, 26);
    g.fill();
    g.strokeStyle = c[1];
    g.lineWidth = 7;
    rrect(g, 18, 18, W - 36, H - 36, 18);
    g.stroke();
    if (R.b()) {
      g.lineWidth = 2;
      rrect(g, 28, 28, W - 56, H - 56, 12);
      g.stroke();
    }
    mFill(P, 0, 0, 235);
    const f = R.p(['bit', 'arc', 'kha', 'bit']),
      tx = (r, s, x, y, w, z, al) => {
        if (r)
          bText(P, s, x, y, w, z, isDev(s) ? R.p(['yat', 'kha']) : r === 1 ? f : 'bit', r === 1 ? c[1] : r === 2 ? c[2] : c[1], { al });
      };
    bLayout(P, R.p([0, 1, 1, 3, 4, 2]), tx, (x, y, r) => icon(g, P.T.ic, x, y, r * 0.8), 46, 0.84);
    for (const [x, y] of [
      [30, 30],
      [W - 30, 30],
      [W - 30, H - 30],
      [30, H - 30],
    ].concat(Array.from({ length: (2 + P.age * 7) | 0 }, () => [R() * W, R.b(0.6) ? (R.b() ? 8 : H - 8) : R() * H]))) {
      const r = R.r(3, 7 + 11 * P.age);
      g.fillStyle = 'rgba(120,62,26,.55)';
      blot(g, R, x, y, r * 1.5);
      g.fillStyle = '#2a1a14';
      blot(g, R, x, y, r);
      if (m) {
        m.fillStyle = 'rgb(0,0,10)';
        blot(m, R, x, y, r);
      }
    }
    bWear(P, P.age * 0.3, 0);
  },
  /* cast brass letters on polished stone */
  bras(P) {
    const { g, m, W, H, R } = P,
      s = R.p([
        [26, 27, 30, 90],
        [58, 26, 22, 60],
        [210, 200, 180, -70],
        [70, 74, 78, 50],
        [24, 52, 44, 60],
        [226, 222, 214, -60],
      ]),
      lt = s[0] > 150;
    g.fillStyle = `rgb(${s[0]},${s[1]},${s[2]})`;
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 420; i++) {
      const k = R.r(-26, 34);
      g.fillStyle = `rgba(${(s[0] + k) | 0},${(s[1] + k) | 0},${(s[2] + k) | 0},.55)`;
      const r = R.r(1, lt ? 9 : 4);
      g.fillRect(R() * W, R() * H, r, r);
    }
    if (lt || R.b(0.3))
      for (let i = 0; i < 7; i++) {
        let x = R() * W,
          y = R() * H;
        g.strokeStyle = lt ? 'rgba(110,100,90,.30)' : 'rgba(230,225,215,.16)';
        g.lineWidth = R.r(1, 4);
        g.beginPath();
        g.moveTo(x, y);
        for (let k = 0; k < 7; k++) {
          x += R.r(-20, 90);
          y += R.r(-34, 34);
          g.lineTo(x, y);
        }
        g.stroke();
      }
    g.fillStyle = 'rgba(0,0,0,.4)';
    for (let x = W / 3; x < W - 10; x += W / 3) g.fillRect(x, 0, 2, H);
    mFill(P, 0, 0, 215);
    const steel = R.b(0.25),
      a = steel ? '#d6dadd' : '#e2b352',
      b = steel ? '#8d9398' : '#9a6a20',
      f = R.p(['bit', 'lor', 'bit', 'arc']),
      tx = (r, t, x, y, w, z, al) => {
        if (r) bText(P, t, x, y, w, z, isDev(t) ? 'yat' : r === 1 ? f : 'bit', a, { al, g2: b, mk: 'rgb(255,0,205)' });
      };
    bLayout(
      P,
      R.p([0, 1, 1, 3, 9, 5]),
      tx,
      (x, y, r) => {
        icon(g, P.T.ic, x, y, r * 0.78, a);
        if (m) icon(m, P.T.ic, x, y, r * 0.78, 'rgb(255,0,205)', 0, 'rgb(255,0,205)');
      },
      40,
    );
    bWear(P, P.age * 0.25, 0);
  },
  /* a strip of cloth, lettered with a flat brush, tied up by its corners */
  clot(P, c) {
    const { g, W, H, R } = P;
    c = R.p([
      ['#f2ead6', '#b3221a', '#12408a'],
      ['#f4cf3a', '#a3180f', '#14110d'],
      ['#c8281c', '#ffffff', '#ffe04a'],
      ['#f6f1e4', '#0f5b3a', '#b3221a'],
      ['#e8782a', '#ffffff', '#3a0f0a'],
      ['#1f5fa8', '#ffffff', '#ffe04a'],
    ]);
    g.fillStyle = c[0];
    g.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 3) {
      g.fillStyle = `rgba(0,0,0,${R.r(0.0, 0.035)})`;
      g.fillRect(0, y, W, 1.5);
    }
    for (let i = 0; i < 9; i++) {
      const x = R() * W,
        w = R.r(20, 90),
        q = g.createLinearGradient(x, 0, x + w, 0);
      q.addColorStop(0, 'rgba(0,0,0,0)');
      q.addColorStop(0.5, `rgba(0,0,0,${R.r(0.05, 0.14)})`);
      q.addColorStop(1, 'rgba(255,255,255,.06)');
      g.fillStyle = q;
      g.fillRect(x, 0, w, H);
    }
    g.strokeStyle = 'rgba(0,0,0,.28)';
    g.lineWidth = 2;
    g.strokeRect(9, 9, W - 18, H - 18);
    const q = P.q,
      sale = R.b(0.4),
      X = W / 2,
      w = W - 70,
      f = R.p(['com', 'yat', 'bal']);
    if (sale) {
      bText(P, R.p(['सेल  सेल  सेल', 'SALE  SALE  SALE', 'मान्सून सेल', 'दिवाळी सेल', 'क्लिअरन्स सेल']), X, H * 0.33, w, H * 0.3, 'yat', c[1], {});
      bText(P, q.a[1] + '  ·  ' + R.p(['५०% सूट', '1 वर 1 मोफत', 'एकच भाव ₹१००', 'आजच या']), X, H * 0.74, w, H * 0.16, 'yat', c[2], {});
    } else {
      bText(P, q.dv, X, H * 0.33, w, H * 0.28, 'yat', c[1], {});
      bText(P, R.p([P.T.d[0], 'येथे ' + P.T.d[0] + ' मिळेल', q.en]), X, H * 0.75, w, H * 0.13, R.b() ? 'yat' : 'com', c[2], {});
    }
    for (let i = 0; i < 5; i++) {
      g.fillStyle = 'rgba(70,50,30,.10)';
      blot(g, R, R() * W, R() * H, R.r(20, 70));
    }
    bWear(P, P.age * 0.5, 0);
    mFill(P, 0, 0, 0);
  },
  /* gold leaf laid behind black or bottle-green glass */
  glas(P) {
    const { g, m, W, H, R } = P;
    g.fillStyle = R.p(['#0d1110', '#0b2a20', '#2a0d10', '#101a30', '#17120d']);
    g.fillRect(0, 0, W, H);
    mFill(P, 0, 0, 252);
    const G1 = '#e9c364',
      G2 = '#a8752a',
      gold = 'rgb(0,0,140)',
      ln = (a, w) => {
        g.strokeStyle = G1;
        g.lineWidth = w;
        g.strokeRect(a, a, W - a * 2, H - a * 2);
        if (m) {
          m.strokeStyle = gold;
          m.lineWidth = w;
          m.strokeRect(a, a, W - a * 2, H - a * 2);
        }
      };
    ln(14, 5);
    ln(23, 1.6);
    const both = fn => {
      fn(g, G1);
      if (m) fn(m, gold);
    };
    for (const [sx, sy] of [
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ])
      both((G, col) => {
        G.save();
        G.translate(sx > 0 ? 30 : W - 30, sy > 0 ? 30 : H - 30);
        G.scale(sx, sy);
        G.strokeStyle = col;
        G.lineWidth = 3;
        G.beginPath();
        G.moveTo(0, 46);
        G.bezierCurveTo(4, 8, 26, 6, 20, 24);
        G.bezierCurveTo(14, 34, 4, 22, 14, 14);
        G.moveTo(46, 0);
        G.bezierCurveTo(8, 4, 6, 26, 24, 20);
        G.stroke();
        G.restore();
      });
    const f = R.p(['bit', 'lor', 'yat', 'lor']),
      sh = R.p(['#b3221a', '#1f5fa8', '#0c0a08', '#2f7d58']),
      tx = (r, s, x, y, w, z, al) => {
        if (r)
          bText(P, s, x, y, w, z, isDev(s) ? 'yat' : r === 1 ? f : 'bit', G1, { al, g2: G2, ex: r === 1 ? z * 0.1 : 0, exc: sh, mk: gold });
      };
    bLayout(P, R.p([0, 1, 1, 3, 6, 8]), tx, (x, y, r) => icon(g, P.T.ic, x, y, r * 0.8, G1, 0, '#6a4a18'), 58, 0.82);
    if (R.b(P.age * 0.5)) {
      g.strokeStyle = 'rgba(210,225,225,.35)';
      let x = R() * W,
        y = 0;
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(x, y);
      while (y < H) {
        x += R.r(-30, 34);
        y += R.r(12, 40);
        g.lineTo(x, y);
      }
      g.stroke();
    }
  },
  /* the new kind: a clean panel and separate letters standing off it */
  cut(P, c) {
    const { g, m, W, H, R } = P,
      bg = R.p(['#ece9e2', '#23252a', '#3c4148', '#f6f4ee', '#7a2018', '#14484a', '#5a4632', '#c9ccce', '#18284a']),
      dk = lumC(bg) < 0.45;
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    if (bg === '#5a4632')
      for (let i = 0; i < 70; i++) {
        g.fillStyle = `rgba(${R.b() ? '20,12,6' : '150,116,80'},.12)`;
        g.fillRect(0, R() * H, W, R.r(1, 5));
      }
    g.fillStyle = 'rgba(0,0,0,.18)';
    for (let i = 1; i < 4; i++) g.fillRect((W * i) / 4, 0, 2, H);
    mFill(P, 0, 0, 120);
    const a = dk
        ? R.p(['#ffffff', '#ffd23c', '#ff5a3a', '#f0f2f4', '#7ae0d0'])
        : R.p(['#c8281c', '#14110d', '#12408a', '#0f6b3e', '#d0661a', '#7a1236']),
      b = dk ? '#ffffff' : '#2c2a28',
      f = R.p(['pop', 'arc', 'pop', 'ant', 'lor']),
      glow = R.b(0.7) ? 210 : 0,
      mk = `rgb(255,${glow},150)`;
    const tx = (r, s, x, y, w, z, al) => {
      if (r)
        bText(P, s, x, y, w, z, isDev(s) ? 'pop' : r === 1 ? f : 'pop', r === 1 ? a : b, { al, tr: r === 3 && !isDev(s) ? 0.06 : 0, mk });
    };
    bLayout(
      P,
      R.p([0, 1, 1, 3, 9, 9, 5, 4]),
      tx,
      (x, y, r) => {
        icon(g, P.T.ic, x, y, r * 0.72, a);
        if (m) icon(m, P.T.ic, x, y, r * 0.72, mk, 0, mk);
      },
      44,
    );
    bWear(P, P.age * 0.25, 0);
  },
  /* chalk on a blackboard: what there is, and what it costs */
  blac(P) {
    const { g, W, H, R } = P;
    g.fillStyle = R.p(['#1c2320', '#1a1c1b', '#22302a']);
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 24; i++) {
      g.save();
      g.translate(R() * W, R() * H);
      g.rotate(R.r(-0.4, 0.4));
      g.fillStyle = `rgba(230,232,224,${R.r(0.012, 0.045)})`;
      g.fillRect(-120, -16, 240, R.r(12, 40));
      g.restore();
    }
    const L = MENUS[P.T.k] || [],
      ch = ['#f4f2e8', '#ffe27a', '#ff9ab0', '#9ae0c8'],
      n = Math.min(L.length, W / H > 2.4 ? 6 : 5),
      cols = W / H > 2.4 ? 2 : 1,
      rows = Math.ceil(n / cols),
      top = H * 0.3,
      rh = (H * 0.92 - top) / rows,
      cw = W / cols;
    bText(P, P.q.dv, W / 2, H * 0.15, W * 0.86, H * 0.125, 'yat', ch[1], {});
    g.strokeStyle = 'rgba(244,242,232,.7)';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(W * 0.08, H * 0.27);
    g.lineTo(W * 0.92, H * 0.265);
    g.stroke();
    for (let i = 0; i < n; i++) {
      const x = ((i / rows) | 0) * cw,
        y = top + ((i % rows) + 0.5) * rh,
        c = ch[R.b(0.75) ? 0 : R.i(1, 3)];
      bText(P, L[i][0], x + cw * 0.08, y, cw * 0.6, Math.min(H * 0.1, rh * 0.52), 'yat', c, { al: 'left' });
      bText(P, '₹' + L[i][1], x + cw * 0.92, y, cw * 0.22, Math.min(H * 0.1, rh * 0.5), 'com', c, { al: 'right' });
    }
    mFill(P, 0, 0, 0);
  },
  /* the text a moving LED line shows, folded into four rows (03d unrolls it) */
  led(P) {
    const { g, m, W, H, R } = P,
      q = P.q;
    g.fillStyle = '#000';
    g.fillRect(0, 0, W, H);
    const col = ['#ff3a1c', '#3aff5a', '#ffb21c', '#ff3a1c'],
      S = [q.dv, P.T.d[0], q.en, R.p(['सुस्वागतम्', 'सेल चालू आहे', 'WELCOME', 'उघडे आहे', P.T.d[P.T.d.length - 1]])],
      h = H / 4;
    g.textAlign = 'left';
    g.textBaseline = 'alphabetic';
    let x = 0;
    const f = 'bal',
      px = ((h * 0.6) / capOf(g, f, true)) * 0.82;
    g.font = bFont(f, px);
    S.forEach((s, i) => {
      g.fillStyle = col[i];
      const l = g.measureText(s).width;
      for (let r = 0; r < 4; r++) {
        const X = x - r * W;
        if (X < W && X + l > 0) {
          g.save();
          g.beginPath();
          g.rect(0, r * h, W, h);
          g.clip();
          g.fillText(s, X, r * h + h * 0.74);
          g.restore();
        }
      }
      x += l + W * 0.1;
    });
    P.len = Math.min(4, x / W);
    mFill(P, 0, 255, 60);
  },
};
/* the mask's ground: g = lit from behind, b = gloss */
function mFill(P, r, gl, b) {
  const m = P.m;
  if (!m) return;
  m.fillStyle = `rgb(${r | 0},${gl | 0},${Math.max(0, b) | 0})`;
  m.fillRect(0, 0, P.W, P.H);
}
/* chalk menus, at the prices the shops really ask */
const MENUS = {
  tea: [
    ['कटिंग चहा', 10],
    ['मसाला चहा', 20],
    ['बन मस्का', 35],
    ['ऑम्लेट पाव', 45],
    ['खारी', 15],
    ['क्रीम रोल', 20],
  ],
  vada: [
    ['वडापाव', 20],
    ['समोसा पाव', 25],
    ['मिसळ पाव', 60],
    ['कांदा भजी', 30],
    ['पावभाजी', 90],
    ['चहा', 10],
  ],
  veg: [
    ['राईस प्लेट', 120],
    ['इडली सांबार', 50],
    ['मसाला डोसा', 80],
    ['मेदू वडा', 55],
    ['पुरी भाजी', 70],
    ['फिल्टर कॉफी', 30],
  ],
  malvani: [
    ['सुरमई थाळी', 260],
    ['कोळंबी भात', 220],
    ['बांगडा फ्राय', 150],
    ['सोलकढी', 40],
    ['शाकाहारी थाळी', 110],
  ],
  juice: [
    ['मोसंबी', 50],
    ['उसाचा रस', 25],
    ['कलिंगड', 40],
    ['फालुदा', 90],
    ['आमरस', 70],
    ['कोकम', 30],
  ],
  fruit: [
    ['हापूस डझन', 900],
    ['केळी डझन', 60],
    ['सफरचंद किलो', 220],
    ['संत्री किलो', 120],
    ['कांदा किलो', 35],
    ['बटाटा किलो', 30],
  ],
  irani: [
    ['इराणी चहा', 25],
    ['ब्रून मस्का', 40],
    ['खिमा पाव', 120],
    ['अकुरी', 90],
    ['मावा केक', 35],
  ],
  coffee: [
    ['फिल्टर कॉफी', 30],
    ['ब्लॅक कॉफी', 35],
    ['कोल्ड कॉफी', 80],
    ['कटलेट', 60],
    ['ऑम्लेट', 45],
  ],
};
/* paint one board. g: canvas for the paint, m: for the mask or null; q: from shopName; st: make; as: width over height; sd: its own chance */
function paintBoard(g, m, st, q, as, sd, o = {}) {
  const T = TRADES[q.t],
    R = RNG(sd * 7 + 13),
    H = 256,
    W = H * as,
    cw = g.canvas.width,
    chh = g.canvas.height,
    fit = (G, w, h) => {
      G.setTransform(w / W, 0, 0, h / H, 0, 0);
      G.globalAlpha = 1;
      G.globalCompositeOperation = 'source-over';
      G.shadowBlur = 0;
    };
  if (o.rect) {
    const [x, y, w, h] = o.rect;
    g.setTransform(w / W, 0, 0, h / H, x, y);
    g.globalAlpha = 1;
  } else fit(g, cw, chh);
  if (m) {
    fit(m, m.canvas.width, m.canvas.height);
    m.fillStyle = '#000';
    m.fillRect(0, 0, W, H);
  }
  const lean = [...T.c],
    P = {
      g,
      m,
      W,
      H,
      R,
      q,
      T,
      lean,
      age: o.age ?? Math.pow(R(), 1.6),
      pics: o.pics,
      brand: R.b(0.34) && as > 2.6 ? BBRAND[R.i(0, BBRAND.length - 1)] : null,
      sub: R.b(0.62) ? (R.b(0.6) ? q.d : q.s) : q.xd || '',
    };
  if (o.rect) {
    g.save();
    g.beginPath();
    g.rect(0, 0, W, H);
    g.clip();
  }
  const pal = BPAL[R.b(0.72) ? R.p(lean) : R.p('rygbonmkw')];
  PAINT[st](P, R.p(pal));
  if (o.rect) g.restore();
  return P;
}
