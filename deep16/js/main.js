/* DEEP16 — boot. The fight by default; ?ladder = the ladder (the leveling simulator); ?gate = the stop-and-look gate; ?view = the cavern with a cursor; ?fxgallery = the spell gallery (&spell=<id>, &auto, &only=a,b); ?stats = the frame-rate overlay;
   ?scale=N forces an integer scale.
   ?ladder&party=ours = the tester ladder (09-28h, Griz: "a tester version of the ladder with them as the party"): Talmok, Willem,
   Katarina and Torvald at each rung's level, no camp, both sides run by the class AI -- you watch (js/ladder.js).
   ?npc=cleric,wizard&lvl=5 = the class floor (&vs=fighter,rogue a band instead of the four; talmok:7 names a level; &watch: your
   side run by the class AI too) (js/classes.js); a creature of the bestiary by its name too (?npc=hyena,hyena,hyena&vs=bard&lvl=3,
   09-30). ?fxgallery&foe=hyena: the gallery's three foes that creature instead. ?show=grick = the test ground: two of a creature
   against four watchers, every row of its sheet twice (js/show.js, 10-02). */
'use strict';
(function () {
  var D = window.D16, q = location.search;
  var sc = /[?&]scale=(\d)/.exec(q);
  if (sc) D.forceScale = +sc[1];
  // the default scale (10-09, Griz: "OPTIONS button on the front door with a slider for a default &scale= value - translated into resolution sizes"): the 8-bit
  // title's OPTIONS keeps it in deep16.opts (js/menu.js GRID SCALE); &scale= still wins, and a story fight inside the 8-bit (?embed) fits its frame as ever
  else if (!/[?&]embed\b/.test(q)) { try { var so = JSON.parse(window.localStorage.getItem('deep16.opts') || 'null'); if (so && so.scale >= 1 && so.scale <= 9) D.forceScale = so.scale | 0; } catch (e) { } }
  // heights drawn twice as tall by default (RULED 10-14, Griz: "we did discover height 2 on the edifice and now want that default across the board for grid
  // mappings"; the look was &hscale=N, 10-08: "not the fight but the map, try it on the ediface"). A map's `step` is the px a 2.5 ft step is drawn (10 in most
  // maps' own numbers: 5 ft is 20 px, a figure about 50); js/iso.js load draws it D.hscale times as tall, every map and every map made at runtime, in the
  // story fights inside the 8-bit too. &hscale=1 is the old look. (The benches' page runs no main.js: the rules are the same either way, and they bench at 1)
  var hsc = /[?&]hscale=([0-9.]+)/.exec(q);
  D.hscale = hsc && +hsc[1] > 0 ? +hsc[1] : 2;
  if (D.hscale !== 1) {
    if (D.iso.setWall) D.iso.setWall(Math.round(D.iso.WALL * D.hscale)); // (the far walls rise with them, and the Edifice's painted walls under the glass go as deep again: js/iso.js)
  }
  // the Harbinger's switches, the bench's own (dev/bench16.js; 10-08), so a bench's seed watched on the class floor plays as it was benched: &callN=read reads the party (his pack,
  // his toying, his mirror double -- js/traits.js TR.reads), &callN=N holds his pack at N; &dbl= the double forced at a share (0 none); &toy=1|0; &laugh=1|0 (the mirror hyenas' at a fall)
  var hq = function (k) { var m = new RegExp('[?&]' + k + '=([a-z0-9.]+)').exec(q); return m ? m[1] : null; };
  if (hq('callN') != null) D.CALL_N = hq('callN') === 'read' ? 'read' : +hq('callN');
  if (hq('dbl') != null) D.DOUBLE_FRAC = +hq('dbl');
  if (hq('toy') != null) D.TOY = hq('toy') === '1';
  if (hq('laugh') != null) D.LAUGH = hq('laugh') === '1';
  if (/[?&]rise\b/.test(q)) D.RISE_NOW = true; // (a show: he starts his first turn at his rise -- the pack, the double, at once)
  D.initCanvas();
  D.initMouse();
  D.initTouch(); // a phone: the pad, and the canvas read for a finger (?touch forces it)
  window.addEventListener('error', function (e) { D.lastError = e.error || e.message; });
  D.canvas.focus();
  // (no sheet is fetched here: each scene asks for its own before it draws -- js/sprites.js S.gate, 10-03; the 135 used to come first, 36.8 MB)
  // (the door's floor, 10-06, the 8-bit battle lane §2.5: a door that throws as it opens -- a name the bestiary hasn't got in ?npc=, a fight that will not set -- gets
  // the card and the way back to the 8-bit title, as one that breaks mid-way does in the loop: js/core.js D.loopStep, D.BrokeCard; inside the 8-bit game it goes on out)
  try {
  if (/[?&]broke\b/.test(q) && !D.embed.on) D.push(new D.BrokeCard(new Error('a sample -- the page that broke says its own error here'))); // (the card, shown: ?broke)
  else if (D.embed.on) D.embed.boot(); // inside the 8-bit game: the fight and the party come by postMessage (js/embed.js)
  else if (/[?&]resume=(\d+|sylvia)(&|$)/.test(q) && D.house && D.house.read && D.house.read(/[?&]resume=(\d+|sylvia)/.exec(q)[1])) { var kRes = /[?&]resume=(\d+|sylvia)/.exec(q)[1], recRes = D.house.read(kRes); D.house.begin(recRes, kRes === 'sylvia' ? recRes.sylFrom || 0 : +kRes); if (D.eyeswalk && D.eyeswalk.welcome) D.eyeswalk.welcome(); } // (?resume=sylvia: the moment kept at her booth, js/house.js H.saveSylvia -- 11-28) // THE GAME TAKEN UP AGAIN from her table (11-16 night): slot <n> as CONTINUE takes it (js/house.js Slots.pick), and what the cards earned it said (js/eyeswalk.js EW.welcome)
  else if (/[?&]cards\b/.test(q) && D.swann) D.push(D.swann.door(q)); // SYLVIA SWANN'S TABLE, 11-11: the eyes rows dealt six at a time, each card a door with her bar over it (js/swann.js, ../js/tour.js)
  else if (D.sit16 && D.sit16.id(q)) D.sit16.open(D.sit16.id(q)); // a situation from a link: ?at=five16 -- a whole save from the door's words, opened as CONTINUE, kept in no slot (js/situations16.js, 10-30)
  else if (/[?&]runes\b/.test(q) && D.runes) D.push(D.runes.door(q)); // the DM's runes on a scratch table, nothing kept: the lay floor of a one-fight module, &map= its floor, &show the look staged (js/runes.js, 11-10)
  else if (/[?&]pocket\b/.test(q)) D.push(new D.Pocket()); // the Pocket DM (alpha): a party, a map, a CR, a fight -- and the four-rung ladder (js/pocket.js, 10-02)
  else if (/[?&]climb\b/.test(q)) D.push(new D.Climb()); // the climb: one party, 1 to 9 (js/climb.js)
  else if (/[?&]victoryshow\b/.test(q)) D.push(D.Battle.victoryShow(q)); // a won fight's pay in the VICTORY panel in the middle, shown (js/battle.js Battle.victoryShow, 11-05)
  else if (/[?&]roostfail\b/.test(q) && D.mines) D.push(new D.mines.RoostFail()); // the roost come down in a mine's fight: NOT THIS KIND OF NAME, the run's end, shown (js/mines.js, 10-22)
  else if (/[?&]slainfail\b/.test(q) && D.seep && D.seep.door(q)) D.push(D.seep.door(q)); // one of the party dead for good: the game over on that one's line, shown (js/seep.js, 11-13; &line=<the words>)
  else if (/[?&]seepshow\b/.test(q) && D.seepshow) D.push(D.seepshow.make(q)); // the wisp, the stirge and their mirrors, shown a beat at a time, the dice pinned (js/seepshow.js, 11-13)
  else if (/[?&]parade\b/.test(q) && D.parade) D.push(D.parade.make(q)); // THE PARADE, 11-15: the day's new creatures one at a time, four of the new townsfolk round each out of its reach, then the crew boss (js/parade.js)
  else if (/[?&]itemshow\b/.test(q) && D.itemshow) D.push(D.itemshow.make(q)); // three magic items of the SRD, shown a beat at a time, the dice pinned: the Rope of Climbing, the Ring of Water Walking, the Wand of Web (js/itemshow.js, the magic-items seat, 11-15)
  else if (/[?&]madeshow\b/.test(q) && D.madeshow) D.push(D.madeshow.make(q)); // the mirror wolf and the mirror worg, the made things of the Coldridge, shown a beat at a time, the dice pinned (js/madeshow.js, 11-13)
  else if (/[?&]starsshow\b/.test(q) && D.blackEgg) D.push(D.blackEgg.showDoor(q)); // SOMETHING WENT BY, the black egg: the pass (nothing shows), the night it pays, the third dawn -- the four at 3rd, the hours pinned (js/blackegg.js, 11-15)
  else if (/[?&]ripplesshow\b/.test(q) && D.ripples) D.push(D.ripples.make(q)); // the Walking Old One met on his road: the fight that is a cut and a game over, shown, the dice pinned (&first: he wins the initiative; js/ripplesfight.js, 11-13)
  else if (/[?&]dacefail\b/.test(q) && D.mines) D.push(new D.mines.DaceFail()); // Corwen Dace fallen in a fight he walked into with the party: the run's end, shown (js/mines.js, 10-28)
  else if (/[?&]amuletshow\b/.test(q) && D.amuletshow) D.push(D.amuletshow.make(q)); // the shield guardian's amulet, shown: the master falls, the stored spell fires, the amulet taken (js/amuletshow.js, 12-02)
  else if (/[?&]rulesshow\b/.test(q) && D.rulesshow) D.push(D.rulesshow.make(q)); // the grid's rules, shown: the antitoxin, the pudding's acid, Heat Metal's end, the dice pinned, ENTER again (js/rulesshow.js, 10-21 night)
  else if (/[?&]barleyshow\b/.test(q) && D.barleyshow) D.push(D.barleyshow.make(q)); // Barley's new sheet, shown: its rows played where the engine plays them, slow, ENTER again (js/barleyshow.js, 10-20)
  else if (/[?&]readyshow\b/.test(q)) D.push(D.ui.readyShow(q)); // READY! AT THE ASK, 11-18: the readied blade's aim and the readied Dodge's NOW / HOLD, the word over the fighter as each comes up (&p=1|2; js/ui.js UI.readyShow)
  else if (/[?&]ringshow\b/.test(q)) D.push(D.ui.ringShow(q)); // THE POPUP RULE, 11-18: each choice on your own turn raised on its hero's ring, a fight each, E the next (&p=1..14; js/ui.js UI.ringShow)
  else if (/[?&]fallenshow\b/.test(q)) D.push(D.ui.fallenShow(q)); // THE LIVING OVER THE FALLEN, 11-11: a hero on a body, a body under a foe, a hero on a giant's back square (js/ui.js UI.fallenShow)
  else if (/[?&]skyshow\b/.test(q) && D.skyshow) D.push(D.skyshow.make(q)); // the Skylights, shown: today's beats of the Edifice fight, one after another (js/skyshow.js, 10-05 night)
  else if (/[?&]gameshow\b/.test(q) && D.gameshow) D.push(D.gameshow.make(q)); // the Monster Party Game Show: the lighthouse, the circles, Third Lamp (js/gameshow.js, 10-07)
  else if (/[?&]world\b/.test(q) && /[?&]replay\b/.test(q) && D.replay) D.push(D.replay.make(q)); // THE MARKERS' REPLAY: a quest walk's run over THE WORLD bare, the hidden markers dawn by dawn -- a seats' view and his, never a player's (js/replay.js, 11-15)
  else if (/[?&]world\b/.test(q) && D.world) { if (D.house && D.house.worldDoor && !/[?&]bare\b/.test(q)) D.house.worldDoor(q); else D.push(D.world.make(q)); } // THE WORLD: the second game's world map, his hex map's 5-mile hexes walked as one token (js/world.js, 10-20); since 10-22 a NEW GAME's four on it (js/house.js H.worldDoor), &bare the door with no party
  else if (/[?&]keepers\b/.test(q) && D.counter) D.push(D.counter.keepersShow(q)); // Silverton's keepers standing, shown: their own figures facing south (js/counter.js, 10-21)
  else if (/[?&]portraits\b/.test(q) && D.counter) D.push(D.counter.portraitShow(q)); // the keepers' talking portraits, shown on their own counter screens, a face at a time (js/counter.js, 10-21 night)
  else if (/[?&]nedshow\b/.test(q) && D.counter) D.push(D.counter.nedShow(q)); // Ned Halloway and Find Familiar, a beat at a time, the Insight's die pinned (js/counter.js, 10-21 night)
  else if (/[?&]services\b/.test(q) && D.counter) D.push(D.counter.servicesShow(q)); // Silverton's services: a NEW GAME staged at the inn's, the chapel's, the leech-house's or the Weigh-House's door, or at camp (js/counter.js, 10-22)
  else if (/[?&]cradle\b/.test(q) && D.cradle) D.push(D.cradle.show(q)); // THE CRADLE, 10-22: the crawler game on the grid, its beats opening the shift with the dice pinned (js/cradle.js)
  else if (/[?&]wetshow\b/.test(q) && D.roam && D.roam.wetShow) D.push(D.roam.wetShow(q)); // the Wet on the house, 10-22: a NEW GAME staged by its stair, a cradle, the drained stair (js/roam.js R.WET_BEATS)
  else if (/[?&]isoshow\b/.test(q) && D.mines && D.mines.isoShow) D.push(D.mines.isoShow(q)); // the floors on the diamonds, 10-29: the deep gallery and the cloaker's field as the Wet is drawn, a NEW GAME staged (js/mines.js ON THE DIAMONDS)
  else if (/[?&]grimshow\b/.test(q) && D.general && D.general.show) D.push(D.general.show(q)); // GENERAL GRIMLOCK GRIM, 11-11: his monologue, and since 12-22 the General's Cut: the passage, the bridge, the screen room's fight (js/general.js, js/generalcut.js)
  else if (/[?&]innshow\b/.test(q) && D.inn && D.inn.show) D.push(D.inn.show(q)); // THE HALFWAY INN, 11-04: the yard and the common room by day and by night, a NEW GAME staged (js/inn.js)
  else if (/[?&]survivorsshow\b/.test(q) && D.survivors && D.survivors.show) D.push(D.survivors.show(q)); // THE SURVIVORS' TALK, 11-14: a band met on THE WORLD, in portraits (js/survivors.js)
  else if (/[?&]wagonshow\b/.test(q) && D.wagon && D.wagon.show) D.push(D.wagon.show(q)); // THE WAGON ON THE ROAD, 11-04: the mark on THE WORLD, the road by day, the road north (js/wagon.js)
  else if (/[?&]trueshow\b/.test(q) && D.trueword && D.trueword.show) D.push(D.trueword.show(q)); // THE GLORY-SEEKERS AND THE TRUE WORD, 11-11: the road south past the inn, the joke, the pin, the scales (js/trueword.js)
  else if (/[?&]company\b/.test(q) && D.company) D.push(D.company.show(q)); // the Company, 10-28: the first game's opening -- NEW GAME's lead pick, and a NEW GAME staged at each hire (js/company.js)
  else if (/[?&]restshow\b/.test(q) && D.hours && D.hours.restShow) D.push(D.hours.restShow(q)); // THE RESTS AND THE WAITS, 11-05: WAIT, the Glowseep's fire, the bunks, the Hex's bar (js/hours.js)
  else if (/[?&]hoursshow\b/.test(q) && D.hours) D.push(D.hours.show(q)); // the story window's 10-28: Silverton's hours and words -- Papa and Lymen, the JOURNAL by words, Lucia, Swann, the bread line, dusk, night, the council (js/hours.js)
  else if (/[?&]houseshow\b/.test(q) && D.counter) D.push(D.counter.houseShow(q)); // the house seat's 10-22: Marta's bat-wing pies, Kasten's shelves, the doors in the walls -- a NEW GAME staged beside her, or at a door (js/counter.js)
  else if (/[?&]stairplay\b/.test(q) && D.stair && D.stair.show) D.push(D.stair.show(q)); // THE DRAINED STAIR in play, set down at each turn of the mission (js/stairplay.js, 12-23)
  else if (/[?&]stairshow\b/.test(q) && D.stairShow) D.push(D.stairShow.show(q)); // THE DRAINED STAIR's drafted scenes, played in the game, a card's door each (js/stairshow.js, 12-22)
  else if (/[?&]solskaft\b/.test(q) && D.solskaft) D.push(D.solskaft.show(q)); // SÓLSKAFT, 11-11: the street level on the diamonds, doors to the empty throne, a NEW GAME staged by the beat (js/solskaft.js)
  else if (/[?&]roam=/.test(q) && D.roam) D.push(D.roam.make(q)); // the party-token map's feasibility test: the whole Wet walked as one token, its fights made where they fall (js/roam.js, 10-13)
  else if (/[?&]gallery\b/.test(q) && D.oneGallery) D.push(D.oneGallery.door(q)); // THE ONE GALLERY: the spell, feature, Mascot and row galleries as shelves of one tool, one key map (js/onegallery.js, 10-08)
  else if (/[?&]mpgallery\b/.test(q) && D.fxMascots) D.push(D.oneGallery ? D.oneGallery.door(q) : D.fxMascots(q)); // the Mascot gallery: the four's abilities one at a time, up/down the level (js/mpgallery.js, 10-07; also ?fxgallery&mascots)
  else if (/[?&]mpshow\b/.test(q) && D.mpshow) D.push(D.mpshow.make(q)); // Denny and Beholda, shown: the MPMon's specials one beat at a time (js/mpshow.js, 10-06)
  else if (/[?&]rows=/.test(q)) D.push(D.oneGallery ? D.oneGallery.door(q) : D.show.rows(q)); // the row gallery: ?rows=cube -- every row of a sheet one at a time, left/right, up/down turns it, E again (js/show.js, 10-08)
  else if (/[?&]show=secondact\b/.test(q) && D.secondact && D.secondact.show) D.push(D.secondact.show(q)); // THE SECOND ACT, 11-04: the signs, the fork, the path, Gennet's fight, the rise, the wand (js/secondact.js)
  else if (/[?&]show=/.test(q)) D.push(D.show.fight(q)); // the test ground: ?show=grick -- every row of a creature's sheet, twice, in bright, dim and dark (js/show.js)
  else if (/[?&]headlessrun(&|$)/.test(q) && D.headless) D.push(D.headless.serve()); // the Snoot's ask: a headless fight fought for the page that holds this frame (js/headless.js H.serve)
  else if (/[?&]headless(&|$)/.test(q) && D.headless) D.push(D.headless.door(q)); // the headless fight's janky head (11-13): two of the Snoot's groups on a field with no map, both run by the AI, to be watched -- ?headless&a=paladin:4,guard*12&b=gnoll*9,hyena*6 (js/headless.js)
  else if (/[?&]npc=/.test(q)) D.push(D.npcFight(q, D.npcRecord(q))); // the class floor: ?npc=cleric,wizard&lvl=5 (&vs=fighter,rogue: a band instead of the four) (js/classes.js); recorded since 10-06
  else if (/[?&]keeperfight\b/.test(q) && D.keeper) D.push(D.keeper.fight(q)); // the Keeper of the Flooded Stair (js/keeper.js)
  else if (/[?&]fight=[a-z0-9]+/.test(q)) { var fq = /[?&]fight=([a-z0-9]+)/.exec(q)[1], lq = /[?&]lvl=(\d+)/.exec(q), fd = D.fight(fq), sq = /[?&]seed=(\d+)/.exec(q); if (sq) D.seed = +sq[1] | 0; D.push(new D.Battle({ ladder: true, fight: fq, level: lq ? +lq[1] : undefined, watch: /[?&]watch\b/.test(q), measure: /[?&]full\b/.test(q) ? false : /[?&]held\b/.test(q) ? true : undefined, record: { fight: fd.id, name: fd.name, level: lq ? +lq[1] : fd.level } })); } // a fight by its id, the four at its level (&seed=N: a bench fight of that seed, roll for roll -- dev/bench16.py x fight=<id> seed=s, fight i is s*7919 + i*104729; &watch: our four run by the class AI, 10-08; &lvl=N another; &full or &held: Pyro at full or taking the measure, whatever the fight says): ?fight=edifice, the Skylights (10-05). Every one played is kept in the play record (js/record.js, deep16.plays: each round, and as the tab goes -- 10-05, Griz: "I clicked, did I destroy my battle record or can you still access it?")
  else if (/[?&]fxgallery\b/.test(q)) D.push(D.oneGallery ? D.oneGallery.door(q) : D.fxGallery(q)); // the spell gallery: every spell cast in turn (js/gallery.js)
  else if (/[?&]ladder\b/.test(q)) D.push(new D.Ladder({ party: /[?&]party=ours\b/.test(q) ? 'ours' : null, play: /[?&]play\b/.test(q) })); // (&party=ours: the tester ladder; &play: you run our four, recorded)
  else if (/[?&]gate\b/.test(q)) D.push(new D.Gate());
  else if (/[?&]view\b/.test(q)) D.push(new D.MapView('cavern'));
  else if (D.company && D.company.purseOf(q)) D.push(D.company.purseDoor(q)); // a NEW GAME with the silver won at KNAVES AND BLADES, ?purse=<n>&lead=<who> (js/company.js CO.purseDoor, 12-24)
  else if (D.house && D.house.Title) D.push(new D.house.Title()); // THE SECOND GAME's title (10-21, the house lane: his "the rest sound good" on the desk's lean 5): NEW GAME, CONTINUE, OPTIONS, the Pocket DM, the first game (js/house.js)
  else D.push(new D.Battle());
  } catch (e) {
    if (D.embed.on) throw e;
    if (window.console) console.error('DEEP16: the door would not open', e);
    D.lastError = e; D.scenes.length = 0; D.push(new D.BrokeCard(e, 'THE DOOR WOULD NOT OPEN.'));
  }
  D.start();
})();
