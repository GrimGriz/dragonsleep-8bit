/* DEEP16 -- THE WHEEL IN SÓLSKAFT'S TREASURY (2026-12-23, the road seat on the road to Deepholm's door; cloud-notes/road-to-deepholm/PLAN.md "The wheel in Solskaft", QUEUE item 6a).
   RULED 12-23, Griz: "Solskaft gets one in the treasure room." A fourth stop in HW.LAMPS (js/highway2.js: the spin, the charge, the lot of silvered chalk, the crossing shown), the
   small wheel, three across, in the strongroom off the throne room (js/solskaft.js SK.TREASURY).
     It answers the party from captainHome: before it the wheel is the king's own, and is only looked at. Never while Sólskaft is shut to them (SK.shutBy).
     It costs what the lamps' cost (10-14, no free ride): a charge of the Ledger-Lamp, or the lot in silver, paid here to Ingrith, whose ledger it is.
     Ingrith stands by it from then on, unless she is somewhere else: at First Lamp about the breach, at her ledger, or walking with the party. ONE INGRITH (asked and built
     2027-01-01; Griz: "Ingrith in Solskaft - performs function from within party?"): walking with them she asks for the lot herself at the wheel, and steps out to spin it; away from it, her
     slate is on the stool and the lot is written to her page (the desk's reading). The price, the lamps it reaches and the crossing are the same.
     GONE THROUGH DEEPHOLM'S DOOR (flags.expansionDone; js/consult.js) she is not there either, and the slate works the wheel from then on (RULED 2027-01-02, Griz: "your lean on the ingrith
     slate"). Nothing in the story brings her home yet: a piece that does says so in SW.gone.
     The rescue's one crossing (js/pinned.js HW.bringHome) lands here: the wounded, the captain, the king, and the four if they ride. */
