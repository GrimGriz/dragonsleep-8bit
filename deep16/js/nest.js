/* DEEP16 -- THE NEST, past the neck of the north cut (2026-12-23, the road seat on the road to Deepholm's door; cloud-notes/road-to-deepholm/PLAN.md 4, QUEUE item 7).
     hw_nest   from the neck (js/pinned.js, HW.PIN.NECK) a gallery of cocoons, then the first game's nest square for square (content/maps/nest.json), and behind where she stands a
               passage on north with a draught in it. HW.NEXT.hw_nest.north is null: the giant's cut (QUEUE item 18) is laid there
   His rulings: "in back broodmother" (10-14); "restore the halldor bit, my apologies" (10-14, last: Halldor and four of his with the party, not the king). The first game's scene
   (first/js/deep.js S.brood, S.cocoon), its words by R.say8; the rest is the seat's, NS.L.
     THE NECK opens with Halldor in the party, or once the nest is done.
     THE FIGHT, on the floor: the broodmother and NS.FOES' phase spiders. Nobody of the five can die in it (js/petition.js, `fated`). SIZED by the DMG for the nine who stand in it at
       7, 6 and 4: the four's lines at 1.4 for their maximum hit dice (his 12-23 word), her and six are 6,500 XP x 2 = 13,000, just at DEADLY (12,920); QUEUE item 19, dev/nest-probe.py. Left by the south, she keeps to her chamber: fought again whole.
     AFTER: the draught nobody felt before ("She was in front of it"), which is how the drow come up (PLAN, the one idea). Halldor takes his own home: nestCrushed, nestHome.
     THE COCOONS: three of them the lost patrol's gear, opened once it is done. */
