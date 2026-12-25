# LONE KING in the game: skill checks, cheating and the sand

A spec, not built. 2026-12-24, a cloud seat Griz opened. The card game by itself is built (`deep16/cards.html`); this is the version that lives on the Hex's gambling floor in the second game.

His words are quoted. Everything marked **draft** is the seat's and waits for his word.

## What he has ruled

- *"Aim for a table of four and options where skill check rolls from players might apply"*
- *"For the game game, cheating = fighting a fighting slave in the sand (persuasion save first caught)"*
- *"Solo knockout"*
- *"Spec the game version with skill check and cheating etc"*

The card rules are the built game's, unchanged: `deep16/cards-rules.js`. The game version loads that file and does not copy it.

Since later the same day the card game has more, all built, and the game version takes them as they are:

- **Holding Court:** *"Holding court and peasant tax if you can't come to the ball"*; *"Have at least a face card on deck"*. A king comes out, and everyone else with no face card on deck pays the ante again into the pot.
- **The joker's stakes:** *"What about a joker doubles the ante, with two tripling it"*. The round's ante doubles, and a second joker triples it. Everyone pays the difference at once, and the peasant tax goes up with it.
- **The splash** (2026-12-25): *"Make it so the second card has to be one less than you have left and 2 max, automatically takes out next highest available if card, splash damage"*. Same row; an ace that steps in for a jack stops it.
- **The armed ace** (2026-12-25): *"the ace should do 11 damage on the round after it appears if no one spends at least a 2 to take it out"*.
- **The tells:** eleven of the twelve have a habit that may mean an ace in hand. READ THEM should then be worth more than a free look at a face: it answers for certain. Papa has no tell, so at his table it is the only way to know.

## Sitting down

- **Where:** the six felt tables on the Hex's second floor (`HX.FELT`, `deep16/js/hex.js`). E at a table opens it. Vair's empty chair stays empty.
- **Who plays:** one hero, picked as Korvin's card picks one (WHO SITS DOWN?). The other three stand behind the chair. They can't be asked for help mid-game (**draft**).
- **Stakes:** the same four tables, antes 1, 2, 5 and 20. The buy-in is 20 antes, out of the party's silver. Each table opens when the one before it is won, as a flag.
- **Papa's table** (**draft**): one sitting a day, so 1,200 silver of winnings can't be farmed between two rests. See "The silver".
- **Time** (**draft**): a game takes one hour on the town's clock, win or lose.
- **The screen:** the table drawn over the gambling floor, by his 12-09 ruling that a dialog plays over the game. The portraits are the same twelve, with the same six looks.

## The tricks

**One trick a game, whichever it is.** The hero's own skill rolls it, one d20, against the number shown. The button says the skill, and is shaded as the supper's skill answers are.

| Trick | When | Roll | Made | Missed |
|---|---|---|---|---|
| **READ THEM** | before you hit a jack | Insight | you learn whether that player holds an ace | nothing, and the trick is used |
| **COUNT THE DECK** | start of your turn | Investigation | you learn how many kings and aces are still in the pile | nothing, and the trick is used |
| **STARE THEM DOWN** | end of your turn | Intimidation | one player can't attack you till your next turn | that player goes for you first |
| **PALM A CARD** | before you fill your row | Sleight of Hand | swap a number card in hand for an ace or a 10 from the discard | **you are caught** |

Only PALM A CARD is cheating. The other three are lawful, and a miss costs only the trick.

Each hero has one they are good at (the sheets at level 2, `data/data.js`):

| Hero | Best trick | Bonus | Chance against the first table (12) | Chance against Papa's (17) |
|---|---|---|---|---|
| Vivian | PALM A CARD | +7 | 80% | 55% |
| Aurdin | COUNT THE DECK | +5 | 70% | 45% |
| Lymen | STARE THEM DOWN | +4 | 65% | 40% |
| Barley | READ THEM | +4 | 65% | 40% |

**The numbers to beat** (**draft**): 12 at the Rail, 13 at the Red Rug, 15 at the Owners' Bench, 17 at Papa's table.

### Why one trick, and why never a king

Measured with the built game's own gamblers, 1,500 games a row, a 75% success rate, a fine of one ante for a miss. The player is a careful bot.

