/* ============================================================
   19r  A CLEAN TABLE: whatever the other files have going is put away when another game is loaded in the running page.
        SV.clear (19n) first ends panels, talks, jobs, films, seats, vehicles and people; then every function in HOOK.reset runs, each on its own,
        so one that fails holds nobody up. What belongs in the save is not touched here: HOOK.save[..].set does that right after.
        A new file with something running:  HOOK.reset.push(() => { ... });  beside its own state, and nothing in here
   ============================================================ */
{
  const R = (n, f) => {
      f.what = n;
      HOOK.reset.push(f);
    },
    off = e => e && e.classList && e.classList.remove('on');
  /* 14d 15d 15e: hanging under the parachute, swimming, slipping, standing on somebody's roof */
  R('body', () => {
    PL.chute = null;
    CHUTE.bag = true;
    CHUTEFX.drop.length = 0;
    if (CHUTEFX.m) CHUTEFX.m.visible = false;
    PL.swim = PL.trail = null;
    PL.under = false;
    PL.breath = 1;
    PL.fallY = undefined;
    PL.landT = 0;
    PL.deck = null;
    PL.slip = PL.skid = PL.stum = 0;
    PL.low = false;
    PL.regen = 0;
    PL.net = 0;
    const p = PL.person;
    if (p) {
      p.sw = null;
      p.inV = null;
      p.weapon = null;
      p.pz = null;
      /* the bones of a fall belong to the place where he fell */ p.rd = p.ro = null;
    }
    HERO.umb = null;
    HERO.phone = 0;
    if (LIFE.fm) LIFE.fm.visible = false;
    for (const k in KEY) KEY[k] = false;
    MOUSE.l = MOUSE.r = false;
    SND.hornOn(false);
  });
  /* 14d 14e: helicopters back on their pads, boats at their moorings, whole and with the engine off */
  R('craft', () => {
    if (!CRAFTS.length) return;
    for (const P of PADS) {
      const h = P.h;
      P.wait = 0;
      if (h && !h.gone && CRAFTS.includes(h) && h.hp > 99 && !h.eng && hyp(h.x - P.x, h.z - P.z) < 2) continue;
      if (h) dropCraft(h);
      if (h || P.x !== undefined) P.h = parkHeli(P);
    }
    for (const m of MOOR) {
      const v = m.v;
      m.t0 = 0;
      m.gone = 0;
      if (v && !v.gone && CRAFTS.includes(v) && v.moor === m && v.hp > 99 && hyp(v.x - m.x, v.z - m.z) < 12) continue;
      if (v) dropCraft(v);
      m.v = moorBoat(m);
    }
  });
  /* 12c 14i 16d 16: torn-off parts, flames, tyre marks, blood, smoke and sparks in the air */
  R('traces', () => {
    for (const J of DM.junk.slice()) dmDropJunk(J);
    DM.bits.length = 0;
    FLM.L.length = 0;
    dmSweep();
    BLD.list.length = BLD.pools.length = 0;
    BLD.dirty = true;
    if (SKID.c) {
      SKID.c.array.fill(0);
      SKID.i = 0;
      SKID.lo = 0;
      SKID.hi = SKID.N - 1;
      if (SKID.m) SKID.m.visible = false;
    }
    FX.P.length = 0;
  });
  /* 19g: balls and crackers in the air, smoke, stains, holes in windows, the sight */
  R('arms', () => {
    const W = WPN;
    W.shots.length = W.smoke.length = W.decal.length = W.hold.length = 0;
    W.alarms.clear();
    W.stained.clear();
    W.hand = null;
    W.handT = -9;
    W.last = W.offCur = null;
    W.off = false;
    W.quiet = 0;
    W.cur = null;
    WFX.P.length = 0;
    WFX.flash.t = 0;
    if (PANE.hole.length) {
      PANE.hole.length = 0;
      PANE.dirty = 1;
    }
    Object.assign(AIM, {
      want: false,
      held: false,
      on: false,
      k: 0,
      z: 0,
      draw: 0,
      cool: 0,
      fire: 0,
      hip: 0,
      hit: null,
      ref: null,
      lock: null,
      lockT: 0,
      land: null,
      mark: 0,
    });
    AIM.arc.length = 0;
  });
  /* 14f 14g 19m: who saw what, who is on the phone, who is talking, what anybody thinks of you (people known by name come back with the save) */
  R('people', () => {
    const N = NOTICE;
    STREET.hush();
    VOICE.stop();
    if (N.call) N.stopCall(N.call.p);
    N.call = null;
    N.ev.length = 0;
    N.later.length = 0;
    N.purse = null;
    for (const p of PEDS) if (p !== PL.person) p.mind = undefined;
    TALK.near = null;
    TALK.p = TALK.m = null;
  });
  /* 18i 18j: the ambulance, the mechanic, the cab on its way; the rented car, the one shown at the garage */
  R('services', () => {
    if (SERV.m) unmark(SERV.m);
    SERV.v = SERV.m = SERV.k = null;
    lastRide = null;
    Object.assign(GARAGE, { rent: null, work: null, pv: null, back: null, at: null, coat: 0 });
  });
  /* 18i 19h 19i: a second try offered after a failed mission, cards still on the screen */
  R('story', () => {
    MIS.again = null;
    MIS.from = 0;
    MIS.mute = false;
    MIS.world.length = 0;
    MIS.pals = false;
    CARD.due = null;
    CARD.hide();
    off(CARD.el.p);
    off(CARD.el.a);
  });
  /* 18o 18p 18q: cricket, a jump in the air, the band, the next thing to happen in the street */
  R('street', () => {
    if (CRIC.on) cricEnd(true);
    RAMP.fly = null;
    TIFF.near = null;
    EVT.act = null;
    EVT.t = 75;
    EVT.last = '';
    playTune(null);
  });
  /* 19e: a call, a message sliding in, a half typed word */
  R('phone', () => {
    Object.assign(PHONE, { call: null, app: null, stack: [], i: 0, word: '', later: null, nt: 0 });
    off(PHONE.el.n);
    mailT = 22;
  });
  /* 18s: in front of the mirror. The panel has been shut without its own ending: out of the changing room, back to no shop */
  R('mirror', () => {
    MIR.back = MIR.shop = MIR.try = null;
    if (MIR.on) mirClose();
  });
  /* 16e 16f 14m: in a train, or down in the metro. Whoever was put aside up in the street belongs to the other game; nobody is made anew yet, that comes when he has his place */
  R('rails', () => {
    if (PL.ride && PL.ride.rail) rideDown();
    TT.ride = null;
    METRO.stash = null;
    if (RAIL.ug) {
      const on = GAME.on;
      GAME.on = false;
      try {
        ugLeave(0);
      } finally {
        GAME.on = on;
      }
    }
    Object.assign(METRO, { side: undefined, pass: -1, nag: 0 });
    RLOW = 0;
    ADAPT.k = 0;
    UGC.own = false;
    RCAM.eye = 0;
    for (let i = RF.P.length - 1; i >= 0; i--) dropMan(RF.P[i], i);
    RF.fix = [];
    RF.fixS = RF.S = null;
    RF.t = 0;
  });
  /* 18p 18qa 18qb: what he holds goes back on its shelf and what was sold today is there again; customers and their places; the shopkeepers have not met him today */
  R('rooms', () => {
    const H = HANDS;
    if (H.aim && (H.r || WALK.now)) aimSet(H.r || WALK.now, null);
    handsDrop();
    if (H.seat && H.seat.s.p === PL) H.seat.s.p = null;
    Object.assign(H, { due: null, stand: null, seat: null, aim: null, off: 0, look: 0 });
    H.hand.l = H.hand.r = 0;
    PLSALE.buy.t = 9;
    if (PL.person) PL.person.hand = null;
    SOLD.clear();
    WALK.met.clear();
    WALK.k = 0;
    for (const r of ROOM.L.values()) {
      for (const p of (r.folk || []).slice()) {
        if (p.buy) custFree(p);
        p.gone = true;
      }
      if (r.folk) r.folk.length = 0;
      r.front = null;
      r.took = 0;
      r.busy = 0;
      if (r.items && r.slot && r.ready) for (const q of r.items) if (q.gone) itemBack(r, q);
    }
    CUST.n = CUST.take = 0;
    CUST.t = 0.5;
  });
  /* 15m 16i: fires, the next car that was about to catch, wheels on their way, scorched road, clouds. The dead entry lets the step of 15m run once more: only there does the fire fall silent */
  R('fire', () => {
    const N = BLAST.N;
    for (const v of BLAST.ON) v.bl = null;
    BLAST.ON.clear();
    for (const w of BLAST.WH) {
      w.t = 99;
      w.im.visible = false;
    }
    N.last.length = N.marks.length = 0;
    N.soon.length = 0;
    N.soon.push([{ gone: 1 }, 0]);
    N.heat = 0;
    if (N.mk) {
      N.mk.visible = false;
      N.mk.geometry.setDrawRange(0, 0);
    }
    if (BLZ.clear) BLZ.clear();
    else {
      BLZ.P.length = BLZ.TH.length = BLZ.BITS.length = 0;
      BLZ.FIRES.clear();
      BLZ.D.quiet = 9;
    }
  });
  /* 14o 14n 14q 14r: the man with the dent, cars about to pull out, the hawker at the window, a procession, folded hands */
  R('road', () => {
    Object.assign(TMPR, { act: null, cool: 0, block: 0 });
    KRB.act.length = 0;
    KRB.t = 4;
    HAWK.win = null;
    for (const p of HAWK.list) {
      p.gone = true;
      p.keep = false;
    }
    HAWK.list.length = 0;
    HAWK.fresh = true;
    HAWK.t = 0;
    if (FEST.march) marchEnd();
    if (FEST.bow > 0) FEST.bow = 0;
    if (PL.person) PL.person.ho = null;
  });
  /* 14g 16: water in the low streets, rain called by a magic word */
  R('weather', () => {
    WX.auto = true;
    WX.target = 0;
    WX.t = 70;
    FLOOD.h = 0;
  });
}
