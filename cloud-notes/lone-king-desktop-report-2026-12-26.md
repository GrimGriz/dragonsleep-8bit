# LONE KING, 2026-12-24 to 12-26: the report for the desktop session

A cloud seat he opened himself, no desk, on `claude/sleepy-cori-yrlfjw`. It could not reach anything outside this repository, so everything in **"To do on the PC"** below is undone. The game's rules, his rulings in his words, and the measures are in `lone-king-in-the-game-spec-2026-12-24.md`; this file doesn't repeat them.

## Where it stands

- `main` and `live` are both `853455e0`, GitHub's full gate GREEN on it. The branch is ahead by this close alone (markdown only): bring it onto `main` as a records landing.
- No worktree, no other seat, nothing half built. The eyes list is empty of this seat's work; four cards wait for him: `eyes-felt-reginald-1226`, `eyes-felt-tricks-1225`, `eyes-felt-tables-1225`, `eyes-cosmu-table-1225` (and `eyes-lone-king-1224`, `eyes-bot-workshop-1224` from the first day).

| What | Where | Door |
|---|---|---|
| The card game by itself: five tables | `deep16/cards.html`, `cards.js`, rules `cards-rules.js` | `deep16/cards.html` |
| The bot workshop, and the contest's offer | `deep16/cards-bots.html`, `cards-bots.js` | `deep16/cards-bots.html` |
| CosMu's four bots, as sent | `deep16/cards-guests.js` | the fifth table |
| The felt tables in the Hex, the tricks, the sand, Reginald | `deep16/js/felt.js`; `cards.js` HOST, THE TRICKS, THE SHARP | `deep16/?roam=hex&floor=2&silver=500` |
| The contest's runner | `dev/cards-cup.py <folder>` | -- |
| The checks (in the quick gate) | `dev/cards-probe.py`, `dev/cards-rules-checks.js` | -- |

## Waiting on him

1. **The last one sitting with less than they brought.** A gambler far ahead can get up with the money, the rest go broke, and the game says "You clear the table" over 4 silver. *Lean: "The table breaks up" when you leave with less than the buy-in; High Roller at Papa's stands either way.*
2. **Vair's table, once his face is back** (ruled: he plays at the empty felt, dearer than Papa's). His ante, his company, his way of playing. *Leans: 50 a hand, 1,000 silver to sit; company of Papa's kind; very patient, no tell.*
3. **The name.** Asked three times, never answered. LONE KING is on every page and in the contest. **ANSWERED 2026-12-27, Griz: *"10 knaves and blades"*: KNAVES AND BLADES everywhere a player reads it.**
4. **The silver at the Rail.** Since the queen leads, a careless player gains about 34% there. It is about 7 silver a game. *Lean: leave it.*
5. **The stream table** (three viewers join by a link): he said *"Cloud flare and stream test will have to wait"*. It needs a free Cloudflare account, made on the PC. The design is the seat's, not ruled: his browser runs the game, a small relay passes moves, each player is sent only their own hand; a way to hide his hand on screen; a filter on names; a bot sits in for anyone who drops.
6. **The other drafts to overrule** are listed at the end of the spec.

## To do on the PC

