# The road to Deepholm's door -- the seats' brief (2026-12-23)

Branch: `claude/road-to-deepholm`, off `main`. Everything the seats need is in this repo; the lanes at `..\` are on Griz's PC and no cloud seat can read them. Where something was ruled there and not here, say "not in the repo" and lean.

## His words (verbatim; these bind)

- 2026-12-23: *"Can you start seats that pick back up every 5 hour limit with creative freedom in line with a briefing a special seat creates and build us all the way to the door of deepholm, with art asks assumed and code drawn stand-ins, with leans one-passed with the briefing seat then built as leaned?"*
- 2026-12-23: *"If you start the power bar from here I'll be impressed. Just run with that the third leg leads to where the Drow that attacked the third lamp came from and leads to caves to the warded fort on the doors road, cave side. And that the copper scraper and those pursuing them can be encountered"*
- 2026-12-23, to the briefing seat: *"Push to main then live when it's all in"*. The briefing seat does it, as QUEUE item 23; the rule below still binds every builder.
- 2026-12-23, to the briefing seat, on the road's set fights being too easy: *"The CR determination doesn't factor in max hp for the good guys"*. The four take a max hit die every level (RULED 09-25); the DMG's table assumes the average.
- 2026-12-23, to the briefing seat: *"I think the difficulty is also about testing the resource management (i.e. spell slots) over multiple fights."*
- The same message: *"Put an art request somewhere for during raid and after raid third lamp and consider what pyro would order done in response to the raid and how much of that a player would see"*
- The same message: *"Skylights is on a clock trigger so we have to be ready for it to happen any time pyro with party. Happens without runner if pyro not with them on happen clock"*
- 2026-12-23, on resting on the road: *"Tiny hut let's them sleep anywhere on the road but dome whorls are pricey."*
- 2026-12-23: *"Build to the wall, the AI might have to learn it can use rope trick and tiny hut. Having a rope work for rope trick (it runs on spider web) might need built"*
- 2026-12-23: *"yes, fix the Pocket DM difficulty label too"*
- 2026-12-23, on the drained stair's first day: *"Day five seems early, like would catch them fighting the elemental when they went to recover the five... Based on my memory of old playtests. / For these purposes assume trolls land when he meets them at first lamp"* (the stair's timing; the Skylights on live are still on day 12).
- 2026-12-23, asked whether the Skylights falling when Pyro meets them at First Lamp should be the real rule: *"Just for this holiday build, we can revise once I'm back in the home office"*
- 2026-12-23, then, on the Skylights in the holiday build: *"Good point, let's put it after the wounded guy before they clear den?"* (after Halldor is home, before the nest; this stands over First Lamp).
- 2026-12-23, on the holiday build: *"All is well, push it to live when green and update close"*
- 2026-12-23, to the briefing seat, on FOR-GRIZ 10 (no wheel in Solskaft yet): *"Solskaft gets one in the treasure room."* RULED.
- 2026-10-14 (invented.json coldridge-cave): *"Between lamps one and two will be the entrance to the cave system that leads to the warded place on the coldridge route."* His 12-23 word moves that entrance to the third leg.
- 2026-10-14: *"lamp three might be about the drow or things further up the road"*
- 2026-11-14 (PATCHLOG): *"I can't see past Ripples at the Warded Fort yet"*; Ripples' kit is not ruled. The caves come up to the fort from the cave side; what stands in the fort is his.
- 2026-11-20 on dialog, 12-09: a scene's words play over the game, never on a full screen of their own.

The first seat's reading of the copper scraper: Torvald Greyseam (invented.json torvald-scene, dvalgarda-sign-1119; text.json deep.tv*), the cleric walking fast with "a curl of something copper-coloured" in wax-paper, and the sect's blades behind him (assassins-scene). A reading, his to overrule.

## What stands (12-23)

Leg one (`deep16/js/highway.js`), leg two (`highway2.js`) to Second Lamp, and leg three's first floor (`highway3.js` `hw_leg3`) with the General's Cut off its west side. Leg three's north end is shut: "the cut where Halldor's six are pinned, and Third Lamp past that".

## Where to read before planning

`CLAUDE.md` (the house; the 8-bit game in `first/` is frozen). `invented.json` ids: recut-halldor, recut-pinned-nest, cocoon-gallery, recut-leg-four, recut-ladder, highway-maps, lamp3-night, skylights-call, lamp-circles, lampcircle-map, torvald-scene, assassins-scene, coldridge-cave, raid-creep, four-items. `content/quests.json` kingsroad, escort, halls, nest, solskaft, thedoor. `content/text.json` deep.*. PATCHLOG 2026-10-14, the spine re-cut: *"the north cut past Second Lamp; the lamp-up with Pyro and the wounded; survivors of Third Lamp in Ulf's runner's place; the giant's cut beyond the brood; Halldor's petition and the muster as built"*. `content/encounters.json` hw3, hw4. The stocked art, cut and laid on nothing yet: `deepholmdoor_p1`, `hwfloor_p1`, `lamptower_p1`, and the road's portraits (art-wanted 86, 87). `deep16/signature-fights.md` and `dev/grim-probe.py` for sizing a fight.

## The rules for every seat here

- **Leans, one pass.** The briefing seat writes PLAN.md. A builder sends its own leans to the briefing seat ONCE, takes the answer, and builds as leaned. No answer in ten minutes: build as you leaned and say so in QUEUE.md. Never stop to ask Griz; questions for him go in FOR-GRIZ.md, with what was built meanwhile.
- **Art is assumed.** A thing with no sheet is drawn in code or from stock, and its ask goes in `deep16-art-wanted.md`, one paste-ready block an image, faces described from the repo's words.
- **Push only `claude/road-to-deepholm`.** Never `main`, never `live`, no pull request: Griz takes it from there on his word. Commit and push often; the machine is wiped when a session ends.
- **Every item:** new bench in `ALL_MODES` with its date in its name, the seat gate GREEN (`DEEP16_BROWSER=/opt/pw-browsers/chromium DEEP16_BROWSER_ARGS=--no-sandbox python dev/check.py seat`; `pip install playwright pillow numpy` in a venv first, for the probes), the invented.json lines with their `fold`, PATCHLOG lines drafted in QUEUE.md, an entry in `eyes-wanted.md`. Prove a full walk of what was added, door to door.
- A set fight is sized for the level the party arrives at (recut-ladder: about 7 on leg three, 8 to 9 by the door) and benched, 40 fights or more, the numbers in QUEUE.md.
- No model names in commits or files.
