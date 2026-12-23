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
