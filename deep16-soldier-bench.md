---
layer: the soldiering groups' table (dev/bench_soldier.py; dev/bench16.js mode=soldier1202). Each group of deep16/js/classes.js NPC.GROUPS on the foes' side of the class floor against an opponent on the party's, level 3, both on the AI, 18 fights a cell (seeds 1-18); once with the wall's AI on and once with it off (F.aiWall stubbed: nobody forms).
written: 2026-12-02 06:49Z. Rerun: python dev/bench_soldier.py n=6 batches=3
reading: won = the group's wins; left = its members standing at the end, a fight; joined = fights a wall of two or more stood, and the round it first did; where = at that moment, squares the wall's middle stood OFF the foes' middle along its line (past its own half-width: 0 is square to them) and the squares the foes stood ahead of it (gap); push = calls a fight and the share that stepped; march = calls a fight (feet); turn = pivots / about-faces a fight; breaks = bonus-action leaves by reason, all fights; idle = set shields' turns ended with no blow and no call, of all their set turns; no front = set turns with no foe in front of the wall; alone = set turns not joined; pikes = sets a fight, set pikes' idle turns, the pike line's thrusts a fight.
---

# The soldiering groups' table

## Who wins: the group's wins of 18, wall on / wall off

| group | the four at 3 | a made four at 3 | three ogres | ten crossbows | three casters at 3 | fourteen goblins | the Dwarf Line | the Dominion Line |
|---|---|---|---|---|---|---|---|---|
| **dwarfline** | 3 (8r) / 1 (7r) | 0 (6r) / 0 (6r) | 17 (7r) / 17 (7r) | 14 (11r) / 10 (12r) | 8 (7r) / 8 (7r) | 11 (8r) / 11 (8r) | - | 10 (10r) / 9 (10r) |
| **dwarfbows** | 4 (8r) / 8 (8r) | 2 (8r) / 3 (9r) | 17 (6r) / 17 (6r) | 14 (10r) / 12 (15r) | 16 (8r) / 16 (8r) | 12 (10r) / 12 (10r) | 11 (9r) / 13 (8r) | 15 (10r) / 11 (10r) |
| **dwarfcleric** | 8 (10r) / 8 (10r) | 4 (8r) / 3 (8r) | 17 (6r) / 17 (6r) | 14 (10r) / 17 (10r) | 14 (8r) / 14 (8r) | 15 (8r) / 15 (8r) | 15 (8r) / 13 (8r) | 16 (8r) / 15 (8r) |
| **dominionline** | 1 (7r) / 1 (7r) | 0 (6r) / 0 (6r) | 16 (7r) / 16 (7r) | 13 (11r) / 9 (17r) | 7 (7r) / 7 (7r) | 7 (7r) / 7 (7r) | 8 (10r) / 8 (10r) | - |
| **dominionlady** | 5 (8r) / 5 (8r) | 4 (6r) / 4 (6r) | 17 (7r) / 17 (7r) | 15 (12r) / 15 (12r) | 10 (5r) / 10 (5r) | 12 (6r) / 12 (6r) | 13 (9r) / 9 (9r) | 11 (10r) / 11 (10r) |
| **dominionmender** | 10 (11r) / 10 (11r) | 7 (9r) / 7 (9r) | 17 (7r) / 17 (7r) | 16 (10r) / 9 (16r) | 9 (6r) / 9 (6r) | 14 (6r) / 14 (6r) | 16 (8r) / 12 (10r) | 16 (10r) / 16 (10r) |

## dwarfline: what the wall did (wall on)

