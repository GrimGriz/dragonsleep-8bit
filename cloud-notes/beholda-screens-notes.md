# Beholda's screens in the General's fight -- notes (2026-12-23, branch `claude/laughing-rubin-waieu1`)

room: a cloud seat Griz opened himself, started 2026-12-22T23:56Z. His words: *"Can you read the fight with grimlock general and beholda and tweak it - try each screen makes her dominate save harder and tweak her dominate use vs 7th level party"*

- **What was wrong:** 2.4 Big Screens a fight, about three heroes in each, 15% of the saves failed. Most of those caught were proof: Lymen's Aura of Devotion (7th) covers everyone within 10 ft, and her AI fired from where she stood without weighing his Aura of Protection.
- **Built** (`deep16/js/mpmon.js`): `MP.screenDC`, +2 a screen shown this fight, on `NPC.NAMED.generalbeholda.screenStep` alone; `MP.screenPlan`, the walk and the aim, counting the minds she can take and not the dice. Baleful Gaze, the Mascots' Beholda and the General's numbers are untouched.
- **Measured** (`dev/grim-probe.py`, the four at 7th on their AI; a cell's third number is the step): before, won 67 of 80, 0.74 turns taken a fight. After, won 171 of 200, 1.28 turns, 40% of the saves failed. With the 5d8 weighed too she nuked in place of her bubble and the four won 20 of 40, so it is not weighed. A step of 3 measured the same as 2.
- **Bench:** `beholda1223`, in `ALL_MODES`. The seat gate: 54 of 55 ok, the one RED `dev/loadcheck-probe.py` for want of the Python `playwright` module in the container; with it installed, GREEN on its own. `mpmon1006` 128 ok. The full gate was not run.

## The second pass, the same day

His words: *"Up melee damage, baleful gaze ly, with grimlock weighting heavy targets that been balefulled"*

- **Her Dice Slam** 3d8 + 4 in this fight (every other Beholda's 1d8), at one beside her only: free to walk in with it she lost screens and fell sooner (`slam`, `standSlam`).
- **Her gaze** at the Devotion paladin first, then the hardest to hit (`gazeHeavy`). It is no charm, so his aura does not stop it; his saves do, more often than not.
- **His grimlocks** (`GC.gazePrey`): the gazed one in reach, or in a walk that draws no blow, the heaviest first; one a blow would drop (8 HP or less) comes before.
- **Measured**, 80 fights: won 64, 1.07 downs, 1.43 turns taken, her slams 11 damage a fight (5 before), 2.5 gazes at Lymen and 1.1 held, 2.3 grimlock blows a fight at the gazed. The same 80 seeds after the first pass: won 69, 0.74 downs, 1.34 turns.

## The General, the same day

His words: *"Grimlocks get barbarian rage when he goes down. Garlands and back to beholda after bite attack, heals from Garlands necro hand"*; *"Test legendary action with that Garland since it's off script that it heals anyway, which means we can make the healing better."*; then *"Push"*, on the bench's bold row.

- **Rage in place of the run** (`GC.RAGE`): his 12-22 ruling that they run is replaced.
- **His turn** (`GC.GARLAND`, `GC.BACK`): claw, claw, bite; Deathhand's Searing Scourge (his one spell not abjuration) when it catches one of theirs and none of his own; back toward Beholda whatever blow it draws. **Legendary**, one a round, 4th-level strength, no slot (`scourge` in js/traits.js). It heals him the whole necrotic roll for each caught.
- **Measured**, 120 fights a row: before the legendary 94 won, 1.2 downs, 4 HP healed; the bigger heal alone 92; the legendary in place of his own-turn cast 88; both, as pushed, 79 won, 1.7 downs, 3.9 casts, 16 HP healed. Three a round: 21 of 40.
- **Bench:** `general1223`; `generalcut1222` and `general1110` brought to the new rules.

## The panes, leg three, the ship (12-23)

His words: *"Yes to breakable panes and counterspell v lvl 3"*; *"No more changes re 1"* (the panes at +1); *"53% at lvl 7 is worth a playtest, can we push to main and build the leg to it and get in on live before i get back to the desktop?"*

- **The panes** (`GC.PANE`, `MP.screenDC`): three, AC 13 and 5 HP, +1 each to her Big Screen's save, in place of the per-shot climb. At 15 HP the four lost more by going for them. Measured, 40 fights a row: +1 won 21, and 24 with the four going for the glass; +2 won 21 and 19.
- **Counterspell** from 3rd up (`counterMin`).
- **Leg three's first floor**, `hw_leg3` (`deep16/js/highway3.js`): off Second Lamp's north end, the opening on its west side into the Cut, its own zone `hw3cut`. Pyro waits at the mouth (`pyroWaits`). Its north end is not built: the north cut (the story build's E) and Third Lamp.
- **The cards:** 12, the eyes list emptied.
- **The trailer:** `dev/trailer/` makes it again; the mp4 is his, not committed.

## For the next seat

- A dominated hero swings once, whatever its Extra Attack (`MP.dominatedTurn`, every Beholda's): left as it was. It is the next lever if she wants more teeth.
- Leg three from its north end on: the north cut and Halldor's six, then Third Lamp.
- The fight has not been played by a hand yet: his playtest is the next word on it.
- The lane, the todo, the daily and the bolt are outside this repo: a desk folds them from here.
