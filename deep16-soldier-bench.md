---
layer: the soldiering groups' table (dev/bench_soldier.py; dev/bench16.js mode=soldier1202). Each group of deep16/js/classes.js NPC.GROUPS on the foes' side of the class floor against an opponent on the party's, level 3, both on the AI, 18 fights a cell (seeds 1-18); once with the wall's AI on and once with it off (F.aiWall stubbed: nobody forms).
written: 2026-12-02 06:09Z. Rerun: python dev/bench_soldier.py n=6 batches=3
reading: won = the group's wins; left = its members standing at the end, a fight; joined = fights a wall of two or more stood, and the round it first did; where = at that moment, squares the wall's middle stood OFF the foes' middle along its line (past its own half-width: 0 is square to them) and the squares the foes stood ahead of it (gap); push = calls a fight and the share that stepped; march = calls a fight (feet); turn = pivots / about-faces a fight; breaks = bonus-action leaves by reason, all fights; idle = set shields' turns ended with no blow and no call, of all their set turns; no front = set turns with no foe in front of the wall; alone = set turns not joined; pikes = sets a fight, set pikes' idle turns, the pike line's thrusts a fight.
---

# The soldiering groups' table

## Who wins: the group's wins of 18, wall on / wall off

| group | the four at 3 | a made four at 3 | three ogres | ten crossbows | three casters at 3 | fourteen goblins | the Dwarf Line | the Dominion Line |
|---|---|---|---|---|---|---|---|---|
| **dwarfline** | 0 (7r) / 3 (7r) | 0 (6r) / 0 (6r) | 18 (7r) / 18 (7r) | 5 (15r) / 9 (11r) | 8 (7r) / 8 (7r) | 10 (8r) / 10 (8r) | - | 7 (9r) / 9 (10r) |
| **dwarfbows** | 4 (9r) / 5 (8r) | 1 (7r) / 3 (9r) | 17 (6r) / 17 (6r) | 9 (16r) / 15 (14r) | 13 (7r) / 13 (7r) | 12 (10r) / 12 (10r) | 11 (11r) / 13 (8r) | 11 (11r) / 11 (10r) |
| **dwarfcleric** | 9 (10r) / 7 (8r) | 3 (7r) / 3 (7r) | 17 (6r) / 17 (6r) | 13 (14r) / 13 (10r) | 13 (6r) / 13 (6r) | 15 (8r) / 15 (8r) | 14 (10r) / 14 (8r) | 14 (9r) / 16 (8r) |
| **dominionline** | 1 (7r) / 1 (7r) | 0 (6r) / 0 (6r) | 16 (7r) / 16 (7r) | 10 (19r) / 9 (17r) | 7 (7r) / 7 (7r) | 7 (7r) / 7 (7r) | 6 (10r) / 10 (9r) | - |
| **dominionlady** | 5 (8r) / 5 (8r) | 4 (6r) / 4 (6r) | 17 (7r) / 17 (7r) | 15 (12r) / 15 (12r) | 10 (5r) / 10 (5r) | 12 (6r) / 12 (6r) | 14 (11r) / 7 (9r) | 11 (10r) / 11 (10r) |
| **dominionmender** | 10 (11r) / 10 (11r) | 7 (9r) / 7 (9r) | 17 (7r) / 17 (7r) | 12 (17r) / 9 (16r) | 9 (6r) / 9 (6r) | 14 (6r) / 14 (6r) | 14 (9r) / 11 (10r) | 16 (10r) / 16 (10r) |

## dwarfline: what the wall did (wall on)

