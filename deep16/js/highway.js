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
    ]
  };
  HW.LEGEND = { '#': 'caveWall', '.': 'caveFloor', '=': 'dwarfFloor', 'P': 'caveFloor', 'r': 'caveFloor' }; // (the grid's own letters are laid back over them: HW.floor)
  // the seals: each on the open square at a notch's back, the wall on its upper-left edge (hwseal_p1's _y cells, the art desk's 108 paste 5: Rekknar's sign, pale whole)
  HW.SEALS = { hw_mouth: [[7, 49, 'whole'], [7, 41, 'whole'], [2, 24, 'whole'], [7, 8, 'whole']] };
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
  HW.ZONE = { hw_mouth: 'hw1' };
  HW.zones = function (key, w, h) { var z = HW.ZONE[key]; return z ? [{ zone: z, rect: key === HW.MOUTH ? [0, 0, w, 54] : [0, 0, w, h] }] : []; };

  // ---------------------------------------------------------------- the floor's own map (js/mines.js M.FLOORS `own`)
  HW.map = function (key) {
    return function (hour, flags) {
      var rows = HW.ROWS[key], h = rows.length, w = rows[0].length, trig = [];
      var sign = function (x, y, text, id) { return { id: id || 'hwsign' + x + '_' + y, rect: [x, y, 1, 1], on: 'use', script: 'hw:sign', text: text }; };
      for (var x = 0; x < w; x++) {
        if (rows[h - 1].charAt(x) !== '#') trig.push({ id: 'hwback' + x, rect: [x, h - 1, 1, 1], on: 'step', script: 'hw:back' });
        if (rows[0].charAt(x) !== '#') trig.push({ id: 'hwnorth' + x, rect: [x, 0, 1, 1], on: 'step', script: 'hw:north' });
      }
      (HW.SEALS[key] || []).forEach(function (s, i) { trig.push(sign(s[0], s[1], HW.LINES.seal, 'hwseal' + i)); });
      if (key === HW.MOUTH) {
        trig.push({ id: 'hwSquad', rect: HW.SQUAD.rect.slice(), on: 'step', script: 'hw:squad', cond: '!flag:' + HW.SQUAD.flag });
        trig.push({ id: 'hwPullOff', rect: [8, 34, 11, 1], on: 'step', script: 'hw:sign', text: HW.LINES.pullOff, once: true, cond: 'flag:' + HW.SQUAD.flag });
      }
      return { id: key, name: 'The Highway', rows: rows.slice(), legend: HW.LEGEND, music: 'dungeon', exits: {}, dark: true, lights: [], npcs: [], triggers: trig, chests: [], zones: HW.zones(key, w, h) };
    };
  };
  M.FLOORS[HW.MOUTH] = { src: HW.MOUTH, own: true, map: HW.map(HW.MOUTH), door: HW.MOUTH, place: 'The Highway', sub: 'the mouth and the sealed mile', save: false, clock: true, iso: true,
    rate: { squaresPerHour: 500, fightHours: 0.25 }, phase: function () { return 'dark'; }, phaseLine: function () { return ''; }, // (no day under the rock: the road's hours are its marches')
    gates: { gate: [HW.ENTRY[0], HW.ENTRY[1], HW.ENTRY[2]], north: [12, 1, [0, 1]] } };

  // the floor laid: the grid's own letters back over the first game's names (stalagmites 'P', rubble 'r'), the cave's art and the made road's (js/caveart.js), the words
  var floor0 = M.floor;
  M.floor = function (key, q, flags, hour) {
    var def = floor0.apply(this, arguments); if (!HW.isFloor(key)) return def;
    flags = flags || {};
    def.rows = HW.ROWS[key].slice();
    def.caveArt = true; // (the cave's floor and walls, the stalagmites and stalactites, and the king's road on every '=' in hwfloor_p1: js/caveart.js)
    def.hwSeals = (HW.SEALS[key] || []).slice();
    def.ft = 5; def.hud = 'The Highway';
    var first = !flags['seen:' + key]; flags['seen:' + key] = 1; def.firstVisit = first;
    def.hello = ['{y}THE HIGHWAY{/}, ' + M.FLOORS[key].sub + '.'].concat(first ? [HW.LINES.arrive] : [], [HW.LINES.hello, '{g}Click to walk, or the arrows. E: a word, a door. O: the formation. L: the floor map.{/}']);
    def.where = function () { return HW.where(key); };
    return def;
  };
  HW.where = function (key) {
    var t = D.roam && D.battle && D.battle.roam && D.battle.roam.token; if (!t) return M.FLOORS[key].sub;
    if (key === HW.MOUTH) return t.y >= 54 ? 'the gate\'s apron' : t.y >= 18 && t.y <= 35 ? 'the pull-off' : 'the sealed stretch';
    return M.FLOORS[key].sub;
  };

  // the seals in the wall: hwseal_p1's cells on their squares, drawn over the cave's wall module at that face (the anchor the square's rear vertex: the sheet's note)
  var SEAL = 'hwseal_p1', iso = D.iso;
  var sheetOf = function (k) { var sh = D.SHEETS && D.SHEETS[k], im = sh && D.images && D.images[sh.image]; return im && im.naturalWidth ? { sh: sh, im: im } : null; };
  HW.sealCell = function (s) { return s[2] === 'cut' ? 'seal_cut_y' + (1 + ((s[0] * 7 + s[1] * 3) % 4)) : 'seal_whole_y'; };
  if (iso && iso.load) {
    var load0 = iso.load;
    iso.load = function (def) {
      var m = load0.apply(this, arguments);
      if (!def || !def.hwSeals || !def.hwSeals.length || !m || !m.props) return m;
      var asked = false;
      def.hwSeals.forEach(function (sl) {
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
    if (s === 'hw:back') {
      var SK = D.solskaft;
      if (SK && M.FLOORS[SK.CART]) { yield* M.go(B, SK.CART, [HW.CART_BACK[0], SK.Y(HW.CART_BACK[1])], HW.CART_BACK[2], [HW.LINES.back]); return; }
      M.stepBack(B); return;
    }
    if (s === 'hw:north') { yield* HW.march(B, D.roam.def.key, 'north'); return; }
  };
  // THE MARCH: off a place's far end, the hours spent on the made road (js/mines.js M.pass) and the next place's near end. A place not built yet: the road's line, and back
  HW.NEXT = { hw_mouth: { north: null } }; // (the breach's floor next: { key, at: [x, y, face], hours })
  HW.march = function* (B, key, side) {
    var nx = (HW.NEXT[key] || {})[side];
    if (!nx || !M.FLOORS[nx.key]) { M.stepBack(B); D.sfx('popup'); B.card(D.roam.wrap([HW.LINES.north]), 300); yield 20; return; }
    yield* M.pass(B, nx.hours || HW.MARCH);
    yield* M.go(B, nx.key, [nx.at[0], nx.at[1]], nx.at[2], nx.lines || []);
  };

  // ---------------------------------------------------------------- the same squares as a grid map (the benches play the set fight on them: data/fights.js's shape)
  // The pull-off and the stretch either side of it, y 12-41 of the floor (HW.CROP), the party where the squad's trigger finds them and the squad where it comes from
  HW.CROP = { hw_mouth: 12 };
  HW.fightMap = function (key, y0, y1, entry) {
    var rows = HW.ROWS[key].slice(y0, y1 + 1);
    return { caveArt: true, rubble: true, name: 'The Highway', sub: M.FLOORS[key].sub, dark: true, step: 10, rows: rows, entry: entry.map(function (e) { return [e[0], e[1] - y0]; }), foes: [], wave: null };
  };
  if (D.MAPS) D.MAPS.hw_mouth_fight = HW.fightMap(HW.MOUTH, HW.CROP.hw_mouth, 41, [[11, 37], [12, 37], [13, 37], [14, 37], [10, 38], [15, 38]]);
  if (D.FIGHTS) D.FIGHTS.push({ id: 'hwsquad', story: true, level: 6, map: 'hw_mouth_fight', name: 'The Squad on the Road', sub: 'the highway, leg one: the mouth', music: 'boss',
    intro: HW.LINES.squad, from: 'the realm\'s canon (solskaft.md, THE STATION OF NINE): "a file of three on leg one meets a hobgoblin squad and its sergeant"; sized for four at 6 (his 12-02)',
    won: 'THE SQUAD IS BROKEN.', foes: HW.SQUAD.foes.map(function (f, i) { return { id: 'sq' + i, kind: f[0], at: [f[1], f[2] - HW.CROP.hw_mouth] }; }), wave: null });
})();
