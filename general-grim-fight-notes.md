# General Grimlock Grim: what his fight still needs

room: 2026-12-22, started 13:10Z, the lanes desk in a cloud container (config echo claude-opus-5-6), on Griz's "I understand we need more to get the grimlock fight going". Written from this repo alone: the cloud clone has no todo, lanes, bolt, `play-records/`, Fresh or outbox, so the story review lane's §7 (his pour of 10-18) is read here only as this repo quotes it. Nothing is built. The recipe is `deep16/signature-fights.md`; this is its steps 1 and 2.

## His words, as the repo holds them

- 10-18: *"Big monologue about how some predator further east forced his colony west into the clacker colony and that they're just passing through the dwarven road, how the heroes don't care, see a grimlock and go murder hobo and now they pay for it"* (`invented.json` general-grim-monologue)
- 11-10, his block: *"Let's make him a 5th level abjurationist ..."*, *"He gets two 'actions' per turn and can double claw/claw/bite or do one combo and one spell (not casting two spells with the two actions)"*, *"we'll not mess with legendary yet"*
- 11-11, the three questions of §7.4 (PATCHLOG, 2026-11-11, ruled): *"1 - yes, think that's been the lean and I intended silent approval more often back in those days / 2 - yes, choose from unused colors - Even broken clocks / 3 - yeah, he doesn't go with the party however we end up arranging it"*. So: Beholda is the General's, a foe beside him; he has an egg; Pyro is not with the party.

`deep16/js/general.js` (its head, and the card that ends the show) still says the fight waits on those three. It does not. Correct both when the fight is built.

## In hand

- His monologue (`?grimshow&beat=monologue`), portrait, world figure in eight facings, and block (`?show=generalgrim`).
- Beholda as a creature the engine fields on either side (`js/mpmon.js`): the Big Screen, Baleful Gaze, the VNA Bubble. The bench ran her as a foe with no errors.
- The grimlock, in eight facings, with its Lurk.

## Not in hand

The room and its bridge, the great screen as a thing in the room, Beholda coming out of it, the trance as a rule, the roster, the reward, the egg, and the join to the road.

## What the files disagree on

1. **The accusation is not true yet.** "My scouts at the mouth. My carriers in the passage. I counted every one." No set fight on legs one and two has a grimlock, and neither do their random tables (`content/encounters.json` hw1, hw2). The first is in leg three's table, hw3 (duergar with 3-4 grimlocks), and leg three is not built.
2. **The place.** His pour, as `general.js` tells it, has him past First Lamp, over the clacker colony on a bridge. The bridge that got built is leg two's, where Pyro walks with the party (`js/highway2.js` HW.kingWalks). The clacker colony has no floor on the road.
3. **The sixth egg slot is taken.** Ruled the General's on 11-11, then given to the black egg on 11-15 (*"give it the sixth slot on his word"*). The Bucket List already stands as a seventh, under the box. Red, violet, blue, orange, green, black and yellow are used.
4. **Part of the reward is already given out.** His Grimoire holds Tiny Hut and the two Scourges. Ulf has handed over Tiny Hut at First Lamp since 12-09, and since 12-20 it cannot be lost.

## The first bench (a proposal, his to veto)

The story four, fresh, against the General, Beholda (B5 = her at level 5) and grimlocks, on the class floor's default field: no room, no trance, no surprise. Ten fights a cell, seed 1. Ten is thin: read the shape, not the digit. "Left" is the party's HP at the end.

| roster | level 6: won, left | level 7: won, left | level 8: won, left |
|---|---|---|---|
| General + 6 grimlocks, no Beholda | 10, 86% | 10, 92% | 10, 92% |
| B5 + 4 grimlocks | 10, 62% | 10, 71% | 10, 79% |
| B5 + 8 | 9, 54% | 10, 68% | 10, 73% |
| B7 + 4 | 9, 47% | 10, 57% | 10, 64% |
| B7 + 6 | 8, 40% | 10, 63% | 10, 60% |
| B7 + 8 | 9, 37% | 10, 55% | 10, 64% |
| B7 + 10 | 6, 14% | 10, 43% | 9, 44% |
| B9 + 8 | 4, 10% | 9, 36% | 10, 46% |

**The General does not last.** B7 + 6 grimlocks, seeds 1-10 at levels 6 and 7: he falls in round 1 in 11 of the 20 fights and in round 2 in 7 more. He has 35 HP, walks to the front and strikes. Beholda carries the fight; without her it is over in under three rounds.

To rerun a cell: `python dev/bench16.py generalgrim,beholda:7,grimlock,grimlock,grimlock,grimlock,grimlock,grimlock lvl=7 n=10`

## The hesitations, each with a lean (only the first is ruled)

1. **Where?** RULED 2026-12-22, Griz: *"Leg three"*. As the lean had it: leg three, past Second Lamp, on a floor of its own: the clackers' cavern, a bridge over it, the screen's room beyond. Leg three's table makes his accusation true, and Pyro can be left behind on the way. The room and fight can be built behind `?grimshow` first and joined to the road when leg three is.
2. **What keeps him up?** Lean: he starts behind his grimlocks beside the screen, opens with a ward and comes forward when Beholda is hurt or down. If that is not enough, more HP. His call: the block is his.
3. **What does the trance do?** Lean: story only. The party stands held through the monologue and the fight opens on ordinary initiative. The other way is a WIS save, the failed ones losing the first turn; that is a new rule, and signature.
4. **Beholda's level?** Lean: 7, with eight grimlocks, for a party of 7.
5. **How does it end?** Lean: Beholda down, the screen goes dark; the General down, the grimlocks left run. The old and the young he speaks of are never on the field.
6. **Can they talk?** He says nobody asked. Lean: after the monologue, one answer that can stop the fight, hard, and open only to a party that has killed no grimlock.
7. **The reward?** Lean: the two Scourges stay; something of his school in Tiny Hut's place.
8. **The egg?** Lean: an eighth, under the box beside the Bucket List's, in a colour not used (white or pink). What earns it is not in this repo: *"Even broken clocks"* reads as its line, and the lane may say.

## For the next seat

- Read the story review lane §7 and the story build lane's item M on Griz's PC before building: his pour is there whole, and may answer some of the above.
- No probe exists. The recipe wants `dev/grim-probe.py` before any tuning, with a party that fights.
- Not benched: the room, light and dark, the grimlocks starting hidden by the walls, a party that arrives worn.
