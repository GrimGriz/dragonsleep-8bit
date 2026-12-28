/* DEEP16 -- THE DROW'S WAY, AND THE CAVES TO THE WARDED FORT (2026-12-23, a builder seat on the road to Deepholm's door, the caves lane; cloud-notes/road-to-deepholm/PLAN.md
   8 to 11, QUEUE items 10, 11, 18). His word, 12-23: "Just run with that the third leg leads to where the Drow that attacked the third lamp came from and leads to caves to the
   warded fort on the doors road, cave side."
     hw_gallery     the Cocoon Gallery (data/cavern.js, grown to a floor): the neck in from the wide seal at its south end, the ledge and its slab, the pool, the cocoons; the
                    giant's cut comes in at its west side; the way on goes out under the ledge at its east side
     hw_drowhold    where the drow came from: a cavern in three shelves going down east from the way in; their camp on the middle one; the shaft at the bottom, its lines cut from
                    below. What they wanted is never said
     hw_deepway     the caves between: a squeeze, a ten-foot climb, a dry pocket to camp in (WR.camp), a table of its own (content/encounters.json cavesway)
     hw_fortfoot    a wall somebody built, warded, a door in it with no handle on this side. It never opens and nothing is heard behind it. What stands in the fort is Griz's
     hw_giantcut    the giant's cut (RULED 10-14: beyond the broodmother, the gallery's back entrance): from the nest's back to the gallery's west side
   A branch: nothing in it is needed to reach Deepholm.
   THE TWO SWITCHES, asked by everything here and by the road lane:
     HW.wideCut(flags)   the wide seal is cut (wordBelow, or raidWon): its three wall squares are open and its plug is gone (HW.rowsOf, HW.sealsOf below)
     HW.warOpen(flags)   the way behind it may be walked (raidWon). Between the two the party is turned back at it */
