# The plan -- hw_leg3's shut north end to Deepholm's door

`room:` the briefing seat, a cloud seat, started 2026-12-23 01:52Z. BRIEF.md binds this file. **Ruled** means Griz said it and the repo holds it; **built (8-bit)** means the first game played it that way; **lean** is this seat's, for his overrule. Every new place, person and line is a draft (RULED 09-24, the drafts stand).

## The way at a glance

```
Second Lamp
  hw_leg3        (built) the grimlocks' opening, the General's Cut
  hw_ncut        the made road past the north cut -- hw_pinned -- hw_nest -- hw_giantcut -.
  hw_sealroad    the last stretch below Third Lamp; the third seal ---------- hw_gallery -'
  hw_lamp3       THIRD LAMP: held, then taken, then ours       hw_gallery -- hw_drowhold
                                                               -- hw_deepway -- hw_fortfoot (the Warded Fort, cave side)
  hw_deeproad    leg four: the drow's fallback line
  hw_blackwater  the causeway over the black water
  hw_madecut     the made road, the troll hole, the cut that stands up
  hw_door        DEEPHOLM'S DOOR
```

**Directions, kept as built:** the grid's north is toward Deepholm. The road's "south side" is the WEST wall (js/highway3.js), so its "north side", and the north cut, are the EAST wall. An 8-bit road map turns onto the grid by: grid x = (its last row) - row; grid y = (its last column) - column.

**The story's order** (RULED 10-14, 15:22 and at the close; road-legs.html leg two and leg three, PATCHLOG "The spine re-cut"): the king and the four come on Halldor pinned and get him out; the wounded go home by the lamp's circle; in Solskaft the king gives them "just the thing" and Halldor petitions; the brood; at the first rest after it, survivors of Third Lamp; the muster; the raid; the drow's way; leg four; the door.

**The one idea the new pieces hang on (lean).** The nest, the giant's cut, the Cocoon Gallery and the drow's way are ONE cave system behind the road's north wall. The broodmother sat in the middle of it, and nothing came past her. The party kills her, the way stands open, and the drow come up it: Third Lamp falls that night. Nobody says it to the party's shame. One survivor says the drow came through the wall, and Halldor or Hedda does the sum once. It joins his 12-23 word (leg three leads to where the drow came from), his 10-14 "deep in back broodmother ... maybe those two connected", and the ruled timing (survivors at the first rest after the brood).

## The wheel in Solskaft (RULED 2026-12-23, "Solskaft gets one in the treasure room.")

It lies in the treasury, the strongroom off the throne room (js/solskaft.js SK.TREASURY, 6 x 5 squares: the small wheel, three across). A fourth stop in HW.LAMPS, both ways, open to the party from `captainHome`: the wounded and the king land there and not at First Lamp, and the garrison's cart goes. It costs what the others cost ("no free ride"). Leans: the treasury's "Open, and empty" stays true of the silver and gains the wheel; the king came to First Lamp by it; with no charge, the 500 silver is paid to Ingrith, whose ledger it is.

## Leg three

### 1. hw_ncut -- the made road by the north cut
- **Floor:** 30 x 44, the road's four squares x 20-23 as hw_leg3; sound paving; boot-marks turning off it, dwarven, none coming back; a rough side cut in the EAST wall with a hand-cart tipped at its mouth.
- **Who, what:** nobody. Random: hw3's table without its drow till the lamp has fallen (lean: the drow are not on this leg before then).
- **Pyro:** he will not pass the cut with his captain in it. Walk north with him before `captainFound` and he turns the party (lean, from "Then we go and unpin him"). Without him the party may walk on.
- **The leg's hours:** nine, as leg two's: three to hw_leg3 (built), then two each to hw_ncut, hw_sealroad and Third Lamp. (Re-cut 12-23: three hours a march over four marches made it twelve.)
- Pyro's refusal is built with item 5, when the cut can be entered; before that he walks on.
- **Rulings:** the north cut is PAST Second Lamp (RULED 10-14).

