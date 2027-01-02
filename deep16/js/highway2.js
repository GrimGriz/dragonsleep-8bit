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
    // THE BRIDGE OVER THE GREAT CAVERN (46 x 50; RE-THOUGHT 2026-12-19, the road seat road-1219, on his notes of 12-11 walking the causeway of 12-10 -- the card
    // eyes-hw-causeway-1210: "it's a giant rectangle  but it seems to go around"; "squished verticals? the road should be a bridge, roper over the chasm on the 11,26
    // side with more rounded 42, 20 rim can let you avoid the fight - road as bridge, grapple-able up (vs climb up near rim)"; his NOTES on the card: "is this squished
    // verticals?  it seems about 10 feet up max"; and of the fight, "he reads as a thing on the road").
    // THE SEAT'S READING, built: the road no longer rides a bank across a floor -- it is a BRIDGE, the made road's four squares x 20-23 and nothing else, straight
    // across a cavern that is a round hole. "Squished verticals": the old floor drew twenty feet as two digits, and a digit is 2.5 ft to the grid and to the eye (js/grid.js
    // G.feetUp), so it stood 5 ft; here the rim and the deck are at 8 and the cavern's floor at 0 -- twenty feet as the grid counts it and as it is drawn. WEST of the
    // bridge is the chasm proper (HW.chasmAt: no floor, drawn as the dark, no square of it stood on); a spire of stone stands up out of it a pace off the deck (18-19,
    // 24-25) and the roper is on the spire -- over the chasm, off the road (since 12-21 no spire: it hangs from the roof there, below). EAST the cavern's floor is twenty feet down and can be stood on: the rim, at the road's
    // grade, goes round it in a curve (the long way, outside the roper's squares: it avoids the fight); a scree of fallen stone comes down off the rim at each end of
    // the bridge (x 26-27, a digit a square) -- "climb up near rim"; and from down there the bridge is a wall overhead that a hand does not climb (`climb: 8`, the rim's
    // own faces `rough`, the bridge's sheer: DC 22) and a Rope & Grapple does -- "grapple-able up". WHERE HIS WORDS COULD READ ANOTHER WAY (the smaller built, the
    // other named in the lane's 12-19 section): "roper over the chasm" as HANGING from the roof over it -- the grid hangs one-square bodies alone (js/battle.js, a
    // map's perches: `(u.size || 1) > 1` is left on the ground) and the roper is Large; and "grapple-able up" as the chasm itself climbed out of -- here the chasm
    // proper is not entered at all. Painted by rule and seeded (the seat's generator; the rows are the record)
    hw_causeway: [
    '###################.====.#####################', '###################.====..####################', '###################.====.#####################', '###################.====.#####################',
    '##################..====...###################', '##################..====..####################', '#################...====....##################', '#################...====.....#################',
    '#################...====........##############', '##################..====..r......#############', '###############.....====...........###########', '#############.......====...r........##########',
    '###########.........====..r..........#########', '##########..........====......P..r....########', '#########...........====...r...........#######', '########............====..r............#######',
    '########............====.......P........######', '#######.............====.................#####', '######..............====.................#####', '######..............====.................#####',
    '######..............====..................####', '#####...............====......r...........####', '#####...............====........r.........####', '#####...............====.......P..........####',
    '#####...............====.............r....####', '#####...............====........r.........####', '#####...............====..............r...####', '#####...............====..................####',
    '#####...............====..................####', '######..............====.....P............####', '######..............====......rPP..P.r...#####', '######..............====......rP.........#####',
    '#######.............====......P..........#####', '########............====................######', '########............====...r....r......#######', '#########...........====...............#######',
    '##########..........====..r...r.......########', '###########.........====...r...r.....#########', '#############.......====............##########', '###############.....====..r........###########',
    '##################..====...r.....#############', '#################...====........##############', '#################...====.....#################', '#################...====....##################',
    '##################..====..####################', '##################..====..####################', '###################.====..####################', '###################.====.#####################',
    '###################.====.#####################', '###################.====..####################'
    ]
  });
  Object.assign(HW.HEIGHTS, {
    hw_causeway: [
    '8888888888888888888888888888888888888888888888', '8888888888888888888888888888888888888888888888', '8888888888888888888888888888888888888888888888', '8888888888888888888888888888888888888888888888',
    '8888888888888888888888888888888888888888888888', '8888888888888888888888888888888888888888888888', '8888888888888888888888888888888888888888888888', '8888888888888888888888888888888888888888888888',
    '8888888888888888888888888888888888888888888888', '8888888888888888880088880077888888888888888888', '8888888888888880000088880066088888888888888888', '8888888888888000000088880055000888888888888888',
    '8888888888800000000088880044000008888888888888', '8888888888000000000088880033000000888888888888', '8888888880000000000088880022000000088888888888', '8888888800000000000088880011000000008888888888',
    '8888888800000000000088880000000000008888888888', '8888888000000000000088880000000000000888888888', '8888880000000000000088880000000000000088888888', '8888880000000000000088880000000000000088888888',
    '8888880000000000000088880000000000000088888888', '8888800000000000000088880000000000000008888888', '8888800000000000000088880000000000000008888888', '8888800000000000000088880000000000000008888888',
    '8888800000000000008888880000000000000008888888', '8888800000000000008888880000000000000008888888', '8888800000000000000088880000000000000008888888', '8888800000000000000088880000000000000008888888',
    '8888800000000000000088880000000000000008888888', '8888880000000000000088880000000000000088888888', '8888880000000000000088880000000000000088888888', '8888880000000000000088880000000000000088888888',
    '8888888000000000000088880000000000000888888888', '8888888800000000000088880000000000008888888888', '8888888800000000000088880011000000008888888888', '8888888880000000000088880022000000088888888888',
    '8888888888000000000088880033000000888888888888', '8888888888800000000088880044000008888888888888', '8888888888888000000088880055000888888888888888', '8888888888888880000088880066088888888888888888',
    '8888888888888888880088880077888888888888888888', '8888888888888888888888888888888888888888888888', '8888888888888888888888888888888888888888888888', '8888888888888888888888888888888888888888888888',
    '8888888888888888888888888888888888888888888888', '8888888888888888888888888888888888888888888888', '8888888888888888888888888888888888888888888888', '8888888888888888888888888888888888888888888888',
    '8888888888888888888888888888888888888888888888', '8888888888888888888888888888888888888888888888'
    ]
  });
  // THE WEST HALF A FLOOR (2026-12-20, the road seat bridge-1219). His note of 12-20 on the road's card: "Bridge should be open at the bottom in a curve like an arch
  // bridge, with both halves of the cavern accessible"; asked which way, of three -- "(a) give the west half a floor twenty feet down with its own way off the west
  // rim, arches seen through only" -- his answer, relayed by the lanes desk: "1 a". So road-1219's chasm is un-made: west of the bridge the cavern has the same floor
  // as east of it, twenty feet down, walked and fought on, and a scree of its own comes down to it off the landing at each end of the bridge, the east screes mirrored
  // (x 16-17, a digit a square, y 9-15 and 34-40). The arches are seen through, not walked through: a square has one height and the deck's are the deck. The spire
  // (18-19, 24-25) stands up off that floor now, the stalagmite on it as before; nothing of the roper's reach or its reel is changed here (his "will revisit after"),
  // and a body that came off the deck's west side would have ground to land on. The rows above are road-1219's as generated; the screes are cut into them here
  HW.WEST_SCREE = { x: [17, 16], north: 9, south: 40, steps: 7 };
  (function () {
    var W = HW.WEST_SCREE, rows = HW.ROWS.hw_causeway, hz = HW.HEIGHTS.hw_causeway, put = function (a, y, x, ch) { a[y] = a[y].slice(0, x) + ch + a[y].slice(x + 1); };
    for (var k = 0; k < W.steps; k++) [W.north + k, W.south - k].forEach(function (y) { W.x.forEach(function (x, i) { put(hz, y, x, String(W.steps - k)); put(rows, y, x, i === 1 && k % 3 === 1 ? 'r' : '.'); }); });
    // THE SPIRE IS GONE (2026-12-21, the road seat road-1221). His note on the bridge's card: "I was thinking we'd hang it from the ceiling not put floor under it"; and on 12-20,
    // "I thought he'd be hanging from the ceiling". The stone it stood on (18-19, 24-25) is taken out, the west floor runs on under it, and the roper hangs off the roof
    // over those same squares, level with the deck: HW.ROPER.hang, HW.hangRoper
    [24, 25].forEach(function (y) { [18, 19].forEach(function (x) { put(hz, y, x, '0'); put(rows, y, x, '.'); }); });
  })();
  // leg two's four seals (the realm: "leg two the great cavern that could not be sealed, four seals"): none in the cavern
  HW.ZONE.hw_causeway = 'hw2';

  // ---------------------------------------------------------------- THE KING ON THE ROAD: his measure, in every fight he walks into (RULED 09-30b, above)
  // js/pyro.js holds back only where it is told to (inside the 8-bit game, or a fight that says `measure`): on the grid's own floors he fought at full. On the road's
  // floors, with the king in the party token, a fight -- set or random -- says so (B.o.measure) and his measure starts fresh (B.pyro): one swing of the plain mace a turn;
  // at half his HP or one of the four down he draws the Mace of Disruption and says his piece (js/pyro.js watch, at the top of his own turn); his fall ends it (B.over
  // 'pyro'), the reload. A hero out of the fight takes the party and the king with them, as every floor's fight does (js/roam.js R.fight: 'escaped') -- his third
  // phase, "RUN, THEN.", is not reached on a floor: asked. What the leg's measure came to is kept for Second Lamp's night: flags.measureFights, flags.measureDrawn
  // HIS SHARE (RULED 12-23, Griz: "Return to pyro's cut to the party, normal cut for two mace case"; it replaces the halving of his 09-30b): on one mace the whole fight he takes no
  // share of its XP and the party's is split among themselves; the second mace out, he takes one share as any guest does (R.pay, below). The Skylights' fight, at full, is not a measure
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
    R0.kingFree = !!(HW.measuring && (!P || P.held && P.phase < 2)); // (no P: over before he had a turn)
    if (on) {
      var f = R0.flags; f.measureFights = (f.measureFights || 0) + 1; if (P.phase >= 2) f.measureDrawn = (f.measureDrawn || 0) + 1;
      HW.measureLast = { phase: P.phase, why: P.why, xp: (R0.xpBank || 0) - b0, share: P.phase >= 2, down: !!P.down };
    }
    return out;
  };
  var pay2 = R.pay;
  R.pay = function (B, pool, line, opt) { // (a fight's bank alone: a pool handed in is no fight's)
    var R0 = B.roam, free = pool == null && R0.kingFree; if (pool == null) R0.kingFree = false;
    if (free) opt = Object.assign({}, opt, { up: ((opt && opt.up) || R.standing(R0)).filter(function (u) { return !(u.src && u.src.guest && (u.src.key || u.src.id) === 'pyro'); }) });
    return pay2.call(this, B, pool, line, opt);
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
    rect: [8, 15, 24, 19],   // (the bridge, and the cavern's floor either side of it within the tendrils' fifty feet: x 8-31, y 15-33 -- the rim, x 35 on at these rows, is outside it; x 8-17, the west floor, since 12-20: it was x 18 on)
    at: [18, 24], flag: 'roperDead', dc: 12, minGap: 4,
    hang: 8,   // (hung from the roof a pace off the deck's west edge, its tip level with the deck: eight steps, twenty feet over the west floor -- 12-21)
    foes: [['roper', 18, 24], ['darkmantle', 22, 20], ['darkmantle', 21, 29]],   // (the roper over 18-19, 24-25; the darkmantles on the roof over the deck)
    king: [['grick', 23, 13], ['grick', 18, 41]]   // (with the king: one on the deck ahead, one in the stone of the south landing behind)
  };
  HW.roperFoes = function (B) { return HW.ROPER.foes.concat(HW.kingWalks(B) ? HW.ROPER.king : []); };
  L2.causewayAsk = 'The rim winds the long way round, east along the cavern\'s wall, out of its reach. Or you can cross under its eye.';
  L2.rim = 'The rim: a ledge at the road\'s height, cut round the cavern\'s east wall the long way, wide enough for a cart and no wider. Below it the wall drops twenty feet to the cavern\'s floor.';
  L2.chasm = 'The bridge stands on its arches across the cavern, and the cavern goes on both sides of it, twenty feet down: the darker half to the west, where one long stalactite hangs out of the roof beside the deck. A scree comes down to each half off the landings.'; // (12-20: the west half a floor; 12-21: the thing hung, no spire)
  L2.ramp = 'A scree of fallen stone off the rim, down to the cavern\'s floor twenty feet below. From down there the bridge is a wall overhead: a rope and grapple would take its ledge, or a very good climber\'s hands. The rim\'s own wall is rougher, and kinder to climb.';
  L2.wentRound = 'You come off the rim onto the made road again. Behind you, over the bridge, the stalactite has not moved.';
  // (the fight's words re-drafted for the bridge, 12-19: the first game's deep.roper* say "a stalactite hangs low over it", and his note was "he reads as a thing on
  // the road" -- a spire was put under it then; hung from the roof since 12-21, his "I was thinking we'd hang it from the ceiling", and the lines say a stalactite again;
  // invented.json hw-roper-hangs-1221)
  L2.roperBridge = 'The made road runs out onto a bridge, dwarf-cut and bare, straight across the great cavern, the dark falling away either side. A pace off its west edge a stalactite hangs down out of the roof, its tip level with the deck, and nothing under it but the cavern\'s floor.';
  L2.roperSeen = 'The ledger-lamp catches it just so, and it isn\'t a stalactite. It has an eye.';
  L2.roperAgain = 'The thing hanging by the bridge waits, pretending.';
  L2.roperGrabs = 'The stalactite by the bridge opens an eye, and its tendrils come across the gap.';
  L2.roperDone = 'The bridge is clear. What hung beside it lies broken on the cavern\'s floor like a stalactite, which is all it ever wanted anyone to think.';
  // hung from the roof by its base over HW.ROPER.at, whoever stands on the floor under it: `u.roofHang` (js/battle.js Battle.flyWhy holds it up while it lives and drops it dead; js/grid.js
  // G.stepCost keeps it in its place) at `u.fz`, its tip's height -- which every distance, reach and line of sight on the grid already reads
  HW.hangRoper = function (B, u) { if (!u) return; var RP = HW.ROPER; u.x = RP.at[0]; u.y = RP.at[1]; u.roofHang = RP.hang; u.fz = RP.hang * ((B.map && B.map.def && B.map.def.step) || 10); };
  // its root: the stone it grows out of, up from its base into the dark over the light (drawn by the code, no cell for it: deep16-dream-polish.md)
  var ROOT = null;
  HW.hangRoot = function (ctx, x, y) {
    if (typeof document === 'undefined') return;
    if (!ROOT) {
      var w = 96, h = 120, c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'), P = ['#1a191c', '#29282b', '#3a393b', '#4e4c4c', '#64615f'];
      for (var r = 0; r < h; r++) { // (r rows up from the base: wider as it goes, ragged, darker, and gone at the top)
        var half = 28 + r * 0.17 + 2.4 * Math.sin(r * 0.31) + 1.6 * Math.sin(r * 0.83 + 2), a = Math.max(0, 1 - Math.pow(r / h, 1.6));
        for (var px = -Math.ceil(half); px <= Math.ceil(half); px++) {
          if (Math.abs(px) > half) continue; var k = px / half, rib = (Math.sin(px * 12.9898 + r * 78.233) * 43758.5453 % 1 + 1) % 1 > 0.72 || Math.sin(r * 0.5 + px * 0.16 + Math.sin(px * 0.4)) > 0.86 ? 1 : 0, sh = Math.abs(px) > half - 1.2 ? 0 : k < -0.45 ? 3 : k < 0.2 ? 2 : 1;
          g.globalAlpha = a; g.fillStyle = P[Math.max(0, Math.min(P.length - 1, sh - rib - (r > 60 ? 1 : 0)))]; g.fillRect(w / 2 + px, h - 1 - r, 1, 1);
        }
      }
      ROOT = c;
    }
    ctx.drawImage(ROOT, Math.round(x) - 48, Math.round(y) - 120);
  };
  HW.roper = function* (B, step) {
    var R0 = B.roam, Gu = D.gulch, flags = R0.flags, RP = HW.ROPER; if (flags[RP.flag]) return;
    R0.token.anim = 'idle'; R0.token.animT = B.t;
    var seen = !!flags.roperSeen, first = !seen, lines = [];
    if (first) {
      lines.push(L2.roperBridge);
      var roll = HW.hasLamp(B) ? HW.bestRoll(B, 'perception', 'wis') : null; HW.roperRoll = roll;
      if (roll && roll.t >= RP.dc) { seen = true; flags.roperSeen = 1; lines.push(L2.roperSeen); }
    } else lines.push(L2.roperAgain);
    D.sfx(seen ? 'popup' : 'encounter');
    if (seen) {
      var a = yield { prompt: { who: R0.token, title: 'THE BRIDGE', lines: R.wrap(lines.concat([L2.causewayAsk])), opts: [{ label: 'CROSS THE BRIDGE', value: 0 }, { label: 'GO BACK', value: 1 }] } };
      if (a !== 0) { if (step) M.stepBack(B); return; }
    } else { B.card(R.wrap(lines.concat([L2.roperGrabs])), 360); yield 30; }
    flags.wentUnder = 1;
    var list = HW.roperFoes(B);
    var set = { list: list.map(function (f) { return f[0]; }), at: RP.at.slice(), how: 'hanging by the bridge', flag: RP.flag, trig: ['hwRoper'], music: 'underroad', line: seen ? L2.roperAgain : L2.roperGrabs,
      place: function (B2, placed) {
        if (Gu && Gu.placeOn) Gu.placeOn(B2, placed, list, RP.minGap);
        placed.forEach(function (u) {
          if (!seen) { u.conds = u.conds || {}; u.conds.hidden = true; u.hidden0 = true; } // (not seen: the stalactite that is not one, and what hangs and lies round it)
          if (u.kind === 'darkmantle' && u.flies && D.grid.flyTop) u.fz = D.grid.flyTop(u); if (u.kind === 'roper') HW.hangRoper(B2, u); // (up on the roof over the road, as a darkmantle lies in wait: js/roam.js R.CEILING)
        });
        set.placed = placed.map(function (u) { return u.kind + '@' + u.x + ',' + u.y; });
        set.seat = { hidden: placed.filter(function (u) { return u.hidden0; }).length, aloft: placed.filter(function (u) { return u.fz > 0; }).length, under: 0 }; // (as seated, before anyone's turn: the bench reads this, not the first hero's turn -- a foe that won initiative has moved by then)
      },
      onSpill: function (B2) { if (Gu && Gu.seatOn) set.opening = Gu.seatOn(B2, list, RP.minGap); } };
    HW.roperLast = set; set.seen = seen;
    yield* M.inPlace(B, 'hwroper', set);
    flags.roperSeen = 1;
    if (flags[RP.flag]) { B.card(R.wrap([L2.roperDone]), 300); yield 30; }
  };
  // the chasm: west of the bridge the cavern has no floor (the heights' 0 at x < 20) -- its squares are no one's to stand on, not walked, not fought on, not fallen
  // into (a square that is not there), and are drawn as the dark: the cave's own floor tile at a twelfth of its light. A drop to the WEST of what stands over it shows
  // no face to the eye (a raised square shows its east and south faces on the diamonds), so a lit floor there read as level ground: js/highway.js's own note on the
  // great cavern's shelf, and his "Does the chasm read as a drop, not a floor? No". The cavern's floor EAST of the bridge is twenty feet down under faces that do show,
  // and is dimmed a little for its depth
  // (12-20, THE WEST HALF A FLOOR, above: there is no chasm now -- HW.chasmAt answers no for every square, kept for what asks it; the west floor is HW.westAt, drawn
  // darker than the east floor, since no face shows the eye its drop: 0.42 of the cave's tile against the east's 0.6)
  HW.chasmAt = function () { return false; };
  HW.westAt = function (key, x, y) { var hz = HW.HEIGHTS[key]; return !!(key === HW.CAUSEWAY && x < 20 && hz && hz[y] && hz[y].charAt(x) === '0'); };
  HW.basinAt = function (key, x, y) { var hz = HW.HEIGHTS[key]; return !!(key === HW.CAUSEWAY && x > 23 && hz && hz[y] && hz[y].charAt(x) === '0'); };
  var DEEP = typeof WeakMap !== 'undefined' ? new WeakMap() : null, VOID = null;
  HW.deepTile = function (t, f) {
    if (!t || !t.data) { if (f > 0.5) return t; if (!VOID) { var n = 64 * 32 * 4, d = new Uint8ClampedArray(n); for (var y = 0; y < 32; y++) { var half = 32 - Math.abs(y + 0.5 - 16) * 2; for (var x = 0; x < 64; x++) if (Math.abs(x + 0.5 - 32) < half) { var i = (y * 64 + x) * 4; d[i] = 5; d[i + 1] = 5; d[i + 2] = 9; d[i + 3] = 255; } } VOID = { data: d, w: 64, h: 32 }; } return VOID; }
    var by = DEEP && DEEP.get(t); if (!by) { by = {}; if (DEEP) DEEP.set(t, by); }
    if (by[f]) return by[f];
    var src = t.data, out = new Uint8ClampedArray(src.length); for (var k = 0; k < src.length; k += 4) { out[k] = src[k] * f; out[k + 1] = src[k + 1] * f; out[k + 2] = src[k + 2] * f + (f < 0.5 ? 3 : 0); out[k + 3] = src[k + 3]; }
    return (by[f] = { data: out, w: t.w, h: t.h });
  };
  var iso = D.iso;
  if (iso && iso.load) {
    var loadC0 = iso.load;
    iso.load = function (def) {
      var key = def && def.hwChasm, y0 = (def && def.hwChasmY) || 0, ga0 = key && def.groundArt; // (js/caveart.js's, set as this load began: HW.BREACH_ART's way, below)
      if (ga0) def.groundArt = function (x, y, m) { var t = ga0.apply(this, arguments); return HW.westAt(key, x, y + y0) ? HW.deepTile(t, 0.42) : HW.basinAt(key, x, y + y0) ? HW.deepTile(t, 0.6) : t; };
      var m = loadC0.apply(this, arguments);
      if (!key || !m || !m.at) return m;
      var n = 0;
      for (var y = 0; y < def.rows.length; y++) for (var x = 0; x < def.rows[y].length; x++) if (HW.chasmAt(key, x, y + y0)) { var s = m.at(x, y); if (s) { s.walk = false; s.chasm = true; s.stands = 'the chasm'; n++; } }
      m.hwChasmN = n;
      // THE STALACTITE BY THE BRIDGE, seen from the road before anything wakes it (SRD 5.1 Roper, False Appearance: "indistinguishable from a normal cave formation, such as a
      // stalagmite"; hung from the roof since 12-21): its own Still row, upside down, its tip level with the deck and its root up in the dark, while the thing lives and no fight
      // has it there as a unit (the fight's own figure hangs there then)
      var st = def.hwStill, s0 = st && m.at(st.at[0], st.at[1] - y0), s1 = st && m.at(st.at[0] + 1, st.at[1] + 1 - y0), hz1 = st ? st.hang * (def.step || 10) : 0;
      if (s0 && s1 && m.props) m.props.push({ kind: 'hwstill', sq: s1, depth: s1.x + s1.y + 0.2, gz: hz1, hang: hz1, draw: function (ctx) {
        var B = D.battle, f = B && B.roam && B.roam.flags; if (!f || f[HW.ROPER.flag]) return;
        if ((B.units || []).some(function (u) { return u.kind === st.kind && !u.roamAside; })) return;
        var c = iso.center(st.at[0] + 0.5, st.at[1] - y0 + 0.5, hz1), a = iso.toScreen(c.x, c.y), g0 = iso.center(st.at[0] + 0.5, st.at[1] - y0 + 0.5, s0.gz), b = iso.toScreen(g0.x, g0.y);
        ctx.fillStyle = 'rgba(6,5,10,.6)'; ctx.beginPath(); ctx.ellipse(b.x, b.y, 21, 9, 0, 0, 7); ctx.fill(); // (its shadow on the floor under it)
        HW.hangRoot(ctx, a.x, a.y - 84);
        D.spr.draw(ctx, st.sheet, 'still', 0, 0, a.x, a.y, { flipY: 44 });
      } });
      return m;
    };
  }
  // (`climb`: a hand may try a face of eight steps, twenty feet -- sheer, DC 22 by js/grid.js G.climbDC, which is the bridge's; the rim's own faces and the screes'
  // `rough`, DC 18; a Rope & Grapple set on any lip takes the check away. A fall off the deck into the cavern's floor is the grid's 20 ft)
  HW.CLIMB = { hw_causeway: { climb: 8, faces: [[24, 6, 19, 38, 'rough'], [17, 6, 3, 3, 'rough'], [17, 41, 3, 3, 'rough'], [0, 6, 18, 38, 'rough']] } }; // (the last, 12-20: the west half's own wall and screes, x 0-17, as the east's -- the bridge stays sheer)
  HW.FLOORX.hw_causeway = function (def, flags) { def.hwChasm = HW.CAUSEWAY; if (!flags[HW.ROPER.flag]) def.hwStill = { kind: 'roper', sheet: 'roper_p1', at: HW.ROPER.at.slice(), hang: HW.ROPER.hang }; def.doorClick = HW.ledgeClick; def.climb = HW.CLIMB.hw_causeway.climb; def.faces = HW.CLIMB.hw_causeway.faces.map(function (f) { return f.slice(); }); };
  HW.MAPX.hw_causeway = function (cx) {
    var RP = HW.ROPER, f = cx.flags;
    cx.trig.push({ id: 'hwRoper', rect: RP.rect.slice(), on: 'step', script: 'hw2:roper', cond: '!flag:' + RP.flag });
    cx.trig.push({ id: 'hwPyroRoad1', rect: [19, 43, 6, 1], on: 'step', script: 'hw2:pyroRoad', n: 1, cond: '!flag:pyroRoad1' }); // (the causeway's foot, coming up from First Lamp: the dead ride up this road)
    cx.trig.push({ id: 'hwRimS', rect: [28, 41, 1, 3], on: 'step', script: 'hw:sign', text: L2.rim, once: true }, { id: 'hwRimN', rect: [28, 6, 1, 3], on: 'step', script: 'hw:sign', text: L2.rim, once: true });
    cx.trig.push({ id: 'hwChasm', rect: [20, 38, 4, 1], on: 'step', script: 'hw:sign', text: L2.chasm, once: true }); // (a few steps out onto the deck from the south)
    cx.trig.push({ id: 'hwRampE', rect: [26, 9, 2, 1], on: 'step', script: 'hw:sign', text: L2.ramp, once: true }, { id: 'hwRampW', rect: [26, 40, 2, 1], on: 'step', script: 'hw:sign', text: L2.ramp, once: true }); // (the two screes' heads: the ids kept)
  };
  HW.WHEREX.hw_causeway = function (t) {
    if (t.y <= 5 || t.y >= 44) return 'the made road';
    if (t.x >= 20 && t.x <= 23) return t.y >= 9 && t.y <= 40 ? 'the bridge' : 'the made road';
    var hz = HW.HEIGHTS.hw_causeway[t.y], h = hz ? +hz.charAt(t.x) : 8;
    if (h === 0) return 'the cavern floor, under the bridge';
    if (h < 8) return 'the scree';
    return 'the rim';
  };
  M.FLOORS[HW.CAUSEWAY] = { src: HW.CAUSEWAY, own: true, map: HW.map(HW.CAUSEWAY), door: HW.CAUSEWAY, place: 'The Highway', sub: 'the bridge over the great cavern', save: false, clock: true, iso: true,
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
  // THE SEALS' NOTCHES SEEN INTO (2026-12-19, the road seat road-1219; his notes of 12-11 on the cards eyes-hw-breach-drawn-1211 and eyes-hw-delve-1211: "Stood on the old
  // seal, can you make out the worn marks round it? No: 9, 29 wall (and more?) would need to be transparent, I can't walk the party any closer than 9, 27"; "i guess
  // what you're asking about is covered by the wall south of it..."). A seal stands at the back of a notch one square deep in the road's west wall, and the notch's own
  // south wall, as tall as the cavern, stood whole between it and the eye from every square but the seal's. Each notch (the seal's square and the two east of it) is a
  // room of the floor as First Lamp's are (js/highway.js THE ROOMS SEEN INTO, HW.roomCut): with the party in it, the rock under its south edge and what stands in front
  // of its floor on the screen is cut to the near wall's stub -- 9,28 and 9,29 among them -- and put back when they walk out
  // (two of the three: the seal at 8,36 has no rock over it from any square measured, and its cut only opened a black wedge beside it -- taken out 2027-01-01)
  HW.ROOMS.hw_delve = HW.SEALS.hw_delve.filter(function (s) { return s[1] !== 36; }).map(function (s) { return [s[0], s[1], s[0] + 2, s[1], s[2] === 'old' ? 'the old seal\'s notch' : 'a seal\'s notch', 3]; }); // (three rows of the rock under it: the seal is on the notch's west wall, and 8,29 stood over it still)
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
    var set = { list: BU.foes.map(function (f) { return f[0]; }), at: BU.at.slice(), how: 'up through the stone', flag: BU.flag, trig: ['hwBulette0', 'hwBulette1'], music: 'underroad', line: L2.bulette,
      place: function (B2, placed) {
        if (Gu && Gu.placeOn) Gu.placeOn(B2, placed, BU.foes, BU.minGap);
        placed.forEach(function (u) { u.under = true; u.ethereal = true; }); // (under the stone till it comes up: js/battle.js makeFoe's `under`, js/ai.js burrower)
        set.placed = placed.map(function (u) { return u.kind + '@' + u.x + ',' + u.y; });
        set.seat = { hidden: 0, aloft: 0, under: placed.filter(function (u) { return u.under; }).length }; // (as seated, before anyone's turn)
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

  // ---------------------------------------------------------------- SECOND LAMP: the stage-swap and the chandlery
  // The realm (TarlynsPit/wiki/solskaft.md): "Second Lamp: a manned outpost, never abandoned" (CANON 09-26d, his "The second lamp just an outpost that wasn't
  // abandoned"); "Its cistern runs; a drainage cut below it, under a weighted grate; roster slates on its wall. Its garrison ... Thyra Silversands and three"; THE THREE,
  // NOT IDENTICAL (CANON 10-14): "SECOND LAMP -- the stage-swap and the chandlery: the midpoint of a four-day haul is where the haul swaps teams ... the haulage depot,
  // not only a watch; the running cistern (trough, washing, the drain and its grate); Gudrun's Lamp Stores (rope, oil, torches, lantern, simples -- a carter's shop
  // exactly); the tallow for all three lamps broken into lamp-lots here; spare wheels and the road's one wheelwright's bench; cots for two teams as well as the watch;
  // its circle small"; THE STATION OF NINE: "the cook -- at Second Lamp, Gudrun". The circle: his 12-02 "circle location can vary by each, recommend", the desk's
  // recommendation in this seat's brief and his 12-10 "road leans are good" -- "SECOND ... at road grade in the bay's cart-turning space".
  // The floor (40 x 34): the made road x 24-27 north through the widened bay (x 16-35, y 7-25: wider than First Lamp's -- two carts abreast and the turning space east of
  // the road); off the bay's west side, three rooms: the barrack-cut (x 3-13, y 7-13: the watch's cots and the crews', the hearth), Gudrun's store-cut (x 5-13, y 15-19:
  // her counter, the tallow in lamp-lots, the wheelwright's bench) and the cistern room (x 5-13, y 21-25: the running cistern, the weighted grate). Leg two's fourth seal
  // in the road's neck south of the bay. Laid from stock as First Lamp is (lampbay-1210's three tables, HW.FIT / HW.FACES / HW.DRESSED); the cutters' hwlamp_p1 and the
  // stores sheet (art-wanted 124, 125) take these squares by an HW.FIT line each once the desk lands them
  Object.assign(HW.ROWS, {
    hw_lamp2: [
    '#######################.====.###########', '#######################.====.###########', '#######################.====.###########', '######################..====..##########',
    '######################..====..##########', '######################..====..##########', '######################..====..##########', '###==y=y=y=y=y##kkk=================####',
    '###===========##k===================####', '###y==========##====================####', '###=================================####', '###y==========##====================####',
    '###===========##====================####', '###y=y=y=y=y=y##====================####', '################====================####', '#####=========##====================####',
    '#####=========##====================####', '#####===============================####', '#####=========##====================####', '#####=========##====================####',
    '################====================####', '#####=========##====================####', '#####=~~~=====##====================####', '#####=~~~===========================####',
    '#####=~~~=====##====================####', '#####=========##====================####', '######################..====..##########', '######################..====..##########',
    '######################..====..##########', '######################..====..##########', '######################..====..##########', '#######################.====.###########',
    '#######################.====.###########', '#######################.====.###########'
    ]
  });
  HW.STATIONS.hw_lamp2 = 1;
  // GUDRUN BETWEEN HER COUNTER AND ITS BACK SHELF (2026-12-19, the road seat road-1219; his note of 12-11 on the card eyes-hw-lamp2-1210: "Does Gudrun's counter in her
  // store-cut read right? No: she should be between them on a stool or something? code drawn and not props?"). Not code: it is Sólskaft's quartermaster's counter from
  // stock (skstreet_p1 quartermaster_counter_x), one piece that is a counter and a back shelf with a keeper's gap between them, laid whole in front of her square -- so
  // she stood behind both with her hat showing. She keeps her square (9,16: the rules', her talk's) and is DRAWN in the gap, a little up as on a stool (js/ui.js
  // `drawAt`, `lift`; no bob, no bar: `onCounter`), the piece drawn round her -- the whole of it before her, the counter's front again after (js/highway.js `split`)
  HW.GUDRUN_SEAT = { drawAt: [9.62, 16.78], lift: 9, split: [26, 18, 17] };
  HW.SEALS.hw_lamp2 = [[22, 28, 'whole'], [16, 9, 'slate']];
  HW.STATION2 = { tower: [17, 9], slate: [16, 9], circle: { at: [32, 20], sheet: 'zodiacwheel3_p1', state: 'flush' }, hearth: [3, 8], names: [30, 7], litters: [32, 7], counter: [9, 17], grate: [11, 24] };
  HW.ROOMS.hw_lamp2 = [[3, 7, 13, 13, 'the barrack-cut'], [5, 15, 13, 19, 'Gudrun\'s stores'], [5, 21, 13, 25, 'the cistern room']];
  HW.DRESSED.hw_lamp2 = [1, 6, 37, 26];
  var WS = 'workedstone_p1', CT = 'skcart_p1', FN = 'skfun_p1', LG = 'sklodge_p1', ST = 'skstreet_p1', AS = 'skassay_p1';
  var FIRE = ['hearth_x_lit_01', 'hearth_x_lit_02', 'hearth_x_lit_03', 'hearth_x_lit_04'], KEPT = ['kept_lamp_01', 'kept_lamp_02', 'kept_lamp_03', 'kept_lamp_04'];
  HW.FACES.hw_lamp2 = { 'L:20,6': [ST, 'watch_slate_x'], 'L:21,6': [ST, 'watch_slate_x'], 'L:30,6': [FN, 'name_wall_x_repeat'], 'L:31,6': [FN, 'name_wall_x_short_row'],
    'L:4,6': [LG, 'crockery_shelf_x'], 'L:8,6': [ST, 'spear_rack_x'], 'R:4,17': [CT, 'ledger_lamp_rack_y'] };
  HW.FIT.hw_lamp2 = [
    // the lamp-house corner: the tallow store at the tower's foot, the down-cart drawn up at it
    { id: 'tallow1', k: CT, cells: ['crate_tall'], at: [16, 7] }, { id: 'tallow2', k: CT, cells: ['barrel'], at: [17, 7] }, { id: 'tallow3', k: CT, cells: ['barrel'], at: [18, 7] }, { id: 'tallow4', k: CT, cells: ['crate_low'], at: [16, 8] },
    { id: 'cartUp', k: CT, cells: ['hand_cart_x_loaded'], at: [19, 8], foot: [2, 1], stand: 'a hand cart' },
    // the stage-swap: two carts turned out east of the road, one loaded for the down-haul, one empty for the up -- where the hauls change crews
    { id: 'cartDown', k: CT, cells: ['hand_cart_y_loaded'], at: [34, 9], foot: [1, 2], stand: 'a hand cart' }, { id: 'cartHalt', k: CT, cells: ['hand_cart_y_empty'], at: [34, 13], foot: [1, 2], stand: 'a hand cart' },
    // the barrack-cut: the hearth, the table
    { id: 'hearth', k: LG, cells: FIRE, fps: 6, at: [3, 7], wall: true, stand: 'the hearth' },
    { id: 'table', k: LG, cells: ['table'], at: [7, 10], stand: 'the table' }, { id: 'stool1', k: LG, cells: ['stool_square'], at: [8, 10], stand: 'a stool' }, { id: 'stool2', k: LG, cells: ['stool_round'], at: [7, 11], stand: 'a stool' },
    // Gudrun's stores: her counter across the room, the tallow in lamp-lots behind it, the chest, the wheelwright's bench at the back
    { id: 'counter', k: ST, cells: ['quartermaster_counter_x'], at: [9, 17], foot: [2, 1], stand: 'the counter', split: HW.GUDRUN_SEAT.split }, // (drawn round her: js/highway.js `split`)
    { id: 'lot1', k: CT, cells: ['crate_tall'], at: [5, 15] }, { id: 'lot2', k: CT, cells: ['barrel'], at: [6, 15], stand: 'a cask of tallow' }, { id: 'lot3', k: CT, cells: ['crate_low'], at: [7, 15], stand: 'a crate of lamp-lots' }, { id: 'lot4', k: CT, cells: ['barrel'], at: [5, 16], stand: 'a cask of tallow' },
    { id: 'chest', k: LG, cells: ['chest'], at: [13, 15], stand: 'the stores\' chest' },
    { id: 'wheelBench', k: ST, cells: ['guardroom_bench_x'], at: [6, 19], foot: [2, 1], stand: 'the wheelwright\'s bench' }, { id: 'anvil', k: CT, cells: ['anvil'], at: [5, 19], stand: 'an anvil' },
    { id: 'keptStore', k: FN, cells: KEPT, fps: 5, at: [13, 19], stand: 'a kept lamp', light: 10 },
    // the water: the trough in the bay, its grate; the cistern room's kept lamp and the weighted grate over the drainage cut
    { id: 'trough1', k: ST, cells: ['water_trough_x'], at: [18, 23], stand: 'the trough' }, { id: 'trough2', k: ST, cells: ['water_trough_x'], at: [19, 23], stand: 'the trough' }, { id: 'grateBay', code: 'grate', at: [20, 23] },
    { id: 'keptCistern', k: FN, cells: KEPT, fps: 5, at: [13, 21], stand: 'a kept lamp', light: 10 }, { id: 'grate', code: 'grate', at: [11, 24] },
    // lit lamp brackets on the bay's walls
    { id: 'bracketW', k: WS, cells: ['lamp_bracket_x_lit'], fps: 6, at: [19, 7], wall: true, light: 15 }, { id: 'bracketE', k: WS, cells: ['lamp_bracket_x_lit'], fps: 6, at: [34, 7], wall: true, light: 15 },
    { id: 'bracketDoors', k: WS, cells: ['lamp_bracket_y_lit'], fps: 6, at: [16, 14], wall: true, light: 15 }, { id: 'bracketDoors2', k: WS, cells: ['lamp_bracket_y_lit'], fps: 6, at: [16, 20], wall: true, light: 15 }
  ];
  // the people (THE STATION OF NINE as the evening finds it: the warden, one file standing, the lamp-keeper, and Gudrun, who is the stores and the cook; the other files
  // out on the leg and asleep -- and Halldor's six two days up the north cut). Thyra and Gudrun on the art desk's own sheets (thyra_p1, gudrun_p1; pt_thyra, pt_gudrun)
  HW.FOLK2 = [
    { id: 'thyra', at: [21, 12], dir: 'right', kind: 'trooper', sheet: 'thyra_p1', job: 'Thyra Silversands, the warden' },
    { id: 'hw2trooper1', at: [25, 18], dir: 'down', kind: 'trooper', sheet: 'trooper_p1', job: 'A trooper of the file' },
    { id: 'hw2trooper2', at: [31, 11], dir: 'left', kind: 'trooper', sheet: 'trooper_p1', job: 'A trooper of the file' },
    { id: 'hw2trooper3', at: [28, 23], dir: 'up', kind: 'trooper', sheet: 'trooper_p1', job: 'A trooper of the file' },
    { id: 'lampkeeper2', at: [18, 10], dir: 'right', kind: 'trooper', sheet: 'folkdwarf_lampkeeper_p1', job: 'The lamp-keeper' },
    { id: 'gudrun', at: [9, 16], dir: 'down', kind: 'trooper', sheet: 'gudrun_p1', job: 'Gudrun Tallowmark' }
  ];
  Object.assign(HW.WHO, {
    thyra: { name: 'Thyra Silversands', sheet: 'pt_thyra', side: 'right' }, gudrun: { name: 'Gudrun Tallowmark', sheet: 'pt_gudrun', side: 'right' },
    lampkeeper2: { name: 'The lamp-keeper', sheet: 'pt_dwarf', side: 'right', row: 'lampkeeper' },
    hw2trooper1: { name: 'A trooper of the file', sheet: 'pt_dwarf', side: 'right', row: 'trooper' }, hw2trooper2: { name: 'A trooper of the file', sheet: 'pt_dwarf', side: 'right', row: 'trooper' },
    hw2trooper3: { name: 'A trooper of the file', sheet: 'pt_dwarf', side: 'right', row: 'trooper' }
  });
  // THEIR WORDS (the seat's drafts, RULED 09-24 the drafts stand; invented.json hw2-lamp2-words-1210). Thyra's first line is the first game's (deep.thyra1). The
  // lamp-keeper and a trooper carry on First Lamp's faint foreshadowing (his 12-02 "use them for faint foreshadowing ... properly scripted don't quote"): the far light
  // put out by a hand, never named
  HW.WORDS2 = {
    thyra: [R.say8('deep.thyra1'), 'Two crews bedded here when there was ore. Now it is the watch and Gudrun, and we hold it the same. Held, and never not held.'],
    hw2trooper1: ['On the bay. The road comes through us both ways, so we watch it both ways.'],
    hw2trooper2: ['We walk the leg in twos now. It used to be one dwarf and a lamp.'],
    hw2trooper3: ['Four seals on this leg: three in the rock south of here, and ours by the door. The cavern never took one. You saw why.'],
    lampkeeper2: ['Tallow for all three lamps comes through this bay and is broken here. First gets its lots up the road, Third gets them down it. I keep this one, and I count the other two.', 'Our far light, the one on the causeway side, went out twice this month. The wick was pinched, not burnt down. I have stopped trimming it short. It has not helped.']
  };
  L2.arrive2 = 'A light ahead, and then two: the tower, and under it a bay twice the width of First Lamp\'s, carts turned out either side of the road. Second Lamp. Held, and never not held.';
  L2.hearth2 = 'The barrack-cut\'s hearth, banked for the night. Cots for the watch along the walls, and past them cots for two crews of hauliers, made up and not slept in.';
  L2.slate2 = 'The seal-ledger: a slate by the tower with four marks chalked on it, one for each seal on the leg back to First Lamp. Four pale.';
  L2.tower2 = 'The lamp tower, dwarf-cut stone up into its own shaft, the open lamp at the top bright down the road both ways. It has not been dark in any season anyone here has served.';
  L2.tallow2 = 'The tallow store at the tower\'s foot, the biggest on the road: what the three lamps burn comes down to this bay in casks and leaves it in lots.';
  L2.roster = 'The roster slates: the watch in three columns -- standing, walking, asleep -- chalked and rechalked till the slate is grey. Beside them two more, headed UP-HAUL and DOWN-HAUL, with nothing in either.';
  L2.names2 = 'A line of names cut into the bay\'s wall: the dead of this lamp. Fewer than at First Lamp, and the newest of them is not new.';
  L2.litters2 = 'Litters racked against the wall, poles and hide. One is down off the rack and leaning ready by the road.';
  L2.cartDown = 'A hand cart loaded for the down-haul and roped, its shafts toward Third Lamp. The crew that would draw it is two days up the north cut with Halldor.';
  L2.cartHalt2 = 'An empty cart turned out for the up-haul. This is where the hauls change hands: two days\' draw to either end from here, and back.';
  L2.cartUp2 = 'A cart of casks drawn up at the tallow store, half unloaded. Two shafts and no harness: dwarves draw the carts on this road.';
  L2.trough2 = 'The trough at the bay, and it runs: water in at one end from the cistern behind the wall, out at the other down a grate. The only running water on the road.';
  L2.cistern = 'The cistern. Seep-water comes down the back wall into a cut basin, over a lip and away under the floor: clear, cold, and never still.';
  L2.grate2 = 'The drain\'s grate: iron bars over the drainage cut, and two dressed blocks chained down on top of them. The blocks are newer than the grate. Under them, something drips.';
  L2.lots = 'Tallow in lamp-lots: a cask broken down with a wire into blocks, each weighed, wrapped and chalked ONE, TWO or THREE for the lamp it burns at.';
  L2.wheelBench = 'The road\'s one wheelwright\'s bench: spokes and felloes racked over it, a hub half-turned in the vice. There is dust on the hub.';
  L2.rack = 'A rack of ledger-lamps on the wall behind the counter, hooded, each with the balance beam stamped on its cap. Not for sale.';
  L2.counter = 'Gudrun Tallowmark\'s counter: rope in coils, oil in stoppered horn, torches by the bundle, and a box of twisted paper spills that smell of bitter herbs.';
  L2.wheel2 = 'Set flush in the paving of the bay\'s turning space, a wheel of signs three paces across: the lamp\'s circle. A cart-halt and a circle want the same clear stone.';
  L2.wheel2Lit = 'The wheel in the bay\'s turning space stands a hand above the paving, its signs lit: the lamp\'s circle, awake.';
  L2.wheel1Lit = 'The wheel in the rune-room\'s floor stands risen, its signs lit.';
  // THE ARRIVAL, AND PYRO'S UNHAPPINESS (the story build lane's C: "if the party walks on to Second Lamp before pyroArrived -> pyroUnhappy: he comes through Second
  // Lamp's circle instead (Thyra spins it), his greeting is the cold one (the seat drafts)"; his 10-13 "pyro says 'meet me at the first lamp' - if they don't stick
  // around there until he shows up (they get to lamp 2 first - he won't be happy)"). With the king walking: Thyra's report to him -- the first game's deep.thyraReport and
  // deep.pyroPinned, re-cut for the lane's E ("Move the north cut past Second Lamp": the first game's "back along the road" and "back the way we came a little" would
  // send the player the wrong way) -- and heardPinned. The north cut itself is E's, past the lamp: not built on this leg. Drafts: invented.json hw2-arrive-1210
  HW.ARRIVE2 = {
    report: ['"Thyra Silversands, Second Lamp. My king."', '"Halldor took six up the north cut, just past the lamp, after something that came through the wall and wasn\'t there when he got to it. Two days. A runner came back with half a word: pinned."'],
    pinned: '"Then we go and unpin him. The north cut is a morning\'s work, and it is not this evening\'s. Rest first; he\'s held two days, he\'ll hold one more night."',
    alone: ['The warden of Second Lamp stands in the road with her arms folded. She is not looking at you. She is looking at the wheel in the floor of the bay.', '"Thyra Silversands, Second Lamp. You\'ll be the four. Word came down the lamps ahead of you: you were to wait at First."'],
    spin: 'She takes a lot of silvered chalk from the station\'s store and casts it across the wheel, and the stone wakes. A dwarf steps out of the light with a mace in each hand. He does not look round the bay. He looks at you.',
    cold: ['"I said the first lamp. I stood in Ulf\'s bay and counted the cots, and none of them had you in it."', '"So: you walk fast, and you don\'t listen. I can use one of those. We\'ll see about the other on the way down."']
  };
  HW.arrive2 = function* (B) {
    var flags = B.roam.flags; if (flags.lamp2Met) return;
    flags.lamp2Met = 1; D.sfx('popup');
    var alone = !flags.pyroArrived && !HW.kingWalks(B), A = HW.ARRIVE2;
    if (alone) { flags.pyroUnhappy = 1; flags.pyroArrived = 1; flags.pyroLeads = 1; flags.lamp2circle = 1; }
    yield* HW.scene(B, { name: 'Thyra Silversands', what: 'in the bay' }, function* (sc) {
      if (alone) {
        yield sc.narr([A.alone[0]]); yield sc.by(HW.WHO.thyra, [A.alone[1]], 'stern');
        yield sc.narr([A.spin]); yield sc.by(HW.WHO.pyro, A.cold, 'stern');
        yield sc.narr([R.say8('deep.pyroJoins')]);
      }
      yield sc.by(HW.WHO.thyra, A.report, 'reporting'); yield sc.by(HW.WHO.pyro, [A.pinned], 'grave');
    });
    flags.heardPinned = 1;
    if (alone) { M.guestIn(B, 'pyro'); var t = B.roam.token; yield* M.go(B, HW.LAMP2, [t.x, t.y], B.roam.fw ? B.roam.fw.slice() : [0, -1], [], null, { quiet: true }); } // (the floor laid again: the wheel lit)
  };
  // SECOND LAMP'S NIGHT (the story build lane's I; the story-review lane 6.8, "SECOND LAMP'S NIGHT -- the stage-swap (first pass, with the king)", its six beats: the
  // lots, the haul, the measure, the report, the seal to the Doors road, the silence; his 11-19 "give it to Gudrun, cut the file leader"). "Each is short -- four to six
  // lines, one answer-choice at most, nothing of the vigil in any dwarf's mouth": six boxes, no choice. The lines quoted in 6.8 are kept verbatim ("We still break the
  // lots. A lamp that gutters at Second gutters at all three."; "There were two crews bedded here when there was ore. Now there's us, and the cots."; "You went under
  // it. I'd have gone round. I'm older."; "There's a way through to the Doors road off this leg. Sealed before my season; the marks on it are older than the road.";
  // "Decline."); the rest the seat's drafts, invented.json hw2-night2-1210. The measure's line by which way they went (wentUnder / wentRound) and whether he drew the
  // second mace on the leg (measureDrawn). Once a pass (night2a); the muster's pass with Brann and Hedda (night2b) is the muster's seat's
  HW.NIGHT2 = {
    flag: 'night2a',
    lots: 'Gudrun Tallowmark breaks tallow at the hearth while they talk: a block cut into lots with a wire, each lot weighed in her hand and set down on the board.',
    gudrun: ['"Charcoal, timber, salt, tallow, rope, bone-ash. That is what comes down. Nothing has gone up in seventy years. We still break the lots. A lamp that gutters at Second gutters at all three."', '"Two days\' haul to either end from here. There were two crews bedded here when there was ore. Now there\'s us, and the cots."'],
    under: '"You went under it. I\'d have gone round. I\'m older."',
    round: '"You went round it. So would I have. It will still be hanging there when the carts come back, and somebody will have to go under it then."',
    neither: '"A leg of my road, and you are all at the other end of it. That is the first thing I ask of anyone."',
    drawn: '"And I had the second mace out, on my own road. I count that."',
    held: '"I kept one mace on my belt the whole leg. I count that too."',
    seal: '"There\'s a way through to the Doors road off this leg. Sealed before my season; the marks on it are older than the road."',
    silence: 'A trooper by the door starts on why the road closed. Thyra does not turn her head. "Decline." The fire is quiet a beat too long.',
    plain: ['Thyra banks the hearth herself and takes the cot nearest the door.', '"The watch has the bay. Sleep."']
  };
  HW.night2 = function* (B) {
    var flags = B.roam.flags, N = HW.NIGHT2; if (flags[N.flag]) return;
    flags[N.flag] = 1; var king = HW.kingWalks(B); HW.night2Last = { king: king, way: flags.wentUnder ? 'under' : flags.wentRound ? 'round' : 'neither', drawn: !!flags.measureDrawn };
    yield* HW.scene(B, { name: 'Thyra Silversands', what: 'at the hearth', title: 'SECOND LAMP, AT THE HEARTH' }, function* (sc) {
      if (!king) { yield sc.narr([N.plain[0]]); yield sc.by(HW.WHO.thyra, [N.plain[1]], 'attentive'); return; }
      yield sc.narr([N.lots]); yield sc.by(HW.WHO.gudrun, [N.gudrun[0]], 'attentive'); yield sc.by(HW.WHO.gudrun, [N.gudrun[1]], 'attentive');
      yield sc.by(HW.WHO.pyro, [flags.wentUnder ? N.under : flags.wentRound ? N.round : N.neither, flags.measureDrawn ? N.drawn : N.held], 'attentive');
      yield sc.by(HW.WHO.thyra, [N.seal], 'worried');
      yield sc.narr([N.silence]);
    });
  };
  HW.hearth2 = function* (B) {
    var a = yield { prompt: { who: B.roam.token, title: 'THE HEARTH', lines: R.wrap([L2.hearth2]), opts: [{ label: 'SLEEP HERE', value: 0 }, { label: 'NOT YET', value: 1 }] } };
    if (a !== 0) return;
    yield* HW.night2(B);
    yield* M.sleep(B);
  };
  // GUDRUN'S LAMP STORES (the realm: "Gudrun Tallowmark ... rope, oil, torch, lantern, simples, and the calling herbs at 50 sp -- the road's one shop"; content/shops.json
  // lamp2, with the Lamp-Charge since 12-10: the story build lane's H, "lampcharge (50 gp ...) on the quartermaster's counter and in Gudrun's stores"). A shop keeps its
  // screen, the floor behind its counter (his 12-09 "with exception for shops I guess?"; js/counter.js C.talkBack, 12-10): js/counter.js C.talk, her face pt_gudrun
  var Cn = D.counter;
  if (Cn && Cn.VENDORS && !Cn.VENDORS.gudrun) { Cn.VENDORS.gudrun = { sheet: 'pt_gudrun', shop: 'lamp2', name: 'Gudrun Tallowmark' }; }
  HW.gudrun = function* (B) { if (Cn && Cn.talk) { yield* Cn.talk(B, 'gudrun'); return; } B.card(R.wrap(['{y}Gudrun Tallowmark{/}', ((DS.DATA.shops || {}).lamp2 || {}).greeting || '']), 300); yield 20; };

  // ---------------------------------------------------------------- THE CIRCLES' ROAD BETWEEN THE LAMPS, AND THE LAMP-CHARGE (the story build lane's H)
  // RULED 10-14, Griz: "Approve runework circles and no free ride. A Ledger Lamp holds 3 charges - lamp warden can use ingredients without ledger lamp, lamp needs
  // ingredients to recharge (50gp for 3 charges)". The realm page: "no free ride -- a crossing eats one charge of a Ledger-Lamp or one lot of the ingredients (50 gp)
  // ... a warden spins a circle from the station's store with no lamp at all". E on a lamp's wheel: TO <LAMP>, for each other lamp the party has stood at whose wheel
  // answers (First Lamp's once Ingrith has woken it; Second Lamp's, a held station's, whenever asked) -- a charge of the Ledger-Lamp the spin (the line says what is
  // left); with no charge, or no lamp, the station's warden spins it from the store for a lot, fifty gold (the seat's reading, asked: the lane's H reads "a warden's
  // spin, free"; the realm page and his "no free ride" say the lot is paid). The crossing itself is a minute: no hours spent. No wheel is placed in Sólskaft yet: asked.
  // THE LAMP-CHARGE (content/items.json lampcharge, 50 gp): used from the pack on a floor (js/roam.js R.menuAct) it fills the Ledger-Lamp to three
  HW.LAMPS = {
    1: { key: 'hw_lamp1', at: [7, 19], face: [1, 0], name: 'FIRST LAMP', reached: 'lamp1', lit: 'lamp1circle', needsLit: true, warden: 'Ulf', npc: 'ulf' },
    2: { key: 'hw_lamp2', at: [32, 20], face: [-1, 0], name: 'SECOND LAMP', reached: 'lamp2', lit: 'lamp2circle', needsLit: false, warden: 'Thyra', npc: 'thyra' }
  };
  HW.LOT = 500; // (silver: the lot of chalk and ink -- SRD 5.1 Teleportation Circle, srd/spells/level-5.md: "M (rare chalks and inks infused with precious gems with 50 gp, which the spell consumes)")
  // THE WARDEN SPINS IT, AND IS PAID (2026-12-19, the road seat road-1219; his notes of 12-11 on the card eyes-hw-wheel-1210: "Do the wheel's prompt and its choices
  // read right? No: make them talk to a person that does it (and pay them) if they don't have the charged lantern"; "With the lamp spent, is fifty gold for the warden's
  // spin right? No: i think that's spell component cost? should be in SP though"). It is the spell's component (above), and the game's coin is silver: FIVE HUNDRED
  // SILVER, said so. With a charge in the Ledger-Lamp the wheel answers E as before. With none -- the lamp spent, or no lamp -- the wheel's own word sends them to the
  // station's warden, and the spin is in the warden's talk: Thyra's (js/highway2.js T.fire) and Ulf's (js/highway.js hwulf), the ask on their own faces, the silver
  // paid to them, then the crossing. Drafts: invented.json hw-warden-spin-1219
  HW.WARDEN_SPIN = {
    ask: '"The wheel? With no charge in a lamp it takes a lot out of the station\'s store, chalk and ink, and the wheel eats the lot. Five hundred silver, in the ledger. Where to?"',
    poor: '"The wheel takes a lot of chalk and ink out of the store, and it eats the lot: five hundred silver. Come back when you have it."',
    paid: ' takes the silver and writes it in the ledger, then casts a lot of silvered chalk from the station\'s store across the wheel.',
    // (RULED 2026-12-19, Griz, relayed by the lanes desk: "Yeah, people/party without a lamp have to pay the component cost - when they have the ledger lamp they
    // maintain charges or not without the person, person can nod/acknowledge lantern carriers and those that can go without paying (like King and Ingrith at best) -
    // confirm SRD spell component price/use charge". So: a charged Ledger-Lamp is the party's own business at the wheel, and the warden only nods at it. The king or
    // Ingrith walking along made it free till 2027-01-01: RE-RULED 2026-12-20, Griz: "King and Ingrith alone, they can bring the party. If player is doing it (not done
    // for story) - would still charge the group for the spin up when ingrith and the king are walking with them". So a spin the PLAYER asks for costs the lot in any
    // company; the story's own crossings (js/pinned.js HW.bringHome, js/skycall.js SC.wheelUp) never come through the ask, and cost nothing)
    nod: '"You carry the ledger\'s lamp, and it has a charge in it. The wheel is yours to spin. You don\'t need me for it."'
  };
  // THE CROSSING SHOWN (2026-12-20, the road seat bridge-1219). Asked by the lanes desk "Second Lamp's wheel still says and does not show. Play it with figures too?",
  // his answer: "5 yes" -- after his notes of 12-20, "it reads instead of animates", "he doesn't actually arrive through the wheel portal". Both lamps' wheels, both
  // ways of spinning them (a charge of the Ledger-Lamp at the wheel; the warden's spin from his talk), with js/highway.js's pieces (SHOWN, NOT SAID: HW.figWalk,
  // HW.wheelWake): when the spin is the warden's, the warden walks from the post to the wheel's edge; the party walks onto the wheel's hub (no step of it counted: a
  // beat); the wheel rises out of the floor and turns; then the other lamp's floor, where the wheel they stand on turns as they come out of it (HW.arriveSpin, played
  // by the floor's first drawn frame). "The light stands up off the floor like water and takes you" is not said where it is shown. HW.crossLast: what was played
  HW.crossLast = null; HW.arriveSpin = null; HW.arriveLast = null;
  HW.wheelEdge = function (B, n, u) { // (the nearest square to `u` just outside lamp n's wheel that it can stand on and walk to)
    var here = HW.LAMPS[n], c = B.map && B.map.def && B.map.def.circle, sh = c && D.SHEETS && D.SHEETS[c.sheet], r = Math.floor(((sh && sh.squares) || 5) / 2) + 1, best = null, bl = Infinity;
    for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; var q = [here.at[0] + dx, here.at[1] + dy]; if (!D.grid.canStand(u, q[0], q[1])) continue;
      var pq = q[0] === u.x && q[1] === u.y ? [] : R.walkRoute(u, q); if (pq && pq.length < bl) { bl = pq.length; best = q; }
    }
    return best;
  };
  HW.crossShow = function* (B, n, to, byWarden) {
    var here = HW.LAMPS[n], R0 = B.roam, t = R0.token, S = HW.crossLast = { from: n, to: to, warden: 0, party: 0, woke: false, shown: false };
    if (!here || !R.def || R.def.key !== here.key || !HW.figWalk || !HW.wheelWake) return S;
    var w = byWarden ? B.units.filter(function (u) { return u.npc === here.npc; })[0] : null;
    if (w) { var e = HW.wheelEdge(B, n, w); if (e) { w.hwFig = true; S.warden = yield* HW.figWalk(B, w, e); w.facing = D.spr.facingFor(here.at[0] - w.x, here.at[1] - w.y); } }
    var p = t.x === here.at[0] && t.y === here.at[1] ? [] : R.walkRoute(t, here.at);
    if (p) { for (var i = 0; i < p.length; i++) { yield* R.step(B, t, p[i]); S.party++; } t.anim = 'idle'; t.animT = B.t; t.facing = D.spr.facingFor(here.face[0], here.face[1]); }
    if (t.x !== here.at[0] || t.y !== here.at[1]) return S;
    B.focus(t); S.woke = yield* HW.wheelWake(B); S.shown = !!S.woke;
    if (S.shown) { HW.arriveSpin = HW.LAMPS[to].key; D.sfx('magic'); yield 12; }
    return S;
  };
  HW.wardenNodDue = function (flags, n) { var here = HW.LAMPS[n]; return !!here && (!here.needsLit || !!flags[here.lit]) && HW.charges(flags) > 0 && HW.spinDests(flags, n).length > 0; };
  HW.spinDests = function (flags, n) { return Object.keys(HW.LAMPS).map(Number).filter(function (m) { var d = HW.LAMPS[m]; return m !== n && flags[d.reached] && (!d.needsLit || flags[d.lit]) && (!d.open || d.open(flags)); }); }; // (`open`: a lamp that can be lost -- Third Lamp's, js/highway3n.js HW.lamp3Held)
  HW.wardenSpinDue = function (flags, n) { var here = HW.LAMPS[n]; return !!here && (!here.needsLit || !!flags[here.lit]) && HW.charges(flags) <= 0 && HW.spinDests(flags, n).length > 0; };
  // (the ask, inside the warden's own talk on the open screen: `who` the speaker's face -- HW.WHO -- or null on a screen that is one speaker's already, Ulf's)
  HW.wardenAsk = function* (sc, who, B, n) {
    var flags = B.roam.flags, st = Cn && Cn.state ? Cn.state(B) : null, silver = st ? st.silver() : 0, dests = HW.spinDests(flags, n), W = HW.WARDEN_SPIN;
    if (silver < HW.LOT) { yield who ? sc.by(who, [W.poor], 'attentive') : sc.say([W.poor], 'attentive'); return 0; }
    var labels = dests.map(function (m) { return 'TO ' + HW.LAMPS[m].name + ', ' + HW.LOT + ' SP'; }).concat(['NOT NOW']);
    var a = yield who ? sc.askBy(who, [W.ask], labels, 'attentive') : sc.ask([W.ask], labels, 'attentive');
    return a >= 0 && a < dests.length ? dests[a] : 0;
  };
  HW.wardenSpin = function* (B, n, a, said) { // (`said`: the paying in other words, where no warden is by to take it -- js/skwheel.js SW.slate)
    var flags = B.roam.flags, here = HW.LAMPS[n], to = HW.LAMPS[a], st = Cn && Cn.state ? Cn.state(B) : null; if (!to || !st || st.silver() < HW.LOT) return;
    st.silver(-HW.LOT); flags[here.lit] = 1; flags[to.lit] = 1; HW.wheelLast = { from: n, to: a, paid: 'lot', left: HW.charges(flags) };
    D.sfx('confirm'); B.card(R.wrap([said || here.warden + HW.WARDEN_SPIN.paid]), 300); yield 30;
    var SW = yield* HW.crossShow(B, n, a, true);
    yield* M.go(B, to.key, to.at.slice(), to.face.slice(), SW.shown ? [] : [L2.wheelGo]);
  };
  L2.wheelNowhere = 'Nowhere else you have stood has a wheel that would answer this one.';
  L2.wheelGo = 'The light stands up off the floor like water and takes you. A minute, no more, and other stone is under your boots.';
  HW.charges = function (flags) { return flags.lampGiven ? Math.max(0, flags.ledgerCharges || 0) : 0; };
  HW.wheel = function* (B, n) {
    var flags = B.roam.flags, here = HW.LAMPS[n], st = Cn && Cn.state ? Cn.state(B) : null, silver = st ? st.silver() : 0;
    var lit = !!flags[here.lit], state = here.text ? (lit ? here.textLit : here.text) : n === 1 ? (lit ? L2.wheel1Lit : HW.LINES.circle) : (lit ? L2.wheel2Lit : L2.wheel2);
    if (here.needsLit && !lit) { D.sfx('popup'); B.card(R.wrap([state]), 300); yield 20; return; }
    var dests = HW.spinDests(flags, n);
    if (!dests.length) { D.sfx('popup'); B.card(R.wrap([state, L2.wheelNowhere]), 360); yield 20; return; }
    var ch = HW.charges(flags), lines = [state], opts = [];
    // (no charge: the wheel is the warden's to spin, and the asking and the paying are in the warden's talk -- THE WARDEN SPINS IT, above)
    if (ch <= 0) { D.sfx('popup'); B.card(R.wrap([state, (flags.lampGiven ? 'The Ledger-Lamp is spent. ' : 'You carry no Ledger-Lamp. ') + 'With no charge the wheel is ' + here.warden + '\'s to spin, out of the station\'s store. Ask ' + here.warden + '.']), 360); yield 20; return; }
    lines.push('The Ledger-Lamp holds ' + ch + (ch === 1 ? ' charge' : ' charges') + '. One sets the wheel going.');
    dests.forEach(function (m) { opts.push({ label: 'TO ' + HW.LAMPS[m].name, value: m }); });
    opts.push({ label: 'NOT NOW', value: 0 });
    D.sfx('popup');
    var a = yield { prompt: { who: B.roam.token, title: 'THE WHEEL', lines: R.wrap(lines), opts: opts } };
    if (!a) return;
    var to = HW.LAMPS[a], say;
    flags.ledgerCharges = ch - 1; say = 'You open the Ledger-Lamp\'s hood over the wheel. A charge goes out of it into the stone: ' + (ch - 1) + ' left.';
    flags[here.lit] = 1; flags[to.lit] = 1; HW.wheelLast = { from: n, to: a, paid: 'charge', left: HW.charges(flags) };
    D.sfx('confirm'); B.card(R.wrap([say]), 300); yield 30;
    var SC = yield* HW.crossShow(B, n, a, false);
    yield* M.go(B, to.key, to.at.slice(), to.face.slice(), SC.shown ? [] : [L2.wheelGo]);
  };
  L2.chargeNoLamp = 'Silvered chalk and ink, and no Ledger-Lamp to take them. Keep it for the day you carry one.';
  L2.chargeFull = 'The Ledger-Lamp holds its three charges already.';
  L2.chargeUsed = 'You work the chalk and the ink into the lamp\'s cap the way the warden showed you. The balance beam on it brightens: three charges.';
  HW.lampCharge = function (B) {
    var flags = B.roam.flags, s = (B.inv || []).filter(function (x) { return x.id === 'lampcharge' && x.n > 0; })[0];
    if (!s) return null;
    if (!flags.lampGiven) return L2.chargeNoLamp;
    if (HW.charges(flags) >= 3) return L2.chargeFull;
    s.n--; if (s.n <= 0) B.inv.splice(B.inv.indexOf(s), 1);
    flags.ledgerCharges = 3; D.sfx('buff'); return L2.chargeUsed;
  };
  var menuAct2 = R.menuAct;
  if (menuAct2) R.menuAct = function (B, kind, a, unitOf) {
    if (kind === 'item' && a && a.id === 'lampcharge' && B && B.roam) { var line = HW.lampCharge(B); if (line) { B.card(R.wrap([line]), 240); return true; } }
    return menuAct2.apply(this, arguments);
  };

  // the floor's squares
  HW.FLOORX.hw_lamp2 = function (def, flags) {
    var S2 = HW.STATION2;
    def.tower = S2.tower.slice(); def.circle = { at: S2.circle.at.slice(), sheet: S2.circle.sheet, state: flags.lamp2circle ? 'risen' : S2.circle.state }; def.cots = {};
    def.hud = 'Second Lamp'; def.hwDress = HW.LAMP2;
    flags.lamp2 = 1; // (the first game's flag for Second Lamp reached)
    (def.people || []).forEach(function (p) { var f = HW.folk2Of(p.id); if (f) p.kind = f.kind; });
  };
  HW.folk2Of = function (id) { return HW.FOLK2.filter(function (p) { return p.id === id; })[0] || null; };
  HW.MAPX.hw_lamp2 = function (cx) {
    var S2 = HW.STATION2, sign = cx.sign, t = cx.trig, use = function (id, rect, text) { t.push({ id: id, rect: rect, on: 'use', script: 'hw:sign', text: text }); };
    t.push(sign(S2.slate[0], S2.slate[1], L2.slate2, 'hw2Slate'), sign(17, 10, L2.tower2, 'hw2Tower'), sign(S2.names[0], S2.names[1], L2.names2, 'hw2Names'), sign(31, 7, L2.names2, 'hw2NamesE'),
      sign(S2.litters[0], S2.litters[1], L2.litters2, 'hw2Litters'), sign(20, 7, L2.roster, 'hw2Roster'), sign(21, 7, L2.roster, 'hw2RosterE'));
    use('hw2Tallow', [17, 7, 2, 1], L2.tallow2); use('hw2TallowW', [16, 7, 1, 2], L2.tallow2); use('hw2CartUp', [19, 8, 2, 1], L2.cartUp2);
    use('hw2CartDown', [34, 9, 1, 2], L2.cartDown); use('hw2CartHalt', [34, 13, 1, 2], L2.cartHalt2);
    use('hw2Trough', [18, 23, 2, 1], L2.trough2); use('hw2Cistern', [6, 22, 3, 3], L2.cistern); use('hw2Grate', [S2.grate[0], S2.grate[1], 1, 1], L2.grate2);
    use('hw2Lots', [5, 15, 3, 1], L2.lots); use('hw2LotsW', [5, 16, 1, 1], L2.lots); use('hw2WheelBench', [5, 19, 3, 1], L2.wheelBench); use('hw2Rack', [5, 17, 1, 1], L2.rack);
    t.push({ id: 'hw2Counter', rect: [S2.counter[0], S2.counter[1], 2, 1], on: 'use', script: 'hw2:gudrun' });
    t.push({ id: 'hw2Hearth', rect: S2.hearth.concat([1, 1]), on: 'use', script: 'hw2:hearth' });
    t.push({ id: 'hw2Wheel', rect: [S2.circle.at[0] - 1, S2.circle.at[1] - 1, 3, 3], on: 'use', script: 'hw2:wheel', n: 2 });
    if (!cx.flags.lamp2Met) t.push({ id: 'hw2ArriveS', rect: [22, 25, 8, 1], on: 'step', script: 'hw2:arrive' }, { id: 'hw2ArriveN', rect: [22, 7, 8, 1], on: 'step', script: 'hw2:arrive' });
    t.push({ id: 'hw2PyroRoad3', rect: [29, 9, 5, 7], on: 'step', script: 'hw2:pyroRoad', n: 3, cond: '!flag:pyroRoad3' }); // (among the carts at the stage-swap: what the road was for)
    (HW.FIT.hw_lamp2 || []).forEach(function (f) { if (f.light) cx.lights.push({ id: 'hwfit2_' + f.id, kind: 'map', x: f.at[0], y: f.at[1], bright: f.light, dim: f.wall ? f.light * 3 : f.light, color: 'fire', flame: true }); });
    cx.lights.push({ id: 'lamptower2', kind: 'map', x: S2.tower[0], y: S2.tower[1], bright: 30, dim: 30, color: 'fire', flame: true }, { id: 'hearth2', kind: 'map', x: 3, y: 7, bright: 10, dim: 10, color: 'fire', flame: true });
    cx.npcs = HW.FOLK2.filter(function (p) { return !p.when || p.when(cx.flags); }).map(function (p) { return { id: p.id, x: p.at[0], y: p.at[1], look: p.id, dir: p.dir }; });
  };
  // (First Lamp's wheel answers too: E on it)
  HW.MAPX.hw_lamp1 = function (cx) { cx.trig.push({ id: 'hw1Wheel', rect: [5, 17, 5, 5], on: 'use', script: 'hw2:wheel', n: 1 }); };
  Object.assign(HW.USE_NAMES, { hw2Slate: 'the seal-ledger', hw2Tower: 'the lamp tower', hw2Names: 'the names', hw2NamesE: 'the names', hw2Litters: 'the litters', hw2Roster: 'the roster slates', hw2RosterE: 'the roster slates',
    hw2Tallow: 'the tallow store', hw2TallowW: 'the tallow store', hw2CartUp: 'the hand cart', hw2CartDown: 'the loaded cart', hw2CartHalt: 'the empty cart', hw2Trough: 'the trough', hw2Cistern: 'the cistern', hw2Grate: 'the weighted grate',
    hw2Lots: 'the lamp-lots', hw2LotsW: 'the lamp-lots', hw2WheelBench: 'the wheelwright\'s bench', hw2Rack: 'the ledger-lamps', hw2Counter: 'Gudrun\'s counter', hw2Hearth: 'the hearth', hw2Wheel: 'the wheel', hw1Wheel: 'the wheel' });
  HW.WHEREX.hw_lamp2 = function (t) {
    if (t.x <= 13 && t.y <= 13) return 'the barrack-cut';
    if (t.x <= 13 && t.y >= 15 && t.y <= 19) return 'Gudrun\'s stores';
    if (t.x <= 13 && t.y >= 21) return 'the cistern room';
    return t.y >= 7 && t.y <= 25 ? (t.x >= 29 ? 'the stage-swap' : 'the bay') : 'the made road';
  };
  M.FLOORS[HW.LAMP2] = { src: HW.LAMP2, own: true, map: HW.map(HW.LAMP2), door: HW.LAMP2, place: 'Second Lamp', sub: 'the stage-swap and the chandlery', save: true, clock: true, iso: true,
    rate: { squaresPerHour: 500, fightHours: 0.25 }, phase: function () { return 'dark'; }, phaseLine: function () { return ''; },
    gates: { south: [25, 32, [0, -1]], north: [25, 1, [0, 1]], bay: [25, 16, [0, -1]] } };
  var W2 = D.world;
  if (W2 && W2.DOORS) { W2.DOORS[HW.LAMP2] = { roam: HW.LAMP2, gates: { bay: [0, 1] } }; if (W2.APPROACH) W2.APPROACH[HW.LAMP2] = { mi: 4, z: Infinity }; } // (THE WORLD's door with no site of its own, as First Lamp's: RULED 12-09, "a save at First Lamp, where the station's beds are" -- the same reading at Second)
  HW.SCRIPTS2 = HW.SCRIPTS2 || {};
  HW.SCRIPTS2['hw2:gudrun'] = function* (B) { yield* HW.gudrun(B); };
  HW.SCRIPTS2['hw2:hearth'] = function* (B) { yield* HW.hearth2(B); };
  HW.SCRIPTS2['hw2:wheel'] = function* (B, trig) { yield* HW.wheel(B, trig.n); };
  HW.SCRIPTS2['hw2:arrive'] = function* (B) { yield* HW.arrive2(B); };
  // the people: their figures and their words (js/highway.js's way at First Lamp)
  var people2 = T.people;
  T.people = function (B) {
    people2.apply(this, arguments);
    var def = R.def; if (!def || def.key !== HW.LAMP2) return;
    var want = [];
    B.units.forEach(function (u) { var f = typeof u.npc === 'string' && HW.folk2Of(u.npc); if (!f) return; u.sheet = f.sheet; u.name = f.job; want.push(f.sheet);
      if (u.npc === 'gudrun') { var gs = HW.GUDRUN_SEAT; u.drawAt = { x: gs.drawAt[0], y: gs.drawAt[1] }; u.lift = gs.lift; u.onCounter = true; u.holdFacing = true; u.facing = D.spr.facingFor(0, 1); } }); // (on her stool between the counter and its shelf, facing her custom: HW.GUDRUN_SEAT)
    if (want.length && D.spr && D.spr.prefetch) D.spr.prefetch(want);
  };
  var fire2 = T.fire;
  T.fire = function* (B, trig) {
    var def = R.def, f = def && def.key === HW.LAMP2 && trig.town === 'talk' ? HW.folk2Of(trig.npc) : null;
    if (!f) { yield* fire2.apply(this, arguments); return; }
    var u = B.units.filter(function (x) { return x.npc === trig.npc; })[0], t = B.roam.token, flags = B.roam.flags;
    if (u && !u.holdFacing) u.facing = D.spr.facingFor(t.x - u.x, t.y - u.y);
    if (trig.npc === 'gudrun') { yield* HW.gudrun(B); return; }
    if (trig.npc === 'thyra' && !flags.lamp2Met) { yield* HW.arrive2(B); return; } // (her report, if the party came into the bay some way that missed it -- by the wheel)
    if (trig.npc === 'thyra' && !flags[HW.NIGHT2.flag] && M.night(M.hourNow(R.q, B))) { yield* HW.hearth2(B); return; } // (the warden of an evening, the night not yet talked through: her word is the hearth's, as Ulf's is at First Lamp)
    var who = HW.WHO[trig.npc] || { name: f.job, sheet: 'pt_dwarf', side: 'right', row: 'trooper' }, ws = HW.WORDS2[trig.npc] || [];
    var spin = trig.npc === 'thyra' && HW.wardenSpinDue(flags, 2); // (the wheel with no charge to spend: her spin, asked and paid here -- THE WARDEN SPINS IT)
    var nod = trig.npc === 'thyra' && HW.wardenNodDue(flags, 2); // (a lantern carrier: her nod, no more)
    var r2 = yield* HW.scene(B, { name: who.name, what: HW.where(def.key) }, function* (sc, res) { yield sc.by(who, ws, who.row || 'attentive'); if (spin) res.to = yield* HW.wardenAsk(sc, who, B, 2); else if (nod) yield sc.by(who, [HW.WARDEN_SPIN.nod], 'attentive'); });
    if (r2 && r2.to) yield* HW.wardenSpin(B, 2, r2.to);
  };
  // THE JOURNAL'S MISSION FOR THE LEG (his 12-10 "road leans are good": journal missions for the road's errands -- js/highway.js THE JOURNAL'S TWO MISSIONS)
  if (Cn && Cn.OWN_QUESTS && Cn.QUESTS) {
    HW.MISSIONS2 = [
      { id: 'kingsmeasure', name: 'Walk the King\'s Road to Second Lamp', show: 'flag:pyroArrived', done: 'flag:lamp2',
        text: 'The king of Sólskaft walks his road with you now: a day\'s march from First Lamp down to Second, the great cavern in the middle of it. He is watching how you walk it.',
        doneText: 'Second Lamp: held, and never not held. The king has seen you walk a leg of his road.',
        steps: [{ 'if': '!flag:buletteDead', where: 'North out of First Lamp\'s bay: the bridge over the great cavern, and the sealed stretch past it.' },
          { where: 'On north up the made road, to the light of Second Lamp.' }] }
    ];
    Cn.OWN_QUESTS = Cn.OWN_QUESTS.filter(function (q) { return q.id !== 'kingsmeasure'; }).concat(HW.MISSIONS2);
    if (Cn.QUESTS.indexOf('kingsmeasure') < 0) Cn.QUESTS.push('kingsmeasure');
  }

  // ---------------------------------------------------------------- THE FRESH BREACH DRAWN; SECOND LAMP'S WASHING SLAB (2026-12-11, the cutter cut-breach-1211)
  // Art-wanted 126, the art desk's FRESH-BREACH-126-CUTTER-HANDOFF, cut to hwbreach_p1 (tools/hwbreach-sheet.py); his word to the lanes desk, 2026-12-10: "Fresh is for
  // next Tuesdays cutters unless props" -- these are props. Each piece where its stand-in stood (the road seat's ask: "what stands there now"):
  //   THE HEAVED PAVING, in place of the road's own tile -- the cave's rubble pads on the road's east edge (its 'r' squares, rough ground as before) the two heaved and broken
  //     tiles, and a ring of '=' squares round them (the road's ground as before) the lightly cracked and the lifted corner: baked into the floor (js/iso.js groundArt);
  //   THE BURROW MOUTH where the pocket ends -- the only far wall in it with two squares of run, its north wall at 23-24,14 (burrow_mouth_x; the y facing is stock, laid
  //     nowhere: no wall of the hole runs along y);
  //   THE TWO SPOIL HEAPS for two of the cave's rubble pads: the one with the slab's corner at the torn lip, the low one under the mouth;
  //   THE OLD MARKS round the old seal (HW.SEALS 'old'), over hwseal_p1's seal at the seal's own point -- registered as the art desk fitted them;
  //   THE WASHING SLAB at Second Lamp past the trough's east end, its grate in front of it (the art desk's preview put it there).
  // THE ENGINE'S PASS (the cutter notes: "Runtime sorting, collision and lighting still need an engine pass"):
  //   sorting -- the mouth is the wall's: each half drawn just after the rock it is cut in (the rock's x + y, and a tenth), so whoever stands on the floor in front of it,
  //     even on its own spoil, is drawn over it; the heaps flat in the floor (a figure stands on them); the slab stands as a fitting does (HW.FIT); the marks just after
  //     the seal they ring; the cave's rubble scatter and loose stones taken off every square a drawn piece covers;
  //   collision -- the mouth's two squares rough ground (its spoil), the heaps on rough squares already, the paving's squares their own rules, the slab's square stood on
  //     by nothing (its name the floor's word for it);
  //   light -- the mouth darkened up the face as the wall round it is (js/caveart.js CA.fade over the wall's height, iso.WALL), from the wall's foot along its run, so the
  //     hole sits in the stone; the night and the lights over all of it as over everything (js/light.js). The heaps, the paving, the marks and the slab are on the floor
  //     or the seal, lit as they are.
  var BRS = HW.BREACH_SHEET = 'hwbreach_p1';
  HW.BREACH_ART = {
    hw_delve: {
      paving: [[16, 19, 'paving_two_slabs_heaved'], [16, 20, 'paving_rubble_square_edge'], [15, 20, 'paving_two_slabs_heaved'], [16, 21, 'paving_rubble_square_edge'],
        [15, 22, 'paving_two_slabs_heaved'], [16, 22, 'paving_rubble_square_edge'],
        [16, 18, 'paving_corner_lifted'], [15, 19, 'paving_lightly_cracked'], [14, 20, 'paving_lightly_cracked'], [15, 21, 'paving_corner_lifted'], [14, 22, 'paving_lightly_cracked'],
        [16, 23, 'paving_corner_lifted'], [15, 23, 'paving_lightly_cracked']],
      runs: [{ id: 'mouth', cell: 'burrow_mouth_x', at: [23, 14], along: 'x' }],
      flats: [{ id: 'spoilLip', cell: 'spoil_heap_with_paving', at: [17, 20] }, { id: 'spoilHole', cell: 'spoil_heap_low', at: [22, 16] }],
      marks: true
    },
    hw_lamp2: { stands: [{ id: 'washSlab', cell: 'washing_slab', at: [20, 22], stand: 'the washing slab' }] }
  };
  var brSheet = function () { var sh = D.SHEETS && D.SHEETS[BRS], im = sh && D.images && D.images[sh.image]; return im && im.naturalWidth ? { sh: sh, im: im } : null; };
  var brBox = function (name) { var sh = D.SHEETS && D.SHEETS[BRS], t = sh && sh.tiles[name]; return t ? t.split(' ')[0].split(',').map(Number) : null; };
  HW.askBreach = function (m) { // (the sheet asked for once a floor: when it comes, the floor baked again for the paving)
    if (!m || m.hwArtAsked || !D.spr || !D.spr.load || D.spr.offline || !D.SHEETS || !D.SHEETS[BRS]) return; m.hwArtAsked = true;
    D.spr.load(D.SHEETS[BRS].image).then(function () { if (iso.map === m && brSheet()) { iso.rebake(m); m.sorted = null; } });
  };
  // the mouth darkened up the wall's face: over each column, black by its height above the wall's foot there (the foot runs down the run from the anchor, half a px a px)
  var BRD = {};
  HW.breachDark = function (name, along) {
    var key = name + '|' + along; if (BRD[key]) return BRD[key];
    var S = brSheet(), q = brBox(name), CAV = D.caveart; if (!S || !q || !CAV || !CAV.fade) return null;
    var cv = document.createElement('canvas'); cv.width = q[2]; cv.height = q[3]; var cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false;
    cx.drawImage(S.im, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]);
    cx.globalCompositeOperation = 'source-atop';
    var span = iso.WALL || 168;
    for (var x = 0; x < q[2]; x++) {
      var d = along === 'x' ? x - q[4] : q[4] - x, foot = q[5] + Math.max(0, Math.min(64, d)) / 2;
      for (var y = 0; y < q[3]; y++) { var a = CAV.fade(Math.max(0, foot - y) / span); if (a > 0.005) { cx.fillStyle = 'rgba(0,0,0,' + a.toFixed(3) + ')'; cx.fillRect(x, y, 1, 1); } }
    }
    return (BRD[key] = cv);
  };
  // a piece with its anchor at a square's top vertex (sx0..sx1: the slice of it drawn, by the cell's own x)
  HW.breachPut = function (ctx, name, s, m, sx0, sx1, img) {
    var S = brSheet(), b = brBox(name); if (!S || !b) { HW.askBreach(m); return false; }
    var c = iso.center(s.x, s.y, s.gz), a = iso.toScreen(c.x, c.y - 16), x0 = sx0 == null ? 0 : sx0, x1 = sx1 == null ? b[2] : sx1; if (x1 <= x0) return true;
    if (img) ctx.drawImage(img, x0, 0, x1 - x0, b[3], Math.round(a.x - b[4]) + x0, Math.round(a.y - b[5]), x1 - x0, b[3]);
    else ctx.drawImage(S.im, b[0] + x0, b[1], x1 - x0, b[3], Math.round(a.x - b[4]) + x0, Math.round(a.y - b[5]), x1 - x0, b[3]);
    return true;
  };
  HW.breachLast = null; // (what the last floor laid of it: the bench reads this)
  Object.keys(HW.BREACH_ART).forEach(function (k) { var fx0 = HW.FLOORX[k]; HW.FLOORX[k] = function (def) { if (fx0) fx0.apply(this, arguments); def.hwArt = { key: k, y0: 0 }; }; });
  if (iso && iso.load) {
    var loadA0 = iso.load;
    iso.load = function (def) {
      var A = def && def.hwArt && HW.BREACH_ART[def.hwArt.key];
      if (!A) return loadA0.apply(this, arguments);
      var y0 = def.hwArt.y0 || 0, pave = {}, mine = {}, laid = { paving: [], runs: [], flats: [], stands: [], marks: [] };
      (A.paving || []).forEach(function (p) { pave[p[0] + ',' + (p[1] - y0)] = p[2]; });
      var ga0 = def.groundArt; // (js/caveart.js's, set as this load began: the paving's squares take the drawn tile, every other square as before)
      if (ga0) def.groundArt = function (x, y, m) {
        var nm = pave[x + ',' + y], CAV = D.caveart;
        if (nm && CAV && CAV.tile) { if (brSheet()) { var t = CAV.tile(nm, BRS); if (t) return t; } else HW.askBreach(m); }
        return ga0.apply(this, arguments);
      };
      var m = loadA0.apply(this, arguments);
      if (!m || !m.props || !m.at) return m;
      var at = function (q) { return m.at(q[0], q[1] - y0); };
      Object.keys(pave).forEach(function (k) { var q = k.split(',').map(Number), s = m.at(q[0], q[1]); if (s && s.open) { mine[k] = 1; laid.paving.push(k); } });
      (A.runs || []).forEach(function (r) {
        var ax = r.along === 'x', sq = [0, 1].map(function (i) { return at([r.at[0] + (ax ? i : 0), r.at[1] + (ax ? 0 : i)]); });
        if (!sq[0] || !sq[1] || !sq[0].open || !sq[1].open) return;
        laid.runs.push(r.id + '@' + sq[0].x + ',' + sq[0].y);
        sq.forEach(function (s, i) {
          s.difficult = true; mine[s.x + ',' + s.y] = 1; // (the loose spoil at its foot: rough ground, as the cave's rubble is)
          var rock = ax ? m.at(s.x, s.y - 1) : m.at(s.x - 1, s.y), dep = (rock ? rock.x + rock.y : s.x + s.y - 1) + 0.1;
          m.props.push({ kind: 'hwart', hwArt: r.id, caveName: r.cell, sq: s, depth: dep, gz: s.gz, draw: function (ctx) {
            var b = brBox(r.cell); if (!b) { HW.askBreach(m); return; }
            var left = ax === (i === 0); // (cut at the run's first square's top vertex for the sort: along x the first square takes the left of it, along y the right -- HW.FIT's way)
            HW.breachPut(ctx, r.cell, sq[0], m, left ? 0 : b[4], left ? b[4] : b[2], HW.breachDark(r.cell, r.along));
          } });
        });
      });
      (A.flats || []).forEach(function (f) {
        var s = at(f.at); if (!s || !s.open) return; mine[s.x + ',' + s.y] = 1; laid.flats.push(f.id + '@' + s.x + ',' + s.y);
        m.props.push({ kind: 'hwart', hwArt: f.id, caveName: f.cell, sq: s, depth: s.x + s.y, layer: -0.8, gz: s.gz, draw: function (ctx) { HW.breachPut(ctx, f.cell, s, m); } });
      });
      (A.stands || []).forEach(function (f) {
        var s = at(f.at); if (!s || !s.open) return; s.walk = false; s.pillar = true; s.stands = f.stand; laid.stands.push(f.id + '@' + s.x + ',' + s.y);
        m.props.push({ kind: 'hwart', hwArt: f.id, caveName: f.cell, sq: s, depth: s.x + s.y + 0.3, gz: s.gz, draw: function (ctx) { HW.breachPut(ctx, f.cell, s, m); } });
      });
      if (A.marks) (def.hwSeals || []).forEach(function (sl) {
        if (sl[2] !== 'old') return; var s = m.at(sl[0], sl[1]); if (!s || !s.open) return;
        var nm = /_x$/.test(HW.sealCell(sl)) ? 'old_marks_x' : 'old_marks_y'; laid.marks.push(nm + '@' + s.x + ',' + s.y);
        m.props.push({ kind: 'hwart', hwArt: 'marks', caveName: nm, sq: s, depth: s.x + s.y - 0.39, gz: s.gz, draw: function (ctx) { HW.breachPut(ctx, nm, s, m); } }); // (just after the seal, at its point: highway.js draws it at s.x + s.y - 0.4)
      });
      var off = 0;
      m.props = m.props.filter(function (p) { var gone = !!(p.sq && mine[p.sq.x + ',' + p.sq.y] && ((p.kind === 'roadprop' && /^scatter/.test(p.row || '')) || p.kind === 'stone')); if (gone) off++; return !gone; });
      laid.offScatter = off; laid.key = def.hwArt.key; laid.y0 = y0; HW.breachLast = laid;
      if (!brSheet()) HW.askBreach(m);
      m.sorted = null;
      return m;
    };
  }
  var C2 = D.circles; // (a fight held for its sheet with its figures, as the road's props are: js/circles.js C.propSheets)
  if (C2 && C2.propSheets) { var ps2 = C2.propSheets; C2.propSheets = function (def) { var out = ps2.apply(this, arguments); if (def && def.hwArt && HW.BREACH_ART[def.hwArt.key] && D.SHEETS && D.SHEETS[BRS] && out.indexOf(BRS) < 0) out.push(BRS); return out; }; }

  // ---------------------------------------------------------------- THE BRIDGE'S STONE FACE (2026-12-19, the road seat bridge-1219)
  // Art-wanted 141 paste 2, road-1219's own ask ("the bridge's side face (arches and piers) for the cave's cliff there"), the art desk's HWBRIDGE-P1-141-CUTTER-HANDOFF,
  // cut to hwbridge_p1 (tools/hwbridge-sheet.py): four cells of dressed stone, 64 x 192 -- an arch span, a pier, a cracked arch span, a deck end. His word to the lanes
  // desk on starting this seat, 2026-12-19: "yes to both". The bridge of `8d89ae08` wore the cave's raw cliff on its side and read as a bank; here its EAST face, the
  // one the eye sees (x 23, y 9 to 40), is the masonry: sixteen cells from the north abutment, each TWO squares of the face (a cell is 64 px across, a square of a face
  // 32), by the art desk's map -- a deck end at each end, piers at y 13, 17, 21, 25, 29, 33, 37, a span on every square between, one of them the cracked one.
  // HOW IT IS DRAWN: in the raised square's own picture (js/iso.js bake, the map's `ledgeArt`), so the sort is the deck's own -- a face is drawn with its square, under
  // whoever stands on the deck and before whoever stands on the cavern's floor in front of it; nothing is a prop. The code's face is CLEARED out of the square's picture
  // first and the cell's half laid in its place, so an arch's opening is clear through: what shows in it is what the floor painted there before the bridge -- the chasm's
  // dark beyond, and under the deck nothing at all (no square is under it). The squares' rules are untouched: the deck, the drop, the fall, and what a hand or a rope
  // climbs (HW.CLIMB) are as road-1219 left them. A cell is 160 px of drop -- twenty feet at the game's heights (D.hscale 2, js/main.js); at any other height (a bench
  // at &hscale=1) the code's face stands, since the art would not fit it. The sheet not come yet: the code's face this time, the floor baked again when it comes.
  var BGS = HW.BRIDGE_SHEET = 'hwbridge_p1';
  HW.BRIDGE_ART = { hw_causeway: { x: 23, y: 9, drop: 160,
    cells: ['deck_end', 'arch_span', 'pier', 'arch_span', 'pier', 'arch_span', 'pier', 'arch_span', 'pier', 'arch_span_cracked', 'pier', 'arch_span', 'pier', 'arch_span', 'pier', 'deck_end'] } };
  // the cell on a square of the floor `key` (x, y the floor's own), and which half of it: `sx` the half's left edge in the cell (32: the square nearer the abutment at
  // y 9, the cell's upper right; 0: the next one south, its lower left), `dy` how far under the square's own face-top the half starts
  HW.bridgeCell = function (key, x, y) {
    var A = HW.BRIDGE_ART[key]; if (!A || x !== A.x) return null;
    var k = y - A.y, i = Math.floor(k / 2); if (k < 0 || i >= A.cells.length) return null;
    return { cell: A.cells[i], i: i, sx: k % 2 ? 0 : 32, dy: k % 2 ? 0 : 16 };
  };
  var bgSheet = function () { var sh = D.SHEETS && D.SHEETS[BGS], im = sh && D.images && D.images[sh.image]; return im && im.naturalWidth ? { sh: sh, im: im } : null; };
  var bgBox = function (name) { var sh = D.SHEETS && D.SHEETS[BGS], t = sh && sh.tiles[name]; return t ? t.split(' ')[0].split(',').map(Number) : null; };
  HW.askBridge = function (m) { // (the sheet asked for once a floor: when it comes, the floor baked again)
    if (!m || m.hwBridgeAsked || !D.spr || !D.spr.load || D.spr.offline || !D.SHEETS || !D.SHEETS[BGS]) return; m.hwBridgeAsked = true;
    D.spr.load(D.SHEETS[BGS].image).then(function () { if (iso.map === m && bgSheet()) { iso.rebake(m); m.sorted = null; } });
  };
  HW.bridgeLast = null; // (what the last bake laid of it: the bench reads this)
  // a square's east face in its own picture: `o` as js/iso.js gives it (ox, oy the top diamond's middle, faceH the face's height). The face is the 32 columns right of
  // ox, column k from oy + 16 - floor(k / 2) down faceH
  HW.bridgeFace = function (cx, m, s, o, y0) {
    var def = m && m.def, B = def && def.hwBridge, A = B && HW.BRIDGE_ART[B.key], c = A && HW.bridgeCell(B.key, s.x, s.y + (y0 || 0)); if (!c) return false;
    var L = HW.bridgeLast && HW.bridgeLast.m === m ? HW.bridgeLast : (HW.bridgeLast = { m: m, key: B.key, laid: {}, code: {}, n: 0 });
    var k = s.x + ',' + s.y, east = m.isOpen(s.x + 1, s.y) ? m.gz(s.x + 1, s.y) : 0;
    if (s.gz - east !== A.drop || o.faceH !== A.drop) { L.code[k] = 'drop ' + (s.gz - east); return false; } // (not the art's twenty feet: the code's face stands)
    var S = bgSheet(), b = bgBox(c.cell); if (!S || !b) { L.code[k] = 'no sheet'; HW.askBridge(m); return false; }
    for (var q = 0; q < 32; q++) cx.clearRect(o.ox + q, o.oy + 16 - Math.floor(q / 2), 1, o.faceH);
    cx.drawImage(S.im, b[0] + c.sx, b[1], 32, b[3], o.ox, o.oy - 16 + c.dy, 32, b[3]);
    delete L.code[k]; if (!L.laid[k]) L.n++; L.laid[k] = c.cell + ':' + c.sx;
    return true;
  };
  var fxB0 = HW.FLOORX.hw_causeway; HW.FLOORX.hw_causeway = function (def) { if (fxB0) fxB0.apply(this, arguments); def.hwBridge = { key: HW.CAUSEWAY, y0: 0 }; };
  if (iso && iso.load) {
    var loadB0 = iso.load;
    iso.load = function (def) {
      var Bd = def && def.hwBridge && HW.BRIDGE_ART[def.hwBridge.key];
      if (Bd) {
        var la0 = def.ledgeArt && !def.ledgeArt.hwBridge ? def.ledgeArt : (def.ledgeArt && def.ledgeArt.la0) || null, y0 = def.hwBridge.y0 || 0; // (js/caveart.js's, set as this load began)
        def.ledgeArt = function (cx, m, s, o) { if (la0) la0.apply(this, arguments); HW.bridgeFace(cx, m, s, o, y0); };
        def.ledgeArt.hwBridge = true; def.ledgeArt.la0 = la0;
        HW.bridgeLast = null;
      }
      var m = loadB0.apply(this, arguments);
      if (m && m.props && def && def.key && HW.arriveSpin === def.key) { // (THE CROSSING SHOWN: the wheel they come out on turns, from the floor's first drawn frame)
        HW.arriveSpin = null;
        m.props.push({ kind: 'hwarrive', sq: m.sq[0], depth: -1, gz: 0, done: false, draw: function () {
          if (this.done) return; var B = D.battle, C0 = D.circles; if (!B || B.map !== m) return; this.done = true;
          if (C0 && C0.run && C0.run(B)) { D.sfx('magic'); C0.wake(B, null, { turns: 1, T: 1.8, dir: -1 }); HW.arriveLast = def.key; }
        } });
        m.sorted = null;
      }
      if (Bd && m && !bgSheet()) HW.askBridge(m);
      return m;
    };
  }
  if (C2 && C2.propSheets) { var ps3 = C2.propSheets; C2.propSheets = function (def) { var out = ps3.apply(this, arguments); if (def && def.hwBridge && HW.BRIDGE_ART[def.hwBridge.key] && D.SHEETS && D.SHEETS[BGS] && out.indexOf(BGS) < 0) out.push(BGS); return out; }; }

  // ---------------------------------------------------------------- THE MARCHES OF LEG TWO (js/highway.js HW.march reads HW.NEXT)
  L2.marchN = 'Three hours on the made road, north and down: no seals in these walls, only the dark where the cavern would not take one, and the road going on through it.';
  L2.marchS = 'Three hours back up the made road, south.';
  L2.marchN2 = 'Three hours on the made road, north: the rock takes the road back, and there are seals in the wall again, pale, a long way apart.';
  HW.ARRIVE.hw_causeway = 'The walls go. The made road runs out onto a bridge, and either side of it the dark falls away: the great cavern, the one the dwarves could not seal.';
  HW.NORTH.hw_causeway = 'The made road runs on north off the bridge into the rock again, toward Second Lamp.';
  HW.NEXT.hw_lamp1.north = { key: HW.CAUSEWAY, at: [21, 48, [0, -1]], hours: HW.MARCH2, lines: [L2.marchN] };
  HW.ARRIVE.hw_delve = 'The walls close in again, sealed and pale. Then, ahead, the paving is torn, and the east wall has a hole in it that no dwarf cut.';
  HW.NORTH.hw_delve = 'The made road runs on north past the hole, toward the light of Second Lamp.';
  HW.NEXT.hw_causeway = { south: { key: 'hw_lamp1', at: [21, 1, [0, 1]], hours: HW.MARCH2, lines: [L2.marchS] }, north: { key: HW.DELVE, at: [14, 42, [0, -1]], hours: HW.MARCH2, lines: [L2.marchN2] } };
  HW.ARRIVE.hw_lamp2 = L2.arrive2;
  HW.NORTH.hw_lamp2 = 'The made road runs on north out of the bay into the dark: the third leg, the north cut a little way down it, and Third Lamp at its end. That is another day\'s walk.';
  L2.marchN3 = 'Three hours on the made road, north. Then a light, low on the road ahead, that does not move.';
  HW.NEXT.hw_delve = { south: { key: HW.CAUSEWAY, at: [21, 1, [0, 1]], hours: HW.MARCH2, lines: [L2.marchS] }, north: { key: HW.LAMP2, at: [25, 32, [0, -1]], hours: HW.MARCH2, lines: [L2.marchN3] } };
  HW.NEXT.hw_lamp2 = { south: { key: HW.DELVE, at: [14, 1, [0, 1]], hours: HW.MARCH2, lines: [L2.marchS] }, north: null }; // (leg three: another day, beyond this seat)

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

  // ---------------------------------------------------------------- THE LEDGE, FROM BELOW, ON THE WALK (2026-12-21, the road seat road-1221)
  // His notes on the bridge's card: "can't seem to 'see' the ledge to throw the grapple?" (rope and grapple from the cavern's floor to the bridge), "couldn't figure out how to do"
  // (a climb by hand to the rim). Both ways up were a fight's alone; on the walk a click on the deck from below said "No way there from here" and the menu's rope "Nothing in
  // reach". Now, on a floor that climbs (HW.CLIMB): a high square three steps or more over the token with a square-on foot under it is a LEDGE. The ledges near the party are
  // edged in gold; a click on the ledge, on its face, or on the ground a little in from it walks the party to its foot; at the foot E is "the ledge", and the menu's Rope &
  // Grapple there throws. THE LEDGE asks how: the rope, or by hand. THE ROPE: no roll (no one is fighting and it can be thrown again: the seat's call), the party up it. BY HAND:
  // the fight's own DC for the face (G.climbDC: the bridge's sheer 22, the rim's rough 18), the best climber's Strength (Athletics), who then brings the rest up; a miss is a fall,
  // a d6 a ten feet (SRD 5.1 Falling), never below 1 HP on the walk (as the mines' falls are), and they may try again
  HW.LEDGE = { near: 3, steps: 3, clickSq: 10 };
  L2.ledge = 'The {what} is {ft} feet up, over your heads.';
  L2.ledgeRope = 'The grapple goes up over the ledge, scrapes, and holds. One after another, you go up the rope.';
  L2.ledgeHand = '{who} finds the holds and goes up, and brings the rest of you after, hand to hand.';
  L2.ledgeFall = '{who} gets halfway up, and a hold goes.';
  HW.ledgeOf = function (m, fx, fy, dir) { // (the ledge square-on over a foot: the way it is faced first)
    var z = m.gz(fx, fy), st = (m.def && m.def.step) || 10, f = m.at(fx, fy), out = null; if (!f || !f.open || f.walk === false) return null;
    (dir ? [dir] : []).concat([[-1, 0], [0, -1], [1, 0], [0, 1]]).some(function (d) { var s = m.at(fx + d[0], fy + d[1]); if (!s || !s.open || s.walk === false || (d[0] && d[1]) || s.gz - z < HW.LEDGE.steps * st) return false; out = { lip: [fx + d[0], fy + d[1]], foot: [fx, fy], steps: Math.round((s.gz - z) / st) }; return true; });
    return out;
  };
  HW.ledgeHere = function (B) { var R0 = B.roam, t = R0 && R0.token, m = B.map; return t && R0.mode === 'walk' && R.def && HW.CLIMB[R.def.key] && m && m.def && m.def.climb ? HW.ledgeOf(m, t.x, t.y, R0.fw && (!R0.fw[0] || !R0.fw[1]) ? R0.fw : null) : null; };
  HW.ledgeTrig = function (lg) { return { id: 'hw2Ledge', on: 'use', script: 'hw2:ledge', town: 'mine', rect: lg.foot.concat([1, 1]), ledge: lg }; };
  HW.USE_NAMES.hw2Ledge = 'the ledge overhead: rope or climb'; if (R.USE_NAME) R.USE_NAME.hw2Ledge = HW.USE_NAMES.hw2Ledge;
  // the ledge a click means: the face under the mouse, else the high ground it is on (not ground the party can simply walk to within a click)
  HW.ledgeClick = function (B, sx, sy) {
    var t = B.roam.token, m = B.map, st = (m.def && m.def.step) || 10, z0 = m.gz(t.x, t.y), route = function (q) { return q[0] === t.x && q[1] === t.y ? [] : R.walkRoute(t, q); }, N = HW.LEDGE.clickSq;
    var fc = D.ui && D.ui.lipFace ? D.ui.lipFace(sx, sy, function (x, y) { return m.gz(x, y) - z0 >= HW.LEDGE.steps * st; }) : null, q = fc ? { x: fc.lip[0], y: fc.lip[1] } : iso.pick(sx, sy, null);
    if (!q || m.gz(q.x, q.y) - z0 < HW.LEDGE.steps * st) return null;
    if (!fc) { var w = route([q.x, q.y]); if (w && w.length <= N) return null; }
    var c = [];
    for (var y = q.y - 4; y <= q.y + 4; y++) for (var x = q.x - 4; x <= q.x + 4; x++) { if (Math.max(Math.abs(x - t.x), Math.abs(y - t.y)) > N || !m.at(x, y) || !D.grid.canStand(t, x, y)) continue; var lg = HW.ledgeOf(m, x, y); if (lg && Math.abs(m.gz(lg.lip[0], lg.lip[1]) - m.gz(q.x, q.y)) <= st) c.push({ lg: lg, d: Math.abs(lg.lip[0] - q.x) + Math.abs(lg.lip[1] - q.y) + Math.max(Math.abs(x - t.x), Math.abs(y - t.y)) * 0.1 }); }
    c.sort(function (a, b) { return a.d - b.d; });
    for (var i = 0; i < c.length && i < 8; i++) { var p = route(c[i].lg.foot); if (p && p.length <= N) return { trig: HW.ledgeTrig(c[i].lg), sq: c[i].lg.foot }; }
    return null;
  };
  HW.hasRope = function (B) { var H = D.house, hc = H && H.cur; return (B.inv || []).concat((hc && hc.inv) || []).some(function (x) { return x.n > 0 && (x.id === 'rope' || (D.Battle.ropeItem && D.Battle.ropeItem(x.id))); }); };
  HW.ledgeName = function (lg) { return R.def.key === HW.CAUSEWAY && lg.lip[0] >= 20 && lg.lip[0] <= 23 ? 'bridge\'s deck' : 'rim'; };
  HW.ledgeUp = function* (B, lg, rope) {
    var R0 = B.roam, t = R0.token, rp = null, dur = 10 + lg.steps * 5;
    if (rope) { rp = { at: lg.lip.slice(), foot: lg.foot.slice(), hp: 2, walk: true }; B.ropes = (B.ropes || []).concat([rp]); D.sfx('confirm'); yield 24; }
    t.facing = D.spr.facingFor(lg.lip[0] - t.x, lg.lip[1] - t.y); R0.fw = R.snap ? R.snap(lg.lip[0] - t.x, lg.lip[1] - t.y, R0.fw) : R0.fw;
    t.tween = { fx: t.x, fy: t.y, fz: B.map.gz(t.x, t.y), t: 0, dur: dur, mode: 'climb' }; t.anim = 'walk'; t.animT = B.t; t.x = lg.lip[0]; t.y = lg.lip[1];
    B.keepInView(t); yield dur; t.anim = 'idle'; t.animT = B.t;
    if (rp) B.ropes = B.ropes.filter(function (r) { return r !== rp; }); // (hauled up after them: it is in the pack still)
    D.grid.setup(B.map, B.units); HW.ledgeLast = { up: true, by: rope ? 'rope' : 'hand', at: [t.x, t.y] };
    yield* R.arrive(B);
  };
  HW.SCRIPTS2['hw2:ledge'] = function* (B, trig) {
    var R0 = B.roam, t = R0.token, lg = trig.ledge; R0.path = null; t.anim = 'idle'; t.animT = B.t; if (!lg || t.x !== lg.foot[0] || t.y !== lg.foot[1]) return;
    t.facing = D.spr.facingFor(lg.lip[0] - t.x, lg.lip[1] - t.y);
    var dc = D.grid.climbDC(lg.steps, { size: 1 }, D.grid.faceKind(lg.lip[0], lg.lip[1])), ft = lg.steps * 2.5, rope = HW.hasRope(B), throwIt = !!R0.hwThrow && rope, a = 'rope'; R0.hwThrow = null;
    if (!throwIt) {
      var o = []; if (rope) o.push({ label: 'THROW THE GRAPPLE', value: 'rope' }); o.push({ label: 'CLIMB BY HAND (Athletics DC ' + dc + ')', value: 'hand' }, { label: 'LEAVE IT', value: 0 });
      D.sfx('popup'); a = yield { prompt: { who: t, title: 'THE LEDGE', lines: R.wrap([L2.ledge.replace('{what}', HW.ledgeName(lg)).replace('{ft}', ft)].concat(rope ? [] : ['{g}No rope and grapple in the pack.{/}'])), opts: o } };
    }
    if (a === 'rope') { B.card(R.wrap([L2.ledgeRope]), 240); yield* HW.ledgeUp(B, lg, true); return; }
    if (a !== 'hand') return;
    var r = HW.bestRoll(B, 'athletics', 'str'); if (!r) return;
    var line = '{g}Athletics ' + r.r + (r.v < 0 ? ' - ' + -r.v : ' + ' + r.v) + ' = ' + r.t + ' against DC ' + dc + '.{/}';
    if (r.t >= dc) { B.card(R.wrap([L2.ledgeHand.replace('{who}', r.who), line]), 260); yield* HW.ledgeUp(B, lg, false); return; }
    var u = (R0.members || []).filter(function (w) { return w.name === r.who; })[0], hurt = D.roll(Math.max(1, Math.floor(ft / 10)) + 'd6').total; HW.ledgeLast = { up: false, by: 'hand', hurt: hurt, who: r.who };
    if (u) u.hp = Math.max(1, u.hp - hurt);
    t.tween = { fx: t.x, fy: t.y, fz: B.map.gz(t.x, t.y), t: 0, dur: 30, mode: 'slip' }; yield 30; D.sfx('hit');
    B.card(R.wrap([L2.ledgeFall.replace('{who}', r.who) + ' {r}' + hurt + ' from the fall{/}' + (u ? ' (' + u.hp + '/' + u.maxhp + ')' : '') + '.', line]), 300); yield 20;
  };
  var near2 = R.useNear, menuAct3 = R.menuAct, under2 = R.paintUnder;
  R.useNear = function (B) { var un = near2.apply(this, arguments); if (un) return un; var lg = HW.ledgeHere(B); return lg ? { trig: HW.ledgeTrig(lg), sq: lg.foot } : null; };
  if (menuAct3) R.menuAct = function (B, kind, a) {
    var it = kind === 'item' && a && a.id ? DS.DATA.items[a.id] : null;
    if (it && it.use && it.use.effect === 'grapple' && B && B.roam && !(R.floatInReach && R.def.wet && R.floatInReach(B)) && HW.ledgeHere(B)) { B.roam.hwThrow = 1; B.roam.keys.push('use'); B.menu = null; if (B.menuClosed) B.menuClosed(); return true; }
    return menuAct3.apply(this, arguments);
  };
  // the ledges near the party, edged in gold on their tops with a mark over each (the one at whose foot they stand brighter)
  HW.ledgesNear = function (B) {
    var R0 = B.roam, t = R0 && R0.token, m = B.map; if (!t || R0.mode !== 'walk' || !R.def || !HW.CLIMB[R.def.key] || !m || !m.def || !m.def.climb) return [];
    var k = t.x + ',' + t.y; if (m.hwLedgeKey === k) return m.hwLedges; var out = [], n = HW.LEDGE.near, z = m.gz(t.x, t.y), seen = {};
    for (var y = t.y - n; y <= t.y + n; y++) for (var x = t.x - n; x <= t.x + n; x++) { var s = m.at(x, y); if (!s || Math.abs(s.gz - z) > ((m.def.step || 10) * 2)) continue; var lg = HW.ledgeOf(m, x, y); if (lg && !seen[lg.lip.join()]) { seen[lg.lip.join()] = 1; out.push(lg); } }
    m.hwLedgeKey = k; m.hwLedges = out; return out;
  };
  R.paintUnder = function (ctx, B) {
    under2.apply(this, arguments);
    if (B.menu || !B.roam || !iso) return; var here = HW.ledgeHere(B), beat = 2 * Math.sin((B.t || 0) / 14);
    HW.ledgesNear(B).forEach(function (lg) {
      var at = here && here.lip.join() === lg.lip.join(), z = B.map.gz(lg.lip[0], lg.lip[1]), P = function (dx, dy) { var c = iso.center(lg.lip[0] + dx, lg.lip[1] + dy, z); return iso.toScreen(c.x, c.y); }, q = [P(-0.44, -0.44), P(0.44, -0.44), P(0.44, 0.44), P(-0.44, 0.44)], m0 = P(0, 0);
      ctx.save(); ctx.globalAlpha = at ? 1 : 0.55; ctx.strokeStyle = '#f0c860'; ctx.lineWidth = at ? 2 : 1; ctx.beginPath(); q.forEach(function (p, i) { if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }); ctx.closePath(); ctx.stroke();
      if (at) { ctx.fillStyle = '#f0c860'; var yy = Math.round(m0.y - 12 + beat), xx = Math.round(m0.x); ctx.beginPath(); ctx.moveTo(xx, yy - 6); ctx.lineTo(xx + 6, yy); ctx.lineTo(xx + 2, yy); ctx.lineTo(xx + 2, yy + 6); ctx.lineTo(xx - 2, yy + 6); ctx.lineTo(xx - 2, yy); ctx.lineTo(xx - 6, yy); ctx.closePath(); ctx.fill(); }
      ctx.restore();
    });
  };

  // ---------------------------------------------------------------- the same squares as grid maps (the class bench plays the set fights on them)
  HW.fightMap2 = function (key, y0, y1, entry) {
    var m = HW.fightMap(key, y0, y1, entry);
    if (HW.HEIGHTS[key]) { m.heights = HW.HEIGHTS[key].slice(y0, y1 + 1); m.hwChasm = key; m.hwChasmY = y0; }
    if (HW.HEIGHTS[key]) m.pickFront = true; // (a click means the square the eye sees, in the fight as on the walk: js/ui.js UI.hoverPick, 12-21)
    if (HW.CLIMB[key]) { m.climb = HW.CLIMB[key].climb; m.faces = HW.CLIMB[key].faces.map(function (f) { return [f[0], f[1] - y0, f[2], f[3], f[4]]; }); }
    return m;
  };
  HW.CROP.hw_causeway = 6;
  if (D.MAPS) { D.MAPS.hw_causeway_fight = HW.fightMap2(HW.CAUSEWAY, HW.CROP.hw_causeway, 43, [[20, 34], [21, 34], [22, 34], [23, 34], [21, 35], [22, 35]]); D.MAPS.hw_causeway_fight.hwBridge = { key: HW.CAUSEWAY, y0: HW.CROP.hw_causeway }; } // (the bridge's stone face on the grid map too: HW.BRIDGE_ART)
  // (the bench's fight is the one with the king: he stands with the four, held back -- `measure`, js/pyro.js)
  if (D.FIGHTS) D.FIGHTS.push({ id: 'hwroper', story: true, level: 6, map: 'hw_causeway_fight', name: 'The Thing by the Bridge', sub: 'the highway, leg two: the great cavern', music: 'underroad', guests: ['pyro'], measure: true,
    intro: L2.roperBridge + ' It has an eye.',
    from: 'the first game\'s S.roper (a roper and two darkmantles; four darkmantles and two gricks with the king), sized for the four at 6 and the king held back as a fifth: a roper, two darkmantles, two gricks',
    won: 'IT LIES THERE LIKE A STALACTITE.', foes: HW.ROPER.foes.concat(HW.ROPER.king).map(function (f, i) { return { id: 'rp' + i, kind: f[0], at: [f[1], f[2] - HW.CROP.hw_causeway], hidden: true, roof: f[0] === 'roper' ? HW.ROPER.hang : undefined }; }), wave: null });
  // the fresh breach, y 8-32: the hole whole and the road either side of it, the party on the road south of the hole, the two under the stone
  HW.CROP.hw_delve = 8;
  if (D.MAPS) { D.MAPS.hw_delve_fight = HW.fightMap2(HW.DELVE, HW.CROP.hw_delve, 32, [[13, 24], [14, 24], [15, 24], [16, 24], [14, 25], [15, 25]]); D.MAPS.hw_delve_fight.hwArt = { key: HW.DELVE, y0: HW.CROP.hw_delve }; } // (the breach drawn on the grid map too: HW.BREACH_ART)
  if (D.FIGHTS) D.FIGHTS.push({ id: 'hwbulette', story: true, level: 6, map: 'hw_delve_fight', name: 'The Fresh Breach', sub: 'the highway, leg two: a hole a beast dug', music: 'underroad', guests: ['pyro'], measure: true,
    intro: L2.bulette, from: 'the first game\'s S.bulette (one bulette; two with the king), sized for the four at 6 and the king held back as a fifth: two',
    won: 'THERE IS NO RUNE FOR A HOLE A BEAST DUG.', foes: HW.BULETTE.foes.map(function (f, i) { return { id: 'bu' + i, kind: f[0], at: [f[1], f[2] - HW.CROP.hw_delve], under: true }; }), wave: null });
})();