'use strict';
(function () {
  var D = window.D16, DS = window.DS, M = D.mines, HW = D.highway, R = D.roam, T = D.town, iso = D.iso;
  if (!HW || !M || !R || !T || !HW.N3 || !HW.LAMP3) return;
  var N3 = HW.N3;
  HW.wideCut = function (f) { return !!(f && (f.wordBelow || f.raidWon)); };
  HW.warOpen = function (f) { return !!(f && f.raidWon); };
  var WR = HW.WAR = { GALLERY: 'hw_gallery', HOLD: 'hw_drowhold', WAY: 'hw_deepway', FOOT: 'hw_fortfoot', CUT: 'hw_giantcut', NEST: 'hw_nest', minGap: 3,
    // SIZED for the four at 8 with their maximum hit dice, his 12-23 word: the DMG's lines count 1.4 times, HARD 7,840 to 11,760 (PLAN, Levels and sizes); dev/warway-probe.py
    // RE-SIZED 12-23 (QUEUE item 19, dev/stretch-probe.py 4) as a STRETCH from Third Lamp's bed, for the party that really comes: level 7 by the XP the road pays, not 8.
    // the gallery: a captain and one of his on the ledge, three phase spiders in the stalagmites (four till item 19): 3,950 XP x 2 = 7,900, HARD at 7 (6,160 to 9,520). (The grid's own `gallery` has two
    // captains and a spider and then a drider; she keeps the hold here)
    GFOES: [['drow', 17, 4], ['drowling', 14, 4], ['phasespider', 12, 11], ['phasespider', 19, 12], ['phasespider', 9, 14]],
    // the hold: a drider, two drow and three giant spiders: 3,000 x 2 = 6,000, met with a quarter of the slots: 18 of 20 runs through at 7, 20 of 20 at 8 (with three phase spiders in
    // place of one giant one, 12,250, 5 of 20 at 7)
    HFOES: [['drider', 17, 11], ['drowling', 19, 8], ['drowling', 19, 15], ['giantspider', 14, 14], ['giantspider', 15, 6], ['giantspider', 17, 19]],
    // the giant's cut: the grid's `giant` and three more duergar: 2,900 + 1,200 = 4,100 x 2.5 = 10,250, HARD
    CFOES: [['stonegiant', 13, 4], ['duergar', 10, 8], ['duergar', 16, 9], ['duergar', 13, 9], ['duergar', 9, 10], ['duergar', 17, 7], ['duergar', 8, 6]],
    SHAFT: [30, 17, 2.6], BARE: [15, 11], STORES: [[13, 17], [14, 17], [15, 17], [13, 18], [14, 18]],
    LIP: 25, POCKET: [5, 33, 6, 6], RING: [7, 36], FOOTDOOR: [12, 6], CAMPAT: [17, 14], HUB: [19, 15], BOX: [18, 4],
    WATCHP: 0.25, REST: 8, SILVER: 200, BOXSILVER: 300, LOOT: 'wandofweb',
    // the drow's hold drawn (art-wanted 146, drowhold_p1): the silk round the camp's north and west with a slit in each side to walk through; ten bedrolls laid facing the bare square
    // (`y` along the grid's down-left); the shaft's south and east lips, on its own squares, their lines going over; one line hauled up beside it
    SILK: [['silk_x', 13, 8], ['silk_x', 14, 8], ['silk_door_x', 15, 8], ['silk_x', 16, 8], ['silk_x', 17, 8], ['silk_y', 13, 9], ['silk_y', 13, 10], ['silk_door_y', 13, 11], ['silk_y', 13, 12], ['silk_y', 13, 13]],
    BEDS: [['a_x', 14, 11], ['b_x', 14, 12], ['b_x', 17, 11], ['a_x', 17, 12], ['a_x', 18, 11], ['b_y', 15, 10], ['a_y', 16, 10], ['a_y', 15, 13], ['b_y', 16, 13], ['b_y', 15, 14]],
    LIPS: [['lip_x', 29, 19], ['lip_x', 30, 19], ['lip_x', 31, 19], ['lip_y', 32, 16], ['lip_y', 32, 17], ['lip_y', 32, 18]], COIL: [29, 20] };
  var L = WR.L = { // (the seat's drafts, RULED 09-24 the drafts stand: invented.json hww-*-1223)
    turnedCut: 'The seal is down and the passage behind it goes on, rough, into the dark. Every mark in the dust comes out of it and turns for Third Lamp. Go in there now and they are between you and the light.',
    into: 'You go in over the broken edge of the seal. Behind it nobody dressed anything: a neck of raw rock, grey thread in every crack.',
    outSeal: 'Back up the neck, over the edge of the seal, and there is paving under your feet.',
    sealWhole: 'The neck stops at a dressed face, the back of a seal. It is whole. Somebody on the other side cut their sign into this three times over, and it does not move for you.',
    sealCutInside: 'The seal has been cut, and from in here: the chips lie on the road\'s side of it. Boot-marks go out over them, narrow, a great many. Follow them now and you come out behind every one of those people at once.',
    helloG: 'The neck is south, and the king\'s road past it. Ahead there is a ledge, and a way on under its east end.',
    helloGEmpty: 'The gallery is empty. The neck is at the south end, the giant\'s cut comes in on the west side, and there is a way on under the ledge, east.',
    arriveG: 'The neck opens out. Stalagmites, a pool with no ripple on it, and along the far wall a row of cocoons, old ones, the size of people.',
    stirG: 'Then the stalagmites move.', // (over the fight, once the two have been shown)
    seeG: 'Two drow on the ledge, one of them already pointing. They are not looking at the stalagmites. They want you to not look at them either.',
    againG: 'They have not gone after you. They are back on the ledge, and the stalagmites are very still.',
    doneG: ['The last of them folds up among the stalagmites with its legs drawn in, and the pool settles. There is a silk collar on it, plaited, with a hand\'s length of lead still tied on.', 'They were left here to watch the neck. They were facing the wrong way for that: they were watching the road down, behind them, as well.'],
    cocoons: 'Old silk, gone grey and hard. A boot shows through one of them, of a make nobody has worn for fifty years. There is nothing here to bring home.',
    pool: 'The water is still, clear and very cold. A line of narrow boot-marks stops at the edge of it and goes round.',
    silkShut: 'The way on under the ledge is hung from top to bottom with old silk, thick as a blanket and grey with dust. There is not a tear in it. Whatever is down there, nothing has come up this way in years.',
    silkCut: 'The silk under the ledge has been cut in one stroke, from below, and tied back to either side. There are voices a long way down it. Not now; not with those out on the road.',
    downG: 'An hour down, by a passage that bends back on itself twice. The cut silk is tied back all the way, neatly, every few yards.',
    upG: 'An hour back up, past the tied silk, to the light of your own lamp on a still pool.',
    helloH: 'The cavern goes down east in three shelves. The way back is behind you, west.',
    helloHDone: 'The camp stands as they left it. The way back up is west, on the top shelf. On the bottom shelf, north, the rock goes on.',
    arriveH: 'The passage lets you out high up. The floor goes down in three broad shelves, and on the middle one there are walls, made of silk, with nobody\'s fire behind them.',
    seeH: ['Something the size of a cart comes round the end of the silk on eight legs. From the waist up it is one of them, and it is holding a bow.', 'The two drow with it do not shout. One of them looks, once, at the bottom of the cavern, and then does not look again.'],
    upH: 'The bow comes up.', // (over the fight: what she looks like has just been said)
    againH: 'The drider has not left the middle shelf. She has moved so that she is between you and the shaft.',
    doneH: 'She goes down with all her legs under her and is a long time being still. Nobody comes up out of the shaft to see.',
    stores: 'Five crates with the garrison\'s cord on them and the weigh-house lead still whole. The five missing out of Third Lamp\'s forty-one. They have been carried an hour down a cave and stacked by size, and there is a chalk tally on the end one, up to five. Not a single one has been opened.',
    storesAfter: 'Third Lamp\'s five, stacked and counted, with every lead still whole. Whoever keeps the lamp now will want to be told.',
    bare: 'One square of floor in the middle of the camp has no dust on it. Something stood here, four-cornered, not large, and heavy enough to mark the stone. Every bedroll was laid facing it. It was set down, and it was taken up again, and it is not here.',
    camp: 'Silk hung for walls, bedrolls behind it for a good many more than you have met. No fire, and no place for one.',
    shaft: 'A shaft, straight down. Silk lines go over the edge of it, a dozen of them, each thick enough to climb. They hang quite loose. You haul one up to look at the end, and it has been cut, and so has the next. Cut from below.',
    loot: 'In the drider\'s bedding, if it was bedding, a wand of grey horn wound with one unbroken thread.',
    hedda: ['"All five?" {who} stops counting. "And not opened."', '{who} thinks about that for some time, and does not look any happier for it.', '"Somebody will go down with a cart. Forty-one, then. He\'d want it written up as forty-one. This is the garrison\'s, and it\'s yours."'],
    northH: 'Four hours north and east, down, and the roof comes down with you. No tool has ever touched this. You can hear water the whole way and never once see it.',
    backH: 'Four hours back, and up, until your light finds silk hung for walls.',
    helloW: 'The passage goes on north. There is water in it somewhere, under the floor or over the roof.',
    arriveW: 'A cave and nothing else: no paving, no silk, no marks. It is a relief for about a hundred paces.',
    squeeze: 'The walls come in until you have to turn sideways and hand the shields through. Somebody\'s buckle has left a bright scratch here, at a dwarf\'s height. It is not a new one.',
    lip: 'The floor stops at a face ten feet high, with the passage going on at the top of it. The rock is rough and there are holds.',
    lipTop: 'The floor drops ten feet here, and goes on, south.',
    lipDown: 'You let yourselves over the edge one at a time, hang, and drop the last of it.',
    pocket: 'A side pocket, dry, with a level floor and one way in. A ring of stones has been set in the middle of it, by someone, for a fire.',
    trace: ['Somebody camped here alone, and not long ago, and lit nothing. One blanket\'s width of the floor is brushed clean.', 'There is a scrap of wax-paper under the edge of a stone. It shines a little when you turn it, the colour of a new coin.'],
    fire: 'The ring of stones is dry, and the pocket has one mouth to watch.',
    short: 'An hour with your backs to the rock and your boots off.',
    down: 'You bed down in the pocket. One of you sits in the mouth of it with the light turned low.',
    quiet: 'The watch passes. Water, somewhere, and nothing else.',
    fought: 'Out of the passage, at the mouth of the pocket.',
    wake: 'You wake in the same dark you went to sleep in. The one on watch says it is morning, and nobody can prove otherwise.',
    northW: 'Four hours north. The cave narrows, and dries, and begins to climb, and then the wall on one side of you has a corner on it.',
    southF: 'Four hours back down, south, into the sound of the water.',
    helloF: 'The cave ends here, north. South is the way you came.',
    arriveF: 'The caves end at a wall, and somebody built it: cut stone, set into the living rock so close that you could not get a knife in.',
    seeF: ['There is a door in the wall. It is stone, it is shut, and there is no handle on this side of it, nor a keyhole, nor the marks of anyone having looked for one.', 'The signs cut round it are worn nearly flat. They are older than the king\'s road.'],
    seeFOld: 'You have seen this hand once before: on the second leg, round a seal that was older than the paving.',
    door: 'The stone is cold and does not give. You put your ear to it. There is nothing to hear.',
    wards: 'Signs, a double row of them, cut before anyone cut Rekknar\'s.',
    wardsKnow: '{who} follows them round with a finger and gets as far as this: they hold. Whether they are holding something in there or keeping something out of it, they do not say, and nor can {who}.',
    wardsNo: '{who} follows them round with a finger, twice, and shakes their head.',
    hub: 'The hub of a wheel in the dust, oak, iron-bound, long dry. There is a carter\'s mark burned in the end of it: a thorn-twig in a ring. It has been here for years. There is no cart.',
    oldcamp: 'People stopped here once, in some number, a long time ago. The dust has settled over all of it to the same depth.',
    helloC: 'Rock on both sides, and a cut that somebody widened by hand. The gallery is east.',
    helloCWest: 'Rock on both sides, and a cut that somebody widened by hand.',
    arriveC: 'The passage opens into a cut with a camp in it. There is cooking, and then there is not: someone has put a lid on it.',
    upC: 'Now they pick something up.', // (over the fight: who they are has just been said)
    seeC: 'Duergar, grey and quiet, getting up without hurry. Behind them something is leaning on the wall as if it were part of it, a giant made of the same stone.',
    askC: 'They have not picked anything up yet. They are waiting to see what you do.',
    leaveC: 'You go back the way you came, and nobody follows. Behind you the lid comes off the pot.',
    againC: 'The giant has not leaned back again. The duergar have their picks in their hands this time.',
    box: 'The strongbox has a duergar lock on it, and there was a duergar key.',
    boxDone: 'The strongbox, open and empty.',
    pot: 'Something grey, with beans in it. It is still warm. Nobody is that hungry.',
    toC: 'You leave the pool behind, west, by a crack in the wall that turns into a passage and then into a cut.',
    toG: 'The cut runs on east, and narrows, and lets you out beside still water.',
    nestShut: 'South and west the cut closes down to a crack with old silk packed into it, grey, from the far side. It does not shift.',
    toNest: 'South and west, down the draught, to where the cocoons are.'
  };
  function noise(x, y) { var s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); }
  function paint(w, h, open) { var rows = []; for (var y = 0; y < h; y++) { var r = ''; for (var x = 0; x < w; x++) r += open(x, y) || '#'; rows.push(r); } return rows; }
  function inR(r, x, y) { return x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3]; }
  function on(list, x, y) { return list.some(function (q) { return q[0] === x && q[1] === y; }); }
  // a floor's bits and pieces on raw cave: a stalagmite or a rough square, by a seeded roll, never on a square `keep` holds clear
  function litter(x, y, p, keep) { return keep || noise(x + 3, y + 1) < 1 - p ? '.' : noise(y, x) > 0.45 ? 'P' : 'r'; }

  // a floor's odd corners shut: an open square that can't be walked to square-on from any of `from` is rock
  function whole(rows, from) {
    var g = rows.map(function (r) { return r.split(''); }), seen = {}, q = from.map(function (p) { return p.slice(); });
    while (q.length) { var p = q.pop(), k = p.join(), c = (g[p[1]] || [])[p[0]]; if (seen[k] || !c || c === '#') continue; seen[k] = 1; if ('Pck'.indexOf(c) >= 0) continue; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { q.push([p[0] + d[0], p[1] + d[1]]); }); }
    return g.map(function (r, y) { return r.map(function (c, x) { return seen[x + ',' + y] ? c : '#'; }).join(''); });
  }

  // ================================================================ THE FLOORS
  // the gallery, 32 x 30: the neck x 14-16 from y 22 down; the cavern y 3-22; the ledge x 13-20, y 3-5, two steps up, its slab at 12,4; the cocoons on the north wall; the pool west
  WR.PILLARS = [[8, 12], [11, 13], [13, 10], [16, 12], [20, 11], [22, 14], [10, 17], [18, 17], [23, 9]];
  HW.ROWS[WR.GALLERY] = whole(paint(32, 30, function (x, y) {
    if (y >= 21) return x >= 14 && x <= 16 ? '.' : y === 21 && x >= 12 && x <= 18 ? '.' : null;
    if (y >= 16 && y <= 18 && x < 6) return '.';                                   // (the giant's cut's mouth)
    if (y >= 6 && y <= 8 && x > 24) return '.';                                    // (the way on)
    if (x >= 13 && x <= 20 && y >= 3 && y <= 5) return 'L';
    if (x === 12 && y === 4) return '/';
    if (y === 3 && (x === 5 || x === 7 || x === 9)) return 'c';
    var dx = (x - 15) / 12.2, dy = (y - 12.5) / 9.8, d = dx * dx + dy * dy + (noise(x >> 1, y >> 1) - 0.5) * 0.16;
    if (d > 1 && !(y >= 4 && y <= 6 && x >= 5 && x <= 24) || y < 3 || (y === 3 && x > 11)) return null;
    if (on(WR.PILLARS, x, y)) return 'P';
    var px = (x - 6.5) / 2.6, py = (y - 10.5) / 2.4; if (px * px + py * py < 1) return '~';
    if (x + y > 36 && x > 18 && y > 13 && noise(x, y) > 0.25) return 'r';
    return '.';
  }), [[15, 28]]);
  // the hold, 38 x 28: three shelves going down east, the top x 0-10, the middle x 11-21, the bottom x 22 on; a ramp down each (x 10-13 at y 17-18, x 20-23 at y 7-8); a passage
  // in at the west, and out at the north end of the bottom shelf
  WR.shaftAt = function (x, y) { var s = WR.SHAFT, dx = x - s[0], dy = y - s[1]; return dx * dx + dy * dy <= s[2] * s[2]; };
  HW.ROWS[WR.HOLD] = whole(paint(38, 28, function (x, y) {
    if (x < 5) return y >= 12 && y <= 14 ? '.' : null;
    if (x >= 28 && x <= 30 && y < 6) return '.';
    var dx = (x - 20) / 16.4, dy = (y - 13.5) / 11, d = dx * dx + dy * dy + (noise(x >> 1, (y >> 1) + 9) - 0.5) * 0.14; if (d > 1 || y < 3) return null;
    if (WR.shaftAt(x, y)) return '.';
    if (on(WR.STORES, x, y)) return 'k';
    var keep = y >= 6 && y <= 19 && x >= 11 && x <= 24 || y >= 11 && y <= 18 && x < 14 || x > 26 && y < 8;
    return litter(x, y, 0.1, keep);
  }), [[1, 13]]);
  HW.HEIGHTS[WR.HOLD] = HW.ROWS[WR.HOLD].map(function (r, y) { return r.split('').map(function (c, x) {
    if (y >= 17 && y <= 18 && x >= 10 && x <= 13) return ['6', '5', '4', '3'][x - 10];
    if (y >= 7 && y <= 8 && x >= 20 && x <= 23) return ['3', '2', '1', '0'][x - 20];
    return x <= 10 ? '6' : x <= 21 ? '3' : '0';
  }).join(''); });
  // the caves between, 30 x 60: one passage on a bent line, wide and narrow by turns, a squeeze one square wide, the face at y WR.LIP (the north side four steps up), the pocket
  WR.LINE = [[15, 59], [15, 54], [20, 49], [20, 44], [13, 39], [16, 33], [16, 26], [12, 20], [17, 13], [14, 6], [14, 0]];
  WR.SQUEEZE = [47, 45];
  WR.wayAt = function (y) { var P = WR.LINE; for (var i = 0; i + 1 < P.length; i++) if (y <= P[i][1] && y >= P[i + 1][1]) return P[i][0] + (P[i + 1][0] - P[i][0]) * (P[i][1] - y) / (P[i][1] - P[i + 1][1]); return 14; };
  HW.ROWS[WR.WAY] = whole(paint(30, 60, function (x, y) {
    var c = WR.wayAt(y), half = y > 56 || y < 3 ? 1.5 : 2.4 + noise(5, y >> 1) * 2.4 + (y >= 27 && y <= 36 ? 0.8 : 0);
    if (y <= WR.SQUEEZE[0] && y >= WR.SQUEEZE[1]) return x === 20 ? '.' : null;
    if (inR(WR.POCKET, x, y)) return (x === 5 || x === 10) && (y === 33 || y === 38) ? null : '.';
    if (x === 11 && y >= 35 && y <= 36) return '.';
    if (y === WR.LIP || y === WR.LIP - 1 || y === WR.LIP + 1) half = 3;
    if (Math.abs(x - c) > half) return x > 10 && x < c && y >= 35 && y <= 36 ? '.' : null;
    return litter(x, y, 0.13, Math.abs(x - c) < 1.6 || Math.abs(y - WR.LIP) < 3);
  }), [[15, 58], [14, 1]]);
  HW.HEIGHTS[WR.WAY] = HW.ROWS[WR.WAY].map(function (r, y) { return r.replace(/./g, y <= WR.LIP ? '4' : '0'); });
  HW.CLIMB[WR.WAY] = { climb: 4, faces: [[0, WR.LIP - 1, 30, 3, 'rough']] };
  // the fort's foot, 26 x 26: the cave widening to the wall across its north end (dressed stone, y 5 and up)
  HW.ROWS[WR.FOOT] = whole(paint(26, 26, function (x, y) {
    if (y < 6) return null;
    if (y <= 7) return x >= 5 && x <= 20 ? '.' : null;
    var half = y > 22 ? 1.6 : y > 18 ? 3 + noise(4, y) : 8 - (y > 14 ? (y - 14) * 0.9 : 0) + (noise(7, y >> 1) - 0.5) * 1.6;
    if (Math.abs(x - 12.5) > half) return null;
    return litter(x, y, 0.1, Math.abs(x - 12.5) < 3 || y < 9 || inR([15, 12, 6, 5], x, y));
  }), [[12, 24]]);
  // the giant's cut, 28 x 24: the camp in a cut y 4-14, in from the west side of its south end, out at its east
  HW.ROWS[WR.CUT] = whole(paint(28, 24, function (x, y) {
    if (y >= 9 && y <= 11 && x > 19) return '.';
    if (y > 14) return x >= 7 + (y > 19 ? 0 : 1) && x <= 10 ? '.' : null;
    var dx = (x - 13) / 8.4, dy = (y - 8.8) / 6, d = dx * dx + dy * dy + (noise(x >> 1, y + 5) - 0.5) * 0.18; if (d > 1 || y < 4) return null;
    return litter(x, y, 0.08, Math.abs(x - 13) < 4 || y > 7);
  }), [[26, 10]]);

  // ---------------------------------------------------------------- the tables (as js/highway3n.js does it)
  Object.assign(HW.LEGEND, { L: 'caveFloor', '/': 'caveFloor', c: 'caveFloor' }); // (the grid's own letters, laid back over them: HW.floor)
  var KEYS = WR.KEYS = [WR.GALLERY, WR.HOLD, WR.WAY, WR.FOOT, WR.CUT];
  KEYS.forEach(function (k) { HW.ROADS.push(k); }); HW.ZONE[WR.WAY] = 'cavesway';
  HW.ARRIVE[WR.GALLERY] = L.arriveG; HW.ARRIVE[WR.HOLD] = L.arriveH; HW.ARRIVE[WR.WAY] = L.arriveW; HW.ARRIVE[WR.FOOT] = L.arriveF; HW.ARRIVE[WR.CUT] = L.arriveC;
  HW.HELLOS[WR.WAY] = L.helloW; HW.HELLOS[WR.FOOT] = L.helloF;
  // a way off a floor's side (HW.map makes the ways off its first and last rows): every open square of that column
  var edge = function (cx, x, side) { for (var y = 0; y < cx.h; y++) if (cx.rows[y].charAt(x) !== '#') cx.trig.push({ id: 'hwwEdge' + side + y, rect: [x, y, 1, 1], on: 'step', script: 'hw2:warEdge', side: side }); };
  WR.edges = function (key) { var rows = HW.ROWS[key], out = HW.endRows(rows), w = rows[0].length; rows.forEach(function (r, y) { [0, w - 1].forEach(function (x) { if ('.=r'.indexOf(r.charAt(x)) >= 0) out.push([x, y]); }); }); return out; };
  var say = function (cx, id, rect, text, once) { cx.trig.push({ id: id, rect: rect, on: once === false ? 'use' : 'step', script: 'hw:sign', text: text, once: once !== false }); };
  var set = function (cx, id, rect, script, flag) { cx.trig.push({ id: id, rect: rect, on: 'step', script: script, cond: '!flag:' + flag }); };

  HW.FLOORX[WR.GALLERY] = function (def, f) { def.rubble = true; def.climb = 2; def.hud = 'The Cocoon Gallery'; def.wallWebs = [[4, 5, 'y', 60], [10, 4, 'x', 70], [6, 4, 'x', 74]]; HW.HELLOS[WR.GALLERY] = f.galleryWon || !HW.warOpen(f) ? L.helloGEmpty : L.helloG; };
  HW.MAPX[WR.GALLERY] = function (cx) {
    var f = cx.flags; edge(cx, 0, 'west'); edge(cx, cx.w - 1, 'east');
    if (HW.warOpen(f)) { set(cx, 'hwwGalS', [11, 21, 9, 1], 'hw2:gallery', 'galleryWon'); set(cx, 'hwwGalW', [4, 15, 1, 5], 'hw2:gallery', 'galleryWon'); set(cx, 'hwwGalE', [25, 6, 1, 3], 'hw2:gallery', 'galleryWon'); }
    [[5, 3], [7, 3], [9, 3]].forEach(function (q, i) { say(cx, 'hwwCocoon' + i, [q[0], q[1], 1, 1], L.cocoons, false); });
    say(cx, 'hwwPool', [9, 9, 1, 4], L.pool);
    cx.lights.push({ id: 'cocoonglow1', kind: 'map', x: 5, y: 3, bright: 0, dim: 40, color: 'violet' }, { id: 'cocoonglow2', kind: 'map', x: 9, y: 3, bright: 0, dim: 40, color: 'violet' }); // (data/cavern.js's own)
  };
  HW.WHEREX[WR.GALLERY] = function (t) { return t.y >= 21 ? 'the neck, behind the wide seal' : t.x < 5 ? 'the crack in the west wall' : t.x > 24 ? 'the way on, under the ledge' : 'the Cocoon Gallery'; };

  HW.FLOORX[WR.HOLD] = function (def, f) {
    def.rubble = true; def.climb = 3; def.hud = 'The Drow\'s Hold'; def.hwDress = WR.HOLD; def.warShaft = true; def.warBare = WR.BARE.slice(); HW.HELLOS[WR.HOLD] = f.drowholdWon ? L.helloHDone : L.helloH;
  };
  HW.MAPX[WR.HOLD] = function (cx) {
    var f = cx.flags; edge(cx, 0, 'west'); set(cx, 'hwwHold', [8, 3, 1, 22], 'hw2:hold', 'drowholdWon');
    WR.STORES.forEach(function (q, i) { cx.trig.push({ id: 'hwwStores' + i, rect: [q[0], q[1], 1, 1], on: 'use', script: 'hw2:stores' }); });
    say(cx, 'hwwBare', [WR.BARE[0], WR.BARE[1], 2, 2], L.bare); say(cx, 'hwwCamp', [12, 5, 1, 16], L.camp);
    for (var x = 26; x <= 34; x++) for (var y = 13; y <= 21; y++) if (WR.shaftAt(x, y)) say(cx, 'hwwShaft' + x + '_' + y, [x, y, 1, 1], L.shaft, false);
    if (f.drowholdWon && !f.drowholdLoot) cx.trig.push({ id: 'hwwLoot', rect: [18, 12, 1, 1], on: 'use', script: 'hw2:holdLoot' });
  };
  HW.WHEREX[WR.HOLD] = function (t) { return t.x <= 10 ? 'the top shelf' : t.x <= 21 ? 'the camp on the middle shelf' : t.y < 6 ? 'the way on, north' : 'the bottom shelf, by the shaft'; };
  HW.DRESS_MORE[WR.HOLD] = ['drowhold_p1', 'hwstores_p1']; HW.DRESS_MORE[WR.FOOT] = ['hwstores_p1', 'fortwall_p1']; HW.DRESS_MORE[WR.CUT] = ['giantcut_p1'];
  HW.FIT[WR.HOLD] = WR.STORES.map(function (q, i) { return { id: 'store' + i, k: 'hwstores_p1', cells: [i % 2 ? 'bonded_crate_low' : 'bonded_crate_tall'], at: q }; })
    .concat(WR.SILK.map(function (q, i) { return { id: 'silk' + i, k: 'drowhold_p1', cells: [q[0]], at: q.slice(1) }; }))
    .concat(WR.BEDS.map(function (q, i) { return { id: 'bed' + i, k: 'drowhold_p1', cells: ['bedroll_' + q[0]], at: q.slice(1), flat: true }; }))
    .concat(WR.LIPS.map(function (q, i) { return { id: 'lip' + i, k: 'drowhold_p1', cells: [q[0]], at: q.slice(1), flat: true }; }), [{ id: 'coil', k: 'drowhold_p1', cells: ['coil'], at: WR.COIL, flat: true }]);

  HW.FLOORX[WR.WAY] = function (def) { def.rubble = true; def.climb = HW.CLIMB[WR.WAY].climb; def.faces = HW.CLIMB[WR.WAY].faces.map(function (q) { return q.slice(); }); def.doorClick = HW.ledgeClick; def.hud = 'The Caves Between'; def.warRing = WR.RING.slice(); };
  HW.MAPX[WR.WAY] = function (cx) {
    var f = cx.flags, m = Math.round(WR.wayAt(WR.LIP)); say(cx, 'hwwSqueeze', [20, 46, 1, 1], L.squeeze); say(cx, 'hwwLip', [m - 4, WR.LIP + 3, 9, 1], L.lip); say(cx, 'hwwPocket', [11, 35, 1, 2], L.pocket);
    for (var x = 0; x < cx.w; x++) if (cx.rows[WR.LIP].charAt(x) !== '#') cx.trig.push({ id: 'hwwLipTop' + x, rect: [x, WR.LIP, 1, 1], on: 'use', script: 'hw2:lipDown' });
    cx.trig.push({ id: 'hwwRing', rect: WR.RING.concat([1, 1]), on: 'use', script: 'hw2:warCamp' });
    if (WR.traceDue(f)) cx.trig.push({ id: 'hwwTrace', rect: [6, 33, 5, 6], on: 'step', script: 'hw2:warTrace' });
  };
  HW.WHEREX[WR.WAY] = function (t) { return inR(WR.POCKET, t.x, t.y) ? 'the dry pocket' : t.y <= WR.SQUEEZE[0] && t.y >= WR.SQUEEZE[1] ? 'the squeeze' : t.y <= WR.LIP ? 'the caves between, over the climb' : 'the caves between'; };

  HW.DRESSED[WR.FOOT] = [4, 1, 21, 5];
  // the built wall in its own stone (art-wanted 147, 12-27, tools/fortwall-sheet.py): sixteen squares, x 5 to 20, the slab on the door's own square, the signs on the squares that read them
  WR.SIGNS = [-3, -2, 3, 4];
  HW.FACES[WR.FOOT] = (function () { var o = {}; for (var i = 0; i < 16; i++) { var k = (i < 10 ? '_0' : '_') + i; o['L:' + (5 + i) + ',5'] = ['fortwall_p1', 'wall' + k, 'over' + k]; } return o; })();
  HW.FIT[WR.FOOT] = [{ id: 'hub', k: 'hwstores_p1', cells: ['wheel_flat'], at: WR.HUB, flat: true }];
  HW.FLOORX[WR.FOOT] = function (def) { def.rubble = true; def.hud = 'The End of the Caves'; def.hwDress = WR.FOOT; };
  HW.MAPX[WR.FOOT] = function (cx) {
    var d = WR.FOOTDOOR, f = cx.flags; if (!f.fortFootSeen) cx.trig.push({ id: 'hwwFoot', rect: [3, 11, 20, 1], on: 'step', script: 'hw2:fortSee' });
    say(cx, 'hwwDoor', [d[0], 6, 1, 1], L.door, false); WR.SIGNS.forEach(function (i) { cx.trig.push({ id: 'hwwWards' + i, rect: [d[0] + i, 6, 1, 1], on: 'use', script: 'hw2:wards' }); });
    say(cx, 'hwwHub', WR.HUB.concat([1, 1]), L.hub, false); say(cx, 'hwwOldCamp', [16, 12, 1, 5], L.oldcamp);
    cx.lights.push({ id: 'wardglow', kind: 'map', x: d[0], y: 6, bright: 0, dim: 20, color: 'violet' });
  };
  HW.WHEREX[WR.FOOT] = function (t) { return t.y <= 11 ? 'the foot of the built wall' : 'the end of the caves'; };

  // the duergar's camp drawn (art-wanted 148, giantcut_p1): the pot on its fire, three stone seats round it (stepped over, as the floor is), the strongbox shut till it is opened, and
  // the giant sitting against the north wall, breathing -- gone while one stands (the look at them, the fight), and never sat down again once it has been up
  WR.SEATS = [['a', 11, 9], ['b', 12, 12], ['c', 14, 10]]; WR.SIT = [14, 5];
  WR.giantUp = function () { var B = D.battle; return !!B && (B.units || []).some(function (u) { return /^stonegiant/.test(u.kind); }); };
  WR.campFit = function (f) {
    var l = [{ id: 'box', k: 'giantcut_p1', cells: [f.giantBox ? 'box_open' : 'box'], at: WR.BOX, stand: 'the strongbox' }, { id: 'pot', k: 'giantcut_p1', cells: ['pot'], at: [13, 11], fps: 7 }]
      .concat(WR.SEATS.map(function (q) { return { id: 'seat' + q[0], k: 'giantcut_p1', cells: ['seat_' + q[0]], at: q.slice(1), flat: true }; }));
    if (!f.giantWon && !f.giantFought) l.push({ id: 'giant', k: 'giantcut_p1', cells: ['giant' + (f.giantLook || 1)], at: WR.SIT, off: [0, 16], fps: 0.7, away: WR.giantUp });
    return l;
  };
  HW.FIT[WR.CUT] = WR.campFit({});
  HW.FLOORX[WR.CUT] = function (def, f) { def.rubble = true; def.hud = 'The Giant\'s Cut'; def.hwDress = WR.CUT; def.fire = [13, 11]; def.fireOwn = true; if (!f.giantWon && !f.giantLook) f.giantLook = D.rand() < 0.5 ? 1 : 2; HW.FIT[WR.CUT] = WR.campFit(f); if (f.giantFought && !f.giantWon) def.warGiant = [13, 4, f.giantLook]; HW.HELLOS[WR.CUT] = f.nestCrushed || !M.FLOORS[WR.NEST] ? L.helloC : L.helloCWest; };
  HW.MAPX[WR.CUT] = function (cx) {
    var f = cx.flags; edge(cx, cx.w - 1, 'east'); set(cx, 'hwwGiantE', [20, 8, 1, 5], 'hw2:giant', 'giantWon'); set(cx, 'hwwGiantS', [6, 15, 6, 1], 'hw2:giant', 'giantWon');
    cx.trig.push({ id: 'hwwBox', rect: WR.BOX.concat([1, 1]), on: 'use', script: 'hw2:giantBox' }); say(cx, 'hwwPot', [13, 11, 1, 1], L.pot, false);
    cx.lights.push({ id: 'duergarfire', kind: 'map', x: 13, y: 11, bright: 15, dim: 15, color: 'fire', flame: true });
  };
  HW.WHEREX[WR.CUT] = function (t) { return t.y > 14 ? 'the way down to the nest' : t.x > 19 ? 'the way to the gallery' : 'the giant\'s cut'; };

  Object.assign(HW.USE_NAMES, { hwwCocoon0: 'a cocoon', hwwCocoon1: 'a cocoon', hwwCocoon2: 'a cocoon', hwwLoot: 'the drider\'s bedding', hwwRing: 'the ring of stones', hwwDoor: 'the door', hwwHub: 'a wheel\'s hub', hwwBox: 'the strongbox', hwwPot: 'the pot' });
  WR.STORES.forEach(function (q, i) { HW.USE_NAMES['hwwStores' + i] = 'the garrison\'s stores'; }); WR.SIGNS.forEach(function (i) { HW.USE_NAMES['hwwWards' + i] = 'the old signs'; });
  for (var ux = 0; ux < 38; ux++) { HW.USE_NAMES['hwwLipTop' + ux] = 'the edge: climb down'; for (var uy = 13; uy <= 21; uy++) HW.USE_NAMES['hwwShaft' + ux + '_' + uy] = 'the shaft'; }

  var floorOf = function (key, place, sub, gates, save) { return { src: key, own: true, map: HW.map(key), door: key, place: place, sub: sub, save: !!save, clock: true, iso: true,
    rate: { squaresPerHour: 500, fightHours: 0.25 }, phase: function () { return 'dark'; }, phaseLine: function () { return ''; }, gates: gates }; };
  M.FLOORS[WR.GALLERY] = floorOf(WR.GALLERY, 'The Cocoon Gallery', 'behind the wide seal', { south: [15, 28, [0, -1]], west: [1, 17, [1, 0]], east: [30, 7, [-1, 0]] });
  M.FLOORS[WR.HOLD] = floorOf(WR.HOLD, 'The Drow\'s Hold', 'an hour under the king\'s road', { west: [1, 13, [1, 0]], north: [29, 1, [0, 1]] });
  M.FLOORS[WR.WAY] = floorOf(WR.WAY, 'The Caves Between', 'under the mountain', { south: [15, 58, [0, -1]], north: [14, 1, [0, 1]] });
  M.FLOORS[WR.FOOT] = floorOf(WR.FOOT, 'The End of the Caves', 'a wall somebody built', { south: [12, 24, [0, -1]] });
  M.FLOORS[WR.CUT] = floorOf(WR.CUT, 'The Giant\'s Cut', 'behind the king\'s road', { east: [26, 10, [-1, 0]], south: [8, 22, [0, -1]] });
  // the pocket's morning saves there (WR.camp), so the caves' floor has a door of its own, as the lamps do: no site on THE WORLD
  var W = D.world;
  if (W && W.DOORS) { W.DOORS[WR.WAY] = { roam: WR.WAY, gates: { south: [0, 1] } }; if (W.APPROACH) W.APPROACH[WR.WAY] = { mi: 4, z: Infinity }; }
  var SEALAT = [27, 18, [0, 1]];
  HW.NEXT[WR.GALLERY] = { south: { key: N3.SEAL, at: SEALAT, hours: 0.1, lines: [L.outSeal] }, west: { key: WR.CUT, at: [26, 10, [-1, 0]], hours: 0.5, lines: [L.toC] }, east: { key: WR.HOLD, at: [1, 13, [1, 0]], hours: 1, lines: [L.downG] }, north: null };
  HW.NEXT[WR.HOLD] = { west: { key: WR.GALLERY, at: [30, 7, [-1, 0]], hours: 1, lines: [L.upG] }, north: { key: WR.WAY, at: [15, 58, [0, -1]], hours: 4, lines: [L.northH] }, south: null };
  HW.NEXT[WR.WAY] = { south: { key: WR.HOLD, at: [29, 1, [0, 1]], hours: 4, lines: [L.backH] }, north: { key: WR.FOOT, at: [12, 24, [0, -1]], hours: 4, lines: [L.northW] } };
  HW.NEXT[WR.FOOT] = { south: { key: WR.WAY, at: [14, 1, [0, 1]], hours: 4, lines: [L.southF] }, north: null };
  HW.NEXT[WR.CUT] = { east: { key: WR.GALLERY, at: [1, 17, [1, 0]], hours: 0.5, lines: [L.toG] }, south: null, north: null }; // (south: the nest, WR.joinNest)
  HW.NORTH[WR.CUT] = L.nestShut; HW.NORTH[WR.FOOT] = L.door;
  // THE NEST'S END (js/nest.js calls WR.joinNest and takes WR.fromNest as it loads, after this file): the gap behind where she stood, open once the nest is done; with no such floor, the cut's south end is a crack
  WR.fromNest = { key: WR.CUT, at: [8, 22, [0, -1]], hours: 0.5, lines: ['Behind her, up the draught: a crack, and a passage, and a cut that somebody widened by hand.'] };
  WR.joinNest = function (at) { HW.NEXT[WR.CUT].south = { key: WR.NEST, at: at, hours: 0.5, lines: [L.toNest] }; };

  // a fight leaves by every way out of the floor, not its ends alone
  var floor0 = M.floor;
  M.floor = function (key, q, flags, hour) { var def = floor0.apply(this, arguments); if (KEYS.indexOf(key) >= 0) { def.fightDoors = WR.edges(key); } return def; };
  KEYS.forEach(function (k) { HW.EXITS_LINES[k] = '{g}A way out: only by the ways off this floor, when one of you can reach one this turn (the pale squares). One of you out takes the party with them.{/}'; });

  // ================================================================ THE WIDE SEAL, CUT (hw_sealroad; the road lane dresses it: QUEUE item 8)
  WR.HOLE = [N3.WIDE[0], N3.WIDE[1] - 3, 3, 3]; // (the three squares north of the neck, three deep, and the way in at the last of them)
  HW.ROOMS[N3.SEAL].forEach(function (b) { if (b[4] === 'the side passage') b[1] = WR.HOLE[1]; });
  var rows0 = HW.rowsOf, seals0 = HW.sealsOf, mapS = HW.MAPX[N3.SEAL], whereS = HW.WHEREX[N3.SEAL];
  HW.rowsOf = function (key, flags) { var rows = rows0.apply(this, arguments); if (key !== N3.SEAL || !HW.wideCut(flags)) return rows; var h = WR.HOLE; return rows.map(function (r, y) { return y >= h[1] && y < h[1] + h[3] ? r.slice(0, h[0]) + '...' + r.slice(h[0] + 3) : r; }); };
  HW.sealsOf = function (key, flags) { var s = seals0.apply(this, arguments); return key === N3.SEAL && HW.wideCut(flags) ? s.filter(function (q) { return q[2] !== 'wide'; }) : s; };
  HW.MAPX[N3.SEAL] = function (cx) {
    mapS.apply(this, arguments); if (!HW.wideCut(cx.flags)) return;
    for (var i = cx.trig.length - 1; i >= 0; i--) if (cx.trig[i].id === 'hw3nWide') cx.trig.splice(i, 1);
    cx.trig.push({ id: 'hwwIn', rect: [WR.HOLE[0], WR.HOLE[1] + 1, 3, 1], on: 'step', script: 'hw2:warIn' });
  };
  HW.WHEREX[N3.SEAL] = function (t) { return t.x >= 25 && t.y < N3.WIDE[1] ? 'behind the wide seal' : whereS.apply(this, arguments); };
  HW.SCRIPTS2['hw2:warIn'] = function* (B) {
    if (!HW.warOpen(B.roam.flags)) { M.stepBack(B); D.sfx('popup'); B.card(R.wrap([L.turnedCut]), 420); yield 20; return; }
    yield* M.pass(B, 0.1); yield* M.go(B, WR.GALLERY, [15, 28], [0, -1], [L.into]);
  };
  // the gallery's three ways, by what stands
  var turn = function* (B, line) { M.stepBack(B); D.sfx('popup'); B.card(R.wrap([line]), 420); yield 20; };
  HW.SCRIPTS2['hw2:warEdge'] = function* (B, trig) {
    var f = B.roam.flags, key = R.def.key;
    if (key === WR.GALLERY && trig.side === 'east' && !HW.warOpen(f)) { yield* turn(B, HW.wideCut(f) ? L.silkCut : L.silkShut); return; }
    yield* HW.march(B, key, trig.side);
  };
  var trigger0 = M.trigger;
  M.trigger = function* (B, trig, at) {
    var f = B.roam && B.roam.flags, key = R.def && R.def.key;
    if (key === WR.GALLERY && trig.script === 'hw:back' && f && !HW.warOpen(f)) { yield* turn(B, HW.wideCut(f) ? L.sealCutInside : L.sealWhole); return; }
    if (key === WR.NEST && trig.script === 'hw:north' && f && !f.nestCrushed) { M.stepBack(B); return; } // (she is in front of it)
    yield* trigger0.apply(this, arguments);
  };

  // ================================================================ THE FIGHTS, on their own floors
  WR.last = null; // (what the last one was: the bench reads it)
  var relay = function* (B, at, face) { if (B.roam.hour == null) B.roam.hour = M.hourNow(R.q, B); yield* M.go(B, R.def.key, at || [B.roam.token.x, B.roam.token.y], face || (B.roam.fw ? B.roam.fw.slice() : [0, -1]), [], null, { quiet: true }); };
  // o: { why, flag, foes, line, back(token): the square and facing they come away to } -- true when it is won
  WR.fight = function* (B, o) {
    var R0 = B.roam, f = R0.flags, Gu = D.gulch, t0 = { x: R0.token.x, y: R0.token.y };
    var st = WR.last = { why: o.why, list: o.foes.map(function (q) { return q[0]; }), at: o.foes[0].slice(1), how: 'where they stood', flag: o.flag, music: o.music || 'boss', line: o.line,
      place: function (B2, placed) { if (Gu && Gu.placeOn) Gu.placeOn(B2, placed, o.foes, WR.minGap); placed.forEach(function (u) { u.payCR = true; if (u.kind === 'phasespider') u.ethereal = true; if (o.dress) o.dress(u); }); st.placed = placed.map(function (u) { return u.kind + '@' + u.x + ',' + u.y; }); } };
    yield* M.inPlace(B, o.why, st);
    if (D.top && B.roam.mode === 'over') return false; // (lost: the floor's own end)
    st.xp = B.roam.xpPaid || 0; if (f[o.flag]) return true;
    var bk = o.back(t0); R.dropGroups(B); yield 30; yield* relay(B, bk.slice(0, 2), bk[2]); return false; // (got away: they keep to their floor)
  };
  var halt = function (B) { var t = B.roam.token; B.roam.path = null; t.anim = 'idle'; t.animT = B.t; D.sfx('popup'); };
  HW.SCRIPTS2['hw2:gallery'] = function* (B) {
    var f = B.roam.flags; if (f.galleryWon) return; halt(B); var first = !f.gallerySeen; f.gallerySeen = 1;
    if (first && !HW.sceneRun) { var sG = yield* HW.showAt(B, [WR.GFOES[0][1], WR.GFOES[0][2] + 1], WR.GFOES.slice(0, 2), { id: 'ledgeglow', kind: 'map', x: WR.GFOES[0][1] - 1, y: WR.GFOES[0][2], bright: 10, dim: 15, color: 'violet' }); B.card(R.wrap([L.seeG]), 220); yield 130; yield* HW.showOff(B, sG, true); }
    if ((yield* WR.fight(B, { why: 'hwgallery', flag: 'galleryWon', music: 'thinwalls', foes: WR.GFOES, line: first ? (HW.sceneRun ? L.seeG : L.stirG) : L.againG, back: function (t) { return t.y >= 19 && t.x > 6 ? [15, 28, [0, -1]] : t.x < 13 ? [1, 17, [1, 0]] : [30, 7, [-1, 0]]; } }))) { B.card(R.wrap(L.doneG), 480); yield 40; }
  };
  HW.SCRIPTS2['hw2:hold'] = function* (B) {
    var f = B.roam.flags; if (f.drowholdWon) return; halt(B);
    if (!f.drowholdSeen) { f.drowholdSeen = 1; yield* HW.scene(B, { name: 'The drow\'s hold', what: 'on the middle shelf', look: WR.HFOES[0].slice(1), cast: WR.HFOES.slice(0, 3), fight: true }, function* (sc) { yield sc.narr(L.seeH); }); }
    else { B.card(R.wrap([L.againH]), 300); yield 30; }
    if ((yield* WR.fight(B, { why: 'hwdrowhold', flag: 'drowholdWon', music: 'thirdlamp', foes: WR.HFOES, line: L.upH, back: function () { return [1, 13, [1, 0]]; } }))) { B.card(R.wrap([L.doneH]), 420); yield 30; yield* relay(B); } // (laid again: her bedding to look in, the way on in the hello)
  };
  HW.SCRIPTS2['hw2:holdLoot'] = function* (B) {
    var f = B.roam.flags; if (f.drowholdLoot) return; f.drowholdLoot = 1; R.give(B, WR.LOOT, 1, 'the drider\'s'); D.sfx('chest');
    B.card(R.wrap([L.loot, '{y}' + DS.DATA.items[WR.LOOT].name + '{/}.']), 420); yield 20; yield* relay(B);
  };
  HW.SCRIPTS2['hw2:stores'] = function* (B) { var f = B.roam.flags; D.sfx('popup'); B.card(R.wrap([f.storesFound ? L.storesAfter : L.stores]), 480); f.storesFound = 1; yield 20; };
  // told to whoever keeps Third Lamp once it is theirs again: Hedda, or Hroar if the four won it back alone (called from js/raid.js, a word with either)
  WR.storesDue = function (f) { return !!(f && f.storesFound && f.raidWon && !f.storesBack); };
  WR.tellHedda = function* (B, id) {
    var f = B.roam.flags, who = HW.WHO[id || 'heddaLamp'] || HW.WHO.hedda || { name: 'Hedda', sheet: 'pt_dwarf', side: 'right', row: 'trooper' }, nm = who.name.split(/[ ,]/)[0], h = L.hedda.map(function (l) { return l.replace('{who}', nm); }); if (!WR.storesDue(f)) return; f.storesBack = 1;
    yield* HW.scene(B, { name: who.name, what: 'at Third Lamp' }, function* (sc) { yield sc.by(who, [h[0]], who.row || 'grave'); yield sc.narr([h[1]]); yield sc.by(who, [h[2]], who.row || 'grave'); });
    B.roam.silver = (B.roam.silver || 0) + WR.SILVER; D.sfx('coin'); B.card([nm + ' pays ' + WR.SILVER + ' sp.'], 240); yield 20;
  };

  HW.SCRIPTS2['hw2:giant'] = function* (B) {
    var f = B.roam.flags, R0 = B.roam; if (f.giantWon) return; halt(B); var a = 0, sC;
    if (!f.giantFought) { if (!f.giantLook) f.giantLook = D.rand() < 0.5 ? 1 : 2; if (!HW.sceneRun) { sC = yield* HW.showAt(B, [13, 7], WR.CFOES); if (f.giantLook === 2) sC.cast[0].sheet = 'stonegiantm_p1'; } a = yield { prompt: { who: R0.token, title: 'THE GIANT\'S CUT', lines: R.wrap([L.seeC, L.askC]), opts: [{ label: 'FIGHT', value: 0 }, { label: 'BACK AWAY', value: 1 }] } }; if (sC) yield* HW.showOff(B, sC, a === 0); if (a !== 0) { M.stepBack(B); B.card(R.wrap([L.leaveC]), 300); yield 20; return; } }
    var ln = f.giantFought ? L.againC : L.upC; f.giantFought = 1; if (!f.giantLook) f.giantLook = D.rand() < 0.5 ? 1 : 2; // (her or him: his 10-04 "2 yes", a coin once a game)
    if ((yield* WR.fight(B, { why: 'hwgiant', flag: 'giantWon', music: 'underroad', foes: WR.CFOES, line: ln, dress: function (u) { if (u.kind === 'stonegiant' && f.giantLook === 2) u.sheet = 'stonegiantm_p1'; }, back: function (t) { return t.x > 14 ? [26, 10, [-1, 0]] : [8, 22, [0, -1]]; } }))) { B.card(R.wrap([[].concat(R.say8('deep.giantDone')).join(' ')]), 420); yield 30; yield* relay(B); }
  };
  HW.SCRIPTS2['hw2:giantBox'] = function* (B) {
    var f = B.roam.flags; D.sfx('popup'); if (f.giantBox || !f.giantWon) { B.card(R.wrap([L.boxDone]), 200); yield 20; return; }
    f.giantBox = 1; HW.FIT[WR.CUT].forEach(function (q) { if (q.id === 'box') q.cells = ['box_open']; }); B.roam.silver = (B.roam.silver || 0) + WR.BOXSILVER; D.sfx('coin'); B.card(R.wrap([L.box, 'Found ' + WR.BOXSILVER + ' sp.']), 320); yield 20;
  };

  // ================================================================ THE CAVES BETWEEN: the edge down, the pocket, the trace
  HW.SCRIPTS2['hw2:lipDown'] = function* (B) {
    var t = B.roam.token, x = t.x, y = WR.LIP + 1; if (t.y !== WR.LIP || !D.grid.canStand(t, x, y)) return; halt(B);
    B.card(R.wrap([L.lipDown]), 260); t.facing = D.spr.facingFor(0, 1); B.roam.fw = [0, 1]; t.tween = { fx: t.x, fy: t.y, fz: B.map.gz(t.x, t.y), t: 0, dur: 30, mode: 'climb' }; t.y = y; yield 30; t.anim = 'idle'; t.animT = B.t; D.grid.setup(B.map, B.units); yield* R.arrive(B);
  };
  // (js/copper.js: met, and on his way again, however he got clear of them -- never when he was killed)
  WR.traceDue = function (f) { return !!(f && f.torvaldMet && !f.torvaldTrace && !!f.torvaldFate && f.torvaldFate !== 'dead'); };
  HW.SCRIPTS2['hw2:warTrace'] = function* (B) { var f = B.roam.flags; if (!WR.traceDue(f)) return; f.torvaldTrace = 1; halt(B); B.card(R.wrap(L.trace), 520); yield 40; };
  // THE POCKET A CAMP: the hours' own offers (js/hours.js restOffers: a long rest only when one is owed), three watches as the silk-cutters' fire has them (js/gulch.js Gu.night: who stands
  // which, the sleepers' armour off), each a roll on the caves' table, fought where they lie; then the eight hours and the morning, saved there
  WR.watchRoll = function (k) { return D.rand() < WR.WATCHP; }; // (a bench pins it)
  HW.SCRIPTS2['hw2:warCamp'] = function* (B) {
    var H6 = D.hours, again = false, id = null, o, a; halt(B);
    while (true) {
      o = H6.restOffers({ hours: WR.REST });
      a = yield { prompt: { who: B.roam.token, title: 'THE DRY POCKET', lines: R.wrap([again ? H6.REST.again : L.fire].concat(o.why ? [o.why] : [])), opts: o.opts.map(function (q, i) { return typeof q === 'string' ? { label: q, value: i } : { label: q.label, value: i, off: q.off, disabled: q.off }; }) } };
      id = o.idOf(a); if (id === 'wait') { B.card(R.wrap([].concat(H6.placeTill(B, WR.REST))), 300); again = true; yield 20; continue; }
      break;
    }
    if (id === 'short') { B.card(R.wrap([L.short].concat(M.shortRestHere(B))), 420); yield 30; return; }
    if (id === 'long') yield* WR.night(B);
  };
  WR.night = function* (B) {
    var Gu = D.gulch, R0 = B.roam, party = R0.members.filter(function (u) { return Gu.hero(u) && u.hp > 0; }), asg = yield* Gu.watchAsk(B, party); if (!asg) return;
    var night = WR.lastNight = { fights: [], quiet: 0 }, keyOf = function (u) { return u.key || u.id; }, home = [R0.token.x, R0.token.y]; B.card(R.wrap([L.down]), 260); yield 30;
    for (var k = 1; k <= 3; k++) {
      var up = party.filter(function (u) { return asg[keyOf(u)] === k; }), names = up.map(function (u) { return u.name; }), p = WR.watchRoll(k) ? R.pick('cavesway', R0.flags) : null;
      if (!p || !p.list.length) { night.quiet++; B.card(R.wrap(['{y}THE ' + Gu.WATCH[k - 1] + ' WATCH{/}: ' + (names.length ? names.join(' and ') + '. ' : '') + L.quiet]), 200); yield 40; continue; }
      var off = Gu.sleepersOff(B, party.filter(function (u) { return asg[keyOf(u)] !== k; }));
      try { yield* M.inPlace(B, 'warwatch', { list: p.list.map(D.kind8), at: [13, 35], how: 'out of the passage', line: 'THE ' + Gu.WATCH[k - 1] + ' WATCH. ' + L.fought + (names.length ? ' ' + names.join(' and ') + ' on the watch.' : '') }); }
      finally { Gu.sleepersOn(B, off); }
      night.fights.push({ k: k, list: p.list.slice(), res: R0.lastOutcome });
      if (R0.mode === 'over' || (R0.lastOutcome !== 'won' && R0.lastOutcome !== 'escaped')) return; // (lost: the floor's own end)
      if (R0.lastOutcome === 'escaped') return; // (driven out of the pocket: no night slept there)
      R0.token.x = home[0]; R0.token.y = home[1]; R0.token.tween = null; R0.path = null; D.grid.setup(B.map, B.units); B.cache = null; B.focus(R0.token); // (back to their blankets)
    }
    R0.clockFights = R0.fights; var house = !!(R.house() && D.house && D.house.playing), h1 = (M.hourNow(R.q, B) + WR.REST) % 24, s0 = R.def.save; if (!house) R0.hour = h1;
    R.def.save = true; try { yield* D.house.sleepOnFloor(B, { line: L.wake, title: M.wakeAt(h1).title, music: 'inn', hours: WR.REST, before: function () { M.lightNow(B); } }); } finally { R.def.save = s0; }
    night.done = true;
  };

  // ================================================================ THE FORT'S FOOT: a look, the signs, no way through
  HW.SCRIPTS2['hw2:fortSee'] = function* (B) {
    var f = B.roam.flags; if (f.fortFootSeen) return; f.fortFootSeen = 1; halt(B);
    yield* HW.scene(B, { name: 'The end of the caves', what: 'a wall somebody built', look: [WR.FOOTDOOR[0] + 2, WR.FOOTDOOR[1] + 3] }, function* (sc) { yield sc.narr(L.seeF); if (f['seen:hw_delve']) yield sc.narr([L.seeFOld]); });
  };
  HW.SCRIPTS2['hw2:wards'] = function* (B) {
    D.sfx('popup'); var a = HW.bestRoll(B, 'arcana', 'int'), b = HW.bestRoll(B, 'religion', 'int'), r = !a || (b && b.t > a.t) ? b : a, sk = r === a ? 'Arcana' : 'Religion'; if (!r) return;
    var ok = r.t >= 20; WR.wardsLast = ok; // (the roll tells them only that it holds)
    B.card(R.wrap([L.wards, (ok ? L.wardsKnow : L.wardsNo).replace(/\{who\}/g, r.who), '{g}' + sk + ' ' + r.r + (r.v < 0 ? ' - ' + -r.v : ' + ' + r.v) + ' = ' + r.t + ' against DC 20.{/}']), 480); yield 20;
  };

  // ================================================================ WHAT THE CODE DRAWS (stand-ins, art-wanted): the shaft and its cut lines, the bare square, the ring of stones, the giant at the wall
  if (iso && iso.load) {
    var load0 = iso.load, at = function (x, y, z) { var c = iso.center(x, y, z || 0); return iso.toScreen(c.x, c.y); };
    iso.load = function (def) {
      var ga0 = def && def.warShaft && def.groundArt; if (ga0) def.groundArt = function (x, y) { return WR.shaftAt(x, y) ? HW.deepTile(null, 0) : ga0.apply(this, arguments); };
      var m = load0.apply(this, arguments); if (!def || !m || !m.at || !m.props) return m;
      var put = function (kind, s, o) { m.props.push(Object.assign({ kind: kind, sq: s, depth: s.x + s.y, layer: -0.9, gz: s.gz }, o)); m.sorted = null; };
      if (def.warShaft) m.sq.forEach(function (s) {
        if (!WR.shaftAt(s.x, s.y)) return; s.walk = false; s.chasm = true; s.stands = 'the shaft';
        if (WR.shaftAt(s.x - 1, s.y) && WR.shaftAt(s.x, s.y - 1)) return; // (its far rim, north and west: rock going down into it; the near lips and the silk over them are drowhold_p1's, WR.LIPS)
        put('warshaft', s, { draw: function (ctx) {
          var a = at(s.x, s.y, s.gz), up = !WR.shaftAt(s.x, s.y - 1), lf = !WR.shaftAt(s.x - 1, s.y), eR = WR.shaftAt(s.x + 1, s.y), eL = WR.shaftAt(s.x, s.y + 1); // (a square at the hole's corner keeps its rim to itself)
          for (var i = 0; i < 32; i++) for (var d = 0; d < 14; d += 2) { ctx.fillStyle = 'rgba(' + (74 - d * 4) + ',' + (68 - d * 4) + ',' + (62 - d * 4) + ',' + (1 - d / 15).toFixed(2) + ')'; if (up && (eR || d < 32 - i)) ctx.fillRect(Math.round(a.x + i), Math.round(a.y - 16 + i / 2 + d), 1, 2); if (lf && (eL || d < 32 - i)) ctx.fillRect(Math.round(a.x - i), Math.round(a.y - 16 + i / 2 + d), 1, 2); }
        } });
      });
      if (def.warBare) { var bs = m.at(def.warBare[0], def.warBare[1]); if (bs) put('warbare', bs, { draw: function (ctx) { // (two squares by two swept clean, four corners pressed into the stone)
        var P = function (dx, dy) { return at(bs.x + dx, bs.y + dy, bs.gz); }, q = [P(-0.3, -0.3), P(1.3, -0.3), P(1.3, 1.3), P(-0.3, 1.3)];
        ctx.beginPath(); q.forEach(function (p, i) { if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }); ctx.closePath(); ctx.fillStyle = 'rgba(190,184,176,0.20)'; ctx.fill();
        q.forEach(function (p) { ctx.fillStyle = 'rgba(12,10,12,0.75)'; ctx.fillRect(Math.round(p.x - 2), Math.round(p.y - 1), 5, 2); });
      } }); }
      if (def.warRing) { var rs = m.at(def.warRing[0], def.warRing[1]); if (rs) put('warring', rs, { draw: function (ctx) {
        var a = at(rs.x, rs.y, rs.gz); ctx.fillStyle = 'rgba(20,16,16,0.7)'; ctx.beginPath(); ctx.ellipse(a.x, a.y, 11, 5, 0, 0, 7); ctx.fill();
        for (var i = 0; i < 9; i++) { var an = i / 9 * 6.283, x = Math.round(a.x + Math.cos(an) * 14), y = Math.round(a.y + Math.sin(an) * 7); ctx.fillStyle = '#4a4540'; ctx.fillRect(x - 3, y - 2, 6, 4); ctx.fillStyle = '#7c756c'; ctx.fillRect(x - 3, y - 3, 5, 2); }
      } }); }
      if (def.warGiant) { var gs = m.at(def.warGiant[0], def.warGiant[1]); if (gs) put('wargiant', gs, { layer: undefined, depth: gs.x + gs.y + 1, draw: function (ctx) { // (the giant on its feet, after a fight the party ran from: gone while the fight's own stands)
        if (WR.giantUp()) return; var a = at(gs.x + 1, gs.y + 1, gs.gz); D.spr.draw(ctx, def.warGiant[2] === 2 ? 'stonegiantm_p1' : 'stonegiant_p1', 'idle', D.spr.facingFor(0, 1), 0, a.x, a.y, {});
      } }); }
      return m;
    };
  }

  // the journal: two of its own, neither the road's (PLAN 9, 11)
  var Cn = D.counter;
  if (Cn && Cn.OWN_QUESTS && Cn.QUESTS) {
    HW.MISSIONSW = [
      { id: 'hwdrowway', name: 'Where They Came From', show: 'flag:raidWon', done: 'flag:storesBack', text: 'The drow did not come up the road. They came through a seal, from behind it, and some of them will have gone back.', doneText: 'Third Lamp\'s five crates were an hour under the road, counted and not opened. The lamp has its forty-one again. Nobody can say what the drow came for.',
        steps: [{ 'if': '!flag:galleryWon', where: 'Below Third Lamp, in the side passage on the east side of the road: the wide seal, cut, and what is behind it.' }, { 'if': '!flag:drowholdWon', where: 'Under the ledge at the gallery\'s east end, and an hour down.' }, { 'if': '!flag:storesFound', where: 'The camp on the middle shelf: see what they carried off.' }, { where: 'Tell whoever keeps Third Lamp where the five are.' }] },
      { id: 'hwfortfoot', name: 'A Way Under the Mountains', show: 'flag:fortFootSeen', done: 'flag:fortFootSeen', text: '', doneText: 'There is a way under the mountains from the king\'s road to the Doors road, and it is shut at the far end: a built wall, older than Rekknar\'s seals, and a door with no handle on this side.', steps: [] }
    ];
    Cn.OWN_QUESTS = Cn.OWN_QUESTS.filter(function (q) { return q.id !== 'hwdrowway' && q.id !== 'hwfortfoot'; }).concat(HW.MISSIONSW);
    HW.MISSIONSW.forEach(function (q) { if (Cn.QUESTS.indexOf(q.id) < 0) Cn.QUESTS.push(q.id); });
  }
})();
