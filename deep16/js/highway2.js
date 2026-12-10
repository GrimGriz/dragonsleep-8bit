/* DEEP16 -- THE HIGHWAY, LEG TWO: from First Lamp to Second Lamp, on the grid (2026-12-10, the road seat road2-1210, started by the lanes desk of 12-10 on his word to
   it, on "leg two of the road (Second Lamp on)": "2 - can start"). Leg one is js/highway.js (road-1209, lampbay-1210); this file adds leg two's floors to its tables
   (HW.ROWS, HW.SEALS, HW.NEXT, HW.MAPX / FLOORX / WHEREX) and is laid by its code. The story build lane (..\handoff-2026-10-14-the-story-build.md) holds what he ruled:
   D, "Leg two with the king -- as built. The roper, the bulette, pyroRoad1-3, the measure"; E, the north cut PAST Second Lamp (so it is not on this leg); H, the circles'
   charges; I, the lamp nights. His words that shape this file:
     "pyro arrives to measure them from 1 to 2" (10-14) -- the king walks leg two with the four, and holds back (js/pyro.js, his 09-30b: "The Pyro scripting is intended
       to be for every fight he guests with the party ... the party either loses half XP and continues, or it goes so bad they have to reload");
     "2 the road is a roam and should random like gulch and the wet" (12-09) -- each road floor a zone of the road's table (leg two: content/encounters.json hw2), in place;
     "kind feels like only the last row should be an exit square" (12-09) -- a fight leaves by the road's ends (js/highway.js HW.endRows: every HW floor);
     "1 keep" (12-09) -- a set fight HARD by the DMG stays HARD.
   THE PLACES OF LEG TWO (the seat's plan, each a lean for his overrule; the realm: TarlynsPit/wiki/solskaft.md, "Leg two -- First to Second Lamp"): the causeway across
   the great cavern (hw_causeway: leg one's hw_cavern is that cavern's south lip, this its crossing); the fresh breach (hw_delve); Second Lamp (hw_lamp2). THE CLOCK: out
   of First Lamp at 07:00, three marches of three hours and two set fights -- Second Lamp about 17:00. Staged at level 6, as leg one's doors are. */