| Palming | Wins at the Rail | Wins at Papa's |
|---|---|---|
| none | 27% | 21% |
| an ace or a 10, once | 30% | 21% |
| an ace or a 10, every turn | 34% | 23% |
| **a king, once** | 33% | 27% |
| **a king, every turn** | **67%** | **55%** |

A king from the discard, every turn, breaks the game. An ace or a 10 once is a small edge, about the size of the noise (a couple of points either way).

**That may be too small** for what being caught costs. If it feels that way in play, let the palm take a king, still once a game: about 6 points.

The other three tricks are not measured. A bot can't use what it learns from READ THEM or COUNT THE DECK.

## Caught

1. **The first time in a game: a Persuasion save**, against the same number as the table's. Made: pay one ante into the pot, the palmed card goes back, play on. Missed: the sand.
2. **The second time: no save.** This can only happen once something grants a second trick; with one trick a game it is a rule in waiting. **Draft:** carry the count for the day instead, so being caught twice in a day goes straight to the sand.

No hero is trained in Persuasion at level 2, so it is the bare Charisma: Lymen +2, Aurdin and Vivian +1, Barley +0. At the Rail that is 55% for Lymen and 45% for Barley.

## The sand

- **Solo, to a knockout.** The hero who cheated goes down alone. Nobody dies.
- **It is mostly built.** `HX.bout` already puts one hero on the Hex's sand with the others at the rail, no running, a crowd, GRID or SIMPLE, and brings a fallen hero up afterwards.
- **The fighter:** `stablefighter`, already in the game: *"a stable's man the owner wants bled"* (CR 1/2, 32 HP, two spear attacks). At Papa's table, **draft:** the `merc` from Korvin's card.
- **The table waits.** The cards stand as they were.

| Bout | What happens |
|---|---|
| **Won** | back to the chair with your silver, the game goes on from the same round, no trick left |
| **Lost** | your silver in front of you goes into the pot, you lose the chair, and Davos stitches you up as after any lost bout |

- **No purse, no renown** (**draft**), so cheating is never a way to farm the bout. Its XP is paid as Korvin's are.
- **The fighter doesn't choose this** (**draft**). He says one line before the bout, and it should not be a joke. The line is Griz's or a drafted one he sees first.

## The silver

The start's purse is 10 silver, so the Rail is out of reach until the party has 20.

Winning all four tables pays up to 60, 120, 300 and 1,200 silver over the buy-ins, **about 1,680 in all**. Korvin's bouts pay 5 each. That is a great deal of money early on. Three ways to hold it, **pick one**:

1. **Leave it.** A player who beats Papa at cards has earned it.
2. **Renown gates the tables:** the Red Rug at 1, the Owners' Bench at 2, Papa's at 3.
3. **Each table pays its full pot once,** and after that plays for a tenth.

The seat's lean is 2: it uses a number the game has, and Papa doesn't sit down with strangers.

**The link from the card game by itself** (built: `deep16/?purse=<silver>&lead=<who>`) skips all of this. A NEW GAME started from it holds the silver won, usually 1,600 or more. That is the reward he asked for, and it does make the early shops trivial.

## What to build, in order

1. **The table on the floor:** E at a felt table, the hero, the buy-in, the game over the floor, the silver back. No tricks.
2. **The four tricks** and their numbers.
3. **Caught:** the save, the bout, the way back to the chair. `HX.bout` needs a door that isn't Korvin's: no stake, no win, no first-time renown.
4. **The gate on the bigger tables,** as he rules it.
5. **The save:** a game in progress is not saved (**draft**); the buy-in is spent when you sit, as the page has it.

Benches: the tricks each made and missed with the die pinned; caught, saved; caught, fought, won, back at the same round with the same cards; caught, fought, lost, the silver in the pot; the party's silver before and after to the coin.

## The bots people send, and the chairs beside Papa

*"We have X number of NPC slots to fill, the "winners" get the two slots next to urtusk, we might make them portraits."* *"They'll compete internally to determine those two."* (2026-12-24)

