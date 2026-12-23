/* DEEP16 -- THE HIGHWAY, LEG FOUR: past Third Lamp, Deepholm's own road, as far as the light at its end (2026-12-23, a builder seat on the road to Deepholm's door;
   cloud-notes/road-to-deepholm/PLAN.md 12, 13, 14, QUEUE item 3: floors, marches, the random fights, plain words; item 14: the four set fights, N4.FIGHTS below). Griz, 12-23: "build us all the way to the door of
   deepholm". The first game's own road (content/maps/highway_4.json) turned onto the grid by the plan's rule, x = 23 - row, y = 79 - column: its road rows 11 and 12 are x 12 and
   11 here, two squares wide as Third Lamp's north end has it; its south side is the WEST. Shoulders wider than the 8-bit's, for a fight.
     hw_deeproad    the carved road, two seals in the west wall, a few of the garrison's crates in a cut. N4.LINE is the drow's line across the road, laid once raidWon (item 14)
     hw_blackwater  the black water whole, and the causeway over it: deep both sides, nothing stands in it, the two squares of stones the one way across, and what stands up halfway
     hw_madecut     the paving changes under your feet; the troll hole off the west side; the cut and its walls; then N4.MEET, the made road where a man
                    comes the other way (item 12)
     hw_door        Deepholm's door (its own head, below)
   Two hours a march and three to the door: nine for the leg (the briefing seat). The king does not walk it (js/highway3n.js). No saves here. */
