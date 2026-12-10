/* DEEP16 -- THE DRAINED STAIR AS AN INVESTIGATION: THE DRAFTED SCENES, PLAYABLE ON THE SCENE SIMULATOR AND NOWHERE ELSE (2026-12-10, the stair page seat, started
   by the lanes desk; the story build lane's 12-10 section THE DRAINED STAIR AS AN INVESTIGATION and the reading page it is the code of,
   the-lab/drained-stair-investigation-2026-12-10.html). His words, verbatim (Griz, 2026-12-10, to the lanes desk): "1 - i'm leaning we use the dialog interface we
   made for the inn and do this with better writing"; "I'm parsing 'do it right' as papa with rumors, vivians in-town connections - up to including a Doors influence
   behind their efforts in case the players didn't defeat the Keeper. The investigation 'role play' aspect of the table as well as we can squeeze it into game";
   "papa send the runner kid to him at the door instead of a council meeting?"; and, of this file, "see if the scene simulator html version is in the game yet, and
   give the fable seat that to work with".
     A DRAFT, HELD OUT OF THE PLAYED GAME: every scene here plays only while the flag `stairDraft` is set, and NOTHING in the game sets it -- only the review shelf's
       rows (deep16/scenes-review.js r-stair-*), a door's `&flags=stairDraft`, and the bench. No trigger on the street, no journal, no gate; the catch and the ledger
       here set none of the built scene's flags (crewMet, crewDealt, crewCut, warrantShield): they end on a card that says what the built scene does next. The other
       flags this file sets (stairWho, stairHow, stairPaid, stairOwned, stairFifth) are the draft's own leads, read only here.
     THE LAW IS THE SUPPER'S (js/inn.js THE SUPPER AS RULED, 11-11), on the small engine Asdis's meals run (js/asdis.js A.meal), made general: ONE silent read a hero an
       opening, the best passive's alone (a read here may name the hero whose it is, as the supper's reads do); ONE skill-shaded answer a hero an opening, rolled silently once a hero a skill a scene; no die on the screen, every check into
       the play record (ST.trail); a miss is never a dead end. What is new here: an answer a LEAD opens (`lead`: heard in town, no roll, shaded with its source), more
       than one speaker in a scene (the wheelwright, the Hex boy), and an opening's own answers (`t`).
     EVERY LINE IS A DRAFT of the seat's but the ones marked KEPT, which are the first game's (content/text.json deep.*) or a keeper's standing line. Papa and the family
       are reserved, his: Papa's lines are drafts in the first game's voice, to be built for play only as he rules them. The page marks each line kept, re-cut or new.
     WHOSE FACTS: the realm's -- the Keeper a water weird that cannot leave its water (TarlynsPit/wiki/the-warrens.md); the heir's agent "the knacker's quiet partner"
       with "a standing curiosity about what the dwarves sealed", Vivian's heavy maps reaching him through the mask-booth unknown to her (the-wizard-networks.md,
       vivian.md); Gull's corner, Brennan's unmarked tools, Kess who hauled for the first crews (the-shaft-rows.md); the council's seats (the-council.md). The seat's,
       each owed an invented.json line when this is built for play: that he paid for the siphon and said how; that with the Keeper beaten nobody paid; the east side's
       man's four names; Casper keeping the candles out; Gull's "not that stair"; the wheelwright's new coin; Kess's wheel in the night; Ingrith's watch and the king's
       one night; "a wrong name sent down that stair is a second broken oath". He is never named on the screen. */
