/* DEEP16 -- THE HIGHWAY, LEG FOUR: past Third Lamp, Deepholm's own road, as far as the light at its end (2026-12-23, a builder seat on the road to Deepholm's door;
   cloud-notes/road-to-deepholm/PLAN.md 12, 13, 14, QUEUE item 3: bare -- floors, marches, the random fights, plain words). Griz, 12-23: "build us all the way to the door of
   deepholm". The first game's own road (content/maps/highway_4.json) turned onto the grid by the plan's rule, x = 23 - row, y = 79 - column: its road rows 11 and 12 are x 12 and
   11 here, two squares wide as Third Lamp's north end has it; its south side is the WEST. Shoulders wider than the 8-bit's, for a fight.
     hw_deeproad    the carved road, two seals in the west wall, a few of the garrison's crates in a cut. N4.LINE is the drow's line across the road (item 14): kept clear, not laid
     hw_blackwater  the black water whole, and the causeway over it: deep both sides, nothing stands in it, the two squares of stones the one way across (item 14: what stands up)
     hw_madecut     the paving changes under your feet; the troll hole off the west side, nobody home (item 14); the cut (item 14); then N4.MEET, the made road where a man
                    comes the other way (item 12)
   Two hours a march and three to the door: nine for the leg (the briefing seat). The king does not walk it (js/highway3n.js). No saves here. */
'use strict';
(function () {
  var D = window.D16, DS = window.DS, M = D.mines, HW = D.highway, R = D.roam, iso = D.iso;
  if (!HW || !M || !R || !HW.LAMP3) return;
  var N4 = HW.N4 = { DEEP: 'hw_deeproad', WATER: 'hw_blackwater', CUT: 'hw_madecut', MARCH: 2, W: 24,
    LINE: [8, 20, 8, 1],        // (hw_deeproad: the crates' line across the road and its shoulders, item 14)
    CRATES: [[16, 27], [17, 27], [17, 28]], ALCOVE: [16, 26, 3, 4],
    POOL: [15, 27],             // (hw_blackwater: the causeway's first and last rows over the water)
    RISE: [[8, 21], [14, 21]],  // (either side of the stones, halfway: item 14's two)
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
    cut: 'The made road goes into a cut with sheer walls. Nobody has dressed them. They look less like something dug than like something that moved over to let the road by.',
    north: 'The made road runs on, dressed stone all the way, and at the far end of it there is a light that is not a lamp. That is the last march, and not this one.'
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
  [N4.DEEP, N4.WATER, N4.CUT].forEach(function (k) { HW.ZONE[k] = 'hw4'; HW.FLOORX[k] = function (def) { def.rubble = true; }; });
  HW.FLOORX[N4.DEEP] = function (def) { def.rubble = true; def.hwDress = N4.DEEP; }; // (its crates from stock, as the lamps' are; the rock stays the cave's: no HW.DRESSED box)
  HW.FIT[N4.DEEP] = N4.CRATES.map(function (q, i) { return { id: 'crate' + i, k: 'skcart_p1', cells: [i === 1 ? 'crate_tall' : 'crate_low'], at: q }; }); // (leg four's own table; its drow wait for flag wordBelow, as hw3's do)
  HW.FLOORX[N4.CUT] = function (def) { def.rubble = true; def.hwMade = N4.MADE; def.bones = [[5, 26], [7, 30], [4, 28]]; };
  HW.HELLOS[N4.DEEP] = L.hello; HW.ARRIVE[N4.DEEP] = L.arrive; HW.HELLOS[N4.WATER] = L.hello2; HW.ARRIVE[N4.WATER] = L.arrive2; HW.HELLOS[N4.CUT] = L.hello3; HW.ARRIVE[N4.CUT] = L.arrive3; HW.NORTH[N4.CUT] = L.north;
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
  HW.NEXT[N4.CUT] = { south: to(N4.WATER, DOWN, L.marchS3), north: null }; // (Deepholm's door: QUEUE item 4)

  // THE MADE ROAD LOOKS LAID: the highway sheet's own paving (hwfloor_p1 block_y, its dressed blocks, the causeway's -- pave_y was tried and reads as dirt at the game's size) on every '=' from def.hwMade north
  if (iso && iso.load) {
    var load0 = iso.load;
    iso.load = function (def) {
      if (def && def.hwMade != null && def.groundArt) { var ga0 = def.groundArt; if (!ga0.hwMade) { def.groundArt = function (x, y) { var CAV = D.caveart; if (y <= def.hwMade && (def.rows[y] || '').charAt(x) === '=' && CAV && CAV.tile) { var t = CAV.tile('block_y' + (1 + D.hash('pv:' + x + ',' + y) % 4), 'hwfloor_p1'); if (t) return t; } return ga0.apply(this, arguments); }; def.groundArt.hwMade = true; } }
      return load0.apply(this, arguments);
    };
  }
})();
