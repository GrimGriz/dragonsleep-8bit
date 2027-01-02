/* DEEP16 -- THE DRAINED STAIR IN PLAY (2026-12-23, the stair seat on the road to Deepholm's door; cloud-notes/road-to-deepholm/QUEUE.md item 29, cloud-notes/drained-stair-review-2026-12-23.md).
   The drafted scenes (js/stair.js, his words at its head) as a mission a new game walks, from Marta to Pyro. `stairDraft` is still the cards' alone (js/stairshow.js): nothing here sets it or runs under it.
     THE WORD     from ST.FIRST_DAY on: Marta, Mama (to Vivian alone), Warrens Pete in the Hex, or Kess. Nothing is lost by hearing it late, and nothing runs till Hob counts.
                  NOT WHILE THEY ARE GOING DOWN FOR THE FIVE. Griz, 12-23, of an earlier first day: "Day five seems early, like would catch them fighting the elemental when they went to recover
                  the five... Based on my memory of old playtests." So with that job taken and the five not up, nobody says the word (ST.fiveOn), and no crew, wheel or circle is at that water.
     THE COUNT    Old Hob at the mouth camp says it, and the nights run from there (stairT; ST.nights). Griz: "hob starts clock lean". One night of the pump had gone before he spoke.
     NIGHTS 1, 2  after dark the crew are at the wheel on the Flooded Stair's landing. Stopped there: Ingrith on the stair, and through the door with her. By day the wheel stands still.
     NIGHT 3      the stair is dry by day, its door whole; after dark the seal is cut and the crew are at Geirmund's wedge: the catch, the built fight, the sack, Ingrith with the ledger.
     TOO LATE     the night gone by, or the crew paid off with the sack. Griz: "Too Late ingrith tasks the party with recovering the items on a clock to prevent Pyro having to solve the issue".
                  Three things sold in Silverton (Vera, Brennan, Kess), three dawns, back on the dead by the party's hand. Not in time: Pyro has been up himself. The door opens either way.
     THE END      Pyro at the vault doors, as built. The house behind the crew, if the vizard was found, can be brought to Ingrith wherever she next stands.
   WHO WAS THERE FIRST. The vault doors stand open (RULED 12-10: "solskaft's open doors are for testing, they'll have to get in through the stair mission before 'release release'"): ST.GATE,
     built and off. On, it never shuts on a party that has been inside. A party that walked in early can still take the mission, and is not sent to a king it has met. A game from before this
     that has met, beaten or paid the crew keeps them as they stand, and this mission never opens in it (ST.legacy).
   Every line here is the seat's draft but the ones marked KEPT (invented.json stairplay-*-1223). */
