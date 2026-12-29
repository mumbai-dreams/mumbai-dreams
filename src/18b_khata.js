/* ============================================================
   18b  THE KHATA (account book): money and things change hands in one step or not at all. Every deal gets a number,
        nothing that may be paid only once is ever paid twice, and the player can read the book on the phone.
        Also the driver's standing in the union: respect earned by honest work, and what it opens
   ============================================================ */
const KHATA = { v: 1, n: 0, log: [], once: {}, busy: false, last: null, why: '', keep: [], hint: null, fares: null, mission: null };
/* one line in the book; the same thing again soon after joins the line above it */
function bookLine(w, d) {
  const K = KHATA,
    l = K.log[0];
  K.n++;
  if (l && l.w === w && Math.sign(l.p) === Math.sign(d) && K.n - l.n < 3 && l.c < 60) {
    l.p += d;
    l.c++;
    l.b = PL.money;
    l.t = hhmm(clockH());
    l.n = K.n;
    return;
  }
  K.log.unshift({ n: K.n, t: hhmm(clockH()), w, p: d, c: 1, b: PL.money });
  if (K.log.length > 60) K.log.pop();
}
/* what: words for the book. p: price, below nothing when he is the one paid. give(): hands the goods over; false = no deal.
   once: a key that is good for a single payment, for ever. Returns { ok, r } or { ok: false, why } */
function deal(what, p, give, once) {
  const K = KHATA,
    no = why => {
      K.why = why;
      return { ok: false, why };
    };
  p = Math.round(+p || 0);
  if (K.busy) return no('busy');
  if (!Number.isFinite(p)) return no('price');
  if (once && K.once[once]) return no('once');
  if (p > 0 && PL.money < p) return no('money');
  K.busy = true;
  settleBook();
  const m0 = PL.money,
    was = K.keep.map(k => k.get());
  let r;
  try {
    r = give ? give() : undefined;
  } catch (e) {
    K.keep.forEach((k, i) => k.set(was[i]));
    PL.money = m0;
    K.busy = false;
    console.error('deal "' + what + '" undone: ' + ((e && e.stack) || e));
    return no('error');
  }
  K.busy = false;
  if (r === false) {
    K.last = PL.money;
    return no('no');
  }
  PL.money = Math.max(0, Math.round(PL.money - p));
  if (once) K.once[once] = 1;
  if (p) bookLine(what, -p);
  K.last = PL.money;
  saveSoon();
  return { ok: true, r };
}
/* wages, prizes and tips */
function earn(what, amount, once) {
  const q = deal(what, -Math.max(0, amount), null, once);
  if (q.ok && amount > 0) SND.jingle('money');
  return q.ok;
}
/* money that moved without a deal (meter, missions, hospital) is written down too, and the purse can never go below nothing */
function settleBook() {
  const K = KHATA;
  if (!Number.isFinite(PL.money)) PL.money = K.last || 0;
  if (PL.money < 0) PL.money = 0;
  if (K.last === null) {
    K.last = PL.money;
    K.fares = GAME.stats.fares;
    K.mission = GAME.mission;
    return;
  }
  const d = Math.round(PL.money - K.last);
  if (!d) return;
  const f = GAME.stats.fares > K.fares,
    m = GAME.mission > K.mission,
    own = TURF.filter(t => t.own).length;
  K.fares = GAME.stats.fares;
  K.mission = GAME.mission;
  bookLine(
    K.hint ||
      (d > 0
        ? f
          ? 'Taxi fare'
          : m
            ? 'Work for the union'
            : own && d === own * 40
              ? 'Union dues'
              : d > 850
                ? 'Winnings'
                : 'Earned'
        : d === -10
          ? 'Cutting chai'
          : PL.dead || PL.hp < 5
            ? 'Hospital'
            : d < -99
              ? 'Fine or hospital'
              : 'Spent'),
    d,
  );
  K.hint = null;
  K.last = PL.money;
  if (f) respect(1);
  if (m) respect(6);
}
HOOK.sim.push(() => settleBook());
HOOK.save.khata = {
  get: () => ({ v: KHATA.v, n: KHATA.n, log: KHATA.log.slice(0, 40), once: KHATA.once, r: CAREER.p, jobs: CAREER.jobs }),
  set: s => {
    const K = KHATA;
    s = s || {};
    K.n = s.n || 0;
    K.log = s.log || [];
    K.once = s.once || {};
    K.last = PL.money;
    K.fares = GAME.stats.fares;
    K.mission = GAME.mission;
    CAREER.p = s.r || 0;
    CAREER.jobs = s.jobs || {};
  },
};
/* ---------- standing in the union ---------- */
const CAREER = { p: 0, jobs: {} };
const RANKS = [
  { p: 0, n: 'New at the stand', d: 'नवा गडी', u: 'Two-wheelers and rickshaws for sale at Rathod Motors' },
  { p: 10, n: 'Known face', d: 'ओळखीचा चेहरा', u: 'A bigger bag: 45 things. Second-hand hatchbacks and tempos at Rathod Motors' },
  { p: 28, n: 'Regular', d: 'नेहमीचा', u: 'Rustom takes ten per cent off everything' },
  { p: 60, n: 'Trusted driver', d: 'भरवशाचा', u: 'Room for eight vehicles. Sedans and jeeps for sale' },
  { p: 110, n: 'Ustad', d: 'उस्ताद', u: 'All side jobs pay fifteen per cent more' },
  { p: 180, n: 'Legend of the meter', d: 'मीटरचा राजा', u: 'A whole bus for sale, and gold paint' },
];
const rankI = () => {
  let i = 0;
  while (i < RANKS.length - 1 && CAREER.p >= RANKS[i + 1].p) i++;
  return i;
};
function respect(n) {
  const a = rankI();
  CAREER.p += n;
  const b = rankI();
  if (b > a && GAME.on) {
    const r = RANKS[b];
    UI.banner(r.d, r.n);
    UI.toast(r.u);
    SND.jingle('win');
    sendMail && sendMail('Sunanda Tai', 'Arjun, the stand voted: from today you are “' + r.n + '”. ' + r.u + '.');
  }
}