'use strict';
(function () {
  var D = window.D16, DS = window.DS, M = D.mines, HW = D.highway, R = D.roam, T = D.town, SK = D.solskaft, PT = HW && HW.PETITION, PN = HW && HW.PIN;
  if (!PT || !PN) return;
  var NS = HW.NEST = { KEY: 'hw_nest', HOURS: 0.25, TOP: 2, FLAG: 'nestCrushed',         // (TOP: the first game's row 0 is this floor's row 2)
    HER: [10, 6], LINE: [6, 14, 12, 1], SPIDERS: 6,
    FOES: [['broodmother', 10, 6], ['phasespider', 6, 9], ['phasespider', 15, 9], ['phasespider', 4, 11], ['phasespider', 18, 10], ['phasespider', 10, 10], ['phasespider', 13, 8], ['phasespider', 8, 11]],
    SEATS: { halldor: [9, 13], hwst1: [7, 13], hwst2: [15, 13], hwst3: [13, 13], hwst4: [5, 13] },
    LOOT: { '3,9': 'diamond', '19,10': 'greaterpotion', '16,5': 'dwarfplate' } };
  var L = NS.L = { // (the seat's drafts, RULED 09-24 the drafts stand: invented.json hwns-*-1223)
    up: 'Past the neck the rock is rough and close, and the floor gives a little underfoot. It is silk, years of it, trodden flat.',
    down: 'Back down through the neck, and the crates, and somebody\'s lamp.',
    arrive: 'They hang on both sides, wall to wall, each about as long as a dwarf. Halldor\'s four stop talking.',
    arriveAfter: 'The cocoons hang where they hung. Nothing in the walls answers your boots.',
    hello: 'The gallery goes on north, between them, to somewhere wider.', helloAfter: 'The nest, and nobody\'s now.',
    names: ['Halldor is reading the cocoons as he goes by them, the way you would read a wall of names. At the fourth he puts two fingers to his helm and goes on.', '"Two seasons back. Haki\'s patrol. We wrote them down as lost to the water."'],
    keepBack: 'Nothing follows you down the gallery. Behind you something large settles itself again, and the small ones go quiet.',
    again: '"She\'s healed. So have we. Same as before, and this time nobody stands under the wall."',
    draught: 'There is a wind on your face. It is cold, and it comes from the back of the chamber, where she was, out of a gap in the rock none of you had seen.',
    draughtH: ['"That was not there before."', '"It was. She was in front of it."'],
    walk: 'They go out the way they came, slowly, one of them at each cocoon with a bit of chalk. You can hear Halldor saying the names to the one who is writing.',
    north: 'The gap goes on north, two dwarves wide and going down, and the cold comes up it. Nobody dug this. That is another day\'s dark.',
    kingWell: '"Well? He says it was nothing. He says you stood about." The king waits, and you tell him. He laughs once, at the right place, and then he doesn\'t. "Haki\'s lot. I\'ll go up and tell them at the stone myself."',
    kingAfter: '"Rest. You\'ve got spider on you, and it doesn\'t come off with talk."'
  };
  // the floor, 24 x 30: the passage behind her y 0-2, the first game's rows 1-13 at y 3-15, the gallery y 16-29 down to the neck
  HW.LEGEND.c = 'cocoon'; if (!M.LAY.cocoon) M.LAY.cocoon = ['k'];
  HW.ROWS[NS.KEY] = (function () {
    var src = DS.DATA.maps.nest.rows, rows = ['############..##########', '############..##########', '###########...##########'];
    for (var y = 1; y <= 13; y++) rows.push(src[y].replace(/Q/g, 'c').replace(/b/g, 'r'));
    return rows.concat(['########c....c##########', '########......##########', '#######c.....c##########', '#######.......##########', '########......##########', '########c....c##########', '#########....###########', '########c....c##########', '########.....###########', '#########....###########', '#########c...###########', '##########..############', '##########..############', '##########..############']);
  })();
  var here = function () { return !!(R.def && R.def.key === NS.KEY); }, done = function (f) { return !!(f && f[NS.FLAG]); };
  NS.COCOONS = []; HW.ROWS[NS.KEY].forEach(function (r, y) { for (var x = 0; x < r.length; x++) if (r.charAt(x) === 'c') NS.COCOONS.push([x, y]); });

  // ---------------------------------------------------------------- the tables
  HW.ROADS.push(NS.KEY);
  HW.HELLOS[NS.KEY] = L.hello; HW.ARRIVE[NS.KEY] = L.arrive; HW.NORTH[NS.KEY] = L.north;
  HW.FLOORX[NS.KEY] = function (def, f) { def.rubble = true; def.bones = [[12, 8], [6, 11], [18, 12]]; HW.HELLOS[NS.KEY] = done(f) ? L.helloAfter : L.hello; HW.ARRIVE[NS.KEY] = done(f) ? L.arriveAfter : L.arrive; };
  HW.MAPX[NS.KEY] = function (cx) {
    cx.trig.push({ id: 'hwBrood', rect: NS.LINE.slice(), on: 'step', script: 'hw2:brood', cond: '!flag:' + NS.FLAG });
    cx.trig.push({ id: 'hwNestNames', rect: [7, 21, 7, 1], on: 'step', script: 'hw2:nestNames', cond: '!flag:' + NS.FLAG + ' & !flag:nestNames' });
    NS.COCOONS.forEach(function (q) { var id = 'hwCocoon' + q.join('_'); cx.trig.push({ id: id, rect: [q[0], q[1], 1, 1], on: 'use', script: 'hw2:cocoon', at: q.slice() }); HW.USE_NAMES[id] = 'a cocoon'; });
  };
  HW.WHEREX[NS.KEY] = function (t) { return t.y <= 2 ? 'the gap behind her chamber' : t.y <= 14 ? 'the nest' : 'the gallery of cocoons'; };
  M.FLOORS[NS.KEY] = { src: NS.KEY, own: true, map: HW.map(NS.KEY), door: NS.KEY, place: 'The Nest', sub: 'past the neck of the north cut', save: false, clock: true, iso: true,
    rate: { squaresPerHour: 500, fightHours: 0.25 }, phase: function () { return 'dark'; }, phaseLine: function () { return ''; }, gates: { south: [10, 28, [0, -1]], back: [12, 1, [0, 1]] } };
  HW.NEXT[NS.KEY] = { south: { key: PN.KEY, at: [10, 6, [0, 1]], hours: NS.HOURS, lines: [L.down] }, north: null }; // (north: the giant's cut, item 18, js/warway.js)
  if (HW.WAR && HW.WAR.fromNest && HW.WAR.joinNest) { HW.NEXT[NS.KEY].north = HW.WAR.fromNest; HW.WAR.joinNest([12, 1, [0, 1]]); } // (the gap behind her and the cut's south end, one way: the caves lane's hooks)
  // the neck, open
  NS.open = function (B) { var f = B.roam.flags; return done(f) || PT.walking(f) && M.hasGuest(B, 'halldor'); };
  var neck0 = HW.SCRIPTS2['hw2:neck'];
  HW.SCRIPTS2['hw2:neck'] = function* (B) { if (!NS.open(B)) { yield* neck0.apply(this, arguments); return; } yield* M.pass(B, NS.HOURS); yield* M.go(B, NS.KEY, [10, 28], [0, -1], [L.up]); };
  // the relief goes home with them: the neck wants no holding after
  PN.FOLK.forEach(function (p) { if (/^hw(sgt|rel)/.test(p.id)) { var w0 = p.when; p.when = function (f) { return w0(f) && !done(f); }; } });

  // ---------------------------------------------------------------- SHE IS SEEN before she is fought: a figure in the chamber, nobody's to talk to
  var people0 = T.people;
  T.people = function (B) {
    people0.apply(this, arguments); if (!here() || done(B.roam && B.roam.flags)) return;
    var u = B.makeFoe({ id: 'hwbroodseen', kind: 'broodmother', at: NS.HER.slice(), side: 'party', ally: true }); u.npc = 'hwbroodseen'; u.look = true; u.bystander = true; u.noArea = true; u.onCounter = true; u.attacks = {}; u.anim = 'idle'; u.animT = B.t; u.facing = D.spr.facingFor(0, 1); B.units.push(u);
    if (D.spr && D.spr.prefetch) D.spr.prefetch([u.sheet, 'phasespider_p1', 'trooper_p1']);
  };
  var unseen = function (B) { B.units = B.units.filter(function (u) { return u.npc !== 'hwbroodseen'; }); D.grid.setup(B.map, B.units); B.cache = null; };
  var relay = function* (B, at) { var t = B.roam.token, q = at || [t.x, t.y]; if (B.roam.hour == null) B.roam.hour = M.hourNow(R.q, B); yield* M.go(B, NS.KEY, q, B.roam.fw ? B.roam.fw.slice() : [0, -1], [], null, { quiet: true }); };

  HW.SCRIPTS2['hw2:nestNames'] = function* (B) {
    var f = B.roam.flags; if (f.nestNames || !M.hasGuest(B, 'halldor')) return; f.nestNames = 1; B.roam.path = null; D.sfx('popup');
    yield* HW.scene(B, { name: 'Halldor Silversands', what: 'in the gallery' }, function* (sc) { yield sc.narr([L.names[0]]); yield sc.by(HW.WHO.halldor, [L.names[1]], 'hushed'); });
  };

  // ---------------------------------------------------------------- THE FIGHT
  NS.last = null;
  HW.brood = function* (B) {
    var R0 = B.roam, f = R0.flags, Gu = D.gulch; if (done(f)) return;
    if (f.broodWon) { yield* HW.broodAfter(B); return; }
    R0.path = null; R0.token.anim = 'idle'; R0.token.animT = B.t; D.sfx('popup'); PT.set(B);
    var first = !f.broodSeen, hall = M.hasGuest(B, 'halldor'); f.broodSeen = 1;
    yield* HW.scene(B, { name: 'The broodmother', what: 'in her chamber', look: NS.HER, cast: [NS.FOES[0]], fight: true }, function* (sc) {
      if (first) { yield sc.narr([].concat(R.say8('deep.broodSee'))); if (hall) yield sc.by(HW.WHO.halldor, [R.say8('deep.broodHalldor')], 'grim'); }
      else if (hall) yield sc.by(HW.WHO.halldor, [L.again], 'grim');
    });
    unseen(B);
    var spec = NS.FOES.slice(0, 1 + NS.SPIDERS);
    var set = NS.last = { list: spec.map(function (q) { return q[0]; }), at: NS.HER.slice(), how: 'out of the walls', flag: 'broodWon', trig: ['hwBrood'], music: 'thinwalls', line: R.say8('deep.broodIntro'),
      place: function (B2, placed) { if (Gu && Gu.placeOn) Gu.placeOn(B2, placed, spec, 3); placed.forEach(function (u) { if (u.kind === 'phasespider') u.ethereal = true; }); set.placed = placed.map(function (u) { return u.kind + '@' + u.x + ',' + u.y; }); },
      onSpill: function (B2) { // (Halldor and his four fan out along the chamber's mouth, in front of the party)
        Object.keys(NS.SEATS).forEach(function (k) { var u = M.guestUnit(B2, k), q = NS.SEATS[k]; if (!u || !D.grid.canStand(u, q[0], q[1])) return; u.x = q[0]; u.y = q[1]; u.tween = null; u.facing = D.spr.facingFor(0, -1); }); D.grid.setup(B2.map, B2.units); B2.cache = null;
      } };
    yield* M.inPlace(B, 'hwbrood', set);
    if (R0.mode === 'over') return;
    if (!f.broodWon) { R.dropGroups(B); B.card(R.wrap([L.keepBack]), 360); yield 60; yield* relay(B, [10, 27]); return; }
    yield* HW.broodAfter(B);
  };
  HW.SCRIPTS2['hw2:brood'] = function* (B) { yield* HW.brood(B); };
  HW.broodAfter = function* (B) {
    var f = B.roam.flags, Cn = D.counter, hall = M.hasGuest(B, 'halldor');
    yield* HW.scene(B, { name: 'Halldor Silversands', what: 'in the nest' }, function* (sc) {
      yield sc.narr([].concat(R.say8('deep.broodDone'))); yield sc.narr([L.draught]);
      if (!hall) return;
      yield sc.by(HW.WHO.halldor, [L.draughtH[0]], 'hushed'); yield sc.by(HW.WHO.halldor, [L.draughtH[1]], 'grim');
      yield sc.by(HW.WHO.halldor, [].concat(R.say8('deep.nestHome')), 'grateful');
    });
    f[NS.FLAG] = 1; f.nestHome = 1; delete f.halldorWaits;
    if (Cn && Cn.renown && Cn.state) { var rl = Cn.renown(Cn.state(B), 1, 'renown.nest'); NS.renown = rl; if (rl) B.card(R.wrap([].concat(rl)), 240); }
    if (hall) { // (seen: the five out by the gallery, one after another)
      var t = B.roam.token, us = ['halldor'].concat(PT.FOUR).map(function (k, i) {
        var at = NS.SEATS[k].slice(), u = B.makeFoe({ id: 'hwgo' + i, kind: 'trooper', at: at, side: 'party', ally: true }); u.name = i ? 'A trooper of the garrison' : 'Halldor Silversands'; u.look = true; u.npc = 'hwgo' + i; u.bystander = true; u.noArea = true; u.attacks = {}; u.sheet = i ? 'trooper_p1' : 'halldor_p2'; u.anim = 'idle'; u.animT = B.t; return u;
      });
      PT.leave(B); us = us.filter(function (u) { return !(u.x === t.x && u.y === t.y) && D.grid.canStand(u, u.x, u.y); }); us.forEach(function (u) { B.units.push(u); }); D.grid.setup(B.map, B.units); B.cache = null;
      B.card(R.wrap([L.walk]), 360); NS.walked = yield* PN.file(B, us, [[11, 24], [12, 24]], 1, true);
    }
    yield* relay(B);
  };
  // the cocoons (the first game's S.cocoon: its three things in the same three)
  HW.SCRIPTS2['hw2:cocoon'] = function* (B, trig) {
    var f = B.roam.flags, q = trig.at, k = 'nestCocoon' + q.join('_'), it = NS.LOOT[q.join()]; D.sfx('popup');
    if (!done(f)) { B.card(R.wrap([R.say8('deep.cocoonBusy')]), 240); yield 20; return; }
    if (f[k]) { B.card(R.wrap([R.say8('deep.cocoonDone')]), 240); yield 20; return; }
    f[k] = 1; if (!it) { B.card(R.wrap([R.say8('deep.cocoonDead')]), 300); yield 20; return; }
    R.give(B, it, 1, 'the lost patrol'); D.sfx('chest'); B.card(R.wrap([R.say8('deep.cocoonGear'), '{y}' + DS.DATA.items[it].name + '{/} to the pack.']), 420); yield 20;
  };

  // ---------------------------------------------------------------- Sólskaft after it: Halldor in the yard, the king who wanted to hear it from them
  PT.YARD.halldorAfter = [33, 20];
  PT.FOLK.halldorAfter = { key: SK.CART, dir: 'down', sheet: 'halldor_p2', job: 'Halldor Silversands', when: function (f) { return !!f.nestHome; } };
  var fire0 = T.fire;
  T.fire = function* (B, trig) {
    var f = (B.roam && B.roam.flags) || {}, id = trig && trig.town === 'talk' && R.def && SK.isFloor(R.def.key) ? trig.npc : null;
    if (id === 'halldorAfter') { yield* HW.scene(B, { name: 'Halldor Silversands', what: 'in the yard' }, function* (sc) { yield sc.by(HW.WHO.halldor, [].concat(R.say8('deep.halldorAfter')), 'idle'); }); return; }
    if (id === 'pyro' && done(f) && !f.wordBelow && !SK.shutBy(f) && f.pyroTrusts) {
      var first = !f.kingHeardNest; f.kingHeardNest = 1;
      yield* HW.scene(B, { name: 'Pyro', what: 'at the vault doors' }, function* (sc) { yield sc.by(HW.WHO.pyro, [first ? L.kingWell : L.kingAfter], first ? 'grieved' : 'attentive'); }); return;
    }
    yield* fire0.apply(this, arguments);
  };
})();