| against | won | rounds | left | joined | where | push | march | turn | breaks | idle | no front | alone | pikes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| the four at 3 | 0/18 | 6.9 | 0.0 | 17/18 R1.0 | off 0.8, gap 7.2 | 0.2 (33% step) | 0.3 (4 ft) | 0.1 / 0.0 | last one 21 | 8% of 76 | 0% | 26% | 1.6 set, 3% idle, 0.2 thrusts |
| a made four at 3 | 0/18 | 5.7 | 0.0 | 17/18 R1.0 | off 0.6, gap 7.2 | 0.2 (0% step) | 0.4 (7 ft) | 0.3 / 0.1 | idle 1, last one 27, missiles 1, reform 1 | 13% of 129 | 0% | 19% | 1.4 set, 6% idle, 0.1 thrusts |
| three ogres | 18/18 | 7.0 | 2.4 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| ten crossbows | 5/18 | 15.2 | 1.1 | 18/18 R1.0 | off 1.0, gap 6.7 | 3.2 (0% step) | 1.8 (25 ft) | 0.3 / 0.1 | flank 1, idle 40, last one 46, missiles 1, reform 3 | 27% of 358 | 1% | 11% | 1.3 set, 14% idle, 0.0 thrusts |
| three casters at 3 | 8/18 | 6.9 | 0.6 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| fourteen goblins | 10/18 | 7.8 | 1.1 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| the Dominion Line | 7/18 | 9.0 | 0.8 | 17/18 R1.0 | off 0.5, gap 4.7 | 0.8 (0% step) | 0.2 (2 ft) | 0.0 / 0.0 | idle 2, last one 23, reform 1 | 2% of 115 | 0% | 43% | 1.9 set, 0% idle, 0.5 thrusts |

## dwarfbows: what the wall did (wall on)

| against | won | rounds | left | joined | where | push | march | turn | breaks | idle | no front | alone | pikes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| the four at 3 | 4/18 | 8.6 | 0.4 | 18/18 R1.1 | off 1.3, gap 7.6 | 0.1 (0% step) | 0.4 (4 ft) | 0.1 / 0.0 | last one 15 | 4% of 81 | 0% | 33% | 0.8 set, 0% idle, 0.1 thrusts |
| a made four at 3 | 1/18 | 7.2 | 0.2 | 18/18 R1.0 | off 0.6, gap 6.9 | 0.4 (14% step) | 0.3 (2 ft) | 0.3 / 0.0 | flank 2, idle 4, last one 33 | 13% of 152 | 1% | 30% | 1.3 set, 2% idle, 0.1 thrusts |
| three ogres | 17/18 | 6.3 | 3.3 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| ten crossbows | 9/18 | 16.2 | 1.3 | 18/18 R1.0 | off 1.1, gap 6.8 | 1.8 (0% step) | 1.8 (26 ft) | 0.8 / 0.1 | flank 4, idle 52, last one 67, missiles 2, reform 2 | 33% of 384 | 1% | 17% | 1.1 set, 8% idle, 0.0 thrusts |
| three casters at 3 | 13/18 | 6.6 | 1.7 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| fourteen goblins | 12/18 | 9.8 | 1.5 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| the Dwarf Line | 11/18 | 10.7 | 2.6 | 18/18 R1.0 | off 1.1, gap 6.6 | 1.4 (4% step) | 0.9 (5 ft) | 0.4 / 0.0 | idle 19, last one 33, reform 2 | 25% of 230 | 0% | 15% | 2.1 set, 18% idle, 0.0 thrusts |
| the Dominion Line | 11/18 | 10.7 | 2.7 | 18/18 R1.0 | off 0.8, gap 4.6 | 1.8 (15% step) | 0.4 (3 ft) | 0.2 / 0.1 | flank 2, idle 10, last one 21, reform 11 | 13% of 217 | 0% | 28% | 1.9 set, 1% idle, 0.1 thrusts |

## dwarfcleric: what the wall did (wall on)

| against | won | rounds | left | joined | where | push | march | turn | breaks | idle | no front | alone | pikes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| the four at 3 | 9/18 | 10.3 | 1.3 | 17/18 R1.1 | off 1.0, gap 7.5 | 0.2 (33% step) | 0.3 (3 ft) | 0.1 / 0.0 | idle 1, last one 18, missiles 1 | 8% of 77 | 0% | 35% | 0.9 set, 4% idle, 0.2 thrusts |
| a made four at 3 | 3/18 | 7.2 | 0.4 | 18/18 R1.0 | off 0.7, gap 6.9 | 0.2 (50% step) | 0.3 (4 ft) | 0.4 / 0.0 | flank 1, idle 2, last one 26, reform 1 | 17% of 144 | 2% | 31% | 1.2 set, 0% idle, 0.0 thrusts |
| three ogres | 17/18 | 5.8 | 3.3 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| ten crossbows | 13/18 | 13.6 | 2.6 | 18/18 R1.0 | off 1.2, gap 6.6 | 1.8 (3% step) | 1.3 (18 ft) | 0.4 / 0.1 | idle 45, last one 49 | 34% of 320 | 0% | 17% | 1.3 set, 7% idle, 0.0 thrusts |
| three casters at 3 | 13/18 | 6.5 | 1.5 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| fourteen goblins | 15/18 | 7.9 | 2.3 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| the Dwarf Line | 14/18 | 10.3 | 2.2 | 18/18 R1.0 | off 0.9, gap 6.6 | 1.4 (4% step) | 0.9 (9 ft) | 0.2 / 0.1 | flank 1, idle 14, last one 26, reform 4 | 20% of 243 | 1% | 25% | 1.7 set, 6% idle, 0.0 thrusts |
| the Dominion Line | 14/18 | 8.8 | 2.7 | 18/18 R1.0 | off 0.8, gap 4.5 | 1.9 (14% step) | 0.7 (7 ft) | 0.3 / 0.1 | flank 2, idle 2, last one 26, reform 3 | 12% of 181 | 2% | 19% | 2.2 set, 2% idle, 0.3 thrusts |

## dominionline: what the wall did (wall on)

| against | won | rounds | left | joined | where | push | march | turn | breaks | idle | no front | alone | pikes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| the four at 3 | 1/18 | 7.1 | 0.1 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| a made four at 3 | 0/18 | 6.2 | 0.0 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| three ogres | 16/18 | 7.4 | 2.9 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| ten crossbows | 10/18 | 19.3 | 1.6 | 18/18 R1.0 | off 0.0, gap 6.0 | 2.6 (0% step) | 1.4 (20 ft) | 0.3 / 0.1 | flank 1, idle 32, last one 41, missiles 22, reform 1 | 22% of 501 | 0% | 12% | 1.1 set, 88% idle, 0.0 thrusts |
| three casters at 3 | 7/18 | 7.3 | 0.7 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| fourteen goblins | 7/18 | 6.8 | 1.3 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| the Dwarf Line | 6/18 | 10.4 | 0.9 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |

## dominionlady: what the wall did (wall on)

| against | won | rounds | left | joined | where | push | march | turn | breaks | idle | no front | alone | pikes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| the four at 3 | 5/18 | 7.6 | 0.7 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| a made four at 3 | 4/18 | 6.3 | 0.4 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| three ogres | 17/18 | 7.4 | 2.1 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| ten crossbows | 15/18 | 12.1 | 2.2 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| three casters at 3 | 10/18 | 4.8 | 1.2 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| fourteen goblins | 12/18 | 6.1 | 1.9 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| the Dwarf Line | 14/18 | 11.1 | 1.7 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| the Dominion Line | 11/18 | 9.9 | 1.4 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |

## dominionmender: what the wall did (wall on)

| against | won | rounds | left | joined | where | push | march | turn | breaks | idle | no front | alone | pikes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| the four at 3 | 10/18 | 11.2 | 1.6 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| a made four at 3 | 7/18 | 9.1 | 1.1 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| three ogres | 17/18 | 7.1 | 3.4 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| ten crossbows | 12/18 | 17.2 | 2.1 | 18/18 R1.0 | off 0.0, gap 6.9 | 2.1 (0% step) | 1.7 (24 ft) | 0.3 / 0.0 | flank 2, idle 33, last one 25, missiles 18 | 24% of 448 | 1% | 12% | 0.4 set, 78% idle, 0.0 thrusts |
| three casters at 3 | 9/18 | 6.4 | 1.4 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| fourteen goblins | 14/18 | 6.4 | 2.8 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| the Dwarf Line | 14/18 | 9.2 | 2.8 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| the Dominion Line | 16/18 | 10.1 | 2.9 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |

