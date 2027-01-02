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
2. **The second time in a day: no save**, straight to the sand.

No hero is trained in Persuasion at level 2, so it is the bare Charisma: Lymen +2, Aurdin and Vivian +1, Barley +0. At the Rail that is 55% for Lymen and 45% for Barley.

## The sand

- **Solo, to a knockout.** The hero who cheated goes down alone. Nobody dies.
- **It is mostly built.** `HX.bout` already puts one hero on the Hex's sand with the others at the rail, no running, a crowd, GRID or SIMPLE, and brings a fallen hero up afterwards.
- **The fighter:** a stronger one each time (His answers, 5). The first is `stablefighter`, already in the game: *"a stable's man the owner wants bled"* (CR 1/2, 32 HP, two spear attacks).
- **The table waits.** The cards stand as they were.

| Bout | What happens |
|---|---|
| **Won** | back to the chair with your silver, the game goes on from the same round, no trick left |
| **Lost** | your silver in front of you goes into the pot, you lose the chair, and Davos stitches you up as after any lost bout |

- **No purse, no renown** (**draft**), so cheating is never a way to farm the bout. Its XP is paid as Korvin's are.
- **The fighter doesn't choose this** (**draft**). He says one line before the bout: *"Let's see if you can cheat the sand."*

## The silver

The start's purse is 10 silver, so the Rail is out of reach until the party has 20.

Winning all four tables pays up to 60, 120, 300 and 1,200 silver over the buy-ins, **about 1,680 in all**. Korvin's bouts pay 5 each. That is a great deal of money early on. The buy-in is the filter, and the house's 5% takes its share (His answers, 2 and 7).

**The link from the card game by itself** (built: `deep16/?purse=<silver>&lead=<who>`) skips all of this. A NEW GAME started from it holds the silver won, usually 1,600 or more. That is the reward he asked for, and it does make the early shops trivial.

## What to build, in order

1. **The table on the floor:** E at a felt table, the hero, the buy-in, the game over the floor, the silver back. No tricks.
2. **The four tricks** and their numbers.
3. **Caught:** the save, the bout, the way back to the chair. `HX.bout` needs a door that isn't Korvin's: no stake, no win, no first-time renown.
4. **The rake and the stack:** 5% of each pot won, the buy-in and no more; leaving only as a pot is taken.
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

## His answers, 2026-12-25

His words: *"1 - I won't live under this rule :) / Yes / 2 - the buy in is meant to be the filter, raise if that message needs be clearer / Yes to 3 & 4 with fighter difficulty increasing power per cheat / Fighter line something like 'lets see if you can cheat the sand'"*. Before it: *"Yes to stack and rake"*. Where an older section above says otherwise, this one wins.

1. **Leaving the table:** only at the moment a pot is taken, the gamblers too. The card game by itself still lets a player leave after any round, the pot forfeit.
2. **The bigger tables:** no renown. The buy-in is the filter: 20, 40, 100, 400. The seat leaves the four as they are, because a dearer chair pays its winner more as well; the table says its price when somebody short of it asks to sit. Raise them if that is not clear enough in play.
3. **The palm:** an ace or a 10, never a king.
4. **Caught twice in a day:** no save, straight to the sand.
5. **Each time a cheat is sent to the sand, a stronger fighter is waiting.** The seat's ladder, all of them in the game and on the grid: the stable fighter (CR 1/2, 32 HP), the hired blade (CR 1, 40 HP), the visiting barbarian (CR 2, 67 HP), then Talmok, the champion (CR 2, AC 15), and Talmok every time after. The count is the party's and never goes back down (**draft**).
6. **The fighter's line:** *"Let's see if you can cheat the sand."*
7. **Stacks and the rake:** everyone sits with the same stack, the buy-in and no more, and the house takes 5% of each pot won, rounded down. None in the card game by itself. A pot under 20 silver pays nothing, which is most of the Rail.
8. **Aces** reach the table only by stepping in for a jack, and only that first strike passes one (*"I like aces only ignoring Jack 'taunt' when they're first triggered. Kill the king then the jack next round if they've left your ace alone."*): built.

## Built, 2026-12-25: step 1, the felt table (with step 4's rake, stack and leaving)

