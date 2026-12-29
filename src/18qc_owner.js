/* ============================================================
   18qc  OWNING A SHOP. Ten small businesses in ten quarters can be bought over their own counter: fill the shelves, set the prices, hire a hand, repair and
         paint, take the money out of the drawer, read the ledger, sell again. Every morning the day before is added up: what was sold, what it cost,
         and what the crew of that quarter wants for letting everybody work in peace
   ============================================================ */
/* trade, where to look for it (x, z), price, what it takes on an ordinary day */
const BIZT = [
  ['tea', 420, -1000, 12000, 900],
  ['paan', 690, 270, 9000, 650],
  ['vada', 1010, -520, 18000, 1350],
  ['juice', -900, -2150, 26000, 1700],
  ['stationery', 880, 120, 30000, 1750],
  ['kirana', -200, -1850, 38000, 2400],
  ['garments', 560, 1700, 55000, 3300],
  ['medical', 560, -1650, 64000, 3700],
  ['sweets', 1010, -1330, 72000, 4200],
  ['irani', 0, -860, 95000, 5200],
];
const BIZ = {
  L: null,
  own: {},
  PF: [
    ['Cheap', 0.9, 1.24],
    ['Fair', 1, 1],
    ['Dear', 1.15, 0.7],
  ],
};
/* which bays these are follows from the plan of the city, so it is the same shop every time */
function bizList() {
  if (BIZ.L) return BIZ.L;
  if (!PLAN.n) return [];
  const L = (BIZ.L = []);
  for (const [k, x, z, p, d] of BIZT) {
    const t = TRI[k],
      C = [];
    for (let i = 0; i < PLAN.n; i++)
      if (PLAN.t[i] === t && !(PLAN.fl[i] & (PSHUT | PJOIN))) {
        const e = (PLAN.x[i] - x) ** 2 + (PLAN.z[i] - z) ** 2;
        if (e < 1.2e6) C.push([e, i]);
      }
    C.sort((a, b) => a[0] - b[0]);
    const c = C.slice(0, 60).find(q => roomDepth(q[1]) > 2.9 && roomDoor(q[1]));
    /* one that can be walked into */ if (c) L.push({ id: c[1], k, p, d, x: PLAN.x[c[1]], z: PLAN.z[c[1]] });
  }
  return L;
}
HOOK.load.push(async () => {
  bizList();
}); /* once, while loading: a look at fifty thousand bays */
const bizAt = id => bizList().find(b => b.id === id) || null,
  bizOwn = id => BIZ.own[id] || null,
  bizCap = (b, o) => Math.round(b.d * 3 * (1 + 0.25 * o.lv)),
  bizName = b => bayName(bayOf(b.id)).en,
  bizTurf = b => {
    const t = turfAt(b.x, b.z);
    return t && !t.own ? t : null;
  };
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
/* one day of trade */
function bizDay(b, o) {
  const [, , pull] = BIZ.PF[o.pf],
    t = bizTurf(b),
    want = b.d * (0.75 + rng() * 0.5) * (1 - 0.3 * WX.rain) * pull * (0.6 + o.rep / 125) * (1 + 0.18 * o.lv) * (1 + 0.15 * o.hands),
    sold = Math.round(Math.min(Math.max(want, o.live), o.st + o.live)),
    rest = Math.max(0, sold - o.live),
    run = Math.round(b.d * 0.1 + 110 + 90 * o.hands),
    haf = t && o.pay ? Math.round(b.d * 0.08) : 0;
  o.st = Math.max(0, o.st - rest);
  o.cash += rest - run - haf;
  o.live = 0;
  o.rep = clamp(o.rep + (o.st > bizCap(b, o) * 0.25 ? 2 : -4) + (o.pf === 0 ? 1 : o.pf === 2 ? -1 : 0), 5, 100);
  let note = '';
  if (t && !o.pay && rng() < 0.28) {
    o.st = Math.round(o.st * 0.85);
    o.rep = Math.max(5, o.rep - 8);
    note = t.crew + ' broke the glass and emptied a shelf. They say it was the wind.';
  } else if (o.st < b.d * 0.4) note = 'The shelves are nearly empty.';
  if (o.cash < 0) {
    const d = Math.min(PL.money, -o.cash);
    if (d > 0) {
      deal(bizName(b) + ': bills', d, () => {
        o.cash += d;
      });
      note = 'The drawer was empty, so the bills came out of your pocket.';
    }
    if (o.cash < 0) o.rep = Math.max(5, o.rep - 6);
  }
  o.log.unshift([SHOPMEM.day, sold, run, haf]);
  if (o.log.length > 7) o.log.pop();
  return [sold, run + haf, note];
}
function bizMorning() {
  const L = bizList().filter(b => bizOwn(b.id));
  if (!L.length) return;
  let s = 0,
    c = 0,
    n = [];
  for (const b of L) {
    const [a, d, t] = bizDay(b, BIZ.own[b.id]);
    s += a;
    c += d;
    if (t) n.push(bizName(b) + ': ' + t);
  }
  if (typeof sendMail === 'function')
    sendMail(
      'The munim',
      (L.length > 1 ? 'Your ' + L.length + ' shops' : bizName(L[0])) +
        ' yesterday: sold ' +
        inr(s) +
        ', spent ' +
        inr(c) +
        ', in the drawers ' +
        inr(L.reduce((a, b) => a + BIZ.own[b.id].cash, 0)) +
        '. ' +
        n.join(' '),
    );
  saveSoon();
}
{
  const sm = shopMorning;
  shopMorning = function () {
    sm();
    bizMorning();
    for (const r of ROOM.L.values()) if (r.ready && r.slot) bizShelves(r);
  };
}
/* what a customer buys while you watch goes straight into the drawer */
function bizSale(r, p) {
  const o = bizOwn(r.id);
  if (!o) return;
  p = Math.min(p, o.st);
  o.st -= p;
  o.live += p;
  o.cash += p;
}
/* half the stock, half the shelf */
function bizShelves(r) {
  const b = bizAt(r.id),
    o = b && bizOwn(r.id);
  if (!o) return;
  const R = RNG(r.id * 7 + SHOPMEM.day),
    k = 1 - o.st / bizCap(b, o);
  for (const q of r.items) if (!q.gone && !q.hang && R() < k * 0.92) itemHide(r, q);
}
ROOMHOOK.ready.push(bizShelves);
/* ---------- over the counter ---------- */
function bizRows(b, s) {
  const o = bizOwn(b.id),
    say = (n, l, x) => Object.assign({ n, s: l, pic: 'receipts', show: false, d: '' }, x);
  if (!o)
    return [
      say('Buy this shop', 'Takes about ' + inr(b.d) + ' on an ordinary day', {
        p: b.p,
        book: 'Bought ' + s.name,
        d: 'With shelves, scales, two fans and a keeper who has seen everything. The name stays on the board.',
        buy: () => {
          BIZ.own[b.id] = {
            k: b.k,
            lv: 0,
            st: Math.round(b.d * 1.2),
            hands: 0,
            pf: 1,
            cash: 0,
            rep: 50,
            live: 0,
            pay: 1,
            log: [],
            paid: b.p,
          };
          saveSoon();
          return 'Congratulations, seth! Sit. No, on this side.';
        },
      }),
    ];
  const cap = bizCap(b, o),
    need = Math.round((cap - o.st) * 0.62),
    t = bizTurf(b),
    up = ['New shelves and better light', 'Fresh paint, new wiring', 'Marble counter, the best of its lane'][o.lv],
    pc = Math.round((b.p * [0.22, 0.3, 0.42][o.lv]) / 100) * 100;
  return [
    say('Empty the drawer', 'Yesterday’s and today’s takings', {
      p: -Math.max(0, Math.floor(o.cash)),
      off: () => o.cash < 1 && 'Nothing in it yet',
      book: s.name + ': takings',
      buy: () => {
        o.cash = 0;
        bizRedo(b);
        return 'Counted twice, seth. Once by me and once by my conscience.';
      },
    }),
    say('Fill the shelves', 'Stock ' + Math.round((o.st / cap) * 100) + ' %', {
      p: Math.max(1, need),
      off: () => need < cap * 0.04 && 'Full up to the loft',
      book: s.name + ': stock',
      buy: () => {
        o.st = cap;
        bizRedo(b);
        return 'Truck comes, boys shout, shelves full. Done.';
      },
    }),
    say(
      'Prices: ' + BIZ.PF[o.pf][0].toLowerCase(),
      ['More people, thinner margin', 'Nobody complains', 'Fewer people, fatter margin'][o.pf],
      {
        buy: () => {
          o.pf = (o.pf + 1) % 3;
          return ['I will change the cards tonight.', 'Fair price, fair sleep.', 'As you say. I will practise a serious face.'][o.pf];
        },
      },
    ),
    say(o.hands < 2 ? 'Hire a helper' : 'Two helpers at work', '₹90 a day each. Now: ' + o.hands, {
      off: () => o.hands > 1 && 'No room for a third',
      buy: () => {
        o.hands++;
        return 'My sister’s son. Quick hands, slow mornings.';
      },
    }),
    o.hands
      ? say('Let a helper go', 'Saves ₹90 a day', {
          buy: () => {
            o.hands--;
            return 'First tears, then a request for a reference.';
          },
        })
      : null,
    up
      ? say(up, 'More room, more customers', {
          p: pc,
          book: s.name + ': repairs',
          buy: () => {
            o.lv++;
            o.rep = Math.min(100, o.rep + 8);
            o.paid += pc;
            bizRedo(b);
            return 'Two days of dust, ten years of shine.';
          },
        })
      : null,
    t
      ? say(o.pay ? 'Hafta: paid to ' + t.crew : 'Hafta: refused', inr(b.d * 0.08) + ' a day, or some mornings a broken window', {
          d: 'Free this quarter from the crew and nobody will ask again.',
          buy: () => {
            o.pay = o.pay ? 0 : 1;
            return o.pay ? 'Peace has a price list.' : 'I will buy glass in advance, seth.';
          },
        })
      : null,
    say('Read the ledger', 'The last seven days', {
      buy: () => {
        bizLedger(b, s);
      },
    }),
    say('Sell the shop', 'You get part of it back', {
      sure: 1,
      p: -Math.round(o.paid * 0.7 + o.st * 0.4 + Math.max(0, o.cash)),
      book: 'Sold ' + s.name,
      buy: () => {
        delete BIZ.own[b.id];
        saveSoon();
        return 'I was getting used to you.';
      },
    }),
  ].filter(Boolean);
}
function bizLedger(b, s) {
  const o = bizOwn(b.id),
    td = 'style="padding:3px 10px 3px 0;text-align:right"',
    tr = o.log
      .map(
        ([d, a, c, h]) =>
          `<tr><td ${td}>${d === SHOPMEM.day ? 'yesterday' : SHOPMEM.day - d + 1 + ' days ago'}</td><td ${td}>${inr(a)}</td><td ${td}>${inr(c)}</td><td ${td}>${h ? inr(h) : '-'}</td><td ${td}><b>${inr(a - c - h)}</b></td></tr>`,
      )
      .join('');
  openPanel({
    title: s.name,
    dev: 'खातेवही',
    biz: 1,
    page: `<h3>${s.name}</h3><table style="font:600 16px/1.4 Khand,sans-serif;border-collapse:collapse"><tr><td ${td}>day</td><td ${td}>sold</td><td ${td}>costs</td><td ${td}>hafta</td><td ${td}>kept</td></tr>${tr || `<tr><td ${td}>The first page is still white.</td></tr>`}</table><p>In the drawer ${inr(o.cash)}. Stock worth ${inr(o.st)}. Good name ${Math.round(o.rep)} of 100. Paid for the shop so far ${inr(o.paid)}.</p>`,
    back: 'Close',
    up: () => {
      closePanel();
      shopOpen(s);
    },
    cam: () => shopCam(s, bzKeeper(s), false),
  });
}
const bizRedo = b => {
  saveSoon();
  const r = ROOM.L.get(b.id);
  if (r && r.ready && r.slot) {
    for (const q of r.items)
      if (
        q.gone &&
        !q.who &&
        !(SOLD.get(r.id) && SOLD.get(r.id).s.has(r.items.indexOf(q))) &&
        !(r.folk || []).some(p => p.buy && p.buy.item === q)
      )
        itemBack(r, q);
    bizShelves(r);
  }
};
{
  const op = openPanel;
  openPanel = function (o) {
    const s = o.shop,
      b = s && s.bay !== undefined && !o.biz && !BZ.owe[s.id] ? bizAt(s.bay) : null;
    if (b) {
      o.biz = 1;
      const q = o.rows;
      o.rows = () => {
        const L = listOf({ rows: q }),
          M = bizRows(b, s);
        return bizOwn(b.id) ? [...M, ...L] : [...L, ...M];
      };
      if (bizOwn(b.id))
        o.line = [
          'Seth! Everything is in order. Nearly everything.',
          'Malik, the drawer is heavy today.',
          'Sit, sit. Chai is coming. The bill also.',
        ][Math.floor(rng() * 3)];
    }
    op(o);
  };
}
/* a word when one stands before a shop that is for sale */
const bizTold = new Set();
HOOK.sim.push(() => {
  const s = BZ.now,
    b = s && s.bay !== undefined && !GAME.active ? bizAt(s.bay) : null;
  if (!b || bizOwn(b.id) || bizTold.has(b.id)) return;
  bizTold.add(b.id);
  UI.toast('For sale: ' + s.name + ', ' + inr(b.p) + '. Ask at the counter');
});
/* the board in the doorway */ ROOMX.push(function* (C, r) {
  const b = bizAt(r.id);
  if (!b || bizOwn(r.id)) return;
  const s = r.gate && r.gate[0] > 0 ? 1 : -1;
  C.fr(s * (r.ox - 0.36), 0, -0.12, -s * 0.25);
  const g = C.g;
  g.mat(K.wood, 0x6a4a2a, 0.6);
  for (const x of [-0.24, 0.24]) {
    g.tube(
      [
        [x, 0, 0.16],
        [x * 0.9, 0.98, 0],
      ],
      0.013,
      5,
    );
    g.tube(
      [
        [x, 0, -0.16],
        [x * 0.9, 0.98, 0],
      ],
      0.013,
      5,
    );
  }
  g.cell('tolet', 0.5);
  g.face([-0.25, 0.16, 0.145], [0.25, 0.16, 0.145], [0.235, 0.92, 0.022], [-0.235, 0.92, 0.022]);
  C.done();
  yield;
});
HOOK.save.biz = {
  get: () => ({ v: 1, own: BIZ.own }),
  set: v => {
    BIZ.own = (v && v.own) || {};
    for (const k in BIZ.own) BIZ.own[k].log = BIZ.own[k].log || [];
    bizMoved();
  },
};
/* a saved game knows its shops by trade, not by door: the doors get other numbers whenever the city is planned anew. Older games did not write the trade down; there the price that was paid tells it */
const bizTrade = o =>
  o.k ||
  (BIZT.find(
    ([, , , p]) => p + [0.22, 0.3, 0.42].slice(0, o.lv || 0).reduce((a, f) => a + Math.round((p * f) / 100) * 100, 0) === o.paid,
  ) || [])[0];
function bizMoved() {
  if (!PLAN.n) return;
  const L = bizList(),
    N = {};
  for (const id of Object.keys(BIZ.own)) {
    const o = BIZ.own[id],
      k = bizTrade(o),
      b = L.find(b => b.k === k),
      to = b && !N[b.id] ? b.id : id;
    if (b) o.k = b.k;
    N[to] = o;
  }
  BIZ.own = N;
}
KHATA.keep.push({
  get: () => JSON.stringify(BIZ.own),
  set: s => {
    BIZ.own = JSON.parse(s);
  },
});
