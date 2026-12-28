/* DEEP16 -- AFTER THE RAID: what Pyro orders, and what of it the party sees (2026-12-23, the caves lane on the road to Deepholm's door; cloud-notes/road-to-deepholm/PLAN.md "After the
   raid", QUEUE item 24). Griz, 12-23: "consider what pyro would order done in response to the raid and how much of that a player would see".
     THE CLOCK     raidT, THE WORLD's hour the lamp was won back (set at the first floor laid after it, for a save from before this file). Three flags follow it and stay set:
                   raidDay1 (AR.H.day1 hours, or any long rest begun after it), raidDay2, raidDay3. A test door has no clock: &flags=raidWon,raidDay1 and so on
     THE SAME HOUR the drow laid in a row by the north way out, two crates still where the fight left them, Geir under a cloak with a lamp by him once the party has been to him
     DAY ONE       the relief at Third Lamp, a sergeant and two; the crates back in rows; two crossbows at the hole in the wide seal, who count the party in and out
     DAY TWO       Geir and the lad from the south watch go home on litters, up the road: met once, on hw_sealroad or hw_ncut (AR.litters). The names on the wall have one more
     DAY THREE     a gate in the hole: DRAWN ONLY. It stops nobody: no square of it is shut, and it stands open whenever the party is near it. Second Lamp has two more; the neck in the
                   north cut is walled, with a barred door in the wall that is opened for them
     THE KING      one thing, once, at his vault doors
   He orders no reprisal. No warden is named. */
