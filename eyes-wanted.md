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

### 2026-12-08 -- the cutter quickened-1208 -- Sólskaft's water floors now show the drawn props (art-wanted 117)
- built: the Sólskaft water cards now show the art desk's drawn pieces in place of the grey-box stand-ins (`tools/skwater-sheet.py` -> `skwheels_p1`, `skweir_p1`, `skrace_p1`; laid by `deep16/js/skart.js` WA). Behind the falls: the overshot wheel and the two-way hoist wheel turning, the sluices open, the head trough and the launder's drop pouring into it, the drums, the counterweights, the lift platforms, the tail pits, the tail race and the covenant's channel, the footbridge, the conduit coming in, Ragna's wheel and the covenant gate; the show fall a sheet of water at the hall's end; the way behind the falls wet stone. The orchard: the intake pool, the stream in, the weir, the covenant's notch, the launder with its two offtakes and its drop, the runnels, the lift's head. The cistern room: the header tank, the conduit's mouth, the three lead pipes down, the bricked cut with its red slash, the stair's head. The street: the cistern stair's front cut into the rock at the stable's corner. Dress only: no square, door or sign moved. Fold this into the cards for the solskaft-1208 entry below (the same doors), not a card of its own.
- see it: `deep16/?solskaft&beat=falls`, `&beat=garrison` (the show fall north of the hall, 8..15, 1), `&beat=orchard` (walk east to the pool, 23..27, 1..3), `&beat=cistern`, `&beat=stable` (the stair at 34, r7). Stills: `the-lab/solskaft-117-2026-12-08/` (before and after).
- judge: do the wheels, the lifts and the water read as the works he asked for; does the show fall read as one sheet of water; anything gone see-through; anything standing off its square. His words: *"we got some in Fresh in the interim, if the solskaft needing the props isn't up yet we can put the props in"*.
- commits: branch `claude/cut117-1208-374942` -- `4501cc57` (the art), `b0dd1263` (the laying), before the desk lands them.

