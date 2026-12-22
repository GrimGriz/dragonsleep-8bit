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

### 2026-12-21 -- solskaft-1221 -- the cistern room: the mouth over the tank, the arch whole
- built: the conduit's mouth is high in the wall over the tank and pours into it, the runnel gone; the bricked arch shows whole, set into the full wall left of the tank; no bare black above either (`deep16/js/skart.js` WA.cisternWall)
- see it: `deep16/?roam=solskaft_cistern&hour=10&lvl=3`; walk to 2,2 for the light on both
- judge: does the water read as pouring from the wall into the tank; does the arch read as cut in the wall. His words: *"that thing on the left has open black above it and it looks like it should be above the water and pouring into it"*; *"brick cut and the other thing are low appearing and the cut is half a sprite?"*. The arch is the desk's lean, not his ruling
- commits: branch `claude/solskaft2-1221`; bench `cistern1221`
### 2026-12-21 -- works-1222 -- the falls-works redrawn
- built: his eight redrawn pages in place of 139's: the head trough and its catch, the two sluices, the west wheel and the hoist on 3 x 3 squares, Ragna's wheel with its stamps beside it on 2 x 3, the tail pits' gratings under the wheels (`tools/sk1222-sheet.py`, `deep16/js/skart.js` WA.FALLSLIST, `solskaft.js` SK.WROWS). A party behind a turning wheel shows its outline
- see it: `deep16/?solskaft&beat=falls&lvl=3` -- the works from 19,9; floor `solskaft_garrison`: the west wheel 11-13,2-4, the catch 17-18,1, Ragna's wheel 20-21,6-8, the hoist 22-24,2-4
- judge: do the wheels stand on their squares; does the water run unbroken, launder to trough to chute to wheel; does each wheel turn smoothly and with its water; does Ragna's wheel fit its place. His words: *"isn't aligning to tiles properly"* (the west wheel), *"it feels like something more than 5 ft wide crammed into a 5x10 footprint"* (Ragna's), *"I'm having the art desk do a redraw based on how these were laid out"*
- commits: the branch `claude/works-1222`; bench `skfalls1222`
### 2026-12-21 -- road2-1221 -- the hung roper reels them up into the air, and they fall
- built: the roper by the bridge pulls each one it holds up to 25 ft straight toward it, off the deck or up off the floor, and they hang there on the tendril; when the grip ends, however it ends, they fall, 1d6 a 10 ft and prone. The camera goes with the ones pulled (`deep16/js/ai.js` reelUp, `deep16/js/battle.js` tendrilDrop)
- see it: `deep16/?fight=hwroper&watch&seed=1&lvl=6` (watched: three go up at the roper's turn in round 1, Barley breaks free and falls in round 2)
- judge: does the pull read as going up into the air; do the held ones read as hanging, not standing; does the fall read as a fall. His words: *"I thought it would pull things to it, up in the air, and they'd take fall damage and it'd be a giant pain in the arse"*
- commits: this entry's own; bench `roadreel1221`

### 2026-12-21 -- road-1221 -- the roper hangs from the roof by the bridge
- built: the spire is gone; the roper hangs upside down out of a root of stone a pace off the deck's west edge, its tip level with the deck, before the fight and through it; dead, it drops. The west floor stays under it (`deep16/js/highway2.js` HW.hangRoper, HW.hangRoot)
- see it: `deep16/?roam=hw_causeway&at=21,28&face=0,-1&hour=10&lvl=6&fresh=1221rp` (the stalactite, up the bridge on the left); the fight is `deep16/?roam=hw_causeway&at=21,34&face=0,-1&hour=10&lvl=6&guest=pyro&fresh=1221rf`, one step up the road and CROSS THE BRIDGE
- judge: does it read as hanging from the ceiling; in the fight, do its tendrils read as coming from there. His words: *"I was thinking we'd hang it from the ceiling not put floor under it"* (`eyes-hw-bridge-fight-1220`, cut)
- commits: `0fc3e60a`; bench `road1221`, `hwbridge1219`

### 2026-12-21 -- road-1221 -- the ledge from below: rope or climb
- built: from the cavern's floor the ledges near the party are edged in gold, an arrow over the one they stand under; a click on the ledge or its wall walks them to its foot and E there is "the ledge overhead: rope or climb"; THE LEDGE offers THROW THE GRAPPLE (no roll) or CLIMB BY HAND (Athletics, DC 22 the bridge, 18 the rim; a miss is a fall). In the fight the Rope & Grapple takes the ledge or its wall under the mouse (`highway2.js` THE LEDGE, `ui.js` UI.ropePick)
- see it: `deep16/?roam=hw_causeway&at=24,26&face=-1,0&hour=10&lvl=6&flags=roperDead&fresh=1221lg` (the bridge; E), `deep16/?roam=hw_causeway&at=38,24&face=1,0&hour=10&lvl=6&flags=roperDead&fresh=1221rm` (the rim)
- judge: can he see the ledge and tell what to do; does the rope take them up; does the climb. His words: *"can't seem to 'see' the ledge to throw the grapple?"*, *"couldn't figure out how to do"*
- commits: `0fc3e60a`; bench `road1221`

### 2026-12-21 -- road-1221 -- Ingrith sets the way
- built: she walks her own road (to the cut seal; after it, First Lamp) and the party follows her with nothing pressed; a click or an arrow breaks off and she waits where she is; E or a click on her follows again. (`highway.js` THE WAY IS THEIRS)
- see it: `deep16/?roam=hw_lamp1&at=19,12&hour=7&lvl=3&flags=sealCleared,ingrithMorning,ingrithWalks&guest=ingrith&fresh=1221way` -- press nothing, she sets off after about three seconds
- judge: does she lead and the party follow; is breaking off and following again plain. His words: *"yeah, but leading shouldn't be directed by the player"* (`eyes-hw-ingrith-leads-1220`, cut)
- commits: `0fc3e60a`; bench `road1221`, `hwbeats1209`

### 2026-12-21 -- road-1221 -- the king follows the party
- built: Pyro walks a square behind the party on the road and sets no way; with Ingrith walking too, she leads and he comes on behind (`highway.js` THE KING FOLLOWS)
- see it: `deep16/?roam=hw_causeway&at=21,40&face=0,-1&hour=10&lvl=6&flags=roperDead&guest=pyro&fresh=1221kf` -- walk up the bridge and back
- judge: does he read as following and watching them. His words: *"pyro can follow rather than lead the party, he's weighing them"*
- commits: `f21b52e3`; bench `road1221`

### 2026-12-21 -- road-1221 -- the barrack-cut's cut wall
- built: with the party in the barrack-cut, the seal-ledger's slate goes with its cut wall and the spout keeps its basin alone; both come back outside (`highway.js` HW.sealHung)
- see it: `deep16/?roam=hw_lamp1&at=8,12&face=-1,0&hour=17&lvl=6`
- judge: does anything still hang on no wall near 14,11. His words: *"No: 14,11"* (`eyes-hw-lamp1-kit-1219`, cut)
- commits: `0fc3e60a`; bench `road1221`

### 2026-12-21 -- solskaft-1221 -- the garrison's fight on the funerary's floor
- built: TAKE IT at Asmund's niche brings the drill-sergeant and four troopers off the stair onto the squares the party stands on; no field, no prompt. The slabs can be climbed and crossed while the fight lasts (`deep16/js/solskaft.js` SK.floorFight, SK.tombs)
- see it: `deep16/?solskaft&beat=asmund&lvl=5`, by his hands: E, TAKE IT
- judge: does it fight well on the tiers; do figures on the slabs read. His words: *"yes - but why is the garrison's fight not a roam-fight?"*
- commits: `9a7563aa`; bench `solskaft1221` 1

### 2026-12-21 -- solskaft-1221 -- the night crew caught, and fought where they stand
- built: the view moves to the four at the pried niches for the catch, and back to the party after LEAVE; CHALLENGE THEM is fought on the funerary's floor, the slabs climbed (`deep16/js/solskaft.js` SK.crewScene, SK.camOn)
- see it: `deep16/?solskaft&beat=nightcrew&lvl=5`, by his hands: walk south down the hallway, then CHALLENGE THEM. The narrator's box covers part of Hask, the nearest of the four
- judge: are the four on the screen as the words come; does the climb over the stones read. His words: *"cam could move to the crew"*, *"this should be a roam fight, climbing up stones maybe"*
- commits: `9a7563aa`; bench `solskaft1221` 2, 3

### 2026-12-21 -- solskaft-1221 -- Audun's niche found, and the clicks on the tiers
- built: his shield lies on his slab till it is taken; a niche under the mouse is ringed and named; a click takes a niche only where its slab is drawn (before, it answered up to three walks behind the slab and sent the party there); E beside a niche names whose it is (`deep16/js/solskaft.js` SK.nicheClick, SK.drawShield)
- see it: `deep16/?solskaft&beat=shieldkept&lvl=5`, by his hands: walk off down the tier, come back by clicks, click the shield
- judge: can he find Audun's niche; does click-to-move go where he points. His words: *"I don't know that I could find it - see how weird the click to move was working as well"*
- commits: `9a7563aa`; bench `solskaft1221` 4, 5

### 2026-12-21 -- the seat fields-1221 -- the road fights' roads, the bog's reeds, the farm's woodstack
- built: a road wagons use is three squares wide with its ruts a wagon's wheels apart, on every ground, on the grid and in both simple views; a track (the Castegut road, the Galleries road, the feed track) stays narrow and has no ruts (`deep16/js/world.js` W.wagonRoad, `deep16/js/openroad.js` OR.ruts). Reeds stand along the edge the water is on (`deep16/js/plants.js` PL.edgeAt). A farm field has one stack of three woodpiles in its far fence, and no others (W.woodStack)
- see it: `deep16/?world&fresh&noenc&simple=goblin,goblin,wolf&ground=woods`, then the same with `ground=bog` and `ground=farms`: FIGHT (E) is the simple fight, R the grid. On the farm the stack is on the far fence, the upper right edge of the field. The track: the woods door with `&at=8,10` added, R
- judge: does the road read as one a wagon uses; do the reeds follow the water's edge; does the one stack make sense where it is. His words: *"5 foot with ruts in it seems smaller than a wagon road - and if not wagons probably no ruts"*, *"they are centered in their tiles not at the waters edge or anything"*, *"an awful lot of them all random around in a way that doesn't make sense"*
- cut rows these answer: `eyes-field-woods-1204`, `eyes-field-bog-1204`, `eyes-field-farms-1204`
- commits: `359736ad`; bench `fields1221` 1 to 3

### 2026-12-21 -- the seat fields-1221 -- the party seen everywhere in the inn's barn
- built: a stall goes see-through while it hides the token or the token stands in it, and so does a bay standing over it; the bays now take their whole stalls, where the token could stand inside the horse (`deep16/js/innprops.js`, `deep16/js/inn.js`, `deep16/js/ui.js`). The barn's layout is as it was
- see it: `deep16/?innshow&beat=barn` -- walk the aisle from the door (14,6) to its west end, and into the stalls at 7,4 and 9,7. By his feet, not a glide: it shows only with the party there
- judge: can he always see the party as it walks; is a whole stall going faint too much. His words: *"given the places the party token can move - it doesn't seem party token visibility has been taken into consideration"* (`eyes-barnstalls-1110`, cut)
- commits: `359736ad`; bench `fields1221` 4

### 2026-12-21 -- grid-1221 -- Fireball's half-sphere, and its blast in every layer it showed
- built: the preview draws the skin of a stepped half-sphere, each 5-ft layer by its middle (45, 45, 29, 9 squares; the top layer was 21); the blast burns the layers the preview showed, out from the point it was aimed at, up as across, on the ground and lifted. Every area with heights does the same (Web a cube; a cone on a floor of heights); a cone or a ground zone on a flat floor burns the floor as before. Who is caught did not change (`deep16/js/ui.js` areaLayers, `deep16/js/fx.js` FX.bloom, FX.skin)
- see it: `deep16/?npc=goblin,goblin&vs=wizard:5&lvl=5`, by his hands: FIREBALL, look before casting, then cast; once on the ground, once lifted 10 ft (Shift+wheel). Not opened as a watched scene
- judge: does the stack read as a half-sphere now; does the fire fill it. His words: *"looks more like a column and actually firing only seems to do the floor"* (`eyes-area-heights-1208`, cut)
- commits: `da7091b1`; bench `grid1221` A1 to A4 (the layers, the squares that burn, who is caught)

### 2026-12-21 -- grid-1221 -- the Harbinger's double breaks like glass
- built: the double's own figure stands with cracks running over it, then comes apart into its shards, which fall and glint on the floor; it starts once the cone has cleared, and the fight waits on it, about a second and a half (`deep16/js/fx.js` FX.glass, `traits.js`)
- see it: `deep16/?npc=harbinger&vs=aurdin:9,vivian:9,barley:9,lymen:9&lvl=9&watch&seed=1&callN=read&rise` -- the Cone of Cold is in round 1, about 25 s in
- judge: does the double break like glass. His words: *"the text says he did though"* (`eyes-mirror-glass-1208`, cut)
- commits: `da7091b1`; bench `grid1221` B1

### 2026-12-21 -- grid-1221 -- the gorgon's charge, in round 1
- built: the gallop plays only for a run that ends in the Gore; a run to a square to breathe from is a walk (`deep16/js/battle.js` Battle.chargeGait)
- see it: `deep16/?npc=gorgon&vs=wizard:3&lvl=3&watch&seed=31` -- the gorgon acts first: the gallop about 5 s in, the Gore for 12, the wizard KNOCKED DOWN, and its Hooves on him for 21, all in its first turn
- judge: the gallop as the charge coming; the Hooves following the knockdown as one beat. His words: *"either it didn't do it, or the charge didn't result in damage"*, *"didn't see that happen"* (`eyes-gorgon-trample-1220`, cut)
- commits: `da7091b1`; bench `grid1221` C1 to C3, `bestiary1219` J

*(No entry for the rest of grid-1221's work: the vampires' Grapple and second attack, Wild Shape's web and speed, the hold save, the log's words, the centipede's poison and the record's feet are rules a bench reads, `grid1221` D to I.)*

### 2026-12-21 -- the seat ai-1221 -- the crawlers off the wall, re-cut to his note
- built: a crawler on a wall with its prey below climbs down the face it hangs on, hands on the stone the whole way (it went over the lip and back down; the climb down was drawn standing). One a hero can see comes down and acts that turn; an unseen one may still wait. An ettercap throws its Web from the wall (`deep16/js/ai.js`). This fight is now much shorter than the one he saw: all four are on the fighter in R1, and he is down in R2.
- see it: two doors, each in round 1.
  - the four off the wall: `deep16/?npc=spiderswarm,spider,vampirespawn,vampire&vs=fighter:3&lvl=3&map=crawlwalls&partyat=9,9&watch&seed=1210` (his card of 12-19, the same seed): the spawn first, then the swarm, the spider and the vampire.
  - the web from the wall: `deep16/?npc=ettercap&vs=fighter:3&lvl=3&map=crawlwalls&partyat=9,11&watch&seed=7`: the ettercap's first act, and it lands.
- judge: does each one's way down the wall read right; does a crawler he can see acting at once play well; does the ettercap webbing from its perch read right. His words of 12-20: *"they climb up to the top and then climb down, it's weird. Sitting there not doing anything when they aren't hidden is weird too"*
- no card wanted (mode=ai1221 answers them): the wolf spider's bite before its hide, the web in normal range, Lymen's and Vivian's blank turns, Pyro's second mace on a watched fight.
- commits: `d7b3c36d`

### 2026-12-21 -- the cutter cut-1221 -- the road's costumed dwarves have idles of their own
- built: `pt_dwarf`'s `trooper`, `cook` and `lampkeeper` rows are six frames each, the art desk's 141 paste 1 (`tools/portrait-sheet.py`): the trooper looks aside and blinks, the cook snugs his apron, the lamp-keeper wipes and checks his thumb.
- see it: First Lamp (`hw_lamp1`), E on the cook (5,10), the lamp-keeper (16,10) and a trooper (21,15), each talking on the open screen; door not tried. Or the reel / portraits show on `pt_dwarf`.
- judge: does each keep his own face and clothes and move; any hop or colour flash when the loop comes back to its first frame. His words of 12-11: "Does each of First Lamp's people keep his own face, first line to last? No: you fixed it by turning the idle animations off? come on..."
- commits: `59f07e9c`

*(Nothing waiting before this note. THE CARD SEAT OF 2026-12-20 (cards-1220, before the ship of 12-20, on his "leans on the open question, cards, ship, then close") went through the 11 entries that stood here, of 12-19 and 12-20: 10 cards and no scene -- the bridge on its arches with its stone face and the west floor, glided at level 3, and the thing on its spire by his hands at level 6 (the roper's question with it, his "3 - we'll find out when I do the cards"); the wheels' crossings with the king leading, First Lamp's circle shown, Ingrith leading and the sealing, all by his hands at level 3; Ulf's word to Ingrith with her morning on the simulator (r-ulf-ingrith-1220); the gorgon on its show (seed 7) and its Trampling Charge in a watched fight (seed 2); the panther's pounce and bonus Bite on its show (seed 3); the Line Guard's shield on the reel. Benched, no card: a click on the bridge's deck and in First Lamp's bay (hwbridge1219 check 7); "any prone target" and "one already down, no save" (bestiary1219). Cut as moot: eyes-hw-bridge-1219, eyes-hw-bridge-fight-1219, eyes-panther-1219, eyes-hw-scouts-1209, eyes-words-ingrith-morning-1209 (and the REVIEW row r-ingrith-morning-1209). Each named in `the-lab/desk-1219/cards-1220-report.md`.)*

*(Nothing waiting before this note. THE CARD SEAT OF 2026-12-19 (cards-1219, before the ship of 12-19, on his "pick up at 7:31 and get what's been built to main then live") went through the 20 entries that stood here, all of 12-19, and the AI seat's on `claude/ai-1219` (the crawlers off the wall, re-cut to his "I'd make it have evidence the someone it is seeing has a ranged attack (it doesn't know unrevealed game mechanics)"): 26 cards and no scene -- the death dog, the panther and the medusa on shows of their own (castall1204 GREEN at seed 1, the medusa's gaze staged by the show); Barley's twin strike and the density pilot (one ask, his "memory cost are leaning me against the pilot"); the bridge over the great cavern and its fight by his hands, the old seal, Gudrun on her stool, the warden's wheel by his hands and Thyra's words on the simulator, First Lamp's ropes and kit, all at level 6; Asmund's niche by a click, the garrison's ladders, the catwalk's ladders then its panes (his "6 - card it after #1"), the cistern walked to and its water, the orchard's trees, the wagon yard, the supper's yield by his hands; the half-elf man's neck (him alone in the gallery, N in the reel), the basilisk's feet, the vampire's forms, two cards of faces; the crawl along a face by his hands, and the crawlers' hold watched (its card waits on the AI batch landing). Benched, no card: the garrison stores' Gulch Silk and Dome Whorl (solskaftinn1219 check 5), the sleepers' line (check 7). Cut as moot: eyes-solskaft-cistern-1211. Each named in `the-lab/desk-1219/cards-1219-report.md`.)*

*(Nothing waiting before this note. THE CARD SEAT OF 2026-12-11 (cards-1211, before the ship of 12-11, on his "it is" to the desk's "Is that your word to card-seat and ship to live once the orchard is placed?") went through the 7 entries that stood here, of 12-10 and 12-11, the two HELD on his 12-10 word among them: 24 cards and no scene -- Sólskaft as art-wanted 139 drew it (the falls-works, Ragna's wheel and the covenant's water, the garrison, the cistern's mouth, the orchard and its gallery; the two older Sólskaft entries folded into them where 139 had not superseded them); the fresh breach drawn (art-wanted 126), the delve's first two asks made fresh, Second Lamp's slab; the night crew and the sack's gate by his hands at level 5 (his "party will be level 5"), the Door-Shield with no warrant, Hask's words on the simulator; the drained stair's twelve DRAFT scenes as the simulator's words. Cut as moot: eyes-hw-delve-1210 (its third ask judged the stand-in hole). Benched, no card: every placement, path and flag the entries named (skworks1211, skmap1211, hwbreach1211, hwdelve1210, nightcrew1210). Each named in `the-lab/card-seat-2026-12-11/summary.md`.)*

*(Nothing waiting before the two HELD entries above. THE CARD SEAT OF 2026-12-10 (cards-1210, before the ship of 12-10) went through the 14 other entries that stood here, of 12-09 and 12-10: 26 cards and no scene -- First Lamp's bay dressed and drawn, and its people and rooms; Second Lamp, its four words on the simulator, the wheel; the fresh breach and its two bulettes; the causeway and the roper; Silverton turned; the Crawling Walls, the cling on its faces and the perch rule; Sólskaft stacked (the garrison, the works, the orchard, the catwalk, the guardroom's stair) and Pyro's words over the street; and the fold of 12-10's four card's-fault rows made fresh (the wall walk on the Crawling Walls, the vampire's and the spawn's bite on a held fighter, Willem's walk on the gallery). Cut as moot: eyes-solskaft-works-1208, -garrison-1208, -orchard-1208, eyes-hw-lamp1-1209. First Lamp's story (road-1209) had been carded by the 12-09 seat and was back on the list: cut, its cards stand. Each named in `the-lab/card-seat-2026-12-10/summary.md`.)*

*(Nothing waiting before the entry above -- HELD by the card seat of 2026-12-09 (cards-1209, before the ship of 12-09), given its door 2026-12-10. That seat went through the 16 entries that stood here, of 12-08 and 12-09: 28 cards and one scene -- the bulette like a shark (seed 22 at level 3, the fix's), the spiders on the wall (a door switch `&hang=` built for it, mode=cards1209), the wall walk by his hands, the spider and the swarm (one scene), the vampire (its show and its forms on the gallery), the spawn; Solskaft's end as words on the scene simulator (Pyro's sending, the gate watch's bar, the muster, Solskaft shut) and Asmund's hammer as a hands door; the road: the breach, the camp's fight and the scouts with Ingrith, the Grick Den and its fight, the great cavern, First Lamp grey, its circle and Pyro, its six talks, the journal's two missions. Closed on the walked-past rule: the highway's mouth and the squad (his walk of main, the pane's plays of 2026-12-09T18:31Z and 18:35Z; his notes went to the road seat: the exit squares). Benched, no card: Brann and Hedda into the party (solskaftend1209 check 4), Solskaft shut (check 5), the bulette off the road (bulette1209), the wall bite's spot and frame (clingbite1209), the face walk's cost (wallwalk1209), the road's randoms (hwrandom1209), Ulf's portrait wired (hwlamp1209; his face asked with the road's twelve). Not carded now on the desk's word: the Solskaft dialog scenes' format (his 12-09 note on the gate; its fix ships next time). Each named in `the-lab/card-seat-2026-12-09/summary.md`.)*

*(Nothing waiting before the entry above, the bulette's, kept for the next ship. THE CARD SEAT OF 2026-12-08 (cards-1208, before the ship the lanes desk is preparing) went through the 41 entries that stood here, of 12-05 to 12-08 (the last five on its later turns: the drawn waterworks of art 117, folded into the five Solskaft cards as its entry asks; Solskaft's water with the covenant's channel, five place cards; QUICKENED, mode=quicken1208's, no card; the bulette to the death, carded and taken out again, its entry kept above with the seat's finding; the four asleep in bed, one card) -- the field seat's four, the fixes seat's eight, Pyro's heels, fire at the webbing, the inn's two, the soldiering seat's five, the grid seat's ten, the two cutters' five: 32 cards, and 15 things a gate bench already answers left as benches with no card; the other see-through figures are held by the cutter's own check (each named in the eyes lane's 12-08 card-seat section and in `the-lab/card-seat-2026-12-08/`). Not carded, no door stages it: the webbing's hover under MOVE (its click is benched), the ford, the HELP and FREE NET greens.)*

*(Nothing waiting before this entry. The second card seat of 2026-12-04, before the chaser ship, carded the field seat's entry: `eyes-field-woods-1204`, `eyes-field-bog-1204`, `eyes-field-farms-1204`. The first, before that day's ship, carded the seven entries that stood here: one card, `eyes-module-remove-1204`; the other six were the card system itself -- THE ASKING, THE MOMENT, the reel, the portraits, the glide, the cast and the card set -- which every card he answers now shows. PATCHLOG names them.)*

### 2026-12-21 -- the lanes desk -- the supper's fight ends with the Waterbys alive
- built: a melee blow that would kill Doran or Gennet at the supper leaves them at 1 and yielding (`js/battle.js` hurt, `spared`; `js/secondact.js`); a shot or a spell still kills. The rule itself is benched (`spared1221`)
- see it: the supper's fight, sacrifice night, the door of his card `eyes-sacrifice-full-1112`, won by blade
- judge: after a yield, does Gennet's portrait face Elsbeth at the look? (asked on that card and not answered: *"killed doran with a crit..."*)
- commits: `fd53cd80`

