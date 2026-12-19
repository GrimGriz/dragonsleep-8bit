# The eyes list -- what is built and waits for his eye, before it is a card

**RULED 2026-12-04, Griz:** *"I think as policy stop having the building seat make an eye row, and instead pass what needs an eye row to a list - and have a seat build the cards from that right before a ship to live"* (CLAUDE.md's close).

- **A building seat** that made something he has not seen on a screen adds an entry here, **never a row in `js/eyes.js`**. A landing that touches only this file and other markdown is records-only (no full gate).
- **The card seat**, started by the desk on his ship word, runs **right before the ship to live** (he plays the cards on live, so a card is written for what is shipping). It reads every entry at once and writes the rows in `js/eyes.js` as CLAUDE.md's close says: the door (a show first, a gallery shelf for a look, `&lvl=3` on a show; a live door only for his hands), the `obj`, the `kind` and `asks` (Yes / No / Replay on her card), `cues` for moves, `steps` where there is somewhere to walk to, one `scene` where one scene answers several entries. Before writing, it greps `js/eyes.js` for unseen rows on the same thing and cuts any an entry makes moot. A question the gate's benches already answer is a bench, not a card. Then it cuts each entry it carded from this file, and its PATCHLOG line names them.
- **An entry** is a few lines, newest at the top:

```
### <date> -- <the seat> -- <what, a few words>
- built: what changed, one or two lines (the files)
- see it: where -- a door if you know one, or the floor and square, or "a fight with X"
- judge: what he should look at, in a few words (his own words where he gave them)
- commits: <hashes once landed, or the branch>
```

## HOW A CARD IS MADE -- the card seat's format

Set 2026-12-04 in the session that built it, on his words: *"the battle plays then a pop-up (Does X (keep back) look right? (Yes, No, Replay) - with a notes box that pops up on "No". ..."*; *"game-engine pop-ups, for example when it's shown me all the pushbacks, the pushback pop-up, show continues, shove pop-up - and all of that as one card"*; *"right, with replay taking back 10 seconds or whatever parts of the scene show that move"*; *"we did that for only one battle and now have to apply the principle across the cardset"*; *"do the place ones too, we're setting the format for the seat that's going to build them from future eye rows"*.

**What a card is.** His card plays ONE scene. The engine stops at each MOMENT the card asks about -- a move once it has been shown, a spot once the camera holds on it -- and puts that moment's questions up, the scene held: **Yes / No (a line for his words) / Replay** (Replay puts back just what showed that moment). What no moment asked comes when the scene has played. The last answer marks every row of the card and flips the next. Nothing makes him operate a tool to find what is asked.

**Every row** (`js/eyes.js`, its head says the fields): `pri`, `group`, `title`, `pt`, `look`, the door `url`, the one-line `obj` (about twenty words: what he'll watch or do, then what to judge), `kind` (one of the twelve below), and `asks` -- one to four yes/no questions, **Yes always means right**, one judged thing each, about twelve words, the game's own names (a move in CAPS as the game shows it). An open question becomes a yes/no whose No carries his answer ("Is Signy the right height?"). A question the gate's benches can answer by themselves (a count, a roll, a refusal; nothing to judge by eye) is a bench, not a card.

**Does it need him at all** (2026-12-08, Griz, to the card seat's question on mechanical asks: *"make the benches if that's the best way to confirm function, when a seat wants an eye row the card seat sees if it actually needs me to answer or otherwise confirmed (i.e. bench)"*): for each thing an entry asks, the card seat decides whether it needs his eye or a bench confirms it. What a script could read off the game's state or the log with no judgement is a bench: name the mode and the check that answers it, or build the check; no card.

**Open the door before the card is written** (2026-12-08, his notes on 21 cards whose door never staged what they asked: *"what ogre?"*, *"how would I know from this card?"*, *"i'm sure it does, but it wasn't shown"*): `python dev/card-door.py "<door>" [frames] [--shot f.png] [--js expr] [--watch regex]` opens it headless and says what is on it -- the party's class, level, known spells and weapon, the foes, the light, the log, the floor key. A card asks only what its door puts on screen without luck. What the doors taught is in the eyes lane's 12-08 card-seat section (the reel plays only cued rows in five views; `&beside` fits two; a blow landing needs a show with `&side=`; a class-floor caster's spells want `&spells=`).

**A card's door is on live** (2026-12-08, Griz, of six cards whose door was a picture in `the-lab`: *"why were they there, the card seat wouldn't do that with new ones?"*): never a file outside the site. Stock art that has no place in the game yet is not a card; list it for the desk, which shows him the picture in chat. `tools/eyes-obj.py check` holds it.

**By kind -- the door and what ties each question to its moment:**

- **moves** (a figure's animation rows): each question's `cues` entry is the animation row it watches (`keepback`, `attack`, `hurt`, ... -- the sheet's own row name), `null` for the whole figure.
  - A figure that **fights**: a show. `deep16/?show=<kind>&want=<rows the director must bring>&lvl=3&seed=N`. Cards whose figures belong in ONE fight -- the same figure's several cards, foes that meet in the story -- are one **scene**: an entry in `DS.EYES_SCENES` (end of js/eyes.js; six spaces in) `{ obj, url }`, its door `deep16/?show=<kinds>&side=<kinds>&want=<rows>&ask=<rows>&lvl=3&seed=N` (deep16/js/show.js THE CAST), and `scene: '<id>'` on each row's `kind:` line. The seed pinned so a Replay re-runs the same fight. `mode=castall1204` must read every scene GREEN: every cued move played its two on every sheet that has it. Example: `pikes-and-bones-1204`.
  - A figure that **never fights** (town folk, a costume, a turn round the compass): the gallery, `deep16/?gallery&shelf=creatures&rows=<sheet>[,<sheet>]&lvl=3` -- THE REEL plays each cued row in the five drawn views and asks at each move's end.
- **places** (how a place reads): `steps` -- `[['<floor key>', x, y, '<what to look at>'], ...]` in walking order, the floor key as the door's floor names it, the square as the grid's corner readout shows it -- and `cues` `'step<i>'` (the step's own index) on each question about one spot, `null` for the whole place. THE GLIDE carries the camera to each step on its own, holds, and asks that step's questions there; Replay glides back to the spot. **`walk: true`** when the thing asked about shows only with the party there -- a see-through that opens round the party, an E, a cursor, words at a door: no glide; her arrows lead his feet, and a step's questions come up as the party reaches it (deep16/js/eyeswalk.js EW.tick). A step only where the floor key and square are sure from the map data or the beat's own code, never guessed; a question whose spot would give away a way to find gets no step.
- **faces** (talking portraits): `deep16/?portraits&who=<id>` -- the faces step themselves on a card; questions at the end.
- **words** (what someone says, a story beat): the scene simulator, `deep16/scenes.html#<id>` (the REVIEW shelf), for words; a story beat's own door for a beat. Questions at the end.
- **foes** (an AI's choice): a watched fight, `&watch&seed=N`, so it plays itself and replays the same; questions at the end.
- **rules**: a staged beat (a show door, the dice pinned) when the rule is to be *seen*; else a bench, no card.
- **controls, pocket, plumbing, balance, sound**: a live door -- his hands. The card arrives up with what to do; H brings the questions, one after another.
- **snoot**: `snoot-mode/` -- not dealt by her; the situations page.

**The card seat's checks before the ship:** `python tools/eyes-obj.py check`, `python dev/eyes-probe.py`, and the modes `castall1204`, `asking1204`, `moment1204` -- GREEN.

---

### 2026-12-19 -- the seat ai-1219 -- the crawlers come off the wall when they're a mark
- built: a crawler perched on a face stops holding the wall once it has EVIDENCE that one of the other side it sees can shoot it -- a bow, crossbow or sling in that one's hand, or a shot or throw it saw that one make this fight -- and comes off for them as a hurt one did (`deep16/js/ai.js` perchHolds, shotSeen; `deep16/js/aidark.js` B.shotsSeen). Handaxes at a belt, a spell list or a pack are no evidence (his 12-19 word: *"I'd make it have evidence the someone it is seeing has a ranged attack (it doesn't know unrevealed game mechanics)"*). Benched: `mode=ailead1219` checks 6a-6d.
- see it: the card he noted, `deep16/?npc=spiderswarm,spider,vampirespawn,vampire&vs=fighter:3&lvl=3&map=crawlwalls&partyat=9,9&watch&seed=1210` -- the fighter's greatsword is in his hand and his handaxes at his belt, so they hold; each that sees him throw a handaxe comes off at its next turn
- judge: does it play well now -- his words on `eyes-crawl-hold-1210`, *"Does holding the wall till someone comes under play well? No: no, they use ranged on you if they see you on the wall"*. Read by the seat as "they" the heroes, "you" the crawler (none of the four has a ranged attack of its own). Seen in the replay, not changed: coming off, the vampire and the swarm climb onto the ground at the wall's foot and back onto the face in the same move (the clinger's climb-on, `ai.js` ~212) -- worth his eye
- commits: branch `claude/ai-1219`

### 2026-12-19 -- the density seat (density-1219) -- Barley's twin strike, paired longswords (the production cut)
- built: `twinstrike` on `barley_p3` from the art desk's BARLEY-TWIN-STRIKE-CUTTER (five views, six frames, contact on frame 4), cut by `tools/barley-twinstrike-sheet.py` through the new any-size cut `tools/anycut.py`. A TWIN STRIKE with two longswords in his hands in mail plays it; any other pair plays what it played before (`js/sprites.js` S.twinRow, `js/battle.js`). His longsword and greataxe rows untouched.
- see it: `deep16/?barleyshow&only=twin` -- two of him, LEFT the one-handed slash a twin strike played till now, RIGHT the new row, every facing, a goblin stood in front of the right-hand one. The art desk asked for three looks: north frame 4 (the blades foreshortened), south frame 5 (the tips near the floor), and east frame 4, which "reads as a thrust".
- judge: does the twin strike read as both blades landing together, in every facing; does north's contact read; do south's tips sit right at the floor; is east's thrust wanted. Not benched: how it looks. Benched (`density1219`, `barleyshow`): the row, its contact frame, that it plays for longswords only, the other rows where they were.
- commits: the branch `claude/density-1219`

### 2026-12-19 -- the density seat (density-1219) -- THE ART-DENSITY PILOT: the same twin strike at twice the density, behind a switch
- built: the art department's "Deep64 art-density pilot" as an experiment, off unless the address says `?density=2`: the same frames cut at 2x from the same frame map (`deep16/art/barley_p3_x2`), drawn at the same size on the same square, the floor and every other figure as they are (`js/sprites.js` S.DENSE, `js/ui.js` UI.drawBattle). Nothing in the game uses it without the switch.
- see it: `deep16/density.html` -- the game twice on one page, the switch off on the left and on on the right, with links to each at full size (`deep16/?barleyshow&only=twin&zoom=1` and the same with `&density=2`; under the switch both of him play the twin strike, LEFT as cut today, RIGHT at twice the density; `&zoom=2` to stand closer). A card's door is on live, so this is a card only after a ship carries the switch; till then the desk shows him the pictures in `the-lab\density-1219\` (`off-*`, `on-*`, `pair-*` at 1080p) or spins the page up.
- judge: his review of the comparison, which the art department's note waits on: at 1080p, is the denser Barley better enough beside 1x terrain and a 1x goblin to want more of it; does he sit right in the scene or look pasted in (his outline is half the width of the goblin's); the three looks above at the finer size.
- commits: the branch `claude/density-1219`

### 2026-12-19 -- the road seat road-1219 -- THE BRIDGE OVER THE GREAT CAVERN (the causeway re-thought), its rim, the thing on the spire
- built: `hw_causeway` re-thought on his notes of 12-11 (`deep16/js/highway2.js`): the made road's four squares a bridge twenty feet over the cavern's floor (drawn at the grid's true height now: eight steps, not two); west of it the chasm, dark, not stood on; a spire a pace off the deck with the stalagmite on it; a curved rim round the east at the road's grade; a scree down at each end. The doors and marches are as they were. Supersedes the cards `eyes-hw-causeway-1210` and `eyes-hw-roper-fight-1210` if either is still in `js/eyes.js`.
- see it (places; level 6): `deep16/?roam=hw_causeway&at=21,46&face=0,-1&hour=10&lvl=6&guest=pyro&fresh=1219br`. Steps: `['hw_causeway', 21, 40, 'out onto the bridge: the drop east, the dark west']`, `['hw_causeway', 21, 34, 'the stalagmite on its spire, ahead and left of the deck']`, `['hw_causeway', 30, 42, 'the rim, going round']`, `['hw_causeway', 40, 24, 'the rim at its widest: the bridge from the side']`, `['hw_causeway', 27, 34, 'the scree\'s foot: the bridge overhead']`. The fight (foes; his hands): `deep16/?roam=hw_causeway&at=21,35&face=0,-1&hour=10&lvl=6&guest=pyro&fresh=1219rp` and walk north two squares; the class floor's own, `deep16/?fight=hwroper&lvl=6`.
- judge, in his words: "squished verticals?" -- does the bridge read twenty feet up; "the road should be a bridge" -- does it read as a bridge and not a bank; "roper over the chasm on the 11,26 side" -- does the thing read as off the road, over the chasm ("he reads as a thing on the road"); "more rounded 42, 20 rim can let you avoid the fight" -- is the rim a real way round, and round; "grapple-able up (vs climb up near rim)" -- down on the cavern's floor in the fight, does a Rope & Grapple take the bridge and a hand the rim. NOT SEEN by the seat: any of it in the pane; the fight on a screen; a rope set.
- commits: branch `claude/road-1219`, `a24991c8`

### 2026-12-19 -- the road seat road-1219 -- THE OLD SEAL SEEN; GUDRUN ON HER STOOL; THE WARDEN SPINS THE WHEEL FOR SILVER; FIRST LAMP'S ROPES AND KIT
- built: (1) the fresh breach's three seal notches seen into -- in a notch the rock south of it is cut to its stub (`HW.ROOMS.hw_delve`); (2) Gudrun drawn between her counter and its back shelf, up as on a stool, the stock counter drawn round her (`HW.GUDRUN_SEAT`, the fittings' `split`); (3) with no charge in the Ledger-Lamp E on a wheel names the warden, and the crossing is asked and paid in the warden's talk, five hundred silver (`HW.wardenAsk`, Ulf's `hwulf`); (4) at First Lamp a piece hung on a wall goes when that wall is cut (the shaft-harness seen floating from the barrack-cut), and the rune-bench's kit set down on the bench.
- see it (level 6): (1) places -- `deep16/?roam=hw_delve&at=12,27&face=-1,0&hour=14&lvl=6&flags=buletteDead&fresh=1219os`, steps `['hw_delve', 10, 27, 'into the notch: the old seal and the worn marks round it']`, `['hw_delve', 9, 27, 'closer']`. (2) places -- `deep16/?roam=hw_lamp2&at=10,19&face=0,-1&hour=17&lvl=6&flags=lamp2Met&fresh=1219gu`, step `['hw_lamp2', 10, 18, 'Gudrun between the counter and its shelf']`. (3) controls, his hands -- `deep16/?roam=hw_lamp2&at=32,22&face=0,-1&hour=12&lvl=6&flags=lamp1,lamp1circle,lamp2Met,lampGiven&silver=700&fresh=1219wh`: E on the wheel (it names Thyra), then E on Thyra (21,12); her words alone, `deep16/scenes.html#r-warden-spin-1219`. (4) places -- `deep16/?roam=hw_lamp1&at=19,12&face=-1,0&hour=17&lvl=6&fresh=1219fr`, steps `['hw_lamp1', 8, 12, 'in the barrack-cut: no ropes in the air over the cut wall']`, `['hw_lamp1', 5, 19, 'the kit on the rune-bench']`.
- judge, in his words: "9, 29 wall (and more?) would need to be transparent" -- can he make out the worn marks now; "she should be between them on a stool or something?"; "make them talk to a person that does it (and pay them)", "should be in SP though"; "them ropes on the front wall seem to be floating in air"; "kinda hanging off the side of the bench". NOT built, his to rule or the art desk's: the costumes' own idles (art-wanted 141; his "you fixed it by turning the idle animations off? come on..."); "can't tell height difference re circle" (left: his next note calls the two downsteps fine).
- commits: branch `claude/road-1219`

### 2026-12-19 -- solskaft-inn-1219 -- Asmund's niche answers a click
- built: a click on a niche's face in the funerary (or any USE in a wall on Sólskaft's floors) walks to the square in front and uses it, as E does (deep16/js/solskaft.js SK.doorClick)
- see it: `deep16/?solskaft&beat=asmund&lvl=3`, the party at `solskaft_below` 15,29; click the wall square just west, 14,29 (the niche's face)
- judge: his "nothing happened, niche should be clickable" -- does the click bring ASMUND'S NICHE (LEAVE IT / TAKE IT)? TAKE IT then plays the garrison's fight (the card he could not reach on 12-11)
- commits: branch `claude/solskaft-inn-1219`

### 2026-12-19 -- solskaft-inn-1219 -- the catwalk's ladders and four lit panes
- built: the ladder up its shaft at each end of the garrison's way behind the falls; on the catwalk the shaft's mouth in the ledge at each end with the ladder's head out of it; four lit panes high on the ledge's back wall (SK.dressUpLadders, SK.pic.pane, SK.pic.ladderDown)
- see it: steps `['solskaft_garrison', 30, 24, 'the ladder up, east end']`, `['solskaft_garrison', 7, 24, 'the ladder up, west end']`, `['solskaft_catwalk', 23, 1, 'the ladder down, east end']`, `['solskaft_catwalk', 4, 1, 'the lit panes overhead']`; door `deep16/?solskaft&beat=catwalk&lvl=3`
- judge: his "ladder up below and ladder down on this side aren't clear (is ladder, right?)" -- read as ladders now? his "4 lit glass panes the players technically can't reach" -- do the panes sell the glass?
- commits: branch `claude/solskaft-inn-1219`

### 2026-12-19 -- solskaft-inn-1219 -- the cistern room walled, its water led, its stair reached
- built: the cistern room's walls faced in plain stone, the bricked cut and the conduit in them; a runnel from the conduit's mouth to the tank (the orchard's runnel, mossy at its edges); the fodder off the stair's foot in the stable so it can be walked to (js/skart.js WA.CISTERN, js/solskaft.js)
- see it: steps `['solskaft', 34, 24, 'the cistern stair, walked to from the stable']` (the street's square 34, r7), then `['solskaft_cistern', 2, 1, 'the runnel from the mouth to the tank']`, `['solskaft_cistern', 3, 0, 'the bricked cut in its wall']`; door `deep16/?solskaft&beat=stable&lvl=3`
- judge: his "not if the player can't get to it..." -- can he walk to the stair and up? his "something broken and half drawn above the tank, and the conduits mouth flows to nowhere" -- whole now, and the water reaching the tank?
- commits: branch `claude/solskaft-inn-1219`

### 2026-12-19 -- solskaft-inn-1219 -- the orchard's trees stiller under the glass
- built: the fruit trees turn between their two nearly upright frames only, 1600 ms a frame (js/skart.js WA.FRUITSTILL)
- see it: step `['solskaft_orchard', 11, 26, 'the trees']`; door `deep16/?solskaft&beat=orchard&lvl=3`
- judge: his "being under glass, the trees probably shouldn't wiggle so much" -- still enough?
- commits: branch `claude/solskaft-inn-1219`

### 2026-12-19 -- solskaft-inn-1219 -- the garrison stores sell Gulch Silk and a Dome Whorl
- built: content/shops.json qm: Rope Trick's and Tiny Hut's components on the shelf
- see it: `deep16/?solskaft&beat=toll&lvl=3`, the quartermaster's shelves
- judge: a bench confirms the stock (`mode=solskaftinn1219` check 5); the card seat may hold this as a bench and no card
- commits: branch `claude/solskaft-inn-1219`

### 2026-12-19 -- solskaft-inn-1219 -- the wagon yard as the walk has it
- built: `?fight=wagon`'s yard re-laid -- the stable north of the inn, the wagon along the yard's north-south way with its box and the two greys to the north, the two in the bed at its back (deep16/data/maps.js yard, data/fights.js, js/innprops.js IP.dressYard)
- see it: `deep16/?fight=wagon&lvl=3`; steps `['yard', 8, 9, 'the greys before the box']`, `['yard', 8, 14, 'the two in the back']`, `['yard', 7, 2, 'the stable, north of the inn']`
- judge: his "the horses are at the back and the goblins are driving" and "the inn in the game has the stable north of the inn" -- right way round now?
- commits: branch `claude/solskaft-inn-1219`

### 2026-12-19 -- solskaft-inn-1219 -- the lake's log says why, the supper's yield said
- built: a hero asleep on the supper's draught is logged "sleeps on the supper's draught", not "cannot act" (js/battle.js heroTurn); the supper's fight that ends on a yield names who yielded (js/secondact.js A.LINES doranYieldSup, gennetYieldSup)
- see it: `deep16/?innshow&beat=sacnone` (the sleepers' turns in the log); `deep16/?innshow&beat=sacfaint` (the yield) -- the words on the scene simulator's REVIEW shelf when the card seat writes the card
- judge: the two new lines' words; the sleepers' line is benched (`mode=solskaftinn1219` check 7)
- commits: branch `claude/solskaft-inn-1219`

### 2026-12-19 -- the re-cutter recut-1219 -- the half-elf man's neck whole facing north (and the townsfolk's dark cloth)
- built: `tools/race-townsfolk-sheet.py` lays the 12-08 navy key on the townsfolk -- the back of his neck, drawn near-black, had been keyed away with the ground; the same holes found and gone in the half-orc man and woman, Rue and Hal; `dev/navy-key-1208-check.py` reads these looks now.
- see it: `deep16/?gallery&shelf=creatures&rows=folkhalfelfman_p1,folkhalflingwoman_p1&beside&lvl=3` -- turn them to face N (the old card's door).
- judge: his 12-19 *"a giant slash in his neck under his ear where you see floor as if that part of his head/neck has been slashsed away"* -- is his neck whole facing north, and the rest of him as before?
- commits: `45d0462e` on `claude/recut-1219`

### 2026-12-19 -- the re-cutter recut-1219 -- the basilisk standing on the floor in every view
- built: `tools/basilisk-sheet.py` SINK_FAR -- S, SE, NE and N (their mirrors too) stand 3 px lower, the cell 3 px taller under the feet; E and W as 12-08 left them (`basilisk_p1`).
- see it: `deep16/?gallery&shelf=creatures&rows=basilisk&lvl=3` -- turn it round.
- judge: his 12-11 *"Yes, but he's hovering in the other ones..."* -- are its feet on the floor in every facing, not only E and W?
- commits: `39371f6e` on `claude/recut-1219`

### 2026-12-19 -- the re-cutter recut-1219 -- the vampire's To Bat and To Mist, once each, and the bat at the height To Bat leaves it
- built: `tools/vampire-sheet.py` BAT_LIFT, every bat frame 8 px up; `deep16/js/ui.js`, To Bat and To Mist play once and hand on to the bat's and the mist's loop (they had looped through the reel's hold: his "runs twice", "shows twice before he turns").
- see it: `deep16/?gallery&shelf=creatures&rows=vampire_p1&lvl=3` -- the reel's TO BAT, BAT, TO MIST, MIST (the old card's cues).
- judge: his 12-11 *"runs twice"*, *"looks low to the ground compared"*, *"shows twice before he turns"* -- does each turn play once into its form, and the bat fly on from where To Bat ends?
- commits: `39371f6e` on `claude/recut-1219`

### 2026-12-19 -- the re-cutter recut-1219 -- Merrick's scar healed, Barley's mail face, Elsbeth's bucket ribbon
- built: `tools/portrait-sheet.py` -- Merrick off the three bright reds (the seam kept dark); Barley's mail portraits (`barley_mail`, `barley_mail_full`) `unyellow` (the gold patches on his face to skin, the hair kept gold); Elsbeth's `bucket` row `retint` round the ponytail (the tie cream again, as in `attentive`).
- see it: `deep16/?portraits&who=merrick,barley_mail,barley_mail_small,barley_coat,barley_coat_small,elsbethtub&lvl=3`
- judge: his words -- Merrick *"look like open wound instead of scar (too red)"*; Barley *"lot of yellow showing in different emotes (face)"*, and in his coat too (his *"2 - yes fix face"*, 12-19, the same fix); Elsbeth *"her attentive ribbon disappears"*. Does each now read right?
- commits: `43e389d8`, `3b1230ee` (the coat) on `claude/recut-1219`

### 2026-12-19 -- the re-cutter recut-1219 -- the new peoples' faces: the half-elf man's arm, the halflings' blush, the text box's name
- built: `tools/portrait-sheet.py` -- the half-elf man's scraper and drive-spear forearm put back from his agent face (`restore`); the halflings' bright cheek and nose red to the skin's warm shade (`retint`); `deep16/js/counter.js`, the ?portraits text box names a face by the expression drawn (`mood`), its costume in brackets.
- see it: `deep16/?portraits&who=genhalfelfman,genhalflingman,genhalflingwoman&lvl=3`
- judge: his 12-11 *"half-elf guy loses beard in one frame and arm in another. text box is showing costume names not displayed expression. haflng man cheeks go too red (nose tip) halfling woman same"* -- the arm whole, the cheeks soft, the box naming the expression. The beard is not back: his barkeep face is drawn clean-shaven (the dream list).
- commits: `43e389d8` on `claude/recut-1219`

### 2026-12-19 -- the grid seat grid-1219 -- the crawl along a face on the Crawling Walls, lit and said
- built: clinging up a face (Spider Climb), the mouse is read at the cling's height first, so a click where the square along the face is drawn crawls there (before, the floor under the mouse was read and the face's drawn side made a climb pick); the squares the face walk reaches are lit at the cling's height, as the ground move's are, and the crawl's path dotted there; the cursor says **"along the face"** (", round the corner" where the walk turns onto another face) or **"climbs down off the face, then walks"** on a floor square (`deep16/js/ui.js` UI.clingSq, UI.clingWay, hoverPick, the move's draw)
- see it: `deep16/?npc=giantspider,wolfspider,ettercap&vs=druid:3,fighter:3&lvl=3&map=crawlwalls` (his card `eyes-wallwalk-crawl-1210`'s door, at `&lvl=3`): the druid's Wild Shape to the wolf spider, a click on a face's foot with the height under the mouse to climb, then point along the face, round an inner corner, and at the floor. A show that holds the foes on their faces would serve better (the 12-10 card staged it so); the card seat's call
- judge: his words, *"Does a click along the face crawl you along it, on the wall? No: sometimes - can we get the highlight with dot we get for ground move?"* and *"can't tell if you'll go down or to a spot around the corner"* -- does every click along the face crawl; are the lit squares and the dots plain at the wall's height; does the cursor's word tell a crawl round the corner from a climb down. The pick, the lit count and the word are benched (`mode=grid1219` B1-B4); how it reads is his
- commits: `claude/grid-1219` da5fe961

### 2026-12-19 -- the cutter seat (cut-1219) -- the medusa, her gaze and her five attack rows (art-wanted 137)
- built: `tools/medusa-sheet.py` -> `deep16/art/medusa_p1` (the art desk's own 72 x 96 cells, five views of idle, walk, Shortsword, Snakes, Longbow, Gaze, flinch, Fall, prone); `data/foes.js` `medusa`, the SRD 5.1 block whole: Petrifying Gaze on the grid's gaze rule (DC 14 CON, stone at once when failed by 5), Snake Hair, two Shortswords or two Longbow shots; the Pocket DM's stores only (MONSTROSITIES, CR 6)
- see it: `deep16/?show=medusa&lvl=3` -- every row but the Gaze played twice; the Gaze row on the gallery: `deep16/?gallery&shelf=creatures&rows=medusa_p1&lvl=3` (in a fight it plays as her gaze falls on a hero within 30 ft)
- judge: that her Gaze row reads as a stare at 1x (the art desk warned the gold eyes are small: the head and shoulder carry it); the Snakes strike reaches out and back; the Longbow arrow leaves on the draw's release; the Fall lies down in one piece
- commits: the cutter seat's branch `claude/cut-1219` (the desk's hashes once landed)

### 2026-12-19 -- the cutter seat (cut-1219) -- the panther and its Pounce (art-wanted 136)
- built: `tools/panther-sheet.py` -> `deep16/art/panther_p1` (five views of idle, walk, Claw, Bite, Pounce, flinch, Fall, prone); `data/foes.js` `panther`, the SRD 5.1 block; its Pounce (js/battle.js `proneMoved`): a claw after 20 ft or more moved plays the Pounce row and asks DC 12 STR or prone; the Pocket DM's stores only (BEASTS, CR 1/4). NOT built: the bonus Bite on the prone
- see it: `deep16/?show=panther&lvl=3` -- every row played twice; a fight on a long floor shows the Pounce when it runs
- judge: that the Pounce leap reads as a leap and lands (frames 4 and 5); the Claw and the Bite are two different blows; the walk reads as a big cat at a prowl; the Fall ends flat
- commits: the cutter seat's branch `claude/cut-1219`

### 2026-12-19 -- the cutter seat (cut-1219) -- the death dog (art-wanted 135)
- built: `tools/deathdog-sheet.py` -> `deep16/art/deathdog_p1` (five views of idle, walk, Bite, flinch, Fall, prone); `data/foes.js` `deathdog`, the SRD 5.1 block: two Bites each a DC 12 CON save against the disease (poisoned for the fight), Two-Headed; the Pocket DM's stores only (MONSTROSITIES, CR 1). NOT built: the disease's daily hit point maximum cut
- see it: `deep16/?show=deathdog&lvl=3` -- every row played twice
- judge: that the two heads bite one after the other (the right neck first, the left on the next contact -- the engine plays one contact per row, on the first); one dog turned round the compass; the Fall and the prone on its flank
- commits: the cutter seat's branch `claude/cut-1219`

*(Nothing waiting before this note. THE CARD SEAT OF 2026-12-11 (cards-1211, before the ship of 12-11, on his "it is" to the desk's "Is that your word to card-seat and ship to live once the orchard is placed?") went through the 7 entries that stood here, of 12-10 and 12-11, the two HELD on his 12-10 word among them: 24 cards and no scene -- Sólskaft as art-wanted 139 drew it (the falls-works, Ragna's wheel and the covenant's water, the garrison, the cistern's mouth, the orchard and its gallery; the two older Sólskaft entries folded into them where 139 had not superseded them); the fresh breach drawn (art-wanted 126), the delve's first two asks made fresh, Second Lamp's slab; the night crew and the sack's gate by his hands at level 5 (his "party will be level 5"), the Door-Shield with no warrant, Hask's words on the simulator; the drained stair's twelve DRAFT scenes as the simulator's words. Cut as moot: eyes-hw-delve-1210 (its third ask judged the stand-in hole). Benched, no card: every placement, path and flag the entries named (skworks1211, skmap1211, hwbreach1211, hwdelve1210, nightcrew1210). Each named in `the-lab/card-seat-2026-12-11/summary.md`.)*

*(Nothing waiting before the two HELD entries above. THE CARD SEAT OF 2026-12-10 (cards-1210, before the ship of 12-10) went through the 14 other entries that stood here, of 12-09 and 12-10: 26 cards and no scene -- First Lamp's bay dressed and drawn, and its people and rooms; Second Lamp, its four words on the simulator, the wheel; the fresh breach and its two bulettes; the causeway and the roper; Silverton turned; the Crawling Walls, the cling on its faces and the perch rule; Sólskaft stacked (the garrison, the works, the orchard, the catwalk, the guardroom's stair) and Pyro's words over the street; and the fold of 12-10's four card's-fault rows made fresh (the wall walk on the Crawling Walls, the vampire's and the spawn's bite on a held fighter, Willem's walk on the gallery). Cut as moot: eyes-solskaft-works-1208, -garrison-1208, -orchard-1208, eyes-hw-lamp1-1209. First Lamp's story (road-1209) had been carded by the 12-09 seat and was back on the list: cut, its cards stand. Each named in `the-lab/card-seat-2026-12-10/summary.md`.)*

*(Nothing waiting before the entry above -- HELD by the card seat of 2026-12-09 (cards-1209, before the ship of 12-09), given its door 2026-12-10. That seat went through the 16 entries that stood here, of 12-08 and 12-09: 28 cards and one scene -- the bulette like a shark (seed 22 at level 3, the fix's), the spiders on the wall (a door switch `&hang=` built for it, mode=cards1209), the wall walk by his hands, the spider and the swarm (one scene), the vampire (its show and its forms on the gallery), the spawn; Solskaft's end as words on the scene simulator (Pyro's sending, the gate watch's bar, the muster, Solskaft shut) and Asmund's hammer as a hands door; the road: the breach, the camp's fight and the scouts with Ingrith, the Grick Den and its fight, the great cavern, First Lamp grey, its circle and Pyro, its six talks, the journal's two missions. Closed on the walked-past rule: the highway's mouth and the squad (his walk of main, the pane's plays of 2026-12-09T18:31Z and 18:35Z; his notes went to the road seat: the exit squares). Benched, no card: Brann and Hedda into the party (solskaftend1209 check 4), Solskaft shut (check 5), the bulette off the road (bulette1209), the wall bite's spot and frame (clingbite1209), the face walk's cost (wallwalk1209), the road's randoms (hwrandom1209), Ulf's portrait wired (hwlamp1209; his face asked with the road's twelve). Not carded now on the desk's word: the Solskaft dialog scenes' format (his 12-09 note on the gate; its fix ships next time). Each named in `the-lab/card-seat-2026-12-09/summary.md`.)*

*(Nothing waiting before the entry above, the bulette's, kept for the next ship. THE CARD SEAT OF 2026-12-08 (cards-1208, before the ship the lanes desk is preparing) went through the 41 entries that stood here, of 12-05 to 12-08 (the last five on its later turns: the drawn waterworks of art 117, folded into the five Solskaft cards as its entry asks; Solskaft's water with the covenant's channel, five place cards; QUICKENED, mode=quicken1208's, no card; the bulette to the death, carded and taken out again, its entry kept above with the seat's finding; the four asleep in bed, one card) -- the field seat's four, the fixes seat's eight, Pyro's heels, fire at the webbing, the inn's two, the soldiering seat's five, the grid seat's ten, the two cutters' five: 32 cards, and 15 things a gate bench already answers left as benches with no card; the other see-through figures are held by the cutter's own check (each named in the eyes lane's 12-08 card-seat section and in `the-lab/card-seat-2026-12-08/`). Not carded, no door stages it: the webbing's hover under MOVE (its click is benched), the ford, the HELP and FREE NET greens.)*

*(Nothing waiting before this entry. The second card seat of 2026-12-04, before the chaser ship, carded the field seat's entry: `eyes-field-woods-1204`, `eyes-field-bog-1204`, `eyes-field-farms-1204`. The first, before that day's ship, carded the seven entries that stood here: one card, `eyes-module-remove-1204`; the other six were the card system itself -- THE ASKING, THE MOMENT, the reel, the portraits, the glide, the cast and the card set -- which every card he answers now shows. PATCHLOG names them.)*
