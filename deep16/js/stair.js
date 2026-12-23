/* DEEP16 -- THE DRAINED STAIR AS AN INVESTIGATION: THE DRAFTED SCENES, HELD OUT OF THE PLAYED GAME (2026-12-10, the stair page seat, started
   by the lanes desk; the story build lane's 12-10 sections on the drained stair and the reading page this is the code of,
   the-lab/drained-stair-investigation-2026-12-10.html). THE THIRD CUT, on his words to the seat (Griz, 2026-12-10), verbatim:
     "rather than starting with papa's runners, stair drained and council already called - we could have Hob from the warrens having left word with Mama and or other
     NPCs that Hob was looking for them, word of the Night Crew mucking about where they shouldn't. The mysterious character with them if the party didn't deal with
     the keeper."; "Vivian not 'knowing' until she talks to Brennan - where the investigation gets them to the stairs at the right time, with the draining already
     started when they arrive (or not at the right time, with a chance the Crew isn't stopped by the party)"; "Brennock - the one who knows where night crews go and
     which is which"; "If the party defeats the crew at the draining stairs nights 1-2, we have to magic the rest of the water out and have ingrith meet them there";
     "Too Late ingrith tasks the party with recovering the items on a clock to prevent Pyro having to solve the issue"; "hob starts clock lean"; "Mama has nothing
     unless Viv is with party, to Viv:  Your old friends are getting in over their heads, Hob is looking for you."; "Investigation best case is determining factor man
     house behind the crew"; of the one with the crew, "which needs to be from a school that can actually deal with the water elemental, whatever level we have to
     make him"; and "opening - marta is gossip central, especially for viv, don't bring brennock from the center or town, insight from lymen or viv during
     conversations about brennock (the people you used to work for vivian) with inter-party dialog (he's over by (location hints) within conversations/after npc
     drops out of conversations"; "other leans all stand". Before those, to the lanes desk: "i'm leaning we use the dialog interface we made for the inn and do this
     with better writing"; "The investigation 'role play' aspect of the table as well as we can squeeze it into game"; "I think I want to do it on a clock"; and of
     this file, "see if the scene simulator html version is in the game yet, and give the fable seat that to work with".
     A DRAFT, HELD OUT OF THE PLAYED GAME: every scene here plays only while the flag `stairDraft` is set, and NOTHING in the game sets it -- only the review shelf's
       rows (deep16/scenes-review.js r-stair-*), a door's `&flags=stairDraft`, the bench, and since 12-22 the cards' doors, deep16/?stairshow (js/stairshow.js: a staged game of no slot). No trigger, no journal, no clock, no gate: the pump's three nights are
       TOLD here (a row's `stairNight` picks which night the stair is found on) and nothing counts them. The catches and the ledger set none of the built scene's
       flags (crewMet, crewDealt, crewCut, warrantShield). The flags this file sets are the draft's own, read only here: stairWord (Hob is looking), stairClock (Hob
       has said the count), stairHint (the party has said Brennock's name among themselves), stairKnows (Vivian knows she carried the map), stairWhen (the wheel's
       place and hours), stairWho, stairHow (1 the bare fact, 2 the whole), stairPaid (somebody's money), stairMask (the vizard in hand), stairHouse (the house behind
       the crew: the best case), stairOwned, stairFifth; stairAs and stairNight are the simulator's staging alone.
     THE LAW IS THE SUPPER'S (js/inn.js THE SUPPER AS RULED, 11-11), on the small engine Asdis's meals run (js/asdis.js A.meal), made general: ONE silent read a hero an
       opening (a read here may name the hero whose it is, as the supper's reads do); ONE skill-shaded answer a hero an opening, rolled silently once a hero a skill a
       scene; no die on the screen, every check into the play record (ST.trail); a miss is never a dead end. New here: an answer a LEAD opens (`lead`: heard in town,
       no roll, shaded with its source), more than one speaker, an opening's own answers (`t`), a scene that chains (`next`), and THE PARTY TALKING AMONG ITSELF
       (S.hero: a hero's line to another hero, inside a scene or, `after`, once the one they were talking to has dropped out of it).
     THE PARTY NAMES BRENNOCK ITSELF (his "insight from lymen or viv ... with inter-party dialog", above). That nobody in town points at him is the SEAT'S choice,
       his to overrule, and NOT his rule: his "don't bring brennock from the center or town" was about where Brennock stands -- he had read the seat's "the centre
       of the town" as moving the yard to the Hex (his word, 12-10: "I misread the above as moving him into the middle of the town (by the Hex), not what it seems
       you mean 'plot centre'"). He stands where he has stood, at the rendering yard on the Shaft Rows. The party gets to him by itself: Lymen's or Vivian's Insight, read silently when night hands and maps come
       up, and then said between them -- "the people you used to work for, Vivian" -- with where he is to be found (ST.hint). Without Vivian in the party nobody says
       it, and he would say nothing to them if they found him (RULED 11-22).
     THE ONE IN THE VIZARD IS AN ABJURER, WIZARD 7 (the seat's, on his "from a school that can actually deal with the water elemental"): the SRD's Magic Circle, 3rd
       level, abjuration, turned inward on the Keeper's water; an hour a casting and an hour more a slot level above 3rd, so three 3rd-level slots and one 4th are FIVE
       HOURS A NIGHT -- the crew's working night, and why the stair takes three; 100 gp of powdered silver and iron a casting. In the realm Abjuration is the Sealward
       (TarlynsPit/wiki/the-doors.md): a Sealward-trained man, hired. Magic Circle is OUT of the game's fights (spells-srd-by-class.md): it is told, never cast. He is
       there only when the party did not deal with the Keeper (keeperDone unset), is never fought, and leaves the mask.
     READ AGAIN 2026-12-23 (the stair seat, item 29; cloud-notes/drained-stair-review-2026-12-23.md has every line before and after): nobody says what they have not heard.
       A lead keeps whose it was (stairWhoBy, stairPaidBy, stairRing) and is said as that; the party is counted, not taken for four; the nights are the clock's.
     EVERY LINE IS A DRAFT of the seat's but Mama's, which is his, and the ones marked KEPT, which are the first game's (content/text.json deep.*) or a keeper's
       standing line. NOT IN THIS FILE: the too-late task (Ingrith's three things on three dawns; his lean taken, "build after"), whose words are on the page; Papa at
       his door and Marta on Casper, the first cut's, retired. */
