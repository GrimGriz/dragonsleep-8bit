/* DEEP16 — the fights. A fight is a map, a party level, the foes where they stand, and what the entry card says;
   a map's own foes and wave (data/cavern.js) are the default, a fight may name its own.
   The ladder (Griz, 09-27: "win this fight, level up, and we slowly fill out the bestiary"): one fight a level,
   1 to 9, the four from the 8-bit game built at that level by its own rules (R.makeHero). The fights are to be the
   8-bit game's own set pieces, built here first and slotted back into the 8-bit game later. */
'use strict';
(function () {
  var D = window.D16 = window.D16 || {};
  // the wagon's team (the inn yard; Griz 09-27: "add horses to the wagon"): hitched in front of the wagon, which faces +gx,
  // under the rail; two greys, each two squares nose to tail (11-11, RULED: "yes to the gulch and greys" -- a bay and a grey till then; the team is "the greys" in every word). Scenery: they hold their squares and startle when the run begins
  // (12-19, the solskaft-inn seat, his notes on ?fight=wagon: "the horses are at the back and the goblins are driving", and "the inn in the game has the stable north of
  // the inn, this one had it in the south": the yard re-laid as the walk has it, data/maps.js yard -- the wagon along y, its box at the north end and the greys before it,
  // heads north, each 1 x 2 along y as js/inn.js In.WAGONL.team; the two in the bed at its back, the south end)
  var TEAM = [{ at: [8, 9], sheet: 'horsegrey_p1', facing: 5, foot: [1, 2], blocks: true, team: true },
              { at: [9, 9], sheet: 'horsegrey_p1', facing: 5, foot: [1, 2], blocks: true, team: true }];
  var BED = [[8, 14], [9, 14]]; // (the wagon's back: the yard's V W 2 x 4 at 8-9, 11-14)
  D.FIGHTS = [
    // the first rungs (09-27, the Cowork seat, on Griz's "proceed with 4"): the 8-bit game's own creatures on the one map,
    // placed by hand; each names its foes and no wave. The blocks are data/foes.js; they fight by ai.js brute().
    { id: 'rats', bestiary: true, level: 1, map: 'cavern', name: 'The Rat Cellar', sub: 'under the Shaft Rows',
      intro: 'Rats the size of dogs, and two wolves that came in after them.', from: 'the north road table (giant rats; wolves)',
      foes: [{ id: 'rat1', kind: 'giantrat', at: [8, 3] }, { id: 'rat2', kind: 'giantrat', at: [12, 3] }, { id: 'rat3', kind: 'giantrat', at: [15, 5] },
             { id: 'wolf1', kind: 'wolf', at: [5, 6] }, { id: 'wolf2', kind: 'wolf', at: [16, 8] }], wave: null },
    { id: 'crypt', bestiary: true, level: 2, map: 'cavern', name: 'The Old Cut', sub: 'a sealed working, opened',
      intro: 'Four of the dead, on their feet, with the blades they were buried with.', from: 'the ladder\'s floor (SRD skeletons; not yet a set piece of the 8-bit game)',
      foes: [{ id: 'sk1', kind: 'skeleton', at: [7, 2] }, { id: 'sk2', kind: 'skeleton', at: [11, 3] }, { id: 'sk3', kind: 'skeleton', at: [14, 2] }, { id: 'sk4', kind: 'skeleton', at: [16, 5] }], wave: null },
    // ------------------------------------------------------------------ the 8-bit game's set pieces (09-27, the ladder seat, on Griz's word:
    // "start with boss fights from the 8-bit that don't involve water ... The otyugh fight should probably slot in there").
    // A rung may hold more than one fight: the set piece first, the bestiary's fights beside it (left/right on the ladder).
    { id: 'ettercap', story: true, level: 3, ladder: false, map: 'gulch', name: 'The Braiding Ettercap', sub: 'Web Gulch, the strung end', music: 'silk',
      intro: 'On a thick strand at the far end something sits braiding a cord. It stops when it sees you.',
      from: 'the 8-bit game: the Weigh-House bounty (events.js S.ettercap; ettercap + giant spider + two wolf spiders)', won: 'THE GULCH GOES QUIET.',
      // half again (10-03, Griz: "I think we should up the CR by a 1/2 for the early fights"; the overseer's call, x1.5 the adjusted XP): two
      // wolf spiders (ws1, ws2), the gulch's own (content/encounters.json gulch: wolf spiders 2-3, a giant spider with 1-2 of them), on the snared
      // lad's squares. For four at 3: 975 HARD before, 1500 HARD after (x1.54). invented.json#early-fights-half-again
      // (TURNED A QUARTER 10-31, with data/maps.js gulch: every `at` on that map -- here, the ettercap ladder's and the snared lad's below -- is the first draft's (x, y) as (y, 17 - x); the ettercap's seat is now (1, 10), on the ledge at the NW)
      foes: [{ id: 'ettercap', kind: 'ettercap', at: [1, 10] }, { id: 'gs1', kind: 'giantspider', at: [3, 7] },
             { id: 'ws1', kind: 'wolfspider', at: [5, 13] }, { id: 'ws2', kind: 'wolfspider', at: [6, 4] }], wave: null },
    // THE LADDER'S RUNGS 3 AND 4 KEEP THEIR OLD FIGHTS (10-28, Griz: "Take the leans" -- the difficulty lane §2.4/§3.3: the half again is the story's, "the ladders are not for this, as with
    // the Keeper"): each `<id>-ladder` record is its story fight as the ladder had it before 10-03 (the record of 9b849b2^ / 45c1dc5^ word for word, or the crew's as it stood before its
    // fourth, the chuul's before its frog), right after the story's own in this list -- its place on the rung (a rung is built from D.fightsAt, in this list's order) -- and the story's own carries `ladder: false`.
    { id: 'ettercap-ladder', level: 3, map: 'gulch', name: 'The Braiding Ettercap', sub: 'Web Gulch, the strung end', music: 'boss',
      intro: 'On a thick strand at the far end something sits braiding a cord. It stops when it sees you.',
      from: 'the 8-bit game: the Weigh-House bounty (events.js S.ettercap; ettercap + giant spider)', won: 'THE GULCH GOES QUIET.',
      foes: [{ id: 'ettercap', kind: 'ettercap', at: [1, 10] }, { id: 'gs1', kind: 'giantspider', at: [3, 7] }], wave: null },
    { id: 'landlord', level: 4, map: 'pool', name: 'The Landlord', sub: 'the Warrens, the deepest pool', music: 'boss',
      intro: 'It rises from its pool, all eye-stalk and tentacle. It will not leave the water.',
      from: 'the 8-bit game: the Warrens, FIGHT IT instead of the bucket (events.js; the otyugh)', won: 'THE POOL GOES STILL.',
      foes: [{ id: 'otyugh', kind: 'otyugh', at: [8, 4] }], wave: null },
    // THE SETTLING (RULED 09-30; deep16/js/wet.js): the wet as one grid -- the landlord, the three pools, the ooze and the jelly,
    // and the herd. The 8-bit trigger that fired first puts the lead on its own square (embed.at) and wakes its creature
    // (embed.wake); the rest sleep till their squares are stepped on (`triggers`), and the landlord till it is hurt or someone
    // stands at the edge of its water more than three rounds (RULED 09-30b: "the 3 rounds just the edge of his water"). One down,
    // and the crawlers come out of the pens (`pens`). One of the party off the edge takes them all back up to the 8-bit map
    // (oneLeavesAll). What is dead stays dead (the flags, through the seam). Every square here is the 8-bit map's: the grid is
    // turned (data/maps.js wet from8), and deep16/js/wet.js turns these with it
    { id: 'wet', story: true, map: 'wet', name: 'The Wet', sub: 'the Warrens, the settling pools', music: 'undertow', settling: true, oneLeavesAll: true,
      noCards: true, // (RULED 09-30c: "This should stay off the ladder, and probably not have start or end cards (no press e, just go)" -- no level: off the ladder)
      intro: 'Black water under the fall; the pools settling in the dark.',
      from: 'the 8-bit game: the Warrens, the wet (events.js S.jelly, S.poolOoze, S.landlord; js/wet.js)', won: 'THE WET GOES QUIET.', lost: 'THE HERD TAKES THEM.',
      foes: [{ id: 'otyugh', kind: 'otyugh', at: [7, 3], wet: 'landlord' }, { id: 'jelly', kind: 'ochrejelly', at: [22, 12], wet: 'jelly' },
             { id: 'poolooze', kind: 'grayooze', at: [29, 13], wet: 'poolooze' }],
      // the 8-bit's trigger spots (RULED 09-30c, Griz: "where lymen and barley are (north and south shores of jelly pool) should be jelly
      // trigger spots, both go dead when jelly dies ... Where Aurdin is grey ooze pool trigger spot ... and dies when the ooze does. Anything
      // exit row and south stays 8bit"): the jelly's on both shores of its pool, the pool ooze's at its puddle. On the grid a sleeper wakes
      // from the 3 x 3 round any of its spots (09-30b: "the center of a 9-tile square ... that will add the untriggered slime/ooze to the
      // fight"); the picture's four squares at the landlord's rim
      spots: { jelly: [[21, 14], [22, 14], [23, 14], [24, 14], [22, 9]], poolooze: [[29, 13]] }, picture: [[7, 8], [8, 8], [9, 8], [10, 8]],
      // the herd comes in over the south edge, out of the dark (RULED 09-30c: "the fallen attracted crawlers should come in from the southern
      // edge, 1 west of aurdin's e-w coordinate, and 5 squares east of 'crawlerspawn1'"): just past the edge, off the grid
      bucket: [3, 7], entrances: [[28, 19], [33, 19]], wave: null }, // (the bucket at the deepest pool's edge by the stair, the grid's (7, 40) -- 10-08; it was the 8-bit's (13, 5), past the landlord)
    // the expansion's (deep.js). The 8-bit game sizes them for its guests (EV.guestWeight: Pyro is worth two); the ladder
    // is the four, so each is sized hard for four by the DMG table (and says what the 8-bit game's list was)
    { id: 'cutseal', story: true, level: 5, map: 'camp', name: 'The Cut Seal', sub: 'the king\'s road, leg one', music: 'boss',
      intro: 'A warded wall, breached from the far side. Beyond it, a camp: hide tents, bones, a fire, and the smell of goblins. The camp comes up off its blankets, blades first.',
      from: 'the 8-bit game: deep.js S.cutSeal (as for four at 5; the king adds a bugbear and a worg)', won: 'THE CAMP IS BROKEN.',
      foes: [{ id: 'chief', kind: 'bugbearchief', at: [9, 3] }, { id: 'sgt', kind: 'hobsergeant', at: [12, 4] },
             { id: 'hob1', kind: 'hobgoblin', at: [6, 6] }, { id: 'hob2', kind: 'hobgoblin', at: [9, 7] }, { id: 'hob3', kind: 'hobgoblin', at: [13, 7] },
             { id: 'worg', kind: 'worg', at: [15, 5] }], wave: null },
    { id: 'pinned', story: true, level: 6, map: 'cut', name: 'Pinned', sub: 'the north cut', music: 'thinwalls',
      intro: 'A neck of rock at the back, walled with crates and packs. The rock beside the crates ripples like water. A leg comes out of it. Then the rest.',
      from: 'the 8-bit game: deep.js S.pinned (five phase spiders against the party, the king, Halldor and two troopers; three for the four)', won: 'THE WALLS ARE ONLY WALLS.',
      foes: [{ id: 'ps1', kind: 'phasespider', at: [3, 6], ethereal: true }, { id: 'ps2', kind: 'phasespider', at: [12, 4], ethereal: true },
             { id: 'ps3', kind: 'phasespider', at: [12, 9], ethereal: true }], wave: null },
    { id: 'brood', story: true, level: 7, map: 'nest', name: 'The Brood', sub: 'the nest', music: 'thinwalls',
      intro: 'A chamber hung with cocoons, and in the middle of it something the size of a cart, the same bruise-colour as the rest, but more. She turns all her eyes on you at once.',
      from: 'the 8-bit game: deep.js S.brood (the broodmother and four phase spiders, with Halldor and four troopers; one for the four)', won: 'THE BROODMOTHER IS DEAD.',
      foes: [{ id: 'brood', kind: 'broodmother', at: [8, 4] }, { id: 'ps1', kind: 'phasespider', at: [3, 3], ethereal: true }], wave: null },
    { id: 'trolls', level: 8, map: 'trollcave', name: 'Two Trolls', sub: 'the troll hole, the king\'s road\'s leg four', music: 'boss',
      intro: 'A cavern off the south side of the road, and a smell in it like a butcher\'s yard in summer. Big grey-green shapes, a lot of arms.',
      from: 'the 8-bit game: deep.js S.trolls (two trolls). Fire or acid stops the knitting', won: 'SOMEBODY SHOULD BURN THEM.',
      foes: [{ id: 'troll1', kind: 'troll', at: [6, 2] }, { id: 'troll2', kind: 'troll', at: [13, 5] }], wave: null },
    { id: 'rescue', story: true, level: 2, map: 'roost', name: 'The Rescue', sub: 'the dens, under the roost', roost: true, fliers: true, // (fliers: the bats fly, under the roost's 20 ft -- js/flight-ai.js, 10-08)
      intro: 'Down the side gallery a drive has gone wrong: a driver pinned in the dark, and the giant bats have turned. No fire under the roost. Blades and nerve.',
      from: 'the 8-bit game: events.js S.rescue (the cull; four giant bats). The roost\'s one law: fire and thunder are greyed', won: 'THE DRIVER COMES UP ALIVE.',
      foes: [{ id: 'bat1', kind: 'giantbat', at: [5, 1] }, { id: 'bat2', kind: 'giantbat', at: [11, 1] }, { id: 'bat3', kind: 'giantbat', at: [2, 5] }, { id: 'bat4', kind: 'giantbat', at: [13, 5] }], wave: null },
    { id: 'drain', story: true, level: 6, map: 'drain', name: 'The Drain Cut', sub: 'under the station', music: 'boss',
      intro: 'Something black lies across the floor down there, glossy and still. Two somethings. (Blades and lightning split them.)',
      from: 'the 8-bit game: deep.js S.drainCut (two black puddings)', won: 'THE DRAIN CUT IS CLEAR.',
      foes: [{ id: 'pud1', kind: 'pudding', at: [6, 3] }, { id: 'pud2', kind: 'pudding', at: [9, 6] }], wave: null },
    { id: 'fallback', level: 7, map: 'barricade', name: 'The Fallback Line', sub: 'the king\'s road, leg four', music: 'boss',
      intro: 'A line of crates across the road, and pale heads behind it: the ones who fell back from Third Lamp. Crossbows over the crates, and a captain\'s voice.',
      from: 'the 8-bit game: deep.js S.fallback (a blade-captain and four drow; hard for four at 7)', won: 'THE LINE BREAKS.',
      foes: [{ id: 'capt', kind: 'drow', at: [9, 3] }, { id: 'd1', kind: 'drowling', at: [4, 4] }, { id: 'd2', kind: 'drowling', at: [7, 4] },
             { id: 'd3', kind: 'drowling', at: [12, 4] }, { id: 'd4', kind: 'drowling', at: [15, 4] }], wave: null },
    { id: 'raid', story: true, level: 8, map: 'lamp', name: 'The Raid on Third Lamp', sub: 'the king\'s road: the station, taken', music: 'thirdlamp',
      intro: 'Third Lamp. Dark. Shapes moving in the station, pale-haired and quiet, and the garrison\'s crates pulled into a barricade. Steel in the dark, and a voice already weaving.',
      from: 'the 8-bit game: deep.js S.raid (a blade-captain, the spell-weaver and six drow, against the party with Brann and Hedda; two drow for the four)', won: 'THIRD LAMP IS LIT AGAIN.',
      foes: [{ id: 'weaver', kind: 'spellweaver', at: [9, 1] }, { id: 'capt', kind: 'drow', at: [11, 3] },
             { id: 'd1', kind: 'drowling', at: [4, 5] }, { id: 'd2', kind: 'drowling', at: [15, 5] }], wave: null },
    { id: 'giant', story: true, level: 8, map: 'giantcamp', name: 'The Giant\'s Camp', sub: 'the king\'s road, leg three', music: 'underroad',
      intro: 'A camp in a cut off the road: duergar, grey and quiet, and behind them, sitting against the wall as if it were part of it, a giant made of the same stone.',
      from: 'the 8-bit game: deep.js S.giant (a stone giant and three duergar)', won: 'IT GOES DOWN LIKE A WALL.',
      foes: [{ id: 'giant', kind: Math.random() < 0.5 ? 'stonegiant' : 'stonegiantm', at: [8, 1] },     // (her or him, a coin at page load: 10-04, Griz "2 yes")
              { id: 'dg1', kind: 'duergar', at: [5, 5] }, { id: 'dg2', kind: 'duergar', at: [11, 5] }, { id: 'dg3', kind: 'duergar', at: [14, 4] }], wave: null },
    // ON THE KEEPER'S MAP (2026-12-02, the mouse-and-maps seat; Griz 10-13: "Holding the Stair should use the keepers map, with maybe some dwarven hallway in the back?" --
    // the hallway is his "maybe" and is not built): the party on the dry landing at the top of the stair (the map's own entry), the crews below them on the flooded steps,
    // wading up out of the water. Was map 'siphon', its foes at (9,2) (6,3) (13,3) (4,5) (15,5)
    { id: 'stair', story: true, level: 2, map: 'floodstair', name: 'Holding the Stair', sub: 'the Warrens, the flooded stair', music: 'boss',
      intro: 'The siphon runs backward, and the night crews come down the daytime way to stop it. You have the top of the stair.',
      from: 'the 8-bit game: deep.js S.holdStair (a crew boss, two thugs, two of the night crew; the 8-bit game\'s easy fight at 6, hard for four at 2)', won: 'THE STAIR HOLDS.',
      foes: [{ id: 'boss', kind: 'crewboss', at: [5, 8] }, { id: 'th1', kind: 'thug', at: [6, 7] }, { id: 'th2', kind: 'thug', at: [6, 10] },
             { id: 'nc1', kind: 'robber', at: [4, 7] }, { id: 'nc2', kind: 'robber', at: [4, 10] }], wave: null },
    { id: 'snoot', story: true, level: 3, ladder: false, map: 'pithills', name: 'The Glory-Seekers', sub: 'the road south, by day', music: 'glory', // (map: the open hills since 11-24, E11 -- Griz of this fight, his play of 11-23: "we at least need to put this on a roaded hills map/one without walls"; data/maps.js pithills, the same squares)
      intro: 'Gnolls on the road: glory-seekers of the Snoot, young blood come north to prove themselves where somebody can see it. The challenge, by day.',
      from: 'the 8-bit game: events.js S.snoot (a glory-seeker, three gnolls, three hyenas)', won: 'THE LAST OF THEM RUNS SOUTH.',
      // half again (10-03, Griz: "I think we should up the CR by a 1/2 for the early fights"; the overseer's call, x1.5 the adjusted XP): a third
      // gnoll (gn3) and a third hyena (hy3), more of the pack's own kind (content/encounters.json snoot: gnolls 2-3, hyenas 3-4). For four at 3:
      // 840 MEDIUM before, 1325 HARD after (x1.58). invented.json#early-fights-half-again
      foes: [{ id: 'gs', kind: 'gloryseeker', at: [9, 2] }, { id: 'gn1', kind: 'gnoll', at: [6, 3] }, { id: 'gn2', kind: 'gnoll', at: [13, 4] }, { id: 'gn3', kind: 'gnoll', at: [11, 3] },
             { id: 'hy1', kind: 'hyena', at: [4, 5] }, { id: 'hy2', kind: 'hyena', at: [15, 5] }, { id: 'hy3', kind: 'hyena', at: [7, 6] }], wave: null },
    // A DOMINION WAGON MET ON THE GRID (11-24, the seat dominion-1124, on Griz's rulings of 11-24: "dominion wagon for the snoot with patrol lady, cleric, 2 sergeant, 4 foot
    // and 4 dragger"; "I like the sergeant for every 4 men (2 and 2 dragger)"): the Snoot's band against a wagon (snoot-mode/js/deep.js; till now the road north's chase,
    // roadcatch1, Amara and Willem's night fight, with its "They turn, and then they run again"). His patrol page, The Fare Home: "The line soldiers form two short walls
    // ... with the draggers behind them; the sergeants each take a flank -- never the same flank". The Blade's squad on the west, the Ledger's on the east, each sergeant at
    // his squad's outer end, his two line soldiers in front and his two draggers behind them; the lady and the mender back on the road by the wagon. The Snoot's list
    // comes squad by squad (SN.band), so each takes its own squad's spots; a second or third wagon's men stand beside the spots of their kind. ?fight=snootwagon&lvl=3&watch
    // THE LADY'S GUARD (2026-11-25, the seat snoot-1125 -- RULED, Griz: "Snoot wagons get 8 extra troops (6 foot, 2 dragger) (not a recruiting wagon)"): the Snoot's wagons'
    // third squad, six line soldiers and two draggers under the lady's own word (snoot-mode/js/data.js), across the road in front of the wagon -- the shields a rank before
    // the bench, a pike either side of the lady and the mender. Their spots come after the flanks', so the Snoot's list seats each squad on its own; `listOnly`: they are seats for
    // the Snoot's list, and the door alone (?fight=snootwagon) fields the patrol of his page as it stood -- the rows and benches on that door (the two walls, Wagon Drill) are
    // written to it (js/battle.js). The lady's spot seats whichever patron's lady the wagon sends (data/foes.js patrolladyfiend, -mirror, -fae: `seatAs`); the door's is the patrol lady
    // THE DOOR AT LEVEL 5 (RULED 2026-12-02, Griz: "They should be level 5 by the Snoot fight", then "Snoot Door - staged at 5", on the grid seat's tables: the door alone
    // at 3 lost 10 of 10, at 5 won 20 of 20). The door's own level: the benches that stage its rules pass their own (3), and the Snoot mode sends its own frozen party
    { id: 'snootwagon', story: true, level: 5, ladder: false, map: 'dominionroad', name: 'A Dominion Wagon', sub: 'the Snoot, by day', music: 'boss',
      intro: 'A Dominion wagon on the road: a lady on the bench, her mender beside her, and two sergeants who will not stand together, each with his four -- two shields in front, two pikes behind.',
      from: 'the Snoot mode: snoot-mode/js/deep.js, a Dominion wagon on the grid (his patrol page, The Fare Home)', won: 'THE WAGON\'S MEN ARE DOWN.',
      foes: [{ id: 'lady', kind: 'patrollady', at: [9, 2] },
             { id: 'sb', kind: 'sergeantblade', at: [4, 5] }, { id: 'b1', kind: 'dominion', at: [5, 5] }, { id: 'b2', kind: 'dominion', at: [6, 5] }, { id: 'bd1', kind: 'dragger', at: [5, 4] }, { id: 'bd2', kind: 'dragger', at: [6, 4] },
             { id: 'sl', kind: 'sergeantledger', at: [15, 5] }, { id: 'l1', kind: 'dominion', at: [13, 5] }, { id: 'l2', kind: 'dominion', at: [14, 5] }, { id: 'ld1', kind: 'dragger', at: [13, 4] }, { id: 'ld2', kind: 'dragger', at: [14, 4] },
             { id: 'gu1', kind: 'dominion', at: [7, 3], listOnly: true }, { id: 'gu2', kind: 'dominion', at: [8, 3], listOnly: true }, { id: 'gu3', kind: 'dominion', at: [9, 3], listOnly: true },
             { id: 'gu4', kind: 'dominion', at: [10, 3], listOnly: true }, { id: 'gu5', kind: 'dominion', at: [11, 3], listOnly: true }, { id: 'gu6', kind: 'dominion', at: [12, 3], listOnly: true },
             { id: 'gd1', kind: 'dragger', at: [8, 2], listOnly: true }, { id: 'gd2', kind: 'dragger', at: [11, 2], listOnly: true },
             { id: 'md', kind: 'mender', at: [10, 2] }], wave: null },
    { id: 'snoot-ladder', level: 3, map: 'snootroad', name: 'The Glory-Seekers', sub: 'the road south, by day', music: 'boss', // (the ladder's own, 10-28: above, at ettercap-ladder)
      intro: 'Gnolls on the road: glory-seekers of the Snoot, young blood come north to prove themselves where somebody can see it. The challenge, by day.',
      from: 'the 8-bit game: events.js S.snoot (a glory-seeker, two gnolls, two hyenas)', won: 'THE LAST OF THEM RUNS SOUTH.',
      foes: [{ id: 'gs', kind: 'gloryseeker', at: [9, 2] }, { id: 'gn1', kind: 'gnoll', at: [6, 3] }, { id: 'gn2', kind: 'gnoll', at: [13, 4] },
             { id: 'hy1', kind: 'hyena', at: [4, 5] }, { id: 'hy2', kind: 'hyena', at: [15, 5] }], wave: null },
    { id: 'line', story: true, level: 4, map: 'bridge', name: 'The Line', sub: 'the bridge into the camp',
      intro: 'Six men in a line across the bridge: the Captain\'s stable, hired by the House to hold the camp. One gold a man a day. They are here for you.',
      from: 'the 8-bit game: events.js enter:warrens_a (five guards and their sergeant; hard for four at 4)', won: 'THE LINE BREAKS.',
      // (Dunmore's men in formation, 11-25, RULED -- Griz: "a 'soldiering' flag determined by the engine building the fight?", "build both": the four shields and the pikeman behind
      // them trained in Soldiering by this fight (js/battle.js Battle.drilled), the sergeant behind them not; the fifth guard, g5, the Line Guard pikeman since 11-25 -- the same
      // square, the second rank behind g2 -- the seat's call: six men still, the CR the same)
      soldiering: ['guard', 'guardpike'],
      foes: [{ id: 'g1', kind: 'guard', at: [8, 5] }, { id: 'g2', kind: 'guard', at: [9, 5] }, { id: 'g3', kind: 'guard', at: [10, 5] }, { id: 'g4', kind: 'guard', at: [11, 5] },
             { id: 'g5', kind: 'guardpike', at: [9, 4] }, { id: 'sgt', kind: 'veteran', at: [10, 3] }], wave: null },
    { id: 'crew', story: true, level: 4, ladder: false, map: 'burial', name: 'The Night Crew', sub: 'the Burial, The One Law', music: 'boss',
      intro: 'Hask hefts the pry-bar, and Skell, his lieutenant, comes round the far side with his own. The wheelwright hangs back by the lamp. (The wheelwright runs for the stair when Hask falls.)',
      from: 'the 8-bit game: deep.js, The One Law\'s FIGHT (Hask, the wheelwright, two crewmen; the 8-bit game fights it at 5-6, hard for four at 4); the second game\'s fourth is Skell, Hask\'s lieutenant, in a crewman\'s place', won: 'THE CREW IS DOWN.',
      // the crew's fourth (10-28, Griz: "Take the leans" -- the difficulty lane §2.2/§3.2): Skell (data/foes.js skell, a Bandit Captain in Hask's pattern) for the second crewman, "Four of
      // them" kept. For four at 4 (PK.diff): 1700 HARD before, 2400 DEADLY after (x1.41). invented.json#skell
      foes: [{ id: 'hask', kind: 'hask', at: [9, 5] }, { id: 'ww', kind: 'wheelwright', at: [10, 2] }, { id: 'cm1', kind: 'crewman', at: [6, 6] }, { id: 'skell', kind: 'skell', at: [13, 6] }], wave: null },
    { id: 'crew-ladder', level: 4, map: 'burial', name: 'The Night Crew', sub: 'the Burial, The One Law', music: 'boss', // (the ladder's own, 10-28: above, at ettercap-ladder)
      intro: 'Hask hefts the pry-bar. The wheelwright hangs back by the lamp. (He runs for the stair when Hask falls.)',
      from: 'the 8-bit game: deep.js, The One Law\'s FIGHT (Hask, the wheelwright, two crewmen; the 8-bit game fights it at 5-6, hard for four at 4)', won: 'THE CREW IS DOWN.',
      foes: [{ id: 'hask', kind: 'hask', at: [9, 5] }, { id: 'ww', kind: 'wheelwright', at: [10, 2] }, { id: 'cm1', kind: 'crewman', at: [6, 6] }, { id: 'cm2', kind: 'crewman', at: [13, 6] }], wave: null },
    { id: 'snared', story: true, level: 2, map: 'gulch', name: 'The Snared Lad', sub: 'Web Gulch', music: 'silk',
      intro: 'A shape wrapped tight in silk hangs in the strands. It moves. Something else moves toward it.',
      from: 'the 8-bit game: events.js, the snared lad (two wolf spiders and a giant spider)', won: 'YOU CUT THE TRAVELER DOWN.',
      foes: [{ id: 'ws1', kind: 'wolfspider', at: [5, 13] }, { id: 'ws2', kind: 'wolfspider', at: [6, 4] }, { id: 'gs1', kind: 'giantspider', at: [3, 7] }], wave: null },
    // the ladder's wagon yard (Griz, 09-27: "willem escaping (or both) shouldn't result in ladder fall - we need the escape for the
    // 8-bit, can we add a pair of soldiers and have them not escape for the ladder?"): two hired swords ride guard, and nobody runs
    // (noFlee). The 8-bit game's own fight keeps the escape and the chase. DEADLY for four at 4 by the table (the four have max HP).
    // 09-27 (Griz): the two are Dominion line soldiers in black half plate (foes.js dominion), on the ladder only, stock and climb;
    // Willem at the team's flank fumbles the traces till a blow lands, then turns and fights (nobody runs here)
    { id: 'wagon', level: 4, map: 'yard', name: 'The Wagon Yard', sub: 'the Halfway Inn, at night', music: 'boss', noFlee: true,
      intro: 'Two Dominion soldiers in black half plate step out. Willem goes for the team.',
      from: 'the 8-bit game: events.js S.wagonFight (Amara and Willem; there, they run on foot and a chase follows). The two soldiers are the ladder\'s own (the Dominion patrol\'s line soldiers), not the 8-bit game\'s', won: 'THE GLAMOUR IS BROKEN.',
      foes: [{ id: 'amara', kind: 'amara', at: [10, 10] }, { id: 'willem', kind: 'willem', at: [10, 9], traces: true }, { id: 'ds1', kind: 'dominion', at: [11, 11] }, { id: 'ds2', kind: 'dominion', at: [10, 13] }], wave: null,
      // in the wagon's bed, the cargo: goblins to the eye until the glamour breaks, then children (Griz, 09-27: "we need NPC goblin
      // or children in that wagon"; the 8-bit game's W.goblin, look kid once glamourBroken)
      riders: [{ at: BED[0], sheet: 'goblin_p2', after: 'kid1_p0', gz: 12 }, { at: BED[1], sheet: 'goblin_p2', after: 'kid2_p0', gz: 12 }].concat(TEAM) },
    // the 8-bit game's own wagon yard (events.js S.wagonFight fights it here, js/embed.js; not on the ladder: no level). Griz,
    // 09-27: "add horses to the wagon ... have willem try to unhook them for the first part of the fight (until he takes damage)
    // - then amara and willem will try to make the escape on foot - either succeeding switches to chase 1 fight 2". Willem at
    // the team's flank (`traces`: ai.js), Amara between him and the inn; the first blow on him and both run (runWhenHurt), and
    // either one on the road ends it (fledEnds: the 8-bit battle's 'fled', S.wagonChase). The glamour is already seen through
    // (the fight only comes to it once it is): the children in the bed are children. Since 11-04 the second game's (the Halfway Inn's floor pulls it in, js/inn.js
    // In.yardFight) and the traces come loose (RULED 11-04, the Halfway Inn lane §1: `loosen`, three turns at the harness with no blow on him -- the pair away on
    // the greys; a blow first and they run on foot, as before -- ai.js traces)
    { id: 'wagonnight', story: true, map: 'yard', name: 'The Wagon Yard', sub: 'the Halfway Inn, at night', music: 'boss', runWhenHurt: 'willem', fledEnds: true, loosen: 3,
      intro: 'Steel comes out. Willem goes for the team; Amara stands between him and you.',
      from: 'the 8-bit game: events.js S.wagonFight', won: 'THE YARD IS QUIET.', escaped: 'THEY ARE AWAY UP THE ROAD.',
      foes: [{ id: 'amara', kind: 'amara', at: [10, 10] }, { id: 'willem', kind: 'willem', at: [10, 9], traces: true }], wave: null,
      riders: [{ at: BED[0], sheet: 'kid1_p0', gz: 12 }, { at: BED[1], sheet: 'kid2_p0', gz: 12 }].concat(TEAM) },
    // the chase's road fights (events.js S.wagonChase: caught1, then caught2). The first: run down on the road, they run again from
    // the first turn (Amara's Darkness, Willem's images, a full stride north), and either one over the far edge is the 8-bit's
    // 'fled' -- the chase on the map, then the second. The second: nowhere left to run (noFlee), to the end. js/embed.js passes
    // `only` (who is still out there), so one of them alone fights alone
    { id: 'roadcatch1', story: true, map: 'northroad', name: 'The Road North', sub: 'past the gulch, at night', music: 'boss', fledEnds: true,
      intro: 'You run them down where the road climbs. They turn, and then they run again.',
      from: 'the 8-bit game: events.js S.wagonChase (caught1)', won: 'IT IS OVER ON THE ROAD.', escaped: 'THEY ARE AWAY AGAIN, NORTH.',
      foes: [{ id: 'amara', kind: 'amara', at: [9, 8] }, { id: 'willem', kind: 'willem', at: [11, 8] }], wave: null },
    { id: 'roadcatch2', story: true, map: 'northroad', name: 'The Road North', sub: 'the last of the road, at night', music: 'boss', noFlee: true,
      intro: 'You catch them at last. There is nowhere left to run, and they know it.',
      from: 'the 8-bit game: events.js S.wagonChase (caught2)', won: 'IT IS OVER ON THE ROAD.',
      foes: [{ id: 'amara', kind: 'amara', at: [9, 7] }, { id: 'willem', kind: 'willem', at: [11, 7] }], wave: null },
    // THE WAGON MET ON THE ROAD BY DAY (11-04, the Inn build seat 2; the Halfway Inn lane's item 12 -- the Inn seat's §3 (a) and (c), RULED 11-04: "a fight forced here is
    // the southroad map with the pair fleeing north by the road, and by day with the horses they are lost -- no gulch between"): the wagon stopped on the Pit road, the greys
    // in its traces, the pair at its tail; the fight starts and they break for the horses from the first turn (fledEnds, no runWhenHurt: they flee as the catch fights' pair
    // do), mounted and at the Draft Horse's 40 (js/wagon.js Wg.fight sets it as the yard's loose team is set, js/ai.js traces), nine squares from the north edge -- a round
    // and a half of the party's blows, and then they are gone unless one is dropped first. The wagon and its children stay in the road (the "goblins" its riders, children once
    // the glamour breaks). Not on the ladder (no level)
    { id: 'roadday', story: true, map: 'southroad', name: 'The Wagon on the Road', sub: 'the Pit road, by day', music: 'boss', fledEnds: true,
      intro: 'Amara is down off the bench before you have finished speaking, and Willem is at the greys\' heads with a knife at the traces. They mean to be away, and the horses are faster than you are.',
      from: 'the Halfway Inn lane, the Inn seat\'s §3 (a): the wagon met on the road by day; the 8-bit\'s S.wagonFight for the pair', won: 'IT IS OVER ON THE ROAD.', escaped: 'THEY ARE AWAY NORTH ON THE GREYS.',
      foes: [{ id: 'amara', kind: 'amara', at: [8, 9] }, { id: 'willem', kind: 'willem', at: [11, 9] }], wave: null,
      riders: [{ at: [9, 7], sheet: 'goblin_p2', after: 'kid1_p0', gz: 12 }, { at: [10, 7], sheet: 'goblin_p2', after: 'kid2_p0', gz: 12 },
               { at: [9, 2], sheet: 'horsegrey_p1', facing: 5, foot: [1, 2], blocks: true, team: true }, { at: [10, 2], sheet: 'horsegrey_p1', facing: 5, foot: [1, 2], blocks: true, team: true }] },
    // the cleric at Deepholm's door (deep.js EV.torvald, HOLD HIM; Griz 09-28: "given the weight of the scene ... redo it in 16"):
    // a story fight (no level: off the ladder). He yields at half his hit points (foes.js torvald `yields`): the fight ends
    // 'yielded', his own words on the card (the 8-bit's yieldText), and the 8-bit game asks what you do with him
    { id: 'torvald', story: true, map: 'threshold', name: 'He Will Not Be Held', sub: 'Deepholm\'s door, the made road\'s end', music: 'openair',
      intro: 'A dwarf in a cleric\'s coat, a pack on his back and somewhere to be, and you fill the road. He will not be held. (He yields when he is beaten.)',
      from: 'the 8-bit game: deep.js EV.torvald, HOLD HIM (the dwarf cleric; he yields at half)', won: 'THE CLERIC IS DEAD ON THE MADE ROAD.', yielded: 'HE IS ON HIS KNEES, HIS HANDS OPEN.',
      foes: [{ id: 'torvald', kind: 'torvald', at: [10, 9] }], wave: null },
    { id: 'gricks', story: true, level: 5, map: 'grickden', name: 'The Grick Den', sub: 'south of the king\'s road, leg one', music: 'underroad',
      intro: 'Something moves in the open cavern south of the road, low and fast, and then there are more of them than there were rocks. (Plain steel does half; magic does not care.)',
      from: 'the 8-bit game: deep.js S.grickDen (three gricks; five with the king)', won: 'THE DARK IS ONLY DARK AGAIN.',
      foes: [{ id: 'gr1', kind: 'grick', at: [6, 2], hidden: true }, { id: 'gr2', kind: 'grick', at: [12, 3], hidden: true }, { id: 'gr3', kind: 'grick', at: [4, 5], hidden: true }], wave: null },
    { id: 'bulette', story: true, level: 5, map: 'breach', name: 'The Breach', sub: 'the king\'s road, leg two', music: 'underroad',
      intro: 'The road bucks. Out of a breach in the south wall, rough-cut and new, something armored comes up through the stone like a fin through water.',
      from: 'the 8-bit game: deep.js S.bulette (one bulette; two with the king)', won: 'THERE IS NO RUNE FOR A HOLE A BEAST DUG.',
      foes: [{ id: 'bul', kind: 'bulette', at: [12, 1], under: true }], wave: null }, // (under: it starts beneath the road and comes up through it, 10-01d; since 10-29 under the torn slabs, its whole 2x2 off the road -- the made road solid stone on his word, data/maps.js breach, and at 9,1 half of it lay under the road, where it could neither move nor rise)
    // the gimmick's home (Griz, 09-28: "the first 16-bit fight with a cloaker in which Aurdin magic-missiles a cloaker ... a quick cutscene
    // close-up of Aurdin and then that mp3, then a close up of the cloaker showing it hit, then big close up cloaker face"): the first
    // Magic Missile thrown at the darkness here is the cutscene (magic.js darts, ui.js scene), and the cloaker comes for the caster
    { id: 'cloaker', story: true, level: 6, map: 'deep', name: 'The Cloaker', sub: 'the deep gallery', music: 'gallery', gimmick: 'darkness',
      intro: 'Something hangs from the roof like a cloak somebody left behind. Then it opens. (It is dark down here, and it hates the light.)',
      from: 'the 8-bit game: events.js, the tail bounty (the cloaker; the 8-bit game fights it at 4-5, hard for four at 6)', won: 'PROOF FOR HESSLE\'S SCALES.',
      foes: [{ id: 'clk', kind: 'cloaker', at: [12, 4] }], wave: null },
    { id: 'settling', level: 3, map: 'settling', name: 'The Settling Pools', sub: 'the Warrens, the lower works',
      intro: 'The second settling pool heaves. Something the colour of old mustard slides up out of it -- and the wet stone moves. (Blades and lightning split the jelly.)',
      from: 'the 8-bit game: events.js, warrens_d (the ochre jelly and the gray ooze, each a step trigger there; together here)', won: 'THE POOLS ARE STILL.',
      foes: [{ id: 'jelly', kind: 'ochrejelly', at: [13, 3] }, { id: 'ooze', kind: 'grayooze', at: [4, 6] }], wave: null },
    { id: 'roper', story: true, level: 6, map: 'roperfork', name: 'The Fork', sub: 'the king\'s road, leg two', music: 'underroad',
      intro: 'A cavern of stalagmites where the road forks. One of them is not a stalagmite. (It and what hangs above start hidden.)',
      introSeen: 'A cavern of stalagmites where the road forks. One of them is not a stalagmite, and the lamp has already shown you which.', // (the 8-bit game's roperSeen: the fight is `revealed`)
      from: 'the 8-bit game: deep.js S.roper (a roper and two darkmantles; more with the king)', won: 'IT HANGS THERE LIKE A STALACTITE.',
      foes: [{ id: 'roper', kind: 'roper', at: [9, 3], hidden: true }, { id: 'dm1', kind: 'darkmantle', at: [5, 6], hidden: true }, { id: 'dm2', kind: 'darkmantle', at: [15, 4], hidden: true }], wave: null },
    { id: 'naga', level: 7, map: 'causeway', name: 'The Black Water', sub: 'the causeway, leg four', music: 'boss',
      intro: 'The road crosses the black water on a causeway of dressed blocks. Halfway over, the water stands up -- on both sides of the stones at once, two of it, and neither has a face.',
      from: 'the 8-bit game: deep.js S.naga (since 10-14 two water elementals, the spirit naga\'s place; they rise from the water either side of the causeway)', won: 'THE WATER LIES DOWN AGAIN.',
      foes: [{ id: 'water1', kind: 'waterelemental', at: [5, 4] }, { id: 'water2', kind: 'waterelemental', at: [13, 5] }], wave: null }, // (two water elementals in the spirit naga's place, 10-14: Griz, "Naga Swap (might need 2 or more to approx CR) go" -- the id stays `naga`, the 8-bit's S.naga calls it)
    { id: 'elementals', level: 8, map: 'cutwalls', name: 'The Cut\'s Walls', sub: 'the king\'s road, leg four', music: 'boss',
      intro: 'The made road runs into a cut, and the cut\'s walls move. The rock stands up on legs of rock. (Plain steel does half; thunder does double.)',
      from: 'the 8-bit game: deep.js S.elemental (two earth elementals)', won: 'THE ROCK IS ONLY ROCK AGAIN.',
      foes: [{ id: 'el1', kind: 'earthelemental', at: [3, 6] }, { id: 'el2', kind: 'earthelemental', at: [15, 6] }], wave: null },
    { id: 'hexbrawl', level: 1, map: 'hexfloor', name: 'The Hex Floor', sub: 'Fight Night, before the card',
      intro: 'The floor at the Hex before the card is called: four brawlers who want a turn, and the card\'s bruiser who wants to warm up.',
      from: 'the 8-bit game: the Hex (the floor\'s brawlers and the card bruiser; the 8-bit game fights them one on one, the ladder all at once)', won: 'THE FLOOR IS YOURS.',
      foes: [{ id: 'br1', kind: 'brawler', at: [5, 4] }, { id: 'br2', kind: 'brawler', at: [12, 4] }, { id: 'br3', kind: 'brawler', at: [5, 8] }, { id: 'br4', kind: 'brawler', at: [12, 8] },
             { id: 'cb', kind: 'cardbruiser', at: [8, 2] }], wave: null },
    { id: 'keeper', story: true, level: 3, ladder: false, map: 'floodstair', name: 'The Keeper', sub: 'the flooded stair, Pete\'s Five', music: 'undertow', oneLeavesAll: true, // (10-04, Griz, after the escape by the corridor: "pull the rest of the party" as the Wet does)
      intro: 'A dwarven stair runs down into black water. At the bottom five men lie drowned. The water is a thing, and it closes. (It keeps to its water, and you cannot see it there until it moves.)',
      from: 'the 8-bit game: events.js S.stair (the Keeper; the water hand-waved: it keeps to it)', won: 'IT SINKS BACK INTO ITS STAIR.',
      foes: [{ id: 'keeper', kind: 'keeper', at: window.D16.laneAt(window.D16.MAPS.floodstair, window.D16.MAPS.floodstair.geo.keeper[0], window.D16.MAPS.floodstair.geo.keeper[1], 2), hidden: true }], wave: null }, // (in the lane frame, data/maps.js floodstair geo.keeper)
    // THE LADDER'S KEEPER (10-03, Griz: "the cool keeper fight isn't for the ladders, they have to play the real game"; then: the ladder's fight is the old fight unchanged): `keeper` as it
    // is on origin/main before the Keeper work landed (ed7be2a), on the old stair (data/maps.js floodstair-old) with the old foe (data/foes.js keeperold), none of js/keeper.js in it. Its
    // place on the level-3 rung is the old one's (a rung is built from D.fightsAt, in this list's order); dev/keeper-probe.py diffs it against main's.
    { id: 'keeper-ladder', level: 3, map: 'floodstair-old', name: 'The Keeper', sub: 'the flooded stair, Pete\'s Five', music: 'boss',
      intro: 'A dwarven stair runs down into black water. At the bottom five men lie drowned. The water is a thing, and it closes. (It keeps to its water, and you cannot see it there until it moves.)',
      from: 'the 8-bit game: events.js S.stair (the Keeper; the water hand-waved: it keeps to it)', won: 'IT SINKS BACK INTO ITS STAIR.',
      foes: [{ id: 'keeper', kind: 'keeperold', at: [8, 4], hidden: true }], wave: null },
    { id: 'chuul', story: true, level: 4, ladder: false, map: 'point', name: 'The Thing in the Lake', sub: 'the point, at night', music: 'lakething',
      ring: { hero: 'barley', rounds: [1, 4, 7, 10], con: 0, why: 'it goes for the ring' }, // (Winters' ring, the Ring of Water Walking since 11-16: no +3, the rounds as they were -- js/secondact.js A.lakeFight)
      intro: 'The water off the point heaves. It comes up out of the deep: the size of a wagon, the colour of wet stone. It turns toward the ring before it turns toward anything else. (Barley wears the Ring of Water Walking.)',
      // inside the 8-bit game (js/embed.js): the ring on whoever wears it, or on nobody (the 8-bit S.lakeFight's lake.rises / risesNoRing)
      introRing: 'It turns toward the ring before it turns toward anything else. ({ring} wears the Ring of Binding: +3 CON saves, and on rounds 1, 4, 7 and 10 it must turn on them.)', // (the 8-bit box has said the water heaves)
      introNoRing: 'Nobody wears the Ring of Binding. It turns toward whoever is nearest the water.',
      from: 'the 8-bit game: events.js S.lakeFight, the base game\'s capstone (the chuul; the Ring of Binding: +3 CON saves, and on rounds 1, 4, 7 and 10 it must turn on the wearer). The water hand-waved: it swims, nobody else does', won: 'THE DEEP IS ONLY WATER NOW.',
      // ~~the chuul's frog (half again: the overseer's answer 3 on Griz's 10-03 "CR your call", the difficulty lane §2.3)~~ PULLED 11-21, and the thing itself the story's (RULED, Griz:
      // "pull that fight-balance frog and give it 20 more HP as story-variant of SRD one or something"): the chuul alone at the SRD's 93 hit points and 20 more, 113 -- js/secondact.js
      // A.LAKE_HP, A.lakeThing, as the floor stands it; `chuul-ladder` below and the SRD block (data/foes.js chuul) as they were
      foes: [{ id: 'chuul', kind: 'chuul', at: [8, 2], hp: 113 }], wave: null },
    { id: 'chuul-ladder', level: 4, map: 'point', name: 'The Thing in the Lake', sub: 'the point, at night', music: 'boss', // (the ladder's own, 10-28: above, at ettercap-ladder)
      ring: { hero: 'barley', rounds: [1, 4, 7, 10], con: 3 },
      intro: 'The water off the point heaves. It comes up out of the deep: the size of a wagon, the colour of wet stone. It turns toward the ring before it turns toward anything else. (Barley wears the Ring of Binding.)',
      introRing: 'It turns toward the ring before it turns toward anything else. ({ring} wears the Ring of Binding: +3 CON saves, and on rounds 1, 4, 7 and 10 it must turn on them.)',
      introNoRing: 'Nobody wears the Ring of Binding. It turns toward whoever is nearest the water.',
      from: 'the 8-bit game: events.js S.lakeFight, the base game\'s capstone (the chuul; the Ring of Binding: +3 CON saves, and on rounds 1, 4, 7 and 10 it must turn on the wearer). The water hand-waved: it swims, nobody else does', won: 'THE DEEP IS ONLY WATER NOW.',
      foes: [{ id: 'chuul', kind: 'chuul', at: [8, 2] }], wave: null },
    { id: 'xorns', story: true, level: 8, map: 'seamwall', name: 'The Seam', sub: 'the king\'s road, leg three', music: 'underroad',
      intro: 'The wall ahead bulges, cracks, and two things the size of barrels push out of the rock, chewing. (Plain steel does half.)',
      from: 'the 8-bit game: deep.js S.xorn (two xorns)', won: 'THERE ARE GEMS IN THE RUBBLE.',
      foes: [{ id: 'x1', kind: 'xorn', at: [7, 1], hidden: true }, { id: 'x2', kind: 'xorn', at: [10, 2], hidden: true }], wave: null },
    // ------------------------------------------------------------------ the bestiary from the 8-bit game's random tables (content/encounters.json),
    // on the set pieces' maps; sized hard for the four like the rest (09-27)
    { id: 'bandits', bestiary: true, level: 1, map: 'snootroad', name: 'Road Bandits', sub: 'the north road',
      intro: 'Five of them across the road, blades out. They want the purse and they would rather not work for it.',
      from: 'the 8-bit game\'s north road table (bandits)', won: 'THE ROAD IS CLEAR.',
      foes: [{ id: 'b1', kind: 'bandit', at: [9, 2] }, { id: 'b2', kind: 'bandit', at: [6, 3] }, { id: 'b3', kind: 'bandit', at: [13, 3] }, { id: 'b4', kind: 'bandit', at: [4, 5] }, { id: 'b5', kind: 'bandit', at: [15, 5] }], wave: null },
    { id: 'nightcrew', bestiary: true, level: 1, map: 'burial', name: 'The Night Crew', sub: 'the Warrens, after hours',
      intro: 'Three of the night crew and their boss, where nobody is meant to be at this hour.',
      from: 'the 8-bit game\'s warrens_c table (the night crew and a crew boss)', won: 'THE CREW SCATTERS.',
      foes: [{ id: 'boss', kind: 'crewboss', at: [9, 4] }, { id: 'n1', kind: 'robber', at: [6, 6] }, { id: 'n2', kind: 'robber', at: [13, 6] }, { id: 'n3', kind: 'robber', at: [10, 2] }], wave: null },
    { id: 'glowseep', bestiary: true, level: 1, map: 'bog', name: 'The Glowseep', sub: 'the bog',
      intro: 'The pools are not as empty as they look: two frogs the size of dogs, and something thin moving in the reeds.',
      from: 'the 8-bit game\'s glowseep table (giant frogs, poison snakes)', won: 'THE BOG GOES QUIET.',
      foes: [{ id: 'f1', kind: 'giantfrog', at: [6, 2] }, { id: 'f2', kind: 'giantfrog', at: [13, 3] }, { id: 's1', kind: 'snake', at: [4, 5] }, { id: 's2', kind: 'snake', at: [15, 5] }], wave: null },
    { id: 'goblins', bestiary: true, level: 2, map: 'camp', name: 'Goblins and a Bugbear', sub: 'the king\'s road, leg one',
      intro: 'Goblins in the old camp, and something big and furred behind them that does not want to be seen until it swings.',
      from: 'the 8-bit game\'s hw1 table (bugbears and goblins)', won: 'THE CAMP IS EMPTY.',
      foes: [{ id: 'bb', kind: 'bugbear', at: [9, 3] }, { id: 'g1', kind: 'goblin', at: [6, 6] }, { id: 'g2', kind: 'goblin', at: [9, 7] }, { id: 'g3', kind: 'goblin', at: [13, 7] }], wave: null },
    { id: 'southroad', bestiary: true, level: 3, map: 'pithills', name: 'The South Road', sub: 'past the Halfway Inn', // (the same road south of the inn, so the same open hills since 11-24 -- the glory-seekers' map, his "roaded hills map/one without walls": data/maps.js pithills)
      intro: 'Two axe beaks on the road, and a boar the size of a pony coming out of the scrub behind them.',
      from: 'the 8-bit game\'s south road table (axe beaks, a giant boar)', won: 'THE ROAD SOUTH IS OPEN.',
      foes: [{ id: 'ab1', kind: 'axebeak', at: [6, 2] }, { id: 'ab2', kind: 'axebeak', at: [12, 3] }, { id: 'boar', kind: 'giantboar', at: [8, 1] }], wave: null },
    { id: 'ogre', bestiary: true, level: 3, map: 'breach', name: 'An Ogre and Its Goblins', sub: 'the king\'s road, leg one',
      intro: 'An ogre with a club made of a door-beam, and two goblins who think they own it.',
      from: 'the 8-bit game\'s hw1 table (an ogre and goblins)', won: 'THE OGRE GOES DOWN.',
      foes: [{ id: 'ogre', kind: 'ogre', at: [9, 1] }, { id: 'g1', kind: 'goblin', at: [6, 3] }, { id: 'g2', kind: 'goblin', at: [13, 3] }], wave: null },
    { id: 'mouthers', bestiary: true, level: 4, map: 'grickden', name: 'Gibbering Mouthers', sub: 'the king\'s road, leg two',
      intro: 'Two heaps of eyes and mouths, and the sound they make gets into your feet. (Their gibbering stuns what is near them.)',
      from: 'the 8-bit game\'s hw2 table (gibbering mouthers)', won: 'THE MOUTHS STOP.',
      foes: [{ id: 'm1', kind: 'mouther', at: [7, 3] }, { id: 'm2', kind: 'mouther', at: [12, 4] }], wave: null },
    { id: 'ettins', bestiary: true, level: 5, map: 'trollcave', name: 'Two Ettins', sub: 'the king\'s road, leg two',
      intro: 'Two ettins arguing with each other, all four heads of them, until they see you.',
      from: 'the 8-bit game\'s hw2 table (ettins; the stand-in has one head)', won: 'THE ARGUMENT IS OVER.',
      foes: [{ id: 'e1', kind: 'ettin', at: [6, 2] }, { id: 'e2', kind: 'ettin', at: [13, 5] }], wave: null },
    { id: 'card', level: 4, map: 'hexfloor', name: 'The Card\'s Top', sub: 'Fight Night, the Hex', music: 'boss',
      intro: 'The top of the card, both at once: Talmok, who rages when he is hit, and the visiting barbarian with the great axe. Neither of them guards.',
      from: 'the 8-bit game: the Hex card (Talmok and the berserker, each a bout for one fighter there; together for the four here)', won: 'THE CARD IS YOURS.',
      foes: [{ id: 'talmok', kind: 'talmok', at: [7, 3] }, { id: 'bz', kind: 'berserker', at: [10, 3] }], wave: null },
    { id: 'captain', bestiary: true, level: 3, map: 'camp', name: 'The Bandit Captain', sub: 'a camp off the south road',
      intro: 'A camp that is not a garrison\'s: a captain who fights with a blade in each hand, and three of his own.',
      from: 'the SRD bandit captain (the 8-bit game\'s Hask is his pattern) and the road tables\' bandits', won: 'THE CAMP IS BROKEN UP.',
      foes: [{ id: 'bc', kind: 'banditcaptain', at: [9, 3] }, { id: 'b1', kind: 'bandit', at: [6, 6] }, { id: 'b2', kind: 'bandit', at: [9, 7] }, { id: 'b3', kind: 'bandit', at: [13, 7] }], wave: null },
    { id: 'grimlocks', bestiary: true, level: 4, map: 'giantcamp', name: 'Duergar and Grimlocks', sub: 'the king\'s road, leg three',
      intro: 'Grey dwarves at a fire, and grey shapes in the stone round it that have no eyes and do not need them. (The grimlocks start hidden.)',
      from: 'the 8-bit game\'s hw3 table (duergar and grimlocks)', won: 'THE FIRE GOES OUT.',
      foes: [{ id: 'dg1', kind: 'duergar', at: [8, 2] }, { id: 'dg2', kind: 'duergar', at: [11, 3] }, { id: 'dg3', kind: 'duergar', at: [6, 4] },
             { id: 'gl1', kind: 'grimlock', at: [3, 5], hidden: true }, { id: 'gl2', kind: 'grimlock', at: [15, 5], hidden: true }, { id: 'gl3', kind: 'grimlock', at: [12, 7], hidden: true }], wave: null },
    { id: 'cube', bestiary: true, level: 5, map: 'drain', name: 'The Cube', sub: 'the drain cut',
      intro: 'The drain cut again, and something in it you only see by what hangs in it: bones, a boot, a lantern. And a heap of mouths behind. (The cube starts unseen.)',
      from: 'the 8-bit game\'s hw2 table (a gelatinous cube and a gibbering mouther)', won: 'THE CUT IS CLEAN.',
      foes: [{ id: 'cube', kind: 'cube', at: [6, 3], hidden: true }, { id: 'mo', kind: 'mouther', at: [10, 6] }], wave: null },
    { id: 'crawlers', bestiary: true, level: 4, map: 'settling', name: 'Crawlers', sub: 'the Warrens, the lower works',
      intro: 'Two of the crawlers the cradle milks, loose in the lower works, feelers first.',
      from: 'the 8-bit game\'s warrens_d table (crawlers)', won: 'THE LOWER WORKS ARE QUIET.',
      foes: [{ id: 'c1', kind: 'crawler', at: [13, 3] }, { id: 'c2', kind: 'crawler', at: [3, 5] }], wave: null },
    { id: 'ratswarms', bestiary: true, level: 2, map: 'settling', name: 'Rat Swarms', sub: 'the Warrens, the lower works',
      intro: 'The floor of the lower works moves: two swarms of rats, and two of the big ones driving them.',
      from: 'the 8-bit game\'s warrens_c table (rat swarms, giant rats)', won: 'THE FLOOR IS ONLY FLOOR.',
      foes: [{ id: 'rs1', kind: 'ratswarm', at: [7, 3] }, { id: 'rs2', kind: 'ratswarm', at: [11, 5] }, { id: 'r1', kind: 'giantrat', at: [4, 5] }, { id: 'r2', kind: 'giantrat', at: [14, 5] }], wave: null },
    { id: 'batswarms', bestiary: true, level: 1, map: 'roost', name: 'Bat Swarms', sub: 'the galleries, under the roost', roost: true, fliers: true, familiar: 'bat', // (Aurdin's bat on the ladder, its blindsight in the dark: Griz, 10-02 -- lost ~5 in 6 without it) (one swarm since 10-06, Griz: "one swarm" -- two at level 1 were still lost most nights: the grid's rules §2.7)
      intro: 'Something has woken a corner of the roost: a cloud of bats and one of the giant ones. No fire under the roost.',
      from: 'the 8-bit game\'s g3 table (giant bats; the swarms from the galleries)', won: 'THE ROOST SETTLES.',
      foes: [{ id: 'bs1', kind: 'batswarm', at: [8, 3] }, { id: 'gb', kind: 'giantbat', at: [8, 1] }], wave: null },
    { id: 'insects', bestiary: true, level: 2, map: 'bog', name: 'The Glowseep\'s Swarms', sub: 'the bog',
      intro: 'A hum over the water that turns into two clouds, and a frog that has been waiting for whatever they drive into it.',
      from: 'the 8-bit game\'s glowseep table (insect swarms, a giant frog, a snake)', won: 'THE HUM STOPS.',
      foes: [{ id: 'is1', kind: 'insectswarm', at: [6, 4] }, { id: 'is2', kind: 'insectswarm', at: [11, 4] }, { id: 'f1', kind: 'giantfrog', at: [13, 3] }, { id: 's1', kind: 'snake', at: [4, 5] }], wave: null },
    { id: 'blades', story: true, level: 9, map: 'restcamp', name: 'House-Cleaning', sub: 'the rest, past Torvald', music: 'brokenclock', ambush: true,
      intro: 'You lie down on the road. Two of the sect come out of the dark at the edges, and house-cleaning does not yield. (Whoever does not see them coming loses the first round.)',
      from: 'the 8-bit game: deep.js, the sect blades at the first rest after Torvald (two assassins; the party surprised unless the watch spots them). DEADLY for four at 9', won: 'THE SECT IS SHORT TWO BLADES.',
      foes: [{ id: 'blade1', kind: 'assassin', at: [2, 2] }, { id: 'blade2', kind: 'assassin', at: [16, 11] }], wave: null },
    { id: 'gulch', bestiary: true, level: 3, map: 'cavern', name: 'The Web', sub: 'Web Gulch, the strung end',
      intro: 'Three giant spiders, and silk from rim to rim.', from: 'Web Gulch (giant spiders)',
      foes: [{ id: 'gs1', kind: 'giantspider', at: [10, 7] }, { id: 'gs2', kind: 'giantspider', at: [13, 8] }, { id: 'gs3', kind: 'giantspider', at: [5, 5] }], wave: null },
    { id: 'trollhole', bestiary: true, level: 5, map: 'cavern', name: 'The Troll Hole', sub: 'off the fourth leg',
      intro: 'It is already getting up again.', from: 'leg four of the highway (the troll hole)',
      foes: [{ id: 'troll1', kind: 'troll', at: [11, 4] }], wave: null },
    // THE HARBINGER (10-08, Griz: "Try and get him 6/10 on a solo vs Aurdin Party 7 on the ladder"): the made gnoll alone on the crown of the Gnoll Hills,
    // the ladder's party at 7th walking up from the south (data/foes.js harbinger; the bench: dev/bench16.py x fight=harbinger n=20)
    { id: 'harbinger', bestiary: true, level: 7, map: 'gnollhills', name: 'The Harbinger', sub: 'the Gnoll Hills, on the walk north',
      intro: 'On the crown of the hill a gnoll stands too still, and both its eyes are mirrors.', from: 'the Gnoll Hills (the Harbinger)',
      foes: [{ id: 'harb1', kind: 'harbinger', at: [14, 3] }], wave: null },
    // GREYFANG'S PIT (10-08, the GreyFang window): the story fight -- the Harbinger comes for GreyFang in his own pit, in public (TarlynsPit/wiki/greyfang.md, the
    // rulings of 10-08: "The Harbinger hunts him down"; GreyFang "is not going to make it"). The four at 7th (Griz, 10-08: "7th is good") and GreyFang lent to them
    // (data/foes.js greyfang, built as ranger 11 of the Grey Road; `fated`: at 0 he goes down, never dies in the fight); the Harbinger hunts him first (`quarry`,
    // js/traits.js). Downed, the Harbinger is not done: `trophy` plays the ending (js/trophy.js) -- Griz, 10-08: "presently leaning toward direct old one
    // intervention after apparent party victory - cutscene type Harbinger revive, obtain trophy, escape"; the body "a headless sprite falling across the screen
    // onto the grid prone". The reward his bow (content/items.json greyfangbow: "Yes"), for the 8-bit to give when it sends this fight. The map a stand-in
    // (data/maps.js greyfangpit: the town is the maps lane's)
    { id: 'greyfang', story: true, ladder: false, level: 7, map: 'greyfangpit', name: "GreyFang's Pit", sub: "Tarlyn's Pit, the bunker yard", music: 'mirroreyes',
      intro: 'The crowd on the tiers goes quiet. On the north rim a gnoll stands too still, and both its eyes are mirrors. It is looking at GreyFang.',
      // (the weight, 10-08, Griz: "for the story battle he has to get stomped, funner if they can have GreyFang up when he's dead": no surprise round and no hunt in
      // the fight -- the hunt is the ending's (`hunted`, js/trophy.js) -- so the four and GreyFang win 19 of 20, GreyFang standing at every one (the Harbinger as built)
      from: "Tarlyn's Pit (GreyFang's pit)", hunted: 'greyfang', trophy: true, reward: 'greyfangbow',
      won: 'GREYFANG IS DEAD. THE HARBINGER IS GONE.',
      allies: [{ id: 'greyfang', kind: 'greyfang', side: 'party', ally: true, fated: true, at: [11, 7] }],
      foes: [{ id: 'harb1', kind: 'harbinger', at: [11, 1] }], wave: null },
    // THE RINGS OF FLYING (10-08, the lanes window; Griz: "arrange a room we can throw on the ladder where the party gets rings of fly or flying rings (make them equip them
    // themselves - announce after title card drops) against flying monsters and bench test for bugs"): a testing room on the ladder at 3 (at 5 Aurdin's Fireball ended it in three rounds; at 3 it runs five, the party winning most). The fliers fly here (`fliers`,
    // js/flight-ai.js: their SRD fly speeds, data/foes.js `fly`); four Rings of Flying in the pack (`pack`; content/items.json ringofflying, ours), each put on by its
    // wearer -- the free object interaction, PUT ON on the ring -- as the `announce` says once the title card goes. The bench: dev/bench16.py x fight=flyingrings n=20
    // and mode=flyrings1008 (the quick gate). His door to play it: deep16/?fight=flyingrings (&watch: our four on the class AI)
    { id: 'flyingrings', bestiary: true, level: 3, map: 'climbfloor', name: 'Rings of Flying', sub: 'the Climbing Floor: a testing room', fliers: true,
      pack: [{ id: 'ringofflying', n: 4 }],
      intro: 'Bats hang on every ledge, and stirges under them. Four rings in the pack.', from: 'a testing room for flight (10-08)', won: 'THE LEDGES ARE QUIET.',
      announce: ['{y}RINGS OF FLYING{/}: four in the pack, one for each of you.', 'On your turn, PUT ON on the ring (free, as drawing a blade): a flying speed equal to your walk.',
        'Then MOVE: Shift+wheel or [ ] picks your height, 5 ft a step. Knocked prone, held or slowed to 0 in the air, you fall.'],
      foes: [{ id: 'gb1', kind: 'giantbat', at: [2, 2] }, { id: 'gb2', kind: 'giantbat', at: [10, 2] }, { id: 'gb3', kind: 'giantbat', at: [14, 3] }, { id: 'gb4', kind: 'giantbat', at: [18, 2] },
        { id: 'st1', kind: 'stirge', at: [3, 4] }, { id: 'st2', kind: 'stirge', at: [7, 4] }, { id: 'st3', kind: 'stirge', at: [11, 4] }, { id: 'st4', kind: 'stirge', at: [13, 2] },
        { id: 'st5', kind: 'stirge', at: [19, 4] }, { id: 'st6', kind: 'stirge', at: [22, 2] }], wave: null },
    // THE SKYLIGHTS (10-05; the Edifice handoff's boss fight, a defend fight -- Griz, 10-04 night: "make the glass above the hole their target ... like they're trying to make entry
    // into the dwarven place and this is defend mission"; 10-05: "2 stone giants (each model) and 2 trolls and see how that goes"; "Have pyro come out followed by the party then the
    // doors lock behind them. Have the monsters come from the north road, the team pop out and then initiative. Have pyro say 'they're going for the skylights' when the first one
    // climbs?"). Off the ladder, at 8 (10-05, Griz: "most likely the party will be 8, so test 8 & 7 - if they wait til 9 it's their fault its easy") -- the door is ?fight=edifice
    // (&lvl=N another level). The story (Griz: "we end pyro walking them down the road with him getting emergency word and the using the magic teleporting lanterns the 8 bit
    // added... or other handwaving"): word reaches him on the road, and the held lamps carry them back up to Solskaft (js/deep.js, the lamps as warp points). Pyro guests at full,
    // not taking the party's measure -- his own city (Griz: "pyro full serious business mode"): `measure: false`, inside the 8-bit game too. The foes walk down the north road from
    // its top (`from`) and spread along the facade's foot (Griz: "spread them along the facade"); the party comes out of the vault behind him, and the doors shut (Battle.arrive).
    // The skylight is the foes' target (`defend`: the map's `skylight`); broken, it is lost. The male giant goes for nothing but the window (`only`), and once at it throws his two
    // rocks (`rocks`) at whoever stands on the edge, the save against going over (Griz: "be problematic if the male has infinite rocks - two max"; "can we make it so the male throws
    // his two rocks at people on the edge (once he's made it to the window) with a save vs knockback off the edge?"); the female, two rocks of her own ("1 - yes"), leads the trolls
    // against anyone who comes at him (`guard`: Griz, "Male stone giant nothing but window, female leads trolls against anyone that tries to stop him?"). invented.json#the-skylights-fight
    { id: 'edifice', story: true, ladder: false, level: 8, map: 'edifice', name: 'The Skylights', sub: 'Fountain Street, under the Edifice', music: 'skylights', defend: true, measure: false, guests: ['pyro'],
      intro: 'Word reaches the king on the road: giants on Silverton\'s north road, trolls at their heels, and they have not come for the street. Back up the lamps to Sólskaft, down through the halls to the vault door.',
      from: 'the Edifice handoff (10-04): the defend fight; Griz, 10-05: two stone giants, one of each look, and two trolls -- and the same day the waves: "villagers that flee from the buildings to the south road as 2 trolls come in, then a group of 4 from each of silverton\'s stables that will engage those trolls, with the two that come in with the giants and the party popping out after"; the garrison out of the top door "when the first bang hits the skylight (next round, maybe 2 after)"; the giants named Steinarr and Hallvör (the Cowork seat\'s quieter pair; Griz: "second names"; invented.json skylights-giants-names)', won: 'THE GLASS HOLDS.', lost: 'THE SKYLIGHT GAVE WAY: THE EDIFICE IS BREACHED.',
      entry: [[29, 19], [30, 17], [31, 18], [28, 18], [27, 19]], // (the four, then Pyro: in front of the vault, facing the road) (the roof six rows deeper, 10-05: everything from the front rim on, six rows out)
      arrive: { doors: [[29, 16], [30, 16]], open: 'The vault doors swing open. Pyro is first out.', lock: 'The vault doors shut behind them, and the bars drop on the far side.',
        // (the waves, 10-05: two trolls down the north road while Fountain Street empties into the south road; the Hex's stables up the south road to meet them; then the giants and their two; Battle.arrive)
        // (the first two run -- `dash`: two squares a beat -- the length of the street to the south road's mouth, where the townsfolk funnel in: 10-05, Griz: "let the trolls dash? I'm
        // trying to have the first two meet the townsfolks beyond the houses or by the south road")
        waves: [{ foes: ['troll3', 'troll4'], dash: true, card: 'Two trolls down the north road at a run. Doors bang along Fountain Street, and the street runs for the south road.',
                  flee: { from: [[4, 23], [11, 23], [18, 23], [26, 23], [37, 23], [44, 23], [51, 23], [58, 23]], to: [[28, 38], [29, 38], [30, 38], [31, 38], [28, 37], [29, 37], [30, 37], [31, 37]], stay: true } }, // (stay: at the road's foot till the stables come up it -- 10-05)
                // (the stables a round late, at the start of the second -- the street's people ran down to the Hex for them; and only Bloodsnout's: Captain Dunmore's human stable hires
                // out at a gold a man a day, and nobody had paid it -- 10-05, Griz: "thinning the towns defenders (losing the human group that wasn't paid). I'd also like to stall them
                // another round (citizens go get them)". Battle.lateOut; invented.json skylights-dunmore-unpaid)
                // (and Talmok with them, Bloodsnout's champion -- not property, the arena's door that cannot be bled: 10-05, Griz: "Do bring him"; data/foes.js talmok, the brute's)
                { allies: ['talmok', 'bs1', 'bs2', 'bs3', 'bs4'], round: 2, card: 'Up the south road at a run, the street\'s people behind them: Talmok and Bloodsnout\'s four, out of the Hex. Captain Dunmore\'s yard stays shut -- nobody has paid his hire.' },
                { foes: ['giant1', 'giant2', 'troll2', 'troll1'], card: 'Then the rest, down the north road: two stone giants, and two more trolls at their heels.' },
                // (the garrison out of the falls' curtain at the back of the roof in two -- 10-05, Griz: "send two dwarves out the round after Bloodsnouts men are in combat - and 2 and the
                // captain after the party comes out? Have them come out through waterfall (revert?)" -- "agreed - at least the first two out ... should have crossbows and bolts"; the captain
                // the Drill-sergeant, "drill sergeant in the 8 bit": two crossbowmen at the start of the third round, the Drill-sergeant and two at the fourth, each with a grapple of its own)
                { allies: ['tr1', 'tr2'], round: 3, card: 'Out of the falls\' curtain at the back of the roof: two troopers of the garrison, crossbows wound.' },
                // (the Drill-sergeant and his two the second round after Pyro comes out of the falls -- `king`: rounds after the king's own way up, js/pyro.js S.toRoof; never, if he never
                // goes up. 10-05 evening, Griz: "Stagger the dwarves up top. First two as now, second two and the captain the second round after pyro shows up." Till then, round 4)
                { allies: ['sgt', 'tr3', 'tr4'], king: 2, card: 'Out of the falls\' curtain: the Drill-sergeant and two more troopers, onto the glass.' },
                // (the spiders Hallvör whistles down when she first stands on the roof -- `whistle`: held till then, never if she never makes it; ai.js whistle. 10-05 evening, Griz: "when/if
                // Hallvor makes the roof, 'whistles and says 'come on down'' as a free action, then 2 spiders come down ... and target her foe-climbers" -- "Two spiders, one comes down centered
                // between the falls and the edge *each edge of edifice")
                { foes: ['spider1', 'spider2'], whistle: true, card: 'Down the mountain\'s face, one either side of the falls: two giant spiders, answering her.' }],
        // (the party a round after the stables, at the start of the third: the word went down the road quickly and the lamps are fast, but the fight is under way when they come out --
        // Griz, 10-05: "stall another round before the heroes show up ... - potential lever"; the lever is this number)
        party: { round: 3 } },
      climbLine: { who: 'pyro', line: 'They\'re going for the skylights!' },
      // (the garrison held behind the falls at the back of the roof, out two rounds after the first blow that hurts the glass -- Battle.hatchOut; Griz, 10-05: "two after"; after his
      // play, "troops from behind waterfall instead": they step out of the falls' curtain at (29,1) and (30,1), the water at the back wall's foot, not the hatch by the front rim)
      // (and since 10-05 late, out of the vault's front doors two by two onto the street -- Griz: "Try having them come out 2 by 2 of the front door instead of up top." `doors`: the
      // leaves stand open while they come, Battle.hatchOut)
      // (since the second play of 10-05 the garrison comes by rounds, out of the falls -- the waves above -- and the hatch is gone: `hatch` and Battle.hatchOut stay for a fight that wants a bang)
      // the king's own way up (10-05, Griz: "come out the door with the party and in the door when one actually makes the roof, out the waterfall next turn?"): js/pyro.js S.toRoof
      ownCast: true, // (inside the 8-bit game too, this cast and no other: battle.js -- the 8-bit's call from the surface, deep.js S.skylights, 10-05 night)
      whistler: 'giant1', // (the one whose first turn on the roof brings the `whistle` wave down: Hallvör -- ai.js whistle, 10-05 evening)
      kingFalls: true, // (his fall ends the fight -- "THE KING FALLS.  Obviously that didn't happen." -- and it is fought again: 10-05, Griz, "code the 'Obviously that didn't happen' reload if Pyro goes down"; js/pyro.js over)
      kingsWay: { doors: [[29, 16], [30, 16]], out: [[29, 1], [30, 1]], to: [29, 3], card: 'Out of the falls\' curtain at the back of the roof: Pyro.' },
      // (in the order they come down the road, each to a square none of the later ones has to pass: the farthest first -- 10-05, the second troll boxed in at the road's mouth. Along
      // the facade: the male at its foot between the first two fountains, the female before the second, a troll each side of them. The first wave's two hold the street's west end,
      // `free` of the mission: the stables' eight meet them there)
      foes: [{ id: 'troll3', kind: 'troll', from: [5, 0], at: [25, 22], free: true, chase: { to: [26, 31], till: 1 } }, { id: 'troll4', kind: 'troll', from: [5, 0], at: [32, 22], free: true, chase: { to: [30, 31], till: 1 } }, // (`chase`: round 1, down the south road after the street's people -- 10-05, Griz: "have the first trolls chase the civilians more"; Bloodsnout's men meet them there in round 2) // (either side of the south road's mouth, where the street's people run in)
             { id: 'troll2', kind: 'troll', from: [5, 0], at: [14, 20], guard: 'giant2', streetFirst: true }, { id: 'giant1', kind: 'stonegiant', name: 'Hallvör', from: [5, 0], at: [21, 20], guard: 'giant2', roofGuard: true, rocks: 2, climbAt: [13, 16] },
             { id: 'giant2', kind: 'stonegiantm', name: 'Steinarr', from: [5, 0], at: [18, 16], only: true, rocks: 2 }, { id: 'troll1', kind: 'troll', from: [5, 0], at: [10, 18], guard: 'giant2', streetFirst: true },
             { id: 'spider1', kind: 'giantspider', from: [19, 1], at: [19, 2], free: true, huntsClimbers: true }, { id: 'spider2', kind: 'giantspider', from: [39, 1], at: [39, 2], free: true, huntsClimbers: true }], // (the two she whistles down, each centred between the falls -- x 28 to 31 -- and its edge of the roof, x 11 and 48; `free` of the glass, `huntsClimbers`: ai.js brute. 10-05 evening) // (roofGuard on Hallvor and streetFirst on the trolls -- 10-05, Griz: "1 and 2 - but trolls don't climb unless only hidden targets are in the street and see how the bench do"; troll1 west of the first trolls' melee since their second leg took (13,20) -- 10-05; troll2 behind the giants too, at (14,20) under the first fountain, and the giants walk first: 10-05, Griz, "text says trolls are behind giants and one starts in front", then "3rd troll still in front")
      // (ours for the fight, the brute's to run: Bloodsnout's four up the south road to the first two trolls, a round late; the garrison held behind the hatch -- `hatch`. Dunmore's four,
      // once "Talmok's" -- Talmok is Bloodsnout's champion, not a stable's master (wiki the-hex.md) -- stay in their yard, unpaid: 10-05)
      // (Bloodsnout's four in the Line Guard's spear figure since 11-19 -- `sheet`, battle.js makeFoe; the stable man's own figure is the crewman's hand-axe, his sheet a spear --
      // Griz: "put them in guard_p2 for now". `group`: Battle.allyRecord's count on the save, 11-19)
      allies: [{ id: 'talmok', kind: 'talmokroad', group: 'talmok', side: 'party', ally: true, from: [29, 38], at: [29, 35] }, // (Talmok at their head, up the road to the trolls that ran at the street's people -- 10-05) (with his greataxe since 11-19, not the pit's fists: data/foes.js talmokroad, Griz: "talmok fights with an axe on the road not his fists")
               { id: 'bs1', kind: 'stablefighter', group: 'bloodsnout', sheet: 'guard_p2', name: 'Bloodsnout\'s man', from: [28, 38], at: [27, 35] }, { id: 'bs2', kind: 'stablefighter', group: 'bloodsnout', sheet: 'guard_p2', name: 'Bloodsnout\'s man', from: [30, 38], at: [28, 35] }, { id: 'bs3', kind: 'stablefighter', group: 'bloodsnout', sheet: 'guard_p2', name: 'Bloodsnout\'s man', from: [31, 38], at: [30, 35] }, { id: 'bs4', kind: 'stablefighter', group: 'bloodsnout', sheet: 'guard_p2', name: 'Bloodsnout\'s man', from: [28, 38], at: [31, 35] },
               { id: 'tr1', kind: 'trooperxbow', group: 'garrison', keepLevel: true, rope: 1, from: [29, 1], at: [28, 2] }, { id: 'tr2', kind: 'trooperxbow', group: 'garrison', keepLevel: true, rope: 1, from: [30, 1], at: [31, 3] },
               { id: 'sgt', kind: 'drillsergeant', group: 'garrison', keepLevel: true, rope: 1, from: [29, 1], at: [29, 2] }, { id: 'tr3', kind: 'trooper', group: 'garrison', keepLevel: true, rope: 1, from: [30, 1], at: [30, 2] }, { id: 'tr4', kind: 'trooper', group: 'garrison', keepLevel: true, rope: 1, from: [29, 1], at: [28, 3] }], wave: null }, // (the garrison out of the falls onto the roof's back rows by rounds, each with a grapple of its own -- `rope`, never the party's pack; `keepLevel`: no step down 10 ft or more, 10-05) // (the garrison out of the vault doors onto the street before them, 10-05 late; `keepLevel` still: no step down 10 ft or more -- his play of 10-05 had them drop 45 ft after the trolls from the roof)
    { id: 'gallery', level: 9, map: 'cavern', name: 'The Cocoon Gallery', sub: 'off the road, below Third Lamp',
      intro: 'Two drow on the ledge. Something in the stalagmites.', from: 'the expansion: the road below Third Lamp (the POC)' } // (Barley as himself since 10-07 -- Denny played him here from 09-27; Griz, 10-07: "Denny has his own thing and isn't just a cameo anymore")
  ];
  D.fight = function (id) { return D.FIGHTS.filter(function (f) { return f.id === id; })[0] || D.FIGHTS.filter(function (f) { return f.id === 'gallery'; })[0]; };
  // the class floor (09-28, the class NPCs: ?npc=cleric,wizard&lvl=5, and the bench): the Hex floor, lit, open, the band of class
  // NPCs to the north and the four (or another band) at the south door. Made when asked for, never on the ladder's list
  D.classFight = function (level, o) {
    o = o || {};
    // (o.name, o.sub, o.won, o.lost, o.music, o.id: the Pocket DM's own words for a fight it made -- deep16/js/pocket.js, 10-02)
    return { id: o.id || 'classes', level: level, map: o.map || 'hexfloor', dark: o.dark != null ? o.dark : undefined, name: o.name || 'The Class Floor', // (&map=, &dark: js/classes.js npcFight)
      sub: o.sub || ('the Pocket DM: ' + (o.what || 'a class NPC') + ' at ' + level), music: o.music || undefined,
      intro: o.intro || 'The floor is swept. Across it, someone in their own colours has come to see what you are made of.',
      from: o.from || 'the class NPCs (deep16/js/classes.js): the SRD 5.1 classes at levels 1-6', won: o.won || 'THE FLOOR IS YOURS.', lost: o.lost || (o.defend ? 'THE SKYLIGHT GAVE WAY: THE EDIFICE IS BREACHED.' : 'THE FLOOR IS THEIRS.'), foes: [], wave: null, noFlee: true, defend: !!o.defend, passages: !!o.doors, // (defend: the map's skylight is the foes' target -- &defend; doors: the passages open -- 10-04 night)
      entry: o.entry ? [o.entry.slice()] : undefined }; // (o.entry: the party's way in as the DM moved its rune -- js/runes.js, his 6 of 11-07; js/battle.js seats the rest behind the first)
  };
  // a rung's fights: the Cocoon Gallery first on the top rung (the POC, Denny's), then the 8-bit game's set pieces, then
  // the bestiary's (the Cowork seat's first four, `bestiary`)
  function rank(f) { return f.id === 'gallery' ? -1 : f.bestiary ? 1 : 0; }
  D.fightsAt = function (level) {
    return D.FIGHTS.map(function (f, i) { return [f, i]; }).filter(function (p) { return p[0].level === level && p[0].ladder !== false; })
      .sort(function (a, b) { return rank(a[0]) - rank(b[0]) || a[1] - b[1]; }).map(function (p) { return p[0]; });
  };
  D.fightAt = function (level) { return D.fightsAt(level)[0] || null; };
})();