'use strict';
(function () {
  var D = window.D16, DS = window.DS, ST = D.stair, M = D.mines, R = D.roam, T = D.town, C = D.counter, SK = D.solskaft, H = D.house, H16 = D.hours, W = D.world, HW = D.highway;
  if (!ST || !M || !R || !T || !C || !SK || !H || !H16 || !W) return;
  ST.FIRST_DAY = 10;   // THE FIRST DAY THE WORD CAN BE HEARD: the one number to move (Griz, 12-23: "I'm holding the timing loose as I'm planning on moving start backward a week")
  ST.GIVEN_UP = 7;     // (and if Pete's five are still down there with the job taken, the word waits for them so many days more: ST.fiveOn)
  ST.GATE = false;     // THE VAULT DOORS SHUT till the mission opens them: for release, on his word
  ST.DAWNS = 3;        // (too late: the dawns the party has)
  ST.CUT_SILVER = 200; // (KEPT: the built scene's)
  ST.VERA = 40;
  var L = ST.L = {
    look: 'The stair to the Warrens ends here, on the inside of a dwarven door. The runes on it are whole. There is water on the other side.',
    lookDry: 'The stair to the Warrens ends here, on the inside of a dwarven door. The runes on it are whole. It is very quiet on the other side.',
    bars: 'The garrison\'s iron is across the cut door. Nobody goes down to the Warrens this way now.',
    back: 'The door at the foot of the Flooded Stair, whole. Behind it the water has come back.',
    whole: 'At the bottom, a dwarven door. The runes on it are whole. There are chalk lines on it, ruled, where somebody means to cut.',
    wheelDay: 'A wheel stands on the landing, pinned to the rock, with a bellows beside it and pipe running up the passage. It is still. There is nobody here, and a line of wet on the wall a good way above the water. They come after dark.',
    dry: 'The wheel has stopped for good. The water is gone from the stair.',
    gone: 'The wheel runs down. They shoulder what they came with and go up the daytime way before the shift wakes.',
    cut: ['Two hundred silver.', 'The wheel goes on turning behind you.'],
    fight: 'THE NIGHT CREW, on the landing: Hask with his pry-bar, two of his crew, and the wheelwright by the wheel.',
    mask: 'On the stone where the fifth man stood lies a vizard, face up.',
    down: ['{y}SÓLSKAFT{/}, by the stair from the Warrens. The door shuts behind you, and you hear the water come back against it.'],
    five: 'Pete\'s five are on the bottom steps, where the water set them down. Ingrith waits while you bring them up, and does not look at the slate.', // (the stair that floods again: nobody leaves them)
    sack: 'The three of them in one sack again: a mail shirt, a war-hammer, a ring. Down to Geirmund\'s wedge with it.',
    gate: 'The vault doors of Sólskaft are shut. Nobody answers. They have not opened to anyone from the town in seventy years.',
    kingWritten: '"Ingrith has written you down. She doesn\'t do that."',
    kingSolved: '"You\'re the ones I went up for. Three doors, and they were yours to knock on."'
  };
  var by = function (k) { return ST.WHO[k]; };
  Object.assign(ST.WHO, { vera: { name: 'Vera', sheet: 'pt_vera', side: 'right' }, street: { name: 'A woman of the street', sheet: 'pt_genwoman', side: 'right' }, watch: { name: 'A trooper of the gate watch', sheet: 'pt_dwarf', side: 'right' } });

  // ---------------------------------------------------------------- the clock
  ST.now = function () { var S = H.playing && W.state && W.state(); return S && S.t != null ? S.t : null; };
  ST.nightOf = function (t) { return Math.floor((t - 5) / 24); }; // (a night belongs to the day before it: five in the morning to five in the morning)
  ST.dark = function (t) { var h = ((t % 24) + 24) % 24; return h >= 20 || h < 5; };
  ST.nights = function (f) { var t = ST.now(); return f && f.stairT != null && t != null ? ST.nightOf(t) - ST.nightOf(f.stairT) + 1 : 0; };
  // where the crew's work stands: null (Hob has not counted), 'pump' (nights 1 and 2 and their days), 'dry' (the third day), 'dead' (the third night), 'late'
  ST.phase = function (f) { var n = ST.nights(f); return !n ? null : n <= 2 ? 'pump' : n > 3 ? 'late' : ST.dark(ST.now()) ? 'dead' : 'dry'; };
  ST.legacy = function (f) { return !f.stairClock && !!(f.crewMet || f.crewDealt || f.crewCut); }; // (a game from before the mission, the crew already met at the wedge)
  ST.inPlay = function (B) { var f = B && B.roam && B.roam.flags; return !!(f && R.house && R.house() && H.playing && !f[ST.FLAG] && !ST.legacy(f)); };
  ST.shut = function (f) { return !!(f.stairDone || SK.shutBy(f)); }; // (over: settled, or Sólskaft closed to them for good)
  ST.open = function (f) { return !!f.stairClock && !ST.shut(f); };
  ST.crewOut = function (f) { return ST.open(f) && !f.crewDealt && !f.crewCut; };
  ST.atWheel = function (f) { return ST.crewOut(f) && ST.phase(f) === 'pump' && ST.dark(ST.now()); };
  ST.atDead = function (f) { return ST.crewOut(f) && ST.phase(f) === 'dead'; };
  ST.wheelStands = function (f) { return !!f.stairClock && !(f.stairStopped && f.stairDone) && !f.keeperWater; }; // (till they are through the door with her)
  ST.leftSaid = function (f) { return Math.max(0, 3 - ST.nights(f)); };
  ST.solved = function (f) { var t = ST.now(); return !!(f.stairTask && f.stairDue != null && t != null && t > f.stairDue && !f.sackReturned && !f.stairDone); };
  ST.dawnsLeft = function (f) { return Math.max(0, Math.ceil((f.stairDue - ST.now()) / 24)); };
  // what the hours have done while nobody looked: the stair dry, its seal cut, the night gone by; the Skylights' day given back to the dawns
  ST.sync = function (f) {
    if (!f || !f.stairClock) return; var t = ST.now(); if (t == null) return; if (f.stairT == null) f.stairT = t;
    if (f.stairTask && !f.stairDone && !f.stairSky && (f.skylightsWon || f.skylightsAway)) { f.stairSky = 1; f.stairDue += 24; } // (the dawn count waits for that fight: the briefing seat, 12-23)
    if (ST.shut(f) || f.stairStopped) return; var p = ST.phase(f);
    if (p !== 'pump' && !f.stairHook) { f.stairHook = 1; f.stairSeal = 1; }
    if ((p === 'dead' || p === 'late') && f.stairSeal) { delete f.stairSeal; delete f.drySeen; }
    if (p === 'late' && !f.crewDealt) f.stairLate = 1;
  };
  // (inside before the mission let them in: the street, the cart level or the garrison walked, by the vault doors)
  ST.beenIn = function (f) { return !!(f.stairIn || f.pyroSends1 || f.gateBarUp || f.lamp1); };

  // ---------------------------------------------------------------- the words that turn on what this party has done (js/stair.js reads these)
  var door0 = ST.doorFor;
  ST.doorFor = function (S, where) {
    if (!S.f.stairIn) return door0.apply(this, arguments); var c = ST.count(S);
    return `"Our front door has stood open, and you have walked in at it, and nobody has written that you may. I write it now: ${c === 'one' ? 'you' : 'the ' + c + ' of you'}, and nobody else. Not the town. Not the council. You."`;
  };
  var KING = `Go and see the king. He stands at the vault door; he always does."`;
  var retell = function (S) { // (a scene's own lines, once more over: a king already met, an Ingrith already met, a shield already taken)
    var f = S.f; if (!ST.live) return;
    S.out = S.out.filter(function (o) { return !(f.shieldTaken && /door-warden Audun|releases it to you/.test(o.line || '')); });
    S.out.forEach(function (o) {
      if (!o.line) return;
      if (f.pyroSends1 && o.line.indexOf(KING) >= 0) o.line = o.line.replace(KING, `The king knows you already. Now he'll know what for."`);
      if ((f.ingrithMorning || f.skIngrithMet) && /^"I am Ingrith Scalebeam\./.test(o.line)) o.line = `"You know my name. I keep the count of everything that goes up or down the highway. Tonight I count something else."`;
    });
  };
  ['ingrith', 'ingrithStair'].forEach(function (id) {
    var X = ST.TALKS[id], t2 = X.turn[2], c0 = X.close; X.turn[2] = function (S) { t2(S); retell(S); }; X.close = function (S) { c0(S); retell(S); };
  });
  (function () { // (paid once, whichever night: the wheel's silver and the dead's are one purse)
    ['wheel', 'catch'].forEach(function (id) { ST.TALKS[id].ask.forEach(function (o) { if (o.id === 'cut') { var ok0 = o.ok; o.ok = function (S, e) { return !(ST.live && S.f.stairCut) && (!ok0 || ok0(S, e)); }; } }); });
  })();

  // ================================================================ THE SCENES THE DRAFT DID NOT HAVE
  var one = function (id, k, q, run, x) { return Object.assign({ id: id, who: [k], say: function () { return q; }, run: run }, x || {}); };
  var got = function (S, flag) { S.f[flag] = 1; S.end = 'got'; };
  var writes = function (S) { S.f.stairOwned = 1; S.narr(`The pen stops, and then goes on.`); S.by(`"The ledger has a line for couriers. It is a short one."`); S.by(`"It will also write that the courier came down here and said so, and that is a longer line."`); }; // (js/stair.js's own)
  Object.assign(ST.TALKS, {
    // ---------------------------------------------------------------- TOO LATE: the night gone by with nobody there, or the crew paid to go
    ingrithLate: { who: 'ingrith', what: 'at Geirmund\'s wedge', turns: 2, leave: 'SAY NOTHING', place: 'Sólskaft',
      open: function (S) {
        S.narr(`A lamp comes along the tier from the far end, where a stair goes up.`); // KEPT (deep.ingrithLamp)
        S.narr(`A dwarf in a grey cleric's coat, a ledger under her arm. She looks at Geirmund's wedge before she looks at you: the slabs off, the bones moved.`);
        if (S.f.crewCut) {
          S.by(`"The ledger felt the water go, three nights of it. It felt the seal go tonight, at the second hour."`);
          S.by(`"It will write that four hands broke the seal, and that surface folk came after them, and were paid to go."`); // KEPT (deep.ingrithWithheld)
          S.by(`"The ledger has four names in it tonight, and yours are among them."`); // KEPT
        } else {
          S.by(`"The ledger felt the water go, three nights of it. It felt the seal go on the third, at the second hour."`);
          S.by(`"I waited on our stair to see who would come after them. I have written that nobody did."`);
        }
      },
      reads: {},
      turn: { 2: function (S) {
        S.by(S.f.ingrithMorning || S.f.skIngrithMet ? `"You know my name. This is the other book I keep."` : `"I am Ingrith Scalebeam. I keep Rekknar's ledger in Solskaft."`);
        S.by(`"Three things went up that stair in a sack. Thora's mail. Ari's hammer. The ring off Svala's hand. They are in your town, and somebody has bought them."`);
        S.by(`"On the third dawn I read the count of the dead to the king. If it is short, he will go up and see to it himself. He did that once. Your town calls that winter the Burning."`);
        S.by(`"Bring me the three before that dawn, and what I read him is that the count is whole."`);
      } },
      ask: [
        one('who', 'lymen', `Four from the Shaft Rows. Hask leads them.`, function (S) { S.by(`"Then it writes a name. A name is not a hammer."`); }, { t: 1, ok: function (S) { return !!S.f.stairWho; } }),
        one('sorry', 'lymen', `We should have been here.`, function (S) { S.by(`"Yes."`); }, { t: 1, ok: function (S) { return !S.f.stairWho; } }),
        one('silver', 'barley', `And if we gave you the silver?`, function (S) { S.by(`"The ledger does not take it. It would have to write what it was for."`); }, { t: 1, ok: function (S) { return !!S.f.crewCut; } }),
        one('you', 'barley', `You were on that stair the whole time. You could have stopped them.`, function (S) { S.by(`"With a garrison, up a stair, into a town. That was done once. I have read what the winter cost, on both sides of the door."`); }, { t: 1, ok: function (S) { return !S.f.crewCut; } }), // (js/stair.js's own)
        one('door', 'aurdin', `They cut a warranted seal. What does that do?`, function (S) { S.by(`"To the door, nothing. It is a door. To the oath, everything. It is only a door now."`); }, { t: 1 }),
        one('mine', 'vivian', `Write mine under theirs. I carried the map that showed them the stair.`, writes, { t: 1, ok: function (S) { return !!S.f.stairKnows; } }),
        one('maps', 'vivian', `They had a map. Somebody up there sells the way down.`, function (S) { S.by(`"Then somebody up there has a line coming. I will leave it empty until you fill it."`); }, { t: 1, ok: function (S) { return !S.f.stairKnows; } }),
        one('where', 'lymen', `Where would they sell a dead woman's mail?`, function (S) { S.by(`"You are asking me about your own town."`); }, { t: 2 }),
        one('late', 'barley', `What does he do, if we're late?`, function (S) { S.by(`"He knocks on doors. He is very polite. Nobody who has seen it wants to see it twice."`); }, { t: 2 }),
        one('spare', 'aurdin', `And the town knows nothing about any of it.`, function (S) { S.by(`"The town never does. That is how it comes to be a winter."`); }, { t: 2 }),
        one('buys', 'vivian', `I know who buys, up there.`, function (S) { S.by(`"Then you will be quick."`); }, { t: 2 })
      ],
      close: function (S) { S.by(`"By your own hands, on the bodies they came off. The pried niches, at the near end of the top tier. I will leave the stair as it is till then."`); S.narr(`She sits down at the wedge with the lamp beside her, and opens the ledger, and does not write.`); } },

    // ---------------------------------------------------------------- the three who bought them. Nobody here can refuse for good
    thingVera: { who: 'vera', what: 'on the Shaft Rows', turns: 2, leave: 'NOT NOW',
      open: function (S) { S.by(`"Grave-goods, from past the seals. I knew it when he put it down. I've one box of those already, and the man who sold it me hasn't been seen since."`); S.by(`"It's a mail shirt. I've not touched it but the once."`); }, // (re-cut from deep.veraSack)
      reads: {},
      ask: [
        one('gave', 'barley', `What did you give for it?`, function (S) { S.by(`"Forty. It's worth two hundred, and I'd give forty more to have it gone."`); }),
        { id: 'name', who: ['lymen'], say: function () { return `It came off a woman called Thora. She's going back in it.`; }, skill: function () { return 'Persuasion'; }, run: function (S, e) {
          if (S.made(e, 'Persuasion', 12)) { S.by(`"Thora." She says it like a name she'll have to keep now. "Take it. Don't tell me where she lies."`); got(S, 'thingMail'); }
          else S.by(`"Then she can have it for what I gave. Forty."`); } },
        one('box', 'vivian', `You've one box you can't sell already, Vera.`, function (S) { S.by(`"I have, candle-girl. And I don't want its sister in the house. Go on. Take it."`); got(S, 'thingMail'); }),
        one('rest', 'aurdin', `Did he say where the rest of it went?`, function (S) { S.f.thingTold = 1; S.by(`"Iron goes to a forge. The little thing he'd already spent, on beds."`); }),
        { id: 'pay', all: true, last: true, ok: function (S) { return C.state(S.B).silver() >= ST.VERA; }, say: function () { return `(Pay her the ${ST.VERA} silver.)`; }, run: function (S) { C.state(S.B).silver(-ST.VERA); D.sfx('coin'); S.by(`"That's square. I'll sleep tonight."`); got(S, 'thingMail'); } },
        { id: 'owe', all: true, last: true, ok: function (S) { return C.state(S.B).silver() < ST.VERA; }, say: function () { return `We haven't got forty.`; }, run: function (S) { S.by(`"Then you owe it me, and I'm writing it on the lid of the other box. Take it away."`); got(S, 'thingMail'); } }
      ],
      close: function (S) { S.narr(S.end === 'got' ? `The mail is wrapped in sacking, and tied more times than it needs.` : `Vera moves the bundle a little further from her stool with her foot.`); } },
    thingBrennan: { who: 'brennan', what: 'at his forge', turns: 2, leave: 'NOT NOW',
      open: function (S) { S.narr(`The forge is cold. There is something on the bench under a cloth.`); S.by(`"Big man brought it in to be made into something else. I had it in the tongs before I saw whose work it was."`); S.by(`"I put it down again. I haven't lit the fire since."`); },
      reads: {},
      ask: [
        one('father', 'barley', `Your father.`, function (S) { S.by(`"My father." He folds the cloth round it, both ends in, and holds it out to you.`); got(S, 'thingHammer'); }),
        one('ari', 'lymen', `It belonged to a man called Ari. We're taking it back to him.`, function (S) { S.by(`"Then tell him it never went in the fire."`); got(S, 'thingHammer'); }),
        one('gave', 'aurdin', `What did you give him for it?`, function (S) { S.by(`"Nothing. He said he'd be back for the iron. I've been standing here hoping he wouldn't be."`); }),
        one('back', 'vivian', `He'll come back for it.`, function (S) { S.by(`"Let him. I've heavier ones."`); }),
        { id: 'take', all: true, last: true, say: function () { return `We'll take it down to them.`; }, run: function (S) { S.by(`"Good. Go now, before I have to look at it again."`); got(S, 'thingHammer'); } }
      ],
      close: function (S) { S.narr(S.end === 'got' ? `Behind you he gets down on his knees and starts to lay the fire.` : `Brennan pulls the cloth straight.`); } },
    thingKess: { who: 'kess', what: 'at her door', turns: 2, leave: 'NOT NOW',
      open: function (S) { S.by(`"A month for four, he paid me, and he paid it with a ring. I said I rent beds, I don't keep a shop. He'd gone."`); S.narr(`She has it on a string round her neck, inside her coat, and the coat buttoned over it.`); },
      reads: {},
      ask: [
        one('svala', 'lymen', `Her name was Svala. She was the last of her line.`, function (S) { S.narr(`Kess takes the string off over her head.`); S.by(`"I've nobody after me either. Here."`); got(S, 'thingRing'); }),
        one('owed', 'barley', `What's a month for four come to?`, function (S) { S.by(`"Ten dozen pennies. I'll not ask you for it. I'd have to say what for."`); }),
        one('winter', 'aurdin', `You were alive the winter of the Burning.`, function (S) { S.by(`"I was cold the winter of the Burning. I was small, and there were more of us when it started."`); }),
        one('which', 'vivian', `Which of them gave it you?`, function (S) { S.by(`"Hask. He'd not have it on him another night."`); }),
        { id: 'take', all: true, last: true, say: function () { return `Give it here, Kess. It goes back.`; }, run: function (S) { S.by(`"It does. Take the string and all."`); got(S, 'thingRing'); } }
      ],
      close: function (S) { S.narr(S.end === 'got' ? `Kess unbuttons her coat, and stands in her door as if it were warm out.` : `Kess does the top button up again.`); } },

    // ---------------------------------------------------------------- the three put back, in time
    ingrithBack: { who: 'ingrith', what: 'at Geirmund\'s wedge', turns: 1, leave: 'SAY NOTHING', place: 'Sólskaft',
      open: function (S) {
        var c = ST.count(S);
        S.narr(`Ingrith is standing behind you with the ledger open. She has let you do it by yourselves.`);
        S.by(`"Thora. Ari. Svala. The count is whole, and that is what I will read him."`);
        if (S.f.crewCut) S.by(`"Your names are still in it, for the silver. A line is not struck out. Another one can be written under it."`);
        S.by(`"It saw a crew go up with three things, and it saw ${c} surface hand${c === 'one' ? '' : 's'} bring three things down. That is a line it has not had to write in seventy years."`); // (its end KEPT)
        S.by(S.f.stairIn ? ST.doorFor(S) : `"Our front door opens for you: ${c === 'one' ? 'you' : 'the ' + c + ' of you'}, and nobody else. Not the town. Not the council. You."`);
        if (!S.f.shieldTaken) {
          S.by(`"One more line ${ST.dark(ST.now()) ? 'tonight' : 'today'}. The door-warden Audun's line ended at the Third Lamp, and his shield is still on his bones, at the foot of the second wedge."`); // KEPT (deep.ingrithWarrant), but for the hour
          S.by(`"The ledger releases it to you. Take it off him yourself. Nobody hands the dead's gear across; that is the law."`);
        }
      },
      reads: {},
      ask: [
        one('him', 'lymen', `Then he stays home.`, function (S) { S.by(`"He stays home. He will be a little sorry. He does not get out."`); }),
        one('hands', 'barley', `And the four who took them?`, function (S) { S.by(`"Four hands. The ledger is patient."`); }),
        one('oath', 'aurdin', `What does it say now, of the door?`, function (S) { S.by(`"That it was a promise, and that it is an iron bar."`); }),
        one('mine', 'vivian', `Write mine under theirs. I carried the map that showed them the stair.`, writes, { ok: function (S) { return !!S.f.stairKnows && !S.f.stairOwned; } }),
        one('buyers', 'vivian', `The ones who bought them gave them back. Write that.`, function (S) { S.by(`"I have. I had to rule a column."`); }, { ok: function (S) { return !S.f.stairKnows || !!S.f.stairOwned; } })
      ],
      close: function (S) {
        S.narr(`Two of the garrison come down behind her and set iron across the cut door. The crews' road is shut with a lock now, instead of a promise.`); // (re-cut from deep.ingrithBars)
        S.by(`"Come up our stair when you've paid your respects. The door at the top knows your faces now. Go and see the king. He stands at the vault door; he always does."`); retell(S); // KEPT
      } },

    // ---------------------------------------------------------------- the third dawn gone by: the king has been up himself
    solved: { who: 'street', what: 'behind a shutter', turns: 0, leave: 'GO',
      open: function (S) {
        S.narr(`Every shutter on the street is closed, and it is not that kind of hour.`);
        S.by(`"The dwarf king was up here. Him. By himself, before it was light, with a mace on each hip. He went to three doors and he knocked."`);
        S.by(`"Nobody's hurt. Nobody's said one word since, either. He had something under his arm when he went home."`);
        S.by(`"He said your names. He said you'd know where he stands."`);
      },
      reads: {}, ask: [], close: function (S) { S.narr(`The shutter closes. All down the street you can hear people not talking.`); } },
    solvedHalls: { who: 'watch', what: 'on the stair', turns: 0, leave: 'GO', place: 'Sólskaft',
      open: function (S) {
        S.narr(`The garrison is standing in the hallways in full harness, with nothing to do.`);
        S.by(`"He went up by himself. The king. Three doors, and he knocked at every one, and he came home with a sack."`);
        S.by(`"It's all back where it was. He did that himself, too. He wouldn't be helped."`);
        S.by(`"He's at the vault doors. He says he'll see the ones he waited for."`);
      },
      reads: {}, ask: [], close: function (S) { S.narr(`Somewhere under you there is iron being set across a door.`); } },

    // ---------------------------------------------------------------- the house behind the crew, brought to her when the mask has told it (his "Investigation best case")
    ingrithHouse: { who: 'ingrith', what: 'with the ledger', turns: 0, leave: 'GO', place: 'Sólskaft',
      open: function (S) {
        S.f.stairFifth = 1;
        S.narr(`You put the vizard down on her page, face up, and tell her what the booth's hand said: twelve nights paid ahead, by the house with the knacker's ledger.`);
        S.narr(`She does not write that at once.`);
        S.by(`"Four hands and a purse. The ledger has no column for a purse."`); // (js/stair.js's own)
        S.by(`"It will rule one. It has ruled columns for less."`);
      },
      reads: {}, ask: [], close: function (S) { S.narr(`She keeps the mask.`); } }
  });

  // ================================================================ WHO HAS A SCENE TO PLAY, AND WHEN
  var THINGS = { vera: ['thingVera', 'thingMail'], brennan: ['thingBrennan', 'thingHammer'], kess: ['thingKess', 'thingRing'] }, ASKED = { gull: 1, brennan: 1, kess: 1, brennock: 1 };
  ST.withViv = function (B) { return ST.four(B).some(function (e) { return e.key === 'vivian'; }); };
  ST.fiveOn = function (f) { return !f.fiveRecovered && !!(f.heardWarrens || f.heardPete || f.heardFive || f.keeperAwake) && W.dayAt(ST.now()) < ST.FIRST_DAY + ST.GIVEN_UP; }; // (the job taken and the five not up; a week past the first day, given up)
  ST.mayStart = function (f) { return !f.stairClock && !SK.shutBy(f) && W.dayAt(ST.now()) >= ST.FIRST_DAY && !ST.fiveOn(f); };
  ST.wordDue = function (f) { return !f.stairWord && ST.mayStart(f); };
  ST.askedToday = function (f, id) { return f['stairAsk:' + id] === ST.nightOf(ST.now()); };
  ST.playFor = function (B, npc) {
    var f = B.roam.flags; ST.sync(f);
    if (/^(skingrith|ingrith|ingrithToll)$/.test(npc)) return f.stairHouse && f.stairMask && !f.stairFifth && f.stairDone ? 'ingrithHouse' : null;
    if (npc === 'stairbooth') return 'booth';
    if (ST.shut(f)) return null;
    if (npc === 'hobCamp' && ST.mayStart(f)) return 'hob';
    if (ST.wordDue(f)) { if (npc === 'marta') return 'marta'; if (npc === 'lucia') return ST.withViv(B) ? 'mama' : null; if (npc === 'warrenspete') return f.heardWarrens || f.heardPete ? 'pete' : null; if (npc === 'kess') return 'kess'; }
    if (!f.stairClock) return null;
    if (f.stairTask) { var th = THINGS[npc]; return th && !f[th[1]] && !ST.solved(f) ? th[0] : null; }
    if (!ST.crewOut(f) || ST.phase(f) === 'late') return null;
    return ASKED[npc] && !ST.askedToday(f, npc) && (npc !== 'brennock' || ST.withViv(B)) ? npc : null; // (one sitting a day with each; their own counter after it, as ever)
  };
  var for0 = ST.sceneFor;
  ST.sceneFor = function (B, npc) { return ST.on(B) || !ST.inPlay(B) || typeof npc !== 'string' ? for0.apply(this, arguments) : ST.playFor(B, npc); };

  // ================================================================ A SCENE PLAYED, AND WHAT COMES OF IT
  var talk0 = ST.talk, play0 = ST.play, next0 = ST.onNext;
  ST.talk = function* () { var S = yield* talk0.apply(this, arguments); ST.ran = S; return S; };
  ST.play = function* (B, id, carry) {
    if (!ST.inPlay(B)) { yield* play0.apply(this, arguments); return; }
    var was = ST.live; ST.live = true; ST.ran = null;
    try { yield* play0.apply(this, arguments); } finally { ST.live = was; }
    if (ST.ran && ST.ran.id === id) yield* ST.after(B, id, ST.ran); // (a scene that went on to another: the other's end is the one that counts, and was had inside)
  };
  // the scene goes on to Ingrith: the crew off the floor, the sack in the pack, her figure there
  ST.onNext = function (B, id, turned) {
    if (!ST.inPlay(B)) { if (next0) next0.apply(this, arguments); return; }
    var f = B.roam.flags;
    if (id === 'ingrithStair') { ST.clear(B); ST.stopped(B); ST.herAt(B, [[21, 23], [20, 22], [22, 23], [23, 22]]); }
    if (id === 'ingrith') { f.crewMet = 1; if (!f.crewDealt) { f.crewDealt = 1; ST.sackUp(B, 'deep.sackDropped'); } SK.crewGone(B); if (turned) ST.stand(B, 'wheelwright', [[28, SK.Y(2)]]); ST.herAt(B, [[28, SK.Y(6)], [28, SK.Y(5)], [30, SK.Y(6)]]); ST.herTwo(B); }
  };
  ST.stopped = function (B) { var f = B.roam.flags; f.stairStopped = 1; f.crewDealt = 1; };
  ST.sackUp = function (B, key) { if (SK.packHas(B, 'crewsack')) return; R.give(B, 'crewsack', 1, 'the night crew'); D.sfx('chest'); B.card(R.wrap([].concat(C.L(key), C.L('g.got', { item: DS.DATA.items.crewsack.name }))), 300); };
  ST.stand = function (B, id, sqs) {
    var t = B.roam.token, q = sqs.filter(function (s) { return !(s[0] === t.x && s[1] === t.y) && !B.units.some(function (u) { return u.x === s[0] && u.y === s[1]; }); })[0]; if (!q || !D.stairShow) return null;
    var u = D.stairShow.figure(B, id, q, [t.x - q[0], t.y - q[1]]); u.stairFig = 1; u.bystander = true; u.noArea = true; B.units.push(u); D.grid.setup(B.map, B.units); B.cache = null; return u;
  };
  ST.herAt = function (B, sqs) { return ST.stand(B, 'ingrith', sqs); };
  // the two of the garrison told behind her, up the tier from her: the troopers' own figure
  ST.herTwo = function (B) { var h = B.units.filter(function (u) { return u.stairFig && u.npc === 'ingrith'; })[0]; if (!h) return; [1, 2].forEach(function (n) { var sq = [[h.x, h.y - n], [h.x, h.y - n - 1], [h.x + 1, h.y - n], [h.x - 1, h.y - n]].filter(function (q) { return D.grid.canStand(h, q[0], q[1]); }), u = ST.stand(B, 'garrison' + n, sq); if (u) { u.name = 'A trooper of the garrison'; if (D.SHEETS.trooper_p1) u.sheet = 'trooper_p1'; } }); };
  ST.clear = function (B, id) { B.units = B.units.filter(function (u) { return !(u.stairFig && (!id || u.npc === id)); }); D.grid.setup(B.map, B.units); B.cache = null; };
  ST.trailBeat = function (s) { if (H.trail) H.trail('beat', 'the drained stair: ' + s); };
  // settled: the door, the shield's warrant, and what it pays
  ST.settle = function (B, how) {
    var f = B.roam.flags; if (f.stairDone) return; f.stairDone = 1; f.stairHow2 = how; f.frontDoor = 1; if (f.pin === 'onelaw' && !f.pyroSends1) f.pin = 'theking'; delete f.stairLate; delete f.stairSeal;
    if (how !== 'solved' && !f.shieldTaken) f.warrantShield = 1;
    ST.trailBeat(how);
  };
  ST.taskOn = function (B) { var f = B.roam.flags, t = ST.now(); f.stairTask = 1; delete f.stairLate; f.stairDue = (ST.nightOf(t) + ST.DAWNS) * 24 + 5; if (f.skylightsWon || f.skylightsAway) f.stairSky = 1; ST.trailBeat('three things, three dawns'); };
  ST.paidOff = function (B, first) { var f = B.roam.flags; C.state(B).silver(ST.CUT_SILVER); f.stairCut = 1; D.sfx('coin'); SK.renownDown(); B.card(R.wrap([L.cut[0]].concat(C.L('deep.renownDown'), first ? [L.cut[1]] : [])), 260); };
  ST.after = function* (B, id, S) {
    var f = B.roam.flags, th = Object.keys(THINGS).filter(function (k) { return THINGS[k][0] === id; })[0];
    if (id === 'hob') { f.stairT = ST.now(); f.hobMet = f.hobMet || 0; ST.trailBeat('Hob\'s count, day ' + W.dayAt(f.stairT)); return; }
    if (ASKED[id]) f['stairAsk:' + id] = ST.nightOf(ST.now());
    if (id === 'wheel') {
      if (S.end === 'left') { B.roam.stairLeft = 1; return; }
      if (S.end === 'cut') { ST.paidOff(B, true); B.roam.stairLeft = 1; return; }
      if (S.end === 'fight') yield* ST.wheelFight(B, S);
      return;
    }
    if (id === 'ingrithStair') { yield* ST.through(B); return; }
    if (id === 'catch') {
      f.crewMet = 1; if (S.asked.viv && S.end === 'dealt') f.crewOwed = 1;
      if (S.end === 'left') f.crewLeft = 1;
      if (S.end === 'cut') { ST.paidOff(B); f.crewCut = 1; SK.crewGone(B); yield 30; ST.herAt(B, [[28, SK.Y(5)], [30, SK.Y(5)], [28, SK.Y(6)]]); yield* ST.camHer(B); yield* ST.play(B, 'ingrithLate'); return; }
      if (S.end === 'fight') {
        ST.turned = !!S.turned; SK.crewGone(B, true); f.wheelwrightRan = 0; B.roam.lastOutcome = null;
        var CS = SK.CREW, F0 = D.fight && D.fight('crew'), ids = CS.IDS.filter(function (k) { return !(S.turned && k === 'wheelwright'); });
        yield* SK.floorFight(B, 'crew', { seats: ids.map(function (k) { return [ST.kindOf(k)].concat(CS.AT[k]); }), minGap: 2, flag: 'crewDealt', line: S.turned ? 'THE NIGHT CREW, at Geirmund\'s wedge: Hask with his pry-bar and two of his crew. The wheelwright stands out of it.' : 'THE NIGHT CREW, at Geirmund\'s wedge: Hask with his pry-bar, two of his crew, and the wheelwright by the lamp.', how: 'at Geirmund\'s wedge', music: F0 && F0.music });
      }
      return;
    }
    if (id === 'ingrith') { ST.settle(B, 'caught'); ST.clear(B); return; }
    if (id === 'ingrithLate') { ST.taskOn(B); ST.clear(B); ST.herAt(B, [[28, SK.Y(4)], [28, SK.Y(5)], [28, SK.Y(3)]]); return; } // (she said she would sit there, and is there till they are off the floor)
    if (id === 'ingrithBack') { ST.settle(B, f.crewCut ? 'paid, and put back' : 'late, and put back'); ST.clear(B); return; }
    if (id === 'solved' || id === 'solvedHalls') { SK.packTake(B, 'crewsack'); f.stairSolved = 1; f.sackReturned = 1; SK.renownDown(); B.card(R.wrap([].concat(C.L('deep.renownDown'))), 240); ST.settle(B, 'solved'); return; }
    if (th && f.thingMail && f.thingHammer && f.thingRing && !SK.packHas(B, 'crewsack')) { R.give(B, 'crewsack', 1, 'bought back'); D.sfx('chest'); B.card(R.wrap([L.sack]), 360); }
  };
  ST.kindOf = function (id) { return id === 'crewSkell' ? 'crewman' : SK.CREW.KIND[id]; }; // (Skell waits: no scene names him -- the review, 12-23. The built crew of data/fights.js keeps him)

  ST.onTold = function (B, id, o, S) {
    var n = o.narr || ''; if (!ST.live) return;
    if (id === 'wheel' && /Then there is nobody there/.test(n)) { B.roam.ringGap = 1; ST.clear(B, 'fifth'); } // (his boot through the filings: ST.pump draws the gap)
    if (id === 'wheel' && /They go up the daytime way/.test(n)) ST.clear(B);
    if (id === 'catch' && /They go up the stair/.test(n)) { var stays = S && S.turned; B.units = B.units.filter(function (u) { return !(typeof u.npc === 'string' && SK.isCrew(u.npc) && !(stays && u.npc === 'wheelwright')); }); D.grid.setup(B.map, B.units); B.cache = null; } // (the wheelwright who came over has a line to her yet)
  }; // (the floor is drawn live behind the words: he goes as he is said to)

  // ---------------------------------------------------------------- THE WHEEL ON THE LANDING (grid squares of the Wet)
  ST.WHEEL = { AT: { hask: [21, 22], wheelwright: [22, 23], crewA: [20, 22], crewSkell: [23, 21] }, FIFTH: [23, 22], IN: [20, 17, 23, 23], LAMP: [21, 23] }; // (12-27: three of the four stood clear of the pump, drawn now and as big as it is: it stands on the stair's first step before the landing's west half, its bellows at 23,23)
  ST.near = function (t) { var a = ST.WHEEL.IN; return t.x >= a[0] && t.x <= a[2] && t.y >= a[1] && t.y <= a[3]; };
  ST.lay = function (B) { // (the four stood there, their lamp lit, and the fifth while the Keeper is in the water)
    var f = B.roam.flags, WH = ST.WHEEL, R0 = B.roam; if (R0.stairLaid) return; R0.stairLaid = 1;
    Object.keys(WH.AT).forEach(function (id) { ST.stand(B, id === 'crewSkell' ? 'crewA' : id, [WH.AT[id]]); }); // (the second hand as the fight has him, a crewman: in Skell's hood he was the masked man's double)
    if (!f.keeperDone) { var u = ST.stand(B, 'crewA', [WH.FIFTH]); if (u) { u.npc = 'fifth'; u.name = 'A man in a vizard'; u.id = 'ss_fifth'; if (D.SHEETS.vizard_p1) u.sheet = 'vizard_p1'; u.facing = D.spr.facingFor(0, 1); } }
    ST.lampOn(true);
  };
  ST.lampOn = function (on) { var d = R.def; if (!d || !d.wet) return; d.ownLights = (d.ownLights || []).filter(function (l) { return l.id !== 'stairLamp'; }); if (on) d.ownLights.push({ id: 'stairLamp', kind: 'map', x: ST.WHEEL.LAMP[0], y: ST.WHEEL.LAMP[1], bright: 10, dim: 20, color: 'fire', flame: true, seep: true }); };
  ST.lift = function (B) { B.roam.stairLaid = 0; ST.clear(B); ST.lampOn(false); };
  ST.cam = function* (B, at) { var t = B.roam.token, q = at || [t.x, t.y]; if (B.camTo) yield* B.camTo({ gx: q[0], gy: q[1], gz: B.map.gz(q[0], q[1]) }, D.iso.zoom, 24); if (D.ui && D.ui.clampCam) D.ui.clampCam(); }; // (as js/solskaft.js SK.camOn: the view to them and back)
  ST.LOW = 2; // (squares: the view held that far over what is told of, so a narration's box is above it and not on it -- 12-23, seen in play)
  ST.camLow = function* (B, x, y) { var n = ST.LOW, m = B.map; if (B.camTo) yield* B.camTo({ gx: x - n, gy: y - n, gz: m.gz(Math.round(x), Math.round(y)) }, D.iso.zoom, 24); if (D.ui && D.ui.clampCam) D.ui.clampCam(); };
  ST.camHer = function* (B) { var t = B.roam.token, u = B.units.filter(function (w) { return w.stairFig && w.npc === 'ingrith'; })[0]; if (u) yield* ST.camLow(B, (t.x + u.x) / 2, (t.y + u.y) / 2); };
  ST.wheelScene = function* (B) {
    var R0 = B.roam, t = R0.token; R0.path = null; t.anim = 'idle'; t.animT = B.t; ST.lay(B);
    B.units.forEach(function (u) { if (u.stairFig) u.facing = D.spr.facingFor(t.x - u.x, t.y - u.y); });
    yield* ST.camLow(B, 21, 22); yield 20;
    yield* ST.play(B, 'wheel');
    if (D.top() === B && R.def && R.def.wet) { ST.clear(B, 'fifth'); yield* ST.cam(B, null); }
  };
  ST.wheelFight = function* (B, S) {
    var R0 = B.roam, f = R0.flags, Gu = D.gulch, WH = ST.WHEEL, F0 = D.fight && D.fight('crew'), spec = SK.CREW.IDS.map(function (id) { return [ST.kindOf(id)].concat(WH.AT[id]); });
    ST.clear(B); R0.stairLaid = 0; R0.lastOutcome = null; R0.stairFight = 1; // (while it is fought: the gather after a win stands the party on the landing, and the crew's scene played again from its first word -- 12-23, seen in play)
    yield* R.encounter(B, 'set', { list: spec.map(function (s) { return s[0]; }), at: spec[0].slice(1), line: L.fight, how: 'on the landing', music: F0 && F0.music,
      place: function (B2, placed) { if (Gu && Gu.placeOn) Gu.placeOn(B2, placed, spec, 1); }, onSpill: function (B2) { if (Gu && Gu.seatOn) Gu.seatOn(B2, spec, 1); } });
    R0.stairFight = 0;
    if (R0.lastOutcome !== 'won' || R0.mode === 'over' || D.top() !== B) { R0.stairLeft = 1; return; } // (away from it: they are at the wheel still, tonight or tomorrow)
    if (!f.keeperDone) { f.stairMask = 1; B.card(R.wrap([L.mask]), 260); yield 60; }
    ST.lampOn(false); ST.stopped(B); ST.herAt(B, [[21, 23], [20, 22], [22, 23], [23, 22], [22, 21]]); yield* ST.camHer(B); yield* ST.play(B, 'ingrithStair', {});
  };
  // through the door with her: the five not left, the water back behind them, and the mission's end is up in the street
  ST.through = function* (B) {
    var f = B.roam.flags; ST.settle(B, 'stopped');
    if (!f.fiveRecovered) { DS.R.fiveUp(f, function (id, n) { R.give(B, id, n, 'the stair'); }, B.roam.kills); D.sfx('chest'); B.card(R.wrap([L.five, C.L('g.got', { item: DS.DATA.items.fivetokens.name })].map(String)), 360); yield 60; }
    yield* M.go(B, SK.BELOW, [31, SK.Y(2)], [0, -1], L.down);
  };

  // ---------------------------------------------------------------- the crew at the wedge on the count's third night, and nobody there before it
  var here0 = SK.crewHere, scene0 = SK.crewScene, down0 = SK.ingrithDown, niche0 = SK.nicheSay, pried0 = SK.priedNiche;
  var inGame = function (f) { return !!(f && R.house && R.house() && H.playing && !f[ST.FLAG] && !(H.cur && H.cur.staged && !f.stairClock) && !ST.legacy(f)); }; // (a card's staged floor of before this keeps the crew it stages)
  SK.crewHere = function (f) { return inGame(f) ? ST.atDead(f) : here0.apply(this, arguments); };
  SK.crewScene = function* (B) {
    if (!ST.inPlay(B) || !B.roam.flags.stairClock) { yield* scene0.apply(this, arguments); return; }
    if (!SK.crewHere(B.roam.flags)) return; var t = B.roam.token;
    B.units.forEach(function (u) { if (typeof u.npc === 'string' && SK.isCrew(u.npc)) u.facing = D.spr.facingFor(t.x - u.x, t.y - u.y); });
    yield* SK.camOn(B, [SK.CREW.CAM[0], SK.CREW.CAM[1], ST.LOW]); yield* ST.play(B, 'catch'); if (D.top() === B && R.def && R.def.key === SK.BELOW) yield* SK.camOn(B, null);
  };
  SK.ingrithDown = function* (B, cut) { if (!ST.inPlay(B) || !B.roam.flags.stairClock || cut) { yield* down0.apply(this, arguments); return; } if (ST.turned) ST.stand(B, 'wheelwright', [[28, SK.Y(2)], [28, SK.Y(3)]]); ST.herAt(B, [[28, SK.Y(6)], [28, SK.Y(5)], [30, SK.Y(6)], [30, SK.Y(4)]]); ST.herTwo(B); yield* ST.camHer(B); yield* ST.play(B, 'ingrith', { turned: ST.turned }); ST.turned = false; if (D.top() === B) yield* SK.camOn(B, null); };
  // the wedge before it is robbed, and one that never was: a family in its row
  ST.unrobbed = function (f) { return inGame(f) && !f.crewMet && !f.crewCut && !f.stairLate && !f.stairTask && !f.sackReturned && !ST.atDead(f); };
  SK.nicheSay = function (n) { var B = D.battle, f = B && B.roam && B.roam.flags; if (n && n.kind === 'pried' && f && ST.unrobbed(f)) return [SK.stone8(n.key8, [n.wi, n.ti, n.kind]), SK.L(SK.BT8.dead)]; return niche0.apply(this, arguments); };
  SK.priedNiche = function* (B) { var f = B.roam.flags, was = f.sackReturned, out = yield* pried0.apply(this, arguments); if (!was && f.sackReturned && ST.inPlay(B) && f.stairTask) f.stairBack = 1; return out; };

  // ---------------------------------------------------------------- the stair as a way: the Wet's dry steps and the cut door, both ways
  var warp0 = M.warp;
  M.warp = function* (B, wp) { if (wp && wp.to === 'burial') { yield* M.go(B, SK.BELOW, [31, SK.Y(2)], [0, -1]); return; } yield* warp0.apply(this, arguments); };
  var trig0 = M.trigger;
  M.trigger = function* (B, trig) {
    var f = B.roam && B.roam.flags;
    if (trig && trig.script === 'sk:door' && trig.door === 'bWarrens' && f && inGame(f)) {
      if (f.stairHook && !f.stairSeal && !f.frontDoor && !f.keeperWater) { yield* M.go(B, 'wet', [9, 21], [1, 0]); return; }
      M.stepBack(B); D.sfx('popup'); B.card(R.wrap([f.stairStopped ? L.back : f.frontDoor ? L.bars : f.stairSeal ? L.lookDry : L.look]), 320); yield 20; return;
    }
    yield* trig0.apply(this, arguments);
  };
  var dry0 = R.SCENES.dryStair;
  R.SCENES.dryStair = function* (B) {
    var f = B.roam.flags; if (!f.stairSeal) { yield* dry0.apply(this, arguments); return; }
    f.drySeen = 1; B.card(R.wrap([].concat(DS.DATA.text ? C.L('deep.drySee') : R.say8('deep.drySee'))), 420); yield 60;
    if (!f.fiveRecovered) { DS.R.fiveUp(f, function (id, n) { R.give(B, id, n, 'the dry stair'); }, B.roam.kills); D.sfx('chest'); B.card(R.wrap([R.say8('deep.dryFive'), C.L('g.got', { item: DS.DATA.items.fivetokens.name })].map(String)), 320); yield 50; }
    B.card(R.wrap([R.say8(f.keeperDone ? 'deep.puddleStill' : 'deep.puddle'), L.whole]), 420); yield 60;
  };
  // (the crew first: nobody puts a hand on the mark or wades past four men and a wheel)
  ['markScene', 'stairScene'].forEach(function (k) { var s0 = R[k]; R[k] = function* (B) { if (B.roam.stairFight) return; if (ST.inPlay(B) && ST.atWheel(B.roam.flags)) { yield* ST.wheelScene(B); return; } yield* s0.apply(this, arguments); }; });
  var landed0 = R.landed;
  R.landed = function* (B) {
    var f = B.roam.flags; if (B.roam.stairFight) return null;
    if (R.def && R.def.wet && ST.inPlay(B)) {
      var nr = ST.near(B.roam.token); if (!nr) B.roam.stairLeft = 0; // (walked off from it: they ask again)
      if (nr && !B.roam.stairLeft && ST.atWheel(f)) { yield* ST.wheelScene(B); return 'trigger'; }
      if (nr && ST.wheelStands(f) && ST.phase(f) === 'pump' && !ST.atWheel(f) && !B.roam.wheelSeen) { B.roam.wheelSeen = 1; B.roam.path = null; D.sfx('popup'); B.card(R.wrap([L.wheelDay]), 420); yield 40; return 'trigger'; }
    }
    return yield* landed0.apply(this, arguments);
  };

  // ---------------------------------------------------------------- the floors' own beat: what the hours changed under the party's feet, and who comes to them
  ST.kind = function (B) {
    if (!ST.inPlay(B)) return null; var R0 = B.roam, f = R0.flags, def = R.def; if (!def || R0.mode !== 'walk' || R.walking(R0) || R.tracking(R0).length || D.top() !== B) return null;
    var key = def.key, halls = SK.isFloor(key), below = key === SK.BELOW; if (halls && !below && !f.frontDoor && !f.stairIn) f.stairIn = 1;
    if (!f.stairClock) return null; ST.sync(f);
    if (def.wet) { if (R.tileSig(def.src8, f) !== def.sig) return 'relay'; if (ST.atWheel(f) !== !!R0.stairLaid) return ST.atWheel(f) ? 'lay' : 'lift'; return null; }
    if (ST.solved(f)) return key === 'silverton' && !def.room ? 'solved' : halls ? 'solvedHalls' : null;
    if (below) {
      var crew = B.units.some(function (u) { return typeof u.npc === 'string' && SK.isCrew(u.npc) && !u.stairFig; });
      if (SK.crewHere(f) !== crew) return SK.crewHere(f) ? 'crewIn' : 'crewOff';
      if (f.stairLate && !f.stairTask && !f.stairDone) return 'ingrithLate';
      if (f.stairTask && f.sackReturned && !f.stairDone) return 'ingrithBack';
    }
    return null;
  };
  ST.beat = function* (B) {
    var k = ST.kind(B), f = B.roam.flags; if (!k) return;
    if (k === 'relay') { B.card(R.wrap([L.dry]), 260); yield 30; yield* R.reopen(B); return; }
    if (k === 'lay') { ST.lay(B); return; }
    if (k === 'lift') { ST.lift(B); if (ST.near(B.roam.token) && !f.stairStopped) { B.card(R.wrap([L.gone]), 260); yield 30; } return; }
    if (k === 'crewIn') { yield* SK.relay(B); return; }
    if (k === 'crewOff') { SK.crewGone(B); return; }
    if (k === 'ingrithLate' || k === 'ingrithBack') { var t = B.roam.token; ST.clear(B); ST.herAt(B, [[t.x, t.y + 1], [t.x, t.y - 1], [t.x + 1, t.y], [t.x - 1, t.y]].filter(function (q) { return D.grid.canStand(t, q[0], q[1], { ghost: true }); })); yield* ST.camHer(B); }
    yield* ST.play(B, k); if (/^ingrith/.test(k) && D.top() === B) yield* SK.camOn(B, null);
  };
  H16.BEATS.unshift({ due: function (B) { return !!ST.kind(B); }, play: ST.beat });

  // ---------------------------------------------------------------- the town: Hob gone over to the camp once he has sent for them; the mask-booth; the vault doors, when they are shut
  ST.BOOTH = [35, 46]; // (vice row: the first game's booth, on the grid's square north of where its card stands them)
  var floor0 = T.floor;
  T.floor = function (q, flags) {
    var def = floor0.apply(this, arguments), f = flags || {}; if (!def || !def.town || def.room || def.hexIn || def.cut || !inGame(f)) return def;
    if (f.stairWord || f.stairClock) { def.people = def.people.filter(function (p) { return p.id !== 'oldhob'; }); def.src8.triggers = def.src8.triggers.filter(function (t) { return !(t.town === 'talk' && t.npc === 'oldhob'); }); }
    if (f.stairClock && !f.keeperDone && !f.stairHouse && !SK.shutBy(f)) def.src8.triggers.push({ id: 'talk:stairbooth', on: 'use', rect: ST.BOOTH.concat([1, 1]), town: 'talk', npc: 'stairbooth' });
    return def;
  };
  if (R.USE_NAME) R.USE_NAME['talk:stairbooth'] = 'the mask-booth';
  var fire0 = T.fire;
  T.fire = function* (B, trig) {
    if (ST.GATE && trig && trig.id === 'vault:solskaft' && ST.inPlay(B)) { var f = B.roam.flags; if (!f.frontDoor && !ST.beenIn(f)) { D.sfx('popup'); B.card(R.wrap([L.gate]), 320); yield 20; return; } }
    yield* fire0.apply(this, arguments);
  };
  // the king's first word to the ones who came by the stair, over his own meeting (js/solskaft.js C.SCRIPTS.pyro)
  var pyro0 = C.SCRIPTS && C.SCRIPTS.pyro;
  if (pyro0) C.SCRIPTS.pyro = function* (sc, B) {
    var f = (sc.st && sc.st.flags) || {}, say = f.stairDone && !f.stairKing ? (f.stairSolved ? L.kingSolved : L.kingWritten) : null; if (!say) { yield* pyro0.apply(this, arguments); return; }
    var g = pyro0.apply(this, arguments), s = g.next(), n = 0, last = f.pyroSends1; f.stairKing = 1; // (after the line that shows him; before anything else, to a party he has sent already)
    if (last) yield sc.say([say], 'attentive');
    while (!s.done) { var v = yield s.value; if (!last && ++n === 1) yield sc.say([say], f.stairSolved ? 'stern' : 'attentive'); s = g.next(v); }
  };

  // ================================================================ THE JOURNAL: the whole way by it alone
  var CAMP = 'the Warrens\' mouth camp: off Silverton\'s east edge by the feed track, over the bridge.', DOWN = 'Through Skarn\'s gate at the mouth camp, up the drift, the daytime way down, past the wet to the landing with the mark.';
  ST.MISSION = { id: 'onelaw', show: 'flag:stairWord & !flag:asmundTaken|flag:stairClock & !flag:asmundTaken|flag:stairDone', done: 'flag:stairDone', // (what it pays: ST.PAY, below)
    name: function (st) { return st && st.flags.stairClock ? 'The Drained Stair' : 'Old Hob Is Asking'; },
    text: function (st) {
      var f = st.flags; if (!f.stairClock) return 'Old Hob at the Warrens has sent word round the town that he is looking for you. Hob does not ask for anybody.';
      if (f.stairTask) return 'The night crew cut the door and sold what they took off Geirmund\'s dead: Thora\'s mail, Ari\'s hammer, Svala\'s ring. Ingrith reads the count to her king on the third dawn. ' + ST.dawnsSaid(f);
      return 'Somebody is pumping the water off the Flooded Stair by night, and there is a dwarven door at the bottom of it. Gull, Brennan, Kess' + (st.party.some(function (h) { return (h.key || h.id) === 'vivian'; }) ? ' and Brennock' : '') + ' on the Shaft Rows and at the forge may know who, and how, and for whom. ' + ST.nightsSaid(f);
    },
    doneText: function (st) { var f = st.flags; return f.stairSolved ? 'The king fetched them himself. He has seen who kept him waiting.' : 'The ledger has a line for surface folk who kept a promise that was not theirs.'; },
    steps: function (st) {
      var f = st.flags, p = ST.phase(f), first = !f.skarnOk ? [{ map: 'warrens_a', npc: 'skarn', where: 'Skarn, the Warrener, at the mouth camp: the way down is behind his gate. Ask him for work past the pens. ' + ST.nightsSaid(f) }] : [];
      if (!f.stairClock) return [{ map: 'warrens_a', npc: 'hobCamp', where: 'Old Hob, by the kitchen at ' + CAMP }];
      if (f.stairTask) {
        var out = [], d = ' ' + ST.dawnsSaid(f);
        if (!f.thingMail) out.push({ key: 'things', sk: 'town', npc: 'vera', where: 'Vera, on the Shaft Rows, buys what nobody asks about. Then Brennan\'s forge, and Kess\'s door.' + d });
        if (!f.thingHammer) out.push({ sk: 'town', npc: 'brennan', door: 'brennan', where: 'Brennan, at his forge: iron goes to a forge.' + d });
        if (!f.thingRing) out.push({ sk: 'town', npc: 'kess', door: 'kess', where: 'Kess, at her door on the Shaft Rows, was paid for four beds.' + d });
        return out.concat([{ key: 'putback', map: 'burial', sk: 'wedge', where: 'Down the dry stair past the wet, through the cut door: the three things go back in Geirmund\'s pried niches, by your own hands.' + d }]);
      }
      if (p === 'pump') return first.concat([{ key: 'count', map: 'warrens_d', trig: 'mark', where: DOWN + ' The crew work after dark. ' + ST.nightsSaid(f) }]);
      return first.concat([{ key: p === 'late' ? 'late' : 'third', map: p === 'dry' ? 'warrens_d' : 'burial', trig: p === 'dry' ? 'dryStair' : null, sk: 'wedge', where: p === 'dry' ? 'The third night. The stair is dry. After dark they will be through the door at the bottom of it: ' + DOWN : p === 'dead' ? 'Tonight. Down the dry stair and through the cut door, to the dwarves\' dead: ' + DOWN : 'The third night is gone, and nobody stopped them. Go down and see what they did: ' + DOWN }]);
    } };
  ST.nightsSaid = function (f) { var n = ST.nights(f), dark = ST.dark(ST.now()); return n <= 1 ? (dark ? 'Tonight, and one night more.' : 'Two nights left: tonight and tomorrow. WAIT, in the menu, passes the hours.') : n === 2 ? (dark ? 'Tonight is the last of it.' : 'One night left: tonight.') : ''; };
  ST.dawnsSaid = function (f) { var d = ST.dawnsLeft(f); return d <= 0 ? 'The third dawn has come.' : d === 1 ? 'The next dawn is the third.' : (d === 2 ? 'Two' : d === 3 ? 'Three' : 'Four') + ' dawns left.'; };
  SK.packKeeps = function (st) { return C.count(st, 'crewsack') > 0 && !st.flags.sackReturned; };
  // and the king, where it leaves them (the first game's mission of that name, content/quests.json theking): the sack back first, if they have it
  ST.KING = { id: 'theking', name: 'The King at the Door', show: 'flag:stairDone', done: 'flag:pyroSends1|flag:sackKept|flag:asmundTaken',
    text: function (st) { return st.flags.stairSolved ? 'The king of Sólskaft went up for the dead\'s three things himself. He says he will see the ones he waited for.' : 'The ledger has written you in, and Sólskaft\'s front door opens for you. Go and see the king.'; },
    doneText: function (st) { return SK.shutBy(st.flags) ? 'Sólskaft is shut to you.' : 'He has seen you. He walks nobody down his road he has not looked in the eye.'; },
    steps: function (st) { return [].concat(SK.packKeeps(st) ? [{ key: 'sack', sk: 'wedge', where: 'The crew\'s sack goes back on the bodies it came off: the pried niches, at the near end of the top tier in the tombs.' }] : [], [{ sk: 'king', npc: 'pyro', where: 'The king, at the vault doors: up Rekknar\'s stair out of the tombs, or in off the Gate Plaza at the foot of the Edifice.' }]); } };
  ST.HOUSE = { id: 'stairhouse', name: 'The Face by the Water', show: 'flag:stairMask & flag:stairDone', done: 'flag:stairFifth',
    text: 'A vizard off vice row, left on the landing by the man who held the Keeper\'s water still. Somebody hired it by the night.', doneText: 'The ledger has ruled a column for a purse.',
    steps: [{ 'if': '!flag:stairHouse', sk: 'booth', where: 'The Vizardry mask-booth, on vice row in Silverton: show them their own mask.' }, { 'if': 'flag:expansionDone', key: 'house', where: 'Ingrith has gone down to Deepholm. Leave it on her page, by the wheel in Sólskaft\'s treasury.' }, { key: 'house', where: 'Tell Ingrith whose mask it was, the next time she is in front of you: at First Lamp, or by the wheel in Sólskaft\'s treasury.' }] };
  C.OWN_QUESTS = C.OWN_QUESTS.filter(function (q) { return ['onelaw', 'theking', 'stairhouse'].indexOf(q.id) < 0; }).concat([ST.MISSION, ST.KING, ST.HOUSE]); ['onelaw', 'theking', 'stairhouse'].forEach(function (id) { if (C.QUESTS.indexOf(id) < 0) C.QUESTS.push(id); });
  // WHAT THEY PAY each of the four (Griz, 12-23: "Everything that is completed gets a mission reward"): js/roadpay.js's one table. Sized so a party that comes to it new at 4 leaves it at 5, by
  // whichever end: too late pays the same, once its task is done or the king has done it for them
  ST.PAY = { onelaw: [3800, 'stairDone'], stairhouse: [500, 'stairFifth'] };
  if (HW && HW.PAY && HW.PAY.add) Object.keys(ST.PAY).forEach(function (id) { HW.PAY.add(id, ST.PAY[id][0], ST.PAY[id][1]); });
  // its marks: the booth and the vault doors on the street, the camp's Hob, the wedge and the king in the halls
  H16.SITE_OF.hobCamp = 'warrens';
  var pin0 = H16.pinSq;
  H16.pinSq = function (B, s) {
    var def = R.def; if (def && s && s.sk && def.key === 'silverton' && !def.room) { if (s.sk === 'booth') return ST.BOOTH.slice(); if (s.sk === 'king') return def.marks && def.marks.vault ? def.marks.vault.slice() : null; }
    if (def && def.key === 'silverton' && !def.room && s && s.map === 'burial' && M.FEED && !def.cut) return M.FEED.slice();
    var id8 = def && def.src8 && def.src8.id; // (under the camp: down to the Wet for the tombs, up to the camp for the town)
    if (/^warrens_[abc]$/.test(id8) && s && s.map === 'burial') return H16.wayTo(B, 'warrens_d');
    if (/^warrens_[bcd]$/.test(id8) && s && s.sk && s.sk !== 'wedge') return H16.wayTo(B, 'warrens_a');
    return pin0.apply(this, arguments);
  };
  var WY = HW && HW.GUIDE;
  if (WY && WY.WANT && WY.TOWN) {
    WY.WANT.onelaw = function (f) {
      var sack = !!(D.battle && D.battle.roam && SK.packKeeps(C.state(D.battle)));
      if (f.stairDone && !sack) return [SK.KEY, 17, SK.Y(1), 'talk', 'pyro'];
      if (f.stairTask && !sack) return R.def && R.def.key === SK.BELOW ? [SK.BELOW, 31, SK.Y(1)] : [SK.KEY, 18, SK.Y(0)]; // (up to the town, by the way they came in)
      return sack || f.stairLate || ST.atDead(f) ? [SK.BELOW, 29, SK.Y(4), 'use', 'niche'] : null;
    };
    WY.WANT.theking = WY.WANT.onelaw;
    WY.TOWN[SK.BELOW] = [[SK.KEY, [7, SK.Y(13)]]]; WY.TOWN[SK.KEY].push([SK.BELOW, [7, SK.Y(13)]]);
  }

  // ---------------------------------------------------------------- THE PUMP, drawn (art-wanted 155: stairpump_p1, tools/stairpump-sheet.py): the wheel on the stair's first step, its hose in the
  // water, eight frames of a turn while they work it and the pin through it by day; the bellows on the landing, going with it; pipe up the passage; and the ring of filings, poured on the
  // stone round the stair's mouth, so the half of it the landing holds, with the gap in it once he has scuffed one
  var PK = 'stairpump_p1'; ST.PUMP = { WHEEL: [21, 24.15], BELLOWS: [23.1, 23.2], ELBOW: [21.95, 22.55], PIPES: 12, RING: [21.5, 23.5], TICKS: 20 };
  ST.pump = function (B) {
    var f = B.roam.flags, turning = ST.atWheel(f), P = ST.PUMP, gz = B.map.gz(20, 23), at = function (q) { var c = D.iso.center(q[0], q[1], gz); return D.iso.toScreen(c.x, c.y); }, n = turning ? Math.floor(B.t / P.TICKS) : 0;
    var piece = function (nm, fr, q, depth, clip) { return { stairWheel: true, pump: nm + (fr ? ':' + fr : ''), depth: depth, gz: gz, layer: 1, draw: function (ctx) {
      var sh = D.SHEETS && D.SHEETS[PK], im = sh && D.images[sh.image]; if (!sh) return; if (!im || !im.naturalWidth) { if (D.spr && D.spr.load) D.spr.load(sh.image); return; }
      var b = sh.tiles[nm].split(' ')[fr || 0].split(',').map(Number), a = at(q), x = Math.round(a.x - b[4]), y = Math.round(a.y - b[5]);
      if (!clip) { ctx.drawImage(im, b[0], b[1], b[2], b[3], x, y, b[2], b[3]); return; }
      var e0 = at([q[0] - 3, clip]), e1 = at([q[0] + 3, clip]); ctx.save(); ctx.beginPath(); ctx.moveTo(e0.x, e0.y); ctx.lineTo(e1.x, e1.y); ctx.lineTo(e1.x, e1.y - 200); ctx.lineTo(e0.x, e0.y - 200); ctx.closePath(); ctx.clip(); ctx.drawImage(im, b[0], b[1], b[2], b[3], x, y, b[2], b[3]); ctx.restore();
    } }; };
    var out = [], E = P.ELBOW, k, q; for (k = P.PIPES; k > 0; k--) { q = [E[0], E[1] - k]; out.push(piece('pipe', 0, q, q[0] + q[1] - 1)); }
    out.push(piece('corner', 0, E, E[0] + E[1] - 1));
    if (turning && !f.keeperDone) out.push(piece(B.roam.ringGap ? 'ring_gap' : 'ring', 0, P.RING, 40.5, P.RING[1]));
    out.push(piece('bellows_' + [0, 1, 2, 1][n % 4], 0, P.BELLOWS, P.BELLOWS[0] + P.BELLOWS[1]), piece(turning ? 'turn' : 'pinned', turning ? n % 8 : 0, P.WHEEL, P.WHEEL[0] + P.WHEEL[1])); return out;
  };
  var props0 = D.walls && D.walls.props;
  if (props0) D.walls.props = function (B) { var out = props0.apply(this, arguments); if (B && B.roam && B.map && R.def && R.def.wet && B.roam.flags && (ST.wheelStands(B.roam.flags) && ST.inPlay(B))) out = out.concat(ST.pump(B)); return out; };

  // ================================================================ THE MISSION'S DOORS: deep16/?stairplay (&beat=<id>): a NEW GAME staged at a turn of it and then the player's, the real mission on its own flags
  var KNOW = { stairWord: 1, stairClock: 1, stairHint: 1, stairRing: 1 }, ALL = Object.assign({ stairWho: 1, stairWhoBy: 'gull', stairHow: 2, stairPaid: 1, stairPaidBy: 'brennock', stairKnows: 1, stairWhen: 1 }, KNOW), WET = [31, 22]; // (the first game's square: the passage's middle, 22,12 on the grid)
  ST.BEATS = [ // (day: the count's own day when `n`, the night of it they stand in)
    { id: 'word', near: 'marta', hour: 9, label: 'THE WORD: Marta, on the first morning it can be heard', note: 'Beside Marta\'s stall on day 10. E on her. The whole mission from here, by the journal.', flags: {} },
    { id: 'count', near: 'gull', n: 1, hour: 15, label: 'THE COUNT RUNNING: the first afternoon, two nights left', note: 'On the Shaft Rows, Hob\'s count had. Ask Gull, Brennan, Kess, Brennock, then WAIT for dark and go down.', flags: KNOW },
    { id: 'wheel', wet: WET, n: 1, hour: 21, label: 'THE WHEEL: the first night, a few steps from the landing', note: 'The Wet after dark, everything asked in town. Walk down the passage to the landing.', flags: ALL },
    { id: 'cold', wet: WET, n: 2, hour: 22, label: 'THE WHEEL, NOTHING ASKED: the second night', note: 'The same passage, the last night of it, with only Hob\'s word.', flags: KNOW },
    { id: 'dry', wet: WET, n: 3, hour: 14, label: 'THE THIRD DAY: the stair dry, its door still whole', note: 'By day. Down the passage and onto the dry steps. WAIT for dark and the door is cut.', flags: KNOW },
    { id: 'dead', below: [31, 9], n: 3, hour: 22, label: 'THE THIRD NIGHT: the crew at Geirmund\'s wedge', note: 'In the tombs\' east hallway, everything asked. Walk south toward the Warrens\' stair.', flags: ALL },
    { id: 'late', below: [31, 9], n: 5, hour: 11, label: 'TOO LATE: the wedge robbed and nobody there but Ingrith', note: 'Two days after the third night. She comes to them: three things, three dawns.', flags: KNOW },
    { id: 'things', near: 'vera', n: 5, hour: 13, task: 3, label: 'THREE THINGS, THREE DAWNS: Vera, Brennan, Kess', note: 'Beside Vera with Ingrith\'s asking had. Get the three back, then down to the wedge.', flags: Object.assign({ stairTask: 1 }, KNOW) },
    { id: 'solved', near: 'marta', n: 8, hour: 11, task: 0, label: 'THE THIRD DAWN GONE BY: the king has been up', note: 'On the street the morning after. Then the vault doors, and Pyro.', flags: Object.assign({ stairTask: 1 }, KNOW) },
    { id: 'king', key: SK.KEY, at: [18, 4], n: 2, hour: 9, label: 'PYRO, to the ones the ledger wrote down', note: 'Inside the vault doors, the stair saved. E on the king.', flags: Object.assign({}, ALL, { stairDone: 1, stairStopped: 1, frontDoor: 1, crewDealt: 1, warrantShield: 1, stairMask: 1, fiveRecovered: 1 }) },
    { id: 'house', key: SK.KEY, at: [9, 30], n: 6, hour: 12, label: 'THE HOUSE BEHIND THE CREW, brought to Ingrith', note: 'In the treasury, the booth\'s word had. E on Ingrith.', flags: Object.assign({}, ALL, { stairDone: 1, stairStopped: 1, frontDoor: 1, crewDealt: 1, warrantShield: 1, stairMask: 1, stairHouse: 1, pyroSends1: 1, captainHome: 1, pyroArrived: 1 }) }
  ];
  ST.stage = function (bt) {
    var rec = bt.near ? C.serviceStage({ near: bt.near }) : H.fresh(), at = bt.near ? rec.at : null, day = ST.FIRST_DAY + (bt.n ? bt.n - 1 : 0), S;
    Object.assign(rec.flags, { councilNotice: 1, councilSeen: 1, tallyMet: 1, hobMet: 1, skarnOk: 1, skarnGateOpen: 1, fiveRecovered: 1, fiveDone: 1, shifts: 1, reachedInn: 1, skylightsTold: 1, stairSky: 1 }, bt.flags); rec.renown = Math.max(3, rec.renown || 0);
    if (bt.n) { rec.flags.stairT = W.tAt(ST.FIRST_DAY, 12); rec.flags.pin = bt.flags.stairDone ? 'theking' : 'onelaw'; }
    if (bt.task != null) rec.flags.stairDue = bt.task ? (ST.nightOf(W.tAt(day, bt.hour)) + bt.task) * 24 + 5 : W.tAt(day, 5);
    rec.at = { town: null }; rec.world = null; H.begin(rec, 0, null); S = W.state && W.state(); if (S) S.t = W.tAt(day, bt.hour); ST.sync(H.cur.flags);
    if (at && at.town) { H.toTown(at.town, at.gate || 'west', at.sq, at.dir); return; }
    if (bt.wet || bt.below) H.add(H.cur.inv, 'torch', 2);
    var key = bt.wet ? 'wet' : bt.below ? SK.BELOW : bt.key, sq = bt.wet ? bt.wet : bt.below || bt.at, nb = R.make('?roam=' + key + '&hour=' + bt.hour, { save: H.living(H.cur), opts: bt.wet ? { at8: bt.wet.slice(), dir: 'left' } : { at8: [sq[0], SK.Y(sq[1])] }, house: true }), en = nb.enter;
    nb.enter = function () { en.apply(this, arguments); var L16 = D.light, tk = this.roam.token; if (this.dark && L16 && (bt.wet || bt.below) && !this.roam.members.some(function (u) { return u.torch; })) { tk.torch = { lit: true, kind: 'torch' }; L16.regrip(tk); } }; // (a torch in a hand, as the drafts' door does: js/stairshow.js)
    D.push(nb);
  };
  ST.show = function (q) { return new R.WetShow(q, { kind: 'stairplay', beats: ST.BEATS, play: ST.stage, title: '{y}THE DRAINED STAIR, IN PLAY{/} -- a new game set down at each turn of the mission (a show)' }); };
})();
