/* DEEP16 -- THE HIGHWAY, LEG ONE: from Sólskaft's highway gate to First Lamp, on the grid (2026-12-09, the road seat road-1209, started by the lanes desk of 12-09 on his
   "Yar" to the tandem, "opus everything else"; his session goal of 12-02, "deepholm road to first lamp is our main session goal"). The story build lane
   (..\handoff-2026-10-14-the-story-build.md, "2026-12-02 night -- THE ROAD TO FIRST LAMP") holds what he ruled; the build brief is the primer's Part 2
   (..\primer-2026-12-02-the-story-build.md). His words that shape this file:
     "there's plenty of reason to not be loyal to the 8-bit" -- not the 8-bit's layout (content/maps/highway_1.json is read for what stood where, not copied);
     "'Fights happen on the floor's own squares,' - and that should be in mind when we design the road and caves and caverns it cuts near and through" -- each place is
       a battle map first: its set fight is fought on its own squares (js/mines.js M.inPlace), and the same squares are a grid map (HW.fightMap) the benches play;
     "it does. estimate encounter and random encounter impact on the clock, we want each leg to feel like a day, and that's if they straight through" -- PLACES AND
       MARCHES: each place its own floor, and between them a march that spends the hours (on the diamonds the walk spends nothing: js/mines.js M.tick);
     "1 - pace it for them being 6 when they start, so we can assume they'll be six by the time they get to first lamp" -- every set fight here sized for four at 6.
   THE PLACES OF LEG ONE (the 12-02 desk's lean, standing for his overrule): the mouth and the first sealed stretch (hw_mouth, here now); the breach and its back cave;
   the Grick Den; the big open cavern to the south; First Lamp's bay. THE CLOCK (the desk's 12-02 estimate, not ruled): out of Sólskaft at 07:00, four marches of about
   two hours, two set fights and a short rest -- First Lamp at 16:00 to 17:00 straight through.
   THE JOIN: the cart level's open gate (js/solskaft.js SK.CDOORS cGate, the tandem seat's file, not this one's) goes to HW.MOUTH at HW.ENTRY; this floor's south edge goes
   back to the cart level inside the gate. The seat's words here are invented.json hw-mouth-1209 and hw-squad-1209. */
