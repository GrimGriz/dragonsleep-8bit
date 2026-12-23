/* DEEP16 -- THE WHEEL IN SÓLSKAFT'S TREASURY (2026-12-23, the road seat on the road to Deepholm's door; cloud-notes/road-to-deepholm/PLAN.md "The wheel in Solskaft", QUEUE item 6a).
   RULED 12-23, Griz: "Solskaft gets one in the treasure room." A fourth stop in HW.LAMPS (js/highway2.js: the spin, the charge, the lot of silvered chalk, the crossing shown), the
   small wheel, three across, in the strongroom off the throne room (js/solskaft.js SK.TREASURY).
     It answers the party from captainHome: before it the wheel is the king's own, and is only looked at. Never while Sólskaft is shut to them (SK.shutBy).
     It costs what the lamps' cost (10-14, no free ride): a charge of the Ledger-Lamp, or the lot in silver, paid here to Ingrith, whose ledger it is.
     Ingrith stands by it from then on, unless she is at First Lamp about the breach.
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
    hut: 'Ingrith has a stool, a slate, and a box of silvered chalk with a number written on the lid.'
  };
  SW.open = function (f) { return !!(f && f.captainHome) && !SK.shutBy(f); };
  SW.ingrithHere = function (f) { return SW.open(f) && !(f.ingrithMorning && !f.breachSealed); };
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
    yield* HW.wheel(B, SW.N);
  };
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
