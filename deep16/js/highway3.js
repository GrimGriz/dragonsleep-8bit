/* DEEP16 -- THE HIGHWAY, LEG THREE: its first stretch, from Second Lamp to the grimlocks' opening (2026-12-23, a cloud seat on Griz's word: "53% at lvl 7 is worth a playtest,
   can we push to main and build the leg to it and get in on live before i get back to the desktop?"). One floor (hw_leg3) on the road's own tables, laid by js/highway.js:
     his pour of 10-18: "Somewhere after the first lamp will be a cavernous passage opening on the south side ... near the opening, random encounters with grimlocks increases";
     12-22: "Leg three".
   Three hours on from Second Lamp the made road passes a broad natural opening in its west wall (the road's south-side caves stand west of it on every floor: the goblins', the
   gricks'), and the opening is the General's Cut (js/generalcut.js GC.MOUTH). THE KING walks leg three with the four and waits at the opening: he is not in the General's fight
   (the story review 7.4) -- his guest's place given up at the way in and taken back at the way out. The road's far end is not built: the north cut (Halldor's six, pinned) and
   Third Lamp are past it, and it says so and turns the party back, as Second Lamp's north end did till today. No save here; the last bed is Second Lamp's. */
'use strict';
(function () {
  var D = window.D16, M = D.mines, HW = D.highway, GC = D.generalCut, R = D.roam;
  if (!HW || !M || !GC || !R || !HW.LAMP2) return;
  HW.LEG3 = 'hw_leg3';
  var L3 = HW.LINES3 = { // (the seat's drafts, RULED 09-24 the drafts stand: invented.json hw3-leg-1223)
    marchN: 'Three hours on the made road, north. The lamp behind you goes small, then goes out of sight, and nothing ahead takes its place.',
    marchS: 'Three hours back down the made road, south, to the light of Second Lamp.',
    arrive: 'The third leg. The paving is sound here, but the dust on it is not: bare feet have been over it, a great many, and not long ago.',
    hello: 'The road runs on north. In the west wall, a little way up, the rock stands open.',
    tracks: 'Bare footprints in the road\'s dust, broad, long-toed, some of them small. They come out of the opening and they go back into it.',
    mouth: 'No seal, and no dwarf ever cut this. A cavern\'s throat opens off the south side of the road, broad enough for a wagon, and the air that comes out of it is warm.',
    north: 'The road goes on north, to the cut where Halldor\'s six are pinned, and Third Lamp past that. That is another day\'s march, and not this one.',
    into: 'You leave the paving, and the king\'s road goes quiet behind you.',
    out: 'The dark lets go of you, and there is paving under your feet again.',
    kingStays: 'Pyro stops where the paving does. "Someone holds the road behind you, or you\'ve no road to come back to. I\'ll be here."',
    kingBack: 'Pyro is where you left him, both maces across his knees. He counts you, and gets up.'
  };
  // the floor (30 x 44): the road's four squares x 20-23, its shoulders, and the opening on the west side at y 17-25, running back to x 5; a seeded edge, the same every load
  function noise(x, y) { var s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); }
  HW.ROWS[HW.LEG3] = (function () {
    var rows = [];
    for (var y = 0; y < 44; y++) {
      var r = '', w = y < 3 || y > 40 ? 1 : 2 + (noise(1, y) > 0.6 ? 1 : 0), e = y < 3 || y > 40 ? 1 : 2 + (noise(2, y) > 0.6 ? 1 : 0);
      for (var x = 0; x < 30; x++) {
        var half = 2 + (x - 5) * 0.2, inMouth = x >= 5 && x < 20 && Math.abs(y - 21) <= half + (noise(x, 5) > 0.6 ? 1 : 0);
        r += x >= 20 && x <= 23 ? '=' : (x >= 20 - w && x < 20) || (x > 23 && x <= 23 + e) ? '.' : inMouth ? (x > 7 && x < 17 && Math.abs(y - 21) >= half && noise(x, y) > 0.55 ? (noise(y, x) > 0.5 ? 'P' : 'r') : '.') : '#';
      }
      rows.push(r);
    }
    return rows;
  })();
  HW.ROADS.push(HW.LEG3);
  HW.ZONE[HW.LEG3] = 'hw3cut'; // ("near the opening, random encounters with grimlocks increases": content/encounters.json)
  HW.HELLOS[HW.LEG3] = L3.hello; HW.ARRIVE[HW.LEG3] = L3.arrive; HW.NORTH[HW.LEG3] = L3.north;
  HW.MAPX[HW.LEG3] = function (cx) {
    cx.trig.push({ id: 'hw3Tracks', rect: [20, 30, 4, 1], on: 'step', script: 'hw:sign', text: L3.tracks, once: true });
    cx.trig.push({ id: 'hw3Mouth', rect: [16, 17, 1, 9], on: 'step', script: 'hw:sign', text: L3.mouth, once: true });
    cx.trig.push({ id: 'hw3Cut', rect: [5, 17, 1, 9], on: 'step', script: 'hw2:grimin' });
  };
  HW.FLOORX[HW.LEG3] = function (def) { def.rubble = true; };
  HW.WHEREX[HW.LEG3] = function (t) { return t.x < 17 ? 'the opening in the rock' : t.y <= 14 ? 'the made road, north' : t.y >= 30 ? 'the made road, south' : 'the made road by the opening'; };
  M.FLOORS[HW.LEG3] = { src: HW.LEG3, own: true, map: HW.map(HW.LEG3), door: HW.LEG3, place: 'The Highway', sub: 'the third leg, by the opening', save: false, clock: true, iso: true,
    rate: { squaresPerHour: 500, fightHours: 0.25 }, phase: function () { return 'dark'; }, phaseLine: function () { return ''; },
    gates: { south: [21, 42, [0, -1]], cut: [7, 21, [1, 0]], north: [21, 1, [0, 1]] } };
  HW.NEXT[HW.LAMP2].north = { key: HW.LEG3, at: [21, 42, [0, -1]], hours: HW.MARCH2, lines: [L3.marchN] };
  HW.NEXT[HW.LEG3] = { south: { key: HW.LAMP2, at: [25, 1, [0, 1]], hours: HW.MARCH2, lines: [L3.marchS] }, north: null }; // (the north cut and Third Lamp: another day)
  HW.NEXT[GC.CUT] = { south: { key: HW.LEG3, at: [7, 21, [1, 0]], hours: 0.1, lines: [L3.out] }, north: null };
  HW.SCRIPTS2['hw2:grimin'] = function* (B) {
    if (HW.kingWalks(B)) { B.roam.flags.pyroWaits = 1; D.sfx('popup'); B.card(R.wrap([L3.kingStays]), 360); yield 60; M.guestOut(B, 'pyro'); }
    yield* M.pass(B, 0.1);
    yield* M.go(B, GC.MOUTH.key, GC.MOUTH.at.slice(), GC.MOUTH.face.slice(), [L3.into]);
  };
  // the king again: on any floor of the road but the Cut's two (its own south end is the way back, before the march carries the party's guests over)
  var trigger3 = M.trigger;
  M.trigger = function* (B, trig, at) {
    var key = R.def && R.def.key, f = B.roam && B.roam.flags;
    if (f && f.pyroWaits && trig.script === 'hw:back' && key === GC.CUT) { delete f.pyroWaits; M.guestIn(B, 'pyro'); B.card(R.wrap([L3.kingBack]), 300); yield 30; }
    yield* trigger3.apply(this, arguments);
  };
})();