| against | won | rounds | left | joined | where | push | march | turn | breaks | idle | no front | alone | pikes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| the four at 3 | 3/18 | 7.7 | 0.2 | 18/18 R1.0 | off 0.3, gap 6.7 | 0.3 (20% step) | 0.4 (7 ft) | 0.1 / 0.1 | idle 2, last one 10 | 9% of 81 | 1% | 16% | 1.1 set, 0% idle, 0.0 thrusts |
| a made four at 3 | 0/18 | 5.9 | 0.0 | 18/18 R1.1 | off 0.4, gap 6.3 | 0.4 (12% step) | 0.9 (15 ft) | 0.2 / 0.6 | flank 2, idle 5, last one 19, reform 1 | 15% of 129 | 2% | 16% | 1.1 set, 1% idle, 0.0 thrusts |
| three ogres | 17/18 | 7.4 | 2.1 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| ten crossbows | 14/18 | 11.3 | 1.8 | 18/18 R1.0 | off 0.8, gap 8.2 | 0.2 (33% step) | 1.3 (24 ft) | 0.2 / 0.1 | flank 6, idle 2, last one 18, reform 3 | 8% of 331 | 23% | 61% | 1.1 set, 0% idle, 0.0 thrusts |
| three casters at 3 | 8/18 | 7.0 | 0.6 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| fourteen goblins | 11/18 | 7.8 | 1.2 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| the Dominion Line | 10/18 | 10.4 | 1.0 | 18/18 R1.0 | off 0.0, gap 5.5 | 0.6 (9% step) | 0.2 (4 ft) | 0.1 / 0.1 | last one 17, reform 1 | 3% of 78 | 8% | 38% | 1.1 set, 0% idle, 0.2 thrusts |

## dwarfbows: what the wall did (wall on)

| against | won | rounds | left | joined | where | push | march | turn | breaks | idle | no front | alone | pikes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| the four at 3 | 4/18 | 8.5 | 0.4 | 18/18 R1.0 | off 1.4, gap 7.7 | 0.2 (75% step) | 0.3 (4 ft) | 0.1 / 0.1 | last one 12 | 11% of 85 | 0% | 26% | 0.9 set, 5% idle, 0.0 thrusts |
| a made four at 3 | 2/18 | 7.8 | 0.2 | 18/18 R1.0 | off 0.8, gap 7.4 | 0.7 (8% step) | 0.7 (8 ft) | 0.2 / 0.1 | flank 1, idle 2, last one 39, reform 2 | 14% of 145 | 1% | 18% | 1.4 set, 15% idle, 0.1 thrusts |
| three ogres | 17/18 | 6.1 | 4.2 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| ten crossbows | 14/18 | 10.2 | 2.6 | 18/18 R1.0 | off 1.8, gap 8.5 | 0.4 (38% step) | 1.1 (19 ft) | 0.2 / 0.2 | flank 8, idle 8, last one 36, reform 5 | 20% of 279 | 11% | 41% | 1.0 set, 19% idle, 0.0 thrusts |
| three casters at 3 | 16/18 | 7.8 | 1.6 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| fourteen goblins | 12/18 | 9.8 | 1.3 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| the Dwarf Line | 11/18 | 8.9 | 1.8 | 18/18 R1.0 | off 1.5, gap 6.4 | 0.9 (19% step) | 0.4 (3 ft) | 0.5 / 0.1 | flank 4, idle 2, last one 29, reform 7 | 9% of 152 | 3% | 34% | 1.5 set, 7% idle, 0.0 thrusts |
| the Dominion Line | 15/18 | 10.2 | 2.9 | 18/18 R1.0 | off 1.0, gap 5.2 | 0.7 (23% step) | 0.3 (3 ft) | 0.7 / 0.1 | flank 2, idle 1, last one 26, reform 21 | 5% of 190 | 12% | 54% | 1.2 set, 0% idle, 0.0 thrusts |

## dwarfcleric: what the wall did (wall on)

