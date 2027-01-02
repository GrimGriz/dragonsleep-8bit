/* DEEP16 -- WHERE GUESTS STOP (2027-01-01, the road seat roadfix-0101). Griz, asked by the lanes desk whether a guest should stay behind when the party circles out mid-mission:
   "catch them at the solskaft gate, won't follow the players into the human realm - solskaft to deepholm or they hang back and 'wait for the party' to pick them back up".
   The ground a guest of the road walks is the road's floors and Sólskaft's (GW.keeps): the circles between them, the highway's gate, the Cut and the caves take everyone along as before.
   Two ways lead off it into the human realm, the vault doors (js/solskaft.js SK.toTown, by M.cross) and the burial hall's stair into the Wet (M.go), and any way built later goes by one of
   those two: so the stop is there, and nowhere else. Each says so (once) and hangs back, the mission's own flags untouched; flags.guestsHeld keeps who and where; they fall in again on the floor
   they stopped on, on Sólskaft's street level, or on the road, whichever the party comes to first.
   It takes the place of Ingrith's stop (her escort dropped, back to her ledger) and Halldor's (into the yard: flags.halldorWaits, still read for a save that has it).
   The story's own exceptions: the Skylights call, which takes the king up by its own fight (js/skycall.js) and brings him back to the floor it found him on; the king at the Cut's mouth and
   at Third Lamp's north end (js/highway3.js, js/highway3n.js), where he is no guest while he waits. */
'use strict';
(function () {
  var D = window.D16, M = D.mines, HW = D.highway, R = D.roam, SK = D.solskaft;
  if (!HW || !SK || !HW.PETITION || !HW.RAID || !HW.CONSULT) return;
  var PT = HW.PETITION, RD = HW.RAID, CS = HW.CONSULT, GW = HW.GATEWAIT = {}, PLACE = { doors: 'the vault doors', stair: 'the stair' };
  // who stops together, in whose words, and the mission that has them walking ({at}: the vault doors, or the stair). The words on the open screen, each on their own face, the first time each
  // stops; after that a card's one line. (the seat's drafts: invented.json hwgw-wait-0101)
  GW.SETS = [
    { ids: ['pyro'], on: function (f) { return PT.kingAway(f); }, name: 'Pyro', who: 'pyro', row: 'stern', see: 'Pyro stops short of {at}.', say: '"Go on up. The road is down here, and so am I. I\'ll wait."' },
    { ids: ['ingrith'], on: function (f) { return CS.walking(f) || !!(f.ingrithWalks && !f.breachSealed); }, name: 'Ingrith', who: 'ingrith', row: 'weary', see: 'Ingrith stops short of {at} and opens the ledger against the wall.', say: '"I\'ve no business up there. I\'ll be here when you want the road."' },
    { ids: RD.TWO.slice(), on: function (f) { return !!(f.escortsOut && !f.raidWon); }, name: 'Brann and Hedda', many: true, who: 'hedda', row: 'command', see: 'Hedda stops short of {at}, and Brann with her.', say: '"We were sent to Third Lamp, not to Silverton. We\'ll hold here."' },
    { ids: ['halldor'].concat(PT.FOUR), on: function (f) { return PT.walking(f) || HW.escortDue(f); }, name: 'Halldor', who: 'halldor', row: 'grim', see: 'Halldor stops short of {at}, and his four with him.', say: '"I\'m no use to you up there in the sunshine. We\'ll wait."',
      see1: 'Halldor stops short of {at} and lets himself down against the wall.', say1: '"That\'s a good many steps, for one leg. I\'ll wait."' }
  ];
  GW.keeps = function (key) { return !!key && (HW.isFloor(key) || SK.isFloor(key)); };
  var four = function (ids) { return ids.indexOf(PT.FOUR[0]) >= 0; };
  GW.stopping = function (B) { return GW.SETS.filter(function (S) { return S.ids.some(function (id) { return M.hasGuest(B, id); }); }); };
  // they stop: out of the token, and into flags.guestsHeld. `only`: just the sets whose mission is on (a save made before this, loaded outside with them: nothing said)
  GW.hold = function (B, only) {
    var f = B.roam.flags, held = (f.guestsHeld && f.guestsHeld.who) || [], any = false;
    GW.stopping(B).forEach(function (S) {
      if (only && !S.on(f)) return; any = true;
      S.ids.filter(function (id) { return M.hasGuest(B, id); }).forEach(function (id) { // (one hurt is the same one hurt when they are back: his sheet kept as he stands. The rest come back whole, as they always have from a wait)
        var u = M.guestUnit(B, id), h = null; if (id === 'halldor' && !PT.walking(f)) { h = JSON.parse(JSON.stringify(u.src)); h.hp = Math.max(1, Math.min(h.maxhp, u.hp)); h.ko = false; }
        held = held.filter(function (w) { return w.id !== id; }).concat([h ? { id: id, h: h } : { id: id }]); M.guestOut(B, id);
      });
    });
    if (any) f.guestsHeld = { at: R.def.key, who: held };
    return any;
  };
  GW.due = function (f, key) { var H = f && f.guestsHeld; return !!(H && H.who && GW.keeps(key) && (key === H.at || key === SK.KEY || HW.isFloor(key))); };
  // they fall in: into the token of the floor just laid, each as its own mission sets them (who cannot be lost, which figure)
  GW.back = function (B) {
    var f = B.roam.flags, SV = D.save; if (!GW.due(f, R.def && R.def.key)) return;
    f.guestsHeld.who.forEach(function (w) { var s = w.h || null; if (!s && PT.FOUR.indexOf(w.id) >= 0) { s = SV.guest('trooper'); s.key = w.id; } M.guestIn(B, w.id, s || undefined); });
    delete f.guestsHeld; if (PT.walking(f)) PT.set(B); RD.set(B); CS.set(B);
  };
  GW.names = function (ids) { // ['Pyro and Halldor', more than one of them]
    var S = GW.SETS.filter(function (q) { return ids.indexOf(q.ids[0]) >= 0; }); return [S.map(function (q) { return q.name + (q.ids[0] === 'halldor' && four(ids) ? ' and his four' : ''); }).join(' and '), S.length > 1 || !!(S[0] && S[0].many) || four(ids)];
  };
  GW.backLine = function (f) { var n = GW.names(f.guestsHeld.who.map(function (w) { return w.id; })); return '{y}' + n[0] + '{/} ' + (n[1] ? 'have waited, and fall' : 'has waited, and falls') + ' in with you.'; };
  var setup0 = R.setup, go0 = M.go, cross0 = M.cross, from = function () { return R.def && R.def.key; };
  R.setup = function (B) {
    var out = setup0.apply(this, arguments), f = B.roam && B.roam.flags; if (!f || !R.def) return out;
    if (GW.keeps(R.def.key)) GW.back(B); else if (!(HW.SKYCALL && HW.SKYCALL.playing())) { var k = R.def.key; GW.hold(B, true); if (f.guestsHeld && f.guestsHeld.at === k) f.guestsHeld.at = SK.KEY; }
    return out;
  };
  var stop = function* (B, at) {
    var f = B.roam.flags, S = GW.stopping(B); if (!S.length) return; var told = f.guestsTold || (f.guestsTold = {}), fresh = S.filter(function (q) { return !told[q.who]; });
    B.roam.path = null; D.sfx('popup');
    if (fresh.length) yield* HW.scene(B, { name: PLACE[at].charAt(0).toUpperCase() + PLACE[at].slice(1), what: 'as far as they go' }, function* (sc) {
      for (var i = 0; i < fresh.length; i++) { var q = fresh[i], one = q.see1 && !PT.walking(f); yield sc.narr([(one ? q.see1 : q.see).replace('{at}', PLACE[at])]); yield sc.by(HW.WHO[q.who], [one ? q.say1 : q.say], q.row); }
    });
    fresh.forEach(function (q) { told[q.who] = 1; }); GW.hold(B);
    if (!fresh.length) { var n = GW.names(f.guestsHeld.who.map(function (w) { return w.id; })); B.card(R.wrap(['{y}' + n[0] + '{/} ' + (n[1] ? 'wait' : 'waits') + ' at ' + PLACE[at] + '.']), 240); yield 60; }
  };
  M.go = function* (B, key, at, face, lines, fall, o) {
    if (GW.keeps(from()) && !GW.keeps(key)) yield* stop(B, 'stair');
    if (GW.due(B.roam && B.roam.flags, key)) lines = (lines || []).concat([GW.backLine(B.roam.flags)]);
    return yield* go0.call(this, B, key, at, face, lines, fall, o);
  };
  M.cross = function* (B) { if (GW.keeps(from())) yield* stop(B, 'doors'); return yield* cross0.apply(this, arguments); };
})();
