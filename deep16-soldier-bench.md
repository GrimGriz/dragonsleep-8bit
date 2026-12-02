---
layer: the soldiering groups' table (dev/bench_soldier.py; dev/bench16.js mode=soldier1202). Each group of deep16/js/classes.js NPC.GROUPS on the foes' side of the class floor against an opponent on the party's, level 3, both on the AI, 18 fights a cell (seeds 1-18); once with the wall's AI on and once with it off (F.aiWall stubbed: nobody forms).
written: 2026-12-02 15:59Z. Rerun: python dev/bench_soldier.py n=6 batches=3
reading: won = the group's wins; left = its members standing at the end, a fight; joined = fights a wall of two or more stood, and the round it first did; where = at that moment, squares the wall's middle stood OFF the foes' middle along its line (past its own half-width: 0 is square to them) and the squares the foes stood ahead of it (gap); push = calls a fight and the share that stepped; march = calls a fight (feet); turn = pivots / about-faces a fight; breaks = bonus-action leaves by reason, all fights; idle = set shields' turns ended with no blow and no call, of all their set turns; no front = set turns with no foe in front of the wall; alone = set turns not joined; pikes = sets a fight, set pikes' idle turns, the pike line's thrusts a fight.
---

# The soldiering groups' table

## Who wins: the group's wins of 18, wall on / wall off

| group | the four at 3 | a made four at 3 | three ogres | ten crossbows | three casters at 3 | fourteen goblins | the Dwarf Line | the Dominion Line |
|---|---|---|---|---|---|---|---|---|
| **dwarfline** | 3 (8r) / 1 (7r) | 0 (6r) / 0 (6r) | 17 (7r) / 17 (7r) | 15 (12r) / 10 (12r) | 8 (7r) / 8 (7r) | 11 (8r) / 11 (8r) | - | 10 (10r) / 9 (10r) |
| **dwarfbows** | 4 (8r) / 8 (8r) | 1 (8r) / 3 (9r) | 17 (6r) / 17 (6r) | 13 (11r) / 12 (15r) | 16 (8r) / 16 (8r) | 12 (10r) / 12 (10r) | 12 (9r) / 13 (8r) | 15 (10r) / 11 (10r) |
| **dwarfcleric** | 5 (9r) / 8 (10r) | 3 (8r) / 3 (8r) | 17 (6r) / 17 (6r) | 14 (10r) / 17 (10r) | 13 (7r) / 14 (8r) | 13 (7r) / 15 (8r) | 14 (8r) / 13 (8r) | 15 (8r) / 15 (8r) |
| **dominionline** | 1 (7r) / 1 (7r) | 0 (6r) / 0 (6r) | 16 (7r) / 16 (7r) | 14 (11r) / 9 (17r) | 7 (7r) / 7 (7r) | 7 (7r) / 7 (7r) | 11 (10r) / 8 (10r) | - |
| **dominionlady** | 5 (8r) / 5 (8r) | 4 (6r) / 4 (6r) | 17 (7r) / 17 (7r) | 15 (12r) / 15 (12r) | 10 (5r) / 10 (5r) | 12 (6r) / 12 (6r) | 11 (9r) / 9 (9r) | 11 (10r) / 11 (10r) |
| **dominionmender** | 11 (11r) / 10 (11r) | 7 (9r) / 7 (9r) | 18 (7r) / 17 (7r) | 16 (10r) / 9 (16r) | 9 (7r) / 9 (6r) | 13 (6r) / 14 (6r) | 13 (10r) / 12 (10r) | 15 (10r) / 16 (10r) |

## dwarfline: what the wall did (wall on)

| against | won | rounds | left | joined | where | push | march | turn | breaks | idle | no front | alone | pikes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| the four at 3 | 3/18 | 7.7 | 0.2 | 18/18 R1.0 | off 0.3, gap 6.7 | 0.3 (20% step) | 0.4 (7 ft) | 0.1 / 0.1 | idle 2, last one 10 | 9% of 81 | 1% | 16% | 1.1 set, 0% idle, 0.0 thrusts |
| a made four at 3 | 0/18 | 5.9 | 0.0 | 18/18 R1.1 | off 0.4, gap 6.3 | 0.4 (12% step) | 0.9 (15 ft) | 0.2 / 0.6 | flank 2, idle 5, last one 19, reform 1 | 15% of 129 | 2% | 16% | 1.1 set, 1% idle, 0.0 thrusts |
| three ogres | 17/18 | 7.4 | 2.1 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| ten crossbows | 15/18 | 12.3 | 1.6 | 18/18 R1.0 | off 0.8, gap 8.2 | 0.2 (25% step) | 1.2 (23 ft) | 0.1 / 0.0 | flank 4, idle 2, last one 26, reform 3 | 7% of 303 | 25% | 62% | 1.3 set, 0% idle, 0.0 thrusts |
| three casters at 3 | 8/18 | 7.0 | 0.6 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| fourteen goblins | 11/18 | 7.8 | 1.2 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| the Dominion Line | 10/18 | 10.3 | 0.9 | 18/18 R1.0 | off 0.0, gap 5.5 | 0.7 (8% step) | 0.2 (3 ft) | 0.1 / 0.1 | last one 19, reform 1 | 0% of 67 | 7% | 34% | 1.1 set, 0% idle, 0.2 thrusts |

## dwarfbows: what the wall did (wall on)

| against | won | rounds | left | joined | where | push | march | turn | breaks | idle | no front | alone | pikes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| the four at 3 | 4/18 | 8.3 | 0.6 | 18/18 R1.0 | off 1.4, gap 7.7 | 0.2 (100% step) | 0.3 (4 ft) | 0.1 / 0.0 | idle 1, last one 14 | 9% of 80 | 2% | 31% | 0.8 set, 6% idle, 0.0 thrusts |
| a made four at 3 | 1/18 | 7.5 | 0.1 | 18/18 R1.0 | off 1.0, gap 7.5 | 0.7 (8% step) | 0.7 (8 ft) | 0.2 / 0.1 | flank 1, idle 1, last one 38, reform 2 | 10% of 135 | 2% | 20% | 1.3 set, 15% idle, 0.1 thrusts |
| three ogres | 17/18 | 6.1 | 4.2 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| ten crossbows | 13/18 | 11.0 | 2.2 | 18/18 R1.0 | off 1.6, gap 8.5 | 0.3 (50% step) | 1.2 (19 ft) | 0.4 / 0.2 | flank 8, idle 6, last one 45, reform 10 | 21% of 278 | 16% | 47% | 1.0 set, 20% idle, 0.0 thrusts |
| three casters at 3 | 16/18 | 7.8 | 1.6 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| fourteen goblins | 12/18 | 9.8 | 1.3 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| the Dwarf Line | 12/18 | 9.4 | 2.1 | 18/18 R1.0 | off 1.5, gap 6.8 | 1.4 (12% step) | 0.7 (7 ft) | 0.2 / 0.2 | flank 1, idle 2, last one 25, reform 4 | 12% of 190 | 12% | 38% | 1.5 set, 4% idle, 0.0 thrusts |
| the Dominion Line | 15/18 | 10.3 | 2.6 | 18/18 R1.0 | off 0.9, gap 5.4 | 0.8 (14% step) | 0.3 (4 ft) | 0.7 / 0.1 | flank 2, idle 1, last one 24, reform 18 | 5% of 174 | 11% | 50% | 1.1 set, 0% idle, 0.0 thrusts |

## dwarfcleric: what the wall did (wall on)

| against | won | rounds | left | joined | where | push | march | turn | breaks | idle | no front | alone | pikes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| the four at 3 | 5/18 | 9.3 | 0.7 | 17/18 R1.1 | off 1.0, gap 7.7 | 0.2 (25% step) | 0.4 (6 ft) | 0.1 / 0.1 | flank 2, idle 2, last one 13 | 12% of 91 | 1% | 32% | 1.1 set, 7% idle, 0.5 thrusts |
| a made four at 3 | 3/18 | 7.7 | 0.7 | 18/18 R1.1 | off 1.2, gap 7.4 | 0.3 (50% step) | 0.7 (8 ft) | 0.6 / 0.3 | idle 2, last one 26, reform 6 | 22% of 147 | 4% | 19% | 1.3 set, 18% idle, 0.0 thrusts |
| three ogres | 17/18 | 5.9 | 3.5 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| ten crossbows | 14/18 | 10.4 | 2.8 | 18/18 R1.0 | off 1.6, gap 7.9 | 0.4 (50% step) | 1.2 (22 ft) | 0.2 / 0.1 | flank 2, idle 5, last one 24, missiles 1, reform 12 | 11% of 235 | 17% | 53% | 0.8 set, 0% idle, 0.0 thrusts |
| three casters at 3 | 13/18 | 7.3 | 1.3 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| fourteen goblins | 13/18 | 7.4 | 2.2 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| the Dwarf Line | 14/18 | 8.4 | 2.3 | 18/18 R1.0 | off 1.3, gap 6.3 | 1.1 (21% step) | 0.4 (4 ft) | 0.1 / 0.0 | flank 1, idle 3, last one 28, reform 6 | 9% of 151 | 4% | 36% | 1.5 set, 7% idle, 0.1 thrusts |
| the Dominion Line | 15/18 | 7.8 | 3.3 | 18/18 R1.0 | off 1.2, gap 5.2 | 0.4 (12% step) | 0 | 0.2 / 0.1 | last one 16, reform 10 | 1% of 150 | 12% | 59% | 1.0 set, 0% idle, 0.0 thrusts |

## dominionline: what the wall did (wall on)

| against | won | rounds | left | joined | where | push | march | turn | breaks | idle | no front | alone | pikes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| the four at 3 | 1/18 | 7.1 | 0.1 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| a made four at 3 | 0/18 | 6.2 | 0.0 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| three ogres | 16/18 | 7.4 | 2.9 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| ten crossbows | 14/18 | 10.9 | 2.1 | 18/18 R1.0 | off 0.2, gap 4.8 | 0.3 (67% step) | 1.6 (29 ft) | 0.2 / 0.1 | flank 3, idle 3, last one 17, missiles 2, reform 11 | 6% of 334 | 23% | 74% | 1.2 set, 84% idle, 0.0 thrusts |
| three casters at 3 | 7/18 | 7.3 | 0.7 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| fourteen goblins | 7/18 | 6.8 | 1.3 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| the Dwarf Line | 11/18 | 9.9 | 1.3 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |

## dominionlady: what the wall did (wall on)

| against | won | rounds | left | joined | where | push | march | turn | breaks | idle | no front | alone | pikes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| the four at 3 | 5/18 | 7.6 | 0.7 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| a made four at 3 | 4/18 | 6.3 | 0.4 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| three ogres | 17/18 | 7.4 | 2.1 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| ten crossbows | 15/18 | 12.1 | 2.2 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| three casters at 3 | 10/18 | 4.8 | 1.2 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| fourteen goblins | 12/18 | 6.1 | 1.9 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| the Dwarf Line | 11/18 | 9.4 | 1.7 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| the Dominion Line | 11/18 | 9.9 | 1.4 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |

## dominionmender: what the wall did (wall on)

| against | won | rounds | left | joined | where | push | march | turn | breaks | idle | no front | alone | pikes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| the four at 3 | 11/18 | 11.3 | 1.7 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| a made four at 3 | 7/18 | 8.6 | 1.1 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| three ogres | 18/18 | 6.8 | 3.6 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| ten crossbows | 16/18 | 10.2 | 2.9 | 18/18 R1.0 | off 0.0, gap 5.2 | 0.4 (0% step) | 1.4 (26 ft) | 0.2 / 0.1 | flank 4, idle 5, last one 22, reform 10 | 11% of 327 | 24% | 67% | 0.2 set, 85% idle, 0.0 thrusts |
| three casters at 3 | 9/18 | 6.7 | 1.1 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| fourteen goblins | 13/18 | 6.3 | 2.7 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| the Dwarf Line | 13/18 | 9.9 | 2.5 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |
| the Dominion Line | 15/18 | 9.5 | 3.1 | 0/18 | - | 0 | 0 | 0.0 / 0.0 | - | 0% of 0 | 0% | 0% | 0.0 set, 0% idle, 0.0 thrusts |