| against | won | rounds | left | joined | where | push | march | turn | breaks | idle | no front | alone | pikes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| the four at 3 | 8/18 | 9.9 | 0.8 | 17/18 R1.1 | off 0.8, gap 7.7 | 0.1 (50% step) | 0.5 (6 ft) | 0.1 / 0.0 | flank 1, idle 1, last one 12 | 11% of 96 | 0% | 24% | 1.1 set, 3% idle, 0.5 thrusts |
| a made four at 3 | 4/18 | 7.8 | 0.8 | 18/18 R1.1 | off 1.2, gap 7.4 | 0.4 (50% step) | 0.9 (10 ft) | 0.6 / 0.2 | flank 1, idle 3, last one 30, missiles 1, reform 6 | 20% of 152 | 4% | 22% | 1.4 set, 19% idle, 0.0 thrusts |
| three ogres | 17/18 | 5.7 | 3.5 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| ten crossbows | 14/18 | 9.9 | 2.8 | 18/18 R1.0 | off 1.6, gap 7.9 | 0.6 (50% step) | 1.3 (23 ft) | 0.2 / 0.1 | flank 4, idle 4, last one 19, reform 14 | 9% of 246 | 17% | 52% | 0.8 set, 0% idle, 0.0 thrusts |
| three casters at 3 | 14/18 | 7.8 | 1.3 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| fourteen goblins | 15/18 | 8.2 | 2.3 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| the Dwarf Line | 15/18 | 8.3 | 2.3 | 18/18 R1.0 | off 1.3, gap 6.3 | 1.1 (16% step) | 0.7 (6 ft) | 0.2 / 0.0 | flank 3, idle 3, last one 29, reform 1 | 11% of 157 | 1% | 24% | 1.1 set, 2% idle, 0.1 thrusts |
| the Dominion Line | 16/18 | 8.0 | 3.6 | 18/18 R1.0 | off 1.1, gap 5.0 | 0.6 (10% step) | 0.1 (1 ft) | 0.2 / 0.1 | last one 16, reform 15 | 2% of 159 | 13% | 59% | 1.1 set, 0% idle, 0.0 thrusts |

## dominionline: what the wall did (wall on)

| against | won | rounds | left | joined | where | push | march | turn | breaks | idle | no front | alone | pikes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| the four at 3 | 1/18 | 7.1 | 0.1 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| a made four at 3 | 0/18 | 6.2 | 0.0 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| three ogres | 16/18 | 7.4 | 2.9 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| ten crossbows | 13/18 | 10.7 | 2.0 | 18/18 R1.0 | off 0.0, gap 5.3 | 0.4 (57% step) | 1.4 (27 ft) | 0.4 / 0.2 | flank 8, idle 4, last one 18, missiles 3, reform 9 | 9% of 321 | 19% | 70% | 1.1 set, 82% idle, 0.0 thrusts |
| three casters at 3 | 7/18 | 7.3 | 0.7 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| fourteen goblins | 7/18 | 6.8 | 1.3 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| the Dwarf Line | 8/18 | 9.8 | 0.9 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |

## dominionlady: what the wall did (wall on)

| against | won | rounds | left | joined | where | push | march | turn | breaks | idle | no front | alone | pikes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| the four at 3 | 5/18 | 7.6 | 0.7 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| a made four at 3 | 4/18 | 6.3 | 0.4 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| three ogres | 17/18 | 7.4 | 2.1 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| ten crossbows | 15/18 | 12.1 | 2.2 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| three casters at 3 | 10/18 | 4.8 | 1.2 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| fourteen goblins | 12/18 | 6.1 | 1.9 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| the Dwarf Line | 13/18 | 9.3 | 2.0 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| the Dominion Line | 11/18 | 9.9 | 1.4 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |

## dominionmender: what the wall did (wall on)

| against | won | rounds | left | joined | where | push | march | turn | breaks | idle | no front | alone | pikes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| the four at 3 | 10/18 | 11.2 | 1.6 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| a made four at 3 | 7/18 | 9.1 | 1.1 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| three ogres | 17/18 | 7.1 | 3.4 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| ten crossbows | 16/18 | 9.9 | 2.9 | 18/18 R1.0 | off 0.0, gap 6.0 | 0.3 (17% step) | 1.4 (24 ft) | 0.2 / 0.1 | flank 1, idle 4, last one 19, reform 13 | 10% of 305 | 22% | 66% | 0.1 set, 88% idle, 0.0 thrusts |
| three casters at 3 | 9/18 | 6.4 | 1.4 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| fourteen goblins | 14/18 | 6.4 | 2.8 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| the Dwarf Line | 16/18 | 8.0 | 3.3 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| the Dominion Line | 16/18 | 10.1 | 2.9 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |

