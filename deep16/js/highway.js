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
    ],
    // FIRST LAMP (34 x 30), grey first: the made road x 20-23 north through the widened bay (x 14-29, y 7-22, dressed); off the bay's west side the
    // barrack-cut (x 3-11, y 8-14), and the rune-room (x 3-11, y 16-22) sunk two steps below the road (HW.HEIGHTS) with the circle in its floor
    // (12-10, THE BAY DRESSED below: the tallow store 'k' at the tower's foot x 14-16, y 7 and x 14, y 8; the hearth's corner x 3-4, y 8 clear of a cot, the ninth cot
    // at 3,13; the trough's two pool squares at 15-16,21 floor now, the stone trough standing at 16-17,21)
    hw_lamp1: [
    '###################.====.#########', '###################.====.#########', '##################..====..########', '##################..====..########',
    '##################..====..########', '##################..====..########', '##################..====..########', '##############kkk=============####',
    '###===y=y===##k===============####', '###=========##================####', '###===========================####', '###===========================####',
    '###=========##================####', '###y========##================####', '###=y=y=y=y=##================####', '##############================####',
    '###=========##================####', '###=========##================####', '###===========================####', '###===========================####',
    '###=========##================####', '###=========##================####', '###=========##================####', '##################..====..########',
    '##################..====..########', '##################..====..########', '##################..====..########', '###################.====.#########',
    '###################.====.#########', '###################.====.#########'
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
    ],
    hw_lamp1: [
    '2222222222222222222222222222222222', '2222222222222222222222222222222222', '2222222222222222222222222222222222', '2222222222222222222222222222222222',
    '2222222222222222222222222222222222', '2222222222222222222222222222222222', '2222222222222222222222222222222222', '2222222222222222222222222222222222',
    '2222222222222222222222222222222222', '2222222222222222222222222222222222', '2222222222222222222222222222222222', '2222222222222222222222222222222222',
    '2222222222222222222222222222222222', '2222222222222222222222222222222222', '2222222222222222222222222222222222', '2222222222222222222222222222222222',
    '2220000000002222222222222222222222', '2220000000002222222222222222222222', '2220000000000122222222222222222222', '2220000000000122222222222222222222',
    '2220000000002222222222222222222222', '2220000000002222222222222222222222', '2220000000002222222222222222222222', '2222222222222222222222222222222222',
    '2222222222222222222222222222222222', '2222222222222222222222222222222222', '2222222222222222222222222222222222', '2222222222222222222222222222222222',
    '2222222222222222222222222222222222', '2222222222222222222222222222222222'
    ]
  };
  HW.DEAD = { hw_breach: { flag: 'lairBackFound', sq: (function () { var o = []; for (var y = 3; y <= 8; y++) for (var x = 1; x <= 6; x++) o.push([x, y]); return o.concat([[7, 6], [8, 6]]); })() } };
  HW.rowsOf = function (key, flags) { // (a floor's rows by its flags: the breach's dead end laid open once the hole under the rug is found; the cut seal's neck shut once sealed)
    var rows = HW.ROWS[key].slice(), dd = HW.DEAD[key], flags = flags || {}, put = function (q, ch) { var r = rows[q[1]]; rows[q[1]] = r.slice(0, q[0]) + ch + r.slice(q[0] + 1); };
    if (dd && flags[dd.flag]) dd.sq.forEach(function (q) { put(q, '.'); });
    if (key === 'hw_breach' && flags.breachSealed) for (var y = 19; y <= 20; y++) for (var x = 21; x <= 24; x++) put([x, y], '#');
    return rows;
  };
  // the seals by the flags: the breach's cut halves until Ingrith seals it, then the one seal whole in the shut wall where the hole was
  HW.sealsOf = function (key, flags) {
    var s = (HW.SEALS[key] || []).slice(); if (key !== 'hw_breach' || !(flags || {}).breachSealed) return s;
    return s.filter(function (q) { return q[2] !== 'cut'; }).concat([[25, 19, 'whole']]);
  };
  HW.LEGEND = { '#': 'caveWall', '.': 'caveFloor', '=': 'dwarfFloor', 'P': 'caveFloor', 'r': 'caveFloor', 'y': 'dwarfFloor', '~': 'pool', 'k': 'crate' }; // (the grid's own letters are laid back over them: HW.floor)
  // the seals: each on the open square at a notch's back, the wall on its upper-left edge (hwseal_p1's _y cells, the art desk's 108 paste 5: Rekknar's sign, pale whole)
  // (the breach's: the cut seal's two halves stained red either side of the neck its cutters made, the truesilver seam they drove it through beside them -- the first
  // game's "they drove the seal right through the seam" -- and two whole down the road. Leg one's ten: four at the mouth, three here, three past)
  HW.SEALS = { hw_mouth: [[7, 49, 'whole'], [7, 41, 'whole'], [2, 24, 'whole'], [7, 8, 'whole']],
    hw_breach: [[25, 18, 'cut'], [25, 21, 'cut'], [25, 17, 'seam'], [25, 22, 'seam'], [25, 33, 'whole'], [25, 38, 'whole']],
    hw_grickden: [[21, 6, 'whole'], [21, 30, 'whole']], hw_cavern: [[3, 25, 'whole']], hw_lamp1: [[14, 9, 'slate']] }; // (First Lamp's: the seal-ledger's slate by the tower, hwseal_p1's own cell) // (the last three of leg one's ten; the great cavern itself "too wide to seal")
  HW.isFloor = function (key) { return !!HW.ROWS[key]; };
  // (LEG TWO's hooks, 12-10, js/highway2.js -- a later leg's floors are laid by this file's own code and say what is theirs here: MAPX a floor's squares, FLOORX its
  // def, WHEREX where the party stands on it, USE_NAMES the foot line's "E: <what>", STATIONS the lamps -- their own hud and no road line on the hello)
  HW.MAPX = {}; HW.FLOORX = {}; HW.WHEREX = {}; HW.USE_NAMES = {}; HW.STATIONS = { hw_lamp1: 1 };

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
  // IN PLACE, AS THE WET'S (12-09, Griz in this seat's window: "the guano mine is still using a 2D map not a roam, The road is supposed to be like the wet", "The gulch randoms are
  // wet-like now as far as I remember..."): the road's floors are mine floors, and a mine floor's random fight went onto a field cut from the floor (js/mines.js M.fieldFight,
  // the guano mine's way). As the gulch has done since 11-20 (js/gulch.js THE GULLY'S RANDOM FIGHTS IN PLACE), the road's own are the Wet's -- js/roam.js R.encounter through
  // M.inPlace: a group seen at the edge of sight, walking in, the fight where they meet, on the floor's own squares, leaving by the road's ends (HW.endRows). Set fights as before
  var encHW0 = D.roam.encounter;
  D.roam.encounter = function* (B, why, set) {
    var def = D.roam.def;
    if (!set && def && HW.isFloor(def.key)) { yield* M.inPlace(B, why, set); return; }
    yield* encHW0.apply(this, arguments);
  };
  // a random fight on the road, shown (?isoshow&beat=hwrandom&lvl=6 -- the card seat cards-1209, for the card on the road's randoms in place, as js/gulch.js's gulchrandom): on the
  // mouth's made road north of the apron by day, the next fight a few steps off (the count pinned short, HW.encSoon, once); the group seen and walking in, fought where you meet
  var resetHW0 = D.roam.resetEnc;
  if (resetHW0) D.roam.resetEnc = function (R0) { var def = D.roam.def; if (HW.encSoon && def && HW.isFloor(def.key)) { var n = HW.encSoon; HW.encSoon = 0; return n; } return resetHW0.apply(this, arguments); };
  if (M.ISO_BEATS) M.ISO_BEATS.push({ id: 'hwrandom', label: 'A RANDOM FIGHT ON THE ROAD, in place (12-09)', note: 'On the made road north of the gate\'s apron by day. Walk north a few steps: one of the road\'s groups is seen down the road and walks in, and the fight is where you meet them -- on the floor\'s own squares, out by the road\'s ends.', key: HW.MOUTH, at: [12, 50], hour: 12,
    pin: function () { HW.encSoon = 3; } });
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
    var withDwarves = M.hasGuest(B, 'pyro') || M.hasGuest(B, 'ingrith'); // (12-10, js/highway2.js: the king can be walking here now -- he joined at Second Lamp, the party having gone on past a camp never broken)
    yield* M.inPlace(B, 'hwcutseal', set);
    if (R0.flags[HW.CUT.flag] && withDwarves) R0.flags.clearedWithDwarves = 1; // (B: "a first clear made with the dwarves (clearedWithDwarves: the cut seal entered with Ingrith or Pyro as a guest)" -- no Tiny Hut after: HW.tinyHutDue. The scouts in the camp at such a clear are not built: asked)
    if (R0.flags[HW.CUT.flag]) { B.card(R.wrap([R.say8('deep.cutSealDone')]), 300); yield 30; }
  };
  // THE RETURN WITH INGRITH: THE SCOUTS, THE SEALING (the story build lane's B and C: "The return (with Ingrith, C) or a first clear made with the dwarves
  // (clearedWithDwarves) ...: the hobgoblin scouting party is in the camp ... on a SECOND clear ... MORE of them (+2 hobgoblins) and goblin-corpse tiles"; "the walk back up
  // highway_1 to the cut seal -- the scouts (B) are there now; she seals and runes it (breachSealed; the seal tile at x28 reads whole again)"; his 10-14 "on return (or if
  // first clear is with dwarves) a hobgoblin scouting party ... has checked in. They're there if first clear with dwarves, if second clear more hobgoblins as proof of breach
  // is goblin corpses"). The party back at the cut seal with Ingrith walking: the scouts in the camp among the goblins' dead -- their sergeant and four, and the second
  // clear's two more (the seat's count for "a hobgoblin scouting party": 1,300 XP x 2.5 = 3,250 adjusted, MEDIUM for four at 6 with Ingrith beside them -- bench
  // hwbeats1209). Won, Ingrith seals and runes the cut: breachSealed, the neck shut in rock, the seal drawn whole. A first clear made with the dwarves waits on the tandem's
  // muster (the escorts, solskaft-end-1209): not built here
  HW.SCOUTS = {
    flag: 'breachScouts',
    foes: [['hobsergeant', 12, 22], ['hobgoblin', 15, 19], ['hobgoblin', 16, 25], ['hobgoblin', 10, 19], ['hobgoblin', 11, 27], ['hobgoblin', 18, 21], ['hobgoblin', 14, 29]],
    corpses: [[13, 18], [17, 23], [9, 23], [15, 27], [12, 25]],
    minGap: 3
  };
  HW.LINES.scouts = 'The camp is not empty. Hobgoblins stand among the goblins\' dead, turning them over with their boots -- a scouting party, come through to see why the camp went quiet. Their sergeant sees you first.';
  HW.LINES.scoutsWon = 'The scouts are down among the goblins they came to count.';
  HW.LINES.sealing = ['Ingrith kneels at the cut with her chalk and her chisels and does not hurry. The broken plug goes back in the hole in pieces, and the pieces take the runes she cuts across them.', '"Whole," she says, and writes it in the ledger. "White again. The slate at the lamp can be chalked tonight."'];
  HW.SEALSHOW = { party: [26, 20], stand: [25, 20] }; // (the road's shoulder outside the cut, where the floor laid again puts them; the cut's mouth, x 21-24 the neck that shuts)
  HW.scoutsDue = function (flags) { return !!(flags[HW.CUT.flag] && flags.ingrithWalks && !flags.breachSealed); };
  HW.scouts = function* (B) {
    var R0 = B.roam, R = D.roam, Gu = D.gulch, flags = R0.flags; if (!HW.scoutsDue(flags) || !M.hasGuest(B, 'ingrith')) return;
    if (!flags[HW.SCOUTS.flag]) {
      var set = { list: HW.SCOUTS.foes.map(function (q) { return q[0]; }), at: [13, 22], how: 'among the goblins\' dead', flag: HW.SCOUTS.flag, trig: ['hwScouts'], music: 'boss', line: HW.LINES.scouts,
        place: function (B2, placed) { if (Gu && Gu.placeOn) Gu.placeOn(B2, placed, HW.SCOUTS.foes, HW.SCOUTS.minGap); set.placed = placed.map(function (u) { return u.kind + '@' + u.x + ',' + u.y; }); },
        onSpill: function (B2) { if (Gu && Gu.seatOn) set.opening = Gu.seatOn(B2, HW.SCOUTS.foes, HW.SCOUTS.minGap); } };
      HW.scoutsLast = set;
      yield* M.inPlace(B, 'hwscouts', set);
      if (!flags[HW.SCOUTS.flag]) return;
    }
    flags.breachSealed = 1; D.sfx('confirm');
    // THE SEALING SHOWN (12-19, bridge-1219; his note of 12-20: "text description where we can have animations, i.e. pyro's arrival, re-sealing the goblin camp" -- SHOWN,
    // NOT SAID, below): the party walks out of the camp through the cut to the road's shoulder (no step of it counted: a beat, not a walk), Ingrith goes to the cut's
    // mouth and works at it, her word, and the floor is laid again with the neck shut in rock and the seal whole. Her kneeling and the plug's pieces are not drawn (no such
    // frames): she stands at it and the chisel is heard
    var ing = M.guestUnit(B, 'ingrith'), t0 = R0.token, S = HW.showLast = { key: R.def && R.def.key, partyOut: 0, ingrithToCut: 0, worked: false, shown: false };
    if (ing && S.key === HW.BREACH) {
      if (flags[HW.SCOUTS.flag]) { B.card(R.wrap([HW.LINES.scoutsWon]), 240); yield 40; }
      var po = t0.x === HW.SEALSHOW.party[0] && t0.y === HW.SEALSHOW.party[1] ? [] : R.walkRoute(t0, HW.SEALSHOW.party);
      if (po) {
        for (var iw = 0; iw < po.length; iw++) { yield* R.step(B, t0, po[iw]); S.partyOut++; } t0.anim = 'idle'; t0.animT = B.t;
        var from = HW.leadAll && HW.leadAll.ingrith ? HW.leadAll.ingrith.at : [t0.x, t0.y];
        HW.figOut(B, ing, from); S.ingrithToCut = yield* HW.figWalk(B, ing, HW.SEALSHOW.stand); ing.facing = D.spr.facingFor(-1, 0);
        for (var ik = 0; ik < 4; ik++) { D.sfx('cursor'); yield 22; } S.worked = true; S.shown = true; B.focus(t0);
      }
    }
    yield* HW.scene(B, { name: 'Ingrith Scalebeam', what: 'at the cut seal' }, function* (sc) { // (the open screen: his "3 default policy for all")
      if (flags[HW.SCOUTS.flag] && !S.shown) yield sc.narr([HW.LINES.scoutsWon]);
      if (!S.shown) yield sc.narr([HW.LINES.sealing[0]]);
      yield sc.by(HW.WHO.ingrith, [HW.LINES.sealing[1]], 'welcoming');
    });
    if (S.shown) HW.figIn(B, ing);
    yield* M.go(B, HW.BREACH, [26, 20], [1, 0], [], null, { quiet: true }); // (the floor laid again: the neck shut, the seal whole; the party on the road's shoulder outside it)
  };
  // the truesilver in the cut (the first game's S.vein: not with goblins at your back; once, a lump the size of a fist)
  HW.vein = function* (B) {
    var R0 = B.roam, R = D.roam, flags = R0.flags, say;
    if (!flags[HW.CUT.flag]) say = [R.say8('deep.veinBusy')];
    else if (flags.lumpTaken) say = [R.say8('deep.veinDone')];
    else { flags.lumpTaken = 1; R.give(B, 'truesilver', 1, 'the seam'); D.sfx('chest'); say = [R.say8('deep.vein'), '{y}' + ((DS.DATA.items.truesilver || {}).name || 'Truesilver') + '{/} to the pack.']; }
    D.sfx('popup'); B.card(R.wrap(say), 360); yield 20;
  };
  // the rug: an ACTIVE search, the party's best Investigation rolled silently (as Ásdís's supper rolls: js/asdis.js), once a visit; found, the floor laid again with the crawl
  // and the dead end open (HW.rowsOf). The seat's mechanism, the primer's gap 7 lean -- no SEARCH on a roam floor was built before
  HW.rugRoll = function (B) {
    var best = null; (B.roam.members || []).forEach(function (m) { var h = m.src; if (!h || h.guest || h.dead || h.ko) return; var v = DS.R.skill(h, HW.RUG.skill, 'int'), r = 1 + D.rint(20); if (!best || r + v > best.t) best = { who: m.name, r: r, v: v, t: r + v }; });
    return best;
  };
  HW.rug = function* (B) {
    var R0 = B.roam, R = D.roam, flags = R0.flags, fl = HW.DEAD.hw_breach.flag;
    if (flags[fl]) { D.sfx('popup'); B.card(R.wrap([HW.LINES.rugHole]), 300); yield 20; return; }
    if (R0.rugTried) { D.sfx('popup'); B.card(R.wrap([HW.LINES.rugNone]), 300); yield 20; return; }
    R0.rugTried = true; var b = HW.rugRoll(B); HW.rugLast = b;
    if (!b || b.t < HW.RUG.dc) { D.sfx('popup'); B.card(R.wrap([HW.LINES.rugNone]), 300); yield 20; return; }
    flags[fl] = 1; D.sfx('confirm'); B.card(R.wrap([HW.LINES.rugFound]), 360); yield 30;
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
    var set = { list: HW.GRICKS.foes.map(function (f) { return f[0]; }), at: [7, 20], how: 'out of the stone', flag: HW.GRICKS.flag, trig: ['hwGricks'], music: 'underroad', line: HW.LINES.gricks,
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

  // ---------------------------------------------------------------- FIRST LAMP: the bay, grey first (his 12-02 (8): "get the tiles for the caves and the road first and
  // code-build the stations and look/test before deciding what tiles it needs? lean yes")
  // The realm (TarlynsPit/wiki/solskaft.md, THE STATIONS AS BUILDINGS and THE THREE, CANON 10-14): "a station is a widened bay of the road, not a building on it -- room for
  // two carts to pass and one to turn, the rooms (lamp-house, barrack-cut, cistern, store) sculpted off one side of the bay"; "the lamp burns tallow ... a tallow store at the
  // tower's foot"; "the cistern is seep-fed ... a trough at the bay"; "the count of seals is a slate at the tower"; "the circle sits in the bay at First and Second Lamp"; "a
  // hearth in every station's barrack-cut"; "each station keeps litters and a line of names cut in its wall"; First Lamp, "a barrack-cut for eight and a warden; the
  // rune-bench -- the ledger's seal-and-rune kit kept here, the slate with ten marks; the hearth where a party's first night on the road is talked through". THE STATION
  // OF NINE: a warden (Ulf), two files of three, the lamp-keeper and the cook.
  // LEAN BUILT, NOT RULED (the 12-02 desk's recommendation, his later word that it is answered in this seat's brief): the circle in a rune-room off the bay beside the
  // rune-bench, sunk two steps below the road (the page has the square OPEN; "in the bay" read as off it). Dormant until Ingrith spins it (C: with the morning, to come).
  // Built here: the floor, its people and their words, the hearth's night. Not yet (the story build lane's C and H, next): the shield talk at the first night, Ingrith's
  // morning, the walk back to the breach and its scouts, the circle spun and Pyro through it, the Ledger-Lamp's three charges, the Tiny Hut from Ulf.
  HW.LAMP1 = 'hw_lamp1';
  HW.STATION = {
    tower: [15, 9], slate: [14, 9], crates: [[14, 7], [15, 7], [16, 7], [14, 8]], trough: [[16, 21], [17, 21]],
    circle: { at: [7, 19], sheet: 'zodiacwheel_p1', state: 'flush' },
    hearth: [3, 9], names: [27, 7], litters: [29, 7], runeBench: [3, 17]
  }; // (12-10: the store four squares; the trough the two its stone stands on; the litters where the drawn rack stands, 29,7; the rest as laid 12-09)
  // THE BAY DRESSED (2026-12-10, the lamp-bay seat lampbay-1210, started by the lanes desk of 12-10. His words: on live 12-09, "main floor feels a little sparse"; to the
  // desk, "should the bay be sparse?"; and on the desk's answer -- open in the middle, busy at the walls, by the station's work on the realm page -- "1 - that lean sounds
  // like an opus and everything you said before it makes more sense". So: each fitting where the station's work puts it (TarlynsPit/wiki/solskaft.md THE STATIONS AS
  // BUILDINGS 1-8, THE THREE NOT IDENTICAL: FIRST LAMP), from art in stock, and the road and the bay's middle left clear for two carts to pass and one to turn.
  //   THE LAMP-HOUSE CORNER (2: "a tallow store at the tower's foot"): casks and crates against the north wall and the west beside the tower (skcart_p1); the up-cart
  //     drawn up at the store to be unloaded (4: "dwarves draw the carts -- hand-haul on the shafts"), its shafts off the road.
  //   THE SEAL-WORKS (5: "the count of seals is a slate at the tower"; FIRST LAMP: "the rune-bench -- the ledger's seal-and-rune kit kept here"): the slate as it was;
  //     a rune panel in the bay's wall beside the rune-room's door and another in the rune-room's wall over the bench (workedstone_p1); the bench a dwarf-cut stone
  //     bench out from that wall (skassay_p1), a kept lamp in the room's corner (skfun_p1).
  //   THE WATER (3: "the cistern is seep-fed and overflows to a drain under every station ... a trough at the bay"): the stone trough in the bay's south-west
  //     corner where the pool was, toward the cistern behind the west wall (skstreet_p1), the drain's grate at its end (the grate the code's: no stock holds one).
  //   THE CART-HALT (1: "room for two carts to pass and one to turn"): an empty cart turned out of the road on the east side, shafts down, waiting for the up-haul.
  //   THE DEAD'S ROAD (8: "litters and a line of names cut in its wall"): the names cut in two panels of the north wall (skfun_p1's name wall); the litters' square
  //     before them as it was, nothing drawn (no stock holds a litter).
  //   THE BARRACK-CUT (7: "a hearth in every station's barrack-cut ... its flue shares the lamp's"; FIRST LAMP: "the hearth where a party's first night on the road is
  //     talked through"): a wall hearth burning in the corner, its breast up the wall (sklodge_p1), the hearthstone before it the square E is pressed on, as before;
  //     the cook's shelf on the wall beside it and a table and two stools by it (sklodge_p1); the file's spears racked on the wall between the cots (skstreet_p1);
  //     nine cots, one moved from beside the fire to the west wall.
  //   THE STATION'S WALLS: dressed -- the worked-stone halls' walls and stubs in place of the raw cavern's round the bay and its rooms (workedstone_p1: the cave kit's
  //     own names, so js/caveart.js's pieces are laid from it), lit lamp brackets on the north wall either side of the road and on the west wall between the two doors.
  // THE DRAWN FITTINGS LAID (2026-12-10 later, the same seat, on the desk's relay of his "Lamp props in Fresh." and, of the seat's leans, "6 - leans"): art-wanted 124
  // and 125's station pages, cut to hwlamp_p1 (tools/hwlamp-sheet.py), each in the place its function gives it and in its stand-in's place where one stood --
  //   the tallow store's four squares: the store's own stone chests, one standing open (for Sólskaft's casks and crates);
  //   the wall of names: the drawn panels, two variants (for Sólskaft's name wall); the litters racked in the corner past them, and one laid down under them;
  //   the lamp's flue crowning the tower, its smoke moving;
  //   the water: the cistern, seeping, where the trough stood (for the street's trough); its overflow's slot in the paving beside it and the drain's grate (for the
  //     code's) a square on; the seep's spout and basin on the west wall between the bracket and the rune-room's door;
  //   the rune-bench's kit laid out on the bench; the chocks and halt-post at the halted cart; the shaft-harness on the west wall by the lamp-house;
  //   two of the other file asleep on their cots (two cots' squares: the count still nine).
  var WSTONE = 'workedstone_p1', CARTS = 'skcart_p1', FUNS = 'skfun_p1', LODGE = 'sklodge_p1', STREET = 'skstreet_p1', ASSAY = 'skassay_p1', LAMPS = 'hwlamp_p1';
  HW.DRESS_SHEETS = [WSTONE, CARTS, FUNS, LODGE, STREET, ASSAY, LAMPS];
  HW.DRESS_MORE = {}; HW.dressSheets = function (key) { var l = HW.DRESS_SHEETS.concat(HW.DRESS_MORE[key] || []); (HW.FIT[key] || []).forEach(function (f) { if (f.k && l.indexOf(f.k) < 0) l.push(f.k); }); return l; }; /* (and every sheet its fittings are cut from: a sheet nobody names is never fetched, and the piece never seen -- 12-27) */ // (a floor's own sheets past the stations' seven, asked for on that floor alone: Deepholm's door, js/highway4.js, 12-23)
  HW.DRESSED = { hw_lamp1: [1, 6, 31, 23] }; // (the rock squares that are the station's: x0, y0, x1, y1)
  // a far wall's face that is something: 'L' a rock square's face toward +y (a wall along x), 'R' toward +x (along y), by the rock's own square -> [sheet, cell]
  HW.FACES = { hw_lamp1: { 'R:13,17': [WSTONE, 'wall_84_y_rune_panel'], 'R:2,17': [WSTONE, 'wall_84_y_rune_panel'], 'L:27,6': [LAMPS, 'wall_names_x_1'], 'L:28,6': [LAMPS, 'wall_names_x_2'],
    'L:4,7': [LODGE, 'crockery_shelf_x'], 'L:9,7': [STREET, 'spear_rack_x'] } };
  // the fittings: `at` the first square, `foot` [along x, along y] (1 x 1 unless said), `cells` one cell or a loop of them at `fps`; `stand` what stands there (its
  // squares not walked through, as the tower's; `standRest` what its further squares are called); `wall` a piece hung on the wall behind an open square (walked
  // under); `flat` a piece flat in the paving (walked over, under all that stands); `over` a piece set on what already stands on its square (the flue on the tower,
  // the kit on the bench); `code` the code's own drawing
  var FIRE4 = ['hearth_x_lit_01', 'hearth_x_lit_02', 'hearth_x_lit_03', 'hearth_x_lit_04'], KEPT4 = ['kept_lamp_01', 'kept_lamp_02', 'kept_lamp_03', 'kept_lamp_04'];
  var loop4 = function (stem) { return [1, 2, 3, 4].map(function (n) { return stem + n; }); };
  HW.FIT = { hw_lamp1: [
    { id: 'tallow1', k: LAMPS, cells: ['tallow_store_shut'], at: [14, 7] }, { id: 'tallow2', k: LAMPS, cells: ['tallow_store_open'], at: [15, 7] }, { id: 'tallow3', k: LAMPS, cells: ['tallow_store_shut'], at: [16, 7] }, { id: 'tallow4', k: LAMPS, cells: ['tallow_store_shut'], at: [14, 8] },
    { id: 'flue', k: LAMPS, cells: loop4('lamp_flue_smoke_'), fps: 4, at: [15, 9], over: true },
    { id: 'cartUp', k: CARTS, cells: ['hand_cart_x_loaded'], at: [17, 8], foot: [2, 1], stand: 'a hand cart' },
    { id: 'harness', k: LAMPS, cells: ['shaft_harness_y'], at: [14, 12], wall: true },
    { id: 'cartHalt', k: CARTS, cells: ['hand_cart_y_empty'], at: [28, 10], foot: [1, 2], stand: 'a hand cart' },
    { id: 'chocks', k: LAMPS, cells: ['wheel_chocks_halt_post'], at: [28, 12], stand: 'the halt-post' },
    { id: 'litters', k: LAMPS, cells: ['litters_racked_x'], at: [29, 7], stand: 'the litters' }, { id: 'litterDown', k: LAMPS, cells: ['empty_litter_y'], at: [29, 8], foot: [1, 2], stand: 'a litter' },
    { id: 'hearth', k: LODGE, cells: FIRE4, fps: 6, at: [3, 8], wall: true, stand: 'the hearth' },
    { id: 'table', k: LODGE, cells: ['table'], at: [8, 10], stand: 'the table' }, { id: 'stool1', k: LODGE, cells: ['stool_square'], at: [9, 10], stand: 'a stool' }, { id: 'stool2', k: LODGE, cells: ['stool_round'], at: [8, 11], stand: 'a stool' },
    { id: 'sleeper1', k: LAMPS, cells: ['cot_sleeper_x_1', 'cot_sleeper_x_2'], fps: 0.5, at: [10, 8], foot: [2, 1], stand: 'a cot', standRest: 'a sleeper' },
    { id: 'sleeper2', k: LAMPS, cells: ['cot_sleeper_y_1', 'cot_sleeper_y_2'], fps: 0.5, at: [3, 11], foot: [1, 2], stand: 'a cot', standRest: 'a sleeper' },
    { id: 'runeBench', k: ASSAY, cells: ['stone_bench_x'], at: [3, 17], foot: [2, 1], stand: 'the rune-bench' }, { id: 'runeKit', k: LAMPS, cells: ['rune_bench_kit'], at: [3, 17], foot: [2, 1], over: true, off: [-2, 20] }, // (`off`: px from the cell's own vertex -- the kit drawn for a taller bench than the assay's; 12-19, his "kinda hanging off the side of the bench": it sat at [4, 12], the stamp half off the bench's back edge, and is set down toward the bench's middle)
    { id: 'cistern', k: LAMPS, cells: loop4('cistern_x_seep_'), fps: 4, at: [16, 21], foot: [2, 1], stand: 'the trough' }, // (two squares out from the west wall: the rock south-west of the bay stands between the eye and the wall's foot)
    { id: 'overflow', k: LAMPS, cells: loop4('overflow_drain_'), fps: 4, at: [18, 21], flat: true }, { id: 'grate', k: LAMPS, cells: ['drain_grate_plain'], at: [18, 22], flat: true },
    { id: 'spout', k: LAMPS, cells: loop4('wall_spout_basin_y_'), fps: 6, at: [14, 16], stand: 'the spout', basin: 30 },
    { id: 'keptLamp', k: FUNS, cells: KEPT4, fps: 5, at: [11, 16], stand: 'a kept lamp', light: 10 },
    { id: 'bracketW', k: WSTONE, cells: ['lamp_bracket_x_lit'], fps: 6, at: [17, 7], wall: true, light: 15 }, { id: 'bracketE', k: WSTONE, cells: ['lamp_bracket_x_lit'], fps: 6, at: [26, 7], wall: true, light: 15 },
    { id: 'bracketDoors', k: WSTONE, cells: ['lamp_bracket_y_lit'], fps: 6, at: [14, 14], wall: true, light: 15 }
  ] };
  HW.LINES.cartUp = 'A hand cart drawn up at the tallow store, loaded and roped: casks down from Sólskaft on the tariff. Two shafts and no harness. Dwarves draw the carts on this road.';
  HW.LINES.cartHalt = 'An empty cart turned out of the road with its shafts down, waiting for the up-haul. The paving under its wheels is worn in two grooves.';
  HW.LINES.tallow = 'The tallow store at the tower\'s foot: stone chests of it in pale blocks, one standing open, the lamp\'s whole diet. A tally is chalked on the nearest lid.';
  HW.LINES.spout = 'A stone spout in the wall and a basin under it: the cistern\'s seep, cold, with the taste of the rock in it.';
  // the people (THE STATION OF NINE as it stands the evening the party comes in: the warden, one file standing, the lamp-keeper and the cook; the other files out on the
  // leg's seals and asleep). Their looks are the art desk's, worn here first: ulf_p1; trooper_p1; the generic dwarf's lamp-keeper and cook (art-wanted 109 paste 1)
  HW.FOLK = [
    { id: 'ulf', at: [18, 12], dir: 'right', kind: 'trooper', sheet: 'ulf_p1', job: 'Ulf, the warden' },
    { id: 'hwtrooper1', at: [21, 15], dir: 'down', kind: 'trooper', sheet: 'trooper_p1', job: 'A trooper of the file' },
    { id: 'hwtrooper2', at: [26, 10], dir: 'left', kind: 'trooper', sheet: 'trooper_p1', job: 'A trooper of the file' },
    { id: 'hwtrooper3', at: [24, 19], dir: 'up', kind: 'trooper', sheet: 'trooper_p1', job: 'A trooper of the file' },
    { id: 'lampkeeper1', at: [16, 10], dir: 'right', kind: 'trooper', sheet: 'folkdwarf_lampkeeper_p1', job: 'The lamp-keeper' },
    { id: 'cook1', at: [5, 10], dir: 'right', kind: 'trooper', sheet: 'folkdwarf_cook_p1', job: 'The cook' },
    // (Ingrith by the slate, the morning she came and they said NOT YET: HW.INGRITH, the lean that she waits here)
    { id: 'ingrith', at: [15, 11], dir: 'right', kind: 'trooper', sheet: 'ingrith_p1', job: 'Ingrith Scalebeam', when: function (flags) { return !!(flags.ingrithMorning && !flags.ingrithWalks && !flags.breachSealed); } }
  ];
  // THEIR WORDS (drafted by the seat, RULED 09-24 the drafts stand; invented.json hw-lamp1-words-1209). The lamp-keeper and the cook: his 12-02 "3 - use them for faint
  // foreshadowing, i.e. been some grimlocks on the road this season, that's new (properly scripted don't quote)" -- his example is not a line to use; what the road past
  // First Lamp holds (the General's grimlocks, the story build lane's M) is let show at its edges, never named
  HW.WORDS = {
    ulf: ['You\'re the four that walked it alone. The king sent a runner ahead of you to say you were coming, and not to send a file out for you. Didn\'t like it. Did it.', 'The hearth\'s yours tonight, and the cots at the back. We count the seals at first light.'],
    ulfAfter: ['The breach\'s camp is broken, the file says. That\'s one cut seal fewer to mark red. Eat. Sleep.'],
    hwtrooper1: ['On the bay. Nobody comes up the road past this lamp that I haven\'t seen first.'],
    hwtrooper2: ['Our other file\'s out walking the seals. They come in at dark, they sleep, we walk.'],
    hwtrooper3: ['Ten seals on this leg. The slate by the tower says which are whole. Most days that\'s ten.'],
    lampkeeper1: ['Keeps it full, that\'s my whole work. Tallow up the tower, wick trimmed, the light out on the road so a carter can see it.', 'Second Lamp sent down twice this month their far light was out in the morning. Not burnt down. Snuffed. Somebody\'s keeping a lamp-keeper\'s hours who isn\'t one.'],
    cook1: ['Sit, there\'s bread. The kitchen\'s Sólskaft\'s, the hearth is ours.', 'Something\'s been at the scraps pit nights. Rats don\'t leave a bone that clean, and rats don\'t mind a lit lamp. This one does.']
  };
  HW.LINES.hearth = 'The barrack-cut\'s hearth, its flue up beside the lamp\'s: a fire banked for the night, the cots along the walls, the station\'s quiet.';
  HW.LINES.slate ='The seal-ledger: a slate by the tower with ten marks chalked on it, one for each seal on the leg back to the gate. Nine pale, one red.';
  HW.LINES.names = 'A line of names cut into the bay\'s wall, small and close, the oldest worn almost smooth: the dead of this lamp, the road\'s own.';
  HW.LINES.litters = 'Litters racked against the wall, poles and hide, enough to carry four.';
  HW.LINES.runeBench = 'The rune-bench: a dwarf-cut shelf with the seal-ledger\'s kit laid out on it -- chisels, silvered chalk, a pot of ink gone hard at the rim, a balance-beam stamp.';
  HW.LINES.circle = 'Sunk in the rune-room\'s floor, a wheel of signs cut into the stone, flush and dark. Nothing in it is lit.';
  HW.LINES.tower = 'The lamp tower: dwarf-cut stone up into its own shaft, the open lamp at the top bright down the road both ways. Tallow in the crates at its foot.';
  HW.LINES.trough = 'The cistern at the bay, seep-fed and never quite still, the trough the carters water at; its overflow goes down a grate to the drain under the station.'; // (12-10 later: the drawn cistern stands where the trough did -- "fed from the cistern behind the wall" till then)
  HW.LINES.lamp1North = 'The made road runs on north out of the bay into the dark: the second leg, and Second Lamp at the end of it. That is another day\'s walk.';
  HW.ARRIVE_LAMP1 = 'A light ahead, then the bay opening round it: First Lamp. The tower burns on its column, and a dwarf in the warden\'s coat watches you come up the road.';
  // the hearth's night (the realm: "the hearth where a party's first night on the road is talked through")
  HW.hearth = function* (B) {
    var R = D.roam, a = yield { prompt: { who: B.roam.token, title: 'THE HEARTH', lines: R.wrap([HW.LINES.hearth]), opts: [{ label: 'SLEEP HERE', value: 0 }, { label: 'NOT YET', value: 1 }] } };
    if (a !== 0) return;
    yield* HW.night1(B);
    yield* M.sleep(B);
    yield* HW.morning(B);
  };
  // INGRITH'S MORNING (the story build lane's C: "The morning: EV.morning at First Lamp with sealCleared & !breachSealed -> S.ingrithMorning: Ingrith arrives ..., asks
  // the party to walk her to the breach (she joins as a guest ...)"; his 10-14 "Ingrith shows up in the morning - the clear it deep and return, she seals and runes it").
  // LEAN BUILT, NOT RULED (the 12-02 desk's lean; his later word that it is answered in this seat's brief): she comes only to First Lamp and never hunts the party -- a
  // morning at the lamp after the camp is broken brings her; NOT YET and she waits at the bay by the slate till they will walk her (talk to her). Her words the seat's
  // drafts in her first-game voice (deep.ingrith*: "the ledger"), invented.json hw-ingrith-morning-1209
  HW.INGRITH = {
    at: [15, 11],
    come: 'At first light a hooded lamp comes up the road from the south, and under it Ingrith Scalebeam: the ledger under her arm, a pack of chalk and chisels on her back.',
    ask: ['"The ledger felt the seal at the breach go. Then it felt the camp behind it break. It has been waiting for me to come down and write it shut."', '"Walk me back to it. I will seal it and rune it. Then I will spin this lamp\'s circle, and the king will come through it to see what you are."'],
    waits: '"The ledger will wait. So will I." She sits down by the slate with the book open on her knees.',
    joins: '{y}INGRITH WALKS WITH YOU.{/} She fights behind the four of you, and she heals.'
  };
  // THE CIRCLE SPUN, AND PYRO THROUGH IT (the story build lane's C: "back at First Lamp she spins the circle (lamp1circle ...) and Pyro comes through it (pyroArrived;
  // EV.addGuest('pyro'), pyroLeads)"; his 10-14 "She spins up the first lamp circle and pyro arrives to measure them from 1 to 2"; H: "Ingrith's spin (C) and Pyro's arrival
  // cost the party nothing"). Back in the bay with the breach sealed and Ingrith walking: she goes down into the rune-room and wakes the wheel (the circle risen and lit:
  // js/circles.js `state`), and the king steps out of it -- the first game's own line to Ulf (deep.lamp1Pyro) and its words as he joins (deep.pyroJoins). The Ledger-Lamp
  // in her hands and her going home are the next beat. The seat's drafts, invented.json hw-circle-pyro-1209
  HW.CIRCLE = {
    rect: [18, 22, 8, 1],   // (across the road where it comes up into the bay from the south)
    spin: ['Ingrith goes down the two steps into the rune-room and kneels at the wheel with her silvered chalk. Sign by sign the stone wakes under her hand, until the whole wheel is lit.', 'The light stands up off the floor like water. A dwarf steps out of it with a mace in each hand and looks round the bay as if he owned it, which he does.'],
    pyro: '"Meet me at the first lamp, I said. And here you are, and the breach shut behind you. Good."'
  };
  HW.circleDue = function (flags) { return !!(flags.breachSealed && flags.ingrithWalks && !flags.lamp1circle); };
  // SHOWN, NOT SAID (12-19, the road seat bridge-1219; his notes of 12-20 on the cards eyes-hw-circle-1209 and eyes-road-missions-1209: "it reads instead of animates";
  // "it just says he does, he doesn't actually arrive through the wheel portal"; "text description where we can have animations, i.e. pyro's arrival, re-sealing the
  // goblin camp"). The beats' doings are played by figures on the floor and their narration is dropped where they are; the words people SAY stay on the open screen.
  //   HW.figOut: one who walks inside the party's token (a guest), or who has just come, stood on the floor as a figure of their own at a square;
  //   HW.figWalk: that figure walked a square at a time by the walk's own route (js/roam.js R.walkRoute, R.step), the camera kept on it; to `beside` a square: the nearest
  //     free square next to it; HW.figIn: back inside the token;
  //   HW.wheelWake: the floor's circle risen out of the stone and spun (js/circles.js C.wake: the wheel's own drawn rise and turn, never played on the road before);
  //   HW.wheelTake: the wheel spun once more and the figure on its hub gone.
  // The circle at First Lamp: Ingrith walks down the two steps to the wheel's edge, the wheel rises and turns, Pyro stands on its hub in the light and walks up to the
  // party, his words; she walks back up, the Ledger-Lamp and her words; she walks down onto the hub, the wheel turns and she is gone. HW.showLast: what was played (the bench)
  HW.SHOW = { hub: [7, 19], edge: [10, 19] }; // (First Lamp's wheel: five squares across, its middle 7,19 -- HW.STATION.circle; the square at its east edge, the foot of the two steps)
  HW.showLast = null;
  HW.figOut = function (B, u, at) {
    if (!u) return null; u.x = at[0]; u.y = at[1]; u.tween = null; u.anim = 'idle'; u.animT = B.t; u.hwFig = true;
    if (B.units.indexOf(u) < 0) B.units.push(u); D.grid.setup(B.map, B.units); B.cache = null; return u;
  };
  HW.figIn = function (B, u) { if (!u) return; u.hwFig = false; var j = B.units.indexOf(u); if (j >= 0) B.units.splice(j, 1); D.grid.setup(B.map, B.units); B.cache = null; };
  HW.figWalk = function* (B, u, to, beside) {
    var R = D.roam, G0 = D.grid, p = null, n = 0; if (!u) return 0;
    if (beside) { var bl = Infinity; for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var q = [to[0] + dx, to[1] + dy]; if ((!dx && !dy) || !G0.canStand(u, q[0], q[1])) continue; var pq = q[0] === u.x && q[1] === u.y ? [] : R.walkRoute(u, q); var cq = pq ? pq.length + (dx === dy ? 1.5 : 0) : Infinity; if (cq < bl) { bl = cq; p = pq; } } } // (not straight up or down the screen of them if a side is as near: one figure drawn over the other, 12-23)
    else p = R.walkRoute(u, to);
    if (!p) return 0;
    for (var i = 0; i < p.length; i++) { yield* R.step(B, u, p[i]); B.keepInView(u); n++; }
    u.anim = 'idle'; u.animT = B.t; D.grid.setup(B.map, B.units); return n;
  };
  HW.wheelWake = function* (B, o) {
    var C0 = D.circles, r = C0 && C0.run && C0.run(B), done = false, k = 0; if (!r) return false;
    D.sfx('magic'); C0.wake(B, null, o || { turns: 1, T: 2.6 }, function () { done = true; });
    while (!done && k++ < 480) yield 1; // (the wheel's clock is the wall's and it turns as it is drawn: a page that draws nothing -- a bench -- is not waited on past eight seconds)
    if (!done) { r.state = 'risen'; r.sp = null; r.done = null; }
    return true;
  };
  HW.wheelTake = function* (B, u) { var ok = yield* HW.wheelWake(B, { turns: 1, T: 1.8, dir: -1 }); if (u) HW.figIn(B, u); D.sfx('confirm'); yield 20; return ok; };
  // INGRITH LEADS (12-19, bridge-1219; his note of 12-20 on the card eyes-road-missions-1209: "She shouldn't join the party token, but lead them - still in group if fights
  // happen though"). THE SMALLEST READING, built: while she walks with them (a guest, as before: she spills out with the four when a fight comes, fights behind them and
  // heals -- nothing of the rules changed) she is SEEN on the road's floors, a figure of her own a square ahead of the token the way it faces, walking as it walks. She is
  // a drawn companion and not a body: she blocks no square, takes no click and trips no trigger -- the party is still its token (RULED 10-14). Ahead where the square
  // ahead is floor she could stand on, a step off the token's height at most; else beside or behind it. Not drawn in a fight (she is on the floor herself then), while a
  // beat has her out as a figure (HW.figOut), or once she has gone home. HW.LEADS: who leads, by guest id.
  // THE KING FOLLOWS (RULED 2026-12-21, Griz: "pyro can follow rather than lead the party, he's weighing them"; it replaces his 12-20 "4 yes" to the king leading as she
  // does): Pyro walking with them is drawn on the road too, behind the token, and sets no way of his own (no HW.GOALS). With both walking (he came through Second Lamp's
  // wheel and she is walked to the breach after) she sets the way and he comes on behind the party -- HW.LEADS' order gives him the square behind first. Each has a prop of their own on the floor (HW.leadProp), HW.leadAll what each last did
  HW.LEADS = ['pyro', 'ingrith'];
  HW.leadAll = {};
  HW.leadLast = null; // (the bench and the probes read where she was last drawn)
  HW.leaders = function (B) { // (who leads now, in HW.LEADS' order)
    var R0 = B && B.roam; if (!R0 || !R0.token || R0.mode !== 'walk') return [];
    return HW.LEADS.map(function (id) { return M.guestUnit(B, id); }).filter(function (u) { return u && !u.hwFig && !u.hwHold && u.hp > 0 && B.units.indexOf(u) < 0; });
  };
  HW.leadId = function (u) { return (u && u.src && (u.src.key || u.src.id)) || (u && u.id); };
  HW.leadWho = function (B, id) { var us = HW.leaders(B); return (id ? us.filter(function (u) { return HW.leadId(u) === id; })[0] : us[0]) || null; };
  HW.leadSq = function (B, u, rank) { // (the square one walking along makes for: the first free one round the token, behind it first; `rank`: that many of them left to those ahead in the order)
    var R0 = B.roam, t = R0.token, m = B.map, fw = R0.fw || [0, -1], G0 = D.grid, st = (m.def && m.def.step) || 10, z = m.gz(t.x, t.y);
    var tries = [[-fw[0], -fw[1]], [-fw[0] + fw[1], -fw[1] - fw[0]], [-fw[0] - fw[1], -fw[1] + fw[0]], [fw[1], -fw[0]], [-fw[1], fw[0]], [fw[0], fw[1]]]; // (12-21: behind the token first. One with no way to set walks along with the party and is not pushed ahead of it by where the player walks: THE WAY IS THEIRS, below)
    for (var i = 0; i < tries.length; i++) { var x = t.x + Math.sign(tries[i][0]), y = t.y + Math.sign(tries[i][1]), s = m.at(x, y); if (s && s.open && s.walk !== false && G0.canStand(u, x, y) && Math.abs(m.gz(x, y) - z) <= st) { if (!(rank > 0)) return [x, y]; rank--; } }
    return [t.x, t.y];
  };
  // THE WAY IS THEIRS (12-21, the road seat road-1221; his note on the card, "yeah, but leading shouldn't be directed by the player"). Till now the one who leads was drawn a
  // square ahead of wherever the player walked. Now they have a way of their own, and the party walks it after them: HW.GOALS says where each is bound (Ingrith to the cut
  // seal, and back to First Lamp's circle once it is shut; the king nowhere: he follows), HW.wayRoute the walk to it on this floor -- to the place itself, or the
  // road's end toward it -- and HW.wayTick, asked each frame the party stands idle (js/roam.js R.walkIdle), sends them out a step or two ahead and the token along behind,
  // over the floor's own squares: every trigger, fight and road's end on the way does what it does under the player's own feet. THE PLAYER IS NOT HELD: a click, an arrow or
  // a key breaks off, and they stop and wait; E beside them, or a click on them, and the party follows again. Walked more than six squares off, they come along behind the
  // party and wait there. Sent back by a prompt (the bridge's GO BACK) is a breaking-off too. R0.hwWay: { who, off, at, wait, go, route, far, done }
  HW.ROADS = ['hw_mouth', 'hw_breach', 'hw_grickden', 'hw_cavern', 'hw_lamp1', 'hw_causeway', 'hw_delve', 'hw_lamp2'];
  HW.GOALS = {
    ingrith: function (f) { return !f.ingrithWalks ? null : !f.breachSealed ? { key: 'hw_breach', rect: HW.CUT.rect, say: 'the cut seal' } : !f.lamp1circle ? { key: 'hw_lamp1', rect: HW.CIRCLE.rect, say: 'First Lamp' } : null; }
  };
  HW.WAY = { wait: 180, out: 16, after: 80, far: 6 }; // (frames: before they set off, their own first steps, after a word on the way; squares: how far off they will wait)
  HW.goalOf = function (B, u) {
    var R0 = B.roam, id = HW.leadId(u), g = HW.GOALS[id] && HW.GOALS[id](R0.flags), key = D.roam.def && D.roam.def.key, i = HW.ROADS.indexOf(key); if (!g || i < 0) return null;
    var j = HW.ROADS.indexOf(g.key); return i === j ? (g.rect ? { rect: g.rect, say: g.say } : null) : { side: j > i ? 'north' : 'south', say: g.say };
  };
  HW.wayWho = function (B) { return HW.leaders(B).map(function (u) { return { u: u, id: HW.leadId(u), goal: HW.goalOf(B, u) }; }).filter(function (w) { return w.goal; })[0] || null; };
  HW.wayRoute = function (B, goal) {
    var m = B.map, t = B.roam.token, sq = [], best = null, x, y;
    if (goal.rect) for (y = goal.rect[1]; y < goal.rect[1] + goal.rect[3]; y++) for (x = goal.rect[0]; x < goal.rect[0] + goal.rect[2]; x++) sq.push([x, y]);
    else for (x = 0; x < m.w; x++) sq.push([x, goal.side === 'north' ? 0 : m.h - 1]);
    if (sq.some(function (q) { return q[0] === t.x && q[1] === t.y; })) return null; // (there already)
    sq.forEach(function (q) { if (!D.grid.canStand(t, q[0], q[1])) return; var p = D.roam.walkRoute(t, q); if (p && p.length && (!best || p.length < best.length)) best = p; });
    return best;
  };
  HW.wayAt = function (B) { var W = B.roam.hwWay; return !W ? null : (HW.leadAll[W.who] && HW.leadAll[W.who].at) || W.at || null; };
  HW.wayOff = function (B) { var W = B.roam.hwWay; if (!W || W.off) return; W.at = HW.wayAt(B) || [B.roam.token.x, B.roam.token.y]; W.off = true; if (B.roam.path && B.roam.path === W.path) B.roam.path = null; W.path = null; W.route = null; };
  // (a floor laid in pages, as Sólskaft is, draws only what stands near the view by its depth: one walking along is kept at the party's till it has been drawn once -- 12-23)
  HW.leadKeep = function (B, R0) {
    var m = B.map, t = R0.token; if (!m || !m.hwLeads || !t || !m.bake || !m.bake.paged) return;
    m.hwLeads.forEach(function (p) { if (Math.abs(p.depth - t.x - t.y) > 12) { p.depth = t.x + t.y; m.sorted = null; } });
  };
  HW.wayTick = function (B, R0) {
    HW.leadKeep(B, R0);
    var R = D.roam, def = R.def; if (!def || !HW.isFloor(def.key) || !R0.token) return;
    var w = HW.wayWho(B), W = R0.hwWay; if (!w) { R0.hwWay = null; return; }
    if (!W || W.who !== w.id || W.say !== w.goal.say) W = R0.hwWay = { who: w.id, say: w.goal.say, off: false, at: null, wait: HW.WAY.wait, go: 0, route: null, path: null, far: 0, done: false };
    var h = D.input && D.input.held || {};
    if (R0.clicks.length || R0.keys.length || h.up || h.down || h.left || h.right) { HW.wayOff(B); return; }
    if (W.off) return;
    var t = R0.token, on = W.route ? W.route.map(function (q) { return q.join(','); }).indexOf(t.x + ',' + t.y) : -1;
    if (R0.path && R0.path.length) { if (R0.path !== W.path) HW.wayOff(B); else if (on > W.far) W.far = on; return; }
    if (R.tracking(R0).length) return;
    if (W.path) { // (the walk stopped: at its end, or by something on the way)
      W.path = null; W.wait = HW.WAY.after;
      if (on < W.far) { HW.wayOff(B); return; }
      if (on === W.route.length - 1) { W.done = true; HW.wayOff(B); return; }
      W.route = null;
    }
    if (W.wait > 0) { W.wait--; return; }
    if (!W.route) {
      W.route = HW.wayRoute(B, w.goal); if (!W.route) { W.done = true; HW.wayOff(B); return; }
      W.go = HW.WAY.out; W.far = 0;
      if (!R0.flags['trig:hwWayTold']) { R0.flags['trig:hwWayTold'] = 1; B.card(R.wrap(['{y}' + w.u.name + '{/} sets the way: ' + w.goal.say + '. The party follows.', '{g}Click or an arrow to walk your own way; ' + w.u.name + ' waits. E beside them, or a click on them, to follow again.{/}']), 300); }
    }
    if (W.go > 0) { W.go--; return; }
    R0.path = W.path = W.route.slice();
  };
  HW.wayFollow = function (B) { var W = B.roam.hwWay; if (!W) return; W.off = false; W.done = false; W.wait = 0; W.go = 0; W.route = null; W.path = null; W.at = null; D.sfx('confirm'); };
  // (where each is making for: the one who leads two squares up the way, or where they wait; the rest walking along, round the token)
  HW.leadWant = function (B, u) {
    var R0 = B.roam, W = R0.hwWay, t = R0.token, id = HW.leadId(u), rest = HW.leaders(B).filter(function (q) { return !(W && HW.leadId(q) === W.who && (W.route || W.at)); });
    if (W && W.who === id) {
      if (W.off && W.at) { if (Math.max(Math.abs(W.at[0] - t.x), Math.abs(W.at[1] - t.y)) <= HW.WAY.far && !(W.at[0] === t.x && W.at[1] === t.y)) return W.at.slice(); W.at = null; delete HW.leadAll[id]; }
      else if (!W.off && W.route) { var i = -1; W.route.forEach(function (q, k) { if (q[0] === t.x && q[1] === t.y) i = k; }); return W.route[Math.min(W.route.length - 1, i + 2)].slice(); }
    }
    return HW.leadSq(B, u, Math.max(0, rest.indexOf(u)));
  };
  HW.wayTrig = function (B) { var W = B.roam && B.roam.hwWay, u = W && M.guestUnit(B, W.who); if (!W || !W.off || W.done || !u) return null; if (D.roam.USE_NAME) D.roam.USE_NAME.hwFollow = 'follow ' + u.name; return { id: 'hwFollow', on: 'use', script: 'hw:follow', town: 'mine', rect: [0, 0, 1, 1] }; };
  (function () {
    var R = D.roam; if (!R) return;
    var idle0 = R.walkIdle, near0 = R.useNear, folk0 = R.folkAt;
    R.walkIdle = function (B, R0) { if (idle0) idle0.apply(this, arguments); HW.wayTick(B, R0); };
    R.useNear = function (B) {
      var un = near0.apply(this, arguments); if (un || !B.roam || !B.roam.token) return un;
      var tr = HW.wayTrig(B), at = tr && HW.wayAt(B), t = B.roam.token; return !tr ? null : !at || Math.max(Math.abs(at[0] - t.x), Math.abs(at[1] - t.y)) <= 2 ? { trig: tr, sq: at || [t.x, t.y] } : null;
    };
    R.folkAt = function (B, mx, my) {
      var fk = folk0.apply(this, arguments); if (fk) return fk;
      var tr = HW.wayTrig(B), L = tr && HW.leadAll[B.roam.hwWay.who], z = (D.iso && D.iso.zoom) || 1;
      return L && L.px && Math.abs(mx - L.px[0]) <= 13 * z && my <= L.px[1] + 4 * z && my >= L.px[1] - 50 * z ? { trig: tr, sq: L.at.slice(), u: M.guestUnit(B, B.roam.hwWay.who) } : null;
    };
  })();
  HW.leadProp = function (m, id) {
    if (!id) return HW.LEADS.map(function (q) { return HW.leadProp(m, q); });
    var L = { x: null, y: null, facing: 0, moving: false, t: 0 };
    var p = { kind: 'hwlead', sq: m.sq[0], depth: 0, gz: 0, draw: function (ctx) {
      var B = D.battle, us = B && B.map === m ? HW.leaders(B) : [], u = us.filter(function (q) { return HW.leadId(q) === id; })[0] || null; if (!u) { L.x = null; delete HW.leadAll[id]; if (!us.length) HW.leadLast = null; return; }
      var rank = us.indexOf(u), want = HW.leadWant(B, u), tk = B.roam.token, wq = B.roam.hwWay, waits = !!(wq && wq.who === id && wq.off && wq.at);
      if (L.x == null || Math.max(Math.abs(L.x - want[0]), Math.abs(L.y - want[1])) > (waits ? 99 : 9)) { L.x = want[0]; L.y = want[1]; L.facing = tk.facing || 0; } // (first seen, or left behind by a jump: beside them at once)
      var dt = L.bt == null ? 1 : Math.max(0, Math.min(30, B.t - L.bt)); L.bt = B.t; // (by the floor's own clock, not by the frames drawn)
      var dx = want[0] - L.x, dy = want[1] - L.y, d = Math.max(Math.abs(dx), Math.abs(dy)), sp = dt / 7; // (a hair quicker than the token's step, so she keeps ahead)
      if (d > 0.01) { var k = Math.min(1, sp / d); L.x += dx * k; L.y += dy * k; if (Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05) L.facing = D.spr.facingFor(Math.abs(dx) > 0.05 ? dx : 0, Math.abs(dy) > 0.05 ? dy : 0); if (!L.moving) { L.moving = true; L.t = 0; } }
      else { L.x = want[0]; L.y = want[1]; if (L.moving) { L.moving = false; L.t = 0; } if (waits) L.facing = D.spr.facingFor(tk.x - L.x, tk.y - L.y); else if (tk.anim !== 'walk') L.facing = tk.facing || L.facing; }
      L.t += dt;
      var gx = Math.round(L.x), gy = Math.round(L.y), sq = m.at(gx, gy) || m.at(tk.x, tk.y), c = iso.center(L.x, L.y, sq ? sq.gz : 0), a = iso.toScreen(c.x, c.y);
      var dep = L.x + L.y + 0.05; if (Math.abs(dep - p.depth) > 0.01 || p.gz !== (sq ? sq.gz : 0)) { p.depth = dep; p.gz = sq ? sq.gz : 0; p.sq = sq || p.sq; m.sorted = null; }
      D.spr.draw(ctx, u.sheet, L.moving ? 'walk' : 'idle', L.facing, L.t, a.x, a.y, {});
      HW.leadAll[id] = { who: id, at: [gx, gy], want: want, moving: L.moving, ahead: [gx - tk.x, gy - tk.y], rank: rank, px: [a.x, a.y] }; if (rank === 0) HW.leadLast = HW.leadAll[id];
    } }; (m.hwLeads = m.hwLeads || []).push(p);
    m.props.push(p); m.sorted = null; return p;
  };
  HW.circleSpin = function* (B) {
    var flags = B.roam.flags, R = D.roam; if (!HW.circleDue(flags) || !M.hasGuest(B, 'ingrith')) return;
    flags.lamp1circle = 1; D.sfx('confirm');
    var t = B.roam.token, ing = M.guestUnit(B, 'ingrith'), S = HW.showLast = { key: R.def && R.def.key, ingrithToWheel: 0, woke: false, pyroFrom: null, pyroWalk: 0, ingrithBack: 0, ingrithHome: 0, gone: false };
    var onLamp = S.key === HW.LAMP1 && !!ing, py = null;
    if (!flags.pyroArrived) { py = M.guestIn(B, 'pyro'); if (py) py.hwHold = true; } // (in the party's count from here, his figure's sheet asked for now: it has her walk and the wheel's rise to come in)
    if (onLamp) { // (she steps out of the party and goes down to the wheel; it rises and turns under her chalk)
      t.anim = 'idle'; t.animT = B.t; HW.figOut(B, ing, [t.x, t.y]);
      S.ingrithToWheel = yield* HW.figWalk(B, ing, HW.SHOW.edge); ing.facing = D.spr.facingFor(-1, 0);
      S.woke = yield* HW.wheelWake(B); S.shown = S.ingrithToWheel > 0 && S.woke;
    }
    // (the king already walking -- he came through Second Lamp's wheel, the party having gone on without him: js/highway2.js, pyroUnhappy -- she wakes the wheel and no one steps out)
    if (flags.pyroArrived) { if (!S.shown) yield* HW.scene(B, { name: 'Ingrith Scalebeam', what: 'the circle in the rune-room' }, function* (sc) { yield sc.narr([HW.CIRCLE.spin[0]]); }); yield* HW.lampGive(B, S.shown ? ing : null); var t1 = B.roam.token; yield* M.go(B, HW.LAMP1, [t1.x, t1.y], B.roam.fw ? B.roam.fw.slice() : [0, -1], [], null, { quiet: true }); return; }
    flags.pyroArrived = 1; flags.pyroLeads = 1;
    if (S.shown && py) { // (the king on the hub, in the light, and up the two steps to them)
      var shP = D.SHEETS && D.SHEETS[py.sheet], kP = 0; while (shP && !(D.images && D.images[shP.image] && D.images[shP.image].naturalWidth) && kP++ < 240) yield 1; // (never a walking shadow: his sheet waited for, four seconds at most)
      HW.figOut(B, py, HW.SHOW.hub); py.facing = D.spr.facingFor(1, 0); py.flash = 12; S.pyroFrom = [py.x, py.y]; D.sfx('magic'); B.keepInView(py); yield 40;
      S.pyroWalk = yield* HW.figWalk(B, py, [t.x, t.y], true); B.focus(t);
    }
    yield* HW.scene(B, { name: 'Pyro', what: 'the circle in the rune-room' }, function* (sc) {
      if (!S.shown) yield sc.narr(HW.CIRCLE.spin);
      yield sc.by(HW.WHO.pyro, [R.say8('deep.lamp1Pyro')], 'welcoming'); yield sc.by(HW.WHO.pyro, [HW.CIRCLE.pyro], 'attentive');
      yield sc.narr([R.say8('deep.pyroJoins')]);
    });
    if (S.shown && py) HW.figIn(B, py); if (py) py.hwHold = false; // (hwHold: not drawn leading till he has come out of the wheel)
    yield* HW.lampGive(B, S.shown ? ing : null);
    t = B.roam.token; yield* M.go(B, HW.LAMP1, [t.x, t.y], B.roam.fw ? B.roam.fw.slice() : [0, -1], [], null, { quiet: true }); // (the floor laid again: the circle lit)
  };
  // THE LEDGER-LAMP IN INGRITH'S HANDS, AND HER GOING HOME (the story build lane's C and H: "then she hands the Ledger-Lamp (g.give('ledgerlamp') with 3 charges, H) with the
  // 'white's whole, red's cut' line, and 'Under warranty'"; piece A moved the line from Pyro at the gate to Ingrith here; H, RULED 10-14, "Approve runework circles and no
  // free ride. A Ledger Lamp holds 3 charges - lamp warden can use ingredients without ledger lamp, lamp needs ingredients to recharge (50gp for 3 charges)"). Its charges
  // the flag ledgerCharges (3; the item's card says them: content/items.json ledgerlamp); the recharge an item, `lampcharge` (50 gp), whose sale (the quartermaster's
  // counter, Gudrun's stores) and use (+3, cap 3) and the circles' road between the lamps (TO <LAMP>, a charge a spin) come with leg two. The seat's call, standing for his
  // overrule: Ingrith goes home through the circle Pyro came out of -- she keeps the ledger in Sólskaft, and the king walks the road with them now
  HW.LAMPGIVE = {
    give: ['Ingrith takes a lamp out of her pack, hooded, the ledger\'s balance beam stamped on its cap. "The ledger\'s own. Under warranty."', '"It lights further than a torch, and it shows the seals in the dark. Mind them: white\'s whole, red\'s cut, and cut means company."', '"Three charges in it. One sets a lamp\'s circle going. When it\'s spent, chalk and ink -- five hundred silver for three -- and any warden will show you how."'],
    home: 'Then she steps down into the lit wheel, the ledger under her arm, and the light takes her up the road to Sólskaft.'
  };
  HW.lampGive = function* (B, fig) { // (`fig`: Ingrith standing at the wheel as a figure -- she walks up to them with the lamp, and home down onto the hub: SHOWN, NOT SAID above)
    var flags = B.roam.flags, R = D.roam, S = HW.showLast || {}; if (flags.lampGiven) { if (fig) HW.figIn(B, fig); return; }
    flags.lampGiven = 1; flags.ledgerCharges = 3;
    if (fig) { var t = B.roam.token; S.ingrithBack = yield* HW.figWalk(B, fig, [t.x, t.y], true); B.focus(t); }
    R.give(B, 'ledgerlamp', 1, 'Ingrith'); D.sfx('chest');
    yield* HW.scene(B, { name: 'Ingrith Scalebeam', what: 'by the lit wheel' }, function* (sc) {
      yield sc.by(HW.WHO.ingrith, HW.LAMPGIVE.give, 'attentive');
      yield sc.narr(['{y}' + ((DS.DATA.items.ledgerlamp || {}).name || 'Ledger-Lamp') + '{/} to the pack: three charges.'].concat(fig ? [] : [HW.LAMPGIVE.home]));
    });
    if (fig) { S.ingrithHome = yield* HW.figWalk(B, fig, HW.SHOW.hub); fig.facing = D.spr.facingFor(1, 0); S.gone = yield* HW.wheelTake(B, fig); B.focus(B.roam.token); }
    if (M.hasGuest(B, 'ingrith')) M.guestOut(B, 'ingrith');
  };
  // THE TINY HUT FROM ULF (the story build lane's B: "The reward: sheet_tinyhut ... given at First Lamp by Ulf on lamp1 & sealCleared & !clearedWithDwarves (once;
  // tinyHutGiven): 'You cleared it alone. This was in the station's chest for whoever did.'"; his 10-14 "'something special' is more magic item type reward, maybe a spell
  // sheet that's not there if you come back with the dwarves to clear it" and "Tiny Hut as the sheet"). His word with the camp broken: the lane's line verbatim, the sheet
  // to the pack. A first clear made with the dwarves (clearedWithDwarves) waits on the tandem's escorts: none is made on leg one yet, so the sheet is the four's
  // (12-20, the road seat bridge-1219; his note of 12-20 on the card eyes-hw-circle-1209: "make sure this dwarf doesn't say i cleared it alone after clearing it with
  // ingrith". First built as other words with the sheet still given; asked "he still gives it after Ingrith walked back, on words without 'alone'. Keep giving it?",
  // his answer: "3 no". So once she has walked back to the breach with them (ingrithWalks, or the seal made whole) the sheet is NOT given and Ulf says nothing of
  // it: it is the four's only while they are still the four that broke the camp alone -- talk to Ulf before walking her back)
  HW.TINYHUT = { line: '"You cleared it alone. This was in the station\'s chest for whoever did."',
    // (his words to Ingrith, the seat's draft: invented.json hw-ulf-tells-ingrith-1220 -- HW.ingrithAsk)
    toIngrith: ['"Scalebeam. Before you take them anywhere, write this in your ledger: these four broke that camp alone. No file behind them."', 'He turns from her to the four of you. "This was in the station\'s chest for whoever did."'],
    told: '"Scalebeam. Write this in your ledger before you take them anywhere: these four broke that camp alone. They have had the station\'s thanks for it already."' };
  HW.tinyHutLine = function () { return HW.TINYHUT.line; };
  HW.tinyHutDue = function (flags) { return !!(flags[HW.CUT.flag] && !flags.clearedWithDwarves && !flags.ingrithWalks && !flags.breachSealed && !flags.tinyHutGiven); };
  HW.tinyHutGive = function (B) { var flags = B.roam.flags; flags.tinyHutGiven = 1; D.roam.give(B, 'sheet_tinyhut', 1, 'Ulf'); D.sfx('chest'); return (DS.DATA.items.sheet_tinyhut || {}).name || 'Sheet: Tiny Hut'; };
  HW.tinyHut = function* (B) {
    var flags = B.roam.flags, R = D.roam; if (!HW.tinyHutDue(flags)) return;
    var nm = HW.tinyHutGive(B);
    yield* HW.scene(B, { name: 'Ulf, the warden', what: 'in the bay' }, function* (sc) { yield sc.by(HW.WHO.ulf, [HW.tinyHutLine(flags)], 'glad'); yield sc.narr(['{y}' + nm + '{/} to the pack.']); });
  };
  // ULF ON HIS TALKING PORTRAIT (pt_ulf, the art desk's, cut 11-21 and worn by no one till the road: the story build lane's people, "the lamps are not on the grid"): his word
  // on the counter's screen as the king's and Ketil's are (js/counter.js C.VENDORS, C.SCRIPTS; js/solskaft.js) -- his two lines, the faces by what is said, and the Tiny Hut
  // handed on it when it is due. The first night's hearth stays the hearth's own (HW.hearth: its choice and the sleep)
  var Cu = D.counter;
  if (Cu && Cu.VENDORS && Cu.SCRIPTS) {
    if (!Cu.VENDORS.ulf) Cu.VENDORS.ulf = { sheet: 'pt_ulf', script: 'hwulf', name: 'Ulf, the warden', wait: '' };
    if (Cu.PT) Cu.PT.ulf = 'pt_ulf';
    Cu.SCRIPTS.hwulf = function* (sc, B) {
      var flags = (B && B.roam && B.roam.flags) || {}, w = HW.wordsOf('ulf', flags);
      yield sc.say([w[0]], 'attentive');
      if (w[1]) yield sc.say([w[1]], flags[HW.CUT.flag] ? 'glad' : 'weary');
      if (B && B.roam && HW.tinyHutDue(flags)) { var nm = HW.tinyHutGive(B); yield sc.say([HW.tinyHutLine(flags), '{y}' + nm + '{/} to the pack.'], 'glad'); }
      // (12-19, js/highway2.js THE WARDEN SPINS IT: the wheel with no charge in the lamp is his to spin, asked and paid in his talk; the crossing after the screen is down)
      if (B && B.roam && HW.wardenSpinDue && HW.wardenSpinDue(flags, 1)) HW.ulfSpinTo = yield* HW.wardenAsk(sc, null, B, 1);
      else if (B && B.roam && HW.wardenNodDue && HW.wardenNodDue(flags, 1)) yield sc.say([HW.WARDEN_SPIN.nod], 'attentive'); // (a lantern carrier: his nod -- RULED 12-19, js/highway2.js HW.WARDEN_SPIN)
    };
  }
  // THE GAME AS THE TALK'S BACKGROUND (12-09, his note walking main in the pane, sent to both tandem seats: "1 - default to game-as-dialog-background format, with exception for
  // shops I guess?"): the house's OPEN screen (js/counter.js THE OPEN SCREEN, `open: true` with `bg`: the company's scene, the inn's suppers and nights, Ásdís's table, the
  // General's screen) -- the one speaking stands over the floor as the camera has it, live under the words and dimmed, in place of the counter's solid screen. Ulf's talk was
  // the road's one on that solid screen (C.talk, e2597e5d); it is on the open screen now. A shop keeps its counter (the road has none)
  HW.shot = function (B) { // (First Lamp as the camera has it, live under the words and dimmed -- js/asdis.js A.roomShot's way)
    return function (ctx, x, y, w, h, behind) {
      if (behind || !D.ui || !D.ui.drawBattle) return false;
      var cards0 = B.cards; B.cards = [];
      ctx.save(); try { D.ui.drawBattle(ctx, B); } catch (e) { ctx.restore(); B.cards = cards0; return false; } ctx.restore(); B.cards = cards0;
      ctx.fillStyle = (D.hours && D.hours.SHOT && D.hours.SHOT.dim) || 'rgba(8,10,28,0.2)'; ctx.fillRect(0, 0, D.W, D.H); return true;
    };
  };
  HW.ulfTalk = function* (B) {
    var C = D.counter; if (D.house && D.house.trail) D.house.trail('talk', 'ulf');
    var sc = new C.Counter(B, { id: 'ulf', name: 'Ulf, the warden', place: 'First Lamp', what: 'in the bay', room: true, open: true, bg: HW.shot(B), script: function (s) { return C.SCRIPTS.hwulf(s, B); } });
    HW.ulfSpinTo = 0; HW.ulfLast = sc; D.push(sc); while (!sc.done) yield 1;
    if (HW.ulfSpinTo) { var to = HW.ulfSpinTo; HW.ulfSpinTo = 0; yield* HW.wardenSpin(B, 1, to); }
  };
  // EVERY ROAD DIALOG ON THE OPEN SCREEN (12-09, his clarification of the note above: "3 default policy for all, but I was at opening the gate when i typed it"): the road's
  // talks that were cards and prompts over the floor -- the people of First Lamp, the shield talk, Ingrith's morning and her ask, the sealing, the circle and Pyro, the
  // Ledger-Lamp, the Tiny Hut -- are scenes on the open screen, each speaker on their own face (js/counter.js Counter.by: { name, sheet, side }; the generic dwarf's rows for
  // the lamp-keeper, the cook and the file's troopers, pt_dwarf), a narration in its middle box (Counter.narr), a choice its ask (Counter.askBy). What a scene decides comes
  // back in its result; the floor's own doings (a guest in, the floor laid again) come after the screen is down. The signs on the station's things stay the floor's cards: they
  // are no one's words. HW.sceneRun, when set, runs a scene without the screen (the benches: its words as cards, its asks as the floor's prompts)
  HW.WHO = {
    ulf: { name: 'Ulf, the warden', sheet: 'pt_ulf', side: 'right' }, ingrith: { name: 'Ingrith Scalebeam', sheet: 'pt_ingrith', side: 'right' }, pyro: { name: 'Pyro', sheet: 'pt_pyro', side: 'right' },
    lampkeeper1: { name: 'The lamp-keeper', sheet: 'pt_dwarf', side: 'right', row: 'lampkeeper' }, cook1: { name: 'The cook', sheet: 'pt_dwarf', side: 'right', row: 'cook' },
    hwtrooper1: { name: 'A trooper of the file', sheet: 'pt_dwarf', side: 'right', row: 'trooper' }, hwtrooper2: { name: 'A trooper of the file', sheet: 'pt_dwarf', side: 'right', row: 'trooper' },
    hwtrooper3: { name: 'A trooper of the file', sheet: 'pt_dwarf', side: 'right', row: 'trooper' }
  };
  // A COSTUME HELD THE WHOLE TALK (12-09, his notes from live on the card eyes-hw-openscreen-1209: "talk to trooper, his idle changes to a different character", "cook has same
  // idle problem", "lampkeeper also loses costume during animation"; the card's ask answered "No: they lose costume at some point in their animation"): the generic dwarf's
  // talking portrait (pt_dwarf) is one sheet with a row a costume -- trooper, cook, lampkeeper -- and its `idle` row the plain dwarf; the open screen's face shows the said row
  // for a dwell, then goes back to `idle` (js/counter.js C.frameAt), so the costume dropped between lines. Sólskaft's dwarves keep theirs by the counter's held look (C.VENDORS
  // look: "an unnamed one's costume, held the whole talk"), which the open screen does not read. Here, a speaker with a costume row (HW.WHO's `row`) on one of the road's
  // scenes is drawn on that row, still, the whole time they stand -- the counter's held look's own way. No other screen is touched
  HW.costumeFrame = function (sh, row, t) {
    var an = sh.anims[row], n = (an && an.frames) || 1, I = (D.counter && D.counter.IDLE) || { fps: 3, rest: 180 }; if (n < 2) return { anim: row, frame: 0 };
    var run = n * 60 / I.fps, c = t % (run + I.rest); return { anim: row, frame: c < run ? Math.floor(c / (60 / I.fps)) : 0 };
  };
  var frameAt0 = D.counter && D.counter.frameAt;
  if (frameAt0) D.counter.frameAt = function (sh, face, t) {
    // (12-19, his note on the card eyes-hw-lamp1-rooms-1210: "you fixed it by turning the idle animations off? come on..." -- it was: the costume rows of pt_dwarf are one
    // frame each, the art desk's stills, and the only idle on the sheet is the plain dwarf's six. Asked of the art desk, art-wanted 141: each road costume's own idle. A
    // costume row that HAS frames plays them on the idle's own clock -- its frames once through, then the first held, C.IDLE -- so the day 141 is cut in, they move, with
    // no line changed here; a one-frame row stands still, as before)
    var sc = D.top && D.top(); if (sc && sc.o && sc.o.id === 'hwscene' && sc.spk) { var w = sc.spk(); if (w && w.row && sh && D.SHEETS[w.sheet] === sh && sh.anims[w.row]) return HW.costumeFrame(sh, w.row, t); }
    return frameAt0.apply(this, arguments);
  };
  HW.scene = function* (B, what, fn) {
    var res = {}, run = function (sc) { return fn(sc, res); }, C = D.counter;
    if (HW.sceneRun) { yield* HW.sceneRun(B, what, run, res); return res; }
    var seen = what.look ? yield* HW.showAt(B, what.look, what.cast) : null;
    var key = D.roam.def && D.roam.def.key, F = key && M.FLOORS[key];
    var sc = new C.Counter(B, { id: 'hwscene', name: what.name, place: (F && F.place) || 'The Highway', what: what.what || '', room: true, open: true, bg: HW.shot(B), script: run });
    HW.sceneLast = sc; D.push(sc); while (!sc.done) yield 1;
    if (seen) yield* HW.showOff(B, seen, !!what.fight);
    return res;
  };
  // WHAT THE WORDS ARE ABOUT, ON THE SCREEN (12-23, the eyes seat, item 22): a scene's `look`, a square: the camera goes there before the words and back to the party after; its
  // `cast`, [[kind, x, y], ...]: those creatures stood there while it is said, figures only, gone before anything else happens (`fight`: the fight's own camera takes over)
  HW.showAt = function* (B, at, cast, light) { // (`light`: a floor light lent while it is looked at)
    var S = { zoom: D.iso.zoom, cast: [], light: light || null }; if (light) { B.lights = (B.lights || []).concat([light]); B.cache = null; }
    (cast || []).forEach(function (q, i) {
      var u = B.makeFoe({ id: 'hwseen' + i, kind: q[0], at: [q[1], q[2]] }); u.npc = 'hwseen' + i; u.look = true; u.bystander = true; u.noArea = true; u.onCounter = true; u.attacks = {}; u.anim = 'idle'; u.animT = B.t;
      u.facing = D.spr.facingFor(B.roam.token.x - u.x, B.roam.token.y - u.y); S.cast.push(u);
    });
    if (S.cast.length) { if (D.spr.prefetch) D.spr.prefetch(S.cast.map(function (u) { return u.sheet; }).filter(Boolean)); B.units = B.units.concat(S.cast); D.grid.setup(B.map, B.units); B.cache = null; }
    yield* B.camTo({ x: at[0], y: at[1], size: 1 }, S.zoom, 30); if (D.ui && D.ui.clampCam) D.ui.clampCam();
    return S;
  };
  // something marked on the floor a march has just laid: a big floor bakes first and enters a frame later (js/core.js D.push), with no `roam` on it yet when M.go comes back, and in the
  // played game the mark was lost (12-23: the words under Third Lamp's lit tower, Sif's at the seal; a bench has no canvas, bakes nothing, and heard them)
  HW.onLaid = function (B, fn) {
    var nb = D.top(); if (!nb || nb === B || !nb.enter) return; if (nb.roam) { fn(nb); return; }
    var en = nb.enter; nb.enter = function () { en.apply(this, arguments); if (this.roam) fn(this); };
  };
  HW.showOff = function* (B, S, fight) {
    if (S.light) { B.lights = B.lights.filter(function (l) { return l !== S.light; }); B.cache = null; }
    if (S.cast.length) { B.units = B.units.filter(function (u) { return S.cast.indexOf(u) < 0; }); D.grid.setup(B.map, B.units); B.cache = null; }
    if (!fight) yield* B.camTo(B.roam.token, S.zoom, 20); if (!fight) B.focus(B.roam.token);
  };
  HW.ingrithDue = function (flags) { return !!(flags[HW.CUT.flag] && !flags.breachSealed); };
  HW.morning = function* (B) {
    var flags = B.roam.flags, R = D.roam; if (!HW.ingrithDue(flags) || flags.ingrithMorning) return;
    flags.ingrithMorning = 1; D.sfx('popup');
    yield* HW.ingrithAsk(B, true);
  };
  HW.ingrithAsk = function* (B, come) {
    var flags = B.roam.flags, u = B.units.filter(function (x) { return x.npc === 'ingrith'; })[0];
    var r = yield* HW.scene(B, { name: 'Ingrith Scalebeam', what: come ? 'first light, in the bay' : 'by the slate' }, function* (sc, res) {
      if (come) yield sc.narr([HW.INGRITH.come]);
      // ULF TELLS INGRITH, THEN THE SHEET (12-20, bridge-1219). Asked "Should Ulf's first words hint that his sheet can be lost, or stay a quiet reward for talking to
      // the warden?", his answer: "2 - have him tell Ingrith than award if they've cleared and she shows up/they talk to her before they talk to him". So the sheet
      // cannot be lost: when she comes at first light, or is talked to at the bay, and they have broken the camp alone and not yet had Ulf's word (HW.tinyHutDue), Ulf
      // says it to HER, and hands the four the Tiny Hut, before her ask. His "3 no" stands behind it: once she has walked back with them nothing is given
      if (HW.tinyHutDue(flags)) { var nmH = HW.tinyHutGive(B); res.hut = nmH; yield sc.by(HW.WHO.ulf, HW.TINYHUT.toIngrith, 'glad'); yield sc.narr(['{y}' + nmH + '{/} to the pack.']); }
      // (12-20 later: Ulf tells her EVERY time. The seat's lean, put to him by the lanes desk -- "Ulf tells Ingrith every time, one line" -- his words: "leans on the
      // open question, cards, ship, then close". When they had talked to Ulf first and have the sheet, he still says it to her as she arrives, one line and no sheet;
      // at her coming only, not at her ask again by the slate. The seat's draft, invented.json hw-ulf-tells-ingrith-1220)
      else if (come && flags.tinyHutGiven && flags[HW.CUT.flag] && !flags.clearedWithDwarves) { res.told = true; yield sc.by(HW.WHO.ulf, [HW.TINYHUT.told], 'glad'); }
      res.a = yield sc.askBy(HW.WHO.ingrith, HW.INGRITH.ask, ['WALK WITH HER', 'NOT YET'], 'attentive');
      yield res.a === 0 ? sc.narr([HW.INGRITH.joins]) : sc.by(HW.WHO.ingrith, [HW.INGRITH.waits], 'weary');
    });
    if (r.a !== 0) { if (!u) { var t = B.roam.token; yield* M.go(B, HW.LAMP1, [t.x, t.y], B.roam.fw ? B.roam.fw.slice() : [0, -1], [], null, { quiet: true }); } return; } // (she stands at the bay: the floor laid again)
    flags.ingrithWalks = 1; if (u) { B.units = B.units.filter(function (x) { return x !== u; }); D.grid.setup(B.map, B.units); }
    M.guestIn(B, 'ingrith'); D.sfx('confirm');
  };
  // FIRST LAMP'S NIGHT -- THE SHIELD TALK (the story build lane's I and C: "the first rest at First Lamp plays S.lampNight(1) before lampRest: the shield talk -- Ulf and
  // the party at the hearth; if the Door-Shield is in the pack, the Burial's law of the line in Ulf's mouth (Audun's line ended at Third Lamp; the ledger released it; Asmund
  // has an heir, which is why his hammer stays on him)"; "Each is short -- four to six lines, one answer-choice at most, nothing of the vigil in any dwarf's mouth"). His
  // law (10-14): "(b) is they wouldn't pass unless that wrong-class dwarf passed without heirs (why valuable items on dead family with living members ripe for grave
  // robbing)". The realm: Audun the door-warden, his line wiped out, his shield the Door-Shield (solskaft.md, CANON 09-26). Once a pass (night1a); the lines the seat's
  // drafts (RULED 09-24, they stand), invented.json hw-night1-1209; the scene on the REVIEW shelf, r-night1-1209
  HW.NIGHT1 = {
    flag: 'night1a',
    shield: [
      'Ulf banks the hearth and does not sit. He is looking at the shield. "That rim\'s truesilver. That\'s Audun\'s door-shield."',
      '"His line ended at Third Lamp, the last of them. The ledger let his gear go, or it would be on him still, in the wall under the stone."'
    ],
    ask: '"While there\'s blood left to claim it, what a dwarf fought with goes down with them. Asmund\'s line has an heir, so his hammer stays where it lies. Audun\'s has none, so you carry his shield."',
    after: '"Carry it like it\'s borrowed. It is." He sits, finally, and the fire takes the rest of the night.',
    plain: [
      'Ulf banks the hearth and sits with his back to the wall, where he can see the bay.',
      '"First night out\'s the long one. The file\'s on the bay. Sleep."'
    ]
  };
  HW.hasShield = function (B) { var H = D.house, hc = H && H.cur; return (B.inv || []).concat((hc && hc.inv) || []).some(function (x) { return x.id === 'doorshield' && x.n > 0; }) || (B.roam.members || []).some(function (u) { return u.src && u.src.equip && u.src.equip.shield === 'doorshield'; }); }; // (in the pack or on an arm: js/roam.js reads a hero's src.equip)
  HW.night1 = function* (B) {
    var R = D.roam, flags = B.roam.flags, N = HW.NIGHT1, u = B.units.filter(function (x) { return x.npc === 'ulf'; })[0]; if (flags[N.flag]) return;
    flags[N.flag] = 1; HW.night1Last = { shield: HW.hasShield(B), asked: null };
    var shield = HW.night1Last.shield;
    var r = yield* HW.scene(B, { name: 'Ulf, the warden', what: 'at the hearth', title: 'ULF, AT THE HEARTH' }, function* (sc, res) {
      if (!shield) { yield sc.narr([N.plain[0]]); yield sc.by(HW.WHO.ulf, [N.plain[1]], 'weary'); return; }
      res.a = yield sc.askBy(HW.WHO.ulf, N.shield, ['ASK HIM WHY', 'SAY NOTHING'], 'grave');
      if (res.a === 0) yield sc.by(HW.WHO.ulf, [N.ask], 'grave');
      yield sc.by(HW.WHO.ulf, [N.after], 'weary');
    });
    HW.night1Last.asked = shield ? r.a === 0 : null;
  };

  // ---------------------------------------------------------------- THE JOURNAL'S TWO MISSIONS (LEAN BUILT, NOT RULED: the 12-02 desk's lean, "two missions, 'Meet Pyro
  // at First Lamp' and 'Walk Ingrith to the breach'"; his later word that the road's three leans are answered in this seat's brief). The second game's own (js/counter.js
  // C.OWN_QUESTS, C.QUESTS; as js/trueword.js adds its own): Pyro's sending at the vault doors opens the first (pyroSends1, the tandem's js/solskaft.js), his coming through
  // First Lamp's circle closes it; Ingrith's morning opens the second, the seal made whole closes it. Steps in words alone (no door of the town to mark)
  var C = D.counter;
  if (C && C.OWN_QUESTS && C.QUESTS) {
    HW.MISSIONS = [
      { id: 'meetpyro', name: 'Meet Pyro at First Lamp', show: 'flag:pyroSends1', done: 'flag:pyroArrived',
        text: 'The king sent you down the highway alone, the four of you and nobody else: meet him at First Lamp, a day\'s walk past the highway gate.',
        doneText: 'The king came through First Lamp\'s circle, and walks his road with you.',
        steps: [{ 'if': '!flag:lamp1', where: 'Through the highway gate at the back of Sólskaft\'s cart level, and down the made road to First Lamp: the breach\'s mile, the turn-off to the Grick Den, the great cavern\'s lip.' },
          { 'if': '!flag:breachSealed', where: 'First Lamp. Rest at the hearth; in the morning there may be word of the breach.' },
          { where: 'First Lamp\'s bay: the circle wants spinning before the king can come through it.' }] },
      { id: 'walkingrith', name: 'Walk Ingrith to the Breach', show: 'flag:ingrithMorning', done: 'flag:breachSealed',
        text: 'Ingrith Scalebeam came down to First Lamp to seal the cut seal at the breach behind you. She wants walking back to it.',
        doneText: 'The cut seal is whole again, and the ledger says so.',
        steps: [{ 'if': '!flag:ingrithWalks', where: 'Ingrith, by the slate in First Lamp\'s bay.' },
          { where: 'Back down the made road to the cut seal, with Ingrith: three marches south of First Lamp, past the great cavern and the Grick Den\'s turn-off.' }] }
    ];
    C.OWN_QUESTS = C.OWN_QUESTS.filter(function (q) { return q.id !== 'meetpyro' && q.id !== 'walkingrith'; }).concat(HW.MISSIONS);
    ['meetpyro', 'walkingrith'].forEach(function (id) { if (C.QUESTS.indexOf(id) < 0) C.QUESTS.push(id); });
  }

  // ---------------------------------------------------------------- the floor's own map (js/mines.js M.FLOORS `own`)
  HW.map = function (key) {
    return function (hour, flags) {
      var rows = HW.rowsOf(key, flags), h = rows.length, w = rows[0].length, trig = [], lights = [];
      var sign = function (x, y, text, id) { return { id: id || 'hwsign' + x + '_' + y, rect: [x, y, 1, 1], on: 'use', script: 'hw:sign', text: text }; };
      for (var x = 0; x < w; x++) {
        if (rows[h - 1].charAt(x) !== '#') trig.push({ id: 'hwback' + x, rect: [x, h - 1, 1, 1], on: 'step', script: 'hw:back' });
        if (rows[0].charAt(x) !== '#') trig.push({ id: 'hwnorth' + x, rect: [x, 0, 1, 1], on: 'step', script: 'hw:north' });
      }
      HW.sealsOf(key, flags).forEach(function (s, i) { if (s[2] === 'whole') trig.push(sign(s[0], s[1], HW.LINES.seal, 'hwseal' + i)); else if (s[2] === 'cut') trig.push(sign(s[0], s[1], HW.LINES.sealCut, 'hwseal' + i)); });
      if (key === HW.MOUTH) {
        trig.push({ id: 'hwSquad', rect: HW.SQUAD.rect.slice(), on: 'step', script: 'hw:squad', cond: '!flag:' + HW.SQUAD.flag });
        trig.push({ id: 'hwPullOff', rect: [8, 34, 11, 1], on: 'step', script: 'hw:sign', text: HW.LINES.pullOff, once: true, cond: 'flag:' + HW.SQUAD.flag });
      }
      if (key === HW.BREACH) {
        trig.push({ id: 'hwCutSeal', rect: HW.CUT.rect.slice(), on: 'step', script: 'hw:cut', cond: '!flag:' + HW.CUT.flag });
        if (HW.scoutsDue(flags || {})) trig.push({ id: 'hwScouts', rect: HW.CUT.rect.slice(), on: 'step', script: 'hw:scouts' }); // (back with Ingrith: the scouts, then the sealing)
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
      var npcs = [];
      if (key === HW.LAMP1) {
        var S = HW.STATION;
        trig.push(sign(S.slate[0], S.slate[1], HW.LINES.slate, 'hwSlate'), sign(15, 10, HW.LINES.tower, 'hwTower'), sign(S.names[0], S.names[1], HW.LINES.names, 'hwNames'), sign(S.litters[0], S.litters[1], HW.LINES.litters, 'hwLitters'),
          sign(S.runeBench[0], S.runeBench[1], HW.LINES.runeBench, 'hwRuneBench'), sign(17, 21, HW.LINES.trough, 'hwTrough'));
        trig.push({ id: 'hwHearth', rect: S.hearth.concat([1, 1]), on: 'use', script: 'hw:hearth' });
        trig.push({ id: 'hwCartUp', rect: [17, 8, 2, 1], on: 'use', script: 'hw:sign', text: HW.LINES.cartUp }, { id: 'hwCartHalt', rect: [28, 10, 1, 2], on: 'use', script: 'hw:sign', text: HW.LINES.cartHalt },
          { id: 'hwTallow', rect: [15, 7, 2, 1], on: 'use', script: 'hw:sign', text: HW.LINES.tallow }, { id: 'hwTallowW', rect: [14, 7, 1, 2], on: 'use', script: 'hw:sign', text: HW.LINES.tallow },
          { id: 'hwTroughW', rect: [16, 21, 1, 1], on: 'use', script: 'hw:sign', text: HW.LINES.trough }, { id: 'hwSpout', rect: [14, 16, 1, 1], on: 'use', script: 'hw:sign', text: HW.LINES.spout },
          { id: 'hwLitterDown', rect: [29, 8, 1, 2], on: 'use', script: 'hw:sign', text: HW.LINES.litters }, { id: 'hwChocks', rect: [28, 12, 1, 1], on: 'use', script: 'hw:sign', text: HW.LINES.cartHalt }, { id: 'hwRuneBenchE', rect: [4, 17, 1, 1], on: 'use', script: 'hw:sign', text: HW.LINES.runeBench }); // (THE BAY DRESSED, 12-10: the new things' E, and the trough's and the bench's own squares as well as the squares they were read from)
        (HW.FIT[key] || []).forEach(function (f) { if (f.light) lights.push({ id: 'hwfit_' + f.id, kind: 'map', x: f.at[0], y: f.at[1], bright: f.light, dim: f.wall ? f.light * 3 : f.light, color: 'fire', flame: true }); }); // (a lamp bracket: bright 15 ft and dim 30 more, the cell's own note and the SRD's lamp)
        if (HW.circleDue(flags || {})) trig.push({ id: 'hwCircleSpin', rect: HW.CIRCLE.rect.slice(), on: 'step', script: 'hw:circle' }); // (back with the breach sealed: Ingrith spins it)
        trig.push({ id: 'hwCircle', rect: [S.circle.at[0] - 1, S.circle.at[1] - 1, 3, 3], on: 'step', script: 'hw:sign', text: HW.LINES.circle, once: true });
        lights.push({ id: 'lamptower1', kind: 'map', x: S.tower[0], y: S.tower[1], bright: 30, dim: 30, color: 'fire', flame: true }, // (the realm: "the tower's lamp is the open kind, bright 30 ft")
          { id: 'hearth1', kind: 'map', x: S.hearth[0], y: S.hearth[1], bright: 10, dim: 10, color: 'fire', flame: true });
        npcs = HW.FOLK.filter(function (p) { return !p.when || p.when(flags || {}); }).map(function (p) { return { id: p.id, x: p.at[0], y: p.at[1], look: p.id, dir: p.dir }; });
      }
      if (key === HW.CAVERN) trig.push({ id: 'hwLip', rect: [10, 14, 1, 8], on: 'step', script: 'hw:sign', text: HW.LINES.lip, once: true });
      // (LEG TWO, 12-10, js/highway2.js: a floor's own squares added by its own function -- HW.MAPX[key](cx): cx.trig, cx.lights, cx.npcs, cx.sign, cx.flags, cx.rows)
      if (HW.MAPX[key]) { var cx = { key: key, rows: rows, flags: flags || {}, trig: trig, lights: lights, npcs: npcs, sign: sign, w: w, h: h }; HW.MAPX[key](cx); npcs = cx.npcs; }
      var UN = D.roam && D.roam.USE_NAME; // (the foot line's "E: <what>", as Sólskaft names its squares -- not the trigger's id)
      if (UN) trig.forEach(function (t) { if (t.on !== 'use') return; UN[t.id] = /^hwseal/.test(t.id) ? (t.text === HW.LINES.sealCut ? 'the cut seal' : 'the seal') : /^hwVein/.test(t.id) ? 'the seam' : t.id === 'hwRug' ? 'the rug' : ({ hwSlate: 'the seal-ledger', hwTower: 'the lamp tower', hwNames: 'the names', hwLitters: 'the litters', hwRuneBench: 'the rune-bench', hwTrough: 'the trough', hwHearth: 'the hearth', hwCartUp: 'the hand cart', hwCartHalt: 'the empty cart', hwTallow: 'the tallow store', hwTallowW: 'the tallow store', hwTroughW: 'the trough', hwRuneBenchE: 'the rune-bench', hwSpout: 'the spout', hwLitterDown: 'the litters', hwChocks: 'the empty cart' })[t.id] || HW.USE_NAMES[t.id] || UN[t.id]; });
      return { id: key, name: 'The Highway', rows: rows, legend: HW.LEGEND, music: 'dungeon', exits: {}, dark: true, lights: lights, npcs: npcs, triggers: trig, chests: [], zones: HW.zones(key, w, h) };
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
  // (THE ROAD'S SAVE, RULED 12-09, Griz: "yes to those two leans" -- the road's floors do not save; a save at First Lamp, where the station's beds are. Its door is
  // THE WORLD's as Sólskaft's are, with no site of its own: js/world.js W.DOORS, below; a load stands the party in the bay)
  M.FLOORS[HW.LAMP1] = { src: HW.LAMP1, own: true, map: HW.map(HW.LAMP1), door: HW.LAMP1, place: 'First Lamp', sub: 'the forward post and the seal-works', save: true, clock: true, iso: true,
    rate: { squaresPerHour: 500, fightHours: 0.25 }, phase: function () { return 'dark'; }, phaseLine: function () { return ''; },
    gates: { south: [21, 28, [0, -1]], north: [21, 1, [0, 1]], bay: [21, 14, [0, -1]] } };

  var W = D.world;
  if (W && W.DOORS) { W.DOORS[HW.LAMP1] = { roam: HW.LAMP1, gates: { bay: [0, 1] } }; if (W.APPROACH) W.APPROACH[HW.LAMP1] = { mi: 4, z: Infinity }; } // (as Sólskaft's site-less doors: js/solskaft.js)

  // the floor laid: the grid's own letters back over the first game's names (stalagmites 'P', rubble 'r'), the cave's art and the made road's (js/caveart.js), the words
  var floor0 = M.floor;
  M.floor = function (key, q, flags, hour) {
    var def = floor0.apply(this, arguments); if (!HW.isFloor(key)) return def;
    flags = flags || {};
    def.rows = HW.rowsOf(key, flags);
    if (HW.HEIGHTS[key]) def.heights = HW.HEIGHTS[key].slice(); // (the great cavern's shelf and lip, First Lamp's sunk rune-room: js/iso.js `heights`)
    if (HW.ROOMS[key]) HW.hookSee(); // (the rooms seen into: its see-through installed now, HW.hookSee)
    if (key === HW.LAMP1) { // (the station's things by js/circles.js: the tower lit, the circle flush and dormant, the cots; the people by their jobs and looks)
      def.tower = HW.STATION.tower.slice(); def.circle = { at: HW.STATION.circle.at.slice(), sheet: HW.STATION.circle.sheet, state: flags.lamp1circle ? 'risen' : HW.STATION.circle.state }; def.cots = {}; // (the circle lit once Ingrith has spun it)
      def.hud = 'First Lamp';
      def.hwDress = key; // (THE BAY DRESSED: its walls in worked stone, its fittings -- below)
      flags.lamp1 = 1; // (the first game's flag for First Lamp reached, which the journal's King's Road reads -- content/quests.json kingsroad)
      (def.people || []).forEach(function (p) { var f = HW.folkOf(p.id); if (f) p.kind = f.kind; });
    }
    if (key === HW.BREACH) { def.tents = HW.CUT.tents.map(function (t) { return t.slice(); }); def.fire = HW.CUT.fire.slice(); def.bones = HW.CUT.bones.map(function (b) { return b.slice(); }).concat(flags[HW.CUT.flag] ? HW.SCOUTS.corpses.map(function (b) { return b.slice(); }) : []); def.rubble = true; def.hwRug = { at: HW.RUG.at.slice(), found: !!flags[HW.DEAD.hw_breach.flag] }; } // (the camp's tents, fire and bones: js/circles.js, goblincamp_p1)
    if (HW.FLOORX[key]) HW.FLOORX[key](def, flags, key); // (leg two's floors: js/highway2.js)
    def.caveArt = true; // (the cave's floor and walls, the stalagmites and stalactites, and the king's road on every '=' in hwfloor_p1: js/caveart.js)
    if (HW.HEIGHTS[key]) def.pickFront = true; // (a click means the square the eye sees: js/roam.js R.pickZ, 12-19)
    def.exitsOnly = true; def.fightDoors = HW.endRows(def.rows); // (a fight here leaves by the road's ends alone: HW.endRows, his note of 12-09)
    def.hwSeals = HW.sealsOf(key, flags);
    def.ft = 5; if (!HW.STATIONS[key]) def.hud = (D.generalCut && M.FLOORS[key] && M.FLOORS[key].place) || 'The Highway'; // (a floor off the road by its own name: the General's Cut, 12-22)
    var first = !flags['seen:' + key]; flags['seen:' + key] = 1; def.firstVisit = first;
    def.hello = ['{y}' + M.FLOORS[key].place.toUpperCase() + '{/}, ' + M.FLOORS[key].sub + '.'].concat(first ? [(HW.ARRIVE && HW.ARRIVE[key]) || HW.LINES.arrive] : [], HW.STATIONS[key] ? [] : [key === HW.MOUTH ? HW.LINES.hello : (HW.HELLOS || {})[key] || HW.LINES.helloOn], [ '{g}Click to walk, or the arrows. E: a word, a door. O: the formation. L: the floor map.{/}']);
    def.where = function () { return HW.where(key); };
    return def;
  };
  HW.where = function (key) {
    var t = D.roam && D.battle && D.battle.roam && D.battle.roam.token; if (!t) return M.FLOORS[key].sub;
    if (HW.WHEREX[key]) return HW.WHEREX[key](t);
    if (key === HW.MOUTH) return t.y >= 54 ? 'the gate\'s apron' : t.y >= 18 && t.y <= 35 ? 'the pull-off' : 'the sealed stretch';
    if (key === HW.DEN) return t.x <= 16 ? 'the Grick Den' : t.x <= 21 ? 'the cleft' : 'the made road by the cleft';
    if (key === HW.CAVERN) return t.x >= 12 ? 'the great cavern' : 'the lip of the great cavern';
    if (key === HW.LAMP1) return t.x <= 11 && t.y <= 14 ? 'the barrack-cut' : t.x <= 13 && t.y >= 16 ? 'the rune-room' : t.y >= 7 && t.y <= 22 && t.x <= 29 ? 'the bay' : 'the made road';
    if (key === HW.BREACH) return t.x <= 6 ? 'the dead end' : t.y <= 11 && t.x <= 21 ? 'the back cave' : t.y <= 15 && t.x <= 21 ? 'the passage behind the camp' : t.x <= 21 ? 'the goblins\' camp' : t.x <= 24 ? 'the cut seal' : 'the breach\'s mile';
    return M.FLOORS[key].sub;
  };

  // A FIGHT LEAVES BY THE ROAD'S ENDS (12-09, his note walking main in the pane, of the squad on the road with the pale squares lit many rows deep at the party's end:
  // "kind feels like only the last row should be an exit square"). The floor's fights on their own squares (the set fights: the squad, the camp, the gricks, the scouts) lit
  // every square a full move clear of the foes, js/roam.js R.setExits -- a floor with no ways of its own keeps every clear square, and the road's ways are its edge rows'
  // triggers, not the floor's doors. The smallest reading, built here and on the road's floors alone: each road floor takes the inn's existing rule, `exitsOnly` with its
  // `fightDoors` (js/roam.js, js/inn.js) -- the open squares of its first and last rows, the road's two ends, lit only when one of the four can reach one this turn; out by one
  // is the floor's ordinary escape (js/roam.js R.after: "gets clear", the foes may follow), and the walk off that end is the edge's own as ever (the floor's `doors` stay
  // empty: as doors, the end rows would be the town's ways out on the walk). The shared rule and every other floor are as they were. The road's random fights, on a field
  // cut from the floor (js/mines.js M.fieldDef, the gulch's and the Wet's way), keep the field's own exits: shared code, asked, not changed
  HW.endRows = function (rows) { var out = [], h = rows.length; [0, h - 1].forEach(function (y) { for (var x = 0; x < rows[y].length; x++) if ('.=r'.indexOf(rows[y].charAt(x)) >= 0) out.push([x, y]); }); return out; };
  HW.EXITS_LINE = '{g}A way out: only off the ends of the road -- its first row or its last, when one of you can reach it this turn (the pale squares). One of you out takes the party with them.{/}';
  var engage0 = D.roam.engage;
  D.roam.engage = function* (B, grp, lurk, why) { // (the fight's card names the road's ends, not the inn's grounds: the line swapped for the road's floors while the fight opens)
    var R = D.roam, l0 = R.EXITSONLY_LINE, on = R.def && HW.isFloor(R.def.key); if (on) R.EXITSONLY_LINE = (HW.EXITS_LINES || {})[R.def.key] || HW.EXITS_LINE;
    try { yield* engage0.apply(this, arguments); } finally { if (on) R.EXITSONLY_LINE = l0; }
  };

  // THE ROOMS SEEN INTO (12-09, his note from live at First Lamp: "cook has same idle problem - when stepping into a room, making the blocking walls on the outside of the room
  // transparent"): the barrack-cut and the rune-room are cut off the bay's west side, and the rock between them and the eye (the barrack-cut's south wall, the bay's wall at the
  // rooms' east edge) stood whole in front of whoever was inside. Taken Sólskaft's way (js/skart.js A.hookSee, WHAT MAKES THE ROOM VISIBLE): in a room, its walls toward the eye
  // -- the row under its south edge and the column past its east edge -- and every whole wall standing between the eye and its floor are cut to the near wall's stub (the
  // occluder's own cut: q.rock 'near', q.occCut), put back when the party walks out; outside a room the floor's occluder as before
  // (leg one's seal notches are no rooms: his 12-20 "going into the notch should make sure the walls that would block that view go transparent" was asked of them too, and
  // measured 2027-01-01 no wall stands over any of leg one's nine whole seals from any square -- their notches are open below. Cut as leg two's are, the rock beside each
  // seal went and left black holes, and nothing more was seen. mode=roadfix0101 holds it: a floor re-drawn so that rock covers a seal wants its room here)
  HW.ROOMS = { hw_lamp1: [[3, 8, 11, 14, 'the barrack-cut'], [3, 16, 11, 22, 'the rune-room']] };
  HW.roomAt = function (key, x, y) { return (HW.ROOMS[key] || []).filter(function (b) { return x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3]; })[0] || null; };
  HW.roomCut = function (m, b) {
    var want = {}, add = function (q) { if (q && !q.open) want[q.x + ',' + q.y] = q; }, x, y;
    for (x = b[0] - 1; x <= b[2] + 1; x++) add(m.at(x, b[3] + 1));   // (its south wall: the row under it, toward the eye)
    for (var dp = 2; dp <= (b[5] || 1); dp++) for (x = b[0] - dp; x <= b[2] + 1; x++) add(m.at(x, b[3] + dp)); // (b[5], 12-19: that many rows of rock under it -- a seal's notch, the thing to see on its west wall: js/highway2.js HW.ROOMS.hw_delve)
    for (y = b[1] - 1; y <= b[3] + 1; y++) { add(m.at(b[2] + 1, y)); add(m.at(b[2] + 2, y)); } // (its east wall, two squares of rock deep between the rooms and the bay)
    for (y = b[1]; y <= b[3]; y++) for (x = b[0]; x <= b[2]; x++) for (var s = 1; s <= 4; s++) { add(m.at(x + s, y + s)); add(m.at(x + s, y + s - 1)); add(m.at(x + s - 1, y + s)); } // (and what stands in front of its floor on the screen)
    return want;
  };
  // (installed when First Lamp is first laid, as Sólskaft's is when its street is -- js/skart.js A.hookSee -- wrapping whatever see-through the house has then, the inn's
  // js/innprops.js IP.tick among it, so a page that never comes to First Lamp keeps its own chain as it was: the inn's bench inn1111 reads that chain)
  HW.hookSee = function () {
    if (HW.hooked || !D.roam || !D.roam.occlude) return; HW.hooked = true;
    var occHW0 = D.roam.occlude;
    D.roam.occlude = function (B) {
      var m = B && B.map, R0 = B && B.roam, def = D.roam.def; if (!m || !m.sq || !R0 || !R0.token || !def || !HW.ROOMS[def.key]) return occHW0.apply(this, arguments);
      if (!m.hwNoStal && HW.STATIONS[def.key]) { m.hwNoStal = true; /* (a station's alone, 12-19: the fresh breach's seal notches are seen into now -- js/highway2.js HW.ROOMS.hw_delve -- and its cave keeps its stalactites) */ m.props = (m.props || []).filter(function (p) { return p.kind !== 'stalactite'; }); m.sorted = null; } // (a worked station's dressed ceiling: none of the cave's stalactites hung by its walls -- left hanging in the air once a room's walls were cut)
      var t = R0.token, b = HW.roomAt(def.key, t.x, t.y), res;
      if (!b) { var fg = (B.units || []).filter(function (u) { return u.hwFig && HW.roomAt(def.key, u.x, u.y); })[0]; if (fg) b = HW.roomAt(def.key, fg.x, fg.y); } // (a beat played by a figure in a room -- SHOWN, NOT SAID, 12-19: the room is seen into while it is)
      HW.inRoom = b ? b[4] : null;
      if (b) m.occKey = null; else res = occHW0.apply(this, arguments);
      var key = t.x + ',' + t.y + '|' + (b ? b[4] : ''); if (m.hwSeeKey === key && m.occCut && m.occCut === m.hwSeeCut) return res; m.hwSeeKey = key;
      var want = b ? HW.roomCut(m, b) : {}, dirty = {};
      if (!b) (m.occCut || []).forEach(function (q) { want[q.x + ',' + q.y] = q; });
      var mark = function (q) { for (var yy = -1; yy <= 1; yy++) for (var xx = -1; xx <= 1; xx++) dirty[(q.x + xx) + ',' + (q.y + yy)] = 1; };
      (m.occCut || []).forEach(function (q) { if (!want[q.x + ',' + q.y]) { q.rock = q.occWas; delete q.occCut; delete q.occWas; mark(q); } });
      Object.keys(want).forEach(function (kk) { var q = want[kk]; if (!q.occCut) { q.occWas = q.rock; q.rock = 'near'; q.occCut = true; mark(q); } });
      m.occCut = m.hwSeeCut = Object.keys(want).map(function (kk) { return want[kk]; });
      Object.keys(dirty).forEach(function (kk) { if (m.rockImgs) delete m.rockImgs[kk]; });
      return res;
    };
  };

  // the seals in the wall: hwseal_p1's cells on their squares, drawn over the cave's wall module at that face (the anchor the square's rear vertex: the sheet's note)
  var SEAL = 'hwseal_p1', iso = D.iso;
  var sheetOf = function (k) { var sh = D.SHEETS && D.SHEETS[k], im = sh && D.images && D.images[sh.image]; return im && im.naturalWidth ? { sh: sh, im: im } : null; };
  HW.sealCell = function (s) { return s[2] === 'cut' ? 'seal_cut_y' + (1 + ((s[0] * 7 + s[1] * 3) % 4)) : s[2] === 'seam' ? 'truesilver_' + (1 + ((s[0] + s[1]) % 3)) + '_y' : s[2] === 'slate' ? 'seal_slate_y' : 'seal_whole_y'; };
  if (iso && iso.load) {
    var load0 = iso.load;
    iso.load = function (def) {
      var m = load0.apply(this, arguments);
      if (def && m && m.props && def.key && (HW.ROWS[def.key] || D.solskaft && D.solskaft.isFloor && D.solskaft.isFloor(def.key))) HW.leadProp(m); // (and in Sólskaft: Halldor and his four, from the yard)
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
          // (12-21, his "No: 14,11" to "In the barrack-cut, does what hangs on a wall hang on a wall still standing?": the seal-ledger's slate at the cut's door is a seal's cell and
          // not one of HW.FIT's, and stood in the air when its wall was cut; a seal hangs on the rock west of its square)
          if (!HW.sealHung(m, s)) return;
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

  // ---------------------------------------------------------------- THE BAY DRESSED: the station's walls and fittings drawn (the plan and his words: HW.FIT's head)
  var HHY = 16; // (js/caveart.js loads after this file: D.caveart is read when a floor is laid, never here)
  var boxOf = function (k, name, fi) { var sh = D.SHEETS && D.SHEETS[k], tl = sh && sh.tiles[name]; if (!tl) return null; var fs = tl.split(' '); return fs[(fi || 0) % fs.length].split(',').map(Number); };
  var clockNow = function () { return typeof performance !== 'undefined' ? performance.now() : Date.now(); };
  // the sheets asked for once a floor: when they come, the rock's pictures made again in the worked stone
  HW.askDress = function (m) {
    if (!m || m.hwDressAsked || !D.spr || !D.spr.load || D.spr.offline) return; m.hwDressAsked = true;
    Promise.all(HW.dressSheets(m.def && m.def.hwDress).map(function (k) { return D.SHEETS && D.SHEETS[k] ? D.spr.load(D.SHEETS[k].image) : null; })).then(function () { if (iso.map === m) { m.rockImgs = {}; if (iso.rebake) iso.rebake(m); } });
  };
  var C0 = D.circles;
  if (C0 && C0.propSheets) { var ps0 = C0.propSheets; C0.propSheets = function (def) { var out = ps0.apply(this, arguments); if (def && def.hwDress) HW.dressSheets(def.hwDress).forEach(function (k) { if (out.indexOf(k) < 0 && D.SHEETS && D.SHEETS[k]) out.push(k); }); return out; }; }
  // a worked-stone module with black over it up the face, as the cave's is darkened (js/caveart.js CA.dark, which reads the cave's sheet alone)
  var DK = {};
  HW.dark = function (name, a0, a1) {
    if (!(a1 > 0.01)) return null;
    var key = name + '|' + a0.toFixed(2) + '|' + a1.toFixed(2); if (DK[key]) return DK[key];
    var S = sheetOf(WSTONE), q = boxOf(WSTONE, name), CAV = D.caveart; if (!S || !q || !CAV) return null;
    var cv = document.createElement('canvas'); cv.width = q[2]; cv.height = q[3]; var cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false;
    cx.drawImage(S.im, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]);
    cx.globalCompositeOperation = 'source-atop';
    var foot = q[5] + HHY;
    for (var y = 0; y < q[3]; y++) { var t = Math.max(0, Math.min(1, (foot - y) / CAV.RISE)), a = a0 + (a1 - a0) * t; if (a > 0.005) { cx.fillStyle = 'rgba(0,0,0,' + a.toFixed(3) + ')'; cx.fillRect(0, y, q[2], 1); } }
    return (DK[key] = cv);
  };
  // a wall module of Sólskaft's (120 px of lit wall with its fitting) darkened up its face as the worked stone round it is: black over it by its height over the foot
  var DKC = {};
  HW.darkCell = function (k, name, fi, span, lift) { // (lift: how far up the face the piece's foot stands)
    var key = k + '|' + name + '|' + (fi || 0) + '|' + span + '|' + (lift || 0); if (DKC[key]) return DKC[key];
    var S = sheetOf(k), q = boxOf(k, name, fi), CAV = D.caveart; if (!S || !q || !CAV) return null;
    var cv = document.createElement('canvas'); cv.width = q[2]; cv.height = q[3]; var cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false;
    cx.drawImage(S.im, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]);
    cx.globalCompositeOperation = 'source-atop';
    for (var y = 0; y < q[3]; y++) { var a = CAV.fade((Math.max(0, q[5] + 8 - y) + (lift || 0)) / span); if (a > 0.005) { cx.fillStyle = 'rgba(0,0,0,' + a.toFixed(3) + ')'; cx.fillRect(0, y, q[2], 1); } }
    return (DKC[key] = cv);
  };
  // the rock a wall piece hangs on: a `_y` cell on the wall up x from its square (the rock at x - 1), any other on the wall up y (the rock at y - 1)
  HW.sealHung = function (m, s) { var w = m.at(s.x - 1, s.y); return !(w && w.occCut); };
  HW.wallOf = function (m, f, s0) { return /_y(_|$)/.test(f.cells[0]) ? m.at(s0.x - 1, s0.y) : m.at(s0.x, s0.y - 1); };
  HW.dressedAt = function (key, s) { var b = HW.DRESSED[key]; return !!(b && s.x >= b[0] && s.x <= b[2] && s.y >= b[1] && s.y <= b[3]); };
  // the station's rock: js/caveart.js's own pieces by their names (CA.pieces: the far faces, the corners, the near stubs), drawn from the worked-stone sheet; a face
  // HW.FACES names takes its panel as the face's lowest module (the worked stone's own) or over it (Sólskaft's name wall, its foot at the face's run-start). A piece
  // the worked stone has no cell for, or the sheet not come: the cave's, as before
  HW.rockFell = {}; HW.rockLaid = 0; // (the pieces the worked stone had no cell for, by name, and the count it laid: the bench reads them)
  HW.rockArt = function (key, ra0) {
    return function (cx, m, s, o) {
      var CAV = D.caveart, S = sheetOf(WSTONE), ps = S && CAV && HW.dressedAt(key, s) ? CAV.pieces(m, s, o) : null;
      if (!HW.dressSheets(key).every(function (k) { return !!sheetOf(k); })) HW.askDress(m); // (a panel's sheet not come: asked for once, the rock made again when all are in)
      // (the cave's ledge under a stub cut beside a raised floor is the worked stone's terrace face, the same drop: ledge_20_x_outer_corner -> terrace_20_x_outer_corner)
      if (ps) ps = ps.map(function (p) { var q = p.slice(); q[0] = q[0].replace(/^ledge_(20|40)_/, 'terrace_$1_'); return q; });
      if (ps && ps.length) ps.forEach(function (p) { if (!boxOf(WSTONE, p[0])) HW.rockFell[p[0]] = (HW.rockFell[p[0]] || 0) + 1; else HW.rockLaid++; });
      if (!ps || !ps.length || ps.some(function (p) { return !boxOf(WSTONE, p[0]); })) { if (!S) HW.askDress(m); return ra0.apply(this, arguments); }
      var feats = HW.FACES[key] || {};
      ps.forEach(function (p) {
        var q = boxOf(WSTONE, p[0]), x0 = Math.round(o.ox + p[1] - q[4]), y0 = Math.round(o.oy + p[2] - q[5] - p[3]);
        if (!o.far) { cx.drawImage(S.im, q[0], q[1], q[2], q[3], x0, y0, q[2], q[3]); return; }
        var span = Math.max(CAV.RISE, o.top - p[3]), n = Math.ceil(span / CAV.RISE - 0.01), side = p[1] < 0 ? 'L' : p[1] > 0 ? 'R' : '';
        var ft = side ? feats[side + ':' + s.x + ',' + s.y] : null; if (ft && !ft[2] && !/_plain_/.test(p[0])) ft = null;
        if (ft && ft[2]) { // (a wall of its own stone from foot to dark -- the built wall at the end of the caves, 12-27: [sheet, its lowest module, the one over it])
          for (var kw = n - 1; kw >= 0; kw--) { var bw = boxOf(ft[0], ft[kw ? 2 : 1]), dw = bw && HW.darkCell(ft[0], ft[kw ? 2 : 1], 0, span, kw * CAV.RISE); if (dw) cx.drawImage(dw, Math.round(o.ox + p[1] - bw[4]), Math.round(o.oy + p[2] - bw[5] - p[3]) - kw * CAV.RISE); }
          return;
        }
        for (var k = n - 1; k >= 0; k--) {
          var nm = k === 0 && ft && ft[0] === WSTONE ? ft[1] : p[0], qq = boxOf(WSTONE, nm) || q;
          var dk = n > 1 ? HW.dark(nm, CAV.fade(k * CAV.RISE / span), CAV.fade((k + 1) * CAV.RISE / span)) : null;
          if (dk) cx.drawImage(dk, x0, y0 - k * CAV.RISE); else cx.drawImage(S.im, qq[0], qq[1], qq[2], qq[3], x0, y0 - k * CAV.RISE, qq[2], qq[3]);
        }
        if (ft && ft[0] !== WSTONE) { var b = boxOf(ft[0], ft[1]), dc = b && HW.darkCell(ft[0], ft[1], 0, span); if (dc) cx.drawImage(dc, Math.round(o.ox + p[1] - b[4]), Math.round(o.oy + p[2] - b[5] - p[3])); }
      });
    };
  };
  // a fitting's cell and frame by the clock (a loop of cells, or one cell of several frames)
  HW.fitFrame = function (f, t) {
    var n = f.cells.length, fps = f.fps || 6; if (n > 1) return [f.cells[Math.floor(t * fps / 1000) % n], 0];
    var sh = D.SHEETS && D.SHEETS[f.k], tl = sh && sh.tiles[f.cells[0]], fr = tl ? tl.split(' ').length : 1; return [f.cells[0], fr > 1 ? Math.floor(t * fps / 1000) % fr : 0];
  };
  // the code's own, where no stock holds the thing (art asked: the lane's 12-10 section): the drain's grate, flat on its square
  HW.CODEFIT = {
    grate: function (ctx, s) {
      var c = iso.center(s.x, s.y, s.gz), P = function (dx, dy) { return iso.toScreen(c.x + dx, c.y + dy); }, k = 0.5;
      var a = P(0, -16 * k), b = P(32 * k, 0), d = P(0, 16 * k), e = P(-32 * k, 0);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(d.x, d.y); ctx.lineTo(e.x, e.y); ctx.closePath(); ctx.fillStyle = '#07080c'; ctx.fill(); ctx.strokeStyle = '#3c4048'; ctx.lineWidth = 1; ctx.stroke();
      ctx.strokeStyle = '#5a5e66'; for (var i = -2; i <= 2; i++) { var u = P(i * 5 - 8, i * 2.5 + 4), v = P(i * 5 + 8, i * 2.5 - 4); ctx.beginPath(); ctx.moveTo(u.x, u.y); ctx.lineTo(v.x, v.y); ctx.stroke(); } // (the bars, across the flow)
    }
  };
  if (iso && iso.load) {
    var loadD0 = iso.load;
    iso.load = function (def) {
      var m = loadD0.apply(this, arguments), key = def && def.hwDress;
      if (!key || !m || !m.props) return m;
      if (def.rockArt && D.caveart) { def.rockArt = HW.rockArt(key, def.rockArt); m.rockImgs = {}; } // (js/caveart.js sets it each load: wrapped once a load; the rock's pictures made again from it)
      m.props = m.props.filter(function (p) { return !(p.kind === 'block' && p.sq && p.sq.ch === 'k'); }); // (the code's crates: the store's own casks and crates stand there; the squares' rules stay)
      (HW.FIT[key] || []).forEach(function (f) {
        var fa = (f.foot || [1, 1])[0], fb = (f.foot || [1, 1])[1], n = Math.max(fa, fb), s0 = m.at(f.at[0], f.at[1]); if (!s0) return;
        for (var i = 0; i < n; i++) (function (i) {
          var s = m.at(f.at[0] + (fa > 1 ? i : 0), f.at[1] + (fb > 1 ? i : 0)); if (!s) return;
          if (f.stand) { s.walk = false; s.pillar = true; s.stands = i > 0 && f.standRest ? f.standRest : f.stand; }
          var low = f.flat || f.code === 'grate';
          // (`split`, 12-19, his note at Gudrun's counter -- "she should be between them on a stool or something?": a piece that is two things with a place to stand between
          // them, Sólskaft's quartermaster's counter and its back shelf, is drawn twice -- the whole of it before whoever stands in the gap (`back`), and its front part,
          // the cell's pixels under the line of the front piece's top, [left-edge y, the corner's x, its y] in the cell's own px, again after them)
          if (f.split && i === 0) m.props.push({ kind: 'hwfit', hwFit: f.id + 'Back', caveName: f.cells[0], sq: s, depth: s.x + s.y - 0.2, gz: s.gz, draw: function (ctx) {
            var S = sheetOf(f.k); if (!S) { HW.askDress(m); return; }
            var b = boxOf(f.k, f.cells[0], 0); if (!b) return;
            var c = iso.center(s0.x, s0.y, s0.gz), a = iso.toScreen(c.x, c.y - HHY);
            ctx.drawImage(S.im, b[0], b[1], b[2], b[3], Math.round(a.x - b[4]), Math.round(a.y - b[5]), b[2], b[3]);
          } });
          m.props.push({ kind: 'hwfit', hwFit: f.id, caveName: f.code || f.cells[0], sq: s, depth: s.x + s.y + (f.split ? 0.7 : f.over ? 0.6 : f.wall && !f.stand ? -0.4 : low ? 0 : 0.3), layer: low ? -0.9 : undefined, gz: s.gz, draw: function (ctx) {
            if (f.code) { HW.CODEFIT[f.code](ctx, s0); return; }
            if (f.away && f.away()) return; // (a piece that isn't there just now: the giant at the wall, once it is up)
            // (12-19, his note in the barrack-cut seen into: "them ropes on the front wall seem to be floating in air" -- the shaft-harness and a lamp bracket hung on the
            // bay's side of the wall between the bay and the room, which is cut to its stub while the party is in the room: a piece hung on a wall goes when its wall is cut)
            if (f.wall && !f.stand) { var wq = HW.wallOf(m, f, s0); if (wq && wq.occCut) return; }
            var S = sheetOf(f.k); if (!S) { HW.askDress(m); return; }
            var fr = HW.fitFrame(f, clockNow()), b = boxOf(f.k, fr[0], fr[1]); if (!b) return;
            var c = iso.center(s0.x, s0.y, s0.gz), a = iso.toScreen(c.x + (f.off ? f.off[0] : 0), c.y - HHY + (f.off ? f.off[1] : 0)), sx0 = 0, sx1 = b[2], ax = Math.max(0, Math.min(b[2], b[4]));
            if (f.wall && f.k !== WSTONE && !f.bright) { /* (`bright`: it gives the light back, the dig's seam) */ var dc = HW.darkCell(f.k, fr[0], fr[1], iso.WALL || 168); if (dc) { ctx.drawImage(dc, Math.round(a.x - b[4]), Math.round(a.y - b[5])); return; } } // (a wall module hung as a prop -- the hearth, its fire moving: darkened up the face as the wall is)
            // (`basin`: the row its floor part starts at -- the spout's pipe and its water go with the wall they come out of, the basin on the floor stays: 12-21)
            if (f.basin) { var wb = HW.wallOf(m, f, s0); if (wb && wb.occCut) { ctx.drawImage(S.im, b[0], b[1] + f.basin, b[2], b[3] - f.basin, Math.round(a.x - b[4]), Math.round(a.y - b[5]) + f.basin, b[2], b[3] - f.basin); return; } }
            // (a piece two squares long, cut at its first square's top vertex for the sort: along x the far square takes the right of it, along y the left)
            if (n > 1) { if ((fa > 1) === (i === 0)) sx1 = ax; else sx0 = ax; }
            if (f.split && sx1 > sx0) { // (the front piece alone: under its top's back edge, which runs down-right from the corner, and its short edge, down-left to the cell's left side)
              var X0 = Math.round(a.x - b[4]), Y0 = Math.round(a.y - b[5]), sp = f.split;
              ctx.save(); ctx.beginPath(); ctx.moveTo(X0, Y0 + sp[0]); ctx.lineTo(X0 + sp[1], Y0 + sp[2]); ctx.lineTo(X0 + b[2], Y0 + sp[2] + (b[2] - sp[1]) / 2); ctx.lineTo(X0 + b[2], Y0 + b[3]); ctx.lineTo(X0, Y0 + b[3]); ctx.closePath(); ctx.clip();
              ctx.drawImage(S.im, b[0] + sx0, b[1], sx1 - sx0, b[3], X0 + sx0, Y0, sx1 - sx0, b[3]); ctx.restore(); return;
            }
            if (sx1 > sx0) ctx.drawImage(S.im, b[0] + sx0, b[1], sx1 - sx0, b[3], Math.round(a.x - b[4]) + sx0, Math.round(a.y - b[5]), sx1 - sx0, b[3]);
          } });
        })(i);
      });
      m.sorted = null;
      return m;
    };
  }

  // ---------------------------------------------------------------- the squares: the signs, the ways off, the set fight
  // First Lamp's people: their figures (the art desk's sheets, as Sólskaft's folk wear theirs: js/solskaft.js T.people), named by their jobs, and their words
  HW.folkOf = function (id) { return HW.FOLK.filter(function (p) { return p.id === id; })[0] || null; };
  HW.wordsOf = function (id, flags) { return id === 'ulf' && flags && flags[HW.CUT.flag] ? HW.WORDS.ulf.slice(0, 1).concat(HW.WORDS.ulfAfter) : HW.WORDS[id] || []; };
  var people0 = T.people;
  T.people = function (B) {
    people0.apply(this, arguments);
    var def = D.roam && D.roam.def; if (!def || def.key !== HW.LAMP1) return;
    var want = [];
    B.units.forEach(function (u) { var f = typeof u.npc === 'string' && HW.folkOf(u.npc); if (!f) return; u.sheet = f.sheet; u.name = f.job; want.push(f.sheet); });
    if (want.length && D.spr && D.spr.prefetch) D.spr.prefetch(want);
  };
  var fire0 = T.fire;
  T.fire = function* (B, trig) {
    var def = D.roam.def;
    if (def && def.key === HW.LAMP1 && trig.town === 'talk' && HW.folkOf(trig.npc)) {
      var u = B.units.filter(function (x) { return x.npc === trig.npc; })[0], t = B.roam.token, f = HW.folkOf(trig.npc);
      if (u && !u.holdFacing) u.facing = D.spr.facingFor(t.x - u.x, t.y - u.y);
      // (the warden of an evening, the first night not yet talked through: his word is the hearth's -- the shield talk and the sleep, as E on the hearth gives them)
      if (trig.npc === 'ulf' && !B.roam.flags[HW.NIGHT1.flag] && M.night(M.hourNow(D.roam.q, B))) { yield* HW.hearth(B); return; }
      if (trig.npc === 'ingrith' && HW.ingrithDue(B.roam.flags) && !B.roam.flags.ingrithWalks) { yield* HW.ingrithAsk(B); return; } // (her ask again, at the bay)
      if (trig.npc === 'ulf' && D.counter && D.counter.Counter && D.SHEETS && D.SHEETS.pt_ulf) { yield* HW.ulfTalk(B); return; } // (his word on his face over the bay: HW.ulfTalk below)
      if (trig.npc === 'ulf' && HW.tinyHutDue(B.roam.flags)) { B.card(D.roam.wrap(['{y}' + f.job + '{/}'].concat(HW.wordsOf('ulf', B.roam.flags))), 420); D.sfx('popup'); yield 20; yield* HW.tinyHut(B); return; }
      var who = HW.WHO[trig.npc] || { name: f.job, sheet: 'pt_dwarf', side: 'right', row: 'trooper' }, ws = HW.wordsOf(trig.npc, B.roam.flags);
      yield* HW.scene(B, { name: who.name, what: HW.where(def.key) }, function* (sc) { yield sc.by(who, ws, who.row || 'attentive'); }); return; // (on the open screen, his "3 default policy for all")
    }
    yield* fire0.apply(this, arguments);
  };
  var trigger0 = M.trigger;
  M.trigger = function* (B, trig, at) {
    var s = trig.script; if (!/^hw:/.test(s || '')) { yield* trigger0.apply(this, arguments); return; }
    if (s === 'hw:follow') { HW.wayFollow(B); return; }
    if (s === 'hw:sign') { D.sfx('popup'); B.card(D.roam.wrap([trig.text]), 360); yield 20; return; }
    if (s === 'hw:squad') { yield* HW.squad(B, true); return; }
    if (s === 'hw:cut') { yield* HW.cutSeal(B, true); return; }
    if (s === 'hw:vein') { yield* HW.vein(B); return; }
    if (s === 'hw:rug') { yield* HW.rug(B); return; }
    if (s === 'hw:gricks') { yield* HW.gricks(B); return; }
    if (s === 'hw:scouts') { yield* HW.scouts(B); return; }
    if (s === 'hw:circle') { yield* HW.circleSpin(B); return; }
    if (s === 'hw:hearth') { yield* HW.hearth(B); return; }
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
    hw_cavern: 'The made road runs on north off the cavern\'s lip, and somewhere ahead of it a light: First Lamp.',
    hw_lamp1: HW.LINES.lamp1North };
  HW.ARRIVE = { hw_breach: 'Here the west wall is broken: a seal cut out of it, and firelight beyond the hole where it stood.',
    hw_grickden: 'A cleft opens in the west wall, broad and unsealed. Past it the stone stands in teeth.',
    hw_cavern: 'The east wall falls away. The made road runs on along the lip of a cavern too wide to seal.',
    hw_lamp1: HW.ARRIVE_LAMP1 };
  HW.NEXT = {
    hw_mouth: { north: { key: 'hw_breach', at: [29, 42, [0, -1]], hours: 2, lines: [HW.LINES.marchN] } },
    hw_breach: { south: { key: 'hw_mouth', at: [12, 1, [0, 1]], hours: 2, lines: [HW.LINES.marchS] }, north: { key: 'hw_grickden', at: [25, 38, [0, -1]], hours: 2, lines: [HW.LINES.marchN] } },
    hw_grickden: { south: { key: 'hw_breach', at: [29, 1, [0, 1]], hours: 2, lines: [HW.LINES.marchS] }, north: { key: 'hw_cavern', at: [7, 34, [0, -1]], hours: 2, lines: [HW.LINES.marchN] } },
    hw_cavern: { south: { key: 'hw_grickden', at: [25, 1, [0, 1]], hours: 2, lines: [HW.LINES.marchS] }, north: { key: 'hw_lamp1', at: [21, 28, [0, -1]], hours: 2, lines: [HW.LINES.marchN] } },
    hw_lamp1: { south: { key: 'hw_cavern', at: [7, 1, [0, 1]], hours: 2, lines: [HW.LINES.marchS] }, north: null } // (leg two: another day, beyond this seat)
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
  // the scouts at the cut seal, the return with Ingrith: the same squares as the camp's (the four alone on the bench: Ingrith would only make it easier)
  if (D.FIGHTS) D.FIGHTS.push({ id: 'hwscouts', story: true, level: 6, map: 'hw_breach_fight', name: 'The Scouts at the Cut Seal', sub: 'the highway, leg one: the breach, again', music: 'boss',
    intro: HW.LINES.scouts, from: 'the story build lane\'s B: the hobgoblin scouting party on the return, "+2 hobgoblins" on a second clear; the seat\'s count, a sergeant and six', won: 'THE SCOUTS ARE DOWN.',
    foes: HW.SCOUTS.foes.map(function (f, i) { return { id: 'sc' + i, kind: f[0], at: [f[1], f[2] - HW.CROP.hw_breach] }; }), wave: null });
  // the Grick Den, y 3-36: the cave whole, the party out of the cleft, the gricks hidden in the stone as the floor's are
  if (D.MAPS) D.MAPS.hw_grickden_fight = HW.fightMap(HW.DEN, HW.CROP.hw_grickden, 36, [[15, 20], [16, 20], [15, 21], [16, 21], [17, 20], [17, 21]]);
  if (D.FIGHTS) D.FIGHTS.push({ id: 'hwgricks', story: true, level: 6, map: 'hw_grickden_fight', name: 'The Grick Den', sub: 'the highway, leg one: off the road', music: 'underroad',
    intro: HW.LINES.gricks, from: 'the first game\'s S.grickDen (three gricks; five with the king), sized for four at 6 (his 12-02): five', won: 'THE DARK IS ONLY DARK AGAIN.',
    foes: HW.GRICKS.foes.map(function (f, i) { return { id: 'gr' + i, kind: f[0], at: [f[1], f[2] - HW.CROP.hw_grickden], hidden: true }; }), wave: null });
})();
