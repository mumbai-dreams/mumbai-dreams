/* ============================================================
   14f  MINDS: who somebody is, how he feels, what he has seen and what he remembers of you.
        A person gets a mind the first time one is needed; it is drawn from his own seed, so he is always the same man.
        Everything lives in p.mind (the mind), p.mg (a gesture in hand), p.jaw (seconds of speech left); nothing else on a person is touched.
        Other files may use:
          MINDS.of(p)                                  { fam, tp, mood, trust, fear, met, nm, home, job, lang, ... }
          MINDS.feel(p, what, dTrust, dFear, dMood)    something you did to him, remembered, and passed on to the neighbourhood
          MINDS.rep(x, z)  -1..1                       what the neighbourhood thinks of you;  MINDS.price(rupees, x, z) what it charges you
          MINDS.gesture(p, 'point', seconds, x, z)     point wag ears namaste heart shrug wob nod no stop thumb brush bang give shake hug roof watch hail duck clap calm face up help bow
   ============================================================ */
const MINDS = (() => {
  const M = { known: [], REP: {} },
    R0 = stream(SEED ^ 0x3c6ef372),
    rnd = () => R0(),
    pick = a => a[Math.floor(R0() * a.length)],
    chance = k => R0() < k;

  /* ---------- kinds of people. A role comes from the crowd (p.role); an older crowd only has body types ---------- */
  const FAM = {
    office: 'office',
    officeF: 'office',
    clerk: 'office',
    student: 'student',
    studentF: 'student',
    dabba: 'dabba',
    dabbawala: 'dabba',
    chai: 'chai',
    chaiwala: 'chai',
    koli: 'koli',
    kolin: 'koli',
    fish: 'koli',
    fishseller: 'koli',
    sadhu: 'sadhu',
    sweeper: 'sweeper',
    traffic: 'traffic',
    police: 'police',
    tourist: 'tourist',
    guard: 'guard',
    watchman: 'guard',
    coolie: 'coolie',
    labour: 'labour',
    porter: 'labour',
    hathgadi: 'labour',
    builder: 'builder',
    builderF: 'builder',
    rider: 'rider',
    veg: 'vendor',
    peanut: 'vendor',
    vendor: 'vendor',
    corn: 'vendor',
    bhel: 'vendor',
    coconut: 'vendor',
    balloon: 'balloon',
    flowers: 'flowers',
    shine: 'shine',
    news: 'news',
    cook: 'cook',
    vada: 'cook',
    keeper: 'keeper',
    shopkeeper: 'keeper',
    jogger: 'walker',
    joggerF: 'walker',
    walker: 'walker',
    aaji: 'old',
    ajoba: 'old',
    cabbie: 'cabbie',
    driver: 'cabbie',
    goon: 'man',
    vegseller: 'vendor',
    vadapav: 'cook',
    uncle: 'man',
    man: 'man',
    kurta: 'man',
    sardar: 'man',
    saree: 'woman',
    suit: 'woman',
    hijab: 'woman',
    burqa: 'woman',
    modern: 'woman',
  };
  const TITLE = {
    office: 'office worker',
    student: 'student',
    dabba: 'dabbawala',
    chai: 'chaiwala',
    koli: 'fish seller',
    sadhu: 'sadhu',
    sweeper: 'sweeper',
    traffic: 'traffic policeman',
    police: 'constable',
    tourist: 'tourist',
    guard: 'watchman',
    coolie: 'station porter',
    labour: 'loader',
    builder: 'building worker',
    rider: 'delivery rider',
    vendor: 'street seller',
    balloon: 'balloon seller',
    flowers: 'flower seller',
    shine: 'shoe-shine man',
    news: 'newspaper man',
    cook: 'stall cook',
    keeper: 'shopkeeper',
    walker: 'walker',
    cabbie: 'cab driver',
  };
  /* sellers go by what they sell */ const RTITLE = {
    coconut: 'coconut seller',
    corn: 'corn seller',
    bhel: 'bhel seller',
    peanut: 'peanut seller',
    veg: 'vegetable seller',
    vegseller: 'vegetable seller',
    vadapav: 'vada pav man',
    hathgadi: 'handcart man',
    porter: 'market porter',
    jogger: 'jogger',
  };
  const SELLS = new Set(['chai', 'koli', 'vendor', 'balloon', 'flowers', 'shine', 'news', 'cook', 'keeper']),
    WORKS = new Set(['dabba', 'sweeper', 'traffic', 'guard', 'coolie', 'labour', 'builder', 'rider', 'police', 'cabbie']);
  /* temperament: courage, warmth, nosiness, patience, pride */
  const TP = {
      brave: [0.92, 0.52, 0.5, 0.5, 0.5],
      timid: [0.12, 0.52, 0.38, 0.62, 0.2],
      proud: [0.66, 0.28, 0.3, 0.36, 0.92],
      kind: [0.48, 0.95, 0.48, 0.9, 0.28],
      hurry: [0.42, 0.42, 0.16, 0.14, 0.42],
      nosy: [0.46, 0.62, 0.98, 0.82, 0.4],
    },
    TPN = Object.keys(TP);
  const LEAN = {
    office: 'hurry hurry proud timid nosy kind',
    student: 'nosy brave timid kind nosy',
    dabba: 'hurry kind brave',
    chai: 'nosy kind nosy brave',
    koli: 'brave kind nosy',
    sadhu: 'kind kind brave',
    sweeper: 'kind proud timid nosy',
    traffic: 'proud brave',
    police: 'proud brave',
    tourist: 'nosy kind timid',
    guard: 'proud nosy nosy',
    coolie: 'brave kind hurry',
    labour: 'brave kind timid',
    builder: 'brave kind timid',
    rider: 'hurry hurry nosy',
    vendor: 'nosy kind brave',
    balloon: 'kind nosy',
    flowers: 'kind nosy proud',
    shine: 'nosy proud kind',
    news: 'nosy nosy proud',
    cook: 'proud kind nosy',
    keeper: 'nosy proud kind nosy',
    walker: 'proud hurry nosy',
    old: 'kind nosy proud',
    cabbie: 'brave nosy kind',
  };
  for (const k in LEAN) LEAN[k] = LEAN[k].split(' ');
  /* the clothes know the role even when somebody else's have been put on (a driver who has just been pulled out) */ const famOf = p => {
    const r = p.o.role || p.role;
    if (r && FAM[r]) return FAM[r];
    if (p.mode === 'keep') return 'keeper';
    if (p.o.ball) return 'balloon';
    if (p.friend) return 'cabbie';
    return null;
  };
  function mindOf(p) {
    let m = p.mind;
    if (m) return m;
    const s = p.ms !== undefined ? p.ms : (p.ms = Math.floor(R0() * 4294967295)),
      R = RNG(s),
      o = p.o,
      f = o.k === 'f',
      role = o.role || p.role || '',
      old = role === 'aaji' || role === 'ajoba';
    let fam = famOf(p);
    if (!fam)
      fam =
        o.ty === 'office'
          ? 'office'
          : o.ty === 'clerk'
            ? R.b(0.7)
              ? 'office'
              : 'man'
            : o.ty === 'longhair' || o.ty === 'tee'
              ? R.b(0.6)
                ? 'student'
                : f
                  ? 'woman'
                  : 'man'
              : o.ty === 'jacket'
                ? R.b(0.6)
                  ? 'office'
                  : 'woman'
                : o.ty === 'police'
                  ? 'police'
                  : f
                    ? 'woman'
                    : 'man';
    const tp = LEAN[fam] && R.b(0.8) ? R.p(LEAN[fam]) : R.p(TPN),
      T = TP[tp],
      j = i => clamp(T[i] + R.r(-0.12, 0.12), 0, 1),
      h = DAY.h;
    m = p.mind = {
      s,
      role,
      fam,
      tp,
      f,
      old,
      sells: SELLS.has(fam),
      cour: j(0),
      warm: j(1),
      nose: j(2),
      pat: j(3),
      pride: j(4),
      mood: clamp(R.r(-0.3, 0.5) + (T[1] - 0.5) * 0.3, -1, 1),
      likesRain: R.b(0.45),
      en: clamp(R.r(0.35, 1) - (h > 21 || h < 5 ? 0.3 : 0), 0.1, 1),
      q: R(),
      aim: '',
      com: '',
      lang: 'hi',
      nm: '',
      nmD: '',
      home: '',
      homeD: '',
      line: '',
      job: '',
      tale: R(),
      shop: -1,
      trust: 0,
      fear: 0,
      met: 0,
      last: -1e9,
      facts: 0,
      fact: '',
      ft: -1e9,
      knows: false,
      told: false,
      said: [],
      done: new Set(),
      refused: 0,
      area: areaIx(p.x, p.z),
      lk: 0,
      lx: 0,
      lz: 0,
      ly: 0,
      lp: 0,
      lkE: 0,
      tw: 0,
      twT: 0,
      clip: null,
      clipT: 0,
      clipE: 0,
      home0: null,
      act: null,
      s0: 0,
      s1: 0,
      s2: 0,
      stuck: 0,
      insT: 0,
      hurry: 0,
      kt: null,
      shedT: 0,
      refT: 0,
      chatT: 0,
      barkT: 0,
      greetT: -1e9,
      nearT: -1e9,
      wet: 0,
    };
    WORDS.identity(m, p, R);
    m.aim = aimOf(m, p);
    return m;
  }
  /* why he is out today: from his work, the hour and what he is doing when you meet him */
  function aimOf(m, p) {
    const h = DAY.h,
      q = m.q;
    if (m.sells) return 'sell';
    if (m.fam === 'tourist') return 'see';
    if (m.fam === 'walker') return 'walk';
    if (WORKS.has(m.fam)) return 'work';
    if (p.mode === 'stand' || p.mode === 'sit' || p.mode === 'stay')
      return p.o.phone || q < 0.4 ? 'wait' : q < 0.55 && h > 12 && h < 15 ? 'eat' : 'idle';
    if (m.fam === 'office') return h < 11 ? 'work' : h < 15 ? (q < 0.6 ? 'eat' : 'work') : h > 16.5 ? (q < 0.75 ? 'home' : 'walk') : 'work';
    if (m.fam === 'student') return h < 10 ? 'work' : q < 0.45 ? 'idle' : h > 16 ? 'home' : 'walk';
    return h > 17
      ? q < 0.42
        ? 'home'
        : q < 0.74
          ? 'shop'
          : 'walk'
      : h < 9
        ? q < 0.5
          ? 'shop'
          : 'walk'
        : q < 0.5
          ? 'shop'
          : q < 0.7
            ? 'home'
            : 'idle';
  }

  /* ---------- the neighbourhood's opinion of you: an area hears of what you do, the ones around it hear a little ---------- */
  function areaIx(x, z) {
    let b = 1e9,
      r = 0;
    for (let i = 0; i < PLACES.length; i++) {
      const d = hyp(PLACES[i][0] - x, PLACES[i][1] - z);
      if (d < b) {
        b = d;
        r = i;
      }
    }
    return r;
  }
  const repOf = i => M.REP[PLACES[i][2]] || 0,
    rep = (x, z) => repOf(areaIx(x, z));
  function repAdd(x, z, k) {
    if (!k) return;
    const a = areaIx(x, z);
    for (let i = 0; i < PLACES.length; i++) {
      const d = i === a ? 0 : hyp(PLACES[i][0] - x, PLACES[i][1] - z),
        w = i === a ? 1 : d < 900 ? 0.3 * (1 - d / 900) : 0;
      if (w > 0.02) {
        const n = PLACES[i][2],
          v = M.REP[n] || 0;
        M.REP[n] = clamp(v + k * w * (Math.sign(v) === Math.sign(k) ? 1 - Math.abs(v) * 0.7 : 1), -1, 1);
      }
    }
  }
  const price = (rs, x, z) => {
    const r = rep(x, z);
    return Math.max(1, Math.round(rs * (r > 0.25 ? 0.8 : r < -0.45 ? 1.5 : r < -0.2 ? 1.2 : 1)));
  };

  /* ---------- memory of what you did ---------- */
  const FACT = {
      hit: 1,
      splash: 2,
      near: 4,
      horn: 8,
      insult: 16,
      tease: 32,
      joke: 64,
      paid: 128,
      ride: 256,
      help: 512,
      sorry: 1024,
      zebra: 2048,
      fight: 4096,
      praise: 8192,
      warned: 16384,
      dare: 32768,
      saved: 65536,
      bought: 131072,
    },
    BAD = FACT.hit | FACT.splash | FACT.near | FACT.insult | FACT.dare;
  function feel(p, what, dt_ = 0, df = 0, dm = 0) {
    const m = mindOf(p);
    if (FACT[what]) {
      m.facts |= FACT[what];
      m.fact = what;
      m.ft = GAME.t;
    }
    m.trust = clamp(m.trust + dt_, -1, 1);
    m.fear = clamp(m.fear + df, 0, 1);
    m.mood = clamp(m.mood + dm, -1, 1);
    if (Math.abs(dt_) > 0.09) {
      repAdd(p.x, p.z, dt_ * (0.05 + 0.1 * m.nose));
      remember(p);
    }
    return m;
  }
  const did = (m, what) => !!(m.facts & FACT[what]),
    wronged = m => (m.facts & BAD) !== 0,
    forgive = m => {
      m.facts &= ~BAD;
    };
  /* people who matter to you are kept: who they are and all they remember, with the corner where you met */
  function remember(p) {
    if (p.hold || p.foe || p.cop) return;
    const m = mindOf(p);
    let k = M.known.find(q => q.m === m);
    if (!k) {
      k = { m, o: p.o, role: p.role, x: p.x, z: p.z, mode: p.mode };
      M.known.push(k);
      if (M.known.length > 40) {
        let w = 1e9,
          i0 = 0;
        M.known.forEach((q, i) => {
          const v = q.m.last + 600 * (Math.abs(q.m.trust) + q.m.met * 0.1);
          if (v < w) {
            w = v;
            i0 = i;
          }
        });
        M.known.splice(i0, 1);
      }
    }
  }

  /* ---------- what someone looks like, in words ---------- */
  const lum = v => (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
  function colour(c) {
    if (!c) return '';
    const r = lum(c[0]),
      g = lum(c[1]),
      b = lum(c[2]),
      hi = Math.max(r, g, b),
      lo = Math.min(r, g, b),
      s = hi ? (hi - lo) / hi : 0;
    if (hi < 0.2) return 'black';
    if (s < 0.13) return hi > 0.8 ? 'white' : hi > 0.45 ? 'grey' : 'dark';
    let h = hi === r ? (g - b) / (hi - lo) : hi === g ? 2 + (b - r) / (hi - lo) : 4 + (r - g) / (hi - lo);
    h = (h * 60 + 360) % 360;
    if (s < 0.28 && hi > 0.75) return h < 80 ? 'cream' : h > 180 && h < 260 ? 'light blue' : 'pale';
    if (h < 14 || h > 345) return hi < 0.5 ? 'maroon' : 'red';
    if (h < 40) return hi < 0.62 ? 'brown' : s < 0.5 ? 'khaki' : 'orange';
    if (h < 66) return hi < 0.7 ? 'mustard' : 'yellow';
    if (h < 165) return hi < 0.4 ? 'dark green' : 'green';
    if (h < 195) return 'teal';
    if (h < 255) return hi < 0.4 ? 'navy blue' : 'blue';
    if (h < 300) return 'purple';
    return hi > 0.7 ? 'pink' : 'plum';
  }
  const CLOTH = {
    office: 'shirt',
    clerk: 'shirt',
    uncle: 'shirt',
    mouche: 'shirt',
    shop: 'shirt',
    cap: 'shirt',
    youth: 'shirt',
    longhair: 'T-shirt',
    kurta: 'kurta',
    salwar: 'salwar suit',
    kurti: 'kurti',
    tee: 'top',
    jacket: 'jacket',
    saree: 'sari',
    lungi: 'shirt',
    ganji: 'vest',
    ganjis: 'vest',
    jogger: 'running top',
    doctor: 'coat',
  };
  function cloth(p) {
    const o = p.o,
      g = o.g && o.g.find(q => /saree_skirt|nauvari/.test(q[0]));
    if (g) return [colour(g[1]), 'sari'];
    return [colour(o.shirt), CLOTH[o.ty] || 'shirt'];
  }
  function title(p, the = 'the ') {
    const m = mindOf(p);
    if (m.knows) return m.nm;
    if (m.old) return the + (m.f ? 'old lady' : 'old gentleman');
    if (RTITLE[m.role] || TITLE[m.fam]) return the + titleOf(m);
    const [c, w] = cloth(p);
    return the + (m.f ? 'woman' : 'man') + (c && p.o.ty !== 'burqa' ? ' in the ' + c + ' ' + w : '');
  }

  /* a film is running: the street stands back */ const scene = () =>
    (typeof CINE !== 'undefined' && !!CINE.on) || (typeof SCN !== 'undefined' && SCN.on === true);
  /* what you are carrying that people look at twice: an item's kind, 'bat', a thing from the weapon wheel, or nothing */
  const arm = () =>
    PL.item
      ? IT[PL.item] && IT[PL.item].w
        ? PL.item
        : ''
      : PL.weapon === 'bat'
        ? 'bat'
        : (typeof WPN !== 'undefined' && (WPN.cur || WPN.offCur)) || '';
  const titleOf = m => (m.old ? (m.f ? 'old lady' : 'old gentleman') : RTITLE[m.role] || TITLE[m.fam] || (m.f ? 'woman' : 'man'));

  /* ---------- gestures: arms and spine laid over whatever the body is doing. The motion library has no pointing, no namaste, no covering of ears ---------- */
  const GES = {
    point: 2.6,
    wag: 2.4,
    ears: 1.8,
    namaste: 1.6,
    heart: 1.8,
    shrug: 1.5,
    wob: 1.5,
    nod: 1.1,
    no: 1.3,
    stop: 1.8,
    thumb: 1.6,
    brush: 2.4,
    bang: 1.5,
    give: 1.8,
    take: 1.5,
    shake: 1.9,
    hug: 2.2,
    roof: 9e9,
    watch: 2.0,
    hail: 2.0,
    duck: 0.8,
    clap: 2.6,
    calm: 2.4,
    face: 1.8,
    up: 2.4,
    help: 2.2,
    bow: 1.4,
  };
  /* a hand that carries something keeps it: 1 the right is full, 2 the left. Then the other one speaks, and with both full the head does */
  const ONE = new Set(['point', 'wag', 'heart', 'stop', 'thumb', 'bang', 'give', 'take', 'hail', 'watch', 'face', 'up']),
    HEAD = {
      point: 'nod',
      wag: 'no',
      ears: '',
      namaste: 'bow',
      heart: 'nod',
      shrug: 'wob',
      stop: 'no',
      thumb: 'nod',
      brush: '',
      bang: '',
      give: 'nod',
      take: 'nod',
      shake: 'nod',
      hug: 'nod',
      roof: '',
      watch: 'nod',
      hail: 'nod',
      duck: 'duck',
      clap: 'nod',
      calm: 'nod',
      face: '',
      up: '',
      help: '',
    };
  function handsFull(p) {
    if (p === PL.person) return PL.weapon === 'bat' ? 1 : 0;
    const o = p.o;
    let b = (o.umb && !p.noUmb) || o.ball || o.prop === 'lathi' ? 1 : 0;
    if (typeof HOLD !== 'undefined')
      for (const h of [o.hold && (o.ty0 === undefined || o.ty0 === o.ty) ? HOLD[o.hold] : null, p.ho ? HOLD[p.ho] : null])
        if (h) b |= (h.fr ? 1 : 0) | (h.fl ? 2 : 0);
    return b;
  }
  function gesture(p, k, d, x = 0, z = 0) {
    if (!GES[k]) return;
    const b = handsFull(p);
    if ((b === 3 && k in HEAD) || (b && k === 'clap')) {
      if (k === 'point') lookAt(p, x, z, d || 2);
      k = HEAD[k];
      d = 0;
      if (!k) return;
    }
    const g = p.mg || (p.mg = { k: '', t: 0, d: 0, x: 0, z: 0, b: 0, e: 0 });
    g.k = k;
    g.t = 0;
    g.d = d || GES[k];
    g.x = x;
    g.z = z;
    g.b = b;
    g.e = GAME.t + g.d + 0.4;
  }
  const lookAt = (p, x, z, t = 1.5, y = 0) => {
    const m = mindOf(p);
    m.lx = x;
    m.lz = z;
    m.ly = y;
    m.lk = Math.max(GAME.t > m.lkE ? 0 : m.lk, t);
    m.lkE = GAME.t + m.lk + 0.4;
  };
  const clipFor = (p, n, t) => {
    const m = mindOf(p);
    if (HUM.clip[n]) {
      m.clip = n;
      m.clipT = t;
      m.clipE = GAME.t + t + 0.4;
    }
  };
  {
    const bc = baseClip;
    baseClip = function (c) {
      const m = c.mind;
      if (m && m.clip && Math.abs(c.sp) < 0.3 && c.st !== 'down' && c.st !== 'hit' && c.st !== 'reel' && c.st !== 'sit') {
        if (GAME.t < m.clipE) return HUM.clip[m.clip];
        m.clip = null;
      }
      return bc(c);
    };
  }
  {
    const an = animate;
    animate = function (c, dt) {
      const h0 = c.hv,
        m = c.mind,
        g = c.mg;
      an(c, dt);
      if (g && g.k && ((g.t += dt) >= g.d || GAME.t > g.e)) g.k = '';
      if (c.jaw > 0) c.jaw -= dt;
      if (!m) return;
      if (m.clipT > 0 && (m.clipT -= dt) <= 0) m.clip = null;
      if (m.tw !== m.twT) {
        m.tw = damp(m.tw, m.twT, 4, dt);
        if (Math.abs(m.tw - m.twT) < 0.005) m.tw = m.twT;
      }
      if (m.lk > 0 && GAME.t > m.lkE) m.lk = 0;
      if (m.lk > 0) {
        m.lk -= dt;
        const dx = m.lx - c.x,
          dz = m.lz - c.z,
          a = wrapA(Math.atan2(dx, dz) - c.yaw - (c.dyaw || 0) - m.tw);
        c.hv = damp(h0, Math.abs(a) < 2.1 ? clamp(a, -1, 1) * 0.95 : 0, 5, dt);
        m.lp = damp(m.lp, m.ly ? clamp(Math.atan2(m.ly - 1.6 - c.y, hyp(dx, dz) || 1), -0.7, 0.8) : 0, 5, dt);
      } else if (m.lp) {
        m.lp = damp(m.lp, 0, 5, dt);
        if (Math.abs(m.lp) < 0.01) m.lp = 0;
      }
    };
  }
  const gw = g => smooth(0, 0.28, g.t) * (1 - smooth(g.d - 0.32, g.d, g.t)); /* how far a gesture is in */
  let HB = 0,
    ONEH = false; /* hands that are full while this gesture is drawn; a one-handed gesture moves to the free one */
  const rh = (c, x, y, z, w = 1, px = -0.6, py = -1, pz = -0.2) => {
      if (!(HB & 1)) reach(c, 'R', x, y, z, px, py, pz, w);
      else if (ONEH) reach(c, 'L', -x, y, z, -px, py, pz, w);
    },
    lh = (c, x, y, z, w = 1, px = 0.6, py = -1, pz = -0.2) => {
      if (!(HB & 2)) reach(c, 'L', x, y, z, px, py, pz, w);
      else if (ONEH) reach(c, 'R', -x, y, z, -px, py, pz, w);
    },
    side = (c, g) => wrapA(Math.atan2(g.x - c.x, g.z - c.z) - c.yaw - (c.dyaw || 0));
  /* a pointing hand: first finger straight, the others folded as round an umbrella's handle */
  const GRQ = [0, 0, 0, 0];
  function fist(c, right, w) {
    if (NBn < NB || !c.q || w < 0.05) return;
    const u = CLP('umb').g;
    for (let b = 40; b < 55; b++) {
      if (b >= 43 && b < 46) continue;
      const k = (b - 25) * 4,
        i = (right ? b : b - 15) * 4,
        s = right ? 1 : -1;
      GRQ[0] = s * u[k];
      GRQ[1] = s * u[k + 1];
      GRQ[2] = u[k + 2];
      GRQ[3] = u[k + 3];
      qnl(c.q, i, c.q, i, GRQ, 0, w);
    }
  }
  {
    const pr = procPre;
    procPre = function (c) {
      pr(c);
      const m = c.mind,
        g = c.mg;
      if (c.jaw > 0 && c.st !== 'talk') {
        const t = c.t + (c.id || 0) * 1.73,
          j = Math.max(0, 0.5 * Math.sin(t * 13.1) + 0.35 * Math.sin(t * 21.7 + 1) + 0.25 * Math.sin(t * 7.3));
        if (j > 0.02) adj(22, 1, 0, 0, 0.075 * j);
      }
      if (m) {
        if (m.tw) twist(m.tw);
        if (m.lp) {
          adj(4, 1, 0, 0, -m.lp * 0.4);
          adj(5, 1, 0, 0, -m.lp * 0.6);
        }
        if (m.clip && m.f && c.st !== 'sit' && Math.abs(c.sp) < 0.3 && m.clip[0] !== 'f')
          c.dip = 0.026; /* a man's clip on her longer legs */
      }
      if (!g || !g.k) return;
      const w = gw(g),
        t = g.t;
      switch (g.k) {
        case 'wob': {
          const s = Math.sin(t * 7.5) * w;
          adj(4, 0, 0, 1, 0.07 * s);
          adj(5, 0, 0, 1, 0.15 * s);
          break;
        }
        case 'nod':
          adj(5, 1, 0, 0, 0.16 * w * Math.max(0, Math.sin(t * 9)));
          break;
        case 'no':
          adj(5, 0, 1, 0, 0.32 * w * Math.sin(t * 9));
          break;
        case 'namaste':
          bendF(0.14 * w);
          adj(5, 1, 0, 0, 0.16 * w);
          break;
        case 'bow':
          bendF(0.34 * w);
          adj(5, 1, 0, 0, 0.1 * w);
          break;
        case 'duck':
          c.dip = -0.12 * w;
          bendF(0.42 * w);
          break;
        case 'ears':
          bendF(0.12 * w);
          adj(5, 1, 0, 0, 0.14 * w);
          break;
        case 'shrug':
          adj(5, 0, 0, 1, 0.1 * w);
          break;
        case 'brush':
          bendF((0.35 + 0.12 * Math.sin(t * 5)) * w);
          adj(5, 1, 0, 0, 0.28 * w);
          break;
        case 'bang':
          bendF(0.22 * w);
          break;
        case 'roof':
          bendF(0.12 * w);
          break;
        case 'face':
          adj(5, 1, 0, 0, 0.22 * w);
          bendF(0.08 * w);
          break;
        case 'help':
          c.dip = -0.16 * w;
          bendF(0.62 * w);
          break;
        case 'watch':
          adj(5, 1, 0, 0, 0.3 * w);
          break;
        case 'hug':
          bendF(0.1 * w);
          break;
        case 'point':
          twist(clamp(side(c, g), -0.6, 0.6) * 0.5 * w);
          break;
      }
      if (g.k === 'point' || g.k === 'wag' || g.k === 'up')
        fist(c, g.b & 1 ? false : g.b & 2 ? true : !(g.k === 'point' && side(c, g) > 0.35), w);
    };
  }
  {
    const po = procPost;
    procPost = function (c) {
      po(c);
      const g = c.mg;
      if (!g || !g.k || c.st === 'down') return;
      const w = gw(g),
        t = g.t;
      if (w < 0.01) return;
      const k = c.o.k === 'f' ? 0.955 : 1,
        hy = (WP[16] - RP[1]) / RS,
        up = c.st === 'sit' ? WP[1] - RP[1] - 0.895 * k : 0;
      HB = g.b;
      ONEH = ONE.has(g.k); /* up: how much lower somebody sits */
      switch (g.k) {
        case 'point': {
          const dx = g.x - c.x,
            dz = g.z - c.z,
            a = wrapA(Math.atan2(dx, dz) - c.yaw - (c.dyaw || 0)),
            s = Math.sin(a),
            q = Math.cos(a),
            y = (hyp(dx, dz) < 6 ? 1.18 : 1.46) * k + up + 0.015 * Math.sin(t * 3),
            r = 0.66 * k;
          const L = g.b & 1 ? true : g.b & 2 ? false : a > 0.35;
          HB = 0;
          if (L) lh(c, 0.16 + s * r, y, q * r, w, 0.7, -0.7, -0.3);
          else rh(c, -0.16 + s * r, y, q * r, w, -0.7, -0.7, -0.3);
          break;
        }
        case 'up':
          rh(c, -0.24, 1.86 * k + up, 0.2, w, -0.8, -0.4, -0.2);
          break;
        case 'wag':
          rh(c, -0.17 + 0.07 * Math.sin(t * 13), 1.44 * k + up, 0.36, w, -0.7, -0.9, -0.2);
          break;
        case 'ears':
          lh(c, 0.115 * k, hy + 0.055, 0.045, w, 1, -0.2, 0.1);
          rh(c, -0.115 * k, hy + 0.055, 0.045, w, -1, -0.2, 0.1);
          break;
        case 'namaste':
          lh(c, 0.03, 1.235 * k + up, 0.215, w, 1, -0.35, -0.15);
          rh(c, -0.03, 1.235 * k + up, 0.215, w, -1, -0.35, -0.15);
          break;
        case 'heart':
          rh(c, 0.055, 1.3 * k + up, 0.165, w, -1, -0.6, 0.1);
          break;
        case 'shrug': {
          const u = up + 0.05 * Math.sin((Math.min(1, t * 2) * PI) / 2);
          lh(c, 0.37, 1.07 * k + u, 0.25, w, 0.4, -1, -0.4);
          rh(c, -0.37, 1.07 * k + u, 0.25, w, -0.4, -1, -0.4);
          break;
        }
        case 'stop':
          rh(c, -0.17, 1.38 * k + up, 0.46, w, -0.6, -1, -0.2);
          break;
        case 'calm': {
          const u = up + 0.05 * Math.sin(t * 5);
          lh(c, 0.22, 1.1 * k + u, 0.4, w, 0.6, -1, -0.3);
          rh(c, -0.22, 1.1 * k + u, 0.4, w, -0.6, -1, -0.3);
          break;
        }
        case 'thumb':
          rh(c, -0.2, 1.24 * k + up, 0.38, w, -0.6, -1, -0.3);
          break;
        case 'brush': {
          const u = Math.sin(t * 7);
          lh(c, 0.13 + 0.03 * u, (0.8 - 0.13 * u) * k, 0.24, w, 0.8, -0.3, -0.6);
          rh(c, -0.13 + 0.03 * u, (0.8 + 0.13 * u) * k, 0.24, w, -0.8, -0.3, -0.6);
          break;
        }
        case 'bang': {
          const u = Math.max(0, Math.sin(t * 9.5));
          rh(c, -0.15, (1.02 + 0.34 * u) * k, 0.5 - 0.1 * u, w, -0.8, 0.1, -0.6);
          break;
        }
        case 'give':
        case 'take':
          rh(c, -0.12, 1.12 * k + up, 0.47, w, -0.6, -1, -0.3);
          break;
        case 'shake': {
          const u = 0.025 * Math.sin(t * 14) * (t > 0.5 && t < 1.4 ? 1 : 0);
          if (g.x || g.z) reach(c, 'R', g.x, c.y + 1.03 + u, g.z, -0.6, -1, -0.3, w, true);
          else rh(c, -0.08, 1.05 + u, 0.42, w);
          break;
        }
        case 'hug':
          lh(c, 0.16, 1.33 * k, 0.4, w, 1, -0.3, 0);
          rh(c, -0.16, 1.22 * k, 0.4, w, -1, -0.3, 0);
          break;
        case 'roof':
          lh(c, 0.1, hy + 0.3, 0.14, w, 1, 0.2, 0.1);
          if (c.id % 2) rh(c, -0.1, hy + 0.31, 0.12, w, -1, 0.2, 0.1);
          break;
        case 'watch':
          lh(c, -0.02, 1.24 * k + up, 0.26, w, 1, -0.35, -0.1);
          break;
        case 'hail':
          rh(c, -0.3 + 0.06 * Math.sin(t * 8), 1.88 * k + up, 0.22, w, -1, -0.3, 0);
          break;
        case 'duck':
          lh(c, 0.13, hy + 0.14, 0.16, w, 1, 0, 0.2);
          rh(c, -0.13, hy + 0.14, 0.16, w, -1, 0, 0.2);
          break;
        case 'clap': {
          const u = 0.05 + 0.07 * Math.abs(Math.sin(t * 8.5));
          lh(c, u, 1.22 * k + up, 0.3, w, 1, -0.6, -0.1);
          rh(c, -u, 1.22 * k + up, 0.3, w, -1, -0.6, -0.1);
          break;
        }
        case 'face':
          rh(c, -0.02, hy + 0.1, 0.135, w, -1, -0.4, 0.2);
          break;
        case 'help':
          rh(c, -0.14, 0.62, 0.56, w, -0.5, -1, -0.2);
          lh(c, 0.16, 0.6, 0.5, w, 0.5, -1, -0.2);
          break;
      }
    };
  }

  /* what survives a reload: what each neighbourhood thinks, and the people who matter with all they know */
  const KEEPM = [
    's',
    'trust',
    'fear',
    'met',
    'facts',
    'fact',
    'knows',
    'told',
    'mood',
    'nm',
    'nmD',
    'com',
    'lang',
    'home',
    'homeD',
    'line',
    'job',
    'fam',
    'tp',
    'tale',
  ];
  HOOK.save.minds = {
    get: () => ({
      rep: M.REP,
      known: M.known
        .slice(-24)
        .map(k => ({
          o: k.o,
          role: k.role,
          x: +k.x.toFixed(1),
          z: +k.z.toFixed(1),
          mode: k.mode,
          ago: Math.round(GAME.t - k.m.last),
          m: Object.fromEntries(KEEPM.map(q => [q, k.m[q]])),
        })),
    }),
    set: s => {
      M.known.length = 0;
      M.REP = (s && s.rep) || {};
      M.saved = (s && s.known) || [];
    },
  };
  return Object.assign(M, {
    of: mindOf,
    feel,
    did,
    wronged,
    forgive,
    remember,
    areaIx,
    rep,
    repOf,
    repAdd,
    price,
    title,
    titleOf,
    arm,
    scene,
    cloth,
    colour,
    gesture,
    handsFull,
    lookAt,
    clip: clipFor,
    rnd,
    pick,
    chance,
    FACT,
    SELLS,
  });
})();