'use strict';
(function () {
  var D = window.D16, M = D.mines, HW = D.highway, R = D.roam, T = D.town, SK = D.solskaft;
  if (!HW || !HW.LAMPS || !HW.PETITION || !SK || !SK.TREASURY) return;
  var PT = HW.PETITION, SW = HW.SKWHEEL = { N: 4, AT: [5, SK.Y(28)], INGRITH: [8, 30], EDGE: [7, SK.Y(28)] }, L = SW.L = { // (the seat's drafts: invented.json hwsw-*-1223)
    treasury: 'In the middle of the floor, flush with it, a wheel of signs three paces across. Somebody has swept round it lately, and not over it.',
    kings: 'A wheel of signs, three paces across, chalk-dust in the cuts. This is how he comes and goes. It is the king\'s, and it lies there like any other piece of floor for you.',
    text: 'A wheel of signs set flush in the treasury\'s floor, three paces across. It is the only thing in the room.',
    lit: 'The treasury\'s wheel stands a hand above the floor, its signs lit, and the bare walls have their colour back.',
    ingrith: ['"He told me that chest was empty, I expect he told you. It\'s on page nine."', '"This room had the mountain\'s silver in it. Now it has a draught, and people arriving. I have started a page for the people."'],
    slate: 'Ingrith is not here. Her stool is, and on it the slate and the box of silvered chalk. Across the slate, in capitals: THE LOT, FIVE HUNDRED SILVER. WRITE IT DOWN.',
    short: 'You have not got five hundred silver, and the slate has room under it for people who say they will bring it later. Nobody has used it.',
    paid: 'The silver goes in the tin, and five hundred goes on Ingrith\'s page in your own hand. Then a lot of silvered chalk, out of the box and across the wheel.',
    house: ['You lay the vizard face up beside the slate, and write on her page what the booth\'s hand said: twelve nights paid ahead, by the house with the knacker\'s ledger.', 'There is no column on it for a purse. You rule one. She will want it straight.'],
    hut: 'Ingrith has a stool, a slate, and a box of silvered chalk with a number written on the lid.'
  };
  SW.open = function (f) { return !!(f && f.captainHome) && !SK.shutBy(f); };
  SW.gone = function (f) { return !!(f && f.expansionDone); };
  SW.ingrithHere = function (f) { var CS = HW.CONSULT; return SW.open(f) && !SW.gone(f) && !(f.ingrithMorning && !f.breachSealed) && !(CS && (CS.desk(f) || CS.walking(f))); }; // (never two of her: js/consult.js)
  HW.LAMPS[SW.N] = { key: SK.KEY, at: SW.AT, face: [1, 0], name: 'SÓLSKAFT', reached: 'captainHome', lit: 'skWheelLit', needsLit: false, warden: 'Ingrith', npc: 'skingrith', open: SW.open, text: L.text, textLit: L.lit };

  // Ingrith by it: one of js/petition.js's folk, on the street's floor
  PT.YARD.skingrith = SW.INGRITH;
  PT.FOLK.skingrith = { key: SK.KEY, dir: 'left', sheet: 'ingrith_p1', job: 'Ingrith Scalebeam', when: SW.ingrithHere };
  var map0 = M.FLOORS[SK.KEY].map;
  SK.map = M.FLOORS[SK.KEY].map = function (hour, flags) {
    var m = map0.apply(this, arguments), a = SW.AT; m.triggers.push({ id: 'skWheel', rect: [a[0] - 1, a[1] - 1, 3, 3], on: 'use', script: 'sk:wheel', label: 'the wheel' });
    m.triggers.forEach(function (t) { if (t.id === 'skTreasury') { t.lines = [SK.L('deep.treasury'), L.treasury]; delete t.text8; } }); // (open, and empty, still: of silver)
    return m;
  };
  if (R.USE_NAME) R.USE_NAME.skWheel = 'the wheel';
  var floor0 = M.floor;
  M.floor = function (key, q, flags) { var def = floor0.apply(this, arguments); if (def && key === SK.KEY) def.circle = { at: SW.AT.slice(), sheet: 'zodiacwheel3_p1', state: flags && flags.skWheelLit ? 'risen' : 'flush' }; return def; };

  var trigger0 = M.trigger;
  M.trigger = function* (B, trig, at) {
    if (trig.script !== 'sk:wheel') { yield* trigger0.apply(this, arguments); return; }
    if (!SW.open(B.roam.flags)) { D.sfx('popup'); B.card(R.wrap([L.kings]), 360); yield 20; return; }
    var f = B.roam.flags, her = M.hasGuest(B, 'ingrith'), ST = D.stair; if (her && ST && ST.playFor && ST.inPlay && ST.inPlay(B) && ST.playFor(B, 'skingrith')) { yield* ST.play(B, ST.playFor(B, 'skingrith')); return; } // (the stair's news for her, had here while she walks)
    if (!her && SW.gone(f) && ST && ST.playFor && ST.inPlay && ST.inPlay(B) && ST.playFor(B, 'skingrith')) { D.sfx('popup'); yield* HW.scene(B, { name: 'The treasury\'s wheel', what: 'and Ingrith\'s slate' }, function* (sc) { yield sc.narr([L.house[0]]); yield sc.narr([L.house[1]]); }); f.stairFifth = 1; return; } // (and left on her page once she has gone: the mission is done either way)
    if (HW.charges(f) > 0 || !HW.spinDests(f, SW.N).length || (!her && SW.ingrithHere(f))) { yield* HW.wheel(B, SW.N); return; }
    yield* (her ? SW.within : SW.slate)(B);
  };
  SW.within = function* (B) {
    D.sfx('popup'); var r = yield* HW.scene(B, { name: 'Ingrith Scalebeam', what: 'at the treasury\'s wheel' }, function* (sc, res) { res.to = yield* HW.wardenAsk(sc, HW.WHO.ingrith, B, SW.N); });
    if (r && r.to) yield* HW.wardenSpin(B, SW.N, r.to);
  };
  SW.slate = function* (B) {
    var st = D.counter.state(B), dests = HW.spinDests(B.roam.flags, SW.N), labels = dests.map(function (m) { return 'TO ' + HW.LAMPS[m].name + ', ' + HW.LOT + ' SP'; }).concat(['NOT NOW']);
    D.sfx('popup'); var r = yield* HW.scene(B, { name: 'The treasury\'s wheel', what: 'and Ingrith\'s slate' }, function* (sc, res) { if (st.silver() < HW.LOT) { yield sc.narr([L.slate]); yield sc.narr([L.short]); return; } var a = yield sc.ask([L.slate], labels); res.to = dests[a] || 0; });
    if (r && r.to) yield* HW.wardenSpin(B, SW.N, r.to, L.paid);
  };
  // her own spin, shown: she steps out of the party and walks to the wheel's edge as a lamp's warden does, and goes over with them
  var cross0 = HW.crossShow;
  HW.crossShow = function* (B, n, to, byWarden) {
    var u = n === SW.N && byWarden ? M.guestUnit(B, 'ingrith') : null; if (!u) return yield* cross0.apply(this, arguments);
    HW.figOut(B, u, HW.leadSq(B, u, 0)); u.npc = 'skingrith'; try { return yield* cross0.apply(this, arguments); } finally { delete u.npc; HW.figIn(B, u); }
  };
  // (nor two of her where a scene of the stair's has her down the burial hall: the one walking with them is not drawn while she stands there)
  var leaders0 = HW.leaders;
  HW.leaders = function (B) { var us = leaders0.apply(this, arguments); return us.some(function (u) { return HW.leadId(u) === 'ingrith'; }) && B.units.some(function (u) { return u.npc === 'ingrith'; }) ? us.filter(function (u) { return HW.leadId(u) !== 'ingrith'; }) : us; };
  // her talk: the page, and the wheel's spin asked and paid in it, as the lamps' wardens have it
  var fire0 = T.fire;
  T.fire = function* (B, trig) {
    if (!(trig && trig.town === 'talk' && trig.npc === 'skingrith')) { yield* fire0.apply(this, arguments); return; }
    var f = B.roam.flags, u = B.units.filter(function (x) { return x.npc === 'skingrith'; })[0], t = B.roam.token, first = !f.skIngrithMet, spin = HW.wardenSpinDue(f, SW.N), nod = HW.wardenNodDue(f, SW.N); f.skIngrithMet = 1;
    if (u) u.facing = D.spr.facingFor(t.x - u.x, t.y - u.y);
    var r = yield* HW.scene(B, { name: 'Ingrith Scalebeam', what: 'in the treasury' }, function* (sc, res) {
      if (first) yield sc.narr([L.hut]); yield sc.by(HW.WHO.ingrith, [first ? L.ingrith[0] : L.ingrith[1]], first ? 'skeptical' : 'weary');
      if (spin) res.to = yield* HW.wardenAsk(sc, HW.WHO.ingrith, B, SW.N); else if (nod) yield sc.by(HW.WHO.ingrith, [HW.WARDEN_SPIN.nod], 'attentive');
    });
    if (r && r.to) yield* HW.wardenSpin(B, SW.N, r.to);
  };
})();