'use strict';
(function () {
  var D = window.D16, DS = window.DS, ST = D.stair = {};
  ST.FLAG = 'stairDraft';
  ST.AB = { History: 'int', Insight: 'wis', Perception: 'wis', Persuasion: 'cha', Intimidation: 'cha', Arcana: 'int', Religion: 'int', Investigation: 'int' };
  ST.HEROES = ['lymen', 'aurdin', 'vivian', 'barley'];
  ST.pinned = null; // (a bench's dice)
  ST.d20 = function () { return ST.pinned && ST.pinned.length ? ST.pinned.shift() : D.roll('1d20').total; };
  ST.trail = function (s) { if (D.house && D.house.trail) D.house.trail('check', 'THE STAIR (draft): ' + s); };
  ST.passive = function (h, skill) { return 10 + DS.R.skill(h, skill, ST.AB[skill]); };
  ST.on = function (B) { return !!(B && B.roam && B.roam.flags && B.roam.flags[ST.FLAG]); };
  ST.WHO = {
    papa: { name: 'Papa Urtusk', sheet: 'pt_papa', side: 'right' }, boy: { name: 'A Hex boy', sheet: 'pt_hexboy', side: 'right' },
    gull: { name: 'Gull', sheet: 'pt_gull', side: 'right' }, brennan: { name: 'Brennan', sheet: 'pt_brennan', side: 'right' }, kess: { name: 'Kess', sheet: 'pt_kess', side: 'right' },
    brennock: { name: 'Brennock', sheet: 'pt_brennock', side: 'right' }, marta: { name: 'Marta Venn', sheet: 'pt_marta', side: 'right' },
    booth: { name: 'The booth\'s hand', sheet: null, side: 'right' }, hask: { name: 'Hask', sheet: 'pt_hask', side: 'right' },
    wheelwright: { name: 'The wheelwright', sheet: 'pt_wheelwright', side: 'right' }, ingrith: { name: 'Ingrith Scalebeam', sheet: 'pt_ingrith', side: 'right' }
  };
  // an answer one hero has: `k` the hero, `q` the words, `run` what comes back; `sk` a skill that shades it
  var one = function (id, k, q, run, x) { return Object.assign({ id: id, who: [k], say: function () { return q; }, run: run }, x || {}); };
  var shade = function (skill) { return function () { return skill; }; };
  var keeper = function (S) { return !S.f.keeperDone; }; // (the Keeper standing: beaten, nobody paid)
  var withViv = function (S) { return S.has('vivian'); };

  ST.TALKS = {
    // ================================================================ SCENE 0 AND 1: the Hex boy, then Papa at his door, the council sitting upstairs without him
    papa: { who: 'papa', what: 'at his door', turns: 2, leave: 'GO',
      open: function (S) {
        S.narr(`A Hex boy comes across the plaza at a run and stops a pace short.`);
        S.by(`"Papa wants you. At his door. Not upstairs."`, null, 'boy');
        S.by(`"He said to say that part twice. At his door."`, null, 'boy');
        S.narr(`Across the plaza the Weigh-House lamp is burning.`);
        S.narr(`Papa Urtusk is in his door. Three floors over his head the council is sitting, and his chair at that table is empty.`);
        S.by(`"The scales are lit. I walked out of it."`);
        S.by(`"Somebody pumped the water stair in the Warrens dry. Three nights of it. Last night they went through the door at the bottom."`);
        S.by(`"Nobody bothers the dwarves. The last time somebody did, this town burned for a winter."`); // KEPT (deep.papaHook)
      },
      reads: { floor: { hero: 'barley', t: 1, skill: 'Insight', dc: 12, opens: 'counted', text: `(insight) He has not once looked up at his own third floor.` },
               watcher: { hero: 'vivian', t: 1, skill: 'Perception', dc: 13, opens: 'watched', text: `(perception) A man by the fountain has watched this door since the boy ran. He is not Hex.` } },
      turn: { 2: function (S) {
        S.by(`"The council will hand the dwarves somebody. I'd rather it was the ones who did it."`); // KEPT (deep.papaGo)
        S.by(`"A crew that's found a tomb doesn't stop at one night. They'll be down there again after dark. Be there first."`);
      } },
      ask: [
        one('names', 'lymen', `Whose names are they saying up there?`, function (S) { S.by(`"The east side's man brought four. Yours."`); S.narr(`He looks at Lymen for a long moment and says nothing, which from Papa is a great deal.`); }, { t: 1 }), // (the look KEPT: deep.papaLymen)
        one('counted', 'barley', `You left the table. They'll have counted by now.`, function (S) { S.by(`"They counted before I stood up. Two of those chairs are the east side's, and Hessle wants it over by morning. That's three, and I'm one."`); }, { t: 1, read: 'counted', skill: shade('Insight') }),
        one('burning', 'aurdin', `The Water Burning was a shaft crew and a cistern. Nobody meant it. Did the dwarves ask who meant it?`, function (S) { S.by(`"They asked who. The town had no answer. So the king came out and got one."`); S.by(`"This time the council means to have its answer ready."`); },
          { t: 1, ok: function (S, e) { return S.made(e, 'History', 12); }, skill: shade('History') }),
        one('burningBlunt', 'aurdin', `What did the dwarves do, the last time?`, function (S) { S.by(`"Came out. One winter."`); }, { t: 1, ok: function (S, e) { return !S.asked.burning && !S.made(e, 'History', 12); } }),
        one('whyus', 'vivian', `You've sons who'd go down there for you. Why us?`, function (S) { S.by(`"Send a Hex man down and the Hex was in it. Send the council's and the council knew. You four they've named already. You going down costs nobody anything."`); }, { t: 1 }),
        { id: 'whyAny', t: 1, ok: function (S, e) { return ST.HEROES.indexOf(e.key) < 0; }, say: function () { return `Why us?`; }, run: function (S) { S.by(`"Because they've named you already. You going down costs nobody anything."`); } },
        one('bring', 'lymen', `And if we bring them up?`, function (S) { S.by(`"Then the council has four with pry-bars in their hands, and it lets go of you."`); }, { t: 2 }),
        one('runs', 'barley', `Who runs a crew like that?`, function (S) { S.by(`"Gull hires the Rows' night hands off his corner. He'll not say a name to me. He might to you."`); }, { t: 2 }),
        one('built', 'aurdin', `A stair full of water is not emptied with buckets. Somebody built something.`, function (S) { S.by(`"Then somebody paid for it. Crews don't buy bellows. One forge in this town sells them."`); }, { t: 2 }),
        one('know', 'vivian', `I'll know them. I know every crew on the east side.`, function (S) { S.by(`"I know you do, candle-girl. One man at that table knows it too, and he hasn't said. Yet."`); }, { t: 2 }),
        { id: 'whereAny', t: 2, ok: function (S, e) { return ST.HEROES.indexOf(e.key) < 0; }, say: function () { return `Where?`; }, run: function () {} }
      ],
      close: function (S) {
        S.by(`"The Warrens. The wet, past the landing with the mark. After dark."`);
        S.narr(`He does not go back up. He stays in his door, where the third floor's window can see him standing in it.`);
      } },

    // ================================================================ SCENE 2, THE TOWN. Gull at his corner: WHO
    gull: { who: 'gull', what: 'at his corner', turns: 1, leave: 'LEAVE IT',
      open: function (S) {
        S.by(`"I hire by day. What a man does with my corner's hands after dark, I don't hear."`);
        if (!keeper(S)) S.by(`"Every hand on the Rows knows what you four did to that water. You took the dog off the gate. Hask only walked in."`), S.f.stairWho = 1;
      },
      reads: {},
      ask: [
        one('coin', 'barley', `You said you'd found every way to turn a coin in this town. This is one of them.`, function (S) { S.f.stairWho = 1;
          S.by(`"It was. Not that stair. I told Hask not that stair."`); S.by(`"Twenty years a pry-bar captain and never lost a man. Three with him. One of them's no miner."`); }, { skill: function () { return 'his own man'; } }),
        one('naming', 'lymen', `The council is naming us for it. Whoever you're covering will let it happen.`, function (S, e) {
          if (S.made(e, 'Persuasion', 13)) { S.f.stairWho = 1; S.by(`"Hask. That's all you get, and you didn't get it here."`); } else S.by(`"Then go and look, paladin. They'll be down after second bell."`); }, { skill: shade('Persuasion') }),
        one('map', 'vivian', `It's Hask. He had the east map in the spring.`, function (S) { S.f.stairWho = 1; S.by(`"You carried it. You'd know."`); }),
        one('when', 'aurdin', `When do your corner's hands go down, the ones you don't hear about?`, function (S) { S.by(`"After second bell. I'd not know."`); })
      ],
      close: function (S) { S.narr(S.f.stairWho ? `Gull turns back to his corner. He has said a name, and he will not say it twice.` : `Gull turns back to his corner.`); } },

    // ---------------------------------------------------------------- Brennan at his forge: HOW (the plain layer gives the wheelwright; the rest is Barley's or Aurdin's)
    brennan: { who: 'brennan', what: 'at his forge', turns: 2, leave: 'LEAVE IT',
      open: function (S) {
        S.by(`"My father died in the Water Burning. I rebuilt this forge on borrowed coin."`); // KEPT (content/npcs.json brennan)
        S.by(`"A wheel, a bellows and more pipe than a brewery wants. I sold them to a wheelwright off the Rows. I make wheels. I don't ask what they turn."`); S.f.stairHow = S.f.stairHow || 1;
      },
      reads: { father: { hero: 'barley', skill: 'Insight', dc: 12, opens: 'father', text: `(insight) He told you how his father died before anyone had asked him anything.` } },
      ask: [
        one('father', 'barley', `Your father died of the last crew that touched the dwarves. You sold this one its wheel.`, function (S) { S.f.stairHow = 2;
          S.narr(`The hammer stays where it is for a while.`); S.by(`"He's the one with the mallet. He's no fighter. Somebody told him it was carpentry, and he wanted to believe it."`); }, { read: 'father', skill: shade('Insight') }),
        one('paidwith', 'aurdin', `What did a wheelwright pay you with?`, function (S, e) {
          if (!S.made(e, 'Investigation', 11)) { S.by(`"Coin. It spent."`); return; }
          S.f.stairHow = 2; S.by(keeper(S) ? `"New coin. Wheelwrights don't have new coin."` : `"Old silver. His own, by the look of it."`); S.by(`"He counted it twice. A man told it was carpentry doesn't count twice."`); }, { skill: shade('Investigation') }),
        one('unmarked', 'vivian', `Unmarked, the lot?`, function (S) { S.by(`"Everything I sell the Rows is unmarked. That's what they pay for."`); }),
        one('whobought', 'lymen', `Would you know him again?`, function (S) { S.by(`"A wheelwright with a mallet through his belt. The Rows have one."`); })
      ],
      close: function (S) { S.narr(`Brennan takes the hammer up again.`); } },

    // ---------------------------------------------------------------- Kess at her door: the hour, what the first crews knew, and (Barley's read, the Keeper standing) whose silver
    kess: { who: 'kess', what: 'at her door', turns: 2, leave: 'LEAVE IT',
      open: function (S) {
        S.by(`"A penny a night, dreams included."`); // KEPT (content/npcs.json kess)
        S.by(`"Three nights I've heard a wheel turning where no wheel is. They go down by the daytime way after second bell, when the shift's up and the book's shut."`);
        if (!keeper(S)) S.by(`"Nobody's silver in it. After you lot it was only water. Any fool with a wheel."`);
      },
      reads: { wheel: { hero: 'barley', skill: 'Insight', dc: 12, opens: 'whose', ok: keeper, text: `(insight) She knows more about that wheel than the sound of it.` } },
      ask: [
        { id: 'first', who: ['lymen', 'aurdin'], ok: function (S, e) { return S.made(e, 'History', 12); }, skill: shade('History'), say: function () { return `You hauled for the first crews. What did they do when they hit dressed stone?`; },
          run: function (S) { S.by(`"Backed out and packed the cut with spoil. We weren't brave. We'd been alive the winter of the Burning."`); S.by(`"These ones are too young to have been cold."`); } },
        { id: 'firstBlunt', who: ['lymen', 'aurdin'], ok: function (S, e) { return !S.asked.first && !S.made(e, 'History', 12); }, say: function () { return `Did crews ever go that deep, in your day?`; },
          run: function (S) { S.by(`"Not twice."`); } },
        one('whose', 'barley', `You know whose wheel it is.`, function (S) { S.f.stairPaid = 1;
          S.by(`"I know whose silver. A quiet old man who buys what the knacker can't render. Pays on time."`); S.by(`"He's stood four of my sleepers their penny all month. The four that carried pipe."`); }, { read: 'whose', skill: shade('Insight') }),
        one('sleep', 'barley', `Your sleepers heard it too?`, function (S) { S.by(`"They hear everything. They say nothing. That's what a penny buys."`); }),
        one('way', 'vivian', `The daytime way. Past Thrane's book, with pipe on their shoulders?`, function (S) { S.by(`"The book shuts at second bell. What walks by a shut book was never there."`); })
      ],
      close: function (S) { S.narr(`Kess coughs into her sleeve, and waits for the penny or the back of you.`); } },

    // ---------------------------------------------------------------- Brennock at the rendering yard: WHO PAID. Nothing to strangers (RULED 11-22); all of it behind Vivian
    brennock: { who: 'brennock', what: 'at the rendering yard', turns: 2, leave: 'LEAVE IT',
      open: function (S) {
        S.by(`"Dead stock in, tallow and glue out."`); // KEPT
        if (withViv(S)) S.narr(`He nods at Vivian the way you nod at a courier. "Candle-girl." Neither of them says a word about maps in front of you.`); // KEPT (C.TALK16.brennock)
      },
      reads: { tally: { hero: 'vivian', skill: 'Perception', dc: 13, opens: 'tally', ok: function (S) { return keeper(S) && withViv(S); }, text: `(perception) Two tallies are chalked on the yard post. One is Brennock's hand. The other is small and very neat.` } },
      ask: [
        one('whofor', 'vivian', `The east map. The one that showed the stair past the mark. Who was it for?`, function (S) {
          S.by(keeper(S) ? `"You carried it. Couriers don't ask."` : `"Nobody's. It was an old map and Hask had it already. Whoever killed what kept that stair did the rest."`); }),
        one('page', 'vivian', `The council has four names on its table for that stair and one of them is mine. Yours is the next one down the page.`, function (S, e) {
          if (!S.made(e, 'Persuasion', 13)) { S.by(`"Go and sell candles, girl."`); return; }
          S.f.stairPaid = 1; S.by(`"The booth. Same as ever. You sold the candles yourself."`); S.by(`"But he drew on it first. My partner. He's wanted that door since before you were born, and he found a wheelwright who'd listen."`); },
          { ok: keeper, needs: function (S) { return !!S.asked.whofor; }, skill: shade('Persuasion') }),
        one('tally', 'vivian', `Whose is the neat hand on your post?`, function (S) { S.by(`"A partner's. Yards have them."`); S.narr(`He rubs the smaller tally out with his thumb.`); }, { read: 'tally' }),
        { id: 'strangers', ok: function (S, e) { return e.key !== 'vivian'; }, say: function () { return `Which shafts do the night crews watch?`; }, run: function (S) { S.by(`"I render stock. Ask a miner."`); } }
      ],
      close: function (S) { S.narr(`Brennock goes back to the kettles.`); } },

    // ---------------------------------------------------------------- Marta at her pies, only with Vivian: the realm's "won't say unless danger escalates", the day it does
    marta: { who: 'marta', what: 'at her pies', turns: 1, leave: 'EAT',
      open: function (S) {
        S.by(`"Sit. Eat that."`);
        S.by(`"Casper came by before light. He's kept the candles out of what the east side's man read to the council. He wants it known that he did."`);
        S.by(`"Two years I've said nothing about what you carry. I'm saying it now. Get them tonight, or Casper's favour is all that stands between you and that stair."`);
      },
      reads: {},
      ask: [
        one('price', 'vivian', `What does Casper want for it?`, function (S) { S.by(`"He hasn't said. That's the dear kind."`); }),
        { id: 'friends', ok: function (S, e) { return e.key !== 'vivian'; }, say: function () { return `We'll see her through it.`; }, run: function (S) { S.by(`"See that you do. And finish that. I don't bake for the plate."`); } }
      ],
      close: function (S) { S.narr(`Marta turns back to the oven, and does not watch them go.`); } },

    // ---------------------------------------------------------------- The Vizardry mask-booth on vice row: WHO PAID, only with the Keeper standing. No figure stands at
    // the booth on the grid: its row on the review shelf plays it over Gull's corner (ST.sceneFor, stairAs)
    booth: { who: 'booth', what: 'at the Vizardry mask-booth', turns: 2, leave: 'LEAVE IT',
      open: function (S) { S.narr(`The Vizardry mask-booth. Crude vizards with a hedge-glamour, a gold the hour. The real house is somewhere else.`); S.by(`"A gold the hour. Any face you like but your own."`); }, // (the narration KEPT: content/maps/silverton.json)
      reads: {},
      ask: [
        one('candles', 'vivian', `The heavy box of candles went to this booth last month. You don't burn that many in a mask stall.`, function (S) { S.by(`"Candles, is it. We've no order in."`); }),
        one('binding', 'aurdin', `A bound water cannot follow its water out of the place it was bound. A night crew does not know that. Someone who has read on bindings does.`, function (S) { S.f.stairPaid = 1;
          S.by(`"The house doesn't discuss what its patrons read."`); S.narr(`Which is an answer.`); }, { ok: function (S, e) { return keeper(S) && S.made(e, 'Arcana', 12); }, skill: shade('Arcana') }),
        one('buys', 'aurdin', `Who buys here, besides the curious?`, function (S) { S.by(`"Masks are a gold the hour."`); }, { ok: function (S, e) { return !S.asked.binding && !(keeper(S) && S.made(e, 'Arcana', 12)); } }),
        { id: 'face', ok: function (S, e) { return e.key !== 'vivian' && e.key !== 'aurdin'; }, say: function () { return `Not today.`; }, run: function (S) { S.by(`"Another day, another face."`); } }
      ],
      close: function (S) { S.narr(`The vizards turn a little on their hooks.`); } },

    // ================================================================ SCENE 4: the catch at Geirmund's wedge, in the supper's shape. Ends on S.end: 'dealt' (the ledger
    // follows), 'cut', 'fight' or 'left' -- and sets none of the built scene's flags (the head of this file)
    catch: { who: 'hask', what: 'at Geirmund\'s wedge', turns: 6, leave: 'LEAVE', place: 'Sólskaft',
      open: function (S) {
        S.narr(`Below the door, the top tier of a tomb: niches in dressed stone, the dead in rows.`); // KEPT (deep.crewCatch)
        S.narr(`Four of them at one family's niches with pry-bars and a sack, one lamp between them. The big one has a slab half off already.`);
        S.by(`"Well. Somebody's name got made. This is none of yours. Nobody down here is going to miss it."`); // KEPT (deep.haskSees)
        if (!keeper(S)) S.by(`"And you'd know this stair. You opened it."`);
      },
      reads: {},
      ask: [
        // what the town gave: no roll
        { id: 'who', all: true, lead: 'Gull', ok: function (S) { return !!S.f.stairWho; }, say: function () { return `Hask. Gull told you not this stair.`; },
          run: function (S) { S.named = 1; S.by(`"Gull talks."`); S.narr(`The two with the bars look at each other, and then at the stair.`); } },
        { id: 'how', all: true, lead: 'Brennan', ok: function (S) { return S.f.stairHow >= 2; }, say: function () { return `Wheelwright. Brennan says somebody told you this was carpentry.`; },
          run: function (S) { S.turned = 1; S.narr(`The wheelwright sets the mallet down on the stone, carefully, and steps to your side of the lamp.`); S.by(`"It was a wheel and a pipe. Nobody said there were people in the walls."`, null, 'wheelwright'); S.by(`"Three, then. Still three."`); } },
        { id: 'paid', all: true, lead: 'the partner', ok: function (S) { return !!S.f.stairPaid && keeper(S); }, say: function () { return `The knacker's partner pays on time. He won't be standing next to you when the council hands you down this stair.`; },
          run: function (S) { S.end = 'dealt'; S.by(`"He said the dwarves never come up."`); S.by(`"He said a good deal. The silver was ours. All he wanted was the writing off that door, on a sheet."`); S.narr(`He drops the sack. They go up the stair, and nobody looks at the niches on the way.`); } },
        // each hero's own
        one('back', 'lymen', `Put it back. All of it. Then walk up that stair ahead of us.`, function (S) {
          if (S.named) { S.end = 'dealt'; S.narr(`Hask looks at the two behind him. They have already put their bars down.`); S.narr(`He drops the sack, and they go up the stair without a word.`); return; }
          S.end = 'fight'; S.by(`"Up to the council? I'd sooner the dwarves."`); S.narr(`Hask hefts the pry-bar. The wheelwright hangs back by the lamp.`); }), // (the last KEPT: deep.crewFight)
        one('viv', 'vivian', `Hask. I've carried your maps two years. You know my face, and you know what this is.`, function (S, e) { // KEPT (deep.vivSteps, vivWins, vivFails); the roll silent, and sure once he is named
          if (S.named || S.made(e, 'Persuasion', 13)) { S.end = 'dealt'; S.narr(`Hask looks at her a long moment. Then he drops the sack, and the four of them go up the stair without a word. They will remember who stood between them and the dwarves.`); }
          else { S.end = 'fight'; S.narr(`Hask laughs. "Candle-girl. Go home. Or don't." The pry-bars come up.`); } }, { skill: shade('Persuasion') }),
        one('oath', 'aurdin', `That door was under a warranted seal. You did not cut a lock. You cut an oath.`, function (S) { S.by(`"It cut like oak."`); S.narr(`By the lamp, the wheelwright looks at his own hands.`); }),
        one('cut', 'barley', `(Name a price for looking the other way.)`, function (S, e) { // KEPT (deep.cutName, cutTaken, cutFails); the roll silent
          if (S.made(e, 'Intimidation', 15)) { S.end = 'cut'; S.narr(`Hask counts it out without looking at you. "Two hundred. Cheap, for what's down here."`); }
          else S.narr(`Hask laughs at the number. "You haven't the stomach, and I haven't the time."`); }, { skill: shade('Intimidation') }),
        { id: 'fight', all: true, last: true, say: function () { return `CHALLENGE THEM`; }, run: function (S) { S.end = 'fight'; S.narr(`Hask hefts the pry-bar. The wheelwright hangs back by the lamp.`); } }
      ],
      close: function (S) {
        if (!S.end) { S.end = 'left'; S.narr(`You leave them to it. The pry-bar starts again behind you.`); return; } // KEPT (deep.crewLeave)
        if (S.end === 'dealt') S.narr(`The sack is on the floor where he dropped it: a mail shirt, a war-hammer, a ring.`); // KEPT (deep.sackDropped)
        if (S.end === 'fight') S.narr(S.turned ? `(The draft ends here: the fight as built, three of them, the wheelwright standing aside. Won, the ledger comes down.)` : `(The draft ends here: the fight as built, the four of them. Won, the ledger comes down.)`);
        if (S.end === 'cut') S.narr(`(The draft ends here: 200 silver, renown -1, and the ledger withholds, as built.)`);
      },
      next: function (S) { return S.end === 'dealt' ? 'ingrith' : null; } },

    // ================================================================ SCENE 5: Ingrith with the ledger. She has stood on the dwarves' stair since the seal went
    ingrith: { who: 'ingrith', what: 'with the ledger', turns: 2, leave: 'SAY NOTHING', place: 'Sólskaft',
      open: function (S) {
        S.narr(`A lamp comes along the tier from the far end, where a stair goes up.`); // KEPT (deep.ingrithLamp, ingrithCome)
        S.narr(`A dwarf in a grey cleric's coat, a ledger under her arm. The two of the garrison behind her stop where she stops.`);
        S.by(`"The ledger felt the water go, three nights ago. It felt the seal go last night, at the second hour."`);
        S.by(`"I have stood on our stair since, to see what the surface would do about it. The king gave you until tonight."`);
        S.by(`"It has been waiting for me to come down and write who."`); // KEPT (deep.ingrithLedger)
      },
      reads: { boots: { hero: 'barley', t: 1, skill: 'Insight', dc: 12, opens: 'watched', text: `(insight) Her boots are dry and her lamp is half burned down. She did not come down that stair just now.` } },
      turn: { 2: function (S) {
        if (S.carry && S.carry.turned) { S.by(`"I built the wheel. I didn't lift a slab."`, null, 'wheelwright'); S.by(`"Three hands, then, and one who was told it was carpentry. The ledger can tell those apart. Go up, and do not come down again."`); }
        S.by(`"I am Ingrith Scalebeam. I keep Rekknar's ledger in Solskaft, and the water covenant, and the count of everything that goes up or down the highway. It has been a short count for a long time."`); // KEPT from here (deep.ingrithName, ingrithDoor, ingrithWarrant, ingrithSack)
        S.by(`"I will not ask you for anything tonight. The ledger does not buy with favours."`);
        S.by(`"But it writes what it saw, and it saw four surface hands stop a crew at the dead. Our front door opens for you: the four of you, and nobody else. Not the town. Not the council. You."`);
        S.by(`"Nobody up there will know why. Let them wonder."`);
        S.by(`"One more line tonight. The door-warden Audun's line ended at the Third Lamp, and his shield is still on his bones, at the foot of the second wedge."`);
        S.by(`"The ledger releases it to you. Take it off him yourself. Nobody hands the dead's gear across; that is the law."`);
        S.by(`"That sack goes back on the bodies it came off. Not by me; by you. The pried niches, at the near end of the top tier."`);
      } },
      ask: [
        { id: 'fifth', all: true, t: 1, lead: 'the partner', ok: function (S) { return !!S.f.stairPaid && keeper(S); }, say: function () { return `There is a fifth. A wizard's man in Silverton told them how to take the water. He wanted the writing off your door.`; },
          run: function (S) { S.f.stairFifth = 1; S.narr(`She does not write that at once.`); S.by(`"That is not a hand. That is a reader."`); S.by(`"The ledger will hold a line open for him. It has held lines open longer."`); } },
        one('names', 'lymen', `Hask, and three who followed him.`, function (S) { S.by(`"Then it writes a name."`); S.by(`"It will write that surface folk stopped them. That is a line it has not had to write in seventy years."`); }, { t: 1, ok: function (S) { return !!S.f.stairWho; } }), // (the second line KEPT: deep.ingrithStopped)
        one('hands', 'lymen', `Four from the Shaft Rows. We don't have their names.`, function (S) { S.by(`"Then it writes four hands."`); S.by(`"It will write that surface folk stopped them. That is a line it has not had to write in seventy years."`); }, { t: 1, ok: function (S) { return !S.f.stairWho; } }),
        one('watched', 'barley', `You watched them work. You could have stopped it the first night.`, function (S) { S.by(`"With a garrison, up a stair, into a town. That was done once. I have read what the winter cost, on both sides of the door."`); S.by(`"So I waited to learn whether anyone up there keeps your one law but us."`); }, { t: 1, read: 'watched', skill: shade('Insight') }),
        one('warrant', 'aurdin', `A warrant is an oath in Rekknar's ledger. Then the cut is written against the ones who cut it, and not against the town?`, function (S) { S.by(`"Against four hands. Rekknar does not reckon towns. Kings do that."`); }, { t: 1, ok: function (S, e) { return S.made(e, 'Religion', 12); }, skill: shade('Religion') }),
        one('town', 'aurdin', `Does the ledger hold the town to account for this?`, function (S) { S.by(`"The ledger holds hands to account. Ask the king about towns."`); }, { t: 1, ok: function (S, e) { return !S.asked.warrant && !S.made(e, 'Religion', 12); } }),
        one('mine', 'vivian', `Write mine under theirs. I carried the map that showed them the stair.`, function (S) { S.f.stairOwned = 1; S.narr(`The pen stops, and then goes on.`); S.by(`"The ledger has a line for couriers. It is a short one."`); S.by(`"It will also write that the courier came down here and said so, and that is a longer line."`); }, { t: 1 }),
        one('meant', 'lymen', `The council meant to hand you four of us for it.`, function (S) { S.by(`"I know. A town deciding something can be heard through a door."`); S.by(`"The ledger would have refused you. It writes hands, not offerings. A wrong name sent down that stair is a second broken oath, and then I could not have kept the king in his door."`); }, { t: 2 }),
        one('tonight', 'barley', `And if we'd not come tonight?`, function (S) { S.by(`"Then you would be asking the garrison, in your street."`); }, { t: 2 }),
        one('reader', 'aurdin', `What is written on that door, that a man would pay for a copy?`, function (S) { S.by(`"A warrant. Who swore it, to whom, and what for. He will not have it from me either."`); }, { t: 2, ok: function (S) { return !!S.f.stairFifth; } }),
        one('casper', 'vivian', `Does your ledger write who kept a name off a council's table?`, function (S) { S.by(`"No. Yours will. Mind what it charges."`); }, { t: 2 })
      ],
      close: function (S) {
        S.narr(`Her two set the garrison's iron across the cut door. A broken oath stays broken in the ledger; the crews' road is shut with a lock now, instead of a promise.`); // KEPT (deep.ingrithBars, ingrithStair)
        S.by(`"Come up our stair when you've paid your respects. The door at the top knows your faces now. Go and see the king. He stands at the vault door; he always does."`);
      } }
  };

  // ---------------------------------------------------------------- the engine: js/asdis.js A.meal, made general (the head of this file)
  ST.four = function (B) { return (B.roam.members || []).filter(function (m) { return m.src && !m.src.guest && !m.src.dead && !m.src.ko; }).slice(0, 4).map(function (m) { var k = m.src.key || m.src.id; return { u: m, h: m.src, key: k, hero: { id: k, key: k, name: m.name } }; }); };
  ST.talk = function* (sc, B, id, carry) {
    var C = D.counter, st = C.state(B), f = st.flags, T = ST.TALKS[id], four = ST.four(B), main = ST.WHO[T.who], i;
    var S = { f: f, id: id, asked: {}, opened: {}, cur: {}, out: [], rolls: {}, turn: 0, end: null, carry: carry || null };
    S.has = function (k) { return four.some(function (e) { return e.key === k; }); };
    S.by = function (line, face, who) { S.out.push({ by: 1, line: line, face: face || undefined, who: ST.WHO[who] || main }); }; S.narr = function (line) { S.out.push({ narr: line }); };
    S.made = function (e, skill, dc) { var k = e.key + ':' + skill + ':' + dc; if (S.rolls[k] == null) { var r = ST.d20(), v = DS.R.skill(e.h, skill, ST.AB[skill]); S.rolls[k] = r + v >= dc; ST.trail(id + ': ' + e.hero.name + ' ' + skill + ' ' + r + (v >= 0 ? ' + ' : ' - ') + Math.abs(v) + ' = ' + (r + v) + ' vs DC ' + dc + (S.rolls[k] ? ', made' : ', missed') + ' (silent)'); } return S.rolls[k]; };
    var wait = function (o) { return o.narr ? sc.narr([o.narr]) : sc.by(o.who, [o.line], o.face); };
    var lastBy = function () { for (var k = S.out.length - 1; k >= 0; k--) if (S.out[k].by && S.out[k].who === main) return S.out.splice(k, 1)[0]; return null; };
    ST.trail('scene: ' + id);
    T.open(S);
    var prompt = lastBy() || { by: 1, line: '...', who: main }; for (i = 0; i < S.out.length; i++) yield wait(S.out[i]);
    var readOn = function (rid) { var r = T.reads[rid]; return (!r.t || r.t === S.turn) && (!r.ok || r.ok(S)); };
    var reach = function (e, rid) { return ST.passive(e.h, T.reads[rid].skill) >= T.reads[rid].dc; };
    var optsOf = function (e) {
      var ok = T.ask.filter(function (o) {
        if (S.asked[o.id] && !o.again) return false; if (o.t && o.t !== S.turn) return false;
        if (!o.all && o.who && o.who.indexOf(e.key) < 0) return false;
        if (o.read && !(S.opened[e.key] || {})[o.read]) return false;
        if (o.ok && !o.ok(S, e)) return false; if (o.needs && !o.needs(S, e)) return false;
        return true;
      });
      var lead = ok.filter(function (o) { return o.lead || o.read; }), tail = ok.filter(function (o) { return o.last; }), rest = ok.filter(function (o) { return !o.lead && !o.read && !o.last; }), out = [], shaded = 0;
      lead.concat(rest).forEach(function (o) { var sk = o.lead ? 'from ' + o.lead : o.skill ? o.skill(S, e) : null; if (sk && !o.lead) { if (shaded) return; shaded++; } out.push({ o: o, label: o.say(S, e), shade: !!sk, tag: sk || null }); });
      return out.concat(tail.map(function (o) { return { o: o, label: o.say(S, e), shade: false, tag: null }; }), [{ o: null, label: T.leave }]);
    };
    var q = Object.keys(T.reads);
    for (S.turn = 1; S.turn <= T.turns && four.length && !S.end; S.turn++) {
      if (S.turn > 1 && T.turn && T.turn[S.turn]) { S.out = [prompt]; T.turn[S.turn](S); prompt = lastBy() || prompt; for (i = 0; i < S.out.length; i++) yield wait(S.out[i]); }
      S.cur = {};
      q.filter(readOn).forEach(function (rid) { var r = T.reads[rid], best = null; four.forEach(function (e) { if (S.cur[e.key] || (r.hero && e.key !== r.hero) || !reach(e, rid)) return; var pv = ST.passive(e.h, r.skill); if (!best || pv > best.pv) best = { e: e, pv: pv }; });
        if (!best) { ST.trail(id + ': passive ' + r.skill + ' vs DC ' + r.dc + ', not read by anyone: ' + rid); return; }
        S.cur[best.e.key] = rid; (S.opened[best.e.key] = S.opened[best.e.key] || {})[r.opens] = 1; ST.trail(id + ': ' + best.e.hero.name + ' passive ' + r.skill + ' ' + best.pv + ' vs DC ' + r.dc + ', read: ' + rid); });
      Object.keys(S.cur).forEach(function (k) { q = q.filter(function (y) { return y !== S.cur[k]; }); });
      var list = four.map(function (e) { var rid = S.cur[e.key], r = rid && T.reads[rid], ops = optsOf(e); return { e: e, hero: e.hero, side: 'left', key: e.key, rid: rid || null, reads: r ? [r.text] : [], ops: ops,
        opts: ops.map(function (p) { return p.label; }), marks: ops.map(function (p) { return p.shade ? { shade: true, tag: p.tag } : null; }), ids: ops.map(function (p) { return p.o ? p.o.id : 'leave'; }), shaded: ops.filter(function (p) { return p.shade; }).length }; });
      var at0 = Math.max(0, list.map(function (x) { return x.key; }).indexOf(S.lastKey));
      var pk = yield sc.flip(prompt.who, [prompt.line], list, at0), x = list[pk && pk.at != null ? pk.at : at0] || list[0], p = x.ops[pk && pk.k != null ? pk.k : x.ops.length - 1] || x.ops[x.ops.length - 1];
      S.lastKey = x.key;
      if (!p.o) break;
      S.asked[p.o.id] = 1; S.out = []; sc.hero = x.hero; sc.heroSide = 'left';
      ST.trail(id + ': ' + x.hero.name + ': ' + p.label);
      p.o.run(S, x.e);
      var last = S.turn < T.turns && !S.end ? lastBy() : null;
      for (i = 0; i < S.out.length; i++) yield wait(S.out[i]);
      prompt = last || prompt;
    }
    sc.echo = null; sc.hero = null; S.out = [];
    T.close(S); for (i = 0; i < S.out.length; i++) yield wait(S.out[i]);
    ST.last = { id: id, end: S.end, leads: { who: f.stairWho || 0, how: f.stairHow || 0, paid: f.stairPaid || 0, fifth: f.stairFifth || 0, owned: f.stairOwned || 0 } };
    return S;
  };
  // a scene on the open screen, the floor dimmed behind the words; `next` chains the catch into the ledger
  ST.play = function* (B, id, carry) {
    var C = D.counter, T = ST.TALKS[id], S = null;
    var sc = new C.Counter(B, { id: 'stair_' + id, name: ST.WHO[T.who].name, place: T.place || 'Silverton', what: T.what || '', room: true, open: true, bg: C.floorShot ? C.floorShot(B) : null,
      script: function (s) { return (function* () { S = yield* ST.talk(s, B, id, carry); })(); } });
    ST.sceneLast = sc; D.push(sc); while (!sc.done) yield 1;
    var nx = S && T.next && T.next(S); if (nx) yield* ST.play(B, nx, { turned: S.turned });
  };
  // which scene a talk opens, the draft on: Papa and the five who stand in Silverton by their own ids; any of the crew, the catch. Marta's only with Vivian
  ST.sceneFor = function (B, npc) {
    if (!ST.on(B) || typeof npc !== 'string') return null;
    if (D.solskaft && D.solskaft.isCrew && D.solskaft.isCrew(npc)) return 'catch';
    var fl = B.roam.flags, as = fl['stairAs']; if (npc === 'gull' && typeof as === 'string' && ST.TALKS[as]) return as; // (a stand-in for the simulator alone: Kess keeps her house and the booth has no figure, so no row can
    // stand the party beside either -- a row sets stairAs and E on Gull plays that scene, its own name and face over Gull's corner)
    if (npc === 'marta') return ST.four(B).some(function (e) { return e.key === 'vivian'; }) ? 'marta' : null;
    return { papa: 1, gull: 1, brennan: 1, kess: 1, brennock: 1 }[npc] ? npc : null;
  };
  // THE ONE HOOK: a talk on the grid (js/town.js T.fire), and only with the draft's flag set. Without it this file changes nothing that plays
  var T0 = D.town;
  if (T0 && T0.fire) { var fire0 = T0.fire; T0.fire = function* (B, trig) { var id = trig && trig.town === 'talk' ? ST.sceneFor(B, trig.npc) : null; if (id) { yield* ST.play(B, id); return; } yield* fire0.apply(this, arguments); }; }
  // (and the counter's own talk, which a keeper beside a door or in a room is sent to by other ways than T.fire's talk: Brennan at his forge, Kess at her door)
  var C0 = D.counter;
  if (C0 && C0.talk) { var talk0 = C0.talk; C0.talk = function* (B, id) { var sid = ST.sceneFor(B, id); if (sid) { yield* ST.play(B, sid); return; } yield* talk0.apply(this, arguments); }; }
  var SK = D.solskaft;
  if (SK && SK.crewScene) { var crew0 = SK.crewScene; SK.crewScene = function* (B) { if (ST.on(B)) { yield* ST.play(B, 'catch'); return; } yield* crew0.apply(this, arguments); }; }
})();