'use strict';
(function () {
  var D = window.D16, DS = window.DS, M = D.mines, T = D.town, HW = D.highway;
  if (!HW || !M || !T) return;
  HW.CAUSEWAY = 'hw_causeway'; HW.DELVE = 'hw_delve'; HW.LAMP2 = 'hw_lamp2';
  HW.MARCH2 = 3; // (leg two: three marches of about three hours -- the seat's lean, as leg one's four of two were the desk's)
  var L2 = HW.LINES2 = {}; // (the seat's drafts, RULED 09-24 the drafts stand: invented.json hw2-*)
  Object.assign(HW.ROWS, {
    // THE CAUSEWAY (46 x 50): the made road x 20-23 on a causeway 20 ft over the cavern's floor (HW.HEIGHTS: 4 over 2), straight north; the floor below either side
    // (x 11-19 west, x 24-39 east, stalagmites and rubble), a ramp down each side of the causeway (24,14-15 east; 19,34-35 west); the rim-path at the causeway's height
    // along the north wall (y 6-7), the east wall (x 40-42) and the south wall (y 42-43), the long way round, a ramp off it at 39,29-30; the chasm along the west
    // (x 3-11, 40 ft below the floor: HW.HEIGHTS 0 -- no square of it is stood on, HW.chasm). Painted by rule and seeded (the seat's generator; his paint later)
    hw_causeway: [
    '###################.====.#####################', '###################.====..####################', '###################.====.#####################', '###################.====.#####################',
    '##################..====...###################', '##################..====..####################', '##################..====..................####', '##################..====...................###',
    '####........r.rP..r.====...............r...###', '###.................====..............r....###', '####................====...................###', '###.........r.P.....====...................###',
    '###.................====...r...............###', '###................P====...................###', '###............P....====...............P...###', '###.................====......P............###',
    '###................r====...r..........P....###', '####................====........r..........###', '###..........r.P.P..====...................###', '###...............P.====...................###',
    '###.................====...................###', '###.................====...................###', '###.................====........r...P..P...###', '###.................====.P......P..........###',
    '####............P...====...................###', '###.................====.....P..r....r.....###', '###.................====...................###', '###.................====....r.....r.r......###',
    '###.................====..r................###', '###.................====....P..............###', '###.................====P...........P......###', '####...........r....====....P..............###',
    '###.................====...............P...###', '###...........r.....====..Pr...............###', '###.................====........P....P.....###', '###.................====....r.......r......###',
    '###........P........====...................###', '###.................====.........P.........###', '####................====...P.r...P.........###', '###.................====.........P.........###',
    '###.............rPr.====..........r........###', '####................====.....r.............###', '##################..====...................###', '##################..====..................####',
    '##################..====..####################', '##################..====..####################', '###################.====..####################', '###################.====.#####################',
    '###################.====.#####################', '###################.====..####################'
    ]
  });
  Object.assign(HW.HEIGHTS, {
    hw_causeway: [
    '4444444444444444444444444444444444444444444444', '4444444444444444444444444444444444444444444444', '4444444444444444444444444444444444444444444444', '4444444444444444444444444444444444444444444444',
    '4444444444444444444444444444444444444444444444', '4444444444444444444444444444444444444444444444', '4444444444444444444444444444444444444444444444', '4444444444444444444444444444444444444444444444',
    '4444000000002222222244442222222222222222444444', '4440000000002222222244442222222222222222444444', '4444000000002222222244442222222222222222444444', '4440000000002222222244442222222222222222444444',
    '4440000000022222222244442222222222222222444444', '4440000000022222222244442222222222222222444444', '4440000000002222222244443222222222222222444444', '4440000000022222222244443222222222222222444444',
    '4440000000002222222244442222222222222222444444', '4444000000002222222244442222222222222222444444', '4440000000002222222244442222222222222222444444', '4440000000002222222244442222222222222222444444',
    '4440000000022222222244442222222222222222444444', '4440000000022222222244442222222222222222444444', '4440000000022222222244442222222222222222444444', '4440000000002222222244442222222222222222444444',
    '4444000000002222222244442222222222222222444444', '4440000000002222222244442222222222222222444444', '4440000000002222222244442222222222222222444444', '4440000000002222222244442222222222222222444444',
    '4440000000022222222244442222222222222222444444', '4440000000022222222244442222222222222223444444', '4440000000022222222244442222222222222223444444', '4444000000022222222244442222222222222222444444',
    '4440000000000222222244442222222222222222444444', '4440000000002222222244442222222222222222444444', '4440000000002222222344442222222222222222444444', '4440000000002222222344442222222222222222444444',
    '4440000000022222222244442222222222222222444444', '4440000000022222222244442222222222222222444444', '4444000000022222222244442222222222222222444444', '4440000000022222222244442222222222222222444444',
    '4440000000002222222244442222222222222222444444', '4444000000000222222244442222222222222222444444', '4444444444444444444444444444444444444444444444', '4444444444444444444444444444444444444444444444',
    '4444444444444444444444444444444444444444444444', '4444444444444444444444444444444444444444444444', '4444444444444444444444444444444444444444444444', '4444444444444444444444444444444444444444444444',
    '4444444444444444444444444444444444444444444444', '4444444444444444444444444444444444444444444444'
    ]
  });
  // leg two's four seals (the realm: "leg two the great cavern that could not be sealed, four seals"): none in the cavern
  HW.ZONE.hw_causeway = 'hw2';

  // ---------------------------------------------------------------- THE KING ON THE ROAD: his measure, in every fight he walks into (RULED 09-30b, above)
  // js/pyro.js holds back only where it is told to (inside the 8-bit game, or a fight that says `measure`): on the grid's own floors he fought at full. On the road's
  // floors, with the king in the party token, a fight -- set or random -- says so (B.o.measure) and his measure starts fresh (B.pyro): one swing of the plain mace a turn;
  // at half his HP or one of the four down he draws the Mace of Disruption and says his piece (js/pyro.js watch, at the top of his own turn), and THAT FIGHT'S XP IS
  // HALVED (content/text.json pyro.m2Xp, "This fight's XP will be halved" -- on the grid nothing took it till now: R.fallen's bank, below); his fall ends it (B.over
  // 'pyro'), the reload. A hero out of the fight takes the party and the king with them, as every floor's fight does (js/roam.js R.fight: 'escaped') -- his third
  // phase, "RUN, THEN.", is not reached on a floor: asked. What the leg's measure came to is kept for Second Lamp's night: flags.measureFights, flags.measureDrawn
  L2.kingFalls = 'The king of Sólskaft is down on his own road, and the road goes no further with him on it. Walk it again from your last save.';
  HW.kingWalks = function (B) { return !!(B && B.roam && M.hasGuest(B, 'pyro')); };
  var R = D.roam, engage2 = R.engage, fallen2 = R.fallen, after2 = R.after;
  R.engage = function* (B, grp, lurk, why) {
    var on = R.def && HW.isFloor(R.def.key) && HW.kingWalks(B), o0 = B.o, m0;
    if (on) { B.o = B.o || {}; m0 = B.o.measure; B.o.measure = true; B.pyro = null; HW.measuring = true; }
    try { yield* engage2.apply(this, arguments); }
    finally { if (on) { HW.measuring = false; if (m0 === undefined) delete B.o.measure; else B.o.measure = m0; if (!o0) B.o = o0; } }
  };
  R.fallen = function (B, foes, zone) {
    var R0 = B.roam, P = B.pyro, on = HW.measuring && P && P.held, b0 = R0.xpBank || 0, out = fallen2.apply(this, arguments);
    if (on) {
      var f = R0.flags, got = (R0.xpBank || 0) - b0, cut = P.phase >= 2 ? Math.floor(got / 2) : 0;
      f.measureFights = (f.measureFights || 0) + 1; if (P.phase >= 2) f.measureDrawn = (f.measureDrawn || 0) + 1;
      R0.xpBank -= cut; HW.measureLast = { phase: P.phase, why: P.why, xp: got, cut: cut, down: !!P.down };
      if (cut > 0) B.card(['{r}The king had the second mace out. This fight\'s XP is halved: ' + (got - cut) + ' of ' + got + '.{/}'], 300);
    }
    return out;
  };
  R.after = function* (B, o, grp, foes) {
    if (o === 'pyro' && R.def && HW.isFloor(R.def.key)) { B.card(['{r}THE KING FALLS.{/}', L2.kingFalls], 420); D.sfx('ko'); yield 60; o = 'lost'; }
    yield* after2.call(this, B, o, grp, foes);
  };
  // his three lines of leg two (the first game's S.pyroRoad, content/text.json deep.pyroRoad1-3: the burial law, the mint, what the road was for), one an arrival,
  // on the open screen as every road dialog is (js/highway.js HW.scene); said once, and only with the king walking
  HW.WHO.pyro2 = HW.WHO.pyro;
  HW.pyroRoad = function* (B, n, mood) {
    var f = B.roam.flags, k = 'pyroRoad' + n; if (f[k] || !HW.kingWalks(B)) return false;
    f[k] = 1;
    yield* HW.scene(B, { name: 'Pyro', what: 'on the made road' }, function* (sc) { yield sc.by(HW.WHO.pyro, [].concat(R.say8('deep.pyroRoad' + n)), mood || 'attentive'); });
    return true;
  };
  // a skill rolled for the party, silently, its best (js/highway.js HW.rugRoll's way)
  HW.bestRoll = function (B, skill, abil) {
    var best = null; (B.roam.members || []).forEach(function (m) { var h = m.src; if (!h || h.guest || h.dead || h.ko) return; var v = DS.R.skill(h, skill, abil), r = 1 + D.rint(20); if (!best || r + v > best.t) best = { who: m.name, r: r, v: v, t: r + v }; });
    return best;
  };
  HW.hasLamp = function (B) { var H = D.house, hc = H && H.cur; return !!B.roam.flags.lampGiven || (B.inv || []).concat((hc && hc.inv) || []).some(function (x) { return x.id === 'ledgerlamp' && x.n > 0; }); };

  // ---------------------------------------------------------------- THE CAUSEWAY: the great cavern crossed, and the thing over the road (the first game's S.roper)
  // The realm: "the great cavern, unsealable; a causeway runs straight across it, a rim-path winds round; a chasm the road does not cross; the cavern's roof hangs
  // stalactites over the causeway". The first game: a roper and two darkmantles, "more with the king" (four darkmantles and two gricks); the Ledger-Lamp and a Wisdom
  // (Perception) check, DC 12, show it for what it is; seen, FIGHT IT or go back for the rim-path; not seen, it takes the party by surprise.
  // SIZED (the keystone of 09-27, "DMG, not feel"; the lane's D, "a fight with Pyro is built for seven"; the seat's lean, asked: the king counts as a fifth at the
  // party's level while he holds back): with the king, a roper, two darkmantles and two gricks -- 2,900 XP x 2 = 5,800 adjusted, HARD for five at 6 (4,500 to 7,000);
  // without him (the party came on alone: pyroUnhappy's road), the first game's roper and two darkmantles -- 2,000 x 2 = 4,000, HARD for four at 6 (3,600 to 5,600).
  HW.ROPER = {
    rect: [12, 15, 28, 19],   // (the causeway and the floor either side of it within the tendrils' fifty feet and a little: x 12-39, y 15-33 -- the rim-path, x 40 on, is outside it)
    at: [21, 24], flag: 'roperDead', dc: 12, minGap: 4,
    foes: [['roper', 21, 24], ['darkmantle', 22, 20], ['darkmantle', 20, 29]],
    king: [['grick', 26, 15], ['grick', 17, 33]]   // (with the king: at the feet of the causeway's two ramps, in the stone)
  };
  HW.roperFoes = function (B) { return HW.ROPER.foes.concat(HW.kingWalks(B) ? HW.ROPER.king : []); };
  L2.causewayAsk = 'The rim-path winds the long way round, east along the cavern\'s wall. Or you can pass under it.';
  L2.rim = 'The rim-path: a ledge at the causeway\'s height, cut along the cavern wall the long way round, wide enough for a cart and no wider. The dark below it is the cavern floor.';
  L2.chasm = 'West of the causeway the cavern floor ends at a lip, and past the lip there is no floor: a chasm your light goes down into and does not come back from. The road does not cross it. Nothing does.';
  L2.ramp = 'A ramp of fallen stone off the causeway\'s side, down to the cavern floor twenty feet below.';
  L2.wentRound = 'You come off the rim-path onto the made road again. Behind you, over the causeway, the stalactite has not moved.';
  HW.roper = function* (B, step) {
    var R0 = B.roam, Gu = D.gulch, flags = R0.flags, RP = HW.ROPER; if (flags[RP.flag]) return;
    R0.token.anim = 'idle'; R0.token.animT = B.t;
    var seen = !!flags.roperSeen, first = !seen, lines = [];
    if (first) {
      lines.push(R.say8('deep.roperCauseway'));
      var roll = HW.hasLamp(B) ? HW.bestRoll(B, 'perception', 'wis') : null; HW.roperRoll = roll;
      if (roll && roll.t >= RP.dc) { seen = true; flags.roperSeen = 1; lines.push(R.say8('deep.roperSeen')); }
    } else lines.push(R.say8('deep.roperAgain'));
    D.sfx(seen ? 'popup' : 'encounter');
    if (seen) {
      var a = yield { prompt: { who: R0.token, title: 'THE CAUSEWAY', lines: R.wrap(lines.concat([L2.causewayAsk])), opts: [{ label: 'PASS UNDER IT', value: 0 }, { label: 'GO BACK', value: 1 }] } };
      if (a !== 0) { if (step) M.stepBack(B); return; }
    } else { B.card(R.wrap(lines.concat([R.say8('deep.roperGrabs')])), 360); yield 30; }
    flags.wentUnder = 1;
    var list = HW.roperFoes(B);
    var set = { list: list.map(function (f) { return f[0]; }), at: RP.at.slice(), how: 'over the causeway', flag: RP.flag, trig: ['hwRoper'], music: 'boss', line: seen ? R.say8('deep.roperAgain') : R.say8('deep.roperGrabs'),
      place: function (B2, placed) {
        if (Gu && Gu.placeOn) Gu.placeOn(B2, placed, list, RP.minGap);
        placed.forEach(function (u) {
          if (!seen) { u.conds = u.conds || {}; u.conds.hidden = true; u.hidden0 = true; } // (not seen: the stalactite that is not one, and what hangs and lies round it)
          if (u.kind === 'darkmantle' && u.flies && D.grid.flyTop) u.fz = D.grid.flyTop(u); // (up on the roof over the road, as a darkmantle lies in wait: js/roam.js R.CEILING)
        });
        set.placed = placed.map(function (u) { return u.kind + '@' + u.x + ',' + u.y; });
      },
      onSpill: function (B2) { if (Gu && Gu.seatOn) set.opening = Gu.seatOn(B2, list, RP.minGap); } };
    HW.roperLast = set; set.seen = seen;
    yield* M.inPlace(B, 'hwroper', set);
    flags.roperSeen = 1;
    if (flags[RP.flag]) { B.card(R.wrap([R.say8('deep.roperDone')]), 300); yield 30; }
  };
  // the chasm: its squares lie 40 ft under the cavern's floor and are no one's to stand on -- not walked, not fought on, not fallen into (a square that is not there)
  HW.chasmAt = function (key, x, y) { var hz = HW.HEIGHTS[key]; return !!(hz && hz[y] && hz[y].charAt(x) === '0' && key === HW.CAUSEWAY); };
  var iso = D.iso;
  if (iso && iso.load) {
    var loadC0 = iso.load;
    iso.load = function (def) {
      var m = loadC0.apply(this, arguments), key = def && def.hwChasm;
      if (!key || !m || !m.at) return m;
      var y0 = def.hwChasmY || 0, n = 0;
      for (var y = 0; y < def.rows.length; y++) for (var x = 0; x < def.rows[y].length; x++) if (HW.chasmAt(key, x, y + y0)) { var s = m.at(x, y); if (s) { s.walk = false; s.chasm = true; s.stands = 'the chasm'; n++; } }
      m.hwChasmN = n;
      return m;
    };
  }
  HW.FLOORX.hw_causeway = function (def, flags) { def.hwChasm = HW.CAUSEWAY; };
  HW.MAPX.hw_causeway = function (cx) {
    var RP = HW.ROPER, f = cx.flags;
    cx.trig.push({ id: 'hwRoper', rect: RP.rect.slice(), on: 'step', script: 'hw2:roper', cond: '!flag:' + RP.flag });
    cx.trig.push({ id: 'hwPyroRoad1', rect: [19, 43, 6, 1], on: 'step', script: 'hw2:pyroRoad', n: 1, cond: '!flag:pyroRoad1' }); // (the causeway's foot, coming up from First Lamp: the dead ride up this road)
    cx.trig.push({ id: 'hwRimS', rect: [26, 42, 1, 2], on: 'step', script: 'hw:sign', text: L2.rim, once: true }, { id: 'hwRimN', rect: [26, 6, 1, 2], on: 'step', script: 'hw:sign', text: L2.rim, once: true });
    cx.trig.push({ id: 'hwChasm', rect: [13, 20, 1, 12], on: 'step', script: 'hw:sign', text: L2.chasm, once: true });
    cx.trig.push({ id: 'hwRampE', rect: [24, 14, 1, 2], on: 'step', script: 'hw:sign', text: L2.ramp, once: true }, { id: 'hwRampW', rect: [19, 34, 1, 2], on: 'step', script: 'hw:sign', text: L2.ramp, once: true });
  };
  HW.WHEREX.hw_causeway = function (t) {
    if (t.y <= 5 || t.y >= 44) return 'the made road';
    if (t.x >= 20 && t.x <= 23) return 'the causeway';
    if (t.y <= 7 || t.y >= 42 || t.x >= 40) return 'the rim-path';
    return t.x <= 19 ? 'the cavern floor, by the chasm' : 'the cavern floor';
  };
  M.FLOORS[HW.CAUSEWAY] = { src: HW.CAUSEWAY, own: true, map: HW.map(HW.CAUSEWAY), door: HW.CAUSEWAY, place: 'The Highway', sub: 'the causeway over the great cavern', save: false, clock: true, iso: true,
    rate: { squaresPerHour: 500, fightHours: 0.25 }, phase: function () { return 'dark'; }, phaseLine: function () { return ''; },
    gates: { south: [21, 48, [0, -1]], north: [21, 1, [0, 1]] } };

  // ---------------------------------------------------------------- THE FRESH BREACH: a hole a beast dug, and the beasts (the first game's S.bulette)
  // The realm: "a fresh breach off the road where something dug in from below (no seal was ever there -- deep fauna, as built)". The first game: "The road bucks. Out of
  // a breach in the south wall, rough-cut and new, something armored comes up through the stone like a fin through water" -- one bulette, two with the king; won, "There
  // is no rune for a hole a beast dug." Here the hole is in the road's EAST wall (north is up the grid), so the opening line is the seat's own for this floor.
  // SIZED: two bulettes, 3,600 XP x 1.5 = 5,400 adjusted -- HARD for five at 6 with the king held back (4,500 to 7,000) and HARD for the four alone at 6 (3,600 to
  // 5,600): the same two either way. They start under the stone (`under`, as the ladder's `bulette` does: js/ai.js burrower) and come up through it.
  // His 12-08: "let's call it too stupid to run and make it fight to the death" -- nothing on the grid makes a bulette run; it fights to the death as built.
  // The floor (30 x 44): the made road x 13-16 north; a sealed stretch -- three of leg two's four seals in notches of the west wall, the middle one old (Thyra's line at
  // Second Lamp's night: "the marks on it are older than the road"); the hole a rough pocket dug into the east wall (x 18-27, y 13-28), rubble through it, the paving
  // torn at its lip. Painted by rule and seeded (the seat's generator)
  Object.assign(HW.ROWS, {
    hw_delve: [
    '###########..====..###########', '###########..====..###########', '##########...====...##########', '###########..====..###########',
    '###########..====..###########', '##########.P.====...##########', '##########...====...##########', '##########...====..###########',
    '########.....====..###########', '##########...====..###########', '###########..====..###########', '###########..====....#########',
    '##########...====.P.##########', '##########...====..###########', '###########..====....#.r.#####', '##########..P====...r....rr###',
    '###########..====..rr.r....###', '###########..====........rr.##', '#########....====r..r.r....r##', '##########...===r.rrr...r...##',
    '###########..==rrr...r......##', '##########...===r.rrr..r..rr##', '##########...==rr.r.r.r..r..##', '###########..====rrr.r....r.##',
    '##########...====..r......r.##', '#########....====...rrr..r.###', '###########..====...rr....####', '########.....====..###.r.#####',
    '###########..====...##########', '###########..====..###########', '##########...====..###########', '##########.P.====..###########',
    '##########...====...##########', '##########...====...##########', '##########...====...##########', '###########..====...##########',
    '########.....====...##########', '###########..====..###########', '#########....====...##########', '###########..====.P###########',
    '##########...====...##########', '##########...====...##########', '###########..====..###########', '###########..====..###########'
    ]
  });
  HW.SEALS.hw_delve = [[8, 36, 'whole'], [8, 27, 'old'], [8, 8, 'whole']];
  HW.ZONE.hw_delve = 'hw2';
  HW.BULETTE = {
    rects: [[10, 24, 10, 1], [10, 16, 10, 1]],   // (across the road and its shoulders a little short of the hole, from either end)
    at: [22, 20], flag: 'buletteDead', minGap: 4,
    foes: [['bulette', 23, 16], ['bulette', 22, 23]]
  };
  L2.bulette = 'The road bucks. Out of the hole in the east wall, rough-cut and new, something armored comes up through the stone like a fin through water. Then a second fin.';
  L2.hole = 'A hole in the road\'s east wall, rough-cut and new, the paving torn up at its lip: no notch, no plug, no rune. Something dug in from below.';
  L2.oldSeal = 'A seal of Rekknar\'s, whole. But the marks cut in the wall round it are not the road\'s: older than the paving, worn nearly flat, and nobody at the lamps reads them now.';
  HW.bulette = function* (B, step) {
    var R0 = B.roam, Gu = D.gulch, flags = R0.flags, BU = HW.BULETTE; if (flags[BU.flag]) return;
    D.sfx('encounter'); R0.token.anim = 'idle'; R0.token.animT = B.t;
    var set = { list: BU.foes.map(function (f) { return f[0]; }), at: BU.at.slice(), how: 'up through the stone', flag: BU.flag, trig: ['hwBulette0', 'hwBulette1'], music: 'boss', line: L2.bulette,
      place: function (B2, placed) {
        if (Gu && Gu.placeOn) Gu.placeOn(B2, placed, BU.foes, BU.minGap);
        placed.forEach(function (u) { u.under = true; u.ethereal = true; }); // (under the stone till it comes up: js/battle.js makeFoe's `under`, js/ai.js burrower)
        set.placed = placed.map(function (u) { return u.kind + '@' + u.x + ',' + u.y; });
      } };
    HW.buletteLast = set;
    yield* M.inPlace(B, 'hwbulette', set);
    if (flags[BU.flag]) { B.card(R.wrap([R.say8('deep.buletteDone')]), 360); yield 30; }
  };
  HW.FLOORX.hw_delve = function (def, flags) { def.rubble = true; };
  HW.MAPX.hw_delve = function (cx) {
    var BU = HW.BULETTE, f = cx.flags;
    BU.rects.forEach(function (r, i) { cx.trig.push({ id: 'hwBulette' + i, rect: r.slice(), on: 'step', script: 'hw2:bulette', cond: '!flag:' + BU.flag }); });
    cx.trig.push({ id: 'hwPyroRoad2', rect: [11, 41, 8, 1], on: 'step', script: 'hw2:pyroRoad', n: 2, cond: '!flag:pyroRoad2' }); // (coming onto the sealed stretch: why he sealed the mint)
    cx.trig.push({ id: 'hwHole', rect: [17, 19, 2, 4], on: 'step', script: 'hw:sign', text: f[BU.flag] ? R.say8('deep.buletteDone') : L2.hole, once: true });
    (HW.SEALS.hw_delve || []).forEach(function (s, i) { if (s[2] === 'old') cx.trig.push(cx.sign(s[0], s[1], L2.oldSeal, 'hwOldSeal' + i)); });
  };
  HW.USE_NAMES.hwOldSeal1 = 'the old seal';
  HW.WHEREX.hw_delve = function (t) { return t.x >= 19 ? 'the hole a beast dug' : t.y >= 13 && t.y <= 28 ? 'the made road by the fresh breach' : 'the sealed stretch'; };
  M.FLOORS[HW.DELVE] = { src: HW.DELVE, own: true, map: HW.map(HW.DELVE), door: HW.DELVE, place: 'The Highway', sub: 'the fresh breach', save: false, clock: true, iso: true,
    rate: { squaresPerHour: 500, fightHours: 0.25 }, phase: function () { return 'dark'; }, phaseLine: function () { return ''; },
    gates: { south: [14, 42, [0, -1]], north: [14, 1, [0, 1]] } };
  HW.SCRIPTS2 = HW.SCRIPTS2 || {};
  HW.SCRIPTS2['hw2:bulette'] = function* (B) { yield* HW.bulette(B, true); };

  // ---------------------------------------------------------------- THE MARCHES OF LEG TWO (js/highway.js HW.march reads HW.NEXT)
  L2.marchN = 'Three hours on the made road, north and down: no seals in these walls, only the dark where the cavern would not take one, and the road going on through it.';
  L2.marchS = 'Three hours back up the made road, south.';
  L2.marchN2 = 'Three hours on the made road, north: the rock takes the road back, and there are seals in the wall again, pale, a long way apart.';
  HW.ARRIVE.hw_causeway = 'The walls go. The made road runs out onto a causeway, and either side of it the dark falls away: the great cavern, the one the dwarves could not seal.';
  HW.NORTH.hw_causeway = 'The made road runs on north off the causeway into the rock again, toward Second Lamp.';
  HW.NEXT.hw_lamp1.north = { key: HW.CAUSEWAY, at: [21, 48, [0, -1]], hours: HW.MARCH2, lines: [L2.marchN] };
  HW.ARRIVE.hw_delve = 'The walls close in again, sealed and pale. Then, ahead, the paving is torn, and the east wall has a hole in it that no dwarf cut.';
  HW.NORTH.hw_delve = 'The made road runs on north past the hole, toward the light of Second Lamp.';
  HW.NEXT.hw_causeway = { south: { key: 'hw_lamp1', at: [21, 1, [0, 1]], hours: HW.MARCH2, lines: [L2.marchS] }, north: { key: HW.DELVE, at: [14, 42, [0, -1]], hours: HW.MARCH2, lines: [L2.marchN2] } };
  HW.NEXT.hw_delve = { south: { key: HW.CAUSEWAY, at: [21, 1, [0, 1]], hours: HW.MARCH2, lines: [L2.marchS] }, north: null };

  // ---------------------------------------------------------------- the squares' scripts
  var trigger2 = M.trigger;
  M.trigger = function* (B, trig, at) {
    var s = trig.script || '', key = R.def && R.def.key;
    // (round by the rim, kept for the night at Second Lamp: off the causeway's north end with the thing over the road never gone under)
    if (s === 'hw:north' && key === HW.CAUSEWAY) { var f = B.roam.flags; if (!f.wentUnder && !f.wentRound) { f.wentRound = 1; B.card(R.wrap([L2.wentRound]), 300); yield 30; } }
    if (!/^hw2:/.test(s)) { yield* trigger2.apply(this, arguments); return; }
    if (s === 'hw2:roper') { yield* HW.roper(B, true); return; }
    if (s === 'hw2:pyroRoad') { yield* HW.pyroRoad(B, trig.n); return; }
    if (HW.SCRIPTS2[s]) { yield* HW.SCRIPTS2[s](B, trig, at); return; }
  };
  HW.SCRIPTS2 = HW.SCRIPTS2 || {};

  // ---------------------------------------------------------------- the same squares as grid maps (the class bench plays the set fights on them)
  HW.fightMap2 = function (key, y0, y1, entry) {
    var m = HW.fightMap(key, y0, y1, entry);
    if (HW.HEIGHTS[key]) { m.heights = HW.HEIGHTS[key].slice(y0, y1 + 1); m.hwChasm = key; m.hwChasmY = y0; }
    return m;
  };
  HW.CROP.hw_causeway = 6;
  if (D.MAPS) D.MAPS.hw_causeway_fight = HW.fightMap2(HW.CAUSEWAY, HW.CROP.hw_causeway, 43, [[20, 34], [21, 34], [22, 34], [23, 34], [21, 35], [22, 35]]);
  // (the bench's fight is the one with the king: he stands with the four, held back -- `measure`, js/pyro.js)
  if (D.FIGHTS) D.FIGHTS.push({ id: 'hwroper', story: true, level: 6, map: 'hw_causeway_fight', name: 'The Thing over the Causeway', sub: 'the highway, leg two: the great cavern', music: 'boss', guests: ['pyro'], measure: true,
    intro: 'The causeway runs straight across the great cavern, the dark falling away either side. Ahead, a stalactite hangs low over it. It has an eye.',
    from: 'the first game\'s S.roper (a roper and two darkmantles; four darkmantles and two gricks with the king), sized for the four at 6 and the king held back as a fifth: a roper, two darkmantles, two gricks',
    won: 'IT HANGS THERE LIKE A STALACTITE.', foes: HW.ROPER.foes.concat(HW.ROPER.king).map(function (f, i) { return { id: 'rp' + i, kind: f[0], at: [f[1], f[2] - HW.CROP.hw_causeway], hidden: true }; }), wave: null });
  // the fresh breach, y 8-32: the hole whole and the road either side of it, the party on the road south of the hole, the two under the stone
  HW.CROP.hw_delve = 8;
  if (D.MAPS) D.MAPS.hw_delve_fight = HW.fightMap2(HW.DELVE, HW.CROP.hw_delve, 32, [[13, 24], [14, 24], [15, 24], [16, 24], [14, 25], [15, 25]]);
  if (D.FIGHTS) D.FIGHTS.push({ id: 'hwbulette', story: true, level: 6, map: 'hw_delve_fight', name: 'The Fresh Breach', sub: 'the highway, leg two: a hole a beast dug', music: 'boss', guests: ['pyro'], measure: true,
    intro: L2.bulette, from: 'the first game\'s S.bulette (one bulette; two with the king), sized for the four at 6 and the king held back as a fifth: two',
    won: 'THERE IS NO RUNE FOR A HOLE A BEAST DUG.', foes: HW.BULETTE.foes.map(function (f, i) { return { id: 'bu' + i, kind: f[0], at: [f[1], f[2] - HW.CROP.hw_delve], under: true }; }), wave: null });
})();