`deep16/js/felt.js`; the card game's own page in a frame over the floor (`cards.html?host=<table>`, `deep16/cards.js` HOST). Door: `deep16/?roam=hex&floor=2&silver=500`.

- **Whose felt is whose** (the seat's): the Rail by the west spiral, the Red Rug and the Owners' Bench west of it, THE COSMU CLAUSE by the east spiral, Papa's at the far east. The sixth stands by Vair's empty chair and seats nobody.
- **No table opens another**, his *"the buy in is meant to be the filter"*: any table the party can pay for will seat it.
- **The gamblers getting up** (the seat's numbers): one holding twice the buy-in may leave as a pot is taken, one time in four, while three or more sit. Papa never does, nor the bots sent in. It happens about once in five games.
- **What the tables pay now**, 500 games a row, a strong player first and a careless one second, of the buy-in: the Rail +31% / -3%, the Red Rug +27% / -8%, the Owners' Bench +6% / -22%, Papa's 0% / -29%, THE COSMU CLAUSE -46% / -56%. So the silver worry of "The silver" is mostly gone: nobody lives off Papa.
- **A page closed mid-game** loses nothing that was not saved: the buy-in is out of the party's silver, not out of the save. The game's saves are the player's own, as with Korvin's stake.

Next: step 2, the tricks; then step 3, being caught and the sand.

## The queen leads, and the refill moves, 2026-12-25

From his own game at the Rail (saved with the play history): rounds 9 to 12 he had Q 6 J J on deck, nothing the 6 could hit, no gap, so no lay and no draw. His words: *"Try refilling your front line at the end of your turn and queens let you attack with Jack's (and kings?)"*; *"Give Jack a 11 attack on offense"*; *"King too, but I think that's the build"*. Built, here and in the card game by itself:

- **A turn is the attack, then the refill and the draw.**
- **With a queen on your row, your jacks and kings attack for 11** (*"King too"*). They are spent as any attacker is, unless she keeps one: a king first, then a jack, then the hardest hitter (that order the seat's).
- Measured, 800 games a table: games where a chair can do nothing for three rounds or more, 19% to 3% at the Rail and 11% to 1.4% at Papa's; rounds with no pot taken, 58% to 50%; pots won by the last to act, 54% to 48%; the length the same. The refill alone does not help the lockout. What the tables pay in the Hex under it, 500 games a row, a strong player / a careless one, of the buy-in (in place of the figures above): the Rail +53% / +34%, the Red Rug +37% / -3%, the Owners' Bench 0% / -27%, Papa's -13% / -24%, THE COSMU CLAUSE -41% / -52%. The Rail has gone soft: about 6 to 12 silver a game.

**High Roller** (2026-12-25, *"Beating urtusks table grants reknown of 'high roller'"*): the first time Papa's table is beaten in the Hex, a point of renown, and the party is called High Roller after its title from then on. Built.

## Built, 2026-12-25: steps 2 and 3, the tricks and the sand

`deep16/cards.js` THE TRICKS, `deep16/js/felt.js` FT.sand. "A trick" beside the turn's buttons: one a game, the skill, the chance and what it does on each. The numbers stand as drafted (12, 13, 15, 17), THE COSMU CLAUSE 15 (the seat's). Since a turn is now the attack and then the refill, PALM A CARD comes at the end of a turn; it trades the lowest number in hand, for an ace or a 10.

- **The numbers stay as they are when the party levels** (2026-12-25, *"Yes, leave it"*).
- **The chances rise with the party:** Vivian at level 5 has +10, so the Rail's 12 is 95% for her, Papa's 17 is 70%.
- **The sand** is Korvin's own bout with no stake: GRID or SIMPLE. The table waits as it stood. Won, back to it. Lost, the silver in front of the hero is gone, and Davos stitches them at his door, as after any lost bout.
- **Kept on the party:** `hex:caughtDay` (the save is for the first time in a day), `hex:sandings` (how strong the next one is).
- **Lost silver goes to nobody the party can win it back from:** the draft had it go into the pot, but the game they left is over.

## Built, 2026-12-26: Reginald, who can be caught

His words: *"For the game, at least the 20sp table, we need a cheater that can be caught and show us how it is"*; *"name the cheat just Reginald, passing through, no history"*. `deep16/cards.js` THE SHARP, `deep16/js/felt.js` FT.watch. In the Hex only.

- **The first game at the Rail** he has Old Hob's chair. From round 2 he palms at the end of his turns. A hero with 14 or more passive Perception (Barley, Vivian) sees it plainly; the others see his cuff brush the discards. Call him out, or say nothing; the third time somebody at the table has him by the wrist.
- **Caught,** he talks and isn't believed, and goes to the sand: his real bout, watched from the rail, or stay at the table. Lost, his chair is empty and his silver is in the pot. Won, he sits back down.
- **After that** he is there one night in three, not the same day. Half the time his cuff is only a cuff, and calling him wrong costs an ante.
- **Vair, ruled** (2026-12-26, *"Yes to leans"*): when his face comes back (art ask 157) he plays at the empty felt beside his chair, the one table dearer than Papa's. Its ante, who sits with him and how he plays are open.

## The queen keeps an ace first, and fresh numbers, 2027-01-02

His words: *"Q protection to aces as top priority (over king at present?)"*. Built: of the cards an attack spends, the queen keeps an ace, armed or not, then a king, then a jack, then the hardest hitter. An ace kept before he is armed is armed the next round.

**Every table measured before and after on the same seeds** (`python dev/cards-measure.py`, 6,000 games a table, luck about 1 point): nothing moved by more than luck. What a player gets back of the buy-in in the Hex, a strong one (Papa's own way of playing) / a middling one (Korvin's) / a careless one (Old Hob's):

| | The Rail | The Red Rug | The Owners' Bench | Papa's | The CosMu Clause |
|---|---|---|---|---|---|
| strong | +52% | +32% | +7% | -4% | -37% |
| middling | +35% | +10% | -14% | -18% | -50% |
| careless | +31% | +4% | -22% | -31% | -58% |

**These take the place of** the payouts under "Built, 2026-12-25: step 1" and "The queen leads" above, and of *"a strong bot wins about 16% there, against 26 to 30% at Papa's"* (now 17% and 30% in the Hex). The palming table above ("Why one trick") was measured before the splash, the ace rules and the queen's lead, and has not been run again. So was "The Rail has gone soft: about 6 to 12 silver a game": it is 6 to 10.

Not in any table above, and found now: a round in two nobody takes the pot; about one game in four ends on three or more such rounds running. The review and its numbers: the house lane's 2027-01-02 section.

## The row filled first, and the joker's raise that stays, 2027-01-02

His words: *"my attack row can get wiped before my turn and leave me nothing to attack with and we might allow filling the row before and after the attack phase?"*; *"I think the jokers are only raising the ante for the round, should be the rest of the table (as the jokers are burnt)"*; on the seat's narrower version of the first, *"build both"*. Built, here and in the card game by itself:

- **When nothing on a row can attack as its owner's turn begins, they fill it first**, then attack, then fill and draw as before. No card is drawn for the first filling. (Filling both times always was measured and left: the last to act would take about two pots in three.)
- **A joker's raise stays to the table's end:** the ante doubled, and tripled once the second is played, whichever round that is.

What it does, 2,500 games a table, the card game by itself: a game is 10 rounds where it was 16; 23% end on three or more rounds nobody takes, where it was 30%; the last to act takes 50 to 54% of the pots at the four tables; **somebody is out by round 6 in about seven games of ten, where it was almost never.** What a player gets back of the buy-in in the Hex, in place of the table above:

| | The Rail | The Red Rug | The Owners' Bench | Papa's | The CosMu Clause |
|---|---|---|---|---|---|
| strong | +37% | +20% | -5% | -2% | -31% |
| middling | +25% | +7% | -16% | -13% | -36% |
| careless | +13% | -2% | -22% | -29% | -44% |

## Still open

- **"You clear the table" with less than you brought**, when a gambler has got up with the money. *Lean: "The table breaks up."*
- **Vair's table:** his ante, his company, how he plays. *Leans: 50 a hand; Papa's kind of company; patient, no tell.*
- **The name.** LONE KING is the seat's working name.
- **Drafts to overrule:** one hour on the town's clock a game; one sitting a day at Papa's; no help from the other three; no purse and no renown for a bout; the ladder in 5.