'use strict';
(function () {
  var D = window.D16, DS = window.DS, M = D.mines, HW = D.highway, R = D.roam, iso = D.iso;
  if (!HW || !M || !R || !HW.LAMP3) return;
  var N4 = HW.N4 = { DEEP: 'hw_deeproad', WATER: 'hw_blackwater', CUT: 'hw_madecut', MARCH: 2, W: 24,
    LINE: [8, 20, 8, 1],        // (hw_deeproad: the crates' line across the road and its shoulders, item 14)
    CRATES: [[16, 27], [17, 27], [17, 28]], ALCOVE: [16, 26, 3, 4],
    POOL: [15, 27],             // (hw_blackwater: the causeway's first and last rows over the water)
    RISE: [[8, 17], [14, 17]],  // (either side of the stones, four squares ahead of where the four are met: item 14's two. At their elbows, on row 21, they had both grips on before anybody moved -- at level 7, 27 of 30 won and half the hit points left; from here 30 and three quarters: item 19)
    MADE: 34,                   // (hw_madecut: the made road's last row south; carved road under it)
    HOLE: [3, 23, 7, 10], CLEFT: [9, 26, 2, 3], WALLS: [8, 12, 8, 7], MEET: [11, 2, 2, 8] };
  var L = HW.LINES4 = { // (the seat's drafts, RULED 09-24 the drafts stand: invented.json hw4-legfour-1223; deep.naga's black water and highway_4's own sign quoted)
    marchN: 'Two hours north of Third Lamp. The light behind you lasts for most of the first, and then there is only what you carry.',
    marchS: 'Two hours back down the road, south, and the lamp comes up out of the dark ahead of you like something kept for you.',
    arrive: 'Deepholm\'s road. The same carved stone, the same width as at the lamp, and no boot-marks on it at all but yours.',
    hello: 'The road runs on north. Nothing on it has been swept for a season.',
    crates: 'A cut in the wall for carts to pull into, and three crates in it with the garrison\'s cord still on them. Carried this far north, and put down.',
    marchN2: 'Two hours north. The draught has water in it now, and then a sound: not running, only very large, and moving a little.',
    marchS2: 'Two hours back, south, until you can\'t hear the water.',
    arrive2: 'The walls go away on both sides and the road does not. It runs out over black water on a causeway of dressed blocks, two of them wide.',
    hello2: 'The causeway is the one way over, north and south. The water is deep to the edge of the stones.',
    stones: 'The blocks are wet, and level, and there is no rail. Your light goes down into the water a hand\'s breadth and stops.',
    marchN3: 'Two hours north, on a road that has begun to climb, a little, for the first time since Sólskaft.',
    marchS3: 'Two hours back down, south, to the sound of the water.',
    arrive3: 'Something is different underfoot before you can say what. Then you see it, ahead, where the paving changes.',
    hello3: 'The road runs on north, laid now and not carved. In the west wall the rock stands open.',
    mid: 'Here the carved road ends and a made road begins: dressed stone, laid, not cut. The first since Sólskaft.',
    hole: 'A cavern off the west side of the road, and a smell in it like a butcher\'s yard in summer. Gnawed bones, some of them carters\'. Whatever lives here is out.',
    cut: 'The made road goes into a cut with sheer walls. Nobody has dressed them. They look less like something dug than like something that moved over to let the road by.'
  };
  function noise(x, y) { var s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); }
  function inR(r, x, y) { return x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3]; }
  // the road, 24 x 44: two squares of it, shoulders two to four wide by a seeded edge and one at the floor's ends; `side(x, y)` what else stands there ('' nothing said)
  function road(seed, side) {
    var rows = [];
    for (var y = 0; y < 44; y++) {
      var r = '', end = y < 2 || y > 41, w = end ? 1 : 2 + Math.floor(noise(seed, y >> 1) * 2.6), e = end ? 1 : 2 + Math.floor(noise(seed + 1, y >> 1) * 2.6);
      for (var x = 0; x < N4.W; x++) r += side(x, y) || (x === 11 || x === 12 ? '=' : x >= 11 - w && x <= 12 + e ? (Math.abs(x - 11.5) > 4 && noise(x + seed, y) > 0.8 ? 'P' : '.') : '#');
      rows.push(r);
    }
    return rows;
  }
  N4.SEALS = [[8, 12], [8, 36]];
  HW.ROWS[N4.DEEP] = road(41, function (x, y) {
    if (N4.CRATES.some(function (q) { return q[0] === x && q[1] === y; })) return 'k';
    if (inR(N4.ALCOVE, x, y) || (x > 12 && x < 16 && y >= 26 && y < 30)) return '.';
    if (y === N4.LINE[1] || y === N4.LINE[1] - 1 || y === N4.LINE[1] + 1) return x === 11 || x === 12 ? '' : inR([8, 0, 8, 44], x, y) ? '.' : '#'; // (the line's row and the one either side: open, and only that wide)
    for (var i = 0; i < 2; i++) { var d = Math.abs(y - N4.SEALS[i][1]); if (x < 11 && d === 0) return x >= 8 ? '.' : '#'; if (x < 11 && d <= 2) return x >= 10 ? '.' : '#'; }
    return '';
  });
  // the black water: highway_4's own pool (its columns 30-42), row for row
  N4.poolAt = function (x, y) { if (y < N4.POOL[0] || y > N4.POOL[1] || x === 11 || x === 12) return false; var src = DS.DATA.maps.highway_4.rows[23 - x]; return !!src && src.charAt(79 - (y - N4.POOL[0] + 37)) === 'w'; };
  HW.ROWS[N4.WATER] = road(57, function (x, y) { if (y < N4.POOL[0] || y > N4.POOL[1]) return ''; return x === 11 || x === 12 ? '=' : N4.poolAt(x, y) ? 'D' : '#'; });
  // the made road: the hole in the west side as highway_4 has it, the cut, and the last ten squares plain
  HW.ROWS[N4.CUT] = road(73, function (x, y) {
    if (inR(N4.WALLS, x, y)) return x === 11 || x === 12 ? '=' : '.';
    if (y >= N4.WALLS[1] - 1 && y <= N4.WALLS[1] + N4.WALLS[3] && (x < 9 || x > 14)) return '#';
    if (inR(N4.CLEFT, x, y)) return '.';
    if (x < 11 && y >= 21 && y <= 34) {
      if (x > 9) return '.'; var dx = (x - 6) / 3.6, dy = (y - 27.5) / 5.2, d = dx * dx + dy * dy; if (d > 1) return '#';
      return (x === 5 && y === 29) || (x === 7 && y === 25) ? 'r' : '.';
    }
    return '';
  });
  HW.LEGEND.D = 'deep';
  HW.SEALS[N4.DEEP] = N4.SEALS.map(function (q) { return [q[0], q[1], 'whole']; });
  HW.ROOMS[N4.DEEP] = N4.SEALS.map(function (q) { return [q[0], q[1], q[0] + 2, q[1], 'a seal\'s notch', 3]; });

  HW.ROADS.push(N4.DEEP, N4.WATER, N4.CUT);
  [N4.DEEP, N4.WATER, N4.CUT].forEach(function (k) { HW.ZONE[k] = 'hw4'; HW.FLOORX[k] = function (def) { def.rubble = true; def.noBurrow = '='; }; }); // (the road is worked stone: nothing comes up through it -- his 10-29, "dwarven road should be solid stone")
  HW.FLOORX[N4.DEEP] = function (def) { def.rubble = true; def.noBurrow = '='; def.hwDress = N4.DEEP; }; // (its crates from stock, as the lamps' are; the rock stays the cave's: no HW.DRESSED box)
  HW.FIT[N4.DEEP] = N4.CRATES.map(function (q, i) { return { id: 'crate' + i, k: 'skcart_p1', cells: [i === 1 ? 'crate_tall' : 'crate_low'], at: q }; }); // (leg four's own table; its drow wait for flag wordBelow, as hw3's do)
  HW.FLOORX[N4.CUT] = function (def) { def.rubble = true; def.noBurrow = '='; def.hwMade = N4.MADE; def.bones = [[5, 26], [7, 30], [4, 28]]; };
  HW.HELLOS[N4.DEEP] = L.hello; HW.ARRIVE[N4.DEEP] = L.arrive; HW.HELLOS[N4.WATER] = L.hello2; HW.ARRIVE[N4.WATER] = L.arrive2; HW.HELLOS[N4.CUT] = L.hello3; HW.ARRIVE[N4.CUT] = L.arrive3;
  var say = function (cx, id, rect, text) { cx.trig.push({ id: id, rect: rect, on: 'step', script: 'hw:sign', text: text, once: true }); };
  HW.MAPX[N4.DEEP] = function (cx) { say(cx, 'hw4Crates', [14, 26, 2, 4], L.crates); };
  HW.MAPX[N4.WATER] = function (cx) { say(cx, 'hw4StonesS', [11, N4.POOL[1], 2, 1], L.stones); say(cx, 'hw4StonesN', [11, N4.POOL[0], 2, 1], L.stones); };
  HW.MAPX[N4.CUT] = function (cx) { say(cx, 'hw4Mid', [7, N4.MADE, 10, 1], L.mid); say(cx, 'hw4Hole', [9, 26, 1, 3], L.hole); say(cx, 'hw4CutS', [8, 18, 8, 1], L.cut); say(cx, 'hw4CutN', [8, 12, 8, 1], L.cut); };
  HW.WHEREX[N4.DEEP] = function (t) { return t.x >= 16 ? 'the carts\' pull-in' : 'Deepholm\'s road, the carved stretch'; };
  HW.WHEREX[N4.WATER] = function (t) { return t.y >= N4.POOL[0] && t.y <= N4.POOL[1] ? 'the causeway over the black water' : t.y < N4.POOL[0] ? 'the north shore' : 'the south shore'; };
  HW.WHEREX[N4.CUT] = function (t) { return t.x <= 8 && t.y >= 21 && t.y <= 34 ? 'the cavern off the road' : t.y > N4.MADE ? 'the end of the carved road' : inR(N4.WALLS, t.x, t.y) ? 'the cut' : 'the made road'; };
  var floorOf = function (key, sub) { return { src: key, own: true, map: HW.map(key), door: key, place: 'The Highway', sub: sub, save: false, clock: true, iso: true,
    rate: { squaresPerHour: 500, fightHours: 0.25 }, phase: function () { return 'dark'; }, phaseLine: function () { return ''; }, gates: { south: [11, 42, [0, -1]], north: [11, 1, [0, 1]] } }; };
  M.FLOORS[N4.DEEP] = floorOf(N4.DEEP, 'the fourth leg, Deepholm\'s road');
  M.FLOORS[N4.WATER] = floorOf(N4.WATER, 'the fourth leg, the black water');
  M.FLOORS[N4.CUT] = floorOf(N4.CUT, 'the fourth leg, the made road');
  var UP = [11, 42, [0, -1]], DOWN = [11, 1, [0, 1]], to = function (key, at, line) { return { key: key, at: at, hours: N4.MARCH, lines: [line] }; };
  HW.NEXT[HW.LAMP3].north = to(N4.DEEP, UP, L.marchN);
  HW.NEXT[N4.DEEP] = { south: to(HW.LAMP3, DOWN, L.marchS), north: to(N4.WATER, UP, L.marchN2) };
  HW.NEXT[N4.WATER] = { south: to(N4.DEEP, DOWN, L.marchS2), north: to(N4.CUT, UP, L.marchN3) };
  HW.NEXT[N4.CUT] = { south: to(N4.WATER, DOWN, L.marchS3), north: null }; // (north: Deepholm's door, below)

  // THE MADE ROAD LOOKS LAID: the highway sheet's own paving (hwfloor_p1 block_y, its dressed blocks, the causeway's -- pave_y was tried and reads as dirt at the game's size) on every '=' from def.hwMade north
  if (iso && iso.load) {
    var load0 = iso.load;
    iso.load = function (def) {
      if (def && def.hwMade != null && def.groundArt) { var ga0 = def.groundArt; if (!ga0.hwMade) { def.groundArt = function (x, y) { var CAV = D.caveart; if (y <= def.hwMade && (def.rows[y] || '').charAt(x) === '=' && CAV && CAV.tile) { var t = CAV.tile('block_y' + (1 + D.hash('pv:' + x + ',' + y) % 4), 'hwfloor_p1'); if (t) return t; } return ga0.apply(this, arguments); }; def.groundArt.hwMade = true; } }
      return load0.apply(this, arguments);
    };
  }

  // ================================================================ LEG FOUR'S FOUR FIGHTS (PLAN 12 to 14, QUEUE item 14), each on its own floor
  // The first game's (first/js/deep.js S.fallback, S.naga, S.trolls, S.elemental, their words by R.say8), and what is this floor's. ALL OF THEM SLEEP TILL raidWon: the drow are the
  // ones the raid drove up the road, and a save made at the door before the raid walks home through quiet floors.
  //   fallback    the crates wall to wall across the road at N4.LINE, two ways through; the captain's line behind them. Sprung a move short of it, from either side
  //   naga        two water elementals, either side of the stones at N4.RISE, sprung halfway over (the id is the first game's; the elementals are his 10-14 swap: "two of it")
  //   trolls      optional: the smell and the shapes are told at the cleft, and only a step further in is the fight. A carter's purse in the bones after
  //   elementals  the cut's own walls: one, ahead on the west side (two till item 19)
  // Got away by a road's end, they keep to their ground and are fought again from the start (as js/pinned.js's spiders). SIZED: see N4.FIGHTS and dev/legfour-probe.py
  Object.assign(L, { // (the seat's drafts: invented.json hw4-fights-1223)
    lineKeep: 'Nobody comes after you. A line is only a line while somebody stands behind it, and they know it. Up the road you can hear the crates being put straight.',
    waterKeep: 'Off the stones the water does not follow. It lies down flat behind you, and waits, as water does.',
    trollKeep: 'They come as far as the paving and stop there, swaying, and then go back in to where the bones are.',
    cutKeep: 'The walls of the cut are walls again by the time you look back. They are not quite where they were.',
    holeIn: 'A cavern off the west side of the road, and a smell in it like a butcher\'s yard in summer. Big grey-green shapes, a lot of arms. They haven\'t looked round yet. The road goes on past, if you do.',
    trollsUp: 'They look round.',
    holeAfter: 'Ash, and the bones. Some of them were carters\', and somebody ought to go through what is left for a name.',
    purse: 'Under the bones, a carter\'s purse with the drawstring bitten through. {n} silver in it, and a tally-stick notched for four trips up this road and three back.',
    purseGone: 'Gnawed bones, and nothing left among them that would tell anybody who they were.'
  });
  N4.GAPS = [8, 12]; // (the line's two ways through: one short of the west wall, one on the paving)
  N4.LINED = 'hw_deeproad_line'; // (the floor's fittings with the line laid: HW.FIT read by def.hwDress)
  N4.wall = [8, 9, 10, 11, 12, 13, 14, 15].filter(function (x) { return N4.GAPS.indexOf(x) < 0; });
  HW.FIT[N4.LINED] = HW.FIT[N4.DEEP].concat(N4.wall.map(function (x, i) { return { id: 'line' + i, k: 'skcart_p1', cells: [i % 3 === 1 ? 'crate_low' : 'crate_tall'], at: [x, N4.LINE[1]], stand: 'the crates' }; }));
  N4.lined = function (f) { return !!(f && f.raidWon); };
  N4.FIGHTS = {
    fallback: { key: N4.DEEP, flag: 'fallbackDone', music: 'thirdlamp', rects: [[5, 27, 11, 1], [5, 12, 13, 1]], at: [12, 18], how: 'over the crates', minGap: 3, keep: L.lineKeep, done: 'deep.fallbackDone',
      line: function () { return R.say8('deep.fallback') + ' ' + R.say8('deep.fallbackIntro'); },
      foes: [['drow', 12, 17]].concat([[9, 19], [10, 19], [11, 19], [13, 19], [14, 19], [15, 19], [9, 17], [14, 17]].map(function (q) { return ['drowling', q[0], q[1]]; })) }, // (one captain, "a captain's voice", and eight: 5,500 by the DMG, a hair under HARD at 8)
    naga: { key: N4.WATER, flag: 'nagaDone', music: 'undertow', rects: [[11, 21, 2, 1]], at: N4.RISE[0], how: 'out of the water', minGap: 1, swims: true, keep: L.waterKeep, done: 'deep.nagaDone',
      line: function () { return [].concat(R.say8('deep.naga')).join(' '); }, foes: N4.RISE.map(function (q) { return ['waterelemental', q[0], q[1]]; }) },
    trolls: { key: N4.CUT, flag: 'trollsDone', music: 'underroad', rects: [[8, 21, 1, 14]], at: [4, 27], how: 'from the back of the hole', minGap: 2, keep: L.trollKeep, done: 'deep.trollsDone', line: function () { return L.trollsUp; }, foes: [['troll', 4, 25], ['troll', 4, 29]] },
    elementals: { key: N4.CUT, flag: 'elementalDone', music: 'underroad', rects: [[8, 15, 8, 1]], at: [8, 13], how: 'out of the walls', minGap: 2, keep: L.cutKeep, done: 'deep.elementalDone', line: function () { return R.say8('deep.elemental'); }, foes: [['earthelemental', 8, 12]] } // (one, as the first game's words have it, "the rock stands up on legs of rock"; two till 12-23, QUEUE item 19: it is the last fight of a bedless stretch, met with a seventh of the slots left)
  };
  N4.last = null; // (the last one laid: the benches read it)
  N4.fight = function* (B, id) {
    var F = N4.FIGHTS[id], R0 = B.roam, f = R0.flags, t = R0.token, Gu = D.gulch; if (!F || f[F.flag] || (!f.raidWon && !F.any)) return; // (F.any: a fight that waits for no raid, js/seam.js)
    R0.path = null; t.anim = 'idle'; t.animT = B.t; D.sfx('encounter');
    var set = N4.last = { id: id, list: F.foes.map(function (q) { return q[0]; }), at: F.at.slice(), how: F.how, flag: F.flag, trig: F.rects.map(function (r, i) { return 'hw4F_' + id + i; }), music: F.music || 'boss', swims: F.swims, line: F.line(),
      place: function (B2, placed) { if (Gu && Gu.placeOn) Gu.placeOn(B2, placed, F.foes, F.minGap); set.placed = placed.map(function (u) { return u.kind + '@' + u.x + ',' + u.y; }); } };
    yield* M.inPlace(B, 'hw4' + id, set);
    if (R0.mode === 'over' || D.top() !== B) return; // (lost: the floor's own end)
    if (f[F.flag]) { B.card(R.wrap([].concat(R.say8(F.done))), 360); yield 30; if (F.after) yield* F.after(B); return; }
    if (!set.placed) return; // (nobody could be seated: nothing happened)
    // (got away: set down at the road's end they left by, the floor laid quiet again)
    if (R0.hour == null) R0.hour = M.hourNow(R.q, B); R.dropGroups(B); var south = R0.token.y >= F.rects[0][1];
    yield* M.go(B, F.key, south ? F.south || [11, 42] : F.north || [11, 1], south ? [0, -1] : [0, 1], [F.keep], null, { quiet: true });
  };
  HW.SCRIPTS2['hw2:legfour'] = function* (B, trig) { yield* N4.fight(B, trig.fight); };
  HW.SCRIPTS2['hw2:trollBones'] = function* (B) {
    var f = B.roam.flags, C = D.counter; D.sfx('popup'); if (f.trollPurse) { B.card(R.wrap([L.purseGone]), 300); yield 20; return; }
    f.trollPurse = 1; if (C && C.state) C.state(B).silver(N4.PURSE); D.sfx('coin'); B.card(R.wrap([L.purse.replace('{n}', N4.PURSE)]), 360); yield 20;
  };
  N4.PURSE = 160; HW.USE_NAMES.hw4Bones = 'the bones';
  Object.keys(N4.FIGHTS).forEach(function (id) {
    var F = N4.FIGHTS[id], map0 = HW.MAPX[F.key];
    HW.MAPX[F.key] = function (cx) {
      map0.apply(this, arguments); if (!cx.flags.raidWon) return;
      F.rects.forEach(function (r, i) { cx.trig.push({ id: 'hw4F_' + id + i, rect: r.slice(), on: 'step', script: 'hw2:legfour', fight: id, cond: '!flag:' + F.flag }); });
      if (id !== 'trolls') return;
      for (var j = cx.trig.length - 1; j >= 0; j--) if (cx.trig[j].id === 'hw4Hole') cx.trig.splice(j, 1); // (somebody is home now)
      if (cx.flags.trollsDone) say(cx, 'hw4HoleAfter', [9, 26, 1, 3], L.holeAfter); else say(cx, 'hw4HoleIn', [9, 26, 1, 3], L.holeIn);
      cx.trig.push({ id: 'hw4Bones', rect: [5, 26, 1, 1], on: 'use', script: 'hw2:trollBones', cond: 'flag:trollsDone' });
    };
  });
  var deepX = HW.FLOORX[N4.DEEP]; HW.FLOORX[N4.DEEP] = function (def, flags) { deepX.apply(this, arguments); if (N4.lined(flags)) def.hwDress = N4.LINED; };

  // ================================================================ DEEPHOLM'S DOOR (PLAN 15, QUEUE item 4): the end of the road, bare
  // The first game's threshold (content/maps/threshold.json) turned onto the road: the made road into a small paved court, the bench, the weigh-station, the tariff board, the toll
  // grille and Dagny Scalebeam, and across the north wall the door. The art desk's own pieces, drawn 12-02 and laid nowhere till now (deepholmdoor_p1): its wall pieces run along x,
  // so they all stand on the north wall, the one the eye sees. Dagny stands in the court beside her grille (the sheet shows nothing through the bars). It does not open here: the
  // consult is item 20's, roadHeld and highwaySecured item 15's. It saves; no bed, no random fights
  var DS4 = N4.DOORAT = { sheet: 'deepholmdoor_p1', court: [5, 4, 18, 13], door: [10, 4], grille: [14, 4], board: [8, 4], weigh: [15, 12], bench: [5, 8], dagny: [15, 5] };
  HW.DOOR = 'hw_door';
  Object.assign(L, { // (the seat's drafts: invented.json hw4-door-1223; the first game's own by their keys)
    marchN4: 'Three hours north on dressed stone. The light at the end of it grows until it has a floor and a lintel, and then it is a line of gold under something shut.',
    marchS4: 'Three hours back down the made road, south, with the gold line going small behind you.',
    arrive4: 'The paving opens into a court swept so clean that you look back at your own boot-marks. It is warm here. It has not been warm since Sólskaft.',
    lookDoor: 'Deepholm\'s door. Three dwarves tall and wider than the road, timber banded in iron, set in dressed stone with not a rune on it. Along the foot of it, all the way across, a line of gold light.',
    tryDoor: 'The door is timber as thick as you are deep, and iron over that, and when you put a hand to it you feel it hum: wheels, water, a great many feet. A city, going about its evening.',
    notTonight: '"Deepholm. Not tonight."',
    weigh: 'The weigh-station. The weights are honest. Nobody here would know how to make them otherwise.',
    bench: 'A stone bench, worn in the middle by four days\' worth of the tired.'
  });
  HW.ROWS[HW.DOOR] = road(91, function (x, y0) {
    var y = y0 - 8, c = DS4.court; if (y < 0) return '#'; if (y > 16) return '';
    if (y >= c[1] && y <= c[3] && x >= c[0] && x <= c[2]) return '=';
    if (y > c[3] && x === 11 || y > c[3] && x === 12) return '=';
    return y > c[3] && x >= 9 && x <= 14 ? '.' : '#';
  }).slice(8);
  HW.STATIONS[HW.DOOR] = 1; HW.DRESSED[HW.DOOR] = [4, 3, 19, 14]; HW.ROOMS[HW.DOOR] = [DS4.court.concat(['the court'])]; HW.FACES[HW.DOOR] = {};
  HW.DRESS_MORE[HW.DOOR] = [DS4.sheet];
  HW.FIT[HW.DOOR] = [
    { id: 'door', k: DS4.sheet, cells: ['door_closed'], at: DS4.door, foot: [3, 1], wall: true, stand: 'the door' },
    { id: 'grilleL', k: DS4.sheet, cells: ['toll_grille_left'], at: DS4.grille, wall: true, stand: 'the toll grille' }, { id: 'grilleR', k: DS4.sheet, cells: ['toll_grille_right'], at: [DS4.grille[0] + 1, DS4.grille[1]], wall: true, stand: 'the toll grille' },
    { id: 'board', k: DS4.sheet, cells: ['tariff_board'], at: DS4.board, wall: true, stand: 'the tariff board' },
    { id: 'weigh', k: DS4.sheet, cells: ['weigh_station_x'], at: DS4.weigh, foot: [2, 1], stand: 'the weigh-station' }, { id: 'bench', k: DS4.sheet, cells: ['bench_y'], at: DS4.bench, foot: [1, 2], stand: 'a stone bench' }
  ];
  HW.FOLK4 = [{ id: 'dagny', at: DS4.dagny, dir: 'left', kind: 'trooper', sheet: 'dagny_p1', job: 'Dagny Scalebeam, at the grille' }];
  HW.folk4Of = function (id) { return HW.FOLK4.filter(function (p) { return p.id === id; })[0] || null; };
  HW.WHO.dagny = { name: 'Dagny Scalebeam', sheet: 'pt_dagny', side: 'right' };
  HW.FLOORX[HW.DOOR] = function (def) { def.hud = 'Deepholm\'s Door'; def.hwDress = HW.DOOR; def.hwMade = 99; (def.people || []).forEach(function (p) { var f = HW.folk4Of(p.id); if (f) p.kind = f.kind; }); };
  HW.MAPX[HW.DOOR] = function (cx) {
    var t = cx.trig, use = function (id, rect, text) { t.push({ id: id, rect: rect, on: 'use', script: 'hw:sign', text: text }); };
    t.push({ id: 'hw4Door', rect: DS4.door.concat([3, 1]), on: 'use', script: 'hw2:deepDoor' }, { id: 'hw4Grille', rect: DS4.grille.concat([2, 1]), on: 'use', script: 'hw2:dagny' });
    use('hw4Board', DS4.board.concat([1, 1]), [].concat(R.say8('deep.tariffRead')).join(' ')); use('hw4Weigh', DS4.weigh.concat([2, 1]), L.weigh); use('hw4Bench', DS4.bench.concat([1, 2]), L.bench);
    if (!cx.flags.deepDoorSeen) t.push({ id: 'hw4DoorSee', rect: [5, 12, 14, 1], on: 'step', script: 'hw2:doorSee' });
    cx.lights.push({ id: 'doorglow', kind: 'map', x: DS4.door[0] + 1, y: DS4.door[1], bright: 10, dim: 15, color: 'fire' }, { id: 'grillelamp', kind: 'map', x: DS4.grille[0], y: DS4.grille[1], bright: 15, dim: 15, color: 'fire' });
    cx.npcs = HW.FOLK4.map(function (p) { return { id: p.id, x: p.at[0], y: p.at[1], look: p.id, dir: p.dir }; });
  };
  Object.assign(HW.USE_NAMES, { hw4Door: 'Deepholm\'s door', hw4Grille: 'the toll grille', hw4Board: 'the tariff board', hw4Weigh: 'the weigh-station', hw4Bench: 'the bench' });
  HW.WHEREX[HW.DOOR] = function (t) { return t.y <= DS4.court[3] ? 'the court before the door' : 'the end of the made road'; };
  HW.HELLOS[HW.DOOR] = ''; HW.ARRIVE[HW.DOOR] = L.arrive4; HW.ROADS.push(HW.DOOR);
  M.FLOORS[HW.DOOR] = { src: HW.DOOR, own: true, map: HW.map(HW.DOOR), door: HW.DOOR, place: 'Deepholm\'s Door', sub: 'the end of the road', save: true, clock: true, iso: true,
    rate: { squaresPerHour: 500, fightHours: 0.25 }, phase: function () { return 'dark'; }, phaseLine: function () { return ''; }, gates: { south: [11, 34, [0, -1]], bay: [11, 10, [0, -1]] } };
  var W4 = D.world;
  if (W4 && W4.DOORS) { W4.DOORS[HW.DOOR] = { roam: HW.DOOR, gates: { bay: [0, 1] } }; if (W4.APPROACH) W4.APPROACH[HW.DOOR] = { mi: 4, z: Infinity }; } // (a door with no site of its own, as the lamps')
  HW.NEXT[N4.CUT].north = { key: HW.DOOR, at: [11, 34, [0, -1]], hours: 3, lines: [L.marchN4] };
  HW.NEXT[HW.DOOR] = { south: { key: N4.CUT, at: DOWN, hours: 3, lines: [L.marchS4] }, north: null };
  // her three lines in turn (the first game's dagnyIdx), and the door in her mouth
  HW.dagnySays = function* (B) {
    var f = B.roam.flags, i = f.dagnyIdx || 0; f.dagnyIdx = i + 1;
    yield* HW.scene(B, { name: 'Dagny Scalebeam', what: 'at the grille' }, function* (sc) { yield sc.by(HW.WHO.dagny, [].concat(R.say8('deep.dagny' + (1 + i % 3))), ['attentive', 'counting', 'remembering'][i % 3]); });
  };
  HW.SCRIPTS2['hw2:dagny'] = function* (B) { yield* HW.dagnySays(B); };
  // (the first E on it is a look, the thing they walked four days to; every E after is a hand on it)
  HW.SCRIPTS2['hw2:deepDoor'] = function* (B) { D.sfx('popup'); var f = B.roam.flags; if (!f.deepDoorLooked) { f.deepDoorLooked = 1; B.card(R.wrap([L.lookDoor]), 420); yield 20; return; } yield* HW.scene(B, { name: 'Deepholm\'s door', what: 'shut' }, function* (sc) { yield sc.narr([L.tryDoor]); yield sc.by(HW.WHO.dagny, [L.notTonight], 'firm'); }); };
  HW.SCRIPTS2['hw2:doorSee'] = function* (B) { var f = B.roam.flags; if (f.deepDoorSeen) return; f.deepDoorSeen = 1; D.sfx('popup'); yield* HW.scene(B, { name: 'Deepholm\'s door', what: 'the end of the road', look: [DS4.door[0] + 3, DS4.door[1] + 4] }, function* (sc) { yield sc.narr([].concat(R.say8('deep.doorSee'))); }); };
  var T = D.town, people4 = T.people, fire4 = T.fire;
  T.people = function (B) {
    people4.apply(this, arguments); if (!R.def || R.def.key !== HW.DOOR) return;
    B.units.forEach(function (u) { var f = typeof u.npc === 'string' && HW.folk4Of(u.npc); if (f) { u.sheet = f.sheet; u.name = f.job; if (D.spr && D.spr.prefetch) D.spr.prefetch([f.sheet]); } });
  };
  T.fire = function* (B, trig) {
    if (!(R.def && R.def.key === HW.DOOR && trig.town === 'talk' && trig.npc === 'dagny')) { yield* fire4.apply(this, arguments); return; }
    var u = B.units.filter(function (x) { return x.npc === 'dagny'; })[0], t = B.roam.token; if (u && !u.holdFacing) u.facing = D.spr.facingFor(t.x - u.x, t.y - u.y); yield* HW.dagnySays(B);
  };
})();