'use strict';
(function () {
  var D = window.D16, DS = window.DS, M = D.mines, T = D.town, HW = D.highway = {};
  if (!M || !T) return;
  HW.MOUTH = 'hw_mouth';
  HW.ENTRY = [12, 58, [0, -1]];      // (the first floor's door from the cart level's gate: the road's middle a square inside its south edge, facing north up the road)
  HW.CART_BACK = [32, 29, [0, 1]];   // (back through the gate: the cart level's x and r -- js/solskaft.js SK.Y -- the square inside the open gate, facing south into Sólskaft)
  HW.LEAVE = 7;                      // (the desk's 12-02 estimate: out of Sólskaft at 07:00)
  HW.MARCH = 2;                      // (each march between two places: about two hours on the made road)
  HW.LINES = {
    hello: 'The made road runs north from the gate: dressed stone down the middle, raw cavern either side, and the dark all the way down.',
    helloOn: 'The made road runs on north and back south: dressed stone down the middle, raw cavern either side, dark both ways.',
    arrive: 'Behind you the gate stands open on Sólskaft\'s lamps. Ahead, nothing is lit. The seals in the west wall catch your light and give it back, pale.',
    seal: 'A seal of Rekknar\'s, a round plug of dressed stone set in the wall where a side-cave met the road. The balance beam on it is whole, and pale.',
    pullOff: 'Here the cavern opens either side of the made road -- a pull-off, where two carts could pass and one could turn. The stone rises out of the floor in teeth.',
    north: 'The made road runs on north into the dark, toward the breach\'s mile and First Lamp past it.',
    back: 'Back through the highway gate, into Sólskaft.'
  };
  // the floor (the seat's draft, his paint later): 26 x 60, north up the grid. The made road x 11-14 end to end ('='); raw cavern either side ('.'); the pull-off y 18-35
  // where the cavern widens, its teeth stalagmites ('P', cover) and rubble ('r', rough ground); four notches in the west wall, each with its seal at the notch's back
  HW.ROWS = {
    hw_mouth: [
    '#########..====..#########', '#########..====..#########', '#########..====..#########', '########...====...########',
    '#########..====..#########', '########...====...########', '########...====....#######', '#######....====...########',
    '#######....====...########', '#######....====..#########', '#########..====...########', '########...====....#######',
    '########...====...########', '#######....====...########', '########.r.====..#########', '#########..====...########',
    '########...====....#######', '########...====...########', '#######....====....#######', '######.....====.....######',
    '#####...r..====......#####', '####.......====....P..####', '###..P.....====........###', '###........====........###',
    '##.........====....rr..###', '##.....P...====....r...###', '###........====.....P..###', '###.P......====........###',
    '###..rr....====........###', '###..r.....====......P.###', '###........====...P....###', '###...P....====........###',
    '####.......====.......####', '#####......====..P...#####', '######.....====.....######', '#######....====.r..#######',
    '########...====....#######', '#########..====...########', '########...====...########', '########...====..#########',
    '#######....====...########', '#######....====....#######', '#######....====...########', '#########..====...########',
    '########...====..#########', '########...====.r.########', '#######....====....#######', '########r..====...########',
    '#########..====...########', '#######....====..#########', '#######....====...########', '#######....====....#######',
    '########...====...########', '########...====...########', '#########..====..#########', '#########..====..#########',
    '#########..====..#########', '#########..====..#########', '#########..====..#########', '#########..====..#########'
    ],
    // THE BREACH (40 x 44): the made road x 28-31 north; the cut seal a neck in its west wall (x 21-24, y 19-20) into the goblins' cavern (x 8-21, y 14-31); a passage
    // north out of the camp (x 13-14, y 11-15) to the back cave (x 9-20, y 2-11, B's "12x10"), its rug at (9, 6) against the west wall; behind it, rock till the hole is
    // found, the crawl (x 7-8, y 6) and B's "6x6 dead end" (x 1-6, y 3-8) -- HW.DEAD, laid open by the flag lairBackFound (HW.rowsOf)
    hw_breach: [
    '##########################..====..######', '##########################..====..######', '##########..........####....====...#####', '#########.........r..####...====...#####',
    '#########..........r.#####..====..######', '#########.......P....####...====.r.#####', '#########............####...====....####', '#########............###....====...#####',
    '#########............####...====...#####', '#########..P.........####.P.====..######', '#########............#####..====...#####', '##########..........#####...====....####',
    '#############..##########...====...#####', '#############..#########....====.P.#####', '#############..##########...====..######', '############......########..====...#####',
    '###########........######...====....####', '##########..........#####...====...#####', '#########............####...====...#####', '#########.............r.....====..######',
    '#########............r.r....====...#####', '#########.P..........####...====....####', '########..............###...====...#####', '########..............###...====...#####',
    '#########..........P.###....====..######', '#########............####...====...#####', '#########............#####..====....####', '#########............####...====...#####',
    '##########..........#####...====..P#####', '###########........#####....====..######', '############......#######...====...#####', '#########################...====....####',
    '##########################..====...#####', '#########################.P.====...#####', '#########################...====..######', '########################....====...#####',
    '#########################...====....####', '##########################r.====...#####', '#########################...====...#####', '#########################...====..######',
    '########################....====...#####', '##########################..====..######', '##########################..====..######', '##########################..====..######'
    ],
    // THE GRICK DEN (36 x 40): the made road x 24-27 north; a cleft in its west wall (x 15-21, y 20-21) to a broken cavern (x 1-16, y 4-34) thick with
    // stalagmites and rubble -- the grick's hide is the stone round it (js/sprites.js S.STONE)
    hw_grickden: [
    '######################..====..######', '######################..====..######', '#####################...====..######', '#####################...====...#####',
    '####################....====....####', '#######....##########...====...#####', '######......#########...====...#####', '#####..P.....#########..====..######',
    '####..........#######.P.====...#####', '####P.........#######...====....####', '###........P...#####....====...#####', '###............######...====...#####',
    '##....rr........######..====..######', '##............P.#####...====...#####', '##.P............#####...====r...####', '##.......P......####....====...#####',
    '##...........P..######..====...#####', '##..............######..====..######', '#................#####..====...#####', '#.P..P....P......#####..====....####',
    '#............r..........====...#####', '#.............r.........====...#####', '##..........P...######..====..######', '##.....P........######..====...#####',
    '##.P............######..====....####', '##........rr....######..====...#####', '##......P.......####....====...#####', '##..............#####...====..######',
    '###.r..........######...====...#####', '###........P...#######..====....####', '####..........#######...====.P.#####', '####..P.......#######...====...#####',
    '#####....r...#######....====..######', '######......#########...====...#####', '#######....###########..====....####', '#####################...====...#####',
    '#####################...====...#####', '######################..====..######', '######################..====..######', '######################..====..######'
    ],
    // THE GREAT CAVERN (44 x 36): the made road x 6-9 on a shelf 20 ft up along its west side (HW.HEIGHTS: 2); east of it, down a lip, the cavern too wide
    // to seal (x 12-42, y 2-33, height 0), its floor a forest of stone; the one way down off the shelf a ramp at y 17-18 (x 11, 1). The shelf to the west so its face is
    // toward the eye (a raised square shows its east and south faces on the diamonds) -- the seat's first cut had it east and the drop did not read
    hw_cavern: [
    '###...====.#################################', '###...====.#################################', '####..====..###########.........############', '###...====..#########.............##########',
    '##....====..#######.................########', '###...====..######...................#######', '###...====..#####................P....######', '####..====..####.......P...............#####',
    '###...====..###......................P..####', '##..r.====..##..............P............###', '###...====..##....................rr.....###', '###...====..#.....P.......................##',
    '####..====..#.............r...............##', '###...====..#.....................P.......##', '##....====..............P..................#', '###...====.........rr..................P...#',
    '###...====...................P.............#', '####..====......P..........................#', '###...====......................r..........#', '##....====............P.......P............#',
    '###...====.................................#', '###...====....P.....................P......#', '####..====..#............P................##', '###...====..#......P......................##',
    '##....====..#..................P.....r....##', '###...====..##.r.........................###', '###...====..##........rr.................###', '####..====r.###..P....................P.####',
    '###...====..####...........P...........#####', '##....====..#####................P....######', '###...====..######...P...............#######', '###...====..#######..........r......########',
    '####..====..#########.............##########', '###...====..###########.........############', '###...====.#################################', '###...====.#################################'
    ]
  };
  HW.HEIGHTS = {
    hw_cavern: [ // (a digit a square, in the floor's 10 ft steps: js/iso.js `heights`)
    '22222222222222222222222222222222222222222222', '22222222222222222222222222222222222222222222', '22222222222222222222222000000000222222222222', '22222222222222222222200000000000002222222222',
    '22222222222222222220000000000000000022222222', '22222222222222222200000000000000000002222222', '22222222222222222000000000000000000000222222', '22222222222222220000000000000000000000022222',
    '22222222222222200000000000000000000000002222', '22222222222222000000000000000000000000000222', '22222222222222000000000000000000000000000222', '22222222222220000000000000000000000000000022',
    '22222222222220000000000000000000000000000022', '22222222222220000000000000000000000000000022', '22222222222200000000000000000000000000000002', '22222222222200000000000000000000000000000002',
    '22222222222200000000000000000000000000000002', '22222222222100000000000000000000000000000002', '22222222222100000000000000000000000000000002', '22222222222200000000000000000000000000000002',
    '22222222222200000000000000000000000000000002', '22222222222200000000000000000000000000000002', '22222222222220000000000000000000000000000022', '22222222222220000000000000000000000000000022',
    '22222222222220000000000000000000000000000022', '22222222222222000000000000000000000000000222', '22222222222222000000000000000000000000000222', '22222222222222200000000000000000000000002222',
    '22222222222222220000000000000000000000022222', '22222222222222222000000000000000000000222222', '22222222222222222200000000000000000002222222', '22222222222222222220000000000000000022222222',
    '22222222222222222222200000000000002222222222', '22222222222222222222222000000000222222222222', '22222222222222222222222222222222222222222222', '22222222222222222222222222222222222222222222'
    ]
  };
  HW.DEAD = { hw_breach: { flag: 'lairBackFound', sq: (function () { var o = []; for (var y = 3; y <= 8; y++) for (var x = 1; x <= 6; x++) o.push([x, y]); return o.concat([[7, 6], [8, 6]]); })() } };
  HW.rowsOf = function (key, flags) { // (a floor's rows by its flags: the breach's dead end laid open once the hole under the rug is found)
    var rows = HW.ROWS[key].slice(), dd = HW.DEAD[key]; if (!dd || !(flags || {})[dd.flag]) return rows;
    dd.sq.forEach(function (q) { var r = rows[q[1]]; rows[q[1]] = r.slice(0, q[0]) + '.' + r.slice(q[0] + 1); });
    return rows;
  };
  HW.LEGEND = { '#': 'caveWall', '.': 'caveFloor', '=': 'dwarfFloor', 'P': 'caveFloor', 'r': 'caveFloor' }; // (the grid's own letters are laid back over them: HW.floor)
  // the seals: each on the open square at a notch's back, the wall on its upper-left edge (hwseal_p1's _y cells, the art desk's 108 paste 5: Rekknar's sign, pale whole)
  // (the breach's: the cut seal's two halves stained red either side of the neck its cutters made, the truesilver seam they drove it through beside them -- the first
  // game's "they drove the seal right through the seam" -- and two whole down the road. Leg one's ten: four at the mouth, three here, three past)
  HW.SEALS = { hw_mouth: [[7, 49, 'whole'], [7, 41, 'whole'], [2, 24, 'whole'], [7, 8, 'whole']],
    hw_breach: [[25, 18, 'cut'], [25, 21, 'cut'], [25, 17, 'seam'], [25, 22, 'seam'], [25, 33, 'whole'], [25, 38, 'whole']],
    hw_grickden: [[21, 6, 'whole'], [21, 30, 'whole']], hw_cavern: [[3, 25, 'whole']] }; // (the last three of leg one's ten; the great cavern itself "too wide to seal")
  HW.isFloor = function (key) { return !!HW.ROWS[key]; };

  // ---------------------------------------------------------------- THE SQUAD ON THE ROAD: the mouth's set fight
  // The realm's canon (TarlynsPit/wiki/solskaft.md, THE STATION OF NINE): "a file of three on leg one meets a hobgoblin squad and its sergeant". On the first walk the
  // party is that file: a squad of eight and its sergeant come down the made road out of the north end of the pull-off and across the cavern either side of it.
  // Sized for four at 6 by the DMG (js/pocket.js PK.diff: 1,500 XP x 2.5 = 3,750 adjusted, HARD -- 3,600 to 5,600; "DMG, not feel", the keystone of 09-27; bench
  // hwsquad1209). The class bench (dev/bench16.py fight=hwsquad n=20, the four at 6): six and the sergeant on the road, 20 of 20 in 2.6 rounds, 92% HP left; spread
  // wide, 20 of 20, 3.3 rounds, 88%; eight and the sergeant spread, 20 of 20, 3.0 rounds, 90% -- Aurdin's fireball is most of it. Won once: hwSquad.
  HW.SQUAD = {
    rect: [8, 36, 11, 1],   // (across the road and both shoulders where the pull-off narrows to the south: walking north into it)
    // (a drilled squad, not a crowd: two on the road with the sergeant behind them, and two files of two out on the pull-off's shoulders among the teeth, wide of each
    // other -- no one fireball takes the squad, the map's own answer to a wizard at 6; bench hwsquad1209 measured the first line, all seven on the road, at 20 of 20 won
    // in 2.6 rounds with 92% of the party's HP left)
    foes: [['hobsergeant', 12, 19], ['hobgoblin', 11, 23], ['hobgoblin', 14, 23], ['hobgoblin', 4, 23], ['hobgoblin', 6, 28], ['hobgoblin', 20, 22], ['hobgoblin', 21, 28], ['hobgoblin', 8, 21], ['hobgoblin', 17, 21]],
    minGap: 8,
    flag: 'hwSquad'
  };
  HW.LINES.squad = 'Iron on stone, in step, coming down the made road out of the dark: shields first, a line of them across the road and the cavern either side, and a voice behind them calling the pace.';
  HW.LINES.squadWon = 'The squad is broken on the made road. Their sergeant\'s pace-call is the last thing in the dark, and then it is only dark again.';
  HW.squad = function* (B, step) {
    var R0 = B.roam, Gu = D.gulch; if (R0.flags[HW.SQUAD.flag]) return;
    D.sfx('encounter'); R0.token.anim = 'idle'; R0.token.animT = B.t;
    var set = { list: HW.SQUAD.foes.map(function (f) { return f[0]; }), at: [12, 22], how: 'down the made road', flag: HW.SQUAD.flag, trig: ['hwSquad'], music: 'boss', line: HW.LINES.squad,
      place: function (B2, placed) { if (Gu && Gu.placeOn) Gu.placeOn(B2, placed, HW.SQUAD.foes, HW.SQUAD.minGap); set.placed = placed.map(function (u) { return u.kind + '@' + u.x + ',' + u.y; }); },
      onSpill: function (B2) { if (Gu && Gu.seatOn) set.opening = Gu.seatOn(B2, HW.SQUAD.foes, HW.SQUAD.minGap); } };
    HW.squadLast = set;
    yield* M.inPlace(B, 'hwsquad', set);
    if (R0.flags[HW.SQUAD.flag]) { B.card(D.roam.wrap([HW.LINES.squadWon]), 300); yield 30; }
  };

  // THE ROAD'S RANDOM FIGHTS (12-09, his answer to the seat's question 2 -- one roll a march, fought where the party arrives -- relayed by the lanes desk: "2 the road is a
  // roam and should random like gulch and the wet"): each floor's squares are a zone of the road's table, content/encounters.json `hw1` (leg one: hobgoblin squads with a
  // sergeant, bugbears, an ogre with goblins, worgs, the bugbear chief), counted by the steps as Web Gulch's and the Wet's are (js/roam.js R.arrive, its rate [14, 26] x
  // R.RATE) and fought where they meet. Not on the gate's apron (y 54 on, in sight of Sólskaft's gate and its watch). The marches spend hours, not steps: no roll there
  HW.ZONE = { hw_mouth: 'hw1', hw_breach: 'hw1', hw_grickden: 'hw1', hw_cavern: 'hw1' };
  HW.zones = function (key, w, h) { var z = HW.ZONE[key]; return z ? [{ zone: z, rect: key === HW.MOUTH ? [0, 0, w, 54] : [0, 0, w, h] }] : []; };

  // ---------------------------------------------------------------- THE BREACH: the cut seal, the goblins' camp, the back cave and its rug (the story build lane's B)
  // B, the lane's words: "the camp is GOBLINS with the tribe at its back ... the seat's cast: 6-8 goblins and a bugbear chief as their pecking-order top, the hobgoblins OUT
  // of the first clear; sized by the DMG for four at 5"; his 12-02, "pace it for them being 6 when they start" -- so sized for four at 6: eight goblins and the bugbear
  // chief, and two bugbears of the chief's own under him (B names the chief the pecking order's top; his 10-14 "intermingling and pecking order dominance"): 1,500 XP
  // x 3 (eleven heads) = 4,500 adjusted, HARD (3,600 to 5,600; js/pocket.js PK.diff; bench hwbreach1209). The ladder's `cutseal` on `camp` (data/fights.js, the 8-bit
  // cast, level 5) is the Pocket DM's and is left as it is: this is a fight of its own, on the floor's own squares (fight hwcutseal for the class bench).
  // The return with Ingrith (C) and the hobgoblin scouts, a first clear made with the dwarves, and the Tiny Hut at First Lamp are built with First Lamp.
  HW.BREACH = 'hw_breach';
  HW.CUT = {
    rect: [23, 19, 2, 2],     // (in through the cut seal: the neck's two squares off the road's shoulder)
    flag: 'sealCleared',      // (the first game's flag for the camp broken, named in the content's flag register)
    foes: [['bugbearchief', 11, 21], ['bugbear', 13, 19], ['bugbear', 13, 24], ['goblin', 16, 19], ['goblin', 18, 22], ['goblin', 16, 28], ['goblin', 11, 23], ['goblin', 10, 18], ['goblin', 12, 29], ['goblin', 19, 17], ['goblin', 15, 30]],
    minGap: 3,
    tents: [[12, 17, 'a'], [17, 26, 'a'], [11, 26, 'b'], [16, 16, 'b']], fire: [14, 21], bones: [[10, 24], [18, 20]],
    seam: [[25, 17], [25, 22]]   // (the truesilver either side of the cut: the first game's vein, its lump -- js/highway.js hw:vein)
  };
  HW.RUG = { at: [9, 6], dc: 12, skill: 'investigation' }; // (B: "passive Perception 25 never finds it; ACTIVE SEARCH ... Investigation 12 -> lairBackFound"; his 10-14 "real high passive but findable on active search")
  HW.LINES.sealCut = 'A seal of Rekknar\'s, cut: the plug broken out of the wall in pieces and stained red where its runes were, and a hole the width of two goblins where it stood.';
  HW.LINES.backCave = 'Behind the camp the cavern narrows to a passage, and the passage to a short cave: bedding, gnawed bones, a hide rug against the far wall. It goes no further.';
  HW.LINES.rugNone = 'You lift the rug\'s edge and turn it back. Cold stone under it, and the smell of goblin. Nothing else that you can see.';
  HW.LINES.rugFound = 'Under the rug the stone is not stone: a lid of packed earth and hide over a hole, and below it a crawl, worked by small hands, going on under the wall.';
  HW.LINES.rugHole = 'The rug rolled back against the wall, and the hole under it: the crawl goes on under the wall into the dark.';
  HW.LINES.deadEnd = 'The cave goes on, and the sprawl beyond it is for a season this one does not have'; // (the story build lane's B, the sign's words verbatim)
  HW.cutSeal = function* (B, step) {
    var R0 = B.roam, R = D.roam, Gu = D.gulch; if (R0.flags[HW.CUT.flag]) return;
    D.sfx('encounter'); R0.token.anim = 'idle'; R0.token.animT = B.t;
    var a = yield { prompt: { who: R0.token, title: 'THE CUT SEAL', lines: R.wrap([].concat(R.say8('deep.cutSeal'))), opts: [{ label: 'FIGHT', value: 0 }, { label: 'BACK AWAY', value: 1 }] } };
    if (a !== 0) { if (step) M.stepBack(B); return; }
    var set = { list: HW.CUT.foes.map(function (f) { return f[0]; }), at: [14, 22], how: 'up off their blankets', flag: HW.CUT.flag, trig: ['hwCutSeal'], music: 'boss', line: R.say8('deep.cutSealIntro'),
      place: function (B2, placed) { if (Gu && Gu.placeOn) Gu.placeOn(B2, placed, HW.CUT.foes, HW.CUT.minGap); set.placed = placed.map(function (u) { return u.kind + '@' + u.x + ',' + u.y; }); },
      onSpill: function (B2) { if (Gu && Gu.seatOn) set.opening = Gu.seatOn(B2, HW.CUT.foes, HW.CUT.minGap); } };
    HW.cutLast = set;
    yield* M.inPlace(B, 'hwcutseal', set);
    if (R0.flags[HW.CUT.flag]) { B.card(R.wrap([R.say8('deep.cutSealDone')]), 300); yield 30; }
  };
  // the truesilver in the cut (the first game's S.vein: not with goblins at your back; once, a lump the size of a fist)
  HW.vein = function* (B) {
    var R0 = B.roam, R = D.roam, f = R0.flags, say;
    if (!f[HW.CUT.flag]) say = [R.say8('deep.veinBusy')];
    else if (f.lumpTaken) say = [R.say8('deep.veinDone')];
    else { f.lumpTaken = 1; R.give(B, 'truesilver', 1, 'the seam'); D.sfx('chest'); say = [R.say8('deep.vein'), '{y}' + ((DS.DATA.items.truesilver || {}).name || 'Truesilver') + '{/} to the pack.']; }
    D.sfx('popup'); B.card(R.wrap(say), 360); yield 20;
  };
  // the rug: an ACTIVE search, the party's best Investigation rolled silently (as Ásdís's supper rolls: js/asdis.js), once a visit; found, the floor laid again with the crawl
  // and the dead end open (HW.rowsOf). The seat's mechanism, the primer's gap 7 lean -- no SEARCH on a roam floor was built before
  HW.rugRoll = function (B) {
    var best = null; (B.roam.members || []).forEach(function (m) { var h = m.src; if (!h || h.guest || h.dead || h.ko) return; var v = DS.R.skill(h, HW.RUG.skill, 'int'), r = 1 + D.rint(20); if (!best || r + v > best.t) best = { who: m.name, r: r, v: v, t: r + v }; });
    return best;
  };
  HW.rug = function* (B) {
    var R0 = B.roam, R = D.roam, f = R0.flags, fl = HW.DEAD.hw_breach.flag;
    if (f[fl]) { D.sfx('popup'); B.card(R.wrap([HW.LINES.rugHole]), 300); yield 20; return; }
    if (R0.rugTried) { D.sfx('popup'); B.card(R.wrap([HW.LINES.rugNone]), 300); yield 20; return; }
    R0.rugTried = true; var b = HW.rugRoll(B); HW.rugLast = b;
    if (!b || b.t < HW.RUG.dc) { D.sfx('popup'); B.card(R.wrap([HW.LINES.rugNone]), 300); yield 20; return; }
    f[fl] = 1; D.sfx('confirm'); B.card(R.wrap([HW.LINES.rugFound]), 360); yield 30;
    var t = R0.token; yield* M.go(B, HW.BREACH, [t.x, t.y], R0.fw ? [R0.fw[0], R0.fw[1]] : [-1, 0], [], null, { quiet: true }); // (the floor laid again with the crawl open, where they stand)
  };

  // ---------------------------------------------------------------- THE GRICK DEN: a broken side cave off the road, its stone the gricks' hide (the first game's S.grickDen)
  // The first game's three gricks ("five with the king"), sized for four at 6 (his 12-02): five gricks, 2,250 XP x 2 = 4,500 adjusted, HARD (bench hwgrick1209). They lie
  // hidden in the stone (js/roam.js R.LURK, the grick's own camouflage) and come out of it as the party is in among them. Optional: the road goes by the cleft; the story
  // build lane's C puts it "on the way back if not done" with Ingrith. Won, the first game's flag grickDone and its words (data/fights.js gricks's won)
  HW.DEN = 'hw_grickden';
  HW.GRICKS = {
    rect: [13, 19, 2, 4],    // (a step out of the cleft into the cavern)
    flag: 'grickDone',
    foes: [['grick', 8, 9], ['grick', 6, 15], ['grick', 4, 21], ['grick', 10, 23], ['grick', 7, 28]],
    minGap: 4
  };
  HW.LINES.gricks = 'Something moves in the stone of the cave, low and fast, and then there are more of them than there were rocks. (Plain steel does half; magic does not care.)';
  HW.LINES.gricksWon = 'The dark is only dark again.';
  HW.LINES.cleft = 'A cleft in the road\'s west wall, unsealed and too broad to have been missed: past it, a broken cave of standing stone. Nothing in it moves. Yet.';
  HW.gricks = function* (B) {
    var R0 = B.roam, Gu = D.gulch; if (R0.flags[HW.GRICKS.flag]) return;
    var set = { list: HW.GRICKS.foes.map(function (f) { return f[0]; }), at: [7, 20], how: 'out of the stone', flag: HW.GRICKS.flag, trig: ['hwGricks'], music: 'boss', line: HW.LINES.gricks,
      place: function (B2, placed) { if (Gu && Gu.placeOn) Gu.placeOn(B2, placed, HW.GRICKS.foes, HW.GRICKS.minGap); placed.forEach(function (u) { u.conds = u.conds || {}; u.conds.hidden = true; u.hidden0 = true; }); set.placed = placed.map(function (u) { return u.kind + '@' + u.x + ',' + u.y; }); },
      onSpill: function (B2) { if (Gu && Gu.seatOn) set.opening = Gu.seatOn(B2, HW.GRICKS.foes, HW.GRICKS.minGap); } };
    HW.grickLast = set;
    yield* M.inPlace(B, 'hwgricks', set);
    if (R0.flags[HW.GRICKS.flag]) { B.card(D.roam.wrap([HW.LINES.gricksWon]), 300); yield 30; }
  };
  // THE GREAT CAVERN (the realm's leg one: "a big open cavern to the south, too wide to seal"; the road's page: "open caverns off the road where it was not -- the dark in
  // them is where things come from"): no set fight -- the road's table on its squares, as on every road floor (his "2 the road is a roam and should random like gulch and
  // the wet"); the floor built for those fights: the shelf the road runs on, the lip and the one ramp down, the stone forest below
  HW.CAVERN = 'hw_cavern';
  HW.LINES.lip = 'East of the made road the floor drops away twenty feet into a cavern your light does not cross: no wall to seal it, no seal to set. Stone stands up out of it in a forest.';

  // ---------------------------------------------------------------- the floor's own map (js/mines.js M.FLOORS `own`)
  HW.map = function (key) {
    return function (hour, flags) {
      var rows = HW.rowsOf(key, flags), h = rows.length, w = rows[0].length, trig = [], lights = [];
      var sign = function (x, y, text, id) { return { id: id || 'hwsign' + x + '_' + y, rect: [x, y, 1, 1], on: 'use', script: 'hw:sign', text: text }; };
      for (var x = 0; x < w; x++) {
        if (rows[h - 1].charAt(x) !== '#') trig.push({ id: 'hwback' + x, rect: [x, h - 1, 1, 1], on: 'step', script: 'hw:back' });
        if (rows[0].charAt(x) !== '#') trig.push({ id: 'hwnorth' + x, rect: [x, 0, 1, 1], on: 'step', script: 'hw:north' });
      }
      (HW.SEALS[key] || []).forEach(function (s, i) { if (s[2] === 'whole') trig.push(sign(s[0], s[1], HW.LINES.seal, 'hwseal' + i)); else if (s[2] === 'cut') trig.push(sign(s[0], s[1], HW.LINES.sealCut, 'hwseal' + i)); });
      if (key === HW.MOUTH) {
        trig.push({ id: 'hwSquad', rect: HW.SQUAD.rect.slice(), on: 'step', script: 'hw:squad', cond: '!flag:' + HW.SQUAD.flag });
        trig.push({ id: 'hwPullOff', rect: [8, 34, 11, 1], on: 'step', script: 'hw:sign', text: HW.LINES.pullOff, once: true, cond: 'flag:' + HW.SQUAD.flag });
      }
      if (key === HW.BREACH) {
        trig.push({ id: 'hwCutSeal', rect: HW.CUT.rect.slice(), on: 'step', script: 'hw:cut', cond: '!flag:' + HW.CUT.flag });
        HW.CUT.seam.forEach(function (q, i) { trig.push({ id: 'hwVein' + i, rect: [q[0], q[1], 1, 1], on: 'use', script: 'hw:vein' }); });
        trig.push({ id: 'hwRug', rect: HW.RUG.at.concat([1, 1]), on: 'use', script: 'hw:rug' });
        if (flags && flags[HW.DEAD.hw_breach.flag]) trig.push({ id: 'hwDeadEnd', rect: [1, 3, 6, 6], on: 'step', script: 'hw:sign', text: HW.LINES.deadEnd, once: true });
        trig.push({ id: 'hwBackCave', rect: [13, 11, 2, 1], on: 'step', script: 'hw:sign', text: HW.LINES.backCave, once: true });
        if (!(flags && flags[HW.CUT.flag])) lights.push({ id: 'goblinfire', kind: 'map', x: HW.CUT.fire[0], y: HW.CUT.fire[1], bright: 20, dim: 20, color: 'fire', flame: true }); // (the goblins' fire, its light while it burns)
      }
      if (key === HW.DEN) {
        trig.push({ id: 'hwGricks', rect: HW.GRICKS.rect.slice(), on: 'step', script: 'hw:gricks', cond: '!flag:' + HW.GRICKS.flag });
        trig.push({ id: 'hwCleft', rect: [20, 20, 1, 2], on: 'step', script: 'hw:sign', text: HW.LINES.cleft, once: true });
      }
      if (key === HW.CAVERN) trig.push({ id: 'hwLip', rect: [10, 14, 1, 8], on: 'step', script: 'hw:sign', text: HW.LINES.lip, once: true });
      var UN = D.roam && D.roam.USE_NAME; // (the foot line's "E: <what>", as Sólskaft names its squares -- not the trigger's id)
      if (UN) trig.forEach(function (t) { if (t.on !== 'use') return; UN[t.id] = /^hwseal/.test(t.id) ? (t.text === HW.LINES.sealCut ? 'the cut seal' : 'the seal') : /^hwVein/.test(t.id) ? 'the seam' : t.id === 'hwRug' ? 'the rug' : UN[t.id]; });
      return { id: key, name: 'The Highway', rows: rows, legend: HW.LEGEND, music: 'dungeon', exits: {}, dark: true, lights: lights, npcs: [], triggers: trig, chests: [], zones: HW.zones(key, w, h) };
    };
  };
  M.FLOORS[HW.MOUTH] = { src: HW.MOUTH, own: true, map: HW.map(HW.MOUTH), door: HW.MOUTH, place: 'The Highway', sub: 'the mouth and the sealed mile', save: false, clock: true, iso: true,
    rate: { squaresPerHour: 500, fightHours: 0.25 }, phase: function () { return 'dark'; }, phaseLine: function () { return ''; }, // (no day under the rock: the road's hours are its marches')
    gates: { gate: [HW.ENTRY[0], HW.ENTRY[1], HW.ENTRY[2]], north: [12, 1, [0, 1]] } };
  M.FLOORS[HW.BREACH] = { src: HW.BREACH, own: true, map: HW.map(HW.BREACH), door: HW.BREACH, place: 'The Highway', sub: 'the breach\'s mile', save: false, clock: true, iso: true,
    rate: { squaresPerHour: 500, fightHours: 0.25 }, phase: function () { return 'dark'; }, phaseLine: function () { return ''; },
    gates: { south: [29, 42, [0, -1]], north: [29, 1, [0, 1]] } };
  M.FLOORS[HW.DEN] = { src: HW.DEN, own: true, map: HW.map(HW.DEN), door: HW.DEN, place: 'The Highway', sub: 'the turn-off to the Grick Den', save: false, clock: true, iso: true,
    rate: { squaresPerHour: 500, fightHours: 0.25 }, phase: function () { return 'dark'; }, phaseLine: function () { return ''; },
    gates: { south: [25, 38, [0, -1]], north: [25, 1, [0, 1]] } };
  M.FLOORS[HW.CAVERN] = { src: HW.CAVERN, own: true, map: HW.map(HW.CAVERN), door: HW.CAVERN, place: 'The Highway', sub: 'the lip of the great cavern', save: false, clock: true, iso: true,
    rate: { squaresPerHour: 500, fightHours: 0.25 }, phase: function () { return 'dark'; }, phaseLine: function () { return ''; },
    gates: { south: [7, 34, [0, -1]], north: [7, 1, [0, 1]] } };

  // the floor laid: the grid's own letters back over the first game's names (stalagmites 'P', rubble 'r'), the cave's art and the made road's (js/caveart.js), the words
  var floor0 = M.floor;
  M.floor = function (key, q, flags, hour) {
    var def = floor0.apply(this, arguments); if (!HW.isFloor(key)) return def;
    flags = flags || {};
    def.rows = HW.rowsOf(key, flags);
    if (HW.HEIGHTS[key]) def.heights = HW.HEIGHTS[key].slice(); // (the great cavern's shelf and lip: js/iso.js `heights`)
    if (key === HW.BREACH) { def.tents = HW.CUT.tents.map(function (t) { return t.slice(); }); def.fire = HW.CUT.fire.slice(); def.bones = HW.CUT.bones.map(function (b) { return b.slice(); }); def.rubble = true; def.hwRug = { at: HW.RUG.at.slice(), found: !!flags[HW.DEAD.hw_breach.flag] }; } // (the camp's tents, fire and bones: js/circles.js, goblincamp_p1)
    def.caveArt = true; // (the cave's floor and walls, the stalagmites and stalactites, and the king's road on every '=' in hwfloor_p1: js/caveart.js)
    def.hwSeals = (HW.SEALS[key] || []).slice();
    def.ft = 5; def.hud = 'The Highway';
    var first = !flags['seen:' + key]; flags['seen:' + key] = 1; def.firstVisit = first;
    def.hello = ['{y}THE HIGHWAY{/}, ' + M.FLOORS[key].sub + '.'].concat(first ? [(HW.ARRIVE && HW.ARRIVE[key]) || HW.LINES.arrive] : [], [key === HW.MOUTH ? HW.LINES.hello : HW.LINES.helloOn, '{g}Click to walk, or the arrows. E: a word, a door. O: the formation. L: the floor map.{/}']);
    def.where = function () { return HW.where(key); };
    return def;
  };
  HW.where = function (key) {
    var t = D.roam && D.battle && D.battle.roam && D.battle.roam.token; if (!t) return M.FLOORS[key].sub;
    if (key === HW.MOUTH) return t.y >= 54 ? 'the gate\'s apron' : t.y >= 18 && t.y <= 35 ? 'the pull-off' : 'the sealed stretch';
    if (key === HW.DEN) return t.x <= 16 ? 'the Grick Den' : t.x <= 21 ? 'the cleft' : 'the made road by the cleft';
    if (key === HW.CAVERN) return t.x >= 12 ? 'the great cavern' : 'the lip of the great cavern';
    if (key === HW.BREACH) return t.x <= 6 ? 'the dead end' : t.y <= 11 && t.x <= 21 ? 'the back cave' : t.y <= 15 && t.x <= 21 ? 'the passage behind the camp' : t.x <= 21 ? 'the goblins\' camp' : t.x <= 24 ? 'the cut seal' : 'the breach\'s mile';
    return M.FLOORS[key].sub;
  };

  // the seals in the wall: hwseal_p1's cells on their squares, drawn over the cave's wall module at that face (the anchor the square's rear vertex: the sheet's note)
  var SEAL = 'hwseal_p1', iso = D.iso;
  var sheetOf = function (k) { var sh = D.SHEETS && D.SHEETS[k], im = sh && D.images && D.images[sh.image]; return im && im.naturalWidth ? { sh: sh, im: im } : null; };
  HW.sealCell = function (s) { return s[2] === 'cut' ? 'seal_cut_y' + (1 + ((s[0] * 7 + s[1] * 3) % 4)) : s[2] === 'seam' ? 'truesilver_' + (1 + ((s[0] + s[1]) % 3)) + '_y' : 'seal_whole_y'; };
  if (iso && iso.load) {
    var load0 = iso.load;
    iso.load = function (def) {
      var m = load0.apply(this, arguments);
      if (!def || !m || !m.props || !(def.hwSeals || def.hwRug)) return m;
      var asked = false;
      // THE RUG (B: "a rug tile `R` on the floor at the back wall"; the art desk's rug is in 108 paste 3, HELD on his "code-build the stations and look/test before
      // deciding what tiles it needs" -- so the code's: a hide rug flat on its square, stitched, its corners curled; once the hole is found, rolled back off a black hole)
      if (def.hwRug) {
        var rs = m.at(def.hwRug.at[0], def.hwRug.at[1]), found = def.hwRug.found;
        if (rs) m.props.push({ kind: 'rug', sq: rs, depth: rs.x + rs.y, layer: -0.9, gz: rs.gz, draw: function (ctx) {
          var c = iso.center(rs.x, rs.y, rs.gz), P = function (dx, dy) { return iso.toScreen(c.x + dx, c.y + dy); };
          var dia = function (k, fill, stroke) { var a = P(0, -16 * k), b = P(32 * k, 0), d = P(0, 16 * k), e = P(-32 * k, 0); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(d.x, d.y); ctx.lineTo(e.x, e.y); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); } };
          if (found) { dia(0.55, '#050407', '#2a2018'); var r0 = P(-20, -12); ctx.fillStyle = '#5a3a24'; ctx.fillRect(Math.round(r0.x - 9), Math.round(r0.y - 3), 18, 6); return; } // (the hole, the rug rolled against the wall)
          dia(0.82, '#6b4428', '#3a2414'); dia(0.6, '#7a5232', '#9a6a40');
        } });
      }
      (def.hwSeals || []).forEach(function (sl) {
        var s = m.at(sl[0], sl[1]); if (!s || !s.open) return;
        var name = HW.sealCell(sl);
        m.props.push({ kind: 'seal', caveName: name, sq: s, depth: s.x + s.y - 0.4, gz: s.gz, draw: function (ctx) {
          var S = sheetOf(SEAL), b = S && S.sh.tiles[name] && S.sh.tiles[name].split(',').map(Number);
          if (!b) { if (!asked && D.spr && D.spr.load && D.SHEETS && D.SHEETS[SEAL] && !D.spr.offline) { asked = true; D.spr.load(D.SHEETS[SEAL].image); } return; }
          var c = iso.center(s.x, s.y, s.gz), a = iso.toScreen(c.x, c.y - 16);
          ctx.drawImage(S.im, b[0], b[1], b[2], b[3], Math.round(a.x - b[4]), Math.round(a.y - b[5]), b[2], b[3]);
        } });
      });
      m.sorted = null;
      return m;
    };
  }

  // ---------------------------------------------------------------- the squares: the signs, the ways off, the set fight
  var trigger0 = M.trigger;
  M.trigger = function* (B, trig, at) {
    var s = trig.script; if (!/^hw:/.test(s || '')) { yield* trigger0.apply(this, arguments); return; }
    if (s === 'hw:sign') { D.sfx('popup'); B.card(D.roam.wrap([trig.text]), 360); yield 20; return; }
    if (s === 'hw:squad') { yield* HW.squad(B, true); return; }
    if (s === 'hw:cut') { yield* HW.cutSeal(B, true); return; }
    if (s === 'hw:vein') { yield* HW.vein(B); return; }
    if (s === 'hw:rug') { yield* HW.rug(B); return; }
    if (s === 'hw:gricks') { yield* HW.gricks(B); return; }
    if (s === 'hw:back') {
      var SK = D.solskaft, key = D.roam.def.key;
      if (key !== HW.MOUTH) { yield* HW.march(B, key, 'south'); return; } // (back down the road: the march the other way)
      if (SK && M.FLOORS[SK.CART]) { yield* M.go(B, SK.CART, [HW.CART_BACK[0], SK.Y(HW.CART_BACK[1])], HW.CART_BACK[2], [HW.LINES.back]); return; }
      M.stepBack(B); return;
    }
    if (s === 'hw:north') { yield* HW.march(B, D.roam.def.key, 'north'); return; }
  };
  // THE MARCH: off a place's far end, the hours spent on the made road (js/mines.js M.pass) and the next place's near end. A place not built yet: the road's line, and back
  // (the desk's 12-02 estimate, standing as a lean: about two hours a march; the walk on a floor spends nothing, its fights fifteen minutes each)
  HW.LINES.marchN = 'Two hours on the made road, north: the seals go by in the wall one after another, pale, and nothing comes out of the dark either side.';
  HW.LINES.marchS = 'Two hours back down the made road, south, toward the gate.';
  HW.NORTH = { hw_breach: 'The made road runs on north into the dark, past the turn-off to the caves south of it, toward First Lamp.',
    hw_cavern: 'The made road runs on north off the cavern\'s lip, and somewhere ahead of it a light: First Lamp.' };
  HW.ARRIVE = { hw_breach: 'Here the west wall is broken: a seal cut out of it, and firelight beyond the hole where it stood.',
    hw_grickden: 'A cleft opens in the west wall, broad and unsealed. Past it the stone stands in teeth.',
    hw_cavern: 'The east wall falls away. The made road runs on along the lip of a cavern too wide to seal.' };
  HW.NEXT = {
    hw_mouth: { north: { key: 'hw_breach', at: [29, 42, [0, -1]], hours: 2, lines: [HW.LINES.marchN] } },
    hw_breach: { south: { key: 'hw_mouth', at: [12, 1, [0, 1]], hours: 2, lines: [HW.LINES.marchS] }, north: { key: 'hw_grickden', at: [25, 38, [0, -1]], hours: 2, lines: [HW.LINES.marchN] } },
    hw_grickden: { south: { key: 'hw_breach', at: [29, 1, [0, 1]], hours: 2, lines: [HW.LINES.marchS] }, north: { key: 'hw_cavern', at: [7, 34, [0, -1]], hours: 2, lines: [HW.LINES.marchN] } },
    hw_cavern: { south: { key: 'hw_grickden', at: [25, 1, [0, 1]], hours: 2, lines: [HW.LINES.marchS] }, north: null } // (First Lamp's bay next)
  };
  HW.march = function* (B, key, side) {
    var nx = (HW.NEXT[key] || {})[side];
    if (!nx || !M.FLOORS[nx.key]) { M.stepBack(B); D.sfx('popup'); B.card(D.roam.wrap([HW.NORTH[key] || HW.LINES.north]), 300); yield 20; return; }
    yield* M.pass(B, nx.hours || HW.MARCH);
    yield* M.go(B, nx.key, [nx.at[0], nx.at[1]], nx.at[2], nx.lines || []);
  };

  // ---------------------------------------------------------------- the same squares as a grid map (the benches play the set fight on them: data/fights.js's shape)
  // The pull-off and the stretch either side of it, y 12-41 of the floor (HW.CROP), the party where the squad's trigger finds them and the squad where it comes from
  HW.CROP = { hw_mouth: 12, hw_breach: 12, hw_grickden: 3 };
  HW.fightMap = function (key, y0, y1, entry) {
    var rows = HW.ROWS[key].slice(y0, y1 + 1);
    // (storyOnly: the Pocket DM's table does not deal it -- js/pocket.js mapIds; the road's places are the story's)
    return { storyOnly: true, caveArt: true, rubble: true, name: 'The Highway', sub: M.FLOORS[key].sub, dark: true, step: 10, rows: rows, entry: entry.map(function (e) { return [e[0], e[1] - y0]; }), foes: [], wave: null };
  };
  if (D.MAPS) D.MAPS.hw_mouth_fight = HW.fightMap(HW.MOUTH, HW.CROP.hw_mouth, 41, [[11, 37], [12, 37], [13, 37], [14, 37], [10, 38], [15, 38]]);
  if (D.FIGHTS) D.FIGHTS.push({ id: 'hwsquad', story: true, level: 6, map: 'hw_mouth_fight', name: 'The Squad on the Road', sub: 'the highway, leg one: the mouth', music: 'boss',
    intro: HW.LINES.squad, from: 'the realm\'s canon (solskaft.md, THE STATION OF NINE): "a file of three on leg one meets a hobgoblin squad and its sergeant"; sized for four at 6 (his 12-02)',
    won: 'THE SQUAD IS BROKEN.', foes: HW.SQUAD.foes.map(function (f, i) { return { id: 'sq' + i, kind: f[0], at: [f[1], f[2] - HW.CROP.hw_mouth] }; }), wave: null });
  // the breach's camp, y 12-33 (the passage behind the camp to the road's far shoulder), the party in the cut seal's neck and on the shoulder by it; the tents and fire stand
  if (D.MAPS) { D.MAPS.hw_breach_fight = HW.fightMap(HW.BREACH, HW.CROP.hw_breach, 33, [[23, 19], [24, 19], [23, 20], [24, 20], [25, 19], [25, 20]]);
    var cb = HW.CROP.hw_breach, mb = D.MAPS.hw_breach_fight; mb.tents = HW.CUT.tents.map(function (t) { return [t[0], t[1] - cb, t[2]]; }); mb.fire = [HW.CUT.fire[0], HW.CUT.fire[1] - cb]; mb.bones = HW.CUT.bones.map(function (b) { return [b[0], b[1] - cb]; }); mb.lights = [[HW.CUT.fire[0], HW.CUT.fire[1] - cb, 20, 'fire']]; }
  if (D.FIGHTS) D.FIGHTS.push({ id: 'hwcutseal', story: true, level: 6, map: 'hw_breach_fight', name: 'The Cut Seal', sub: 'the highway, leg one: the breach', music: 'boss',
    intro: 'A warranted wall, breached from the far side. Beyond it, a camp: hide tents, bones, a fire, and the smell of goblins. The camp comes up off its blankets, blades first.',
    from: 'the story build lane\'s B: "6-8 goblins and a bugbear chief as their pecking-order top, the hobgoblins OUT of the first clear", sized for four at 6 (his 12-02) with two bugbears under the chief',
    won: 'THE CAMP IS BROKEN.', foes: HW.CUT.foes.map(function (f, i) { return { id: 'cs' + i, kind: f[0], at: [f[1], f[2] - HW.CROP.hw_breach] }; }), wave: null });
  // the Grick Den, y 3-36: the cave whole, the party out of the cleft, the gricks hidden in the stone as the floor's are
  if (D.MAPS) D.MAPS.hw_grickden_fight = HW.fightMap(HW.DEN, HW.CROP.hw_grickden, 36, [[15, 20], [16, 20], [15, 21], [16, 21], [17, 20], [17, 21]]);
  if (D.FIGHTS) D.FIGHTS.push({ id: 'hwgricks', story: true, level: 6, map: 'hw_grickden_fight', name: 'The Grick Den', sub: 'the highway, leg one: off the road', music: 'boss',
    intro: HW.LINES.gricks, from: 'the first game\'s S.grickDen (three gricks; five with the king), sized for four at 6 (his 12-02): five', won: 'THE DARK IS ONLY DARK AGAIN.',
    foes: HW.GRICKS.foes.map(function (f, i) { return { id: 'gr' + i, kind: f[0], at: [f[1], f[2] - HW.CROP.hw_grickden], hidden: true }; }), wave: null });
})();