### 2026-12-08 -- the bulette seat (bulette-1208) -- the bulette fights like a shark, not a fighter
- built: `deep16/js/ai.js` shark (the bulette alone; `data/foes.js` `shark`): it stays under following footfalls, comes up on the dirt 15-30 ft off and jumps onto the tightest clump (the SRD's Deadly Leap: every creature in its 2x2 space saves, the ones it lands on put out beside it), stays up, bites one flat beside it the next turn, goes under again taking the blows as it goes, never digs or stays on the made road (walks back off it to the dirt), and fights to the death (his *"too stupid to run"*). Bench `bulette1208`.
- see it: a watched fight (kind `foes`), the story fight at its own level 5: `deep16/?fight=bulette&watch&seed=22` -- R1 under toward Barley; R2 up east of the road, leaps 30 ft onto all four, the readied blows as it comes down; R3 bites, lumbers off the stone through four opportunity attacks, dives; R4 up again at 13 HP for a second run, leaps 25 ft and is struck down by a readied blade as it comes down. The seed is the bench's (`dev/bench16.py` trace, roll for roll); the seat did not watch it on a screen.
- judge: his *"he seems to just sit on the road and fight"* and *"I remember them fighting like fighters instead of trying to pull off their dives"* -- does it come up, leap onto the knot, bite and go back under? Does it ever stand and trade blows on the road? Is it clear on screen when it is under and can't be struck?
- commits: the branch `claude/bulette-1208-c2902c` (the desk lands)
### 2026-12-08 -- the cutter seat sleep-1208 -- the four asleep in bed, heads to the headboards (art 116)
- built: the art desk's SECTION-116 cut into a `sleep` row of barley_p2, vivian_p2, aurdin_p3 and lymen_p2 (tools/sleeprow.py, each hero's own cutter lays it); a hero in a Halfway Inn bed lies in it, the head on the pillow, NW in the guest rooms' `z` beds and mirrored NE in the big room's `Z` (js/inn.js In.headNE, js/ui.js). On the floor, in camp, in a fight: as before. SUPERSEDES the inn-1208 entry "the sleepers' heads NE" below (the card seat cuts it).
- see it: the wagon night's watch from upstairs, `deep16/?innshow&beat=wagon&lvl=3` (the sleepers on the road-end room's beds, and over the house from the yard; kind `places`, steps on the guest floor's beds). Stills: `dev/shots/inn-bigroom-sleep.png` (the stock cots) and `-bed15.png` (the longer beds, the lean).
- judge: his *"1 - yes, we must need an art request for heads to headboards to not have been done yet - put in outbox"* -- is each head on the pillow at the headboard, and does each read as the same person standing; and the fit on the stock one-square cots (the feet hang off; his *"their heads being in the general direction of the pillow is way better than where we started and probably is good enough"* -- the longer beds left off, js/innprops.js IP.BED15: their foot lies on a square a hero still stands on).
- commits: the branch `claude/sleep-1208-b890f6`, `aac8be9d` (the art), `5ac4f875` (the engine), `709aaa06` (barley1020's one-view rule), on main `503e4c12`, not landed

### 2026-12-08 -- the Sólskaft seat solskaft-1208 -- Sólskaft's water, top to bottom: one floor behind the falls, the launder, the cistern room
- built: `deep16/js/solskaft.js`. The garrison and the falls-works are ONE floor (`solskaft_garrison`, the works at x 24-45 east of the garrison's hall, joined by the way behind the falls at row 1). In the works: the launder's drop, the head trough, a sluice gate, wheel, winding drum and counterweight a side, the race, Ragna's wheel with the covenant's gate. The orchard has the intake pool, the weir, the covenant's notch, the launder along its north wall with two offtakes, runnels and its drop. NEW: the cistern room over the stable (`solskaft_cistern`: the header tank, the pipes, the bricked cut with its red mark), up a narrow stair from the stable's north-east corner (street 34, r7). On the cart level, the washing trough and the drain are words by the smelters. All grey-boxed till art-wanted 117. The show's doors: `deep16/?solskaft&beat=falls&lvl=3`, `&beat=orchard`, `&beat=cistern` (new), `&beat=garrison`.
- see it: up the guardroom's stair to the garrison's hall (11,14); north to the pool, east along the way behind the falls (16..24, 1) into the works; the west sluice and wheel (29..30, 1..4); the east wheel (39..40, 2..4); the bridge (34..37,7) across the tail race and the old race; the covenant's conduit coming in (37,4), its channel (37,5..15), Ragna's wheel on it (38,8), the covenant's gate (37,10). Up the orchard lift (25,3) to the orchard: the weir (23,2), the launder (15,1), the drop (10,1). Back on the street, the stable's north-east corner: the stair (34, r7) up to the cistern room, the tank (4,1), the bricked cut (3,0).
- judge: does the water read top to bottom (weir, launder, drop, wheels, race, cistern)? Is one floor behind the falls right, and is the stable's corner the right way up to the cistern? His words: *"I like it better than what we have for Solskaft at present"*.
- supersedes: the 12-03 rows `eyes-solskaft-falls-1203b` (its steps are on the `solskaft_falls` floor, which is gone: a save there loads onto the joined floor, but the steps' key will not match) and `eyes-solskaft-garrison-1203` (its "way out" is a passage now). Card seat: cut both and card this fresh.
- re-cut (12-08 later, his *"Go with your cistern changes to Solskaft"*): the covenant's water keeps to its own channel, the old stamp-mill race beside the tail race, past Ragna's wheel to the cistern; the lift wheels' tail water leaves by the tail race and its own drain. Judge as well: do the two channels read as two?
- commits: `88fc0593` on main; the re-cut on branch `claude/solskaft-1208-37bea1` (the desk lands)
### 2026-12-08 -- the quickened seat (quickened-1208) -- QUICKENED takes a cantrip; greyed when the turn leaves it nothing
- built: QUICKENED takes any spell of an action, a cantrip too (SRD 5.1 Quickened Spell); the button greys with its why once a levelled spell has gone on the action, a bonus-action spell has been cast, or the bonus action is spent; left on where the bonus action can take no spell, the ring lists the spell with the action and nothing is paid (deep16/js/features.js F.quickTurnWhy, F.metaWhy; deep16/js/magic.js M.list, M.cast).
- see it: his hands (kind `controls`), a sorcerer of 3 or more with Fire Bolt and Scorching Ray against goblins, e.g. `deep16/?npc=goblin,goblin&vs=sorcerer:3&lvl=3`: QUICKENED, Fire Bolt on the bonus action, then Fire Bolt again with the action; another turn, Scorching Ray with the action, then the QUICKENED button.
- judge: his *"shouldn't that spell next round have only cost a bonus action (scorch ray) - if not should we gray out quickened when it becomes useless?"* -- a quickened cantrip goes on the bonus action and the action still casts a cantrip; QUICKENED is grey with its reason after a levelled spell on the action.
- commits: the branch `claude/quickened-1208-07bcc2`, `d4b7a4be`, not landed

### 2026-12-08 -- the soldiering seat (soldiering-1208, its second turn) -- the corner is of its wall
- built: a member who turns the CORNER (or sets AS CORNER) keeps its wall's colour and number, only its arrow pointing out the flank; it steps with the line's MARCH and DRESS (a DRESS toward it is open now), lends its reaction to THE PUSH (+1 on the DC), swings with a PIVOT, and may call any of them; the pike behind the one that turned stays set (deep16/js/features.js F.lineHead, F.cornersOf, F.wallMarks).
- see it: his hands, `deep16/?npc=ogre,ogre&formation=4,4&lvl=3&fresh=1208cn` (kind `controls`): FORM UP, then the end shield's CORNER, then DRESS toward the corner and MARCH. Watched, the corners of his own fight: `deep16/?npc=@dwarfline&side=@dominionline&lvl=3&watch&seed=22` (round 2 the west end, round 3 the east; the push of round 2 reads "the wall of 3").
- judge: his *"Cornering changes the color of the wall indicator from the wall it's cornering from. that detaches it from wall commands - and say a corner on the east would stop the rest of the wall from dressing east?"* -- one colour; the corner goes with the wall's calls; the DRESS toward the corner goes.
- commits: the branch `soldiering-1208b`, `43be22cf`, not landed

### 2026-12-08 -- the soldiering seat (soldiering-1208, its second turn) -- a shield set alone: FORM UP gathers it, and it leaves free
- built: FORM UP also calls a shield that is set alone (joined to nobody) within 30 ft into its line; LEAVE THE WALL costs nothing for one set alone (the ring shows it free; the move click's ask says "set alone: no cost"), so LEAVE, walk and SET beside a wall is one turn (deep16/js/features.js F.formUpAble, F.aloneSet, F.leaveWall).
- see it: his hands, `deep16/?npc=ogre,ogre&formation=4,4&lvl=3&fresh=1208ln` (kind `controls`), his own fight of 12-04 again: walk one shield forward and SET SHIELDS alone; another's FORM UP takes him into the line. Or with him set alone: LEAVE THE WALL, walk beside a set mate, SET SHIELDS, all in his one turn.
- judge: his *"set shield by himself second turn 'not in a wall' can move and join other wall?"* -- does the lone one join in one turn, either way. (The line forms where the caller's plan lays it, so the lone one may be called BACK to it: say if it should form on him instead.)
- commits: the branch `soldiering-1208b`, `43be22cf`, not landed

### 2026-12-08 -- the soldiering seat (soldiering-1208, its second turn) -- every set pike throws from the rank
- built: the class fighters' pikes (the formation door's) throw their handaxe from the rank as the garrison's Pike Troopers do: set, and no foe within the pike's 10 ft; the pike stays set (deep16/js/tactics.js weapons; js/features.js F.pikeArm).
- see it: his watched door, `deep16/?npc=ogre,ogre,ogre,ogre&formation=4,4&lvl=3&watch&seed=2` (kind `foes`): round 1, Pike 1 calls FORM UP and throws a Handaxe from the rank; round 4, Pike 2 sets and throws.
- judge: his *"yes, but they have hand axes for long range?"* and *"veto that rule for everyone like for the dwarves"* -- do the pikes throw only when nothing is in the pike's reach, and stay in the rank.
- commits: the branch `soldiering-1208b`, `43be22cf`, not landed
### 2026-12-08 -- the inn seat inn-1208 (on the lanes desk's relay) -- the sleepers' heads NE
- built: each sleeper's head NE by its own sheet -- Barley and Aurdin facing SW, Lymen NE (head east, the nearest his sheet has), Vivian turned onto her back, head NE, on her bed (js/inn.js In.headNE; js/ui.js, js/sprites.js u.lieTurn).
- see it: the wagon night's watch from upstairs, `deep16/?innshow&beat=wagon&lvl=3` (the sleepers on the road-end room's beds, and drawn over the house from the yard); a staged still of the beds in `dev/shots/inn-beds-after.png`.
- judge: his *"barley and viv head is west, lymen is east - check sprites, we might not have a correct option"* -- heads NE now, Lymen east; and whether NE across the bed is right or the head belongs at the headboard (up-left).
- commits: `fd0db5b2` on branch `claude/inn-1208-944bdf`, for the desk to land

### 2026-12-08 (his answers) -- the grid seat grid-1208 -- an area by its heights; the point in the air on any floor
- built: an area's preview edges every 5-ft layer it fills -- a ground Fireball a half-sphere of squares, a lifted one the whole of it; Shift+wheel lifts the point on any floor (deep16/js/ui.js UI.areaLayers, UI.aimer; deep16/js/magic.js M.area)
- see it: `deep16/?npc=goblin,goblin&vs=wizard:5&lvl=5` -- SPELLS, Fireball on a goblin, then Shift+wheel up
- judge: his *"so a normal fireball will be a half-sphere made of squares"* and *"when we detonate in air, highlight the squares included"*: does the stack read as the sphere; is the goblin under a lifted one left out
- commits: branch `grid-1208` (this section's hashes in the lane)

### 2026-12-08 (his answers) -- the grid seat grid-1208 -- Haste's end leaves the bonus action
- built: the haste's end takes the move and the action, not the bonus action (deep16/js/grimoire.js)
- see it: `deep16/?npc=goblin,goblin,goblin&lvl=5&vs=wizard:5,fighter:5&spells=haste` -- Haste the fighter, let a goblin break the wizard's concentration
- judge: his *"9 - lean"*: the card says the bonus action is still theirs, and the ring offers it
- commits: branch `grid-1208`

### 2026-12-08 (his answers) -- the grid seat grid-1208 -- the Harbinger without his toying
- built: his toying cut; against a small party he hunts from the first turn (deep16/data/foes.js)
- see it: `deep16/?npc=harbinger&vs=greyfang:11,lymen:7&lvl=7&watch&seed=1&callN=read&fresh=1`
- judge: his *"lose the toying, they can reload"*: does he come off the wall and fight
- commits: branch `grid-1208`

### 2026-12-08 -- the grid seat grid-1208 -- a big one's outline under the mouse
- built: a creature bigger than Medium under the mouse wears its cube's outline over the figures (the box it is picked by), red when ATTACK would strike it (deep16/js/ui.js overlay)
- see it: `deep16/?npc=stonegiant,giantbat&lvl=9` -- your turn, ATTACK, the mouse on the giant's head or sides, then on the bat's wings
- judge: his *"on valid attack all the floor tiles associated with the giant highlight"*: does the giant itself outline now
- commits: branch `grid-1208`, `eac26ee5`

### 2026-12-08 -- the grid seat grid-1208 -- the climb's wheel the climb's way
- built: up a face the wheel starts at the top: Shift+wheel down lowers where it stops 5 ft a step, up raises it, past the top the whole climb again (deep16/js/ui.js UI.stepClimb)
- see it: `deep16/?npc=goblin,goblin&vs=druid:5&lvl=5&map=climbfloor&fresh=1` -- WILD SHAPE, WOLF SPIDER, the foot of the north-east face, MOVE, the cursor on the top square, Shift+wheel
- judge: his *"downwheel seems to make it go up"*: does down go down now (the sprite on the wall is a question to him, not built)
- commits: branch `grid-1208`, `ecd21144`

### 2026-12-08 -- the grid seat grid-1208 -- fliers begin in the air
- built: a foe with a fly speed starts its fight 5 ft over its ground, where the fight flies them (deep16/js/flight-ai.js)
- see it: `deep16/?npc=darkmantle,darkmantle,stirge,giantbat&vs=fighter:3,cleric:3&lvl=3&watch&seed=1`
- judge: his *"probably, but they start on the ground"*: up from the first frame, and do they keep the air
- commits: branch `grid-1208`, `95447696`

### 2026-12-08 -- the grid seat grid-1208 -- THROW's rings, and Fly cast on two again
- built: THROW's near ring red (a colour past the palette's end had drawn as whatever came before; the HELP/FREE NET greens the same); Fly again on one the caster's own Fly holds keeps it up (deep16/js/ui.js R; deep16/js/grimoire.js E.fly)
- see it: `deep16/?npc=goblin,goblin,goblin&vs=fighter:5,wizard:7,cleric:5&lvl=7&spells=fly&fresh=1` -- the fighter's THROW HANDAXE; the wizard's Fly on the cleric, then Fly at 4th on the fighter and the cleric
- judge: his *"close ones looked white?"* and *"but cleric had fly overwritten"*: red within 20 ft, gold past; both fly, both come down when it ends
- commits: branch `grid-1208`, `a1b9ca79`, `12e3eebe`

### 2026-12-08 -- the grid seat grid-1208 -- Magic Missile says foes on the wheel too
- built: the wheel's line "at foes you can see", as the aim card says (deep16/js/magic.js)
- see it: `deep16/?npc=goblin,goblin,goblin&vs=aurdin:5,lymen:5&lvl=5` -- Aurdin's SPELLS, Magic Missile, then its aim
- judge: his *"says creature in the wheel, foe on the card"*: the two agree (a dark test is the card seat's door)
- commits: branch `grid-1208`, `bec84711`

### 2026-12-08 -- the grid seat grid-1208 -- the mirror double breaks when felled
- built: the Harbinger's mirror double at 0 breaks like glass and is gone, as when he falls first (deep16/js/traits.js TR.onDown)
- see it: `deep16/?npc=harbinger&vs=aurdin:9,vivian:9,barley:9,lymen:9&lvl=9&watch&seed=1&callN=read&rise&fresh=1` (Aurdin's Cone of Cold fells it in round 1)
- judge: his *"double died first and lay there"*: is it gone like glass now
- commits: branch `grid-1208`, `a94fc927`

### 2026-12-08 -- the grid seat grid-1208 -- an area in the air drawn there
- built: an area's point lifted clear of the ground draws its squares edged at that height, in the spell's colour (deep16/js/ui.js overlay)
- see it: `deep16/?npc=goblin,goblin,giantbat&vs=wizard:5,fighter:5&lvl=5&fly&fresh=21c` -- fly the fighter 30 ft up, then the wizard's Fireball, Shift+wheel its point up to him
- judge: his *"looks like it hits the ground - no air squares highlighted"*: does the sphere show up there, the fighter ringed
- commits: branch `grid-1208`, `d7f8e729`
### 2026-12-08 -- the cutter seat recut-1208 (the lanes desk's) -- the see-through pass: 42 figures whose dark cloth went to the navy, re-cut whole
- built: the navy key -- the shared cutters cut these at a navy tolerance of 10 with the drawn ground shadow flooded, not 30 (tools/vivian-sheet.py and tools/doran-sheet.py NAVY_1208; dev/navy-key-1208-check.py finds the fault at game size, 41 of 64 looks RED before, 0 after). Re-cut: Halldor (halldor_p1, halldor_p2), Hedda (hedda_p1, hedda_p2), the sect's blade (sectblade_p1, sectblade_p2), Ragna, Torvald (torvald_p1, torvald_p2), Brann (brann_p1, brann_p2), Ulf, Thyra, Geir, Dagny, Ketil, Gudrun, Asdis, Nellvey's hold pose, Katarina (katarina_p1, katarina_p2), Gennet (gennet_p1, gennet_p2), Ingrith's town figure, Vivian (vivian_p2, vivian_p3), Pyro (pyro_p1, pyro_p2), the trooper (trooper_p1, trooper_p2), the pike trooper, the crossbow trooper, the drill-sergeant's town figure, the dragger, the gate watch, the road patrol, the three dwarf costumes (lamp-keeper, cook, survivor), the knellback, the owlbear, the werewolf.
- see it: `deep16/?gallery&shelf=creatures&rows=sectblade_p2,halldor_p2,hedda_p2,torvald_p2&beside&lvl=3` and `...&rows=ragna_p1,torvald_p1,sectblade_p1,hedda_p1&beside&lvl=3`; turn them round, the N views most (his "particularly noticeable in northern facings"). The rest on their own shelves.
- judge: no see-through pieces in any facing, walks and falls included (his "transparent pieces, like Pyro's heels", "missing pieces ala torvald", "see through pieces"); no dark blot of ground shadow under the feet.
- commits: `c77aebe5`, on main, not on live

### 2026-12-08 -- the cutter seat recut-1208 -- her card's rows no longer flash to standing between views (Katarina's walk and sit, the lamia's robed woman)
- built: the row gallery puts a looping or held row (idle, walk, run, sit, still, ...) on the figure from its first tick; it stood each figure in its idle for a beat between the five views her card plays (deep16/js/show.js SH.HELD_ROWS). Measured: 15 idle frames among each before, none after.
- see it: `deep16/?gallery&shelf=creatures&rows=katarina_p1&lvl=3` (her WALK and SIT); `deep16/?gallery&shelf=creatures&rows=lamia&lvl=3` (her STILL, the robed woman).
- judge: Katarina's walk and sit play through with no flash of her standing with her book (his "keeps flashing to a standing idle, walk did too"); the lamia's robed woman never flashes to the lion form (his "the lamia form is flashing").
- commits: `4835a574`, on main, not on live

### 2026-12-08 -- the cutter seat recut-1208 -- the basilisk's E and W on the floor
- built: its E and W views stand 2 px lower, into the floor (tools/basilisk-sheet.py SINK); the other six facings byte-equal.
- see it: `deep16/?gallery&shelf=creatures&rows=basilisk&lvl=3`, turned to E and W.
- judge: does he still hover side-on (his "looks like he's hovering inches above the floor though")? Say if 2 px is too little or too much.
- commits: `4cf4c989`, on main, not on live

### 2026-12-08 -- the cutter seat recut-1208 -- the drive spear woman's east hand
- built: her E Idle's fist a row shorter round the shaft and the forearm's lower row shaded (tools/folk-costume-sheet.py PATCH); W the mirror. The long forearm is the drawing's: on the dream list.
- see it: `deep16/?gallery&shelf=creatures&rows=folkwoman_drivespear_p1&lvl=3`, turned to E and W, the IDLE.
- judge: does her hand still read freakishly large (his words)?
- commits: `c642fa11`, on main, not on live
### 2026-12-08 -- the cutter seat cutter-1208 (started by the lanes desk) -- the raised ground's faces at 60 and 80 px (art-wanted 115)
- built: the art desk's 40 cells (`faces115_p1`: an earth bank and a rock step at 60 and 80 px, three plain, outer and inner corners, X and Y) laid where a raised square drops 60 or 80 px under the sky -- the Point's south edge a bank, a mountain field's high terraces a step -- and a stub on such a terrace now the rock step's outer corner with the stub lifted onto it, where the code's grey block stood (js/caveart.js CA.ledges, CA.pieces).
- see it: `deep16/?fight=chuul-ladder&lvl=3` (the Point; look at the south edge, squares 3-14 along y 13) and `deep16/?world&fresh&noenc&simple=goblin,goblin,wolf&ground=gray` then R for the grid (the mountain field's terraces; the right end is the tall edge; `&fseed` is not on that door -- headless shots used `field=gray&fseed=1204` through dev/maps-shot.py).
- judge: the tall banks and steps read as the same ground as the 20 and 40 px faces beside them, the corners meet, and no grey block of the code's stone is left at those heights.
- commits: on the branch `claude/cutter-1208-6ea8d9`, not landed (the desk's hashes in PATCHLOG)
- commits: `12e3fca9`, on main, not on live

### 2026-12-08 -- the inn seat inn-1208 (started by the lanes desk) -- the guest floor on the house, the two walking together, the supper, the bays, the child on the stone
- built: (1) the guest floor drawn over the house now stands one storey up by the painted house (36 px, half its 72 px walls -- it was 18, half the code's roof) and the house is drawn only up to it (its roof and upper walls clipped), the floor's outer wall stubs at the tile's outer edge over the house's walls (js/inn.js In.upZ, In.upView, In.upShot; js/innprops.js IP.upCut, IP.upEdge). (2) Gennet and the child walk to the stone together, the child in front, Gennet a step behind in the square the child has left (js/secondact.js A.walkAll). (3) the long table's dishes drawn on its left half too (js/innprops.js THE SUPPER). (4) the bays in the barn drawn behind their stalls' near rails (js/innprops.js THE STALL'S NEAR RAILS, js/ui.js a rider's own depth). (5) the stone no longer drawn over the child's lower left as she stands on it.
- see it: `deep16/?innshow&beat=rite&lvl=3` (the window view, then LET IT BE: the walk to the stone and the child on it; the big room's window at halfway 35,16); `&beat=wagon` for the wagon night's watch from upstairs; `deep16/?innshow&beat=sacfaint&lvl=3` (the waited supper, the long table 21,15 to 26,16); `deep16/?innshow&beat=barn&lvl=3` (the bays at 13,4 and 13,7). Headless stills before and after in `dev/shots/` (inn-rite, inn-supper, inn-barn, inn-stone).
- judge: his *"the wall stubs are way off"*, *"bottom floor is a tile wider all the way around"*, *"roof tiles look wrong compared to floor stub edge"* -- the floor sits on the house, a storey of wall beneath it, no roof past it; *"kid out the door, gennet behind her ... 'pushing' the kid in front of her to the stone"*; *"the dinner isn't rendering on top of the table (on the left side)"*; *"Horses overlapping barn sprites"*; *"kid on stone is wrongfully transparent bottom left corner"*.
- commits: on branch `claude/inn-1208-944bdf`, for the desk to land
### 2026-12-08 -- the soldiering seat (soldiering-1208, started by the lanes desk) -- the pike line with no shields, staged
- built: a show of two beats, the dice pinned (deep16/js/rulesshow.js, the group `pikeline1208`): three Pike Troopers with no shield among them SET PIKES into a line; the paladin walks at it and KEEP BACK holds him off (his save pinned to fail); then he comes 20 ft straight on, his save pinned to pass, the pikes are SET AGAINST THE CHARGE, and the middle trooper calls THE THRUST -- three thrusts, pinned to land. Nothing in the rules changed for it.
- see it: `deep16/?rulesshow&only=pikeline1208&lvl=3` (a show door, kind `rules`; add `&cast=story` and the paladin is Lymen). ENTER plays a beat again, RIGHT the next. His card `eyes-pike-line-1201` was cut as seen 12-05 on his *"no, just a massacre really"* -- the watched fight could not show it; this is the fresh card's door.
- judge: does KEEP BACK read as the line holding him off; does THE THRUST read as the whole line striking at once on one call; are the line's marks on the floor right under the three (his 12-01 *"a pike line should be able to form without any shield guys around and do pike line things"*).
- commits: the branch `claude/soldiering-1208-960113`, not landed

### 2026-12-08 -- the soldiering seat (soldiering-1208, started by the lanes desk) -- a pike that calls FORM UP is in the rank; the call's line faces the foe beside it
- built: a pike who calls FORM UP steps to a rank square and is set by his own call (he was left two rows behind his line when it marched); and where the line a call lays has no foe squarely before it, the front is taken that has one, the nearest first (deep16/js/features.js F.formUpPlan, F.formUp).
- see it: his watched door by its seed, `deep16/?npc=ogre,ogre,ogre,ogre&formation=4,4&lvl=3&watch&seed=2` (kind `foes`): round 1, Pike 1 calls FORM UP and all four pikes stand set behind the four shields, and march with them; round 3, Pike 2's FORM UP faces west, at the ogre beside it.
- judge: his *"mostly, seemed one fella got left out"* -- is every pike in the rank after the first call, and still in it after the MARCH.
- commits: the branch `claude/soldiering-1208-960113`, not landed

### 2026-12-05 -- the field seat (a Code tab, with him direct) -- the ravine's rock in daylight; farms, a ford and a shore (art-wanted 114 pastes 2 and 3)
- built: under the sky the rock is the ravine's -- sunlit walls and stubs with a turf cap, no darkened tiers -- on THE WORLD's mountain, gulch and Rift fields and Web Gulch's strung end; a raised square's faces a rock step (rocky or bare ground) or an earth bank (grass): the mountain's terraces, the Pit road's and the Gnoll Hills' heights, the Point (js/caveart.js CA.daylit). A farms field's rough grass is plots of furrows with grain, cabbage and stubble; a lake field's dry edge by the water shingle; where the road crosses a stream along x, a moving ford (js/openroad.js, js/outdoorrock.js).
- see it: `deep16/?world&fresh&noenc&simple=goblin,goblin,wolf&ground=farms` (and `&ground=lake`, `&ground=gray`, `&ground=gulch`), R for the grid; `deep16/?fight=ettercap&lvl=3` (Web Gulch), `deep16/?fight=southroad&lvl=3` (the Pit road's hills), `deep16/?fight=chuul-ladder&lvl=3` (the Point); the ford on a road fight where the road crosses a river. He has seen none of it; the field seat looked at farms, lake and Web Gulch in a browser.
- judge: the ravine's rock and its turf caps read as daylight rock; the banks and steps as the ground's own edges; the crops and stubble as farmland; the shingle as a shore; the ford moving across the road.
- commits: `85cee927`, on main, not on live

### 2026-12-05 -- the field seat (a Code tab, with him direct) -- boulders and scree on the road fields (art-wanted 114 paste 1)
- built: the art desk's boulders, shelves and scree cut (`outdoorrock_p1`, `scree_p1`) and laid on THE WORLD's road fields: every rock square inside a field a boulder (two side by side at one height a shelf), slate on the black mountains and the Rift, granite elsewhere, its top fading while one stands behind it; every rough square the scree of its ground (js/outdoorrock.js).
- see it: `deep16/?world&fresh&noenc&simple=goblin,goblin,ogre&ground=gray` (and `&ground=black`, `&ground=rift`; `&ground=hills` for grass scree), FIGHT for the simple fight, R for the grid. He has seen headless shots on the reading page (`the-lab/road-fields-2026-12-05/`, section 4), not the game.
- judge: the boulders sit on their squares and read as rock in the way; the top's fade when someone walks behind one; the scree reads as rough footing.
- commits: `4300b4b8`, on main, not on live

### 2026-12-05 -- the field seat (a Code tab, with him direct) -- the mountain's side climbs (his "B")
- built: on a mountain road field the rows between the two lines and the mountain's rock climb a step (2.5 ft) a row, to four, stairs anyone can walk; the lines' band level a step up; the near side a step down to the ways out; the grid and the simple fight's ISO; ACROSS and every other ground flat; the simple fight seats every foe on the level band (js/world.js W.mountainSide, js/simple.js S.seat).
- see it: `deep16/?world&fresh&noenc&simple=goblin,goblin,wolf&ground=gray` (or `&ground=black`), FIGHT for the simple fight, R for the grid; a stone giant: `&simple=stonegiant,goblin,goblin`. He has seen headless shots and three mocks on the reading page (`the-lab/road-fields-2026-12-05/`, section 3), not the game.
- judge: the terraces read as the mountainside the road climbs along; the step down on the near side; the step faces (the caves' stone until art-wanted 114 page 3).
- commits: `b11413d6`, on main, not on live

### 2026-12-05 -- the field seat (a Code tab, with him direct) -- the mountain one side, the ravines two walls, Web Gulch without stalactites
- built: THE WORLD's road fields by his word: a mountain field's far side is the mountain (rock 85 in 100), its near side and the simple fight's ends open rough ground; a gulch and the Rift keep walls on two sides, their ends open in the simple fight (js/world.js FIELD_SIDE). Web Gulch's strung end (the single-fight map) hangs no cave stalactites (data/maps.js gulch `caveArt.outdoor`; js/caveart.js CA.sceneOf keeps its stalagmites and floor webs drawn).
- see it: `deep16/?world&fresh&noenc&simple=goblin,goblin,wolf&ground=gray` (and `&ground=black`, `&ground=rift`, `&ground=gulch`), FIGHT for the simple fight, R for the grid; `deep16/?fight=ettercap&lvl=3` for Web Gulch. He has seen headless shots of all of these on the reading page (`the-lab/road-fields-2026-12-05/`), not the game.
- judge: the mountain reads as one side of the road; the ravines' two walls; the strung end's back wall without the hanging stones.
- commits: `b23b2f78`, on main, not on live (the mountain's slope comes with the next entry)
### 2026-12-05 -- the fixes seat fixes-1205 -- a hero who runs for its life stays away, or fights
- built: a hero the AI pulls out of reach for its life stays out of reach (runs again if one comes up beside it, its own potion, a shot or a spell from where it stands, the Dodge) till healed above the line; with nothing to mend it, or the last one up, it fights (deep16/js/tactics.js TX.awayTurn, TX.mendFor)
- see it: a watched Pocket DM fight with a hero low and a healer standing -- the Fare Home's ninth (the Shambling Mound) at the run's end
- judge: his FIGHT 9 -- Bruin ran, then dashed back in, by turns: does the one who runs now stay away till healed, and the one with no healer fight
- commits: branch `fixes-1205`, `4ed50842`

### 2026-12-05 -- the fixes seat fixes-1205 -- the dancing lights drift
- built: moving the dancing lights (the bonus action) glides the four square by square to the new point, the light with them, with no cast pose or cast sound (deep16/js/magic.js)
- see it: Aurdin's Dancing Lights in the Guano Galleries' dens, or `deep16/?npc=goblin&vs=wizard:4:human&lvl=4` -- cast it, then move it next turn
- judge: his *"dancing light 'drift' looks like a new cast in a new spot"*: does it read as a drift now
- commits: branch `fixes-1205`, `c2a9244e`

### 2026-12-05 -- the fixes seat fixes-1205 -- a friend's item behind a big foe
- built: an item for a friend (a Simples, a Bat-Wing Pie) picks the friend the mouse is on where a big foe's figure is drawn over them, as Lay on Hands does (deep16/js/ui.js foeWanted)
- see it: the Guano Galleries' dens, a giant bat beside the party -- an item at a friend behind the bat's figure
- judge: his *"friendly item targeting behind bats"*: does the click take the friend
- commits: branch `fixes-1205`, `8b07ca28`

### 2026-12-05 -- the fixes seat fixes-1205 -- the webbing on a friend, by the mouse
- built: under MOVE, a click on a friend held by the webbing, a dragger's net or a roper's tendril, within the hero's reach, strikes it; the friend's tooltip names it ("the webbing on ... in reach: a click strikes it") and the square is outlined red (deep16/js/ui.js bindOn)
- see it: the ettercap's door, `deep16/?npc=ettercap,giantspider&vs=fighter,cleric,wizard,rogue&lvl=3` -- a friend webbed, the fighter beside them, the mouse on the friend
- judge: his *"you can't mouse-over the web to select as target and have to go to the attack from the wheel to target it"*: does hovering show it, and does the click cut it away
- commits: branch `fixes-1205`, `a8ac2815`

### 2026-12-05 -- the fixes seat fixes-1205 -- the Flaming Sphere's way, dotted
- built: MOVE THE SPHERE dots the way to the gold square under the cursor in gold, as a hero's MOVE; RAM's way in too; the card says a diagonal is 5 ft (deep16/js/grimoire.js sqPrompt, ui.js overlay)
- see it: a wizard with Flaming Sphere up, `deep16/?npc=goblin,goblin&vs=wizard:5:human&lvl=5` -- the bonus action, then the mouse over the gold squares
- judge: his *"it doesn't do the pathing so you can't tell how it's going to roll"*: can he tell how it will roll
- commits: branch `fixes-1205`, `f897b436`

### 2026-12-05 -- the fixes seat fixes-1205 -- the lake's thing turns on the one who struck it
- built: struck while it holds Gennet, the thing in the lake keeps her and its free pincer goes at the one who struck it, as its card says (deep16/js/secondact.js A.turned, ai.js the claws' `turnedOn`)
- see it: the Halfway Inn's lake at night, its take -- strike it once it has her in its claw; its next turn
- judge: his record's R3, *"It turns on Lymen."* then never Lymen: does the pincer go where the line says
- commits: branch `fixes-1205`, `f5574b17`

### 2026-12-05 -- the fixes seat fixes-1205 -- a self-cast keeps the facing
- built: a spell cast on oneself (Shield of Faith, Healing Word) leaves the caster facing as she was; it turned her south (deep16/js/battle.js faceTo, magic.js cast)
- see it: Katarina casting Shield of Faith on herself, facing anything but south
- judge: his *"does she face south when self casting (vs whatever she was facing at start of turn)?"*
- commits: branch `fixes-1205`, `ec826a1f`

### 2026-12-05 -- the fixes seat fixes-1205 -- a held ready and Shield
- built: the SHIELD? ask says "the readied Burning Hands goes with it"; cast, the ready is let go with a card; a ready whose reaction went elsewhere is let go at its next trigger, said (deep16/js/battle.js readyLetGo). A held ready still asks for the next foe's walk (benched)
- see it: his card's door (`eyes-ready-once-1201`), two goblins against a wizard with Burning Hands readied -- HOLD for the first, CAST SHIELD on its blow, then the second walks up
- judge: his *"the second goblin didn't trigger the held ready?"*: does the game say why now
- commits: branch `fixes-1205`, `6b32aaa2`
### 2026-12-05 -- the heels cutter (heels-1205) -- Pyro's walks whole, and his fall and prone on the ground
- built: Pyro's fight sheet `pyro_p2` re-cut: the walk in all eight facings with both legs and both boots whole (the dark greaves had been flooded away as page navy); the fall's lying frames and the prone stood on his body, not on the dropped maces, which now lie in front of him under the ground line (tools/pyro-fight-sheet.py, tools/doran-sheet.py; checkpoint dev/pyro-heels-1205-check.py)
- see it: his card's door, `deep16/?rows=pyro_p2` (L or R to the WALK, HURT, PRONE or GETUP row, `,` `.` to turn him, E to play) -- or a show of him walking up and going down, `want=walk,hurt,prone,getup`, `&lvl=3`
- judge: his words on the 12-03 cut, *"there's invisible feet (pieces missing) on the walks, at least N and SE - he's floating in the air on north prone if not others"*: are both feet whole on every walk (N and SE first), and does he lie on the ground in the fall and prone, every facing
- commits: branch `heels-1205` (the desk lands them)

### 2026-12-05 -- the lanes desk -- fire at the ettercap's webbing, after the crash
- built: Fire Bolt aimed over a webbed friend no longer breaks the fight; the webbing's own card (HP, AC, immune, vulnerable, the friend's DC to break free) shows while aiming or on a right-click (deep16/js/ui.js inspect, thingLines; mode web1116 check 6)
- see it: the ettercap's door, `deep16/?npc=ettercap,giantspider&vs=fighter,cleric,wizard,rogue&lvl=3` -- a friend webbed, then FIRE BOLT over them
- judge: his third question there went unanswered, *"Does fire burn the webbing away? No: undefined reading of join - fight broke"*: does the bolt burn it away and free them
- commits: `5e8183e9`

*(Nothing waiting before this entry. The second card seat of 2026-12-04, before the chaser ship, carded the field seat's entry: `eyes-field-woods-1204`, `eyes-field-bog-1204`, `eyes-field-farms-1204`. The first, before that day's ship, carded the seven entries that stood here: one card, `eyes-module-remove-1204`; the other six were the card system itself -- THE ASKING, THE MOMENT, the reel, the portraits, the glide, the cast and the card set -- which every card he answers now shows. PATCHLOG names them.)*