### 2. hw_pinned -- the north cut: Halldor
- **Floor:** the grid's `cut` map as a floor (content/maps/pinned.json is its source): a cavern, a neck of rock two dwarves wide at the back, a wall of crates across it.
- **Who:** Halldor Silversands and five of the garrison, two of them lying down. Six went up and he with them, one ran back with "pinned": six behind the crates.
- **Beat:** `deep.pinnedSee`, `halldor1`, `pyroHalldor`, `spidersCome`; the fight; `spidersGone`, `halldor2`; his leg mended by a kit or 10 of Lymen's Lay on Hands (`captainTended`), or not.
- **Fight:** phase spiders out of the walls, music boss. Party 7. Built (item 5, js/pinned.js): seven spiders with the king holding back and Halldor wounded beside them, five if the four came alone; both won 40 of 40.
- **Pyro:** fights by his measure (js/highway2.js), then jokes the captain onto his feet.
- **The way home (RULED 10-14, "lantern out wounded"):** back down to Second Lamp's circle, Pyro's spin free (HW.spinsFree). A march, played as one card with the wounded walked; not a floor by floor escort (lean). The relief column (`deep.reliefCome`) is met at the cut's mouth.
- **As built:** the king and the wounded go up by the wheel at Second Lamp, and his walk with the party ends there. The spiders' numbers and the way home are FOR-GRIZ 10 and 11.
- **Rulings:** recut-halldor, recut-pinned-nest, his 10-14 order.

### 3. Solskaft between: the king's trust, the gift, the petition
- **Beat:** the wounded taken in (`homeCome`, `halldorHome` or `halldorHomeTended`); `pyroTrusts`; the king's part of the road ends here (`gateKing`).
- **"Just the thing" (RULED, the item left open):** the **Periapt of Proof against Poison** (`periaptpoison`, SRD, already in the game). A phase spider's bite is poison. Lean.
- **Halldor's petition as built (RULED 10-14, "restore the halldor bit, my apologies"):** in the yard after the party has slept one night in Solskaft (built 8-bit: after two errands; most are not on the grid, so one night is the lean). Halldor and four of the garrison walk with them.

### 4. hw_nest -- the broodmother
- **Floor:** the grid's `nest` map as a floor, past the neck: a gallery of cocoons, then her chamber. Shut till `petition` (`deep.neckLater`).
- **Beat:** `broodSee`, `broodHalldor`, the fight, `broodDone`; the cocoons cut open for the lost patrol's gear on Halldor's word (a diamond, a greater potion, dwarven plate); `nestHome`: Halldor takes his own home.
- **Fight:** the broodmother and phase spiders. Party 7 to 8, Halldor (6) and four troopers beside them. Built (8-bit): her and four. The grid's own fight, for the four alone, is her and one. Bench with the allies, and start above the 8-bit's count: allies on the floor count for the DMG, and item 5's first sizes were walked over.
- **North, for item 18 (built, item 7):** the gap behind her is `HW.NEXT.hw_nest.north`, x 12 and 13, y 0; null till the giant's cut sets it, with a line in `HW.NORTH.hw_nest`.
- **After (new):** behind her a draught, cold, from further in. "That was not there before," says Halldor. "She was in front of it." Lean.

### 5. The survivors, and the word
- **Where, when (RULED 10-14, "First rest after brood, survivors of lamp 3 being taken show up"):** the first rest after `nestCrushed`, in any bed or camp. Two troopers (folkdwarf_survivor_p1) and what they say. They take Ulf's runner's place.
- **What they say (draft):** Third Lamp is dark. Drow, a captain and one who weaves. They did not come by the road: they came through the seal, from behind. Geir told these two to run, and did not.
- **Then:** `wordBelow`; the muster at Solskaft's gate as built on the grid (js/solskaft.js SK.muster): Ingrith's ask, Brann and Hedda as far as Third Lamp.

### 6. hw_sealroad -- the last stretch below Third Lamp
- **Floor:** 30 x 44, road x 20-23; the third leg's seals in the walls, whole; one of them, in the EAST wall, is a gallery's neck wide.
- **The switches (built, js/warway.js):** `HW.wideCut(flags)`, the seal is cut (`wordBelow` or `raidWon`); `HW.warOpen(flags)`, the way behind it may be walked (`raidWon`).
- **Two states:** before `wordBelow` that seal is whole and there is nothing to do but look (a Ledger-Lamp shows it white; rough stone behind it, old silk in the cracks). After, it is cut FROM INSIDE, its runes face down on the paving, crates dragged through it. The cut is the mouth of the Cocoon Gallery, "off the road below Third Lamp" (cocoon-gallery).
- **Optional:** the seam and its two xorns (RULED 10-14: "Pull the seam or put it optional"). Left out of the queue's first run; an item at the end if there is time.

### 7. hw_lamp3 -- Third Lamp
- **Floor:** THIRD LAMP STATION (`lampcircle`, his 10-07: the 8-bit's lamp square for square, the big circle five across between the north and south rooms), turned onto the road by the rule above; the hall south shortened to what a floor wants, the cavern north kept, stopping short of the black water (its own floor). lamptower_p1 and its light. A bed and a save when it is held or ours.
- **The one switch (built, item 2):** `HW.lamp3Held(flags)` in `deep16/js/highway3n.js` -- true before `wordBelow` and after `raidWon`. The bed, the save, the wheel (and any crossing to it), the lights, the tower's flame and the people all ask it.
- **Held (before `wordBelow`):** Geir Silversands, two troopers, the season's stores. `deep.lamp3Arrive`, `geir1`. He turns the party back from Deepholm's road (`deep.deepRoad`).
- **The north end (built, item 6):** `HW.lamp3NorthShut(flags)` in `deep16/js/petition.js` -- 'geir' while it is held, 'taken' between `wordBelow` and `raidWon` (one plain line, `PT.L.taken`, item 8's to better), null once the raid is won.
- **Taken (`wordBelow`, not `raidWon`):** dark, no bed, no circle, the crates a barricade.
- **The raid (built, 8-bit):** `raidSee`, Brann's "Our lamp.", Hedda's weaver; CREEP UP FIRST, a group Stealth check DC 13 (raid-creep). A captain, the spell-weaver and six drow against the four with Brann and Hedda; the grid's version for the four alone has two drow. Party 8.
- **After:** `raidWon`, the lamp lit by Brann's hand (`lamp3Lit`), or by theirs; Geir's body in the barrack-cut with the ward-knotted knife (`captainSee`, `heddaKnife`: the Greyseam knife); the Silversands axe under the drow's leavings; Brann and Hedda stay (`escortsStay`); the circle joins HW.LAMPS as lamp 3. A new warden is not named: Hedda keeps the lamp and spins the wheel.
- **Third Lamp's nights** (lamp3-night, RULED ask 10-14): held, Geir and the litters; ours, Brann reading the names, Hedda and the knife.
- **The Skylights** are on their own clock now, not the raid's (below, his 12-23 word).

## The drow's way, and the caves to the Warded Fort (his 12-23 word)

A branch: nothing in it is needed to reach the door. Open from `raidWon`. Hedda points at the cut seal once: they came out of there, and some of them will have gone back in.

### 8. hw_gallery -- the Cocoon Gallery
- **Floor:** data/cavern.js's cavern, grown to a floor: the neck off the road, stalagmites, the ledge with its fallen slab, the still pool, cocoons on the far wall. One way on, down past the ledge; one back west to the giant's cut.
- **Fight:** the gallery's own, as the grid has it ("Two drow on the ledge. Something in the stalagmites."), sized for 8.
- **The giant's cut (RULED 10-14: beyond the broodmother, the gallery's back entrance):** `hw_giantcut` joins it to hw_nest: duergar, and a stone giant sat against the wall (`deep.giantSee`), party 8, optional; the strongbox. The last branch to be built. Before the raid it is a dead end at the back of the whole seal.

### 9. hw_drowhold -- where the drow came from
- **Floor:** a high cavern stepped down in three shelves, the drow's camp on the middle one: silk hung for walls, no fire, the garrison's crates stacked and counted and not opened. At the bottom a shaft, silk lines going down it, every one cut from below.
- **Who:** the ones left to keep the way open. **A drider and what serves it:** a drider, two drow, two giant spiders (2,800 XP, x2 = 5,600: just HARD for four at 8). No captain, no weaver: those were the raid's. Bench at 8; levers are the spiders' number, then the drow's.
- **Beat:** the way they came is down that shaft, and it is cut. This is the Underdark's door and not this road's. **What they wanted stays unsaid** (lamp3-night: "They don't raid for crates"): the crates are untouched, and one bare place in the dust shows something was set down there and taken back up. No drow explains anything.
- **Pays:** the garrison's stores back to Hedda (silver, a thank-you line), one uncommon item the builder picks from what the game has.

### 10. hw_deepway -- the caves between
- **Floor:** one long natural passage, 40 x 60 or so, no dwarf's work in it: water heard and not seen, a squeeze, a climb (HW.CLIMB), a dry side pocket to camp in. Two marches of four hours from the hold to the fort's foot, the pocket halfway (lean).
- **Random:** a table of its own (`cavesway`): cloaker, xorn, gricks, darkmantles. No drow, no duergar.
- **The copper scraper's trace:** if Torvald was met and went free, a cold camp for one in the pocket: a scrap of wax-paper that shines a little. Nothing says how he ended. Once, and only if he was met.

### 11. hw_fortfoot -- the Warded Fort, the cave side
- **Floor:** the caves end at a wall somebody built. Cut stone set into the living rock, wards on it, a door in it with no handle on this side. The marks are older than the road's: the ones round leg two's old seal (`L2.oldSeal`; `HW.NIGHT2.seal`, "There's a way through to the Doors road off this leg ... the marks on it are older than the road").
- **It does not open, and nothing is heard behind it.** What stands in the fort is his (*"I can't see past Ripples at the Warded Fort yet"*). No Ripples, no name for him, no hint. Reading the wards tells an Arcana or Religion roll only that they hold something out or in, and it cannot tell which.
- **No fight.** Flag `fortFootSeen`; a line of the journal: there is a way under the mountains to the Doors road, and it is shut at the far end. In the dust of an old camp here, one wheel-hub with a carter's mark. **Lean:** this is how the Thorne caravan came down. Silverton says the Coldridge took it (`r-coldridge`); the tariff board at the door tolled it seventeen years ago with one crate, and Mical says "It came down here" (`deep.tariffRead`, `micalTariff`). The hub names nobody and nobody says what the crate held.

## Leg four (past Third Lamp; built 8-bit, recut-leg-four, CANON four days)

Pyro does not walk it: "That's Deepholm's road. I don't walk it" (`deep.deepRoadPyro`). If he is with the party he stops at Third Lamp's north end. Open from `raidWon`. Three marches of three hours.

### 12. hw_deeproad -- the fallback line
Carved road, two seals; a line of crates across the paving. A blade-captain and four drow (the grid's `fallback`, map `barricade`): the ones the raid drove the wrong way, up the road, with the party between them and their own hole. Party 8. `deep.fallback`, `fallbackDone`.

### 13. hw_blackwater -- the causeway
The lampcircle's black water, whole: a causeway of dressed blocks two squares wide, deep water both sides. Halfway over, two water elementals stand up (RULED 10-14 in the naga's place; the ids stay `naga`). Party 8. `deep.naga`, `nagaDone`.

### 14. hw_madecut -- the made road, the troll hole, the cut
"Here the carved road ends and a made road begins: dressed stone, laid, not cut" (the midpoint sign). **Off the WEST side, optional:** the troll hole, two trolls (`trolls`, 8). **On the road:** the cut whose walls stand up, two earth elementals (`elementals`, 8 to 9). `elementalDone` brings them to a light.

### 15. hw_door -- Deepholm's door
- **Floor:** threshold.json turned onto the road: the made road ending in a small paved court, a bench "worn in the middle by four days' worth of the tired", the weigh-station, the tariff board, the toll grille with Dagny Scalebeam behind it, and across the north end the door three dwarves tall with light under it. deepholmdoor_p1. A save.
- **Beat:** `deep.doorSee`; Dagny (`dagny1` to `3`, pt_dagny); the door tried: "Deepholm. Not tonight." with no shop link on it (lean: the Ko-fi line was the first game's). `roadHeld`; `highwaySecured` when the raid, the fallback line, the black water and the cut are done. A place card: DEEPHOLM'S DOOR. That is the end of the run his word asked for.
- **After it, last in the queue:** the consult as built (`thedoor`: Pyro's word, Ingrith walked down, the door open the width of one dwarf, the Sunshaft Staff), without the first game's credits.

## The copper scraper, and those behind him

- **He is Torvald Greyseam.** The 8-bit's own source line calls what he carries "the scraping", and the item is `copperscraping`, so the first seat's reading holds.
- **Where:** hw_madecut's north end, coming fast UP the road from the door, on the first walk past the cut. Before the door, not at it: the 8-bit met him on the door's own floor; a stretch short of it, he stops them on the open road and the door is still ahead (lean).
- **The scene as built** (torvald-scene; first/js/deep.js EV.torvald, copied, never edited): the check menu, the healing when he goes, HOLD HIM (the grid's `torvald`, he yields at half). The party never learns his name: "the cleric". His drawn figure and pt_torvald.
- **The blades** (assassins-scene, EV.assassinsDue): at the next rest of any kind after him: the watch chooser, the five answers, the lie, the circle-back once; the grid's `blades` (two, CR 8, an ambush, DEADLY for four at 9 as built). **If the party takes no rest and walks back down the road,** they are met on the road at Third Lamp's north end, both sides awake (lean: his word is that they CAN be encountered, so no party should miss them by not sleeping).
- **What the curl is stays unsaid** by everyone here. Winters' and Lucia's lines about it (`deep.wintersCurl`, `luciaCurl`) are in the text and belong to Silverton: not this road's to wire.

## Levels and sizes

recut-ladder: 7 at Halldor, 7 to 8 at the nest, 8 at the raid and the drow's hold, 8 to 9 on leg four, 9 at the door. No milestone XP at lamps. (Since item 28, 12-23, every mission pays and a party at 5 at the gate is really: 6 after the reseal and at Halldor, 7 for the holiday build's Skylights and the nest, 7 to 8 at the raid, 8 on leg four and at the door before the consult.) **The four's DMG thresholds count 1.4 times on this road** (their max hit dice, his 12-23 word; QUEUE item 19). Sizing law: his 12-09 "1 keep" (a set fight HARD by the DMG stays HARD); the blades alone are DEADLY, as built. Bench 40 or more, by class AI, and write won, rounds, downs, hit points left. Aim for the party winning 75 to 95 in 100; the raid and the blades may sit lower, not under 60.

**Difficulty is the stretch, not the fight (his 12-23 word, on spell slots over multiple fights).** A stretch is what lies between two beds: Second Lamp to the north cut; Solskaft to the nest; Second Lamp's bed to the raid; Third Lamp through the gallery and the hold to the pocket; Third Lamp to the door. Sizes are judged by what the four have left at the END of a stretch (QUEUE 19).

## After the raid: what Pyro orders, and what a player sees

He holds the vault door, so his orders go down the road and he does not. The leans, by when:

| When | He orders | A player sees |
|---|---|---|
| The same hour | Word up by the wheel. Nobody touches the dead till Ingrith has written them. The lamp stays lit whoever has to stand by it | The station as the fight left it: drow laid in a row at the north wall, crates everywhere, Geir under a cloak with a lamp by him |
| The next day they come through, or after a night | A file of six and a sergeant down by the wheel: the relief he promises in five days comes in one. The crates back in rows and counted. Two on the cut seal, facing it, always | Three new faces, the crates stacked, two crossbows trained on the hole. They let the party through and count them back |
| Two days on | Geir and the dead home on litters, up the road and not by the wheel: "The dead ride up this road" (`deep.pyroRoad1`) | **Met once on hw_sealroad or hw_ncut: four dwarves, two litters, Hroar and Sif walking. The road is given to them.** The one scene of the set |
| Three days on | Ingrith to the seal. She does not close it on anyone the ledger has written down as inside: a barred gate now, the runes after | A gate in the hole that opens for the party. **It never shuts them out of the caves, or in** |
| The same days | Second Lamp made up to strength (his 10-14 note, "properly restaff second lamp"). Watches by fours. The neck in the north cut walled in stone | Two more at Second Lamp and a line of Thyra's; the neck's crates gone, a wall. Patrol talk; no patrols walked |
| Always | Geir's name cut | On the wall at Third Lamp, last line; the king says one thing in Solskaft, short: he sent nine, he knows how many are left, he was at a door |

Not shown and only said: who is made warden after (Hedda keeps the lamp; no one new is named), what the season's change becomes, any reprisal against the drow (he orders none: "Don't chase anything into a wall").

## The Skylights on the road (his 12-23 word)

- **The holiday build (item 30, his 12-23 word):** not day 12 but the waking after the first night in Sólskaft with Halldor home. One switch; the rest of this section is the other setting, kept whole.
- **The clock:** day 12, his pencil of 11-18 (*"Day 12 feels right"*). The hour is a lean: four in the afternoon. One constant.
- **As built (item 25), the runner's moment:** the fight is at 16:00, so he comes before it: 16:00 less half an hour for the climb, less the road's own hours from that floor to the nearest lamp the party has reached. 15:30 at a lamp, 12:30 a march off, 10:30 at the north cut, 10:00 in Halldor's. A march, a WAIT or a sleep that would jump past his moment is cut at it. The way back takes the same hours. With the wounded along, the relief takes the litters on and the party comes down to them at Second Lamp.
- **Pyro with the party at that hour, on any floor:** a runner finds them, at the first moment that is not a fight, a scene or a crossing. The save is offered (ruled 10-05). The king goes, and they go with him: the nearest wheel, to the treasury, up through the halls to the vault doors, and the grid's `edifice` fight as built. Spent slots stay spent. After it, the king walks back down with them to what they left.
- **He is with them from First Lamp to the captain's rescue,** so the runner must work in the middle of leg two, in the General's Cut's mouth (he waits there), at the north cut with Halldor still pinned, and beside the wounded on the way home. A captain left pinned is still there after.
- **Pyro not with them: no runner.** It happens at its hour. If they are in Silverton or Solskaft at that hour they are at hand, and it is theirs to run to (lean). Anywhere else it is fought without them and they learn of it from the first person who would say so: the glass held, at a cost (lean): Talmok fallen (ruled 11-19, he falls there), two of the garrison, one skylight boarded.
- **Lost:** as ruled, the end of the game and the save the runner offered. The raid no longer calls it; `raidWon` is not its hook.

## Where two rulings pull apart

| The pull | Followed |
|---|---|
| The caves' entrance "between lamps one and two" (10-14); off the third leg (12-23) | 12-23, the newer. Leg two's old seal stays shut and older than the road: another way in, not this one |
| The drow "came up out of the deep road" (the 8-bit's runner); from off the third leg (12-23) | 12-23. The runner's line is not used; survivors say it (RULED 10-14) |
| "king fights brood with you" (his 10-13 note); "'you kids' re the brood mother" (10-14); "restore the halldor bit" (10-14, last) | The last: Halldor and his four. The king gives the gift and stays |
| Brann and Hedda to the nest ("and brann and hedda go?", 10-14); from the muster (as built) | The muster, where the grid has them already |
| The giant's cut on leg three (built); beyond the broodmother (RULED 10-14) | 10-14 |
| A spirit naga (recut-leg-four); water elementals (his 10-14 swap) | The elementals |
| The surface call right after the raid (10-05); day 12 (11-18); a clock, with a runner only for the king (12-23) | The clock |

## For every builder

- Tables, not new machinery: HW.ROWS, ROADS, ZONE, HELLOS, ARRIVE, MAPX, FLOORX, WHEREX, NEXT and M.FLOORS as js/highway3.js does it; set fights by M.inPlace with their DONE flag, as HW.bulette; scenes by HW.scene. Names above are the keys; keep the 8-bit's flags where this plan names one, and give each new flag its line in content/flags.json.
- One file a stretch: `highway3n.js` (hw_ncut to hw_lamp3, Halldor, the nest), `warway.js` (the gallery to the fort's foot), `highway4.js` (leg four and the door), `copper.js` (Torvald and the blades). Each goes in deep16/index.html and deep16/scenes.html, then `python tools/deep16-build.py`.
- The 8-bit's words are quoted from content/text.json by R.say8 where this plan names a key. Do not touch `first/`.
- Every floor: a hello, an arrival line, where-lines, a line at any end not yet built, so the walk is never a wall with no word.
- Dialog plays over the floor. No line says the word egg.
