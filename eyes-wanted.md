# The eyes list -- what is built and waits for his eye, before it is a card

**RULED 2026-12-04, Griz:** *"I think as policy stop having the building seat make an eye row, and instead pass what needs an eye row to a list - and have a seat build the cards from that right before a ship to live"* (CLAUDE.md's close).

- **A building seat** that made something he has not seen on a screen adds an entry here, **never a row in `js/eyes.js`**. A landing that touches only this file and other markdown is records-only (no full gate).
- **The card seat**, started by the desk on his ship word, runs **right before the ship to live** (he plays the cards on live, so a card is written for what is shipping). It reads every entry at once and writes the rows in `js/eyes.js` as CLAUDE.md's close says: the door (a show first, a gallery shelf for a look, `&lvl=3` on a show; a live door only for his hands), the `obj`, the `kind` and `asks` (Yes / No / Replay on her card), `cues` for moves, `steps` where there is somewhere to walk to, one `scene` where one scene answers several entries. Before writing, it greps `js/eyes.js` for unseen rows on the same thing and cuts any an entry makes moot. A question the gate's benches already answer is a bench, not a card. Then it cuts each entry it carded from this file, and its PATCHLOG line names them.
- **An entry** is a few lines, newest at the top:

```
### <date> -- <the seat> -- <what, a few words>
- built: what changed, one or two lines (the files)
- see it: where -- a door if you know one, or the floor and square, or "a fight with X"
- judge: what he should look at, in a few words (his own words where he gave them)
- commits: <hashes once landed, or the branch>
```

## HOW A CARD IS MADE -- the card seat's format

Set 2026-12-04 in the session that built it, on his words: *"the battle plays then a pop-up (Does X (keep back) look right? (Yes, No, Replay) - with a notes box that pops up on "No". ..."*; *"game-engine pop-ups, for example when it's shown me all the pushbacks, the pushback pop-up, show continues, shove pop-up - and all of that as one card"*; *"right, with replay taking back 10 seconds or whatever parts of the scene show that move"*; *"we did that for only one battle and now have to apply the principle across the cardset"*; *"do the place ones too, we're setting the format for the seat that's going to build them from future eye rows"*.

**What a card is.** His card plays ONE scene. The engine stops at each MOMENT the card asks about -- a move once it has been shown, a spot once the camera holds on it -- and puts that moment's questions up, the scene held: **Yes / No (a line for his words) / Replay** (Replay puts back just what showed that moment). What no moment asked comes when the scene has played. The last answer marks every row of the card and flips the next. Nothing makes him operate a tool to find what is asked.

**Every row** (`js/eyes.js`, its head says the fields): `pri`, `group`, `title`, `pt`, `look`, the door `url`, the one-line `obj` (about twenty words: what he'll watch or do, then what to judge), `kind` (one of the twelve below), and `asks` -- one to four yes/no questions, **Yes always means right**, one judged thing each, about twelve words, the game's own names (a move in CAPS as the game shows it). An open question becomes a yes/no whose No carries his answer ("Is Signy the right height?"). A question the gate's benches can answer by themselves (a count, a roll, a refusal; nothing to judge by eye) is a bench, not a card.

**Does it need him at all** (2026-12-08, Griz, to the card seat's question on mechanical asks: *"make the benches if that's the best way to confirm function, when a seat wants an eye row the card seat sees if it actually needs me to answer or otherwise confirmed (i.e. bench)"*): for each thing an entry asks, the card seat decides whether it needs his eye or a bench confirms it. What a script could read off the game's state or the log with no judgement is a bench: name the mode and the check that answers it, or build the check; no card.

**Open the door before the card is written** (2026-12-08, his notes on 21 cards whose door never staged what they asked: *"what ogre?"*, *"how would I know from this card?"*, *"i'm sure it does, but it wasn't shown"*): `python dev/card-door.py "<door>" [frames] [--shot f.png] [--js expr] [--watch regex]` opens it headless and says what is on it -- the party's class, level, known spells and weapon, the foes, the light, the log, the floor key. A card asks only what its door puts on screen without luck. What the doors taught is in the eyes lane's 12-08 card-seat section (the reel plays only cued rows in five views; `&beside` fits two; a blow landing needs a show with `&side=`; a class-floor caster's spells want `&spells=`).

**A card's door is on live** (2026-12-08, Griz, of six cards whose door was a picture in `the-lab`: *"why were they there, the card seat wouldn't do that with new ones?"*): never a file outside the site. Stock art that has no place in the game yet is not a card; list it for the desk, which shows him the picture in chat. `tools/eyes-obj.py check` holds it.

**By kind -- the door and what ties each question to its moment:**

- **moves** (a figure's animation rows): each question's `cues` entry is the animation row it watches (`keepback`, `attack`, `hurt`, ... -- the sheet's own row name), `null` for the whole figure.
  - A figure that **fights**: a show. `deep16/?show=<kind>&want=<rows the director must bring>&lvl=3&seed=N`. Cards whose figures belong in ONE fight -- the same figure's several cards, foes that meet in the story -- are one **scene**: an entry in `DS.EYES_SCENES` (end of js/eyes.js; six spaces in) `{ obj, url }`, its door `deep16/?show=<kinds>&side=<kinds>&want=<rows>&ask=<rows>&lvl=3&seed=N` (deep16/js/show.js THE CAST), and `scene: '<id>'` on each row's `kind:` line. The seed pinned so a Replay re-runs the same fight. `mode=castall1204` must read every scene GREEN: every cued move played its two on every sheet that has it. Example: `pikes-and-bones-1204`.
  - A figure that **never fights** (town folk, a costume, a turn round the compass): the gallery, `deep16/?gallery&shelf=creatures&rows=<sheet>[,<sheet>]&lvl=3` -- THE REEL plays each cued row in the five drawn views and asks at each move's end.
- **places** (how a place reads): `steps` -- `[['<floor key>', x, y, '<what to look at>'], ...]` in walking order, the floor key as the door's floor names it, the square as the grid's corner readout shows it -- and `cues` `'step<i>'` (the step's own index) on each question about one spot, `null` for the whole place. THE GLIDE carries the camera to each step on its own, holds, and asks that step's questions there; Replay glides back to the spot. **`walk: true`** when the thing asked about shows only with the party there -- a see-through that opens round the party, an E, a cursor, words at a door: no glide; her arrows lead his feet, and a step's questions come up as the party reaches it (deep16/js/eyeswalk.js EW.tick). A step only where the floor key and square are sure from the map data or the beat's own code, never guessed; a question whose spot would give away a way to find gets no step.
- **faces** (talking portraits): `deep16/?portraits&who=<id>` -- the faces step themselves on a card; questions at the end.
- **words** (what someone says, a story beat): a door in the game that plays the scene where it happens (its show door, `&lvl=3`), never the scene simulator (RULED 2026-12-27, Griz: *"1-3 yes"*). Questions at the end.
- **foes** (an AI's choice): a watched fight, `&watch&seed=N`, so it plays itself and replays the same; questions at the end.
- **rules**: a staged beat (a show door, the dice pinned) when the rule is to be *seen*; else a bench, no card. A class feature: `deep16/?gallery&shelf=features&feature=<first>&only=<id>,<id>&lvl=3`, `cues` the feature each question is about -- the shelf plays down the list by itself and asks at each, R plays that one again (since 2027-01-02; `mode=shelfask0102`). Without `cues` it stops at the first and asks nothing but by H.
- **controls, pocket, plumbing, balance, sound**: a live door -- his hands. The card arrives up with what to do; H brings the questions, one after another.
- **snoot**: `snoot-mode/` -- not dealt by her; the situations page.

**The card seat's checks before the ship:** `python tools/eyes-obj.py check`, `python dev/eyes-probe.py`, and the modes `castall1204`, `asking1204`, `moment1204` -- GREEN.

---

### 2027-01-02 -- the lanes desk -- the streamed table's two pages
- built: `deep16/cards-table.html` (the stream's: four rows, the pot, the last three lines, a camera that leans in, a corner left for his own) and `deep16/cards-join.html` (each player's hand); three wording changes on the card game's own page
- see it: `deep16/cards-table.html` on live (the relay is up). **No card**: he tries it with a friend (his "Ship it", on shipping without a card seat)
- judge: does the camera help or get in the way; can the cards be read on the stream; is 45 seconds right. His hands, with a friend or two, before a stream: likely a word in chat and not a card
- and since `de040a69`: the button that crosses to whoever goes first, the king's light and how it goes out as you lay yours, the court's four buttons, the ace taken for the jack
- commits: `90fb80f6`, `c1865d9d`, `de040a69`; shipped `d7447fbd`, `af43bedb`

*(Nothing waiting before this note. THE CARD TABLE'S ENTRY OF 2027-01-02 (cards-0102, the same ship, on his "we'll ship it all together"): 2 cards -- `eyes-cards-round-0102`, the staged round, and `eyes-lone-king-0102`, a table by his hands under the new rules. Both are on situations.html, not dealt by her: the page has no bar. Benched, no card: the queen keeping an ace first (cards-probe). Cut as moot: `eyes-lone-king-1224`.)*

*(Nothing waiting before this note. THE CARD SEAT OF 2027-01-02 (cards-0102, before the ship, on his "Ship first") went through the 7 entries that stood here, of 01-01 and 01-02: 7 cards and no scene -- the king at the vault doors, Ingrith at the treasury's wheel, her slate after the consult, Thyra's price with the king there (the words alone), and on the FEATURES shelf the Oath of the Ledger, the Drystone and the Open Question, which now plays down a card's features by itself and asks at each (mode=shelfask0102). Every door opened headless. Benched, no card: the seal notches, which changed nothing on the floors, and the circle's price (roadfix0101); the other guests, both ways out, the save (roadfix20101); CALL IT IN on the wheel before a mark and after, the maker's page (ledgeroath0101). Cut as moot: `eyes-words-warden-spin-1222`.)*