'use strict';
(function () {
  var D = window.D16, DS = window.DS, M = D.mines, HW = D.highway, R = D.roam, T = D.town, SK = D.solskaft, iso = D.iso;
  if (!HW || !HW.RAID || !HW.WAR || !HW.WORD || !HW.PIN || !SK) return;
  var N3 = HW.N3, RD = HW.RAID, WR = HW.WAR, PN = HW.PIN, L3 = HW.LAMP3, L2 = HW.LAMP2, WHO = HW.WHO;
  var AR = HW.AFTER = { H: { day1: 12, day2: 48, day3: 72, gone: 144, back: 48 }, ROW: [[13, 29], [13, 30]], LOOSE: [[8, 40], [14, 41]], GUARDS: [[25, 22], [28, 22]], GATE: [26, 15, 3, 1], PASS: { hw_sealroad: [20, 28, 4, 1], hw_ncut: [20, 26, 4, 1] } };
  var L = AR.L = { // (the seat's drafts, RULED 09-24 the drafts stand: invented.json hwar-*-1223)
    row: 'The drow, laid side by side by the way north, their own silk drawn over them. Nobody has gone through their pockets. That waits for Ingrith and the ledger.',
    loose: 'A crate of the season\'s stores, on its side where the fight left it.',
    sgt: ['"Relief. He said five days, and then he said one, and we were down here before he\'d finished saying it."', '"Nobody goes in after them. That\'s the order. We put a light on the hole and we look at it."'],
    sgtKnife: '"He had this on him, under the other one. It isn\'t issue. You were first to him, so you can have the carrying of it."',
    r1: ['"Watches by fours, both ways, all night. He wants to hear about it if a stone falls."'],
    r2: ['"He told us off by name at the wheel. All of us. He\'s never done that."'],
    names: 'The longest line of names on the road, and the last of them is so new that there is dust under it. GEIR SILVERSANDS. Somebody has cut it who does not do this often, and has taken a great deal of trouble.',
    guardA: ['"We don\'t go in. We don\'t let it come out. Anybody who wants to walk in there on purpose, that\'s their own look-out, and I\'ll count you."'],
    guardB: ['"I\'ve been looking at it since I came on. It\'s only a hole. I tell it so."'],
    guardGate: ['"Ingrith had it hung. She\'d have had it bricked, but she looked in the ledger and you were down as going in and out. So it opens."', '"The runes go on when there\'s nobody left to come back."'],
    countIn: '"{n} in," says one of the crossbows, and chalks it on the wall.',
    countOut: '"{n} out." The crossbow with the chalk rubs out a mark with his thumb. He looks as if he has been waiting to.',
    gate: 'Flat iron bars across the hole from wall to wall, new, with the hammer-marks still bright. It is on the latch. A crossbow puts out a hand and swings it for you.',
    see: 'There is a light coming down the road from the north, low, at a walk. Four dwarves, two and two, and two litters between them with cloaks drawn over. There is a hammer laid on the first cloak.',
    seeN: 'There is a light on the road behind you, low, at a walk. Four dwarves, two and two, and two litters between them with cloaks drawn over. There is a hammer laid on the first cloak.',
    front: '"That\'s Geir in front. The other\'s the lad from the south hall. He was at his post. He was facing the wrong way, that\'s all. It came from behind him."',
    pair: ['Hroar and Sif are walking behind the second one.', '"There\'s a wheel," says Hroar. "It would have been an hour. The king said no. He said the dead ride up this road, and he said it as if somebody had argued."'],
    pairSif: '"We\'re only seeing him home. Then we\'re coming back. Somebody has to tell the new ones how he liked it."',
    plain: '"There\'s a wheel. It would have been an hour. The king said no: the dead ride up this road."',
    aside: 'You step off the paving. It is their road.',
    gone: 'They don\'t hurry and they don\'t look round. It takes some time for the light to go.',
    thyra: ['"Geir went by us on a litter. We stood the whole bay out for him, Gudrun and all."', '"I\'ve two more than I had and I\'m told there are four to come. Properly held, he says. As if we\'d been holding it some other way."'],
    n1: ['"New. I was on the falls. It\'s drier here."'], n2: ['"We walk down as far as the big seal now, and back. In fours. It\'s a good long way to say nothing in."'],
    wall: 'Dressed stone, breast high and going up, across the neck where the crates were. In the middle of it is a low iron door, hung before the wall is finished, with the bar on this side.',
    wallIn: 'A trooper lifts the bar and puts her shoulder to the door. "Knock when you want it. Three, and then one."',
    wallOut: 'Three, and then one. The bar goes up on the other side.',
    toldHere: '"There ought to be somebody here who knew what he sounded like," says Hroar. "So that\'s us."',
    bar: ['"It\'ll be up to the roof by the week\'s end. The door was his idea. He says people will go in there whatever you build, and they ought to be able to knock."'],
    king: ['"I sent nine to that lamp." Pyro is looking at the door and not at you. "I can tell you how many of them I\'ve got left. I can tell you their names in the order they went down the road."', '"And I was at a door." He puts his hand flat on it. "It\'s a good door. Go on. I\'ll not say it twice."']
  };
  var won = function (f) { return !!(f && f.raidWon); }, d1 = function (f) { return won(f) && !!f.raidDay1; }, d2 = function (f) { return won(f) && !!f.raidDay2; }, d3 = function (f) { return won(f) && !!f.raidDay3; };
  var clock = function () { var W = D.world, S = W && W.state && W.state(), H = D.house; return H && H.playing && S && S.t != null ? S.t : null; };
  AR.stage = function (f) { return !won(f) ? 0 : d3(f) ? 4 : d2(f) ? 3 : d1(f) ? 2 : 1; };
  AR.tick = function (f) {
    if (!won(f)) return; var t = clock();
    if (t != null) { if (f.raidT == null) f.raidT = t; var h = t - f.raidT; if (h >= AR.H.day1) f.raidDay1 = 1; if (h >= AR.H.day2) f.raidDay2 = 1; if (h >= AR.H.day3) f.raidDay3 = 1; if (h >= AR.H.gone && !f.littersMet) f.littersGone = 1; if (f.littersMet && f.littersT == null) f.littersT = t; if (f.littersGone || f.littersT != null && t - f.littersT >= AR.H.back) f.pairBack = 1; }
    if (f.raidDay3) f.raidDay2 = 1; if (f.raidDay2) f.raidDay1 = 1;
  };
  var floor0 = M.floor; M.floor = function (key, q, flags) { AR.tick(flags); return floor0.apply(this, arguments); };
  // the two on the road are due: from day two till they are met, or have gone by unseen
  AR.due = function (f) { return d2(f) && !f.littersMet && !f.littersGone; };
  // Hroar and Sif, once they have been told how he was found: the barracks till the relief goes, the lamp, the road with him, and the lamp again
  AR.pairAt = function (f) { return !won(f) || f.raidAlone || !f.geirTold || !d1(f) ? null : d2(f) && !f.pairBack ? 'road' : 'lamp'; }; // (away from the hour the litters leave till two days after they were met, or were due)

  // a long rest anywhere is a night: the relief is down by the morning (before the page's own SAVE, so the save has it)
  var H = D.house;
  if (H && H.sleepOnFloor) { var sleep0 = H.sleepOnFloor; H.sleepOnFloor = function* (B, o) {
    var f = B.roam.flags, was = AR.stage(f); if (won(f) && !(o && o.noLong)) f.raidDay1 = 1;
    yield* sleep0.apply(this, arguments); if (D.top() !== B || !R.def) return; AR.tick(f);
    if (AR.stage(f) !== was && [L3, L2, N3.SEAL, PN.KEY].indexOf(R.def.key) >= 0 && B.roam.mode !== 'over') yield* relay(B); // (they wake to it)
  }; }
  if (H && H.longRest) { var long0 = H.longRest; H.longRest = function () { var out = long0.apply(this, arguments), f = H.cur && H.cur.flags; if (won(f)) f.raidDay1 = 1; return out; }; } // (THE WORLD's camp)
  var relay = function* (B) { var t = B.roam.token; if (B.roam.hour == null) B.roam.hour = M.hourNow(R.q, B); yield* M.go(B, R.def.key, [t.x, t.y], B.roam.fw ? B.roam.fw.slice() : [0, -1], [], null, { quiet: true }); };
  var face = function (B, id) { var u = B.units.filter(function (x) { return x.npc === id; })[0], t = B.roam.token; if (u && !u.holdFacing) u.facing = D.spr.facingFor(t.x - u.x, t.y - u.y); };

  // ================================================================ THIRD LAMP
  var troop = function (nm) { return { name: nm, sheet: 'pt_dwarf', side: 'right', row: 'trooper' }; };
  Object.assign(WHO, { hw3sgt: { name: 'The relief\'s sergeant', sheet: 'pt_dwarf', side: 'right', row: 'sergeant' }, hw3rel1: troop('A trooper of the relief'), hw3rel2: troop('A trooper of the relief'), hroarBack: WHO.hroar, sifBack: WHO.sif,
    hw2new1: troop('A trooper, new to the lamp'), hw2new2: troop('A trooper, new to the lamp'), holeA: troop('A crossbow of the relief'), holeB: troop('A crossbow of the relief'), bearer: troop('One of the bearers') });
  HW.FOLK3.forEach(function (p) { if (p.id !== 'geirDead') return; var w0 = p.when; p.when = function (f) { return w0(f) && !d2(f); }; }); // (gone home)
  var pairLamp = function (f) { return AR.pairAt(f) === 'lamp'; };
  HW.FOLK3.push({ id: 'hw3sgt', at: [9, 38], dir: 'right', kind: 'trooper', sheet: 'drillsergeant_p1', job: 'The relief\'s sergeant', when: d1 }, { id: 'hw3rel1', at: [14, 41], dir: 'down', kind: 'trooper', sheet: 'trooper_p1', job: 'A trooper of the relief', when: d1 },
    { id: 'hw3rel2', at: [9, 28], dir: 'up', kind: 'trooper', sheet: 'trooper_p1', job: 'A trooper of the relief', when: d1 }, { id: 'hroarBack', at: [8, 34], dir: 'right', kind: 'trooper', sheet: 'folkdwarf_survivor_p1', job: 'Hroar, of Third Lamp', when: pairLamp }, { id: 'sifBack', at: [18, 38], dir: 'down', kind: 'trooper', sheet: 'sif_p1', job: 'Sif, of Third Lamp', when: pairLamp });
  Object.assign(HW.WORDS3, { hw3sgt: L.sgt, hw3rel1: L.r1, hw3rel2: L.r2, hroarBack: ['"They ask me where things are. I know where everything is. I hadn\'t noticed."'], sifBack: ['"I\'ve the south hall. I asked for it."'] });
  RD.L.after = ['"With the relief," says Hroar. "They said five days. The king\'s made it one. We\'ve packed."'];
  ['hroar', 'sif'].forEach(function (k) { var P = HW.PETITION.FOLK[k + 'Bunk'], w0 = P.when; P.when = function (f) { return w0(f) && !AR.pairAt(f); }; });
  // the same hour's crates, not yet put back (js/raid.js's own dress for the lamp won back is the rows)
  HW.FIT.hw_lamp3_night = HW.FIT.hw_lamp3_ours.concat(AR.LOOSE.map(function (q, i) { return { id: 'loose' + i, k: 'skcart_p1', cells: ['crate_low'], at: q.slice(), stand: 'a crate, on its side' }; }));
  // (drawn, art-wanted 153, tools/hwafter-sheet.py: that night the drow in their row under their silk; from the relief on, the season's stores corded and ticked where two of the crates stood)
  var AF = 'lamp3after_p1'; HW.FIT.hw_lamp3_night.push({ id: 'row', k: AF, cells: ['drow_row'], at: AR.ROW[0].slice(), foot: [1, 2], flat: true });
  HW.FIT.hw_lamp3_after = HW.FIT.hw_lamp3_ours.filter(function (f) { return f.id !== 'store1'; }).map(function (f) { return f.id === 'store2' ? Object.assign({}, f, { k: AF, cells: ['stores_back'], foot: [1, 2] }) : f; });
  ['FACES', 'DRESSED', 'DRESS_MORE'].forEach(function (t) { if (HW[t] && HW[t][L3]) HW[t].hw_lamp3_night = HW[t].hw_lamp3_after = HW[t][L3]; });
  // Geir, once they have been to him: the garrison's cloak over him and a lamp at his head that night, and on his litter with the hammer once the relief is down
  AR.geirSheet = function (f) { return !won(f) || !f.knifeTaken ? null : d1(f) ? 'hwgeirlitter_p1' : 'hwgeircloak_p1'; };
  var fx3 = HW.FLOORX[L3], map3 = HW.MAPX[L3];
  HW.FLOORX[L3] = function (def, f) { fx3.apply(this, arguments); if (AR.stage(f) === 1) { def.hwDress = 'hw_lamp3_night'; } else if (d1(f)) def.hwDress = 'hw_lamp3_after'; };
  HW.MAPX[L3] = function (cx) {
    map3.apply(this, arguments); var f = cx.flags || {}; if (!won(f)) return;
    if (AR.stage(f) === 1) { AR.ROW.forEach(function (q, i) { cx.trig.push({ id: 'arRow' + i, rect: q.concat([1, 1]), on: 'use', script: 'hw:sign', text: L.row }); }); AR.LOOSE.forEach(function (q, i) { cx.trig.push({ id: 'arLoose' + i, rect: q.concat([1, 1]), on: 'use', script: 'hw:sign', text: L.loose }); }); }
    if (d2(f)) cx.trig.forEach(function (t) { if (t.id === 'hw3Names') t.text = L.names; });
    if (!d2(f) && f.knifeTaken) cx.lights.push({ id: 'geirlamp', kind: 'map', x: RD.GEIR[0], y: RD.GEIR[1], bright: 5, dim: 10, color: 'fire', flame: true });
  };
  [0, 1].forEach(function (i) { HW.USE_NAMES['arRow' + i] = 'the drow, laid out'; HW.USE_NAMES['arLoose' + i] = 'a crate, on its side'; });

  // ================================================================ THE HOLE IN THE SEAL: two crossbows, and from day three a gate that is only drawn
  AR.HOLE = [{ id: 'holeA', at: AR.GUARDS[0], dir: 'up', sheet: 'trooperxbow_p2', job: 'A crossbow of the relief' }, { id: 'holeB', at: AR.GUARDS[1], dir: 'up', sheet: 'trooperxbow_p2', job: 'A crossbow of the relief' }];
  AR.NEW2 = [{ id: 'hw2new1', at: [20, 16], dir: 'left', sheet: 'trooper_p1', job: 'A trooper, new to the lamp' }, { id: 'hw2new2', at: [26, 14], dir: 'down', sheet: 'trooper_p1', job: 'A trooper, new to the lamp' }];
  AR.NEW2.forEach(function (p) { HW.FOLK2.push(Object.assign({ kind: 'trooper', when: d3 }, p)); }); HW.WORDS2.hw2new1 = L.n1; HW.WORDS2.hw2new2 = L.n2;
  var fxS = HW.FLOORX[N3.SEAL], mapS = HW.MAPX[N3.SEAL], mapN = HW.MAPX[N3.NCUT], hole = function (id) { return AR.HOLE.filter(function (p) { return p.id === id; })[0] || null; };
  HW.FLOORX[N3.SEAL] = function (def, f) { fxS.apply(this, arguments); if (d3(f)) def.arGate = AR.GATE.slice(); (def.people || []).forEach(function (p) { if (hole(p.id)) p.kind = 'trooper'; }); };
  var pass = function (cx) { var p = AR.PASS[cx.key]; if (AR.due(cx.flags)) cx.trig.unshift({ id: 'arLitters', rect: p.slice(), on: 'step', script: 'hw2:litters' }); };
  HW.MAPX[N3.SEAL] = function (cx) {
    mapS.apply(this, arguments); var f = cx.flags || {}; pass(cx); if (!d1(f)) return;
    cx.npcs = (cx.npcs || []).concat(AR.HOLE.map(function (p) { return { id: p.id, x: p.at[0], y: p.at[1], look: p.id, dir: p.dir }; }));
    cx.lights.push({ id: 'holelamp', kind: 'map', x: 28, y: 21, bright: 15, dim: 15, color: 'fire', flame: true });
    if (d3(f)) cx.trig.push({ id: 'arGate', rect: [AR.GATE[0], AR.GATE[1] + 1, 3, 1], on: 'use', script: 'hw:sign', text: L.gate });
  };
  HW.MAPX[N3.NCUT] = function (cx) { mapN.apply(this, arguments); pass(cx); };
  HW.USE_NAMES.arGate = 'the gate';
  // counted in, and counted out
  AR.count = function (B) { return ['Nobody', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'][Math.min(9, (B.roam.members || []).length)]; };
  var in0 = HW.SCRIPTS2['hw2:warIn'];
  HW.SCRIPTS2['hw2:warIn'] = function* (B) { if (d1(B.roam.flags)) { D.sfx('popup'); B.card(R.wrap([L.countIn.replace('{n}', AR.count(B))]), 260); yield 40; } yield* in0.apply(this, arguments); };
  var out1 = HW.NEXT[WR.GALLERY].south, out0 = out1.lines.slice(), march0 = HW.march;
  HW.march = function* (B, key, side) { if (key === WR.GALLERY && side === 'south') out1.lines = d1(B.roam.flags) ? out0.concat([L.countOut.replace('{n}', AR.count(B))]) : out0.slice(); yield* march0.apply(this, arguments); };

  // ================================================================ THE NECK, WALLED: the way through it kept (the loop by the nest, and what hangs in it)
  var wallsHere = function (f) { return d3(f) && !!f.captainHome; };
  PN.FOLK.push({ id: 'hwbar', at: [8, 14], dir: 'right', sheet: 'trooper_p1', job: 'A trooper at the wall', words: L.bar, when: wallsHere }); WHO.hwbar = troop('A trooper at the wall');
  HW.FIT.hw_pinned_wall = HW.FIT[PN.KEY].filter(function (f) { return !/^wall/.test(f.id); })
    // (drawn, art-wanted 153: the crew's masonry two courses up, a square at a time, the iron door in the gap standing open to whoever is by it, their trough and trowel. The last square is
    // open floor on the plan, js/pinned.js: it is stood on by the wall, as it was by the crates)
    .concat([9, 11, 12, 13].map(function (x, i) { return { id: 'stone' + i, k: AF, cells: [x === 13 ? 'stone_b' : 'stone_a'], at: [x, 12], stand: x === 13 ? 'the new wall' : undefined }; }),
      [{ id: 'doorShut', k: AF, cells: ['door_shut'], at: PN.GAP.slice(), away: function () { return AR.atDoor(); } }, { id: 'doorOpen', k: AF, cells: ['door_open'], at: PN.GAP.slice(), away: function () { return !AR.atDoor(); } }, { id: 'kit', k: AF, cells: ['kit'], at: [12, 13], flat: true }]);
  AR.atDoor = function () { var t = D.battle && D.battle.roam && D.battle.roam.token; return !!t && Math.max(Math.abs(t.x - PN.GAP[0]), Math.abs(t.y - PN.GAP[1])) <= 2; };
  var fxP = HW.FLOORX[PN.KEY], mapP = HW.MAPX[PN.KEY];
  HW.FLOORX[PN.KEY] = function (def, f) { fxP.apply(this, arguments); if (wallsHere(f)) { def.hwDress = 'hw_pinned_wall'; } };
  HW.MAPX[PN.KEY] = function (cx) {
    mapP.apply(this, arguments); if (!wallsHere(cx.flags || {})) return; cx.trig.forEach(function (t) { if (/^hwCrates/.test(t.id)) t.text = L.wall; });
    cx.trig.push({ id: 'arDoorIn', rect: [10, 13, 1, 1], on: 'step', script: 'hw:sign', text: L.wallIn, once: true }, { id: 'arDoorOut', rect: [10, 11, 1, 1], on: 'step', script: 'hw:sign', text: L.wallOut, once: true });
  };

  // ================================================================ GEIR GOES HOME: the one scene of it
  var figure = function (B, id, sheet, name, at) { var u = B.makeFoe({ id: id, kind: 'trooper', at: at.slice(), side: 'party', ally: true }); u.name = name; u.look = true; u.npc = id; u.bystander = true; u.noArea = true; u.onCounter = true; u.attacks = {}; u.hp = u.maxhp = 4; u.sheet = sheet; u.anim = 'idle'; u.animT = B.t; B.units.push(u); return u; };
  AR.last = null;
  AR.litters = function* (B) {
    var R0 = B.roam, f = R0.flags, t = R0.token, key = R.def.key; if (!AR.due(f) || R0.mode !== 'walk') return; if (HW.skyRunnerDue && HW.skyRunnerDue(B)) return; /* (the runner from the surface first: js/skycall.js, item 25 -- they are met on the next pass) */ f.littersMet = 1; if (clock() != null) f.littersT = clock();
    R0.path = null; t.anim = 'idle'; t.animT = B.t; D.sfx('popup');
    var north = !R0.fw || R0.fw[1] <= 0, pair = !!f.geirTold && !f.raidAlone, y0 = Math.max(2, t.y - 9), us = [], n = pair ? 4 : 2, G = D.grid; // (two litters, each with its two bearers in the one figure -- hwlitter_p1, the hammer on the first -- its square the front bearer's; then Hroar and Sif)
    for (var i = 0; i < n; i++) us.push(figure(B, 'arb' + i, ['hwlitter_p1', 'hwlitterb_p1', 'folkdwarf_survivor_p1', 'sif_p1'][i], ['The bearers', 'The bearers', 'Hroar', 'Sif'][i], [21, Math.max(0, y0 + 1 - i)]));
    // (from the north end if the road behind them is short: strung out over the squares there are)
    us.forEach(function (u, j) { u.x = j < 2 ? 21 : 22; u.y = Math.max(1, y0 + 1 - (j < 2 ? j * 4 : 7 + (j - 2) * 2)); u.facing = D.spr.facingFor(0, 1); });
    var lead = us[0], lamp = { id: 'arlamp', kind: 'map', x: us[0].x, y: us[0].y, bright: 15, dim: 15, color: 'fire' };
    var frame = function () { lamp.x = lead.x; lamp.y = lead.y; };
    B.lights = (B.lights || []).concat([lamp]); frame(); G.setup(B.map, B.units); B.cache = null; if (D.spr && D.spr.prefetch) D.spr.prefetch(['hwlitter_p1', 'hwlitterb_p1', 'folkdwarf_survivor_p1']);
    yield 30;
    yield* HW.scene(B, { name: 'On the king\'s road', what: 'a light, coming down it', look: [us[0].x, Math.min(t.y, us[0].y + 2)] }, function* (sc) {
      yield sc.narr([north ? L.see : L.seeN]); yield sc.by(WHO.bearer, [L.front], 'trooper');
      if (pair) { yield sc.narr([L.pair[0]]); yield sc.by(WHO.hroar, [L.pair[1]], 'survivor'); yield sc.by(WHO.sif, [L.pairSif]); } else yield sc.by(WHO.bearer, [L.plain], 'trooper');
      yield sc.narr([L.aside]);
    });
    // off the paving, and they go by
    var side = [24, 19, 25, 18].map(function (x) { return [x, t.y]; }).filter(function (q) { return G.canStand(t, q[0], q[1]); })[0]; if (side) { var rt = R.walkRoute(t, side) || []; for (var k = 0; k < rt.length; k++) yield* R.step(B, t, rt[k]); t.anim = 'idle'; t.animT = B.t; t.facing = D.spr.facingFor(21 - t.x, 0); }
    AR.last = { key: key, north: north, pair: pair, side: side, steps: 0 };
    var yEnd = Math.min(42, t.y + 11), guard = 0;
    while (us.length && guard++ < 60) {
      us.forEach(function (u) { u.tween = { fx: u.x, fy: u.y, fz: G.gzAt(u, u.x, u.y), t: 0, dur: 14, mode: null }; u.y += 1; if (u.anim !== 'walk') { u.anim = 'walk'; u.animT = B.t; } u.facing = D.spr.facingFor(0, 1); });
      AR.last.steps++; frame(); yield 14;
      var off = us.filter(function (u) { return u.y >= yEnd; }); if (off.length) { us = us.filter(function (u) { return off.indexOf(u) < 0; }); B.units = B.units.filter(function (u) { return off.indexOf(u) < 0; }); if (!us.length) break; if (off.some(function (u) { return u.id === 'arb0'; })) B.lights = B.lights.filter(function (l) { return l !== lamp; }); }
    }
    B.units = B.units.filter(function (u) { return !/^arb\d$/.test(u.npc || ''); }); B.lights = B.lights.filter(function (l) { return l !== lamp; }); G.setup(B.map, B.units); B.cache = null;
    B.card(R.wrap([L.gone]), 300); yield 30;
  };
  HW.SCRIPTS2['hw2:litters'] = function* (B) { yield* AR.litters(B); };

  // ================================================================ who stands where, and what they say
  var people0 = T.people, fire0 = T.fire;
  T.people = function (B) { people0.apply(this, arguments); if (R.def && R.def.key === L3) { var gs = AR.geirSheet(B.roam && B.roam.flags); if (gs) B.units.forEach(function (u) { if (u.npc === 'geirDead') { u.sheet = gs; if (D.spr && D.spr.prefetch) D.spr.prefetch([gs]); } }); } if (!R.def || R.def.key !== N3.SEAL) return; B.units.forEach(function (u) { var p = typeof u.npc === 'string' && hole(u.npc); if (p) { u.sheet = p.sheet; u.name = p.job; } }); if (D.spr && D.spr.prefetch) D.spr.prefetch(['trooperxbow_p2']); };
  T.fire = function* (B, trig) {
    var f = (B.roam && B.roam.flags) || {}, key = R.def && R.def.key, id = trig && trig.town === 'talk' ? trig.npc : null;
    if (id && key === N3.SEAL && hole(id)) { face(B, id); yield* HW.scene(B, { name: WHO[id].name, what: 'at the wide seal' }, function* (sc) { yield sc.by(WHO[id], id === 'holeB' ? L.guardB : d3(f) ? L.guardGate : L.guardA, 'trooper'); }); return; }
    if (id === 'hw3sgt' && key === L3 && d2(f) && !f.knifeTaken) { // (Geir gone home before they had been to him: what he carried is kept for them)
      face(B, id); f.knifeTaken = 1; yield* HW.scene(B, { name: WHO.hw3sgt.name, what: 'at Third Lamp' }, function* (sc) { yield sc.by(WHO.hw3sgt, [L.sgtKnife], 'sergeant'); }); R.give(B, 'greyseamknife', 1, 'Geir\'s belt'); D.sfx('chest'); B.card(R.wrap(['{y}' + DS.DATA.items.greyseamknife.name + '{/} to the pack.']), 260); yield 20; return; }
    if (id === 'hroarLamp' && key === L3 && f.raidAlone && f.knifeTaken && !f.geirTold) { // (the four won it alone, and he keeps the lamp: told there how Geir was found)
      f.geirTold = 1; face(B, id); yield* HW.scene(B, { name: WHO.hroar.name, what: 'at Third Lamp' }, function* (sc) { yield sc.narr([RD.L.told[0]]); yield sc.by(WHO.sif, [RD.L.told[1]], 'laugh'); yield sc.by(WHO.hroar, [L.toldHere], 'survivor'); }); return; }
    if (id === 'thyra' && key === L2 && d3(f) && !f.thyraAfter) { f.thyraAfter = 1; face(B, id); yield* HW.scene(B, { name: 'Thyra Silversands', what: 'at Second Lamp' }, function* (sc) { yield sc.by(WHO.thyra, L.thyra, 'proud'); }); return; }
    if (id === 'pyro' && SK.isFloor(key) && won(f) && !f.kingAfter && !(HW.skyFoughtWithout && HW.skyFoughtWithout(f)) && !SK.shutBy(f)) { f.kingAfter = 1; face(B, id); yield* HW.scene(B, { name: 'Pyro', what: 'at the vault doors' }, function* (sc) { yield sc.by(WHO.pyro, [L.king[0]], 'grave'); yield sc.by(WHO.pyro, [L.king[1]], 'grieved'); }); return; }
    yield* fire0.apply(this, arguments);
  };

  // ================================================================ WHAT THE CODE DRAWS: the wide seal's gate (art-wanted 153's was drawn one square wide, and hangs in the neck's new wall)
  if (iso && iso.load) {
    var load0 = iso.load;
    iso.load = function (def) {
      var m = load0.apply(this, arguments); if (!def || !m || !m.props || !def.arGate) return m;
      var put = function (kind, s, o) { if (s) m.props.push(Object.assign({ kind: kind, sq: s, depth: s.x + s.y, gz: s.gz }, o)); }, at = function (x, y, z) { var c = iso.center(0, 0, 0); return iso.toScreen(c.x + (x - y) * 32, c.y + (x + y) * 16 - (z || 0)); };
      if (def.arGate) [0, 1, 2].forEach(function (i) { var s = m.at(def.arGate[0] + i, def.arGate[1]); put('argate', s, { depth: s.x + s.y - 0.45, draw: function (ctx) { // (on the far side of its square; swung back against the west side when the party is within three squares)
        var t = D.battle && D.battle.roam && D.battle.roam.token, near = t && Math.max(Math.abs(t.x - (def.arGate[0] + 1)), Math.abs(t.y - def.arGate[1])) <= 3; m.arGateOpen = !!near; if (near && i) return;
        var a = near ? at(s.x - 0.5, s.y + 0.5, s.gz) : at(s.x - 0.5, s.y - 0.5, s.gz), b = near ? at(s.x - 0.5, s.y - 0.5, s.gz) : at(s.x + 0.5, s.y - 0.5, s.gz), h = 46;
        for (var k = 0; k <= 5; k++) { var x = Math.round(a.x + (b.x - a.x) * k / 5), y = Math.round(a.y + (b.y - a.y) * k / 5); ctx.fillStyle = '#17181d'; ctx.fillRect(x - 1, y - h, 4, h); ctx.fillStyle = '#6e7480'; ctx.fillRect(x, y - h, 2, h); }
        [6, 24, 43].forEach(function (z) { ctx.strokeStyle = '#17181d'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(a.x, a.y - z); ctx.lineTo(b.x, b.y - z); ctx.stroke(); ctx.strokeStyle = '#8b919c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a.x, a.y - z - 1); ctx.lineTo(b.x, b.y - z - 1); ctx.stroke(); });
      } }); });
      m.sorted = null; return m;
    };
  }
})();
