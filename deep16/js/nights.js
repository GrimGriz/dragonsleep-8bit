/* DEEP16 -- THE NIGHTS AT THE LAMPS, legs two and three (2026-12-23, the road seat on the road to Deepholm's door; cloud-notes/road-to-deepholm/PLAN.md 7, QUEUE item 16).
   Each plays once, between the yes at the hearth and the sleep, as First Lamp's and Second Lamp's first nights do (js/highway.js HW.night1, js/highway2.js HW.night2): four to six lines, one
   answer at most, "nothing of the vigil in any dwarf's mouth" (the story build lane's I). Griz, 10-14: "lamp three might be about the drow or things further up the road".
     night3a   Third Lamp held: Geir on the bonded crates and the road on; the drow, or the names (invented.json lamp3-night, FIRST PASS); the king's word if he is there
     night3b   Third Lamp ours: Brann reads the wall; Hedda and the ward-knotted knife (lamp3-night, SECOND PASS). Alone: Hroar and Sif
     night2b   Second Lamp with Brann and Hedda, on the way down (deep.lamp2Brann, lamp2Hedda); night1b, First Lamp with them (deep.lamp1Brann) */
'use strict';
(function () {
  var D = window.D16, M = D.mines, HW = D.highway, R = D.roam;
  if (!HW || !HW.RAID || !HW.night2 || !HW.night1) return;
  var NT = HW.NIGHTS = {}, L = NT.L = { // (the seat's drafts: invented.json hwnt-nights-1223; Geir's matter is lamp3-night's)
    geirSit: 'Geir banks the hearth with his back to you, and then does not go to bed. He sits down on a crate.',
    geir1: ['"Everybody thinks they\'re for sending down. They\'re bonded. They\'re for what\'s coming up, the day something does. Till then I count them."'],
    geir2: ['"Past here? A draught first. Then the black water, and you go over it on stones with nothing at either side. There\'s a hole on the west hand after that, and trolls in it since before me. Then it\'s made road. Deepholm laid that. It\'s like being looked at by somebody polite."'],
    ask: '"Go on. You\'ve been wanting to ask since you came in."',
    drow: ['"They come up when a lamp\'s dark. There\'s always a captain, and there\'s a voice that weaves. They don\'t raid for crates." He looks at the crates. "What they do raid for I couldn\'t tell you. I\'ve had a long time to wonder."'],
    names: ['"We sent nine up from this station, on those litters. I cut the last three names myself. One family." He turns his hands over. "There\'s a boy of theirs in the garrison now. I\'ve never known what to say to him."'],
    king: '"You hold a lamp," says Pyro, from the good chair. "I hold a door. Nobody asks either of us about it, much."',
    brann: 'Brann reads the wall by the new light, all of it, from the top. It takes him most of an hour. He says the last three out loud, and then his own, to hear how it sounds with them.',
    knife: 'Hedda asks to see the knife. She turns it once, to the side with the knot on it, and turns it back, and gives it to you handle first.',
    hedda: '"I\'ll take the middle watch," she says. "I\'ll take all of them. Sleep."',
    heddaPlain: 'Hedda sits down with her back to the barrack end, between it and everybody else.',
    alone: ['Sif has brought every blanket in the station to the hearth and is not using any of them.', '"It used to be louder," she says. "You\'d never have said it was loud."'],
    aloneH: '"I\'ll do the tower," says Hroar. "He did the tower."',
    second: 'She does. Each time you wake she is in the same place, with the hammer across her knees, looking at the road.',
    hut: 'The dome goes out like a breath on glass. The road is where it was, and something with a good many feet has walked all the way round where you slept, and gone.',
    hour: 'An hour by the fire, boots off, and nobody asks you anything.',
    first: 'Brann is asleep before he has finished sitting down. Hedda puts a blanket over him as if she were covering a cart.'
  };
  var say8 = function (k) { return [].concat(R.say8(k)); }, there = function (B, id) { return B.units.some(function (u) { return u.npc === id; }); };
  NT.due3 = function (f) { return !HW.lamp3Held(f) ? null : f.raidWon ? (f.night3b ? null : 'b') : f.night3a ? null : 'a'; };
  NT.night3 = function* (B) {
    var f = B.roam.flags, n = NT.due3(f), W = HW.WHO; if (!n) return false; f['night3' + n] = 1;
    yield* HW.scene(B, { name: 'Third Lamp', what: 'at the hearth', title: 'THIRD LAMP, AT THE HEARTH' }, function* (sc, res) {
      if (n === 'a') {
        yield sc.narr([L.geirSit]); yield sc.by(W.geir, L.geir1, 'dry'); yield sc.by(W.geir, L.geir2, 'attentive');
        res.a = yield sc.askBy(W.geir, [L.ask], ['ASK ABOUT THE DROW', 'ASK ABOUT THE NAMES'], 'attentive');
        yield sc.by(W.geir, res.a === 0 ? L.drow : L.names, res.a === 0 ? 'uneasy' : 'grave'); if (HW.kingWalks(B) || there(B, 'king3')) yield sc.by(W.pyro, [L.king], 'attentive');
      } else if (f.raidAlone) { yield sc.narr([L.alone[0]]); yield sc.by(W.sif, [L.alone[1]], 'survivor'); yield sc.by(W.hroar, [L.aloneH], 'survivor'); }
      else { yield sc.narr([L.brann]); yield sc.narr([f.knifeTaken ? L.knife : L.heddaPlain]); yield sc.by(W.hedda, [L.hedda], 'guarded'); }
    });
    return true;
  };
  HW.SCRIPTS2['hw2:hearth3'] = function* (B) {
    var L3 = HW.LINES3N, a = yield { prompt: { who: B.roam.token, title: 'THE HEARTH', lines: R.wrap([L3.hearth3]), opts: [{ label: 'SLEEP HERE', value: 0 }, { label: 'NOT YET', value: 1 }] } }; if (a !== 0) return;
    if (!(yield* NT.night3(B))) { B.card(R.wrap([L3.night3]), 300); yield 40; }
    yield* M.sleep(B);
  };
  // ONE LONG REST IN 24 HOURS AT THE LAMPS TOO (12-23; his 11-18 "only one long rest per 24 hour implementation not included in this sleep place", said of Ásdís's cot, and his 12-23 word on
  // the road, "testing the resource management (i.e. spell slots) over multiple fights"): the three hearths never asked it. Inside the 24 hours the sleep stands greyed, the line says the hour
  // a long rest opens at, and waiting till then or an hour by the fire is offered in its place
  NT.closed = function* (B, line) { // (true: asked and answered here)
    var why = M.longWhy ? M.longWhy(M.BUNK.restHours) : ''; if (!why) return false;
    var a = yield { prompt: { who: B.roam.token, title: 'THE HEARTH', lines: R.wrap([line, why]), opts: [{ label: 'SLEEP HERE', value: 0, off: true }, { label: 'WAIT TILL THEN', value: 3 }, { label: 'AN HOUR BY THE FIRE', value: 2 }, { label: 'NOT YET', value: 1 }] } };
    if (a === 3) { M.clockOn(B, D.house.longWait(M.BUNK.restHours) + 0.01); M.lightNow(B); return false; } // (the hours let go by where they sit, and the hearth asked again: js/hours.js H16.restOffers' own way)
    if (a === 2) B.card(R.wrap([L.hour].concat(M.shortRestHere(B))), 300); return true;
  };
  var h1 = HW.hearth, h2 = HW.hearth2, h3 = HW.SCRIPTS2['hw2:hearth3'];
  HW.hearth = function* (B) { if (yield* NT.closed(B, HW.LINES.hearth)) return; yield* h1.apply(this, arguments); };
  HW.hearth2 = function* (B) { if (yield* NT.closed(B, HW.LINES2 && HW.LINES2.hearth2 || 'The hearth, and cots by it.')) return; yield* h2.apply(this, arguments); };
  HW.SCRIPTS2['hw2:hearth3'] = function* (B) { if (yield* NT.closed(B, HW.LINES3N.hearth3)) return; yield* h3.apply(this, arguments); };
  // THE TINY HUT ON THE ROAD (his 12-23 word: "Tiny hut let's them sleep anywhere on the road but dome whorls are pricey."): on every floor the house's field cast said "nowhere a tent could
  // go" (js/house.js H.fieldOnFloor, tent: false). On the road's floors and the caves' it is raised: the spell's own checks (the whorl, one long rest a day -- nothing spent on a no), the whorl
  // broken, and the night slept where they stand, by the house's one sleep for a floor, so everything that waits for a night (the word from below) has it. Not with anyone coming
  var H = D.house, H6 = D.hours, G8 = function (k, o) { var t = [].concat(R.say8(k)).join(' '); Object.keys(o || {}).forEach(function (x) { t = t.replace('{' + x + '}', o[x]); }); return t; };
  NT.hutFloor = function () { return !!(R.def && HW.isFloor(R.def.key)); };
  if (H && H.fieldOnFloor && H6) {
    var field0 = H.fieldOnFloor;
    H.fieldOnFloor = function (B, kind, a) {
      var sp = a && a.sp; if (!(kind === 'cast' && sp && sp.kind === 'rest' && sp.rest === 'long' && NT.hutFloor())) return field0.apply(this, arguments);
      var DS = window.DS, w = sp.component && (B.inv || []).filter(function (s) { return s.id === sp.component && s.n > 0; })[0];
      if (R.tracking && R.tracking(B.roam).length) return ['{g}Not with them coming.{/}'];
      if (sp.component && !w) return [G8('g.noComponent', { item: DS.DATA.items[sp.component].name })];
      if (!H.longOpen(H.LONG_HOURS)) return [H.longWhy(H.LONG_HOURS)];
      if (w) { w.n--; if (w.n <= 0) B.inv.splice(B.inv.indexOf(w), 1); } B.roam.hutNight = 1; D.sfx('magic'); return [G8('g.tinyHut')];
    };
    NT.hutDue = function (B) { return !!(B && B.roam && B.roam.hutNight && B.roam.mode === 'walk'); };
    NT.hutPlay = function* (B) {
      B.roam.hutNight = 0; B.roam.path = null; B.roam.token.anim = 'idle'; NT.huts = (NT.huts || 0) + 1;
      yield* H.sleepOnFloor(B, { hours: H.LONG_HOURS, line: L.hut, title: M.wakeAt ? M.wakeAt((M.hourNow(R.q, B) + H.LONG_HOURS) % 24).title : 'MORNING', music: 'inn', before: function () { M.lightNow(B); } });
    };
    if (H6.BEATS) H6.BEATS.unshift({ due: NT.hutDue, play: NT.hutPlay }); // (js/hours.js: what a floor's walk plays between two steps, WAIT's own way)
  }
  var withTwo = function (B) { return M.hasGuest(B, 'brann') && M.hasGuest(B, 'hedda'); };
  var n2 = HW.night2;
  HW.night2 = function* (B) { // (with the two along their night takes the first one's place: one scene a night)
    var f = B.roam.flags; if (!withTwo(B) || f.night2b) { yield* n2.apply(this, arguments); return; } f.night2b = 1; f.night2a = 1;
    yield* HW.scene(B, { name: 'Second Lamp', what: 'at the hearth', title: 'SECOND LAMP, AT THE HEARTH' }, function* (sc) { yield sc.by(HW.WHO.brann, say8('deep.lamp2Brann'), 'determined'); yield sc.by(HW.WHO.hedda, say8('deep.lamp2Hedda'), 'watchful'); yield sc.narr([L.second]); });
  };
  var n1 = HW.night1;
  HW.night1 = function* (B) {
    var f = B.roam.flags; if (!withTwo(B) || f.night1b) { yield* n1.apply(this, arguments); return; } f.night1b = 1; f.night1a = 1;
    yield* HW.scene(B, { name: 'First Lamp', what: 'at the hearth', title: 'FIRST LAMP, AT THE HEARTH' }, function* (sc) { yield sc.by(HW.WHO.brann, say8('deep.lamp1Brann'), 'determined'); yield sc.narr([L.first]); });
  };
})();
