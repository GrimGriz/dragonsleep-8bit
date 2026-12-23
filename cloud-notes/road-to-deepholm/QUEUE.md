# The queue -- the road to Deepholm's door

`building (xp):` nobody
`building (stair):` nobody (item 29 done, the review and the draft)
`building (road):` nobody (the lane is done: 6, 6a, 7, 8, 9, 15, 16, 19)
`building (eyes):` nobody (the stair seen in motion, the cards and the PATCHLOG done, for item 31)
`building (skylights):` nobody
`building (rests):` nobody
`building (label):` nobody
`building (caves):` nobody
`status:` ready

**His word, 2026-12-23, to the briefing seat:** *"I'm afk and trying not to lose usage, first draft build the unbuilt"*. So: three lanes at once, each its own seat, each taking its next item as soon as the last one stands. First draft means the whole item playable and gated, with stand-ins and plain staging; polish goes in the report as a line. Lanes:

- **road:** 6, 6a, 7, 8, 9, then 16, 15.
- **leg four:** done. Its place is taken by **eyes:** 22.
- **caves:** 10, 11, 18, then 17.
- **last:** 19 by the road seat after 15; 20 by whichever seat is free once 19 is in.

A lane that needs a flag another lane has not built yet (`raidWon`, `nestCrushed`, `torvaldMet`) reads the flag, tests by a door with `&flags=`, and says so in its report.

A builder writes its session id and the UTC time on ITS lane's `building` line, pushes that before it builds, and sets it back to `nobody` at its close. A line older than five hours is stale: take it.

**Three seats push one branch.** Work in your own new file; touch the shared ones (dev/bench16.js, dev/check.py, content/flags.json, invented.json, deep16/index.html, this file) by adding lines, never by moving or reformatting them. Before each push: `git fetch origin claude/road-to-deepholm && git merge --no-edit FETCH_HEAD`; in a conflict keep both sides' lines, and settle the `?v=` stamps and data/data.js by running the build scripts again, never by hand. Then your own new bench again on the merged tree before the push; the seat gate at each item's close, on the merged tree too. Never force-push, never undo another lane's work: a conflict you cannot read goes to the briefing seat.

## Items

In the order to build. Items 1 to 4 are the playable walk, bare: floors, marches, arrivals, random fights, plain lines. The rest hang the story on it. PLAN.md section numbers in brackets. Every item also carries BRIEF.md's rules (bench, seat gate, invented.json, PATCHLOG draft, eyes-wanted). Take the first unmarked one. If an item is too big for your session, land what stands, split the rest into `Na`, `Nb` here and push.

1. [x] (`62ceb4e9`) **The road north of leg three** [1, 6]. hw_leg3's north end opens; `hw_ncut` and `hw_sealroad` as floors, the side cut and the wide seal drawn and looked at, not entered. hw3's random table without its drow before `wordBelow`. *Done when* the party walks hw_leg3 to hw_sealroad's north end and back, a random fight fought in place on each.
2. [x] (`d1c86a60`) **Third Lamp, held** [7]. `hw_lamp3` from `lampcircle`, turned; the tower lit, the circle flush, Geir and two troopers with their first lines, a bed and a save. North end: Pyro stops there; `HW.kingWalks` false after. The circle in HW.LAMPS as 3. *Done when* the party walks in from the south, sleeps, saves, reloads there, and crosses to Second Lamp and back by the wheel.
3. [x] (`d0ff89cf`) **Leg four, bare** [12, 13, 14]. `hw_deeproad`, `hw_blackwater`, `hw_madecut`, hw4's random table, no set fights; the causeway is the one way over the water. Geir's turning-back is item 6's: leave the north end open till then. *Done when* the three are walked both ways, nobody can stand in the deep water, and a fight on the causeway leaves nobody stranded.
4. [x] (`9397183d` `8117aa9a` `1dab9d9a`) **Deepholm's door, bare** [15]. `hw_door` with deepholmdoor_p1, Dagny at the grille, the board, the weigh-station, the bench, the door that does not open, a save; the place card. *Done when* one bench, `roaddoor<date>`, walks Second Lamp's north end to the door and tries it, every floor in order. **The playable walk to the door is then done: say so at the top of Reports.**
5. [x] (`e14358d9`) **Halldor, pinned** [2]. `hw_pinned`, the scene, the fight sized with the king and without, the leg mended or not, the relief column, home by Second Lamp's circle (`captainFound`, `captainHome`). Pyro will not pass the cut. *Done when* the beat plays door to door both ways (king, no king), each fight benched 40.
6. [x] (`24a14a28`) **Solskaft between; Third Lamp's gate** [3, 7]. The wounded home, `pyroTrusts`, the periapt, a night, Halldor's petition, he and four walk with them. Geir turns the party back from Deepholm's road; leg four opens on `raidWon`. *Done when* the flags run captainHome to petition in play, and a save made at the door before this item still loads and can walk home.
6a. [x] (`c28268af`) **The wheel in Solskaft's treasury** [The wheel in Solskaft]. RULED, his 12-23 word. The wheel laid, in HW.LAMPS, both ways to every lamp reached; item 5's way home re-cut to land there with the wounded and the king; First Lamp's cart line gone. *Done when* the rescue's crossing lands in the treasury, and a paid crossing and a charged one run each way from it to each lamp.
7. [x] (`fd476229`) **The nest** [4]. `hw_nest`, the broodmother with the allies, the cocoons' gear, the draught behind her, Halldor home (`nestCrushed`). *Done when* played from the petition to the way out; benched 40 with allies.
8. [x] (`94b3fc85`) **The survivors and the muster** [5, 6, 7]. The first rest after the nest, anywhere: the two survivors, `wordBelow`; the built muster answers; the seal cut from inside; Third Lamp dark, no bed, no circle, no Geir. *Done when* a rest in each of three places (Second Lamp, Solskaft, a camp) brings them once and only once, and Brann and Hedda walk from the muster to hw_sealroad.
9. [x] (`40086134` `45817fc3`) **The raid on Third Lamp** [7]. CREEP UP FIRST or not, the fight with and without Brann and Hedda, the lamp lit, Geir and the knife, the axe, the escorts staying, bed, save and circle back. *Done when* both ways in are played to `raidWon`; benched 40 each.
10. [x] (`c12e5b6`) **The drow's way** [8, 9]. `hw_gallery` and its fight, `hw_drowhold` and the drider's. The shaft, the untouched crates. *Done when* walked from the cut seal to the shaft and back; both fights benched 40 at level 8.
11. [x] (`c12e5b6`) **The caves to the Warded Fort, cave side** [10, 11]. `hw_deepway` with its camp pocket and its own random table, `hw_fortfoot` and the shut ward-wall. *Done when* walked from the hold to the wall and back with a night camped in the pocket, and the wall opens to nothing the party can do.
12. [x] (`4777d126`) **The copper scraper** [The copper scraper]. Torvald on hw_madecut, every branch: let go, told, lifted, caught, held and spared, held and dead; his fight on the floor. The trace in the pocket if item 11 is in. *Done when* each branch sets `torvaldFate` and leaves him gone from the road.
13. [x] (`4777d126`) **Those behind him** [The copper scraper]. The blades at the next rest of any kind, and on the road if there was none; the watch, the five answers, the lie, the circle-back. *Done when* each answer is played in a camp and in a lamp's bed, the road meeting once; the fight benched 40 at 9, surprised and not.
14. [x] (`1488694d`) **Leg four's fights** [12, 13, 14]. The fallback line, the black water, the cut; the troll hole off the road. Split a/b if long. *Done when* each is fought on its own floor and benched 40 at 8 and at 9.
15. [x] (`c85b55d2`) **The road held** [15]. `highwaySecured` at the door, `deep.roadHeld`, the journal's missions for the whole way (escort, nest, thedoor's names from content/quests.json; the drow's way and the fort's foot as their own), arrows that follow the open way. *Done when* one bench walks the whole story, Second Lamp to `highwaySecured`, by the journal alone.
16. [x] (`45817fc3`) **The nights and the voices** [7]. Third Lamp's two nights, Second Lamp's with Brann and Hedda (`deep.lamp2Brann`, `lamp2Hedda`), portraits on every speaker, new scenes on the REVIEW shelf. *Done when* each plays once a pass.
17. [x] (every floor built by 2026-12-23 17:00Z; 17a the rest) **The look.** hwfloor_p1 laid where the road is made and where it meets water, lamptower_p1 and deepholmdoor_p1 checked in place, every stand-in on the way listed and its art asked in deep16-art-wanted.md. *Done when* a picture of each floor has been looked at, and no floor is a bare rectangle.
17a. [x] **The look of what came after:** Third Lamp taken, Third Lamp won back, the broken seal, the nest: a picture of each looked at.
18. [x] (`c12e5b6`; joined to the nest since) **The giant's cut** [8]. `hw_giantcut` from the nest to the gallery's back, the duergar and the giant, the strongbox. *Done when* the loop hw_ncut, nest, gallery, hw_sealroad is walked round both ways after the raid, and dead-ends at the seal before it.
19. [x] (`44d53143`) **The whole way, measured.** One playthrough by the bench at the levels the XP really gives, Second Lamp to the door; levels on arrival, beds used, fights lost; sizes corrected. *Done when* the table is in Reports and PLAN.md's levels are right.
   **Measured already, the caves (12-23):** the drow's hold met worn, straight from the gallery with no bed, 37 of 40 won at level 8, 57 in 100 left (`python dev/warway-probe.py 40 8 GH`; the caves' report). Its sizes are done.
   **For 19, his two words of 12-23** (*"The CR determination doesn't factor in max hp for the good guys"*; *"I think the difficulty is also about testing the resource management (i.e. spell slots) over multiple fights"*):
   - **Max hit points:** the four have 1.4 times what the DMG's table assumes at 7, 8 and 9 (320 against 229 at 8). Multiply their thresholds by 1.4.
   - **The stretch is what is sized.** For each stretch between beds (PLAN.md names five), add the set fights and the random fights it really draws. The DMG's adventuring day is 5,000, 6,000 and 7,500 adjusted XP a hero at 7, 8 and 9; times four, times 1.4. Aim each stretch at two thirds of that to all of it.
   - **Measure it as a run,** not a fight at a time: the four carry hit points, spell slots, Lay on Hands, hit dice (a short rest where the road's hours allow one) and items through it, 20 runs a stretch. Report at each fight's start the slots left by level, and at the end what is left. **The aim: they reach the stretch's last fight with a quarter to a half of their slots, and 75 to 95 of 100 runs get through.** A single fight won 40 of 40 is fine if it cost something the next one misses.
   - **Move sizes only where a stretch falls short,** its last fight first (the nest, the raid, the hold, the cut). Numbers and places only, never a creature's own stats; spread a fight one fireball empties before growing it. What is already re-sized stands if its stretch comes out right.
   - **The way round it, answered 12-23:** *"Tiny hut let's them sleep anywhere on the road but dome whorls are pricey."* So a night anywhere is meant to be possible, and bought: a whorl each (250 silver, Percy's and the garrison's stores). Do not block it. Measure each stretch with no hut, then say what one hut in the middle buys, and what silver the party really has by then against 250. If the road pays so much that a whorl is small change, say so for Griz; do not re-price it. A WAIT with no hut and no camp must not give the same night for nothing: check that, and one long rest in 24 hours.
   - The General's, the cleric and the blades are not re-sized. FOR-GRIZ 11 and 16 carry the before and after.
20. [x] (`afc47e0c`) **The consult** [15, after it]. As built, no credits. (12-23: no longer waits for 19; the caves seat takes it after 24.) *Done when* Ingrith goes through and the party walks home.
21. [x] (`8a28e619`) **The seam** [6]. Two xorns, optional, off hw_sealroad. Only if there is time.
22. [x] (`66e391e9` `7c317104`, again `ae594740` `9b1145d5`) **Seen in motion.** Every report says "not seen: in motion or by a player's hands". Play the road in Chromium, by its doors, with real frames running: each scene opened and clicked through on its faces, each set fight watched for its first rounds, each floor walked. Take frames, LOOK at them, and fix what is plainly broken: figures through walls or on top of each other, words over faces or off the card, someone facing away from who they speak to, a stand-in that reads as something else, a prompt that comes up twice, a camera left somewhere. *Done when* a table in Reports has a line for each floor and scene (seen, broken and fixed, broken and left with why), and a few of the best frames are in cloud-notes/road-to-deepholm/seen/ (small PNGs, twelve at most) for Griz.

24. [x] (`4f06a446`) **After the raid: what Pyro orders** [After the raid]. The caves seat. The table in PLAN.md, first draft: the station's states by hours since `raidWon`, the litters met once on the road, the gate in the seal that never shuts the party out or in, Second Lamp's two, the neck's wall, the king's one line. Art asked already: deep16-art-wanted.md 152 and 153. *Done when* each state is reached by the clock on one save, and the party can go into the caves and come out in every one of them.
25. [x] (`c192eb2`) **The Skylights on the clock** [The Skylights on the road]. A seat of its own, `deep16/js/skycall.js`. Day 12, one constant; the runner for the king on any floor he walks; the way up; the `edifice` fight with its XP; back to what they left; or no runner, and it happens, at hand or away. *Done when* it is benched from each floor the king can stand on, with Halldor pinned, with him beside the party, with the king away and the party in Silverton, in Solskaft and on leg four, and across a save.

26. [x] (`beadacfc` `48e0c505` `3bce1bfd`) **Rope Trick by a rope, and the AI that rests.** His word, 2026-12-23: *"Build to the wall, the AI might have to learn it can use rope trick and tiny hut. Having a rope work for rope trick (it runs on spider web) might need built"*. A seat of its own, `deep16/js/fieldai.js`. (a) **The rope:** Rope Trick takes a rope in the pack (Rope & Grapple, Rope of Climbing) and does not use it up, as the SRD's touches a length of rope; with no rope, a skein of Gulch Silk is spent as now. The menu and the words say which. (b) **The AI's rests:** one planner between fights for a party the computer plays: a short rest by Rope Trick when hit points or Arcane Recovery and the like are worth more than the slot it costs, a hut night when the day's long rest is owed, a whorl is in the pack and the slots are low with a set fight ahead, a bed when one is near enough; and a caster who carries the two keeps the slot for them. Whorls are bought where they are sold, with the silver the party has. It reads the same rules a player's menu does, and never cheats them. (c) The road seat's runs (item 19) use it: agree one function with that seat. *Done when* the rope is benched on the first draw of the menu, a computer party on the road is seen to choose each of the four rests for a stated reason, and item 19's runs can be played with it on or off.

27. [x] (`7d913cf`) **The Pocket DM's difficulty label counts real hit points.** His word, 2026-12-23: *"yes, fix the Pocket DM difficulty label too"*, after *"The CR determination doesn't factor in max hp for the good guys"*. `PK.diff` (deep16/js/pocket.js) takes levels alone. Give it the party's own hit points: each hero's four thresholds times (their maximum hit points over the SRD's average for that class, level and CON), never under 1. A hero on average hit points reads as today; a call with levels alone reads as today. Every screen that shows the label, the threshold or the DEADLY multiple uses it, and says once, in few words, that hit points are counted. *Done when* the four at 8 read about 1.4 times, an average party reads as before, and every caller has been looked at.

23. [x] (`d0a8a80a`, GitHub's full gate GREEN, 598 checks; main and live 2026-12-23 19:14Z) **The ship** (the briefing seat's alone; no builder pushes main or live). His word, 2026-12-23, to the briefing seat: *"Push to main then live when it's all in"*. All in means 15, 17a, 19, 20, 22, 24, 25, 26 and 27 marked. Then, in the house's order: the branch brought level with origin/main; every PATCHLOG line drafted here written into PATCHLOG.md with its hash; the card seat turns eyes-wanted.md into cards in js/eyes.js (CLAUDE.md, THE CLOSE); the full gate GREEN on that tree, by GitHub's run on this branch; main fast-forwarded, then live, both without force. A RED stops the ship and is fixed first. **His second word, 2026-12-23:** *"ship it to main and live once the gate's green, archive seats and close."* So after live: read the live site, archive the builder seats, turn the scheduled start off, close.

**AFTER THE SHIP.** Lanes now: **xp** (28) and **stair** (29), a seat each, on this branch by the head's rules. The scheduled start is off and the road's seats are archived. main and live are the briefing seat's, on Griz's word only.

28. [x] (`7685017a`) **Every mission pays.** His words, 2026-12-23: *"Return to pyro's cut to the party, normal cut for two mace case, and ingrith seal xp lever as well"*; *"Everything that is completed gets a mission reward and is valid lever. Downed heroes fall behind as now"*; before them, *"What's a tweak to mission rewards that puts a 5 at the gate to 6 after reseal with ingrith? What's completing pyro's walk need to give to halfway a 6 to 7?"* (a) Pyro takes no share of a fight's XP while he fights on one mace; when he draws the second he takes a guest's ordinary share, and the halving goes, its words with it (js/highway2.js R.fallen, content/text.json pyro.m2Xp). (b) Each of the road's missions pays XP to the four at its close, each figure one number in one table: Walk Ingrith to the Breach 6,500; Second Lamp with Pyro 2,500; Halldor home 3,500; the nest 3,000; Third Lamp won back 4,000; the drow's way 2,000; the fort's foot 2,000; the road held 5,000; the consult 5,000 (ruled, recut-ladder). The journal says what a mission pays. (c) The four who are down at a fight's end get none of that fight's, as now. *Done when* `roadstart1223` with `on=1&rand=1` from level 5, on several seeds, says what level they are at each stop and whether they reach the door; the figures moved till a 5 at the gate is 6 after the reseal and about half way to 7 at Second Lamp; FOR-GRIZ 20 answered with the table.
29. [x] (`601fed4b` `dc8f278f` `8adcbde9` `cb3b8ddd`) **The drained stair: the scripts reviewed, then the draft built.** His words, 2026-12-23: *"Same seat review of scripting of the stairs then build draft"*; *"I'm holding the timing loose as I'm planning on moving start backward a week"*. One seat, in that order. First the twelve scenes (deep16/js/stair.js, js/stairshow.js, his words at their head) read against his words and against the game as it stands now, and mended where they do not hold. Then the mission in play: Marta's, Mama's or Pete's word opens it, the journal, the three nights counted from Hob's count, the wheel and the catch, Ingrith on the stair, the way to Solskaft's doors and Pyro; and the too-late task he approved to be built after. No date pinned: the first day it can happen is one setting, the rest counts from the word. *Done when* a new game goes from Marta to Pyro at the vault doors by the journal alone, in time and too late, with Vivian and without her.

30. [x] (`a0c3f482` `bb50c6d0` `25ae6665`) **The holiday build: the Skylights fall between Halldor's rescue and the nest.** The xp seat. His words, 2026-12-23, in order: *"For these purposes assume trolls land when he meets them at first lamp"*; asked whether that should be the real rule, *"Just for this holiday build, we can revise once I'm back in the home office"*; then, told the fight would meet a party of 5 there, *"Good point, let's put it after the wounded guy before they clear den?"*. **The last word stands.** One switch in js/skycall.js (`SC.CLOCK`): the holiday build's moment is after `captainHome` and before the nest; the other setting is day 12 as it was, kept whole and benched. Leans: it comes on the waking after their first night in Solskaft (Halldor mending, the king at his doors, the party rested and its new level in), by the bells and Ketil, no runner needed; a party that does not sleep there gets it when it comes to Halldor in the yard, before his petition; so it is always before the nest and never on the road. The save is offered first. Halldor is up after it, and has something to say of having lain through it. *Done when* it plays from the rescue through the night, the fight and on to the petition, a save across it, slept and unslept; both settings benched; the fight measured, 40 each, at 6 and at 7, rested and not. Its XP goes into item 28's sums. The fight's own numbers are his and are not touched.

31. [x] (`d3d2398d`, GitHub's full gate GREEN, 605 checks; main and live 2026-12-23 22:13Z) **The holiday build's ship** (the briefing seat's alone). His word, 2026-12-23, told of the drained stair's draft, the missions' pay and the Skylights' odds (27 of 40 at 7): *"All is well, push it to live when green and update close"*. So the leans in FOR-GRIZ 25 to 30 and the Skylights stand as built. All in means 28, 29 and 30 marked, the stair seen in motion, the cards made, every drafted PATCHLOG line written; then GitHub's full gate GREEN on that one commit; main, then live, no force; the seats archived; closed.

## Reports

(Newest first, one block a builder: what was built, its commits, the bench's numbers, what was not seen, the PATCHLOG lines drafted with his words.)

### The stair in motion, and the cards for the holiday build -- 2026-12-23, the eyes and card seat, `2e6bc7a9` `f5f96ea3` `d72ea141`

**How:** every beat of `deep16/?stairplay` played in Chromium on the game's own page, its loop stepped by a script, every scene paged through on its faces, both fights watched for their opening turns, with Vivian and without her; some four hundred frames looked at. The bells' door was opened with the loop running by itself and real keys. **Not a hand on it:** no person has played it, and no sound was heard.

| Beat | What was seen |
|---|---|
| Marta, the party after her, Hob | Right. |
| Gull, Kess, Brennan, Brennock, the booth | Right. |
| The wheel, fought and won | **Fixed, a real fault:** the party gathered on the landing, and the crew's scene played again from its first word, the dead back at the wheel. Every such win did it; the benches read the scenes' order and not their number. |
| The wheel, the words | **Fixed:** the box sat over the wheel, the crew and the masked man. **Fixed:** the masked man stood there after "Then there is nobody there", and the crew after "They go up the daytime way". **Fixed:** the second hand wore the masked man's own hood. |
| Ingrith on the stair | **Fixed:** the box was over her. |
| The third day, the dry steps, the door | Right. |
| The crew at the wedge, talked down, fought, paid | **Fixed:** the view a little lower, the four seen while they are told. The fight right. |
| Ingrith after it | **Fixed:** she was off the screen or behind the box; "the two of the garrison behind her" were not there, and are. |
| Too late: Ingrith's asking | **Fixed:** she said she would sit at the wedge and vanished. She is there till the party leaves the floor. |
| Vera, Brennan, Kess; the three put back | Right. **Fixed:** "One more line tonight" was said at one in the afternoon. |
| The third dawn gone by; Pyro; the mask to Ingrith | Right. |
| Any of them, with a hero down after the fight | **Fixed:** a hero at 0 hit points did the talking. |

**Left, one line each, matters of taste or not the stair's:**
- A hero at 0 who is first in the order lies down on the next floor and leads the party so. Every floor does it, not the stair's.
- In the other clock setting (day 12), a party the king has not met yet can hear his word about the giants before he has turned his head to them. The holiday build cannot come to it.
- "The four of you and nobody else", in the JOURNAL's line for First Lamp, is said to three as well.
- Ingrith's lamp is told and not drawn.
- Ketil, at the bells, stands behind a bunk and shows as an outline.

**The cards:** ten, all doors opened with `dev/card-door.py`. The stair, `eyes-stair-1-word-1223` to `eyes-stair-9-house-1223`, in the order it is played; the ninth ends on a mission paying. The bells, `eyes-road-bells-1223`, between the road's cards 4 and 5. **Cut as moot:** `eyes-road-skylights-1223`; and marta, hob, gull, brennan, kess, brennock, wheel, catch and leads of `eyes-words-stair-*-1222`, which asked the same of the same words. Mama, Pete and the mask-booth stay: no door of the mission stages them. The road's twenty others stand.

**Benches:** `stairhold1223` 12 and 13, new, both RED on the old files. `stairplay1223` and `stairlate1223` now fail on any scene said twice. `staircards1222` check 8 wanted exactly twelve cards; it now wants whatever is left in the story's order, each on its own door, and the mission's nine the same.

**Gate:** the seat gate GREEN, 88 checks in 433 s, on `d72ea141` (only notes since). The card checks (`eyes-obj.py check`, `eyes-probe.py`, `castall1204`, `asking1204`, `moment1204`) GREEN.
Pictures: `seen/13` to `seen/15`.

### What the walks turned up, before the ship -- 2026-12-23, the xp seat, `69f78235` `125b7ab8`

- **Aid cost five hit points for good, and it is on live as this is written.** Cast in a fight on a floor or the road, it raised the figure's maximum and marked it; the sheet got the mark and not the five, and the next long rest took five off a maximum that never had them. Every day it was cast. One walk came to the black water with Aurdin at 8 and a maximum of 7. Mended in `js/roam.js` (R.aidOn) and `js/house.js`; bench `aidsheet1223`, RED on the old files.
- **Every long walk and stretch measured before this ran with it,** item 19's sizes and "a party at 5 stops at the black water" among them. The road is kinder than those tables say. Nothing was re-sized.
- **A save already hurt: can it be told by arithmetic?** Yes for the size of it: each of the four should have level times (a full hit die and CON), Aid's and a pie's set aside; the game's own `R.migrate` does that sum. No for the cause: the crawlers in the Wet take the maximum for good too, and the save writes that nowhere but in the lowered number. So it is safe only for a party whose save shows it never fought in the Wet. Not built.
- **A fight that cannot end** (`js/stall.js`): with the four down, an ally up and only knitting foes left, five rounds in which nothing changes bring fire. At the Skylights it is Ketil with a bucket of lamp oil and a lantern. Both endless fights end, in 24 and 21 rounds. And a Skylights won with all four down is won: they are got up at 1 with none of its XP; it had read as a fallen party, and the title. Bench `stall1223`.
- **Ketil's line,** as they arm or go up: *"It's good glass. It'll not see the hour out if there's a giant of either sort up there with a stone in its hand."*
- **Not seen on a screen:** Ketil's fire and the coming round after; his new line. Benched only.
- **Gate:** the seat gate GREEN, 90 checks in 371 s, on `aafc89f8` (every lane's work to 21:07Z merged in); after it only markdown. The older road benches and GitHub's full gate follow the push.

### Item 30, the holiday build's Skylights -- 2026-12-23, the xp seat, `a0c3f482`

- **The moment:** the waking after the party's first night in Sólskaft with Halldor home, before the nest, whatever the day. The bells, and Ketil down from the vault doors to say it; RUN TO IT, ARM FIRST or STAY; the save; the fight; then Halldor is up, and in the yard he has a word on having lain through it before he asks for the nest. If they stay, it is fought without them, as it was.
- **The switch:** `SC.CLOCK.when` in `deep16/js/skycall.js`: `'home'` as it ships, `'day'` for day 12 as it was, whole. A game already past his petition with the fight not yet come keeps day 12.
- **The lean I did not build:** the yard, for a party that has not slept. Worn as they come home, the fight was not won once in 40, and a loss is the title. So Halldor does not get up till they have slept there; and a save with him in the yard already has him send them to the bunks.

**The odds,** the class tactics playing the four in the story's gear, the king there, the fight's numbers untouched:

| The four | Won | In the wins | Lost to |
|---|---|---|---|
| Level 7, rested | 27 of 40 | 13 rounds, 67 in 100 hit points left, the glass at 47 of 120 | the glass 10, the king down 3 |
| Level 6, rested | 17 of 36 | 14 rounds, 62 in 100, the glass at 42 | the king down 10, the glass 9 |
| Level 7, worn (31 in 100 hit points, 14 in 100 slots) | 0 of 20 | | the glass 11, the king 9 |
| Level 6, worn | 0 of 20 | | the glass 11, the king 9 |

- Worn is what six walks showed when Halldor got home. The four at 6 not counted were on two pages that never finished, and **that was a stopped game, not a slow page**: all four down, and the last troll climbing, knocked off and healing with nobody left who had fire, 524 rounds of one and 357 of the other. Mended: `js/stall.js`, next section.
- **What the winning runs did about the glass** (the 40 at 7, traced): they killed both giants, every time. In the ten lost to the glass the woman, Hallvör, was still up in seven and the man in four, and hers is the difference: 40 of the glass's 120 against 11 in a win. The trolls fell as fast in the lost runs as in the won. So the hint, if he wants to give one: the trolls are not what breaks the glass; both giants are.
- **A second try is a fair one.** The save is offered as they run to it, rested, and loads with the choice whole. The choice has a third answer in the same box, ARM FIRST: the bells wait an hour of the clock, or till the party speaks to the king or goes to the vault doors, and the halls, the forge and the stores are theirs meanwhile. The day's spells: whatever the M menu lets them change; there is no new morning.
- **A hero still 6 at that waking:** none of the 24. The bells would not wait for one.
- **The pack is not what decides it.** The walks' party at 7, 20 fights each on the same seeds: with a new game's bare pack 13 won, with potions, oil and the rest 13, with Mage Armor cast 13; the table's party 15. So Ketil says nothing of the stores.

**The walk from level 5 with it in,** six seeds, `&kit=1`, random fights on, run again on the mended tree (the Aid leak, below); this is the table that stands:

| Stop | XP each, average | Lowest to highest of the 24 | Widest gap inside one party | Level |
|---|---|---|---|---|
| After the reseal | 14,841 | 14,422 to 15,162 | 500 | 6, at that night's bed in First Lamp |
| Second Lamp | 18,700 | 17,160 to 20,047 | 2,616 | 6, half way to 7 |
| Halldor home | 25,462 | 23,172 to 27,034 | 3,091 | 7 for all, at the bed in Sólskaft: the morning of the bells |
| After the Skylights, his petition | 28,587 | 26,297 to 30,159 | 3,091 | 7 |
| The nest done | 32,211 | 28,941 to 33,768 | 4,127 | 7, the first of them 8 at the beds after |
| Third Lamp won back | 37,749 | 34,757 to 39,740 | 4,983 | 8 for all, at Third Lamp's bed |
| The door, the road held | 46,849 | 42,607 to 50,638 | 8,000 | 8 for all |

- **All six reach the door, and fall twice between them,** both at the Skylights (won 6, lost 2). The same walks before the Aid leak was mended fell sixteen times from Second Lamp on, and one of them jammed for good.
- **From a new 4 off the stair** (its 3,800 banked and not slept on, `plvl=4&xp=3800`): 5 after the first night in Sólskaft, then the same levels as above at every stop, 7 at the bells and 8 at the door. Six seeds, all six at the door; 5 falls at the Skylights, 4 more after them, and 7 at the squad by the highway's mouth, met at 4 before a night has been slept, which is sized for 6.
- **The gap** is mostly the Skylights: 13,125 XP shared by whoever is up at the end and the king, so 2,625 each with all four up and nothing for one who is down.
- The stair's 3,800 and 500 (item 29) come before the gate or beside the road and are not in these.
- **Bench:** `skyhome1223`, new, 13 checks. **Changed because the setting did:** `skycall1223` and `skyfight1223` set the switch to day 12 before they start; their checks are as they were. `roadpetition1223` and `roadnest1223` are staged with the Skylights already won (`skylightsWon` in their first flags), which is how a game now comes to the petition; no check of theirs changed. `roadstart1223` and `roadwhole1223` fight the Skylights when they come. The REVIEW shelf has the morning (`r-skywake-1223`).
- **Seen:** Ketil's scene in the barracks, in Chromium. **Not seen:** the fight from that morning with a player's hands; Halldor's new words on screen.
- **To see it:** `deep16/?roam=solskaft_garrison&at=27,14&face=0,1&hour=8&lvl=7&flags=lamp1,lamp1circle,lamp2,lamp2Met,pyroArrived,captainFound,captainHome,pyroTrusts&skycall`
- **Gate:** the seat gate GREEN, 88 checks in 335 s, on `25ae6665` (the stair's lane merged in). Its first run was RED on three benches: a slip of this seat's (a test door kept Halldor in bed for good), mended, and the two staged anew above.

PATCHLOG line, drafted:
- 2026-12-23 · `a0c3f482` · the story build · The holiday build's Skylights come the morning after the first night in Sólskaft, Halldor home and the nest not yet walked; day 12 kept whole behind one switch; the road's missions re-weighed so the party is 7 for it and 8 on Deepholm's road; bench `skyhome1223` (a cloud seat) · *"Good point, let's put it after the wounded guy before they clear den?"*

### Item 29, the drained stair -- 2026-12-23, the stair seat, `601fed4b` `dc8f278f` `8adcbde9` `cb3b8ddd`

**The review** is `cloud-notes/drained-stair-review-2026-12-23.md`: some thirty lines mended, most of them for one fault, a line saying something the party had not been told. Mama's line was not touched.

**The mission, from Marta to Pyro** (`deep16/js/stairplay.js`; the scenes stay in `js/stair.js`):

1. From day 10 (`ST.FIRST_DAY`) Marta says Old Hob is looking for them. So does Mama, to Vivian alone, or Pete, or Kess. Not while they have Pete's five to bring up.
2. Hob, at the mouth camp, says the count. The nights run from there.
3. Gull, Brennan, Kess and Brennock can be asked, one sitting a day each, and their shops work as ever after it. The mask-booth on vice row opens while the Keeper stands.
4. **Nights one and two, after dark:** the crew at the wheel on the Flooded Stair's landing. Talked down or beaten, Ingrith comes up the stair, and the party goes through the door with her. By day the wheel stands still and says when to come back.
5. **The third day** the stair is dry and its door whole. **After dark** the seal is cut and the crew are at Geirmund's wedge: the catch, the sack, Ingrith and her warrant, the iron bar.
6. **Too late, or paid to go:** Ingrith asks for the three things by the third dawn. Vera has the mail, Brennan the hammer, Kess the ring; then back in the niches by the party's hand. Past the third dawn Pyro has been up himself.
7. Every ending leaves "The King at the Door" in the JOURNAL, and Pyro's meeting as built, with one line of his about how they came.

**Walked by the JOURNAL's own marker,** floor by floor, `stairplay1223` (8) and `stairlate1223` (6): the wheel talked down and fought, the catch talked down and fought, paid off, late, and the third dawn missed, each with Vivian and without her. All fourteen reach Pyro. The bench moves the clock where a player would press WAIT, and turns random fights off.

**What holds round it,** `stairhold1223`, 11: the five first, days 2 to 9 and still down there on day 10; the wedge empty and unrobbed for an early walker and on the count's first two nights; the king met first; an old save left as it was; the gate off and on; a save on the count and on the dawns; the giants' day given back to the dawns; one sitting a day; the wheel by day; the mask's house to Ingrith; whose word each lead was. Broken on purpose, the five and the wedge go RED.

**The fights,** 40 each on the class tactics, three of the crew and the wheelwright:

| Level | At the wheel | At the dead |
|---|---|---|
| 3 | 28 won | 27 won |
| 4 | 38 won, 68 in 100 left | 40 won, 58 in 100 left |
| 5 | 40 won, 84 in 100 left | 40 won, 85 in 100 left |

They want level 4.

**Pay:** 3,800 to each, in the xp seat's table, the same at every end. A party new at 4 has the 6,500 for 5 when it is paid, and is 5 after its next long rest: so a 4 that goes straight up to the king is 5 the morning after, not at the doors. The mask's house pays 500.

**Skell** is not in these fights: no scene names him. The built crew in `data/fights.js`, the Pocket DM's, still has him as the fourth, and so does a save that had already met them.

**The vault doors** stay open. `ST.GATE`, built and off, shuts them till the stair opens them.

**Door:** `deep16/?stairplay`, eleven turns of it; `&beat=word&lvl=4` is the whole mission.

**Gate:** the seat gate GREEN, 87 checks in 388 s, on `cb3b8ddd` (only notes since).

**Seen:** still pictures of the landing at work, Ingrith there, the fight's first round, the dry steps, the wedge's first word, Vera, the shuttered street. **Not seen:** any of it in motion, the mask-booth's square, the three without Vivian on a screen, or the whole mission by a player's hands.

**Stand-ins:** the wheel, the pipe and the ring drawn by the code, a hooded bandit for the masked man; art-wanted 155. The booth's hand has no face, as before.

**Not built:** what comes of the house behind the crew; Ragna's giving the stair its water back (the first game's, on `waterAsked`, which nothing in the second game sets).

PATCHLOG lines, drafted:
- 2026-12-23 · `601fed4b` · the story build · The drained stair's twelve scenes read against his words and the game: some thirty lines mended so nobody says what they have not heard, Brennock's yard at the west end, the dwarves coming down and not up; `cloud-notes/drained-stair-review-2026-12-23.md` (a cloud seat) · *"Same seat review of scripting of the stairs then build draft"*
- 2026-12-23 · `dc8f278f` · the story build · The drained stair in play, a first draft: Marta to Pyro by the JOURNAL, the nights from Hob's count, the wheel, the catch, and three things in three dawns when they are too late; benches `stairplay1223`, `stairlate1223`, `stairhold1223` (a cloud seat) · *"Same seat review of scripting of the stairs then build draft"*
- 2026-12-23 · `8adcbde9` · the story build · The stair's first day is one number, day 10, and the word waits while they are going down for Pete's five (a cloud seat) · *"Day five seems early, like would catch them fighting the elemental when they went to recover the five... Based on my memory of old playtests."*
- 2026-12-23 · `dc8f278f` · the story build · The night crew stand at Geirmund's wedge on the count's third night alone; the vault doors still open, their gate built and off (a cloud seat) · *"solskaft's open doors are for testing, they'll have to get in through the stair mission before 'release release'"*
- 2026-12-23 · `8adcbde9` · the story build · The drained stair pays 3,800 XP to each at every end, the mask's house 500 (a cloud seat) · *"Everything that is completed gets a mission reward and is valid lever"*

### Item 28, every mission pays -- 2026-12-23, the xp seat, `7685017a`

**What each pays,** the whole figure to each of the four, once, on a card, banked for the next long rest (`deep16/js/roadpay.js`, one table):

| Mission | XP each | Paid when |
|---|---|---|
| Meet Pyro at First Lamp | 500 | he comes through the circle |
| Walk Ingrith to the Breach | 6,500 | the seal is whole |
| Walk the King's Road to Second Lamp | 2,500 | they reach it |
| The Captain in the North Cut | 2,500 (1,500 till item 30) | Halldor is out |
| Bring Them Home | 3,500 (2,000) | counted in at Second Lamp |
| The Halls Are Yours | 500 | his petition is answered |
| The Nest | 2,000 (3,000) | she is dead |
| Third Lamp | 3,500 (4,000) | it is lit |
| Where They Came From (the drow's way) | 2,000 | Third Lamp is told of the crates |
| A Way Under the Mountains (the fort's foot) | 2,000 | the wall is seen |
| The Road to the Door | 5,000 | the road is held |
| Deepholm's Door (the consult) | 5,000 | Ingrith goes through; as ruled |

The queue's nine figures, but Halldor's 3,500 split over his two missions, and four moved since for the Skylights (item 30, whose table is the one that stands; the walk below is from before them); the two 500s are for missions the list had not named.

**The king's share:** none of a fight on one mace; one share, as any guest, once the second is out. Nothing is halved and no word says so.

**The walk, from level 5,** `roadstart1223&on=1&rand=1`, six seeds in the story's gear (`&kit=1`). XP is each hero's, the average and the lowest and highest of the 24:

| Stop | Average | Lowest to highest | Widest gap inside one party | Level |
|---|---|---|---|---|
| First Lamp, first time | 7,551 | 7,262 to 7,762 | 500 | 5 |
| After the reseal, the king met | 14,835 | 14,522 to 15,022 | 500 | 6 for all, at that night's bed in First Lamp |
| Second Lamp | 18,526 | 17,172 to 19,902 | 2,166 | 6, half way to 7 |
| Halldor home | 22,981 | 20,672 to 25,278 | 3,255 | 6, some 7 at Second Lamp's next bed |
| The nest done | 28,071 | 25,210 to 30,461 | 3,717 | 7 for all, by Second Lamp's bed after it |
| Third Lamp won back | 33,772 | 30,530 to 36,813 | 4,595 | 7 or 8, at Third Lamp's bed: 12 of the 24 at 8 |
| The door, the road held | 42,872 | 37,230 to 52,476 | 13,295 | 8, two of the 24 still 7, at the bed there |

- **All six reach the door,** every flag earned. Falls, the save loaded each time: 0, 0, 0, 0, 4 and 4 from Second Lamp on, six of those eight on leg four; and four more in all on leg two.
- **The gap at the door** is the fights' own rule: at the black water one hero is sometimes the last one up, and takes the whole fight.
- **Not walked:** the caves' two missions and the consult. By sum, the consult takes an average party to about 47,900, a level 9 being 48,000; the caves would put them past it.
- **The earlier walks were of a party with next to nothing on.** A NEW GAME's own Barley has no armour (AC 11), and Aurdin's prepared spells stayed those of a low level, whatever his. `&kit=1` gives them what `SV.fixture` says the four wear at 5, and the casters' day made again at each level. In the bare gear the same missions pay the same: four seeds, 14,891 after the reseal and 18,794 at Second Lamp; three of the four reach the door. So the levels alone get a bare party past the black water, where it stopped before; what the gear changes is Third Lamp, lost 25 times in those four walks (one never won it before the bench gave up) and not once in the six.
- **Found and mended:** a party caught by the sect's blades in a night at the door could stand in the court past the one row that says the road is held, and never be told (two of the first six walks). It is asked from anywhere in the court now (`js/roadheld.js`).
- **A long rest pays what is owed first,** so a hut cast where the raid was won gives the level that night.
- **For another mission** (the stair's): `D.highway.PAY.add('<JOURNAL id>', <XP>, '<the flag it is done by>')`, in a file loaded after `roadpay.js`; it pays on any floor.
- **Benches:** `roadpay1223`, new, 9 checks. **Changed because the ruling did:** `hwbridge1219`, its two checks on the king's measure (the XP whole; the XP halved, and said), now his share and nothing halved. `roadstart1223` and `roadwhole1223` print all four heroes' XP. No fight was changed.
- **Seen:** the card at First Lamp and the JOURNAL's page, in Chromium. **Not seen:** a player's hands on it; the king's second-mace card with its new line.
- **Gate:** the seat gate GREEN, 84 checks in 336 s, on `ea3cfc7f` (the stair seat's first piece merged in). The 48 older road and Sólskaft benches clean after it.

PATCHLOG lines, drafted:
- 2026-12-23 · `7685017a` · the story build · Every mission of the road pays XP at its close, the whole figure to each of the four, and the JOURNAL says what; from 5 at the gate, 6 after the reseal and half way to 7 at Second Lamp; bench `roadpay1223` (a cloud seat) · *"Everything that is completed gets a mission reward and is valid lever. Downed heroes fall behind as now"*
- 2026-12-23 · `7685017a` · the story build · Pyro takes no share of a fight's XP on one mace and a guest's share on two; the halving is gone (a cloud seat) · *"Return to pyro's cut to the party, normal cut for two mace case, and ingrith seal xp lever as well"*
- 2026-12-23 · `7685017a` · the story build · The road is marked held from anywhere in the court before Deepholm's door; a night fight there could leave the party past the one row that said it (a cloud seat)

### Item 26, the rests -- 2026-12-23, the rests seat, `beadacfc` `48e0c505` `3bce1bfd`

- **The rope:** Rope Trick is worked with a Rope & Grapple or a Rope of Climbing in the pack, and it is kept. With neither, a skein of Gulch Silk is spent. The menu's box says which in its first line (`js/rules.js` R.restPart). The first game keeps the silk.
- **On the road:** both rest spells were refused on every floor. They work on the road's floors, the caves and the General's Cut, with nobody tracking the party; not in a station with beds, nor in Third Lamp while it is the drow's. Rope Trick there takes an hour. The hut's night is the house's own sleep, so the word from below comes with it; the sect's two stand outside the dome at the waking, and nobody is caught asleep.
- **The computer** (`deep16/js/fieldai.js`, `D.fieldai.on`, `rest`): between fights it takes an hour on the hit dice, a rope, a hut or a bed, and says why. Spent (slots under 35 in 100) and slept too lately, it waits for the day's long rest if it has a whorl or a bed. It goes through the same cast and the same rests as a player's menu. It buys a whorl and a rope from a seller on the floor it stands on, keeping 50 silver. It keeps the last 2nd-level slot for the rope till a friend is down.
- **What it costs a fight:** Aurdin's day is full at every level from 5 to 9, so Rope Trick takes a fight spell's place: Burning Hands at 5 and 6, Shatter at 7 and 9, Hold Person at 8. It is said on a card, and only with a rope or a skein in the pack. The fight day itself (`prepDefault`, his 10-05 ruling) is unchanged.
- **The road with it,** at level 7, 20 runs a cell (60 on the last), the same seeds along a row, the slots left when the last fight starts in brackets:

| Stretch | An hour when hurt, as item 19 | The computer's rests, a rope | And one Dome Whorl |
|---|---|---|---|
| Second Lamp to Halldor (before `3bce1bfd`) | 20 of 20 (73) | 20 (84) | 20 (84) |
| Second Lamp to the nest | 20 of 20 (72) | 20 (81) | 20 (81) |
| Second Lamp to the raid | 16 of 20 (64) | 18 (72) | 18 (76) |
| Third Lamp to the caves' pocket | 18 of 20 (24) | 18 (36) | 18 (62) |
| Third Lamp to Deepholm's door | 52 of 60 (17) | 59 (23) | 59 (88) |

- **Read:** the gain is likely Arcane Recovery, which item 19's runs never took, and an hour taken sooner (not tested apart). The rope itself was climbed 0.1 to 0.3 times a run. A whorl got nobody further here; it fills the slots for the last fight, and costs 14 to 18 hours more. 52 against 59 is likely real; the 20-run rows are too few to tell 16 from 18.
- **Found and mended:** the day the computer prepared did not reach the figure in the fight, so it could cast the spell it had left behind. Benched. Numbers from before that fix are not in the table, but for Halldor's row.
- **Bench:** `fieldrest1223`. The runs: `python dev/stretch-probe.py 20 7 5 ai` (or `hut`, `1`). **To see it:** `deep16/?roam=hw_blackwater&at=11,20&face=0,-1&hour=20&lvl=8&hut`.
- **Seen:** the menu's box, both casts by the keyboard, the dome and the morning, in Chromium. **Not seen:** a player's hands; the shelf and the walk to a bed on another floor are benched and named, but no measured run used them. On THE WORLD Rope Trick still takes no time, as before.
- **Seat gate:** GREEN, 81 checks in 313 s, on `f58bcee0` (every lane's work to 17:00Z merged in).

PATCHLOG lines, drafted:
- 2026-12-23 · `beadacfc` · the story build · Rope Trick is worked with a rope in the pack, and keeps it; the Gulch Silk only with none; both rest spells work on the road's floors; bench `fieldrest1223` (a cloud seat) · *"Having a rope work for rope trick (it runs on spider web) might need built"*
- 2026-12-23 · `beadacfc` `48e0c505` `3bce1bfd` · the story build · A party the computer plays rests between fights, by an hour, a rope, a hut or a bed, and says why; `dev/stretch-probe.py` runs with it on or off; bench `fieldrest1223` (a cloud seat) · *"the AI might have to learn it can use rope trick and tiny hut"*

### Item 20, the consult -- 2026-12-23, the caves lane, `afc47e0c`

- **Built:** `deep16/js/consult.js`, the first game's scene and words. The king's word at the vault doors on `highwaySecured`; Ingrith behind the toll counter in Sólskaft; she walks down as a guest; E at the door, or a word with Dagny, plays it; the Sunshaft Staff, offered to Aurdin's hands; the one ruled milestone, 5,000 each; `expansionDone`.
- **Left out, as asked:** the credits, THE ROAD IS HELD, the shop line. The walk home is on foot or by the wheels at their price.
- **Mine to overrule:** she sets the way to the door as she did to the breach, and the party breaks off as it did then. She cannot be lost in a fight. She will not go up into Silverton: out of the vault doors she is back at her counter. Afterwards Dagny gives the talk behind the door a week, and the king asks once whether Ingrith looked back.
- **The journal:** `thedoor` is in it, with the marker at each step.
- **Bench `roadconsult1223`,** 13 checks: from the king's word to the door, home on foot to Second Lamp, the morning, and a save with her along. **Seen:** stills of the open door and the counter. **Not seen:** the scene in motion.
- **Seat gate:** 79 of 80 on `b4c85aa4`. The one RED was `roadwhole1223`, which wanted no mission pinned once the road is held; the journal now goes on to the consult, so the check asks for `thedoor`. Clean after it.

PATCHLOG line, drafted:
- 2026-12-23 · `afc47e0c` · the story build · The consult at Deepholm's door: Ingrith walked down the held road, the door open the width of one dwarf, the Sunshaft Staff, and home, with no credits; bench `roadconsult1223` (a cloud seat) · *"Build to the wall"*

### Item 27, the Pocket DM's label counts hit points -- 2026-12-23, the label lane, `7d913cf`

- **Built** (`deep16/js/pocket.js`): each hero's four DMG thresholds times their own maximum over the SRD's average for that class, level and CON, never under 1 (`PK.hpAvg`, `PK.hpOver`, `Pocket.heads`). Aid is taken off; what a fight or the camp did to the maximum is not read. A race's or a subclass's extra hit point a level is the hero's own and counts, so a dwarf on average dice reads a little over 1. The foes' side and the crowd's multiplier are untouched. `PK.diff` given levels alone reads as before, so the road's older benches keep their numbers.
- **The four, deadly at:** level 5, 4,400 before and 5,959 now (x1.35; 200 hit points against 148). Level 8, 8,400 before and 11,694 now (x1.39; 328 against 237). At 1, no change. Four ogres against the four at 8: MEDIUM before, EASY now.
- **Every caller looked at:** THE FOES, THE MODULES, the long rest card before the trial, the next-fight line between a module's fights (these four say "HP counted" once each); the fight's opening card and the play record take the same label without the note. The ladder's rungs show on THE FOES. The DM's builder has no call to it.
- **Rolled fights are bigger for the four,** as the briefing seat leaned: the dial starts at the first CR that reads HARD, the ladder's rungs climb from there, and the trial is the first table at twice deadly. Means of 20 draws of the same tables, before and after: at 3, dial CR 2.6 and 3.2, trial CR 5.9 and 7; at 5, 6.4 and 7.8, 11.9 and 14.8; at 7, 8.1 and 10.4, 16.5 and 22; at 8, 10 and 12.7, 20.8 and 24.6. Not played: whether the four still win that trial.
- **Stored modules keep their foes; labels that moved,** for the four at each one's own level: The Fare Home (3), fight 3 MEDIUM to EASY, fight 9 DEADLY x1.1 to HARD; The Feast (5), fight 2 MEDIUM to EASY, fight 3 HARD to MEDIUM, fight 4 DEADLY x1.4 to DEADLY; The Wagon Road (1), none.
- **No old bench's expectation was changed.** New bench `pocketlabel1223`, 13 checks. Against the old file it stops at its first check (the new function is not there), so its later checks were not each proved RED.
- **See it:** `deep16/?pocket&try=label5` and `deep16/?pocket&try=label8`, THE FOES at once on a test table; your own table is not touched.
- **Gate:** the seat gate GREEN, 77 checks, 307 s, on `6c14938` (its first run was RED on this bench alone: averages of two random rolls; it draws the same tables for both now). Another merge came after it, with this bench run again and not the seat gate.

PATCHLOG line, drafted:
- 2026-12-23 · `7d913cf` · the road (item 27) · The Pocket DM's difficulty label counts the party's own hit points: each hero's DMG thresholds times their maximum over the SRD's average, never under 1; the dial's first setting and the trial follow it, modules keep their foes. Griz: *"The CR determination doesn't factor in max hp for the good guys"*; *"yes, fix the Pocket DM difficulty label too"*.
### Item 19, the whole way, measured -- 2026-12-23, the road seat, `44d53143`

**What the XP really gives: level 7, all the way down.** The whole story walked from Second Lamp at 23,000 XP, random fights on: 23,770 with Halldor home, 25,900 after the nest, 27,900 at Third Lamp's relighting. Level 8 is 34,000. The guests take their shares, so the four are paid 4 parts in 9 in the nest. The plan (recut-ladder) has 8 at the raid and 8 to 9 on leg four. The caves and the giant's cut, if walked, add about 3,000 each. FOR-GRIZ 20.

**The stretches,** bed to bed, 20 runs each, the class tactics playing the four, random fights on, everything carried, an hour's rest after a fight that leaves them under three quarters (`python dev/stretch-probe.py 20 7 1,2,3,4,5`):

| Stretch | Before, at 7 / 8 | Now, at 7 | Now, at 8 | Slots left when its last fight starts (7) |
|---|---|---|---|---|
| Second Lamp to Halldor, the king along | 20 of 20 | 20 of 20 | | 73 in 100 |
| Second Lamp to the nest, Halldor and four | 20 of 20 | 18 | | 72 |
| Second Lamp to the raid, Brann and Hedda | 20 (at 8) | 15 | | 61 |
| Third Lamp through the caves to the pocket | 5 (at 7) | 18 | 20 | 24 |
| Third Lamp to Deepholm's door | 3 / 10 | 15 | 18 | 14 |

In a whole walk from Sólskaft the first three are met lower than that (52 to 79, 55 and 36 in 100 in the two walks I read), because the party comes to them by leg one and leg two.

- **Moved, by numbers and places only:** the nest six spiders for five (13,000, just at DEADLY for the nine with the four at 1.4). Halldor's fight for the four alone seven for five (20 won of 20, 86 left). The raid's sixteen: captain, weaver, six drow and five giant spiders for twelve drow (13,500, the top of HARD); alone, captain, weaver, four and two. The cut one earth elemental for two, which is what the first game's own line describes. Leg four's random fights at 24 to 40 steps for 12 to 22. The gallery three phase spiders for four; the hold three giant spiders in place of two and three phase.
- **Not moved:** the drow's line, the black water (it is still the one that kills: 5 of 20 at 7), the trolls, the giant's cut, the General, the cleric, the blades.
- **A ruled thing the grid never had:** random groups grow with the guests present, the first game's own sum (Pyro 1.5, "do 1.5"). On the road's floors now.
- **Resting, as it really is:** WAIT gives an hour's rest and never a night. **The three lamps' hearths gave a long rest as often as they were asked;** they keep the 24 hours now and offer to wait till then, and so does the barracks' bunk.
- **The Tiny Hut did not work on the road:** every floor said "nowhere a tent could go". The rests seat and I both built it at the same hour; theirs is fuller (`deep16/js/fieldai.js`, item 26) and is the one kept. `roadnights1223` benches it too. **What one buys:** on Deepholm's road at 7, before the sizes moved, the last fight was met with 78 in 100 of the slots instead of 14, and still 7 of 20 got through instead of 3: what was short there was levels.
- **The purse:** the whole road paid about 440 silver by Third Lamp. A whorl is 250. Pricey stands.
- **For the caves' seat:** I changed your two lists (`GFOES`, `HFOES`) and the two counts in `roadhold1223`; the reasons are in the comment over them.
- **Broken by me and mended:** the journal's marker had taken `HW.WAY`, Ingrith's leading of the party; it was on the branch from `c85b55d2` to `d7ddd1f0`. The gate caught it.
- **Bench:** `roadnights1223` gains the hearths' 24 hours and the hut (6 checks).

**Measured again with the computer's own rests on** (`python dev/stretch-probe.py 20 7 1,2,3,4,5 ai`: `js/fieldai.js`, a rope and no whorl), after the three changes under the table. Level 7, 20 runs each:

| Stretch | First pass, no rests of its own | Its rests on, before the changes | Now | Slots left when its last fight starts |
|---|---|---|---|---|
| Second Lamp to Halldor | 20 | | 20 | 84 in 100 |
| Second Lamp to the nest | 18 | | 20 | 81 |
| Second Lamp to the raid | 15 | 16 | 18 | 72 |
| Third Lamp to the pocket | 18 | 18 | 18 | 36 |
| Third Lamp to Deepholm's door | 15 | 12 | 20 | 21 |

- **The black water's two elementals rise four squares ahead of the four, not at their elbows.** Alone at level 7: 27 of 30 won with half the hit points left, now 30 of 30 with three quarters. Still two, as he ruled 10-14. It was where all 8 of the lost runs on that stretch ended. With only the plain hour's rest of the first table the stretch is 17 of 20 now, and the 3 lost are still lost here: arriving worn, it is the one to be rested for.
- **A creature that comes alone stays alone.** The sum that grows random groups with the guests made one xorn two, which FOR-GRIZ 12 had ruled out.
- **A soft-lock, found by the runs and mended:** walk off a floor with a creature on the party's heels and the old floor began its fight over the new one; nobody could walk after. `js/mines.js` `M.off` leaves what was coming behind. Any floor could do it, not the road's alone.
- **Bench:** `roadleave1223` (2 checks, both RED on the old files).
- **Left as it is:** the first three stretches start their last fight with more slots than the quarter to a half aimed at. They are measured from a full bed; walked in from legs one and two they are met lower. A whorl still buys slots and not survival (stretches 3 to 5, before the changes: the same runs got through with one as without).

### From a new game to the door -- 2026-12-23, the road seat, on Griz's question whether a live game can be played all the way

`mode=roadstart1223` (`&on=1` for the whole road, `&rand=1` the random fights, `&plvl=` the level): NEW GAME's four on Silverton's Gate Plaza, none of the road's flags given, no door past the first. E at the vault doors, the king, the gate, leg one, First Lamp's night, Ingrith to the breach and back, the circle, leg two, Second Lamp, then the journal's marker. Saved and loaded at both lamps; a fall loads the last save.

| Start | Random fights | How far |
|---|---|---|
| 7 | on | The door, every flag earned, 3 falls |
| 7 | off | The door, 3 falls |
| 6 | off | The door, 1 fall |
| 6 | on, two runs | Every step to the black water, and 12 falls before the bench gave up; one of the two beat the water once, and was then killed asleep in the cut by the two blades |
| 5 | on, off | The same |

- **No step is broken.** What stops a lower party is the black water's two elementals.
- **The road alone does not raise them a level:** in at 5, still 5 past Third Lamp. The squad at the mouth, sized for 6, beat a party of 5 in 3 tries of 5.
- **Limits:** one run a row but the one that says two; the computer plays the fights; the four together at the chosen level, not hired one by one; the road's scenes run as words, not on their own screens.

PATCHLOG lines, drafted:
- 2026-12-23 · `44d53143` · the story build · The road's fights sized by the stretch between beds, with hit points and spell slots carried (`dev/stretch-probe.py`); random groups grow with the guests (a cloud seat) · *"I think the difficulty is also about testing the resource management (i.e. spell slots) over multiple fights."*
- 2026-12-23 · `44d53143` · the story build · The lamps' hearths keep one long rest in 24 hours; bench `roadnights1223` (a cloud seat) · *"testing the resource management (i.e. spell slots) over multiple fights"*
- 2026-12-23 · `5f07d215` · the story build · A party that walks off a floor with something at its heels no longer finds itself unable to walk; the black water's two rise ahead of the party; a lone creature stays alone whoever walks along; bench `roadleave1223` (a cloud seat) · *"I think the difficulty is also about testing the resource management (i.e. spell slots) over multiple fights."*

### Item 22 again, the second look -- 2026-12-23, the eyes seat, `ae594740` `9b1145d5`

What the first report left, where code could settle it; the answers nobody had played; the Skylights' call and a hut night.

| Stop | What was seen |
|---|---|
| Halldor and his four | **Fixed:** all five walk with the party, seen, from the yard on, in Sólskaft and on the road. |
| Sif | **Fixed as far as stock goes:** another cloak and another figure than Hroar's. Her face is still the bearded one, the only dwarf face in stock: art-wanted 154. |
| "The lamp is out" | **Fixed:** said in a dark room. |
| The gallery's ledge | **Fixed:** a violet light on the two drow while the words point at them; the fight opens on "Then the stalagmites move." |
| The raid | **Fixed in part:** every foe has a violet edge, a look only, no rule touched. The drow's own darkness still hides the party when it falls on them. |
| The cleric, yielding | **Fixed:** he goes down, on his own drawn row. |
| The cleric, asked (all four questions), killed | Right. Vivian lifting the paper, and his catching her, were not played here; the bench has them. |
| The blades: HE WENT DOWN, NOTHING TO SAY, ASK THEM | Right. **Fixed:** an answer ran past its button (it reads "THEY ARE TWO. YOU ARE NOT." now), and "The camp is very quiet" was said on a road. |
| The hold's shaft and bare square; the climb down | Right. The climb up was not looked at. |
| The gold marker | **Fixed:** it keeps under the floor's cards. |
| Dagny | **Fixed:** she says who she is before she writes them down. |
| The Skylights, with the king | The runner and his words right. **Fixed:** he stood on top of the party. The one fight watched, the computer playing at 7, was lost to the glass in round 13. |
| The Skylights, in Silverton, and told after by Thyra | Right. The fight there was watched to round 7. |
| A hut night on the road, and the blades outside it | Right. **Fixed:** the morning said the dome thinned and went, and no dome was ever drawn. There is one now, in code. |
| The consult (20): the king's word, Ingrith at the counter, the door, the toll, the king after | Right, and the open door is the best picture on the road. **Fixed:** with her gone from the counter, the hint line read "E: talk:ingrithToll". The walk down with her, floor by floor, was not looked at. |

- **Checks changed because the behaviour did:** `roaddoor1223` reads Dagny's three lines from wherever the road held left her.
- **Benches run on the merged tree, all clean:** `roadseen`, `roadpetition`, `roadword`, `roadafter`, `roadnest`, `roadhold`, `roadcleric`, `roadblades`, `roaddoor`, `roadraid`, `roadpinned`, `skycall`, `skyfight`, `fieldrest`.
- **Seat gate, for the gate seat:** my one full run was RED on `roadraid1223` alone (74 other checks ok, 313 s), on the relief not being counted; it was RED without my commits too, and is mended since. No full run of mine on this tree.
- **A bench that fails by chance:** `roadraid1223` wants Brann to walk more than two squares to the tower; one run in a few, the fight ends beside it and he walks one or two. The game is right.

PATCHLOG line, drafted:
- 2026-12-23 · `ae594740` `9b1145d5` · the story build · The road's second look: Halldor and his four seen walking with the party, the cleric down when he yields, the drow edged in the dark raid, the Tiny Hut's dome drawn (a cloud seat) · *"Build to the wall"*

### Item 25, the Skylights on the clock -- 2026-12-23, the skylights seat, `c192eb2`

- **Built:** `deep16/js/skycall.js`. Day 12, the fight at 16:00 (`SC.CLOCK`). It calls `edifice` as it stands; nothing in the fight was changed.
- **With the king:** a runner comes before the hour, by the road from that floor back to the nearest lamp reached: 15:30 at a lamp, 12:30 on leg two or leg three, 10:30 at the north cut. Save offered, the walk to the lamp on one card, the fight, the same hours back to the square they left. Halldor pinned stays pinned. With the wounded along, the relief takes the litters and the party comes down at Second Lamp, where Thyra counts them in as built. In the General's Cut the runner comes in after them.
- **How the clock reaches the floors:** by marches, waits, beds and a fight's quarter hour, all able to jump the hour. A march is cut where the runner would meet them and its rest walked after; a WAIT stops at his moment; a bed waits till it is over. An hour's rest or a talk can run past by an hour at most.
- **Without him:** in Silverton or Solskaft within the hour, RUN TO IT or STAY. Anywhere else no word at the time; the first who would know says it after, once. Talmok fallen, two of the garrison, one pane boarded.
- **After:** Talmok, if he fell, is off the Hex's floor and card, and Korvin says so. The glass whole or cracked is read off the fight.
- **Lost:** the game over and the save, as ruled.
- **A game already past day 12 with the king on the road** (an older save): the giants come on the next day that can be reached.
- **Changed outside its own file:** a road floor can now be loaded from a save (each has a door in `W.DOORS`), and the fight's title card wraps its words when a floor calls it (`js/ui.js` `B.storyCard`).
- **Found by the scene check and mended** (`e87b45ad`): a player who left for the title in the middle of the call would not have been called again from the save.
- **For item 24:** `HW.skyRunnerDue(B)` and `HW.skyFoughtWithout(f)`, as that lane asked.
- **Benched:** `skycall1223`, the call on all 13 of the king's road floors and both of the General's Cut's, the march both ways, the wait, the bed, Halldor pinned and Halldor on the way home, the save and its load, Solskaft, Silverton, leg four, fled, lost, the Hex. The fight is stood in for there; `skyfight1223` fights one whole from the north cut and brings them back.
- **The odds, measured:** at 7, called from the north cut with one spell slot spent and the class tactics playing the four, won 6 of 9; two of the three losses were the king going down. A small sample. The fight's own bench, everyone fresh, won 32 of 40 (it gave the same rows at 6 and at 7, so it may not take the level). A party nearer 5 on day 12 is not measured. With the bare pack of a new game (no oil, no torches) the first three tries were all lost.
- **Seat gate:** GREEN, 80 checks, 385 s, on `722ce2b4`. The run before it was RED once on item 27's `pocketlabel1223` (the trial's number at 3); it passed twice with this file and twice without, so it looks like that bench's own dice. Its lane should pin them.
- **Seen:** frames of the running game: the runner and the king on leg three and at Second Lamp, the lamp's wheel turning, the fight's opening, the bells in Silverton, Thyra with the news. **Not seen:** a fight played by hand from the call; the scene after it; the words in the General's Cut.
- **Left for polish:** no boarded pane is drawn on the Edifice or in the orchard; the walk back to the lamp is a card, not walked.

PATCHLOG lines, drafted:
- 2026-12-23 · `c192eb2` · the story build · The Skylights come on the clock: day 12 at four; a runner finds the king on any floor of the road in time to be there, and without him it is Silverton's bells or the word of it after; benches `skycall1223`, `skyfight1223` (a cloud seat) · *"Skylights is on a clock trigger so we have to be ready for it to happen any time pyro with party. Happens without runner if pyro not with them on happen clock"*
- 2026-12-23 · `c192eb2` · the story build · Talmok fallen at the Skylights is off the Hex's floor and its card, and Korvin has a line on him, alive or not; bench `skycall1223` (a cloud seat) · *"all four leans stand, archive the talmok seat"* (11-19)

### Item 22, the road seen in motion -- 2026-12-23, the eyes seat, `66e391e9` `7c317104`

**How:** the doors opened in Chromium on the game's own page, its loop stepped by a script, every scene paged through on its faces, the set fights watched for their opening turns with `&watch` (the computer plays the four). Some hundreds of frames looked at. **Not a hand on it:** nobody played it by mouse or pad, no sound was heard, and each stop was opened by its door with flags, never as one walk from a save. Twelve frames: `seen/`.

**Two scenes were never said in the played game,** and every bench had passed them: the words under Third Lamp's lit tower after the raid, and Sif's word at the broken seal. A big floor bakes first and starts a frame later; the mark that called the scene was put on it too early and lost. A bench bakes nothing. `HW.onLaid` (js/highway.js) waits for the floor: **use it for anything marked on a floor right after `M.go`.**

**The commonest fault was the camera:** it stayed on the party while the words told of something off the screen. A road scene now takes `look: [x, y]`, and `cast: [[kind, x, y]]` to stand creatures there while it is told.

| Stop | What was seen |
|---|---|
| hw_ncut, the king's refusal | Right. |
| hw_pinned, the talk | **Fixed:** nobody behind the crates was on the screen while Halldor talked. |
| hw_pinned, the fight, with the king and without | Right. **Fixed:** a long order of turns ran over the square's numbers in the corner (every fight, js/ui.js); names past the edge are still not shown. |
| The relief at the cut's mouth | **Fixed:** the sergeant spoke from off the screen. |
| Second Lamp, the six counted in; the wheel | **Fixed:** Thyra spoke from off the screen. The wheel right. |
| The treasury | Right. Ingrith turns to the party. |
| The king's chest | Right. |
| The barracks, Halldor on the floor | Right. **Fixed:** "The captain's up", said in the morning, was wiped off within a second. |
| The yard, the petition | **Fixed:** Halldor put the north cut "just short of Second Lamp"; it is past it (RULED 10-14). **Left:** once they join, he and his four are not seen with the party until the highway. |
| hw_nest | **Fixed:** "She turns all her eyes on you" was said over an empty floor. The fight and the five walking out right. |
| The survivors, at Second Lamp and at Third | The talk right. **Fixed:** Sif at the seal, above. **Left:** Sif is "she" and wears the same bearded face as Hroar; "The lamp is out" is said in a lit room. |
| hw_sealroad, cut; Hedda's sum | **Fixed:** the camera goes to the fallen seal. |
| hw_lamp3, held; Geir at the north end; his night | Right. |
| hw_lamp3, taken | **Fixed:** the arrival said a tower burns there. The drow are now seen in the dark while Brann and Hedda speak. |
| The raid | Right for what was watched. Between the drow's darkness and the unlit station it is hard to follow. |
| Brann's walk; the lamp lit | The walk right. **Fixed:** the words under it, above, and the camera on the tower. |
| Third Lamp, ours: Geir, Brann, Hedda, the axe, the night | **Fixed:** a nameplate reading "Third Lamp" hung in the air at the axe. **Left:** Geir is told "on his back" and drawn face down (art-wanted 150). |
| hw_gallery | The fight right. **Left:** the two drow on the ledge cannot be seen when the words point at them; it is black up there. |
| hw_drowhold | **Fixed:** the drider and her two are there while they are told, and her description is not said twice. The shaft was not looked at. |
| hw_giantcut | **Fixed:** the same two things. |
| hw_deepway, the pocket, the night in it | Right. The climb was not looked at. |
| hw_fortfoot | **Fixed:** the camera shows the wall. The door shows only from close by. |
| hw_deeproad, the drow's line | Right. |
| hw_blackwater | Right, and the best-looking fight on the road. |
| hw_madecut: the trolls, the two in the walls | Right. In the cut the near elemental stands in front of the party and hides some of them. |
| The cleric: let go, and held then let go | Right. **Fixed:** the card of him arriving outlasted him. **Left:** "on his knees" is told of a figure standing. The other answers were not played here. |
| The blades: on the road, at a bed, in the caves' pocket | Right, on HE WENT UP. The other answers were not played here. |
| hw_sealroad, the seam | Right. |
| hw_door | **Fixed:** the great door was told while the camera was down the court. |
| After the raid (24): day one, the litters, the gate, the neck's wall | Right. **Fixed:** the litters were told before they could be seen. |
| The road held (15) | **Fixed:** Dagny was off the screen while she wrote. **Left:** a party that has not talked to her first hears her introduce herself after it. |

- **Also left, everywhere on the road:** the journal's gold marker is drawn over the arrival card's words when it points that way.
- **Changed:** `raid.js`, `wordbelow.js`, `pinned.js`, `petition.js`, `nest.js`, `warway.js`, `highway4.js`, `copper.js`, `afterraid.js`, `roadheld.js`, a line or a few each; the machinery in `highway.js`; one line in `counter.js`, two in `ui.js`.
- **Bench `roadseen1223`,** 9 checks: the camera and the figures at six scenes, the lost mark, the morning's word. `roadpetition1223` reads that word on the new floor now.
- **Seat gate:** RED on `roadraid1223` alone, not from this item; see the second look, above.

PATCHLOG lines, drafted:
- 2026-12-23 · `66e391e9` · the story build · The words under Third Lamp's relit tower and Sif's at the broken seal are said in the played game; both were lost when a big floor was laid; bench `roadseen1223` (a cloud seat)
- 2026-12-23 · `66e391e9` `7c317104` · the story build · The road's scenes show what they tell of: Halldor's crates, the broodmother, the drow in the dark station, the lamp lit, the litters, Deepholm's door; bench `roadseen1223` (a cloud seat)

### Item 24, after the raid, what Pyro orders -- 2026-12-23, the caves lane, `4f06a446`

- **Built:** `deep16/js/afterraid.js`, all of the plan's table. The clock is `raidT`; `raidDay1` (12 hours or a long sleep), `raidDay2` (48) and `raidDay3` (72) follow it and can be set on a test door. A save from before this file starts its clock at its next floor.
- **The litters** are met once, on `hw_sealroad` or `hw_ncut`, between two and six days after the raid. If nobody walks there in that time they are simply home. They wait for the Skylights' runner if both fall together (`HW.skyRunnerDue`, item 25's to name), and the king's line waits if the Skylights were fought without him (`HW.skyFoughtWithout`).
- **The gate is a drawing.** It shuts no square, and it stands open when the party is within three. Benched: into the caves and out again at every stage.
- **Changed from the plan:** the neck's wall has a barred door in it, opened for the party. A solid wall would have cut the loop by the nest and stranded what hangs in it.
- **Mended in js/raid.js's words:** "Five days" is now "They said five days. The king's made it one." Hroar and Sif walk with the litters and are back at the lamp two days after they are met. If the four won it alone, those two keep the lamp and do not walk.
- **Geir's knife** cannot be lost: the relief's sergeant keeps it for a party that never searched him.
- **Bench `roadafter1223`,** 18 checks. **A check changed, because the behaviour did:** `roadraid1223` counted three people at the lamp after a night there; the relief is in by then, so it counts six. **Seen:** stills of each state and the litters on the road. **Not seen:** any of it by a player's hands.
- **Seat gate:** 75 of 76 on `e33a930a`, the scene probe GREEN (103). The one RED was `pages-probe`, on a file of item 20's that lay unfinished in the folder and is in no commit.
- **Stand-ins:** art-wanted 153.

PATCHLOG line, drafted:
- 2026-12-23 · `4f06a446` · the story build · After the raid the lamp changes by the day: the relief, two crossbows and then a gate at the broken seal, Second Lamp made up, and Geir carried home up the king's road; bench `roadafter1223` (a cloud seat) · *"consider what pyro would order done in response to the raid and how much of that a player would see"*

### Item 15, the road held -- 2026-12-23, the road seat, `c85b55d2`

- **The whole story now walks by the journal alone.** Bench `roadwhole1223` stands a game in Second Lamp's bay with the king and half a word about the north cut, and then only goes where the journal's marker stands. It finds Halldor, brings him home by the wheel, takes the king's periapt, sleeps, hears the petition, clears the nest, hears the word from below, is mustered, wins the raid, sleeps at Third Lamp, breaks the drow's line, crosses the black water, passes the cut and the cleric, and holds the road at Deepholm's door: about 130 hours, four nights, no door past the first and no flag set by the bench. Seeds 5 and 17 at level 9.
- **Built:** `deep16/js/roadheld.js`. `highwaySecured` and `roadHeld` at the door, with Dagny's slate. The missions run in one line with nothing missing between: the captain, bring them home, the halls, the nest (it now says to sleep once she is dead), Third Lamp, the road to the door. A finished one hands its pin on; a mission the player pinned is left alone. The caves' two are the player's to pin.
- **The marker:** gold, as the town's: the next way off this floor by the shortest road, over the marches, Sólskaft's ramps and stair, the north cut and the neck. It never points at a wheel, since a crossing costs.
- **For item 20:** the consult opens on `highwaySecured`; `thedoor` in content/quests.json is not in the journal's list yet.
- **Mended on the way:** a party whose muster screen was shut before its end walked down without Brann and Hedda. They join at the road's mouth now.
- **Found for item 19:** at level 8, two runs of three fell at the black water on their way from Third Lamp's bed, with a third of their slots spent on the drow's line, before the bench took an hour's rest after a costly fight. Fresh, the same fight was won 39 of 40.
- **Seat gate:** GREEN, 71 checks, on the tree with item 9. Two later runs were stopped by me: one read a bad merge of mine, one hung when I ran three whole-road walks beside it and the machine ran out of memory. With this item: under item 19's report.
- **Not seen:** the marker in motion; Dagny's scene on her face.

PATCHLOG lines, drafted:
- 2026-12-23 · `c85b55d2` · the story build · The road is held at Deepholm's door, and the journal and its marker lead all the way down to it; bench `roadwhole1223` walks the whole story by the marker (a cloud seat) · *"build us all the way to the door of deepholm"*

### Items 9 and 16, the raid and the nights -- 2026-12-23, the road seat, `40086134` `45817fc3`

- **Built:** `deep16/js/raid.js`, `deep16/js/nights.js`. Third Lamp in the drow's hands: GO IN, CREEP UP FIRST (one try; heard or fought once, it is not offered again), NOT YET. The fight on the station's own floor. Brann walks to the tower and lights it; Hedda counts the crates and finds thirty-six; the two stay and Hedda keeps the wheel. Geir, the knife, the axe. If the four won it alone, Hroar and Sif come back to keep the lamp.
- **Open from here for real:** `raidWon` is earned in play, so leg four, the caves, the bed, the save and the wheel are too.
- **Measured at 8, 40 fights each** (`python dev/raid-probe.py 40 8 t12,a6`), the class tactics playing the four:

| | Won | Rounds | Hit points left | Downs of the four, of the two, a fight | The four's share of the damage |
|---|---|---|---|---|---|
| Captain, weaver, twelve drow; with Brann and Hedda | 40 of 40 | 4.0 | 77 in 100 | 0.07, 0.12 | 77 in 100 |
| Captain, weaver, six drow; the four alone | 40 of 40 | 4.1 | 76 | 0.05, 0 | 98 |
| The same with eight, crept up on | 40 of 40 | 3.8 | 93 | 0, 0 | 70 |

  **More drow do not make it cost more:** six, eight, twelve and sixteen were all won every time (88, 82, 77 and 78 left); an area spell clears them. Twelve is where the floor still reads. What would move it is a second captain, which I left for item 19 to weigh.
- **Corrected to canon while building 16:** the last three names on the wall are Brann's family, cut by Geir (lamp3-night), not nine; the first draft had nine. Five of the forty-one crates are gone, to the drow's hold (the caves' lane).
- **For the caves' lane:** a scene's `talk` can now name one of a floor's own squares on the simulator (`deep16/scenes.js`). `r-fortfoot-1223` passes with it; `r-drowhold-1223` still does not say its words (its square starts a fight).
- **Benches:** `roadraid1223` (11 checks), `roadnights1223` (4). `roadlamp31223` changed: its first sleep after the raid is a night's scene now.
- **Seat gate:** GREEN, 71 checks, with item 9's first pass on the merged tree; GREEN, 68, with item 8's. With this push: under item 15's report.
- **Seen:** stills of the station taken and relit. **Not seen:** Brann's walk to the tower, or the fight, in motion. The words under the lit lamp wait for the party's first step.
- **Stand-ins:** Geir's body (art-wanted 150); the barricade is Sólskaft's crates.

PATCHLOG lines, drafted:
- 2026-12-23 · `40086134` `45817fc3` · the story build · The raid on Third Lamp on its own floor, in by the hall or crept up on; the lamp lit, Brann and Hedda staying, Geir found; bench `roadraid1223` (a cloud seat) · *"first draft build the unbuilt"*
- 2026-12-23 · `45817fc3` · the story build · The nights at the lamps: Geir on the drow or the names, Brann at the wall, Hedda with the knife, the two on the way down; bench `roadnights1223` (a cloud seat) · *"lamp three might be about the drow or things further up the road"*

### Items 14, 12, 13 and 21, leg four's lane -- 2026-12-23, the leg four seat, `1488694d` `4777d126` `faaf7956` `8a28e619`

**The lane is done.** Everything on leg four sleeps till `raidWon` (item 9 sets it), so an old save at the door walks home through quiet floors; till item 9 is in, the doors below carry the flag.

| What | Door, after `https://grimgriz.github.io/dragonsleep-8bit/` once it ships |
|---|---|
| The drow's line, north a few steps | `deep16/?roam=hw_deeproad&at=11,31&face=0,-1&hour=18&lvl=8&flags=raidWon` |
| The black water, north a few steps | `deep16/?roam=hw_blackwater&at=11,25&face=0,-1&hour=20&lvl=8&flags=raidWon` |
| The troll hole at 9,27, then the cut at 11,15 | `deep16/?roam=hw_madecut&at=11,30&face=0,-1&hour=22&lvl=8&flags=raidWon` |
| The cleric, three steps north | `deep16/?roam=hw_madecut&at=11,11&face=0,-1&hour=22&lvl=9&flags=raidWon,elementalDone,trollsDone` |
| Those behind him: sleep at the hearth, or walk out south | `deep16/?roam=hw_lamp3&at=8,31&face=0,-1&hour=2&lvl=9&flags=raidWon,lamp3Met,torvaldMet,torvaldFate` |
| The seam, off the west side | `deep16/?roam=hw_sealroad&at=19,23&face=-1,0&hour=14&lvl=8` |

- **14, the four fights** (`deep16/js/highway4.js` N4.FIGHTS): crates wall to wall over Deepholm's road with two ways through; the two water elementals either side of the stones; two earth elementals out of the cut's walls; two trolls in the hole, told at its mouth and fought only if the party walks in, a carter's purse (160 silver) after. Got away from, each keeps to its ground and is fought again.
- **Changed from the plan:** a captain and eight drow at the line, where it named four (the briefing seat's word, after this seat had built two captains and four: equally easy, and the words have one captain's voice). 5,500 by the DMG, a hair under HARD at 8.
- **12, the cleric** (`deep16/js/copper.js`): every branch of the first game's scene, on the floor. The checks are silent, as the supper's are.
- **13, the blades:** at a WAIT that is a rest, on any of the road's floors, or at a lamp's bed before it is slept in. **Changed from the plan:** a party that has not rested is met as it LEAVES Third Lamp, south or by the wheel; at its north end, as the plan had it, they would always have come before the lamp's bed, and nobody would ever have been woken by them. New: fled from, they come at the next rest and ask nothing. Not in Solskaft.
- **21, the seam** (`deep16/js/seam.js`): a dig off hw_sealroad's west side, two xorns, one diamond after. It waits for no flag.
- **The road is solid stone** on leg four and hw_sealroad (`noBurrow`): nothing comes up through the paving, his 10-29 word.

Measured, 40 fights each, the class tactics playing the four (`python dev/legfour-probe.py 40 8,9 <fight>`):

| | Level | Won | Rounds | Hit points left | Downs a fight |
|---|---|---|---|---|---|
| The drow's line | 8 / 9 | 40 / 40 | 3.5 / 2.6 | 96 / 99 in 100 | 0 / 0 |
| The black water | 8 / 9 | 39 / 40 | 5.5 / 4.5 | 67 / 78 | 0.68 / 0.17 |
| The troll hole | 8 / 9 | 40 / 40 | 3.1 / 2.8 | 86 / 89 | 0.03 / 0 |
| The cut | 8 / 9 | 40 / 40 | 5.5 / 5.2 | 80 / 84 | 0.35 / 0.15 |
| The blades, seen coming | 9 | 40 | 2.2 | 90 | 0.05 |
| The blades, not seen | 9 | 40 | 3.5 | 74 | 0.95 |
| The seam | 7 / 8 | 35 / 40 | 10.2 / 9.3 | 58 / 70 | 1.32 / 0.80 |

- **The drow's line is walked over:** drow of 13 hit points and one fireball. Two captains and four (HARD, 7,600) came out the same, 96 in 100 left at 8; so did a weaver beside the captain. Item 19 can move it (`N4.FIGHTS.fallback.foes`).
- **The water costs nobody a swim:** in the bench none of the four was ever in it; a push stops at the edge, and the elementals' Whelm holds its catch on the stones.
- **The cleric** (20 at each level) yields inside the first round. He is one man of fifty hit points; left so.
- **Benches:** `roadfights1223`, `roadcleric1223`, `roadblades1223`. Older ones changed because the road now has people on it: `roaddoor1223` and `roadleg41223` walk it with the fights won and the cleric met.
- **For item 9:** `raidWon` wakes all of it. **For item 16:** the cleric and the blades are on the REVIEW shelf (`r-cleric-1223`, `r-blades-1223`). **For item 15:** the done flags are `fallbackDone`, `nagaDone`, `elementalDone` (`trollsDone` and `xornDone` optional).
- **Seat gate:** GREEN on each item: 64 checks on `ee465493` (14), 69 on `faaf7956` (12, 13), 71 on `b1690463` (21, with the other lanes' work merged in).
- **Seen:** still pictures of the crates, both elemental fights as they open, the cleric's first words, the drow behind them, the blades at the lamp's south end, the dig. **Not seen:** any of it in motion or by a player's hands.
- **Stand-ins:** the garrison's cart crates for the line. The seam wears leg one's truesilver. Art asked: 151.

PATCHLOG lines, drafted:
- 2026-12-23 · `1488694d` · the story build · Leg four's four fights stand on its floors: the drow's crate line, the two in the black water, the cut's walls, and an optional troll hole; bench `roadfights1223` (a cloud seat) · *"first draft build the unbuilt"*
- 2026-12-23 · `4777d126` · the story build · The copper scraper is met on the made road short of Deepholm's door, and the sect's two blades come after him at the party's next rest or on its way out of Third Lamp; benches `roadcleric1223`, `roadblades1223` (a cloud seat) · *"And that the copper scraper and those pursuing them can be encountered"*
- 2026-12-23 · `8a28e619` · the story build · The seam and its two xorns, optional, off the last stretch below Third Lamp; the road's paving there and on leg four is solid stone; bench `roadfights1223` (a cloud seat) · *"Pull the seam or put it optional"*

### Item 17, the look -- 2026-12-23, a builder seat (the caves lane)

- **Looked at, a picture each:** hw_ncut, hw_pinned, hw_sealroad (cut), hw_lamp3 (held), hw_deeproad, hw_blackwater, hw_madecut (both ends), hw_door, hw_nest, the five caves, and since the raid landed Third Lamp dark and Third Lamp relit. None is a bare rectangle.
- **In place already, laid by the seats that built them:** `hwfloor_p1` on every made and carved square, its dressed blocks on the causeway and from the midpoint sign north; the shore round the black water; `lamptower_p1` burning at Third Lamp; `deepholmdoor_p1` across the court's north wall.
- **Left as it is:** the road's edges against raw cave are cut square. `hwfloor_p1` has edge pieces for them, but legs one and two are laid without, and one road should not change its look halfway. A change for all four legs at once, if Griz wants it. The sheet's carved-to-laid join runs the other way round from the midpoint on hw_madecut (carved to the north), so that seam stays a plain change of stone.
- **Stand-ins on the way, and their asks** (`deep16-art-wanted.md`): the tipped cart and boot-marks, 142; Dagny behind her grille, 143; the crate wall, the lamp and the two hurt, 144; the pallets in the barracks, 145; the hold's silk, shaft and bare square, 146; the built wall and its door, 147; the giant at rest and the duergar's camp, 148.
- **The scene simulator** can now open a scene that starts on a step (`deep16/scenes.js`: a REVIEW row's `talk` may be any of the floor's own trigger ids). The two caves scenes are on the shelf by it.

### Item 8, the word from below -- 2026-12-23, the road seat, `94b3fc85`

- **Built:** `deep16/js/wordbelow.js`. The first long rest after `nestCrushed`, in any bed or at a camp, brings Hroar and Sif of Geir's watch; `wordBelow`; the built muster answers. A morning's save carries `wordDue` and they come at the first step after it is loaded.
- **Slept at Third Lamp:** the night's rest is theirs, then Geir gets them out by the south and stays. They stand on hw_sealroad.
- **The road after it:** north of hw_sealroad is shut till the muster, with the reason. The wide seal is on its face; Hedda reads it once. Third Lamp is dark, and its south hall stops them: item 9 replaces the script `hw2:raid` on the trigger `hw3Raid`.
- **For the caves' lane:** this reads `HW.wideCut` if it is there, and plain `wordBelow` till then. The opening behind the seal is yours to lay; the rock stands whole behind it here.
- **The random tables:** one xorn on leg three in place of two: 40 won of 40 by the four at 7, 11.7 rounds, 69 in 100 left (two: 3 won of 10, 23 left). Leg four's earth elemental with one xorn, at 8: 40 of 40, 6.1 rounds, 84 left; not changed.
- **The nest, the four's own share:** 63 in 100 of the foes' hit points go on the four's turns, 29 on the five's, the rest out of turn.
- **Bench** `roadword1223` (8 checks): Second Lamp, Sólskaft and a camp, once each; not on a night with no long rest; the save; Third Lamp's own night; the muster to hw_sealroad with Brann and Hedda.
- **Seat gate:** GREEN, 65 checks, on the merged tree with items 6 to 7. With this item: under item 9's report.
- **Seen:** a still of the seal. **Not seen:** the two at a bed or a camp in motion; a camp's scene has no picture behind it.
- **Stand-ins:** the slabs (art-wanted 149).

PATCHLOG lines, drafted:
- 2026-12-23 · `94b3fc85` · the story build · The first long rest after the nest brings two of Third Lamp's watch: the drow came out of the wide seal, from behind; the muster answers; bench `roadword1223` (a cloud seat) · *"First rest after brood, survivors of lamp 3 being taken show up"*
- 2026-12-23 · `94b3fc85` · the story build · Leg three's random table draws one xorn, not two (a cloud seat) · *"first draft build the unbuilt"*
### Items 10, 11 and 18, the drow's way, the caves, the giant's cut -- 2026-12-23, a builder seat (the caves lane), `c12e5b6`

**For the road lane, before items 7, 8 and 9:**
- **The seal has two switches,** both in `deep16/js/warway.js`: `HW.wideCut(flags)` (wordBelow or raidWon) and `HW.warOpen(flags)` (raidWon). **The opening itself is laid:** when it is cut, the three wall squares north of `HW.N3.WIDE` are floor three deep, the plug is gone and the look at it is gone. Item 8 only dresses it (the broken plug, the crates dragged through, runes face down). Between the two flags the party is turned back at it.
- **The nest (item 7) is joined to the giant's cut:** north out of the gap behind where she stood, half an hour, both ways, open once `nestCrushed` is set. So a party can come round behind the wide seal before the raid; it finds the gallery empty and the seal whole.
- **The five missing crates** of the raid's count are in the drow's hold; told at Third Lamp to `heddaLamp` or `hroarLamp`, `storesBack` is set and Hedda says "Forty-one" after. Nobody at the lamp yet points the party at the cut seal in words; the journal does.

**For the leg four lane:** the trace in the pocket shows for every `torvaldFate` of yours but `dead` (`HW.WAR.traceDue`).

- **Built:** `hw_gallery`, `hw_drowhold`, `hw_deepway`, `hw_fortfoot`, `hw_giantcut`, all in `deep16/js/warway.js`. From the road below Third Lamp to the fort's foot: nine hours and a bit each way, the pocket halfway.
- **The pocket** is a real camp: a long rest when one is owed, three watches on the caves' own table (`cavesway`: cloaker, xorns, gricks, darkmantles), the sleepers out of their armour, the morning saved there. No other save on the way.
- **Before the raid,** from the giant's side: nobody in the gallery, the back of a whole seal, and the way down hung with old silk that has not been torn.
- **The fort's wall** opens to nothing the party can do. The signs tell a DC 20 Arcana or Religion only that they hold. No word on the floor names anyone.
- **Pays:** a Wand of Web in the hold, 200 silver from whoever keeps Third Lamp (Hedda, or Hroar), 300 in the giant's strongbox. The two missions are in the journal already (`hwdrowway`, `hwfortfoot`), for item 15.
- **A crash fixed, and it was live on this branch for legs three and four:** any random drow group met on foot after `wordBelow` stopped the game ("reading 'build'"). The random table uses the first game's names, and the grid's drow go by others (`deep16/js/roam.js`, one line; both roads benched).
- **Also in `roam.js`:** a creature the first game never had pays no XP in a fight on a floor, unless its fight says `payCR`. Mine do, for the drider. **Not fixed elsewhere:** any other floor fight with a grid-only creature still pays nothing for it.
- **The sizes, raised at the lane's close on his hit-point word** (HARD at 8 is 7,840 to 11,760 on this road). Item 19 need not size these three again, only measure them in order:

| 40 fights each, level 8, fresh | Foes | Adjusted XP | Won | Rounds | Hit points left | Downs a fight |
|---|---|---|---|---|---|---|
| The gallery | a drow captain, a drow, four phase spiders | 9,300, HARD | 40 | 6.2 | 90 in 100 | 0.12 |
| The hold | a drider, two drow, two giant and three phase spiders | 12,250, a little DEADLY | 40 | 5.6 | 83 in 100 | 0.07 |
| The giant's cut | a stone giant, six duergar | 10,250, HARD | 40 | 3.5 | 86 in 100 | 0.12 |

  **Fresh, all three are won every time. As the hold is really met it is not:** straight from the gallery with no bed between, wounds and spent spells carried down, the four came in with 88 in 100 and **won 37 of 40**, 7.8 rounds, 57 in 100 left, 0.85 down a fight (`python dev/warway-probe.py 40 8 GH`). That is inside the plan's 75 to 95, so nothing was added and no bed was put in the gallery. The lists are `WR.GFOES`, `WR.HFOES`, `WR.CFOES`. For item 19: two stone giants and one duergar (12,000) left them 76 in 100 in 15 fresh fights, the only thing tried that bit a fresh party.
- **Benches:** `roadcaves1223` (21 checks, the two blades at the pocket's rest among them: the switches, every open square, the walk there and home, the climb, the night, the save, the wall) and `roadhold1223` (15: each fight got away from and won, the stores, the giant).
- **Seat gate:** GREEN, 67 checks, on `c12e5b6`; and at the lane's close GREEN, 71 checks, on `0b1b483`, all three lanes' work in it.
- **Seen:** still pictures of all five floors and the cut seal. **Not seen:** any of it in motion, a fight on them, or the two scenes on their faces.
- **Stand-ins:** art-wanted 146, 147, 148.

PATCHLOG lines, drafted:
- 2026-12-23 · `c12e5b6` · the story build · Behind the wide seal below Third Lamp, once the lamp is won back: the Cocoon Gallery, the drow's hold and its cut shaft, the lamp's five missing crates, counted and not opened; bench `roadhold1223` (a cloud seat) · *"the third leg leads to where the Drow that attacked the third lamp came from"*
- 2026-12-23 · `c12e5b6` · the story build · The caves from the drow's hold to the Warded Fort's foot: a climb, a night in a dry pocket, and a built wall with a door that does not open from this side; bench `roadcaves1223` (a cloud seat) · *"and leads to caves to the warded fort on the doors road, cave side"*
- 2026-12-23 · `c12e5b6` · the story build · The giant's cut between the nest and the gallery's back: a stone giant and six duergar, left alone or fought; it joins the nest to the gallery's back (a cloud seat)
- 2026-12-23 · `c12e5b6` · the story build · A random drow group met on foot no longer stops the game; the table's names for them were the first game's (a cloud seat)

### Items 6, 6a and 7, Solskaft between, its wheel, and the nest -- 2026-12-23, the road seat, `24a14a28` `c28268af` `fd476229`

- **Now played from Halldor's rescue to the nest's end:** `deep16/js/petition.js`, `skwheel.js`, `nest.js`. The king's periapt; Halldor on the barracks floor; a night (or 24 hours); his petition in the yard; he and four in the party; the neck, the nest, the five walking home, the lost patrol's gear.
- **His ruling, built:** the wheel is in the treasury, a fourth stop, at the lamps' price. The rescue lands there. Ingrith stands by it and takes the silver.
- **For leg four's lane:** Geir turns the party back at Third Lamp's north end till `raidWon`. A door past it, or `&flags=raidWon`, still opens your floors. The road benches that walk north through the lamp now carry `raidWon`.
- **For the caves' lane:** behind her is a gap, x 12 and 13, y 0 on `hw_nest`. `HW.NEXT.hw_nest.north` is null with a line in `HW.NORTH.hw_nest`; item 18 sets it. Nobody reaches it before `nestCrushed`.
- **For item 8:** `HW.lamp3NorthShut(flags)` says 'taken' between `wordBelow` and `raidWon`, with one plain line (`PT.L.taken`). The king at his doors after the muster still says his 12-09 line ("First Lamp ... I'll be there").
- **The nest, measured** (`python dev/nest-probe.py 40 7 5`, the class tactics playing the four): the broodmother and five phase spiders, 40 won of 40, 5.0 rounds, 92 in 100 of the four's hit points left, 0.07 of the four and 0.25 of the five down a fight. Above the plan's 75 to 95. Five is the most that is still HARD for nine; seven were won 10 of 10 too (92 left). Item 19 can move it: `NS.SPIDERS`.
- **Leg three's random table with the five along** (`mode=petitionmeasure`, 10 fights a row at 7). The table does not grow with them; the XP is split nine ways, so each of the four gets about 4 parts in 9:

| Drawn | The four alone: won, rounds, left | Nine: won, rounds, left |
|---|---|---|
| Duergar, 4 to 6 | 10, 2.4, 97 in 100 | 10, 1.7, 100 |
| Duergar and grimlocks | 10, 1.7, 97 | 10, 1.3, 97 |
| **Two xorns** | **3, 14.2, 23** | 9, 14.9, 41 |
| A cloaker | 10, 2.6, 97 | 10, 1.8, 100 |

- **Found, not fixed:** two xorns beat the four alone 7 times in 10 at level 7. They were in the table before this lane. FOR-GRIZ 12.
- **Benches:** `roadpetition1223` (17 checks), `roadskwheel1223` (5), `roadnest1223` (10). **Changed because the ruled behaviour did:** `roaddoor1223`, `roadleg41223`, `roadlamp31223` (raidWon to pass Geir), `roadpinned1223` (the crossing lands in the treasury).
- **Seat gate:** GREEN, 63 checks, on the merged tree with 6 and 6a. An earlier run was RED on two checks because a half-written file of mine was in the tree while it ran. With item 7: see the line under item 8's report.
- **Seen:** still pictures of the barracks, the yard, the treasury, the nest. **Not seen:** any of it in motion or by a player's hands; Geir's walk down his station is told, not shown.
- **Stand-ins:** the three pallets (art-wanted 145). FOR-GRIZ 12 and 13.

PATCHLOG lines, drafted:
- 2026-12-23 · `24a14a28` · the story build · Solskaft between the rescue and the nest: the king's periapt, Halldor mending, his petition in the yard, he and four walking with the party; Geir turns them back from Deepholm's road till the raid is won; bench `roadpetition1223` (a cloud seat) · *"restore the halldor bit, my apologies"*
- 2026-12-23 · `c28268af` · the story build · A wheel in Solskaft's treasury, both ways to every lamp; the rescue lands there; bench `roadskwheel1223` (a cloud seat) · *"Solskaft gets one in the treasure room."*
- 2026-12-23 · `fd476229` · the story build · The nest past the neck: the broodmother fought beside Halldor and his four, the lost patrol's gear, the gap behind her; bench `roadnest1223` (a cloud seat) · *"first draft build the unbuilt"*

**THE PLAYABLE WALK IS DONE (2026-12-23): Second Lamp's north end to Deepholm's door, on foot, every floor in order, and home again.** Halldor's rescue stands on it since item 5; no nest, no raid, no scraper yet. Eighteen hours of marching from Second Lamp. The doors, each `https://grimgriz.github.io/dragonsleep-8bit/` once Griz ships it, on this branch's own files till then:

| Stop | Door |
|---|---|
| The third leg, by the opening | `deep16/?roam=hw_leg3&at=21,42&face=0,-1&hour=10&lvl=7` |
| The north cut | `deep16/?roam=hw_ncut&at=21,42&face=0,-1&hour=12&lvl=7` |
| Halldor, pinned, up the north cut | `deep16/?roam=hw_pinned&at=11,26&face=0,-1&hour=12&lvl=7&guest=pyro` |
| Below Third Lamp, the wide seal | `deep16/?roam=hw_sealroad&at=21,42&face=0,-1&hour=14&lvl=7` |
| Third Lamp (add `&guest=pyro` for the king) | `deep16/?roam=hw_lamp3&at=11,52&face=0,-1&hour=16&lvl=7&flags=lamp1,lamp1circle,lamp2,lamp2Met` |
| Deepholm's road | `deep16/?roam=hw_deeproad&at=11,42&face=0,-1&hour=18&lvl=8` |
| The black water | `deep16/?roam=hw_blackwater&at=11,42&face=0,-1&hour=20&lvl=8` |
| The made road and the cut | `deep16/?roam=hw_madecut&at=11,42&face=0,-1&hour=22&lvl=8` |
| Deepholm's door | `deep16/?roam=hw_door&at=11,34&face=0,-1&hour=1&lvl=8` |

### Item 5, Halldor, pinned -- 2026-12-23, a builder seat, `e14358d9`

- **Built:** `deep16/js/pinned.js` (its own file, not highway3n.js: the nest will want room there). `hw_pinned` opens at the north cut's turn. Halldor in the one gap of the crate wall, two troopers and one more on their feet, two lying down. The first game's words, the fight, his leg (kit, ten of Lymen's pool, or he walks), the relief column walking in past the party, five hours home on one card, Second Lamp's wheel.
- **The king** will not go north off hw_ncut till `captainHome`. At Second Lamp he, Halldor and the wounded go up by the wheel: **his walk with the party ends there.** If he had stopped at Third Lamp he steps off the wheel to meet them. A new game no longer sees item 2's stop at Third Lamp.
- **Changed from the plan, the fight's size:** seven phase spiders with the king, five without. The five and three it named are MEDIUM by the DMG for all who stand in it, and were won 40 of 40 with 90 and 96 in 100 of the four's hit points left.
- **Measured at level 7, 40 fights each** (`python dev/pinned-probe.py 40 7 k7,a5`), the class tactics playing the four:

| | Won | Rounds | Hit points left | The four's downs a fight | Halldor down | The king's second mace |
|---|---|---|---|---|---|---|
| Seven, with the king | 40 of 40 | 5.5 | 86 in 100 | 0.17 | 12 | 5 (those pay half XP); 35 won on the first mace |
| Five, without him | 40 of 40 | 3.8 | 90 in 100 | 0 | 5 | |

  Still above the plan's 75 to 95. HARD is his rule ("1 keep"), so I stopped there; item 19 can move it. The levers are `PN.FOES` and `PN.ALONE`.
- **For item 6:** `captainHome` is set at Second Lamp's wheel, and the king has promised "just the thing", in a chest in Sólskaft. Unsaid and waiting for Sólskaft: `pyroTrusts`, `deep.homeCome`, `halldorHome` / `halldorHomeTended`. `captainTended` is 'kit' or 'lay'. The party rides up free that once, to First Lamp, or stays; after it a crossing costs as before.
- **For item 7:** the neck is two squares wide and turns the party back at `HW.PIN.NECK` (y 5); the floor's rows end at y 2. The relief (a drill-sergeant, two troopers) holds the neck and says something is still in there.
- **Bench `roadpinned1223`,** 18 checks: the beat door to door with the king and without, all three ways with the leg, Halldor down at the end, got away and come back, the wheel taken and not, home without going in, north refused with the wounded, saved with the captain along and loaded.
- **Checks changed, because the ruled behaviour did:** `roadnorth1223` (the cut's turn goes up now; the king passes it only with his captain home) and `roaddoor1223` (the king's walk to Third Lamp starts with his captain home).
- **Also run:** the other road, General's Cut and Sólskaft benches, and the scene simulator's probe with three new rows on the REVIEW shelf: clean.
- **Seat gate:** GREEN, 61 checks, on `e14358d9`. (The first run was RED on four probes for want of `pillow` and `numpy` in the gate's venv: install them beside `playwright`.)
- **Seen:** still pictures of the cavern, the first words, the fight's first round, the column on the road, Halldor on the wheel. **Not seen:** any of it in motion or by a player's hands.
- **Stand-ins:** the crates, the lamp and the two hurt (art-wanted 144). FOR-GRIZ 10 and 11.

PATCHLOG lines, drafted:
- 2026-12-23 · `e14358d9` · the story build · Halldor's six got out of the north cut: phase spiders fought beside him at the neck, the relief met, the wounded and the king sent up by Second Lamp's wheel; the king will not pass the cut before it; bench `roadpinned1223` (a cloud seat) · *"rescue, lantern out wounded - wounded tell about Brood mother, pyro has 'just the thing' in Solskaft"*

### Item 4, Deepholm's door, bare -- 2026-12-23, a builder seat, `9397183d` `8117aa9a`

- **Built:** `hw_door` in `deep16/js/highway4.js`: the court, the door in `deepholmdoor_p1` across the north wall with light under it, the grilles, the tariff board (it reads the caravan's line, for item 11), the weigh-station, the bench, Dagny (dagny_p1, pt_dagny) a step from her grille. The first E on the door is a look, every one after a try: "Deepholm. Not tonight." No shop, no ending words, no `roadHeld`, no `highwaySecured` (item 15). A save, no bed.
- **For item 6:** a save made here is floor `hw_door`, on the square they stand on (benched at 7,11). It loads and walks south to hw_madecut. Whatever item 6 gates must let that party walk home.
- **Bench `roaddoor1223`:** walked by the floors' own steps, the four alone and with the king. From Second Lamp at 07:00: hw_leg3 10:00, hw_ncut 12:00, hw_sealroad 14:00, hw_lamp3 16:00, hw_deeproad 18:00, hw_blackwater 20:00, hw_madecut 22:00, hw_door 01:00. The king stops once, at Third Lamp, and is with them again on the way home (Second Lamp at 19:00).
- **With the random fights on,** level 8, the class tactics fighting, Third Lamp to the door with no bed, four seeds: two fights each time; all four parties reached the door, with 320, 260, 225 and 220 of 328 hit points, the last with one of the four down; first-to-last caster slots mostly spent. Four walks is a look, not a measure (item 19).
- **Seat gate:** GREEN, 60 checks, 215 s, on `8117aa9a`.
- **GitHub's gate** (the full one, about 45 minutes), read 06:20Z: items 1, 2 and 3 (`62ceb4e9`, `d1c86a60`, `d0ff89cf`) ended success. Item 4 (`9397183d`, `8117aa9a`) ended failure on one check, `hwbay1210`: item 4 had put the door's sheet on the list every station loads. **Fixed in `1dab9d9a`** (`HW.DRESS_MORE`, a floor's own sheets); the seat gate GREEN on it, 60 checks, and the 48 older road, gulch and Solskaft benches clean. `9bd22291` and `3afa6495` were pushed before the fix and failed too; **the run on `1dab9d9a` ended success** (06:52Z).
- **For the next seats:** the seat gate does not run the road's older benches. After touching a table in `highway.js` or `highway2.js`, run the `hw*` modes too.
- **Seen:** still pictures of the court. **Not seen:** Dagny's face over it, or the scenes in motion.
- **Art asked:** 143, Dagny behind her grille.

PATCHLOG lines, drafted:
- 2026-12-23 · `9397183d` `8117aa9a` · the story build · Deepholm's door stands at the end of the road, shut: Dagny at her grille, the tariff board, a save, and the whole walk from Second Lamp to it; bench `roaddoor1223` (a cloud seat) · *"build us all the way to the door of deepholm"*

### Item 3, leg four, bare -- 2026-12-23, a builder seat, `d0ff89cf`

- **Built:** `deep16/js/highway4.js`: `hw_deeproad`, `hw_blackwater`, `hw_madecut`, his highway_4 turned, the road two squares wide. Two hours a march (three to the door). hw4's two drow groups wait for `wordBelow`; the naga stays in the draw.
- **The squares later items need:** the crate line `HW.N4.LINE`, x 8 to 15, y 20 on hw_deeproad, clear and wall to wall (item 14); the two that rise by the causeway at `HW.N4.RISE`, 8,21 and 14,21, a Large foe's space of deep water each (14); the troll hole `HW.N4.HOLE` and the cut `HW.N4.WALLS` (14); the made road north of the cut `HW.N4.MEET`, x 11-12, y 2 to 9 (12).
- **An engine line:** a push toward deep water (Thunderwave and its kind) stops at the edge as it did, and now says "stopped at the water" (`deep16/js/magic.js`). A shove there already knocks flat and says so.
- **The made road's look:** the highway sheet's dressed blocks from the midpoint on. Its `pave` tiles read as dirt at the game's size.
- **Bench `roadleg41223`:** every open square of the three walked to, 102 squares of deep water stood on by nobody; twelve random fights at level 8 on the causeway, nobody seated in the water or left in it, both ends walked off after; two trolls, the stone giant, the earth elemental and the naga fought to an end on each floor (one fight each: it shows they fit, not how hard they are).
- **Seat gate:** GREEN, 59 checks, 172 s, on `d0ff89cf`.

PATCHLOG lines, drafted:
- 2026-12-23 · `d0ff89cf` · the story build · Leg four opens past Third Lamp, bare: Deepholm's road, the causeway over the black water, the made road and its cut, random fights only; bench `roadleg41223` (a cloud seat) · *"build us all the way to the door of deepholm"*

### Item 2, Third Lamp, held -- 2026-12-23, a builder seat, `d1c86a60`

- **Built:** `hw_lamp3` in `deep16/js/highway3n.js`: his 10-07 station (`lampcircle`) turned onto the road by the plan's rule, square for square between its walls; eleven squares of hall south, the cavern north short of the black water; the paving narrows from four squares to two over the first squares in. Dressed from stock as Second Lamp is.
- **People:** Geir (geir_p1, pt_geir) with the first game's own first words, a line more for the king; two of the watch. Hearth, SLEEP HERE, no night scene (item 16). It saves.
- **The great wheel** is lamp 3 in `HW.LAMPS`: by a charge, or by Geir for 500 silver, free in the king's company. It answers E only; the road runs over it with nothing asked. `HW.spinDests` now makes the list for the wheel as well as the wardens, and leaves out a lamp whose `open(flags)` says no.
- **The king** stops at the north end the first time (`deep.deepRoadPyro`, flag `pyroAtThird`), stands in the station, and falls in again when the party leaves south or by the wheel. The second try at the north end is the party's own march.
- **For items 8 and 9:** `HW.lamp3Held(flags)` is the one switch (PLAN 7).
- **Changed from his map:** five squares of cavern (x 6, y 12-16) that touch the rest only at a corner are rock.
- **Bench `roadlamp31223`:** 475 of 475 squares walked to; walked in, slept 8 hours, saved and loaded on the square they stood on; the wheel Third-Second-Third-First-Third; paid, and free with the king; the king saved and loaded where he stands, neither lost nor doubled; bed, save, wheel, lamp and people all gone while it is not held. `roadnorth1223`'s check of hw_sealroad's shut end now reads its open one.
- **Seat gate:** GREEN, 58 checks, 169 s, on `d1c86a60`
- **Seen:** still pictures from the south hall, the station and the cavern. **Not seen:** the scenes on their faces, or the wheel rising here.

PATCHLOG lines, drafted:
- 2026-12-23 · `d1c86a60` · the story build · Third Lamp stands on the grid, held: his station on the road, Geir and the watch, a bed, a save, the great wheel to the other two lamps, and the king stopping at its north end; bench `roadlamp31223` (a cloud seat) · *"build us all the way to the door of deepholm"*

### Item 1, the road north of leg three -- 2026-12-23, a builder seat, `62ceb4e9`

- **Built:** `deep16/js/highway3n.js`. hw_leg3's north end marches to `hw_ncut` (a rough cut in the east wall, a cart tipped at its mouth, boot-marks going in, none out), and on to `hw_sealroad` (two seals in the west wall, the wide seal in a side passage). Two hours a march (the briefing seat's change; the 3 from Second Lamp stands). No saves.
- **The hooks left:** `HW.N3.TURN` is the cut's turn, where item 5 opens `hw_pinned`; `HW.N3.WIDE` is the wide seal's three squares, with rock whole behind it for items 8 and 10; `HW.NORTH.hw_sealroad` is the shut line item 2 replaces with a `HW.NEXT` entry.
- **The wide seal faces south, not west:** the grid's eye never sees the road side of an east wall, so the neck leaves the road east and bends north to it.
- **hw3's drow** carry `cond: flag:wordBelow` in content/encounters.json.
- **Pyro** says one line at the cut's mouth, once (`pyroNorthCut`), and walks on. His refusal is item 5's.
- **Bench `roadnorth1223`:** 379 of 379 and 374 of 374 open squares reached; walked by the floor's own steps from Second Lamp's north end at 07:00 to hw_sealroad's north end at 14:00 and back by 21:00; hw3 drawn 400 times on each side of the flag; a random fight met and fought out in place on each floor by the class tactics, four of four standing.
- **A check changed, because the ruled behaviour did:** `generalcut1222` said leg three's north end was shut ("still hw_leg3, another day"); it now says that end marches to hw_ncut 21,42, 10:00 to 12:00.
- **Seat gate:** GREEN, 57 checks, 169 s, on `62ceb4e9`
- **Seen:** still pictures of both floors, the cart, the marks, the wide seal and one notch. **Not seen:** Pyro's line on his face over the floor, or any of it in motion.
- **Stand-ins:** the cart (Solskaft's, turned over) and the boot-marks (code); art-wanted 142.

PATCHLOG lines, drafted:
- 2026-12-23 · `62ceb4e9` · the story build · Leg three goes on north: the north cut with its tipped cart and boot-marks, then the last stretch below Third Lamp and its wide seal, two hours a march; Third Lamp not built; bench `roadnorth1223` (a cloud seat) · *"build us all the way to the door of deepholm"*
- 2026-12-23 · `62ceb4e9` · the story build · Leg three's random fights hold no drow until Third Lamp has fallen; bench `roadnorth1223` (a cloud seat)
