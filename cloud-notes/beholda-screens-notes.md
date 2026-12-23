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

PATCHLOG lines, drafted for whoever lands them (no hash yet):

- 2026-12-23 · `<hash>` · the story build · The General's Beholda slams for 3d8 at whoever comes to her and gazes Lymen first, and the grimlocks go for the gazed; bench `beholda1223` (a cloud seat) · *"Up melee damage, baleful gaze ly, with grimlock weighting heavy targets that been balefulled"*

- 2026-12-23 · `<hash>` · the story build · Beholda in the General's fight: each Big Screen's save 2 harder than the last, and she floats to aim it at minds outside Lymen's aura; bench `beholda1223` (a cloud seat) · *"try each screen makes her dominate save harder and tweak her dominate use vs 7th level party"*

## For the next seat

- A dominated hero swings once, whatever its Extra Attack (`MP.dominatedTurn`, every Beholda's): left as it was. It is the next lever if she wants more teeth.
- Not seen on a screen: the walk and the card's "it pulls harder" were read in the benches, not watched.
