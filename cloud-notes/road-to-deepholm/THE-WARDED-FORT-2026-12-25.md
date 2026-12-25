# The Warded Fort: Mr. Ripples' end (a draft, 2026-12-25)

room: a cloud seat Griz opened, branch `claude/dazzling-mccarthy-s38qpj`. Nothing here is built. His pour is his; every line marked LEAN is the seat's.

## His words, whole

*"Probably all cut scene. Mr. Ripples feeding off the warding place, loyal wagon with mirror arrives and the wards drain faster. Clerics of Rhollor and warding wizards arrive and start fighting. After the second one falls the survivors howl and shape shift, destroying the mirror and the warlock entourage. When another two of their number goes down the remaining howl again and Rhollor emerges from the warded place and literally shreads mr. Ripples.*

*Not long after, the goody two shoes deity shows up and chases Rhollor off. Then meanwhile ask the shattered mirror turns into made critters and crawls into the warded place"*

("ask" read as "all".)

## What it meets in the repo

- **It answers his own hold**, 2026-11-14: *"I can't see past Ripples at the Warded Fort yet"* (PATCHLOG). The second game's ending page was held on the same line.
- **It moves an older word**, 2026-11-07 (`deep16/js/world.js`, W.VESSEL's head): *"gets his butt kicked at the warded place, he'll head down to the underground route after licking his wounds for a while"*. In the new pour he is shredded, and what goes down is the mirror, as made things. Question 1.
- **The clerics are already in the game.** The road's werewolf is a Black Mountain cleric; Rhollor feeds off the prayers to the Empty Seat and gives them the shift (`deep16/data/foes.js`, the werewolf's `src`). The shift from priest to hybrid is drawn and plays in a fight now, and a dead one goes back to the priest.
- **The wards.** From the cave side they read as holding something out or in, and the reader can't tell which (`PLAN.md` 11, `hw_fortfoot`). With Rhollor coming out of the place, the answer is both.
- **The clock.** He is held at the fort from 12:30 on day 12. The Old One's wagon (`dm2`, the Mirror's lady) enters the Snoot on day 14 and is ruled north to the tower in Silverton. Question 2.

## The beats

One cut scene, his words over the picture, the fort behind (the 12-09 dialog rule). Six clerics is a LEAN: his count needs at least five, and six leaves two for the second howl.

1. **He feeds.** Mr. Ripples stands at the wall, still. The wards light where he faces them and go out one at a time, slowly.
2. **The wagon.** It comes up the Coldridge with the Mirror's lady on the bench and the glass standing in the bed. She turns it to the wall. The wards go out in rows.
3. **The defenders.** Six clerics from the road, the warding wizards with them. The wizards go to the wall and light wards again; the clerics go for the wagon. Bolts from the entourage.
4. **Two fall. The first howl.** One cleric, then a second. The other four stop fighting, put back their heads and howl, and shift. They go through the entourage, and through the glass. It breaks across the road. Mr. Ripples does not turn round (LEAN).
5. **Two more fall. The second howl.** This time he does it himself (LEAN). They go down as wolves and lie there as priests. The last two howl again, and something inside the wall answers.
6. **Rhollor.** The wards that are left go out together, from the inside. He comes out and tears Mr. Ripples to pieces. The stars in the hide go out as each piece lands (LEAN).
7. **The light.** Not long after: day comes up the road too early. The good one arrives, and Rhollor runs. LEAN: no fight between them. He looks, and he goes.
8. **Meanwhile, the glass.** Same moment, low camera, while everyone looks at the light. The pieces turn over, stand up on legs, and go in at the open wall, one after another. The last is very small. Nobody saw. Cut.

LEAN on the close: the last shot is the door with no handle at the caves' end, from the party's side, and something scratching on the other side of it. That puts the made things on the road the party can already walk.

## Words, drafted (few on purpose)

- 1: "It has been standing there since noon the day before yesterday. The wall is darker than it was."
- 2, the lady: "We brought you the rest of it."
- 3, a warding wizard: "Hold the wall! Never mind him, hold the WALL!"
- 4: "They were praying. It was never clear, before, to what."
- 5: "Two of them left. They call again. This time it is not each other they are calling."
- 6: no words.
- 7: "Morning, four hours early." Then the good one, to the broken wall: "Out. You were not asked here."
- 8: "Everyone was looking at the light."

## In stock, and wanted

| Piece | Have | Want |
|---|---|---|
| Mr. Ripples | idle and walk (`ripples_blend_p1`, a review sheet), the mirror ripple in code | the shredding: pieces, or done in code from his own frames |
| The clerics | `werewolf_p1`: priest, shift, bite, claws, falls | a howl row |
| The wizards | `npcwizard_*`, `eldermage_p1` | nothing |
| The wagon and the lady | `dmwagon_p1`, `dmladymirror_p2`, `dominion_p2` | the great mirror, whole and broken |
| The made things | wolf, worg, hyena, stirge, wisp, each in three states | shards standing up into them (code first) |
| The fort's front | no map found in `maps.js` | the wall, the gate, the wards lit and dark |
| Rhollor | nothing, not even his symbol (`deep16-dream-polish.md`) | the figure, an emerging and a shred |
| The good one | nothing | LEAN: light and a silhouette, no face |

## For the seat that builds it

- After the scene the Vessel is gone, and the code holds him at the fort for good: `W.vesselAt` and the meeting on the road (`js/ripplesfight.js`, which counts a held Vessel) both have to stop at the scene's hour. The makings already on the map wither on their own clock.
- A party standing at the fort that day needs an answer (question 3).
- No kit for Mr. Ripples is needed: he fights nobody by the rules.

## Questions that change the build

1. **Is he gone for good?** LEAN: yes. The 11-07 "heads down to the underground route" becomes the glass going down in his place.
2. **Which wagon?** LEAN: the Old One's own, `dm2`. The tower in Silverton is where it picks up the mirror; then it comes up the Coldridge, some days after 14.
3. **Who sees it?** LEAN: the player, as a cut-away on the clock's day; the party learns of it afterwards from the road.
4. **Is it the second game's ending, or the turn into its last stretch?** LEAN: the turn. Beat 8 opens something, and an ending should shut something.
5. **Which god is the goody two shoes?** The repo has only an unnamed sun god (Aurdin's); the realm wiki is not in the cloud. The light in beat 7 assumes the sun god.
6. **Do the wizards know what the clerics are?** LEAN: no, not until the first howl.