1. **Art.** Save `COSMU-156-CUTTER-HANDOFF` (his phone) into `deep16/_src/cosmu/`. Send art ask 157 (Reginald and Vair): the zip went to him in chat on 12-26, and its paste is `deep16-art-wanted.md` section 157. **Read the realm wiki's Vair first** (`..\TarlynsPit\wiki\the-hex.md`): this seat could not, and drafted his looks from one line in the game.
2. **When 157 comes back:** cut as `tools/cosmu-portraits.py` cut 156, into `pt_reginald` and `pt_vair`; their cells in `cards-rules.js` L.CELL; Reginald's `face` changed and `ONE` in `cards.js` taken out.
3. **His play histories.** He saved at least two (12-25, the Rail: lost at 19:14Z, won at 22:22Z) and pasted them here. Put the files in `play-records/`. Both were read and answered; the first is why the queen leads.
4. **The contest.** Entries close **January 31, 2027**, as GitHub issues titled `Bot: <name>`. Only CosMu so far (#1 to #4, open, nobody has answered them on GitHub; he answered on X). Read every bot whole before running it: it is a stranger's code. Then the cup, two chairs beside Papa and up to nine others; one person, one bot in the final; each winner told which character plays their strategy.
5. **Tell CosMu**, if he hasn't: for about half of 12-25 the house was playing in their four's chairs (a fault of ours, mended the same day), and the rules have changed twice since they sent them.
6. **The outside files.** The daily, the bolt entry, the card's last-seen and the todo's lines: drafts below.
7. **The fold.** `felt-tables-1225`, `felt-sand-1225`, `reginald-1226` are tagged `game`, so nothing new is owed to the realm wiki. Vair would be.

## Not seen, or not run

- **A game pad** at the table: written, never held. **Sound** at the table: never heard by anyone here.
- **The sand past the first fighter:** the hired blade, the barbarian and Talmok are checked as *chosen*, with the bout stood in for. A level 2 hero alone against the barbarian (67 HP) may be hopeless; he asked for harder each time.
- **The sand played for real:** won on the test floor by the AI, and lost in a real save (level 2 Vivian, SIMPLE, her hit points set to 1 to hurry it): the silver gone, stitched to half, out at Davos' door, the clock on.
- **Reginald winning his bout** was only stood in for. He has 11 hit points against 32.
- **A phone** shows the table in the Hex at 375 wide; nobody has walked the Hex's floor there by touch.
- **Closing the page in the middle of a game** loses nothing that was not saved: the buy-in leaves the party's silver at once and the save only when the player saves, as with Korvin's stake.
- **The private page** he was given on 12-24, before any of this was live, is far behind and can be deleted.

## Lessons for the house

- **A check that counts faults can't see an empty chair.** CosMu's four came back as nothing from a bare `return` before a comment, the house played on quietly, and every check stayed green for eight hours. His *"I'm curious how the CosMu bots fare"* found it. The check now asks each for its own moves.
- **His play found what the bench had not:** the lockout (a quarter of the Rail's games had someone stuck for three rounds) showed up in his one saved game. The bench had only counted wins and lengths.
- **An answer about the rules needs the brute check too.** This seat told him a low card beside a king makes the king weaker. It doesn't: both orders cost the same.
- On this machine the test server on 8931 dies between turns, and `dev/` checks want `DEEP16_BROWSER=/opt/pw-browsers/chromium` and a Python with Playwright.

## Drafts for the files outside the repository

**The daily** -- `..\narrative-memory-2026.12.26-lone-king.md`. `started: 2026-12-24T16:52Z`, `ended:` this file's commit time. The model lines are his to read off his UI: this seat was compacted and may have changed model on the way. `pulled:` CLAUDE.md, `deep16/js/hex.js`, `content/text.json`, `deep16-art-wanted.md`; never the todo, the history or the bolt. Opener, verbatim: *"I'm thinking of a card game for the gambling floor. Think it through with me. / I got 4 cards in the front that a player has to replenish at the start of their turn. Using the cards to knock out those in front of others. [...] Analyze"*

> He came with a card game in his head and we sat down and made it. By the first evening it was live with twelve faces and Papa Urtusk at the end of it; by midnight strangers could write a gambler for it, and on Christmas morning one had, four of them. He played on his phone, inside X, and everything he said was a rule: his 8 couldn't kill a 3 and a 4, so there is splash; the ace should do 11; then a game that locked him out for four rounds, and out of it the queen leading her jacks. Then the Hex: the felt tables that had stood there since October seat you now, for the party's own silver, and if you cheat and are caught you fight for your chair. Last came Reginald, passing through, no history, who cheats so that you can see what happens to a cheat.

**The bolt** -- one entry, 2026-12-24 to 26, LONE KING: the PATCHLOG's lines of those three days carry the hashes and his words; the spec carries the rulings; take the paragraph above and "Lessons for the house".

**The todo's START HERE** -- for the desk to fold into its one block: *LONE KING is live, by itself and at the Hex's felt tables; main and live `853455e0`. First: his cards on it, art ask 157 to send, and the six things waiting on him in `cloud-notes/lone-king-desktop-report-2026-12-26.md`. The contest closes January 31.*

## For the next seat

Read the spec from "His answers" down; what stands above it is the first design, kept for the reasons. The rules live in `cards-rules.js` alone and both the page and the bots use it; any change to it changes a contest people are writing for, so put a dated line on `cards-bots.html` and in the brief in `cards-bots.js`. Run `python tools/deep16-build.py` after any edit to the cards files. Never edit `cards-guests.js`.