- **How they come:** the workshop's button opens a GitHub issue titled `Bot: <name>` with the code in it. A person reads each one before anybody runs it.
- **How it is decided:** each accepted bot saved as one `.js` file in a folder, then `python dev/cards-cup.py <folder>`. A check at the door, tables drawn by lot, and a final of the best four; the first two take the chairs. It says when second and third are closer than luck.
- **What the winners replace:** Venn Hale and Korvin at Papa's table (`L.TABLES[3]`, `deep16/cards-rules.js`). Until there is a portrait they need a face from the ones in the game.
- **Ruled** (*"Agree with the leans, those chosen for X will get to know what NPC plays their strat"*): entries close January 31, 2027. X is up to nine, the other gamblers' chairs, for bots that play in a style nobody there has. One person may send several, one of them in the final. Whoever is picked is told which character plays their strategy.
- **Partnerships are allowed** (2026-12-25, *"Agree with the leans"*), and two bots from one person are never seated together in the cup.
- **The first entries, 2026-12-25:** issues #1 to #4, from thecosmicmuffet: Maren, the Crown and Vesper, the Briar; Cinder, the Spark and Sable, the Eclipse. Two pairs who know each other by which slots their high cards are laid in. Read whole and clean; 32 to 33% each alone against three of the house, the signal worth 2 to 4 points a pair. Two of the nine other chairs are kept for a pair, so a player can find a secret signal at a table.
- **CosMu's four are in** (2026-12-25, *"npc gambler portrait faces and they're two of CosMu ("best" pair)"*; *"rng race-class to his other names and art request for those two"*): Maren and Vesper, the best pair, take the two gambler costumes; Cinder is a dwarf rogue and Sable an elf barbarian, by the roll. The art ask is `deep16-art-wanted.md` section 156. The page says so under THE COSMU CLAUSE.
- **They have a table of their own** (*"Get those in and to live, and if we have enough contestants we can add a table and new npc to keep our contest word?"*): THE COSMU CLAUSE, a fifth table, ante 2, open from the start, three of the four at a time with a pair always among them. It spends none of the contest's chairs, so the two beside Papa and the nine others are all still to win. Their code as sent is `deep16/cards-guests.js`; a strong bot wins about 16% there, against 26 to 30% at Papa's. (Corrected 2026-12-25: from 08:50 to the evening's fix their code came back empty and the house played their chairs, which is where the 21% first written here came from. Under the splash and the ace rules they do as well as before: 30 to 34% each alone against three of the house, 63% a pair.)
- **Not decided:** whether the winners sit at Papa's table inside the game or only in the card game by itself.

## Open questions, his to answer

Asked 2026-12-24 and stored here on his word: *"Store the in game questions with the spec."* None is answered yet. The seat's leans are leans, not rulings.

1. **The silver.** All four tables pay about 1,680 silver in total. Leave it, require renown for the bigger tables, or pay the full pot only once? *Lean: renown.*
2. **The palm.** May PALM A CARD take a king, or only an ace or a 10? A king once a game adds about 6 points to the win rate; every turn, it wins 55 to 67% of games. *Lean: an ace or a 10, though that edge may prove too small.*
3. **Caught twice in a day.** Does the second time skip the save and go straight to the sand? *Lean: yes.*
4. **The fighter's line** before the bout: does Griz write it, or does a seat draft it for him to see? *No lean.*
5. **The name.** LONE KING is the seat's working name. *No lean.*
6. **Stacks and the rake** (2026-12-25, his: *"would the hex allow people to bring stacks larger than the buy in to a game, should there be a rake?"*). Measured, 700 games a row, a strong player: bringing twice the buy-in wins the first table 52% of the time against 34%, and Papa's 45% against 26%; everybody bringing double changes nothing but the length, 24 rounds for 15. A 5% rake on each pot won takes about 5 antes a game at Papa's and turns a 4% profit there into a 5% loss; 10% takes about 10. *Lean: everyone sits with the same stack; 5% to the house in the game, none in the card game by itself.*
7. **Leaving the table in the game** (2026-12-25, his: *"in game players can leave any time a pot is taken?"*). *Lean: yes, at the moment a pot is taken and not between, so nobody walks out on one that is growing; the gamblers may do the same. The card game by itself lets you leave after any round, the pot forfeit.*

**Ruled since:** aces reach the table only by stepping in for a jack, and only that first strike passes one (2026-12-25, *"I like aces only ignoring Jack 'taunt' when they're first triggered. Kill the king then the jack next round if they've left your ace alone."*): built.