'use strict';
(function () {
  var D = window.D16, DS = window.DS, ST = D.stair = {};
  ST.FLAG = 'stairDraft';
  ST.AB = { History: 'int', Insight: 'wis', Perception: 'wis', Persuasion: 'cha', Intimidation: 'cha', Arcana: 'int', Religion: 'int', Investigation: 'int' };
  ST.HEROES = ['lymen', 'aurdin', 'vivian', 'barley'];
  ST.pinned = null; // (a bench's dice)
  ST.die = 0;       // (a card's door: every silent die this face -- deep16/js/stairshow.js, 12-22; 0 the dice as they fall)
  ST.heard = null;  // (a card's door, the scene played AGAIN: { line: 1 } -- an opening, a turn's words or a close already read is not said over; an answer's reply always is)
  ST.onAsk = null;  // (a card's door: told each answer taken -- (scene, answer id, hero))
  ST.d20 = function () { if (ST.die) return ST.die; return ST.pinned && ST.pinned.length ? ST.pinned.shift() : D.roll('1d20').total; };
  ST.trail = function (s) { if (D.house && D.house.trail) D.house.trail('check', 'THE STAIR (draft): ' + s); };
  ST.passive = function (h, skill) { return 10 + DS.R.skill(h, skill, ST.AB[skill]); };
  ST.on = function (B) { return !!(B && B.roam && B.roam.flags && B.roam.flags[ST.FLAG]); };
  ST.WHO = {
    marta: { name: 'Marta Venn', sheet: 'pt_marta', side: 'right' }, mama: { name: 'Mama', sheet: 'pt_lucia', side: 'right' }, pete: { name: 'Warrens Pete', sheet: 'pt_pete', side: 'right' },
    hob: { name: 'Old Hob', sheet: 'pt_oldhob', side: 'right' },
    gull: { name: 'Gull', sheet: 'pt_gull', side: 'right' }, brennan: { name: 'Brennan', sheet: 'pt_brennan', side: 'right' }, kess: { name: 'Kess', sheet: 'pt_kess', side: 'right' },
    brennock: { name: 'Brennock', sheet: 'pt_brennock', side: 'right' },
    booth: { name: 'The booth\'s hand', sheet: null, side: 'right' }, hask: { name: 'Hask', sheet: 'pt_hask', side: 'right' },
    wheelwright: { name: 'The wheelwright', sheet: 'pt_wheelwright', side: 'right' }, ingrith: { name: 'Ingrith Scalebeam', sheet: 'pt_ingrith', side: 'right' },
    lymen: { name: 'Lymen', sheet: 'pt_lymen', side: 'left' }, vivian: { name: 'Vivian', sheet: 'pt_vivian', side: 'left' }, barley: { name: 'Barley', sheet: 'pt_barley', side: 'left' }, aurdin: { name: 'Aurdin', sheet: 'pt_aurdin', side: 'left' }
  };
  // an answer one hero has: `k` the hero, `q` the words, `run` what comes back; `sk` a skill that shades it
  var one = function (id, k, q, run, x) { return Object.assign({ id: id, who: [k], say: function () { return q; }, run: run }, x || {}); };
  var shade = function (skill) { return function () { return skill; }; };
  var keeper = function (S) { return !S.f.keeperDone; }; // (the Keeper standing: the one in the vizard is with the crew, and somebody's money is behind them)
  var withViv = function (S) { return S.has('vivian'); };
  var others = function (id, q, run, x) { return Object.assign({ id: id, ok: function (S, e) { return ST.HEROES.indexOf(e.key) < 0; }, say: function () { return q; }, run: run, guest: 1 }, x || {}); }; // (guest: an answer for one who is none of the four)
  // THE PARTY, COUNTED (12-23: three walk in without Vivian): "the three of you"; `more`: "that is three more"
  ST.count = function (S) { return ['none', 'one', 'two', 'three', 'four'][Math.min(4, (S.n || 4))]; };
  ST.doorFor = function (S, where) { var c = ST.count(S), one = c === 'one'; return `"But it writes what it saw, and it saw ${c} surface hand${one ? '' : 's'} stop a crew at ${where}. Our front door opens for you: ${one ? 'you' : 'the ' + c + ' of you'}, and nobody else. Not the town. Not the council. You."`; };
  // WHOSE LEAD IT WAS (12-23): the crew's name -- 'gull' (he told Hask not this stair), 'corner' (the name alone, off his corner), 'brennock'; the money -- 'kess' and 'brennock'
  // (the quiet old man), 'booth' (its hand), 'ring' (Aurdin's own reading of the circle). The first heard stands, but Gull's whole word goes over the bare name
  ST.whoIs = function (S, by) { S.f.stairWho = 1; if (!S.f.stairWhoBy || by === 'gull') S.f.stairWhoBy = by; };
  ST.paidIs = function (S, by) { S.f.stairPaid = 1; if (!S.f.stairPaidBy || ((by === 'kess' || by === 'brennock') && !ST.oldMan(S))) S.f.stairPaidBy = by; };
  ST.oldMan = function (S) { var b = S.f.stairPaidBy; return !b || b === 'kess' || b === 'brennock'; };
  ST.whoFrom = function (S) { return S.f.stairWhoBy === 'brennock' ? 'Brennock' : 'Gull'; };
  ST.paidFrom = function (S) { return { kess: 'Kess', booth: 'the booth', ring: 'the ring' }[S.f.stairPaidBy] || 'Brennock'; };
  ST.whoSaid = function (S) { var b = S.f.stairWhoBy || 'gull'; return b === 'gull' ? `Hask. Gull told you not this stair.` : b === 'brennock' ? `Hask. Brennock said it would be you.` : `Hask. They gave us your name at Gull's corner.`; };
  // BRENNOCK, SAID BETWEEN THEM (the head of this file): once, when night hands and their maps have come up and the one they were talking to has dropped out. Lymen's
  // Insight or Vivian's, passive and silent, DC 12; it wants Vivian in the party -- he is hers to name. `where`: this place's own hint of where he is
  ST.HINT_DC = 12;
  // (12-23: at Marta's nobody has said "a stair" yet -- before Hob's count they reason from the money alone, and say Hob first)
  ST.hint = function (S, where) {
    var sold = S.f.stairClock ? `Night hands don't find a dwarven stair by luck. Somebody sold them the way down.` : `Nobody pays night hands ahead for a place they already know. Somebody sold them a way down to something.`;
    if (S.f.stairHint || !S.has('vivian')) return;
    var ly = S.heroOf('lymen'), viv = S.heroOf('vivian'), pl = ly ? ST.passive(ly.h, 'Insight') : 0, pv = ST.passive(viv.h, 'Insight');
    if (Math.max(pl, pv) < ST.HINT_DC) { ST.trail(S.id + ': passive Insight vs DC ' + ST.HINT_DC + ', Brennock not thought of'); return; }
    S.f.stairHint = 1;
    if (ly && pl >= ST.HINT_DC) {
      ST.trail(S.id + ': Lymen passive Insight ' + pl + ' vs DC ' + ST.HINT_DC + ', read: the people Vivian worked for');
      S.hero('lymen', sold); S.hero('lymen', `The people you used to work for, Vivian.`);
      S.hero('vivian', `Brennock. I carried candles for him. And other things.`);
    } else {
      ST.trail(S.id + ': Vivian passive Insight ' + pv + ' vs DC ' + ST.HINT_DC + ', read: the people she worked for');
      S.hero('vivian', sold); S.hero('vivian', `I know who sells ways down. I carried for him. Brennock.`);
    }
    S.hero('vivian', where); if (!S.f.stairClock) S.hero('vivian', `Hob first, though. He asked.`);
  };

  // the hour and the nights as they are (12-23): Hob's lamp is a lamp only after dark; Kess has heard the wheel as many nights as it has turned (one had gone before Hob counted)
  ST.byDay = function (S) { var h = D.hours && D.hours.hourNow ? D.hours.hourNow((D.roam && D.roam.q) || '', S.B) : 18; return h >= 6 && h < 17; };
  ST.kessHeard = function (S) { var n = ST.nights ? ST.nights(S.f) : 0; return !S.f.stairClock ? `"I've heard a wheel turning at night, over the water, where no wheel is.` : n === 1 ? `"Last night I heard a wheel turning, over the water, where no wheel is.` : `"${n === 3 ? 'Three' : 'Two'} nights I've heard a wheel turning where no wheel is.`; };

  ST.TALKS = {
    // ================================================================ THE OPENING: word that Hob is looking for them. Marta is gossip central, for anyone and for Vivian most
    marta: { who: 'marta', what: 'at her pies', turns: 2, leave: 'EAT',
      open: function (S) {
        S.f.stairWord = 1;
        S.by(`"Sit. Eat that."`);
        S.by(`"Old Hob's sent a boy round every stall on this row asking for you lot. Hob doesn't ask for anybody."`);
        if (withViv(S)) S.by(`"And your old crowd off the Rows have been in here three mornings running, eating like men who've been paid ahead. Nobody pays those boys ahead, Viv."`);
        else S.by(`"And there's night hands been in here three mornings running, eating like men who've been paid ahead. Nobody pays night hands ahead."`);
      },
      reads: { ahead: { hero: 'barley', skill: 'Insight', dc: 12, opens: 'ahead', text: `(insight) She has told you two things as if they were one.` } },
      ask: [
        one('which', 'vivian', `Which of them?`, function (S) { S.by(`"The big one with the pry-bar and his three. One of them's a wheelwright. What's a wheelwright want with nights?"`); }),
        one('where', 'lymen', `Where is Hob?`, function (S) { S.by(`"At the Warrens, where he always is. He'll not leave a shift to come and find you. That's how you know it's bad."`); }),
        one('ahead', 'barley', `Hob asking, and night hands in coin. You think it's the one thing.`, function (S) { S.by(`"I think Hob works the wet, and those boys came in with wet to the knee. I sell pies. I don't think."`); }, { read: 'ahead', skill: shade('Insight') }),
        one('paid', 'barley', `Paid by who?`, function (S) { S.by(`"If I knew that I'd be selling it, and not pies."`); }, { ok: function (S) { return !S.asked.ahead; } }),
        one('since', 'aurdin', `Three mornings. And before that?`, function (S) { S.by(`"Before that they walked by and looked at the pies."`); }),
        others('thanks', `We'll find him.`, function (S) { S.by(`"Finish that first. I don't bake for the plate."`); })
      ],
      close: function (S) { S.narr(`Marta turns back to the oven. Somebody else is already leaning on the stall with something to tell her.`); },
      after: function (S) { ST.hint(S, `He renders at the west end of the Shaft Rows, past Gull's corner and past Kess's. He's at the kettles till dusk.`); } },

    // ---------------------------------------------------------------- Mama: nothing, unless Vivian is with them. HIS LINE, whole
    mama: { who: 'mama', what: 'at the Pharmakaiea\'s counter', turns: 0, leave: 'GO',
      open: function (S) { S.f.stairWord = 1; S.by(`"Your old friends are getting in over their heads. Hob is looking for you."`); }, // HIS (Griz, 2026-12-10)
      reads: {}, ask: [], close: function (S) { S.narr(`She says it to Vivian and to nobody else, and goes back to her jars.`); } },

    // ---------------------------------------------------------------- Warrens Pete in the Hex: the word for a party without her
    pete: { who: 'pete', what: 'in the Hex', turns: 0, leave: 'GO',
      open: function (S) { S.f.stairWord = 1; S.by(`"Old Hob's been asking after you lot. Wouldn't say what for. Hob doesn't ask after anybody."`); },
      reads: {}, ask: [], close: function (S) { S.narr(`He orders another, and looks at the door as if Hob might come through it.`); } },

    // ================================================================ HOB: THE CLOCK STARTS. One night of the pump is gone already; he says how many are left
    hob: { who: 'hob', what: 'at the Warrens', turns: 2, leave: 'GO', place: 'The Warrens',
      open: function (S) {
        S.f.stairWord = 1; S.f.stairClock = 1;
        S.narr(ST.byDay(S) ? `Old Hob looks up the camp and down it before he says anything, which he never does.` : `Old Hob has his lamp turned low, which he never does.`);
        S.by(`"There's a wheel turning on the daytime way. Nights. No wheel belongs there."`);
        S.by(`"I went and looked at the water. It's down a hand on the stair wall. Water like that doesn't go down."`);
        S.by(S.f['heard:r-promised'] ? `"Promised, I told you. Not locked."` : `"It's a dwarves' door at the bottom, and it's not locked. It's promised. There's an oath on it, and that water keeps it."`); // (the first KEPT, his word from the shift, content/rumors.json r-promised -- said only to those who heard it: 12-23)
        S.by(`"A hand a night is what I make it, and faster as it goes. Two more nights and you could walk down to that door with dry boots."`);
      },
      reads: { tally: { hero: 'barley', skill: 'Insight', dc: 12, opens: 'tally', text: `(insight) He came looking for you. He did not go to the tally-man.` } },
      ask: [
        one('who', 'lymen', `Who?`, function (S) { S.by(`"Night hands. I don't know faces after dark and I don't want to."`); }),
        one('tally', 'barley', `You could have told the tally-man.`, function (S) { S.by(`"And have the house come down early and find a crew at its water? They'd hand somebody to the dwarves by morning. It'd be whoever was nearest."`); S.by(`"That's me. Or it's you."`); }, { read: 'tally', skill: shade('Insight') }),
        one('hours', 'barley', `What hours does it turn?`, function (S) { S.by(`"Starts after second bell. Stops before I'm up. I've not sat and counted."`); }, { ok: function (S) { return !S.asked.tally; } }),
        one('wheel', 'vivian', `Night hands with a wheel. That's not a pry-bar crew.`, function (S) { S.by(`"No. Somebody's spent money. That's what frightens me."`); }),
        one('thing', 'aurdin', `The thing in that water. It lets them?`, function (S, e) {
          if (!keeper(S)) { S.by(`"There's nothing in that water now. You'd know. It's why they dare."`); return; }
          S.f.stairRing = 1; S.by(`"It hasn't stirred. There's one stands at the edge the whole night with a face on that isn't his, and a ring of filings poured round the water."`); S.by(`"It doesn't come up while he's there."`); }, { skill: function (S) { return keeper(S) ? 'Arcana' : null; } }),
        others('go', `We'll go and look.`, function (S) { S.by(`"Look at night. And look before the third one."`); })
      ],
      close: function (S) { S.narr(ST.byDay(S) ? `Hob goes back to his shift, not hurrying, for the look of it.` : `Hob turns his lamp up again, for the look of it, and goes back to his shift.`); },
      after: function (S) { ST.hint(S, `The rendering yard, over in town, at the west end of the Shaft Rows. You'll smell it before you see it.`); } },

    // ================================================================ THE TOWN. Gull at his corner: WHO
    gull: { who: 'gull', what: 'at his corner', turns: 1, leave: 'LEAVE IT',
      open: function (S) {
        S.by(`"I hire by day. What a man does with my corner's hands after dark, I don't hear."`);
        if (!keeper(S)) { S.by(`"Every hand on the Rows knows what you lot did to that water. You took the dog off the gate. Hask only walked up to it."`); ST.whoIs(S, 'corner'); }
      },
      reads: {},
      ask: [
        { id: 'coin', who: ['barley'], skill: function () { return 'his own man'; }, say: function (S) { return S.f.gullAsked ? `A lot of different ways to turn a coin, you told me. This is one of them.` : `You know every way there is to turn a coin on this corner. This is one of them.`; }, run: function (S) { ST.whoIs(S, 'gull');
          S.by(`"It was. Not that stair. I told Hask not that stair."`); S.by(`"Twenty years a pry-bar captain and never lost a man. Three with him. One of them's no miner."`); } },
        one('naming', 'lymen', `Somebody will answer to the dwarves for that stair. Whoever you're covering will let it be you.`, function (S, e) {
          if (S.made(e, 'Persuasion', 13)) { ST.whoIs(S, 'corner'); S.by(`"Hask. That's all you get, and you didn't get it here."`); } else S.by(`"Then go and look, paladin. They're down after second bell."`); }, { skill: shade('Persuasion') }),
        one('bigger', 'vivian', `Wheels and pipe. That sounds like Hask. He always thought bigger than his bar.`, function (S) { ST.whoIs(S, 'corner'); S.by(`"You'd know them better than I do, candle-girl."`); }),
        one('when', 'aurdin', `When do your corner's hands go down, the ones you don't hear about?`, function (S) { S.by(`"After second bell. I'd not know."`); }),
        others('nothing', `Then you've heard nothing.`, function (S) { S.by(`"That's what I'm paid for."`); })
      ],
      close: function (S) { S.narr(S.f.stairWho ? `Gull turns back to his corner. He has said a name, and he will not say it twice.` : `Gull turns back to his corner.`); },
      after: function (S) { ST.hint(S, `Down the Rows from this corner, as far as they go. The yard with the kettles.`); } },

    // ---------------------------------------------------------------- Brennan at his forge: HOW (the plain layer gives the wheelwright; the rest is Barley's or Aurdin's)
    brennan: { who: 'brennan', what: 'at his forge', turns: 2, leave: 'LEAVE IT',
      open: function (S) {
        S.by(`"My father died in the Water Burning. I rebuilt this forge on borrowed coin."`); // KEPT (content/npcs.json brennan)
        S.by(`"Iron for a wheel, a bellows, and more pipe than a brewery wants. A wheelwright off the Rows took the lot. I sell iron. I don't ask what it turns."`); S.f.stairHow = S.f.stairHow || 1;
      },
      reads: { father: { hero: 'barley', skill: 'Insight', dc: 12, opens: 'father', text: `(insight) He told you how his father died before anyone had asked him anything.` } },
      ask: [
        one('father', 'barley', `Your father died of the last crew that touched the dwarves. You sold this one its iron.`, function (S) { S.f.stairHow = 2;
          S.narr(`The hammer stays where it is for a while.`); S.by(`"He's the one with the mallet. He's no fighter. Somebody told him it was carpentry, and he wanted to believe it."`); }, { read: 'father', skill: shade('Insight') }),
        one('paidwith', 'aurdin', `What did a wheelwright pay you with?`, function (S, e) {
          if (!S.made(e, 'Investigation', 11)) { S.by(`"Coin. It spent."`); return; }
          S.f.stairHow = 2; S.by(keeper(S) ? `"New coin. Wheelwrights don't have new coin."` : `"Old silver. His own, by the look of it."`); S.by(`"He counted it twice. A man told it was carpentry doesn't count twice."`); }, { skill: shade('Investigation') }),
        one('unmarked', 'vivian', `Unmarked, the lot?`, function (S) { S.by(`"Everything I sell the Rows is unmarked. That's what they pay for."`); }),
        one('whobought', 'lymen', `Would you know him again?`, function (S) { S.by(`"A wheelwright with a mallet through his belt. The Rows have one."`); }),
        others('wheels', `A wheel for what?`, function (S) { S.by(`"For turning. Ask the man who bought it."`); })
      ],
      close: function (S) { S.narr(`Brennan takes the hammer up again.`); } },

    // ---------------------------------------------------------------- Kess at her door: Hob's word for a party without Vivian, the hours, the first crews, whose silver
    kess: { who: 'kess', what: 'at her door', turns: 2, leave: 'LEAVE IT',
      open: function (S) {
        S.by(`"A penny a night, dreams included."`); // KEPT (content/npcs.json kess)
        if (!S.f.stairClock) { S.f.stairWord = 1; S.by(`"Hob sent a boy round. He wants you lot. I said I rent beds, I don't keep a diary."`); }
        S.by(ST.kessHeard(S) + ` It starts after second bell and it's stopped by fourth, before the day shift's up to hear it."`);
        if (!keeper(S)) S.by(`"Nobody's silver in it. After you lot it was only water. Any fool with a wheel."`);
      },
      reads: { wheel: { hero: 'barley', skill: 'Insight', dc: 12, opens: 'whose', ok: keeper, text: `(insight) She knows more about that wheel than the sound of it.` } },
      ask: [
        { id: 'first', who: ['lymen', 'aurdin'], ok: function (S, e) { return S.made(e, 'History', 12); }, skill: shade('History'), say: function () { return `You hauled for the first crews. What did they do when they hit dressed stone?`; },
          run: function (S) { S.by(`"Backed out and packed the cut with spoil. We weren't brave. We'd been alive the winter of the Burning."`); S.by(`"These ones are too young to have been cold."`); } },
        { id: 'firstBlunt', who: ['lymen', 'aurdin'], ok: function (S, e) { return !S.asked.first && !S.made(e, 'History', 12); }, say: function () { return `Did crews ever go that deep, in your day?`; },
          run: function (S) { S.by(`"Not twice."`); } },
        one('whose', 'barley', `You know whose wheel it is.`, function (S) { ST.paidIs(S, 'kess');
          S.by(`"I know whose silver. A quiet old man who buys what the knacker can't render. Pays on time."`); S.by(`"He's stood four of my sleepers their penny all month. The four that carry pipe."`); }, { read: 'whose', skill: shade('Insight') }),
        one('sleep', 'barley', `Your sleepers heard it too?`, function (S) { S.by(`"They hear everything. They say nothing. That's what a penny buys."`); }),
        one('way', 'vivian', `The daytime way. Past Thrane's book, with pipe on their shoulders?`, function (S) { S.by(`"The book shuts at second bell. What walks by a shut book was never there."`); }),
        others('penny', `Here's your penny.`, function (S) { S.by(`"Then you've a bed, and I've said my piece."`); })
      ],
      close: function (S) { S.narr(`Kess coughs into her sleeve, and waits for the penny or the back of you.`); },
      after: function (S) { ST.hint(S, `He's at the far end of this street. The yard with the smoke.`); } },

    // ---------------------------------------------------------------- Brennock: "the one who knows where night crews go and which is which". Nothing to strangers (RULED
    // 11-22). With Vivian: she learns HERE that the map she carried in the spring was this stair's; then which crew, which way down, which hours; then who drew on it
    brennock: { who: 'brennock', what: 'at the rendering yard', turns: 3, leave: 'LEAVE IT',
      open: function (S) {
        S.by(`"Dead stock in, tallow and glue out."`); // KEPT
        if (withViv(S)) S.narr(`He nods at Vivian the way you nod at a courier. "Candle-girl." Neither of them says a word about maps in front of you.`); // KEPT (C.TALK16.brennock)
      },
      reads: { tally: { hero: 'vivian', skill: 'Perception', dc: 13, opens: 'tally', ok: function (S) { return keeper(S) && withViv(S); }, text: `(perception) Two tallies are chalked on the yard post. One is Brennock's hand. The other is small and very neat.` } },
      ask: [
        one('whose', 'vivian', `Somebody's running a wheel on the daytime way. Whose crew goes down there?`, function (S) { S.f.stairKnows = 1;
          S.by(`"You'd know. You carried it."`); S.narr(`She does not answer at once.`);
          S.by(`"The east map, in the spring. The one with the stair on it. You took it to the booth with the candles, same as the others."`); }),
        one('press', 'vivian', `Then you'll tell me which crew, which way, and what hours. Or I'll tell Hob where the maps come from.`, function (S, e) {
          ST.whoIs(S, 'brennock');
          if (!S.made(e, 'Persuasion', 13)) { S.by(`"Hask. That's what you get."`); return; }
          S.f.stairWhen = 1; S.by(`"Hask. Down the daytime way, past the shut book, second bell to fourth. The wheel's on the landing, under the dwarves' mark."`); S.by(`"I sold a map, girl. I didn't sell a stair."`); },
          { needs: function (S) { return !!S.asked.whose; }, skill: shade('Persuasion') }),
        one('drew', 'vivian', `Who put the stair on it? You don't draw.`, function (S) {
          if (!keeper(S)) { S.by(`"It was always on it. Nobody wanted it while the water had something in it. You saw to that."`); return; }
          ST.paidIs(S, 'brennock'); S.by(`"My partner. He's wanted that door since before you were born, and this spring he found a wheelwright who'd listen."`); S.narr(`He rubs the smaller tally off the post with his thumb.`); },
          { needs: function (S) { return !!S.asked.whose; } }),
        one('tally', 'vivian', `Whose is the neat hand on your post?`, function (S) { S.by(`"A partner's. Yards have them."`); }, { read: 'tally', ok: function (S) { return !S.asked.drew; } }),
        { id: 'strangers', ok: function (S, e) { return e.key !== 'vivian'; }, say: function () { return `Which shafts do the night crews watch?`; }, run: function (S) { S.by(`"I render stock. Ask a miner."`); } }
      ],
      close: function (S) { S.narr(`Brennock goes back to the kettles.`); },
      after: function (S) { if (S.f.stairKnows && S.has('lymen')) { S.hero('lymen', `You didn't know.`); S.hero('vivian', `I knew I carried maps. I never once unrolled one.`); } } },

    // ---------------------------------------------------------------- The Vizardry mask-booth on vice row, only with the Keeper standing: Aurdin names the school; with
    // the vizard in hand (from the wheel), the house. No figure stands at the booth on the grid: its row plays it over Gull's corner (ST.sceneFor, stairAs)
    booth: { who: 'booth', what: 'at the Vizardry mask-booth', turns: 2, leave: 'LEAVE IT',
      open: function (S) { S.narr(`The Vizardry mask-booth. Crude vizards with a hedge-glamour, a gold the hour. The real house is somewhere else.`); S.by(`"A gold the hour. Any face you like but your own."`); }, // (the narration KEPT: content/maps/silverton.json)
      reads: {},
      ask: [
        { id: 'mask', all: true, lead: 'the wheel', ok: function (S) { return !!S.f.stairMask && keeper(S); }, say: function () { return `This is one of yours. It was left by a pump in the Warrens. Who had it by the night?`; },
          run: function (S) { S.f.stairHouse = 1; ST.paidIs(S, 'booth'); S.narr(`The booth's hand turns the vizard over, and finds the mark inside the brow, and wishes he had not.`); S.by(`"That one went out on account. Twelve nights paid ahead. The house with the knacker's ledger. The one that pays in new coin."`); S.by(`"You didn't have it from me."`); } },
        one('candles', 'vivian', `The heavy box of candles came to this booth in the spring. You don't burn that many in a mask stall.`, function (S) { S.by(`"Candles, is it. We've no order in."`); }),
        one('circle', 'aurdin', `A bound water, held in a ring of silver and iron filings. That is a warding circle turned inward. Abjuration. Who in this town buys a Sealward man by the night?`, function (S) { ST.paidIs(S, 'booth');
          S.by(`"The house doesn't discuss what its patrons hire."`); S.narr(`Which is an answer.`); }, { ok: function (S, e) { return keeper(S) && !!S.f.stairRing && S.made(e, 'Arcana', 12); }, skill: shade('Arcana') }),
        one('buys', 'aurdin', `Who buys here, besides the curious?`, function (S) { S.by(`"Masks are a gold the hour."`); }, { ok: function (S, e) { return !S.asked.circle && !(keeper(S) && !!S.f.stairRing && S.made(e, 'Arcana', 12)); } }),
        { id: 'face', ok: function (S, e) { return e.key !== 'vivian' && e.key !== 'aurdin'; }, say: function () { return `Not today.`; }, run: function (S) { S.by(`"Another day, another face."`); } }
      ],
      close: function (S) { S.narr(`The vizards turn a little on their hooks.`); } },

    // ================================================================ NIGHTS 1 AND 2: the crew at the wheel on the daytime way, the seal not yet cut. With the Keeper
    // standing, the one in the vizard is at the water's edge (the head of this file). Stopped here, nothing leaves the tomb. No figures stand at a wheel on the
    // grid: the row plays this over Geirmund's wedge (ST.sceneFor, stairNight)
    wheel: { who: 'hask', what: 'at the wheel, on the landing', turns: 6, leave: 'LEAVE', place: 'The Warrens',
      open: function (S) {
        S.narr(`A wheel is turning on the landing, over the drowned stair: a man at the bar, a man on the bellows, and pipe running back out of the water and up the way you came. Four of them, and one lamp.`);
        if (keeper(S)) { S.f.stairRing = 1; S.narr(`At the water's edge beyond them stands a fifth, quite still, in a crude vizard off vice row. A ring of grey filings is poured on the stone round the stair's mouth, and the water inside it does not move.`); }
        S.by(`"Shift's over, whoever you are. This is night work."`);
        if (keeper(S)) S.narr(`The one in the vizard turns his painted face to you, scuffs a gap in the ring with his boot, and says one word. Then there is nobody there. Behind where he stood the water begins to stir.`);
        else S.by(`"And you'd know this water. You emptied it of what mattered."`);
      },
      reads: {},
      ask: [
        { id: 'who', all: true, lead: ST.whoFrom, ok: function (S) { return !!S.f.stairWho; }, say: ST.whoSaid,
          run: function (S) { S.named = 1; S.by(`"${ST.whoFrom(S)} talks."`); S.narr(`The two at the wheel look at each other, and then at the water.`); } },
        { id: 'how', all: true, lead: 'Brennan', ok: function (S) { return S.f.stairHow >= 2; }, say: function () { return `Wheelwright. Brennan says somebody told you this was carpentry.`; },
          run: function (S) { S.turned = 1; S.end = 'dealt'; S.by(`"It was a wheel and a pipe. Nobody said whose water."`, null, 'wheelwright'); S.narr(`He knocks the pin out of the wheel himself. It runs back a quarter turn and is still.`); S.by(`"Then it's done, and we're paid for what we've pumped. Come away."`); S.narr(`They go up the daytime way. Nobody looks back at the stair.`); } },
        { id: 'paid', all: true, lead: ST.paidFrom, ok: function (S) { return !!S.f.stairPaid && keeper(S); }, say: function (S) { return `The man who was holding that water down has just left you with it. And ${ST.oldMan(S) ? 'the quiet old man' : 'the one'} who pays you isn't here at all.`; },
          run: function (S) { S.end = 'dealt'; S.by(`"He said it couldn't come up."`); S.narr(`Behind him the water on the stair lifts, and looks.`); S.by(`"Leave the wheel. Leave it."`); S.narr(`They go up the daytime way at a run.`); } },
        one('stop', 'lymen', `Stop the wheel. Now.`, function (S) {
          if (S.named) { S.end = 'dealt'; S.narr(`Hask looks at the two at the wheel. They have already let go of it.`); S.narr(`The wheel runs down by itself. They go up the daytime way without a word.`); return; }
          S.end = 'fight'; S.by(`"Three nights' pay says no."`); S.narr(`Hask takes up the pry-bar. The wheelwright keeps his hand on the wheel.`); }),
        one('viv', 'vivian', `Hask. I've carried your maps two years. You know my face, and you know what this is.`, function (S, e) { // KEPT (deep.vivSteps); the endings re-set to the wheel
          if (S.named || S.made(e, 'Persuasion', 13)) { S.end = 'dealt'; S.narr(`Hask looks at her a long moment. Then he kicks the pin out of the wheel, and the four of them go up the daytime way without a word. They will remember who stood between them and the dwarves.`); }
          else { S.end = 'fight'; S.narr(`Hask laughs. "Candle-girl. Go home. Or don't." The pry-bars come up.`); } }, { skill: shade('Persuasion') }),
        one('circle', 'aurdin', `That was a warding circle, turned inward. Abjuration. Somebody bought you a Sealward man.`, function (S) { ST.paidIs(S, 'ring'); S.by(`"Bought him by the night. He's cost more than the four of us and the wheel."`); S.by(`"And he's gone, so I'd talk less and stand further from that water."`); },
          { ok: function (S, e) { return keeper(S) && S.made(e, 'Arcana', 12); }, skill: shade('Arcana') }),
        one('ring', 'aurdin', `What was the ring for?`, function (S) { S.by(`"For keeping us alive. Ask him. If you can catch him."`); }, { ok: function (S, e) { return keeper(S) && !S.asked.circle && !S.made(e, 'Arcana', 12); } }),
        one('cut', 'barley', `(Name a price for looking the other way.)`, function (S, e) { // KEPT (deep.cutName, cutTaken, cutFails); the roll silent
          if (S.made(e, 'Intimidation', 15)) { S.end = 'cut'; S.narr(`Hask counts it out without looking at you. "Two hundred. Cheap, for what's down here."`); }
          else S.narr(`Hask laughs at the number. "You haven't the stomach, and I haven't the time."`); }, { skill: shade('Intimidation') }),
        { id: 'fight', all: true, last: true, say: function () { return `CHALLENGE THEM`; }, run: function (S) { S.end = 'fight'; S.narr(`Hask takes up the pry-bar. The wheelwright keeps his hand on the wheel.`); } }
      ],
      close: function (S) {
        if (!S.end) { S.end = 'left'; S.narr(`You leave them to it. The wheel goes on turning behind you.`); return; }
        if (S.end === 'dealt' && keeper(S)) { S.f.stairMask = 1; S.narr(`On the stone where the fifth man stood lies a vizard, face up.`); }
        if (S.end === 'fight' && !ST.live) S.narr(`(The draft ends here: a fight with the four on the landing, the Keeper awake in the water beside it. Won, the wheel is stopped and the ledger comes up.)`);
        if (S.end === 'cut' && !ST.live) S.narr(`(The draft ends here: 200 silver, renown -1, the wheel turns on, and the party has spent a night.)`);
      },
      next: function (S) { return S.end === 'dealt' ? 'ingrithStair' : null; } },

    // ---------------------------------------------------------------- INGRITH ON THE STAIR, the crew stopped at the wheel: "we have to magic the rest of the water out and
    // have ingrith meet them there". The seat's telling of the magic: the Keeper is bound by the warrant, the warrant is in her book, and she asks it to stand aside
    ingrithStair: { who: 'ingrith', what: 'on the stair', turns: 2, leave: 'SAY NOTHING', place: 'The Warrens',
      open: function (S) {
        S.narr(`On the stair the water is at your knees and going down. Nobody is pumping it. It goes down the steps like something walking, and it leaves the stone dry behind it.`);
        S.narr(`A lamp comes up from below. A dwarf in a grey cleric's coat, a ledger under her arm.`); // KEPT (deep.ingrithCome), re-set to the stair
        S.by(`"The ledger felt the water start to go. It has been waiting to learn who would come for it. I did not expect it to be you."`);
        if (keeper(S)) S.by(`"The keeper is bound by the warrant, and the warrant is in this book. I have asked it to stand aside tonight. It will be asked back."`);
        else S.by(`"The keeper is gone from this stair, and the ledger knows who by. We will speak of that another night. Tonight the water goes down our own drain."`);
        S.by(`"The seal on that door is whole. It will be whole in the ledger. That is a line I have never written about the surface."`);
      },
      reads: { waited: { hero: 'barley', t: 1, skill: 'Insight', dc: 12, opens: 'waited', text: `(insight) She was below that door before you were above it.` } },
      turn: { 2: function (S) {
        S.by(`"I am Ingrith Scalebeam. I keep Rekknar's ledger in Solskaft, and the water covenant, and the count of everything that goes up or down the highway. It has been a short count for a long time."`); // KEPT from here (deep.ingrithName, ingrithDoor, ingrithWarrant)
        S.by(`"I will not ask you for anything tonight. The ledger does not buy with favours."`);
        S.by(ST.doorFor(S, 'our water')); // (re-cut: "at the dead" is "at our water" here)
        S.by(`"Nobody up there will know why. Let them wonder."`);
        S.by(`"One more line tonight. The door-warden Audun's line ended at the Third Lamp, and his shield is still on his bones, at the foot of the second wedge."`);
        S.by(`"The ledger releases it to you. Take it off him yourself. Nobody hands the dead's gear across; that is the law."`);
      } },
      ask: [
        { id: 'house', all: true, t: 1, lead: 'the booth', ok: function (S) { return !!S.f.stairHouse && keeper(S); }, say: function () { return `There is a house behind them. It bought the wheel, and it bought an abjurer by the night to hold your keeper down.`; },
          run: function (S) { S.f.stairFifth = 1; S.narr(`She does not write that at once.`); S.by(`"Four hands and a purse. The ledger has no column for a purse."`); S.by(`"It will rule one. It has ruled columns for less."`); } },
        { id: 'paidOnly', all: true, t: 1, lead: ST.paidFrom, ok: function (S) { return !!S.f.stairPaid && !S.f.stairHouse && keeper(S); }, say: function () { return `Somebody paid for this. A wizard's man held your keeper down while they pumped.`; },
          run: function (S) { S.by(`"Somebody. The ledger does not write somebody."`); S.by(`"When you have the house, bring it to me."`); } },
        one('names', 'lymen', `Hask, and three who followed him.`, function (S) { S.by(`"Then it writes a name."`); S.by(`"And it writes that surface folk stopped them. That is a line it has not had to write in seventy years."`); }, { t: 1, ok: function (S) { return !!S.f.stairWho; } }), // (the second line KEPT: deep.ingrithStopped)
        one('hands', 'lymen', `Four from the Shaft Rows. We don't have their names.`, function (S) { S.by(`"Then it writes four hands."`); S.by(`"And it writes that surface folk stopped them. That is a line it has not had to write in seventy years."`); }, { t: 1, ok: function (S) { return !S.f.stairWho; } }),
        one('waited', 'barley', `You were under that door the whole time. You let them pump.`, function (S) { S.by(`"For a night more than I liked. If the garrison goes up a stair into a town, that has been done once, and I have read what the winter cost on both sides of the door."`); S.by(`"So I waited to learn whether anyone up there keeps your one law but us."`); }, { t: 1, read: 'waited', skill: shade('Insight') }),
        one('aside', 'aurdin', `You asked a bound thing to stand aside, and it stood aside.`, function (S) { S.by(`"The warrant binds it to the ledger. Not to the water. Few remember the order of those words."`); }, { t: 1, ok: function (S, e) { return keeper(S) && S.made(e, 'Religion', 12); }, skill: shade('Religion') }),
        one('drain', 'aurdin', `Where does the water go?`, function (S) { S.by(`"Where we send it. It is our stair."`); }, { t: 1, ok: function (S, e) { return !S.asked.aside && !(keeper(S) && S.made(e, 'Religion', 12)); } }),
        one('mine', 'vivian', `Write mine under theirs. I carried the map that showed them the stair.`, function (S) { S.f.stairOwned = 1; S.narr(`The pen stops, and then goes on.`); S.by(`"The ledger has a line for couriers. It is a short one."`); S.by(`"It will also write that the courier came down here and said so, and that is a longer line."`); }, { t: 1, ok: function (S) { return !!S.f.stairKnows; } }),
        one('maps', 'vivian', `They had a map. Somebody up there sells the way down.`, function (S) { S.by(`"Then somebody up there has a line coming. I will leave it empty until you fill it."`); }, { t: 1, ok: function (S) { return !S.f.stairKnows; } }),
        one('door', 'lymen', `The door at the bottom. It was never locked?`, function (S) { S.by(`"Promised. It opens to the ones the ledger has written. As of tonight that is ${ST.count(S)} more than it was."`); }, { t: 2 }),
        one('late', 'barley', `And if we'd come a night later?`, function (S) { S.by(`"Then I would have met you among the dead, with something to put back."`); }, { t: 2 }),
        one('man', 'aurdin', `The man in the mask. Will your keeper know him again?`, function (S) { S.by(`"It was held in a circle by a face that was not a face. It will know the smell of his silver."`); }, { t: 2, ok: keeper }),
        one('after', 'vivian', `Does the water come back?`, function (S) { S.by(`"When you have gone through. A promise wants its water."`); }, { t: 2 })
      ],
      close: function (S) {
        S.narr(`She goes down ahead of you and sets her palm to the door at the stair's foot. It opens inward, onto lamps.`);
        S.by(`"Come down. The door knows your faces now. Go and see the king. He stands at the vault door; he always does."`); // (re-cut from deep.ingrithStair)
      } },

    // ================================================================ NIGHT 3: the stair dry, the seal cut, the crew at Geirmund's wedge -- the catch, in the supper's
    // shape. Ends on S.end: 'dealt' (the ledger follows), 'cut', 'fight' or 'left'
    catch: { who: 'hask', what: 'at Geirmund\'s wedge', turns: 6, leave: 'LEAVE', place: 'Sólskaft',
      open: function (S) {
        S.narr(`Below the door, the top tier of a tomb: niches in dressed stone, the dead in rows.`); // KEPT (deep.crewCatch)
        S.narr(`Four of them at one family's niches with pry-bars and a sack, one lamp between them. The big one has a slab half off already.`);
        S.by(`"Well. Somebody's name got made. This is none of yours. Nobody down here is going to miss it."`); // KEPT (deep.haskSees)
        if (!keeper(S)) S.by(`"And you'd know this stair. You opened it."`);
      },
      reads: {},
      ask: [
        { id: 'who', all: true, lead: ST.whoFrom, ok: function (S) { return !!S.f.stairWho; }, say: ST.whoSaid,
          run: function (S) { S.named = 1; S.by(`"${ST.whoFrom(S)} talks."`); S.narr(`The two with the bars look at each other, and then at the stair.`); } },
        { id: 'how', all: true, lead: 'Brennan', ok: function (S) { return S.f.stairHow >= 2; }, say: function () { return `Wheelwright. Brennan says somebody told you this was carpentry.`; },
          run: function (S) { S.turned = 1; S.narr(`The wheelwright sets the mallet down on the stone, carefully, and steps to your side of the lamp.`); S.by(`"It was a wheel and a pipe. Nobody said there were people in the walls."`, null, 'wheelwright'); S.by(`"Three, then. Still three."`); } },
        { id: 'paid', all: true, lead: ST.paidFrom, ok: function (S) { return !!S.f.stairPaid && keeper(S); }, say: function (S) { return `${ST.oldMan(S) ? 'The quiet old man' : 'Whoever it is'} who pays you won't be standing next to you when the dwarves come down to see who's at their dead.`; },
          run: function (S) { S.end = 'dealt'; S.wrote = 1; S.by(`"He said nobody comes down here but to bury."`); S.by(`"He said a good deal. The silver was ours. All he wanted was the writing off that door, on a sheet."`); S.narr(`He drops the sack. They go up the stair, and nobody looks at the niches on the way.`); } },
        one('back', 'lymen', `Put it back. All of it. Then walk up that stair ahead of us.`, function (S) {
          if (S.named) { S.end = 'dealt'; S.narr(`Hask looks at the two behind him. They have already put their bars down.`); S.narr(`He drops the sack, and they go up the stair without a word.`); return; }
          S.end = 'fight'; S.by(`"Ahead of you, to what? I'd sooner the dwarves."`); S.narr(`Hask hefts the pry-bar. The wheelwright hangs back by the lamp.`); }), // (the last KEPT: deep.crewFight)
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
        if (S.end === 'fight' && !ST.live) S.narr(S.turned ? `(The draft ends here: the fight as built, three of them, the wheelwright standing aside. Won, the ledger comes down.)` : `(The draft ends here: the fight as built, the four of them. Won, the ledger comes down.)`);
        if (S.end === 'cut' && !ST.live) S.narr(`(The draft ends here: 200 silver, renown -1, and the ledger withholds, as built.)`);
      },
      next: function (S) { return S.end === 'dealt' ? 'ingrith' : null; } },

    // ---------------------------------------------------------------- INGRITH AT THE DEAD, night 3: the water went over three nights, the seal tonight
    ingrith: { who: 'ingrith', what: 'with the ledger', turns: 2, leave: 'SAY NOTHING', place: 'Sólskaft',
      open: function (S) {
        S.narr(`A lamp comes along the tier from the far end, where a stair goes up.`); // KEPT (deep.ingrithLamp, ingrithCome)
        S.narr(`A dwarf in a grey cleric's coat, a ledger under her arm. The two of the garrison behind her stop where she stops.`);
        S.by(`"The ledger felt the water go, three nights of it. It felt the seal go tonight, at the second hour."`);
        S.by(`"I have stood on our stair since the water moved, to see what the surface would do about it."`);
        S.by(`"It has been waiting for me to come down and write who."`); // KEPT (deep.ingrithLedger)
      },
      reads: { boots: { hero: 'barley', t: 1, skill: 'Insight', dc: 12, opens: 'watched', text: `(insight) Her boots are dry and her lamp is half burned down. She did not come down that stair just now.` } },
      turn: { 2: function (S) {
        if (S.carry && S.carry.turned) { S.by(`"I built the wheel. I didn't lift a slab."`, null, 'wheelwright'); S.by(`"Three hands, then, and one who was told it was carpentry. The ledger can tell those apart. Go up, and do not come down again."`); }
        S.by(`"I am Ingrith Scalebeam. I keep Rekknar's ledger in Solskaft, and the water covenant, and the count of everything that goes up or down the highway. It has been a short count for a long time."`); // KEPT from here (deep.ingrithName, ingrithDoor, ingrithWarrant, ingrithSack)
        S.by(`"I will not ask you for anything tonight. The ledger does not buy with favours."`);
        S.by(ST.doorFor(S, 'the dead'));
        S.by(`"Nobody up there will know why. Let them wonder."`);
        S.by(`"One more line tonight. The door-warden Audun's line ended at the Third Lamp, and his shield is still on his bones, at the foot of the second wedge."`);
        S.by(`"The ledger releases it to you. Take it off him yourself. Nobody hands the dead's gear across; that is the law."`);
        S.by(`"That sack goes back on the bodies it came off. Not by me; by you. The pried niches, at the near end of the top tier."`);
      } },
      ask: [
        { id: 'house', all: true, t: 1, lead: 'the booth', ok: function (S) { return !!S.f.stairHouse && keeper(S); }, say: function () { return `There is a house behind them. It bought the wheel, and it bought an abjurer by the night to hold your keeper down.`; },
          run: function (S) { S.f.stairFifth = 1; S.narr(`She does not write that at once.`); S.by(`"Four hands and a purse. The ledger has no column for a purse."`); S.by(`"It will rule one. It has ruled columns for less."`); } },
        { id: 'fifth', all: true, t: 1, lead: ST.paidFrom, ok: function (S) { return !!S.f.stairPaid && !S.f.stairHouse && keeper(S); }, say: function (S) { return `There is a fifth. ` + (S.f.stairRing ? `A man in a mask held your keeper down while they pumped, and somebody paid him.` : `Somebody paid for the wheel, and for their beds.`) + (S.carry && S.carry.wrote ? ` He wanted the writing off your door.` : ''); },
          run: function (S) { S.narr(`She does not write that at once.`); S.by(S.carry && S.carry.wrote ? `"That is not a hand. That is a reader."` : `"That is not a hand. That is a purse."`); S.by(`"The ledger will hold a line open for him. When you have his house, bring it to me."`); } },
        one('names', 'lymen', `Hask, and three who followed him.`, function (S) { S.by(`"Then it writes a name."`); S.by(`"It will write that surface folk stopped them. That is a line it has not had to write in seventy years."`); }, { t: 1, ok: function (S) { return !!S.f.stairWho; } }), // (the second line KEPT: deep.ingrithStopped)
        one('hands', 'lymen', `Four from the Shaft Rows. We don't have their names.`, function (S) { S.by(`"Then it writes four hands."`); S.by(`"It will write that surface folk stopped them. That is a line it has not had to write in seventy years."`); }, { t: 1, ok: function (S) { return !S.f.stairWho; } }),
        one('watched', 'barley', `You watched them work. You could have stopped it the first night.`, function (S) { S.by(`"With a garrison, up a stair, into a town. That was done once. I have read what the winter cost, on both sides of the door."`); S.by(`"So I waited to learn whether anyone up there keeps your one law but us. You were a night later than I hoped."`); }, { t: 1, read: 'watched', skill: shade('Insight') }),
        one('warrant', 'aurdin', `A warrant is an oath in Rekknar's ledger. Then the cut is written against the ones who cut it, and not against the town?`, function (S) { S.by(`"Against four hands. Rekknar does not reckon towns. Kings do that."`); }, { t: 1, ok: function (S, e) { return S.made(e, 'Religion', 12); }, skill: shade('Religion') }),
        one('town', 'aurdin', `Does the ledger hold the town to account for this?`, function (S) { S.by(`"The ledger holds hands to account. Ask the king about towns."`); }, { t: 1, ok: function (S, e) { return !S.asked.warrant && !S.made(e, 'Religion', 12); } }),
        one('mine', 'vivian', `Write mine under theirs. I carried the map that showed them the stair.`, function (S) { S.f.stairOwned = 1; S.narr(`The pen stops, and then goes on.`); S.by(`"The ledger has a line for couriers. It is a short one."`); S.by(`"It will also write that the courier came down here and said so, and that is a longer line."`); }, { t: 1, ok: function (S) { return !!S.f.stairKnows; } }),
        one('maps', 'vivian', `They had a map. Somebody up there sells the way down.`, function (S) { S.by(`"Then somebody up there has a line coming. I will leave it empty until you fill it."`); }, { t: 1, ok: function (S) { return !S.f.stairKnows; } }),
        one('later', 'lymen', `And if we had come tomorrow?`, function (S) { S.by(`"Then these niches would be empty, and I would be asking you where three things went. And the king would be asking me."`); }, { t: 2 }),
        one('king', 'barley', `What does your king do, if nobody comes?`, function (S) { S.by(`"He solves it. He has solved it once before. Your town calls that winter the Burning."`); }, { t: 2 }),
        one('reader', 'aurdin', `What is written on that door, that a man would pay for a copy?`, function (S) { S.by(`"A warrant. Who swore it, to whom, and what for. He will not have it from me either."`); }, { t: 2, ok: function (S) { return !!(S.carry && S.carry.wrote); } }), // (12-23: only once Hask has said what the man wanted)
        one('crews', 'vivian', `They'll come back. Not these four. Others.`, function (S) { S.by(`"To an iron bar and a garrison's lock. A promise was the gentler door."`); }, { t: 2 })
      ],
      close: function (S) {
        S.narr(`Her two set the garrison's iron across the cut door. A broken oath stays broken in the ledger; the crews' road is shut with a lock now, instead of a promise.`); // KEPT (deep.ingrithBars, ingrithStair)
        S.by(`"Come up our stair when you've paid your respects. The door at the top knows your faces now. Go and see the king. He stands at the vault door; he always does."`);
      } }
  };

  // ---------------------------------------------------------------- the engine: js/asdis.js A.meal, made general (the head of this file)
  ST.four = function (B) { return (B.roam.members || []).filter(function (m) { return m.src && !m.src.guest && !m.src.dead && !m.src.ko && !(ST.out && ST.out[m.src.key || m.src.id]); }).slice(0, 4).map(function (m) { var k = m.src.key || m.src.id; return { u: m, h: m.src, key: k, hero: { id: k, key: k, name: m.name } }; }); };
  ST.talk = function* (sc, B, id, carry) {
    var C = D.counter, st = C.state(B), f = st.flags, T = ST.TALKS[id], four = ST.four(B), main = ST.WHO[T.who], i;
    var S = { f: f, id: id, B: B, n: four.length, asked: {}, opened: {}, cur: {}, out: [], rolls: {}, turn: 0, end: null, carry: carry || null };
    S.has = function (k) { return four.some(function (e) { return e.key === k; }); };
    S.heroOf = function (k) { return four.filter(function (e) { return e.key === k; })[0] || null; };
    S.hero = function (k, line) { if (S.heroOf(k)) S.out.push({ by: 1, line: line, who: ST.WHO[k] }); }; // (the party among itself: a hero's line on that hero's own face)
    S.by = function (line, face, who) { S.out.push({ by: 1, line: line, face: face || undefined, who: ST.WHO[who] || main }); }; S.narr = function (line) { S.out.push({ narr: line }); };
    S.made = function (e, skill, dc) { var k = e.key + ':' + skill + ':' + dc; if (S.rolls[k] == null) { var r = ST.d20(), v = DS.R.skill(e.h, skill, ST.AB[skill]); S.rolls[k] = r + v >= dc; ST.trail(id + ': ' + e.hero.name + ' ' + skill + ' ' + r + (v >= 0 ? ' + ' : ' - ') + Math.abs(v) + ' = ' + (r + v) + ' vs DC ' + dc + (S.rolls[k] ? ', made' : ', missed') + ' (silent)'); } return S.rolls[k]; };
    var wait = function (o) { return o.narr ? sc.narr([o.narr]) : sc.by(ST.faced(B, o.who), [o.line], o.face); };
    var told = function* (o) { var k = o.narr || o.line; if (ST.heard) { if (ST.heard[k]) return; ST.heard[k] = 1; } yield wait(o); if (ST.onTold) ST.onTold(B, id, o, S); }; // (an opening's, a turn's or a close's line)
    var lastBy = function () { for (var k = S.out.length - 1; k >= 0; k--) if (S.out[k].by && S.out[k].who === main) return S.out.splice(k, 1)[0]; return null; };
    ST.trail('scene: ' + id);
    T.open(S);
    var prompt = lastBy() || { by: 1, line: '...', who: main }; for (i = 0; i < S.out.length; i++) yield* told(S.out[i]);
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
      lead.concat(rest).forEach(function (o) { var sk = o.lead ? 'from ' + (typeof o.lead === 'function' ? o.lead(S) : o.lead) : o.skill ? o.skill(S, e) : null; if (sk && !o.lead) { if (shaded) return; shaded++; } out.push({ o: o, label: o.say(S, e), shade: !!sk, tag: sk || null }); });
      return out.concat(tail.map(function (o) { return { o: o, label: o.say(S, e), shade: false, tag: null }; }), [{ o: null, label: T.leave }]);
    };
    var q = Object.keys(T.reads);
    for (S.turn = 1; S.turn <= T.turns && four.length && !S.end; S.turn++) {
      if (S.turn > 1 && T.turn && T.turn[S.turn]) { S.out = [prompt]; T.turn[S.turn](S); prompt = lastBy() || prompt; for (i = 0; i < S.out.length; i++) yield* told(S.out[i]); }
      S.cur = {};
      q.filter(readOn).forEach(function (rid) { var r = T.reads[rid], best = null; four.forEach(function (e) { if (S.cur[e.key] || (r.hero && e.key !== r.hero) || !reach(e, rid)) return; var pv = ST.passive(e.h, r.skill); if (!best || pv > best.pv) best = { e: e, pv: pv }; });
        if (!best) { ST.trail(id + ': passive ' + r.skill + ' vs DC ' + r.dc + ', not read by anyone: ' + rid); return; }
        S.cur[best.e.key] = rid; (S.opened[best.e.key] = S.opened[best.e.key] || {})[r.opens] = 1; ST.trail(id + ': ' + best.e.hero.name + ' passive ' + r.skill + ' ' + best.pv + ' vs DC ' + r.dc + ', read: ' + rid); });
      Object.keys(S.cur).forEach(function (k) { q = q.filter(function (y) { return y !== S.cur[k]; }); });
      var able = four.filter(function (e) { return !(e.u.hp <= 0); }); // (one who is down after the fight has nothing to say: 12-23, seen in play)
      var list = (able.length ? able : four).map(function (e) { var rid = S.cur[e.key], r = rid && T.reads[rid], ops = optsOf(e); return { e: e, hero: e.hero, side: 'left', key: e.key, rid: rid || null, reads: r ? [r.text] : [], ops: ops,
        opts: ops.map(function (p) { return p.label; }), marks: ops.map(function (p) { return p.shade ? { shade: true, tag: p.tag } : null; }), ids: ops.map(function (p) { return p.o ? p.o.id : 'leave'; }), shaded: ops.filter(function (p) { return p.shade; }).length }; });
      var at0 = Math.max(0, list.map(function (x) { return x.key; }).indexOf(S.lastKey));
      var pk = yield sc.flip(prompt.who, [prompt.line], list, at0), x = list[pk && pk.at != null ? pk.at : at0] || list[0], p = x.ops[pk && pk.k != null ? pk.k : x.ops.length - 1] || x.ops[x.ops.length - 1];
      S.lastKey = x.key;
      if (!p.o) break;
      S.asked[p.o.id] = 1; if (ST.onAsk) ST.onAsk(id, p.o.id, x.key); S.out = []; sc.hero = x.hero; sc.heroSide = 'left';
      ST.trail(id + ': ' + x.hero.name + ': ' + p.label);
      p.o.run(S, x.e);
      var last = S.turn < T.turns && !S.end ? lastBy() : null;
      for (i = 0; i < S.out.length; i++) { yield wait(S.out[i]); if (ST.onTold) ST.onTold(B, id, S.out[i], S); }
      prompt = last || prompt;
    }
    sc.echo = null; sc.hero = null; S.out = [];
    if (!T.turns) yield wait(prompt); // (a scene with no opening: its one word is said, not asked over)
    T.close(S); for (i = 0; i < S.out.length; i++) yield* told(S.out[i]);
    if (T.after) { S.out = []; T.after(S); for (i = 0; i < S.out.length; i++) yield* told(S.out[i]); } // (once the one they were talking to has dropped out: the party among itself)
    ST.last = { id: id, end: S.end, leads: { word: f.stairWord || 0, clock: f.stairClock || 0, hint: f.stairHint || 0, knows: f.stairKnows || 0, when: f.stairWhen || 0, who: f.stairWho || 0, how: f.stairHow || 0, paid: f.stairPaid || 0, mask: f.stairMask || 0, house: f.stairHouse || 0, fifth: f.stairFifth || 0, owned: f.stairOwned || 0 } };
    return S;
  };
  // one with no talking portrait drawn (the wheelwright): the face of the figure they wear on the floor, where one stands there -- the inn's way (js/counter.js C.openGeo)
  ST.faced = function (B, who) {
    if (!who || !who.sheet || (D.SHEETS && D.SHEETS[who.sheet])) return who;
    var id = who.sheet.replace(/^pt_/, ''), u = (B.units || []).filter(function (q) { return q.npc === id; })[0];
    return u ? { name: who.name, side: who.side, unit: u } : who;
  };
  // a scene on the open screen, the floor dimmed behind the words; `next` chains the catch into the ledger
  ST.play = function* (B, id, carry) {
    var C = D.counter, T = ST.TALKS[id], S = null;
    var sc = new C.Counter(B, { id: 'stair_' + id, name: ST.WHO[T.who].name, place: T.place || 'Silverton', what: T.what || '', room: true, open: true, bg: C.floorShot ? C.floorShot(B) : null,
      script: function (s) { return (function* () { S = yield* ST.talk(s, B, id, carry); })(); } });
    ST.sceneLast = sc; D.push(sc); while (!sc.done) yield 1;
    var nx = S && T.next && T.next(S); if (nx && ST.onNext) ST.onNext(B, nx, S.turned); // (a card's door: who stands there changes)
    if (nx) yield* ST.play(B, nx, { turned: S.turned, wrote: S.wrote });
  };
  // which scene a talk opens, the draft on. Marta for anyone; Mama only with Vivian (without her: her own counter, as ever); Pete; Hob in town or at the camp; the four on
  // the Rows by their own ids; any of the crew: the wheel on nights 1 and 2 (a row's stairNight), the catch at the dead otherwise
  ST.sceneFor = function (B, npc) {
    if (!ST.on(B) || typeof npc !== 'string') return null;
    var fl = B.roam.flags, as = fl['stairAs'], night = fl['stairNight'];
    if (D.solskaft && D.solskaft.isCrew && D.solskaft.isCrew(npc)) return night === 1 || night === 2 ? 'wheel' : 'catch';
    if (npc === 'gull' && typeof as === 'string' && ST.TALKS[as]) return as; // (a stand-in for the simulator alone: Kess keeps her house and the booth has no figure, so no row can
    // stand the party beside either -- a row sets stairAs and E on Gull plays that scene, its own name and face over Gull's corner)
    if (npc === 'lucia') return ST.four(B).some(function (e) { return e.key === 'vivian'; }) ? 'mama' : null;
    return { marta: 'marta', warrenspete: 'pete', oldhob: 'hob', hobCamp: 'hob', gull: 'gull', brennan: 'brennan', kess: 'kess', brennock: 'brennock' }[npc] || null;
  };
  // THE ONE HOOK: a talk on the grid (js/town.js T.fire), and only with the draft's flag set. Without it this file changes nothing that plays
  var T0 = D.town;
  if (T0 && T0.fire) { var fire0 = T0.fire; T0.fire = function* (B, trig) { var id = trig && trig.town === 'talk' ? ST.sceneFor(B, trig.npc) : null; if (id) { yield* ST.play(B, id); return; } yield* fire0.apply(this, arguments); }; }
  // (and the counter's own talk, which a keeper beside a door or in a room is sent to by other ways than T.fire's talk: Brennan at his forge, Kess at her door)
  var C0 = D.counter;
  if (C0 && C0.talk) { var talk0 = C0.talk; C0.talk = function* (B, id) { var sid = ST.sceneFor(B, id); if (sid) { yield* ST.play(B, sid); return; } yield* talk0.apply(this, arguments); }; }
  var SK = D.solskaft;
  if (SK && SK.crewScene) { var crew0 = SK.crewScene; SK.crewScene = function* (B) { if (ST.on(B)) { yield* ST.play(B, ST.sceneFor(B, 'hask')); return; } yield* crew0.apply(this, arguments); }; }
})();
